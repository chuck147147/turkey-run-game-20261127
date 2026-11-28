import {
  WIDTH,HEIGHT,GROUND,PLAYER_X,PALETTE as C
}
from './config.js';
import {
  drawTurkey
}
from './turkey.js';
import {
  drawFarmer
}
from './farmer.js';
export class Renderer {
  constructor(canvas){
    this.ctx=canvas.getContext('2d');
  }
  text(text,x,y,size=24,color=C.cream,align='left'){
    const c=this.ctx;
    c.fillStyle=color;
    c.font=`900 ${size}px 'Trebuchet MS',sans-serif`;
    c.textAlign=align;
    c.fillText(text,x,y);
  }
  box(x,y,w,h,color,r=12){
    const c=this.ctx;
    c.fillStyle=color;
    c.strokeStyle=C.ink;
    c.lineWidth=4;
    c.beginPath();
    c.roundRect(x,y,w,h,r);
    c.fill();
    c.stroke();
  }
  ellipse(x,y,rx,ry,color){
    const c=this.ctx;
    c.fillStyle=color;
    c.beginPath();
    c.ellipse(x,y,rx,ry,0,0,7);
    c.fill();
    c.strokeStyle=C.ink;
    c.lineWidth=3;
    c.stroke();
  }
  background(w,woods=false){
    const c=this.ctx,s=woods?'WOODS':w.stage.name,t=w.time,offset=w.position;
    const g=c.createLinearGradient(0,0,0,GROUND);
    g.addColorStop(0,s==='FARMYARD'?'#aa8795':s==='KITCHEN'?'#d59b61':s==='WOODS'?'#6c8080':'#513b44');
    g.addColorStop(1,s==='FARMYARD'?'#f0bc89':'#ab7351');
    c.fillStyle=g;
    c.fillRect(0,0,WIDTH,HEIGHT);
    if(s==='FARMYARD'||s==='WOODS'){
      this.ellipse(1020-offset*.02%100,150,64,64,'#f6d496');
      for(let i=-1;i<9;i++){
        let x=i*220-offset*.17%220;
        c.fillStyle='#776878';
        c.beginPath();
        c.moveTo(x-180,450);
        c.quadraticCurveTo(x,180,x+200,450);
        c.fill();
        this.box(x+50,300,18,240,C.brown,2);
        for(let j=0;j<3;j++)this.ellipse(x+55+(j-1)*38,290+j%2*35,64,65,[C.orange,C.red,'#b59151'][j]);
      }
      for(let i=-1;i<18;i++){
        const x=i*100-offset*.45%100;
        this.box(x,465,12,95,'#b18660',2);
      }
      this.box(0,488,1280,12,'#b18660',0);
      this.box(0,530,1280,10,'#b18660',0);
    }
    else if(s==='BARN'){
      for(let i=-1;i<10;i++){
        let x=i*170-offset*.35%170;
        this.box(x,110,160,450,'#794737',0);
        for(let k=0;k<4;k++)this.box(x+k*40,130,4,400,'#8f5940',0);
      }
      this.box(0,170,1280,35,'#392c30',0);
      for(let i=0;i<7;i++)this.box(i*210-offset*.15%210,185,100,55,'#aa7e39',5);
      for(let i=0;i<5;i++)this.box(i*370-offset*.5%370,150,24,420,'#382b2a',0);
    }
    else{
      c.fillStyle='#e6c698';
      c.fillRect(0,280,1280,290);
      for(let x=-80;x<1350;x+=80)for(let y=290;y<560;y+=70){
        c.strokeStyle='#bc976e';
        c.lineWidth=2;
        c.strokeRect(x-offset*.15%80,y,80,70);
      }
      for(let i=-1;i<4;i++){
        let x=i*440-offset*.23%440;
        this.box(x,145,165,160,C.brown,4);
        this.box(x+12,157,141,136,'#829296',2);
        this.box(x+78,157,9,136,C.cream,0);
        this.box(x+12,218,140,8,C.cream,0);
        this.ellipse(x+260,245,31,39,'#514747');
        this.box(x+254,159,12,50,'#514747',3);
      }
      this.box(0,540,1280,30,'#8b513b',0);
    }
    c.fillStyle='#6b4a2f';
    c.fillRect(0,GROUND,1280,152);
    c.fillStyle=s==='KITCHEN'?'#d59b68':'#bd804b';
    c.fillRect(0,GROUND,1280,14);
    for(let i=-1;i<25;i++){
      const x=i*65-offset%65;
      c.fillStyle='#8f603b';
      c.fillRect(x,605+(i%3)*22,32,5);
    }
    for(let i=0;i<22;i++){
      const x=((i*157-t*(20+i%4*10))%1400+1400)%1400,y=110+(i*73+t*20)%420;
      c.save();
      c.translate(x,y);
      c.rotate(i+t);
      c.fillStyle=s==='FARMYARD'||woods?[C.orange,C.gold,C.red][i%3]:'#f7ead144';
      c.beginPath();
      c.ellipse(0,0,s==='FARMYARD'||woods?7:2,3,0,0,7);
      c.fill();
      c.restore();
    }
  }
  drawHazard(h,w){
    const x=PLAYER_X+h.x-w.position+(h.type==='knife'?Math.sin(w.time*3+h.phase)*38:0),c=this.ctx;
    if(x< -180||x>1400)return;
    if(h.type==='fence'){
      for(let i=0;i<3;i++)this.box(x+i*25,GROUND-80,13,80,C.cream,3);
      this.box(x-6,GROUND-58,82,12,C.red,2);
      this.box(x-6,GROUND-25,82,12,C.red,2);
    }
    if(h.type==='hay'||h.type==='lowHay'){
      const y=h.type==='lowHay'?GROUND-96:GROUND-60;
      this.box(x,y,72,54,C.gold,9);
      this.box(x+15,y,7,54,'#ad7836',1);
      this.box(x+50,y,7,54,'#ad7836',1);
      if(h.type==='lowHay'){
        this.box(x+65,GROUND-95,8,95,C.brown,1);
        this.text('↓',x+33,y-12,30,C.cream,'center');
      }
    }
    if(h.type==='mud'){
      this.ellipse(x+50,GROUND+4,60,10,'#45332d');
      this.ellipse(x+28,GROUND,13,3,'#a27650');
    }
    if(h.type==='oven'){
      this.box(x,GROUND-65,100,65,'#373039',5);
      this.box(x+9,GROUND-46,82,36,C.orange,4);
      for(let i=0;i<4;i++)this.ellipse(x+22+i*18,GROUND-28+Math.sin(w.time*7+i)*5,7,12,C.gold);
      this.box(x-5,GROUND-73,110,12,C.ink,3);
      this.ellipse(x+48,GROUND-79,24,8,C.gold);
      this.text('HOT!',x+50,GROUND-105,18,C.gold,'center');
    }
    if(h.type==='knife'){
      const bottom=w.knifeBottom(h);
      c.strokeStyle=C.brown;
      c.lineWidth=6;
      c.beginPath();
      c.moveTo(x+32,100);
      c.lineTo(x+32,bottom-110);
      c.stroke();
      this.box(x+20,bottom-125,24,35,C.brown,4);
      c.fillStyle='#dce4dd';
      c.strokeStyle=C.ink;
      c.lineWidth=4;
      c.beginPath();
      c.moveTo(x+15,bottom-92);
      c.lineTo(x+48,bottom-92);
      c.lineTo(x+48,bottom-30);
      c.quadraticCurveTo(x+45,bottom,x+15,bottom);
      c.closePath();
      c.fill();
      c.stroke();
      this.text('✦',x+25,bottom-60,22,'#fff');
      this.text('↕',x+32,GROUND+35,30,C.gold,'center');
    }
    if(h.type==='pot'){
      const age=h.trigger===null?0:w.time-h.trigger;
      this.ellipse(x+32,GROUND,40,8,age<.72?'#e07b3988':'#30232977');
      this.text('!',x+32,GROUND-12,26,C.orange,'center');
      if(h.trigger!==null&&age<1.65){
        const y=Math.min(GROUND,-100+Math.max(0,age-.72)*1000);
        this.box(x,y-55,65,55,'#66767a',8);
        this.box(x-8,y-57,80,8,C.cream,2);
      }
    }
  }
  drawSpot(s,w){
    const x=PLAYER_X+s.x-w.position;
    if(x< -160||x>1400)return;
    if(s.type==='table'){
      this.box(x-60,GROUND-90,12,90,C.brown,2);
      this.box(x+50,GROUND-90,12,90,C.brown,2);
      this.box(x-75,GROUND-100,150,18,C.cream,5);
    }
    else if(s.type==='bush'){
      for(let i=0;i<3;i++)this.ellipse(x-38+i*38,GROUND-25-i%2*15,38,35,C.green);
    }
    else{
      this.box(x-65,GROUND-58,130,58,'#c59840',14);
      this.box(x-40,GROUND-90,80,40,C.gold,12);
      for(let i=0;i<5;i++)this.box(x-48+i*24,GROUND-55,4,50,'#967035',0);
    }
    this.text('HOLD ↓ TO HIDE',x,GROUND+46,13,C.cream,'center');
  }
  hud(w,best,muted){
    this.box(24,20,1232,78,'#302329ed',16);
    this.text('SCORE',48,46,13,C.gold);
    this.text(String(w.score).padStart(5,'0'),48,78,28);
    this.text('DISTANCE',213,46,13,C.gold);
    this.text(`${Math.floor(w.distance)} / 1000 m`,213,77,25);
    this.text('♥'.repeat(w.turkey.lives)+'♡'.repeat(3-w.turkey.lives),460,75,34,C.orange);
    this.text(w.stage.name,685,50,20,C.gold,'center');
    this.text('BEST '+best,685,77,14,C.cream,'center');
    this.text('FARMER GAP',805,44,13,C.cream);
    this.box(805,57,188,16,'#6b4a2f',8);
    const c=this.ctx;
    c.fillStyle=w.farmer.gap<75?C.red:C.gold;
    c.fillRect(809,61,180*w.farmer.gap/270,8);
    this.text(w.farmer.state,1008,72,15,C.orange);
    this.text(w.turkey.cooldown?`DASH ${w.turkey.cooldown.toFixed(1)}`:'● DASH READY',1125,48,14,w.turkey.cooldown?C.cream:C.gold);
    this.text(muted?'M: MUTED':'M: SOUND',1125,77,13,C.cream);
    this.box(28,665,1224,34,'#302329dd',10);
    this.text('SPACE / CLICK  jump     ↓ hide / duck     X / SHIFT  dash     A / D  pace     P  pause',640,688,16,C.cream,'center');
  }
  play(w){
    const c=this.ctx;
    if(w.distance>940){
      const exitX=PLAYER_X+18000-w.position;
      this.box(exitX-25,240,160,328,C.cream,6);
      this.box(exitX-12,253,134,302,'#526743',3);
      this.text('WOODS →',exitX+55,222,23,C.gold,'center');
      this.text('FREEDOM',exitX+55,300,16,C.cream,'center');
    }
    for(const s of w.spots)this.drawSpot(s,w);
    for(const h of w.hazards)this.drawHazard(h,w);
    for(const p of w.pickups){
      const x=PLAYER_X+p.x-w.position;
      if(p.taken||x< -50||x>1340)continue;
      const y=p.y+Math.sin(w.time*4+p.x)*4;
      if(p.type==='corn'){
        this.ellipse(x,y,8,18,C.gold);
        c.strokeStyle='#a97a2f';
        for(let i=-10;i<15;i+=7){
          c.beginPath();
          c.moveTo(x-6,y+i);
          c.lineTo(x+6,y+i);
          c.stroke();
        }
        this.ellipse(x-9,y+8,5,12,C.green);
      }
      else this.text(p.type==='pie'?'◒':'✦',x,y,35,C.gold,'center');
    }
    const f=w.farmer;
    drawFarmer(c,f.state==='SEARCH'?PLAYER_X-85+Math.max(0,f.timer-1.5)*130:PLAYER_X-f.gap,GROUND,w.time,{
      state:f.state,timer:f.timer
    });
    const p=w.turkey;
    if(p.invincible===0||Math.floor(w.time*14)%2===0)drawTurkey(c,PLAYER_X,p.y,w.time,{
      panic:f.gap<100,air:!p.grounded,duck:p.duck,hidden:p.hidden,squash:p.squash
    });
    if(p.dashTime>0){
      c.strokeStyle=C.gold;
      c.lineWidth=3;
      for(let i=0;i<8;i++){
        c.beginPath();
        c.moveTo(PLAYER_X-130-i*12,p.y-20-i*9);
        c.lineTo(PLAYER_X-55,p.y-20-i*9);
        c.stroke();
      }
    }
    for(const e of w.events)this.text(e.text,PLAYER_X,e.y,22,e.color,'center');
    for(const p of w.particles)this.text('✦',p.x,p.y,16,C.gold);
    if(w.bannerTime>0){
      this.box(350,130,580,53,C.gold,8);
      this.text(w.banner,640,165,25,C.ink,'center');
    }
    if(p.hidden)this.text(f.searched?'HE’S GONE — LET GO!':'SHHH… KEEP HOLDING ↓',640,230,24,C.gold,'center');
  }
  title(w){
    const c=this.ctx;
    this.box(45,35,242,34,C.red,4);
    this.text('A THANKSGIVING GETAWAY',166,58,13,C.cream,'center');
    this.text('RUN FAST. STAY OFF THE MENU.',1218,58,14,C.cream,'right');
    c.save();
    c.translate(640,175);
    c.rotate(-.035);
    c.font="900 116px 'Trebuchet MS',sans-serif";
    c.textAlign='center';
    c.lineWidth=15;
    c.strokeStyle=C.ink;
    c.strokeText('GOBBLE DASH',0,0);
    c.fillStyle=C.gold;
    c.fillText('GOBBLE DASH',0,0);
    c.restore();
    this.text('THE GREAT TURKEY ESCAPE',640,229,28,C.cream,'center');
    this.text("Thanksgiving is coming. Don't be dinner.",640,276,21,C.cream,'center');
    drawFarmer(c,276,586,w.time,{
      scale:1.35
    });
    drawTurkey(c,940,586+Math.sin(w.time*5)*5,w.time,{
      scale:2.1,panic:true
    });
    this.box(425,326,430,216,'#302329ee',18);
    this.text('ONE BIRD. THREE STAGES. NO SECONDS.',640,358,16,C.gold,'center');
    this.text('SPACE / W / ↑ / CLICK     Jump',458,399,18);
    this.text('S / ↓     Duck • hold near cover to hide',458,432,17);
    this.text('SHIFT / X     Dash        A / D     Pace',458,465,17);
    this.text('P   Pause        M   Sound        R   Restart',458,501,15,'#c2aaa0');
    this.box(425,564,430,61,C.gold,12);
    this.text('PRESS ENTER OR CLICK TO START',640,603,20,C.ink,'center');
    this.text('FARMYARD  →  BARN  →  KITCHEN  →  FREEDOM',640,676,17,C.cream,'center');
    this.text('GOBBLE!',1000,358+Math.sin(w.time*4)*4,27,C.gold,'center');
  }
  end(w,best){
    const escaped=w.result==='ESCAPED';
    this.box(328,123,624,440,'#302329ef',22);
    this.text(escaped?'YOU ESCAPED!':'CAUGHT!',640,203,62,escaped?C.gold:C.orange,'center');
    this.text(escaped?'Thanksgiving is cancelled — for you.':'Dinner is served...',640,247,23,C.cream,'center');
    this.text(escaped?'A VERY GOOD DAY TO BE A TURKEY.':'THE FARMER WOULD LIKE TO THANK YOU.',640,283,13,C.gold,'center');
    this.text(String(w.score).padStart(5,'0'),640,359,61,C.cream,'center');
    this.text('FINAL SCORE',640,386,14,C.gold,'center');
    this.text(`${Math.floor(w.distance)} m     •     ${w.corn} CORN     •     BEST ${best}`,640,436,22,C.cream,'center');
    this.box(392,477,496,57,C.gold,10);
    this.text('PRESS R OR CLICK TO RUN AGAIN',640,513,21,C.ink,'center');
    drawTurkey(this.ctx,190,590,w.time,{
      scale:1.8,panic:!escaped
    });
    drawFarmer(this.ctx,1080,590,w.time,{
      scale:1.65,plate:!escaped
    });
    if(escaped){
      for(let i=0;i<60;i++){
        this.ctx.fillStyle=[C.gold,C.red,C.orange][i%3];
        this.ctx.fillRect((i*173)%1280,(i*91)%620,8,13);
      }
    }
  }
  render(w,state,best=0,muted=false){
    const c=this.ctx;
    c.save();
    if(w.shake>0)c.translate(Math.sin(w.time*90)*7,Math.cos(w.time*73)*5);
    this.background(w,w.result==='ESCAPED');
    if(state==='TITLE')this.title(w);
    else if(state==='OVER')this.end(w,best);
    else{
      this.play(w);
      this.hud(w,best,muted);
      if(state==='PAUSED'){
        c.fillStyle='#302329bb';
        c.fillRect(0,0,WIDTH,HEIGHT);
        this.text('TAKING A BREATHER',640,330,52,C.gold,'center');
        this.text('Press P to resume your great escape',640,385,23,C.cream,'center');
      }
    }
    c.restore();
  }
}
