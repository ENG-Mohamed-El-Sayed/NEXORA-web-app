"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const express = require("express");
const puppeteer = require("puppeteer-core");

const ROOT = path.join(__dirname, "..");
const { seedDynamicIsland, loadDynamicIsland, readSeedData, buildRows, ONLINE_SOURCE } = require(path.join(ROOT, "services", "dynamic-island-store"));
const { getCairoPrayerTimes } = require(path.join(ROOT, "services", "prayer-times-store"));
const { syncOnlineContent } = require(path.join(ROOT, "services", "island-online-content-store"));

// Verbatim samples from UmmahAPI (ummahapi.com), used as the offline test fixture.
const UMMAH_DUAS_FIXTURE = {
  success: true,
  service: "duas",
  data: {
    categories: [],
    duas: [
      { id: 51, category: "evening", title: "Istighfar", arabic: "أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ", reference: "Sahih Al-Bukhari 8:319, Sahih Muslim 4:2075", source: "Sahih al-Bukhari 6307" },
      { id: 96, category: "dhikr", title: "Salawat", arabic: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ", reference: "Sahih Muslim 1:408", source: "At-Tirmidhi 2:354" },
      { id: 46, category: "morning", title: "Morning Adhkar", arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ", reference: "Sahih Al-Bukhari 8:412, Sahih Muslim 4:2071", source: "Sahih al-Bukhari" }
    ]
  }
};
const UMMAH_HADITH_FIXTURE = {
  success: true,
  service: "hadith",
  data: {
    hadiths: [
      { id: "dehlawi-3", collection: "dehlawi", collection_name: "Shah Waliullah's 40 Hadith", hadithnumber: 3, arabic: "الْمُسْلِمُ مِرْآةُ الْمُسْلِمِ", english: "A Muslim is a mirror of the Muslim" }
    ]
  }
};

function fakeUmmahFetch() {
  return async (url) => ({
    ok: true,
    status: 200,
    json: async () => String(url).includes("/hadith/") ? UMMAH_HADITH_FIXTURE : UMMAH_DUAS_FIXTURE
  });
}

const PRAYER_FIXTURE = {
  code: 200,
  status: "OK",
  data: {
    timings: {
      Fajr: "05:16", Sunrise: "06:49", Dhuhr: "11:55",
      Asr: "14:43", Sunset: "17:02", Maghrib: "17:02", Isha: "18:25"
    }
  }
};
const PRAYER_ORDER = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];
const PRAYER_NAMES = {
  en: { fajr: "Fajr", sunrise: "Sunrise", dhuhr: "Dhuhr", asr: "Asr", maghrib: "Maghrib", isha: "Isha" },
  ar: { fajr: "الفجر", sunrise: "الشروق", dhuhr: "الظهر", asr: "العصر", maghrib: "المغرب", isha: "العشاء" }
};

function fakeAladhanFetch() {
  return async () => ({ ok: true, status: 200, json: async () => PRAYER_FIXTURE });
}

const TEST_ACCOUNT_NAME = "NEXORA User";

function expectedRotation(payload, lang) {
  const base = (Array.isArray(payload.items) && payload.items.length ? payload.items : payload.verses).slice();
  base.unshift({ type: "welcome", text: (lang === "ar" ? "أهلاً، " : "Welcome, ") + TEST_ACCOUNT_NAME });
  // Prayer times stay in the expanded panel; they do not join the collapsed rotation.
  return base;

  /* c8 ignore next 24 -- retained below only until the legacy helper is removed. */
  const slots = [];
  if (payload.prayerTimes && payload.prayerTimes.times) {
    for (const key of PRAYER_ORDER) {
      const value = payload.prayerTimes.times[key];
      if (value) {
        const [h, m] = value.split(":").map(Number);
        const suffix = h >= 12 ? (lang === "ar" ? "م" : "PM") : (lang === "ar" ? "ص" : "AM");
        const hour12 = h % 12 || 12;
        const shown = lang === "ar"
          ? `${new Intl.NumberFormat("ar-EG").format(hour12)}:${new Intl.NumberFormat("ar-EG").format(m)} ${suffix}`
          : `${hour12}:${String(m).padStart(2, "0")} ${suffix}`;
        slots.push({ type: "prayer", text: `${PRAYER_NAMES[lang][key]} ${lang === "ar" ? "الساعة" : "at"} ${shown}` });
      }
    }
  }
  const welcome = base.shift();
  const items = [welcome];
  let slotIndex = 0;
  if (slots.length) items.push(slots[slotIndex++]);
  for (let i = 0; i < base.length; i++) {
    items.push(base[i]);
    if ((i + 1) % 3 === 0 && slotIndex < slots.length) items.push(slots[slotIndex++]);
  }
  while (slotIndex < slots.length) items.push(slots[slotIndex++]);
  return items;
}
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
  await syncOnlineContent(dbPool, { fetchImpl: fakeUmmahFetch(), logger: { log() {}, warn() {} } });
  app.get("/api/dynamic-island/reminders", async (_req, res) => {
    const payload = await loadDynamicIsland(dbPool);
    payload.prayerTimes = await getCairoPrayerTimes(dbPool, { fetchImpl: fakeAladhanFetch(), logger: { warn() {} } });
    res.json(payload);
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
  const prayers = new Map();
  const query = async (sql, params = []) => {
    const s = String(sql).replace(/\s+/g, " ").trim();
    if (s.startsWith("INSERT INTO dynamic_island_prayer_times")) {
      prayers.set(`${params[0]}|${params[1]}`, {
        city: params[0], prayer_date: params[1], method: params[2],
        fajr: params[3], sunrise: params[4], dhuhr: params[5],
        asr: params[6], maghrib: params[7], isha: params[8], source: params[9]
      });
      return [{ affectedRows: 1 }];
    }
    if (s.startsWith("SELECT city, prayer_date, method") && s.includes("prayer_date = ?")) {
      return [[prayers.get(`${params[0]}|${params[1]}`) || null].filter(Boolean)];
    }
    if (s.startsWith("SELECT city, prayer_date, method") && s.includes("ORDER BY prayer_date DESC")) {
      return [[[...prayers.values()].sort((a, b) => String(b.prayer_date).localeCompare(String(a.prayer_date)))[0] || null].filter(Boolean)];
    }
    if (s.startsWith("INSERT INTO dynamic_island_reminders")) {
      const [seed_key, kind, sort_order, surah, ayah, surah_name_ar, surah_name_en, text, en_text, reference, source] = params;
      reminders.set(seed_key, { seed_key, kind, sort_order, surah, ayah, surah_name_ar, surah_name_en, text, en_text, reference, source, active: 1 });
      return [{ affectedRows: 1 }];
    }
    if (s.startsWith("DELETE FROM dynamic_island_reminders WHERE source = ? AND seed_key NOT IN")) {
      const source = params[0];
      const keys = params.slice(1);
      for (const key of [...reminders.keys()]) {
        if (reminders.get(key).source === source && !keys.includes(key)) reminders.delete(key);
      }
      return [{ affectedRows: 0 }];
    }
    if (s.startsWith("DELETE FROM dynamic_island_reminders WHERE seed_key NOT IN")) {
      const keys = params.slice(0, -1);
      const keepSource = params[params.length - 1];
      for (const key of [...reminders.keys()]) {
        const row = reminders.get(key);
        if (!keys.includes(key) && !(row.kind !== "verse" && row.source === keepSource)) reminders.delete(key);
      }
      return [{ affectedRows: 0 }];
    }
    if (s.startsWith("DELETE FROM dynamic_island_reminders")) {
      reminders.clear();
      return [{ affectedRows: 0 }];
    }
    if (s.startsWith("INSERT INTO dynamic_island_meta")) {
      if (s.includes("'online_content'")) meta.set("online_content", params[0]);
      else meta.set(params[0], params[1]);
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
    meta,
    prayers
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
  const reduced = { ...seed, verses: seed.verses.slice(0, 10), items: seed.items.slice(0, 10) };
  await seedDynamicIsland(pool, reduced, { log() {} });
  assert.equal((await loadDynamicIsland(pool)).verses.length, 10);
  assert.equal(pool.reminders.size, 10);
});

test("generated rotation items preserve exact order and leave prayer times to the live API", () => {
  const seed = readSeedData();
  assert.equal(seed.items.length, seed.verses.length + seed.adhkar.length);
  assert.deepEqual(seed.items.filter((item) => item.type === "verse").map((item) => item.text), seed.verses.map((v) => v.text));
  assert.deepEqual(buildRows(seed).map((row) => row.text), seed.items.map((item) => item.text));
  assert.equal(seed.prayerTimes, null, "prayer times are fetched live and cached in MySQL, never invented statically");
  assert.match(seed.attribution.prayerTimes, /aladhan\.com/);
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
  assert.ok(generated.verses.length + generated.adhkar.length > 25, "items to check");

  await withServer(async (base) => {
    const apiPayload = await (await fetch(`${base}/api/dynamic-island/reminders`)).json();
    assert.equal(apiPayload.prayerTimes.city, "Cairo");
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
                  await page.waitForFunction(() => window.__nexoraIsland && window.__nexoraIsland.getItems().length > 0 && window.__nexoraIsland.getPrayerTimes());
                  await page.evaluate((name) => window.__nexoraIsland.setAccount({ accountId: "tester", displayName: name }), TEST_ACCOUNT_NAME);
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
                  }, { expected: expectedRotation(apiPayload, lang), theme, pageFile, lang });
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
  const originalFetch = globalThis.fetch;
  let apiCalls = 0;
  const fakeUmmah = fakeUmmahFetch();
  globalThis.fetch = async (url, options) => {
    const target = String(url);
    if (target.startsWith("https://ummahapi.com/")) return fakeUmmah(target, options);
    if (target.startsWith("https://api.aladhan.com/")) {
      apiCalls++;
      return { ok: true, status: 200, json: async () => PRAYER_FIXTURE };
    }
    return originalFetch(url, options);
  };
  try {
    const app = require(path.join(ROOT, "server.js"));
    const server = await new Promise((resolve) => {
      const s = app.listen(0, "127.0.0.1", () => resolve(s));
    });
    try {
      const response = await fetch(`http://127.0.0.1:${server.address().port}/api/dynamic-island/reminders`);
      assert.equal(response.status, 200);
      const body = await response.json();
      assert.equal(dbPool.reminders.size, 34, "database initialized and auto-seeded verses + online content");
      assert.equal(body.verses.length, 30);
      assert.equal(body.adhkar.length, 4, "online hadith/adhkar/istighfar/salawat loaded from MySQL");
      assert.deepEqual(body.adhkar.map((a) => a.category).sort(), ["adhkar", "hadith", "istighfar", "salawat"]);
      assert.match(body.attribution.onlineContent, /ummahapi\.com/);
      assert.deepEqual(body.verses, readSeedData().verses, "API returns exact Tanzil text loaded from MySQL");
      assert.match(body.attribution.quranText, /tanzil\.net/);
      assert.equal(body.prayerTimes.city, "Cairo");
      assert.equal(body.prayerTimes.times.fajr, "05:16");
      assert.equal(body.prayerTimes.times.isha, "18:25");
      assert.equal(dbPool.prayers.size, 1, "Cairo prayer times cached in MySQL");
      assert.equal(apiCalls, 1);
      await fetch(`http://127.0.0.1:${server.address().port}/api/dynamic-island/reminders`);
      assert.equal(apiCalls, 1, "second request served from MySQL cache");
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  } finally {
    globalThis.fetch = originalFetch;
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
      assert.equal(await page.evaluate(() => window.__nexoraIsland.getState().visible), false, "island hidden before login");
      assert.equal(await page.evaluate(() => getComputedStyle(document.getElementById("nexora-island")).display), "none");

      await page.evaluate((name) => window.__nexoraIsland.setAccount({ accountId: "tester", displayName: name }), TEST_ACCOUNT_NAME);
      assert.equal(await page.evaluate(() => window.__nexoraIsland.getState().visible), true, "island appears after login");
      assert.match(await page.$eval(".ni-pill-text", (e) => e.textContent), /Welcome, NEXORA User/);
      await page.evaluate(() => window.dispatchEvent(new CustomEvent("nexora:account", { detail: null })));
      assert.equal(await page.evaluate(() => window.__nexoraIsland.getState().visible), false, "island hides after logout");
      await page.evaluate((name) => window.__nexoraIsland.setAccount({ accountId: "tester", displayName: name }), TEST_ACCOUNT_NAME);

      await page.click(".ni-pill");
      assert.equal(await page.evaluate(() => window.__nexoraIsland.getState().expanded), true);
      assert.match(await page.$eval(".ni-time", (e) => e.textContent), /^\d{2}:\d{2}:\d{2}$/);
      assert.ok((await page.$eval(".ni-date", (e) => e.textContent)).length > 6);
      assert.match(await page.$eval(".ni-prayers .ni-section-title", (e) => e.textContent), /Cairo/i);
      assert.deepEqual(await page.$$eval(".ni-prayer-row", (nodes) => nodes.map((n) => n.getAttribute("data-prayer"))), PRAYER_ORDER);
      assert.equal(await page.$eval('.ni-prayer-row[data-prayer="fajr"] .ni-prayer-time', (e) => e.textContent), "5:16 AM");
      assert.match(await page.$eval(".ni-prayer-next", (e) => e.textContent), /Next prayer/);
      assert.equal(await page.evaluate(() => window.__nexoraIsland.getItems().filter((i) => i.type === "prayer").length), 0);
      assert.ok((await page.evaluate(() => window.__nexoraIsland.getItems().filter((i) => ["hadith", "adhkar", "istighfar", "salawat"].includes(i.type)).length)) >= 4);
      assert.match(await page.$eval(".ni-notice", (e) => e.textContent), /only while NEXORA is open/i);
      assert.equal(await page.evaluate(() => window.__nexoraIsland.getState().audioUnlocked), true);

      // 2-minute-before-prayer notifications only when the toggle is enabled.
      await page.evaluate(() => window.__nexoraIsland.setPrayerNotify(true));
      assert.equal(await page.evaluate(() => window.__nexoraIsland.getState().prayerNotify), true);
      await page.evaluate(() => {
        const date = window.__nexoraIsland.getPrayerTimes().date;
        window.__nexoraIsland.checkPrayerAlerts(new Date(`${date}T05:15:00+02:00`));
      });
      assert.equal(await page.evaluate(() => window.__nexoraIsland.getState().prayerAlert), "fajr");
      assert.ok((await page.evaluate(() => window.__notifications.length)) >= 1);
      assert.match((await page.evaluate(() => window.__notifications.map((n) => n.body).join(" "))), /Fajr 5:16 AM/);
      const countAfterOne = await page.evaluate(() => window.__notifications.length);
      await page.evaluate(() => {
        const date = window.__nexoraIsland.getPrayerTimes().date;
        window.__nexoraIsland.checkPrayerAlerts(new Date(`${date}T05:15:00+02:00`));
      });
      assert.equal(await page.evaluate(() => window.__notifications.length), countAfterOne, "one alert per prayer per day");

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
      assert.ok((await page.evaluate(() => window.__notifications.map((n) => n.body))).includes(alarmName));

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
