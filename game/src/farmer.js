import {
  PALETTE as C,TUNING
}
from './config.js';
import {
  clamp
}
from './random.js';
export class Farmer {
  constructor(){
    this.gap=220;
    this.state='CHASE';
    this.timer=0;
    this.recovery=0;
    this.searched=false;
  }
  update(dt,world){
    const p=world.turkey;
    this.recovery=Math.max(0,this.recovery-dt);
    if(p.hidden){
      if(this.state!=='SEARCH'){
        this.state='SEARCH';
        this.timer=0;
        this.searched=false;
        world.popup('SHHH… HOLD DOWN',C.cream);
      }
      this.timer+=dt;
      if(this.timer>1.5){
        this.searched=true;
        this.gap=Math.min(270,this.gap+90*dt);
      }
      return;
    }
    if(this.state==='SEARCH'){
      this.gap=this.searched?260:Math.max(28,this.gap-100);
      this.state='CHASE';
      this.recovery=this.searched?2:0;
    }
    if(this.state==='LUNGE'){
      this.timer+=dt;
      if(this.timer>=.48){
        if(p.y<world.ground-65||p.dashTime>0){
          this.gap=150;
          world.bonus+=5;
          world.popup('CLOSE ONE! +5',C.gold);
        }
        else{
          world.hit('NETTED!');
          this.gap=115;
        }
        this.state='CHASE';
        this.recovery=1.2;
      }
      return;
    }
    this.gap+=dt*((p.dashTime>0?115:0)+(p.y<world.ground-65?12:0)+(world.move||0)*7-6-world.distance*.004-(world.mud>0?45:0));
    this.gap=clamp(this.gap,18,TUNING.maxGap);
    if(this.gap<48&&this.recovery===0){
      this.state='LUNGE';
      this.timer=0;
      world.sound?.playYell();
      world.popup('NET INCOMING — JUMP!',C.orange);
    }
  }
}
export function drawFarmer(ctx,x,y,t,{
  scale=1,state='CHASE',timer=0,plate=false
}
={
}){
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(scale,scale);
  ctx.lineCap='round';
  ctx.lineJoin='round';
  ctx.lineWidth=5;
  ctx.strokeStyle=C.ink;
  const rect=(x,y,w,h,c)=>{
    ctx.fillStyle=c;
    ctx.fillRect(x,y,w,h);
    ctx.strokeRect(x,y,w,h);
  };
  const oval=(x,y,rx,ry,c)=>{
    ctx.beginPath();
    ctx.ellipse(x,y,rx,ry,0,0,7);
    ctx.fillStyle=c;
    ctx.fill();
    ctx.stroke();
  };
  for(let i=0;i<2;i++){
    const swing=state==='SEARCH'?0:Math.sin(t*13+i*3.14)*13;
    rect(-20+i*28+swing,-46,20,39,'#435e67');
    oval(-8+i*28+swing,-5,19,8,C.ink);
  }
  rect(-29,-110,61,67,C.red);
  rect(-23,-79,49,39,'#527785');
  rect(-21,-108,10,40,'#527785');
  rect(15,-108,10,40,'#527785');
  oval(2,-134,27,29,'#e5b07b');
  rect(-28,-168,59,18,C.gold);
  oval(2,-150,45,7,C.gold);
  ctx.beginPath();
  ctx.moveTo(-15,-142);
  ctx.lineTo(-4,-138);
  ctx.moveTo(9,-138);
  ctx.lineTo(21,-143);
  ctx.stroke();
  oval(-6,-131,2,3,C.ink);
  oval(15,-131,2,3,C.ink);
  ctx.beginPath();
  ctx.moveTo(26,-96);
  ctx.lineTo(49,-112-Math.sin(t*5)*5);
  ctx.lineTo(61,-100);
  ctx.stroke();
  if(plate){
    oval(65,-91,42,10,C.cream);
  }
  else{
    ctx.beginPath();
    ctx.moveTo(57,-95);
    ctx.lineTo(101+(state==='LUNGE'?timer*110:0),-180);
    ctx.stroke();
    ctx.save();
    ctx.translate(110+(state==='LUNGE'?timer*110:0),-187);
    ctx.rotate(.4);
    oval(0,0,34,43,'#f7ead144');
    ctx.lineWidth=1.5;
    for(let i=-20;i<=20;i+=10){
      ctx.beginPath();
      ctx.moveTo(i,-30);
      ctx.lineTo(i,30);
      ctx.moveTo(-25,i);
      ctx.lineTo(25,i);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.fillStyle=C.cream;
  ctx.beginPath();
  ctx.roundRect(-27,-220,74,36,12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle=C.ink;
  ctx.font='bold 21px sans-serif';
  ctx.textAlign='center';
  ctx.fillText(state==='SEARCH'?'?':state==='LUNGE'?'GOBBLE!':'!',10,-195);
  ctx.restore();
}
