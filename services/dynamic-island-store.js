const crypto = require("crypto");
const fs = require("node:fs");
const path = require("node:path");

const SEED_FILE = path.join(__dirname, "..", "public", "dynamic-island-data.json");

function readSeedData() {
  return JSON.parse(fs.readFileSync(SEED_FILE, "utf8").replace(/^\uFEFF/, ""));
}

function seedKey(kind, identifier) {
  return crypto.createHash("sha256").update(`${kind}|${identifier}`).digest("hex");
}

function buildRows(data) {
  const verses = Array.isArray(data?.verses) ? data.verses : [];
  const adhkar = Array.isArray(data?.adhkar) ? data.adhkar : [];
  const rows = [];
  verses.forEach((verse, index) => {
    rows.push({
      seed_key: seedKey("verse", `${verse.surah}|${verse.ayah}`),
      kind: "verse",
      sort_order: index,
      surah: verse.surah,
      ayah: verse.ayah,
      surah_name_ar: verse.surahNameAr,
      surah_name_en: verse.surahNameEn,
      text: verse.text,
      en_text: null,
      reference: null,
      source: null
    });
  });
  adhkar.forEach((item, index) => {
    const kind = item.category === "salawat" ? "salawat" : "adhkar";
    rows.push({
      seed_key: seedKey(kind, item.text),
      kind,
      sort_order: verses.length + index,
      surah: null,
      ayah: null,
      surah_name_ar: null,
      surah_name_en: null,
      text: item.text,
      en_text: item.en || null,
      reference: item.reference || item.title || null,
      source: item.source || null
    });
  });
  return rows;
}

async function seedDynamicIsland(pool, data = readSeedData(), logger = console) {
  const rows = buildRows(data);
  const meta = data?.attribution || {};
  const metaRows = [
    ["quran_text", meta.quranText || ""],
    ["quran_metadata", meta.quranMetadata || ""],
    ["font", meta.font || ""]
  ].filter(([, value]) => value);

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    for (const row of rows) {
      await connection.query(
        `INSERT INTO dynamic_island_reminders
          (seed_key, kind, sort_order, surah, ayah, surah_name_ar, surah_name_en, text, en_text, reference, source, active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
         ON DUPLICATE KEY UPDATE
          kind = VALUES(kind),
          sort_order = VALUES(sort_order),
          surah = VALUES(surah),
          ayah = VALUES(ayah),
          surah_name_ar = VALUES(surah_name_ar),
          surah_name_en = VALUES(surah_name_en),
          text = VALUES(text),
          en_text = VALUES(en_text),
          reference = VALUES(reference),
          source = VALUES(source),
          active = 1`,
        [row.seed_key, row.kind, row.sort_order, row.surah, row.ayah, row.surah_name_ar,
          row.surah_name_en, row.text, row.en_text, row.reference, row.source]
      );
    }
    if (rows.length) {
      const keys = rows.map((row) => row.seed_key);
      await connection.query(
        `DELETE FROM dynamic_island_reminders WHERE seed_key NOT IN (${keys.map(() => "?").join(",")})`,
        keys
      );
    } else {
      await connection.query("DELETE FROM dynamic_island_reminders");
    }
    for (const [key, value] of metaRows) {
      await connection.query(
        `INSERT INTO dynamic_island_meta (meta_key, meta_value) VALUES (?, ?)
         ON DUPLICATE KEY UPDATE meta_value = VALUES(meta_value)`,
        [key, value]
      );
    }
    await connection.commit();
    if (logger && typeof logger.log === "function") {
      logger.log(`Dynamic Island seeded: ${rows.filter((r) => r.kind === "verse").length} verses, ${rows.filter((r) => r.kind !== "verse").length} adhkar/salawat.`);
    }
    return { verses: rows.filter((r) => r.kind === "verse").length, adhkar: rows.filter((r) => r.kind !== "verse").length };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function loadDynamicIsland(pool) {
  const [rows] = await pool.query(
    `SELECT kind, surah, ayah, surah_name_ar, surah_name_en, text, en_text, reference, source
     FROM dynamic_island_reminders
     WHERE active = 1
     ORDER BY sort_order, id`
  );
  const [metaRows] = await pool.query("SELECT meta_key, meta_value FROM dynamic_island_meta");
  const meta = new Map(metaRows.map((row) => [String(row.meta_key), String(row.meta_value)]));
  const verses = [];
  const adhkar = [];
  for (const row of rows) {
    if (row.kind === "verse") {
      verses.push({
        surah: Number(row.surah),
        ayah: Number(row.ayah),
        surahNameAr: String(row.surah_name_ar || ""),
        surahNameEn: String(row.surah_name_en || ""),
        text: String(row.text)
      });
    } else {
      const item = { text: String(row.text), category: String(row.kind) };
      if (row.en_text) item.en = String(row.en_text);
      if (row.reference) item.reference = String(row.reference);
      if (row.source) item.source = String(row.source);
      adhkar.push(item);
    }
  }
  return {
    attribution: {
      quranText: meta.get("quran_text") || "",
      quranMetadata: meta.get("quran_metadata") || "",
      font: meta.get("font") || ""
    },
    verses,
    adhkar
  };
}

module.exports = { readSeedData, seedKey, buildRows, seedDynamicIsland, loadDynamicIsland };
