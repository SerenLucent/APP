// Additional furniture uses the same cell geometry, lighting and four-direction renderer.
export function drawExpansionFurniture(product,{box,ball,quad,legs,cushion,palette,state}){
 if(product==='gardenSwing'){
  for(const x of [-1.55,1.55]){box(x,-.75,0,.18,.2,3.1,palette.wood,.05,true);box(x,.75,0,.18,.2,3.1,palette.wood,.05,true);box(x,0,3.03,.25,1.8,.17,palette.wood,.05,true);}
  box(0,0,3.12,3.7,2.1,.18,'#e8d1a8',.08,true);
  for(let x=-1.65;x<1.7;x+=.3)box(x,0,3.3,.15,2.05,.07,'#a3c5b4',.02);
  for(const x of [-1.15,1.15])for(const y of [-.46,.46])box(x,y,1.05,.035,.035,2.05,'#b7aa8b',.01);
  box(0,0,.88,2.65,1.28,.18,palette.wood,.07,true);box(0,-.55,1.03,2.65,.18,.85,palette.wood,.06,true);
  cushion(-.65,.05,1.07,1.13,.95,'#e9b6c5');cushion(.65,.05,1.07,1.13,.95,'#c6d9bf');
  for(const x of [-1.31,1.31])box(x,0,1.33,.15,1.2,.14,palette.wood,.05,true);
  return true;
 }
 if(product==='gardenFountain'){
  ball(0,0,.16,1.4,1.4,.18,'#d7c3a5');ball(0,0,.36,1.26,1.26,.24,'#f1e6ce');ball(0,0,.53,1.06,1.06,.06,'#a5d4d9');
  box(0,0,.5,.35,.35,.85,'#dbcaac',.1);ball(0,0,1.37,.85,.85,.15,'#e9dcc1');ball(0,0,1.51,.66,.66,.035,'#b2e0e4');
  box(0,0,1.5,.16,.16,.55,'#e4d2ae',.05);ball(0,0,2.13,.22,.22,.31,'#abd7dc');
  for(let i=0;i<8;i++){const a=i*Math.PI/4,x=Math.cos(a)*.7,y=Math.sin(a)*.7;for(let j=0;j<4;j++)ball(x,y,1.36-j*.2,.035,.035,.065,'#c8eceb');}
  for(const x of [-.65,.5])ball(x,.3,.61,.14,.07,.025,'#eefcfa');return true;
 }
 if(product==='campTent'){
  box(0,0,.03,2.9,2.8,.12,'#b7c8b1',.06);
  quad([[-1.4,-1.3,.15],[0,-1.3,2.4],[0,1.3,2.4],[-1.4,1.3,.15]],'#b4c9b1');
  quad([[0,-1.3,2.4],[1.4,-1.3,.15],[1.4,1.3,.15],[0,1.3,2.4]],'#d5dfbf');
  quad([[0,1.31,2.4],[0,1.31,1.78],[-.72,1.31,.17],[-1.4,1.31,.15]],'#ebe1bd');
  quad([[1.4,1.31,.15],[.72,1.31,.17],[0,1.31,1.78],[0,1.31,2.4]],'#ebe1bd');
  quad([[.72,1.33,.17],[-.72,1.33,.17],[0,1.33,1.78],[0,1.33,1.78]],'#607e74');
  box(0,1.35,.16,1.35,.2,.12,'#e6bbac',.06);ball(.12,1.38,2.13,.12,.025,.12,'#f2d185');
  for(const x of [-1.4,1.4])for(const y of [-1.4,1.4])box(x,y,0,.12,.12,.27,palette.wood,.025);return true;
 }
 if(product==='firePit'){
  for(let i=0;i<10;i++){const a=i*Math.PI/5;ball(Math.cos(a)*.78,Math.sin(a)*.78,.22,.27,.23,.2,i%2?'#c3b9a3':'#dad0ba');}
  box(-.1,0,.16,1.1,.22,.2,'#8c684c',.06,true);box(.1,0,.36,.23,1.1,.2,'#a57c51',.06,true);
  if(state!=='idle'){
   const flame=[[-.36,.5],[-.31,.84],[-.14,1.08],[-.19,1.39],[.08,1.12],[.17,.91],[.25,1.12],[.38,.75],[.25,.45],[-.18,.43]];
   for(const [scale,y,color]of [[1,.12,'#e69b5d'],[.72,.15,'#f4ca78'],[.4,.18,'#fff0b5']]){
    const center=[0,y,.65];for(let i=0;i<flame.length;i++){const a=flame[i],b=flame[(i+1)%flame.length],u=[a[0]*scale,y,.4+(a[1]-.4)*scale],v=[b[0]*scale,y,.4+(b[1]-.4)*scale];quad([u,v,center,center],color);quad([v,u,center,center],color);}
   }
  }
  return true;
 }
 if(product==='piano'){
  legs(2.7,1.3,1.37,.17);box(0,-.25,.4,2.85,.9,1.9,'#dbc9a7',.1,true);box(0,-.25,2.3,3.03,1.05,.17,'#f3e5c9',.05,true);
  box(0,.48,1.28,2.9,.7,.17,'#b69674',.05,true);
  for(let i=0;i<20;i++){const x=-1.25+i*.13;box(x,.5,1.46,.115,.57,.055,'#fffaed',.01);if(i%7!==2&&i%7!==6)box(x+.06,.33,1.52,.06,.25,.07,'#515b59',.008);}
  box(0,.27,1.75,1.0,.08,.48,'#cfb48d',.03);box(0,.32,1.8,.7,.025,.35,'#fff4d7',.01);ball(0,.23,2.16,.08,.025,.06,palette.brass);return true;
 }
 if(product==='aquarium'){
  legs(2.7,.95,.28,.13);box(0,0,.18,2.85,1.0,.85,'#e3d1b1',.07,true);box(0,0,1.02,3.0,1.08,.14,'#abbbb2',.04);
  box(0,0,1.16,2.8,.92,1.3,'#a0d2d4',.035);box(0,.475,1.21,2.67,.028,1.18,'#afdce0',.02);box(0,0,2.46,2.97,1.06,.12,'#e4e9d8',.035);
  for(const x of [-1.3,1.3])box(x,.5,1.13,.05,.06,1.4,'#dae9df',.015);
  for(let i=0;i<7;i++)ball(-1.05+i*.34,.51,1.24,.14,.035,.06,i%2?'#d8c5a5':'#c4b89a');
  for(const x of [-.95,.95])for(let i=0;i<3;i++)ball(x+(i-1)*.1,.53,1.55+i*.12,.05,.025,.22,'#88b4a4');
  for(const [x,z,c] of [[-.55,1.9,'#f4c482'],[.5,1.64,'#f0b0b7']]){ball(x,.55,z,.22,.035,.12,c);quad([[x-.2,.56,z],[x-.37,.56,z-.12],[x-.37,.56,z+.12],[x-.37,.56,z+.12]],c);ball(x+.11,.59,z+.025,.025,.008,.025,'#536d70');}
  for(const [x,z] of [[.2,1.9],[.25,2.15],[-.1,2.28]])ball(x,.57,z,.035,.014,.035,'#efffff');return true;
 }
 return false;
}
