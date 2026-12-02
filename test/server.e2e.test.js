const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { spawn } = require("node:child_process");
const mysql = require("mysql2/promise");
const puppeteer = require("puppeteer-core");

const ROOT = path.resolve(__dirname, "..");
const BASE = "http://localhost:3000";
const CHROME_PATHS = [
  process.env.CHROME_PATH,
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe"
].filter(Boolean);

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

loadEnvFile(path.join(ROOT, ".env"));

let server = null;
let serverLogs = "";
let pool = null;
let hubSnapshot = null;
const createdAccountIds = [];

function databaseConfig() {
  return {
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "nexora_app",
    waitForConnections: true,
    connectionLimit: 4
  };
}

async function waitForServer() {
  const deadline = Date.now() + 30000;
  while (Date.now() < deadline) {
    if (server?.exitCode !== null) {
      throw new Error(`NEXORA test server exited before becoming ready.\n${serverLogs}`);
    }
    try {
      const response = await fetch(BASE);
      if (response.ok) return;
    } catch {
      // The server is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`NEXORA test server did not start in time.\n${serverLogs}`);
}

async function stopServer() {
  if (!server || server.exitCode !== null) return;
  const child = server;
  await new Promise((resolve) => {
    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      resolve();
    }, 8000);
    child.once("exit", () => {
      clearTimeout(timer);
      resolve();
    });
    child.kill("SIGTERM");
  });
}

async function api(pathname, options = {}) {
  const headers = { ...(options.headers || {}) };
  let body;
  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(options.body);
  }
  if (options.token) headers.Authorization = `Bearer ${options.token}`;
  const response = await fetch(`${BASE}${pathname}`, {
    method: options.method || "GET",
    headers,
    body
  });
  const text = await response.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = null;
  }
  return { status: response.status, headers: response.headers, json, text };
}

async function registerAccount(prefix) {
  const stamp = Date.now();
  const displayName = `${prefix} ${stamp} ${crypto.randomInt(1000, 9999)}`;
  const password = "TestPass2345";
  const email = `nexora.test.${stamp}.${crypto.randomInt(1000, 9999)}@gmail.com`;
  const result = await api("/api/auth/register", {
    method: "POST",
    body: { displayName, email, password }
  });
  assert.equal(result.status, 201, result.text);
  assert.ok(result.json?.token, "registration should return a bearer token");
  createdAccountIds.push(result.json.accountId);
  return { ...result.json, displayName, password, email };
}

async function login(account) {
  const result = await api("/api/auth/login", {
    method: "POST",
    body: { accountId: account.accountId, password: account.password }
  });
  assert.equal(result.status, 200, result.text);
  return result.json;
}

async function postHub(token, body) {
  const result = await api("/api/hub", { method: "POST", token, body });
  assert.equal(result.status, 200, result.text);
  return result.json;
}

test.test.before(async () => {
  assert.ok(fs.existsSync(path.join(ROOT, "server.js")), "server.js should exist");
  pool = mysql.createPool(databaseConfig());
  const [states] = await pool.query("SELECT state_value FROM app_state WHERE state_key = 'shared_hub' LIMIT 1");
  const storedHub = states[0]?.state_value;
  hubSnapshot = typeof storedHub === "string"
    ? storedHub
    : JSON.stringify(storedHub ?? { groups: [], posts: [], questions: [], notes: [], subjects: [], resources: [] });

  server = spawn(process.execPath, ["server.js"], {
    cwd: ROOT,
    env: {
      ...process.env,
      PORT: "3000",
      // The e2e suite runs against a local server, so keep WebAuthn and public
      // links on the local origin even when .env points at the production domain.
      WEBAUTHN_RP_ID: "localhost",
      WEBAUTHN_ORIGIN: BASE,
      PUBLIC_PROFILE_ORIGIN: BASE
    },
    stdio: ["ignore", "pipe", "pipe"]
  });
  server.stdout.on("data", (chunk) => { serverLogs += chunk.toString(); });
  server.stderr.on("data", (chunk) => { serverLogs += chunk.toString(); });
  await waitForServer();
});

test.test.after(async () => {
  await stopServer();
  if (pool) {
    if (createdAccountIds.length) {
      const placeholders = createdAccountIds.map(() => "?").join(", ");
      await pool.query(`DELETE FROM password_reset_tokens WHERE account_id IN (${placeholders})`, createdAccountIds);
      await pool.query(`DELETE FROM accounts WHERE account_id IN (${placeholders})`, createdAccountIds);
    }
    if (hubSnapshot !== null) {
      await pool.query(
        `INSERT INTO app_state (state_key, state_value) VALUES ('shared_hub', ?)
         ON DUPLICATE KEY UPDATE state_value = VALUES(state_value), updated_at = NOW(3)`,
        [hubSnapshot]
      );
    }
    await pool.end();
  }
});

test("security headers are present without breaking same-origin assets", async () => {
  const response = await fetch(BASE);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.equal(response.headers.get("x-frame-options"), "DENY");
  const policy = response.headers.get("content-security-policy") || "";
  assert.match(policy, /default-src 'self'/);
  assert.match(policy, /script-src 'self'/);
  assert.match(policy, /frame-ancestors 'none'/);
  const permissions = response.headers.get("permissions-policy") || "";
  assert.match(permissions, /camera=\(self\)/);
});

test("login errors are generic and do not leak account existence", async () => {
  const account = await registerAccount("Test Login");
  const wrongPassword = await api("/api/auth/login", {
    method: "POST",
    body: { accountId: account.accountId, password: "DefinitelyWrong!234" }
  });
  const unknownAccount = await api("/api/auth/login", {
    method: "POST",
    body: { accountId: `missing-${Date.now()}`, password: "DefinitelyWrong!234" }
  });
  assert.equal(wrongPassword.status, 401);
  assert.equal(unknownAccount.status, 401);
  assert.equal(wrongPassword.json.message, "The account ID or password is incorrect.");
  assert.equal(unknownAccount.json.message, wrongPassword.json.message);
  assert.equal(wrongPassword.json.detail, undefined);
  assert.equal(unknownAccount.json.detail, undefined);

  const signedIn = await login(account);
  assert.ok(signedIn.token);
  assert.equal(signedIn.accountId, account.accountId);
});

test("logout revokes the server-side session", async () => {
  const account = await registerAccount("Test Session");
  const token = account.token;
  assert.equal((await api("/api/hub", { token })).status, 200);
  assert.equal((await api("/api/auth/logout", { method: "POST", token })).status, 200);
  const afterLogout = await api("/api/hub", { token });
  assert.equal(afterLogout.status, 401);
});

test("Student Hub enforces server-side ownership", async () => {
  const owner = await registerAccount("Test Hub Owner");
  const other = await registerAccount("Test Hub Other");
  const ownerToken = (await login(owner)).token;
  const otherToken = (await login(other)).token;
  const stamp = Date.now();
  const postId = `test-post-${stamp}`;
  const replyId = `test-reply-${stamp}`;
  const groupId = `test-group-${stamp}`;
  const messageId = `test-message-${stamp}`;

  const created = await postHub(ownerToken, {
    hub: {
      posts: [{
        id: postId,
        title: "Owner title",
        body: "Owner body",
        creatorId: other.accountId,
        creatorName: "Spoofed creator",
        likes: 999,
        replies: []
      }]
    }
  });
  let post = created.hub.posts.find((item) => item.id === postId);
  assert.ok(post);
  assert.equal(post.creatorId, owner.accountId);
  assert.equal(post.creatorName, owner.displayName);
  assert.equal(post.likes, 0);

  const attacked = await postHub(otherToken, {
    hub: {
      posts: [{
        id: postId,
        title: "Hijacked title",
        body: "Hijacked body",
        likes: 999,
        replies: [{
          id: replyId,
          text: "Other reply",
          authorId: owner.accountId,
          authorName: "Spoofed author"
        }]
      }]
    },
    deleted: { posts: [postId] }
  });
  post = attacked.hub.posts.find((item) => item.id === postId);
  assert.ok(post, "a non-owner cannot delete another user's post");
  assert.equal(post.title, "Owner title");
  assert.equal(post.body, "Owner body");
  assert.equal(post.creatorId, owner.accountId);
  assert.equal(post.likes, 1);
  const reply = post.replies.find((item) => item.id === replyId);
  assert.ok(reply, "other users can reply");
  assert.equal(reply.authorId, other.accountId);
  assert.equal(reply.authorName, other.displayName);

  const unliked = await postHub(otherToken, {
    hub: { posts: [{ id: postId, likes: 0 }] }
  });
  post = unliked.hub.posts.find((item) => item.id === postId);
  assert.equal(post.likes, 0);

  const spoofedCreate = await postHub(otherToken, {
    hub: {
      posts: [{
        id: `test-post-spoof-${stamp}`,
        title: "Ownership probe",
        creatorId: owner.accountId,
        creatorName: owner.displayName
      }]
    }
  });
  const spoofedPost = spoofedCreate.hub.posts.find((item) => item.id === `test-post-spoof-${stamp}`);
  assert.equal(spoofedPost.creatorId, other.accountId);
  assert.equal(spoofedPost.creatorName, other.displayName);

  const groupCreated = await postHub(ownerToken, {
    hub: {
      groups: [{
        id: groupId,
        name: "Owner group",
        subject: "Math",
        description: "Original",
        members: [{ accountId: owner.accountId, progress: 10 }],
        messages: []
      }]
    }
  });
  let group = groupCreated.hub.groups.find((item) => item.id === groupId);
  assert.equal(group.creatorId, owner.accountId);
  assert.equal(group.members.length, 1);

  const groupAttack = await postHub(otherToken, {
    hub: {
      groups: [{
        id: groupId,
        name: "Hijacked group",
        description: "Hijacked",
        members: [{ accountId: other.accountId, progress: 55 }],
        messages: [{ id: messageId, text: "Hello group", authorId: owner.accountId, authorName: "Spoofed author" }]
      }]
    },
    deleted: { groups: [groupId] }
  });
  group = groupAttack.hub.groups.find((item) => item.id === groupId);
  assert.ok(group, "a non-owner cannot delete another user's group");
  assert.equal(group.name, "Owner group");
  assert.equal(group.description, "Original");
  assert.equal(group.members.find((member) => member.accountId === owner.accountId).progress, 10);
  const joined = group.members.find((member) => member.accountId === other.accountId);
  assert.ok(joined, "other users can join a group");
  assert.equal(joined.progress, 55);
  const message = group.messages.find((item) => item.id === messageId);
  assert.ok(message, "group members can add messages");
  assert.equal(message.authorId, other.accountId);
  assert.equal(message.authorName, other.displayName);

  const left = await postHub(otherToken, {
    hub: { groups: [{ id: groupId, members: [{ accountId: owner.accountId, progress: 100 }] }] }
  });
  group = left.hub.groups.find((item) => item.id === groupId);
  assert.equal(group.members.some((member) => member.accountId === other.accountId), false);
  assert.equal(group.members.find((member) => member.accountId === owner.accountId).progress, 10);

  const removed = await postHub(ownerToken, {
    hub: { posts: [], groups: [] },
    deleted: { posts: [postId, `test-post-spoof-${stamp}`], groups: [groupId] }
  });
  assert.equal(removed.hub.posts.some((item) => item.id === postId), false);
  assert.equal(removed.hub.groups.some((item) => item.id === groupId), false);
});

test("WebAuthn endpoints validate origin, fresh password, challenges, and replay", async () => {
  const account = await registerAccount("Test Face ID API");
  const other = await registerAccount("Test Face ID Other");
  const token = (await login(account)).token;

  const wrongOrigin = await api("/api/webauthn/login/options", {
    method: "POST",
    headers: { Origin: "http://127.0.0.1:3000" },
    body: {}
  });
  assert.equal(wrongOrigin.status, 409);
  assert.equal(wrongOrigin.json.code, "WEBAUTHN_ORIGIN_MISMATCH");

  const noAuth = await api("/api/webauthn/register/options", {
    method: "POST",
    headers: { Origin: BASE },
    body: { password: account.password }
  });
  assert.equal(noAuth.status, 401);

  const wrongPassword = await api("/api/webauthn/register/options", {
    method: "POST",
    token,
    headers: { Origin: BASE },
    body: { password: "WrongPassword!234" }
  });
  assert.equal(wrongPassword.status, 401);
  assert.equal(wrongPassword.json.code, "PASSWORD_INVALID");

  const accountMismatch = await api("/api/webauthn/register/options", {
    method: "POST",
    token,
    headers: { Origin: BASE },
    body: { password: account.password, accountId: other.accountId }
  });
  assert.equal(accountMismatch.status, 403);
  assert.equal(accountMismatch.json.code, "ACCOUNT_MISMATCH");

  const registrationOptions = await api("/api/webauthn/register/options", {
    method: "POST",
    token,
    headers: { Origin: BASE },
    body: { password: account.password }
  });
  assert.equal(registrationOptions.status, 200, registrationOptions.text);
  assert.match(registrationOptions.json.challengeId, /^[0-9a-f-]{36}$/i);
  assert.equal(registrationOptions.json.options.rp.id, "localhost");
  assert.equal(registrationOptions.json.options.authenticatorSelection.userVerification, "required");
  assert.equal(registrationOptions.json.options.authenticatorSelection.residentKey, "required");
  assert.ok(registrationOptions.json.options.challenge);

  const replayChallenge = registrationOptions.json.challengeId;
  const firstUse = await api("/api/webauthn/register/verify", {
    method: "POST",
    token,
    headers: { Origin: BASE },
    body: { challengeId: replayChallenge, response: {} }
  });
  assert.equal(firstUse.status, 400);
  assert.equal(firstUse.json.code, "WEBAUTHN_RESPONSE_INVALID");
  const replay = await api("/api/webauthn/register/verify", {
    method: "POST",
    token,
    headers: { Origin: BASE },
    body: { challengeId: replayChallenge, response: {} }
  });
  assert.equal(replay.status, 400);
  assert.equal(replay.json.code, "WEBAUTHN_CHALLENGE_INVALID");

  const credentials = await api("/api/webauthn/credentials", { token });
  assert.equal(credentials.status, 200);
  assert.deepEqual(credentials.json.credentials, []);

  const invalidDelete = await api("/api/webauthn/credentials/not-a-number", {
    method: "DELETE",
    token,
    headers: { Origin: BASE },
    body: { password: account.password }
  });
  assert.equal(invalidDelete.status, 400);
  assert.equal(invalidDelete.json.code, "CREDENTIAL_INVALID");

  const loginOptions = await api("/api/webauthn/login/options", {
    method: "POST",
    headers: { Origin: BASE },
    body: {}
  });
  assert.equal(loginOptions.status, 200, loginOptions.text);
  assert.equal(loginOptions.json.options.rpId, "localhost");
  assert.equal(loginOptions.json.options.userVerification, "required");
  assert.equal(loginOptions.json.options.allowCredentials?.length || 0, 0);

  const loginReplayChallenge = loginOptions.json.challengeId;
  const unknownCredential = await api("/api/webauthn/login/verify", {
    method: "POST",
    headers: { Origin: BASE },
    body: { challengeId: loginReplayChallenge, response: { id: "missing-credential" } }
  });
  assert.equal(unknownCredential.status, 401);
  assert.equal(unknownCredential.json.code, "PASSKEY_NOT_FOUND");
  const loginReplay = await api("/api/webauthn/login/verify", {
    method: "POST",
    headers: { Origin: BASE },
    body: { challengeId: loginReplayChallenge, response: { id: "missing-credential" } }
  });
  assert.equal(loginReplay.status, 400);
  assert.equal(loginReplay.json.code, "WEBAUTHN_CHALLENGE_INVALID");
});

test("password reset confirmation enforces the minimum password length", async () => {
  const account = await registerAccount("Test Reset");
  const shortPassword = await api("/api/auth/password-reset/confirm", {
    method: "POST",
    body: { accountId: account.accountId, code: "123456", password: "abc" }
  });
  assert.equal(shortPassword.status, 400);
  assert.match(shortPassword.json.message, /at least 4/i);
  const symbolPassword = await api("/api/auth/password-reset/confirm", {
    method: "POST",
    body: { accountId: account.accountId, code: "123456", password: "abcd!234" }
  });
  assert.equal(symbolPassword.status, 400);
  assert.match(symbolPassword.json.message, /letters or digits/i);
});

test("Camera face scan enrollment, sign-in, and removal work in a real browser", { timeout: 180000 }, async () => {
  const account = await registerAccount("Test Face Scan Browser");
  const executablePath = CHROME_PATHS.find((candidate) => fs.existsSync(candidate));
  assert.ok(executablePath, "Chrome or Edge must be installed for the browser test");

  const browser = await puppeteer.launch({
    executablePath,
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"]
  });
  try {
    const page = await browser.newPage();

    try {
      await page.goto(BASE, { waitUntil: "networkidle0" });
      await page.waitForSelector("#authForm");
      await page.waitForFunction(() => {
        const intro = document.querySelector("#introScreen");
        if (!intro) return true;
        const style = getComputedStyle(intro);
        return style.visibility === "hidden" || style.pointerEvents === "none";
      }, { timeout: 10000 });
      await page.type("#authIdentity", account.accountId);
      await page.type('#authForm input[name="password"]', account.password);
      await page.click("#authSubmit");
      await page.waitForFunction(() => document.querySelector("#authScreen").classList.contains("hidden"), { timeout: 20000 });

      await page.evaluate(() => document.querySelector("#accountProfileButton").click());
      await page.waitForFunction(() => !document.querySelector("#profilePage").classList.contains("hidden"), { timeout: 10000 });
      await page.type("#passkeyPassword", account.password);
      await page.click("#addPasskeyButton");
      await page.waitForFunction(
        () => /Face scan saved|تم حفظ بصمة الوجه/.test(document.querySelector("#passkeyMessage").textContent),
        { timeout: 30000 }
      );
      await page.waitForFunction(
        () => /Saved face scans: 1|عدد بصمات الوجه المحفوظة: 1/.test(document.querySelector("#passkeyList").textContent),
        { timeout: 15000 }
      );
      await page.waitForFunction(
        () => !document.querySelector("#faceScanDialog").classList.contains("is-open"),
        { timeout: 15000 }
      );

      await page.evaluate(() => document.querySelector("#settingsLogoutButton").click());
      await page.waitForFunction(() => !document.querySelector("#authScreen").classList.contains("hidden"), { timeout: 15000 });

      await page.evaluate(() => {
        window.__bearStates = [];
        const stage = document.querySelector("#authStage");
        const observer = new MutationObserver(() => window.__bearStates.push(stage.className));
        observer.observe(stage, { attributes: true, attributeFilter: ["class"] });
      });
      await page.click("#authFaceIdButton");
      await page.waitForFunction(() => document.querySelector("#authScreen").classList.contains("hidden"), { timeout: 30000 });
      const bearStates = await page.evaluate(() => window.__bearStates);
      assert.ok(bearStates.some((value) => value.includes("bear-verifying")), "the bear should show the verifying state");
      assert.ok(bearStates.some((value) => value.includes("bear-success")), "the bear should show a visible success state");
      assert.ok(bearStates.some((value) => value.includes("bear-wink")), "the success state should include the wink");
      const signedInAccount = await page.evaluate(() => localStorage.getItem("nexora_last_account"));
      assert.equal(signedInAccount, account.accountId);

      await page.evaluate(() => document.querySelector("#accountProfileButton").click());
      await page.waitForFunction(() => !document.querySelector("#profilePage").classList.contains("hidden"), { timeout: 10000 });
      await page.type("#passkeyPassword", account.password);
      page.once("dialog", (dialog) => dialog.accept());
      await page.click("#removeFaceButton");
      await page.waitForFunction(
        () => /No face scan saved yet|لم يتم حفظ بصمة وجه/.test(document.querySelector("#passkeyList").textContent),
        { timeout: 15000 }
      );
    } finally {
      await page.close();
    }
  } finally {
    await browser.close();
  }
});
