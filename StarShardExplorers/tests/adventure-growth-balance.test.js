import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {
 ADVENTURE_STATS,initialAdventure,adventureState,applyAdventureAction,
 statStardustCost,skillStardustCost,skillInvestmentTotal,investmentLevel,recommendedMapLevel
} from '../shared/adventure-progression.js';
import {EXPLORATION_FIELD_VERSION,explorationEnemyCount,createObstacles} from '../shared/adventure-field.js';
import {recoverPet} from '../src/adventure-model.js';
import {levelReadout} from '../src/adventure-level-view.js';
import {createEnemies} from '../src/adventure-enemies.js';

const role='player';
const legacy=(stardust=520)=>({
 stardust,investmentIncludesSkills:true,statInvestment:{momo:19920,kuki:20760},
 stats:{momo:{strength:20,vitality:8,stamina:10,dexterity:10,luck:20},kuki:{strength:20,vitality:10,stamina:20,dexterity:20,luck:2}},
 skills:{momo:{charge:4,ultimate:4},kuki:{charge:4,ultimate:3}},runs:{},hpPotions:2
});
const act=(home,type,body={},n=1)=>applyAdventureAction(home,{type,actionId:'balance-action-0000-'+n,...body},100000+n,()=> 'abcd1234-run-'+n,role,()=>0);

test('one shared settlement before spending, with no debit after the balance reaches zero',()=>{
 for(const [before,after,waived] of [[0,0,1257],[520,0,737],[1257,0,0],[2000,743,0]]){
  const old=legacy(before),p=adventureState(old);
  assert.deepEqual(old,legacy(before));
  assert.deepEqual(p.growthSettlement,{skillRefund:3868,statSurcharge:5125,waived});
  assert.equal(p.stardust,after);
  assert.deepEqual(p.statInvestment,{momo:20396,kuki:21541});
  assert.equal(recommendedMapLevel(p),16);
  assert.deepEqual(p.stats,old.stats);
  assert.deepEqual(p.skills,old.skills);
  assert.deepEqual(adventureState(JSON.parse(JSON.stringify(p))),p);
  const home={hearts:12,adventure:old};
  act(home,'adventureStart',{level:16,mode:'offense'});
  const runId=home.adventure.runs[role].id;
  act(home,'adventureFinish',{runId,cleared:['outpost-house']},2);
  const balance=home.adventure.stardust;
  assert.equal(balance,after+home.adventure.runs[role].reward.stardust);
  act(home,'adventureFinish',{runId,cleared:['outpost-house']},2);
  assert.equal(home.adventure.stardust,balance);
  assert.equal(home.adventure.growthSettlement.waived,waived);
 }
});
test('one pet can cover the other and a positive difference is credited once',()=>{
 const home={hearts:4,adventure:{stats:{momo:{strength:10}},skills:{kuki:{charge:4}},stardust:10}};
 act(home,'adventurePurchase',{product:'hpPotion',quantity:1});
 assert.equal(home.adventure.stardust,10+1323-409-5);
 assert.equal(home.adventure.growthSettlement.waived,0);
 assert.equal(home.hearts,4);
 act(home,'adventurePurchase',{product:'hpPotion',quantity:1},2);
 assert.equal(home.adventure.stardust,914);
 assert.equal(home.adventure.hpPotions,2);
});
test('each integer step, batch totals, max level, and independent refunds agree',()=>{
 for(let i=0;i<100;i++)assert.equal(statStardustCost(i),200+Math.round(900*i/99));
 for(const [kind,max] of [['charge',6750],['ultimate',9800]]){
  let cost=0;
  for(let i=1;i<=9;i++){
   cost+=skillStardustCost(kind,i);
   assert.equal(skillInvestmentTotal({[kind]:i+1}),cost);
   assert.equal(skillStardustCost(kind,1,i),cost);
  }
  assert.equal(cost,max);
 }
 const home={hearts:2,adventure:initialAdventure()};
 home.adventure.stardust=683600;
 const stats=Object.fromEntries(Object.keys(ADVENTURE_STATS).map(k=>[k,100]));
 const skills={charge:9,ultimate:9};
 act(home,'adventureInvestStardustBatch',{allocations:{momo:stats,kuki:stats}});
 act(home,'adventureSkillInvestStardustBatch',{allocations:{momo:skills,kuki:skills}},2);
 assert.equal(home.adventure.stardust,500);
 assert.equal(recommendedMapLevel(home.adventure),100);
 assert.equal(home.adventure.statInvestment.kuki,341550);
 assert.equal(investmentLevel(341549).level,99);
 assert.equal(investmentLevel(999999).level,100);
 act(home,'adventureReset',{pet:'momo',kind:'skills'},3);
 assert.equal(home.adventure.stardust,16550);
 assert.equal(home.adventure.statInvestment.momo,325000);
 act(home,'adventureReset',{pet:'momo',kind:'stats'},4);
 assert.equal(home.adventure.stardust,341050);
 assert.equal(home.adventure.statInvestment.momo,0);
 assert.equal(home.adventure.statInvestment.kuki,341550);
});
test('unapplied level preview follows each boundary both ways and ends with a full bar',()=>{
 const saved=investmentLevel(0);
 const preview=n=>levelReadout('모모',saved,investmentLevel(statStardustCost(0,n)));
 for(const [n,label] of [[4,'Lv.1'],[5,'Lv.1 → Lv.2'],[9,'Lv.2 → Lv.3'],[13,'Lv.3 → Lv.4'],[12,'Lv.2 → Lv.3'],[8,'Lv.1 → Lv.2'],[0,'Lv.1']]){
  assert.ok(preview(n).includes('모모 '+label+'</strong>'));
 }
 assert.match(preview(13),/value="159" max="1150"/);
 assert.match(levelReadout('쿠키',saved,investmentLevel(skillStardustCost('ultimate',1,5))),/Lv.3 → Lv.4/);
 const max=levelReadout('쿠키',saved,investmentLevel(341550));
 assert.match(max,/Lv.99 → Lv.100/);assert.match(max,/최고 레벨/);assert.doesNotMatch(max,/max="0"|다음 레벨/);
});
test('reserve heals one percent per second, caps naturally and never interrupts revival',()=>{
 for(const maxHp of [100,180,1100]){
  const p={hp:10,maxHp,sp:20,maxSp:200};
  for(let i=0;i<60;i++)recoverPet(p,1/60,true);
  assert.ok(Math.abs(p.hp-10-maxHp*.01)<1e-8);
  assert.ok(Math.abs(p.sp-24)<1e-8);
  recoverPet(p,200,true);assert.equal(p.hp,maxHp);
  p.hp=0;recoverPet(p,5,true);assert.equal(p.hp,0);
  p.hp=1;recoverPet(p,1,false);assert.equal(p.hp,1);
 }
});
test('new fields stop at 60, old runs remain resumable and validate their original IDs',()=>{
 assert.deepEqual([0,19,20,40,60,79,80,100,100000].map(explorationEnemyCount),[36,36,42,48,54,54,60,60,60]);
 const fieldVersion=EXPLORATION_FIELD_VERSION;
 for(const previous of [false,true]){
  const home={hearts:1,adventure:{...legacy(),totalClears:200}};
  const level=previous?17:16;
  if(previous)home.adventure.runs[role]={id:'old-map',startedAt:100,mode:'explore',fieldVersion,seed:874,enemyCount:96,level,recommendedLevel:17};
  act(home,'adventureStart',{mode:'explore',fieldVersion,level});
  const run=home.adventure.runs[role];
  if(previous)assert.equal(run.id,'old-map');
  assert.equal(run.enemyCount,previous?96:60);
  const obstacles=createObstacles(run.seed,fieldVersion);
  assert.equal(createEnemies(obstacles,60).length,60);
  const cleared=Array.from({length:50},(_,i)=>'enemy-'+i);
  cleared[49]='enemy-'+(run.enemyCount-1);
  assert.throws(()=>act(home,'adventureFinish',{runId:run.id,cleared:[...cleared,'enemy-'+run.enemyCount]},2));
  act(home,'adventureFinish',{runId:run.id,cleared},3);
  assert.equal(home.adventure.totalClears,201);
  assert.equal(home.adventure.history[0].progress,100);
 }
});
test('locally generated GAS and the client agree on settlement, upgrade cost and max level',()=>{
 const ctx=vm.createContext({});
 vm.runInContext(readFileSync(new URL('../gas/Code.gs',import.meta.url),'utf8'),ctx);
 const home={hearts:9,adventure:legacy(2000)};
 const gasHome=structuredClone(home);
 const body={allocations:{kuki:{charge:1}}};
 act(home,'adventureSkillInvestStardustBatch',body);
 ctx.applyAdventureAction(gasHome,{type:'adventureSkillInvestStardustBatch',...body,actionId:'balance-action-0000-1'},100001,()=>'',role);
 assert.deepEqual(JSON.parse(JSON.stringify(gasHome)),home);
 assert.equal(gasHome.adventure.stardust,134);
 assert.equal(ctx.investmentLevel(341550).level,100);
});
