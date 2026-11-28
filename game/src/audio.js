export class SoundEngine {
  constructor(){
    this.muted=false;
    this.beat=0;
  }
  init(){
    if(!this.ctx){
      const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;
      if(!Audio)return;
      this.ctx=new Audio();
      this.master=this.ctx.createGain();
      this.master.gain.value=.18;
      this.master.connect(this.ctx.destination);
    }
    this.ctx.resume();
  }
  tone(freq,duration=.15,type='sine',slide=0,delay=0,volume=.5){
    if(!this.ctx||this.muted)return;
    const t=this.ctx.currentTime+delay,o=this.ctx.createOscillator(),g=this.ctx.createGain();
    o.type=type;
    o.frequency.setValueAtTime(freq,t);
    o.frequency.exponentialRampToValueAtTime(Math.max(30,freq+slide),t+duration);
    g.gain.setValueAtTime(volume,t);
    g.gain.exponentialRampToValueAtTime(.001,t+duration);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t+duration);
  }
  playGobble(){
    for(let i=0;i<6;i++)this.tone(160+i%2*110,.09,'triangle',-70,i*.065);
  }
  playJump(){
    this.tone(240,.2,'square',450,0,.2);
  }
  playPickup(){
    this.tone(780,.12,'sine',400);
    this.tone(1200,.12,'sine',200,.08);
  }
  noise(duration,cutoff){
    if(!this.ctx||this.muted)return;
    const b=this.ctx.createBuffer(1,this.ctx.sampleRate*duration,this.ctx.sampleRate),a=b.getChannelData(0);
    for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length);
    const s=this.ctx.createBufferSource(),f=this.ctx.createBiquadFilter();
    s.buffer=b;
    f.type='lowpass';
    f.frequency.value=cutoff;
    s.connect(f).connect(this.master);
    s.start();
  }
  playDash(){
    this.noise(.3,1800);
  }
  playThud(){
    this.tone(90,.12,'triangle',-50);
  }
  playSwish(){
    this.noise(.13,3000);
  }
  playYell(){
    this.tone(150,.3,'sawtooth',-60,0,.3);
  }
  playCaught(){
    [320,260,190,90].forEach((f,i)=>this.tone(f,.35,'triangle',-20,i*.17));
  }
  playEscape(){
    [262,330,392,523,659,784].forEach((f,i)=>this.tone(f,.3,'triangle',0,i*.13));
  }
  startMusic(){
    if(this.timer)return;
    this.timer=setInterval(()=>{
      const notes=[262,330,392,330,440,392,330,294];this.tone(notes[this.beat%8],.18,'triangle',0,0,.16);if(this.beat%2===0)this.tone(this.beat%8<4?131:98,.25,'sine',0,0,.25);this.beat++;
    },240);
  }
  stopMusic(){
    clearInterval(this.timer);
    this.timer=null;
  }
  setMuted(value){
    this.muted=value;
    if(this.master)this.master.gain.value=value?0:.18;
  }
}
