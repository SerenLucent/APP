// Lv.1 = 1×, Lv.100 = 5.5×. Multiply first so whole rewards stay exact.
// Callers round down once, after the collection total and map discount.
export function scaledStardust(base,level=1,rewardFactor=1){
 return base*(22+Math.max(0,level-1))*rewardFactor/22;
}
