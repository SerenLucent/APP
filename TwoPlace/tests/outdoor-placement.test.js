import test from 'node:test';import assert from 'node:assert/strict';
import {placementAllowed,walkable,cellCenter} from '../shared/pet-space.js';
import {changePetHome,initialPetHome} from '../server/pets.js';
test('yard gate silhouette rejects hidden cells and any furniture footprint intersecting them',()=>{
 for(const [c,r] of [[1,16],[3,16],[7,18],[8,19]])assert.equal(placementAllowed([],{product:'lantern'},'yard',cellCenter(c,r)),false,`${c},${r}`);
 for(const rotation of [0,90,180,270])assert.equal(placementAllowed([],{product:'picnicTable',rotation},'yard',cellCenter(8,18)),false);
 assert.equal(placementAllowed([],{product:'lantern'},'yard',cellCenter(10,10)),true);
 assert.equal(placementAllowed([],{product:'lantern'},'home',cellCenter(3,16)),true);
 assert.equal(walkable([],'yard',3,16),true);
});
test('yard fence clearance is shared by placement validation on client and server',()=>{
 for(const point of [cellCenter(0,10),cellCenter(10,0),cellCenter(3,16)]){
  const home={...initialPetHome(0),items:[{id:'one',product:'lantern',space:null}]};
  assert.throws(()=>changePetHome(home,{type:'place',item:'one',space:'yard',...point,rotation:0,version:0}),/자리/);
 }
});
