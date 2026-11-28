import {
  WIDTH,HEIGHT,STEP
}
from './config.js';
import {
  World
}
from './world.js';
import {
  Input
}
from './input.js';
import {
  SoundEngine
}
from './audio.js';
import {
  Renderer
}
from './render.js';
import {
  stageShot
}
from './shots.js';
export class Game {
  constructor(){
    this.canvas=document.querySelector('#game');
    this.status=document.querySelector('#status');
    this.renderer=new Renderer(this.canvas);
    this.sound=new SoundEngine();
    const params=new URLSearchParams(location.search);
    this.seed=Number(params.get('seed')??2026)>>>0;
    this.world=new World(this.seed,this.sound);
    this.state='TITLE';
    this.best=0;
    try{
      this.best=Number(localStorage.getItem('gobble-dash-best'))||0;
    }
    catch{
    }
    this.input=new Input(this.canvas,()=>{
      this.sound.init();this.sound.startMusic();
    });
    window.addEventListener('resize',()=>this.resize());
    this.resize();
    const shot=params.get('shot');
    if(['start','play','kitchen','end'].includes(shot)){
      this.world.sound=null;
      this.state=stageShot(shot,this.world);
      this.renderer.render(this.world,this.state,0,false);
      document.documentElement.dataset.shotReady='true';
      return;
    }
    this.previous=0;
    this.accumulator=0;
    requestAnimationFrame(t=>this.frame(t));
  }
  resize(){
    const scale=Math.min(innerWidth/WIDTH,innerHeight/HEIGHT);
    this.canvas.style.width=`${WIDTH*scale}px`;
    this.canvas.style.height=`${HEIGHT*scale}px`;
  }
  start(){
    this.world=new World(this.seed,this.sound);
    this.state='PLAY';
    this.sound.playGobble();
    this.status.textContent='Run! Space to jump, Down to hide, X to dash.';
  }
  frame(now){
    const elapsed=this.previous?Math.min(.1,(now-this.previous)/1000):0;
    this.previous=now;
    const input=this.input.take();
    if(input.mute)this.sound.setMuted(!this.sound.muted);
    if(input.restart||(this.state==='TITLE'&&input.start)||(this.state==='OVER'&&input.start))this.start();
    else if(input.pause&&['PLAY','PAUSED'].includes(this.state))this.state=this.state==='PLAY'?'PAUSED':'PLAY';
    if(input.blur&&this.state==='PLAY')this.state='PAUSED';
    this.pending={
      ...input,jump:input.jump||this.pending?.jump,dash:input.dash||this.pending?.dash
    };
    if(this.state==='PLAY'){
      this.accumulator+=elapsed;
      while(this.accumulator>=STEP){
        this.world.update(STEP,this.pending);
        this.pending.jump=false;
        this.pending.dash=false;
        this.accumulator-=STEP;
        if(this.world.result){
          this.state='OVER';
          this.best=Math.max(this.best,this.world.score);
          try{
            localStorage.setItem('gobble-dash-best',String(this.best));
          }
          catch{
          }
          this.status.textContent=`${this.world.result}. Score ${this.world.score}. Distance ${Math.floor(this.world.distance)} metres. Press R to retry.`;
          this.sound.stopMusic();
          break;
        }
      }
    }
    else{
      this.accumulator=0;
      this.pending=null;
      if(this.state==='TITLE')this.world.time+=elapsed;
    }
    const label=`${this.state}-${this.world.stage.name}-${this.world.turkey.lives}`;
    if(label!==this.label&&this.state==='PLAY'){
      this.label=label;
      this.status.textContent=`${this.world.stage.name}. ${this.world.turkey.lives} lives.`;
    }
    this.renderer.render(this.world,this.state,this.best,this.sound.muted);
    requestAnimationFrame(t=>this.frame(t));
  }
}
new Game();
