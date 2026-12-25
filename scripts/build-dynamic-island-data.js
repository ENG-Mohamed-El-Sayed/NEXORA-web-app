#!/usr/bin/env node
"use strict";

// Builds the display data for the Dynamic Island from authentic sources.
// - Quran verse text is copied verbatim from the unchanged Tanzil Uthmani file.
// - Surah names come from Tanzil's metadata XML (never hand-typed).
// - data/verses.json holds ONLY { surah, ayah } references.
// - data/adhkar.json (provided by the user) is read-only; this script never edits it.

const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const QURAN_TEXT = path.join(ROOT, "data", "quran-uthmani.txt");
const QURAN_META = path.join(ROOT, "data", "quran-data.xml");
const VERSE_REFS = path.join(ROOT, "data", "verses.json");
const ADHKAR_FILE = path.join(ROOT, "data", "adhkar.json");
const OUTPUT = path.join(ROOT, "public", "dynamic-island-data.json");

// Budget derived from what fits fully inside the collapsed pill (no truncation).
const MAX_LETTERS = 42;
const MAX_RAW_CHARS = 80;
const DIACRITICS = /[\u0610-\u061A\u0640\u064B-\u065F\u0670\u06D6-\u06ED]/g;
const CATEGORIES = ["adhkar", "hadith", "salawat", "reminders", "istighfar"];

function readText(file) {
  return fs.readFileSync(file, "utf8");
}

function readJson(file) {
  return JSON.parse(readText(file).replace(/^\uFEFF/, ""));
}

function loadTanzilVerses() {
  const verses = new Map();
  for (const line of readText(QURAN_TEXT).split(/\r?\n/)) {
    const match = /^(\d+)\|(\d+)\|(.*)$/.exec(line);
    if (!match) continue;
    verses.set(`${Number(match[1])}|${Number(match[2])}`, match[3]);
  }
  if (verses.size !== 6236) {
    throw new Error(`Expected 6236 Tanzil ayas, found ${verses.size}`);
  }
  return verses;
}

function loadSurahMetadata() {
  const xml = readText(QURAN_META);
  const surahs = new Map();
  const pattern = /<sura\s+index="(\d+)"[^>]*ayas="(\d+)"[^>]*name="([^"]+)"[^>]*tname="([^"]+)"/g;
  for (const match of xml.matchAll(pattern)) {
    surahs.set(Number(match[1]), {
      ayas: Number(match[2]),
      nameAr: match[3],
      nameEn: match[4]
    });
  }
  if (surahs.size !== 114) {
    throw new Error(`Expected 114 surahs in Tanzil metadata, found ${surahs.size}`);
  }
  return surahs;
}

function checkPillFit(text, label) {
  const letters = text.replace(DIACRITICS, "").length;
  if (letters > MAX_LETTERS || text.length > MAX_RAW_CHARS) {
    throw new Error(`${label} is too long for the pill (${letters} letters, ${text.length} chars). Split or shorten it.`);
  }
}

function buildVerses() {
  const refs = readJson(VERSE_REFS);
  const tanzil = loadTanzilVerses();
  const surahs = loadSurahMetadata();
  if (!Array.isArray(refs) || refs.length === 0) {
    throw new Error("data/verses.json must be a non-empty array of { surah, ayah } references.");
  }
  const seen = new Set();
  return refs.map((ref, index) => {
    if (!ref || typeof ref !== "object" || Array.isArray(ref)) {
      throw new Error(`verses.json[${index}] must be an object.`);
    }
    const keys = Object.keys(ref).sort();
    if (keys.length !== 2 || keys[0] !== "ayah" || keys[1] !== "surah") {
      throw new Error(`verses.json[${index}] must contain ONLY { surah, ayah }.`);
    }
    const { surah, ayah } = ref;
    if (!Number.isInteger(surah) || !Number.isInteger(ayah)) {
      throw new Error(`verses.json[${index}] surah and ayah must be integers.`);
    }
    const meta = surahs.get(surah);
    if (!meta || ayah < 1 || ayah > meta.ayas) {
      throw new Error(`verses.json[${index}] invalid surah/ayah: ${surah}:${ayah}`);
    }
    const key = `${surah}|${ayah}`;
    if (seen.has(key)) throw new Error(`Duplicate verse reference: ${key}`);
    seen.add(key);
    const text = tanzil.get(key);
    if (text === undefined) throw new Error(`Missing Tanzil source text for ${key}`);
    checkPillFit(text, `Verse ${key}`);
    return {
      surah,
      ayah,
      surahNameAr: meta.nameAr,
      surahNameEn: meta.nameEn,
      text
    };
  });
}

// Adhkar, hadith, salawat and reminders are user-provided. Copy verbatim, never author them.
function normalizeAdhkar(raw) {
  if (raw === undefined || raw === null) return [];
  const groups = Array.isArray(raw)
    ? [{ category: "adhkar", entries: raw }]
    : CATEGORIES.concat(["items"]).map((key) => ({ category: key === "items" ? "adhkar" : key.replace(/s$/, ""), entries: raw[key] })).filter((group) => Array.isArray(group.entries));
  if (groups.length === 0) {
    throw new Error("data/adhkar.json must be an array or an object with adhkar/hadith/salawat/reminders arrays.");
  }
  const items = [];
  for (const group of groups) {
    for (const entry of group.entries) {
      if (typeof entry === "string") {
        if (entry.trim()) {
          checkPillFit(entry, "adhkar.json entry");
          items.push({ text: entry, category: group.category });
        }
        continue;
      }
      if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
        throw new Error("Invalid entry in data/adhkar.json");
      }
      const text = entry.text ?? entry.ar ?? entry.body;
      if (typeof text !== "string" || !text.trim()) {
        throw new Error("Each data/adhkar.json object needs a verbatim text string.");
      }
      checkPillFit(text, "adhkar.json entry");
      const category = typeof entry.category === "string" ? entry.category : group.category;
      const item = { text, category };
      for (const key of ["en", "translation", "reference", "source", "title"]) {
        if (typeof entry[key] === "string") {
          if (key === "en" || key === "translation") checkPillFit(entry[key], "adhkar.json English entry");
          item[key] = entry[key];
        }
      }
      items.push(item);
    }
  }
  return items;
}

// Round-robin across user-provided categories and Quran verses so the pill
// rotates between sources without long runs of the same kind.
function buildRotation(verses, adhkar) {
  const byCategory = new Map();
  for (const item of adhkar) {
    const category = item.category || "adhkar";
    if (!byCategory.has(category)) byCategory.set(category, []);
    byCategory.get(category).push({ ...item, type: category });
  }
  const categories = [...byCategory.keys()];
  const maxPerCategory = categories.length ? Math.max(...categories.map((c) => byCategory.get(c).length)) : 0;
  const items = [];
  for (let round = 0; round < Math.max(verses.length, maxPerCategory); round++) {
    if (verses[round]) items.push({ type: "verse", ...verses[round] });
    for (const category of categories) {
      const entry = byCategory.get(category)[round];
      if (entry) items.push(entry);
    }
  }
  return items;
}

function main() {
  const verses = buildVerses();
  const adhkar = fs.existsSync(ADHKAR_FILE) ? normalizeAdhkar(readJson(ADHKAR_FILE)) : [];
  const output = {
    attribution: {
      quranText: "Tanzil Quran Text (Uthmani, Version 1.1), Copyright (C) 2007-2026 Tanzil Project, CC BY 3.0 — https://tanzil.net",
      quranMetadata: "Tanzil Quran Metadata — https://tanzil.net",
      font: "Amiri Quran by The Amiri Project Authors, SIL Open Font License — https://github.com/aliftype/amiri",
      prayerTimes: "Aladhan Prayer Times API — Egyptian General Authority of Survey (method 5) — https://aladhan.com/prayer-times-api",
      onlineContent: "Hadith, adhkar and istighfar text from UmmahAPI (ummahapi.com), copied verbatim with source references"
    },
    verses,
    adhkar,
    items: buildRotation(verses, adhkar),
    prayerTimes: null
  };
  fs.writeFileSync(OUTPUT, JSON.stringify(output, null, 2) + "\n", "utf8");
  console.log(`Built ${verses.length} verses and ${adhkar.length} user-provided adhkar/hadith/salawat -> ${path.relative(ROOT, OUTPUT)}`);
}

main();
