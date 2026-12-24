import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {prepareClearReward,CLEAR_MINIMUM_MS} from '../src/adventure-clear-transition.js';
import {rouletteRewards,mapStardustReward} from '../shared/adventure-progression.js';
const tick=()=>new Promise(setImmediate);
const source=fs.readFileSync('src/adventure-progress-view.js','utf8'),start=source.indexOf(' function roulette('),end=source.indexOf('\n refresh();return',start);
class Element{
 constructor(){this.children=new Map();this.open=false;this.style={setProperty(){}};}
 querySelector(selector){if(!this.children.has(selector)){const element=new Element();if(selector==='[data-clear-retry]')element.hidden=true;this.children.set(selector,element);}return this.children.get(selector);}
 addEventListener(){}setAttribute(){}showModal(){this.open=true;}close(){this.open=false;}remove(){this.removed=true;}
}
function screen(run){
 const dialogs=[],timers=[],requests=[];let now=0;
 const context=vm.createContext({document:{createElement(){const e=new Element();dialogs.push(e);return e;},body:{append(){}}},pause(){},getState:()=>({active:'momo',playTimeMs:120000,defense:run?.mode==='defense'?{wave:5}:null}),performance:{now:()=>now},wallet:{local:false,run,finish(){return new Promise((resolve,reject)=>requests.push({resolve,reject}));}},rouletteRewards,mapStardustReward,CLEAR_MINIMUM_MS,prepareClearReward:(fn,ms)=>prepareClearReward(fn,ms,delay=>new Promise(resolve=>timers.push({delay,resolve}))),refresh(){},timeLabel:()=> '2분 00초',});
 vm.runInContext(source.slice(start,end).replaceAll('import.meta.env.BASE_URL',"'/'"),context);context.roulette('run',[]);
 return {clear:dialogs[1],roulette:dialogs[0],timers,requests,time:value=>{now=value;}};
}
const reward={id:'heart3',label:'하트 3개',hearts:3,index:0,segments:['heart3','heart2'],stardust:50};
test('clear immediately shows readable amount and starts network preparation, but waits at least three seconds',async()=>{
 const h=screen();assert.ok(!h.clear.innerHTML.includes('data-clear-stars'));assert.ok(!h.clear.innerHTML.includes('확인 중'));assert.ok(h.clear.innerHTML.includes('보상 룰렛을 준비 중입니다.'));
 assert.equal(h.clear.open,true);assert.equal(h.roulette.open,false);assert.equal(h.requests.length,1);assert.equal(h.timers[0].delay,3000);
 h.requests[0].resolve(reward);await tick();assert.equal(h.roulette.open,false);
 h.time(3000);h.timers[0].resolve();await tick();assert.equal(h.roulette.open,true);assert.equal(h.clear.open,false);assert.equal(h.roulette.querySelector('.roulette-spin').disabled,false);
});
test('slow server keeps clear visible past three seconds until roulette is ready',async()=>{
 const h=screen();h.time(3000);h.timers[0].resolve();await tick();assert.equal(h.clear.open,true);assert.equal(h.roulette.open,false);
 h.requests[0].resolve(reward);await tick();assert.equal(h.roulette.open,true);assert.equal(h.clear.removed,true);
});
test('save failure stays on clear with retry, and retry does not require another full three-second wait',async()=>{
 const h=screen();h.time(4000);h.timers[0].resolve();h.requests[0].reject(Error('서버 연결 확인'));await tick();
 assert.equal(h.clear.open,true);assert.equal(h.clear.querySelector('[data-clear-retry]').hidden,false);assert.equal(h.roulette.open,false);
 h.clear.querySelector('[data-clear-retry]').onclick();assert.equal(h.timers[1].delay,0);
 h.requests[1].resolve(reward);h.timers[1].resolve();await tick();assert.equal(h.roulette.open,true);
});


test('lower levels also prepare a shard roulette without a fixed heart payout',async()=>{
 const h=screen({level:1,recommendedLevel:2});h.requests[0].resolve({id:'shard180',label:'별조각 90개',hearts:0,stardust:90,index:0,segments:['shard180','shard200','shard220','shard240']});h.timers[0].resolve();await tick();assert.equal(h.roulette.open,true);assert.notEqual(h.roulette.querySelector('.wheel-wrap').hidden,true);assert.equal(h.roulette.querySelector('.roulette-spin').textContent,'룰렛 돌리기');
});

test('defense wheel uses all four defense values with the chosen level and discount',async()=>{
 const h=screen({mode:'defense',level:12,recommendedLevel:13});
 h.requests[0].resolve({id:'shard270',stardust:202,segments:['shard270','shard290','shard310','shard330']});
 h.timers[0].resolve();await tick();
 const wheel=h.roulette.querySelector('.reward-wheel');
 assert.deepEqual([...wheel.innerHTML.matchAll(/> (\d+)<\/span>/g)].map(m=>+m[1]),[202,217,232,247]);
 assert.doesNotMatch(wheel.style.background,/undefined/);
});
