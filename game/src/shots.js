import {
  STEP
}
from './config.js';
// Inputs only: screenshot autopilots use the same physics, collisions and AI as a player.
export function autopilot(world,bad=false){
  const p=world.turkey,look=bad?22:(world.speed||250)*.28;
  const threat=world.hazards.find(h=>h.x+h.width>world.position-25&&h.x-world.position<look&&h.type!=='mud');
  const knife=threat?.type==='knife'||threat?.type==='lowHay';
  const pot=threat?.type==='pot';
  return {
    jump:p.grounded&&!!((threat&&!knife&&!pot)||(!bad&&world.farmer.state==='LUNGE')),dash:!bad&&p.cooldown===0&&world.farmer.gap<160&&!threat&&p.grounded,duck:!bad&&knife&&!world.hidingSpot(),move:bad?-1:0
  };
}
export function stageShot(name,world){
  if(name==='start'){
    world.time=3;
    return 'TITLE';
  }
  const target=name==='kitchen'?700:name==='end'?1000:440;
  let frames=0;
  while(!world.result&&frames++<36000){
    world.update(STEP,autopilot(world,name==='end'));
    if(name==='play'&&world.time>=20)break;
    if(name==='kitchen'&&world.distance>=target)break;
  }
  return world.result?'OVER':'PLAY';
}
