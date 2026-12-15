"use strict";
/* All drawing: the two scene panels with found rings, hint pulse,
   wrong-click marks, magnifier lens and keyboard crosshair, plus the
   DOM HUD (counter, score, combo, timer bar) and overlay cards. */

const panelLeft = () => document.getElementById("panelLeft");
const panelRight = () => document.getElementById("panelRight");

function formatClock(totalSeconds) {
  const seconds = Math.max(0, Math.ceil(totalSeconds));
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
}

function setMessage(html) {
  document.getElementById("message").innerHTML = html;
}

function refreshHud() {
  document.getElementById("leftVal").textContent = remainingDifferences();
  document.getElementById("leftWord").textContent =
    remainingDifferences() === 1 ? "left" : "left";
  document.getElementById("scoreVal").textContent = Game.score.toLocaleString();
  document.getElementById("comboVal").textContent = "×" + Game.multiplier +
    (Game.comboStreak > 1 ? " (" + Game.comboStreak + ")" : "");
  document.getElementById("hintCount").textContent = Game.hintsLeft;
  document.getElementById("btnHint").disabled = Game.hintsLeft <= 0;
  refreshTimerOnly();
}

function refreshTimerOnly() {
  const bar = document.getElementById("timerBar");
  const text = document.getElementById("timerText");
  if (Game.mode === "zen") {
    text.textContent = "∞ Zen";
    bar.style.width = "100%";
    bar.className = "";
    return;
  }
  text.textContent = formatClock(Game.timeLeft);
  const ratio = Game.timeBudget ? Math.max(0, Game.timeLeft / Game.timeBudget) : 0;
  bar.style.width = (ratio * 100).toFixed(1) + "%";
  bar.className = ratio <= 0.15 ? "danger" : ratio <= 0.35 ? "warn" : "";
}

const OVERLAY_IDS = ["menuOverlay", "levelsOverlay", "victoryOverlay",
  "gameoverOverlay", "helpOverlay", "settingsOverlay", "pauseOverlay"];

function showOverlay(id) {
  OVERLAY_IDS.forEach((overlayId) => {
    document.getElementById(overlayId).classList.toggle("show", overlayId === id);
  });
}

function openScreen(screen, overlayId) {
  Game.previousScreen = Game.screen;
  Game.screen = screen;
  showOverlay(overlayId);
}

function refreshMenuStats() {
  const totalStars = Object.values(Game.save.stars).reduce((sum, n) => sum + n, 0);
  document.getElementById("menuStats").innerHTML =
    "Campaign stars <b>" + totalStars + " / 72</b> · scenes cleared <b>" +
    Game.save.scenesCleared + "</b> · best score <b>" +
    Game.save.bestScore.toLocaleString() + "</b> · blitz best <b>" +
    Game.save.blitzBest + " scenes</b>";
}

function buildLevelGrid() {
  const grid = document.getElementById("levelGrid");
  grid.innerHTML = "";
  SCENE_CATALOG.forEach((scene, index) => {
    const unlocked = index < Game.save.unlocked;
    const stars = Game.save.stars[scene.id] || 0;
    const cell = document.createElement("button");
    cell.className = "levelCell" + (unlocked ? "" : " locked") + (scene.finale ? " finale" : "");
    cell.innerHTML =
      "<b>" + (unlocked ? scene.icon + " " + (index + 1) : "🔒 " + (index + 1)) + "</b>" +
      "<small>" + scene.name + "<br>" + scene.diffs + " differences" +
      (scene.finale ? " · ★ finale" : "") + "</small>" +
      "<span class='stars'>" + "★".repeat(stars) +
      "<span class='off'>" + "★".repeat(3 - stars) + "</span></span>";
    cell.disabled = !unlocked;
    cell.addEventListener("click", () => { AudioSfx.playClick(); startCampaignLevel(index); });
    grid.appendChild(cell);
  });
  const totalStars = Object.values(Game.save.stars).reduce((sum, n) => sum + n, 0);
  document.getElementById("levelsSub").textContent =
    "24 scenes · differences grow from 5 to 15 · ★ Grand Finale arc 19–24 · " + totalStars + " / 72 stars earned";
}

function fillVictoryCard(stars) {
  const total = Game.pair.differences.length;
  document.getElementById("victoryTitle").innerHTML =
    Game.mode === "daily" ? "Daily Twin <span class='glow'>Solved!</span>"
    : Game.levelIndex === 23 && Game.mode === "campaign"
      ? "🏮 Campaign <span class='glow'>Complete!</span>"
      : "Scene <span class='glow'>Complete!</span>";
  document.getElementById("victoryStars").innerHTML =
    "★".repeat(stars) + "<span class='off'>" + "★".repeat(3 - stars) + "</span>";
  document.getElementById("vTime").textContent = formatClock(
    Game.mode === "zen" ? Game.elapsed : Game.timeBudget - Game.timeLeft);
  document.getElementById("vAccuracy").textContent =
    (Game.clicks ? Math.round((Game.hits / Game.clicks) * 100) : 100) + "%";
  document.getElementById("vScore").textContent = Game.score.toLocaleString();
  document.getElementById("vFound").textContent = Game.hits + "/" + total;
  document.getElementById("victoryNext").textContent =
    Game.mode === "campaign" && Game.levelIndex < 23 ? "Next Scene →" : "Play Again →";
}

// --- Panel painting -------------------------------------------------------

function drawFoundRing(ctx, difference, width, height, timeNow, panel) {
  // Ring the object where it sits on THIS panel: origin on the left,
  // destination on the right for a move; dashed where it is absent.
  const spotX = panel === "right" ? difference.rightX : difference.leftX;
  const spotY = panel === "right" ? difference.rightY : difference.leftY;
  const present = panel === "right" ? difference.rightPresent : difference.leftPresent;
  const cx = (spotX !== undefined ? spotX : difference.x) * width;
  const cy = (spotY !== undefined ? spotY : difference.y) * height;
  const age = timeNow - (Game.foundAt[difference.id] || 0);
  const pop = age < 350 ? 1 + 0.45 * (1 - age / 350) : 1;
  const radius = Math.min(40, Math.max(25, difference.radius * width * 0.92)) * pop;
  ctx.save();
  if (present === false) ctx.setLineDash([9, 7]);
  ctx.strokeStyle = "#5fe3a1";
  ctx.lineWidth = 4.5;
  ctx.shadowColor = "rgba(95,227,161,0.9)";
  ctx.shadowBlur = 10;
  ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = "rgba(255,255,255,0.9)";
  ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(cx, cy, radius + 4, 0, Math.PI * 2); ctx.stroke();
  if (Game.save.diamondMarkers) {
    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    ctx.moveTo(cx, cy - radius - 13);
    ctx.lineTo(cx + 9, cy - radius - 3);
    ctx.lineTo(cx, cy - radius + 7);
    ctx.lineTo(cx - 9, cy - radius - 3);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

function drawHintPulse(ctx, width, height, timeNow, panel) {
  if (!Game.hintPulse) return;
  const pulse = Game.hintPulse;
  // Centre the pulse on the difference's spot on this panel, so a moved
  // object is hinted where it actually is in the twin.
  const target = Game.pair.differences.find((d) => d.id === pulse.differenceId);
  let spotX = pulse.x, spotY = pulse.y;
  if (target && pulse.radius <= 0.11) {
    spotX = panel === "right" ? target.rightX : target.leftX;
    spotY = panel === "right" ? target.rightY : target.leftY;
  }
  const cx = spotX * width;
  const cy = spotY * height;
  const baseRadius = pulse.radius * width;
  for (let ring = 0; ring < 3; ring++) {
    const phase = ((timeNow - pulse.startedAt) / 1100 + ring / 3) % 1;
    ctx.save();
    ctx.strokeStyle = "rgba(255,179,64," + (0.95 * (1 - phase)).toFixed(3) + ")";
    ctx.lineWidth = 5 - phase * 2.5;
    ctx.shadowColor = "rgba(255,179,64,0.8)";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(cx, cy, baseRadius * (0.45 + phase * 0.65), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  ctx.save();
  ctx.setLineDash([8, 7]);
  ctx.strokeStyle = "rgba(255,209,102,0.85)";
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(cx, cy, baseRadius, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

function drawWrongMarks(ctx, panel, width, height, timeNow) {
  Game.wrongMarks = Game.wrongMarks.filter((mark) => timeNow - mark.at < 900);
  for (const mark of Game.wrongMarks) {
    if (mark.panel !== panel) continue;
    const fade = 1 - (timeNow - mark.at) / 900;
    const cx = mark.x * width, cy = mark.y * height, arm = 15;
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.strokeStyle = "#ff6b6b";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx - arm, cy - arm); ctx.lineTo(cx + arm, cy + arm);
    ctx.moveTo(cx + arm, cy - arm); ctx.lineTo(cx - arm, cy + arm);
    ctx.stroke();
    ctx.restore();
  }
}

function drawCrosshair(ctx, width, height) {
  if (!Game.crosshair.visible || Game.screen !== "play") return;
  const cx = Game.crosshair.x * width;
  const cy = Game.crosshair.y * height;
  ctx.save();
  ctx.strokeStyle = "#ffd166";
  ctx.lineWidth = 2.5;
  ctx.shadowColor = "rgba(0,0,0,0.6)";
  ctx.shadowBlur = 4;
  ctx.beginPath(); ctx.arc(cx, cy, 17, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - 26, cy); ctx.lineTo(cx - 8, cy);
  ctx.moveTo(cx + 8, cy); ctx.lineTo(cx + 26, cy);
  ctx.moveTo(cx, cy - 26); ctx.lineTo(cx, cy - 8);
  ctx.moveTo(cx, cy + 8); ctx.lineTo(cx, cy + 26);
  ctx.stroke();
  ctx.restore();
}

// 2x lens following the pointer; drawn by re-painting the scene clipped
// to a circle with a doubled transform around the cursor point.
function drawMagnifier(ctx, objects, panel, width, height) {
  const zoomActive = Game.zoomHeld || Game.zoomToggled;
  if (!zoomActive || !Game.pointer || Game.pointer.panel !== panel) return;
  if (Game.screen !== "play") return;
  const cx = Game.pointer.x * width;
  const cy = Game.pointer.y * height;
  const lensRadius = 92;
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, lensRadius, 0, Math.PI * 2); ctx.clip();
  ctx.translate(cx, cy);
  ctx.scale(2, 2);
  ctx.translate(-cx, -cy);
  paintSceneBackdrop(ctx, Game.pair.scene, width, height, Game.pair.seedText);
  for (const object of objects) if (!object.hidden) paintSceneObject(ctx, object, width, height);
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = "#ffb340";
  ctx.lineWidth = 4;
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = 10;
  ctx.beginPath(); ctx.arc(cx, cy, lensRadius, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "rgba(255,179,64,0.85)";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(cx + lensRadius * 0.72, cy + lensRadius * 0.72);
  ctx.lineTo(cx + lensRadius * 1.05, cy + lensRadius * 1.05);
  ctx.stroke();
  ctx.fillStyle = "#ffb340";
  ctx.font = "700 15px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("2×", cx, cy - lensRadius - 9);
  ctx.restore();
}

function paintPanel(canvas, objects, panel, timeNow) {
  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  paintSceneBackdrop(ctx, Game.pair.scene, width, height, Game.pair.seedText);
  for (const object of objects) {
    if (!object.hidden) paintSceneObject(ctx, object, width, height);
  }
  drawHintPulse(ctx, width, height, timeNow, panel);
  for (const difference of Game.pair.differences) {
    if (difference.found) drawFoundRing(ctx, difference, width, height, timeNow, panel);
  }
  drawWrongMarks(ctx, panel, width, height, timeNow);
  drawCrosshair(ctx, width, height);
  drawMagnifier(ctx, objects, panel, width, height);
}

function renderPanels() {
  if (!Game.pair) return;
  const timeNow = nowMs();
  paintPanel(panelLeft(), Game.pair.leftObjects, "left", timeNow);
  paintPanel(panelRight(), Game.pair.rightObjects, "right", timeNow);
}
