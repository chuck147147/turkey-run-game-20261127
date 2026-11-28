export class Input {
  constructor(canvas, gesture) {
    this.held = new Set();
    this.edges = new Set();
    const recognized = ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'ShiftLeft', 'ShiftRight', 'KeyX', 'KeyP', 'KeyR', 'KeyM', 'Enter'];
    window.addEventListener('keydown', event => {
      if (!recognized.includes(event.code)) return;
      event.preventDefault(); gesture();
      if (!this.held.has(event.code)) this.edges.add(event.code);
      this.held.add(event.code);
    });
    window.addEventListener('keyup', event => this.held.delete(event.code));
    window.addEventListener('blur', () => { this.held.clear(); this.edges.clear(); });
    canvas.addEventListener('pointerdown', event => {
      event.preventDefault(); gesture(); canvas.focus();
      const box = canvas.getBoundingClientRect();
      const x = (event.clientX - box.left) * 1280 / box.width;
      const y = (event.clientY - box.top) * 720 / box.height;
      if (y > 635 && x > 1010) this.edges.add('KeyX');
      else if (y > 635 && x > 825) { this.held.add('ArrowDown'); canvas.setPointerCapture(event.pointerId); }
      else { this.edges.add('pointer'); this.edges.add('Space'); }
    });
    const release = () => this.held.delete('ArrowDown');
    canvas.addEventListener('pointerup', release);
    canvas.addEventListener('pointercancel', release);
  }
  read() {
    const held = (...keys) => keys.some(k => this.held.has(k));
    const edge = (...keys) => keys.some(k => this.edges.has(k));
    const result = { jump: edge('Space', 'KeyW', 'ArrowUp'), duck: held('KeyS', 'ArrowDown'), dash: edge('ShiftLeft', 'ShiftRight', 'KeyX'), axis: Number(held('KeyD', 'ArrowRight')) - Number(held('KeyA', 'ArrowLeft')), start: edge('Enter', 'pointer'), restart: edge('KeyR'), pause: edge('KeyP'), mute: edge('KeyM') };
    this.edges.clear();
    return result;
  }
}
