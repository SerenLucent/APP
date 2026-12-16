import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {isoScenery} from '../src/pet-art.js';
import {YARD_ART_TRANSFORM as m} from '../src/yard-illustration.js';
import {project,fromWorld} from '../shared/pet-space.js';
test('illustrated lawn registration matches gameplay floor corners',()=>{
 for(const [source,u,v] of [[[51,800],0,1],[[1200,800],1,0],[[615,1093],1,1]]){
  const x=source[0]/12.8,y=source[1]/12.8,p=project(fromWorld(u,v));
  assert.ok(Math.abs(m.a*x+m.c*y+m.e-p.x)<.001);
  assert.ok(Math.abs(m.b*x+m.d*y+m.f-p.y)<.001);
 }
});
test('yard uses approved illustration and retains purchasable outdoor floor finishes',()=>{
 const plain=isoScenery('yard');assert.match(plain,/yard-illustrated-v1.webp/);assert.doesNotMatch(plain,/iso-cottage|cream-garden-fence/);
 const custom=isoScenery('yard',[{product:'floorBrick',space:'yard'}]);assert.match(custom,/custom-floorBrick/);assert.match(custom,/clip-path="url\(#yard-floor-interior\)"/);
 assert.ok(fs.statSync('public/pet-backgrounds/yard-illustrated-v1.webp').size<1000000);
 assert.match(isoScenery('garden'),/garden-landscape/);
});
test('prebuilt yard contains the actual opaque illustration rather than an empty raster',async()=>{
 const {PET_BACKGROUND_FILES}=await import('../src/pet-background-manifest.js');
 const {backgroundHash}=await import('../src/pet-background-store.js');
 const {default:sharp}=await import('sharp');
 const file=PET_BACKGROUND_FILES[await backgroundHash(isoScenery('yard'))];assert.ok(file);
 const stats=await sharp('public/'+file).stats();
 assert.equal(stats.channels[3].max,255);assert.ok(stats.channels[3].mean>50);
 assert.ok(stats.channels[0].max>200);
});
