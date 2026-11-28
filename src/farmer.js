import { GROUND, PALETTE as P, TUNING as T, clamp } from './config.js';
import { art } from './art.js';
export class Farmer {
  constructor() { this.gap = T.startGap; this.state = 'CHASE'; this.timer = 0; this.searchPassed = false; this.lunges = 0; this.catches = 0; }
  update(dt, world) {
    const bird = world.turkey;
    if (bird.hidden) {
      if (this.state !== 'SEARCH') { this.state = 'SEARCH'; this.timer = 0; this.searchPassed = false; }
      this.timer += dt;
      if (this.timer > 1.6) { this.searchPassed = true; this.gap = Math.min(T.maxGap, this.gap + dt * 125); }
      return;
    }
    if (this.state === 'SEARCH') {
      if (!this.searchPassed) this.gap = Math.min(this.gap, 48);
      this.state = 'CHASE'; this.timer = 0;
    }
    if (this.state === 'LUNGE') {
      this.timer += dt;
      if (this.timer > 0.38) {
        if (bird.y > 38 || bird.dashTime > 0) { world.bonus(5, 'CLOSE ONE!'); this.gap = 140; }
        else { this.catches++; world.hurt('farmer'); this.gap = 100; }
        this.state = 'CHASE'; this.timer = 0;
      }
      return;
    }
    const base = T.baseSpeed + Math.floor(world.distance / 100) * T.waveSpeed;
    this.gap = clamp(this.gap + (bird.speed - base - 1.8 - world.distance * 0.003) * dt, 0, T.maxGap);
    if (this.gap < 48) { this.state = 'LUNGE'; this.timer = 0; this.lunges++; world.emit('yell'); }
  }
  cleanJump() { this.gap = Math.min(T.maxGap, this.gap + 17); }
}
export function drawFarmer(ctx, farmer, x, time, scale = 1, plate = false) {
  ctx.save(); ctx.translate(x, GROUND); ctx.scale(scale, scale);
  if (farmer.state === 'LUNGE') ctx.rotate(0.22);
  if (art.farmer) {
    try {
      if (farmer.state === 'CHASE') { ctx.translate(0, Math.sin(time * 12) * 2.5); ctx.rotate(0.03); }
      const img = art.farmer, box = art.farmerBox;
      const width = img.naturalWidth || img.width, height = img.naturalHeight || img.height;
      const sx = box.x * width, sy = box.y * height, sw = box.w * width, sh = box.h * height;
      const dh = 196, dw = dh * sw / sh;
      ctx.drawImage(img, sx, sy, sw, sh, -dw * 0.44, -dh, dw, dh);
      ctx.fillStyle = P.cream; ctx.strokeStyle = P.ink; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(-31, -239, 62, 37, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = P.ink; ctx.font = 'bold 19px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(farmer.state === 'SEARCH' ? '?' : farmer.state === 'LUNGE' ? 'GOBBLE!' : '!', 0, -214, 56);
      ctx.restore(); return;
    } catch { art.farmer = null; }
  }
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.lineJoin = 'round';
  const box = (x, y, w, h, color) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); ctx.strokeRect(x, y, w, h); };
  const oval = (x, y, rx, ry, color) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill(); ctx.stroke(); };
  const run = farmer.state === 'SEARCH' ? 0 : Math.sin(time * 12) * 12;
  box(-22 + run, -42, 19, 35, '#43515c'); box(5 - run, -42, 19, 35, '#43515c');
  box(-23 + run, -14, 29, 13, P.ink); box(4 - run, -14, 30, 13, P.ink);
  oval(0, -91, 34, 43, P.red); box(-23, -91, 46, 54, '#536d79');
  box(-19, -123, 8, 43, '#536d79'); box(12, -123, 8, 43, '#536d79');
  oval(0, -146, 24, 27, '#e9b681'); oval(20, -145, 10, 8, '#e9b681');
  box(-25, -183, 46, 25, P.gold); oval(-2, -160, 42, 7, P.gold);
  ctx.beginPath(); ctx.moveTo(0, -151); ctx.lineTo(15, -147); ctx.stroke();
  oval(12, -140, 2, 3, P.ink);
  ctx.beginPath(); ctx.moveTo(27, -111); ctx.lineTo(48, -120 + Math.sin(time * 5) * 5); ctx.lineTo(57, -139); ctx.stroke();
  oval(57, -140, 9, 10, '#e9b681');
  if (plate) oval(67, -114, 43, 9, P.cream);
  else {
    ctx.beginPath(); ctx.moveTo(55, -138); ctx.lineTo(93, -210); ctx.stroke();
    oval(101, -224, 27, 36, '#e4d7b966');
    ctx.lineWidth = 1; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(80, -224 + i * 9); ctx.lineTo(122, -224 + i * 9); ctx.stroke(); }
  }
  ctx.fillStyle = P.cream; ctx.strokeStyle = P.ink; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(-31, -239, 62, 37, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = P.ink; ctx.font = 'bold 19px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(farmer.state === 'SEARCH' ? '?' : farmer.state === 'LUNGE' ? 'GOBBLE!' : '!', 0, -214, 56);
  ctx.restore();
}
