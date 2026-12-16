// All rails and pickets share one vertical isometric plane; posts retain thickness.
export function creamPost(x=0,height=4.8){
 return `<g transform="translate(${x} 0)"><path d="M-.48-0.1 .28.28 .65.05V-${height}l-.38-.25-.75.16Z" fill="#d7c6a6"/><path d="M-.48-0.1V-${height}H.28V.28Z" fill="#fff3dc"/><path d="M.28.28V-${height}l.37-.2V.05Z" fill="#dcc8a6"/><path d="M-.65-${height} .1-${height+.35} .8-${height} .1-${height-.25}Z" fill="#f8e6c7" stroke="#cdb28c" stroke-width=".08"/><ellipse cx=".1" cy="-${height+.65}" rx=".42" ry=".48" fill="#d4ac7c"/><ellipse cx=".02" cy="-${height+.78}" rx=".31" ry=".32" fill="#eed0a4"/></g>`;
}
export function creamPickets(width,height=3.7){
 const n=Math.max(2,Math.round(width/.85)),step=width/n;let result=`<rect x="0" y="-${height*.72}" width="${width}" height=".48" rx=".12" fill="#ddc7a4"/><rect x="0" y="-.8" width="${width}" height=".5" rx=".12" fill="#e9d7b5"/>`;
 for(let i=0;i<n;i++){const x=i*step+.12;result+=`<rect x="${x+.1}" y="-${height-.08}" width="${step-.17}" height="${height-.08}" rx="${step*.35}" fill="#d9c5a3"/><rect x="${x}" y="-${height}" width="${step-.21}" height="${height-.1}" rx="${step*.34}" fill="#fff4df"/><path d="M${x+.14} -${height-.55}v${height-1}" stroke="#fffaf0" stroke-width=".1"/>`;}
 return result;
}
function flowerBox(width){
 let flowers='';for(let i=0;i<5;i++){const x=.8+i*(width-1.6)/4,y=-2.05-(i%2)*.5;flowers+=`<ellipse cx="${x}" cy="-1.9" rx=".65" ry=".6" fill="#91aa7d"/><ellipse cx="${x+.25}" cy="-2.25" rx=".45" ry=".55" fill="#b0c396"/><g transform="translate(${x} ${y-.35})" fill="${i%2?'#f1c8c5':'#fff4dd'}"><circle cx="-.23" r=".26"/><circle cx=".23" r=".26"/><circle cy="-.24" r=".26"/><circle cy=".24" r=".26"/><circle r=".16" fill="#e6bf74"/></g>`;}
 return `<path d="M.3-1.5H${width-.3}V-.25H.3Z" fill="#c6a47c"/><rect x=".15" y="-1.6" width="${width-.3}" height=".35" rx=".12" fill="#ead0aa"/><path d="M.45-.65H${width-.45}" stroke="#e2c29b" stroke-width=".22"/>${flowers}`;
}
function fenceRun(x,y,width,slope,bays){
 const bay=width/bays;let panels='';for(let i=0;i<bays;i++){panels+=`<g transform="translate(${i*bay+.55} 0)">${i%3===1?flowerBox(bay-1.1):creamPickets(bay-1.1)}</g>`;}for(let i=0;i<=bays;i++)panels+=creamPost(i*bay);
 return `<g transform="matrix(1 ${slope} 0 1 ${x} ${y})">${panels}</g>`;
}
export function yardFenceArt(){return `<g class="cream-garden-fence">${fenceRun(6,64,44,-.5,8)}${fenceRun(72,53,22,.5,4)}</g>`;}
