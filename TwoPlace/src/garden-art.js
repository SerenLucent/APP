import {creamPost,creamPickets} from './yard-fence-art.js';
import {project,fromWorld} from '../shared/pet-space.js';
const point=(u,v)=>project(fromWorld(u,v));
export function gardenGateArt(label='앞마당으로'){
 const p=point(.25,1),left={x:p.x-4,y:p.y-2},right={x:p.x+4,y:p.y+2};
 // Posts, arch and sign share the u-axis plane. Both leaves swing 90° outward along +v.
 const leaf=hinge=>'<g class="garden-gate-leaf" transform="matrix(-1 .5 0 1 '+hinge.x+' '+hinge.y+')">'+creamPickets(2.8,3.6)+'<path d="M.1-3.1v.65M.1-1.1v.65" stroke="#ac895e" stroke-width=".17"/><circle cx="2.35" cy="-1.7" r=".18" fill="#c1a06b"/></g>';
 return '<g class="garden-gateway">'+leaf(left)+leaf(right)+'<g class="garden-gate-frame" transform="matrix(1 .5 0 1 '+left.x+' '+left.y+')">'+creamPost(0,6.1)+creamPost(8,6.1)+'<path d="M0-6.1Q4-8.7 8-6.1" fill="none" stroke="#cba57b" stroke-width=".85"/><path d="M0-6.35Q4-8.95 8-6.35" fill="none" stroke="#f4ddba" stroke-width=".65"/><rect x="1.2" y="-7.05" width="5.6" height="1.75" rx=".7" fill="#fff2d8" stroke="#d9bd93" stroke-width=".12"/><text x="4" y="-5.87" font-size=".96" text-anchor="middle" fill="#927453">'+label+'</text><path d="M-.7-.3Q.2-2.3-.45-3.8T.1-6.5" fill="none" stroke="#91a776" stroke-width=".26"/><g fill="#b4c599"><ellipse cx="-.65" cy="-1.3" rx=".45" ry=".2"/><ellipse cx=".1" cy="-3.2" rx=".4" ry=".2"/><ellipse cx="-.7" cy="-4.4" rx=".4" ry=".2"/></g><g fill="#f1c4bf"><circle cx="-.75" cy="-2.3" r=".3"/><circle cx="-.35" cy="-2.3" r=".3"/><circle cx="-.55" cy="-2.6" r=".3"/><circle cx="-.55" cy="-2.3" r=".15" fill="#e4bc75"/></g></g></g>';
}

export function gardenScenery(){
 let hedge='';
 for(let i=0;i<=20;i++)for(const [u,v] of [[i/20,-.035],[-.035,i/20]]){
  const p=point(u,v);hedge+=`<g transform="translate(${p.x} ${p.y})"><ellipse cy="-1.5" rx="1.55" ry="2" fill="${i%2?'#a7bd8c':'#b4c99a'}"/><ellipse cx="-.3" cy="-2.15" rx="1.1" ry="1.2" fill="#bfd1a6"/>${i%3===0?'<circle cx=".5" cy="-1.5" r=".24" fill="#fff6dc"/><circle cx="-.5" cy="-2" r=".2" fill="#f4d3d1"/>':''}</g>`;
 }
 let path='';for(let i=0;i<10;i++){const t=i/9,u=.25+.25*t,v=1-.5*t,p=point(u,v);path+=`<ellipse cx="${p.x}" cy="${p.y}" rx="2" ry=".95" fill="#f6e8ca" stroke="#e1cda8" stroke-width=".16"/>`;}
 return `<g class="garden-landscape">${hedge}<g class="garden-stepping-stones">${path}</g>${gardenGateArt()}</g>`;
}
