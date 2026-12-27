import {targetContact} from './adventure-targeting.js';
export const HEART_ORBIT_END=1;
export const HEART_LAUNCH_END=1.24;
export const HEART_FIRST_IMPACT=1.72;
// Only the span between the first and final landings is fixed.
export const HEART_IMPACT_DURATION=2.5;
export const heartMeteorInterval=count=>HEART_IMPACT_DURATION/Math.max(1,count-1);
export function heartMeteorSummary(balance){
 return balance.meteorCount+'발 · 발당 '+Math.round(balance.meteorMultiplier*100)+'% · '+HEART_IMPACT_DURATION+'초';
}
export const HEART_FALL_TIME=.42;
export const HEART_IMPACT_RADIUS=112;
const offsets=[[-48,-30],[54,-27],[-52,29],[55,27],[0,-38]];
export function createHeartMeteor(origin,count=5){
 const interval=heartMeteorInterval(count);
 return {origin:{x:origin.x,y:origin.y},age:0,next:0,impacts:Array.from({length:count},(_,i)=>{const [dx,dy]=offsets[i%offsets.length];return ({
  x:Math.max(90,Math.min(2510,origin.x+dx)),y:Math.max(160,Math.min(1710,origin.y+dy)),at:HEART_FIRST_IMPACT+i*interval,
 });})};
}
export function stepHeartMeteor(sequence,dt,onImpact){
 sequence.age+=dt;
 while(sequence.next<sequence.impacts.length&&sequence.age+1e-9>=sequence.impacts[sequence.next].at){
  const impact=sequence.impacts[sequence.next++];onImpact(impact,sequence.next,sequence.next===sequence.impacts.length);
 }
 return sequence.next===sequence.impacts.length;
}
export function heartImpactTargets(impact,enemies){return enemies.filter(enemy=>enemy.hp>0&&(enemy.hitHalfWidth!==undefined?targetContact(impact,enemy).distance<=HEART_IMPACT_RADIUS:Math.hypot(enemy.x-impact.x,enemy.y-impact.y)<=HEART_IMPACT_RADIUS+(enemy.radius??0)));}
