"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const crypto = require("node:crypto");
const puppeteer = require("puppeteer-core");

const ROOT = path.join(__dirname, "..");
const PUBLIC = path.join(ROOT, "public");
const TOKEN_A = "A".repeat(32);
const TOKEN_B = "B".repeat(32);
const SECRET = "test-public-token-secret-long-enough-123456";

function hashToken(token) {
  return crypto.createHmac("sha256", SECRET).update(`nexora-public-profile:${token}`).digest("hex");
}

function makePool() {
  const accounts = new Map();
  let sharedHub = { groups: [], posts: [], questions: [] };
  const reminders = new Map();
  const meta = new Map();
  const query = async (sql, params = []) => {
    const s = String(sql).replace(/\s+/g, " ").trim();
    if (s.startsWith("SELECT account_id, display_name, email, salt")) return [[]];
    if (s.startsWith("SELECT state_value FROM app_state")) return [[]];
    if (s.startsWith("SELECT account_id, display_name, account_data, public_token_hash") ||
        s.startsWith("SELECT 1 FROM accounts WHERE public_token_hash")) {
      const hit = [...accounts.values()].find((a) => a.public_token_hash === params[0]);
      return [hit ? [hit] : []];
    }
    if (s.startsWith("SELECT group_id, last_read_message_id FROM group_member_reads")) return [[]];
    if (s.startsWith("INSERT INTO group_member_reads")) return [{ affectedRows: 1 }];
    if (s.startsWith("SELECT COUNT(*) AS total FROM dynamic_island_reminders")) return [[{ total: reminders.size }]];
    if (s.startsWith("INSERT INTO dynamic_island_reminders")) {
      reminders.set(params[0], params);
      return [{ affectedRows: 1 }];
    }
    if (s.startsWith("DELETE FROM dynamic_island_reminders WHERE seed_key NOT IN")) {
      for (const key of [...reminders.keys()]) if (!params.includes(key)) reminders.delete(key);
      return [{ affectedRows: 0 }];
    }
    if (s.startsWith("INSERT INTO dynamic_island_meta")) { meta.set(params[0], params[1]); return [{ affectedRows: 1 }]; }
    if (s.startsWith("SELECT kind, surah, ayah")) return [[]];
    if (s.startsWith("SELECT meta_key, meta_value FROM dynamic_island_meta")) return [[...meta.entries()].map(([meta_key, meta_value]) => ({ meta_key, meta_value }))];
    throw new Error("Unhandled SQL: " + s);
  };
  return {
    accounts,
    query: async (sql, params) => {
      const s = String(sql).replace(/\s+/g, " ").trim();
      if (s.startsWith("SELECT state_value FROM app_state WHERE state_key = 'shared_hub'")) {
        return [[{ state_value: JSON.stringify(sharedHub) }]];
      }
      return query(sql, params);
    },
    getConnection: async () => ({
      beginTransaction: async () => {},
      commit: async () => {},
      rollback: async () => {},
      release: () => {},
      query: async (sql, params) => {
        const s = String(sql).replace(/\s+/g, " ").trim();
        if (s.startsWith("INSERT INTO app_state") && s.includes("shared_hub")) {
          sharedHub = JSON.parse(params[0]);
          return [{ affectedRows: 1 }];
        }
        return query(sql, params);
      }
    }),
    end: async () => {},
    getSharedHub: () => sharedHub,
    setSharedHub: (hub) => { sharedHub = hub; }
  };
}

function chromePath() {
  const candidates = [
    process.env.CHROME_PATH,
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "/usr/bin/google-chrome"
  ].filter(Boolean);
  return candidates.find((p) => fs.existsSync(p)) || "";
}

async function withApp(fn) {
  const Module = require("node:module");
  const origLoad = Module._load;
  const pool = makePool();
  pool.accounts.set("owner-1", {
    account_id: "owner-1",
    display_name: "Mido",
    account_data: JSON.stringify({ hub: { joinedGroupIds: ["group-1"] } }),
    public_token_hash: hashToken(TOKEN_A),
    public_token_revoked_at: null
  });
  pool.accounts.set("owner-2", {
    account_id: "owner-2",
    display_name: "Sara",
    account_data: JSON.stringify({ hub: { joinedGroupIds: [] } }),
    public_token_hash: hashToken(TOKEN_B),
    public_token_revoked_at: null
  });
  pool.setSharedHub({
    groups: [{
      id: "group-1",
      name: "Physics",
      subject: "Science",
      members: [{ accountId: "owner-1", displayName: "Mido" }],
      publicConsent: true,
      messages: [{ id: "m1", authorId: "owner-2", authorName: "Sara", body: "Hello from Sara", createdAt: "2026-01-01T10:00:00.000Z" }]
    }],
    posts: [],
    questions: []
  });

  Module._load = function (request) {
    if (request === "mysql2/promise") return { createPool: () => pool };
    if (request === "./services/database-migrations" || request === "../services/database-migrations") {
      return { runDatabaseMigrations: async () => {} };
    }
    return origLoad.apply(this, arguments);
  };
  const backup = {
    NEXORA_SKIP_MIGRATIONS: process.env.NEXORA_SKIP_MIGRATIONS,
    PASSWORD_RESET_SECRET: process.env.PASSWORD_RESET_SECRET,
    PUBLIC_TOKEN_SECRET: process.env.PUBLIC_TOKEN_SECRET
  };
  delete process.env.NEXORA_SKIP_MIGRATIONS;
  process.env.PASSWORD_RESET_SECRET = "test-secret-long-enough-123456";
  process.env.PUBLIC_TOKEN_SECRET = SECRET;
  try {
    const app = require(path.join(ROOT, "server.js"));
    const server = await new Promise((resolve) => {
      const s = app.listen(0, "127.0.0.1", () => resolve(s));
    });
    try {
      await fn({ base: `http://127.0.0.1:${server.address().port}`, pool });
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  } finally {
    Module._load = origLoad;
    for (const [key, value] of Object.entries(backup)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
}

test("QR page replies post as the account owning the QR token", async () => {
  await withApp(async ({ base, pool }) => {
    const get = await fetch(`${base}/api/public/profile/${TOKEN_A}`);
    assert.equal(get.status, 200);
    const before = await get.json();
    assert.equal(before.profile.name, "Mido");
    assert.equal(before.profile.groups.length, 1);

    const post = await fetch(`${base}/api/public/profile/${TOKEN_A}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ groupId: "group-1", body: "Slides are ready" })
    });
    assert.equal(post.status, 200);
    const sent = await post.json();
    assert.equal(sent.message.authorId, "owner-1");
    assert.equal(sent.message.author, "Mido");
    assert.equal(sent.message.body, "Slides are ready");

    const after = await (await fetch(`${base}/api/public/profile/${TOKEN_A}`)).json();
    const messages = after.profile.groups[0].messages;
    assert.equal(messages.length, 2);
    assert.equal(messages[1].authorId, "owner-1");
    assert.equal(messages[1].body, "Slides are ready");
    assert.equal(pool.getSharedHub().groups[0].messages.length, 2, "persisted to shared_hub");

    // A different account's QR token cannot post into someone else's group.
    const forbidden = await fetch(`${base}/api/public/profile/${TOKEN_B}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ groupId: "group-1", body: "Intruder" })
    });
    assert.equal(forbidden.status, 404);
    assert.equal(pool.getSharedHub().groups[0].messages.length, 2);

    // Empty body and invalid token are rejected.
    assert.equal((await fetch(`${base}/api/public/profile/${TOKEN_A}/messages`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ groupId: "group-1", body: "   " })
    })).status, 400);
    assert.equal((await fetch(`${base}/api/public/profile/${"Z".repeat(32)}/messages`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ groupId: "group-1", body: "Nope" })
    })).status, 404);
  });
});

test("QR page shows a working reply form that sends as the profile owner", async (t) => {
  const executablePath = chromePath();
  if (!executablePath) return t.skip("Chrome/Edge not installed");
  await withApp(async ({ base }) => {
    const browser = await puppeteer.launch({ executablePath, headless: true, args: ["--no-sandbox", "--disable-setuid-sandbox"] });
    try {
      const page = await browser.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(String(e)));
      page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
      await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
      await page.goto(`${base}/u/${TOKEN_A}`, { waitUntil: "networkidle0" });
      await page.waitForSelector('.pub-group-button[data-group-id="group-1"]');
      await page.click('.pub-group-button[data-group-id="group-1"]');
      await page.waitForSelector(".pub-reply-form input[name=message]");
      await page.type(".pub-reply-form input[name=message]", "See you in class");
      await page.click(".pub-reply-form button[type=submit]");
      await page.waitForFunction(() => Array.from(document.querySelectorAll(".pub-message p")).some((p) => p.textContent === "See you in class"));
      assert.deepEqual(errors, []);
      assert.equal(await page.$eval(".pub-reply-form input[name=message]", (e) => e.value), "");
      const authors = await page.$$eval(".pub-message-head strong", (nodes) => nodes.map((n) => n.textContent));
      assert.ok(authors.includes("Mido"), "sent message is shown under the QR owner's name");
    } finally {
      await browser.close();
    }
  });
});
