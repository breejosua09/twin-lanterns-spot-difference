"use strict";
/* Central game state: current mode/scene, score and combo, timer, hints,
   markers, overlays, and campaign progress persisted in localStorage.
   Rendering lives in hud-render.js, input in input-controls.js. */

const SAVE_KEY = "twin-lanterns-save-v1";

function loadSaveData() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) return Object.assign(defaultSaveData(), JSON.parse(raw));
  } catch (error) { /* private mode: play without persistence */ }
  return defaultSaveData();
}
function defaultSaveData() {
  return {
    stars: {}, unlocked: 1, bestScore: 0, scenesCleared: 0,
    dailyBest: {}, blitzBest: 0, sound: true, diamondMarkers: false,
  };
}
function persistSaveData() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(Game.save)); } catch (error) { /* ignore */ }
}

const Game = {
  save: loadSaveData(),
  screen: "menu",           // menu | levels | play | victory | gameover | help | settings | pause
  previousScreen: "menu",
  mode: "campaign",         // campaign | daily | blitz | zen
  levelIndex: 0,
  pair: null,               // { scene, leftObjects, rightObjects, differences }
  score: 0,
  comboStreak: 0,
  multiplier: 1,
  hintsLeft: 3,
  hintPulse: null,          // { x, y, radius, startedAt, differenceId }
  hintLevelByDifference: {},
  timeLeft: 0,
  timeBudget: 0,
  elapsed: 0,
  clicks: 0,
  hits: 0,
  wrongMarks: [],           // { panel, x, y, at }
  foundAt: {},              // differenceId -> timestamp for ring animation
  zoomHeld: false,
  zoomToggled: false,
  pointer: null,            // { panel, x, y } normalised
  crosshair: { x: 0.5, y: 0.5, visible: false },
  blitzCleared: 0,
  frozenTime: null,         // screenshot modes pin the animation clock
  lastTickSecond: -1,
};

function nowMs() {
  return Game.frozenTime !== null ? Game.frozenTime : performance.now();
}

function remainingDifferences() {
  return Game.pair ? Game.pair.differences.filter((d) => !d.found).length : 0;
}

function startScene(scene, seedText, differenceCount, timeBudget, modeLabel) {
  Game.pair = buildDifferencePair(scene, seedText, differenceCount);
  Game.timeBudget = timeBudget;
  Game.timeLeft = timeBudget;
  Game.elapsed = 0;
  Game.hintsLeft = 3;
  Game.hintPulse = null;
  Game.hintLevelByDifference = {};
  Game.comboStreak = 0;
  Game.multiplier = 1;
  Game.clicks = 0;
  Game.hits = 0;
  Game.wrongMarks = [];
  Game.foundAt = {};
  Game.lastTickSecond = -1;
  Game.screen = "play";
  document.getElementById("levelName").textContent = scene.icon + " " + scene.name;
  document.getElementById("levelMeta").textContent = modeLabel;
  setMessage("Find <b>" + differenceCount + " differences</b> between the twins.");
  refreshHud();
  showOverlay(null);
}

function startCampaignLevel(index) {
  Game.mode = "campaign";
  Game.levelIndex = index;
  Game.score = 0;
  const scene = SCENE_CATALOG[index];
  startScene(scene, "campaign-" + scene.id, scene.diffs, scene.time,
    "Level " + (index + 1) + " of " + SCENE_CATALOG.length + " · Campaign" +
    (scene.finale ? " · ★ Grand Finale" : ""));
}

function startDailyTwin() {
  Game.mode = "daily";
  Game.score = 0;
  const seed = dailySeedForDate();
  const scene = SCENE_CATALOG[hashStringToSeed(seed) % SCENE_CATALOG.length];
  startScene(scene, seed, 10, 240, "Daily Twin · " + seed.replace("daily-", ""));
}

function startBlitz() {
  Game.mode = "blitz";
  Game.score = 0;
  Game.blitzCleared = 0;
  nextBlitzScene(true);
}

function nextBlitzScene(first) {
  const rng = createSeededRandom("blitz-" + Date.now() + "-" + Game.blitzCleared);
  const scene = SCENE_CATALOG[rng.int(0, SCENE_CATALOG.length - 1)];
  const keepTime = first ? 90 : Game.timeLeft;
  const keepScore = Game.score;
  startScene(scene, "blitz-" + scene.id + "-" + Game.blitzCleared + "-" + Math.floor(Date.now() / 1000),
    6, 90, "Blitz · scene " + (Game.blitzCleared + 1) + " · cleared " + Game.blitzCleared);
  Game.timeLeft = keepTime;
  Game.timeBudget = 90;
  Game.score = keepScore;
  refreshHud();
}

function startZen() {
  Game.mode = "zen";
  Game.score = 0;
  const scene = SCENE_CATALOG[Game.levelIndex] || SCENE_CATALOG[0];
  startScene(scene, "zen-" + scene.id + "-" + Math.floor(Date.now() / 1000),
    scene.diffs, 0, "Zen · no timer, no penalties");
}

function restartCurrentScene() {
  if (Game.mode === "campaign") startCampaignLevel(Game.levelIndex);
  else if (Game.mode === "daily") startDailyTwin();
  else if (Game.mode === "blitz") startBlitz();
  else startZen();
}

// One mark attempt at normalised (x, y) on either panel.
function attemptMark(panel, x, y) {
  if (Game.screen !== "play" || !Game.pair) return;
  Game.clicks++;
  const difference = findDifferenceAt(Game.pair.differences, x, y);
  if (difference) {
    difference.found = true;
    Game.hits++;
    Game.comboStreak++;
    Game.multiplier = Math.min(5, 1 + Math.floor(Game.comboStreak / 2));
    const gained = 100 * Game.multiplier;
    Game.score += gained;
    Game.foundAt[difference.id] = nowMs();
    if (Game.hintPulse && Game.hintPulse.differenceId === difference.id) Game.hintPulse = null;
    AudioSfx.playFind(Game.comboStreak);
    const left = remainingDifferences();
    setMessage(left > 0
      ? "Found it! <b>+" + gained + "</b> · combo ×" + Game.multiplier + " · " + left + " to go."
      : "That was the last one!");
    refreshHud();
    if (left === 0) completeScene();
  } else {
    Game.comboStreak = 0;
    Game.multiplier = 1;
    Game.wrongMarks.push({ panel, x, y, at: nowMs() });
    if (Game.mode !== "zen") {
      Game.timeLeft = Math.max(0, Game.timeLeft - 5);
      Game.score = Math.max(0, Game.score - 25);
      setMessage("Not there — <b>−5 seconds</b>, combo broken.");
    } else {
      setMessage("Not there — keep looking, no penalty in Zen.");
    }
    AudioSfx.playMiss();
    refreshHud();
    if (Game.mode !== "zen" && Game.timeLeft <= 0) gameOver();
  }
}

function useHint() {
  if (Game.screen !== "play" || Game.hintsLeft <= 0) return;
  const unfound = Game.pair.differences.filter((d) => !d.found);
  if (!unfound.length) return;
  // Hint the same difference repeatedly to narrow the pulse area:
  // 1st hint = quadrant-sized ring, 2nd = half, 3rd = tight circle.
  let target = unfound[0];
  if (Game.hintPulse) {
    const same = unfound.find((d) => d.id === Game.hintPulse.differenceId);
    if (same) target = same;
  }
  const level = (Game.hintLevelByDifference[target.id] || 0) + 1;
  Game.hintLevelByDifference[target.id] = level;
  const radius = level === 1 ? 0.3 : level === 2 ? 0.18 : 0.1;
  Game.hintPulse = {
    differenceId: target.id,
    x: Math.min(1 - radius * 0.6, Math.max(radius * 0.6, target.x)),
    y: Math.min(1 - radius * 0.6, Math.max(radius * 0.6, target.y)),
    radius, startedAt: nowMs(),
  };
  Game.hintsLeft--;
  Game.score = Math.max(0, Game.score - 30);
  AudioSfx.playHint();
  setMessage("Hint " + level + " of 3 for this spot — watch the <b>pulsing ring</b>.");
  refreshHud();
}

function starRating() {
  const accuracy = Game.clicks ? Game.hits / Game.clicks : 1;
  const timeRatio = Game.timeBudget ? Game.timeLeft / Game.timeBudget : 0.5;
  if (accuracy >= 0.85 && (Game.mode === "zen" || timeRatio >= 0.25)) return 3;
  if (accuracy >= 0.6) return 2;
  return 1;
}

function completeScene() {
  const stars = starRating();
  const timeBonus = Game.mode === "zen" ? 0 : Math.round(Game.timeLeft) * 5;
  Game.score += timeBonus;
  Game.save.scenesCleared++;
  if (Game.mode === "campaign") {
    const scene = SCENE_CATALOG[Game.levelIndex];
    Game.save.stars[scene.id] = Math.max(Game.save.stars[scene.id] || 0, stars);
    Game.save.unlocked = Math.max(Game.save.unlocked, Math.min(SCENE_CATALOG.length, Game.levelIndex + 2));
  }
  if (Game.mode === "daily") {
    const key = dailySeedForDate();
    Game.save.dailyBest[key] = Math.max(Game.save.dailyBest[key] || 0, Game.score);
  }
  if (Game.mode === "blitz") {
    Game.blitzCleared++;
    Game.save.blitzBest = Math.max(Game.save.blitzBest, Game.blitzCleared);
    persistSaveData();
    AudioSfx.playVictory();
    setMessage("Scene cleared! Next twin incoming…");
    nextBlitzScene(false);
    return;
  }
  Game.save.bestScore = Math.max(Game.save.bestScore, Game.score);
  persistSaveData();
  Game.screen = "victory";
  AudioSfx.playVictory();
  fillVictoryCard(stars);
  showOverlay("victoryOverlay");
  refreshHud();
}

function gameOver() {
  Game.screen = "gameover";
  AudioSfx.playGameOver();
  const total = Game.pair.differences.length;
  document.getElementById("gFound").textContent = Game.hits + "/" + total;
  document.getElementById("gScore").textContent = Game.score.toLocaleString();
  document.getElementById("gameoverText").textContent =
    Game.mode === "blitz"
      ? "Blitz over — you cleared " + Game.blitzCleared + " scene" + (Game.blitzCleared === 1 ? "" : "s") + " in 90 seconds."
      : "The lanterns dimmed with " + remainingDifferences() + " difference" +
        (remainingDifferences() === 1 ? "" : "s") + " still hiding.";
  showOverlay("gameoverOverlay");
}

// Advance the clock; called from the render loop with real delta seconds.
function tickTimer(deltaSeconds) {
  if (Game.screen !== "play" || Game.mode === "zen" || Game.frozenTime !== null) return;
  Game.elapsed += deltaSeconds;
  Game.timeLeft -= deltaSeconds;
  const wholeSecond = Math.ceil(Game.timeLeft);
  if (wholeSecond <= 10 && wholeSecond > 0 && wholeSecond !== Game.lastTickSecond) {
    Game.lastTickSecond = wholeSecond;
    AudioSfx.playTick();
  }
  if (Game.timeLeft <= 0) {
    Game.timeLeft = 0;
    refreshHud();
    gameOver();
    return;
  }
  refreshTimerOnly();
}
