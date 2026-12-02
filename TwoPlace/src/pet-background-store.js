// Cache only derived images. The full scene hash changes with furniture/background edits.
export const PET_BACKGROUND_CACHE='twoplace-pet-backgrounds-v1';
export async function backgroundHash(markup,base='/'){
 const normalized=base==='/'?markup:markup.replaceAll(base,'/');
 if(!globalThis.crypto?.subtle)return 'raw-'+encodeURIComponent(normalized);
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(normalized));
 return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
}
export function createBackgroundStore({storage=globalThis.caches,origin=globalThis.location?.origin,limit=24}={}){
 const key=hash=>new URL('/__twoplace_pet_background__/'+hash,origin).href;
 return {
  async read(hash){try{const cache=await storage.open(PET_BACKGROUND_CACHE),response=await cache.match(key(hash));return response?await response.blob():null;}catch{return null;}},
  async write(hash,blob){try{const cache=await storage.open(PET_BACKGROUND_CACHE);await cache.put(key(hash),new Response(blob));const keys=await cache.keys();for(const entry of keys.slice(0,Math.max(0,keys.length-limit)))await cache.delete(entry);}catch{/* Quota/private mode must not block entering a room. */}},
  async remove(hash){try{const cache=await storage.open(PET_BACKGROUND_CACHE);await cache.delete(key(hash));}catch{}}
 };
}
