import test from 'node:test';
import assert from 'node:assert/strict';
import {createDefense} from '../src/adventure-defense.js';
test('core gains 500 HP per ten-level band without enemy HP scaling',()=>{
 for(const [level,hp] of [[1,1000],[10,1000],[11,1500],[20,1500],[21,2000],[30,2000],[31,2500]]){
  const defense=createDefense(level);
  assert.equal(defense.house.max,hp);
  assert.equal(defense.house.hp,hp);
 }
 assert.equal(createDefense().house.hp,1000);
});
