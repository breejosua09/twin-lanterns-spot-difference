"use strict";
/* Deterministic seeded randomness: the same seed always builds the same
   scene, so the Daily Twin is identical for every player on a given date
   and screenshot modes are perfectly reproducible. */

// Hash any string ("2026-12-15", "harbor-7") into a 32-bit integer seed.
function hashStringToSeed(text) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// Mulberry32: tiny, fast, good-enough distribution for scene layout.
function createSeededRandom(seed) {
  let state = (typeof seed === "string" ? hashStringToSeed(seed) : seed >>> 0) || 1;
  function nextFloat() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  return {
    float: nextFloat,
    range(min, max) { return min + nextFloat() * (max - min); },
    int(min, maxInclusive) { return min + Math.floor(nextFloat() * (maxInclusive - min + 1)); },
    pick(list) { return list[Math.floor(nextFloat() * list.length)]; },
    chance(probability) { return nextFloat() < probability; },
    shuffle(list) {
      const copy = list.slice();
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(nextFloat() * (i + 1));
        const tmp = copy[i]; copy[i] = copy[j]; copy[j] = tmp;
      }
      return copy;
    },
  };
}

// Seed for today's Daily Twin, e.g. "daily-2026-12-15".
function dailySeedForDate(date) {
  const d = date || new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return "daily-" + d.getFullYear() + "-" + mm + "-" + dd;
}
