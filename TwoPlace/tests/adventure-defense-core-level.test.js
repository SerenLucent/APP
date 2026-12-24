import test from 'node:test';
import assert from 'node:assert/strict';
import {createDefense} from '../src/adventure-defense.js';
test('core gains 50 HP per level independent of enemy HP scaling',()=>{
 for(const [level,hp] of [[1,1000],[2,1050],[10,1450],[11,1500],[20,1950],[21,2000],[30,2450],[31,2500],[100,5950]]){
  const defense=createDefense(level);
  assert.equal(defense.house.max,hp);
  assert.equal(defense.house.hp,hp);
 }
 assert.equal(createDefense().house.hp,1000);
});
