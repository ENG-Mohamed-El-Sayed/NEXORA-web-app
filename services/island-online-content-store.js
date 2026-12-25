// Copies short, verbatim hadith/adhkar/istighfar/salawat texts from UmmahAPI
// into MySQL. Nothing is authored, retyped, paraphrased or truncated here.
const { seedKey, ONLINE_SOURCE } = require("./dynamic-island-store");

const BASE_URL = "https://ummahapi.com/api";
const MAX_LETTERS = 42;
const MAX_RAW_CHARS = 80;
const DIACRITICS = /[\u0610-\u061A\u0640\u064B-\u065F\u0670\u06D6-\u06ED]/g;
const ONLINE_ATTRIBUTION = `${ONLINE_SOURCE} — verbatim hadith, adhkar, istighfar and salawat with source references`;

function fitsPill(text) {
  if (typeof text !== "string") return false;
  const trimmed = text.trim();
  if (!trimmed || /[<>]/.test(trimmed)) return false;
  const letters = trimmed.replace(DIACRITICS, "").length;
  return letters <= MAX_LETTERS && trimmed.length <= MAX_RAW_CHARS;
}

function classifyDua(dua) {
  const stripped = String(dua.arabic || "").replace(DIACRITICS, "").replace(/[أإآ]/g, "ا");
  const haystack = `${dua.title || ""} ${stripped}`;
  if (/صل[يى]? على|salawat|صلاة على/i.test(haystack)) return "salawat";
  if (dua.category === "forgiveness" || /استغف|اغف|العفو|forgiv|istighfar/i.test(haystack)) return "istighfar";
  return "adhkar";
}

function normalizeOnlineItems({ duas = [], hadiths = [] }) {
  const items = [];
  const seen = new Set();
  const push = (kind, text, reference) => {
    if (!fitsPill(text)) return;
    const key = `${kind}|${text.trim()}`;
    if (seen.has(key)) return;
    seen.add(key);
    items.push({ kind, text: text.trim(), reference, source: ONLINE_SOURCE });
  };

  for (const dua of duas) {
    if (!dua || typeof dua.arabic !== "string") continue;
    const reference = String(dua.reference || dua.source || "");
    push(classifyDua(dua), dua.arabic, reference || ONLINE_SOURCE);
  }
  for (const hadith of hadiths) {
    if (!hadith || typeof hadith.arabic !== "string") continue;
    const number = hadith.hadithnumber !== undefined ? ` #${hadith.hadithnumber}` : "";
    const collection = String(hadith.collection_name || "Shah Waliullah's 40 Hadith");
    push("hadith", hadith.arabic, `${collection}${number}`);
  }
  return items;
}

async function getJson(url, fetchImpl) {
  const response = await fetchImpl(url, {
    signal: AbortSignal.timeout(8000),
    headers: { Accept: "application/json" }
  });
  if (!response.ok) throw new Error(`UmmahAPI returned ${response.status} for ${url}`);
  const payload = await response.json();
  if (payload?.success !== true) throw new Error(`UmmahAPI payload invalid for ${url}`);
  return payload.data;
}

async function fetchOnlineContent(fetchImpl = globalThis.fetch) {
  const [duaData, hadithData] = await Promise.all([
    getJson(`${BASE_URL}/duas`, fetchImpl),
    getJson(`${BASE_URL}/hadith/dehlawi?limit=100`, fetchImpl)
  ]);
  const duas = Array.isArray(duaData) ? duaData : (Array.isArray(duaData?.duas) ? duaData.duas : []);
  const hadiths = Array.isArray(hadithData?.hadiths) ? hadithData.hadiths : [];
  return normalizeOnlineItems({ duas, hadiths });
}

function buildOnlineRows(items, startOrder = 1000) {
  return items.map((item, index) => ({
    seed_key: seedKey(item.kind, item.text),
    kind: item.kind,
    sort_order: startOrder + index,
    surah: null,
    ayah: null,
    surah_name_ar: null,
    surah_name_en: null,
    text: item.text,
    en_text: null,
    reference: item.reference || null,
    source: ONLINE_SOURCE
  }));
}

async function syncOnlineContent(pool, options = {}) {
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  const logger = options.logger;
  let items;
  try {
    items = await fetchOnlineContent(fetchImpl);
  } catch (error) {
    if (logger && typeof logger.warn === "function") logger.warn("Online island content fetch failed:", error.message);
    return { synced: 0, online: false };
  }
  if (!items.length) return { synced: 0, online: false };

  const rows = buildOnlineRows(items);
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    for (const row of rows) {
      await connection.query(
        `INSERT INTO dynamic_island_reminders
          (seed_key, kind, sort_order, surah, ayah, surah_name_ar, surah_name_en, text, en_text, reference, source, active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
         ON DUPLICATE KEY UPDATE
          kind = VALUES(kind), sort_order = VALUES(sort_order), text = VALUES(text),
          en_text = VALUES(en_text), reference = VALUES(reference), source = VALUES(source), active = 1`,
        [row.seed_key, row.kind, row.sort_order, row.surah, row.ayah, row.surah_name_ar,
          row.surah_name_en, row.text, row.en_text, row.reference, row.source]
      );
    }
    const keys = rows.map((row) => row.seed_key);
    await connection.query(
      `DELETE FROM dynamic_island_reminders
       WHERE source = ? AND seed_key NOT IN (${keys.map(() => "?").join(",")})`,
      [ONLINE_SOURCE, ...keys]
    );
    await connection.query(
      `INSERT INTO dynamic_island_meta (meta_key, meta_value) VALUES ('online_content', ?)
       ON DUPLICATE KEY UPDATE meta_value = VALUES(meta_value)`,
      [ONLINE_ATTRIBUTION]
    );
    await connection.commit();
    if (logger && typeof logger.log === "function") {
      const counts = items.reduce((acc, item) => { acc[item.kind] = (acc[item.kind] || 0) + 1; return acc; }, {});
      logger.log(`Dynamic Island online content synced: ${items.length} items (${JSON.stringify(counts)}).`);
    }
    return { synced: items.length, online: true, counts: items.reduce((acc, item) => { acc[item.kind] = (acc[item.kind] || 0) + 1; return acc; }, {}) };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

module.exports = {
  BASE_URL, ONLINE_ATTRIBUTION, fitsPill, classifyDua, normalizeOnlineItems,
  fetchOnlineContent, buildOnlineRows, syncOnlineContent
};
