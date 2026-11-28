import { GROUND, PALETTE as P, TUNING as T } from './config.js';
import { art } from './art.js';
export class Turkey {
  constructor() {
    this.x = 0; this.y = 0; this.vy = 0; this.speed = T.baseSpeed;
    this.lives = 3; this.invincible = 0; this.dashTime = 0; this.cooldown = 0;
    this.hidden = false; this.duck = false; this.slow = 0; this.knock = 0; this.squash = 0;
  }
  get hitbox() { return { left: this.x - 19, right: this.x + 22, bottom: this.y, top: this.y + (this.duck ? 22 : 54) }; }
  update(dt, input, world) {
    this.invincible = Math.max(0, this.invincible - dt); this.cooldown = Math.max(0, this.cooldown - dt);
    this.dashTime = Math.max(0, this.dashTime - dt); this.slow = Math.max(0, this.slow - dt);
    this.knock = Math.max(0, this.knock - dt); this.squash = Math.max(0, this.squash - dt * 4);
    this.duck = !!input.duck && this.y === 0;
    this.hidden = this.duck && !!world.hidingSpot(this.x);
    if (this.hidden) { this.speed = 0; return; }
    if (input.jump && this.y === 0) { this.vy = T.jump; this.duck = false; world.emit('jump'); }
    if (input.dash && this.cooldown === 0) { this.dashTime = T.dashTime; this.cooldown = T.dashCooldown; world.emit('dash'); }
    const base = T.baseSpeed + Math.floor(world.distance / 100) * T.waveSpeed;
    this.speed = base * (1 + (input.axis || 0) * 0.16) * (this.slow ? 0.5 : 1) * (this.duck ? 0.9 : 1) + (this.dashTime ? T.dashBoost : 0) + (this.knock ? 90 : 0);
    this.x += this.speed * dt;
    if (this.y > 0 || this.vy > 0) {
      this.vy -= T.gravity * dt; this.y += this.vy * dt;
      if (this.y <= 0) { this.y = 0; this.vy = 0; this.squash = 0.23; world.emit('thud'); }
    }
  }
}
export function drawTurkey(ctx, turkey, x, time, scale = 1, panic = false) {
  if (turkey.invincible > 0 && Math.floor(time * 14) % 2) ctx.globalAlpha = 0.35;
  ctx.save(); ctx.translate(x, GROUND - turkey.y); ctx.scale(scale, scale);
  ctx.lineWidth = 3; ctx.strokeStyle = P.ink;
  const oval = (x, y, rx, ry, color, rotation = 0) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill(); ctx.stroke(); };
  if (turkey.hidden) { oval(-12, -52, 8, 31, P.gold, -0.5); ctx.restore(); ctx.globalAlpha = 1; return; }
  if (art.turkey) {
    ctx.save();
    try {
      ctx.scale(1 + turkey.squash, turkey.duck ? 0.62 : 1 - turkey.squash);
      if (turkey.y === 0) ctx.translate(0, Math.sin(time * 20) * 2);
      ctx.rotate(Math.max(-0.30, Math.min(0.32, -turkey.vy * 0.00035)) + (turkey.dashTime ? -0.07 : 0));
      const img = art.turkey, box = art.turkeyBox;
      const width = img.naturalWidth || img.width, height = img.naturalHeight || img.height;
      const sx = box.x * width, sy = box.y * height, sw = box.w * width, sh = box.h * height;
      const dh = 118, dw = dh * sw / sh;
      ctx.drawImage(img, sx, sy, sw, sh, -dw * 0.46, -dh, dw, dh);
      ctx.restore(); ctx.restore(); ctx.globalAlpha = 1; return;
    } catch {
      ctx.restore();
      art.turkey = null;
    }
  }
  ctx.scale(1 + turkey.squash, turkey.duck ? 0.58 : 1 - turkey.squash);
  const bob = turkey.y === 0 ? Math.sin(time * 20) * 2 : 0; ctx.translate(0, bob);
  for (let i = 0; i < 7; i++) {
    const angle = -1.1 + i * 0.33;
    oval(-25 + Math.sin(angle) * 22, -38 - Math.cos(angle) * 22, 11, 30, [P.orange, P.red, P.gold][i % 3], angle);
    oval(-25 + Math.sin(angle) * 36, -38 - Math.cos(angle) * 39, 5, 8, P.cream, angle);
  }
  ctx.strokeStyle = P.orange; ctx.lineWidth = 5;
  for (let i = 0; i < 2; i++) { const step = turkey.y ? (i ? 9 : -9) : Math.sin(time * 19 + i * Math.PI) * 12; ctx.beginPath(); ctx.moveTo(-9 + i * 20, -18); ctx.lineTo(-8 + i * 20 + step, -3); ctx.lineTo(3 + i * 20 + step, -3); ctx.stroke(); }
  ctx.strokeStyle = P.ink; ctx.lineWidth = 3;
  oval(0, -37, 32, 29, P.brown); oval(-6, -34, 21, 13, '#92603c', turkey.y ? -0.8 : Math.sin(time * 16) * 0.1);
  oval(24, -67, 18, 22, P.orange); oval(30, -49, 6, 14, P.red);
  ctx.beginPath(); ctx.moveTo(39, -69); ctx.lineTo(57, -61); ctx.lineTo(39, -57); ctx.closePath(); ctx.fillStyle = P.gold; ctx.fill(); ctx.stroke();
  oval(30, -73, panic ? 10 : 8, 11, P.cream); oval(34, -72, 3, 5, P.ink);
  ctx.restore(); ctx.globalAlpha = 1;
}
