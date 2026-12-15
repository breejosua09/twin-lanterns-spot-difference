"use strict";
/* Pointer, touch and keyboard input: click either panel to mark, hold
   Shift (or toggle Z / the Magnifier button) for the 2x lens, arrows or
   WASD move a crosshair, Enter marks, H hints, R restarts, P/Esc pause. */

function normalisedPointerPosition(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)),
    y: Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height)),
  };
}

function bindPanelInput(canvas, panel) {
  canvas.addEventListener("pointermove", (event) => {
    const position = normalisedPointerPosition(canvas, event);
    Game.pointer = { panel, x: position.x, y: position.y };
    Game.crosshair.x = position.x;
    Game.crosshair.y = position.y;
  });
  canvas.addEventListener("pointerleave", () => {
    if (Game.pointer && Game.pointer.panel === panel) Game.pointer = null;
  });
  canvas.addEventListener("pointerdown", (event) => {
    AudioSfx.ensureContext();
    const position = normalisedPointerPosition(canvas, event);
    Game.crosshair.x = position.x;
    Game.crosshair.y = position.y;
    attemptMark(panel, position.x, position.y);
  });
}

function togglePause() {
  if (Game.screen === "play") {
    openScreen("pause", "pauseOverlay");
  } else if (Game.screen === "pause") {
    Game.screen = "play";
    showOverlay(null);
  }
}

function goToMenu() {
  Game.screen = "menu";
  refreshMenuStats();
  showOverlay("menuOverlay");
}

function bindKeyboardInput() {
  const step = 0.035;
  document.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if (event.key === "Shift") { Game.zoomHeld = true; return; }
    if (key === "z") {
      Game.zoomToggled = !Game.zoomToggled;
      document.getElementById("btnZoom").classList.toggle("on", Game.zoomToggled);
      return;
    }
    if (key === "p" || key === "escape") { togglePause(); return; }
    if (Game.screen !== "play") return;
    const moves = {
      arrowleft: [-step, 0], a: [-step, 0],
      arrowright: [step, 0], d: [step, 0],
      arrowup: [0, -step], w: [0, -step],
      arrowdown: [0, step], s: [0, step],
    };
    if (moves[key]) {
      event.preventDefault();
      Game.crosshair.visible = true;
      Game.crosshair.x = Math.min(0.99, Math.max(0.01, Game.crosshair.x + moves[key][0]));
      Game.crosshair.y = Math.min(0.99, Math.max(0.01, Game.crosshair.y + moves[key][1]));
      Game.pointer = { panel: "left", x: Game.crosshair.x, y: Game.crosshair.y };
    } else if (key === "enter" || key === " ") {
      event.preventDefault();
      Game.crosshair.visible = true;
      attemptMark("left", Game.crosshair.x, Game.crosshair.y);
    } else if (key === "h") {
      useHint();
    } else if (key === "r") {
      restartCurrentScene();
    }
  });
  document.addEventListener("keyup", (event) => {
    if (event.key === "Shift") Game.zoomHeld = false;
  });
}

function bindButton(id, handler) {
  document.getElementById(id).addEventListener("click", () => {
    AudioSfx.ensureContext();
    AudioSfx.playClick();
    handler();
  });
}

function bindAllControls() {
  bindPanelInput(panelLeft(), "left");
  bindPanelInput(panelRight(), "right");
  bindKeyboardInput();

  bindButton("modeCampaign", () => {
    buildLevelGrid();
    openScreen("levels", "levelsOverlay");
  });
  bindButton("modeDaily", startDailyTwin);
  bindButton("modeBlitz", startBlitz);
  bindButton("modeZen", startZen);
  bindButton("menuLevels", () => { buildLevelGrid(); openScreen("levels", "levelsOverlay"); });
  bindButton("menuHelp", () => openScreen("help", "helpOverlay"));
  bindButton("menuSettings", () => { refreshSettingsButtons(); openScreen("settings", "settingsOverlay"); });
  bindButton("levelsBack", goToMenu);
  bindButton("helpBack", goToMenu);
  bindButton("settingsBack", goToMenu);

  bindButton("btnMenu", goToMenu);
  bindButton("btnHint", useHint);
  bindButton("btnRestart", restartCurrentScene);
  bindButton("btnPause", togglePause);
  bindButton("btnZoom", () => {
    Game.zoomToggled = !Game.zoomToggled;
    document.getElementById("btnZoom").classList.toggle("on", Game.zoomToggled);
    setMessage(Game.zoomToggled
      ? "Magnifier <b>on</b> — hover a panel for a 2× lens."
      : "Magnifier off.");
  });

  bindButton("pauseResume", togglePause);
  bindButton("pauseRestart", restartCurrentScene);
  bindButton("pauseMenu", goToMenu);
  bindButton("victoryReplay", restartCurrentScene);
  bindButton("victoryMap", () => { buildLevelGrid(); openScreen("levels", "levelsOverlay"); });
  bindButton("victoryNext", () => {
    if (Game.mode === "campaign" && Game.levelIndex < SCENE_CATALOG.length - 1) startCampaignLevel(Game.levelIndex + 1);
    else if (Game.mode === "zen") {
      Game.levelIndex = (Game.levelIndex + 1) % SCENE_CATALOG.length;
      startZen();
    } else restartCurrentScene();
  });
  bindButton("gameoverRetry", restartCurrentScene);
  bindButton("gameoverMap", () => { buildLevelGrid(); openScreen("levels", "levelsOverlay"); });

  bindButton("setSound", () => {
    Game.save.sound = !Game.save.sound;
    AudioSfx.enabled = Game.save.sound;
    persistSaveData();
    refreshSettingsButtons();
  });
  bindButton("setMarkers", () => {
    Game.save.diamondMarkers = !Game.save.diamondMarkers;
    persistSaveData();
    refreshSettingsButtons();
  });
  bindButton("setReset", () => {
    const keepSound = Game.save.sound;
    Game.save = defaultSaveData();
    Game.save.sound = keepSound;
    persistSaveData();
    refreshSettingsButtons();
    refreshMenuStats();
    setMessage("Campaign progress reset.");
  });
}

function refreshSettingsButtons() {
  document.getElementById("setSound").textContent = Game.save.sound ? "On" : "Off";
  document.getElementById("setMarkers").textContent = Game.save.diamondMarkers ? "On" : "Off";
}
