import test from 'node:test';import assert from 'node:assert/strict';
import {investmentLevel,initialAdventure,investAdventureStardust,adventureState,adventureLevel,recommendedMapLevel} from '../shared/adventure-progression.js';
test('growth cost rises by 50 shards per level and ends at 100',()=>{
 for(const [total,level,progress,required] of [[0,1,0,1000],[999,1,999,1000],[1000,2,0,1050],[2049,2,1049,1050],[2050,3,0,1100],[12250,11,0,1500],[335650,99,0,5900],[341549,99,5899,5900],[341550,100,0,0],[350920,100,0,0]])assert.deepEqual(investmentLevel(total),{level,progress,required,invested:total});
});
test('actual per-character stat spending advances the shared recommended map level and persists',()=>{
 const p=initialAdventure();p.stardust=5000;const first=investAdventureStardust(p,{momo:{strength:5},kuki:{stamina:5}});assert.equal(first.statInvestment.momo,1090);assert.equal(first.statInvestment.kuki,1090);assert.equal(recommendedMapLevel(first),2);assert.equal(first.stardust,2820);
 const second=investAdventureStardust(first,{momo:{strength:5}});assert.equal(second.statInvestment.momo,2409);assert.equal(adventureLevel(second.stats.momo,second.statInvestment.momo).level,3);assert.equal(adventureState(JSON.parse(JSON.stringify(second))).statInvestment.momo,2409);
 assert.equal(adventureState({stats:{momo:{strength:10}}}).statInvestment.momo,2409);
});
