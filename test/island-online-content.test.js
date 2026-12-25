"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const {
  fitsPill, classifyDua, normalizeOnlineItems, fetchOnlineContent, syncOnlineContent
} = require(path.join(__dirname, "..", "services", "island-online-content-store"));
const { ONLINE_SOURCE } = require(path.join(__dirname, "..", "services", "dynamic-island-store"));

// Verbatim UmmahAPI samples (copied from live responses, never authored).
const DUAS = {
  success: true,
  data: {
    duas: [
      { id: 9, category: "after_prayer", title: "Istighfar", arabic: "أَسْتَغْفِرُ اللَّهَ", reference: "Sahih Muslim 1:414", source: "Sahih Muslim" },
      { id: 96, category: "dhikr", title: "Salawat upon the Prophet", arabic: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ", reference: "Sahih Muslim 1:408" },
      { id: 2, category: "forgiveness", title: "Master of Forgiveness", arabic: "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ خَلَقْتَنِي وَأَنَا عَبْدُكَ", reference: "Sahih al-Bukhari" },
      { id: 46, category: "morning", title: "Morning Adhkar", arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ", reference: "Sahih Al-Bukhari 8:412" }
    ]
  }
};
const HADITHS = {
  success: true,
  data: {
    hadiths: [
      { collection_name: "Shah Waliullah's 40 Hadith", hadithnumber: 3, arabic: "الْمُسْلِمُ مِرْآةُ الْمُسْلِمِ", english: "A Muslim is a mirror of the Muslim" },
      { collection_name: "Shah Waliullah's 40 Hadith", hadithnumber: 3, arabic: "الْمُسْلِمُ مِرْآةُ الْمُسْلِمِ" },
      { collection_name: "Shah Waliullah's 40 Hadith", hadithnumber: 99, arabic: "نص طويل جدا لا يتسع للشريط ولا يجب أن يقتطع أبدا لأنه نص حديث غير كامل ولا يجوز تغييره" }
    ]
  }
};

function fakeFetch(url) {
  return { ok: true, status: 200, json: async () => String(url).includes("/hadith/") ? HADITHS : DUAS };
}

function memoryPool() {
  const rows = new Map();
  const meta = new Map();
  const connection = {
    beginTransaction: async () => {},
    commit: async () => {},
    rollback: async () => {},
    release: () => {},
    query: async (sql, params = []) => {
      const s = String(sql).replace(/\s+/g, " ").trim();
      if (s.startsWith("INSERT INTO dynamic_island_reminders")) {
        rows.set(params[0], { key: params[0], kind: params[1], sort_order: params[2], text: params[7], reference: params[9], source: params[10] });
        return [{ affectedRows: 1 }];
      }
      if (s.startsWith("DELETE FROM dynamic_island_reminders")) {
        const keep = params.slice(1);
        for (const key of [...rows.keys()]) {
          if (rows.get(key).source === params[0] && !keep.includes(key)) rows.delete(key);
        }
        return [{ affectedRows: 0 }];
      }
      if (s.startsWith("INSERT INTO dynamic_island_meta")) {
        meta.set("online_content", params[0]);
        return [{ affectedRows: 1 }];
      }
      throw new Error("Unhandled SQL: " + s);
    }
  };
  return {
    rows, meta,
    getConnection: async () => connection,
    query: connection.query
  };
}

test("only verbatim short API texts pass the pill fit check", () => {
  assert.equal(fitsPill("أَسْتَغْفِرُ اللَّهَ"), true);
  assert.equal(fitsPill("نص طويل جدا لا يتسع للشريط ولا يجب أن يقتطع أبدا لأنه نص حديث غير كامل ولا يجوز تغييره"), false);
  assert.equal(fitsPill("<b>نص</b>"), false);
  assert.equal(fitsPill(""), false);
});

test("UmmahAPI duas and hadiths are classified without altering the text", () => {
  const items = normalizeOnlineItems({
    duas: DUAS.data.duas,
    hadiths: HADITHS.data.hadiths
  });
  assert.deepEqual(items.map((i) => i.kind), ["istighfar", "salawat", "adhkar", "hadith"]);
  assert.equal(items[0].text, "أَسْتَغْفِرُ اللَّهَ");
  assert.equal(items[0].reference, "Sahih Muslim 1:414");
  assert.equal(items[1].text, "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ");
  assert.equal(items[2].text, "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ");
  assert.equal(items[3].text, "الْمُسْلِمُ مِرْآةُ الْمُسْلِمِ");
  assert.equal(items[3].reference, "Shah Waliullah's 40 Hadith #3");
  for (const item of items) assert.equal(item.source, ONLINE_SOURCE);
});

test("fetchOnlineContent requests UmmahAPI duas and short hadiths", async () => {
  const urls = [];
  const impl = async (url) => { urls.push(url); return fakeFetch(url); };
  const items = await fetchOnlineContent(impl);
  assert.equal(urls.length, 2);
  assert.match(urls[0], /^https:\/\/ummahapi\.com\/api\/duas$/);
  assert.match(urls[1], /^https:\/\/ummahapi\.com\/api\/hadith\/dehlawi/);
  assert.equal(items.length, 4);
});

test("syncOnlineContent stores online items in MySQL and removes stale online rows", async () => {
  const pool = memoryPool();
  const first = await syncOnlineContent(pool, { fetchImpl: fakeFetch, logger: { log() {}, warn() {} } });
  assert.equal(first.synced, 4);
  assert.equal(pool.rows.size, 4);
  assert.equal(pool.meta.get("online_content"), "UmmahAPI (ummahapi.com) — verbatim hadith, adhkar, istighfar and salawat with source references");

  // Insert an online row that is no longer in the API payload; next sync clears it.
  const staleKey = "0".repeat(64);
  pool.rows.set(staleKey, { key: staleKey, kind: "hadith", sort_order: 1000, text: "stale", reference: "", source: ONLINE_SOURCE });
  await syncOnlineContent(pool, { fetchImpl: fakeFetch, logger: { log() {}, warn() {} } });
  assert.equal(pool.rows.has(staleKey), false);
  assert.equal(pool.rows.size, 4);

  // API failure leaves the existing MySQL rows untouched.
  const failed = await syncOnlineContent(pool, { fetchImpl: async () => { throw new Error("offline"); } });
  assert.equal(failed.synced, 0);
  assert.equal(pool.rows.size, 4);
});
