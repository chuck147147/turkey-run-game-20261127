export const WIDTH = 1280;
export const HEIGHT = 720;
export const GROUND = 568;
export const PIXELS_PER_METRE = 11;
export const FINISH = 1000;
export const STEP = 1 / 60;
export const PALETTE = { ink: '#2b1a1e', red: '#a63d2f', orange: '#e07b39', gold: '#f2b441', cream: '#f7ead1', brown: '#6b4a2f', green: '#637b47' };
export const STAGES = [
  { name: 'FARMYARD', from: 0, to: 300, caption: 'Out of the pen. Into trouble.' },
  { name: 'BARN', from: 300, to: 650, caption: 'Keep your feathers down.' },
  { name: 'KITCHEN', from: 650, to: 1000, caption: 'One last dash to the back window.' },
];
export const TUNING = { gravity: 1500, jump: 800, baseSpeed: 132, waveSpeed: 9, dashBoost: 175, dashTime: 0.46, dashCooldown: 3, maxGap: 330, startGap: 230, invincibility: 1.5 };
export const stageAt = distance => STAGES.find(s => distance < s.to) || STAGES[2];
export const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
