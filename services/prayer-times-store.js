const CITY = "Cairo";
const METHOD = 5; // Egyptian General Authority of Survey
const TIMEZONE = "Africa/Cairo";
const SOURCE = "Aladhan Prayer Times API — Egyptian General Authority of Survey (method 5) — https://aladhan.com/prayer-times-api";
const PRAYER_KEYS = [
  ["Fajr", "fajr"],
  ["Sunrise", "sunrise"],
  ["Dhuhr", "dhuhr"],
  ["Asr", "asr"],
  ["Maghrib", "maghrib"],
  ["Isha", "isha"]
];

function cairoDate(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIMEZONE, year: "numeric", month: "2-digit", day: "2-digit"
  }).format(now);
}

function normalizeTime(value) {
  const raw = String(value || "").trim();
  if (!/^\d{1,2}:\d{2}$/.test(raw)) throw new Error(`Invalid prayer time: ${raw}`);
  return raw.padStart(5, "0");
}

function rowToPrayerTimes(row, stale = false) {
  if (!row) return null;
  const date = row.prayer_date instanceof Date
    ? new Intl.DateTimeFormat("en-CA", { timeZone: "UTC", year: "numeric", month: "2-digit", day: "2-digit" }).format(row.prayer_date)
    : String(row.prayer_date).slice(0, 10);
  return {
    city: String(row.city || CITY),
    date,
    method: Number(row.method || METHOD),
    times: {
      fajr: normalizeTime(row.fajr),
      sunrise: normalizeTime(row.sunrise),
      dhuhr: normalizeTime(row.dhuhr),
      asr: normalizeTime(row.asr),
      maghrib: normalizeTime(row.maghrib),
      isha: normalizeTime(row.isha)
    },
    source: row.source ? String(row.source) : SOURCE,
    stale
  };
}

async function fetchCairoPrayerTimes(date, fetchImpl = globalThis.fetch) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date || ""))) {
    throw new Error(`Invalid Cairo date: ${date}`);
  }
  const [year, month, day] = date.split("-");
  const url = `https://api.aladhan.com/v1/timingsByCity/${day}-${month}-${year}?city=Cairo&country=Egypt&method=${METHOD}`;
  const response = await fetchImpl(url, { signal: AbortSignal.timeout(7000), headers: { Accept: "application/json" } });
  if (!response.ok) throw new Error(`Prayer times API returned ${response.status}`);
  const payload = await response.json();
  const timings = payload?.data?.timings;
  if (payload?.code !== 200 || !timings || typeof timings !== "object") {
    throw new Error("Prayer times API returned an invalid payload");
  }
  const times = {};
  for (const [apiKey, key] of PRAYER_KEYS) times[key] = normalizeTime(timings[apiKey]);
  return { city: CITY, date, method: METHOD, times, source: SOURCE, stale: false };
}

async function saveCairoPrayerTimes(pool, data) {
  await pool.query(
    `INSERT INTO dynamic_island_prayer_times
      (city, prayer_date, method, fajr, sunrise, dhuhr, asr, maghrib, isha, source)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
      method = VALUES(method), fajr = VALUES(fajr), sunrise = VALUES(sunrise),
      dhuhr = VALUES(dhuhr), asr = VALUES(asr), maghrib = VALUES(maghrib),
      isha = VALUES(isha), source = VALUES(source), fetched_at = NOW(3)`,
    [data.city, data.date, data.method, data.times.fajr, data.times.sunrise,
      data.times.dhuhr, data.times.asr, data.times.maghrib, data.times.isha, data.source]
  );
}

async function getCairoPrayerTimes(pool, options = {}) {
  const date = options.date || cairoDate(options.now);
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  const logger = options.logger;
  try {
    const [cached] = await pool.query(
      `SELECT city, prayer_date, method, fajr, sunrise, dhuhr, asr, maghrib, isha, source
       FROM dynamic_island_prayer_times WHERE city = ? AND prayer_date = ? LIMIT 1`,
      [CITY, date]
    );
    if (cached.length) return rowToPrayerTimes(cached[0]);
  } catch (error) {
    if (error?.code !== "ER_NO_SUCH_TABLE") throw error;
  }

  try {
    const fetched = await fetchCairoPrayerTimes(date, fetchImpl);
    try {
      await saveCairoPrayerTimes(pool, fetched);
    } catch (error) {
      if (logger && typeof logger.warn === "function") logger.warn("Could not cache Cairo prayer times:", error.message);
    }
    return fetched;
  } catch (error) {
    if (logger && typeof logger.warn === "function") logger.warn("Cairo prayer times fetch failed:", error.message);
    try {
      const [latest] = await pool.query(
        `SELECT city, prayer_date, method, fajr, sunrise, dhuhr, asr, maghrib, isha, source
         FROM dynamic_island_prayer_times WHERE city = ? ORDER BY prayer_date DESC LIMIT 1`,
        [CITY]
      );
      return latest.length ? rowToPrayerTimes(latest[0], true) : null;
    } catch (dbError) {
      if (logger && typeof logger.warn === "function") logger.warn("Could not read cached Cairo prayer times:", dbError.message);
      return null;
    }
  }
}

module.exports = { CITY, METHOD, TIMEZONE, SOURCE, cairoDate, fetchCairoPrayerTimes, saveCairoPrayerTimes, getCairoPrayerTimes };
