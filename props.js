"use strict";
// Fixed-wing aircraft and the street cover soldiers fight from.
{
// Skin a run of elliptical sections [x, centre y, half height, half width] (optional z offset, separate belly half height)
const loft=(G,S,col,o={})=>{const n=o.n||14,k=o.k==null?2:o.k,z0=o.z||0,e=o.e||1,P=S.map(([x,y,ry,rz,by])=>Array.from({length:n},(_,i)=>{const a=i/n*TAU,c=Math.cos(a),s=Math.sin(a);return[x,y+Math.sign(s)*Math.pow(Math.abs(s),e)*(s<0&&by!=null?by:ry),z0+Math.sign(c)*Math.pow(Math.abs(c),e)*rz]}));
  for(let i=0;i<S.length-1;i++){const A=S[i],B=S[i+1],ce=[(A[0]+B[0])/2,(A[1]+B[1])/2,z0],c=typeof col=='function'?col(i):col;for(let j=0;j<n;j++){const q=(j+1)%n;G.quad(P[i][j],P[i][q],P[i+1][q],P[i+1][j],o.belly&&j>=n/2?o.belly:c,k,ce)}}
  for(const[i,d]of[[0,-1],[S.length-1,1]]){const s=S[i],m=[s[0],s[1],z0],ce=[s[0]-d,s[1],z0];for(let j=0;j<n;j++)G.tri(m,P[i][j],P[i][(j+1)%n],o.cap||(typeof col=='function'?col(i):col),k,ce)}};
// Flat plates: wings take [x,z,y,thickness], fins take [x,y] and may lean outward
const wing=(G,P,col,o)=>G.hexa(P.map(([x,z,y,t])=>[x,y-t/2,z]),P.map(([x,z,y,t])=>[x,y+t/2,z]),col,2,o&&o.top,1);
const fin=(G,P,z,t,col,lean=0)=>{const y0=P[0][1];G.hexa(P.map(([x,y])=>[x,y,z+(y-y0)*lean-t/2]),P.map(([x,y])=>[x,y,z+(y-y0)*lean+t/2]),col,2,0,1)};
const tube=(G,x,y,z,r,h,col,o={})=>G.cyl(x,y,z,r,h,col,2,{ax:'x',n:8,...o});
const bomb=(G,x,y,z,L,r,col)=>{tube(G,x-L/2,y,z,r*.55,L*.3,col,{r2:r});tube(G,x-L*.2,y,z,r,L*.4,col);tube(G,x+L*.2,y,z,r,L*.3,col,{r2:r*.12});tube(G,x+L*.16,y,z,r*1.03,.07,'#d8b53c');for(let i=0;i<2;i++)G.box(x-L*.44,y-(i?.015:r*1.25),z,L*.17,i?.03:r*2.5,i?r*2.5:.03,col,2,{bot:1})};
const missile=(G,x,y,z,L,r,col,tip)=>{tube(G,x-L/2,y,z,r,L*.9,col);tube(G,x+L*.4,y,z,r,L*.1,tip||col,{r2:r*.25});for(const u of[-.46,.2]){G.box(x+L*u,y-.015,z,L*.09,.03,r*6,col,2,{bot:1});G.box(x+L*u,y-r*3,z,L*.09,r*6,.03,col,2,{bot:1})}};
const star=(G,x,y,z,r,a=0)=>{G.cyl(x,y,z,r,.012,'#3d4650',2,{n:16});const f=(i,q)=>{const t=a+i*Math.PI/5;return[x+Math.cos(t)*q,y+.02,z+Math.sin(t)*q]};for(let i=0;i<10;i++)G.tri([x,y+.02,z],f(i,i%2?r*.38:r*.94),f(i+1,i%2?r*.94:r*.38),'#aab1b5',2,[x,y-1,z]);for(const s of[-1,1])G.box(x,y,z+s*r*1.5,r*.5,.015,r,'#8a9399',2)};

Object.assign(VEH,{
 f16(){const h=new Geo(),top='#69727b',lt='#8d979e',dk='#555d65',edge='#7f8990';
  loft(h,[[7.5,-.02,.03,.03],[6.9,0,.16,.17],[6,.03,.33,.34],[5,.08,.46,.48],[3.8,.12,.56,.6],[2.4,.12,.62,.72],[.6,.1,.66,.82],[-1.6,.08,.66,.84],[-3.6,.06,.62,.78],[-5.2,.04,.58,.66],[-6.3,.02,.54,.56]],i=>i<2?dk:i<4?lt:top,{belly:lt,n:16});
  tube(h,7.4,-.02,0,.022,.7,'#c9c9c2',{n:5});
  // belly intake with a black mouth
  loft(h,[[3.35,-.62,.3,.5],[2.6,-.66,.34,.55],[.5,-.55,.4,.58],[-2.4,-.35,.4,.55],[-4,-.15,.4,.5]],lt,{n:12,cap:'#15171a',e:.75});h.box(3.38,-.82,0,.03,.4,.78,'#0f1012',2);
  // nozzle, petals, glow of burnt metal
  tube(h,-7.25,.02,0,.4,1,'#45413d',{n:16,r2:.55});for(let i=0;i<14;i++){const a=i/14*TAU;h.box(-6.8,.02+Math.sin(a)*.46-.02,Math.cos(a)*.46,.85,.04,.05,'#2a2725',2)}tube(h,-7.28,.02,0,.31,.06,'#120f0d',{n:14});
  // bubble canopy
  loft(h,[[5.05,.42,.04,.1],[4.6,.5,.28,.3],[3.9,.56,.46,.39],[3.1,.58,.46,.38],[2.2,.56,.3,.28],[1.4,.56,.12,.12]],i=>i>3?top:'#3c3423',{k:3,n:12});h.box(3.75,.94,0,.07,.1,.62,dk,2);h.box(2.6,.5,0,.5,.42,.4,'#25282a',2);
  for(const s of[-1,1]){
   wing(h,[[4.1,s*.5,.2,.06],[1.95,s*1.12,.16,.1],[-3.4,s*1.12,.12,.12],[-3.6,s*.5,.12,.3]],top);                       // blended strake
   wing(h,[[2.1,s*1.02,.16,.16],[-1.02,s*4.72,.14,.05],[-2.18,s*4.72,.14,.04],[-2.55,s*1.02,.14,.14]],top);                // main wing
   wing(h,[[2.16,s*1.02,.165,.1],[-.98,s*4.72,.145,.05],[-1.2,s*4.72,.175,.03],[1.75,s*1.02,.235,.04]],edge);               // leading-edge flap
   wing(h,[[-1.85,s*1.15,.225,.02],[-1.75,s*3.5,.185,.02],[-1.85,s*3.5,.186,.02],[-1.95,s*1.15,.228,.02]],dk);             // flaperon gap
   tube(h,-2.3,.14,s*4.8,.07,1.7,dk,{n:6});missile(h,-.9,.14,s*4.92,3,.065,'#d4d5cf','#3a3d40');
   wing(h,[[-4.3,s*.72,.02,.1],[-6.35,s*2.78,-.03,.04],[-7.15,s*2.78,-.03,.04],[-6.9,s*.72,.02,.09]],top);                 // stabilators
   h.box(-5.6,-.08,s*.68,2.4,.26,.24,lt,2);fin(h,[[-4.7,-.45],[-5.9,-.45],[-6.1,-1.02],[-5.3,-1.02]],s*.46,.05,dk,s>0?-.3:.3); // ventral fins
   h.box(-.7,-.12,s*1.9,1.9,.2,.1,dk,2,{bot:1});loft(h,[[1.6,-.42,.03,.03],[.8,-.42,.26,.26],[-.6,-.42,.3,.3],[-2.2,-.42,.24,.24],[-3.2,-.42,.04,.04]],lt,{n:9,z:s*1.9}); // wing tanks
   h.box(-.75,-.1,s*3,1.2,.16,.09,dk,2,{bot:1});bomb(h,-.75,-.28,s*3,2.3,.15,'#5b6045');h.box(-.9,-.02,s*3.98,1.3,.1,.08,dk,2,{bot:1});missile(h,-.9,-.14,s*3.98,2.9,.08,'#d4d5cf','#50555a')}
  fin(h,[[-2.2,.6],[-6.5,.6],[-6.5,1.05],[-6.85,3.45],[-5.55,3.45],[-3.6,1.15]],0,.12,top);h.box(-5.9,1,0,1.5,.32,.26,dk,2);fin(h,[[-5.6,2.95],[-6.78,2.95],[-6.85,3.46],[-5.55,3.46]],0,.15,'#3b4b66');
  star(h,-.6,.225,-2.9,.5);h.box(1.2,.72,0,.9,.05,.16,dk,2);h.box(.2,.74,0,.6,.02,.5,edge,2);return{hull:h,R:8}},

 a10(){const h=new Geo(),top='#757d81',lt='#929a9d',dk='#5a6266',eng='#6a7276';
  loft(h,[[7.75,-.2,.16,.14],[7.3,-.12,.42,.38],[6.3,0,.62,.55],[4.6,.05,.72,.62],[1.5,.02,.72,.64],[-2,.05,.68,.62],[-5,.15,.5,.5],[-7.4,.28,.22,.28],[-8.2,.32,.06,.1]],i=>i<1?dk:top,{belly:lt,n:14,e:.8});
  // GAU-8: seven barrels, offset housing
  tube(h,7.3,-.3,.08,.24,.75,'#3c3f40',{n:12});for(let i=0;i<7;i++){const a=i/7*TAU;tube(h,7.7,-.3+Math.sin(a)*.12,.08+Math.cos(a)*.12,.038,.75,'#1c1d1d',{n:5})}tube(h,8.25,-.3,.08,.17,.06,'#2b2d2d',{n:10});
  h.box(7.1,.1,0,.9,.22,.5,'#33383a',2,{rz:-.22});
  loft(h,[[6.35,.5,.05,.2],[5.9,.62,.3,.36],[5.1,.7,.48,.42],[4.2,.7,.42,.4],[3.4,.62,.16,.26],[2.6,.6,.1,.16]],i=>i>3?top:'#2c3a40',{k:3,n:12});h.box(5.55,1.02,0,.08,.14,.72,dk,2);
  for(const s of[-1,1]){
   wing(h,[[1.75,s*.5,-.32,.42],[1.75,s*3.1,-.32,.4],[-1.3,s*3.1,-.32,.3],[-1.3,s*.5,-.32,.36]],top);                        // flat centre section
   wing(h,[[1.75,s*3.1,-.32,.38],[1.05,s*8.3,.28,.18],[-.95,s*8.3,.28,.12],[-1.3,s*3.1,-.32,.3]],top);                         // outer panel with dihedral
   wing(h,[[1.05,s*8.3,.28,.17],[.6,s*8.75,.16,.1],[-.75,s*8.75,.16,.08],[-.95,s*8.3,.28,.12]],dk);
   wing(h,[[-.55,s*.8,-.13,.02],[-.55,s*3.1,-.13,.02],[-.64,s*3.1,-.13,.02],[-.64,s*.8,-.13,.02]],dk);wing(h,[[-.42,s*3.3,-.07,.02],[-.2,s*8.1,.395,.02],[-.29,s*8.1,.395,.02],[-.52,s*3.3,-.07,.02]],dk);
   loft(h,[[3,-.62,.08,.08],[2.4,-.62,.3,.24],[.6,-.6,.36,.28],[-1.4,-.55,.26,.22],[-2.1,-.5,.06,.06]],lt,{n:9,z:s*2.62});tube(h,.35,-.98,s*2.62,.01,.02,dk);h.cyl(1.1,-.92,s*2.62-.13,.42,.26,'#191a1a',2,{ax:'z',n:14});h.cyl(1.1,-.92,s*2.62-.14,.18,.28,'#8d9294',2,{ax:'z',n:8});
   // TF34 engine pods, high on the rear fuselage
   loft(h,[[-.95,1.12,.68,.68],[-1.3,1.12,.8,.8],[-2.3,1.12,.84,.84],[-3.4,1.12,.72,.72],[-4.1,1.14,.58,.58]],i=>i<1?lt:eng,{n:16,z:s*1.55,cap:'#17191a'});tube(h,-.98,1.12,s*1.55,.6,.06,'#0e0f10',{n:16});tube(h,-.95,1.12,s*1.55,.2,.3,'#a9aeb0',{n:10,r2:.02});for(let i=0;i<10;i++){const a=i/10*TAU;h.box(-.9,1.12+Math.sin(a)*.38-.02,s*1.55+Math.cos(a)*.38,.03,.04+.3*Math.abs(Math.sin(a)),.04+.3*Math.abs(Math.cos(a)),'#4d5254',2)}
   tube(h,-4.75,1.16,s*1.55,.34,.7,'#3a3633',{n:12,r2:.46});h.box(-2.5,.55,s*.8,2.1,.6,.75,top,2,{rx:s*-.25});
   wing(h,[[-5.95,s*.1,.36,.2],[-6.1,s*2.75,.36,.16],[-7.95,s*2.75,.36,.1],[-7.95,s*.1,.36,.14]],top);                          // tailplane
   fin(h,[[-5.7,-.15],[-7.9,-.15],[-8.35,.6],[-8.3,2.3],[-7,2.3],[-5.75,.7]],s*2.8,.15,top);fin(h,[[-7.1,1.95],[-8.32,1.95],[-8.3,2.31],[-7,2.31]],s*2.8,.18,'#3c4e45');
   // stores: Mavericks, Mk 82s, rocket pod, Sidewinders
   h.box(.4,-.75,s*3.95,1.7,.26,.1,dk,2,{bot:1});for(const q of[-.3,.3])missile(h,.55,-.95,s*3.95+q,2.45,.15,'#d9d9d1','#2e3436');h.box(.3,-.58,s*5.1,1.4,.2,.09,dk,2,{bot:1});bomb(h,.35,-.78,s*5.1,2.2,.15,'#5b6045');h.box(.2,-.42,s*6.1,1.3,.16,.09,dk,2,{bot:1});tube(h,-.7,-.55,s*6.1,.2,1.9,'#8c928c',{n:10});h.box(.1,-.2,s*7.1,1.4,.13,.08,dk,2,{bot:1});missile(h,.1,-.3,s*7.1,2.9,.065,'#d4d5cf','#3a3d40');h.box(.3,-1.02,s*1.5,1.2,.4,.1,dk,2,{bot:1});bomb(h,.3,-1.15,s*1.5,2.2,.15,'#5b6045')}
  star(h,.35,.06,-5.5,.55);h.box(2.2,.73,0,1.1,.04,.35,'#c8cbc8',2);h.box(-.4,.72,0,1.3,.08,.2,dk,2);return{hull:h,R:9}},

 uav(){const h=new Geo(),c='#a7adb0',d='#8a9194',dk='#4b5154';
  loft(h,[[4.1,.12,.06,.08],[3.95,.18,.3,.28],[3.5,.26,.5,.4],[2.9,.24,.5,.42],[2.1,.1,.34,.36],[.6,.02,.3,.36],[-1.6,.02,.3,.34],[-3.1,.04,.28,.28],[-3.75,.04,.16,.16]],i=>i<4?c:d,{n:14,belly:c});
  h.dome(3.15,-.28,0,.25,'#2a2f31',2,12,6,1,true);h.box(3.35,-.34,0,.1,.14,.2,'#10181c',3);
  h.box(-2.5,.28,0,1,.22,.3,dk,2);h.box(-1.95,.34,0,.06,.16,.24,'#121416',2);
  for(const s of[-1,1]){wing(h,[[.62,s*.25,.06,.17],[.3,s*7.4,.16,.05],[-.12,s*7.4,.16,.04],[-.52,s*.25,.06,.14]],c);wing(h,[[-.3,s*.6,.145,.02],[-.02,s*7.2,.186,.02],[-.06,s*7.2,.186,.02],[-.36,s*.6,.145,.02]],dk);wing(h,[[.3,s*7.4,.16,.05],[.12,s*7.5,.18,.03],[-.1,s*7.5,.18,.03],[-.12,s*7.4,.16,.04]],s>0?'#4c8a58':'#a23c30');
   h.hexa([[-2.75,-.02,s*.16],[-3.5,-.02,s*.16],[-3.45,-.95,s*1.75],[-3,-.95,s*1.75]],[[-2.75,.06,s*.2],[-3.5,.06,s*.2],[-3.45,-.9,s*1.79],[-3,-.9,s*1.79]],d,2,0,1);                                                   // inverted V tail
   h.box(.1,-.2,s*1.55,.7,.2,.07,dk,2,{bot:1});missile(h,.15,-.32,s*1.55,1.63,.09,'#4e5443','#23272a')}
  fin(h,[[-2.8,-.2],[-3.5,-.2],[-3.4,-.75],[-3.1,-.75]],0,.06,d);tube(h,-3.95,.04,0,.14,.25,'#222526',{n:10,r2:.17});
  for(let i=0;i<2;i++){const a=.6+i*Math.PI;h.hexa([[-3.86,.04+Math.sin(a)*.1,Math.cos(a)*.1],[-3.82,.04+Math.sin(a)*.1,Math.cos(a)*.1],[-3.82,.04+Math.sin(a)*.85,Math.cos(a)*.85],[-3.86,.04+Math.sin(a)*.85,Math.cos(a)*.85]],[[-3.86,.15+Math.sin(a)*.1,Math.cos(a)*.1-.08],[-3.82,.15+Math.sin(a)*.1,Math.cos(a)*.1-.08],[-3.82,.13+Math.sin(a)*.85,Math.cos(a)*.85-.06],[-3.86,.13+Math.sin(a)*.85,Math.cos(a)*.85-.06]],'#1d1f20',2,0,1)}
  return{hull:h,R:5}}});
}

// Cover objects. Long axis runs along local x.
function coverMesh(G,c){const R=rng((Math.round(c.x*10)*7919+Math.round(c.z*10)*104729)>>>0);R();R();const o=[G.ox,G.oy,G.oz,G.ca,G.sa],r=(a,b)=>a+R()*(b-a),any=L=>L[R()*L.length|0];
 // like the shared tint, but also accepts a colour that was already tinted
 const tint=(h,f)=>{const q=Math.sqrt(f);return(typeof h=='string'?lin(h):h).map(v=>Math.min(1,v*q))};
 if(c.k=='car'){car3(G,R,c.x,c.z,c.a,true);return}
 G.org(c.x,0,c.z,c.a);
 const bits=(n,w,d,cols)=>{for(let i=0;i<n;i++)G.box(r(-w,w),0,r(-d,d),r(.08,.28),r(.05,.16),r(.08,.22),tint(any(cols),r(.75,1.15)),6,{a:r(0,3)})};
 if(c.k=='bar'){const col=tint(any(['#a59d8c','#99917f','#aaa08a']),r(.92,1.05)),prof=[[0,.31],[.09,.31],[.33,.17],[1,.11]],N=6,L=3;
  for(let i=0;i<N;i++){const x0=-L/2+i*L/N,x1=x0+L/N,chip=i&&i<N-1&&R()<.28?r(.06,.17):0,cc=tint(col,r(.93,1.05)),ce=[(x0+x1)/2,.4,0];
   for(let j=0;j<3;j++){const[y0,w0]=prof[j],[b,w1]=prof[j+1],y1=j==2?1-chip:b,k=tint(cc,j==0?.72:j==1?.88:1);for(const s of[-1,1])G.quad([x0,y0,s*w0],[x1,y0,s*w0],[x1,y1,s*w1],[x0,y1,s*w1],k,0,ce)}
   G.quad([x0,1-chip,-.12],[x1,1-chip,-.12],[x1,1-chip,.12],[x0,1-chip,.12],tint(cc,chip?.72:1.08),6,ce);if(chip){G.quad([x0,1-chip,-.12],[x0,1-chip,.12],[x0,1,.11],[x0,1,-.11],'#8b8272',6);G.quad([x1,1-chip,.12],[x1,1-chip,-.12],[x1,1,-.11],[x1,1,.11],'#8b8272',6)}}
  for(const s of[-1,1]){const x=s*L/2,ce=[0,.5,0];for(let j=0;j<3;j++){const[y0,w0]=prof[j],[y1,w1]=prof[j+1];G.quad([x,y0,-w0],[x,y0,w0],[x,y1,w1],[x,y1,-w1],tint(col,.85),0,ce)}G.box(s*(L/2+.01),.5,0,.05,.06,.14,'#5a4030',2)}
  for(let i=0;i<7;i++){const s=R()<.5?-1:1,x=r(-1.35,1.35),y=r(.4,.85),w=.17-(y-.33)*.09;G.box(x,y,s*w,r(.07,.16),r(.06,.13),.015,'#857c6b',6)}
  for(let i=0;i<4;i++){const s=R()<.5?-1:1,x=r(-1.3,1.3),a=r(.35,.65);G.quad([x,1-a,s*(.125+a*.07)],[x+.1,1-a,s*(.125+a*.07)],[x+.14,.99,s*.122],[x-.02,.99,s*.122],tint('#968970',r(.9,1.05)),0,[x,.5,0])}
  if(R()<.45)for(const s of[-1,1])for(let i=0;i<4;i++)G.box(-.6+i*.4,.62,s*.152,.2,.16,.015,i%2?'#d8d0bd':'#a8402f',0);bits(8,1.7,.6,['#a39a88','#8b8272'])}
 else if(c.k=='sand'){const cols=['#b0976a','#a68d60','#b59e74','#9a8659','#8f8157'],rows=5,h=.22;for(let j=0;j<rows;j++){const deep=1,w=3.15-j*.1,n=j%2?5:6;for(let q=0;q<deep;q++)for(let i=0;i<n;i++){if(j==rows-1&&R()<.3)continue;const L=w/n*1.14,x=-w/2+(i+.5)*w/n+r(-.03,.03),z=(deep==2?(q-.5)*.36:0)+r(-.03,.03),y=j*h*.95,a=r(-.1,.1),C=tint(any(cols),r(.85,1.12)),ca=Math.cos(a),sa=Math.sin(a),f=(u,v,y2)=>[x+u*ca-v*sa,y2,z+u*sa+v*ca],ring=(s,t,y2)=>[[-L/2*s,-.17*t],[-L*.36*s,-.27*t],[L*.36*s,-.27*t],[L/2*s,-.17*t],[L/2*s,.17*t],[L*.36*s,.27*t],[-L*.36*s,.27*t],[-L/2*s,.17*t]].map(([u,v])=>f(u,v,y2)),sg=r(-.015,.015);
    // a slumped bag: pinched foot, fat middle, crowned top
    const A=ring(.95,.88,y-.02),M=ring(1,1,y+h*.45),T=ring(.88,.76,y+h+sg),ce=[x,y+h*.5,z];for(let e=0;e<8;e++){const g=(e+1)%8;G.quad(A[e],A[g],M[g],M[e],tint(C,.8),4,ce);G.quad(M[e],M[g],T[g],T[e],C,4,ce)}for(let e=1;e<7;e++)G.tri(T[0],T[e],T[e+1],tint(C,1.02),4,ce)}}
  for(let i=0;i<3;i++)G.box(r(-1.8,1.8),0,r(.45,.75)*(R()<.5?-1:1),.48,.15,.32,tint(any(cols),r(.8,1)),4,{a:r(0,3)})}
 else if(c.k=='brick'){const cols=['#a35f42','#8f5039','#b5714f','#a39a88','#8b8272','#b8a888'],n=10,P=[],Q=[];for(let i=0;i<n;i++){const a=i/n*TAU;P.push([Math.cos(a)*r(1.2,1.45),0,Math.sin(a)*r(.62,.82)]);Q.push([Math.cos(a)*r(.6,.8),r(.42,.6),Math.sin(a)*r(.3,.42)])}
  const ap=[r(-.2,.2),.78,0],ce=[0,0,0];for(let i=0;i<n;i++){const j=(i+1)%n;G.quad(P[i],P[j],Q[j],Q[i],tint('#94806a',r(.85,1.1)),6,ce);G.tri(Q[i],Q[j],ap,tint('#a08c74',r(.85,1.1)),6,ce)}
  for(let i=0;i<46;i++){const a=r(0,TAU),q=Math.sqrt(R()),x=Math.cos(a)*q*1.3,z=Math.sin(a)*q*.72,y=Math.max(0,.82*(1-Math.pow(q,1.3))-.04),big=R()<.2;G.box(x,y,z,big?.42:.25,big?.2:.1,big?.22:.13,tint(any(cols),r(.8,1.15)),6,{a:r(0,3),rz:r(-.5,.5),rx:r(-.4,.4)})}
  G.box(r(-.5,.5),.62,.05,1.3,.13,.55,'#b3aa99',6,{a:r(-.5,.5),rz:r(.18,.35)});for(let i=0;i<3;i++)G.cyl(r(-.7,.7),.5,r(-.25,.25),.014,r(.4,.65),'#5b3a28',2,{n:4});bits(12,1.9,1.1,cols)}
 else if(c.k=='crate'){const crate=(x,y,z,w,h,d,a,col)=>{const ca=Math.cos(a),sa=Math.sin(a),p=(u,v)=>[x+u*ca-v*sa,z+u*sa+v*ca],dk=tint(col,.66);G.box(x,y,z,w,h,d,col,4,{a});for(const s of[-1,1]){for(const t of[-1,1]){const q=p(s*(w/2-.04),t*(d/2-.04));G.box(q[0],y,q[1],.11,h+.015,.11,dk,4,{a})}for(const v of[.02,h-.11]){let q=p(0,s*d/2);G.box(q[0],y+v,q[1],w,.09,.04,dk,4,{a});q=p(s*w/2,0);G.box(q[0],y+v,q[1],.04,.09,d,dk,4,{a})}}for(let i=-1;i<2;i++){const q=p(0,i*d*.27);G.box(q[0],y+h,q[1],w*.97,.014,.025,tint(col,.5),4,{a})}},
   drum=(x,y,z,col)=>{G.cyl(x,y,z,.29,.88,col,2,{n:14,top:tint(col,.75)});for(const v of[.02,.28,.57,.83])G.cyl(x,y+v,z,.31,.045,tint(col,.82),2,{n:14});G.cyl(x+.13,y+.88,z,.045,.03,'#2c2a26',2,{n:6})},wood=['#a5844f','#957344','#7a7a4a'],met=['#3f6480','#7d3427','#5b6045','#8b8a80'];
  crate(-.95,0,r(-.05,.05),.95,.72,.75,r(-.12,.12),any(wood));crate(.05,0,r(-.05,.05),.9,.62,.72,r(-.12,.12),any(wood));crate(-.8,.72,0,.72,.5,.6,r(-.3,.3),any(wood));crate(.1,.62,0,.7,.5,.5,r(-.3,.3),any(wood));drum(.86,0,-.22,any(met));drum(1.22,0,.28,any(met));if(R()<.6)drum(1.46,0,-.26,any(met));bits(5,1.6,.7,wood)}
 else if(c.k=='wall'){const col=any(WALL),N=10,L=4,B=['#a35f42','#8f5039','#b5714f','#96583f'];let y=r(.9,1.2);for(let i=0;i<N;i++){const w=L/N,x=-L/2+(i+.5)*w;y=clamp(y+r(-.34,.34),.5,1.25);if(i==0||i==N-1)y=Math.min(y,r(.45,.85));const H=y,pl=H*r(.55,.95);G.box(x,0,0,w+.004,H,.2,tint(any(B),r(.85,1.05)),6);for(const s of[-1,1])if(R()<.85)G.box(x,0,s*.112,w+.004,pl,.03,tint(col,r(.93,1.05)),0);
    // courses of exposed brick above the broken plaster
    for(let v=pl;v<H-.05;v+=.095)for(const s of[-1,1])G.box(x+(Math.round(v/.095)%2?.06:-.06),v,s*.105,.22,.075,.03,tint(any(B),r(.8,1.2)),6);for(let q=0;q<2;q++)if(R()<.75)G.box(x+(q-.5)*.2,H-.01,r(-.04,.04),.19,r(.06,.12),.18,tint(any(B),r(.85,1.2)),6,{a:r(-.12,.12)})}
  for(let i=0;i<6;i++)G.cyl(r(-1.7,1.7),r(.2,.6),R()<.5?.125:-.145,.035,.02,'#3d342b',6,{ax:'z',n:6});for(let i=0;i<16;i++)G.box(r(-2.1,2.1),0,r(.2,.85)*(R()<.5?-1:1),r(.15,.34),r(.07,.16),r(.11,.22),tint(any(B.concat(col)),r(.8,1.1)),6,{a:r(0,3),rz:r(-.2,.2)})}
 [G.ox,G.oy,G.oz,G.ca,G.sa]=o}

// Enemy gun truck, car bomb, strongpoint dressing and anti-aircraft gun
{
const tn=(h,f)=>{const q=Math.sqrt(f);return(typeof h=='string'?lin(h):h).map(v=>Math.min(1,v*q))};
// round bar between two points
const rod=(G,p,q,r,col,n=6,r2=r)=>{const d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],l=Math.hypot(...d),u=d.map(v=>v/l),w=Math.abs(u[1])>.9?[1,0,0]:[0,1,0];let s=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const m=Math.hypot(...s);s=s.map(v=>v/m);const t=[u[1]*s[2]-u[2]*s[1],u[2]*s[0]-u[0]*s[2],u[0]*s[1]-u[1]*s[0]],ring=(c,R)=>Array.from({length:n},(_,i)=>{const a=i/n*TAU,k=Math.cos(a)*R,e=Math.sin(a)*R;return[0,1,2].map(j=>c[j]+s[j]*k+t[j]*e)});G.hexa(ring(p,r),ring(q,Math.max(r2,.002)),col,2,0,1)};
const BAG=['#b0976a','#a68d60','#b59e74','#9a8659','#8f8157'];
// slumped sandbag: long axis along local x turned by a
const bag=(G,R,x,y,z,a,L=.56,h=.2,w=.34)=>{const c=tn(BAG[R()*5|0],.85+R()*.28),ca=Math.cos(a),sa=Math.sin(a),f=(u,v,e)=>[x+u*ca-v*sa,y+e,z+u*sa+v*ca],k=L/2,q=w/2;G.hexa([f(-k*.92,-q,0),f(k*.92,-q,0),f(k,0,0),f(k*.92,q,0),f(-k*.92,q,0),f(-k,0,0)],[f(-k*.78,-q*.7,h*.95),f(k*.78,-q*.7,h*.95),f(k*.86,0,h*1.05),f(k*.78,q*.7,h*.95),f(-k*.78,q*.7,h*.95),f(-k*.86,0,h*1.05)],c,4)};
// straight run of bags from (x0,z0) to (x1,z1)
const bags=(G,R,x0,z0,x1,z1,y,rows,gap=0,S=.66)=>{const L=Math.hypot(x1-x0,z1-z0),a=Math.atan2(z1-z0,x1-x0),n=Math.max(1,Math.round(L/S));for(let j=0;j<rows;j++)for(let i=0;i<n;i++){if(j==rows-1&&R()<.18+gap)continue;const t=Math.min(L-.1,(i+.5+(j%2?.45:0))*L/n)/L;bag(G,R,x0+(x1-x0)*t,y+j*.185,z0+(z1-z0)*t,a+(R()-.5)*.14,S*1.12)}};
const wheel=(G,x,z,r,w)=>{G.cyl(x,r,z-w/2,r,w,'#1b1814',2,{ax:'z',n:14});G.cyl(x,r,z-w/2-.01,r*.55,w+.02,'#8f8a7d',2,{ax:'z',n:9})};
const man=(G,x,y,z,c)=>{for(const s of[-1,1]){G.hexa([[x-.1,y,z+s*.16-.07],[x+.16,y,z+s*.16-.07],[x+.16,y,z+s*.16+.07],[x-.1,y,z+s*.16+.07]],[[x-.12,y+.85,z+s*.1-.09],[x+.08,y+.85,z+s*.1-.09],[x+.08,y+.85,z+s*.1+.09],[x-.12,y+.85,z+s*.1+.09]],c[1],4);rod(G,[x+.02,y+1.36,z+s*.24],[x+.22,y+1.2,z+s*.3],.06,c[0],6);rod(G,[x+.22,y+1.2,z+s*.3],[x+.46,y+1.42,z+s*.13],.05,s<0?c[0]:'#a87450',6)}
  G.hexa([[x-.14,y+.82,z-.19],[x+.12,y+.82,z-.19],[x+.12,y+.82,z+.19],[x-.14,y+.82,z+.19]],[[x-.12,y+1.42,z-.24],[x+.13,y+1.42,z-.24],[x+.13,y+1.42,z+.24],[x-.12,y+1.42,z+.24]],c[0],4);G.box(x+.14,y+.95,z,.1,.28,.34,'#5f5234',4);G.cyl(x,y+1.4,z,.07,.12,'#a87450',4,{n:7});G.dome(x+.02,y+1.6,z,.12,'#a87450',4,8,5,1.15,true);G.dome(x,y+1.6,z,.145,c[2],4,9,4,1.1);G.box(x+.03,y+1.47,z,.2,.11,.25,c[2],4)};

Object.assign(VEH,{
 tech(){const h=new Geo(),t=new Geo(),c='#d9d0b9',c2='#c6b995',dk='#26241f',gl='#1b282c',rust='#7a4a2c';
  for(const x of[1.52,-1.5])for(const s of[-1,1]){wheel(h,x,s*.76,.39,.26);h.hexa([[x-.52,.5,s*.8-.1],[x+.52,.5,s*.8-.1],[x+.52,.5,s*.8+.1],[x-.52,.5,s*.8+.1]],[[x-.34,.9,s*.8-.1],[x+.34,.9,s*.8-.1],[x+.34,.9,s*.8+.1],[x-.34,.9,s*.8+.1]],c2,2)}
  h.box(0,.42,0,4.5,.16,1,dk,2);h.box(0,.55,0,4.8,.12,1.5,'#4a4237',2,{bot:1});
  h.hexa([[1,.56,-.82],[2.42,.56,-.78],[2.42,.56,.78],[1,.56,.82]],[[1,1.12,-.78],[2.34,1.02,-.72],[2.34,1.02,.72],[1,1.12,.78]],c,2,tn(c,1.05));           // bonnet
  h.box(2.43,.66,0,.05,.26,1.1,dk,2);for(const s of[-1,1]){h.box(2.44,.7,s*.62,.06,.17,.24,'#e9e4cf',2);h.box(1.75,1.05,s*.3,.9,.03,.05,c2,2)}h.box(2.52,.42,0,.14,.2,1.66,'#3d3a34',2);h.box(2.62,.4,0,.06,.5,.9,dk,2);
  h.hexa([[-.42,.56,-.83],[1.05,.56,-.83],[1.05,.56,.83],[-.42,.56,.83]],[[-.42,1.12,-.81],[1.05,1.12,-.8],[1.05,1.12,.8],[-.42,1.12,.81]],c,2);         // cab lower
  h.hexa([[-.4,1.12,-.78],[1,1.12,-.78],[1,1.12,.78],[-.4,1.12,.78]],[[-.3,1.66,-.66],[.46,1.66,-.66],[.46,1.66,.66],[-.3,1.66,.66]],gl,3);h.box(.07,1.64,0,.86,.07,1.38,c,2,{top:tn(c,1.08)});for(const s of[-1,1]){rod(h,[.98,1.12,s*.77],[.46,1.66,s*.66],.035,c);rod(h,[-.4,1.12,s*.78],[-.3,1.66,s*.66],.05,c);rod(h,[.32,1.12,s*.785],[.2,1.66,s*.67],.03,c);h.box(.3,.6,s*.835,.02,.5,.02,dk,2);h.box(.1,.98,s*.84,.14,.04,.03,dk,2);h.box(.86,1.18,s*.95,.08,.17,.2,dk,2);h.box(.35,.58,s*.83,1.3,.1,.03,rust,2)}
  // cargo bed
  h.box(-1.4,.82,0,1.95,.09,1.6,'#8b7d62',2);for(const s of[-1,1]){h.box(-1.4,.66,s*.81,1.95,.6,.07,c,2,{top:c2});for(let i=0;i<4;i++)h.box(-2.1+i*.46,.76,s*.85,.05,.4,.03,c2,2);h.box(-2.42,.72,s*.74,.05,.2,.1,'#8f2a20',2);h.box(-1.9+s*.5,.7,s*.852,.4,.16,.012,rust,2)}h.box(-2.38,.66,0,.07,.58,1.56,c2,2,{top:c});h.box(-.43,.66,0,.07,.75,1.6,c,2);h.box(-2.5,.42,0,.12,.14,1.6,dk,2);
  for(const s of[-1,1])rod(h,[-.5,1.3,s*.7],[-.5,1.82,s*.62],.03,dk);rod(h,[-.5,1.82,-.62],[-.5,1.82,.62],.03,dk);h.box(.05,1.71,-.25,.6,.17,.5,'#7d6a45',4,{a:.2});h.box(.1,1.71,.35,.35,.2,.3,'#5b6045',2,{a:-.15});
  h.box(-2.1,.91,-.5,.5,.26,.32,'#565b3c',2,{a:.12});h.box(-2.1,.91,.48,.42,.22,.36,'#565b3c',2,{a:-.2});h.cyl(-.75,.91,-.55,.14,.42,'#7d3427',2,{n:9});
  // DShK on a pedestal, origin at the bed floor
  t.cyl(0,0,0,.3,.05,dk,2,{n:10});t.cyl(0,.05,0,.075,1.2,'#3f4238',2,{n:8,r2:.055});for(let i=0;i<3;i++){const a=i/3*TAU;rod(t,[Math.cos(a)*.3,.04,Math.sin(a)*.3],[0,.6,0],.025,'#3f4238',5)}
  t.box(.02,1.24,0,.3,.14,.2,'#3f4238',2);t.box(-.02,1.42,0,.75,.2,.17,'#2d302b',2,{bot:1});rod(t,[.35,1.5,0],[1.6,1.5,0],.042,'#24262a',8,.03);for(let i=0;i<9;i++)t.cyl(.42+i*.075,1.5,0,.062,.03,'#2b2d2f',2,{ax:'x',n:8});t.cyl(1.58,1.5,0,.065,.2,'#191a1c',2,{ax:'x',n:8,r2:.05});rod(t,[.36,1.41,0],[1.1,1.41,0],.02,'#24262a',5);
  for(const s of[-1,1]){rod(t,[-.38,1.5,s*.06],[-.52,1.5,s*.12],.02,dk,5);t.hexa([[.3,1.12,s*.07],[.36,1.12,s*.07],[.22,1.12,s*.52],[.17,1.12,s*.52]],[[.22,1.9,s*.07],[.28,1.9,s*.07],[.14,1.8,s*.5],[.09,1.8,s*.5]],'#6f7256',2,0,1)}
  t.box(.02,1.2,.33,.36,.3,.22,'#565b3c',2);for(let i=0;i<5;i++)t.box(.02,1.48-i*.005,.12+i*.045,.14,.045,.03,'#b08a3c',2);
  man(t,-.82,0,0,['#6a6152','#3a3a3d','#a23a30']);return{hull:h,tur:t,ty:.91,tx:-1.35,gun:1.78,gy:1.5,R:2.6}},

 vbied(){const h=new Geo(),R=Math.random,van=R()<.4,c=pick(['#d8cfba','#8e9a94','#b98d54','#7f5040','#c9b88e'],R),dk='#26241f',st='#6b5a4a',st2='#57483b',rust='#7a4527',weld=(p,w,H,d,rz)=>{h.box(...p,w,H,d,R()<.5?st:st2,2,{rz,bot:1})};
  const y=-.09;for(const x of[1.4,-1.35])for(const s of[-1,1])wheel(h,x,s*.74,.32,.2);
  // body sits low at the back under the load
  const sag=x=>y+(x>0?0:x*.055);const sec=(x0,x1,b0,b1,t0,t1,w,w2,col,k=2,top)=>h.hexa([[x0,b0+sag(x0),-w],[x1,b1+sag(x1),-w],[x1,b1+sag(x1),w],[x0,b0+sag(x0),w]],[[x0,t0+sag(x0),-w2],[x1,t1+sag(x1),-w2],[x1,t1+sag(x1),w2],[x0,t0+sag(x0),w2]],col,k,top,1);
  if(van){sec(-2.2,1.5,.34,.34,1.05,1.05,.85,.86,c);sec(1.5,2.25,.34,.34,1.02,.85,.84,.78,c);sec(-2.2,1.25,1.05,1.05,1.95,1.9,.86,.76,c,2,tn(c,1.08));h.hexa([[1.25,.98,-.8],[1.95,.86,-.78],[1.95,.86,.78],[1.25,.98,.8]],[[1.25,1.82,-.74],[1.3,1.82,-.74],[1.3,1.82,.74],[1.25,1.82,.74]],'#18242a',3);for(const s of[-1,1]){h.box(.8,1.25,s*.83,.7,.42,.05,'#18242a',3);weld([-.6,1.02,s*.87],1.6,.75,.03,0);h.box(-.6,.5,s*.87,1.2,.12,.03,rust,2)}
   h.box(-.5,1.78,0,2,.16,1.2,'#8d7d5c',4);for(let i=0;i<4;i++)h.cyl(-1.3+i*.5,1.9,(i%2-.5)*.5,.17,.5,pick(['#7d3427','#5b6045','#3f6480'],R),2,{n:9});h.box(.5,1.86,0,.5,.3,1,'#6a5136',4)}
  else{sec(-2.2,2.2,.32,.32,.8,.74,.82,.84,c);sec(.95,2.15,.78,.72,.9,.8,.8,.74,c,2,tn(c,1.04));sec(-2.15,-1.1,.8,.8,.92,.94,.8,.76,c);h.hexa([[-1.35,.88+y,-.76],[1.05,.88+y,-.76],[1.05,.88+y,.76],[-1.35,.88+y,.76]],[[-.95,1.36+y,-.62],[.4,1.38+y,-.62],[.4,1.38+y,.62],[-.95,1.36+y,.62]],'#18242a',3);h.box(-.28,1.35+y,0,1.4,.05,1.28,c,2,{top:tn(c,1.08)});for(const s of[-1,1]){weld([.15,.84,s*.79],.95,.36,.04,0);h.box(-.6,.46,s*.85,1.1,.1,.03,rust,2);h.box(-.28,.45,s*.852,.02,.45,.02,dk,2)}
   // boot propped open over gas cylinders and shells
   h.box(-1.8,1.16,0,1.05,.04,1.45,c,2,{rz:-.42,bot:1});for(let i=0;i<4;i++)h.cyl(-2.15,.86,-.54+i*.36,.15,.95,pick(['#7d3427','#5b6045','#8b8a80'],R),2,{ax:'x',n:9});for(let i=0;i<3;i++)h.cyl(-2.05,1.1,-.36+i*.36,.1,.7,'#565b3c',2,{ax:'x',n:8,r2:.03});h.box(-.35,1.39,0,1.05,.2,.95,'#8d7d5c',4,{a:.08});h.box(-.6,1.57,.1,.5,.22,.5,'#6a5136',4,{a:.4})}
  for(const s of[-1,1]){h.box(2.2,.58,s*.6,.07,.15,.26,s>0?'#1b1a18':'#e0d9c2',2);h.box(van?-2.25:-2.22,.5,s*.65,.05,.2,.2,'#8f2a20',2);rod(h,[-1.9,1+(van?.95:.05),s*.2],[-.2,1.25+(van?.75:.25),s*.5],.013,s>0?'#a32a20':'#222',4)}
  // welded plate over the windscreen with a driver's slit, ram plate on the nose
  const X=van?2.0:1.1,Y=van?.9:.82,Z=van?1.06:.62,rz=van?.62:.92;for(const s of[-1,1])weld([X,Y,s*.47],.05,Z,.62,rz);weld([X,Y,0],.05,Z*.5,.34,rz);const tx=X-Math.sin(rz)*Z,ty=Y+Math.cos(rz)*Z;h.box(tx,ty-.03,0,.16,.05,1.56,st,2);h.box(tx+.14,ty-.16,0,.12,.03,.34,'#0d0c0b',2);
  h.box(2.3,.2,0,.05,.62,1.62,st2,2,{rz:-.16});for(const s of[-1,1]){h.box(2.34,.2,s*.4,.05,.6,.07,st,2,{rz:-.16});h.box(1.6,.8+y,s*.45,.95,.05,.5,st,2,{rz:-.06})}for(let i=0;i<7;i++)h.box(2.36,.62,-.66+i*.22,.04,.05,.05,'#3a2d24',2);
  return{hull:h,R:2.5}}});

// Strongpoint dressing around a live building
globalThis.fortMesh=(G,b)=>{if(b.dead)return;const o=[G.ox,G.oy,G.oz,G.ca,G.sa],p=plan(b),T=p.T,[mx,mz,mw,md]=T=='shops'?[0,-.4,p.m[2],p.m[3]-.8]:p.m,gp=T=='flats'?2.8:T=='mosque'?4:3.3,wf=T=='unfin'?1:p.fl,y0=T=='mosque'?.35:0,R=rng((b.i*9176+77)>>>0);R();R();G.org(b.x,0,b.y,p.a);const X=mw/2,Z=md/2,r=(a,c)=>a+R()*(c-a),any=L=>L[R()*L.length|0];
 const dx=T=='court'?mw*.2:0;
 // each wall as start, direction, outward normal, length
 const W=[[mx-X,mz+Z,1,0,0,1,mw,1],[mx+X,mz+Z,0,-1,1,0,md,0],[mx-X,mz-Z,0,1,-1,0,md,0]];
 const cnt=W.reduce((v,w)=>v+Math.max(1,Math.floor(w[6]/gp))*wf,0),keep=Math.min(.85,13/cnt);let left=14;
 for(const[x0,z0,ux,uz,nx,nz,L,front]of W){const n=Math.max(1,Math.floor(L/gp)),a=Math.atan2(uz,ux);for(let f=0;f<wf;f++)for(let i=0;i<n;i++){const c=(i+.5)*L/n,y=y0+f*FH,at=(t,d)=>[x0+ux*(c+t)+nx*d,z0+uz*(c+t)+nz*d];if(front&&!f&&(T=='shops'||Math.abs(c-L/2-dx)<1.3))continue;if(!left||R()>keep*(front?1.35:.8))continue;left--;
   const q=at(0,.1);if(R()<.3){G.box(q[0],y+.95,q[1],1.6,1.45,.1,tn(any(['#8a6a43','#9a9080','#8b5a42']),r(.85,1.05)),6,{a});const e=at(0,.16);G.box(e[0],y+1.6,e[1],.55,.2,.04,'#0c0b0a',2,{a});for(const s of[-.8,0])for(let k=0;k<2;k++)bag(G,R,...(w=>[w[0],y+.95+k*.19,w[1]])(at(s+.4,.26)),a)}
   else{G.box(q[0],y+1,q[1],1.35,1.35,.08,'#0f0e0c',2,{a});for(let j=0;j<4;j++)for(let k=0;k<2;k++){const w=at((k-.5)*.7+(j%2?.1:-.1),.24);bag(G,R,w[0],y+.82+j*.18,w[1],a+r(-.08,.08),.8)}for(const s of[-1,1])for(let j=4;j<6;j++){const w=at(s*.58,.2);bag(G,R,w[0],y+.82+j*.18,w[1],a,.4)}const w=at(0,.22);G.box(w[0],y+2.18,w[1],1.65,.08,.3,'#6a5136',6,{a});G.box(w[0],y+.74,w[1],1.75,.08,.42,'#6a5136',6,{a})}}
  // loopholes knocked through the wall, with scorch around them
  for(let i=0;i<(front?5:2);i++){const c=r(1,L-1),y=(R()*p.fl|0)*FH+r(.45,.75),q=[x0+ux*c+nx*.06,z0+uz*c+nz*.06],s=r(.2,.3);G.box(q[0],y-s*.5,q[1],s*2.6,s*2.2,.05,'#6f6252',6,{a});G.box(q[0]+nx*.03,y,q[1]+nz*.03,s*1.2,s,.05,'#0b0a09',2,{a})}}
 // sandbagged entrance
 const D=mz+Z,ex=mx+dx;for(const s of[-1,1])bags(G,R,ex+s*.95,D+.3,ex+s*.95,D+1.9,0,7,0,.8);bags(G,R,ex-1,D+2.5,ex+1,D+2.5,0,5,0,.7);G.box(ex,1.36,D+1.1,2.3,.1,1.9,'#6a5136',6,{bot:1});for(let i=0;i<4;i++)bag(G,R,ex-.75+i*.5,1.46,D+1.7,0);
 // roof: bags along the parapet, corner gun nest
 const y=y0+wf*FH;if(T!='work'){const t=y+.95;bags(G,R,mx-X+.2,mz+Z-.08,mx+X-.2,mz+Z-.08,t,2,.2,.85);for(const s of[-1,1])bags(G,R,mx+s*(X-.08),mz+Z-.2,mx+s*(X-.08),mz+Z-Math.min(md-.5,5),t,2,.25,.85);
  // take the front corner least blocked by the stair hut, tanks and dishes
  const clut=[0,0],V=new Geo();building(V,b);const c0=Math.cos(p.a),s0=Math.sin(p.a);for(let i=0;i<V.p.length;i+=3)if(V.p[i+1]>y+1.1){const dx=V.p[i]-b.x,dz=V.p[i+2]-b.y,e=dx*c0+dz*s0-mx,v=dz*c0-dx*s0-mz;if(v>Z-3.4&&v<Z-.3&&Math.abs(e)>X-3.4&&Math.abs(e)<X-.3)clut[e>0?1:0]++}
  const s=clut[0]==clut[1]?(R()<.5?-1:1):clut[0]<clut[1]?-1:1,u=1.45,nx=mx+s*(X-u-.35),nz=mz+Z-u-.35,h=y+.62;G.box(nx,y,nz,3.3,.62,3.3,'#7d6545',6,{top:'#97805a'});for(let i=-2;i<3;i++)G.box(nx+i*.62,h,nz,.05,.015,3.2,'#4f3f2a',6);
  bags(G,R,nx-u,nz-u,nx-s*.2*u,nz-u,h,3,0,.75);bags(G,R,nx-s*u,nz-u,nx-s*u,nz+u,h,3,0,.75);bags(G,R,nx-u,nz+u,nx+u,nz+u,h,4,0,.72);bags(G,R,nx+s*u,nz-u,nx+s*u,nz+u,h,4,0,.72);
  for(const e of[-.4,.4])rod(G,[nx+e,h,nz-.2],[nx,h+1,nz+.4],.035,'#2b2d2b',5);rod(G,[nx,h,nz+.95],[nx,h+1,nz+.4],.035,'#2b2d2b',5);G.box(nx,h+1,nz+.15,.2,.22,.95,'#26282a',2,{bot:1});rod(G,[nx,h+1.12,nz+.6],[nx,h+1.18,nz+2.3],.05,'#1d1f21',7);G.box(nx,h+.85,nz+.72,1.1,.65,.06,'#6f7256',2,{rx:-.2});G.box(nx+.27,h+.92,nz+.25,.26,.28,.36,'#565b3c',2);for(let i=0;i<3;i++)G.box(nx-.85+i*.08,h+i*.24,nz-.75,.6,.24,.36,'#565b3c',2,{a:r(-.2,.2)});
  rod(G,[mx-s*(X-1),y,mz-Z+1],[mx-s*(X-1),y+4.6,mz-Z+1],.04,'#5b5244',5);G.quad([mx-s*(X-1),y+4.5,mz-Z+1],[mx-s*(X-1)+1.5,y+4.4,mz-Z+1.2],[mx-s*(X-1)+1.5,y+3.5,mz-Z+1.2],[mx-s*(X-1),y+3.6,mz-Z+1],'#1c1b19',4);G.quad([mx-s*(X-1)+1.5,y+4.4,mz-Z+1.2],[mx-s*(X-1),y+4.5,mz-Z+1],[mx-s*(X-1),y+3.6,mz-Z+1],[mx-s*(X-1)+1.5,y+3.5,mz-Z+1.2],'#1c1b19',4)}
 // street barricade, barrels and concertina wire
 const F=Math.max(b.h/2,D+2.6)+1,HW=Math.min(b.w/2,7);for(let i=0;i<34;i++){const x=r(-HW,HW);if(Math.abs(x-mx)<.8)continue;const k=r(0,1),z=F+(k-.5)*1.3,g=r(0,.35);G.box(x,Math.max(0,.4-Math.abs(k-.5)*.8)*g*2,z,r(.35,1),r(.2,.45),r(.3,.6),tn(any(['#a39a88','#8b8272','#a35f42','#b3aa99']),r(.8,1.1)),6,{a:r(0,3),rz:r(-.35,.35),rx:r(-.3,.3)})}
 for(let i=0;i<5;i++)rod(G,[r(-HW,HW),.1,F+r(-.4,.4)],[r(-HW,HW)*.9,r(.5,1),F+r(-.6,.6)],.03,'#5b3a28',4);
 for(let i=0;i<5;i++){const x=(i<3?-1:1)*(HW-.5-(i%3)*.68),c=any(['#3f6480','#7d3427','#5b6045','#b08a3c']);G.cyl(x,0,F-.95+(i%2)*.2,.3,.9,c,2,{n:12,top:tn(c,.7)});for(const v of[.28,.58])G.cyl(x,v,F-.95+(i%2)*.2,.32,.045,tn(c,.8),2,{n:12})}
 const wz=F+1.2,N=Math.round(HW*2/.55),P=[];for(let i=0;i<=N*7;i++){const t=i/7*TAU;P.push([-HW+i/(N*7)*HW*2,.42+Math.sin(t)*.42,wz+Math.cos(t)*.42])}for(let i=0;i<P.length-1;i++){const A=P[i],B=P[i+1],w=.022;for(const c of[[0,9,0],[0,-9,0]])G.quad([A[0]-w,A[1],A[2]],[A[0]+w,A[1],A[2]],[B[0]+w,B[1],B[2]],[B[0]-w,B[1],B[2]],'#6f7173',2,[A[0],.42+c[1],wz])}
 [G.ox,G.oy,G.oz,G.ca,G.sa]=o};

// ZU-23-2, barrels along +x, dug in behind a ring of bags
globalThis.aaMesh=(G,x,z,a)=>{const o=[G.ox,G.oy,G.oz,G.ca,G.sa],R=rng((Math.round(x*10)*7919+Math.round(z*10)*31)>>>0);R();R();G.org(x,0,z,a);const g='#5e6347',g2='#4c513a',dk='#24262a',e=.42,c=Math.cos(e),s=Math.sin(e),at=(u,v,w)=>[.05+u*c-v*s,1.12+u*s+v*c,w];
 G.cyl(0,.18,0,.62,.14,g2,2,{n:14});G.cyl(0,.32,0,.45,.2,g,2,{n:12});for(const t of[.1,2.2,4.2]){rod(G,[0,.24,0],[Math.cos(t)*1.3,.12,Math.sin(t)*1.3],.06,g2,6);G.cyl(Math.cos(t)*1.3,0,Math.sin(t)*1.3,.2,.07,g2,2,{n:9})}
 for(const q of[-1,1]){G.cyl(-.5,.4,q*.98-.1,.4,.2,'#1b1814',2,{ax:'z',n:14});G.cyl(-.5,.4,q*.98-.12,.21,.24,g,2,{ax:'z',n:9});rod(G,[0,.3,q*.3],[-.5,.4,q*.95],.06,g2,6);
  G.hexa([[-.35,.5,q*.36-.04],[.4,.5,q*.36-.04],[.4,.5,q*.36+.04],[-.35,.5,q*.36+.04]],[[-.15,1.25,q*.36-.04],[.25,1.25,q*.36-.04],[.25,1.25,q*.36+.04],[-.15,1.25,q*.36+.04]],g,2);
  const w=q*.17;rod(G,at(-.75,0,w),at(.45,0,w),.1,dk,8);rod(G,at(.45,0,w),at(2.2,0,w),.045,dk,8,.035);rod(G,at(2.12,0,w),at(2.42,0,w),.06,dk,8,.085);rod(G,at(.45,0,w),at(.95,0,w),.065,'#33363a',8);
  // ammunition boxes and belt
  G.box(.05,.82,q*.66,.62,.48,.3,g,2);G.box(.05,1.3,q*.66,.64,.03,.32,g2,2);for(let i=0;i<4;i++)G.box(.05,1.2,q*(.52-i*.07),.3,.05,.05,'#b08a3c',2);
  G.box(-.85,.68,q*.4,.36,.07,.34,'#3a3126',4);G.box(-1.04,.74,q*.4,.06,.32,.32,'#3a3126',4);rod(G,[-.35,.5,q*.4],[-.85,.68,q*.4],.04,g2,5)}
 rod(G,at(.5,0,-.2),at(.5,0,.2),.05,dk,6);rod(G,at(.1,.14,.42),at(.1,.42,.42),.03,g2,5);G.box(-.3,1.45,.46,.3,.16,.14,dk,2);for(let i=0;i<10;i++){const t=i/10*TAU;rod(G,[-.35,.95+Math.sin(t)*.16,.2+Math.cos(t)*.16],[-.35,.95+Math.sin(t+.63)*.16,.2+Math.cos(t+.63)*.16],.014,dk,3)}
 rod(G,[-.6,.3,0],[-1.7,.16,0],.05,g2,6);
 for(let j=0;j<4;j++){const n=24;for(let i=0;i<n;i++){const t=(i+(j%2)*.5)/n*TAU;if(Math.abs(Math.sin(t/2+Math.PI/2))<.2)continue;if(j==3&&R()<.2)continue;bag(G,R,Math.cos(t)*2.35,j*.185,Math.sin(t)*2.35,t+Math.PI/2,.64)}}
 for(let i=0;i<3;i++)G.box(-1.5,i*.24*(i<2?1:0),i<2?1:-1.2,.7,.24,.34,'#565b3c',2,{a:.6+i});for(let i=0;i<14;i++)G.box(-.2+R()*1.6,0,-1.2+R()*2.4,.16,.035,.035,'#b08a3c',2,{a:R()*3});
 [G.ox,G.oy,G.oz,G.ca,G.sa]=o};
}
