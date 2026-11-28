export const WIDTH=1280, HEIGHT=720, GROUND=568, PLAYER_X=350, STEP=1/60;
export const PALETTE={
  ink:'#302329',red:'#a63d2f',orange:'#e07b39',gold:'#f2b441',cream:'#f7ead1',brown:'#6b4a2f',green:'#526743'
};
export const TUNING={
  gravity:1900,jump:-760,baseSpeed:250,waveSpeed:12,metre:18,dashCooldown:3,dashDuration:.32,invincibility:1.5,maxGap:270
};
export const STAGES=[{
  name:'FARMYARD',start:0,end:300
},{
  name:'BARN',start:300,end:650
},{
  name:'KITCHEN',start:650,end:1000
}];
export const stageAt=d=>STAGES.find(s=>d<s.end)||STAGES[2];
