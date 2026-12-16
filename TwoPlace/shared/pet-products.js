import {FLOOR_PRODUCTS} from './floor-designs.js';
import {WALL_PRODUCTS} from './wall-decor.js';
import {HOUSEHOLD_PRODUCTS,TABLETOP_PRODUCTS} from './household-catalog.js';
const indoor=['home','upperFloor','momoRoom','kukiRoom'];
const bedrooms=['upperFloor','momoRoom','kukiRoom'];
export const PRODUCT_SPACES={
  snack:['yard','garden',...indoor],cushion:indoor,plant:['yard','garden','terrace',...indoor],table:['home','upperFloor'],rug:indoor,lamp:indoor,
  bed:bedrooms,nightstand:bedrooms,wardrobe:bedrooms,desk:bedrooms,bookshelf:indoor,sofa:['home','upperFloor'],toybox:indoor,
  bowl:['yard','garden',...indoor],bench:['yard','garden'],flowerbed:['yard','garden'],pond:['yard','garden'],lantern:['yard','garden'],fence:['yard','garden','terrace']
};
export const PRODUCT_ACTIONS={bed:'sleep',cushion:'rest',sofa:'rest',bench:'rest',bookshelf:'read',desk:'study',table:'tea',toybox:'play',bowl:'drink',flowerbed:'water',pond:'watch',lamp:'light',lantern:'light',wardrobe:'dress',nightstand:'tidy',plant:'water'};
export function usableInSpace(product,space){return !!PRODUCT_SPACES[product]?.includes(space);}

for(const item of [...HOUSEHOLD_PRODUCTS,...TABLETOP_PRODUCTS,...WALL_PRODUCTS,...FLOOR_PRODUCTS]){PRODUCT_SPACES[item.id]=item.spaces;PRODUCT_ACTIONS[item.id]=item.action;}
