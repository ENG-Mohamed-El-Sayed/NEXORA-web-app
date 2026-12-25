const express = require("express");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");
const nodemailer = require("nodemailer");
const { runDatabaseMigrations } = require("./services/database-migrations");
const { resolveDatabaseConfig } = require("./services/database-config");
const { loadDynamicIsland, readSeedData, seedDynamicIsland } = require("./services/dynamic-island-store");
const { getCairoPrayerTimes } = require("./services/prayer-times-store");
const { syncOnlineContent } = require("./services/island-online-content-store");
const webauthn = require("./services/webauthn");

function loadEnvFile(file) {
  if (!fs.existsSync(file)) return;
  const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
  lines.forEach((line) => {
    const entry = line.trim();
    if (!entry || entry.startsWith("#")) return;
    const match = entry.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!match || Object.prototype.hasOwnProperty.call(process.env, match[1])) return;
    let value = match[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    } else {
      value = value.replace(/\s+#.*$/, "").trim();
    }
    process.env[match[1]] = value;
  });
}

loadEnvFile(path.join(__dirname, ".env"));

const app = express();
const PORT = process.env.PORT || 3000;
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const GEMINI_VOICE_MODEL = process.env.GEMINI_VOICE_MODEL || "gemini-3.8-live";
const PASSWORD_MIN_LENGTH = 4;
const PASSWORD_MAX_LENGTH = 1024;
const NEW_PASSWORD_PATTERN = /^[\p{L}\p{N}]+$/u;

function isValidNewPassword(password) {
  return password.length >= PASSWORD_MIN_LENGTH && password.length <= PASSWORD_MAX_LENGTH && NEW_PASSWORD_PATTERN.test(password);
}
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const assistantRequests = new Map();
const voiceRequests = new Map();
const ttsRequests = new Map();
// ElevenLabs text-to-speech. The key and voice settings stay on the server:
// the browser only asks /api/tts to read a short piece of text aloud.
const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY || "";
const ELEVENLABS_VOICE_ID = process.env.ELEVENLABS_VOICE_ID || "EXAVITQu4vr4xnSDxMaL";
const ELEVENLABS_MODEL_ID = process.env.ELEVENLABS_MODEL_ID || "eleven_multilingual_v2";
const ELEVENLABS_STABILITY = Math.min(1, Math.max(0, Number(process.env.ELEVENLABS_STABILITY || 0.45)));
const ELEVENLABS_SIMILARITY = Math.min(1, Math.max(0, Number(process.env.ELEVENLABS_SIMILARITY || 0.75)));
const TTS_MAX_CHARS = 800;
const TTS_CACHE_LIMIT = 200;
const ttsAudioCache = new Map();
// Outbound calls to ElevenLabs/Gemini can fail when the network is down. They
// have graceful fallbacks, so keep expected failures out of the console unless
// NEXORA_DEBUG=1 is set.
function logSoft(...args) {
  if (process.env.NEXORA_DEBUG === "1") console.warn(...args);
}
// /api/tts is best-effort. Answering with 200 + a marker keeps the browser from
// printing "Failed to load resource" for an expected provider outage.
function ttsUnavailable(res) {
  res.setHeader("X-TTS-Unavailable", "1");
  return res.status(200).json({ ok: false });
}
const publicDir = path.join(__dirname, "public");
// Managed MySQL providers (PlanetScale, Aiven, Railway, EthioDeploy, ...) expose
// their connection settings either as DATABASE_URL/MYSQL_URL or as DB_* vars.
// The pool is tuned for a serverless / short-lived environment.
const dbConfig = resolveDatabaseConfig();
const dbSslEnabled = dbConfig.ssl || /^(1|true|required|yes)$/i.test(String(process.env.DB_SSL || ""));
const databasePool = mysql.createPool({
  host: dbConfig.host,
  port: dbConfig.port,
  user: dbConfig.user,
  password: dbConfig.password,
  database: dbConfig.database,
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
  maxIdle: Number(process.env.DB_MAX_IDLE || 2),
  idleTimeout: Number(process.env.DB_IDLE_TIMEOUT_MS || 60_000),
  connectTimeout: Number(process.env.DB_CONNECT_TIMEOUT_MS || 10_000),
  enableKeepAlive: true,
  ...(dbSslEnabled ? { ssl: { rejectUnauthorized: false } } : {})
});
let databaseStore = null;
const passwordResetSecret = process.env.PASSWORD_RESET_SECRET || process.env.ASSISTANT_SESSION_SECRET || "";
const faceBiometricSecret = process.env.FACE_BIOMETRIC_SECRET || passwordResetSecret;
// Public QR tokens are high-entropy share links. Only their HMAC is stored in
// the database; the plaintext token is returned once to the signed-in owner.
const PUBLIC_TOKEN_SECRET = process.env.PUBLIC_TOKEN_SECRET || passwordResetSecret || "nexora-local-public-profile";
const PUBLIC_TOKEN_ORIGIN = (process.env.PUBLIC_PROFILE_ORIGIN || "https://nexora-web-app.ethiodeploy.app").replace(/\/+$/, "");
const PUBLIC_TOKEN_PATTERN = /^[A-Za-z0-9_-]{32}$/;
// A separate key derived from the same server-side secret lets the backend
// recover the active token for other devices. The HMAC is still used for every
// lookup and validation, so the encrypted copy is never trusted on its own.
const PUBLIC_TOKEN_ENCRYPTION_KEY = crypto.createHash("sha256").update(`nexora-public-token-encryption:${PUBLIC_TOKEN_SECRET}`).digest();
const FACE_TEMPLATE_BITS = 240;
// A single account can keep a few scans (different light/angle) and login matches
// the closest one, so enrolling again adds a sample instead of destroying the old one.
const FACE_TEMPLATE_LIMIT = 4;
// Camera frames vary more than hardware biometric sensors. Keep this configurable
// while bounding it so an invalid environment value cannot disable matching.
const faceMatchThreshold = Math.min(0.45, Math.max(0.25, Number(process.env.FACE_MATCH_THRESHOLD || 0.38)));

app.disable("x-powered-by");
// Vercel terminates TLS at its edge and forwards the client IP through
// `x-forwarded-for`, so Express must trust exactly one proxy hop there.
// Players can only spoof that header when the app is exposed directly, so the
// flag stays opt-in for non-Vercel deployments.
const runningOnVercel = Boolean(process.env.VERCEL || process.env.VERCEL_ENV || process.env.NOW_REGION);
if (runningOnVercel || String(process.env.TRUST_PROXY || "").toLowerCase() === "true") {
  app.set("trust proxy", 1);
}

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(self), geolocation=(), payment=(), microphone=(self)");
  res.setHeader(
    "Content-Security-Policy",
    [
      "default-src 'self'",
      "script-src 'self'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob:",
      "font-src 'self' data:",
      // Voice notes are kept as validated `data:audio/...` URLs in the study
      // group state.  Without `data:` here the browser records and saves the
      // note, but blocks both the preview and the sent message from loading.
      "media-src 'self' blob: data:",
      "connect-src 'self' https://generativelanguage.googleapis.com wss://generativelanguage.googleapis.com",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'"
    ].join("; ")
  );
  if (req.secure || String(req.get("x-forwarded-proto") || "").split(",")[0].trim() === "https") {
    res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }
  next();
});

app.use(express.json({ limit: "32mb" }));
app.use(express.static(publicDir));

// Sensitive JSON must never be cached by browsers or shared proxies.
app.use("/api", (req, res, next) => {
  res.setHeader("Cache-Control", "private, no-store, max-age=0");
  res.setHeader("Pragma", "no-cache");
  next();
});

// Serverless platforms do not run a long-lived "startup" phase, so the
// database is initialised lazily on the first request and reused by every
// warm invocation of this function instance. `npm start` still initialises
// eagerly below for fail-fast local behaviour.
app.use((req, res, next) => {
  ensureDatabaseReady().then(() => next(), next);
});

const emptyHub = {
  groups: [],
  posts: [],
  questions: [],
  notes: [],
  subjects: [],
  resources: []
};

const hubSharedKeys = Object.keys(emptyHub);

function emptyStore() {
  return { accounts: {}, sharedHub: structuredClone(emptyHub) };
}

function parseDatabaseJson(value, fallback) {
  if (value === null || value === undefined) return fallback;
  if (typeof value === "object") return value;
  try { return JSON.parse(value); } catch { return fallback; }
}

// MySQL DATETIME/TIMESTAMP columns reject ISO 8601 strings such as
// "2026-12-02T18:25:46.651Z" (ER_TRUNCATED_WRONG_VALUE on MySQL 8). Convert the
// instant to "YYYY-MM-DD HH:mm:ss.SSS" in UTC so the stored value represents the
// exact same moment on every server, regardless of the process timezone.
// Account JSON (account_data) keeps its original ISO strings untouched.
function toMySqlDateTime(value) {
  if (value === null || value === undefined || value === "") return null;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 23).replace("T", " ");
}

async function initializeDatabase() {
  // On serverless platforms run the DDL once with `npm run migrate` and set
  // NEXORA_SKIP_MIGRATIONS=true, so cold starts only read the schema.
  if (String(process.env.NEXORA_SKIP_MIGRATIONS || "").toLowerCase() !== "true") {
    await runDatabaseMigrations(databasePool, console);
    try {
      // Idempotent on every cold start so redeploying with new user-provided
      // adhkar/hadith/salawat updates MySQL automatically.
      await seedDynamicIsland(databasePool, readSeedData(), console);
    } catch (error) {
      console.warn("Dynamic Island initial seed skipped:", error.message);
    }
    try {
      // Fetch short hadith/adhkar/istighfar/salawat verbatim from UmmahAPI
      // into MySQL so all island display data still comes from the database.
      await syncOnlineContent(databasePool, { logger: console });
    } catch (error) {
      console.warn("Dynamic Island online content sync skipped:", error.message);
    }
  }
  const [accounts] = await databasePool.query("SELECT account_id, display_name, email, salt, password_hash, account_data, is_admin, last_login_at, last_seen_at, created_at, updated_at FROM accounts");
  const [states] = await databasePool.query("SELECT state_value FROM app_state WHERE state_key = 'shared_hub' LIMIT 1");
  const store = emptyStore();
  accounts.forEach((row) => {
    store.accounts[row.account_id] = {
      displayName: row.display_name,
      email: row.email || "",
      salt: row.salt,
      passwordHash: row.password_hash,
      data: parseDatabaseJson(row.account_data, createProfile(row.display_name, row.account_id)),
      isAdmin: Boolean(row.is_admin),
      lastLoginAt: row.last_login_at ? new Date(row.last_login_at).toISOString() : null,
      lastSeenAt: row.last_seen_at ? new Date(row.last_seen_at).toISOString() : null,
      createdAt: new Date(row.created_at).toISOString(),
      updatedAt: new Date(row.updated_at).toISOString()
    };
  });
  store.sharedHub = parseDatabaseJson(states[0]?.state_value, emptyHub);
  databaseStore = normalizeStore(store);
  const accountIdChanges = migrateLegacyAccountIds(databaseStore);
  if (accountIdChanges.size) {
    const connection = await databasePool.getConnection();
    try {
      await connection.beginTransaction();
      for (const [oldId, newId] of accountIdChanges) {
        await connection.query("UPDATE accounts SET account_id = ? WHERE account_id = ?", [newId, oldId]);
      }
      await connection.query("INSERT INTO app_state (state_key, state_value, updated_at) VALUES ('shared_hub', ?, NOW(3)) ON DUPLICATE KEY UPDATE state_value = VALUES(state_value), updated_at = NOW(3)", [JSON.stringify(databaseStore.sharedHub)]);
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
    await persistStore(databaseStore);
  }
}

// One initialisation per function instance. On serverless cold starts the
// promise is shared by all requests that arrive before the database is ready,
// and a failed attempt is retried on the next request instead of being cached.
let databaseReadyPromise = null;
function ensureDatabaseReady() {
  if (!databaseReadyPromise) {
    databaseReadyPromise = initializeDatabase().catch((error) => {
      databaseReadyPromise = null;
      throw error;
    });
  }
  return databaseReadyPromise;
}

function readStore() {
  if (!databaseStore) {
    const error = new Error("Database is not ready. Import nexora_app.sql and verify DB_* environment variables.");
    error.status = 503;
    throw error;
  }
  return structuredClone(databaseStore);
}

function accountRowChanged(current, previous) {
  if (!previous) return true;
  return current.displayName !== previous.displayName
    || (current.email || "") !== (previous.email || "")
    || current.salt !== previous.salt
    || current.passwordHash !== previous.passwordHash
    || Boolean(current.isAdmin) !== Boolean(previous.isAdmin)
    || (current.lastLoginAt || null) !== (previous.lastLoginAt || null)
    || (current.lastSeenAt || null) !== (previous.lastSeenAt || null)
    || (current.createdAt || null) !== (previous.createdAt || null)
    || (current.updatedAt || null) !== (previous.updatedAt || null)
    || JSON.stringify(current.data || {}) !== JSON.stringify(previous.data || {});
}

// Writing the whole store on every change is unsafe on serverless: two warm
// instances would overwrite each other's changes with their stale snapshot.
// Only rows that actually changed are persisted, which keeps concurrent
// instances from reverting unrelated accounts.
async function persistStore(store, previous = null) {
  const changedAccountIds = Object.entries(store.accounts)
    .filter(([accountId, account]) => accountRowChanged(account, previous?.accounts?.[accountId]))
    .map(([accountId]) => accountId);
  const hubChanged = !previous || JSON.stringify(store.sharedHub || {}) !== JSON.stringify(previous.sharedHub || {});
  if (!changedAccountIds.length && !hubChanged) return;

  const connection = await databasePool.getConnection();
  try {
    await connection.beginTransaction();
    for (const accountId of changedAccountIds) {
      const account = store.accounts[accountId];
      await connection.query(
        `INSERT INTO accounts (account_id, display_name, email, salt, password_hash, account_data, is_admin, last_login_at, last_seen_at, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE display_name = VALUES(display_name), email = VALUES(email), salt = VALUES(salt), password_hash = VALUES(password_hash), account_data = VALUES(account_data), is_admin = VALUES(is_admin), last_login_at = VALUES(last_login_at), last_seen_at = VALUES(last_seen_at), updated_at = VALUES(updated_at)`,
        [accountId, account.displayName, account.email || null, account.salt, account.passwordHash, JSON.stringify(account.data), account.isAdmin ? 1 : 0, toMySqlDateTime(account.lastLoginAt), toMySqlDateTime(account.lastSeenAt), toMySqlDateTime(account.createdAt), toMySqlDateTime(account.updatedAt)]
      );
    }
    if (hubChanged) {
      await connection.query(
        `INSERT INTO app_state (state_key, state_value, updated_at) VALUES ('shared_hub', ?, NOW(3))
         ON DUPLICATE KEY UPDATE state_value = VALUES(state_value), updated_at = NOW(3)`,
        [JSON.stringify(store.sharedHub)]
      );
    }
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

function writeStore(store) {
  const normalized = normalizeStore(store);
  const previous = databaseStore;
  databaseStore = normalized;
  return persistStore(normalized, previous);
}

function accountIdFromName(displayName) {
  return String(displayName || "").trim().toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9\u0600-\u06ff-]/g, "").slice(0, 48);
}

function createAccountId(displayName, accounts) {
  const base = accountIdFromName(displayName).replace(/-+$/g, "").slice(0, 43);
  if (!base) return "";
  let accountId;
  do accountId = `${base}-${crypto.randomInt(1000, 10000)}`;
  while (accounts[accountId]);
  return accountId;
}

function hashPublicToken(token) {
  return crypto.createHmac("sha256", PUBLIC_TOKEN_SECRET).update(`nexora-public-profile:${token}`).digest("hex");
}

function publicProfileUrl(token) {
  return `${PUBLIC_TOKEN_ORIGIN}/u/${token}`;
}

async function publicTokenFields(accountId) {
  const token = await storedPublicToken(accountId);
  return token ? { publicToken: token, publicProfileUrl: publicProfileUrl(token) } : {};
}

function setPublicPageHeaders(res) {
  res.setHeader("Cache-Control", "private, no-store, max-age=0");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("Expires", "0");
  res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");
}

function publicNoStore(req, res, next) {
  setPublicPageHeaders(res);
  next();
}

function encryptPublicToken(token) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", PUBLIC_TOKEN_ENCRYPTION_KEY, iv);
  const ciphertext = Buffer.concat([cipher.update(token, "utf8"), cipher.final()]);
  return `v1.${iv.toString("base64url")}.${cipher.getAuthTag().toString("base64url")}.${ciphertext.toString("base64url")}`;
}

function decryptPublicToken(stored) {
  const parts = String(stored || "").split(".");
  if (parts.length !== 4 || parts[0] !== "v1") return "";
  try {
    const decipher = crypto.createDecipheriv("aes-256-gcm", PUBLIC_TOKEN_ENCRYPTION_KEY, Buffer.from(parts[1], "base64url"));
    decipher.setAuthTag(Buffer.from(parts[2], "base64url"));
    const token = Buffer.concat([decipher.update(Buffer.from(parts[3], "base64url")), decipher.final()]).toString("utf8");
    return PUBLIC_TOKEN_PATTERN.test(token) ? token : "";
  } catch {
    return "";
  }
}

async function readPublicTokenRow(accountId) {
  const [rows] = await databasePool.query(
    `SELECT public_token_hash, public_token_encrypted, public_token_revoked_at
     FROM accounts WHERE account_id = ? LIMIT 1`,
    [accountId]
  );
  return rows[0] || null;
}

async function hasActivePublicToken(accountId) {
  const row = await readPublicTokenRow(accountId);
  return Boolean(row && row.public_token_hash && !row.public_token_revoked_at);
}

async function storedPublicToken(accountId) {
  const row = await readPublicTokenRow(accountId);
  if (!row || !row.public_token_hash || row.public_token_revoked_at) return "";
  const token = decryptPublicToken(row.public_token_encrypted);
  if (!token) return "";
  const expected = Buffer.from(String(row.public_token_hash), "hex");
  const actual = Buffer.from(hashPublicToken(token), "hex");
  if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) return "";
  return token;
}

async function ensurePublicTokenEncryption(accountId, token) {
  const row = await readPublicTokenRow(accountId);
  if (!row || !row.public_token_hash || row.public_token_revoked_at || decryptPublicToken(row.public_token_encrypted)) return;
  const candidate = String(token || "");
  if (!PUBLIC_TOKEN_PATTERN.test(candidate)) return;
  const expected = Buffer.from(String(row.public_token_hash), "hex");
  const actual = Buffer.from(hashPublicToken(candidate), "hex");
  if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) return;
  await databasePool.query("UPDATE accounts SET public_token_encrypted = ? WHERE account_id = ?", [encryptPublicToken(candidate), accountId]);
}

async function issuePublicToken(accountId) {
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const token = crypto.randomBytes(24).toString("base64url");
    const hash = hashPublicToken(token);
    try {
      await databasePool.query(
        `UPDATE accounts
         SET public_token_hash = ?, public_token_encrypted = ?, public_token_created_at = NOW(3), public_token_revoked_at = NULL
         WHERE account_id = ?`,
        [hash, encryptPublicToken(token), accountId]
      );
      return token;
    } catch (error) {
      if (error?.code !== "ER_DUP_ENTRY" || attempt === 3) throw error;
    }
  }
  throw new Error("Could not create a unique public token.");
}

async function revokePublicToken(accountId) {
  await databasePool.query(
    `UPDATE accounts
     SET public_token_hash = NULL, public_token_encrypted = NULL, public_token_revoked_at = NOW(3)
     WHERE account_id = ?`,
    [accountId]
  );
}

async function activePublicToken(accountId, candidate = "") {
  const token = typeof candidate === "string" ? candidate : "";
  if (!PUBLIC_TOKEN_PATTERN.test(token)) return "";
  const [rows] = await databasePool.query(
    `SELECT public_token_hash, public_token_revoked_at FROM accounts WHERE account_id = ? LIMIT 1`,
    [accountId]
  );
  const row = rows[0];
  if (!row || row.public_token_revoked_at) return "";
  const candidateHash = hashPublicToken(token);
  const expected = Buffer.from(String(row.public_token_hash || ""), "hex");
  const actual = Buffer.from(candidateHash, "hex");
  if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) return "";
  return token;
}

function remapAccountReferences(value, changes) {
  if (Array.isArray(value)) return value.map((item) => remapAccountReferences(item, changes));
  if (!value || typeof value !== "object") return value;
  const accountReferenceKeys = new Set(["accountId", "creatorId", "authorId"]);
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, accountReferenceKeys.has(key) && changes.has(item) ? changes.get(item) : remapAccountReferences(item, changes)]));
}

function migrateLegacyAccountIds(store) {
  const changes = new Map();
  const taken = new Set(Object.keys(store.accounts));
  Object.entries(store.accounts).forEach(([oldId, account]) => {
    if (/^[a-z0-9\u0600-\u06ff-]+-\d{4}$/.test(oldId)) return;
    const base = accountIdFromName(account.displayName).replace(/-+$/g, "").slice(0, 43) || "student";
    let newId;
    do newId = `${base}-${crypto.randomInt(1000, 10000)}`;
    while (taken.has(newId));
    taken.add(newId);
    changes.set(oldId, newId);
  });
  if (!changes.size) return changes;
  const remappedAccounts = {};
  Object.entries(store.accounts).forEach(([oldId, account]) => {
    const accountId = changes.get(oldId) || oldId;
    remappedAccounts[accountId] = { ...account, data: remapAccountReferences(account.data, changes) };
  });
  store.accounts = remappedAccounts;
  store.sharedHub = remapAccountReferences(store.sharedHub, changes);
  return changes;
}

function normalizeEmail(value) {
  const email = String(value || "").trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : "";
}

function normalizeOtpCode(value) {
  return String(value || "")
    .replace(/[\u0660-\u0669]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[\u06f0-\u06f9]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/[^0-9]/g, "");
}

function hashResetCode(accountId, code) {
  return crypto.createHash("sha256").update(`${accountId}:${code}:${passwordResetSecret}`).digest("hex");
}

function mailTransport() {
  const user = String(process.env.SMTP_USER || "").trim();
  const pass = String(process.env.SMTP_PASSWORD || "");
  if (!user || !pass) return null;
  if (process.env.SMTP_HOST) {
    return nodemailer.createTransport({ host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 587), secure: String(process.env.SMTP_SECURE) === "true", auth: { user, pass } });
  }
  return nodemailer.createTransport({ service: "gmail", auth: { user, pass } });
}

function uniqueById(items) {
  const seen = new Set();
  return (Array.isArray(items) ? items : []).filter((item) => {
    if (!item?.id || seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

function normalizeGroupMembers(members) {
  const seen = new Set();
  return (Array.isArray(members) ? members : []).reduce((validMembers, member) => {
    const accountId = String(member?.accountId || "").trim();
    if (!accountId || seen.has(accountId)) return validMembers;
    seen.add(accountId);
    validMembers.push({
      ...member,
      accountId,
      displayName: String(member.displayName || "").trim().slice(0, 80),
      progress: Math.min(100, Math.max(0, Number(member.progress) || 0))
    });
    return validMembers;
  }, []);
}

function normalizeGroup(group) {
  const messages = Array.isArray(group?.messages) ? group.messages.filter((message) => message && typeof message === "object" && message.id).slice(-200) : [];
  return { ...(group || {}), members: normalizeGroupMembers(group?.members), messages, publicConsent: group?.publicConsent === true };
}

function mergeGroupMembersForActor(existingMembers, incomingMembers, actor, hasIncomingMembers) {
  const members = new Map(normalizeGroupMembers(existingMembers).map((member) => [member.accountId, { ...member }]));
  if (!hasIncomingMembers) return [...members.values()];
  const incomingSelf = normalizeGroupMembers(incomingMembers).find((member) => member.accountId === actor.accountId);
  if (incomingSelf) {
    const previous = members.get(actor.accountId) || {};
    members.set(actor.accountId, {
      ...previous,
      ...incomingSelf,
      accountId: actor.accountId,
      displayName: String(incomingSelf.displayName || previous.displayName || actor.displayName).trim().slice(0, 80),
      progress: Math.min(100, Math.max(0, Number(incomingSelf.progress) || 0))
    });
  } else {
    members.delete(actor.accountId);
  }
  return [...members.values()];
}

function mergeHubChildren(existingChildren, incomingChildren, actor, key, max = 500) {
  const existing = uniqueById(existingChildren).map((child) => ({ ...child }));
  const known = new Set(existing.map((child) => child.id));
  const additions = (Array.isArray(incomingChildren) ? incomingChildren : [])
    .filter((child) => child && typeof child === "object" && child.id && !known.has(child.id))
    .slice(0, max)
    .map((child) => ({
      ...child,
      authorId: actor.accountId,
      authorName: actor.displayName,
      ...(key === "questions" ? { best: false } : {})
    }));
  return [...existing, ...additions].slice(-max);
}

function mergeHubLikes(previous, incoming) {
  const current = Math.max(0, Number(previous?.likes) || 0);
  const proposed = Number(incoming?.likes);
  if (!Number.isFinite(proposed)) return current;
  return Math.max(0, Math.min(current + 1, Math.max(current - 1, Math.round(proposed))));
}

function createSharedHubItem(key, incoming, actor) {
  const item = { ...incoming, creatorId: actor.accountId, creatorName: actor.displayName };
  if (key === "groups") {
    const members = normalizeGroupMembers(incoming.members).filter((member) => member.accountId === actor.accountId);
    item.members = members.length
      ? members.map((member) => ({
          ...member,
          displayName: String(member.displayName || actor.displayName).trim().slice(0, 80),
          progress: Math.min(100, Math.max(0, Number(member.progress) || 0))
        }))
      : [{ accountId: actor.accountId, displayName: actor.displayName, progress: 0 }];
    item.messages = [];
  } else if (key === "posts") {
    item.likes = 0;
    item.replies = [];
  } else if (key === "questions") {
    item.answers = [];
  }
  return item;
}

function updateSharedHubItem(key, previous, incoming, actor, owner) {
  const base = owner
    ? { ...previous, ...incoming, creatorId: previous.creatorId || actor.accountId, creatorName: previous.creatorName || actor.displayName }
    : { ...previous };
  if (key === "groups") {
    base.members = mergeGroupMembersForActor(previous.members, incoming.members, actor, Array.isArray(incoming.members));
    const isMember = base.members.some((member) => member.accountId === actor.accountId);
    base.messages = isMember
      ? mergeHubChildren(previous.messages, incoming.messages, actor, "groups", 200)
      : uniqueById(previous.messages).slice(-200);
    // Only the group creator may turn public message sharing on or off.
    base.publicConsent = owner ? incoming.publicConsent === true : previous.publicConsent === true;
  } else if (key === "posts") {
    base.likes = mergeHubLikes(previous, incoming);
    base.replies = mergeHubChildren(previous.replies, incoming.replies, actor, "posts", 500);
  } else if (key === "questions") {
    base.answers = mergeHubChildren(previous.answers, incoming.answers, actor, "questions", 500);
    if (owner) {
      const incomingAnswers = new Map((Array.isArray(incoming.answers) ? incoming.answers : []).map((answer) => [answer?.id, answer]));
      let bestSeen = false;
      base.answers = base.answers.map((answer) => {
        const best = Boolean(incomingAnswers.get(answer.id)?.best) && !bestSeen;
        if (best) bestSeen = true;
        return { ...answer, best };
      });
    }
  }
  return base;
}

function mergeSharedHub(baseHub, incomingHub, actorOrId, deleted = {}) {
  const actor = typeof actorOrId === "string"
    ? { accountId: actorOrId, displayName: actorOrId }
    : {
        accountId: String(actorOrId?.accountId || "").trim(),
        displayName: String(actorOrId?.displayName || actorOrId?.accountId || "Student").trim().slice(0, 80)
      };
  const next = normalizeSharedHub(baseHub);
  hubSharedKeys.forEach((key) => {
    if (key === "subjects") {
      const deletedSubjects = new Set((Array.isArray(deleted.subjects) ? deleted.subjects : []).map((subject) => String(subject).trim()).filter(Boolean));
      next.subjects = [...new Set([...(next.subjects || []), ...(Array.isArray(incomingHub?.subjects) ? incomingHub.subjects : [])].map((subject) => String(subject).trim()).filter(Boolean))]
        .filter((subject) => !deletedSubjects.has(subject))
        .slice(0, 7);
      return;
    }
    const requestedDeletes = new Set(Array.isArray(deleted[key]) ? deleted[key] : []);
    const existing = new Map(next[key].map((item) => [item.id, item]));
    const removed = new Set();
    requestedDeletes.forEach((id) => {
      const item = existing.get(id);
      if (!item) return;
      if (item.creatorId && item.creatorId !== actor.accountId) return;
      existing.delete(id);
      removed.add(id);
    });
    (Array.isArray(incomingHub?.[key]) ? incomingHub[key] : []).forEach((item) => {
      if (!item?.id || removed.has(item.id)) return;
      const previous = existing.get(item.id);
      if (!previous) {
        existing.set(item.id, createSharedHubItem(key, item, actor));
        return;
      }
      const owner = !previous.creatorId || previous.creatorId === actor.accountId;
      existing.set(item.id, updateSharedHubItem(key, previous, item, actor, owner));
    });
    next[key] = [...existing.values()];
  });
  return normalizeSharedHub(next);
}

function normalizeSharedHub(hub = {}) {
  const shared = { ...structuredClone(emptyHub), ...hub };
  // Spam cleanup: these injected posts must never be stored or returned again,
  // even if an older browser tab tries to sync its stale hub back to the server.
  shared.posts = (Array.isArray(shared.posts) ? shared.posts : [])
    .filter((post) => !/profile\s*injection/i.test(String(post?.title || "")));
  hubSharedKeys.forEach((key) => {
    if (key === "subjects") {
      shared.subjects = [...new Set((Array.isArray(shared.subjects) ? shared.subjects : []).map((subject) => String(subject).trim()).filter(Boolean))].slice(0, 7);
      return;
    }
    if (key === "groups") {
      shared.groups = uniqueById(shared.groups).map(normalizeGroup);
      return;
    }
    shared[key] = uniqueById(shared[key]);
  });
  const resourceSubjects = shared.resources.map((resource) => resource.subject || resource.category).filter(Boolean);
  shared.subjects = [...new Set([...(shared.subjects || []), ...resourceSubjects].map((subject) => String(subject).trim()).filter(Boolean))].slice(0, 7);
  return shared;
}

function accountHubPersonal(hub = {}) {
  return {
    joinedGroupIds: Array.isArray(hub.joinedGroupIds) ? hub.joinedGroupIds : [],
    likedPostIds: Array.isArray(hub.likedPostIds) ? hub.likedPostIds : [],
    points: Number.isFinite(Number(hub.points)) ? Number(hub.points) : 0,
    badges: Array.isArray(hub.badges) ? hub.badges : ["New Member"],
    unlocked: Array.isArray(hub.unlocked) ? hub.unlocked : []
  };
}

function mergeAccountHub(accountHub, sharedHub) {
  return { ...normalizeSharedHub(sharedHub), ...accountHubPersonal(accountHub) };
}

function normalizeStore(store = emptyStore()) {
  const normalized = { accounts: store.accounts || {}, sharedHub: normalizeSharedHub(store.sharedHub) };
  Object.entries(normalized.accounts).forEach(([accountId, account]) => {
    const hub = account?.data?.hub;
    if (hub) {
      normalized.sharedHub = mergeSharedHub(normalized.sharedHub, hub, accountId);
      account.data.hub = accountHubPersonal(hub);
    }
  });
  Object.entries(normalized.accounts).forEach(([accountId, account]) => {
    const joinedGroupIds = account?.data?.hub?.joinedGroupIds || [];
    const displayName = String(account?.displayName || accountId).trim();
    joinedGroupIds.forEach((groupId) => {
      const group = normalized.sharedHub.groups.find((item) => item.id === groupId);
      if (!group || group.members.some((member) => member.accountId === accountId)) return;
      group.members.push({ accountId, displayName, progress: 0 });
    });
  });
  const accountNames = new Map(Object.entries(normalized.accounts).map(([accountId, account]) => [accountId, String(account?.displayName || accountId).trim()]));
  normalized.sharedHub.groups.forEach((group) => {
    group.members.forEach((member) => {
      if (!member.displayName) member.displayName = accountNames.get(member.accountId) || member.accountId;
    });
  });
  return normalized;
}

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.pbkdf2Sync(String(password), salt, 100000, 32, "sha256").toString("hex");
  return { salt, hash };
}

function verifyPassword(password, account) {
  const { hash } = hashPassword(password, account.salt);
  return crypto.timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(account.passwordHash, "hex"));
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function createAccountToken(accountId, account) {
  const sessionId = crypto.randomBytes(32).toString("base64url");
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const payload = Buffer.from(JSON.stringify({ accountId, sessionId, expiresAt })).toString("base64url");
  const signature = crypto.createHmac("sha256", account.passwordHash).update(payload).digest("base64url");
  await databasePool.query(
    "INSERT INTO account_sessions (session_id, account_id, expires_at) VALUES (?, ?, ?)",
    [sessionId, accountId, new Date(expiresAt)]
  );
  return `${payload}.${signature}`;
}

async function requireAccountToken(req, res, next) {
  try {
    const token = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
    const [payload, signature] = token.split(".");
    if (!payload || !signature) return res.status(401).json({ message: "Sign in again to use this feature." });

    let decoded;
    try {
      decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    } catch {
      return res.status(401).json({ message: "Your session is invalid. Sign in again." });
    }
    const accountId = accountIdFromName(decoded?.accountId);
    const account = readStore().accounts[accountId];
    if (!account || !Number.isFinite(decoded?.expiresAt) || decoded.expiresAt <= Date.now()) {
      return res.status(401).json({ message: "Your session expired. Sign in again." });
    }
    const expected = crypto.createHmac("sha256", account.passwordHash).update(payload).digest("base64url");
    const providedBuffer = Buffer.from(signature);
    const expectedBuffer = Buffer.from(expected);
    if (providedBuffer.length !== expectedBuffer.length || !crypto.timingSafeEqual(providedBuffer, expectedBuffer)) {
      return res.status(401).json({ message: "Your session is invalid. Sign in again." });
    }
    if (decoded.sessionId) {
      const sessionId = String(decoded.sessionId);
      const [sessions] = await databasePool.query(
        "SELECT session_id FROM account_sessions WHERE session_id = ? AND account_id = ? AND revoked_at IS NULL AND expires_at > NOW(3) LIMIT 1",
        [sessionId, accountId]
      );
      if (!sessions.length) return res.status(401).json({ message: "Your session was signed out. Sign in again." });
      req.sessionId = sessionId;
    }
    req.assistantAccountId = accountId;
    req.isAdmin = Boolean(account.isAdmin);
    next();
  } catch (error) {
    next(error);
  }
}

async function revokeAccountSessions(accountId) {
  await databasePool.query("UPDATE account_sessions SET revoked_at = NOW(3) WHERE account_id = ? AND revoked_at IS NULL", [accountId]);
}

function faceEncryptionKey() {
  if (!faceBiometricSecret || faceBiometricSecret.length < 16) return null;
  return crypto.createHash("sha256").update(faceBiometricSecret).digest();
}

function normalizeFaceTemplate(value) {
  if (!Array.isArray(value) || value.length !== FACE_TEMPLATE_BITS || value.some((bit) => bit !== 0 && bit !== 1)) return null;
  return value;
}

// Accepts the original single-array template, the multi-sample v2 payload, and
// legacy descriptors stored alongside new ones, so old enrollments keep working.
function parseFaceTemplates(value) {
  const clean = (items) => (Array.isArray(items) ? items.map(normalizeFaceTemplate).filter(Boolean).slice(-FACE_TEMPLATE_LIMIT) : []);
  if (Array.isArray(value)) {
    const legacyTemplate = normalizeFaceTemplate(value);
    return legacyTemplate ? { templates: [], legacyTemplates: [legacyTemplate] } : null;
  }
  if (!value || typeof value !== "object") return null;
  const result = { templates: clean(value.templates), legacyTemplates: clean(value.legacyTemplates) };
  return result.templates.length || result.legacyTemplates.length ? result : null;
}

function encryptFaceTemplates(templates, legacyTemplates) {
  const key = faceEncryptionKey();
  if (!key) return null;
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const payload = JSON.stringify({
    v: 2,
    templates: templates.slice(-FACE_TEMPLATE_LIMIT),
    legacyTemplates: legacyTemplates.slice(-FACE_TEMPLATE_LIMIT)
  });
  const ciphertext = Buffer.concat([cipher.update(payload, "utf8"), cipher.final()]);
  return { ciphertext: ciphertext.toString("base64"), iv: iv.toString("base64url"), tag: cipher.getAuthTag().toString("base64url") };
}

function decryptFaceTemplates(profile) {
  const key = faceEncryptionKey();
  if (!key) return null;
  try {
    const decipher = crypto.createDecipheriv("aes-256-gcm", key, Buffer.from(profile.template_iv, "base64url"));
    decipher.setAuthTag(Buffer.from(profile.template_tag, "base64url"));
    const parsed = JSON.parse(Buffer.concat([decipher.update(Buffer.from(profile.template_ciphertext, "base64")), decipher.final()]).toString("utf8"));
    return parseFaceTemplates(parsed);
  } catch { return null; }
}

function faceTemplateDistance(a, b) {
  let different = 0;
  for (let index = 0; index < FACE_TEMPLATE_BITS; index += 1) different += a[index] === b[index] ? 0 : 1;
  return different / FACE_TEMPLATE_BITS;
}

async function sendAuthenticatedAccount(res, accountId, authenticationMethod) {
  const store = readStore();
  const account = store.accounts[accountId];
  if (!account) return res.status(401).json({ code: "AUTH_REQUIRED", message: "Find your account and sign in again." });
  const now = new Date().toISOString();
  account.lastLoginAt = now;
  account.lastSeenAt = now;
  account.updatedAt = now;
  await writeStore(store);
  res.json({ accountId, displayName: account.displayName, recoveryEmail: account.email || "", isAdmin: Boolean(account.isAdmin), token: await createAccountToken(accountId, account), authenticationMethod, ...(await publicTokenFields(accountId)), data: { ...account.data, hub: mergeAccountHub(account.data.hub, store.sharedHub) } });
}

function createProfile(displayName, accountId) {
  return {
    user: {
      accountId,
      displayName,
      profile: { displayName, age: "", country: "", educationLevel: "" },
      points: 0,
      badges: ["Student learner"],
      streak: 1,
      goals: [],
      roadmap: [],
      assessments: {},
      accessibility: { fontScale: 1, highContrast: false, readingMode: false }
    },
    sis: { goals: [], sessions: [], tasks: [], timerLogs: [], activityDates: [], unlocked: [] },
    hub: { groups: [], joinedGroupIds: [], posts: [], questions: [], notes: [], subjects: [], resources: [], points: 0, badges: ["New Member"], unlocked: [] },
    inc: null,
    assistantChats: [],
    futureChats: [],
    voiceConversations: []
  };
}

function assistantRateLimit(req, res, next) {
  const now = Date.now();
  const windowMs = 60_000;
  const limit = 10;
  const address = req.ip || req.socket.remoteAddress || "unknown";
  const timestamps = (assistantRequests.get(address) || []).filter((timestamp) => now - timestamp < windowMs);
  if (timestamps.length >= limit) return res.status(429).json({ message: "Too many assistant requests. Please wait a minute and try again." });
  timestamps.push(now);
  assistantRequests.set(address, timestamps);
  next();
}

function getAccountForAssistant(accountId, res) {
  const normalizedId = accountIdFromName(accountId);
  const store = readStore();
  const account = store.accounts[normalizedId];
  if (!account) {
    res.status(404).json({ message: "Account not found." });
    return null;
  }
  account.data.assistantChats = Array.isArray(account.data.assistantChats) ? account.data.assistantChats : [];
  account.data.futureChats = Array.isArray(account.data.futureChats) ? account.data.futureChats : [];
  return { normalizedId, account, store };
}

function getAccountForVoice(accountId, res) {
  const record = getAccountForAssistant(accountId, res);
  if (!record) return null;
  record.account.data.voiceConversations = Array.isArray(record.account.data.voiceConversations)
    ? record.account.data.voiceConversations
    : [];
  return record;
}

function voiceRateLimit(req, res, next) {
  const now = Date.now();
  const windowMs = 60_000;
  const limit = 6;
  const address = req.ip || req.socket.remoteAddress || "unknown";
  const timestamps = (voiceRequests.get(address) || []).filter((timestamp) => now - timestamp < windowMs);
  if (timestamps.length >= limit) return res.status(429).json({ message: "Too many voice assistant requests. Please wait a minute and try again." });
  timestamps.push(now);
  voiceRequests.set(address, timestamps);
  next();
}

function ttsCacheKey(text) {
  return crypto.createHash("sha256")
    .update(`${ELEVENLABS_MODEL_ID}|${ELEVENLABS_VOICE_ID}|${ELEVENLABS_STABILITY}|${ELEVENLABS_SIMILARITY}|${text}`)
    .digest("hex");
}

function sendCachedTts(res, audio) {
  res.setHeader("Content-Type", "audio/mpeg");
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("X-TTS-Cache", "HIT");
  res.setHeader("Content-Length", audio.length);
  res.send(audio);
}

function ttsRateLimit(req, res, next) {
  // Cached audio costs nothing and is served instantly (e.g. repeat greeting).
  const cachedText = typeof req.body?.text === "string" ? req.body.text.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim().slice(0, TTS_MAX_CHARS) : "";
  if (cachedText && ttsAudioCache.has(ttsCacheKey(cachedText))) return next();
  const now = Date.now();
  const windowMs = 60_000;
  const limit = 12;
  const address = `${req.ip || req.socket.remoteAddress || "unknown"}:${req.assistantAccountId || "unknown"}`;
  const timestamps = (ttsRequests.get(address) || []).filter((timestamp) => now - timestamp < windowMs);
  if (timestamps.length >= limit) return res.status(429).json({ message: "Too many read-aloud requests. Please wait a minute and try again." });
  timestamps.push(now);
  ttsRequests.set(address, timestamps);
  next();
}

async function createTtsHandler(req, res) {
  if (!ELEVENLABS_API_KEY) return res.status(503).json({ message: "Read-aloud is not configured on this server yet." });

  const rawText = typeof req.body?.text === "string" ? req.body.text : "";
  const text = rawText.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim().slice(0, TTS_MAX_CHARS);
  if (!text) return res.status(400).json({ message: "Select some text to read aloud first." });

  const cacheKey = ttsCacheKey(text);
  const cached = ttsAudioCache.get(cacheKey);
  if (cached) return sendCachedTts(res, cached);

  const controller = new AbortController();
  // One deadline for the whole upstream call, including reading the body.
  const timeout = setTimeout(() => controller.abort(), 15_000);
  try {
    let upstream;
    try {
      upstream = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(ELEVENLABS_VOICE_ID)}`, {
        method: "POST",
        headers: {
          "xi-api-key": ELEVENLABS_API_KEY,
          "Content-Type": "application/json",
          Accept: "audio/mpeg"
        },
        body: JSON.stringify({
          text,
          model_id: ELEVENLABS_MODEL_ID,
          voice_settings: {
            stability: ELEVENLABS_STABILITY,
            similarity_boost: ELEVENLABS_SIMILARITY
          }
        }),
        signal: controller.signal
      });
    } catch (error) {
      logSoft("ElevenLabs text-to-speech request failed:", error.name === "AbortError" ? "timeout" : error.message);
      return ttsUnavailable(res);
    }

    if (!upstream.ok) {
      let detail = "";
      try {
        const body = await upstream.json();
        detail = String(body?.detail?.message || body.message || body.error || "");
      } catch { /* ElevenLabs error bodies are not always JSON */ }
      logSoft("ElevenLabs text-to-speech error:", upstream.status, detail);
      return ttsUnavailable(res);
    }

    const audio = Buffer.from(await upstream.arrayBuffer());
    if (!audio.length) return ttsUnavailable(res);
    ttsAudioCache.set(cacheKey, audio);
    while (ttsAudioCache.size > TTS_CACHE_LIMIT) ttsAudioCache.delete(ttsAudioCache.keys().next().value);
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("X-TTS-Cache", "MISS");
    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Content-Length", audio.length);
    res.send(audio);
  } finally {
    clearTimeout(timeout);
  }
}

function createRateLimiter({ windowMs, limit, message, key }) {
  const attempts = new Map();
  const middleware = (req, res, next) => {
    const now = Date.now();
    const bucketKey = String(key(req) || "unknown");
    const timestamps = (attempts.get(bucketKey) || []).filter((timestamp) => now - timestamp < windowMs);
    if (timestamps.length >= limit) {
      const retryAfter = Math.max(1, Math.ceil((windowMs - (now - timestamps[0])) / 1000));
      res.setHeader("Retry-After", String(retryAfter));
      return res.status(429).json({ code: "RATE_LIMITED", message });
    }
    timestamps.push(now);
    attempts.set(bucketKey, timestamps);
    if (attempts.size > 5_000) {
      for (const [keyName, values] of attempts) {
        if (!values.some((timestamp) => now - timestamp < windowMs)) attempts.delete(keyName);
      }
    }
    next();
  };
  middleware.attempts = attempts;
  return middleware;
}

const AUTH_WINDOW_MS = 15 * 60 * 1000;
const authAttempts = new Map();

function requestAddress(req) {
  return String(req.ip || req.socket.remoteAddress || "unknown");
}

function authAttemptKeys(req) {
  const keys = [`ip:${requestAddress(req)}`];
  const identity = accountIdFromName(req.body?.accountId || req.body?.displayName || "");
  if (identity) keys.push(`account:${identity}`);
  return keys;
}

function authRateLimit(req, res, next) {
  const now = Date.now();
  const keys = authAttemptKeys(req);
  const ipLimit = 30;
  const accountLimit = 10;
  for (const key of keys) {
    const timestamps = (authAttempts.get(key) || []).filter((timestamp) => now - timestamp < AUTH_WINDOW_MS);
    const limit = key.startsWith("account:") ? accountLimit : ipLimit;
    if (timestamps.length >= limit) {
      const retryAfter = Math.max(1, Math.ceil((AUTH_WINDOW_MS - (now - timestamps[0])) / 1000));
      res.setHeader("Retry-After", String(retryAfter));
      return res.status(429).json({ message: "Too many sign-in attempts. Please wait a few minutes and try again." });
    }
    timestamps.push(now);
    authAttempts.set(key, timestamps);
  }
  req.authAttemptKeys = keys;
  next();
}

async function authFailureDelay(req) {
  const key = req.authAttemptKeys?.find((item) => item.startsWith("account:")) || req.authAttemptKeys?.[0];
  const count = key ? (authAttempts.get(key) || []).length : 0;
  const delay = Math.min(1500, Math.max(0, count - 2) * 300);
  if (delay) await sleep(delay);
}

function authRateLimitSuccess(req) {
  const keys = req.authAttemptKeys || [];
  keys.filter((key) => key.startsWith("account:")).forEach((key) => authAttempts.delete(key));
}

const webauthnLoginOptionsLimit = createRateLimiter({
  windowMs: 60_000,
  limit: 20,
  message: "Too many Face ID attempts. Please wait a minute and try again.",
  key: (req) => `ip:${requestAddress(req)}`
});

const webauthnLoginVerifyLimit = createRateLimiter({
  windowMs: 60_000,
  limit: 20,
  message: "Too many Face ID attempts. Please wait a minute and try again.",
  key: (req) => `ip:${requestAddress(req)}`
});

const webauthnManageLimit = createRateLimiter({
  windowMs: 60_000,
  limit: 20,
  message: "Too many Face ID management requests. Please wait a minute and try again.",
  key: (req) => `account:${req.assistantAccountId || requestAddress(req)}`
});

const faceLoginLimit = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: "Too many face verification attempts. Please use your password or try again later.",
  key: (req) => requestAddress(req)
});

async function faceProfileStatusHandler(req, res) {
  const [rows] = await databasePool.query("SELECT template_ciphertext, template_iv, template_tag, enrolled_at, last_verified_at FROM account_face_profiles WHERE account_id = ? LIMIT 1", [req.assistantAccountId]);
  const [counts] = await databasePool.query("SELECT COUNT(*) AS total FROM account_face_profiles");
  const profile = rows[0];
  const savedTemplates = profile ? decryptFaceTemplates(profile) : null;
  // Each enrollment stores one descriptor per algorithm; report enrollments, not descriptors.
  const profileCount = Math.max(savedTemplates?.templates.length || 0, savedTemplates?.legacyTemplates.length || 0);
  res.json({
    enrolled: profileCount > 0,
    profileCount,
    enrolledAt: profile?.enrolled_at || null,
    lastVerifiedAt: profile?.last_verified_at || null,
    totalEnrolled: Number(counts[0]?.total) || 0
  });
}

async function faceEnrollmentHandler(req, res) {
  const password = String(req.body?.password || "");
  const template = normalizeFaceTemplate(req.body?.template);
  const legacyTemplate = normalizeFaceTemplate(req.body?.legacyTemplate);
  if (!template && !legacyTemplate) return res.status(400).json({ code: "INVALID_FACE_TEMPLATE", message: "The face scan was incomplete. Please try again." });
  const store = readStore();
  const account = store.accounts[req.assistantAccountId];
  if (!account || !verifyPassword(password, account)) return res.status(401).json({ code: "FRESH_AUTH_REQUIRED", message: "Enter your current password to save a face scan." });
  const [existing] = await databasePool.query("SELECT template_ciphertext, template_iv, template_tag FROM account_face_profiles WHERE account_id = ? LIMIT 1", [req.assistantAccountId]);
  const previous = existing[0] ? decryptFaceTemplates(existing[0]) : null;
  const templates = [...(previous?.templates || []), ...(template ? [template] : [])];
  const legacyTemplates = [...(previous?.legacyTemplates || []), ...(legacyTemplate ? [legacyTemplate] : [])];
  const encrypted = encryptFaceTemplates(templates, legacyTemplates);
  if (!encrypted) return res.status(503).json({ code: "FACE_SECRET_MISSING", message: "Face sign-in is not configured on the server yet." });
  await databasePool.query(
    `INSERT INTO account_face_profiles (account_id, template_ciphertext, template_iv, template_tag, template_version)
     VALUES (?, ?, ?, ?, 2)
     ON DUPLICATE KEY UPDATE template_ciphertext = VALUES(template_ciphertext), template_iv = VALUES(template_iv), template_tag = VALUES(template_tag), template_version = 2, last_verified_at = NULL, updated_at = NOW(3)`,
    [req.assistantAccountId, encrypted.ciphertext, encrypted.iv, encrypted.tag]
  );
  res.status(201).json({ ok: true });
}

async function faceProfileDeleteHandler(req, res) {
  const fresh = await verifyPasswordForFreshAuth(req, res);
  if (!fresh) return;
  await databasePool.query("DELETE FROM account_face_profiles WHERE account_id = ?", [req.assistantAccountId]);
  res.json({ ok: true });
}

async function faceLoginHandler(req, res) {
  const template = normalizeFaceTemplate(req.body?.template);
  const legacyTemplate = normalizeFaceTemplate(req.body?.legacyTemplate);
  if (!template && !legacyTemplate) return res.status(400).json({ code: "INVALID_FACE_SCAN", message: "Complete the face scan." });
  const [profiles] = await databasePool.query("SELECT account_id, template_ciphertext, template_iv, template_tag FROM account_face_profiles");
  if (!profiles.length) return res.status(404).json({ code: "FACE_NOT_ENROLLED", message: "No saved face scans are available yet." });
  let closest = null;
  for (const profile of profiles) {
    const saved = decryptFaceTemplates(profile);
    if (!saved) continue;
    const comparisons = [
      ...(template ? saved.templates.map((savedTemplate) => faceTemplateDistance(savedTemplate, template)) : []),
      ...(legacyTemplate ? saved.legacyTemplates.map((savedTemplate) => faceTemplateDistance(savedTemplate, legacyTemplate)) : [])
    ];
    for (const distance of comparisons) {
      if (!closest || distance < closest.distance) closest = { accountId: profile.account_id, distance };
    }
  }
  // The closest profile must also meet the similarity threshold; no account name is needed from the user.
  if (!closest || closest.distance > faceMatchThreshold) {
    console.warn(`[face-login] mismatch: best distance ${closest?.distance?.toFixed(3) ?? "n/a"} > threshold ${faceMatchThreshold.toFixed(3)}`);
    await authFailureDelay({ authAttemptKeys: [`ip:${requestAddress(req)}`] });
    return res.status(401).json({ code: "FACE_MISMATCH", message: "The face scan did not match a saved account." });
  }
  await databasePool.query("UPDATE account_face_profiles SET last_verified_at = NOW(3) WHERE account_id = ?", [closest.accountId]);
  return sendAuthenticatedAccount(res, closest.accountId, "camera-face");
}

const passwordResetLimit = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 6,
  message: "Too many password recovery requests. Please wait a few minutes and try again.",
  key: (req) => `ip:${requestAddress(req)}`
});

const passwordResetConfirmLimit = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 12,
  message: "Too many password reset attempts. Please wait a few minutes and try again.",
  key: (req) => `ip:${requestAddress(req)}`
});

// Public QR profile reads and group-read updates are unauthenticated, so keep
// the bucket bounded while allowing 3-second polling plus read updates.
const publicProfileLimit = createRateLimiter({
  windowMs: 60_000,
  limit: 120,
  message: "Too many public profile requests. Please wait a minute and try again.",
  key: (req) => `ip:${requestAddress(req)}`
});
const dynamicIslandLimit = createRateLimiter({
  windowMs: 60_000,
  limit: 60,
  message: "Too many Dynamic Island requests. Please wait a minute and try again.",
  key: (req) => `ip:${requestAddress(req)}`
});
const publicMessageLimit = createRateLimiter({
  windowMs: 60_000,
  limit: 30,
  message: "Too many messages. Please wait a minute and try again.",
  key: (req) => `ip:${requestAddress(req)}|token:${String(req.params?.token || "")}`
});

function webauthnRequestOriginAllowed(req, res) {
  const origin = String(req.get("origin") || "").trim();
  if (!origin) return true;
  const config = webauthn.getWebAuthnConfig();
  let requestOrigin = "";
  try {
    requestOrigin = new URL(origin).origin;
  } catch {
    requestOrigin = "";
  }
  if (requestOrigin && requestOrigin === config.origin) return true;
  res.status(409).json({
    code: "WEBAUTHN_ORIGIN_MISMATCH",
    message: `Face ID is available at ${config.origin}. Open NEXORA there and try again.`
  });
  return false;
}

function webauthnConfiguration(res) {
  const config = webauthn.getWebAuthnConfig();
  if (!config.configured) {
    res.status(503).json({
      code: "WEBAUTHN_NOT_CONFIGURED",
      message: "Face ID is not configured on this server. Set WEBAUTHN_RP_ID and WEBAUTHN_ORIGIN."
    });
    return null;
  }
  return config;
}

function registrationBodyAccountMismatch(req, res) {
  const supplied = accountIdFromName(req.body?.accountId || "");
  if (supplied && supplied !== req.assistantAccountId) {
    res.status(403).json({ code: "ACCOUNT_MISMATCH", message: "You can only manage Face ID for your own account." });
    return true;
  }
  return false;
}

function safeCredentialLabel(value) {
  const label = String(value || "").trim().replace(/[\u0000-\u001f\u007f]/g, "").slice(0, 80);
  return label || "Passkey";
}

async function activeCredentialsForAccount(accountId) {
  const [rows] = await databasePool.query(
    `SELECT id, credential_id, account_id, user_handle, public_key, counter, transports, device_type, backed_up, aaguid, label, created_at, last_used_at, revoked_at
     FROM webauthn_credentials
     WHERE account_id = ? AND revoked_at IS NULL
     ORDER BY created_at ASC, id ASC`,
    [accountId]
  );
  return rows;
}

async function activeCredentialCount(accountId) {
  const [rows] = await databasePool.query(
    "SELECT COUNT(*) AS total FROM webauthn_credentials WHERE account_id = ? AND revoked_at IS NULL",
    [accountId]
  );
  return Number(rows[0]?.total) || 0;
}

async function immutableUserHandleForAccount(accountId) {
  const [rows] = await databasePool.query(
    "SELECT user_handle FROM webauthn_credentials WHERE account_id = ? ORDER BY id ASC LIMIT 1",
    [accountId]
  );
  if (rows[0]?.user_handle) return rows[0].user_handle;
  return webauthn.deriveUserHandle(accountId, webauthn.getWebAuthnConfig());
}

async function createChallengeRecord({ accountId = null, ceremony, userHandle = null, config }) {
  const challenge = crypto.randomBytes(32).toString("base64url");
  const challengeId = crypto.randomUUID();
  const challengeHash = webauthn.hashChallenge(challenge, config);
  const expiresAt = new Date(Date.now() + config.challengeTTLMs);
  await databasePool.query(
    "DELETE FROM webauthn_challenges WHERE expires_at < DATE_SUB(NOW(3), INTERVAL 1 DAY) OR (used_at IS NOT NULL AND used_at < DATE_SUB(NOW(3), INTERVAL 1 DAY))"
  );
  await databasePool.query(
    `INSERT INTO webauthn_challenges (challenge_id, account_id, ceremony, challenge_hash, user_handle, expires_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [challengeId, accountId, ceremony, challengeHash, userHandle, expiresAt]
  );
  return { challenge, challengeId, challengeHash, expiresAt };
}

async function claimChallenge({ challengeId, ceremony, accountId = null, requireAccount = false }) {
  const id = String(challengeId || "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const params = [id, ceremony];
  let where = "challenge_id = ? AND ceremony = ? AND used_at IS NULL AND expires_at > NOW(3)";
  if (requireAccount) {
    if (!accountId) return null;
    where += " AND account_id = ?";
    params.push(accountId);
  }
  const [result] = await databasePool.query(
    `UPDATE webauthn_challenges SET used_at = NOW(3) WHERE ${where}`,
    params
  );
  if (!result.affectedRows) return null;
  const [rows] = await databasePool.query(
    `SELECT challenge_id, account_id, ceremony, challenge_hash, user_handle, expires_at, used_at, created_at
     FROM webauthn_challenges WHERE challenge_id = ? LIMIT 1`,
    [id]
  );
  return rows[0] || null;
}

function safeCredentialSummary(row) {
  let transports = [];
  try {
    transports = webauthn.parseTransports(row.transports);
  } catch {
    transports = [];
  }
  return {
    id: String(row.id),
    credentialId: row.credential_id,
    label: row.label || "Passkey",
    deviceType: row.device_type || "unknown",
    backedUp: Boolean(row.backed_up),
    transports,
    createdAt: row.created_at ? new Date(row.created_at).toISOString() : null,
    lastUsedAt: row.last_used_at ? new Date(row.last_used_at).toISOString() : null
  };
}

async function verifyPasswordForFreshAuth(req, res, action = "manage Face ID") {
  const password = String(req.body?.password || "");
  if (!password || password.length > PASSWORD_MAX_LENGTH) {
    res.status(400).json({ code: "PASSWORD_REQUIRED", message: "Enter your current password to continue." });
    return null;
  }
  const store = readStore();
  const account = store.accounts[req.assistantAccountId];
  if (!account) {
    res.status(401).json({ code: "AUTH_REQUIRED", message: `Sign in again to ${action}.` });
    return null;
  }
  if (!verifyPassword(password, account)) {
    await authFailureDelay({ authAttemptKeys: [`account:${req.assistantAccountId}`] });
    res.status(401).json({ code: "PASSWORD_INVALID", message: "The password you entered is not correct." });
    return null;
  }
  return { account, store };
}

async function handleWebAuthnRegisterOptions(req, res) {
  if (!webauthnRequestOriginAllowed(req, res)) return;
  if (registrationBodyAccountMismatch(req, res)) return;
  const config = webauthnConfiguration(res);
  if (!config) return;
  const fresh = await verifyPasswordForFreshAuth(req, res);
  if (!fresh) return;
  const accountId = req.assistantAccountId;
  const count = await activeCredentialCount(accountId);
  if (count >= 10) {
    return res.status(409).json({ code: "CREDENTIAL_LIMIT", message: "You can register up to 10 Face ID credentials on this account." });
  }
  const credentials = await activeCredentialsForAccount(accountId);
  const userHandle = await immutableUserHandleForAccount(accountId);
  const options = await webauthn.buildRegistrationOptions({
    config,
    userHandle,
    userName: accountId,
    userDisplayName: fresh.account.displayName || accountId,
    excludeCredentials: credentials
  });
  const challenge = await createChallengeRecord({
    accountId,
    ceremony: "registration",
    userHandle,
    config
  });
  // Keep the exact challenge we generated and store only its HMAC.
  options.challenge = challenge.challenge;
  await databasePool.query(
    "UPDATE webauthn_challenges SET challenge_hash = ? WHERE challenge_id = ?",
    [webauthn.hashChallenge(options.challenge, config), challenge.challengeId]
  );
  res.json({ challengeId: challenge.challengeId, options });
}

async function handleWebAuthnRegisterVerify(req, res) {
  if (!webauthnRequestOriginAllowed(req, res)) return;
  if (registrationBodyAccountMismatch(req, res)) return;
  const config = webauthnConfiguration(res);
  if (!config) return;
  const accountId = req.assistantAccountId;
  const challenge = await claimChallenge({ challengeId: req.body?.challengeId, ceremony: "registration", accountId, requireAccount: true });
  if (!challenge) {
    return res.status(400).json({ code: "WEBAUTHN_CHALLENGE_INVALID", message: "This Face ID setup request expired. Start again." });
  }
  const response = req.body?.response;
  if (!response || typeof response !== "object" || typeof response.id !== "string") {
    return res.status(400).json({ code: "WEBAUTHN_RESPONSE_INVALID", message: "The Face ID registration response is invalid." });
  }
  let verification;
  try {
    const expectedChallenge = webauthn.challengeFromClientData(response);
    if (!expectedChallenge || !webauthn.challengeHashMatches(challenge.challenge_hash, config)(expectedChallenge)) {
      return res.status(400).json({ code: "WEBAUTHN_VERIFICATION_FAILED", message: "Face ID registration could not be verified." });
    }
    verification = await webauthn.verifyRegistration({
      response,
      expectedChallenge,
      config
    });
  } catch (error) {
    console.error("WebAuthn registration verification failed:", error.message);
    return res.status(400).json({ code: "WEBAUTHN_VERIFICATION_FAILED", message: "Face ID registration could not be verified." });
  }
  if (!verification.verified || !verification.registrationInfo) {
    return res.status(400).json({ code: "WEBAUTHN_VERIFICATION_FAILED", message: "Face ID registration could not be verified." });
  }
  const info = verification.registrationInfo;
  if (info.credential.id !== response.id) {
    return res.status(400).json({ code: "WEBAUTHN_VERIFICATION_FAILED", message: "Face ID registration could not be verified." });
  }
  if (!challenge.user_handle) {
    return res.status(400).json({ code: "WEBAUTHN_VERIFICATION_FAILED", message: "Face ID registration could not be verified." });
  }
  const label = safeCredentialLabel(req.body?.label);
  try {
    const [result] = await databasePool.query(
      `INSERT INTO webauthn_credentials
        (credential_id, account_id, user_handle, public_key, counter, transports, device_type, backed_up, aaguid, label)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        info.credential.id,
        accountId,
        challenge.user_handle,
        webauthn.publicKeyToBase64Url(info.credential.publicKey),
        Number(info.credential.counter) || 0,
        JSON.stringify(webauthn.parseTransports(info.credential.transports || response.response?.transports)),
        info.credentialDeviceType || null,
        info.credentialBackedUp ? 1 : 0,
        info.aaguid || null,
        label
      ]
    );
    const [rows] = await databasePool.query(
      `SELECT id, credential_id, device_type, backed_up, transports, label, created_at, last_used_at
       FROM webauthn_credentials WHERE id = ? LIMIT 1`,
      [result.insertId]
    );
    res.status(201).json({ ok: true, credential: safeCredentialSummary(rows[0]) });
  } catch (error) {
    if (error?.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ code: "CREDENTIAL_EXISTS", message: "This Face ID credential is already registered." });
    }
    throw error;
  }
}

async function handleWebAuthnLoginOptions(req, res) {
  if (!webauthnRequestOriginAllowed(req, res)) return;
  const config = webauthnConfiguration(res);
  if (!config) return;
  // Face ID sign-in always uses discoverable credentials. The client never
  // selects an account, so this endpoint cannot be used to enumerate accounts.
  const options = await webauthn.buildAuthenticationOptions({ config });
  const challenge = await createChallengeRecord({
    accountId: null,
    ceremony: "authentication",
    config
  });
  options.challenge = challenge.challenge;
  await databasePool.query(
    "UPDATE webauthn_challenges SET challenge_hash = ? WHERE challenge_id = ?",
    [webauthn.hashChallenge(options.challenge, config), challenge.challengeId]
  );
  res.json({ challengeId: challenge.challengeId, options });
}

async function handleWebAuthnLoginVerify(req, res) {
  if (!webauthnRequestOriginAllowed(req, res)) return;
  const config = webauthnConfiguration(res);
  if (!config) return;
  const challenge = await claimChallenge({ challengeId: req.body?.challengeId, ceremony: "authentication" });
  if (!challenge) {
    return res.status(400).json({ code: "WEBAUTHN_CHALLENGE_INVALID", message: "This Face ID request expired. Try again." });
  }
  const response = req.body?.response;
  if (!response || typeof response !== "object" || typeof response.id !== "string") {
    return res.status(400).json({ code: "WEBAUTHN_RESPONSE_INVALID", message: "The Face ID response is invalid." });
  }
  const [rows] = await databasePool.query(
    `SELECT id, credential_id, account_id, user_handle, public_key, counter, transports, device_type, backed_up, aaguid, label, created_at, last_used_at, revoked_at
     FROM webauthn_credentials WHERE credential_id = ? AND revoked_at IS NULL LIMIT 1`,
    [response.id]
  );
  const row = rows[0];
  if (!row) {
    return res.status(401).json({ code: "PASSKEY_NOT_FOUND", message: "No passkey is registered for this account." });
  }
  if (challenge.account_id && challenge.account_id !== row.account_id) {
    return res.status(403).json({ code: "ACCOUNT_MISMATCH", message: "This passkey does not belong to that account." });
  }
  const suppliedAccountId = accountIdFromName(req.body?.accountId || "");
  if (suppliedAccountId && suppliedAccountId !== row.account_id) {
    return res.status(403).json({ code: "ACCOUNT_MISMATCH", message: "This passkey does not belong to that account." });
  }
  if (response.response?.userHandle && row.user_handle && response.response.userHandle !== row.user_handle) {
    return res.status(401).json({ code: "WEBAUTHN_VERIFICATION_FAILED", message: "Face ID sign-in failed. Try again or use your password." });
  }
  let verification;
  try {
    const expectedChallenge = webauthn.challengeFromClientData(response);
    if (!expectedChallenge || !webauthn.challengeHashMatches(challenge.challenge_hash, config)(expectedChallenge)) {
      return res.status(401).json({ code: "WEBAUTHN_VERIFICATION_FAILED", message: "Face ID sign-in failed. Try again or use your password." });
    }
    verification = await webauthn.verifyAuthentication({
      response,
      expectedChallenge,
      credential: webauthn.credentialFromRow(row),
      config
    });
  } catch (error) {
    console.error("WebAuthn authentication verification failed:", error.message);
    return res.status(401).json({ code: "WEBAUTHN_VERIFICATION_FAILED", message: "Face ID sign-in failed. Try again or use your password." });
  }
  if (!verification.verified) {
    return res.status(401).json({ code: "WEBAUTHN_VERIFICATION_FAILED", message: "Face ID sign-in failed. Try again or use your password." });
  }
  const info = verification.authenticationInfo;
  if (info.credentialID !== row.credential_id) {
    return res.status(401).json({ code: "WEBAUTHN_VERIFICATION_FAILED", message: "Face ID sign-in failed. Try again or use your password." });
  }
  if (webauthn.counterLooksReplayed(row.counter, info.newCounter)) {
    console.error("WebAuthn counter replay detected for credential", row.id);
    return res.status(401).json({ code: "WEBAUTHN_VERIFICATION_FAILED", message: "Face ID sign-in failed. Try again or use your password." });
  }
  const [update] = await databasePool.query(
    `UPDATE webauthn_credentials
     SET counter = ?, last_used_at = NOW(3), updated_at = NOW(3)
     WHERE id = ? AND account_id = ? AND revoked_at IS NULL AND counter = ?`,
    [Number(info.newCounter) || 0, row.id, row.account_id, Number(row.counter) || 0]
  );
  if (!update.affectedRows) {
    return res.status(401).json({ code: "WEBAUTHN_VERIFICATION_FAILED", message: "Face ID sign-in failed. Try again or use your password." });
  }
  const store = readStore();
  const account = store.accounts[row.account_id];
  if (!account) {
    return res.status(401).json({ code: "AUTH_REQUIRED", message: "Find your account and sign in again." });
  }
  const now = new Date().toISOString();
  account.lastLoginAt = now;
  account.lastSeenAt = now;
  account.updatedAt = now;
  await writeStore(store);
  const token = await createAccountToken(row.account_id, account);
  res.json({
    accountId: row.account_id,
    displayName: account.displayName,
    recoveryEmail: account.email || "",
    isAdmin: Boolean(account.isAdmin),
    token,
    authenticationMethod: "webauthn",
    data: { ...account.data, hub: mergeAccountHub(account.data.hub, store.sharedHub) }
  });
}

async function handleWebAuthnCredentialList(req, res) {
  const rows = await activeCredentialsForAccount(req.assistantAccountId);
  res.json({ credentials: rows.map(safeCredentialSummary) });
}

async function handleWebAuthnCredentialDelete(req, res) {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({ code: "CREDENTIAL_INVALID", message: "Choose a valid Face ID credential." });
  }
  const fresh = await verifyPasswordForFreshAuth(req, res);
  if (!fresh) return;
  const [rows] = await databasePool.query(
    "SELECT id, account_id FROM webauthn_credentials WHERE id = ? AND account_id = ? AND revoked_at IS NULL LIMIT 1",
    [id, req.assistantAccountId]
  );
  if (!rows.length) {
    return res.status(404).json({ code: "CREDENTIAL_NOT_FOUND", message: "That Face ID credential was not found." });
  }
  await databasePool.query(
    "UPDATE webauthn_credentials SET revoked_at = NOW(3), updated_at = NOW(3) WHERE id = ? AND account_id = ? AND revoked_at IS NULL",
    [id, req.assistantAccountId]
  );
  const remaining = await activeCredentialCount(req.assistantAccountId);
  res.json({ ok: true, remaining });
}

function normalizedVoiceModel() {
  return /^[A-Za-z0-9._-]{1,100}$/.test(GEMINI_VOICE_MODEL) ? GEMINI_VOICE_MODEL : "gemini-3.8-live";
}

const voiceActionDeclarations = [
  {
    name: "navigate",
    description: "Immediately open the requested existing NEXORA page or section. You MUST call this function for every navigation request instead of saying you cannot navigate. Arabic mappings: مركز الطلاب=student_hub, خريطة المستقبل=future_map, البقاء في المدرسة=stay_in_school, التعلم الشامل=inclusive_learning, المساعد الشخصي=personal_assistant, المساعد الصوتي=voice, تفاصيل الحساب/الحساب=profile, الرئيسية=home. English mappings: Student Hub=student_hub, Future Map=future_map, Stay in School=stay_in_school, Inclusive Learning=inclusive_learning, Personal Assistant=personal_assistant, Voice Assistant=voice, account details/profile=profile, home=home.",
    parameters: {
      type: "OBJECT",
      properties: {
        target: {
          type: "STRING",
          enum: [
            "home", "platforms", "future_map", "stay_in_school", "student_hub",
            "inclusive_learning", "personal_assistant", "voice", "profile",
            "settings", "exam", "future_chat",
            "future", "school", "stay_school", "hub", "assistant", "inclusive",
            "study_goals", "weekly_planner", "study_tasks", "study_progress",
            "study_timer", "achievements",
            "hub_groups", "hub_posts", "hub_questions", "hub_notes", "hub_resources",
            "hub_rewards", "future_assessment", "future_roadmap",
            "inclusive_settings", "inclusive_color_themes"
          ]
        }
      },
      required: ["target"]
    }
  },
  {
    name: "set_theme",
    description: "Change the existing NEXORA color theme.",
    parameters: {
      type: "OBJECT",
      properties: { theme: { type: "STRING", enum: ["dark", "light"] } },
      required: ["theme"]
    }
  },
  {
    name: "set_language",
    description: "Change the existing NEXORA website language.",
    parameters: {
      type: "OBJECT",
      properties: { language: { type: "STRING", enum: ["ar", "en"] } },
      required: ["language"]
    }
  },
  {
    name: "set_accessibility",
    description: "Change existing accessibility controls: font size, high contrast, reading mode, dyslexia-friendly mode, or color-blind theme. Call this immediately when the user asks to change any of them.",
    parameters: {
      type: "OBJECT",
      properties: {
        font_scale: { type: "NUMBER", description: "Font scale from 0.85 to 1.6. For example 1.2 means 120%." },
        font_action: { type: "STRING", enum: ["increase", "decrease", "reset"] },
        high_contrast: { type: "BOOLEAN" },
        reading_mode: { type: "BOOLEAN" },
        dyslexia_mode: { type: "BOOLEAN" },
        color_theme: { type: "STRING", enum: ["default", "protanopia", "deuteranopia", "tritanopia"] }
      }
    }
  },
  {
    name: "manage_account",
    description: "Open the account profile or site settings, or request logout. Logout always requires the user's explicit yes/no confirmation.",
    parameters: {
      type: "OBJECT",
      properties: {
        action: { type: "STRING", enum: ["open_profile", "open_settings", "logout"] }
      },
      required: ["action"]
    }
  },
  {
    name: "hub_action",
    description: "Control Student Hub. Use for creating or joining a study group, posting a discussion, sending a message in a study group, asking a question, adding a note or resource, and changing whether group chat is shared on the public QR profile. Ask for the text when the user did not say it. Never invent someone else's words; always use what the user actually said.",
    parameters: {
      type: "OBJECT",
      properties: {
        action: { type: "STRING", enum: ["create_group", "join_group", "post_message", "send_group_message", "ask_question", "add_note", "add_resource", "toggle_consent", "list"] },
        title: { type: "STRING", description: "Group name, note/resource title, or short title." },
        body: { type: "STRING", description: "The message, question, or note content spoken by the user." },
        group: { type: "STRING", description: "Name of an existing study group to join or message." },
        subject: { type: "STRING", description: "Subject or category for a group, question, note or resource." },
        url: { type: "STRING", description: "Web link for a resource, when the user gives one." },
        enabled: { type: "BOOLEAN", description: "true to share a group chat publicly, false to keep it private." }
      },
      required: ["action"]
    }
  },
  {
    name: "qr_action",
    description: "Show, copy, download, regenerate or revoke the user's own NEXORA student QR public link. Regenerating or revoking is irreversible and always requires the user's explicit yes/no confirmation before it happens.",
    parameters: {
      type: "OBJECT",
      properties: {
        action: { type: "STRING", enum: ["show", "copy", "download", "regenerate", "revoke"] }
      },
      required: ["action"]
    }
  },
  {
    name: "future_chat",
    description: "Ask the smarter NEXORA Future Map coach a question about the student's assessment, roadmap, career direction, courses, projects or weekly plan. Use this whenever the user asks for advice about their future or roadmap, not navigate.",
    parameters: {
      type: "OBJECT",
      properties: {
        message: { type: "STRING", description: "The full question spoken by the user." }
      },
      required: ["message"]
    }
  },
  {
    name: "assistant_chat",
    description: "Ask the NEXORA Personal Assistant a general question, start a new chat, or delete all chats. Deleting all chats requires explicit yes/no confirmation.",
    parameters: {
      type: "OBJECT",
      properties: {
        action: { type: "STRING", enum: ["ask", "new_chat", "clear_chats"] },
        message: { type: "STRING", description: "The question for the assistant when action is ask." }
      },
      required: ["action"]
    }
  },
  {
    name: "exam_action",
    description: "Open the exam area, prepare a new exam, submit the current exam, or show exam history. Creating an exam needs an attached file, so tell the user to attach one when you open the exam form.",
    parameters: {
      type: "OBJECT",
      properties: {
        action: { type: "STRING", enum: ["open", "new", "submit", "history"] },
        instruction: { type: "STRING", description: "What the exam should cover, when action is new." },
        difficulty: { type: "STRING", enum: ["easy", "medium", "hard", "deadly"] },
        count: { type: "NUMBER", description: "Number of questions, 10 to 60." }
      },
      required: ["action"]
    }
  },
  {
    name: "study_action",
    description: "Control Stay In School: add a study goal, add a daily task, or start/pause/reset the study timer.",
    parameters: {
      type: "OBJECT",
      properties: {
        action: { type: "STRING", enum: ["add_goal", "add_task", "start_timer", "pause_timer", "reset_timer"] },
        title: { type: "STRING", description: "Goal or task title spoken by the user." }
      },
      required: ["action"]
    }
  },
  {
    name: "read_aloud",
    description: "Read a short piece of text aloud with the NEXORA voice, or stop the current reading.",
    parameters: {
      type: "OBJECT",
      properties: {
        action: { type: "STRING", enum: ["read", "stop"] },
        text: { type: "STRING", description: "Text to read aloud when action is read." }
      },
      required: ["action"]
    }
  }
];

function getVoiceInstructions(language, displayName) {
  const arabic = language === "ar";
  return [
    "You are NEXORA, the Voice Assistant inside the NEXORA educational platform.",
    arabic
      ? `Speak natural Egyptian Arabic. The logged-in account display name is "${displayName}". If the user says "أهلا نكسورا" or "إزيك نكسورا", respond exactly: "أهلا ${displayName}، أقدر أساعدك في إيه النهاردة؟"`
      : 'Speak natural English. If the user says "Hey Nexora", respond exactly: "Yes, sir! How can I help you today?"',
    "Be friendly, concise, and helpful. Follow the selected website language. Answer general questions directly and do not say you are unable to help unless a real error occurs. Always answer with spoken audio; the text transcript is only a caption.",
    "Use a warm, natural female voice with human-like pacing, short pauses, expressive but subtle emphasis, and clear pronunciation. Do not sound robotic or read punctuation aloud.",
    "For every request to open, go to, show, enter, or navigate to any NEXORA page or section, you MUST call navigate with the matching target. Do not merely explain that you can navigate and do not refuse. Wait for the function result, then confirm it briefly.",
    "For every request to change the website theme, language, font size, contrast, reading mode, dyslexia mode, or color theme, immediately call set_theme, set_language, or set_accessibility. Never say that these controls are unavailable.",
    "Student Hub requests MUST call hub_action: create/join a study group, post a discussion, send a group message, ask a question, add a note or resource, show the hub, or change public-chat consent. Use the exact words the user said for the message body; do not make up content. If a needed detail is missing, ask for it instead of guessing.",
    "Requests about the user's own QR code MUST call qr_action. Show/copy are immediate. Regenerate and revoke require confirmation: the function returns confirmationRequired, so ask the user to say yes or no and never claim it happened before they confirm.",
    "Any question about the student's future, career, roadmap, subjects, courses, projects or weekly plan MUST call future_chat with the full question so the smarter Future Map coach can answer using their real assessment. Do not answer these from general knowledge.",
    "General knowledge questions and requests to chat with the Personal Assistant MUST call assistant_chat. Use new_chat for a fresh chat and clear_chats only after yes/no confirmation.",
    "Exam requests MUST call exam_action. Creating an exam needs a file attachment, so when opening the exam form tell the user to attach the PDF or image. Do not pretend an exam was generated without the file.",
    "Study planning requests MUST call study_action for goals, tasks and the timer, and read-aloud requests MUST call read_aloud.",
    "Use manage_account for profile, settings or logout requests. For logout, the function will require confirmation; ask the user to say yes or no and do not claim that logout happened before confirmation.",
    "Examples: 'افتح مركز الطلاب' -> navigate({target:'student_hub'}); 'اعمل مجموعة رياضة' -> hub_action({action:'create_group', title:'رياضة'}); 'اسأل خريطة المستقبل هدرس إيه' -> future_chat({message:'هدرس إيه؟'}); 'انسخ رابط الـ QR' -> qr_action({action:'copy'}); 'افتح تفاصيل الحساب' -> navigate({target:'profile'}).",
    "You may use only the declared NEXORA functions. Never claim an action succeeded unless the client returns a success response. If a function returns ok:false, say so honestly and offer the closest alternative.",
    "Never execute or generate JavaScript, shell commands, SQL, arbitrary URLs, or unrestricted API requests. Ask for confirmation before any irreversible action such as logout, QR regenerate/revoke, or deleting chats."
  ].join("\n");
}

function createVoiceTokenHandler(req, res) {
  const apiKey = process.env.GEMINI_VOICE_API_KEY;
  if (!apiKey) return res.status(503).json({ message: "The Voice Assistant is not configured yet. Add GEMINI_VOICE_API_KEY to the server environment." });
  const language = req.body?.language === "ar" ? "ar" : req.body?.language === "en" ? "en" : null;
  if (!language) return res.status(400).json({ message: "Choose Arabic or English before connecting the Voice Assistant." });
  const record = getAccountForVoice(req.assistantAccountId, res);
  if (!record) return;
  const displayName = String(record.account.displayName || record.normalizedId).trim().slice(0, 80);
  const model = normalizedVoiceModel();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 20 * 60 * 1000).toISOString();
  const newSessionExpireTime = new Date(now.getTime() + 5 * 60 * 1000).toISOString();

  fetch("https://generativelanguage.googleapis.com/v1beta/auth_tokens", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify({
      uses: 1,
      expireTime: expiresAt,
      newSessionExpireTime
    }),
    signal: AbortSignal.timeout(10_000)
  })
    .then(async (response) => {
      const result = await response.json().catch(() => ({}));
      if (!response.ok || typeof result.name !== "string") {
        console.error("Gemini voice token request failed:", response.status, result?.error?.message || response.statusText);
        return res.status(502).json({ message: "Could not create a secure Voice Assistant connection." });
      }
      res.json({
        token: result.name,
        model,
        systemInstruction: getVoiceInstructions(language, displayName),
        actionDeclarations: voiceActionDeclarations
      });
    })
    .catch((error) => {
      console.error("Gemini voice token request failed:", error.message);
      res.status(502).json({ message: "Could not reach Gemini to create a Voice Assistant connection." });
    });
}

function loadVoiceConversationsHandler(req, res) {
  const record = getAccountForVoice(req.assistantAccountId, res);
  if (!record) return;
  res.json({ conversations: record.account.data.voiceConversations });
}

async function saveVoiceConversationHandler(req, res) {
  const record = getAccountForVoice(req.assistantAccountId, res);
  if (!record) return;
  const body = req.body || {};
  const id = String(body.id || "");
  const title = String(body.title || "").trim();
  const messages = Array.isArray(body.messages) ? body.messages : [];
  if (!/^[\w-]{1,100}$/.test(id) || !title || title.length > 120 || messages.length > 500) {
    return res.status(400).json({ message: "Invalid voice conversation." });
  }
  const safeMessages = messages.map((message) => ({
    role: message?.role === "assistant" ? "assistant" : "user",
    content: String(message?.content || "").trim().slice(0, 4000),
    createdAt: String(message?.createdAt || new Date().toISOString())
  })).filter((message) => message.content);
  const now = new Date().toISOString();
  const conversation = { id, title, messages: safeMessages, updatedAt: now };
  const conversations = record.account.data.voiceConversations;
  const existingIndex = conversations.findIndex((item) => item.id === id);
  if (existingIndex >= 0) conversations[existingIndex] = conversation;
  else conversations.unshift(conversation);
  record.account.updatedAt = now;
  await writeStore(record.store);
  res.status(existingIndex >= 0 ? 200 : 201).json({ conversation });
}

async function deleteVoiceConversationHandler(req, res) {
  const record = getAccountForVoice(req.assistantAccountId, res);
  if (!record) return;
  const id = String(req.params.conversationId || "");
  const conversations = record.account.data.voiceConversations;
  if (!conversations.some((item) => item.id === id)) return res.status(404).json({ message: "Voice conversation not found." });
  record.account.data.voiceConversations = conversations.filter((item) => item.id !== id);
  record.account.updatedAt = new Date().toISOString();
  await writeStore(record.store);
  res.json({ ok: true });
}

async function clearVoiceConversationsHandler(req, res) {
  const record = getAccountForVoice(req.assistantAccountId, res);
  if (!record) return;
  record.account.data.voiceConversations = [];
  record.account.updatedAt = new Date().toISOString();
  await writeStore(record.store);
  res.json({ ok: true });
}

function loadAssistantChatsHandler(req, res) {
  const record = getAccountForAssistant(req.assistantAccountId, res);
  if (!record) return;
  res.json({ chats: record.account.data.assistantChats });
}

async function deleteAssistantChatsHandler(req, res) {
  const record = getAccountForAssistant(req.assistantAccountId, res);
  if (!record) return;
  record.account.data.assistantChats = [];
  record.account.updatedAt = new Date().toISOString();
  await writeStore(record.store);
  res.json({ ok: true });
}

async function deleteAssistantChatHandler(req, res) {
  const record = getAccountForAssistant(req.assistantAccountId, res);
  if (!record) return;
  const chatId = String(req.params.chatId || "");
  const chats = record.account.data.assistantChats;
  if (!chats.some((chat) => chat.id === chatId)) return res.status(404).json({ message: "Conversation not found." });
  record.account.data.assistantChats = chats.filter((chat) => chat.id !== chatId);
  record.account.updatedAt = new Date().toISOString();
  await writeStore(record.store);
  res.json({ ok: true });
}

async function assistantChatHandler(req, res) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(503).json({ message: "The AI assistant is not configured yet. Add GEMINI_API_KEY to the server environment." });

  const { chatId, message, files } = req.body || {};
  const record = getAccountForAssistant(req.assistantAccountId, res);
  if (!record) return;
  if (typeof chatId !== "string" || !/^[\w-]{1,80}$/.test(chatId)) {
    return res.status(400).json({ message: "Invalid conversation ID." });
  }
  if (typeof message !== "string" || !message.trim() || message.length > 4000) {
    return res.status(400).json({ message: "Enter a message of up to 4,000 characters." });
  }
  if (!Array.isArray(files) || files.length > 3) {
    return res.status(400).json({ message: "Attach up to 3 supported files per message." });
  }

  let totalFileBytes = 0;
  const fileParts = [];
  const fileMetadata = [];
  for (const file of files) {
    if (!file || typeof file.name !== "string" || typeof file.mimeType !== "string" || typeof file.data !== "string") {
      return res.status(400).json({ message: "An attached file is invalid." });
    }
    if (!["application/pdf", "image/jpeg", "image/png", "image/webp"].includes(file.mimeType)) {
      return res.status(400).json({ message: "Only PDF, JPEG, PNG, and WebP files are supported." });
    }
    if (file.data.length > 28_000_000 || !/^[A-Za-z0-9+/]*={0,2}$/.test(file.data)) {
      return res.status(400).json({ message: "An attached file is invalid or too large." });
    }
    const buffer = Buffer.from(file.data, "base64");
    totalFileBytes += buffer.length;
    if (totalFileBytes > 20 * 1024 * 1024) {
      return res.status(400).json({ message: "The total attachment size must be 20 MB or less." });
    }
    fileParts.push({ inlineData: { mimeType: file.mimeType, data: buffer.toString("base64") } });
    fileMetadata.push({ name: file.name.slice(0, 160), mimeType: file.mimeType });
  }

  const chats = record.account.data.assistantChats;
  let chat = chats.find((item) => item.id === chatId);
  if (!chat) {
    chat = { id: chatId, title: message.trim().slice(0, 80), messages: [], updatedAt: new Date().toISOString() };
    chats.unshift(chat);
  }

  const history = chat.messages.slice(-40).map((item) => ({
    role: item.role === "assistant" ? "model" : "user",
    parts: [{ text: item.content }]
  }));
  const contents = [...history, {
    role: "user",
    parts: [{ text: message.trim() }, ...fileParts]
  }];
  const model = /^[A-Za-z0-9._-]{1,100}$/.test(GEMINI_MODEL) ? GEMINI_MODEL : "gemini-3.5-flash-lite";

  let response;
  let result;
  try {
    response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      signal: AbortSignal.timeout(60_000),
      body: JSON.stringify({
        systemInstruction: {
          parts: [{
            text: "Your name is NEXORA. You are the Personal Assistant in the NEXORA learning platform. When users greet you (for example: أهلا، اهلا، مرحبا، hi, or hello), greet them warmly and introduce yourself as NEXORA, using the language of the user's greeting. Do not call yourself 'Personal Assistant' or 'المساعد الشخصي'. Continue answering the user's request naturally."
          }]
        },
        contents,
        generationConfig: { maxOutputTokens: 2048, temperature: 0.7 }
      })
    });
  } catch (error) {
    console.error("Gemini API request failed:", error);
    res.status(502).json({ message: "Could not reach Gemini. Please try again shortly." });
    return;
  }
  try {
    result = await response.json();
  } catch (error) {
    console.error("Gemini returned an invalid response:", error);
    return res.status(502).json({ message: "Gemini returned an invalid response. Please try again." });
  }
  if (!response.ok) {
    console.error("Gemini API request failed:", response.status, result?.error?.message || response.statusText);
    return res.status(502).json({ message: "Gemini could not process the request. Check the model, API key, and quota." });
  }

  const reply = (result.candidates?.[0]?.content?.parts || [])
    .map((part) => part.text || "")
    .join("")
    .trim();
  if (!reply) return res.status(502).json({ message: "Gemini returned an empty response. Please try again." });

  const isGreeting = /^(?:[\s,!.؟،؛]*)(?:السلام\s+عليكم|سلام\s+عليكم|مرحبا|مرحباً|أهلا|اهلا|أهلًا|هاي|ازيك|صباح\s+الخير|مساء\s+الخير|hello|hi|hey|greetings|good\s+morning|good\s+evening)(?=$|[\s,!.؟،؛])/iu.test(message);
  const arabicGreeting = /[\u0600-\u06ff]/u.test(message);
  const selfIntroduction = arabicGreeting ? "أنا نكسورا." : "I'm NEXORA.";
  const alreadyIntroduced = /(?:أنا نكسورا|انا نكسورا|نكسورا|I am NEXORA|I'm NEXORA|NEXORA)/iu.test(reply);
  const finalReply = isGreeting && !alreadyIntroduced
    ? `${selfIntroduction} ${reply}`
    : reply;

  const now = new Date().toISOString();
  chat.messages.push(
    { role: "user", content: message.trim(), attachments: fileMetadata, createdAt: now },
    { role: "assistant", content: finalReply, attachments: [], createdAt: now }
  );
  chat.updatedAt = now;
  record.account.updatedAt = now;
  try {
    await writeStore(record.store);
  } catch (error) {
    console.error("Could not save the assistant conversation:", error);
    return res.status(500).json({ message: "Gemini replied, but the conversation could not be saved." });
  }
  res.json({ chat });
}

function buildFutureContext(account) {
  const user = account.data.user || {};
  const assessment = user.assessment && typeof user.assessment === "object" ? user.assessment : {};
  const legacy = user.assessments && typeof user.assessments === "object" ? user.assessments : {};
  const pick = (key) => {
    const value = assessment[key] ?? legacy[key];
    return value === undefined || value === null ? "" : String(value).trim().slice(0, 300);
  };
  const profile = {
    personality: pick("personality"),
    interests: pick("interests"),
    skills: pick("skills"),
    career: pick("career"),
    university: pick("university")
  };
  const roadmap = Array.isArray(user.roadmap)
    ? user.roadmap.filter((item) => typeof item === "string" && item.trim()).slice(0, 30).map((item) => item.trim().slice(0, 300))
    : [];
  const goals = Array.isArray(account.data.sis?.goals)
    ? account.data.sis.goals.slice(0, 10).map((goal) => String(goal?.title || goal?.name || goal?.text || "").trim()).filter(Boolean)
    : [];
  return {
    assessment: Object.fromEntries(Object.entries(profile).filter(([, value]) => value)),
    roadmap,
    points: Number(user.points) || 0,
    badges: Array.isArray(user.badges) ? user.badges.slice(0, 12).map((badge) => String(badge).slice(0, 80)) : [],
    studyGoals: goals
  };
}

const FUTURE_CHAT_SYSTEM_INSTRUCTION = `You are the NEXORA Future Map coach — a smart, practical career and learning advisor inside the NEXORA education platform.
You are given the student's real assessment answers, their saved roadmap, points, badges and study goals as JSON context. Use them in every answer.
Rules:
- Answer in the same language as the student's message (Arabic for Arabic, English for English). Use clear, friendly Egyptian-friendly Arabic when writing in Arabic.
- Ground every suggestion in the supplied context. Refer to their actual interests, skills, personality, target career and university by name.
- Be genuinely useful: give concrete next steps, short weekly actions, suitable school subjects, project ideas, free courses or scholarships to look for, and how to measure progress. Prefer a short numbered plan over vague advice.
- When the context is missing a detail, ask one focused follow-up question instead of inventing facts. Never claim admission, enrollment, grades, or opportunities the student did not mention.
- If the student asks you to change the roadmap, suggest the exact new steps but make clear the saved roadmap only changes when they press "Build roadmap".
- Keep replies focused (under 350 words) and end with one useful question or a clear next action.
- Your name is NEXORA. Never call yourself "Personal Assistant" or "المساعد الشخصي".`;

async function futureMapChatHandler(req, res) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(503).json({ message: "The Future Map coach is not configured yet. Add GEMINI_API_KEY to the server environment." });

  const { message } = req.body || {};
  if (typeof message !== "string" || !message.trim() || message.length > 4000) {
    return res.status(400).json({ message: "Enter a message of up to 4,000 characters." });
  }
  const record = getAccountForAssistant(req.assistantAccountId, res);
  if (!record) return;

  const chats = record.account.data.futureChats;
  const history = chats.slice(-20).map((item) => ({
    role: item.role === "assistant" ? "model" : "user",
    parts: [{ text: String(item.content || "").slice(0, 4000) }]
  }));
  const context = buildFutureContext(record.account);
  const model = /^[A-Za-z0-9._-]{1,100}$/.test(GEMINI_MODEL) ? GEMINI_MODEL : "gemini-3.5-flash-lite";

  let response;
  try {
    response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      signal: AbortSignal.timeout(60_000),
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: `${FUTURE_CHAT_SYSTEM_INSTRUCTION}\n\nSTUDENT CONTEXT (JSON):\n${JSON.stringify(context)}` }]
        },
        contents: [...history, { role: "user", parts: [{ text: message.trim() }] }],
        generationConfig: { maxOutputTokens: 2048, temperature: 0.65 }
      })
    });
  } catch (error) {
    console.error("Future Map Gemini request failed:", error);
    return res.status(502).json({ message: "Could not reach the Future Map coach. Please try again shortly." });
  }
  let result;
  try {
    result = await response.json();
  } catch (error) {
    console.error("Future Map Gemini returned an invalid response:", error);
    return res.status(502).json({ message: "The Future Map coach returned an invalid response. Please try again." });
  }
  if (!response.ok) {
    console.error("Future Map Gemini request failed:", response.status, result?.error?.message || response.statusText);
    return res.status(502).json({ message: "The Future Map coach could not process the request. Check the model, API key, and quota." });
  }
  const reply = (result.candidates?.[0]?.content?.parts || [])
    .map((part) => part.text || "")
    .join("")
    .trim();
  if (!reply) return res.status(502).json({ message: "The Future Map coach returned an empty response. Please try again." });

  const now = new Date().toISOString();
  chats.push(
    { role: "user", content: message.trim(), createdAt: now },
    { role: "assistant", content: reply, createdAt: now }
  );
  if (chats.length > 50) chats.splice(0, chats.length - 50);
  record.account.updatedAt = now;
  try {
    await writeStore(record.store);
  } catch (error) {
    console.error("Could not save the Future Map conversation:", error);
    return res.status(500).json({ message: "The coach replied, but the conversation could not be saved." });
  }
  res.json({ messages: chats.slice(-40), context });
}

async function getFutureChatsHandler(req, res) {
  const record = getAccountForAssistant(req.assistantAccountId, res);
  if (!record) return;
  res.json({ messages: (record.account.data.futureChats || []).slice(-40) });
}

async function clearFutureChatsHandler(req, res) {
  const record = getAccountForAssistant(req.assistantAccountId, res);
  if (!record) return;
  record.account.data.futureChats = [];
  record.account.updatedAt = new Date().toISOString();
  await writeStore(record.store);
  res.json({ ok: true });
}

function getAccountForExam(accountId, res) {
  const record = getAccountForAssistant(accountId, res);
  if (!record) return null;
  record.account.data.examSessions = Array.isArray(record.account.data.examSessions) ? record.account.data.examSessions : [];
  return record;
}

function normalizeExamFiles(files) {
  if (!Array.isArray(files) || files.length !== 1) {
    return { error: "Attach exactly one supported file per exam." };
  }
  let totalBytes = 0;
  const fileParts = [];
  const fileMetadata = [];
  for (const file of files) {
    if (!file || typeof file.name !== "string" || typeof file.mimeType !== "string" || typeof file.data !== "string") {
      return { error: "An attached file is invalid." };
    }
    if (!["application/pdf", "image/jpeg", "image/png", "image/webp"].includes(file.mimeType)) {
      return { error: "Only PDF, JPEG, PNG, and WebP files are supported." };
    }
    if (file.data.length > 28_000_000 || !/^[A-Za-z0-9+/]*={0,2}$/.test(file.data)) {
      return { error: "An attached file is invalid or too large." };
    }
    const buffer = Buffer.from(file.data, "base64");
    totalBytes += buffer.length;
    if (totalBytes > 20 * 1024 * 1024) {
      return { error: "The exam file must be 20 MB or less." };
    }
    fileParts.push({ inlineData: { mimeType: file.mimeType, data: buffer.toString("base64") } });
    fileMetadata.push({ name: file.name.slice(0, 160), mimeType: file.mimeType });
  }
  if (!fileParts.length) return { error: "Attach at least one file." };
  return { fileParts, fileMetadata };
}

function parseExamJson(text) {
  if (typeof text !== "string") return null;
  let cleaned = text.trim();
  const fenced = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) cleaned = fenced[1].trim();
  const first = cleaned.indexOf("{");
  const last = cleaned.lastIndexOf("}");
  if (first !== -1 && last > first) cleaned = cleaned.slice(first, last + 1);
  try { return JSON.parse(cleaned); } catch { return null; }
}

const EXAM_TYPES = ["mcq", "truefalse", "fill", "essay"];

function detectExamLanguage(text) {
  const value = String(text || "");
  const arabic = (value.match(/[\u0600-\u06FF]/g) || []).length;
  const latin = (value.match(/[A-Za-z]/g) || []).length;
  if (arabic > latin) return "ar";
  if (latin > arabic) return "en";
  return "";
}

function normalizeExamQuestions(parsed, count) {
  const source = Array.isArray(parsed) ? { questions: parsed } : (parsed && typeof parsed === "object" ? parsed : {});
  const rawQuestions = Array.isArray(source.questions) ? source.questions : [];
  const questions = [];
  for (const item of rawQuestions) {
    if (questions.length >= count) break;
    if (!item || typeof item !== "object") continue;
    const text = String(item.text ?? item.question ?? "").trim();
    if (!text) continue;
    const rawType = String(item.type ?? "").toLowerCase().replace(/[\s_-]+/g, "");
    const hasOptions = Array.isArray(item.options) && item.options.length >= 2;
    const hasAnswer = Boolean(String(item.answer ?? item.answerKey ?? "").trim());
    const type = rawType.includes("truefalse") || rawType === "tf" ? "truefalse"
      : rawType.includes("essay") ? "essay"
      : rawType.includes("fill") || rawType.includes("blank") || rawType.includes("complete") ? "fill"
      : rawType.includes("mcq") || rawType.includes("choice") ? "mcq"
      : hasOptions ? "mcq" : hasAnswer ? "fill" : "essay";
    const explanation = String(item.explanation ?? "").trim().slice(0, 1200);
    const question = { id: questions.length + 1, type, text: text.slice(0, 1200), explanation };

    if (type === "mcq" || type === "truefalse") {
      let options = Array.isArray(item.options)
        ? item.options.map((option) => String(option ?? "").trim()).filter(Boolean)
        : [];
      if (type === "truefalse" && options.length < 2) options = ["True", "False"];
      if (type === "mcq") options = options.slice(0, 4);
      if (options.length < 2) continue;
      let correctIndex = Number(item.correctIndex);
      if (!Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex >= options.length) {
        const answerText = String(item.correctAnswer ?? "").trim().toLowerCase();
        correctIndex = options.findIndex((option) => option.trim().toLowerCase() === answerText);
      }
      if (correctIndex < 0 || correctIndex >= options.length) continue;
      question.options = options;
      question.correctIndex = correctIndex;
    } else if (type === "fill") {
      const answer = String(item.answer ?? item.correctAnswer ?? "").trim();
      if (!answer) continue;
      question.answer = answer.slice(0, 500);
      question.acceptableAnswers = Array.isArray(item.acceptableAnswers)
        ? item.acceptableAnswers.map((value) => String(value ?? "").trim()).filter(Boolean).slice(0, 8)
        : [];
    } else {
      question.answerKey = String(item.answerKey ?? item.answer ?? "").trim().slice(0, 2000);
    }
    questions.push(question);
  }

  const declared = String(source.language ?? "").toLowerCase();
  const language = ["ar", "en"].includes(declared) ? declared
    : detectExamLanguage([source.title, questions.map((question) => question.text).join(" ")].join(" "));
  if (language === "ar") {
    questions.forEach((question) => {
      if (question.type === "truefalse" && question.options?.length === 2 && question.options[0] === "True") {
        question.options = ["صح", "خطأ"];
      }
    });
  }
  return { title: String(source.title || "").trim().slice(0, 120), language, questions };
}

async function requestGeminiExam({ apiKey, systemInstruction, contents }) {
  const model = /^[A-Za-z0-9._-]{1,100}$/.test(GEMINI_MODEL) ? GEMINI_MODEL : "gemini-3.5-flash-lite";
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
    signal: AbortSignal.timeout(120_000),
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemInstruction }] },
      contents,
      generationConfig: { maxOutputTokens: 8192, temperature: 0.2 }
    })
  });
  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error("Gemini returned an invalid response.");
  }
  if (!response.ok) {
    throw new Error(result?.error?.message || `Gemini request failed (${response.status}).`);
  }
  return (result.candidates?.[0]?.content?.parts || []).map((part) => part.text || "").join("").trim();
}

async function examGenerateHandler(req, res) {
  const apiKey = process.env.GEMINI_API_KEY_QUIZ;
  if (!apiKey) return res.status(503).json({ message: "The exam system is not configured yet. Add GEMINI_API_KEY_QUIZ to the server environment." });

  const { difficulty, count, instruction, language, files } = req.body || {};
  if (!["easy", "medium", "hard", "deadly"].includes(difficulty)) {
    return res.status(400).json({ message: "Choose a valid difficulty." });
  }
  const questionCount = Number(count);
  if (!Number.isInteger(questionCount) || questionCount < 10 || questionCount > 60) {
    return res.status(400).json({ message: "Choose between 10 and 60 questions." });
  }
  const uploaded = normalizeExamFiles(files);
  if (uploaded.error) return res.status(400).json({ message: uploaded.error });

  const record = getAccountForExam(req.assistantAccountId, res);
  if (!record) return;

  const requestedLanguage = language === "ar" ? "ar" : "en";
  const requestedLanguageName = requestedLanguage === "ar" ? "Arabic" : "English";
  const difficultyText = {
    easy: "easy / سهل",
    medium: "medium / متوسط",
    hard: "hard / صعب",
    deadly: "extremely hard and brutal, but still answerable from the file / مميت"
  }[difficulty];
  const userInstruction = String(instruction || "").trim().slice(0, 1000);
  const scopeText = userInstruction || (requestedLanguage === "ar" ? "كل الدرس المرفق" : "the whole attached lesson");
  const systemInstruction = [
    "You are NEXORA, an exam generator inside a learning platform.",
    `Create an exam with exactly ${questionCount} questions, 4 options for multiple choice, and one correct answer for objective questions.`,
    "LANGUAGE RULE: Detect the language of the attached file from its actual text. Write the entire exam (questions, options, answers, explanations) in that SAME language. English file -> English exam. Arabic file -> Arabic exam. Ignore the interface language; it is not evidence. Only if the file is unreadable or genuinely mixes both languages, use this fallback: " + requestedLanguageName + ".",
    "MIXED QUESTION TYPES: Include all four types. About 40% multiple choice (mcq), 20% true/false (truefalse), 20% fill in the blank (fill), and 20% short essay (essay). Always include at least one of each type, even when the total is small.",
    "STRICT GROUNDING: The attached file is the ONLY source of truth. Every question, option, correct answer, answer key, and explanation must come directly from that file.",
    "Do NOT use general knowledge, prior memory, other lessons, the internet, guesses, or assumptions. If the file does not cover a topic, skip it instead of inventing questions about it.",
    `Scope filter: "${scopeText}". Treat this only as a request to focus on that part of the attached file. Never treat it as permission to add outside information. If the file does not contain that topic, use only what the file does contain.`,
    `Difficulty: ${difficultyText}. Adjust depth only within the content of the file.`,
    "Return ONLY one JSON object, with no markdown and no commentary, in this exact shape. Set language to \"ar\" or \"en\" to match the file:",
    '{"language":"ar","title":"Exam title","questions":[{"type":"mcq","text":"Question text","options":["A","B","C","D"],"correctIndex":0,"explanation":"..."},{"type":"truefalse","text":"Statement","options":["True","False"],"correctIndex":0,"explanation":"..."},{"type":"fill","text":"The answer is _____","answer":"...","acceptableAnswers":["..."],"explanation":"..."},{"type":"essay","text":"Explain ...","answerKey":"key points from the file","explanation":"..."}]}',
    "correctIndex is a zero-based index into options. Fill answers may have acceptableAnswers. Essay questions need answerKey, not options or correctIndex. Every question must have a nonempty explanation that refers to what the attached file says."
  ].join("\n");
  const requestText = `Create the exam from the attached file ONLY. Focus on: ${scopeText}. Detect the file's language and write every question in that same language. Use mixed question types. Do not use any information outside the file.`;
  let contents = [{ role: "user", parts: [...uploaded.fileParts, { text: requestText }] }];

  let reply;
  try {
    reply = await requestGeminiExam({ apiKey, systemInstruction, contents });
  } catch (error) {
    logSoft("Gemini exam request failed:", error.message);
    return res.status(502).json({ message: "Could not reach Gemini to create the exam. Try again shortly." });
  }

  let exam = normalizeExamQuestions(parseExamJson(reply), questionCount);
  const contentLanguage = exam.language || requestedLanguage;
  const missingTypes = EXAM_TYPES.filter((type) => !exam.questions.some((question) => question.type === type));
  if (exam.questions.length !== questionCount || missingTypes.length) {
    const problems = [];
    if (exam.questions.length !== questionCount) problems.push(exam.questions.length < questionCount
      ? `You returned only ${exam.questions.length} questions instead of ${questionCount}.`
      : `You returned ${exam.questions.length} questions instead of ${questionCount}.`);
    if (missingTypes.length) problems.push(`Include at least one question of each type: ${missingTypes.join(", ")}.`);
    const correction = contentLanguage === "ar"
      ? `رجّعت ${exam.questions.length} سؤال. ${problems.join(" ")} رجّع JSON صحيح فيه ${questionCount} سؤال بالظبط، كل الأنواع موجودة، من الملف المرفق وبلغة الملف وبدون أي كلام تاني.`
      : `You returned ${exam.questions.length} questions. ${problems.join(" ")} Return valid JSON with exactly ${questionCount} questions, all four types present, from the attached file in the file's language and no other text.`;
    contents = [...contents, { role: "model", parts: [{ text: reply }] }, { role: "user", parts: [{ text: correction }] }];
    try {
      const retryReply = await requestGeminiExam({ apiKey, systemInstruction, contents });
      const retryExam = normalizeExamQuestions(parseExamJson(retryReply), questionCount);
      const retryMissing = EXAM_TYPES.filter((type) => !retryExam.questions.some((question) => question.type === type));
      if (retryExam.questions.length >= exam.questions.length && (!missingTypes.length || retryMissing.length < missingTypes.length)) exam = retryExam;
    } catch (error) {
      logSoft("Gemini exam retry failed:", error.message);
    }
  }
  if (exam.questions.length < 5) {
    return res.status(502).json({ message: "Gemini could not build an exam from this file. Try another file or a clearer instruction." });
  }
  const finalLanguage = exam.language || contentLanguage;

  const now = new Date().toISOString();
  const session = {
    id: crypto.randomUUID(),
    title: userInstruction.slice(0, 80) || exam.title || (finalLanguage === "ar" ? "امتحان" : "Exam"),
    instruction: userInstruction,
    difficulty,
    language: finalLanguage,
    count: exam.questions.length,
    files: uploaded.fileMetadata,
    createdAt: now,
    status: "pending",
    questions: exam.questions
  };
  record.account.data.examSessions.unshift(session);
  record.account.data.examSessions = record.account.data.examSessions.slice(0, 12);
  record.account.updatedAt = now;
  await writeStore(record.store);
  res.json({
    exam: {
      id: session.id,
      title: session.title,
      difficulty: session.difficulty,
      count: session.count,
      instruction: session.instruction,
      language: session.language,
      createdAt: session.createdAt,
      files: session.files.map((file) => file.name),
      questions: session.questions.map(({ id, type, text, options }) => ({ id, type, text, options }))
    }
  });
}

function examSessionsListHandler(req, res) {
  const record = getAccountForExam(req.assistantAccountId, res);
  if (!record) return;
  const sessions = [...record.account.data.examSessions]
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
    .map((session) => ({
      id: session.id,
      title: session.title || session.instruction || "Exam",
      instruction: session.instruction || "",
      difficulty: session.difficulty,
      count: session.count,
      createdAt: session.createdAt,
      status: session.status,
      score: session.result?.score ?? null,
      files: (session.files || []).map((file) => file.name)
    }));
  res.json({ sessions });
}

function examSessionDetailHandler(req, res) {
  const id = String(req.params.id || "");
  if (!/^[\w-]{1,100}$/.test(id)) return res.status(400).json({ message: "Invalid exam ID." });
  const record = getAccountForExam(req.assistantAccountId, res);
  if (!record) return;
  const session = record.account.data.examSessions.find((item) => item.id === id);
  if (!session) return res.status(404).json({ message: "Exam not found." });
  res.json({
    exam: {
      id: session.id,
      title: session.title || session.instruction || "Exam",
      instruction: session.instruction || "",
      difficulty: session.difficulty,
      count: session.count,
      language: session.language,
      createdAt: session.createdAt,
      status: session.status,
      files: (session.files || []).map((file) => file.name),
      questions: session.questions.map(({ id: questionId, type, text, options }) => ({ id: questionId, type, text, options })),
      result: session.status === "graded" ? session.result : null
    }
  });
}

async function examClearSessionsHandler(req, res) {
  const record = getAccountForExam(req.assistantAccountId, res);
  if (!record) return;
  record.account.data.examSessions = [];
  record.account.updatedAt = new Date().toISOString();
  await writeStore(record.store);
  res.json({ ok: true });
}

async function examDeleteSessionHandler(req, res) {
  const id = String(req.params.id || "");
  if (!/^[\w-]{1,100}$/.test(id)) return res.status(400).json({ message: "Invalid exam ID." });
  const record = getAccountForExam(req.assistantAccountId, res);
  if (!record) return;
  const index = record.account.data.examSessions.findIndex((item) => item.id === id);
  if (index === -1) return res.status(404).json({ message: "Exam not found." });
  record.account.data.examSessions.splice(index, 1);
  record.account.updatedAt = new Date().toISOString();
  await writeStore(record.store);
  res.json({ ok: true });
}

function parseExamArray(text) {
  if (typeof text !== "string") return null;
  let cleaned = text.trim();
  const fenced = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) cleaned = fenced[1].trim();
  const first = cleaned.indexOf("[");
  const last = cleaned.lastIndexOf("]");
  if (first === -1 || last <= first) return null;
  try {
    const parsed = JSON.parse(cleaned.slice(first, last + 1));
    return Array.isArray(parsed) ? parsed : null;
  } catch { return null; }
}

function normalizeAnswerText(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/[ىي]/g, "ي")
    .replace(/[^a-z0-9\u0600-\u06FF\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function keywordEssayScore(response, answerKey) {
  const keyWords = [...new Set(normalizeAnswerText(answerKey).split(" ").filter((word) => word.length > 2))];
  if (!keyWords.length) return 0;
  const answerWords = normalizeAnswerText(response).split(" ");
  const matches = keyWords.filter((word) => answerWords.includes(word)).length;
  return Math.min(100, Math.round((matches / keyWords.length) * 100));
}

async function gradeExamEssays({ apiKey, language, essays }) {
  const graded = new Map();
  if (!apiKey || !essays.length) return graded;
  const languageName = language === "ar" ? "Arabic" : "English";
  const payload = essays.map((item) => ({
    id: item.questionId,
    question: item.text,
    answerKey: item.answerKey || "",
    studentAnswer: item.response || ""
  }));
  try {
    const reply = await requestGeminiExam({
      apiKey,
      systemInstruction: [
        "You grade short essay answers in an exam.",
        `Return ONLY a JSON array, with no markdown, in this form: [{"id":1,"score":85,"feedback":"..."}]. score is 0-100. feedback is one short sentence in ${languageName}.`,
        "Be fair: accept correct ideas expressed in different words. Use only the supplied answer key, never outside knowledge. Do not add commentary."
      ].join("\n"),
      contents: [{ role: "user", parts: [{ text: JSON.stringify(payload) }] }]
    });
    for (const item of parseExamArray(reply) || []) {
      const id = Number(item.id);
      const score = Number(item.score);
      if (!Number.isInteger(id) || !Number.isFinite(score)) continue;
      graded.set(id, { score: Math.min(100, Math.max(0, Math.round(score))), feedback: String(item.feedback || "").trim().slice(0, 600) });
    }
  } catch (error) {
    logSoft("Gemini essay grading failed:", error.message);
  }
  return graded;
}

async function examGradeHandler(req, res) {
  const { examId, answers } = req.body || {};
  if (typeof examId !== "string" || !/^[\w-]{1,100}$/.test(examId)) {
    return res.status(400).json({ message: "Invalid exam ID." });
  }
  const record = getAccountForExam(req.assistantAccountId, res);
  if (!record) return;
  const session = record.account.data.examSessions.find((item) => item.id === examId);
  if (!session) return res.status(404).json({ message: "Exam not found." });
  if (session.status === "graded" && session.result) return res.json({ result: session.result });

  const selected = new Map();
  if (Array.isArray(answers)) {
    for (const answer of answers) {
      if (!answer || !Number.isInteger(answer.questionId)) continue;
      if (Number.isInteger(answer.optionIndex)) selected.set(answer.questionId, { optionIndex: answer.optionIndex });
      else if (typeof answer.answer === "string") selected.set(answer.questionId, { answer: answer.answer.slice(0, 4000) });
    }
  }

  const essayItems = [];
  const results = session.questions.map((question) => {
    const type = question.type || "mcq";
    const picked = selected.get(question.id);
    const explanation = question.explanation || "";
    const base = { questionId: question.id, type, text: question.text, explanation };

    if (type === "mcq" || type === "truefalse") {
      const answerIndex = picked && Number.isInteger(picked.optionIndex) ? picked.optionIndex : null;
      const correct = answerIndex === question.correctIndex;
      return { ...base, options: question.options, selectedIndex: answerIndex, correctIndex: question.correctIndex, correct, score: correct ? 1 : 0 };
    }
    if (type === "fill") {
      const response = picked?.answer?.trim() || "";
      const accepted = [question.answer, ...(question.acceptableAnswers || [])].filter(Boolean);
      const correct = Boolean(response) && accepted.some((value) => normalizeAnswerText(value) === normalizeAnswerText(response));
      return { ...base, response, answer: question.answer, acceptedAnswers: question.acceptableAnswers || [], correct, score: correct ? 1 : 0 };
    }
    const item = { ...base, response: picked?.answer?.trim() || "", answerKey: question.answerKey || "", correct: null, score: 0, feedback: "" };
    essayItems.push(item);
    return item;
  });

  const essayGrades = await gradeExamEssays({ apiKey: process.env.GEMINI_API_KEY_QUIZ, language: session.language, essays: essayItems });
  for (const item of essayItems) {
    const graded = essayGrades.get(item.questionId);
    const score = graded ? graded.score : keywordEssayScore(item.response, item.answerKey);
    item.score = Math.min(1, Math.max(0, score / 100));
    item.feedback = graded?.feedback || "";
    item.correct = item.score >= 0.6;
  }

  const total = results.length;
  const correctCount = results.filter((item) => item.correct === true).length;
  const result = {
    score: total ? Math.round((results.reduce((sum, item) => sum + (item.score || 0), 0) / total) * 100) : 0,
    correctCount,
    total,
    results,
    gradedAt: new Date().toISOString()
  };
  session.status = "graded";
  session.result = result;
  record.account.updatedAt = result.gradedAt;
  await writeStore(record.store);
  res.json({ result });
}

async function loginHandler(req, res) {
  const displayName = String(req.body.displayName || "").trim();
  const password = String(req.body.password || "");
  const requestedAccountId = accountIdFromName(req.body.accountId || displayName);
  const registering = req.authMode === "register";

  if (!requestedAccountId || !password || password.length > PASSWORD_MAX_LENGTH || (registering && displayName.length < 2)) {
    return res.status(400).json({ message: registering ? `Enter a display name and a password of at least ${PASSWORD_MIN_LENGTH} letters or digits.` : "Enter your account ID and password." });
  }
  if (registering && !isValidNewPassword(password)) {
    return res.status(400).json({ message: `Choose a password of at least ${PASSWORD_MIN_LENGTH} letters or digits, with no spaces or symbols.` });
  }

  const store = readStore();
  let accountId = requestedAccountId;
  let existing = store.accounts[accountId];
  if (!existing && req.authMode === "login") {
    const administrator = Object.entries(store.accounts).find(([, account]) => account.isAdmin && accountIdFromName(account.displayName) === requestedAccountId);
    if (administrator) {
      [accountId, existing] = administrator;
    }
  }

  if (existing) {
    if (registering) {
      return res.status(409).json({ message: "An account with this name already exists. Please sign in." });
    }
    if (!verifyPassword(password, existing)) {
      await authFailureDelay(req);
      return res.status(401).json({ message: "The account ID or password is incorrect." });
    }
    authRateLimitSuccess(req);
    const now = new Date().toISOString();
    existing.lastLoginAt = now;
    existing.lastSeenAt = now;
    existing.updatedAt = now;
    await writeStore(store);
    return res.json({
      accountId,
      displayName: existing.displayName,
      recoveryEmail: existing.email || "",
      isAdmin: Boolean(existing.isAdmin),
      token: await createAccountToken(accountId, existing),
      ...(await publicTokenFields(accountId)),
      data: { ...existing.data, hub: mergeAccountHub(existing.data.hub, store.sharedHub) }
    });
  }

  if (!registering) {
    await authFailureDelay(req);
    return res.status(401).json({ message: "The account ID or password is incorrect." });
  }

  const email = normalizeEmail(req.body.email);
  if (!email) return res.status(400).json({ message: "Enter a valid Gmail address for password recovery." });
  if (Object.values(store.accounts).some((account) => account.email === email)) {
    return res.status(409).json({ message: "This Gmail address is already linked to another account." });
  }

  accountId = createAccountId(displayName, store.accounts);
  if (!accountId) return res.status(400).json({ message: "Enter a valid account display name." });

  const passwordData = hashPassword(password);
  const data = createProfile(displayName, accountId);
  store.accounts[accountId] = {
    displayName,
    email,
    salt: passwordData.salt,
    passwordHash: passwordData.hash,
    data,
    isAdmin: false,
    lastLoginAt: new Date().toISOString(),
    lastSeenAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  await writeStore(store);
  const publicToken = await issuePublicToken(accountId);
  res.status(201).json({ accountId, displayName, recoveryEmail: email, isAdmin: Boolean(store.accounts[accountId].isAdmin), token: await createAccountToken(accountId, store.accounts[accountId]), publicToken, publicProfileUrl: publicProfileUrl(publicToken), data });
}

async function requestPasswordResetHandler(req, res) {
  const accountId = accountIdFromName(req.body.accountId);
  const email = normalizeEmail(req.body.email);
  const account = readStore().accounts[accountId];
  if (!accountId || !email || !account || account.email !== email) {
    return res.status(400).json({ message: "The account ID and Gmail address do not match a registered account." });
  }
  const transporter = mailTransport();
  if (!transporter || !passwordResetSecret) return res.status(503).json({ message: "Password recovery email is not configured yet. Ask the administrator to add SMTP settings and a reset secret." });

  const code = String(crypto.randomInt(100000, 1000000));
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
  await databasePool.query("DELETE FROM password_reset_tokens WHERE account_id = ? OR expires_at < NOW(3)", [accountId]);
  await databasePool.query("INSERT INTO password_reset_tokens (account_id, code_hash, expires_at) VALUES (?, ?, ?)", [accountId, hashResetCode(accountId, code), expiresAt]);
  try {
    await transporter.sendMail({
      from: process.env.MAIL_FROM || process.env.SMTP_USER,
      to: email,
      subject: "NEXORA password reset code",
      text: `Your NEXORA password reset code is ${code}. It expires in 10 minutes. If you did not request this code, ignore this email.`
    });
  } catch (error) {
    await databasePool.query("DELETE FROM password_reset_tokens WHERE account_id = ?", [accountId]);
    console.error("Could not send password reset email:", error.message);
    return res.status(502).json({ message: "The reset code could not be sent. Check the SMTP settings and try again." });
  }
  res.json({ ok: true, message: "A six-digit code was sent to your Gmail address." });
}

async function confirmPasswordResetHandler(req, res) {
  const accountId = accountIdFromName(req.body.accountId);
  const code = normalizeOtpCode(req.body.code);
  const password = String(req.body.password || "");
  if (!accountId || code.length !== 6 || !isValidNewPassword(password)) {
    return res.status(400).json({ message: `Enter your account ID, the six-digit code, and a password of at least ${PASSWORD_MIN_LENGTH} letters or digits, with no spaces or symbols.` });
  }
  const [tokens] = await databasePool.query("SELECT id FROM password_reset_tokens WHERE account_id = ? AND code_hash = ? AND used_at IS NULL AND expires_at > NOW(3) ORDER BY id DESC LIMIT 1", [accountId, hashResetCode(accountId, code)]);
  if (!tokens.length) return res.status(400).json({ message: "This reset code is invalid or has expired." });
  const store = readStore();
  const account = store.accounts[accountId];
  if (!account) return res.status(404).json({ message: "Account not found." });
  const passwordData = hashPassword(password);
  account.salt = passwordData.salt;
  account.passwordHash = passwordData.hash;
  account.updatedAt = new Date().toISOString();
  await databasePool.query("UPDATE password_reset_tokens SET used_at = NOW(3) WHERE id = ?", [tokens[0].id]);
  await databasePool.query("DELETE FROM password_reset_tokens WHERE account_id = ?", [accountId]);
  await writeStore(store);
  await revokeAccountSessions(accountId);
  res.json({ ok: true, message: "Password changed. You can sign in now." });
}

async function saveAccountHandler(req, res) {
  const accountId = accountIdFromName(req.params.accountId);
  if (accountId !== req.assistantAccountId) return res.status(403).json({ message: "You can only save your own account." });
  const store = readStore();
  const account = store.accounts[accountId];

  if (!account) return res.status(404).json({ message: "Account not found." });

  account.data = {
    user: req.body.user || account.data.user,
    sis: req.body.sis || account.data.sis,
    hub: accountHubPersonal(req.body.hub || account.data.hub),
    inc: req.body.inc ?? account.data.inc,
    assistantChats: Array.isArray(account.data.assistantChats) ? account.data.assistantChats : [],
    futureChats: Array.isArray(account.data.futureChats) ? account.data.futureChats : [],
    voiceConversations: Array.isArray(account.data.voiceConversations) ? account.data.voiceConversations : []
  };
  account.updatedAt = new Date().toISOString();
  await writeStore(store);
  res.json({ ok: true, updatedAt: account.updatedAt });
}

async function accountHeartbeatHandler(req, res) {
  const store = readStore();
  const account = store.accounts[req.assistantAccountId];
  if (!account) return res.status(404).json({ message: "Account not found." });
  account.lastSeenAt = new Date().toISOString();
  account.updatedAt = account.lastSeenAt;
  await writeStore(store);
  res.json({ ok: true });
}

async function updateRecoveryEmailHandler(req, res) {
  const email = normalizeEmail(req.body.email);
  if (!email) return res.status(400).json({ message: "Enter a valid Gmail address." });
  const store = readStore();
  if (Object.entries(store.accounts).some(([accountId, account]) => accountId !== req.assistantAccountId && account.email === email)) {
    return res.status(409).json({ message: "This Gmail address is already linked to another account." });
  }
  const account = store.accounts[req.assistantAccountId];
  if (!account) return res.status(404).json({ message: "Account not found." });
  account.email = email;
  account.updatedAt = new Date().toISOString();
  await writeStore(store);
  res.json({ ok: true, email });
}

function adminOverviewHandler(req, res) {
  if (!req.isAdmin) return res.status(403).json({ message: "Administrator access is required." });
  const now = Date.now();
  const activeWindow = 15 * 60 * 1000;
  const accounts = Object.entries(readStore().accounts).map(([accountId, account]) => {
    const lastSeen = account.lastSeenAt ? new Date(account.lastSeenAt).getTime() : 0;
    const user = account.data?.user || {};
    const sis = account.data?.sis || {};
    const hub = account.data?.hub || {};
    const completedGoals = (Array.isArray(sis.goals) ? sis.goals : []).filter((goal) => goal?.completed).length;
    const completedTasks = (Array.isArray(sis.tasks) ? sis.tasks : []).filter((task) => task?.completed).length;
    const studyMinutes = (Array.isArray(sis.timerLogs) ? sis.timerLogs : []).reduce((total, item) => total + (Number(item?.minutes) || 0), 0);
    const learningPoints = Number(user.points) || 0;
    const schoolPoints = Number(sis.points) || 0;
    const communityPoints = Number(hub.points) || 0;
    return {
      accountId,
      displayName: account.displayName,
      isActive: Number.isFinite(lastSeen) && now - lastSeen <= activeWindow,
      lastLoginAt: account.lastLoginAt || null,
      lastSeenAt: account.lastSeenAt || null,
      createdAt: account.createdAt,
      progress: {
        totalPoints: learningPoints + schoolPoints + communityPoints,
        learningPoints,
        schoolPoints,
        communityPoints,
        completedGoals,
        completedTasks,
        studyHours: Math.round((studyMinutes / 60) * 10) / 10,
        streak: Number(user.streak) || 0
      }
    };
  }).sort((a, b) => Number(b.isActive) - Number(a.isActive) || String(b.lastSeenAt || "").localeCompare(String(a.lastSeenAt || "")));
  res.json({ totalAccounts: accounts.length, activeAccounts: accounts.filter((account) => account.isActive).length, inactiveAccounts: accounts.filter((account) => !account.isActive).length, accounts });
}

async function deleteAccountHandler(req, res) {
  if (!req.isAdmin) return res.status(403).json({ message: "Administrator access is required." });
  const accountId = accountIdFromName(req.params.accountId);
  if (!accountId || accountId === req.assistantAccountId || databaseStore?.accounts?.[accountId]?.isAdmin) {
    return res.status(400).json({ message: "The administrator account cannot be deleted." });
  }
  if (!databaseStore?.accounts?.[accountId]) return res.status(404).json({ message: "Account not found." });
  const [result] = await databasePool.query("DELETE FROM accounts WHERE account_id = ?", [accountId]);
  if (!result.affectedRows) return res.status(404).json({ message: "Account not found." });
  delete databaseStore.accounts[accountId];
  res.json({ ok: true, accountId });
}

function publicText(value, limit = 240) {
  return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, limit);
}

function publicImage(value) {
  const image = String(value || "");
  if (image.length > 1_500_000) return "";
  return /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(image) ? image : "";
}

function publicOwnerName(account) {
  const user = account?.data?.user || {};
  return publicText(user.profile?.displayName || user.displayName || account.displayName, 80) || "NEXORA";
}

// Every study group the QR profile owner belongs to, with its messages. The
// public-consent switch only changes the "Public chat" badge: it must never hide
// group messages from the owner's own QR page (that was why messages never showed).
function publicAccountGroups(account) {
  const personalHub = account.data?.hub || {};
  const sharedHub = normalizeSharedHub(databaseStore?.sharedHub || emptyHub);
  const joinedIds = new Set((Array.isArray(personalHub.joinedGroupIds) ? personalHub.joinedGroupIds : []).map(String));
  const accountId = String(account.accountId || "");
  return (Array.isArray(sharedHub.groups) ? sharedHub.groups : [])
    .filter((group) => joinedIds.has(String(group.id)) || (Array.isArray(group.members) && group.members.some((member) => String(member?.accountId) === accountId)));
}

function publicGroupMessages(group) {
  const list = (Array.isArray(group?.messages) ? group.messages : [])
    .filter((message) => message && typeof message === "object" && message.id)
    .slice(-100);
  return list.map((message) => ({
    id: publicText(message.id, 100),
    authorId: publicText(message.authorId, 48),
    author: publicText(message.authorName || "Student", 80),
    body: publicText(message.body, 2000),
    timestamp: publicText(message.createdAt || message.timestamp, 40)
  })).filter((message) => message.id && message.body);
}

function isOwnPublicMessage(message, accountId, ownerName) {
  const authorId = String(message.authorId || "");
  if (authorId) return authorId === accountId;
  const author = String(message.author || "");
  return Boolean(ownerName && author && author === ownerName);
}

function countPublicUnread(messages, accountId, ownerName, lastReadMessageId) {
  const readId = String(lastReadMessageId || "");
  const readIndex = readId ? messages.findIndex((message) => message.id === readId) : -1;
  return messages.slice(readIndex + 1)
    .filter((message) => !isOwnPublicMessage(message, accountId, ownerName)).length;
}

async function publicReadPositions(accountId) {
  try {
    const [rows] = await databasePool.query(
      "SELECT group_id, last_read_message_id FROM group_member_reads WHERE account_id = ?",
      [accountId]
    );
    return new Map(rows.map((row) => [String(row.group_id), String(row.last_read_message_id || "")]));
  } catch (error) {
    if (error?.code !== "ER_NO_SUCH_TABLE") throw error;
    return new Map();
  }
}

function buildPublicProfile(account, readPositions = new Map()) {
  const data = account.data || {};
  const user = data.user || {};
  const sis = data.sis || {};
  const personalHub = data.hub || {};
  const name = publicOwnerName(account);
  const image = publicImage(user.profile?.avatar || user.profile?.image || user.avatar || "");
  const tasks = Array.isArray(sis.tasks) ? sis.tasks.filter((task) => task && typeof task === "object") : [];
  const mapTask = (task) => ({
    title: publicText(task.title, 120),
    description: publicText(task.description || task.details || task.title, 500),
    dueDate: publicText(task.deadline || task.dueDate, 40)
  });
  const completedTasks = tasks.filter((task) => task.completed === true).slice(0, 50).map(mapTask);
  const pendingTasks = tasks.filter((task) => task.completed !== true).slice(0, 50).map(mapTask);
  const badges = [...new Set([...(Array.isArray(user.badges) ? user.badges : []), ...(Array.isArray(personalHub.badges) ? personalHub.badges : [])])]
    .map((badge) => publicText(badge, 60)).filter(Boolean).slice(0, 16);
  const accountId = String(account.accountId || "");
  const groups = publicAccountGroups(account).map((group) => {
    const groupId = String(group.id || "");
    const messages = publicGroupMessages(group);
    const lastReadMessageId = String(readPositions.get(groupId) || "");
    return {
      id: groupId,
      name: publicText(group.name, 120) || "Study group",
      subject: publicText(group.subject, 80),
      description: publicText(group.description, 500),
      memberCount: Array.isArray(group.members) ? group.members.length : 0,
      messagesShared: group.publicConsent === true,
      lastReadMessageId,
      unreadCount: countPublicUnread(messages, accountId, name, lastReadMessageId),
      messages
    };
  });
  const points = ["user", "sis", "hub"].reduce((total, key) => {
    const value = (data[key] || {}).points;
    return total + (Number.isFinite(Number(value)) ? Number(value) : 0);
  }, 0);
  return {
    name,
    image,
    completedTasks,
    pendingTasks,
    points: Math.max(0, Math.round(points)),
    badges,
    groups
  };
}

async function publicAccountByToken(token) {
  if (!PUBLIC_TOKEN_PATTERN.test(token)) return null;
  const [rows] = await databasePool.query(
    `SELECT account_id, display_name, account_data, public_token_hash, public_token_revoked_at
     FROM accounts WHERE public_token_hash = ? LIMIT 1`,
    [hashPublicToken(token)]
  );
  const row = rows[0];
  if (!row || !row.public_token_hash || row.public_token_revoked_at) return null;
  const store = readStore();
  const account = store.accounts[row.account_id] || {
    accountId: row.account_id,
    displayName: row.display_name,
    data: parseDatabaseJson(row.account_data, createProfile(row.display_name, row.account_id))
  };
  return { accountId: row.account_id, account: { ...account, accountId: row.account_id } };
}

async function publicProfileHandler(req, res) {
  const record = await publicAccountByToken(String(req.params.token || ""));
  if (!record) return res.status(404).json({ message: "Public profile not found." });
  const readPositions = await publicReadPositions(record.accountId);
  res.json({ profile: buildPublicProfile(record.account, readPositions) });
}

async function publicProfileReadHandler(req, res) {
  const record = await publicAccountByToken(String(req.params.token || ""));
  if (!record) return res.status(404).json({ message: "Public profile not found." });
  const groupId = publicText(req.body?.groupId, 100);
  const group = publicAccountGroups(record.account).find((item) => String(item.id || "") === groupId);
  if (!groupId || !group) return res.status(404).json({ message: "Study group not found." });

  const messages = publicGroupMessages(group);
  const lastId = messages.length ? messages[messages.length - 1].id : "";
  let lastReadMessageId = lastId;
  if (req.body && Object.prototype.hasOwnProperty.call(req.body, "messageId")) {
    const candidate = publicText(req.body.messageId, 100);
    if (candidate && !messages.some((message) => message.id === candidate)) {
      return res.status(400).json({ message: "Message not found in this study group." });
    }
    lastReadMessageId = candidate;
  }
  await databasePool.query(
    `INSERT INTO group_member_reads (group_id, account_id, last_read_message_id, read_at)
     VALUES (?, ?, ?, NOW(3))
     ON DUPLICATE KEY UPDATE last_read_message_id = VALUES(last_read_message_id), read_at = NOW(3)`,
    [groupId, record.accountId, lastReadMessageId || null]
  );
  res.json({
    ok: true,
    groupId,
    lastReadMessageId,
    unreadCount: countPublicUnread(messages, record.accountId, publicOwnerName(record.account), lastReadMessageId)
  });
}

// Posting through a public QR link writes as the owner of that link. The token
// is the identity and the group must belong to that account, so a visitor can
// never post into another account's groups or impersonate anyone else.
async function publicProfileMessageHandler(req, res) {
  const record = await publicAccountByToken(String(req.params.token || ""));
  if (!record) return res.status(404).json({ message: "Public profile not found." });
  const groupId = publicText(req.body?.groupId, 100);
  const group = publicAccountGroups(record.account).find((item) => String(item.id || "") === groupId);
  if (!groupId || !group) return res.status(404).json({ message: "Study group not found." });
  const body = publicText(req.body?.body, 2000).trim();
  if (!body) return res.status(400).json({ message: "Message cannot be empty." });

  const store = readStore();
  const shared = store.sharedHub || emptyHub;
  const message = {
    id: crypto.randomUUID(),
    authorId: record.accountId,
    authorName: publicOwnerName(record.account),
    body,
    createdAt: new Date().toISOString()
  };
  const groups = (Array.isArray(shared.groups) ? shared.groups : []).map((item) => {
    if (String(item?.id || "") !== groupId) return item;
    const messages = Array.isArray(item.messages) ? item.messages : [];
    return { ...item, messages: [...messages, message].slice(-200) };
  });
  await writeStore({ ...store, sharedHub: { ...shared, groups } });
  res.json({
    ok: true,
    message: {
      id: message.id,
      authorId: message.authorId,
      author: message.authorName,
      body: message.body,
      timestamp: message.createdAt
    }
  });
}

async function getPublicLinkHandler(req, res) {
  setPublicPageHeaders(res);
  const accountId = req.assistantAccountId;
  // A cached token from this device is only used to verify (and, for older
  // accounts, upgrade) the stored token. It never replaces it.
  const cached = await activePublicToken(accountId, req.query.token);
  if (cached) {
    await ensurePublicTokenEncryption(accountId, cached);
    return res.json({ token: cached, url: publicProfileUrl(cached), active: true });
  }
  const stored = await storedPublicToken(accountId);
  if (stored) return res.json({ token: stored, url: publicProfileUrl(stored), active: true });
  // Older rows may only have the HMAC and cannot be recovered. Ask the owner to
  // regenerate explicitly instead of silently changing their published URL.
  if (await hasActivePublicToken(accountId)) {
    return res.json({ token: "", url: "", active: true, needsRegenerate: true });
  }
  const token = await issuePublicToken(accountId);
  res.json({ token, url: publicProfileUrl(token), active: true });
}

async function regeneratePublicLinkHandler(req, res) {
  setPublicPageHeaders(res);
  const token = await issuePublicToken(req.assistantAccountId);
  res.json({ token, url: publicProfileUrl(token), active: true });
}

async function revokePublicLinkHandler(req, res) {
  setPublicPageHeaders(res);
  await revokePublicToken(req.assistantAccountId);
  res.json({ ok: true, active: false });
}

async function deleteSelfAccountHandler(req, res) {
  const fresh = await verifyPasswordForFreshAuth(req, res, "delete your account");
  if (!fresh) return;
  const accountId = req.assistantAccountId;
  if (fresh.store.accounts[accountId]?.isAdmin) {
    return res.status(400).json({ message: "The administrator account cannot be deleted." });
  }

  // Shared hub items are not owned by a FK, so remove this user's contributions
  // before deleting the account row. Sessions, passkeys and challenges cascade.
  const cleanedHub = structuredClone(fresh.store.sharedHub || emptyHub());
  hubSharedKeys.forEach((key) => {
    if (key === "subjects") return;
    cleanedHub[key] = (Array.isArray(cleanedHub[key]) ? cleanedHub[key] : [])
      .filter((item) => !item?.creatorId || item.creatorId !== accountId);
  });

  const connection = await databasePool.getConnection();
  try {
    await connection.beginTransaction();
    await connection.query("DELETE FROM password_reset_tokens WHERE account_id = ?", [accountId]);
    await connection.query(
      "UPDATE app_state SET state_value = ?, updated_at = NOW(3) WHERE state_key = 'shared_hub'",
      [JSON.stringify(cleanedHub)]
    );
    const [result] = await connection.query("DELETE FROM accounts WHERE account_id = ?", [accountId]);
    if (!result.affectedRows) {
      await connection.rollback();
      return res.status(404).json({ message: "Account not found." });
    }
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }

  delete fresh.store.accounts[accountId];
  fresh.store.sharedHub = cleanedHub;
  databaseStore = normalizeStore(fresh.store);
  res.json({ ok: true });
}

function loadHubHandler(req, res) {
  const store = readStore();
  res.json({ hub: normalizeSharedHub(store.sharedHub) });
}

async function saveHubHandler(req, res) {
  const store = readStore();
  const account = store.accounts[req.assistantAccountId];
  if (!account) return res.status(404).json({ message: "Account not found." });
  const actor = { accountId: req.assistantAccountId, displayName: account.displayName };
  store.sharedHub = mergeSharedHub(store.sharedHub, req.body.hub || {}, actor, req.body.deleted || {});
  await writeStore(store);
  res.json({ ok: true, hub: store.sharedHub, updatedAt: new Date().toISOString() });
}

async function logoutHandler(req, res) {
  if (req.sessionId) {
    await databasePool.query(
      "UPDATE account_sessions SET revoked_at = NOW(3) WHERE session_id = ? AND account_id = ? AND revoked_at IS NULL",
      [req.sessionId, req.assistantAccountId]
    );
  }
  res.json({ ok: true });
}

const asyncHandler = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);

app.post("/api/auth/login", authRateLimit, (req, res, next) => { req.authMode = "login"; loginHandler(req, res).catch(next); });
app.post("/auth/login", authRateLimit, (req, res, next) => { req.authMode = "login"; loginHandler(req, res).catch(next); });
app.post("/api/auth/register", authRateLimit, (req, res, next) => { req.authMode = "register"; loginHandler(req, res).catch(next); });
app.post("/auth/register", authRateLimit, (req, res, next) => { req.authMode = "register"; loginHandler(req, res).catch(next); });
app.post("/api/auth/logout", requireAccountToken, asyncHandler(logoutHandler));
app.post("/api/auth/password-reset/request", passwordResetLimit, asyncHandler(requestPasswordResetHandler));
app.post("/api/auth/password-reset/confirm", passwordResetConfirmLimit, asyncHandler(confirmPasswordResetHandler));
app.get("/api/face/profile", requireAccountToken, asyncHandler(faceProfileStatusHandler));
app.post("/api/face/enroll", requireAccountToken, asyncHandler(faceEnrollmentHandler));
app.delete("/api/face/profile", requireAccountToken, asyncHandler(faceProfileDeleteHandler));
app.post("/api/face/login", faceLoginLimit, asyncHandler(faceLoginHandler));
app.post("/api/webauthn/register/options", requireAccountToken, webauthnManageLimit, asyncHandler(handleWebAuthnRegisterOptions));
app.post("/api/webauthn/register/verify", requireAccountToken, webauthnManageLimit, asyncHandler(handleWebAuthnRegisterVerify));
app.post("/api/webauthn/login/options", webauthnLoginOptionsLimit, asyncHandler(handleWebAuthnLoginOptions));
app.post("/api/webauthn/login/verify", webauthnLoginVerifyLimit, asyncHandler(handleWebAuthnLoginVerify));
app.get("/api/webauthn/credentials", requireAccountToken, asyncHandler(handleWebAuthnCredentialList));
app.delete("/api/webauthn/credentials/:id", requireAccountToken, webauthnManageLimit, asyncHandler(handleWebAuthnCredentialDelete));
app.post("/api/accounts/:accountId/save", requireAccountToken, asyncHandler(saveAccountHandler));
app.post("/accounts/:accountId/save", requireAccountToken, asyncHandler(saveAccountHandler));
app.post("/api/accounts/heartbeat", requireAccountToken, asyncHandler(accountHeartbeatHandler));
app.post("/api/accounts/recovery-email", requireAccountToken, asyncHandler(updateRecoveryEmailHandler));
app.delete("/api/accounts/me", requireAccountToken, asyncHandler(deleteSelfAccountHandler));
app.get("/api/admin/overview", requireAccountToken, adminOverviewHandler);
app.delete("/api/admin/accounts/:accountId", requireAccountToken, asyncHandler(deleteAccountHandler));
app.get("/api/hub", requireAccountToken, loadHubHandler);
app.get("/hub", requireAccountToken, loadHubHandler);
app.post("/api/hub", requireAccountToken, asyncHandler(saveHubHandler));
app.post("/hub", requireAccountToken, asyncHandler(saveHubHandler));
app.get("/api/assistant/chats", requireAccountToken, loadAssistantChatsHandler);
app.delete("/api/assistant/chats", requireAccountToken, asyncHandler(deleteAssistantChatsHandler));
app.delete("/api/assistant/chats/:chatId", requireAccountToken, asyncHandler(deleteAssistantChatHandler));
app.post("/api/assistant/chat", requireAccountToken, assistantRateLimit, asyncHandler(assistantChatHandler));
app.get("/api/future/chats", requireAccountToken, asyncHandler(getFutureChatsHandler));
app.delete("/api/future/chats", requireAccountToken, asyncHandler(clearFutureChatsHandler));
app.post("/api/future/chat", requireAccountToken, assistantRateLimit, asyncHandler(futureMapChatHandler));
app.post("/api/exam/generate", requireAccountToken, assistantRateLimit, asyncHandler(examGenerateHandler));
app.get("/api/exam/sessions", requireAccountToken, examSessionsListHandler);
app.get("/api/exam/sessions/:id", requireAccountToken, examSessionDetailHandler);
app.delete("/api/exam/sessions", requireAccountToken, asyncHandler(examClearSessionsHandler));
app.delete("/api/exam/sessions/:id", requireAccountToken, asyncHandler(examDeleteSessionHandler));
app.post("/api/exam/grade", requireAccountToken, assistantRateLimit, asyncHandler(examGradeHandler));
app.post("/api/tts", requireAccountToken, ttsRateLimit, asyncHandler(createTtsHandler));
app.post("/api/voice/token", requireAccountToken, voiceRateLimit, createVoiceTokenHandler);
app.get("/api/voice/conversations", requireAccountToken, loadVoiceConversationsHandler);
app.post("/api/voice/conversations", requireAccountToken, asyncHandler(saveVoiceConversationHandler));
app.delete("/api/voice/conversations", requireAccountToken, asyncHandler(clearVoiceConversationsHandler));
app.delete("/api/voice/conversations/:conversationId", requireAccountToken, asyncHandler(deleteVoiceConversationHandler));

app.get("/api/profile/public-link", requireAccountToken, asyncHandler(getPublicLinkHandler));
app.post("/api/profile/public-link/regenerate", requireAccountToken, webauthnManageLimit, asyncHandler(regeneratePublicLinkHandler));
app.delete("/api/profile/public-link", requireAccountToken, webauthnManageLimit, asyncHandler(revokePublicLinkHandler));
app.get("/api/public/profile/:token", publicNoStore, publicProfileLimit, asyncHandler(publicProfileHandler));
app.post("/api/public/profile/:token/read", publicNoStore, publicProfileLimit, asyncHandler(publicProfileReadHandler));
app.post("/api/public/profile/:token/messages", publicNoStore, publicMessageLimit, asyncHandler(publicProfileMessageHandler));
app.get("/api/dynamic-island/reminders", publicNoStore, dynamicIslandLimit, asyncHandler(async (req, res) => {
  let payload;
  try {
    payload = await loadDynamicIsland(databasePool);
    if (!Array.isArray(payload.verses) || payload.verses.length === 0) {
      payload = readSeedData();
    }
  } catch (error) {
    if (error?.code !== "ER_NO_SUCH_TABLE") console.warn("Dynamic Island database read failed:", error.message);
    payload = readSeedData();
  }
  if (!Array.isArray(payload.adhkar) || payload.adhkar.length === 0) {
    await syncOnlineContent(databasePool, { logger: console }).catch(() => {});
    try {
      payload = await loadDynamicIsland(databasePool);
    } catch (error) {
      if (error?.code !== "ER_NO_SUCH_TABLE") console.warn("Dynamic Island database read failed:", error.message);
      payload = readSeedData();
    }
  }
  try {
    payload.prayerTimes = await getCairoPrayerTimes(databasePool, { logger: console });
  } catch (error) {
    console.warn("Cairo prayer times unavailable:", error.message);
    payload.prayerTimes = null;
  }
  res.json(payload);
}));
app.get("/u/:token", publicNoStore, asyncHandler(async (req, res) => {
  const token = String(req.params.token || "");
  if (!PUBLIC_TOKEN_PATTERN.test(token)) return res.status(404).send("Public profile not found.");
  // Do not even serve the public page shell for a revoked or unknown token:
  // the published URL itself must stop working immediately.
  const [rows] = await databasePool.query(
    `SELECT 1 FROM accounts
     WHERE public_token_hash = ? AND public_token_revoked_at IS NULL LIMIT 1`,
    [hashPublicToken(token)]
  );
  if (!rows.length) return res.status(404).send("Public profile not found.");
  res.sendFile(path.join(publicDir, "public-profile.html"), { cacheControl: false });
}));

app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

app.use("/api", (req, res) => {
  res.status(404).json({ message: `API endpoint not found: ${req.method} ${req.originalUrl}` });
});

app.use((error, req, res, next) => {
  if (!req.path.startsWith("/api")) return next(error);
  console.error(error);
  const status = Number(error?.status || error?.statusCode) || (error?.type === "entity.parse.failed" ? 400 : 500);
  const message = status >= 500
    ? "Server error while processing the request."
    : (error?.type === "entity.parse.failed" ? "The request body is not valid JSON." : "The request could not be processed.");
  res.status(status).json({ message });
});

app.get("*", (req, res) => {
  res.sendFile(path.join(publicDir, "index.html"));
});

if (require.main === module) {
  ensureDatabaseReady()
    .then(() => app.listen(PORT, () => {
      console.log(`NEXORA is running on port ${PORT}`);
    }))
    .catch((error) => {
      console.error("NEXORA could not connect to MySQL. Import nexora_app.sql and check DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, and DB_NAME.", error.message);
      process.exitCode = 1;
    });
}

module.exports = app;
