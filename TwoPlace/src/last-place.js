const SPACES=new Set(['yard','garden','home','upperFloor','momoRoom','kukiRoom','toilet','shower']);
const VIEWS=new Set(['home','pets','calendar','notes','places']);
const key=scope=>'twoplace:last-place:v1:'+scope;
function storage(){try{return globalThis.localStorage;}catch{return null;}}
export function readLastPlace(scope,store=storage()){
 try{const value=JSON.parse(store?.getItem(key(scope))||'null');return {view:VIEWS.has(value?.view)?value.view:'home',space:SPACES.has(value?.space)?value.space:'yard'};}catch{return {view:'home',space:'yard'};}
}
export function saveLastPlace(scope,patch,store=storage()){
 if(!scope)return;const previous=readLastPlace(scope,store),next={view:VIEWS.has(patch.view)?patch.view:previous.view,space:SPACES.has(patch.space)?patch.space:previous.space};
 try{store?.setItem(key(scope),JSON.stringify(next));}catch{/* Private mode and quota cannot stop navigation. */}
}
