import test from 'node:test';
import assert from 'node:assert/strict';
import {initialPetHome,changePetHome,petSnapshot,SPACES} from '../server/pets.js';
import {cellCenter,placementAllowed} from '../shared/pet-space.js';
import {isoScenery} from '../src/pet-art.js';
import {saveLastPlace,readLastPlace} from '../src/last-place.js';
test('garden furniture persists through server snapshots and can return to yard',()=>{
 assert.ok(SPACES.includes('garden'));let home={...initialPetHome(0),hearts:2000};
 for(const product of ['gardenSwing','gardenFountain','bench','flowerbed','pottedTree']){
  home=changePetHome(home,{type:'buy',product,version:home.version},0,()=>product);
  home=changePetHome(home,{type:'place',item:product,space:'garden',...cellCenter(10,10),rotation:90,version:home.version},0);
  assert.equal(petSnapshot(home,0).items.find(i=>i.id===product).space,'garden');
  home=changePetHome(home,{type:'place',item:product,space:'yard',...cellCenter(10,10),rotation:0,version:home.version},0);
  home=changePetHome(home,{type:'store',item:product,version:home.version},0);
 }
});
test('garden entrance stays free while open lawn remains furnishable',()=>{
 for(const space of ['yard','garden']){
  assert.equal(placementAllowed([],{product:'bench'},space,cellCenter(5,18)),false);
  assert.equal(placementAllowed([],{product:'gardenSwing'},space,cellCenter(10,10)),true);
 }
 const scenery=isoScenery('garden');assert.match(scenery,/garden-landscape/);assert.match(scenery,/garden-illustrated-v1.webp/);assert.doesNotMatch(scenery,/iso-cottage/);
 const values=new Map(),storage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};
 saveLastPlace('a',{view:'pets',space:'garden'},storage);assert.equal(readLastPlace('a',storage).space,'garden');
});
