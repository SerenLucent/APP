import test from 'node:test';import assert from 'node:assert/strict';import sharp from 'sharp';
import {GARDEN_ART_TRANSFORM as m} from '../src/garden-illustration.js';
import {isoScenery} from '../src/pet-art.js';import {backgroundHash} from '../src/pet-background-store.js';
import {project,fromWorld,placementAllowed,cellCenter} from '../shared/pet-space.js';
test('garden artwork lines up with the saved floor corners',()=>{
 for(const [source,u,v] of [[[50,800],0,1],[[1196,800],1,0],[[616,1093],1,1]]){const x=source[0]/12.8,y=source[1]/12.8,p=project(fromWorld(u,v));assert.ok(Math.abs(m.a*x+m.c*y+m.e-p.x)<.001);assert.ok(Math.abs(m.b*x+m.d*y+m.f-p.y)<.001);}
});
test('garden prebuilt background contains real image pixels and leaves editable lawn',async()=>{
 const {PET_BACKGROUND_FILES}=await import('../src/pet-background-manifest.js');const markup=isoScenery('garden'),file=PET_BACKGROUND_FILES[await backgroundHash(markup)];assert.ok(file);
 const stats=await sharp('public/'+file).stats();assert.equal(stats.channels[3].max,255);assert.ok(stats.channels[3].mean>50);assert.match(markup,/garden-illustrated-v1.webp/);assert.doesNotMatch(markup,/gardenSwing|gardenFountain|picnicTable/);
 assert.equal(placementAllowed([],{product:'gardenSwing'},'garden',cellCenter(10,10)),true);
 assert.equal(placementAllowed([],{product:'lantern'},'garden',cellCenter(3,16)),false);
 assert.equal(placementAllowed([],{product:'lantern'},'garden',cellCenter(0,5)),false);
});
