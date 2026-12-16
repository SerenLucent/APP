// Screen-space silhouette of the illustrated gate and its immediate approach.
// Reserve cells hidden by its posts, sign and open leaves without blocking walking.
export const YARD_GATE_OCCLUSION=[[10,59],[24.5,65.5],[24.5,75],[8,67]];
function overlap(a,b){
 for(const polygon of [a,b])for(let i=0;i<polygon.length;i++){
  const p=polygon[i],q=polygon[(i+1)%polygon.length],axis=[p[1]-q[1],q[0]-p[0]];
  const range=points=>{const values=points.map(v=>v[0]*axis[0]+v[1]*axis[1]);return [Math.min(...values),Math.max(...values)];};
  const [amin,amax]=range(a),[bmin,bmax]=range(b);if(amax<=bmin+1e-7||bmax<=amin+1e-7)return false;
 }
 return true;
}
export function outdoorPlacementBlocked(space,u,v,w,h,projectFloor){
 if(!['yard','garden'].includes(space))return false;
 const hw=w/40,hh=h/40;
 if(u+hw>3/20&&u-hw<7/20&&v+hh>17/20)return true;
 if(space!=='yard')return false;
 // The new fence has actual thickness: leave its rear boundary row free.
 if(u-hw<.025-1e-7||v-hh<.025-1e-7)return true;
 const corners=[[-hw,-hh],[hw,-hh],[hw,hh],[-hw,hh]].map(([du,dv])=>{const p=projectFloor(u+du,v+dv);return [p.x,p.y];});
 return overlap(corners,YARD_GATE_OCCLUSION);
}
