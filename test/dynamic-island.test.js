"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const express = require("express");
const puppeteer = require("puppeteer-core");

const ROOT = path.join(__dirname, "..");
const { seedDynamicIsland, loadDynamicIsland, readSeedData, buildRows } = require(path.join(ROOT, "services", "dynamic-island-store"));
const PUBLIC = path.join(ROOT, "public");
const DIACRITICS = /[\u0610-\u061A\u0640\u064B-\u065F\u0670\u06D6-\u06ED]/g;

function readText(file) {
  return fs.readFileSync(path.join(ROOT, file), "utf8");
}

function readJson(file) {
  return JSON.parse(readText(file));
}

function tanzilVerses() {
  const map = new Map();
  for (const line of readText("data/quran-uthmani.txt").split(/\r?\n/)) {
    const match = /^(\d+)\|(\d+)\|(.*)$/.exec(line);
    if (match) map.set(`${Number(match[1])}|${Number(match[2])}`, match[3]);
  }
  return map;
}

function surahMetadata() {
  const map = new Map();
  for (const match of readText("data/quran-data.xml").matchAll(/<sura\s+index="(\d+)"[^>]*ayas="(\d+)"[^>]*name="([^"]+)"[^>]*tname="([^"]+)"/g)) {
    map.set(Number(match[1]), { ayas: Number(match[2]), nameAr: match[3], nameEn: match[4] });
  }
  return map;
}

function chromePath() {
  const candidates = [
    process.env.CHROME_PATH,
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
  ].filter(Boolean);
  return candidates.find((p) => fs.existsSync(p)) || "";
}

async function withServer(fn) {
  const app = express();
  const dbPool = memoryPool();
  await seedDynamicIsland(dbPool, readSeedData(), { log() {} });
  app.get("/api/dynamic-island/reminders", async (_req, res) => {
    res.json(await loadDynamicIsland(dbPool));
  });
  app.use(express.static(PUBLIC));
  const server = await new Promise((resolve) => {
    const s = app.listen(0, "127.0.0.1", () => resolve(s));
  });
  try {
    return await fn(`http://127.0.0.1:${server.address().port}`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test("displayed verses match Tanzil character-for-character and always show surah name + ayah", () => {
  const refs = readJson("data/verses.json");
  const generated = readJson("public/dynamic-island-data.json");
  const source = tanzilVerses();
  const surahs = surahMetadata();

  assert.ok(Array.isArray(refs) && refs.length >= 25 && refs.length <= 35, "about 30 verse references");
  for (const ref of refs) {
    assert.deepEqual(Object.keys(ref).sort(), ["ayah", "surah"], "verses.json holds references only");
    assert.ok(Number.isInteger(ref.surah) && Number.isInteger(ref.ayah));
  }
  assert.equal(generated.verses.length, refs.length);

  generated.verses.forEach((verse, i) => {
    const key = `${verse.surah}|${verse.ayah}`;
    const expected = source.get(key);
    assert.ok(expected !== undefined, `Tanzil contains ${key}`);
    assert.equal(verse.text, expected, `displayed text of ${key} must match Tanzil character-for-character`);
    assert.equal(verse.surahNameAr, surahs.get(verse.surah).nameAr, "Arabic surah name from Tanzil metadata");
    assert.equal(verse.surahNameEn, surahs.get(verse.surah).nameEn, "English surah name from Tanzil metadata");
    assert.equal(verse.surah, refs[i].surah, "reference order preserved");
    assert.equal(verse.ayah, refs[i].ayah, "reference order preserved");
    assert.ok(verse.surahNameAr && verse.surahNameEn && Number.isInteger(verse.ayah) && verse.ayah > 0,
      `surah name and ayah number required for ${key}`);
    assert.ok(verse.text.replace(DIACRITICS, "").length <= 42, `${key} fits the verse length budget`);
  });

  const adhkar = fs.existsSync(path.join(ROOT, "data/adhkar.json")) ? readJson("data/adhkar.json") : null;
  if (adhkar) {
    const expectedTexts = (Array.isArray(adhkar) ? adhkar : [].concat(...["adhkar", "salawat", "items", "reminders"].map((k) => adhkar[k] || [])))
      .map((e) => (typeof e === "string" ? e : e.text || e.ar || e.body));
    for (const text of expectedTexts) {
      assert.ok(generated.adhkar.some((item) => item.text === text), "adhkar copied verbatim from data/adhkar.json");
    }
  } else {
    assert.deepEqual(generated.adhkar, [], "no adhkar invented when data/adhkar.json is absent");
  }

  assert.match(generated.attribution.quranText, /tanzil\.net/);
  assert.match(generated.attribution.quranText, /CC BY 3\.0/);
  assert.match(generated.attribution.font, /Amiri Quran/);

  const normalize = (s) => s.replace(/\r\n/g, "\n");
  const before = normalize(readText("public/dynamic-island-data.json"));
  execFileSync(process.execPath, [path.join(ROOT, "scripts", "build-dynamic-island-data.js")], { cwd: ROOT });
  assert.equal(normalize(readText("public/dynamic-island-data.json")), before, "build script is reproducible and source files stay untouched");
  assert.equal(fs.readFileSync(path.join(ROOT, "data/quran-uthmani.txt"), "utf8").split(/\r?\n/).filter((l) => /^\d+\|\d+\|/.test(l)).length, 6236);
});

function memoryPool() {
  const reminders = new Map();
  const meta = new Map();
  const query = async (sql, params = []) => {
    const s = String(sql).replace(/\s+/g, " ").trim();
    if (s.startsWith("INSERT INTO dynamic_island_reminders")) {
      const [seed_key, kind, sort_order, surah, ayah, surah_name_ar, surah_name_en, text, en_text, reference, source] = params;
      reminders.set(seed_key, { seed_key, kind, sort_order, surah, ayah, surah_name_ar, surah_name_en, text, en_text, reference, source, active: 1 });
      return [{ affectedRows: 1 }];
    }
    if (s.startsWith("DELETE FROM dynamic_island_reminders WHERE seed_key NOT IN")) {
      for (const key of [...reminders.keys()]) if (!params.includes(key)) reminders.delete(key);
      return [{ affectedRows: 0 }];
    }
    if (s.startsWith("DELETE FROM dynamic_island_reminders")) {
      reminders.clear();
      return [{ affectedRows: 0 }];
    }
    if (s.startsWith("INSERT INTO dynamic_island_meta")) {
      meta.set(params[0], params[1]);
      return [{ affectedRows: 1 }];
    }
    if (s.startsWith("SELECT kind, surah, ayah")) {
      const rows = [...reminders.values()].filter((r) => r.active === 1).sort((a, b) => a.sort_order - b.sort_order);
      return [rows];
    }
    if (s.startsWith("SELECT meta_key, meta_value FROM dynamic_island_meta")) {
      return [[...meta.entries()].map(([meta_key, meta_value]) => ({ meta_key, meta_value }))];
    }
    throw new Error("Unhandled SQL: " + s);
  };
  return {
    query,
    getConnection: async () => ({
      beginTransaction: async () => {},
      commit: async () => {},
      rollback: async () => {},
      release: () => {},
      query
    }),
    reminders,
    meta
  };
}

test("database seed/load roundtrip preserves Tanzil text exactly and is idempotent", async () => {
  const pool = memoryPool();
  const seed = readSeedData();
  await seedDynamicIsland(pool, seed, { log() {} });
  const loaded = await loadDynamicIsland(pool);
  assert.equal(loaded.verses.length, seed.verses.length);
  assert.equal(loaded.adhkar.length, seed.adhkar.length);
  assert.deepEqual(loaded.verses, seed.verses, "DB verses match Tanzil source character-for-character");
  assert.equal(loaded.attribution.quranText, seed.attribution.quranText);

  // Re-seeding twice must not create duplicate rows.
  await seedDynamicIsland(pool, seed, { log() {} });
  assert.equal(pool.reminders.size, buildRows(seed).length);

  // Stale rows disappear when the source no longer contains them.
  const reduced = { ...seed, verses: seed.verses.slice(0, 10) };
  await seedDynamicIsland(pool, reduced, { log() {} });
  assert.equal((await loadDynamicIsland(pool)).verses.length, 10);
  assert.equal(pool.reminders.size, 10);
});

test("SQL seed export stays in sync with generated MySQL/SQLite-free data", () => {
  execFileSync(process.execPath, [path.join(ROOT, "scripts", "export-dynamic-island-sql.js")], { cwd: ROOT });
  const sql = readText("data/dynamic-island-seed.sql");
  const seed = readSeedData();
  const rows = buildRows(seed);
  assert.match(sql, /CREATE TABLE IF NOT EXISTS dynamic_island_reminders/);
  assert.match(sql, /CREATE TABLE IF NOT EXISTS dynamic_island_meta/);
  assert.equal((sql.match(/INSERT INTO dynamic_island_reminders/g) || []).length, rows.length);
  for (const row of rows) {
    assert.ok(sql.includes(`'${row.seed_key}'`), `seed key for ${row.kind} present`);
    assert.ok(sql.includes("'" + row.text.replace(/'/g, "''") + "'"), "exact display text present");
  }
  assert.ok(sql.includes("tanzil.net"), "attribution present");
});

const DEVICES = [
  { name: "desktop", width: 1280, height: 800, deviceScaleFactor: 1, isMobile: false, hasTouch: false, ua: "" },
  { name: "chrome-android", width: 393, height: 851, deviceScaleFactor: 2.75, isMobile: true, hasTouch: true,
    ua: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36" },
  { name: "ios-safari-layout", width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true,
    ua: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" },
  { name: "small-phone", width: 320, height: 700, deviceScaleFactor: 2, isMobile: true, hasTouch: true, ua: "" }
];

test("every collapsed item fits fully inside the pill (no cut, truncation, or ellipsis)", async (t) => {
  const executablePath = chromePath();
  if (!executablePath) return t.skip("Chrome/Edge not installed");
  const generated = readJson("public/dynamic-island-data.json");
  const expectedItems = [
    ...generated.verses.map((v) => ({ text: v.text, type: "verse", surahNameAr: v.surahNameAr, surahNameEn: v.surahNameEn, ayah: v.ayah })),
    ...generated.adhkar.map((a) => ({ text: a.text, type: "adhkar" }))
  ];
  assert.ok(expectedItems.length > 25, "items to check");

  await withServer(async (base) => {
    const browser = await puppeteer.launch({ executablePath, headless: true, args: ["--no-sandbox", "--disable-setuid-sandbox"] });
    try {
      for (const device of DEVICES) {
        for (const pageFile of ["index.html", "public-profile.html"]) {
          for (const theme of ["dark", "light"]) {
            for (const lang of ["ar", "en"]) {
              await t.test(`${device.name} · ${pageFile} · ${theme} · ${lang}`, async () => {
                const page = await browser.newPage();
                try {
                  await page.setViewport({ width: device.width, height: device.height, deviceScaleFactor: device.deviceScaleFactor, isMobile: device.isMobile, hasTouch: device.hasTouch });
                  if (device.ua) await page.setUserAgent(device.ua);
                  await page.evaluateOnNewDocument((l) => localStorage.setItem("nexora_lang", l), lang);
                  await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: theme }]);
                  await page.goto(`${base}/${pageFile}`, { waitUntil: "networkidle0" });
                  await page.waitForFunction(() => window.__nexoraIsland && window.__nexoraIsland.getItems().length > 0);
                  await page.evaluate(() => document.fonts.ready);

                  const failures = await page.evaluate((spec) => {
                    if (spec.theme === "light" && spec.pageFile === "index.html") document.body.classList.add("light");
                    const root = document.getElementById("nexora-island");
                    const pill = root.querySelector(".ni-pill");
                    const text = root.querySelector(".ni-pill-text");
                    const errors = [];
                    const items = window.__nexoraIsland.getItems();
                    if (items.length !== spec.expected.length) errors.push(`item count ${items.length} != ${spec.expected.length}`);
                    if (!document.fonts.check('16px "Nexora Amiri Quran"')) errors.push("Amiri Quran font not loaded");

                    for (let i = 0; i < items.length; i++) {
                      window.__nexoraIsland.showItem(i, true);
                      const expected = spec.expected[i];
                      const content = text.textContent;
                      if (!content.includes(expected.text)) errors.push(`item ${i}: full text missing from pill`);
                      if (expected.type === "verse") {
                        const ref = text.querySelector(".ni-reference");
                        if (!ref) errors.push(`item ${i}: missing surah name / ayah number`);
                        else if (!(ref.textContent.includes(expected.surahNameAr) || ref.textContent.includes(expected.surahNameEn)) ||
                                 !/[0-9\u0660-\u0669]/.test(ref.textContent)) {
                          errors.push(`item ${i}: incomplete surah name / ayah number`);
                        }
                        const q = text.querySelector(".ni-quran");
                        const qs = getComputedStyle(q);
                        if (qs.letterSpacing !== "normal" && qs.letterSpacing !== "0px") errors.push(`item ${i}: letter-spacing on Quran text`);
                        if (qs.textOverflow === "ellipsis" || qs.overflow !== "visible") errors.push(`item ${i}: Quran text clipped`);
                        if (qs.direction !== "rtl") errors.push(`item ${i}: Quran text not RTL`);
                        if (!qs.fontFamily.includes("Nexora Amiri Quran")) errors.push(`item ${i}: local Quran font missing`);
                      }
                      const ts = getComputedStyle(text);
                      if (ts.textOverflow === "ellipsis" || ts.overflowX !== "visible" || ts.overflowY !== "visible") {
                        errors.push(`item ${i}: pill text has overflow/ellipsis`);
                      }
                      if (text.scrollWidth > text.clientWidth + 1 || text.scrollHeight > text.clientHeight + 1) {
                        errors.push(`item ${i}: pill text scrolls (${text.scrollWidth}x${text.scrollHeight} > ${text.clientWidth}x${text.clientHeight})`);
                      }
                      if (pill.scrollWidth > pill.clientWidth + 1 || pill.scrollHeight > pill.clientHeight + 1) {
                        errors.push(`item ${i}: pill scrolls`);
                      }
                      const pillRect = pill.getBoundingClientRect();
                      if (pillRect.left < -1 || pillRect.right > window.innerWidth + 1 || pillRect.top < -1) {
                        errors.push(`item ${i}: pill outside viewport`);
                      }
                      const range = document.createRange();
                      range.selectNodeContents(text);
                      const r = range.getBoundingClientRect();
                      if (r.width === 0 || r.height === 0 || r.left < pillRect.left - 1 || r.right > pillRect.right + 1 ||
                          r.top < pillRect.top - 1 || r.bottom > pillRect.bottom + 1) {
                        errors.push(`item ${i}: text outside pill bounds`);
                      }
                      const navChild = document.querySelector(spec.pageFile === "index.html" ? ".nav .brand" : ".pub-nav-inner .pub-brand");
                      if (navChild && navChild.getBoundingClientRect().top < pillRect.bottom - 1) {
                        errors.push(`item ${i}: pill overlaps navigation`);
                      }
                    }
                    return errors;
                  }, { expected: expectedItems, theme, pageFile });
                  assert.deepEqual(failures, [], `${device.name} ${pageFile} ${theme} ${lang}: ${failures.slice(0, 3).join(" | ")}`);
                } finally {
                  await page.close();
                }
              });
            }
          }
        }
      }
    } finally {
      await browser.close();
    }
  });
});

test("server auto-seeds MySQL on startup and serves Dynamic Island from MySQL", async () => {
  const Module = require("node:module");
  const origLoad = Module._load;
  const dbPool = memoryPool();
  const pool = {
    ...dbPool,
    query: async (sql, params) => {
      const s = String(sql).replace(/\s+/g, " ").trim();
      if (s.startsWith("SELECT account_id, display_name, email") || s.startsWith("SELECT state_value FROM app_state")) return [[]];
      if (s.startsWith("SELECT COUNT(*) AS total FROM dynamic_island_reminders")) {
        return [[{ total: dbPool.reminders.size }]];
      }
      return dbPool.query(sql, params);
    },
    getConnection: dbPool.getConnection,
    end: async () => {}
  };
  Module._load = function (request, parent, isMain) {
    if (request === "mysql2/promise") return { createPool: () => pool };
    if (request === "./services/database-migrations" || request === "../services/database-migrations") {
      return { runDatabaseMigrations: async () => {} };
    }
    return origLoad.apply(this, arguments);
  };
  const envBackup = {
    NEXORA_SKIP_MIGRATIONS: process.env.NEXORA_SKIP_MIGRATIONS,
    PASSWORD_RESET_SECRET: process.env.PASSWORD_RESET_SECRET,
    PUBLIC_TOKEN_SECRET: process.env.PUBLIC_TOKEN_SECRET
  };
  delete process.env.NEXORA_SKIP_MIGRATIONS;
  process.env.PASSWORD_RESET_SECRET = "test-secret-long-enough-123456";
  process.env.PUBLIC_TOKEN_SECRET = "test-public-secret-long-enough-123456";
  try {
    const app = require(path.join(ROOT, "server.js"));
    const server = await new Promise((resolve) => {
      const s = app.listen(0, "127.0.0.1", () => resolve(s));
    });
    try {
      const response = await fetch(`http://127.0.0.1:${server.address().port}/api/dynamic-island/reminders`);
      assert.equal(response.status, 200);
      const body = await response.json();
      assert.equal(dbPool.reminders.size, 30, "database initialized and auto-seeded the Dynamic Island table");
      assert.equal(body.verses.length, 30);
      assert.deepEqual(body.verses, readSeedData().verses, "API returns exact Tanzil text loaded from MySQL");
      assert.match(body.attribution.quranText, /tanzil\.net/);
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  } finally {
    Module._load = origLoad;
    for (const [key, value] of Object.entries(envBackup)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});

test("expansion, clock, alarms, notifications, missed alarms and reduced motion", async (t) => {
  const executablePath = chromePath();
  if (!executablePath) return t.skip("Chrome/Edge not installed");

  await withServer(async (base) => {
    const browser = await puppeteer.launch({ executablePath, headless: true, args: ["--no-sandbox", "--disable-setuid-sandbox"] });
    try {
      const page = await browser.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(String(e)));
      page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
      await page.evaluateOnNewDocument(() => {
        localStorage.setItem("nexora_lang", "en");
        window.__notifications = [];
        class FakeNotification {
          static permission = "granted";
          constructor(title, options) { window.__notifications.push({ title, body: options.body }); }
          static requestPermission() { return Promise.resolve("granted"); }
        }
        Object.defineProperty(window, "Notification", { value: FakeNotification, configurable: true });
      });
      await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
      await page.goto(`${base}/index.html`, { waitUntil: "networkidle0" });
      await page.waitForFunction(() => window.__nexoraIsland && window.__nexoraIsland.getItems().length > 0);

      assert.equal(await page.evaluate(() => window.__nexoraIsland.ROTATE_MS), 8000);
      assert.ok(["0.001ms", "1e-06s"].includes(await page.evaluate(() => getComputedStyle(document.querySelector(".ni-pill")).transitionDuration)), "reduced motion disables transitions");

      await page.click(".ni-pill");
      assert.equal(await page.evaluate(() => window.__nexoraIsland.getState().expanded), true);
      assert.match(await page.$eval(".ni-time", (e) => e.textContent), /^\d{2}:\d{2}:\d{2}$/);
      assert.ok((await page.$eval(".ni-date", (e) => e.textContent)).length > 6);
      assert.match(await page.$eval(".ni-notice", (e) => e.textContent), /only while NEXORA is open/i);
      assert.equal(await page.evaluate(() => window.__nexoraIsland.getState().audioUnlocked), true);

      const alarmName = "Study Physics";
      const now = new Date(Date.now() + 90_000);
      const alarmTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      await page.type('.ni-form input[name="name"]', alarmName);
      await page.$eval('.ni-form input[name="time"]', (input, value) => { input.value = value; }, alarmTime);
      await page.click('.ni-form input[name="repeat"]');
      await page.click(".ni-submit");
      let state = await page.evaluate(() => window.__nexoraIsland.getState());
      assert.equal(state.alarms.length, 1);
      assert.equal(state.alarms[0].name, alarmName);
      assert.equal(state.alarms[0].repeat, true);
      assert.ok(await page.$eval(".ni-alarm-row .ni-alarm-name", (e) => e.textContent) === alarmName);

      // Simulate the 1-second check at the alarm's minute.
      await page.evaluate((hhmm) => {
        const [h, m] = hhmm.split(":").map(Number);
        const d = new Date();
        d.setHours(h, m, 0, 0);
        window.__nexoraIsland.checkAlarmsAt(d);
      }, alarmTime);
      state = await page.evaluate(() => window.__nexoraIsland.getState());
      assert.equal(state.fired, true);
      assert.equal(state.activeAlarm, alarmName);
      assert.equal(await page.$eval(".ni-pill-text", (e) => e.textContent.includes("Study Physics")), true);
      assert.deepEqual(await page.evaluate(() => window.__notifications.map((n) => n.body)), [alarmName]);

      await page.click(".ni-fired-banner .ni-alarm-delete");
      assert.equal(await page.evaluate(() => window.__nexoraIsland.getState().fired), false);

      // Tap outside collapses; close button also collapses.
      await page.mouse.click(5, 400);
      assert.equal(await page.evaluate(() => window.__nexoraIsland.getState().expanded), false);
      await page.click(".ni-pill");
      await page.click(".ni-close");
      assert.equal(await page.evaluate(() => window.__nexoraIsland.getState().expanded), false);

      // Delete alarm and confirm localStorage persistence.
      await page.click(".ni-pill");
      await page.click(".ni-alarm-row .ni-alarm-delete");
      state = await page.evaluate(() => window.__nexoraIsland.getState());
      assert.equal(state.alarms.length, 0);
      assert.equal(JSON.parse(await page.evaluate(() => localStorage.getItem("nexora_dynamic_island_alarms_v1"))).length, 0);

      // Missed alarm from while the page was closed is shown on load.
      // Inject the "closed tab" state at document start so pagehide does not overwrite lastSeen.
      await page.evaluateOnNewDocument(() => {
        if (sessionStorage.getItem("injectMissed") !== "1") return;
        sessionStorage.removeItem("injectMissed");
        const past = new Date(Date.now() - 45 * 60 * 1000);
        const time = `${String(past.getHours()).padStart(2, "0")}:${String(past.getMinutes()).padStart(2, "0")}`;
        const date = `${past.getFullYear()}-${String(past.getMonth() + 1).padStart(2, "0")}-${String(past.getDate()).padStart(2, "0")}`;
        localStorage.setItem("nexora_dynamic_island_alarms_v1", JSON.stringify([
          { id: "missed-1", name: "Missed Fajr reminder", time, repeat: false, date }
        ]));
        localStorage.setItem("nexora_dynamic_island_last_seen_v1", String(past.getTime() - 5 * 60 * 1000));
      });
      await page.evaluate(() => sessionStorage.setItem("injectMissed", "1"));
      await page.reload({ waitUntil: "networkidle0" });
      await page.waitForFunction(() => window.__nexoraIsland && window.__nexoraIsland.getState().fired);
      assert.equal(await page.evaluate(() => window.__nexoraIsland.getState().activeAlarm), "Missed Fajr reminder");
      assert.equal(await page.$eval(".ni-pill-text", (e) => e.textContent.includes("Missed Fajr reminder")), true);

      // Arabic RTL support.
      await page.evaluate(() => window.__nexoraIsland.setLang("ar"));
      assert.equal(await page.$eval("#nexora-island", (e) => e.dir), "rtl");
      assert.match(await page.$eval(".ni-notice", (e) => e.textContent), /نكسورا/);

      assert.deepEqual(errors, []);
    } finally {
      await browser.close();
    }
  });
});
