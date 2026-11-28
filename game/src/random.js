export function mulberry32(seed){
  return function(){
    let t=seed+=0x6D2B79F5;
    t=Math.imul(t^t>>>15,t|1);
    t^=t+Math.imul(t^t>>>7,t|61);
    return((t^t>>>14)>>>0)/4294967296;
  };
}
export const range=(rng,a,b)=>a+rng()*(b-a);
export const choose=(rng,items)=>items[Math.floor(rng()*items.length)];
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
