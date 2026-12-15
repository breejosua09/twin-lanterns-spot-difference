"use strict";
/* Builds a pair of near-identical panels from a scene recipe + seed.
   Objects are placed on a jittered grid (sky band, mid band, ground band)
   so panels stay rich but readable, then a deterministic set of fair,
   clearly-sized mutations turns the right panel into the "twin". */

const MUTATION_KINDS = [
  "colour", "vanish", "appear", "move", "resize",
  "flip", "lamp", "stripes", "label", "colour",
];

const LABEL_POOL = ["7", "9", "3", "5", "A", "B", "K", "M", "12", "8"];

function cloneObject(object) { return Object.assign({}, object); }

// Place 38-46 objects: themed types repeated with varied palette, size,
// flip and lamp state. One guaranteed signpost carries the scene's sign.
function generateSceneObjects(scene, rng) {
  const objects = [];
  const columns = 7;
  const rows = 6;
  const cells = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < columns; c++) cells.push({ c, r });
  // Cells grouped into sky / mid / ground bands; each object takes a
  // cell from its preferred band, spilling to a neighbour band only
  // when its own band is full, so scenes read coherently top to bottom.
  const bandCells = [0, 1, 2].map((band) =>
    rng.shuffle(cells.filter((cell) => Math.floor(cell.r / 2) === band)));

  const targetCount = 42;
  for (let i = 0; i < targetCount; i++) {
    const type = scene.objects[i % scene.objects.length];
    const palette = OBJECT_PALETTES[rng.int(0, OBJECT_PALETTES.length - 1)];
    const preferred = preferredBandForType(type);
    const spillOrder = [preferred, 1, 2, 0].filter(
      (band, index, list) => list.indexOf(band) === index);
    let cell = null;
    for (const band of spillOrder) {
      if (bandCells[band].length) { cell = bandCells[band].pop(); break; }
    }
    const row = cell.r;
    objects.push({
      id: i,
      type,
      x: 0.07 + (cell.c / (columns - 1)) * 0.86 + rng.range(-0.028, 0.028),
      y: 0.13 + (row / (rows - 1)) * 0.76 + rng.range(-0.03, 0.03),
      size: rng.range(30, 45) * (row >= 4 ? 1.1 : 0.95),
      colour: palette[0],
      accent: palette[1],
      flip: rng.chance(0.32),
      lit: rng.chance(0.62),
      stripes: rng.chance(0.5),
      label: rng.pick(LABEL_POOL),
      variant: rng.int(0, 11),
      floating: FLOATING_TYPES.has(type),
    });
  }
  // The scene sign: always present, always a fair label-difference target.
  objects.push({
    id: targetCount, type: "signpost", x: 0.5 + rng.range(-0.2, 0.2), y: 0.86,
    size: 38, colour: "#8a5a3a", accent: "#2fbf71", flip: false, lit: true,
    stripes: false, label: scene.sign, variant: 0, floating: false,
  });
  // Sort back-to-front so lower objects overlap upper ones naturally.
  objects.sort((a, b) => a.y - b.y);
  objects.forEach((object, index) => { object.id = index; });
  return objects;
}

// Choose difference targets spread across the panel (no two neighbours),
// then apply one mutation kind each, cycling through every kind so a
// 10-difference scene uses the full vocabulary of changes.
function buildDifferencePair(scene, seedText, differenceCount) {
  const rng = createSeededRandom(seedText);
  const leftObjects = generateSceneObjects(scene, rng);
  const rightObjects = leftObjects.map(cloneObject);

  const candidates = rng.shuffle(leftObjects.map((object) => object.id));
  const chosen = [];
  for (const id of candidates) {
    if (chosen.length >= differenceCount) break;
    const object = leftObjects[id];
    const tooClose = chosen.some((otherId) => {
      const other = leftObjects[otherId];
      return Math.hypot(object.x - other.x, (object.y - other.y) * 1.33) < 0.17;
    });
    if (!tooClose) chosen.push(id);
  }
  // Top up without the spacing rule if the grid was unkind.
  for (const id of candidates) {
    if (chosen.length >= differenceCount) break;
    if (!chosen.includes(id)) chosen.push(id);
  }

  const differences = [];
  chosen.forEach((objectId, index) => {
    const kind = MUTATION_KINDS[index % MUTATION_KINDS.length];
    const left = leftObjects[objectId];
    const right = rightObjects.find((object) => object.id === objectId);
    const difference = {
      id: index, kind, objectId,
      x: left.x, y: left.y, radius: Math.max(0.055, (left.size * 1.25) / 600),
      found: false,
    };
    if (kind === "colour") {
      const palette = OBJECT_PALETTES[rng.int(0, OBJECT_PALETTES.length - 1)];
      right.colour = palette[0] === left.colour ? "#e85454" : palette[0];
      right.accent = palette[1];
    } else if (kind === "vanish") {
      right.hidden = true;
    } else if (kind === "appear") {
      // Left panel loses it, twin keeps it: the extra object is the find.
      left.hidden = true;
      difference.x = right.x; difference.y = right.y;
    } else if (kind === "move") {
      right.x = Math.min(0.93, Math.max(0.07, right.x + (right.x < 0.5 ? 0.085 : -0.085)));
      right.y = Math.min(0.92, Math.max(0.1, right.y + rng.range(-0.035, 0.035)));
      difference.x = (left.x + right.x) / 2;
      difference.y = (left.y + right.y) / 2;
      difference.radius = 0.085;
    } else if (kind === "resize") {
      right.size = left.size * (left.size > 34 ? 0.62 : 1.55);
      difference.radius = Math.max(0.06, (Math.max(left.size, right.size) * 1.2) / 600);
    } else if (kind === "flip") {
      right.flip = !left.flip;
    } else if (kind === "lamp") {
      right.lit = !left.lit;
    } else if (kind === "stripes") {
      right.stripes = !left.stripes;
      right.variant = (left.variant + 5) % 12;
    } else if (kind === "label") {
      if (left.type === "signpost") {
        right.label = left.label.replace(/\d/, (d) => String((Number(d) + 3) % 10));
        if (right.label === left.label) right.label = left.label + "!";
      } else {
        right.label = LABEL_POOL[(LABEL_POOL.indexOf(left.label) + 3) % LABEL_POOL.length];
        right.variant = (left.variant + 4) % 12;
        right.colour = OBJECT_PALETTES[(OBJECT_PALETTES.findIndex((p) => p[0] === left.colour) + 4 + OBJECT_PALETTES.length) % OBJECT_PALETTES.length][0];
      }
    }
    differences.push(difference);
  });

  return { scene, seedText, leftObjects, rightObjects, differences };
}

// Nearest unfound difference to a normalised click, or null for a miss.
function findDifferenceAt(differences, x, y) {
  let best = null;
  let bestDistance = Infinity;
  for (const difference of differences) {
    if (difference.found) continue;
    const distance = Math.hypot(x - difference.x, (y - difference.y) * 1.33);
    if (distance <= difference.radius && distance < bestDistance) {
      best = difference;
      bestDistance = distance;
    }
  }
  return best;
}
