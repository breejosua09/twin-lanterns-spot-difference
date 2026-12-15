"use strict";
/* Procedural vector painters for every object that can appear in a scene.
   Each painter draws one object centred on (cx, cy) with unit size u,
   using the object's palette colours, flip, lit-window and stripe state.
   No image assets anywhere: the whole game is drawn with canvas paths. */

function paintShadow(ctx, cx, cy, u) {
  // Two-layer contact shadow: a wide soft pool plus a darker core right
  // under the object, so things sit ON the ground instead of floating.
  ctx.fillStyle = "rgba(0,0,0,0.16)";
  ctx.beginPath(); ctx.ellipse(cx, cy + u * 0.54, u * 0.72, u * 0.17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,0.24)";
  ctx.beginPath(); ctx.ellipse(cx, cy + u * 0.52, u * 0.46, u * 0.11, 0, 0, Math.PI * 2); ctx.fill();
}
function fillCircle(ctx, x, y, r, colour) {
  ctx.fillStyle = colour; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
function fillRect(ctx, x, y, w, h, colour) { ctx.fillStyle = colour; ctx.fillRect(x, y, w, h); }
function fillTriangle(ctx, x1, y1, x2, y2, x3, y3, colour) {
  ctx.fillStyle = colour; ctx.beginPath();
  ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); ctx.fill();
}
function strokeLine(ctx, x1, y1, x2, y2, colour, width) {
  ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
function drawLitWindow(ctx, x, y, w, h, lit) {
  fillRect(ctx, x, y, w, h, lit ? "#ffd166" : "#33415e");
  ctx.strokeStyle = "rgba(0,0,0,0.35)"; ctx.lineWidth = 1.4; ctx.strokeRect(x, y, w, h);
  strokeLine(ctx, x + w / 2, y, x + w / 2, y + h, "rgba(0,0,0,0.3)", 1.2);
}
function drawSignText(ctx, text, cx, cy, u, colour) {
  ctx.fillStyle = colour; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = "700 " + Math.max(9, u * 0.3) + "px system-ui, sans-serif";
  ctx.fillText(text, cx, cy);
}

const OBJECT_PAINTERS = {
  house(ctx, o, cx, cy, u) {
    fillRect(ctx, cx - u * 0.55, cy - u * 0.1, u * 1.1, u * 0.62, o.colour);
    fillTriangle(ctx, cx - u * 0.68, cy - u * 0.08, cx + u * 0.68, cy - u * 0.08, cx, cy - u * 0.72, o.accent);
    fillRect(ctx, cx - u * 0.13, cy + u * 0.08, u * 0.26, u * 0.44, "#5a3d2b");
    drawLitWindow(ctx, cx - u * 0.44, cy + u * 0.02, u * 0.24, u * 0.26, o.lit);
    drawLitWindow(ctx, cx + u * 0.2, cy + u * 0.02, u * 0.24, u * 0.26, !o.lit);
    fillRect(ctx, cx + u * 0.3, cy - u * 0.62, u * 0.16, u * 0.34, "#8a8f98");
  },
  cabin(ctx, o, cx, cy, u) {
    fillRect(ctx, cx - u * 0.58, cy - u * 0.05, u * 1.16, u * 0.58, "#7a5230");
    for (let i = 0; i < 3; i++) strokeLine(ctx, cx - u * 0.58, cy + u * (0.1 + i * 0.16), cx + u * 0.58, cy + u * (0.1 + i * 0.16), "rgba(0,0,0,0.25)", 2);
    fillTriangle(ctx, cx - u * 0.72, cy - u * 0.03, cx + u * 0.72, cy - u * 0.03, cx, cy - u * 0.7, "#ffffff");
    fillRect(ctx, cx - u * 0.12, cy + u * 0.1, u * 0.24, u * 0.43, o.colour);
    drawLitWindow(ctx, cx + u * 0.24, cy + u * 0.06, u * 0.24, u * 0.26, o.lit);
  },
  building(ctx, o, cx, cy, u) {
    fillRect(ctx, cx - u * 0.42, cy - u * 0.95, u * 0.84, u * 1.48, o.colour);
    fillRect(ctx, cx - u * 0.48, cy - u * 1.02, u * 0.96, u * 0.1, o.accent);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++)
      drawLitWindow(ctx, cx - u * 0.32 + c * u * 0.26, cy - u * 0.82 + r * u * 0.32, u * 0.17, u * 0.2,
        ((r * 3 + c + (o.lit ? 0 : 1)) % 3) !== 0);
    fillRect(ctx, cx - u * 0.11, cy + u * 0.22, u * 0.22, u * 0.31, "#2c3550");
  },
  barn(ctx, o, cx, cy, u) {
    fillRect(ctx, cx - u * 0.6, cy - u * 0.18, u * 1.2, u * 0.7, o.colour);
    fillTriangle(ctx, cx - u * 0.7, cy - u * 0.16, cx + u * 0.7, cy - u * 0.16, cx, cy - u * 0.78, "#6e4a3a");
    fillRect(ctx, cx - u * 0.24, cy + u * 0.02, u * 0.48, u * 0.5, "#ffffff");
    strokeLine(ctx, cx - u * 0.24, cy + u * 0.02, cx + u * 0.24, cy + u * 0.52, o.colour, 3);
    strokeLine(ctx, cx + u * 0.24, cy + u * 0.02, cx - u * 0.24, cy + u * 0.52, o.colour, 3);
    drawLitWindow(ctx, cx - u * 0.13, cy - u * 0.42, u * 0.26, u * 0.24, o.lit);
  },
  stall(ctx, o, cx, cy, u) {
    fillRect(ctx, cx - u * 0.55, cy + u * 0.05, u * 1.1, u * 0.48, "#8a5a3a");
    strokeLine(ctx, cx - u * 0.5, cy + u * 0.05, cx - u * 0.5, cy - u * 0.42, "#5a3d2b", 4);
    strokeLine(ctx, cx + u * 0.5, cy + u * 0.05, cx + u * 0.5, cy - u * 0.42, "#5a3d2b", 4);
    for (let i = 0; i < 5; i++)
      fillRect(ctx, cx - u * 0.68 + i * u * 0.275, cy - u * 0.62, u * 0.275, u * 0.24,
        (i + (o.stripes ? 1 : 0)) % 2 ? o.colour : "#fff7e8");
    for (let i = 0; i < 4; i++) fillCircle(ctx, cx - u * 0.36 + i * u * 0.24, cy - u * 0.02, u * 0.1, i % 2 ? o.accent : "#e85454");
    drawLitWindow(ctx, cx - u * 0.14, cy + u * 0.16, u * 0.28, u * 0.24, o.lit);
  },
  pagoda(ctx, o, cx, cy, u) {
    for (let tier = 0; tier < 3; tier++) {
      const w = u * (1.05 - tier * 0.26), y = cy + u * 0.5 - tier * u * 0.42;
      fillRect(ctx, cx - w * 0.36, y - u * 0.34, w * 0.72, u * 0.34, tier % 2 ? o.accent : "#f2e4c8");
      fillTriangle(ctx, cx - w * 0.62, y - u * 0.32, cx + w * 0.62, y - u * 0.32, cx, y - u * 0.62, o.colour);
      drawLitWindow(ctx, cx - u * 0.09, y - u * 0.27, u * 0.18, u * 0.2, o.lit !== (tier === 1));
    }
    strokeLine(ctx, cx, cy - u * 0.92, cx, cy - u * 1.12, "#ffd166", 3);
    fillCircle(ctx, cx, cy - u * 1.16, u * 0.07, "#ffd166");
  },
  lighthouse(ctx, o, cx, cy, u) {
    for (let i = 0; i < 4; i++) {
      const wTop = u * (0.34 - i * 0.045), wBot = u * (0.385 - i * 0.045), y = cy + u * 0.52 - i * u * 0.34;
      ctx.fillStyle = (i + (o.stripes ? 1 : 0)) % 2 ? o.colour : "#fff7e8";
      ctx.beginPath();
      ctx.moveTo(cx - wBot, y); ctx.lineTo(cx + wBot, y);
      ctx.lineTo(cx + wTop, y - u * 0.34); ctx.lineTo(cx - wTop, y - u * 0.34);
      ctx.closePath(); ctx.fill();
    }
    fillRect(ctx, cx - u * 0.2, cy - u * 1.06, u * 0.4, u * 0.24, o.lit ? "#ffd166" : "#33415e");
    fillTriangle(ctx, cx - u * 0.3, cy - u * 1.04, cx + u * 0.3, cy - u * 1.04, cx, cy - u * 1.34, "#33415e");
    if (o.lit) {
      ctx.fillStyle = "rgba(255,209,102,0.28)";
      ctx.beginPath(); ctx.moveTo(cx, cy - u * 0.94);
      ctx.lineTo(cx + u * 1.5, cy - u * 1.3); ctx.lineTo(cx + u * 1.5, cy - u * 0.55);
      ctx.closePath(); ctx.fill();
    }
  },
  tower(ctx, o, cx, cy, u) { OBJECT_PAINTERS.lighthouse(ctx, o, cx, cy, u); },
  windmill(ctx, o, cx, cy, u) {
    fillTriangle(ctx, cx - u * 0.34, cy + u * 0.52, cx + u * 0.34, cy + u * 0.52, cx, cy - u * 0.55, "#f2e4c8");
    for (let i = 0; i < 4; i++) {
      const a = (Math.PI / 2) * i + (o.stripes ? 0.5 : 0.15);
      strokeLine(ctx, cx, cy - u * 0.5, cx + Math.cos(a) * u * 0.62, cy - u * 0.5 + Math.sin(a) * u * 0.62, o.colour, u * 0.13);
    }
    fillCircle(ctx, cx, cy - u * 0.5, u * 0.1, o.accent);
    fillRect(ctx, cx - u * 0.11, cy + u * 0.14, u * 0.22, u * 0.38, "#5a3d2b");
  },
  ruin(ctx, o, cx, cy, u) {
    fillRect(ctx, cx - u * 0.62, cy + u * 0.34, u * 1.24, u * 0.18, "#9a958a");
    [-0.45, -0.15, 0.15, 0.45].forEach((dx, i) => {
      const h = u * (i === 2 ? 0.55 : 0.95);
      fillRect(ctx, cx + dx * u - u * 0.09, cy + u * 0.36 - h, u * 0.18, h, i % 2 ? "#b5afa2" : "#a39c8e");
    });
    fillRect(ctx, cx - u * 0.62, cy - u * 0.72, u * 0.85, u * 0.15, "#8f897c");
    fillCircle(ctx, cx + u * 0.42, cy - u * 0.45, u * 0.14, o.colour);
  },
  bookshelf(ctx, o, cx, cy, u) {
    fillRect(ctx, cx - u * 0.55, cy - u * 0.75, u * 1.1, u * 1.3, "#5a3d2b");
    for (let shelf = 0; shelf < 3; shelf++) {
      const y = cy - u * 0.62 + shelf * u * 0.42;
      for (let i = 0; i < 6; i++)
        fillRect(ctx, cx - u * 0.46 + i * u * 0.155, y, u * 0.12, u * 0.32,
          OBJECT_PALETTES[(i + shelf * 3 + o.variant) % OBJECT_PALETTES.length][0]);
      fillRect(ctx, cx - u * 0.52, y + u * 0.33, u * 1.04, u * 0.05, "#3d281a");
    }
  },
  tree(ctx, o, cx, cy, u) {
    fillRect(ctx, cx - u * 0.07, cy + u * 0.02, u * 0.14, u * 0.5, "#6e4a2f");
    fillCircle(ctx, cx, cy - u * 0.38, u * 0.44, o.colour);
    fillCircle(ctx, cx - u * 0.34, cy - u * 0.12, u * 0.3, o.colour);
    fillCircle(ctx, cx + u * 0.34, cy - u * 0.12, u * 0.3, o.colour);
    for (let i = 0; i < 5; i++)
      fillCircle(ctx, cx + Math.cos(i * 2.4 + o.variant) * u * 0.32, cy - u * 0.3 + Math.sin(i * 2.4) * u * 0.26, u * 0.07, o.accent);
  },
  pine(ctx, o, cx, cy, u) {
    fillRect(ctx, cx - u * 0.06, cy + u * 0.3, u * 0.12, u * 0.24, "#5a3d2b");
    for (let i = 0; i < 3; i++) {
      const w = u * (0.62 - i * 0.15), y = cy + u * 0.36 - i * u * 0.34;
      fillTriangle(ctx, cx - w, y, cx + w, y, cx, y - u * 0.52, i % 2 ? o.accent : o.colour);
    }
    fillCircle(ctx, cx, cy - u * 0.92, u * 0.07, "#ffd166");
  },
  palm(ctx, o, cx, cy, u) {
    ctx.strokeStyle = "#8a5a3a"; ctx.lineWidth = u * 0.13; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(cx, cy + u * 0.52);
    ctx.quadraticCurveTo(cx + u * 0.12, cy, cx + u * 0.3, cy - u * 0.42); ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI * 0.95 + i * 0.5;
      ctx.strokeStyle = o.colour; ctx.lineWidth = u * 0.09;
      ctx.beginPath(); ctx.moveTo(cx + u * 0.3, cy - u * 0.42);
      ctx.quadraticCurveTo(cx + u * 0.3 + Math.cos(a) * u * 0.45, cy - u * 0.42 + Math.sin(a) * u * 0.4,
        cx + u * 0.3 + Math.cos(a) * u * 0.72, cy - u * 0.42 + Math.sin(a) * u * 0.55 + u * 0.18);
      ctx.stroke();
    }
    fillCircle(ctx, cx + u * 0.22, cy - u * 0.34, u * 0.09, "#6e4a2f");
    fillCircle(ctx, cx + u * 0.38, cy - u * 0.32, u * 0.09, "#6e4a2f");
  },
  flower(ctx, o, cx, cy, u) {
    strokeLine(ctx, cx, cy + u * 0.5, cx, cy - u * 0.05, "#3f8a4d", u * 0.09);
    fillCircle(ctx, cx - u * 0.16, cy + u * 0.24, u * 0.13, "#57ab63");
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i + (o.stripes ? 0.3 : 0);
      fillCircle(ctx, cx + Math.cos(a) * u * 0.24, cy - u * 0.18 + Math.sin(a) * u * 0.24, u * 0.17, o.colour);
    }
    fillCircle(ctx, cx, cy - u * 0.18, u * 0.15, o.accent);
  },
  sunflower(ctx, o, cx, cy, u) {
    strokeLine(ctx, cx, cy + u * 0.55, cx, cy - u * 0.1, "#3f8a4d", u * 0.1);
    fillCircle(ctx, cx + u * 0.2, cy + u * 0.28, u * 0.16, "#57ab63");
    for (let i = 0; i < 10; i++) {
      const a = (Math.PI / 5) * i;
      fillCircle(ctx, cx + Math.cos(a) * u * 0.34, cy - u * 0.32 + Math.sin(a) * u * 0.34, u * 0.14, "#ffca3a");
    }
    fillCircle(ctx, cx, cy - u * 0.32, u * 0.27, o.colour);
    fillCircle(ctx, cx - u * 0.09, cy - u * 0.36, u * 0.045, "#fff7e8");
    fillCircle(ctx, cx + u * 0.09, cy - u * 0.36, u * 0.045, "#fff7e8");
  },
  mushroom(ctx, o, cx, cy, u) {
    fillRect(ctx, cx - u * 0.14, cy - u * 0.02, u * 0.28, u * 0.42, "#f2e4c8");
    ctx.fillStyle = o.colour; ctx.beginPath();
    ctx.arc(cx, cy, u * 0.5, Math.PI, 0); ctx.closePath(); ctx.fill();
    [[-0.24, -0.24], [0.05, -0.36], [0.28, -0.16]].forEach(([dx, dy]) =>
      fillCircle(ctx, cx + dx * u, cy + dy * u, u * 0.09, "#fff7e8"));
  },
  cactus(ctx, o, cx, cy, u) {
    ctx.fillStyle = o.colour;
    ctx.beginPath(); ctx.roundRect(cx - u * 0.16, cy - u * 0.62, u * 0.32, u * 1.14, u * 0.16); ctx.fill();
    ctx.beginPath(); ctx.roundRect(cx - u * 0.48, cy - u * 0.34, u * 0.2, u * 0.5, u * 0.1); ctx.fill();
    ctx.beginPath(); ctx.roundRect(cx + u * 0.28, cy - u * 0.48, u * 0.2, u * 0.62, u * 0.1); ctx.fill();
    fillCircle(ctx, cx, cy - u * 0.68, u * 0.12, o.accent);
  },
  coral(ctx, o, cx, cy, u) {
    ctx.strokeStyle = o.colour; ctx.lineCap = "round";
    [[0, -0.72, 0.15], [-0.3, -0.45, 0.12], [0.32, -0.52, 0.12], [-0.14, -0.6, 0.1], [0.16, -0.66, 0.1]]
      .forEach(([dx, dy, w]) => strokeLine(ctx, cx, cy + u * 0.5, cx + dx * u, cy + dy * u, o.colour, u * w));
    [[0, -0.72], [-0.3, -0.45], [0.32, -0.52]].forEach(([dx, dy]) =>
      fillCircle(ctx, cx + dx * u, cy + dy * u, u * 0.1, o.accent));
  },
  seaweed(ctx, o, cx, cy, u) {
    for (let i = -1; i <= 1; i++) {
      ctx.strokeStyle = i === 0 ? o.colour : o.accent; ctx.lineWidth = u * 0.11; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(cx + i * u * 0.22, cy + u * 0.52);
      ctx.bezierCurveTo(cx + i * u * 0.22 - u * 0.2, cy + u * 0.1, cx + i * u * 0.22 + u * 0.2, cy - u * 0.2,
        cx + i * u * 0.22, cy - u * 0.62);
      ctx.stroke();
    }
  },
  plant(ctx, o, cx, cy, u) {
    fillTriangle(ctx, cx - u * 0.3, cy + u * 0.12, cx + u * 0.3, cy + u * 0.12, cx + u * 0.2, cy + u * 0.52, o.accent);
    fillTriangle(ctx, cx - u * 0.3, cy + u * 0.12, cx - u * 0.2, cy + u * 0.52, cx + u * 0.2, cy + u * 0.52, o.accent);
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i - 2) * 0.45;
      strokeLine(ctx, cx, cy + u * 0.14, cx + Math.cos(a) * u * 0.55, cy + u * 0.14 + Math.sin(a) * u * 0.6, o.colour, u * 0.1);
      fillCircle(ctx, cx + Math.cos(a) * u * 0.58, cy + u * 0.14 + Math.sin(a) * u * 0.63, u * 0.11, o.colour);
    }
  },
  rock(ctx, o, cx, cy, u) {
    ctx.fillStyle = "#8f97a3"; ctx.beginPath();
    ctx.moveTo(cx - u * 0.58, cy + u * 0.42); ctx.lineTo(cx - u * 0.36, cy - u * 0.3);
    ctx.lineTo(cx + u * 0.05, cy - u * 0.5); ctx.lineTo(cx + u * 0.48, cy - u * 0.18);
    ctx.lineTo(cx + u * 0.58, cy + u * 0.42); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.25)"; ctx.beginPath();
    ctx.moveTo(cx - u * 0.36, cy - u * 0.3); ctx.lineTo(cx + u * 0.05, cy - u * 0.5);
    ctx.lineTo(cx + u * 0.1, cy + u * 0.42); ctx.lineTo(cx - u * 0.2, cy + u * 0.42);
    ctx.closePath(); ctx.fill();
    fillCircle(ctx, cx + u * 0.3, cy - u * 0.32, u * 0.09, o.colour);
  },
  stone(ctx, o, cx, cy, u) { OBJECT_PAINTERS.rock(ctx, o, cx, cy, u * 0.8); },
  haystack(ctx, o, cx, cy, u) {
    ctx.fillStyle = "#e0bc63"; ctx.beginPath();
    ctx.arc(cx, cy + u * 0.5, u * 0.58, Math.PI, 0); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 4; i++)
      strokeLine(ctx, cx - u * 0.45 + i * u * 0.3, cy + u * 0.42, cx - u * 0.2 + i * u * 0.16, cy - u * 0.02, "#c9a24d", 2.5);
    fillCircle(ctx, cx, cy - u * 0.12, u * 0.09, o.colour);
  },
  pumpkin(ctx, o, cx, cy, u) {
    fillCircle(ctx, cx, cy + u * 0.08, u * 0.44, o.colour);
    ctx.strokeStyle = "rgba(0,0,0,0.22)"; ctx.lineWidth = 2.5;
    [-0.24, 0, 0.24].forEach((dx) => {
      ctx.beginPath(); ctx.ellipse(cx + dx * u, cy + u * 0.08, u * 0.2, u * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
    });
    fillRect(ctx, cx - u * 0.06, cy - u * 0.52, u * 0.12, u * 0.2, "#3f8a4d");
  },
};

/* Animals, vehicles, props and sky objects. Flip state mirrors the whole
   drawing, which is how "the cat turned around" differences are made. */
Object.assign(OBJECT_PAINTERS, {
  cat(ctx, o, cx, cy, u) {
    ctx.fillStyle = o.colour;
    ctx.beginPath(); ctx.ellipse(cx, cy + u * 0.22, u * 0.42, u * 0.3, 0, 0, Math.PI * 2); ctx.fill();
    fillCircle(ctx, cx + u * 0.34, cy - u * 0.14, u * 0.27, o.colour);
    fillTriangle(ctx, cx + u * 0.14, cy - u * 0.34, cx + u * 0.26, cy - u * 0.6, cx + u * 0.34, cy - u * 0.36, o.colour);
    fillTriangle(ctx, cx + u * 0.4, cy - u * 0.38, cx + u * 0.56, cy - u * 0.58, cx + u * 0.58, cy - u * 0.3, o.colour);
    ctx.strokeStyle = o.colour; ctx.lineWidth = u * 0.11; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(cx - u * 0.4, cy + u * 0.3);
    ctx.quadraticCurveTo(cx - u * 0.72, cy + u * 0.1, cx - u * 0.62, cy - u * 0.34); ctx.stroke();
    fillCircle(ctx, cx + u * 0.44, cy - u * 0.16, u * 0.045, "#1c1c28");
    fillCircle(ctx, cx + u * 0.58, cy - u * 0.06, u * 0.05, o.accent);
    if (o.stripes) for (let i = 0; i < 3; i++)
      strokeLine(ctx, cx - u * 0.2 + i * u * 0.18, cy - u * 0.02, cx - u * 0.24 + i * u * 0.18, cy + u * 0.2, o.accent, u * 0.07);
  },
  bird(ctx, o, cx, cy, u) {
    ctx.fillStyle = o.colour;
    ctx.beginPath(); ctx.ellipse(cx, cy, u * 0.42, u * 0.3, -0.25, 0, Math.PI * 2); ctx.fill();
    fillCircle(ctx, cx + u * 0.36, cy - u * 0.24, u * 0.21, o.colour);
    fillTriangle(ctx, cx + u * 0.54, cy - u * 0.26, cx + u * 0.78, cy - u * 0.16, cx + u * 0.52, cy - u * 0.08, "#ffb340");
    ctx.fillStyle = o.accent;
    ctx.beginPath(); ctx.ellipse(cx - u * 0.05, cy - u * 0.02, u * 0.28, u * 0.16, -0.5, 0, Math.PI * 2); ctx.fill();
    fillTriangle(ctx, cx - u * 0.38, cy + u * 0.05, cx - u * 0.72, cy - u * 0.14, cx - u * 0.66, cy + u * 0.26, o.accent);
    fillCircle(ctx, cx + u * 0.42, cy - u * 0.28, u * 0.045, "#1c1c28");
  },
  seagull(ctx, o, cx, cy, u) {
    const gull = Object.assign({}, o, { colour: "#ffffff", accent: "#c8d4e0" });
    OBJECT_PAINTERS.bird(ctx, gull, cx, cy, u);
    fillCircle(ctx, cx - u * 0.05, cy - u * 0.02, u * 0.09, o.colour);
  },
  parrot(ctx, o, cx, cy, u) {
    OBJECT_PAINTERS.bird(ctx, o, cx, cy, u);
    fillTriangle(ctx, cx + u * 0.3, cy - u * 0.42, cx + u * 0.48, cy - u * 0.72, cx + u * 0.52, cy - u * 0.4, o.accent);
    strokeLine(ctx, cx - u * 0.55, cy + u * 0.2, cx - u * 0.8, cy + u * 0.66, o.colour, u * 0.1);
  },
  fish(ctx, o, cx, cy, u) {
    ctx.fillStyle = o.colour;
    ctx.beginPath(); ctx.ellipse(cx, cy, u * 0.52, u * 0.3, 0, 0, Math.PI * 2); ctx.fill();
    fillTriangle(ctx, cx - u * 0.46, cy, cx - u * 0.82, cy - u * 0.34, cx - u * 0.82, cy + u * 0.34, o.accent);
    fillTriangle(ctx, cx - u * 0.05, cy - u * 0.26, cx + u * 0.22, cy - u * 0.52, cx + u * 0.3, cy - u * 0.2, o.accent);
    if (o.stripes) for (let i = 0; i < 3; i++)
      strokeLine(ctx, cx - u * 0.2 + i * u * 0.22, cy - u * 0.26, cx - u * 0.26 + i * u * 0.22, cy + u * 0.26, o.accent, u * 0.1);
    fillCircle(ctx, cx + u * 0.32, cy - u * 0.07, u * 0.06, "#ffffff");
    fillCircle(ctx, cx + u * 0.34, cy - u * 0.07, u * 0.032, "#1c1c28");
  },
  turtle(ctx, o, cx, cy, u) {
    ctx.fillStyle = o.colour;
    ctx.beginPath(); ctx.arc(cx, cy + u * 0.2, u * 0.5, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = o.accent; ctx.lineWidth = 2.5;
    [-0.28, 0, 0.28].forEach((dx) => {
      ctx.beginPath(); ctx.arc(cx + dx * u, cy + u * 0.18, u * 0.17, Math.PI, 0); ctx.stroke();
    });
    fillCircle(ctx, cx + u * 0.58, cy + u * 0.08, u * 0.17, "#7dc98a");
    fillCircle(ctx, cx + u * 0.64, cy + u * 0.03, u * 0.035, "#1c1c28");
    fillCircle(ctx, cx - u * 0.34, cy + u * 0.3, u * 0.12, "#7dc98a");
    fillCircle(ctx, cx + u * 0.3, cy + u * 0.3, u * 0.12, "#7dc98a");
  },
  crab(ctx, o, cx, cy, u) {
    ctx.fillStyle = o.colour;
    ctx.beginPath(); ctx.ellipse(cx, cy + u * 0.1, u * 0.42, u * 0.28, 0, 0, Math.PI * 2); ctx.fill();
    fillCircle(ctx, cx - u * 0.56, cy - u * 0.22, u * 0.2, o.colour);
    fillCircle(ctx, cx + u * 0.56, cy - u * 0.22, u * 0.2, o.colour);
    fillCircle(ctx, cx - u * 0.62, cy - u * 0.3, u * 0.1, o.accent);
    fillCircle(ctx, cx + u * 0.62, cy - u * 0.3, u * 0.1, o.accent);
    for (let i = 0; i < 3; i++) {
      strokeLine(ctx, cx - u * 0.36, cy + u * (0.2 + i * 0.1), cx - u * 0.68, cy + u * (0.34 + i * 0.12), o.colour, u * 0.07);
      strokeLine(ctx, cx + u * 0.36, cy + u * (0.2 + i * 0.1), cx + u * 0.68, cy + u * (0.34 + i * 0.12), o.colour, u * 0.07);
    }
    fillCircle(ctx, cx - u * 0.13, cy - u * 0.16, u * 0.055, "#ffffff");
    fillCircle(ctx, cx + u * 0.13, cy - u * 0.16, u * 0.055, "#ffffff");
  },
  jellyfish(ctx, o, cx, cy, u) {
    ctx.fillStyle = o.colour; ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.arc(cx, cy - u * 0.05, u * 0.42, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
    for (let i = -2; i <= 2; i++) {
      ctx.strokeStyle = o.accent; ctx.lineWidth = u * 0.07; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(cx + i * u * 0.17, cy - u * 0.02);
      ctx.bezierCurveTo(cx + i * u * 0.17 - u * 0.12, cy + u * 0.24, cx + i * u * 0.17 + u * 0.12, cy + u * 0.4,
        cx + i * u * 0.17, cy + u * 0.62);
      ctx.stroke();
    }
    fillCircle(ctx, cx - u * 0.14, cy - u * 0.24, u * 0.045, "#1c1c28");
    fillCircle(ctx, cx + u * 0.14, cy - u * 0.24, u * 0.045, "#1c1c28");
  },
  butterfly(ctx, o, cx, cy, u) {
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => {
      ctx.fillStyle = sy < 0 ? o.colour : o.accent;
      ctx.beginPath();
      ctx.ellipse(cx + sx * u * 0.3, cy + sy * u * 0.2, u * 0.3, u * 0.2, sx * sy * 0.6, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = "#33334a";
    ctx.beginPath(); ctx.ellipse(cx, cy, u * 0.09, u * 0.36, 0, 0, Math.PI * 2); ctx.fill();
    strokeLine(ctx, cx, cy - u * 0.32, cx - u * 0.24, cy - u * 0.58, "#33334a", 2.5);
    strokeLine(ctx, cx, cy - u * 0.32, cx + u * 0.24, cy - u * 0.58, "#33334a", 2.5);
  },
  cow(ctx, o, cx, cy, u) {
    fillRect(ctx, cx - u * 0.55, cy - u * 0.28, u * 1.05, u * 0.52, "#ffffff");
    fillCircle(ctx, cx - u * 0.2, cy - u * 0.05, u * 0.2, o.colour);
    fillCircle(ctx, cx + u * 0.22, cy + u * 0.08, u * 0.15, o.colour);
    fillRect(ctx, cx + u * 0.48, cy - u * 0.42, u * 0.34, u * 0.42, "#ffffff");
    fillRect(ctx, cx + u * 0.52, cy - u * 0.12, u * 0.28, u * 0.16, "#ffb3c1");
    [[-0.44], [-0.14], [0.24], [0.42]].forEach(([dx]) =>
      fillRect(ctx, cx + dx * u, cy + u * 0.22, u * 0.11, u * 0.3, "#e8e2d8"));
    fillCircle(ctx, cx + u * 0.66, cy - u * 0.3, u * 0.04, "#1c1c28");
    fillTriangle(ctx, cx + u * 0.5, cy - u * 0.42, cx + u * 0.36, cy - u * 0.6, cx + u * 0.58, cy - u * 0.5, "#e8d8b0");
  },
  pig(ctx, o, cx, cy, u) {
    ctx.fillStyle = "#ffb3c1";
    ctx.beginPath(); ctx.ellipse(cx, cy, u * 0.52, u * 0.36, 0, 0, Math.PI * 2); ctx.fill();
    fillCircle(ctx, cx + u * 0.48, cy - u * 0.06, u * 0.27, "#ffb3c1");
    fillCircle(ctx, cx + u * 0.68, cy, u * 0.13, "#ff8fab");
    fillCircle(ctx, cx + u * 0.64, cy, u * 0.03, "#8a4a5e");
    fillCircle(ctx, cx + u * 0.74, cy, u * 0.03, "#8a4a5e");
    fillTriangle(ctx, cx + u * 0.3, cy - u * 0.26, cx + u * 0.44, cy - u * 0.48, cx + u * 0.5, cy - u * 0.22, "#ff8fab");
    fillCircle(ctx, cx + u * 0.52, cy - u * 0.14, u * 0.04, "#1c1c28");
    fillCircle(ctx, cx - u * 0.1, cy - u * 0.12, u * 0.16, o.colour);
    [[-0.34], [0.3]].forEach(([dx]) => fillRect(ctx, cx + dx * u, cy + u * 0.3, u * 0.12, u * 0.22, "#ff8fab"));
  },
  chicken(ctx, o, cx, cy, u) {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.ellipse(cx, cy + u * 0.08, u * 0.4, u * 0.34, 0, 0, Math.PI * 2); ctx.fill();
    fillCircle(ctx, cx + u * 0.34, cy - u * 0.3, u * 0.2, "#ffffff");
    fillCircle(ctx, cx + u * 0.3, cy - u * 0.52, u * 0.1, o.colour);
    fillCircle(ctx, cx + u * 0.44, cy - u * 0.5, u * 0.09, o.colour);
    fillTriangle(ctx, cx + u * 0.52, cy - u * 0.32, cx + u * 0.74, cy - u * 0.24, cx + u * 0.5, cy - u * 0.16, "#ffb340");
    fillTriangle(ctx, cx - u * 0.36, cy, cx - u * 0.68, cy - u * 0.36, cx - u * 0.6, cy + u * 0.14, o.accent);
    fillCircle(ctx, cx + u * 0.4, cy - u * 0.33, u * 0.04, "#1c1c28");
    strokeLine(ctx, cx - u * 0.1, cy + u * 0.4, cx - u * 0.1, cy + u * 0.56, "#ffb340", 3);
    strokeLine(ctx, cx + u * 0.16, cy + u * 0.4, cx + u * 0.16, cy + u * 0.56, "#ffb340", 3);
  },
  goat(ctx, o, cx, cy, u) {
    ctx.fillStyle = "#e8e2d8";
    ctx.beginPath(); ctx.ellipse(cx, cy, u * 0.5, u * 0.32, 0, 0, Math.PI * 2); ctx.fill();
    fillRect(ctx, cx + u * 0.4, cy - u * 0.44, u * 0.3, u * 0.44, "#e8e2d8");
    strokeLine(ctx, cx + u * 0.46, cy - u * 0.44, cx + u * 0.3, cy - u * 0.72, "#b8a888", u * 0.08);
    strokeLine(ctx, cx + u * 0.62, cy - u * 0.44, cx + u * 0.52, cy - u * 0.74, "#b8a888", u * 0.08);
    fillCircle(ctx, cx + u * 0.6, cy - u * 0.3, u * 0.04, "#1c1c28");
    fillRect(ctx, cx + u * 0.48, cy - u * 0.02, u * 0.12, u * 0.24, o.colour);
    [[-0.38], [-0.1], [0.26], [0.44]].forEach(([dx]) =>
      fillRect(ctx, cx + dx * u, cy + u * 0.24, u * 0.1, u * 0.3, "#d8d0c0"));
  },
  deer(ctx, o, cx, cy, u) {
    ctx.fillStyle = "#b07a4f";
    ctx.beginPath(); ctx.ellipse(cx, cy, u * 0.52, u * 0.32, 0, 0, Math.PI * 2); ctx.fill();
    strokeLine(ctx, cx + u * 0.42, cy - u * 0.14, cx + u * 0.62, cy - u * 0.5, "#b07a4f", u * 0.2);
    fillCircle(ctx, cx + u * 0.68, cy - u * 0.56, u * 0.19, "#b07a4f");
    strokeLine(ctx, cx + u * 0.6, cy - u * 0.7, cx + u * 0.44, cy - u * 1.02, "#7a5230", u * 0.07);
    strokeLine(ctx, cx + u * 0.72, cy - u * 0.72, cx + u * 0.78, cy - u * 1.06, "#7a5230", u * 0.07);
    fillCircle(ctx, cx - u * 0.16, cy - u * 0.1, u * 0.09, "#ffffff");
    fillCircle(ctx, cx + u * 0.14, cy + u * 0.04, u * 0.08, "#ffffff");
    fillCircle(ctx, cx + u * 0.74, cy - u * 0.6, u * 0.04, "#1c1c28");
    [[-0.38], [0.36]].forEach(([dx]) => fillRect(ctx, cx + dx * u, cy + u * 0.22, u * 0.1, u * 0.34, "#9a6a42"));
    fillCircle(ctx, cx + u * 0.62, cy - u * 0.38, u * 0.09, o.colour);
  },
  camel(ctx, o, cx, cy, u) {
    ctx.fillStyle = "#d9a05b";
    ctx.beginPath(); ctx.ellipse(cx, cy, u * 0.56, u * 0.34, 0, 0, Math.PI * 2); ctx.fill();
    fillCircle(ctx, cx - u * 0.14, cy - u * 0.36, u * 0.24, "#d9a05b");
    fillRect(ctx, cx - u * 0.34, cy - u * 0.5, u * 0.42, u * 0.2, o.colour);
    strokeLine(ctx, cx + u * 0.48, cy - u * 0.16, cx + u * 0.72, cy - u * 0.62, "#d9a05b", u * 0.2);
    fillRect(ctx, cx + u * 0.62, cy - u * 0.78, u * 0.34, u * 0.2, "#d9a05b");
    fillCircle(ctx, cx + u * 0.78, cy - u * 0.7, u * 0.04, "#1c1c28");
    [[-0.42], [-0.16], [0.28], [0.48]].forEach(([dx]) =>
      fillRect(ctx, cx + dx * u, cy + u * 0.24, u * 0.11, u * 0.34, "#c78f4a"));
  },
  monkey(ctx, o, cx, cy, u) {
    fillCircle(ctx, cx, cy + u * 0.14, u * 0.36, "#8a5a3a");
    fillCircle(ctx, cx, cy - u * 0.34, u * 0.3, "#8a5a3a");
    fillCircle(ctx, cx, cy - u * 0.3, u * 0.21, "#e8c39a");
    fillCircle(ctx, cx - u * 0.32, cy - u * 0.36, u * 0.12, "#8a5a3a");
    fillCircle(ctx, cx + u * 0.32, cy - u * 0.36, u * 0.12, "#8a5a3a");
    fillCircle(ctx, cx - u * 0.09, cy - u * 0.36, u * 0.04, "#1c1c28");
    fillCircle(ctx, cx + u * 0.09, cy - u * 0.36, u * 0.04, "#1c1c28");
    ctx.strokeStyle = "#8a5a3a"; ctx.lineWidth = u * 0.09; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(cx + u * 0.34, cy + u * 0.3);
    ctx.quadraticCurveTo(cx + u * 0.78, cy + u * 0.2, cx + u * 0.7, cy - u * 0.3); ctx.stroke();
    fillCircle(ctx, cx, cy + u * 0.18, u * 0.2, "#e8c39a");
  },
  squirrel(ctx, o, cx, cy, u) {
    ctx.fillStyle = o.colour;
    ctx.beginPath(); ctx.ellipse(cx, cy + u * 0.16, u * 0.34, u * 0.38, 0, 0, Math.PI * 2); ctx.fill();
    fillCircle(ctx, cx + u * 0.16, cy - u * 0.34, u * 0.24, o.colour);
    fillTriangle(ctx, cx + u * 0.02, cy - u * 0.52, cx + u * 0.1, cy - u * 0.78, cx + u * 0.22, cy - u * 0.52, o.colour);
    ctx.strokeStyle = o.accent; ctx.lineWidth = u * 0.2; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(cx - u * 0.3, cy + u * 0.42);
    ctx.quadraticCurveTo(cx - u * 0.78, cy + u * 0.1, cx - u * 0.52, cy - u * 0.5); ctx.stroke();
    fillCircle(ctx, cx + u * 0.3, cy + u * 0.18, u * 0.13, "#8a5a3a");
    fillCircle(ctx, cx + u * 0.26, cy - u * 0.38, u * 0.04, "#1c1c28");
  },
  snake(ctx, o, cx, cy, u) {
    ctx.strokeStyle = o.colour; ctx.lineWidth = u * 0.2; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx - u * 0.62, cy + u * 0.34);
    ctx.bezierCurveTo(cx - u * 0.2, cy - u * 0.1, cx + u * 0.16, cy + u * 0.5, cx + u * 0.44, cy + u * 0.06);
    ctx.stroke();
    fillCircle(ctx, cx + u * 0.52, cy - u * 0.04, u * 0.17, o.colour);
    fillCircle(ctx, cx + u * 0.58, cy - u * 0.1, u * 0.04, "#1c1c28");
    strokeLine(ctx, cx + u * 0.68, cy, cx + u * 0.86, cy - u * 0.06, "#e85454", 2.5);
    if (o.stripes) [-0.4, -0.05, 0.28].forEach((dx) =>
      fillCircle(ctx, cx + dx * u, cy + u * 0.2, u * 0.08, o.accent));
  },
  boat(ctx, o, cx, cy, u) {
    ctx.fillStyle = o.colour; ctx.beginPath();
    ctx.moveTo(cx - u * 0.66, cy + u * 0.08); ctx.lineTo(cx + u * 0.66, cy + u * 0.08);
    ctx.lineTo(cx + u * 0.44, cy + u * 0.46); ctx.lineTo(cx - u * 0.44, cy + u * 0.46);
    ctx.closePath(); ctx.fill();
    strokeLine(ctx, cx, cy + u * 0.08, cx, cy - u * 0.78, "#6e4a2f", u * 0.08);
    fillTriangle(ctx, cx + u * 0.05, cy - u * 0.76, cx + u * 0.05, cy - u * 0.02, cx + u * 0.52, cy - u * 0.02, "#fff7e8");
    fillTriangle(ctx, cx - u * 0.05, cy - u * 0.66, cx - u * 0.05, cy - u * 0.02, cx - u * 0.4, cy - u * 0.02, o.accent);
    fillCircle(ctx, cx, cy - u * 0.84, u * 0.08, o.accent);
    drawLitWindow(ctx, cx - u * 0.14, cy + u * 0.16, u * 0.28, u * 0.2, o.lit);
  },
  train(ctx, o, cx, cy, u) {
    fillRect(ctx, cx - u * 0.62, cy - u * 0.3, u * 0.9, u * 0.52, o.colour);
    fillRect(ctx, cx + u * 0.28, cy - u * 0.62, u * 0.36, u * 0.84, o.accent);
    drawLitWindow(ctx, cx + u * 0.36, cy - u * 0.54, u * 0.2, u * 0.24, o.lit);
    fillRect(ctx, cx - u * 0.56, cy - u * 0.58, u * 0.18, u * 0.3, "#33334a");
    fillCircle(ctx, cx - u * 0.47, cy - u * 0.72, u * 0.13, "rgba(255,255,255,0.85)");
    fillCircle(ctx, cx - u * 0.36, cy - u * 0.9, u * 0.17, "rgba(255,255,255,0.7)");
    [-0.42, -0.05, 0.42].forEach((dx) => {
      fillCircle(ctx, cx + dx * u, cy + u * 0.32, u * 0.16, "#33334a");
      fillCircle(ctx, cx + dx * u, cy + u * 0.32, u * 0.07, "#c8d4e0");
    });
    if (o.stripes) fillRect(ctx, cx - u * 0.62, cy - u * 0.06, u * 0.9, u * 0.13, "#fff7e8");
  },
  bicycle(ctx, o, cx, cy, u) {
    [[-0.44], [0.44]].forEach(([dx]) => {
      ctx.strokeStyle = "#33334a"; ctx.lineWidth = u * 0.07;
      ctx.beginPath(); ctx.arc(cx + dx * u, cy + u * 0.3, u * 0.26, 0, Math.PI * 2); ctx.stroke();
    });
    strokeLine(ctx, cx - u * 0.44, cy + u * 0.3, cx - u * 0.06, cy - u * 0.22, o.colour, u * 0.08);
    strokeLine(ctx, cx - u * 0.06, cy - u * 0.22, cx + u * 0.34, cy - u * 0.18, o.colour, u * 0.08);
    strokeLine(ctx, cx + u * 0.34, cy - u * 0.18, cx + u * 0.44, cy + u * 0.3, o.colour, u * 0.08);
    strokeLine(ctx, cx - u * 0.06, cy - u * 0.22, cx + u * 0.08, cy + u * 0.3, o.colour, u * 0.08);
    strokeLine(ctx, cx + u * 0.08, cy + u * 0.3, cx - u * 0.44, cy + u * 0.3, o.colour, u * 0.08);
    strokeLine(ctx, cx - u * 0.2, cy - u * 0.3, cx + u * 0.06, cy - u * 0.3, "#33334a", u * 0.09);
    fillCircle(ctx, cx + u * 0.5, cy - u * 0.3, u * 0.1, o.accent);
  },
  sled(ctx, o, cx, cy, u) {
    fillRect(ctx, cx - u * 0.55, cy + u * 0.08, u * 1.1, u * 0.13, o.colour);
    strokeLine(ctx, cx - u * 0.62, cy + u * 0.42, cx + u * 0.62, cy + u * 0.42, "#8a5a3a", u * 0.08);
    ctx.strokeStyle = "#8a5a3a"; ctx.lineWidth = u * 0.08;
    ctx.beginPath(); ctx.arc(cx + u * 0.62, cy + u * 0.28, u * 0.15, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    [-0.4, 0, 0.4].forEach((dx) => strokeLine(ctx, cx + dx * u, cy + u * 0.2, cx + dx * u, cy + u * 0.42, "#8a5a3a", u * 0.07));
    fillCircle(ctx, cx - u * 0.2, cy - u * 0.16, u * 0.24, o.accent);
    fillCircle(ctx, cx + u * 0.24, cy - u * 0.1, u * 0.18, "#fff7e8");
  },
  rocket(ctx, o, cx, cy, u) {
    ctx.fillStyle = "#f2f4f8"; ctx.beginPath();
    ctx.moveTo(cx, cy - u * 0.85);
    ctx.quadraticCurveTo(cx + u * 0.34, cy - u * 0.3, cx + u * 0.3, cy + u * 0.3);
    ctx.lineTo(cx - u * 0.3, cy + u * 0.3);
    ctx.quadraticCurveTo(cx - u * 0.34, cy - u * 0.3, cx, cy - u * 0.85);
    ctx.fill();
    fillCircle(ctx, cx, cy - u * 0.28, u * 0.16, o.lit ? "#ffd166" : "#3d8bfd");
    ctx.strokeStyle = o.colour; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy - u * 0.28, u * 0.16, 0, Math.PI * 2); ctx.stroke();
    fillTriangle(ctx, cx - u * 0.28, cy + u * 0.05, cx - u * 0.58, cy + u * 0.48, cx - u * 0.24, cy + u * 0.42, o.colour);
    fillTriangle(ctx, cx + u * 0.28, cy + u * 0.05, cx + u * 0.58, cy + u * 0.48, cx + u * 0.24, cy + u * 0.42, o.colour);
    fillTriangle(ctx, cx - u * 0.16, cy + u * 0.34, cx + u * 0.16, cy + u * 0.34, cx, cy + u * 0.78, "#ffb340");
  },
  satellite(ctx, o, cx, cy, u) {
    fillRect(ctx, cx - u * 0.2, cy - u * 0.24, u * 0.4, u * 0.48, "#c8d4e0");
    fillRect(ctx, cx - u * 0.86, cy - u * 0.2, u * 0.56, u * 0.4, o.colour);
    fillRect(ctx, cx + u * 0.3, cy - u * 0.2, u * 0.56, u * 0.4, o.colour);
    for (let i = 1; i < 3; i++) {
      strokeLine(ctx, cx - u * 0.86 + i * u * 0.19, cy - u * 0.2, cx - u * 0.86 + i * u * 0.19, cy + u * 0.2, "rgba(255,255,255,0.5)", 2);
      strokeLine(ctx, cx + u * 0.3 + i * u * 0.19, cy - u * 0.2, cx + u * 0.3 + i * u * 0.19, cy + u * 0.2, "rgba(255,255,255,0.5)", 2);
    }
    fillCircle(ctx, cx, cy, u * 0.11, o.lit ? "#ffd166" : o.accent);
    strokeLine(ctx, cx, cy - u * 0.24, cx, cy - u * 0.52, "#c8d4e0", 3);
    fillCircle(ctx, cx, cy - u * 0.58, u * 0.07, "#ff6b6b");
  },
  astronaut(ctx, o, cx, cy, u) {
    fillCircle(ctx, cx, cy - u * 0.4, u * 0.34, "#f2f4f8");
    ctx.fillStyle = "#2a3560"; ctx.beginPath();
    ctx.ellipse(cx + u * 0.04, cy - u * 0.4, u * 0.22, u * 0.18, 0, 0, Math.PI * 2); ctx.fill();
    fillCircle(ctx, cx + u * 0.12, cy - u * 0.47, u * 0.06, "rgba(255,255,255,0.8)");
    ctx.fillStyle = "#f2f4f8";
    ctx.beginPath(); ctx.roundRect(cx - u * 0.3, cy - u * 0.08, u * 0.6, u * 0.58, u * 0.16); ctx.fill();
    fillRect(ctx, cx - u * 0.16, cy + u * 0.02, u * 0.32, u * 0.22, o.colour);
    strokeLine(ctx, cx - u * 0.3, cy + u * 0.05, cx - u * 0.58, cy + u * 0.34, "#f2f4f8", u * 0.17);
    strokeLine(ctx, cx + u * 0.3, cy + u * 0.05, cx + u * 0.56, cy - u * 0.24, "#f2f4f8", u * 0.17);
    fillCircle(ctx, cx + u * 0.58, cy - u * 0.3, u * 0.11, o.accent);
  },
});

/* Props, sky objects and the backdrop painter that layers sky, distant
   silhouettes, mid-ground and ground behind the object field. */
Object.assign(OBJECT_PAINTERS, {
  lantern(ctx, o, cx, cy, u) {
    strokeLine(ctx, cx, cy - u * 0.72, cx, cy - u * 0.42, "#5a3d2b", 3);
    if (o.lit) {
      const glow = ctx.createRadialGradient(cx, cy, u * 0.1, cx, cy, u * 0.95);
      glow.addColorStop(0, "rgba(255,209,102,0.5)"); glow.addColorStop(1, "rgba(255,209,102,0)");
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, u * 0.95, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = o.lit ? 1 : 0.55;
    ctx.fillStyle = o.colour;
    ctx.beginPath(); ctx.ellipse(cx, cy, u * 0.36, u * 0.44, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    if (o.lit) fillCircle(ctx, cx, cy, u * 0.13, "rgba(255,243,176,0.95)");
    ctx.strokeStyle = "rgba(0,0,0,0.25)"; ctx.lineWidth = 2;
    [-0.2, 0, 0.2].forEach((dx) => {
      ctx.beginPath(); ctx.ellipse(cx + dx * u, cy, u * 0.16, u * 0.43, 0, 0, Math.PI * 2); ctx.stroke();
    });
    fillRect(ctx, cx - u * 0.16, cy - u * 0.5, u * 0.32, u * 0.1, "#5a3d2b");
    fillRect(ctx, cx - u * 0.16, cy + u * 0.4, u * 0.32, u * 0.1, "#5a3d2b");
    strokeLine(ctx, cx, cy + u * 0.5, cx, cy + u * 0.72, o.accent, 3);
    fillCircle(ctx, cx, cy + u * 0.76, u * 0.06, o.accent);
  },
  candle(ctx, o, cx, cy, u) {
    fillRect(ctx, cx - u * 0.16, cy - u * 0.05, u * 0.32, u * 0.55, "#f2e4c8");
    if (o.stripes) fillRect(ctx, cx - u * 0.16, cy + u * 0.14, u * 0.32, u * 0.12, o.colour);
    if (o.lit) {
      ctx.fillStyle = "#ffb340"; ctx.beginPath();
      ctx.ellipse(cx, cy - u * 0.3, u * 0.13, u * 0.24, 0, 0, Math.PI * 2); ctx.fill();
      fillCircle(ctx, cx, cy - u * 0.24, u * 0.07, "#ffe8a8");
    } else {
      strokeLine(ctx, cx, cy - u * 0.05, cx + u * 0.06, cy - u * 0.3, "#666", 2.5);
    }
    fillRect(ctx, cx - u * 0.3, cy + u * 0.48, u * 0.6, u * 0.08, o.accent);
  },
  torch(ctx, o, cx, cy, u) {
    strokeLine(ctx, cx, cy + u * 0.55, cx, cy - u * 0.1, "#6e4a2f", u * 0.14);
    if (o.lit) {
      ctx.fillStyle = "#ff7a59"; ctx.beginPath();
      ctx.ellipse(cx, cy - u * 0.34, u * 0.22, u * 0.36, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffd166"; ctx.beginPath();
      ctx.ellipse(cx, cy - u * 0.26, u * 0.12, u * 0.22, 0, 0, Math.PI * 2); ctx.fill();
    }
    fillRect(ctx, cx - u * 0.14, cy - u * 0.14, u * 0.28, u * 0.16, o.colour);
  },
  signpost(ctx, o, cx, cy, u) {
    fillRect(ctx, cx - u * 0.05, cy - u * 0.55, u * 0.1, u * 1.1, "#6e4a2f");
    ctx.fillStyle = o.colour; ctx.beginPath();
    ctx.moveTo(cx - u * 0.78, cy - u * 0.6); ctx.lineTo(cx + u * 0.52, cy - u * 0.6);
    ctx.lineTo(cx + u * 0.8, cy - u * 0.4); ctx.lineTo(cx + u * 0.52, cy - u * 0.2);
    ctx.lineTo(cx - u * 0.78, cy - u * 0.2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#fff7e8"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = "700 " + Math.min(u * 0.3, (u * 1.3) / Math.max(3, (o.label || "GO").length * 0.62)) + "px system-ui, sans-serif";
    ctx.fillText(o.label || "GO", cx - u * 0.1, cy - u * 0.4);
    ctx.fillStyle = o.accent; ctx.beginPath();
    ctx.moveTo(cx + u * 0.5, cy - u * 0.1); ctx.lineTo(cx - u * 0.34, cy - u * 0.1);
    ctx.lineTo(cx - u * 0.56, cy + u * 0.06); ctx.lineTo(cx - u * 0.34, cy + u * 0.22);
    ctx.lineTo(cx + u * 0.5, cy + u * 0.22); ctx.closePath(); ctx.fill();
  },
  flag(ctx, o, cx, cy, u) {
    strokeLine(ctx, cx - u * 0.3, cy + u * 0.55, cx - u * 0.3, cy - u * 0.7, "#6e4a2f", u * 0.08);
    ctx.fillStyle = o.colour; ctx.beginPath();
    ctx.moveTo(cx - u * 0.3, cy - u * 0.7);
    ctx.quadraticCurveTo(cx + u * 0.2, cy - u * 0.82, cx + u * 0.62, cy - u * 0.6);
    ctx.quadraticCurveTo(cx + u * 0.2, cy - u * 0.42, cx - u * 0.3, cy - u * 0.34);
    ctx.closePath(); ctx.fill();
    if (o.stripes) fillCircle(ctx, cx + u * 0.08, cy - u * 0.55, u * 0.11, o.accent);
    fillCircle(ctx, cx - u * 0.3, cy - u * 0.76, u * 0.07, "#ffd166");
  },
  barrel(ctx, o, cx, cy, u) {
    ctx.fillStyle = o.colour; ctx.beginPath();
    ctx.ellipse(cx, cy, u * 0.38, u * 0.52, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.3)"; ctx.lineWidth = u * 0.07;
    [-0.3, 0, 0.3].forEach((dy) => {
      ctx.beginPath(); ctx.ellipse(cx, cy + dy * u, u * 0.38, u * 0.12, 0, 0, Math.PI); ctx.stroke();
    });
    ctx.fillStyle = o.accent; ctx.beginPath();
    ctx.ellipse(cx, cy - u * 0.5, u * 0.34, u * 0.1, 0, 0, Math.PI * 2); ctx.fill();
  },
  crate(ctx, o, cx, cy, u) {
    fillRect(ctx, cx - u * 0.44, cy - u * 0.4, u * 0.88, u * 0.88, "#c98f5f");
    ctx.strokeStyle = "#8a5a3a"; ctx.lineWidth = u * 0.08;
    ctx.strokeRect(cx - u * 0.44, cy - u * 0.4, u * 0.88, u * 0.88);
    strokeLine(ctx, cx - u * 0.44, cy - u * 0.4, cx + u * 0.44, cy + u * 0.48, "#8a5a3a", u * 0.07);
    strokeLine(ctx, cx + u * 0.44, cy - u * 0.4, cx - u * 0.44, cy + u * 0.48, "#8a5a3a", u * 0.07);
    fillCircle(ctx, cx, cy + u * 0.04, u * 0.13, o.colour);
  },
  jug(ctx, o, cx, cy, u) {
    ctx.fillStyle = o.colour; ctx.beginPath();
    ctx.moveTo(cx - u * 0.16, cy - u * 0.55); ctx.lineTo(cx + u * 0.16, cy - u * 0.55);
    ctx.quadraticCurveTo(cx + u * 0.48, cy - u * 0.1, cx + u * 0.36, cy + u * 0.4);
    ctx.lineTo(cx - u * 0.36, cy + u * 0.4);
    ctx.quadraticCurveTo(cx - u * 0.48, cy - u * 0.1, cx - u * 0.16, cy - u * 0.55);
    ctx.fill();
    if (o.stripes) fillRect(ctx, cx - u * 0.42, cy + u * 0.05, u * 0.84, u * 0.14, o.accent);
    ctx.strokeStyle = o.colour; ctx.lineWidth = u * 0.09;
    ctx.beginPath(); ctx.arc(cx + u * 0.42, cy - u * 0.28, u * 0.2, -Math.PI / 2, Math.PI / 2); ctx.stroke();
  },
  teapot(ctx, o, cx, cy, u) {
    ctx.fillStyle = o.colour; ctx.beginPath();
    ctx.ellipse(cx, cy + u * 0.12, u * 0.48, u * 0.36, 0, 0, Math.PI * 2); ctx.fill();
    fillTriangle(ctx, cx + u * 0.42, cy, cx + u * 0.78, cy - u * 0.34, cx + u * 0.5, cy + u * 0.22, o.colour);
    ctx.strokeStyle = o.colour; ctx.lineWidth = u * 0.1;
    ctx.beginPath(); ctx.arc(cx - u * 0.5, cy + u * 0.08, u * 0.22, Math.PI / 2, Math.PI * 1.5); ctx.stroke();
    fillRect(ctx, cx - u * 0.2, cy - u * 0.3, u * 0.4, u * 0.1, o.accent);
    fillCircle(ctx, cx, cy - u * 0.36, u * 0.09, o.accent);
    if (o.stripes) fillRect(ctx, cx - u * 0.46, cy + u * 0.16, u * 0.92, u * 0.12, o.accent);
  },
  umbrella(ctx, o, cx, cy, u) {
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = (i + (o.stripes ? 1 : 0)) % 2 ? o.colour : o.accent;
      ctx.beginPath(); ctx.moveTo(cx, cy - u * 0.55);
      ctx.arc(cx, cy - u * 0.05, u * 0.68, Math.PI + i * Math.PI / 4, Math.PI + (i + 1) * Math.PI / 4);
      ctx.closePath(); ctx.fill();
    }
    strokeLine(ctx, cx, cy - u * 0.55, cx, cy + u * 0.5, "#5a3d2b", u * 0.07);
    ctx.strokeStyle = "#5a3d2b"; ctx.lineWidth = u * 0.07;
    ctx.beginPath(); ctx.arc(cx + u * 0.14, cy + u * 0.5, u * 0.14, 0, Math.PI); ctx.stroke();
  },
  kite(ctx, o, cx, cy, u) {
    fillTriangle(ctx, cx, cy - u * 0.72, cx + u * 0.44, cy - u * 0.1, cx, cy + u * 0.42, o.colour);
    fillTriangle(ctx, cx, cy - u * 0.72, cx - u * 0.44, cy - u * 0.1, cx, cy + u * 0.42, o.accent);
    ctx.strokeStyle = "rgba(60,50,80,0.6)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx, cy + u * 0.42);
    ctx.quadraticCurveTo(cx - u * 0.3, cy + u * 0.8, cx + u * 0.1, cy + u * 1.05); ctx.stroke();
    [[-0.16, 0.66], [0.02, 0.9]].forEach(([dx, dy]) =>
      fillTriangle(ctx, cx + dx * u - u * 0.1, cy + dy * u, cx + dx * u + u * 0.1, cy + dy * u,
        cx + dx * u, cy + dy * u + u * 0.14, o.colour));
  },
  balloon(ctx, o, cx, cy, u) {
    ctx.fillStyle = o.colour; ctx.beginPath();
    ctx.ellipse(cx, cy - u * 0.28, u * 0.4, u * 0.5, 0, 0, Math.PI * 2); ctx.fill();
    if (o.stripes) {
      ctx.fillStyle = o.accent; ctx.beginPath();
      ctx.ellipse(cx, cy - u * 0.28, u * 0.16, u * 0.5, 0, 0, Math.PI * 2); ctx.fill();
    }
    fillCircle(ctx, cx - u * 0.15, cy - u * 0.48, u * 0.1, "rgba(255,255,255,0.55)");
    fillTriangle(ctx, cx - u * 0.08, cy + u * 0.2, cx + u * 0.08, cy + u * 0.2, cx, cy + u * 0.34, o.colour);
    ctx.strokeStyle = "rgba(60,50,80,0.6)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx, cy + u * 0.34);
    ctx.quadraticCurveTo(cx + u * 0.2, cy + u * 0.62, cx, cy + u * 0.92); ctx.stroke();
  },
  book(ctx, o, cx, cy, u) {
    fillRect(ctx, cx - u * 0.34, cy - u * 0.48, u * 0.68, u * 0.96, o.colour);
    fillRect(ctx, cx - u * 0.34, cy - u * 0.48, u * 0.12, u * 0.96, o.accent);
    fillRect(ctx, cx - u * 0.08, cy - u * 0.3, u * 0.3, u * 0.34, "#fff7e8");
    drawSignText(ctx, o.label || "A", cx + u * 0.07, cy - u * 0.13, u * 0.9, o.colour);
    fillRect(ctx, cx - u * 0.08, cy + u * 0.18, u * 0.3, u * 0.07, "#fff7e8");
    fillRect(ctx, cx - u * 0.08, cy + u * 0.32, u * 0.22, u * 0.07, "#fff7e8");
  },
  globe(ctx, o, cx, cy, u) {
    fillCircle(ctx, cx, cy - u * 0.18, u * 0.46, "#3d8bfd");
    fillCircle(ctx, cx - u * 0.16, cy - u * 0.3, u * 0.17, "#2fbf71");
    fillCircle(ctx, cx + u * 0.18, cy - u * 0.02, u * 0.14, "#2fbf71");
    fillCircle(ctx, cx - u * 0.05, cy + u * 0.1, u * 0.1, o.colour);
    ctx.strokeStyle = o.accent; ctx.lineWidth = u * 0.07;
    ctx.beginPath(); ctx.arc(cx, cy - u * 0.18, u * 0.54, Math.PI * 0.15, Math.PI * 1.15); ctx.stroke();
    strokeLine(ctx, cx, cy + u * 0.3, cx, cy + u * 0.46, "#6e4a2f", u * 0.09);
    fillRect(ctx, cx - u * 0.32, cy + u * 0.44, u * 0.64, u * 0.1, "#6e4a2f");
  },
  clock(ctx, o, cx, cy, u) {
    fillCircle(ctx, cx, cy, u * 0.52, "#fff7e8");
    ctx.strokeStyle = o.colour; ctx.lineWidth = u * 0.11;
    ctx.beginPath(); ctx.arc(cx, cy, u * 0.52, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2;
      fillCircle(ctx, cx + Math.cos(a) * u * 0.4, cy + Math.sin(a) * u * 0.4, u * 0.045, "#33334a");
    }
    const hourAngle = (o.variant % 12) / 12 * Math.PI * 2 - Math.PI / 2;
    strokeLine(ctx, cx, cy, cx + Math.cos(hourAngle) * u * 0.28, cy + Math.sin(hourAngle) * u * 0.28, "#33334a", u * 0.09);
    strokeLine(ctx, cx, cy, cx + u * 0.1, cy - u * 0.38, "#33334a", u * 0.07);
    fillCircle(ctx, cx, cy, u * 0.06, o.accent);
  },
  ladder(ctx, o, cx, cy, u) {
    strokeLine(ctx, cx - u * 0.24, cy - u * 0.75, cx - u * 0.34, cy + u * 0.55, o.colour, u * 0.09);
    strokeLine(ctx, cx + u * 0.24, cy - u * 0.75, cx + u * 0.14, cy + u * 0.55, o.colour, u * 0.09);
    for (let i = 0; i < 5; i++) {
      const y = cy - u * 0.58 + i * u * 0.27, inset = i * u * 0.025;
      strokeLine(ctx, cx - u * 0.26 - inset, y, cx + u * 0.22 - inset, y, o.accent, u * 0.07);
    }
  },
  scroll(ctx, o, cx, cy, u) {
    fillRect(ctx, cx - u * 0.4, cy - u * 0.5, u * 0.8, u * 1.0, "#f2e4c8");
    fillCircle(ctx, cx - u * 0.4, cy - u * 0.5, u * 0.1, o.colour);
    fillCircle(ctx, cx + u * 0.4, cy - u * 0.5, u * 0.1, o.colour);
    fillCircle(ctx, cx - u * 0.4, cy + u * 0.5, u * 0.1, o.colour);
    fillCircle(ctx, cx + u * 0.4, cy + u * 0.5, u * 0.1, o.colour);
    for (let i = 0; i < 4; i++)
      fillRect(ctx, cx - u * 0.28, cy - u * 0.32 + i * u * 0.2, u * (0.56 - (i % 2) * 0.16), u * 0.07, "#8a7a5e");
    fillCircle(ctx, cx + u * 0.2, cy + u * 0.34, u * 0.11, o.accent);
  },
  teddy(ctx, o, cx, cy, u) {
    fillCircle(ctx, cx - u * 0.3, cy - u * 0.52, u * 0.16, o.colour);
    fillCircle(ctx, cx + u * 0.3, cy - u * 0.52, u * 0.16, o.colour);
    fillCircle(ctx, cx, cy - u * 0.34, u * 0.34, o.colour);
    ctx.fillStyle = o.colour;
    ctx.beginPath(); ctx.ellipse(cx, cy + u * 0.24, u * 0.4, u * 0.36, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f2e4c8";
    ctx.beginPath(); ctx.ellipse(cx, cy + u * 0.28, u * 0.22, u * 0.24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx, cy - u * 0.24, u * 0.17, u * 0.13, 0, 0, Math.PI * 2); ctx.fill();
    fillCircle(ctx, cx - u * 0.12, cy - u * 0.42, u * 0.045, "#1c1c28");
    fillCircle(ctx, cx + u * 0.12, cy - u * 0.42, u * 0.045, "#1c1c28");
    fillCircle(ctx, cx, cy - u * 0.28, u * 0.06, "#5a3d2b");
    fillCircle(ctx, cx, cy + u * 0.02, u * 0.1, o.accent);
  },
  drum(ctx, o, cx, cy, u) {
    fillRect(ctx, cx - u * 0.46, cy - u * 0.3, u * 0.92, u * 0.68, o.colour);
    ctx.fillStyle = "#fff7e8"; ctx.beginPath();
    ctx.ellipse(cx, cy - u * 0.3, u * 0.46, u * 0.14, 0, 0, Math.PI * 2); ctx.fill();
    if (o.stripes) for (let i = 0; i < 4; i++)
      fillTriangle(ctx, cx - u * 0.46 + i * u * 0.24, cy + u * 0.38, cx - u * 0.34 + i * u * 0.24, cy - u * 0.16,
        cx - u * 0.22 + i * u * 0.24, cy + u * 0.38, o.accent);
    strokeLine(ctx, cx - u * 0.1, cy - u * 0.36, cx - u * 0.52, cy - u * 0.72, "#c98f5f", u * 0.08);
    strokeLine(ctx, cx + u * 0.14, cy - u * 0.36, cx + u * 0.56, cy - u * 0.68, "#c98f5f", u * 0.08);
    fillCircle(ctx, cx - u * 0.54, cy - u * 0.74, u * 0.08, o.accent);
    fillCircle(ctx, cx + u * 0.58, cy - u * 0.7, u * 0.08, o.accent);
  },
  treasure(ctx, o, cx, cy, u) {
    fillRect(ctx, cx - u * 0.52, cy - u * 0.05, u * 1.04, u * 0.52, "#7a5230");
    ctx.fillStyle = "#8a5f38"; ctx.beginPath();
    ctx.arc(cx, cy - u * 0.05, u * 0.52, Math.PI, 0); ctx.closePath(); ctx.fill();
    fillRect(ctx, cx - u * 0.09, cy - u * 0.55, u * 0.18, u * 1.02, "#ffd166");
    fillRect(ctx, cx - u * 0.14, cy - u * 0.12, u * 0.28, u * 0.3, o.lit ? "#ffe8a8" : "#c9a24d");
    fillCircle(ctx, cx, cy + u * 0.02, u * 0.06, "#5a3d2b");
    fillCircle(ctx, cx - u * 0.34, cy - u * 0.34, u * 0.09, o.colour);
    fillCircle(ctx, cx + u * 0.36, cy - u * 0.3, u * 0.09, o.accent);
  },
  shell(ctx, o, cx, cy, u) {
    ctx.fillStyle = o.colour; ctx.beginPath();
    ctx.arc(cx, cy + u * 0.28, u * 0.46, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = o.accent; ctx.lineWidth = 2.5;
    for (let i = -2; i <= 2; i++)
      strokeLine(ctx, cx, cy + u * 0.28, cx + i * u * 0.2, cy - u * 0.14 + Math.abs(i) * u * 0.07, o.accent, 2.5);
    fillCircle(ctx, cx, cy + u * 0.28, u * 0.1, o.accent);
  },
  starfish(ctx, o, cx, cy, u) {
    ctx.fillStyle = o.colour; ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? u * 0.22 : u * 0.52;
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fill();
    fillCircle(ctx, cx, cy, u * 0.09, o.accent);
    fillCircle(ctx, cx - u * 0.08, cy - u * 0.1, u * 0.04, "#1c1c28");
    fillCircle(ctx, cx + u * 0.08, cy - u * 0.1, u * 0.04, "#1c1c28");
  },
  bubble(ctx, o, cx, cy, u) {
    ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 2.5;
    [[0, 0, 0.34], [0.36, -0.42, 0.22], [-0.3, -0.62, 0.16]].forEach(([dx, dy, r]) => {
      ctx.beginPath(); ctx.arc(cx + dx * u, cy + dy * u, r * u, 0, Math.PI * 2); ctx.stroke();
      fillCircle(ctx, cx + (dx - r * 0.35) * u, cy + (dy - r * 0.35) * u, r * u * 0.28, "rgba(255,255,255,0.8)");
    });
  },
  buoy(ctx, o, cx, cy, u) {
    fillTriangle(ctx, cx - u * 0.36, cy + u * 0.3, cx + u * 0.36, cy + u * 0.3, cx, cy - u * 0.5, o.colour);
    if (o.stripes) fillRect(ctx, cx - u * 0.24, cy - u * 0.08, u * 0.48, u * 0.16, "#fff7e8");
    fillCircle(ctx, cx, cy - u * 0.58, u * 0.11, o.lit ? "#ffd166" : o.accent);
    ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(cx, cy + u * 0.4, u * 0.52, u * 0.12, 0, 0, Math.PI * 2); ctx.stroke();
  },
  bridge(ctx, o, cx, cy, u) {
    ctx.strokeStyle = o.colour; ctx.lineWidth = u * 0.16; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(cx, cy + u * 0.55, u * 0.78, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
    ctx.strokeStyle = o.accent; ctx.lineWidth = u * 0.07;
    ctx.beginPath(); ctx.arc(cx, cy + u * 0.55, u * 0.95, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    [-0.62, -0.32, 0, 0.32, 0.62].forEach((dx) => {
      const y = cy + u * 0.55 - Math.sqrt(Math.max(0, 0.78 * 0.78 - dx * dx)) * u;
      strokeLine(ctx, cx + dx * u, y - u * 0.14, cx + dx * u, y + u * 0.1, o.colour, u * 0.08);
      fillCircle(ctx, cx + dx * u, y - u * 0.2, u * 0.07, o.lit ? "#ffd166" : "#8a8f98");
    });
  },
  fence(ctx, o, cx, cy, u) {
    for (let i = 0; i < 4; i++) {
      const x = cx - u * 0.6 + i * u * 0.4;
      fillRect(ctx, x - u * 0.07, cy - u * 0.36, u * 0.14, u * 0.86, o.colour);
      fillTriangle(ctx, x - u * 0.09, cy - u * 0.34, x + u * 0.09, cy - u * 0.34, x, cy - u * 0.52, o.colour);
    }
    fillRect(ctx, cx - u * 0.72, cy - u * 0.2, u * 1.44, u * 0.11, o.accent);
    fillRect(ctx, cx - u * 0.72, cy + u * 0.18, u * 1.44, u * 0.11, o.accent);
  },
  bench(ctx, o, cx, cy, u) {
    fillRect(ctx, cx - u * 0.66, cy - u * 0.34, u * 1.32, u * 0.13, o.colour);
    fillRect(ctx, cx - u * 0.66, cy - u * 0.1, u * 1.32, u * 0.13, o.colour);
    fillRect(ctx, cx - u * 0.7, cy + u * 0.14, u * 1.4, u * 0.13, o.accent);
    [-0.52, 0.52].forEach((dx) => fillRect(ctx, cx + dx * u - u * 0.06, cy + u * 0.26, u * 0.12, u * 0.3, "#33334a"));
    fillCircle(ctx, cx + u * 0.3, cy - u * 0.02, u * 0.1, "#e85454");
  },
  tent(ctx, o, cx, cy, u) {
    fillTriangle(ctx, cx - u * 0.72, cy + u * 0.5, cx + u * 0.72, cy + u * 0.5, cx, cy - u * 0.62, o.colour);
    if (o.stripes) fillTriangle(ctx, cx - u * 0.3, cy + u * 0.5, cx + u * 0.3, cy + u * 0.5, cx, cy - u * 0.62, o.accent);
    fillTriangle(ctx, cx - u * 0.24, cy + u * 0.5, cx + u * 0.24, cy + u * 0.5, cx, cy - u * 0.08, "#3a2a3e");
    strokeLine(ctx, cx, cy - u * 0.62, cx, cy - u * 0.84, "#6e4a2f", 3);
    fillTriangle(ctx, cx, cy - u * 0.84, cx + u * 0.3, cy - u * 0.74, cx, cy - u * 0.64, o.accent);
  },
  snowman(ctx, o, cx, cy, u) {
    fillCircle(ctx, cx, cy + u * 0.26, u * 0.42, "#ffffff");
    fillCircle(ctx, cx, cy - u * 0.34, u * 0.3, "#ffffff");
    fillRect(ctx, cx - u * 0.34, cy - u * 0.62, u * 0.68, u * 0.09, o.colour);
    fillRect(ctx, cx - u * 0.22, cy - u * 0.94, u * 0.44, u * 0.34, o.colour);
    fillTriangle(ctx, cx + u * 0.08, cy - u * 0.34, cx + u * 0.52, cy - u * 0.26, cx + u * 0.08, cy - u * 0.22, "#f47b20");
    fillCircle(ctx, cx - u * 0.1, cy - u * 0.42, u * 0.04, "#1c1c28");
    fillCircle(ctx, cx + u * 0.12, cy - u * 0.42, u * 0.04, "#1c1c28");
    fillRect(ctx, cx - u * 0.26, cy - u * 0.12, u * 0.52, u * 0.14, o.accent);
    fillCircle(ctx, cx, cy + u * 0.18, u * 0.055, "#33334a");
    fillCircle(ctx, cx, cy + u * 0.38, u * 0.055, "#33334a");
    strokeLine(ctx, cx - u * 0.36, cy + u * 0.1, cx - u * 0.72, cy - u * 0.24, "#6e4a2f", u * 0.07);
    strokeLine(ctx, cx + u * 0.36, cy + u * 0.1, cx + u * 0.72, cy - u * 0.3, "#6e4a2f", u * 0.07);
  },
  antenna(ctx, o, cx, cy, u) {
    strokeLine(ctx, cx, cy + u * 0.55, cx, cy - u * 0.62, "#c8d4e0", u * 0.08);
    ctx.strokeStyle = "#c8d4e0"; ctx.lineWidth = u * 0.09;
    ctx.beginPath(); ctx.arc(cx, cy - u * 0.3, u * 0.42, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    fillCircle(ctx, cx, cy - u * 0.66, u * 0.09, o.lit ? "#ff6b6b" : o.colour);
    ctx.strokeStyle = o.accent; ctx.lineWidth = 2.5;
    [0.3, 0.52].forEach((r) => {
      ctx.beginPath(); ctx.arc(cx, cy - u * 0.66, u * r, -Math.PI * 0.35, Math.PI * 0.1); ctx.stroke();
    });
    fillRect(ctx, cx - u * 0.3, cy + u * 0.44, u * 0.6, u * 0.12, o.colour);
  },
  window(ctx, o, cx, cy, u) {
    fillRect(ctx, cx - u * 0.42, cy - u * 0.52, u * 0.84, u * 1.04, o.accent);
    drawLitWindow(ctx, cx - u * 0.32, cy - u * 0.42, u * 0.64, u * 0.84, o.lit);
    fillTriangle(ctx, cx - u * 0.5, cy - u * 0.52, cx + u * 0.5, cy - u * 0.52, cx, cy - u * 0.78, o.colour);
    fillCircle(ctx, cx - u * 0.2, cy + u * 0.56, u * 0.1, "#ef476f");
    fillCircle(ctx, cx + u * 0.05, cy + u * 0.58, u * 0.1, "#ffd166");
    fillCircle(ctx, cx + u * 0.28, cy + u * 0.56, u * 0.1, "#ef476f");
  },
  puddle(ctx, o, cx, cy, u) {
    ctx.fillStyle = o.colour; ctx.globalAlpha = 0.75;
    ctx.beginPath(); ctx.ellipse(cx, cy + u * 0.2, u * 0.66, u * 0.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 2.5;
    [-0.3, 0.05, 0.36].forEach((dx) => {
      ctx.beginPath(); ctx.ellipse(cx + dx * u, cy + u * 0.2, u * 0.16, u * 0.05, 0, 0, Math.PI * 2); ctx.stroke();
    });
    fillCircle(ctx, cx - u * 0.15, cy - u * 0.3, u * 0.07, o.accent);
    fillCircle(ctx, cx + u * 0.25, cy - u * 0.48, u * 0.06, o.accent);
  },
  cloud(ctx, o, cx, cy, u) {
    ctx.fillStyle = o.lit ? "#ffffff" : "#dfe6f0";
    [[-0.34, 0.08, 0.3], [0, -0.14, 0.42], [0.36, 0.06, 0.32], [0, 0.14, 0.38]].forEach(([dx, dy, r]) =>
      fillCircle(ctx, cx + dx * u, cy + dy * u, r * u, ctx.fillStyle));
    fillCircle(ctx, cx - u * 0.1, cy - u * 0.12, u * 0.05, "#8a97ad");
    fillCircle(ctx, cx + u * 0.14, cy - u * 0.12, u * 0.05, "#8a97ad");
  },
  star(ctx, o, cx, cy, u) {
    ctx.fillStyle = o.lit ? "#ffd166" : "#aab4cc";
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? u * 0.2 : u * 0.46;
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fill();
    if (o.lit) fillCircle(ctx, cx, cy, u * 0.09, "#fff3b0");
  },
  moon(ctx, o, cx, cy, u) {
    fillCircle(ctx, cx, cy, u * 0.48, "#f7e8b8");
    fillCircle(ctx, cx + u * 0.26, cy - u * 0.14, u * 0.4, o.colour);
    fillCircle(ctx, cx - u * 0.2, cy + u * 0.16, u * 0.08, "#e8d49a");
    fillCircle(ctx, cx - u * 0.3, cy - u * 0.2, u * 0.06, "#e8d49a");
  },
  sun(ctx, o, cx, cy, u) {
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + (o.stripes ? 0.2 : 0);
      strokeLine(ctx, cx + Math.cos(a) * u * 0.52, cy + Math.sin(a) * u * 0.52,
        cx + Math.cos(a) * u * 0.78, cy + Math.sin(a) * u * 0.78, "#ffb340", u * 0.1);
    }
    fillCircle(ctx, cx, cy, u * 0.46, "#ffd166");
    fillCircle(ctx, cx - u * 0.14, cy - u * 0.08, u * 0.05, "#8a5a1e");
    fillCircle(ctx, cx + u * 0.14, cy - u * 0.08, u * 0.05, "#8a5a1e");
    ctx.strokeStyle = "#8a5a1e"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(cx, cy + u * 0.05, u * 0.18, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  },
  planet(ctx, o, cx, cy, u) {
    fillCircle(ctx, cx, cy, u * 0.44, o.colour);
    fillCircle(ctx, cx - u * 0.15, cy - u * 0.12, u * 0.13, o.accent);
    fillCircle(ctx, cx + u * 0.18, cy + u * 0.16, u * 0.1, o.accent);
    ctx.strokeStyle = o.accent; ctx.lineWidth = u * 0.1;
    ctx.beginPath(); ctx.ellipse(cx, cy + u * 0.08, u * 0.78, u * 0.2, -0.28, 0, Math.PI * 2); ctx.stroke();
  },
  comet(ctx, o, cx, cy, u) {
    for (let i = 0; i < 3; i++)
      strokeLine(ctx, cx + u * 0.2, cy - u * 0.2, cx - u * (0.75 - i * 0.14), cy + u * (0.55 - i * 0.2),
        i === 1 ? o.accent : "rgba(168,216,255,0.75)", u * (0.13 - i * 0.03));
    fillCircle(ctx, cx + u * 0.28, cy - u * 0.28, u * 0.24, "#e8f6ff");
    fillCircle(ctx, cx + u * 0.28, cy - u * 0.28, u * 0.13, o.colour);
  },
  firework(ctx, o, cx, cy, u) {
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5 + (o.stripes ? 0.3 : 0);
      strokeLine(ctx, cx + Math.cos(a) * u * 0.18, cy + Math.sin(a) * u * 0.18,
        cx + Math.cos(a) * u * 0.62, cy + Math.sin(a) * u * 0.62, i % 2 ? o.colour : o.accent, u * 0.07);
      fillCircle(ctx, cx + Math.cos(a) * u * 0.68, cy + Math.sin(a) * u * 0.68, u * 0.06, i % 2 ? o.accent : o.colour);
    }
    fillCircle(ctx, cx, cy, u * 0.1, "#fff7e8");
  },
});

// Draw one object, honouring its flip state by mirroring around its centre.
function paintSceneObject(ctx, object, panelWidth, panelHeight) {
  const painter = OBJECT_PAINTERS[object.type] || OBJECT_PAINTERS.lantern;
  const cx = object.x * panelWidth;
  const cy = object.y * panelHeight;
  ctx.save();
  if (object.flip) {
    ctx.translate(cx, 0);
    ctx.scale(-1, 1);
    ctx.translate(-cx, 0);
  }
  if (!object.floating) paintShadow(ctx, cx, cy, object.size);
  painter(ctx, object, cx, cy, object.size);
  ctx.restore();
}

const FLOATING_TYPES = new Set([
  "cloud", "star", "moon", "sun", "planet", "comet", "firework", "bird",
  "seagull", "parrot", "kite", "balloon", "bubble", "satellite", "rocket",
  "astronaut",
]);

// Tall structures and water life live in the middle band; everything else
// stands on the ground. Band-aware placement keeps scenes coherent:
// stars in the sky, pagodas mid-frame, cats on the ground.
const MID_BAND_TYPES = new Set([
  "house", "cabin", "building", "barn", "stall", "pagoda", "lighthouse",
  "tower", "windmill", "ruin", "bookshelf", "tree", "pine", "palm",
  "bridge", "boat", "buoy", "fish", "jellyfish", "butterfly", "tent",
  "lantern", "signpost", "window", "antenna", "ladder", "fence",
]);

function preferredBandForType(type) {
  if (FLOATING_TYPES.has(type)) return 0;
  if (MID_BAND_TYPES.has(type)) return 1;
  return 2;
}

// --- Cohesive ground surfaces -------------------------------------------
// Each backdrop family gets a real surface the objects stand on: water
// with a light-reflection column, a cobbled plaza, plank flooring with
// a rug, dune shading, a winding meadow path, or a riveted deck. All of
// it is seeded, so both twins share the identical ground.

function paintWaterSurface(ctx, scene, width, height, horizon, rng) {
  // Shimmering reflection column under the sun/moon side of the panel.
  const columnX = width * 0.82;
  for (let i = 0; i < 42; i++) {
    const t = rng.float();
    const y = horizon + 8 + t * (height - horizon - 18);
    const spread = 14 + t * 66;
    const x = columnX + rng.range(-spread, spread);
    const len = 10 + rng.float() * (16 + t * 30);
    ctx.strokeStyle = "rgba(255,240,200," + (0.34 - t * 0.16).toFixed(3) + ")";
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(x - len / 2, y); ctx.lineTo(x + len / 2, y); ctx.stroke();
  }
  // Ripple arcs everywhere else, wider toward the viewer.
  for (let i = 0; i < 54; i++) {
    const t = rng.float();
    const x = rng.float() * width;
    const y = horizon + 6 + t * (height - horizon - 14);
    ctx.strokeStyle = "rgba(255,255,255," + (0.16 + t * 0.2).toFixed(3) + ")";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(x, y, 6 + t * 15 + rng.float() * 6, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  }
  // Foam lip where water meets the horizon.
  ctx.strokeStyle = "rgba(255,255,255,0.5)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 0; x <= width; x += 24) {
    const y = horizon + 5 + Math.sin(x * 0.05) * 2.4;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

function paintPlazaSurface(ctx, scene, width, height, horizon, rng) {
  // Cobble rows that grow toward the viewer (simple perspective), plus a
  // lighter central plaza ellipse the stalls and lanterns gather around.
  ctx.fillStyle = "rgba(255,255,255,0.07)";
  ctx.beginPath();
  ctx.ellipse(width / 2, horizon + (height - horizon) * 0.55, width * 0.36, (height - horizon) * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let row = 0; row < 7; row++) {
    const t = row / 6;
    const y = horizon + 10 + t * t * (height - horizon - 16);
    const step = 34 + t * 44;
    ctx.strokeStyle = "rgba(0,0,0," + (0.13 + t * 0.1).toFixed(3) + ")";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
    for (let x = (row % 2) * step * 0.5; x < width; x += step) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4 - t * 7, y + 9 + t * 13); ctx.stroke();
    }
  }
  // Warm pools of lamplight on the stones.
  for (let i = 0; i < 7; i++) {
    const x = (0.1 + i * 0.135) * width + rng.range(-14, 14);
    const y = horizon + (height - horizon) * rng.range(0.3, 0.85);
    const glow = ctx.createRadialGradient(x, y, 2, x, y, 52);
    glow.addColorStop(0, "rgba(255,190,90,0.20)");
    glow.addColorStop(1, "rgba(255,190,90,0)");
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.ellipse(x, y, 52, 20, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function paintFloorSurface(ctx, scene, width, height, horizon, rng) {
  // Wooden planks converging to the back wall, a woven rug in the middle.
  ctx.strokeStyle = "rgba(0,0,0,0.28)";
  ctx.lineWidth = 2;
  for (let i = -6; i <= 6; i++) {
    ctx.beginPath();
    ctx.moveTo(width / 2 + i * width * 0.045, horizon + 4);
    ctx.lineTo(width / 2 + i * width * 0.13, height);
    ctx.stroke();
  }
  for (let row = 0; row < 5; row++) {
    const t = row / 4;
    const y = horizon + 8 + t * t * (height - horizon - 12);
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
  }
  const rugY = horizon + (height - horizon) * 0.58;
  ctx.fillStyle = "rgba(160,60,70,0.5)";
  ctx.beginPath(); ctx.ellipse(width / 2, rugY, width * 0.3, (height - horizon) * 0.3, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(255,209,102,0.55)";
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(width / 2, rugY, width * 0.26, (height - horizon) * 0.25, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(width / 2, rugY, width * 0.17, (height - horizon) * 0.16, 0, 0, Math.PI * 2); ctx.stroke();
}

function paintMeadowSurface(ctx, scene, width, height, horizon, rng) {
  // Rolling light bands, then a winding path from the horizon to the
  // viewer's feet: the single strongest "this is one place" cue.
  for (let band = 0; band < 4; band++) {
    const t = band / 3;
    const y = horizon + 6 + t * (height - horizon);
    ctx.fillStyle = band % 2 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.07)";
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= width; x += 30) ctx.lineTo(x, y + Math.sin(x * 0.014 + band * 2.1) * 7);
    ctx.lineTo(width, height); ctx.lineTo(0, height);
    ctx.closePath(); ctx.fill();
  }
  const pathTopX = width * rng.range(0.4, 0.6);
  ctx.fillStyle = "rgba(240,220,180,0.34)";
  ctx.beginPath();
  ctx.moveTo(pathTopX - 13, horizon + 4);
  ctx.bezierCurveTo(width * 0.34, horizon + (height - horizon) * 0.4,
    width * 0.62, horizon + (height - horizon) * 0.66, width * 0.44, height);
  ctx.lineTo(width * 0.66, height);
  ctx.bezierCurveTo(width * 0.74, horizon + (height - horizon) * 0.62,
    width * 0.52, horizon + (height - horizon) * 0.38, pathTopX + 13, horizon + 4);
  ctx.closePath(); ctx.fill();
  // Grass tufts and tiny flowers, denser near the bottom edge.
  for (let i = 0; i < 90; i++) {
    const t = rng.float();
    const x = rng.float() * width;
    const y = horizon + 8 + t * (height - horizon - 12);
    const h = 4 + t * 9;
    ctx.strokeStyle = "rgba(0,0,0,0.18)";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x - 3, y - h);
    ctx.moveTo(x, y); ctx.lineTo(x + 3, y - h * 0.85);
    ctx.stroke();
    if (rng.chance(0.3)) fillCircle(ctx, x + 6, y - h, 2.1, "rgba(255,240,200,0.75)");
  }
}

function paintDuneSurface(ctx, scene, width, height, horizon, rng) {
  for (let band = 0; band < 4; band++) {
    const t = band / 3;
    const y = horizon + 4 + t * (height - horizon) * 0.92;
    ctx.fillStyle = band % 2 ? "rgba(255,255,255,0.13)" : "rgba(160,90,40,0.13)";
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= width; x += 26) {
      ctx.lineTo(x, y + Math.sin(x * 0.011 + band * 1.7) * (6 + t * 10));
    }
    ctx.lineTo(width, height); ctx.lineTo(0, height);
    ctx.closePath(); ctx.fill();
  }
  for (let i = 0; i < 46; i++) {
    const x = rng.float() * width;
    const y = horizon + 10 + rng.float() * (height - horizon - 18);
    ctx.strokeStyle = "rgba(150,90,45,0.3)";
    ctx.lineWidth = 1.7;
    ctx.beginPath(); ctx.arc(x, y, 8 + rng.float() * 12, Math.PI * 1.12, Math.PI * 1.75); ctx.stroke();
  }
}

function paintDeckSurface(ctx, scene, width, height, horizon, rng) {
  ctx.strokeStyle = "rgba(140,170,255,0.22)";
  ctx.lineWidth = 2;
  for (let i = -5; i <= 5; i++) {
    ctx.beginPath();
    ctx.moveTo(width / 2 + i * width * 0.05, horizon + 4);
    ctx.lineTo(width / 2 + i * width * 0.14, height);
    ctx.stroke();
  }
  for (let row = 0; row < 5; row++) {
    const t = row / 4;
    const y = horizon + 8 + t * t * (height - horizon - 12);
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
  }
  // Glowing guide strip down the middle of the deck.
  ctx.fillStyle = "rgba(95,227,161,0.28)";
  ctx.beginPath();
  ctx.moveTo(width * 0.485, horizon + 4); ctx.lineTo(width * 0.515, horizon + 4);
  ctx.lineTo(width * 0.56, height); ctx.lineTo(width * 0.44, height);
  ctx.closePath(); ctx.fill();
  for (let i = 0; i < 40; i++) {
    fillCircle(ctx, rng.float() * width, horizon + rng.float() * (height - horizon), 1.8, "rgba(180,205,255,0.5)");
  }
}

// Dark foreground fringe along the bottom edge (grass, rocks, waves):
// a near layer in front of the action sells the depth instantly.
function paintForegroundFringe(ctx, scene, width, height, rng) {
  ctx.fillStyle = "rgba(10,8,24,0.34)";
  ctx.beginPath();
  ctx.moveTo(0, height);
  let x = 0;
  while (x < width) {
    const w = 26 + rng.float() * 44;
    const peak = 10 + rng.float() * 22;
    if (scene.backdrop === "sea" || scene.backdrop === "underwater") {
      ctx.quadraticCurveTo(x + w / 2, height - peak - 8, x + w, height - 4);
    } else {
      ctx.lineTo(x + w / 2, height - peak);
      ctx.lineTo(x + w, height - 3);
    }
    x += w;
  }
  ctx.lineTo(width, height);
  ctx.closePath(); ctx.fill();
}

// A row of small props along the horizon line — street lamps in town,
// dock posts on water, fence posts in a meadow, shelf uprights indoors.
// They stitch the silhouette layer to the ground the objects stand on.
function paintHorizonProps(ctx, scene, width, horizonY, rng) {
  const count = 9;
  for (let i = 0; i < count; i++) {
    const x = ((i + 0.5) / count) * width + rng.range(-9, 9);
    if (scene.backdrop === "city" || scene.backdrop === "space") {
      strokeLine(ctx, x, horizonY + 16, x, horizonY - 26, "rgba(16,12,34,0.85)", 3.4);
      const glow = ctx.createRadialGradient(x, horizonY - 30, 1, x, horizonY - 30, 21);
      glow.addColorStop(0, "rgba(255,205,110,0.85)");
      glow.addColorStop(1, "rgba(255,205,110,0)");
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(x, horizonY - 30, 21, 0, Math.PI * 2); ctx.fill();
      fillCircle(ctx, x, horizonY - 30, 4.2, "#ffe3a8");
    } else if (scene.backdrop === "sea" || scene.backdrop === "underwater") {
      fillRect(ctx, x - 3, horizonY - 12, 6, 30, "rgba(70,45,30,0.8)");
      fillRect(ctx, x - 5, horizonY - 15, 10, 5, "rgba(90,60,40,0.85)");
      ctx.strokeStyle = "rgba(255,255,255,0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, horizonY + 19, 11, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
    } else if (scene.backdrop === "shelves") {
      fillRect(ctx, x - 4, horizonY - 44, 8, 60, "rgba(0,0,0,0.3)");
    } else if (scene.backdrop === "dunes") {
      ctx.strokeStyle = "rgba(120,70,35,0.55)";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(x, horizonY + 14); ctx.lineTo(x - 5, horizonY - 6);
      ctx.moveTo(x, horizonY + 14); ctx.lineTo(x + 5, horizonY - 9);
      ctx.stroke();
    } else {
      // Meadow / mountain / jungle fence line with a sagging rail.
      fillRect(ctx, x - 2.6, horizonY - 15, 5.2, 31, "rgba(74,50,32,0.82)");
      if (i < count - 1) {
        const nextX = ((i + 1.5) / count) * width;
        ctx.strokeStyle = "rgba(74,50,32,0.6)";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(x, horizonY - 9);
        ctx.quadraticCurveTo((x + nextX) / 2, horizonY - 2, nextX, horizonY - 9);
        ctx.stroke();
      }
    }
  }
}

// Layered backdrop: gradient sky, celestial body, two silhouette bands
// whose shape depends on the scene, then the ground strip with texture.
function paintSceneBackdrop(ctx, scene, panelWidth, panelHeight, seedText) {
  const rng = createSeededRandom(seedText + "-backdrop");
  const sky = ctx.createLinearGradient(0, 0, 0, panelHeight);
  sky.addColorStop(0, scene.sky[0]);
  sky.addColorStop(1, scene.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, panelWidth, panelHeight);

  if (scene.celestial === "sun" || scene.celestial === "moon" || scene.celestial === "planet") {
    const body = { type: scene.celestial, x: 0.85, y: 0.15, size: 34,
      colour: scene.sky[0], accent: "#ffd166", lit: true, stripes: false, flip: false, variant: 1, floating: true };
    paintSceneObject(ctx, body, panelWidth, panelHeight);
  }
  // Ambient sparkles / rain / plankton depending on the backdrop family.
  const darkSky = ["city", "space", "shelves"].includes(scene.backdrop) &&
    ["#2b2350", "#241a4a", "#0d1230", "#1c2450", "#4a3628", "#6e4a3a"].includes(scene.sky[0]);
  for (let i = 0; i < 46; i++) {
    const x = rng.float() * panelWidth, y = rng.float() * panelHeight * 0.62;
    if (scene.backdrop === "underwater") {
      ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(x, y, 2 + rng.float() * 4, 0, Math.PI * 2); ctx.stroke();
    } else if (scene.id === "rainy-city") {
      strokeLine(ctx, x, y, x - 5, y + 15, "rgba(220,235,255,0.55)", 1.8);
    } else if (darkSky || scene.celestial === "moon") {
      fillCircle(ctx, x, y, 1.4 + rng.float() * 1.8, "rgba(255,247,232,0.85)");
    } else {
      fillCircle(ctx, x, y, 1.6 + rng.float() * 2.2, "rgba(255,255,255,0.5)");
    }
  }

  // Signature sky dressing for two finale scenes: aurora ribbons over
  // the fjord, drifting petals over the sakura river. Backdrop only,
  // identical on both panels, never a difference target.
  if (scene.id === "aurora-fjord") {
    for (let ribbon = 0; ribbon < 3; ribbon++) {
      ctx.fillStyle = ["rgba(80,255,190,0.16)", "rgba(90,200,255,0.13)", "rgba(190,120,255,0.11)"][ribbon];
      ctx.beginPath();
      const baseY = panelHeight * (0.06 + ribbon * 0.07);
      ctx.moveTo(0, baseY);
      for (let x = 0; x <= panelWidth; x += 30) {
        ctx.lineTo(x, baseY + Math.sin(x * 0.012 + ribbon * 1.9) * 26);
      }
      for (let x = panelWidth; x >= 0; x -= 30) {
        ctx.lineTo(x, baseY + 44 + Math.sin(x * 0.012 + ribbon * 1.9) * 26);
      }
      ctx.closePath(); ctx.fill();
    }
  } else if (scene.id === "sakura-river") {
    for (let i = 0; i < 52; i++) {
      const x = rng.float() * panelWidth;
      const y = rng.float() * panelHeight * 0.8;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rng.float() * Math.PI);
      ctx.fillStyle = "rgba(255,170,200,0.75)";
      ctx.beginPath(); ctx.ellipse(0, 0, 5.5, 3.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  // Soft light wash from the sun/moon corner, tying sky to ground.
  if (scene.celestial !== "none") {
    const wash = ctx.createRadialGradient(
      panelWidth * 0.85, panelHeight * 0.15, 10,
      panelWidth * 0.85, panelHeight * 0.15, panelWidth * 0.85);
    wash.addColorStop(0, "rgba(255,225,170,0.30)");
    wash.addColorStop(1, "rgba(255,225,170,0)");
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, panelWidth, panelHeight);
  }

  const horizon = panelHeight * 0.66;
  paintSilhouetteBand(ctx, scene, panelWidth, horizon, scene.far, rng, 0.16);
  // Atmospheric haze between the far and mid layers: distance cue.
  const haze = ctx.createLinearGradient(0, horizon - panelHeight * 0.2, 0, horizon + panelHeight * 0.08);
  haze.addColorStop(0, "rgba(255,255,255,0)");
  haze.addColorStop(1, "rgba(255,255,255,0.14)");
  ctx.fillStyle = haze;
  ctx.fillRect(0, horizon - panelHeight * 0.2, panelWidth, panelHeight * 0.28);
  paintSilhouetteBand(ctx, scene, panelWidth, horizon + panelHeight * 0.07, scene.mid, rng, 0.1);

  // Hanging garland of tiny lanterns across the top of every scene: it
  // fills the sky band, ties the theme together, and is identical on
  // both panels (backdrop only, never a difference target).
  for (let strand = 0; strand < 2; strand++) {
    const yBase = panelHeight * (0.045 + strand * 0.075);
    const sag = panelHeight * 0.075;
    ctx.strokeStyle = "rgba(30,22,48,0.55)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, yBase);
    ctx.quadraticCurveTo(panelWidth / 2, yBase + sag * 2, panelWidth + 6, yBase);
    ctx.stroke();
    const bulbs = 13;
    for (let i = 0; i < bulbs; i++) {
      const t = (i + 0.5) / bulbs;
      const x = t * panelWidth;
      const y = yBase + sag * 2 * 2 * t * (1 - t) + 7;
      const palette = OBJECT_PALETTES[(i + strand * 5) % OBJECT_PALETTES.length];
      fillCircle(ctx, x, y, 5.5, palette[0]);
      fillCircle(ctx, x, y, 2.2, "rgba(255,243,176,0.95)");
    }
  }

  const groundTopY = horizon + panelHeight * 0.045;
  const ground = ctx.createLinearGradient(0, groundTopY, 0, panelHeight);
  ground.addColorStop(0, scene.groundTop);
  ground.addColorStop(1, scene.ground);
  ctx.fillStyle = ground;
  ctx.fillRect(0, groundTopY, panelWidth, panelHeight - groundTopY);
  // The themed surface the objects actually stand on.
  if (scene.backdrop === "sea" || scene.backdrop === "underwater") {
    paintWaterSurface(ctx, scene, panelWidth, panelHeight, groundTopY, rng);
  } else if (scene.backdrop === "city") {
    paintPlazaSurface(ctx, scene, panelWidth, panelHeight, groundTopY, rng);
  } else if (scene.backdrop === "shelves") {
    paintFloorSurface(ctx, scene, panelWidth, panelHeight, groundTopY, rng);
  } else if (scene.backdrop === "dunes") {
    paintDuneSurface(ctx, scene, panelWidth, panelHeight, groundTopY, rng);
  } else if (scene.backdrop === "space") {
    paintDeckSurface(ctx, scene, panelWidth, panelHeight, groundTopY, rng);
  } else {
    paintMeadowSurface(ctx, scene, panelWidth, panelHeight, groundTopY, rng);
  }
  // Horizon props after the ground, so lamp posts and fence lines are
  // not painted over by the surface they stand on.
  paintHorizonProps(ctx, scene, panelWidth, horizon + panelHeight * 0.055, rng);
  paintForegroundFringe(ctx, scene, panelWidth, panelHeight, rng);
  // Gentle vignette pulls the eye to the middle of the scene.
  const vignette = ctx.createRadialGradient(
    panelWidth / 2, panelHeight / 2, panelWidth * 0.42,
    panelWidth / 2, panelHeight / 2, panelWidth * 0.78);
  vignette.addColorStop(0, "rgba(0,0,0,0)");
  vignette.addColorStop(1, "rgba(8,6,20,0.20)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, panelWidth, panelHeight);
}

function paintSilhouetteBand(ctx, scene, width, baseY, colour, rng, heightRatio) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, baseY + 60);
  if (scene.backdrop === "city" || scene.backdrop === "shelves") {
    let x = 0;
    while (x < width) {
      const w = 42 + rng.float() * 58;
      const h = 40 + rng.float() * 130 * heightRatio * 4;
      ctx.lineTo(x, baseY + 60 - h);
      ctx.lineTo(x + w, baseY + 60 - h);
      ctx.lineTo(x + w, baseY + 60);
      x += w;
    }
  } else if (scene.backdrop === "mountains" || scene.backdrop === "jungle") {
    let x = 0;
    ctx.lineTo(0, baseY);
    while (x < width) {
      const w = 90 + rng.float() * 110;
      const peak = 60 + rng.float() * 120 * heightRatio * 3.4;
      ctx.lineTo(x + w / 2, baseY + 40 - peak);
      ctx.lineTo(x + w, baseY + 40);
      x += w;
    }
  } else {
    ctx.lineTo(0, baseY + 18);
    for (let x = 0; x <= width; x += 30) {
      const wave = Math.sin(x * 0.016 + rng.float() * 2) * 26 * heightRatio * 3;
      ctx.lineTo(x, baseY + 10 + wave);
    }
  }
  ctx.lineTo(width, baseY + 60);
  ctx.closePath();
  ctx.fill();
  // Lit windows sprinkled on city/shelf silhouettes.
  if (scene.backdrop === "city" || scene.backdrop === "shelves") {
    for (let i = 0; i < 34; i++) {
      const x = rng.float() * width;
      const y = baseY - 30 - rng.float() * 105;
      fillRect(ctx, x, y, 6, 8, rng.chance(0.72) ? "rgba(255,209,102,0.9)" : "rgba(30,36,60,0.8)");
    }
  }
}
