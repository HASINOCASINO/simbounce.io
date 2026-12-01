// =====================================================================
//  SPRITE REGISTRY
// =====================================================================
//  Drop an image into  src/assets/sprites/  and register it below:
//
//      my_sprite: { file: 'MySprite.png', angle: -Math.PI / 4 },
//
//  - file   : the file name inside src/assets/sprites/
//  - angle  : the direction the artwork points in, in radians, measured the
//             way canvas does it (0 = right, PI/2 = down, -PI/4 = up-right).
//             Leave it out for round / non-directional sprites. The game uses
//             it to rotate weapons and projectiles towards their target.
//  - tol    : (optional) background key-out tolerance (default 60). Raise it
//             if a sprite still shows a coloured box around it.
//
//  The backgrounds of the images (white / purple boxes) are removed
//  automatically when the game loads, and the empty space around each sprite
//  is trimmed, so you can use the files exactly as they are.
//
//  Then use the key in src/data/characters.js, e.g.  sprites: { weapon: 'my_sprite' }
// =====================================================================

const UP_RIGHT = -Math.PI / 4;

export const SPRITES = {
  // --- Basic pack ---
  baseball_bat:   { file: 'BaseballBatBG.png', angle: UP_RIGHT },
  baseball:       { file: 'BaseballBG.jpeg' },
  spear:          { file: 'Spear.png', angle: 0 },
  lunging_spear:  { file: 'LungingSpearBG.png', angle: UP_RIGHT },
  gun:            { file: 'GunBG.png', angle: -0.5 },
  bullet:         { file: 'BulletBG.png', angle: UP_RIGHT },
  tank_shell:     { file: 'TankShellBG.jpeg', angle: UP_RIGHT },
  landmine:       { file: 'LandmineBG.png' },
  football:       { file: 'FootballBG.jpeg' },
  shuriken:       { file: 'ShurikenBG.png' },
  snowball:       { file: 'SnowballBG.png' },
  hoe:            { file: 'HoeBG.jpeg', angle: UP_RIGHT },
  crop_planted:   { file: 'GrowingCropStage1BG.png' },
  crop_grown:     { file: 'GrowingCropStage2BG.jpeg' },
  boomerang:      { file: 'BoomerangBG.png' },
  race_car:       { file: 'RaceCar.jpeg', angle: -Math.PI / 2 },
  tnt:            { file: 'TNTBG.jpeg' },
  hypno_spiral:   { file: 'HypnoBGRotate.png', tol: 90 },
  cricket_ball:   { file: 'CricketBallBGRotate.jpeg' },

  // --- Minecraft pack ---
  egg:            { file: 'EggUncrackedBG.jpeg' },
  egg_cracked_1:  { file: 'EggStage1BG.png' },
  egg_cracked_2:  { file: 'EggStage2BG.png' },
  arrow:          { file: 'ArrowBG.png', angle: UP_RIGHT },
  ghast_fireball: { file: 'GhastFireball.jpeg' },
  trident:        { file: 'TridentBG.png', angle: UP_RIGHT },
  diamond_sword:  { file: 'DiamondSwordBG.png', angle: UP_RIGHT },
  flint_and_steel:{ file: 'FlintAndSteelBG.png' },
  wither_skull:   { file: 'WitherSkullBG.png' },
  wind_charge:    { file: 'WindChargeBG.jpeg' },

  // --- PVZ pack ---
  fume_spore:     { file: 'FumeSporeBG.png' },

  // --- Undertale / Special sprites ---
  asgore_fireball:      { file: 'Asgore fireball.png' },
  asgore_giga_fireball: { file: 'Asgore giga fireball.png' },
  undyne_ground_spear:  { file: 'UndyneGroundSpearBG.png', angle: 0 },

  // --- Secret & Power Sprites ---
  overleveler:          { file: 'Overleveler.png', tol: 40 },
  sticky:               { file: 'Sticky.png', tol: 45 },
  sticky_jr:            { file: 'StickyJr.png', tol: 45 }
};

const FILE_URLS = import.meta.glob('../assets/sprites/*.{png,jpg,jpeg,gif,webp}', {
  eager: true,
  query: '?url',
  import: 'default'
});

const urlByFile = {};
Object.keys(FILE_URLS).forEach(path => {
  urlByFile[path.split('/').pop()] = FILE_URLS[path];
});

const processed = new Map();   // key -> { canvas, angle }
const dataUrls = new Map();    // key -> data url (for <img> tags in the UI)

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}

// Removes the flat background colour (flood fill from the edges so that colours
// inside the sprite are untouched) and trims the transparent border.
function cleanSprite(img, tolerance = 60) {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0);

  const imageData = ctx.getImageData(0, 0, w, h);
  const d = imageData.data;

  // Background reference colour = average of the opaque corner pixels.
  const corners = [0, w - 1, (h - 1) * w, h * w - 1];
  let br = 0, bg = 0, bb = 0, n = 0;
  corners.forEach(i => {
    if (d[i * 4 + 3] > 200) {
      br += d[i * 4]; bg += d[i * 4 + 1]; bb += d[i * 4 + 2]; n++;
    }
  });

  if (n > 0) {
    br /= n; bg /= n; bb /= n;
    const tol2 = tolerance * tolerance;
    const isBackground = (i) => {
      if (d[i * 4 + 3] < 16) return true;
      const dr = d[i * 4] - br;
      const dg = d[i * 4 + 1] - bg;
      const db = d[i * 4 + 2] - bb;
      return dr * dr + dg * dg + db * db <= tol2;
    };

    const visited = new Uint8Array(w * h);
    const stack = [];
    const push = (x, y) => {
      if (x < 0 || y < 0 || x >= w || y >= h) return;
      const i = y * w + x;
      if (visited[i]) return;
      visited[i] = 1;
      if (isBackground(i)) stack.push(i);
    };

    for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1); }
    for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y); }

    while (stack.length) {
      const i = stack.pop();
      d[i * 4 + 3] = 0;
      const x = i % w;
      const y = (i - x) / w;
      push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1);
    }
    ctx.putImageData(imageData, 0, 0);
  }

  // Trim to the visible bounding box
  let minX = w, minY = h, maxX = -1, maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (d[(y * w + x) * 4 + 3] > 16) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return canvas;

  const cw = maxX - minX + 1;
  const ch = maxY - minY + 1;
  const out = document.createElement('canvas');
  out.width = cw;
  out.height = ch;
  out.getContext('2d').drawImage(canvas, minX, minY, cw, ch, 0, 0, cw, ch);
  return out;
}

export async function loadSprites() {
  const jobs = Object.entries(SPRITES).map(async ([key, def]) => {
    const url = urlByFile[def.file];
    if (!url) {
      console.warn(`[sprites] "${def.file}" (key "${key}") not found in src/assets/sprites/`);
      return;
    }
    try {
      const img = await loadImage(url);
      processed.set(key, { canvas: cleanSprite(img, def.tol), angle: def.angle || 0 });
    } catch (e) {
      console.warn(`[sprites] failed to load "${def.file}"`, e);
    }
  });
  await Promise.all(jobs);
}

export function hasSprite(key) {
  return !!key && processed.has(key);
}

export function getSprite(key) {
  return key ? processed.get(key) || null : null;
}

// Cleaned sprite as a data URL, for <img> tags in the menus / HUD.
export function getSpriteURL(key) {
  if (!hasSprite(key)) return null;
  try {
    if (!dataUrls.has(key)) {
      const s = processed.get(key);
      if (!s || !s.canvas) return null;
      dataUrls.set(key, s.canvas.toDataURL());
    }
    return dataUrls.get(key);
  } catch (e) {
    console.warn('[sprites] getSpriteURL failed for key:', key, e);
    return null;
  }
}

// Draws a sprite centred on (x, y), scaled so its longest side is `size`.
// `facing` is the direction (radians) the sprite should point in; the sprite's
// own artwork direction (`angle` in the registry) is compensated automatically.
export function drawSprite(ctx, key, x, y, size, facing = 0, opts = {}) {
  const s = getSprite(key);
  if (!s) return false;
  const { canvas, angle } = s;
  const scale = size / Math.max(canvas.width, canvas.height);
  const w = canvas.width * scale;
  const h = canvas.height * scale;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(facing - angle + (opts.spin || 0));
  if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(canvas, -w / 2, -h / 2, w, h);
  ctx.restore();
  return true;
}
