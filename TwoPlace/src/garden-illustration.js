// Align the illustrated garden slab to the same saved 20×20 world as the yard.
export const GARDEN_ART_TRANSFORM={a:.9828970331588134,b:0,c:.023482181679561984,d:.9610921501706485,e:.6929221092507609,f:3.931740614334469};
export function gardenIllustration(){
 const {a,b,c,d,e,f}=GARDEN_ART_TRANSFORM,base=import.meta.env?.BASE_URL||'/';
 return `<svg class="iso-scenery illustrated-garden garden-landscape" data-art-version="1" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><image href="${base}pet-backgrounds/garden-illustrated-v1.webp" width="100" height="100" transform="matrix(${a} ${b} ${c} ${d} ${e} ${f})"/></svg>`;
}
