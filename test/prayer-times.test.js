"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { cairoDate, fetchCairoPrayerTimes, getCairoPrayerTimes, SOURCE, METHOD } = require(path.join(__dirname, "..", "services", "prayer-times-store"));

const FIXTURE = {
  code: 200,
  status: "OK",
  data: {
    timings: {
      Fajr: "05:16", Sunrise: "06:49", Dhuhr: "11:55",
      Asr: "14:43", Sunset: "17:02", Maghrib: "17:02", Isha: "18:25"
    }
  }
};

function fakeFetch(payload = FIXTURE) {
  const calls = [];
  const impl = async (url) => {
    calls.push(url);
    return { ok: true, status: 200, json: async () => payload };
  };
  impl.calls = calls;
  return impl;
}

function memoryPool() {
  const rows = new Map();
  const query = async (sql, params = []) => {
    const s = String(sql).replace(/\s+/g, " ").trim();
    if (s.startsWith("INSERT INTO dynamic_island_prayer_times")) {
      rows.set(`${params[0]}|${params[1]}`, {
        city: params[0], prayer_date: params[1], method: params[2],
        fajr: params[3], sunrise: params[4], dhuhr: params[5],
        asr: params[6], maghrib: params[7], isha: params[8], source: params[9]
      });
      return [{ affectedRows: 1 }];
    }
    if (s.startsWith("SELECT city, prayer_date, method") && s.includes("prayer_date = ?")) {
      return [[rows.get(`${params[0]}|${params[1]}`) || null].filter(Boolean)];
    }
    if (s.startsWith("SELECT city, prayer_date, method") && s.includes("ORDER BY prayer_date DESC")) {
      return [[[...rows.values()].sort((a, b) => String(b.prayer_date).localeCompare(String(a.prayer_date)))[0] || null].filter(Boolean)];
    }
    throw new Error("Unhandled SQL: " + s);
  };
  return { query, rows };
}

test("Cairo date uses Africa/Cairo timezone and Aladhan method 5", () => {
  assert.equal(cairoDate(new Date("2026-12-25T20:30:00Z")), "2026-12-25");
  assert.equal(cairoDate(new Date("2026-12-25T22:30:00Z")), "2026-12-26");
  assert.equal(METHOD, 5);
  assert.match(SOURCE, /aladhan\.com/);
});

test("fetchCairoPrayerTimes parses and validates Aladhan timings", async () => {
  const fetchImpl = fakeFetch();
  const result = await fetchCairoPrayerTimes("25-12-2026".split("-").reverse().join("-"), fetchImpl);
  assert.equal(fetchImpl.calls.length, 1);
  assert.match(fetchImpl.calls[0], /^https:\/\/api\.aladhan\.com\/v1\/timingsByCity\/25-12-2026\?city=Cairo&country=Egypt&method=5$/);
  assert.equal(result.city, "Cairo");
  assert.deepEqual(result.times, {
    fajr: "05:16", sunrise: "06:49", dhuhr: "11:55",
    asr: "14:43", maghrib: "17:02", isha: "18:25"
  });
  assert.equal(result.stale, false);

  await assert.rejects(() => fetchCairoPrayerTimes("2026-12-25", fakeFetch({ code: 400, data: {} })));
  await assert.rejects(() => fetchCairoPrayerTimes("2026-12-25", fakeFetch({ code: 200, data: { timings: { Fajr: "bad" } } })));
});

test("getCairoPrayerTimes caches per Cairo day in MySQL and falls back on API failure", async () => {
  const pool = memoryPool();
  const fetchImpl = fakeFetch();
  const logger = { warn() {} };
  const first = await getCairoPrayerTimes(pool, { date: "2026-12-25", fetchImpl, logger });
  assert.equal(first.times.fajr, "05:16");
  assert.equal(pool.rows.size, 1);
  assert.equal(fetchImpl.calls.length, 1);

  // Second request for the same day is served from MySQL without calling the API.
  const second = await getCairoPrayerTimes(pool, { date: "2026-12-25", fetchImpl, logger });
  assert.deepEqual(second, first);
  assert.equal(fetchImpl.calls.length, 1);

  // On a new day with the API down, return the last cached row marked stale.
  const offline = await getCairoPrayerTimes(pool, {
    date: "2026-12-26",
    fetchImpl: async () => { throw new Error("offline"); },
    logger
  });
  assert.equal(offline.stale, true);
  assert.equal(offline.times.maghrib, "17:02");
});
