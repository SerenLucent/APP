import test from 'node:test';import assert from 'node:assert/strict';import {backgroundHasPixels} from '../src/pet-background-validation.js';import sharp from 'sharp';
const canvasFor=data=>()=>({getContext:()=>({drawImage(){},getImageData:()=>({data})})});
test('background validation rejects transparent pixels even when hidden RGB is present',()=>{
 assert.equal(backgroundHasPixels({},canvasFor(new Uint8ClampedArray([255,255,255,0,255,0,0,0]))),false);
 assert.equal(backgroundHasPixels({},canvasFor(new Uint8ClampedArray([0,0,0,0,12,30,50,255]))),true);
});
test('the old deployed yard address is repaired for clients retaining previous app chunks',async()=>{
 const stats=await sharp('public/pet-backgrounds/yard-9923e46d7281.webp').stats();assert.equal(stats.channels[3].max,255);assert.ok(stats.channels[3].mean>50);
});
