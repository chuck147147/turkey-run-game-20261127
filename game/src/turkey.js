import {
  GROUND,TUNING,PALETTE as C
}
from './config.js';
export class Turkey {
  constructor(){
    this.y=GROUND;
    this.vy=0;
    this.lives=3;
    this.invincible=0;
    this.cooldown=0;
    this.dashTime=0;
    this.hidden=false;
    this.duck=false;
    this.squash=0;
    this.knock=0;
  }
  get grounded(){
    return this.y>=GROUND;
  }
  update(dt,input,world){
    this.invincible=Math.max(0,this.invincible-dt);
    this.cooldown=Math.max(0,this.cooldown-dt);
    this.dashTime=Math.max(0,this.dashTime-dt);
    this.knock=Math.max(0,this.knock-dt);
    this.squash=Math.max(0,this.squash-dt);
    const spot=world.hidingSpot();
    this.hidden=!!(input.duck&&spot&&this.grounded);
    this.duck=!!input.duck;
    if(this.hidden)return;
    if(input.jump&&this.grounded){
      this.vy=TUNING.jump;
      world.sound?.playJump();
    }
    if(input.dash&&this.cooldown===0){
      this.dashTime=TUNING.dashDuration;
      this.cooldown=TUNING.dashCooldown;
      world.farmer.gap+=48;
      world.sound?.playDash();
      world.popup('TURBO TURKEY!',C.gold);
    }
    const wasAir=!this.grounded;
    this.vy+=TUNING.gravity*dt;
    this.y+=this.vy*dt;
    if(this.y>=GROUND){
      this.y=GROUND;
      this.vy=0;
      if(wasAir){
        this.squash=.15;
        world.sound?.playThud();
      }
    }
  }
  hitbox(){
    return {
      left:-23,right:26,top:this.y-(this.duck&&this.grounded?34:65),bottom:this.y-5
    };
  }
}
export function drawTurkey(ctx,x,y,t,{
  scale=1,panic=false,duck=false,air=false,hidden=false,squash=0
}
={
}){
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(scale*(squash?1.15:1),scale*(squash?.85:1));
  ctx.lineWidth=4;
  ctx.strokeStyle=C.ink;
  const oval=(x,y,rx,ry,color,rotation=0)=>{
    ctx.beginPath();
    ctx.ellipse(x,y,rx,ry,rotation,0,Math.PI*2);
    ctx.fillStyle=color;
    ctx.fill();
    ctx.stroke();
  };
  for(let i=0;i<7;i++){
    const a=-2.9+i*.31;
    oval(-15+Math.cos(a)*32,-42+Math.sin(a)*37,14,35,[C.red,C.orange,C.gold][i%3],a+Math.PI/2);
  }
  if(hidden){
    ctx.restore();
    return;
  }
  if(duck)ctx.scale(1.12,.65);
  for(let i=0;i<2;i++){
    const step=air?8:Math.sin(t*19+i*Math.PI)*12;
    ctx.beginPath();
    ctx.moveTo(i*18-8,-16);
    ctx.lineTo(i*18-10+step,-2);
    ctx.lineTo(i*18+3+step,0);
    ctx.strokeStyle=C.orange;
    ctx.lineWidth=7;
    ctx.stroke();
  }
  ctx.strokeStyle=C.ink;
  ctx.lineWidth=4;
  oval(0,-40,35,31,C.brown);
  oval(-5,-39,22,14,'#95603a',air?Math.sin(t*20)*.7:.35);
  oval(25,-73,20,25,C.orange);
  oval(39,-60,7,17,C.red,.3);
  ctx.beginPath();
  ctx.moveTo(40,-80);
  ctx.lineTo(61,-71);
  ctx.lineTo(40,-67);
  ctx.closePath();
  ctx.fillStyle=C.gold;
  ctx.fill();
  ctx.stroke();
  oval(28,-83,panic?11:9,12,C.cream);
  oval(34,-83,3,5,C.ink);
  ctx.restore();
}
