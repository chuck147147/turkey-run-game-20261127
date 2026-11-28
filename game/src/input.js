export class Input {
  constructor(canvas,onGesture){
    this.held=new Set();
    this.edges=new Set();
    const allowed=['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter','ShiftLeft','ShiftRight','KeyW','KeyA','KeyS','KeyD','KeyX','KeyP','KeyR','KeyM'];
    window.addEventListener('keydown',e=>{
      if(!allowed.includes(e.code))return;e.preventDefault();onGesture();if(!this.held.has(e.code))this.edges.add(e.code);this.held.add(e.code);
    });
    window.addEventListener('keyup',e=>this.held.delete(e.code));
    window.addEventListener('blur',()=>{
      this.held.clear();this.edges.add('blur');
    });
    canvas.addEventListener('pointerdown',e=>{
      e.preventDefault();onGesture();this.edges.add('click');
    });
  }
  take(){
    const h=(...k)=>k.some(x=>this.held.has(x)),e=(...k)=>k.some(x=>this.edges.has(x));
    const frame={
      jump:e('Space','KeyW','ArrowUp','click'),start:e('Enter','click'),duck:h('KeyS','ArrowDown'),dash:e('ShiftLeft','ShiftRight','KeyX'),move:Number(h('KeyD','ArrowRight'))-Number(h('KeyA','ArrowLeft')),pause:e('KeyP'),restart:e('KeyR'),mute:e('KeyM'),blur:e('blur')
    };
    this.edges.clear();
    return frame;
  }
}
