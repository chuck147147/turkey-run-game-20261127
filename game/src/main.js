import { WIDTH, HEIGHT, STEP } from './config.js';
import { World } from './world.js';
import { Renderer } from './render.js';
import { Input } from './input.js';
import { SoundEngine } from './audio.js';
import { stageShot } from './shots.js';

class Game {
  constructor() {
    this.canvas = document.querySelector('#game'); this.status = document.querySelector('#status');
    this.renderer = new Renderer(this.canvas); this.audio = new SoundEngine(); this.input = new Input(this.canvas, () => this.audio.init());
    const query = new URLSearchParams(location.search), seed = Number(query.get('seed') || 1);
    this.seed = Number.isFinite(seed) ? seed >>> 0 : 1; this.world = new World(this.seed); this.state = 'TITLE'; this.best = 0;
    try { this.best = Math.max(0, Number(localStorage.getItem('gobble-dash-best')) || 0); } catch { /* Storage is optional. */ }
    this.resize(); window.addEventListener('resize', () => { this.resize(); this.draw(); });
    const shot = query.get('shot');
    if (['start', 'play', 'barn', 'kitchen', 'end'].includes(shot)) {
      this.state = stageShot(shot, this.world); this.best = this.world.score;
      this.draw(); this.announce(); return; // A deterministic single frame: no RAF is scheduled.
    }
    window.addEventListener('blur', () => { if (this.state === 'PLAY') { this.state = 'PAUSED'; this.announce(); } });
    this.previous = null; this.accumulator = 0; requestAnimationFrame(time => this.frame(time));
  }
  resize() {
    const scale = Math.min(innerWidth / WIDTH, innerHeight / HEIGHT);
    this.canvas.style.width = `${WIDTH * scale}px`; this.canvas.style.height = `${HEIGHT * scale}px`;
  }
  announce() { this.status.textContent = this.state === 'OVER' ? `${this.world.result}. Score ${this.world.score}. Press R to restart.` : `${this.state}. ${this.world.stage.name}. ${Math.floor(this.world.distance)} metres. ${this.world.turkey.lives} lives.`; }
  start() { this.world = new World(this.seed); this.state = 'PLAY'; this.audio.startMusic(); this.audio.playGobble(); this.announce(); }
  draw() { this.renderer.render(this.world, this.state, this.best, this.audio.muted); }
  frame(timestamp) {
    const elapsed = this.previous === null ? 0 : Math.min(0.1, (timestamp - this.previous) / 1000); this.previous = timestamp;
    const controls = this.input.read();
    if (controls.mute) this.audio.setMuted(!this.audio.muted);
    if ((this.state === 'TITLE' && controls.start) || (this.state === 'OVER' && (controls.restart || controls.start)) || controls.restart) { this.start(); controls.jump = false; }
    if (controls.pause && ['PLAY', 'PAUSED'].includes(this.state)) { this.state = this.state === 'PLAY' ? 'PAUSED' : 'PLAY'; this.announce(); }
    this.pendingJump = this.pendingJump || controls.jump; this.pendingDash = this.pendingDash || controls.dash;
    this.accumulator += elapsed;
    while (this.accumulator >= STEP) {
      if (this.state === 'TITLE') this.world.time += STEP;
      if (this.state === 'PLAY') {
        const previousStage = this.world.stage, previousLives = this.world.turkey.lives;
        this.world.update(STEP, { ...controls, jump: this.pendingJump, dash: this.pendingDash });
        this.pendingJump = false; this.pendingDash = false;
        if (previousStage !== this.world.stage || previousLives !== this.world.turkey.lives) this.announce();
        if (this.world.result) {
          this.state = 'OVER'; this.best = Math.max(this.best, this.world.score);
          try { localStorage.setItem('gobble-dash-best', String(this.best)); } catch { /* Private browsing may deny storage. */ }
          this.announce();
        }
      } else { this.pendingJump = false; this.pendingDash = false; }
      this.accumulator -= STEP;
    }
    const sounds = { gobble: 'playGobble', jump: 'playJump', dash: 'playDash', thud: 'playThud', pickup: 'playPickup', swish: 'playSwish', yell: 'playYell', caught: 'playCaught', escape: 'playEscape' };
    for (const event of this.world.events.splice(0)) this.audio[sounds[event]]?.();
    this.draw(); requestAnimationFrame(time => this.frame(time));
  }
}
new Game();
