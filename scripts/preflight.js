const fs = require("fs");
const path = require("path");
const { resolveDatabaseConfig } = require("../services/database-config");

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

loadEnvFile(path.join(__dirname, "..", ".env"));

// Hosts such as EthioDeploy inject a single DATABASE_URL/MYSQL_URL instead of
// the individual DB_* variables. Accept either source.
const hasDatabaseUrl = Boolean(String(process.env.DATABASE_URL || process.env.MYSQL_URL || "").trim());
const production = process.argv.includes("--production");
const placeholder = /replace_with|your_|changeme|example\.com|xxxx/i;

const required = [
  ...(hasDatabaseUrl ? [] : ["DB_HOST", "DB_NAME", "DB_USER", "DB_PASSWORD"]),
  "ASSISTANT_SESSION_SECRET",
  "PASSWORD_RESET_SECRET",
  "PUBLIC_TOKEN_SECRET",
  "WEBAUTHN_CHALLENGE_SECRET",
  "WEBAUTHN_RP_ID",
  "WEBAUTHN_ORIGIN",
  "PUBLIC_PROFILE_ORIGIN"
];

const secrets = [
  "ASSISTANT_SESSION_SECRET",
  "PASSWORD_RESET_SECRET",
  "PUBLIC_TOKEN_SECRET",
  "WEBAUTHN_CHALLENGE_SECRET",
  "FACE_BIOMETRIC_SECRET"
];

const errors = [];
const warnings = [];

function value(key) {
  return String(process.env[key] || "").trim();
}

for (const key of required) {
  const current = value(key);
  if (key === "DB_PASSWORD" && !production) {
    if (!current) warnings.push("DB_PASSWORD is empty (fine for local development, required in production).");
    continue;
  }
  if (!current) errors.push(`${key} is missing.`);
  else if (placeholder.test(current)) errors.push(`${key} still contains a placeholder value.`);
}

for (const key of secrets) {
  const current = value(key);
  if (!current) {
    warnings.push(`${key} is empty (related feature will be disabled or weakened).`);
    continue;
  }
  if (current.length < 32) errors.push(`${key} is too short (use at least 32 characters).`);
  if (placeholder.test(current)) errors.push(`${key} still contains a placeholder value.`);
}

const uniqueSecrets = new Set(secrets.map(value).filter(Boolean));
const providedSecrets = secrets.map(value).filter(Boolean).length;
if (providedSecrets && uniqueSecrets.size !== providedSecrets) {
  errors.push("Reuse detected: every server secret must have its own unique value.");
}

const dbSettings = resolveDatabaseConfig();
const dbHost = String(dbSettings.host || "").toLowerCase();
if (production && ["127.0.0.1", "localhost", "::1"].includes(dbHost)) {
  errors.push(
    hasDatabaseUrl
      ? "DATABASE_URL points to localhost. Deploy against a database the host can reach."
      : "DB_HOST points to localhost. Vercel cannot reach your machine; use a managed/public MySQL host."
  );
}
if (production && String(dbSettings.user || "").toLowerCase() === "root") {
  warnings.push("DB_USER is root. Use a dedicated database user with limited privileges in production.");
}

const webauthnOrigin = value("WEBAUTHN_ORIGIN");
if (production && webauthnOrigin && !webauthnOrigin.startsWith("https://")) {
  errors.push("WEBAUTHN_ORIGIN must use https:// in production (required for passkeys).");
}

const publicOrigin = value("PUBLIC_PROFILE_ORIGIN");
if (production && publicOrigin && !publicOrigin.startsWith("https://")) {
  errors.push("PUBLIC_PROFILE_ORIGIN must use https:// in production.");
}

const rpId = value("WEBAUTHN_RP_ID").toLowerCase();
if (production && rpId === "localhost") {
  errors.push("WEBAUTHN_RP_ID is still localhost. Set it to your real domain hostname (no protocol).");
}

if (!value("SMTP_USER") || !value("SMTP_PASSWORD")) {
  warnings.push("SMTP_USER / SMTP_PASSWORD are missing, so password-reset emails will not be sent.");
}
if (!value("GEMINI_API_KEY")) warnings.push("GEMINI_API_KEY is missing; the Personal Assistant will not answer.");
if (!value("ELEVENLABS_API_KEY")) warnings.push("ELEVENLABS_API_KEY is missing; read-aloud is disabled.");

console.log(`NEXORA preflight (${production ? "production" : "local"})`);
for (const warning of warnings) console.log(`  WARN  ${warning}`);
for (const error of errors) console.log(`  ERROR ${error}`);

if (errors.length) {
  console.log(`\n${errors.length} blocking issue(s). Fix them before deploying.`);
  process.exitCode = 1;
} else {
  console.log("\nAll required checks passed.");
}
