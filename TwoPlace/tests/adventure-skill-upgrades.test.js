import test from 'node:test';
import assert from 'node:assert/strict';
import {skillBalance} from '../shared/adventure-skills.js';
import {createHeartMeteor,stepHeartMeteor,heartMeteorSummary} from '../src/adventure-heart-meteor.js';
test('Momo gains alternating power and shots, landing every volley from 1.72 to 4.22 seconds',()=>{
 const counts=[5,5,6,6,7,7,8,8,9,9];
 const powers=[100,130,140,170,180,210,220,250,260,290];
 for(let i=0;i<counts.length;i++){
  const balance=skillBalance(i+1),count=counts[i];
  assert.equal(balance.meteorCount,count);
  assert.equal(balance.meteorMultiplier,powers[i]/100);
  assert.equal(heartMeteorSummary(balance),count+'발 · 발당 '+powers[i]+'% · 2.5초');
  const sequence=createHeartMeteor({x:500,y:500},balance.meteorCount),hits=[];
  assert.equal(sequence.impacts.length,count);
  for(const [j,p] of sequence.impacts.entries())assert.ok(Math.abs(p.at-(1.72+2.5*j/(count-1)))<1e-9);
  const hit=(_,index,final)=>hits.push({index,final});
  assert.equal(stepHeartMeteor(sequence,1.719,hit),false);
  assert.equal(hits.length,0);
  stepHeartMeteor(sequence,.001,hit);
  assert.equal(hits.length,1);
  assert.equal(stepHeartMeteor(sequence,2.499,hit),false);
  assert.equal(hits.length,count-1);
  assert.equal(stepHeartMeteor(sequence,.001,hit),true);
  stepHeartMeteor(sequence,20,()=>assert.fail('duplicate landing'));
  assert.equal(hits.length,count);
  assert.deepEqual(hits.filter(h=>h.final),[{index:count,final:true}]);
 }
});
test('tail stun and slam coverage reach their maximum at level ten',()=>{
 assert.equal(skillBalance(1).tailStunChance,.1);assert.equal(skillBalance(10).tailStunChance,1);
 assert.equal(skillBalance(9).tailMultiplier,46);assert.equal(skillBalance(10).tailMultiplier,50);
 assert.equal(skillBalance(1).slamCoverage,.5);assert.equal(skillBalance(10).slamCoverage,1);
});

