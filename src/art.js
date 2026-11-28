const images = new Map();
const flipped = new Map();
const fallbackBox = { x: 37 / 1024, y: 102 / 1024, w: 942 / 1024, h: 823 / 1024 };
const farmerFallbackBox = { x: 0, y: 399 / 2048, w: 1, h: 1252 / 2048 };
const bushFallbackBox = { x: 7 / 1024, y: 55 / 683, w: 1014 / 1024, h: 565 / 683 };
const haybaleFallbackBox = { x: 4 / 1024, y: 148 / 1024, w: 1005 / 1024, h: 745 / 1024 };
const cornFallbackBox = { x: 9 / 1024, y: 0, w: 1010 / 1024, h: 1022 / 1024 };
const knifeFallbackBox = { x: 15 / 1024, y: 5 / 683, w: 979 / 1024, h: 664 / 683 };
const stoveFallbackBox = { x: 195 / 1024, y: 0, w: 630 / 1024, h: 650 / 669 };
const potFallbackBox = { x: 35 / 1024, y: 0, w: 968 / 1024, h: 996 / 1024 };
const fenceFallbackBox = { x: 40 / 1024, y: 57 / 683, w: 942 / 1024, h: 574 / 683 };
const mudFallbackBox = { x: 13 / 1024, y: 162 / 683, w: 987 / 1024, h: 362 / 683 };
const tableFallbackBox = { x: 53 / 1024, y: 155 / 683, w: 918 / 1024, h: 443 / 683 };
const featherFallbackBox = { x: 98 / 1024, y: 40 / 1024, w: 822 / 1024, h: 946 / 1024 };
const pieFallbackBox = { x: 8 / 1024, y: 160 / 1024, w: 1010 / 1024, h: 692 / 1024 };

export const art = {
  ready: name => images.has(name),
  img: name => images.get(name),
  turkey: null,
  turkeyBox: null,
  farmer: null,
  farmerBox: null,
  bush: null,
  bushBox: null,
  haybale: null,
  haybaleBox: null,
  corn: null,
  cornBox: null,
  knife: null,
  knifeBox: null,
  stove: null,
  stoveBox: null,
  pot: null,
  potBox: null,
  fence: null,
  fenceBox: null,
  mud: null,
  mudBox: null,
  table: null,
  tableBox: null,
  feather: null,
  featherBox: null,
  pie: null,
  pieBox: null,
};

function canvasFor(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  return canvas;
}

function keyImage(img) {
  const w = img.naturalWidth, h = img.naturalHeight, count = w * h;
  const canvas = canvasFor(w, h), ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0);
  const pixels = ctx.getImageData(0, 0, w, h), data = pixels.data;
  const dark = new Uint8Array(count), seen = new Uint8Array(count);
  const background = new Uint8Array(count), queue = new Int32Array(count);
  for (let i = 0; i < count; i++) dark[i] = Math.max(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]) <= 16;
  function flood(start, border) {
    if (!dark[start] || seen[start]) return;
    let head = 0, tail = 1, maxSum = 0, spreadSum = 0;
    queue[0] = start; seen[start] = 1;
    const visit = i => {
      if (dark[i] && !seen[i]) { seen[i] = 1; queue[tail++] = i; }
    };
    while (head < tail) {
      const i = queue[head++], x = i % w, p = i * 4;
      const max = Math.max(data[p], data[p + 1], data[p + 2]);
      maxSum += max; spreadSum += max - Math.min(data[p], data[p + 1], data[p + 2]);
      if (x > 0) visit(i - 1);
      if (x < w - 1) visit(i + 1);
      if (i >= w) visit(i - w);
      if (i < count - w) visit(i + w);
    }
    if (border || (maxSum / tail <= 2.5 && spreadSum / tail <= 2)) {
      for (let i = 0; i < tail; i++) background[queue[i]] = 1;
    }
  }
  for (let x = 0; x < w; x++) { flood(x, true); flood((h - 1) * w + x, true); }
  for (let y = 0; y < h; y++) { flood(y * w, true); flood(y * w + w - 1, true); }
  for (let i = 0; i < count; i++) flood(i, false);
  let alpha = new Uint8ClampedArray(count);
  for (let i = 0; i < count; i++) alpha[i] = background[i] ? 0 : 255;
  for (let pass = 0; pass < 2; pass++) {
    const blurred = new Uint8ClampedArray(count);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let sum = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const sx = Math.max(0, Math.min(w - 1, x + dx));
        const sy = Math.max(0, Math.min(h - 1, y + dy));
        sum += alpha[sy * w + sx];
      }
      blurred[y * w + x] = sum / 9;
    }
    alpha = blurred;
  }
  let left = w, top = h, right = -1, bottom = -1;
  for (let i = 0; i < count; i++) {
    const a = alpha[i], p = i * 4;
    data[p + 3] = a;
    if (a > 0) {
      const x = i % w, y = Math.floor(i / w);
      left = Math.min(left, x); right = Math.max(right, x);
      top = Math.min(top, y); bottom = Math.max(bottom, y);
      if (a < 255) for (let channel = 0; channel < 3; channel++) data[p + channel] = Math.min(255, data[p + channel] * 255 / a);
    }
  }
  if (right < left) throw new Error('Empty keyed sprite');
  ctx.putImageData(pixels, 0, 0);
  canvas.alphaBox = { x: left / w, y: top / h, w: (right - left + 1) / w, h: (bottom - top + 1) / h };
  return canvas;
}

function load(name, file, onload, onerror = () => {}) {
  const img = new Image();
  img.onload = () => {
    try { onload(img); } catch { onerror(); }
  };
  img.onerror = onerror;
  img.src = new URL(`../assets/${file}`, import.meta.url).href;
}

for (const name of ['farmyard', 'barn', 'kitchen', 'woods']) {
  load(name, `plate-${name}.jpg`, img => {
    const mirror = canvasFor(img.naturalWidth, img.naturalHeight), ctx = mirror.getContext('2d');
    ctx.translate(mirror.width, 0); ctx.scale(-1, 1); ctx.drawImage(img, 0, 0);
    flipped.set(name, mirror); images.set(name, img);
  });
}
load('cover', 'cover.jpg', img => images.set('cover', img));
function fallbackTurkey() {
  load('turkey', 'turkey-keyed.webp', img => {
    art.turkey = img; art.turkeyBox = fallbackBox; images.set('turkey', img);
  }, () => { art.turkey = null; art.turkeyBox = null; images.delete('turkey'); });
}
load('turkey', 'turkey.webp', img => {
  const keyed = keyImage(img);
  art.turkey = keyed; art.turkeyBox = keyed.alphaBox; images.set('turkey', keyed);
}, fallbackTurkey);
function fallbackFarmer() {
  load('farmer', 'farmer-keyed.webp', img => {
    art.farmer = img; art.farmerBox = farmerFallbackBox; images.set('farmer', img);
  }, () => { art.farmer = null; art.farmerBox = null; images.delete('farmer'); });
}
load('farmer', 'farmer.webp', img => {
  const keyed = keyImage(img);
  art.farmer = keyed; art.farmerBox = keyed.alphaBox; images.set('farmer', keyed);
}, fallbackFarmer);
function fallbackBush() {
  load('bush', 'bush-keyed.webp', img => {
    art.bush = img; art.bushBox = bushFallbackBox; images.set('bush', img);
  }, () => { art.bush = null; art.bushBox = null; images.delete('bush'); });
}
load('bush', 'bush.webp', img => {
  const keyed = keyImage(img);
  art.bush = keyed; art.bushBox = keyed.alphaBox; images.set('bush', keyed);
}, fallbackBush);
function fallbackHaybale() {
  load('haybale', 'haybale-keyed.webp', img => {
    art.haybale = img; art.haybaleBox = haybaleFallbackBox; images.set('haybale', img);
  }, () => { art.haybale = null; art.haybaleBox = null; images.delete('haybale'); });
}
load('haybale', 'haybale.webp', img => {
  const keyed = keyImage(img);
  art.haybale = keyed; art.haybaleBox = keyed.alphaBox; images.set('haybale', keyed);
}, fallbackHaybale);

function fallbackCorn() {
  load('corn', 'corn-keyed.webp', img => {
    art.corn = img; art.cornBox = cornFallbackBox; images.set('corn', img);
  }, () => { art.corn = null; art.cornBox = null; images.delete('corn'); });
}
load('corn', 'corn.webp', img => {
  const keyed = keyImage(img);
  art.corn = keyed; art.cornBox = keyed.alphaBox; images.set('corn', keyed);
}, fallbackCorn);
function fallbackKnife() {
  load('knife', 'knife-keyed.webp', img => {
    art.knife = img; art.knifeBox = knifeFallbackBox; images.set('knife', img);
  }, () => { art.knife = null; art.knifeBox = null; images.delete('knife'); });
}
load('knife', 'knife.webp', img => {
  const keyed = keyImage(img);
  art.knife = keyed; art.knifeBox = keyed.alphaBox; images.set('knife', keyed);
}, fallbackKnife);
function fallbackStove() {
  load('stove', 'stove-keyed.webp', img => {
    art.stove = img; art.stoveBox = stoveFallbackBox; images.set('stove', img);
  }, () => { art.stove = null; art.stoveBox = null; images.delete('stove'); });
}
load('stove', 'stove.webp', img => {
  const keyed = keyImage(img);
  art.stove = keyed; art.stoveBox = keyed.alphaBox; images.set('stove', keyed);
}, fallbackStove);
function fallbackPot() {
  load('pot', 'pot-keyed.webp', img => {
    art.pot = img; art.potBox = potFallbackBox; images.set('pot', img);
  }, () => { art.pot = null; art.potBox = null; images.delete('pot'); });
}
load('pot', 'pot.webp', img => {
  const keyed = keyImage(img);
  art.pot = keyed; art.potBox = keyed.alphaBox; images.set('pot', keyed);
}, fallbackPot);
function fallbackFence() {
  load('fence', 'fence-keyed.webp', img => {
    art.fence = img; art.fenceBox = fenceFallbackBox; images.set('fence', img);
  }, () => { art.fence = null; art.fenceBox = null; images.delete('fence'); });
}
load('fence', 'fence.webp', img => {
  const keyed = keyImage(img);
  art.fence = keyed; art.fenceBox = keyed.alphaBox; images.set('fence', keyed);
}, fallbackFence);
function fallbackMud() {
  load('mud', 'mud-keyed.webp', img => {
    art.mud = img; art.mudBox = mudFallbackBox; images.set('mud', img);
  }, () => { art.mud = null; art.mudBox = null; images.delete('mud'); });
}
load('mud', 'mud.webp', img => {
  const keyed = keyImage(img);
  art.mud = keyed; art.mudBox = keyed.alphaBox; images.set('mud', keyed);
}, fallbackMud);
function fallbackTable() {
  load('table', 'table-keyed.webp', img => {
    art.table = img; art.tableBox = tableFallbackBox; images.set('table', img);
  }, () => { art.table = null; art.tableBox = null; images.delete('table'); });
}
load('table', 'table.webp', img => {
  const keyed = keyImage(img);
  art.table = keyed; art.tableBox = keyed.alphaBox; images.set('table', keyed);
}, fallbackTable);
function fallbackFeather() {
  load('feather', 'feather-keyed.webp', img => {
    art.feather = img; art.featherBox = featherFallbackBox; images.set('feather', img);
  }, () => { art.feather = null; art.featherBox = null; images.delete('feather'); });
}
load('feather', 'feather.webp', img => {
  const keyed = keyImage(img);
  art.feather = keyed; art.featherBox = keyed.alphaBox; images.set('feather', keyed);
}, fallbackFeather);
function fallbackPie() {
  load('pie', 'pie-keyed.webp', img => {
    art.pie = img; art.pieBox = pieFallbackBox; images.set('pie', img);
  }, () => { art.pie = null; art.pieBox = null; images.delete('pie'); });
}
load('pie', 'pie.webp', img => {
  const keyed = keyImage(img);
  art.pie = keyed; art.pieBox = keyed.alphaBox; images.set('pie', keyed);
}, fallbackPie);

export function drawSprite(ctx, img, box, cx, bottom, w, h) {
  if (!img || !box) return false;
  try {
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    ctx.drawImage(img, box.x * iw, box.y * ih, box.w * iw, box.h * ih, cx - w / 2, bottom - h, w, h);
    return true;
  } catch { return false; }
}

export function drawPlate(ctx, name, scrollX, W, H) {
  if (!art.ready(name) || !flipped.has(name)) return false;
  const img = art.img(name), scale = H * 1.07 / img.naturalHeight;
  const tileW = img.naturalWidth * scale, tileH = img.naturalHeight * scale;
  const offset = -((scrollX * 0.05) % tileW), first = Math.floor(scrollX * 0.05 / tileW) - 1;
  try {
    let tile = first;
    for (let x = offset - tileW; x < W; x += tileW, tile++) {
      ctx.drawImage(tile % 2 ? flipped.get(name) : img, x, H - tileH, tileW, tileH);
    }
    return true;
  } catch { images.delete(name); return false; }
}

export function drawCover(ctx, W, H) {
  if (!art.ready('cover')) return false;
  const img = art.img('cover'), scale = Math.max(W / img.naturalWidth, H / img.naturalHeight);
  const w = img.naturalWidth * scale, h = img.naturalHeight * scale;
  try { ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h); return true; }
  catch { images.delete('cover'); return false; }
}
