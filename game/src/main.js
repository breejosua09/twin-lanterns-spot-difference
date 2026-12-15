"use strict";
/* Entry point: wire controls, pose the opening scene behind the menu,
   run the render/clock loop, and expose a small debug hook for tests. */

function bootTwinLanterns() {
  AudioSfx.enabled = Game.save.sound;
  bindAllControls();
  refreshSettingsButtons();
  refreshMenuStats();

  const params = new URLSearchParams(window.location.search);
  const shot = params.get("shot");
  if (shot) {
    applyShotMode(shot);
  } else {
    // A living scene behind the menu shows the game off immediately.
    Game.mode = "campaign";
    Game.levelIndex = Math.min(Game.save.unlocked - 1, SCENE_CATALOG.length - 1);
    const scene = SCENE_CATALOG[Game.levelIndex];
    startScene(scene, "campaign-" + scene.id, scene.diffs, scene.time,
      "Level " + (Game.levelIndex + 1) + " of " + SCENE_CATALOG.length + " · Campaign");
    goToMenu();
  }

  let lastFrame = performance.now();
  function frameLoop(frameTime) {
    const deltaSeconds = Math.min(0.1, (frameTime - lastFrame) / 1000);
    lastFrame = frameTime;
    if (Game.screen === "play") {
      Game.elapsed += Game.mode === "zen" ? deltaSeconds : 0;
      tickTimer(deltaSeconds);
    }
    renderPanels();
    requestAnimationFrame(frameLoop);
  }
  requestAnimationFrame(frameLoop);

  // Debug/testing hook: lets automated playtests read the active
  // differences and jump straight into any level or mode.
  window.__twin = {
    game: Game,
    scenes: SCENE_CATALOG,
    differences: () => Game.pair.differences.map((d) => ({
      id: d.id, kind: d.kind, x: d.x, y: d.y, radius: d.radius, found: d.found,
    })),
    startLevel: (index) => startCampaignLevel(index),
    startDaily: () => startDailyTwin(),
    startBlitz: () => startBlitz(),
    startZen: () => startZen(),
    mark: (x, y) => attemptMark("left", x, y),
    remaining: () => remainingDifferences(),
  };
}

document.addEventListener("DOMContentLoaded", bootTwinLanterns);
