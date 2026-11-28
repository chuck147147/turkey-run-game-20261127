import { WIDTH, HEIGHT, GROUND, PALETTE as P, TUNING, clamp } from './config.js';
import { drawTurkey } from './turkey.js';
import { drawFarmer } from './farmer.js';
import { art, drawPlate, drawCover, drawSprite } from './art.js';

export class Renderer {
  constructor(canvas) { this.canvas = canvas; this.ctx = canvas.getContext('2d'); }
  text(label, x, y, size = 20, color = P.cream, align = 'left') {
    const c = this.ctx; c.fillStyle = color; c.font = `900 ${size}px "Trebuchet MS", sans-serif`; c.textAlign = align; c.fillText(label, x, y);
  }
  box(x, y, width, height, color, radius = 0) {
    const c = this.ctx; c.fillStyle = color; c.strokeStyle = P.ink; c.lineWidth = 3;
    c.beginPath(); c.roundRect(x, y, width, height, radius); c.fill(); c.stroke();
  }
  oval(x, y, rx, ry, color) {
    const c = this.ctx; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fillStyle = color; c.fill();
  }
  background(world, woods = false) {
    const c = this.ctx, stage = woods ? 'WOODS' : world.stage.name, scroll = world.turkey.x, time = world.time;
    const plateName = woods ? 'woods' : world.stage.name.toLowerCase();
    if (drawPlate(c, plateName, scroll, WIDTH, HEIGHT)) {
      for (let i = 0; i < 32; i++) {
        const leafX = (i * 171 + time * (16 + i % 5)) % WIDTH, leafY = 155 + (i * 63 + time * 13) % 370;
        c.save(); c.translate(leafX, leafY); c.rotate(time + i); this.oval(0, 0, stage === 'FARMYARD' || woods ? 7 : 2, 3, i % 2 ? '#e9b75d88' : '#ba613c99'); c.restore();
      }
      return;
    }
    const gradient = c.createLinearGradient(0, 0, 0, GROUND);
    gradient.addColorStop(0, stage === 'FARMYARD' ? '#9b7e99' : stage === 'BARN' ? '#382c39' : stage === 'WOODS' ? '#46665b' : '#b46f45');
    gradient.addColorStop(1, stage === 'FARMYARD' ? '#f2ba89' : stage === 'BARN' ? '#8f513d' : stage === 'WOODS' ? '#b7b57c' : '#f4ca82');
    c.fillStyle = gradient; c.fillRect(0, 0, WIDTH, HEIGHT);
    if (stage === 'FARMYARD' || stage === 'WOODS') {
      this.oval(1040, 162, 66, 66, '#f9d897');
      for (let layer = 0; layer < 2; layer++) {
        c.fillStyle = layer ? '#827353' : '#9b8b79'; c.beginPath(); c.moveTo(0, GROUND);
        for (let x = 0; x <= WIDTH + 40; x += 40) c.lineTo(x, 375 + layer * 70 + Math.sin((x + scroll * (0.08 + layer * 0.08)) / 180) * 38);
        c.lineTo(WIDTH, GROUND); c.fill();
      }
      for (let i = -1; i < 10; i++) {
        const x = i * 190 - scroll * 0.3 % 190;
        if (stage === 'WOODS') { this.box(x + 70, 280, 25, 290, P.brown); this.oval(x + 80, 265, 100, 135, '#526f4e'); }
        else { this.box(x, 458, 12, 110, '#b68e61'); this.box(x, 483, 190, 10, '#cda676'); this.box(x, 519, 190, 10, '#cda676'); }
      }
      if (stage === 'FARMYARD') {
        const bx = 620 - scroll * 0.08 % 1800;
        this.box(bx, 305, 240, 168, P.red);
        c.beginPath(); c.moveTo(bx - 20, 305); c.lineTo(bx + 120, 210); c.lineTo(bx + 260, 305); c.closePath(); c.fillStyle = '#683f3b'; c.fill(); c.stroke();
        this.box(bx + 88, 369, 64, 104, '#58383b');
        this.text('FARM FRESH', bx + 120, 344, 17, P.cream, 'center');
      }
    } else if (stage === 'BARN') {
      for (let i = -1; i < 9; i++) { const x = i * 180 - scroll * 0.4 % 180; this.box(x, 105, 24, 465, '#573b34'); this.box(x + 24, 254, 156, 18, '#bc8250'); for (let n = 0; n < 3; n++) this.box(x + 30 + n * 45, 207, 43, 43, '#a88748', 6); }
      this.box(0, 124, WIDTH, 22, '#6b4638');
    } else {
      for (let x = -100; x < WIDTH + 100; x += 100) for (let y = 165; y < 490; y += 80) this.box(x - scroll * 0.12 % 100, y, 100, 80, (x / 100 + Math.floor(y / 80)) % 2 ? '#dbb77f' : '#e8c994');
      const wx = 870 - scroll * 0.1 % 550;
      this.box(wx, 188, 210, 185, '#644532', 5); this.box(wx + 13, 201, 184, 159, '#91a78d');
      this.box(wx + 99, 201, 8, 159, '#f3d7a2'); this.box(wx + 13, 274, 184, 8, '#f3d7a2');
      this.text('FREEDOM ↗', wx + 105, 404, 17, P.ink, 'center');
      for (let i = 0; i < 6; i++) { const x = i * 240 - scroll * 0.3 % 240; this.box(x, 140, 8, 80, P.ink); this.oval(x + 4, 238, 27, 33, '#585055'); this.oval(x + 4, 238, 18, 23, '#746b6b'); }
    }
    this.box(0, GROUND, WIDTH, 152, stage === 'KITCHEN' ? '#9e7153' : '#89603f');
    this.box(0, GROUND, WIDTH, 12, stage === 'FARMYARD' || woods ? '#b3a45d' : '#d0a46a');
    for (let i = 0; i < 32; i++) {
      const x = (i * 137 - scroll * 0.85 % 137 + WIDTH) % WIDTH;
      this.oval(x, 601 + i % 3 * 17, 4 + i % 4, 2, '#684830');
      const leafX = (i * 171 + time * (16 + i % 5)) % WIDTH, leafY = 155 + (i * 63 + time * 13) % 370;
      c.save(); c.translate(leafX, leafY); c.rotate(time + i); this.oval(0, 0, stage === 'FARMYARD' || woods ? 7 : 2, 3, i % 2 ? '#e9b75d88' : '#ba613c99'); c.restore();
    }
  }
  drawHide(h, x) {
    if (h.type === 'table') {
      if (!art.table || !drawSprite(this.ctx, art.table, art.tableBox, x, GROUND, 136, 88)) { this.box(x - 48, GROUND - 75, 12, 75, '#6b4a2f'); this.box(x + 36, GROUND - 75, 12, 75, '#6b4a2f'); this.box(x - 62, GROUND - 90, 124, 18, '#b77c49', 4); this.oval(x, GROUND - 94, 25, 6, P.cream); }
    }
    else if (h.type === 'haystack') {
      if (!art.haybale || !drawSprite(this.ctx, art.haybale, art.haybaleBox, x, GROUND, 104, 76)) {
        this.box(x - 52, GROUND - 76, 104, 76, '#b99043', 25); for (let i = -3; i <= 3; i++) this.box(x + i * 12, GROUND - 60, 3, 55, '#d8b45b');
      }
    } else {
      let drawn = false;
      if (art.bush && art.bushBox) {
        const img = art.bush, box = art.bushBox;
        const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
        const height = 138 * (box.h * ih) / (box.w * iw);
        drawn = drawSprite(this.ctx, img, box, x, GROUND, 138, height);
      }
      if (!drawn) { for (let i = -1; i <= 1; i++) this.oval(x + i * 31, GROUND - 30 - (i === 0 ? 13 : 0), 38, 36, i ? '#596943' : '#6d7e4b'); }
    }
    this.text('HIDE ↓', x, GROUND + 33, 13, '#f7ead1b0', 'center');
  }
  drawHazard(h, x, world) {
    const c = this.ctx, shape = world.hazardShape(h);
    if (h.type === 'fence') {
      if (!art.fence || !drawSprite(this.ctx, art.fence, art.fenceBox, x, GROUND, 76, 56)) {
        for (const offset of [-25, 15]) this.box(x + offset, GROUND - 61, 13, 61, '#d3aa71', 3);
        this.box(x - 33, GROUND - 48, 66, 10, '#e0bd8a'); this.box(x - 33, GROUND - 23, 66, 10, '#e0bd8a');
      }
    } else if (h.type === 'hay' || h.type === 'lowHay') {
      if (!art.haybale || !drawSprite(this.ctx, art.haybale, art.haybaleBox, x, GROUND - shape.bottom, 54, shape.top - shape.bottom)) {
        this.box(x - 27, GROUND - shape.top, 54, shape.top - shape.bottom, P.gold, 8);
        this.box(x - 14, GROUND - shape.top, 5, shape.top - shape.bottom, '#9f713b'); this.box(x + 12, GROUND - shape.top, 5, shape.top - shape.bottom, '#9f713b');
      }
      if (h.type === 'lowHay') this.text('↓', x, GROUND - 103, 26, P.cream, 'center');
    } else if (h.type === 'mud') {
      if (!art.mud || !drawSprite(this.ctx, art.mud, art.mudBox, x, GROUND + 7, 112, 20)) {
        this.oval(x, GROUND - 1, 53, 10, '#4f3631'); this.oval(x - 9, GROUND - 3, 24, 4, '#8d6953');
      }
    } else if (h.type === 'oven') {
      let drawn = false, topH = 48;
      if (art.stove && art.stoveBox) {
        const img = art.stove, box = art.stoveBox;
        const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
        topH = 70 * (box.h * ih) / (box.w * iw);
        c.save(); c.shadowColor = '#ff8a31'; c.shadowBlur = 26;
        drawn = drawSprite(c, img, box, x, GROUND, 70, topH);
        c.restore();
        if (!drawn) topH = 48;
      }
      if (!drawn) {
        c.save(); c.shadowColor = '#ff8a31'; c.shadowBlur = 26;
        this.box(x - 38, GROUND - 48, 76, 48, '#39343b', 7); this.box(x - 27, GROUND - 34, 54, 28, '#e65c29', 4);
        for (let i = 0; i < 3; i++) this.oval(x - 16 + i * 16, GROUND - 17, 5, 10 + Math.sin(world.time * 8 + i) * 4, '#ffc45b');
        c.restore();
        this.oval(x, GROUND - 54, 22, 6, P.gold); this.text('HOT!', x, GROUND - 78, 16, P.cream, 'center');
      } else {
        this.oval(x, GROUND - topH - 6, 22, 6, P.gold); this.text('HOT!', x, GROUND - topH - 74, 16, P.cream, 'center');
      }
    } else if (h.type === 'knife') {
      this.oval(x, GROUND - 2, 33, 7, '#40252b55');
      const y = GROUND - shape.top;
      let drawn = false;
      if (art.knife && art.knifeBox) {
        c.strokeStyle = '#c4ad8b'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 7, 145); c.lineTo(x + 7, y - 24); c.stroke();
        c.save(); c.translate(x + 7, y + 24); c.rotate(2.124);
        drawn = drawSprite(c, art.knife, art.knifeBox, -3, 29, 98, 66);
        c.restore();
      }
      if (!drawn) {
        c.strokeStyle = '#c4ad8b'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, 145); c.lineTo(x, y); c.stroke();
        this.box(x - 8, y - 28, 16, 32, P.brown, 4);
        c.beginPath(); c.moveTo(x - 8, y); c.lineTo(x + 22, y); c.lineTo(x + 20, y + 52); c.lineTo(x - 8, y + 76); c.closePath(); c.fillStyle = '#dce2e0'; c.fill(); c.strokeStyle = P.ink; c.lineWidth = 3; c.stroke();
      }
      this.text('✦', x + 10, y + 27, 24, '#ffffff', 'center'); this.text('!', x, 170, 24, P.gold, 'center');
    } else {
      this.oval(x, GROUND - 2, 35, 8, '#512e2966');
      if (h.activated !== null && world.time - h.activated < 0.85) this.text('!  !  !', x, GROUND - 23, 22, P.red, 'center');
      let drawn = false;
      if (art.pot && art.potBox) {
        const img = art.pot, box = art.potBox;
        const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
        const height = 68 * (box.h * ih) / (box.w * iw);
        drawn = drawSprite(c, img, box, x, GROUND - shape.bottom, 68, height);
      }
      if (!drawn) { this.box(x - 26, GROUND - shape.top, 52, 42, '#71797b', 9); this.box(x - 33, GROUND - shape.top, 66, 7, '#b3b2a2', 3); }
    }
  }
  drawPickup(item, x, time) {
    const c = this.ctx, y = GROUND - item.y + Math.sin(time * 4 + x) * 3;
    c.save(); c.translate(x, y); c.rotate(-0.3);
    if (item.type === 'corn') {
      let drawn = false;
      if (art.corn && art.cornBox) {
        const img = art.corn, box = art.cornBox;
        const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
        const height = 46 * (box.h * ih) / (box.w * iw);
        drawn = drawSprite(this.ctx, img, box, 0, height / 2, 46, height);
      }
      if (!drawn) { this.oval(0, 0, 10, 20, P.gold); for (let row = -2; row <= 2; row++) for (let col = -1; col <= 1; col++) this.oval(col * 5, row * 6, 1.4, 1.7, '#b47a2b'); this.oval(-8, 12, 5, 14, '#66834b'); }
    }
    else if (item.type === 'feather') {
      if (!art.feather || !drawSprite(this.ctx, art.feather, art.featherBox, 0, 27, 38, 54)) { this.oval(0, 0, 10, 27, '#ffe391'); this.box(-1, -17, 2, 45, P.orange); }
      this.text('✦', 18, -18, 19, P.gold);
    }
    else {
      if (!art.pie || !drawSprite(this.ctx, art.pie, art.pieBox, 0, 16.5, 48, 33)) { c.beginPath(); c.moveTo(-20, 12); c.lineTo(18, 12); c.lineTo(10, -13); c.closePath(); c.fillStyle = P.orange; c.fill(); c.stroke(); this.oval(6, -5, 8, 6, P.cream); }
    }
    c.restore();
  }
  hud(world, muted) {
    this.box(24, 22, 1232, 88, '#30232a', 18);
    this.text('SCORE', 49, 48, 12, '#c7b6a6'); this.text(String(world.score).padStart(4, '0'), 49, 84, 30);
    this.text('DISTANCE', 211, 48, 12, '#c7b6a6'); this.text(`${Math.floor(world.distance)} / 1000 m`, 211, 83, 24);
    this.text(world.stage.name, 482, 50, 15, P.gold); this.text('♥'.repeat(world.turkey.lives) + '♡'.repeat(3 - world.turkey.lives), 482, 85, 30, '#ef8867');
    this.text('FARMER GAP', 682, 49, 12, '#c7b6a6');
    this.box(682, 65, 218, 15, '#65454b', 7); this.box(682, 65, Math.max(4, 218 * world.farmer.gap / TUNING.maxGap), 15, world.farmer.gap < 90 ? '#ef7458' : '#a4bd76', 7);
    this.text(world.farmer.state, 920, 79, 16, P.gold);
    this.text(world.turkey.cooldown ? `DASH ${world.turkey.cooldown.toFixed(1)}` : 'DASH READY ●', 1080, 56, 15, world.turkey.cooldown ? '#baa89e' : P.gold);
    this.text(muted ? 'M · SOUND OFF' : 'M · SOUND ON', 1080, 85, 12, '#c7b6a6');
    this.box(24, 119, 1232, 5, '#503b36', 2); this.box(24, 119, Math.max(1, 1232 * world.distance / 1000), 5, P.gold, 2);
    this.text('SPACE / TAP  Jump     A / D  Pace     P  Pause', 32, 684, 16, '#e7cfad');
    this.box(836, 646, 176, 49, '#30232a', 12); this.text('HOLD ↓  HIDE', 924, 676, 17, P.cream, 'center');
    this.box(1025, 646, 222, 49, '#f2b441', 12); this.text('SHIFT / X  DASH', 1136, 676, 18, P.ink, 'center');
  }
  title(world) {
    const covered = drawCover(this.ctx, WIDTH, HEIGHT);
    if (!covered) this.background(world);
    this.box(48, 42, 1184, 614, covered ? '#30232ad9' : '#30232aee', 26);
    this.text('A THANKSGIVING GETAWAY', 640, 95, 17, P.gold, 'center');
    const c = this.ctx; c.save(); c.translate(640, 204); c.rotate(-0.025); c.strokeStyle = '#a63d2f'; c.lineWidth = 12; c.font = '900 112px "Trebuchet MS", sans-serif'; c.textAlign = 'center'; c.strokeText('GOBBLE DASH', 0, 0); c.fillStyle = P.gold; c.fillText('GOBBLE DASH', 0, 0); c.restore();
    this.text('The Great Turkey Escape', 640, 259, 30, P.cream, 'center');
    this.text("Thanksgiving is coming. Don't be dinner.", 640, 310, 20, '#e9baa1', 'center');
    c.save(); c.translate(0, -32); drawTurkey(c, { ...world.turkey, y: Math.sin(world.time * 3) * 4 }, 265, world.time, 2.1, true); drawFarmer(c, world.farmer, 1040, world.time, 1.1); c.restore();
    this.text('1 TURKEY. 3 ROOMS. NO SECOND CHANCES.', 640, 370, 14, P.gold, 'center');
    this.text('SPACE / W / ↑ / TAP   Jump', 640, 411, 19, P.cream, 'center');
    this.text('S / ↓   Duck & hide     SHIFT / X   Dash', 640, 444, 19, P.cream, 'center');
    this.text('A / D   Change pace     P   Pause     M   Sound', 640, 477, 16, '#c7b6a6', 'center');
    this.box(407, 519, 466, 65, P.orange, 14); this.text('Press ENTER or click to start', 640, 560, 24, P.ink, 'center');
    this.text('FARMYARD  →  BARN  →  KITCHEN  →  FREEDOM', 640, 622, 15, '#c7b6a6', 'center');
  }
  end(world, best) {
    const escaped = world.result === 'ESCAPED';
    this.background(world, escaped);
    if (escaped) { for (let i = 0; i < 65; i++) { this.ctx.save(); this.ctx.translate((i * 173) % WIDTH, 150 + (i * 97) % 470); this.ctx.rotate(i); this.box(0, 0, 9, 5, i % 2 ? P.orange : P.gold); this.ctx.restore(); } }
    this.box(290, 150, 700, 430, '#30232aee', 24);
    this.text(escaped ? 'YOU ESCAPED!' : 'CAUGHT!', 640, 232, 65, escaped ? P.gold : '#ef8867', 'center');
    this.text(escaped ? 'Thanksgiving is cancelled — for you.' : 'Dinner is served...', 640, 278, 24, P.cream, 'center');
    this.text(String(world.score).padStart(4, '0'), 640, 357, 58, P.cream, 'center'); this.text('FINAL SCORE', 640, 382, 13, '#c7b6a6', 'center');
    this.text(`${Math.floor(world.distance)} m travelled   /   ${world.corn} corn collected`, 640, 430, 22, P.gold, 'center');
    this.text(`BEST SCORE  ${best}`, 640, 467, 18, P.cream, 'center');
    this.box(369, 499, 542, 55, P.orange, 12); this.text('Press R or click to run again', 640, 534, 22, P.ink, 'center');
    drawTurkey(this.ctx, { ...world.turkey, invincible: 0 }, 180, world.time, 1.8, !escaped);
    if (!escaped) drawFarmer(this.ctx, world.farmer, 1107, world.time, 1.65, true);
  }
  render(world, state, best = 0, muted = false) {
    const c = this.ctx; c.clearRect(0, 0, WIDTH, HEIGHT);
    if (state === 'TITLE') { this.title(world); return; }
    if (state === 'OVER') { this.end(world, best); return; }
    c.save();
    if (world.shake) c.translate(Math.sin(world.time * 90) * world.shake * 15, Math.cos(world.time * 110) * world.shake * 10);
    this.background(world);
    const screenX = x => x - world.turkey.x + 350;
    for (const hide of world.hides) { const x = screenX(hide.x); if (x > -100 && x < 1400) this.drawHide(hide, x); }
    drawFarmer(c, world.farmer, 350 - world.farmer.gap, world.time);
    for (const h of world.hazards) { const x = screenX(h.x); if (x > -100 && x < 1400) this.drawHazard(h, x, world); }
    for (const item of world.pickups) { const x = screenX(item.x); if (!item.taken && x > -40 && x < 1320) this.drawPickup(item, x, world.time); }
    this.oval(350, GROUND - 1, 34, 7, '#30232a44');
    drawTurkey(c, world.turkey, 350, world.time, 1, world.farmer.gap < 100);
    if (world.turkey.hidden) this.text(world.farmer.searchPassed ? 'HE PASSED! GO!' : 'SHHH… KEEP HOLDING ↓', 350, GROUND - 118, 17, P.cream, 'center');
    if (world.turkey.dashTime) for (let i = 0; i < 8; i++) this.box(225 - i * 27, GROUND - 20 - i * 9, 25, 2, P.cream);
    for (const p of world.particles) this.oval(screenX(p.x), GROUND - p.y, 3, 5, p.color);
    c.restore(); this.hud(world, muted);
    if (world.bannerTime) { this.box(463, 150, 354, 57, '#30232ae8', 12); this.text(world.banner, 640, 188, 26, P.gold, 'center'); }
    if (state === 'PAUSED') { this.box(365, 270, 550, 150, '#30232af5', 20); this.text('TAKE A BREATHER', 640, 332, 34, P.gold, 'center'); this.text('Press P to keep running', 640, 378, 22, P.cream, 'center'); }
  }
}
