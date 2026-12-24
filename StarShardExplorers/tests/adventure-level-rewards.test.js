import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {DEFENSE_WAVES} from '../shared/adventure-field.js';
import {initialAdventure,applyAdventureAction,mapStardustReward,mapRewardFactor} from '../shared/adventure-progression.js';
import {createSeededMine,prepareMineLevel,mineCollectedReward} from '../shared/adventure-mine-field.js';
import {stepMine} from '../src/adventure-mine.js';

const role='player',mineRate=3;
const defenseIds=DEFENSE_WAVES.flatMap((count,w)=>Array.from({length:count},(_,i)=>'defense-'+(w+1)+'-'+i));
const gas=vm.createContext({});
vm.runInContext(fs.readFileSync(new URL('../gas/Code.gs',import.meta.url),'utf8'),gas);

function start(apply,mode,level,recommended=level){
 const n=recommended-1,paid=1000*n+25*n*(n-1);
 const home={hearts:0,adventure:{...initialAdventure(),statInvestment:{momo:paid,kuki:paid}}};
 apply(home,{type:'adventureStart',mode,level,actionId:'reward-start-0001'},1000,()=> 'abcdef01-test',role);
 return home;
}

test('matched rewards grow every level from 1x to 5.5x including former band boundaries',()=>{
 for(let level=1;level<=100;level++){
  for(const base of [180,200,220,240,270,290,310,330]){
   const value=mapStardustReward(base,level,level);
   assert.equal(value,Math.floor(base*(level+21)/22));
   if(level>1)assert.ok(value>mapStardustReward(base,level-1,level-1));
   assert.equal(gas.mapStardustReward(base,level,level),value);
  }
  assert.equal(mineCollectedReward(100,1,level),Math.floor(100*mineRate*(level+21)/22));
 }
});

test('defense payouts ignore clear time and match the selected slot and map discount',()=>{
 for(const apply of [applyAdventureAction,gas.applyAdventureAction]){
  for(const [level,recommended] of [[1,1],[10,10],[11,11],[12,13],[12,14],[100,100]]){
   for(const playTimeMs of [90000,140000,240000])for(let i=0;i<12;i++){
    const home=start(apply,'defense',level,recommended);
    const run=home.adventure.runs[role];
    const action={type:'adventureFinish',actionId:'reward-finish-0001',runId:run.id,cleared:defenseIds,playTimeMs};
    apply(home,action,playTimeMs+1000,()=>'',role,()=>(i+.5)/12);
    const reward=home.adventure.runs[role].reward;
    const gap=recommended-level;
    const expected=Math.floor([270,290,310,330][i%4]*(level+21)/22/2**gap);
    assert.equal(reward.index,i);
    assert.equal(reward.segments.length,12);
    assert.equal(reward.segments[i],'shard'+[270,290,310,330][i%4]);
    assert.equal(home.hearts,0);
    assert.equal(home.adventure.stardust,expected);
    assert.equal(home.adventure.history[0].reward.stardust,expected);
   }
  }
 }
});

test('mine pickup counter, saved balance and retry agree after summing raw drops from several ores',()=>{
 for(const apply of [applyAdventureAction,gas.applyAdventureAction]){
  for(const [level,recommended] of [[1,1],[10,10],[11,11],[12,13],[12,14],[100,100]]){
   const home=start(apply,'mine',level,recommended),run=home.adventure.runs[role];
   const mine=prepareMineLevel(createSeededMine(run.seed),level);
   mine.rewardFactor=mapRewardFactor(level,recommended);
   mine.room=0;
   const cave=mine.caves[0],player={x:1350,y:1050};
   for(const ore of cave.ores.slice(0,8))cave.drops.push({...player,oreId:ore.id,value:1,age:0});
   cave.drops.push({x:700,y:500,oreId:cave.ores[8].id,value:1,age:0});
   stepMine(mine,player,.4);
   const expected=Math.floor(8*mineRate*(level+21)/22/2**(recommended-level));
   assert.equal(cave.drops.length,1);
   assert.equal(mine.total,expected);
   const action={type:'adventureFinish',runId:run.id,actionId:'reward-finish-0002',mineProof:mine.collectedByOre,brokenOres:[],playTimeMs:180000};
   const ore=cave.ores[0];
   assert.throws(()=>apply(home,{...action,mineProof:{[ore.id]:ore.deposit+1}},181000,()=>'',role),/원석별/);
   apply(home,action,181000,()=>'',role);
   apply(home,action,181001,()=>'',role);
   assert.equal(home.adventure.stardust,expected);
   assert.equal(home.adventure.history.length,1);
   assert.equal(home.adventure.runs[role].reward.stardust,expected);
  }
 }
});

test('a pending v1 mine already included its level bonus in the raw drops',()=>{
 const home=start(applyAdventureAction,'mine',21),run=home.adventure.runs[role];
 run.fieldVersion=1;
 const ore=createSeededMine(run.seed).caves[0].ores[0],raw=(Math.floor(ore.max/100)+1)*2;
 applyAdventureAction(home,{type:'adventureFinish',runId:run.id,actionId:'reward-finish-0003',mineProof:{[ore.id]:raw},brokenOres:[ore.id],playTimeMs:180000},181000,()=>'',role);
 assert.equal(home.adventure.stardust,Math.floor(raw*2.5));
});
