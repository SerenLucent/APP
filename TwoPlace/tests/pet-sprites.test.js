import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import sharp from 'sharp';
import {PET_POSES,petImage} from '../src/pet-sprites.js';
test('optimized sprites preserve source dimensions, alpha and every visible pixel',async()=>{
 for(const id of ['mochi','kuki'])for(const pose of PET_POSES){const file=new URL('../public'+petImage(id,pose),import.meta.url),source=new URL(file.href.replace(/\.webp$/,'.png'));const optimized=await sharp(fs.readFileSync(file)).ensureAlpha().raw().toBuffer({resolveWithObject:true}),original=await sharp(fs.readFileSync(source)).ensureAlpha().raw().toBuffer({resolveWithObject:true});assert.equal(optimized.info.width,original.info.width);assert.equal(optimized.info.height,original.info.height);for(let i=0;i<original.data.length;i+=4){assert.equal(optimized.data[i+3],original.data[i+3]);if(original.data[i+3])assert.deepEqual(optimized.data.subarray(i,i+3),original.data.subarray(i,i+3));}}

 assert.match(petImage('kuki','front'),/standing-v2/);assert.match(petImage('kuki','side'),/side-v3/);assert.match(petImage('kuki','back'),/back-v3/);assert.match(petImage('kuki','diagonal-front'),/diagonal-front-v3/);
});
