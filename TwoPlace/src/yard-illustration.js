// Calibrate the illustrated lawn's three visible corners to the existing 20×20 floor.
// Keep gameplay coordinates and saved furniture positions unchanged.
export const YARD_ART_TRANSFORM={a:.9803307223672759,b:0,c:.035131305750363245,d:.9610921501706485,e:-.1017118313298182,f:3.931740614334469};
export function yardIllustration(floor='',definitions=''){
 const {a,b,c,d,e,f}=YARD_ART_TRANSFORM,base=import.meta.env?.BASE_URL||'/';
 return `<svg class="iso-scenery illustrated-yard" data-art-version="2" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs>${definitions}<clipPath id="yard-floor-interior"><path d="M50 42.9 92.5 64 50 85.1 7.5 64Z"/></clipPath></defs><image href="${base}pet-backgrounds/yard-illustrated-v1.webp" width="100" height="100" transform="matrix(${a} ${b} ${c} ${d} ${e} ${f})"/>${floor?'<g clip-path="url(#yard-floor-interior)">'+floor+'</g>':''}</svg>`;
}
