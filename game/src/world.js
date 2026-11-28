import {
  GROUND,TUNING,stageAt,PALETTE as C
}
from './config.js';
import {
  mulberry32,choose,range
}
from './random.js';
import {
  Turkey
}
from './turkey.js';
import {
  Farmer
}
from './farmer.js';
export class World {
  constructor(seed=2026,sound=null){
    this.seed=seed;
    this.rng=mulberry32(seed);
    this.sound=sound;
    this.turkey=new Turkey();
    this.farmer=new Farmer();
    this.ground=GROUND;
    this.position=0;
    this.distance=0;
    this.time=0;
    this.bonus=0;
    this.corn=0;
    this.wave=0;
    this.mud=0;
    this.shake=0;
    this.result=null;
    this.events=[];
    this.particles=[];
    this.hazards=[];
    this.pickups=[];
    this.spots=[];
    this.banner='GOBBLE! RUN FOR YOUR LIFE';
    this.bannerTime=2.7;
    this.generateLevel();
  }
  get stage(){
    return stageAt(this.distance);
  }
  get score(){
    return Math.floor(this.distance)+this.bonus;
  }
  generateLevel(){
    let x=1200;
    while(x<17800){
      const d=x/TUNING.metre,stage=stageAt(d).name;
      const type=choose(this.rng,stage==='FARMYARD'?['fence','hay','lowHay','mud']:stage==='BARN'?['knife','hay','mud','lowHay']:['oven','pot','knife','oven']);
      this.hazards.push({
        x,type,width:type==='oven'?100:type==='mud'?110:65,height:type==='fence'?72:60,phase:range(this.rng,0,6),passed:false,trigger:null
      });
      const gap=range(this.rng,440,580)-Math.floor(d/100)*8;
      for(let i=0;i<3;i++)this.pickups.push({
        x:x+150+i*45,y:GROUND-45,type:'corn',taken:false
      });
      if(this.rng()<.24)this.pickups.push({
        x:x+230,y:GROUND-130,type:d>650&&this.rng()<.45?'pie':'feather',taken:false
      });
      this.spots.push({
        x:x+gap*.72,type:stage==='KITCHEN'?'table':this.rng()<.5?'bush':'stack'
      });
      x+=gap;
    }
  }
  hidingSpot(){
    return this.spots.find(s=>Math.abs(s.x-this.position)<65);
  }
  popup(text,color=C.cream){
    this.events.push({
      text,color,life:1.3,y:350
    });
  }
  hit(message){
    const p=this.turkey;
    if(p.invincible>0||p.hidden||this.result)return;
    p.lives--;
    p.invincible=TUNING.invincibility;
    p.knock=.22;
    this.farmer.gap=Math.max(22,this.farmer.gap-65);
    this.shake=.35;
    this.popup(message,C.orange);
    this.sound?.playYell();
    if(p.lives<=0){
      this.result='CAUGHT';
      this.sound?.playCaught();
    }
  }
  knifeBottom(h){
    return GROUND-170+Math.cos(this.time*3+h.phase)*120;
  }
  update(dt,input={
  }){
    if(this.result)return;
    this.time+=dt;
    this.move=input.move||0;
    this.bannerTime=Math.max(0,this.bannerTime-dt);
    this.shake=Math.max(0,this.shake-dt);
    this.mud=Math.max(0,this.mud-dt);
    this.events.forEach(e=>{
      e.life-=dt;e.y-=24*dt;
    });
    this.events=this.events.filter(e=>e.life>0);
    this.particles.forEach(p=>{
      p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=250*dt;p.life-=dt;
    });
    this.particles=this.particles.filter(p=>p.life>0);
    this.turkey.update(dt,input,this);
    const p=this.turkey;
    this.speed=(TUNING.baseSpeed+this.wave*TUNING.waveSpeed)*(1+this.move*.12)*(this.mud>0?.58:1)*(p.dashTime>0?1.8:1)+(p.knock>0?150:0);
    if(!p.hidden)this.position+=this.speed*dt;
    this.distance=Math.min(1000,this.position/TUNING.metre);
    const wave=Math.floor(this.distance/100);
    if(wave>this.wave){
      this.wave=wave;
      this.banner=wave===3?'INTO THE BARN':this.distance>=650&&this.distance<710?'THE KITCHEN — KEEP MOVING!':'FASTER!';
      this.bannerTime=1.6;
    }
    if(this.distance>=650&&!this.kitchenAnnounced){
      this.kitchenAnnounced=true;
      this.banner='THE KITCHEN — KEEP MOVING!';
      this.bannerTime=2;
    }
    this.checkCollisions();
    this.farmer.update(dt,this);
    if(this.distance>=1000&&!this.result){
      this.result='ESCAPED';
      this.sound?.playEscape();
    }
  }
  checkCollisions(){
    const p=this.turkey,b=p.hitbox();
    for(const h of this.hazards){
      const dx=h.x-this.position+(h.type==='knife'?Math.sin(this.time*3+h.phase)*38:0);
      if(dx>850||dx< -180)continue;
      if(h.type==='pot'&&h.trigger===null&&dx<350)h.trigger=this.time;
      if(h.type==='knife'&&!h.swished&&dx<160){
        h.swished=true;
        this.sound?.playSwish();
      }
      const overlap=dx<b.right&&dx+h.width>b.left;
      let hit=false;
      if(overlap&&!p.hidden){
        if(h.type==='mud'){
          if(p.grounded)this.mud=.35;
        }
        else if(h.type==='knife'){
          const bottom=this.knifeBottom(h);
          hit=b.top<bottom&&b.bottom>bottom-100;
          if(!hit&&Math.min(Math.abs(b.top-bottom),Math.abs(b.bottom-(bottom-100)))<38)h.nearMiss=true;
        }
        else if(h.type==='pot'){
          const age=this.time-h.trigger;
          const y=-100+Math.max(0,age-.72)*1000;
          hit=y> b.top&&y-55<b.bottom;
        }
        else if(h.type==='lowHay'){
          hit=!p.duck&&b.bottom>GROUND-95&&b.top<GROUND-42;
        }
        else hit=b.bottom>GROUND-h.height;
        if(hit)this.hit(h.type==='oven'?'HOT HOT HOT!':h.type==='knife'?'WATCH THE BLADE!':'OOF!');
      }
      if(!h.passed&&dx+h.width< -28){
        h.passed=true;
        if(!hit&&p.y<GROUND-20)this.farmer.gap=Math.min(270,this.farmer.gap+14);
        if(h.type==='knife'&&h.nearMiss&&!h.damaged){
          this.bonus+=5;
          this.popup('CLOSE ONE! +5',C.gold);
        }
      }
      if(hit)h.damaged=true;
    }
    for(const item of this.pickups){
      if(item.taken||p.hidden)continue;
      if(Math.abs(item.x-this.position)<43&&Math.abs(item.y-(p.y-38))<60){
        item.taken=true;
        if(item.type==='pie'){
          p.lives=Math.min(3,p.lives+1);
          this.popup('SECOND HELPING! +♥',C.gold);
        }
        else{
          this.bonus+=item.type==='corn'?10:50;
          if(item.type==='corn')this.corn++;
          else this.popup('GOLDEN FEATHER +50',C.gold);
        }
        this.sound?.playPickup();
        for(let i=0;i<7;i++)this.particles.push({
          x:350,y:p.y-40,vx:range(this.rng,-90,90),vy:range(this.rng,-150,-40),life:.6
        });
      }
    }
  }
}
