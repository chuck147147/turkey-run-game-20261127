import { FINISH, PIXELS_PER_METRE, TUNING, stageAt } from './config.js';
import { mulberry32, between, choose } from './random.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';

export class World {
  constructor(seed = 1) {
    this.seed = seed; this.random = mulberry32(seed); this.turkey = new Turkey(); this.farmer = new Farmer();
    this.time = 0; this.distance = 0; this.extraScore = 0; this.corn = 0; this.result = null;
    this.hazards = []; this.pickups = []; this.hides = []; this.events = []; this.particles = [];
    this.banner = 'GOBBLE!'; this.bannerTime = 2; this.shake = 0; this.wave = 0; this.stage = stageAt(0);
    this.generateCourse();
  }
  get score() { return Math.floor(this.distance) + this.extraScore; }
  emit(type) { this.events.push(type); }
  bonus(points, label) { this.extraScore += points; this.banner = label; this.bannerTime = 1; }
  hidingSpot(x) { return this.hides.find(h => Math.abs(h.x - x) < h.width * 0.5); }
  generateCourse() {
    // Space encounters by travel time, leaving room to land before the next jump.
    for (let metres = 78; metres < 975;) {
      const stage = stageAt(metres).name;
      const types = stage === 'FARMYARD' ? ['fence', 'hay', 'lowHay', 'mud'] : stage === 'BARN' ? ['hay', 'lowHay', 'knife', 'mud'] : ['oven', 'pot', 'knife', 'oven'];
      const type = choose(this.random, types);
      this.hazards.push({ type, x: metres * PIXELS_PER_METRE, width: type === 'oven' ? 76 : type === 'mud' ? 100 : 54, height: type === 'hay' ? 61 : 48, phase: between(this.random, 0, Math.PI * 2), activated: null, hit: false, cleared: false, sounded: false });
      this.pickups.push({ type: this.random() < 0.12 ? 'feather' : 'corn', x: metres * PIXELS_PER_METRE, y: type === 'mud' ? 35 : 113, taken: false });
      metres += between(this.random, 29, 39) - metres * 0.009;
    }
    for (let metres = 34; metres < 990; metres += 39) {
      this.pickups.push({ type: 'corn', x: metres * PIXELS_PER_METRE, y: 33, taken: false });
      const hideX = (metres + 12) * PIXELS_PER_METRE;
      if (!this.hazards.some(h => Math.abs(h.x - hideX) < 160)) this.hides.push({ x: hideX, width: 105, type: metres > 650 ? 'table' : metres > 300 ? 'haystack' : 'bush' });
    }
    for (const metres of [735, 895]) this.pickups.push({ type: 'pie', x: metres * PIXELS_PER_METRE, y: 34, taken: false });
    // Put additional cover in the middle of roomy gaps, never in a ducking lane.
    for (let i = 1; i < this.hazards.length; i++) {
      const left = this.hazards[i - 1].x, right = this.hazards[i].x;
      const x = (left + right) / 2;
      if (right - left > 330 && !this.hides.some(h => Math.abs(h.x - x) < 120)) {
        this.hides.push({ x, width: 105, type: x / PIXELS_PER_METRE >= 650 ? 'table' : x / PIXELS_PER_METRE >= 300 ? 'haystack' : 'bush' });
      }
    }
  }
  hazardShape(hazard) {
    if (hazard.type === 'lowHay') return { bottom: 33, top: 87 };
    if (hazard.type === 'knife') {
      const bottom = 24 + (Math.sin(this.time * 2.8 + hazard.phase) + 1) * 69;
      return { bottom, top: bottom + 76 };
    }
    if (hazard.type === 'pot') {
      const elapsed = hazard.activated === null ? -1 : this.time - hazard.activated;
      const bottom = elapsed < 0.85 ? 300 : Math.max(0, 300 - (elapsed - 0.85) * 620);
      return { bottom, top: bottom + 42 };
    }
    return { bottom: 0, top: hazard.type === 'mud' ? 8 : hazard.height };
  }
  hurt(source) {
    const bird = this.turkey;
    if (bird.invincible || bird.hidden || this.result) return false;
    bird.lives--; bird.invincible = TUNING.invincibility; bird.knock = 0.22;
    this.farmer.gap = Math.max(20, this.farmer.gap - 75); this.shake = 0.35;
    this.banner = source === 'farmer' ? 'TOO CLOSE!' : 'MY FEATHERS!'; this.bannerTime = 1.1;
    this.emit('yell'); this.burst(bird.x, bird.y + 40, '#e07b39');
    if (bird.lives <= 0) { this.result = 'CAUGHT'; this.emit('caught'); }
    return true;
  }
  burst(x, y, color) {
    for (let i = 0; i < 12; i++) this.particles.push({ x, y, vx: between(this.random, -100, 100), vy: between(this.random, 40, 180), life: 0.7, color });
  }
  update(dt, input = {}) {
    if (this.result) return;
    this.time += dt; this.bannerTime = Math.max(0, this.bannerTime - dt); this.shake = Math.max(0, this.shake - dt);
    this.turkey.update(dt, input, this);
    this.distance = Math.min(FINISH, this.turkey.x / PIXELS_PER_METRE);
    const nextStage = stageAt(this.distance), nextWave = Math.floor(this.distance / 100);
    if (nextWave > this.wave) { this.banner = 'FASTER!'; this.bannerTime = 1.4; this.wave = nextWave; }
    if (nextStage !== this.stage) { this.stage = nextStage; this.banner = nextStage.name; this.bannerTime = 2; this.emit('gobble'); }
    this.checkCollisions(); this.farmer.update(dt, this);
    for (const p of this.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= 300 * dt; p.life -= dt; }
    this.particles = this.particles.filter(p => p.life > 0);
    if (this.distance >= FINISH && !this.result) { this.result = 'ESCAPED'; this.emit('escape'); }
    // Sound is consumed by the browser; cap this queue during headless simulations.
    if (this.events.length > 64) this.events.splice(0, this.events.length - 64);
  }
  checkCollisions() {
    const bird = this.turkey, box = bird.hitbox;
    for (const hazard of this.hazards) {
      const ahead = hazard.x - bird.x;
      if (ahead > 800 || ahead < -200) continue;
      if (hazard.type === 'pot' && ahead < bird.speed * 1.3 && hazard.activated === null) hazard.activated = this.time;
      if (hazard.type === 'knife' && ahead < 180 && !hazard.sounded) { hazard.sounded = true; this.emit('swish'); }
      const shape = this.hazardShape(hazard);
      const overlap = box.right > hazard.x - hazard.width / 2 && box.left < hazard.x + hazard.width / 2;
      if (overlap && box.bottom < shape.top && box.top > shape.bottom && !bird.hidden) {
        if (hazard.type === 'mud') bird.slow = 0.5;
        else if (!hazard.hit && this.hurt(hazard.type)) hazard.hit = true;
      }
      if (!hazard.cleared && box.left > hazard.x + hazard.width / 2) {
        hazard.cleared = true;
        if (!hazard.hit && bird.y > 0) this.farmer.cleanJump();
        if (!hazard.hit && hazard.type === 'knife') this.bonus(5, 'CLOSE ONE!');
      }
    }
    for (const item of this.pickups) {
      if (item.taken || bird.hidden) continue;
      if (Math.abs(item.x - bird.x) < 35 && item.y > box.bottom - 15 && item.y < box.top + 22) {
        item.taken = true;
        if (item.type === 'pie') { bird.lives = Math.min(3, bird.lives + 1); this.banner = 'SECOND HELPING!'; this.bannerTime = 1; }
        else { this.extraScore += item.type === 'corn' ? 10 : 50; if (item.type === 'corn') this.corn++; }
        this.emit('pickup'); this.burst(item.x, item.y, '#f2b441');
      }
    }
  }
}
