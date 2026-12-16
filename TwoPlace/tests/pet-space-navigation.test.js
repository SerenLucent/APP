import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync('src/pet-view.js','utf8');
const navigation=source.slice(source.indexOf('function spaceNavigation('),source.indexOf('const petIds ='));
test('every indoor space has a direct yard exit and keeps its parent route',()=>{
 const context=vm.createContext({ui:{space:'yard'},spaces:{home:'1층 거실',upperFloor:'2층'}});
 vm.runInContext(navigation,context);
 assert.equal(context.spaceNavigation(),'');
 for(const space of ['home','upperFloor','momoRoom','kukiRoom','toilet','shower']){
  context.ui.space=space;
  const html=context.spaceNavigation();
  assert.match(html,/data-pet-space="yard"/);
  if(space!=='home')assert.match(html,new RegExp('data-pet-space="'+(space.endsWith('Room')?'upperFloor':'home')+'"'));
 }
 context.ui.space='momoRoom';assert.match(context.spaceNavigation(false),/data-pet-space="home"/);
});
test('exit navigation is outside the camera viewport and transformed room',()=>{
 assert.match(source,/<div class="pet-map-shell">\$\{spaceNavigation\(houseReady\)\}<div class="camera-controls"/);
 const doors=source.slice(source.indexOf('function sceneDoors('),source.indexOf('function spaceNavigation('));
 assert.doesNotMatch(doors,/scene-exit/);
});
