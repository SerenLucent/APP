import test from 'node:test';
import assert from 'node:assert/strict';
import {characterStats,ADVENTURE_STATS} from '../shared/adventure-progression.js';
test('both characters gain ten HP per vitality while SP still gains five per stamina',()=>{
 for(const id of ['momo','kuki'])for(const points of [0,1,10,100]){
  const stats=characterStats(id,{vitality:points,stamina:points});
  assert.equal(stats.maxHp,100+points*10);
  assert.equal(stats.maxSp,100+points*5);
 }
 assert.equal(ADVENTURE_STATS.vitality.description,'최대 HP +10');
 assert.equal(ADVENTURE_STATS.stamina.description,'최대 SP +5');
});
