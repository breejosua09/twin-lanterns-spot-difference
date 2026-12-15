"use strict";
/* Deterministic screenshot scenes (?shot=hero|levels|night|victory).
   The animation clock is frozen on a flattering frame and the game
   state is posed by hand, so marketing shots never depend on timing. */

function poseFoundDifferences(count, comboStreak, score) {
  // Prefer visible-on-both-panels finds for marketing shots; a ring
  // around empty space (vanish/appear) reads as a bug in a still image.
  const ordered = Game.pair.differences.slice().sort((a, b) => {
    const rank = (d) => (d.kind === "vanish" || d.kind === "appear" ? 1 : 0);
    return rank(a) - rank(b);
  });
  ordered.slice(0, count).forEach((difference) => {
    difference.found = true;
    Game.foundAt[difference.id] = Game.frozenTime - 2000;
  });
  Game.hits = count;
  Game.clicks = count;
  Game.comboStreak = comboStreak;
  Game.multiplier = Math.min(5, 1 + Math.floor(comboStreak / 2));
  Game.score = score;
  refreshHud();
}

function applyShotMode(shotName) {
  Game.frozenTime = 60000;
  if (shotName === "hero") {
    // The Grand Finale scene itself: 15 differences, 3 rings posed
    // (colour, move, resize) so the move ring visibly hugs its object
    // on both panels, "12 left" counter.
    Game.mode = "campaign";
    Game.levelIndex = 23;
    startScene(SCENE_CATALOG[23], "shot-hero-grand-finale", 15, 300,
      "Level 24 of 24 · Campaign · ★ Grand Finale");
    Game.timeLeft = 224;
    poseFoundDifferences(3, 3, 450);
    setMessage("Found it! <b>+200</b> · combo ×2 · 12 to go.");
  } else if (shotName === "levels") {
    Game.mode = "campaign";
    Game.levelIndex = 23;
    startScene(SCENE_CATALOG[23], "shot-hero-grand-finale", 15, 300,
      "Level 24 of 24 · Campaign · ★ Grand Finale");
    poseFoundDifferences(3, 3, 450);
    Game.save.stars = {
      "harbor-dawn": 3, "night-market": 3, "mountain-village": 2,
      "coral-reef": 3, "desert-caravan": 2, "snowy-cabin": 3,
      "tea-garden": 2, "rainy-city": 3, "farm-harvest": 2,
      "old-library": 2, "lantern-festival": 3, "space-station": 2,
      "jungle-ruins": 3, "bakery-street": 2, "lighthouse-cove": 3,
      "autumn-park": 2, "toy-workshop": 3, "moonlit-pagoda": 2,
      "sakura-river": 3, "aurora-fjord": 2,
    };
    Game.save.unlocked = 21;
    buildLevelGrid();
    openScreen("levels", "levelsOverlay");
  } else if (shotName === "night") {
    // Aurora Fjord finale scene, hint pulse mid-ring, magnifier open.
    Game.mode = "campaign";
    Game.levelIndex = 19;
    startScene(SCENE_CATALOG[19], "shot-night-aurora-fjord", 13, 280,
      "Level 20 of 24 · Campaign · ★ Grand Finale");
    Game.timeLeft = 158;
    poseFoundDifferences(4, 4, 900);
    Game.hintsLeft = 2;
    // Hint the unfound difference nearest the panel centre so the pulse
    // ring sits fully in frame, and park the magnifier over a dense
    // cluster on the twin panel.
    const unfound = Game.pair.differences.filter((d) => !d.found);
    const target = unfound.slice().sort((a, b) =>
      Math.hypot(a.x - 0.42, a.y - 0.5) - Math.hypot(b.x - 0.42, b.y - 0.5))[0];
    Game.hintPulse = {
      differenceId: target.id, x: target.x, y: target.y,
      radius: 0.17, startedAt: Game.frozenTime - 420,
    };
    Game.zoomToggled = true;
    const dense = Game.pair.rightObjects
      .filter((object) => !object.hidden && object.x > 0.55 && object.y > 0.3 && object.y < 0.75)
      .sort((a, b) => Math.hypot(a.x - 0.72, a.y - 0.52) - Math.hypot(b.x - 0.72, b.y - 0.52))[0];
    Game.pointer = { panel: "right", x: dense ? dense.x : 0.72, y: dense ? dense.y : 0.52 };
    document.getElementById("btnZoom").classList.add("on");
    setMessage("Hint 2 of 3 for this spot — watch the <b>pulsing ring</b>.");
    refreshHud();
  } else if (shotName === "victory") {
    Game.mode = "campaign";
    Game.levelIndex = 23;
    startScene(SCENE_CATALOG[23], "shot-hero-grand-finale", 15, 300,
      "Level 24 of 24 · Campaign · ★ Grand Finale");
    Game.timeLeft = 96;
    poseFoundDifferences(15, 6, 2850);
    Game.clicks = 16;
    Game.screen = "victory";
    fillVictoryCard(3);
    showOverlay("victoryOverlay");
    setMessage("That was the last one!");
  }
  renderPanels();
}
