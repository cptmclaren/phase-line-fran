"use strict";
// Procedural 3D models. x east, y up, z south, metres. Map angle a turns +x toward +z.
const T3=window.THREE,FH=3.3;
const LC=new Map(),lin=h=>{let c=LC.get(h);if(!c){const k=new T3.Color(h);c=[Math.sqrt(k.r),Math.sqrt(k.g),Math.sqrt(k.b)];LC.set(h,c)}return c};
const tint=(h,f)=>{const c=lin(h),s=Math.sqrt(f);return[Math.min(1,c[0]*s),Math.min(1,c[1]*s),Math.min(1,c[2]*s)]};
const pick=(a,R)=>a[R()*a.length|0];
// material kinds read by the shader: 0 plaster, 1 roof, 2 metal, 3 glass, 4 cloth, 5 leaves, 6 rubble
class Geo{
  constructor(){this.p=[];this.n=[];this.c=[];this.part=null;this.org(0,0,0,0)}
  org(x,y,z,a){this.ox=x;this.oy=y;this.oz=z;this.ca=Math.cos(a);this.sa=Math.sin(a);return this}
  tri(a,b,c,col,k,ce){
    let ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
    let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=Math.hypot(nx,ny,nz);if(l<1e-9)return;nx/=l;ny/=l;nz/=l;
    if(ce&&nx*(a[0]-ce[0])+ny*(a[1]-ce[1])+nz*(a[2]-ce[2])<0){const t=b;b=c;c=t;nx=-nx;ny=-ny;nz=-nz}
    const C=typeof col=='string'?lin(col):col,r=C[0]*255,g=C[1]*255,bl=C[2]*255;
    const wx=nx*this.ca-nz*this.sa,wz=nx*this.sa+nz*this.ca;
    for(const q of[a,b,c]){this.p.push(this.ox+q[0]*this.ca-q[2]*this.sa,this.oy+q[1],this.oz+q[0]*this.sa+q[2]*this.ca);this.n.push(wx*127,ny*127,wz*127,0);this.c.push(r,g,bl,k);if(this.part)this.part.push(this.pt)}}
  quad(a,b,c,d,col,k=0,ce){this.tri(a,b,c,col,k,ce);this.tri(a,c,d,col,k,ce)}
  hexa(B,T,col,k=0,top,bot){const ce=[0,0,0];for(const q of B.concat(T))for(let i=0;i<3;i++)ce[i]+=q[i]/(B.length+T.length);const n=B.length;
    for(let i=0;i<n;i++){const j=(i+1)%n;this.quad(B[i],B[j],T[j],T[i],col,k,ce)}
    for(let i=1;i<n-1;i++){this.tri(T[0],T[i],T[i+1],top||col,k,ce);if(bot)this.tri(B[0],B[i],B[i+1],col,k,ce)}}
  // centred in x,z; y is the base
  box(x,y,z,w,h,d,col,k=0,o){w/=2;d/=2;let P=[[-w,0,-d],[w,0,-d],[w,0,d],[-w,0,d],[-w,h,-d],[w,h,-d],[w,h,d],[-w,h,d]];
    if(o){const a=o.a||0,rx=o.rx||0,rz=o.rz||0,c=Math.cos,s=Math.sin;P=P.map(([X,Y,Z])=>{let t=X*c(rz)-Y*s(rz);Y=X*s(rz)+Y*c(rz);X=t;t=Y*c(rx)-Z*s(rx);Z=Y*s(rx)+Z*c(rx);Y=t;return[X*c(a)-Z*s(a),Y,X*s(a)+Z*c(a)]})}
    P=P.map(q=>[q[0]+x,q[1]+y,q[2]+z]);this.hexa(P.slice(0,4),P.slice(4),col,k,o&&o.top,o&&(o.rx||o.rz||o.bot))}
  cyl(x,y,z,r,h,col,k=0,o={}){const n=o.n||10,ax=o.ax||'y',r2=o.r2==null?r:o.r2,B=[],T=[];for(let i=0;i<n;i++){const a=i/n*TAU,c=Math.cos(a),s=Math.sin(a);const f=(R,H)=>ax=='y'?[x+c*R,y+H,z+s*R]:ax=='x'?[x+H,y+c*R,z+s*R]:[x+c*R,y+s*R,z+H];B.push(f(r,0));T.push(f(Math.max(r2,.001),h))}this.hexa(B,T,col,k,o.top,ax!='y'||o.bot)}
  dome(x,y,z,r,col,k=0,n=16,m=6,sy=1,full){const ce=[x,y,z],f=(i,j)=>{const a=i/n*TAU,e=full?-Math.PI/2+j/m*Math.PI:j/m*Math.PI/2;return[x+Math.cos(a)*Math.cos(e)*r,y+Math.sin(e)*r*sy,z+Math.sin(a)*Math.cos(e)*r]};for(let j=0;j<m;j++)for(let i=0;i<n;i++)this.quad(f(i,j),f(i+1,j),f(i+1,j+1),f(i,j+1),col,k,ce)}
  mesh(){const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(new Float32Array(this.p),3));g.setAttribute('normal',new T3.BufferAttribute(new Int8Array(this.n),4,true));g.setAttribute('cl',new T3.BufferAttribute(new Uint8Array(this.c),4,false));if(this.part)g.setAttribute('pt',new T3.BufferAttribute(new Float32Array(this.part),1));g.computeBoundingSphere();return g}
}
const WALL=['#d9c49c','#cfb68a','#e3d3b0','#c9a878','#d8b58c','#bfae90','#e6dcc4','#c2b8a6','#d3bfa6','#c79f74','#a9b7b0','#dccaa8','#b98e68'];
const TRIM=['#f0e6cd','#b89a6c','#8f7a5c','#e9dcc0','#a5795a'];
const ACC=['#2f6f78','#7d2f28','#3c5f3a','#8a5a2c','#2d4f7c','#b98a2e','#5a5a58'];

// Deterministic plan for a building footprint (the b record from world.js)
const PLAN=new Map();
const frontOf=b=>{const t=s=>{const x=b.x-b.s*s*(b.h/2+4),y=b.y+b.c*s*(b.h/2+4);let m=1e9;for(const r of RD)if(x>r.bb[0]-20&&x<r.bb[2]+20&&y>r.bb[1]-20&&y<r.bb[3]+20)for(let k=1;k<r.p.length;k++){const[a,q]=r.p[k-1],[c,e]=r.p[k],dx=c-a,dy=e-q,u=clamp(((x-a)*dx+(y-q)*dy)/(dx*dx+dy*dy||1),0,1);m=Math.min(m,Math.hypot(x-a-dx*u,y-q-dy*u)-r.w/2)}return m};return t(1)<t(-1)?1:-1};
function plan(b){let p=PLAN.get(b.i);if(p)return p;const R=rng(b.i*6971+31);R();R();const f=frontOf(b),q=R();
  let T=b.m?'mosque':q<.25?'court':q<.45?'villa':q<.57?'unfin':q<.75?'shops':q<.86?'flats':q<.93?'work':'house';
  if(Math.min(b.w,b.h)<9&&T!='shops')T='house';
  const fl=T=='flats'?3+(R()*2|0):T=='villa'?2:T=='shops'?1+(R()*2.6|0):T=='unfin'?2:T=='work'?1:T=='mosque'?2:1+(R()*1.7|0);
  // main roofed mass in local coordinates, +z faces the street after flipping by f
  let m=[0,0,b.w-.6,b.h-.6];if(T=='court')m=[0,-b.h*.17,b.w-.6,b.h*.62];if(T=='villa')m=[b.w*.04,-b.h*.1,b.w*.82,b.h*.7];if(T=='mosque')m=[0,-b.h*.14,b.w*.8,b.h*.6];
  p={T,f,fl,m,H:fl*FH+(T=='work'?1.4:.25),a:f>0?b.a:b.a+Math.PI,seed:b.i*131+7};PLAN.set(b.i,p);return p}
const toWorld=(b,u,v)=>{const p=plan(b),c=Math.cos(p.a),s=Math.sin(p.a);return[b.x+u*c-v*s,b.y+u*s+v*c]};

function windowsOn(G,R,x0,z0,x1,z1,y,o){ // wall from (x0,z0) to (x1,z1), outward is to the right of travel
  const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.floor(L/(o.gap||3.3))),ux=(x1-x0)/L,uz=(z1-z0)/L,nx=uz,nz=-ux;
  const P=(t,h,d)=>[x0+ux*t+nx*d,h,z0+uz*t+nz*d],far=[x0+ux*L/2-nx*9,y+1,z0+uz*L/2-nz*9];
  const Q=(a,b,h0,h1,d,c,k)=>G.quad(P(a,h0,d),P(b,h0,d),P(b,h1,d),P(a,h1,d),c,k,far);
  const slab=(a,b,h0,h1,d,c)=>{Q(a,b,h0,h1,d,c,0);G.quad(P(a,h1,0),P(b,h1,0),P(b,h1,d),P(a,h1,d),c,0,[x0+ux*(a+b)/2,h0-5,z0+uz*(a+b)/2])};
  for(let i=0;i<n;i++){const c=(i+.5)*L/n,w=o.w||(.55+R()*.25),q=R();if(q<.08)continue;
    const h0=y+1,h1=y+2.35;slab(c-w-.14,c+w+.14,h0-.14,h1+.16,.07,o.trim);
    Q(c-w,c+w,h0,h1,.09,q<.2?'#4a3420':q<.3?o.acc:'#1c2226',q<.3?2:3);
    if(q>.3&&R()<.55){for(let b=-1;b<2;b++)Q(c+b*w*.5-.03,c+b*w*.5+.03,h0,h1,.12,'#b7ab95',2)}else if(q>.3)Q(c-.04,c+.04,h0,h1,.11,o.trim,2);
    slab(c-w-.25,c+w+.25,h0-.24,h0-.12,.24,o.trim);
    if(R()<.2){const m=P(c,0,.4),a=Math.atan2(uz,ux);G.box(m[0],h0-.85,m[2],.9,.6,.5,'#d4d1c6',2,{a});}
    if(R()<.22)slab(c-w-.35,c+w+.35,h1+.22,h1+.32,.75,o.trim)}}
function parapet(G,x,z,w,d,y,h,col,cap){const t=.24;for(const s of[-1,1]){G.box(x,y,z+s*(d/2-t/2),w,h,t,col,0,{top:cap});G.box(x+s*(w/2-t/2),y,z,t,h,d-2*t,col,0,{top:cap})}}
function roofKit(G,R,x,z,w,d,y,col,busy=1){
  const pos=()=>[x+(R()-.5)*(w-3.2),z+(R()-.5)*(d-3.2)];
  if(R()<.85){const sx=x+(R()<.5?-1:1)*(w/2-1.8),sz=z+(R()<.5?-1:1)*(d/2-1.9);G.box(sx,y,sz,2.7,2.5,2.9,col,0,{top:'#cdbb97'});G.box(sx,y+2.5,sz,3.1,.16,3.3,'#b5a281',0);G.box(sx,y,sz+(sz>z?-1.47:1.47),.95,2,.08,pick(ACC,R),2)}
  const n=1+(R()*2.5*busy|0);for(let i=0;i<n;i++){const[a,b]=pos();if(R()<.6){for(const s of[-.45,.45])G.box(a+s,y,b,.1,.7,1,'#6f6a60',2);G.cyl(a,y+.7,b,.62,1.15,pick(['#2f5f8c','#e7e4da','#c23b2c','#e7e4da','#20262b'],R),2,{n:12,r2:.56,top:'#d8d5cb'})}else G.box(a,y,b,1.5,1.1,1.1,'#aab0b2',2)}
  for(let i=0;i<2*busy;i++){const[a,b]=pos(),q=R();
    if(q<.35){G.box(a,y,b,.95,.85,.75,'#cfccc1',2,{a:R()*3});}
    else if(q<.65){G.cyl(a,y,b,.05,.8,'#777',2,{n:5});const r=.6+R()*.35;G.dome(a,y+.95,b,r,'#d7d5cc',2,10,2,.32);}
    else if(q<.8){for(const s of[-1.6,1.6])G.box(a+s,y,b,.07,1.9,.07,'#4e463b',2);G.box(a,y+1.8,b,3.2,.03,.03,'#333',2);for(let k=0;k<5;k++){const X=a-1.3+k*.62,c=pick(['#b13b34','#e9e4d6','#3d6c8a','#d9a441','#e9e4d6','#6b4a7a'],R),h=.7+R()*.5;G.quad([X,y+1.8,b],[X+.5,y+1.8,b],[X+.5,y+1.8-h,b+.1],[X,y+1.8-h,b+.1],c,4);G.quad([X+.5,y+1.8,b],[X,y+1.8,b],[X,y+1.8-h,b+.1],[X+.5,y+1.8-h,b+.1],c,4)}}
    else if(q<.9){const c=pick(['#3d6f8f','#8b8f6a','#c7b48c'],R);G.quad([a-1.7,y+2.1,b-1.4],[a+1.7,y+2.1,b-1.4],[a+1.7,y+1.8,b+1.4],[a-1.7,y+1.8,b+1.4],c,4,[a,y,b]);for(const s of[-1,1])for(const t of[-1,1])G.box(a+s*1.65,y,b+t*1.35,.07,2,.07,'#5b5244',2)}
    else for(let k=0;k<6;k++)G.box(a+(R()-.5)*2,y,b+(R()-.5)*1.6,.4+R()*.5,.15+R()*.3,.3+R()*.4,pick(['#8d7a5c','#b3402f','#cbb995'],R),0,{a:R()*3})}
  if(R()<.5){const[a,b]=pos();G.cyl(a,y,b,.035,4+R()*2,'#6b675f',2,{n:4});for(let k=0;k<4;k++)G.box(a,y+3+k*.35,b,1.1-k*.2,.03,.03,'#8b877e',2)}}
function mass(G,R,x,z,w,d,fl,y0,o){const h=fl*FH,X=w/2,Z=d/2,col=o.col;
  G.box(x,y0,z,w,h,d,col,0,{top:o.roof||'#c8b894'});
  for(let f=0;f<fl;f++){const y=y0+f*FH,k=o.skip||'';if(!k.includes('s')||f)windowsOn(G,R,x+X,z+Z,x-X,z+Z,y,o);windowsOn(G,R,x-X,z-Z,x+X,z-Z,y,o);windowsOn(G,R,x+X,z-Z,x+X,z+Z,y,o);windowsOn(G,R,x-X,z+Z,x-X,z-Z,y,o);
    if(f&&o.band)G.box(x,y-.12,z,w+.16,.24,d+.16,o.trim,0)}
  parapet(G,x,z,w+.12,d+.12,y0+h,.95,col,o.trim)}
const door=(G,x,z,y,c,w=1.1,h=2.2)=>{G.box(x,y,z,w+.3,h+.2,.14,'#c9b68f',0);G.box(x,y,z+.06,w,h,.12,c,2)};
function yardWall(G,R,w,d,z0,z1,col,acc){const h=2.1,t=.22,c=tint(col,.92);for(const s of[-1,1])G.box(s*(w/2-t/2),0,(z0+z1)/2,t,h,z1-z0,c,0,{top:'#d9c9a4'});const gx=(R()-.5)*(w-5),g=1.7;
  G.box((-w/2+gx-g)/2,0,z1,gx-g+w/2,h,t,c,0,{top:'#d9c9a4'});G.box((w/2+gx+g)/2,0,z1,w/2-gx-g,h,t,c,0,{top:'#d9c9a4'});for(const s of[-1,1]){G.box(gx+s*g,0,z1,.4,h+.5,.4,col,0);G.box(gx+s*g*.5,.1,z1,g-.25,h-.1,.08,acc,2)}}
function tree(G,R,x,z,s){const y=G.oy;G.cyl(x,0,z,.16*s,2.2*s,'#5d4a33',2,{n:6,r2:.1*s});for(let i=0;i<6;i++){const a=R()*TAU,r=R()*1.2*s;G.dome(x+Math.cos(a)*r,(2.1+R()*1.5)*s,z+Math.sin(a)*r,(.8+R()*.6)*s,tint(pick(['#545f36','#616a3c','#46522f'],R),.8+R()*.4),5,7,4,.75,true)}}
function palm3(G,R,x,z){const h=6+R()*4,lx=(R()-.5)*1.4,lz=(R()-.5)*1.4;for(let i=0;i<5;i++){const t=i/5,u=(i+1)/5;G.cyl(x+lx*t*t,h*t,z+lz*t*t,.24-.02*i,h/5+.05,tint('#7d6444',i%2?1:.8),2,{n:7,r2:.27-.02*i})}
  const X=x+lx,Z=z+lz;for(let i=0;i<15;i++){const a=i*2.399,up=i%3*.28,L=2.6+R()*.9,c=tint(pick(['#5c6b38','#4d5c32','#707845'],R),.85+R()*.4),ca=Math.cos(a),sa=Math.sin(a);let pr=[X,h,Z];for(let k=1;k<=3;k++){const t=k/3,r=L*t,y=h+(.8+up)*Math.sin(t*2.2)-t*t*(1.9-up),w=.42*(1-t*.75);const q=[X+ca*r,y,Z+sa*r],w0=.42*(1-(k-1)/3*.75);
    G.quad([pr[0]-sa*w0,pr[1]-.14,pr[2]+ca*w0],[q[0]-sa*w,q[1]-.14,q[2]+ca*w],q,pr,c,5,[X,h-9,Z]);G.quad([pr[0]+sa*w0,pr[1]-.14,pr[2]-ca*w0],[q[0]+sa*w,q[1]-.14,q[2]-ca*w],q,pr,tint('#566434',.75),5,[X,h-9,Z]);pr=q}}}

function building(G,b){const p=plan(b),R=rng(p.seed);R();R();const{T,fl}=p,w=b.w,d=b.h,[mx,mz,mw,md]=p.m;
  G.org(b.x,0,b.y,p.a);
  const o={col:pick(WALL,R),trim:pick(TRIM,R),acc:pick(ACC,R),roof:pick(['#cbbb98','#bdab88','#d6c8a8','#b3a58a'],R),band:R()<.5};
  if(b.dead)return rubble(G,R,b,o);
  if(T=='mosque')return mosque(G,R,b,p);
  if(T=='court'){mass(G,R,mx,mz,mw,md,fl,0,o);const z1=d/2-.3,z0=mz+md/2;yardWall(G,R,w-.4,d,z0,z1,o.col,o.acc);door(G,mx+mw*.2,z0,0,o.acc);G.box(mx-mw*.15,FH-.35,z0+1.1,mw*.55,.18,2.2,o.trim,0);for(const s of[-1,1])G.box(mx-mw*.15+s*mw*.25,0,z0+2,.28,FH-.3,.28,o.trim,0);if(R()<.6)tree(G,R,w*.3,z1-1.7,.75);if(R()<.4)G.cyl(-w*.35,0,z1-1.2,.55,1.1,'#2f5f8c',2);roofKit(G,R,mx,mz,mw,md,fl*FH,o.col)}
  else if(T=='villa'){mass(G,R,mx,mz,mw,md,2,0,o);const z=mz+md/2;G.box(mx,FH-.1,z+1.1,mw*.62,.24,2.2,o.trim,0);for(const s of[-1,-.33,.33,1])G.cyl(mx+s*mw*.28,0,z+1.95,.2,FH-.1,o.trim,0,{n:10});for(let k=0;k<=12;k++)G.box(mx-mw*.3+k*mw*.05,FH+.14,z+2.1,.1,.8,.1,o.trim,0);G.box(mx,FH+.94,z+2.1,mw*.62,.12,.2,o.trim,0);door(G,mx,z,0,o.acc,1.6,2.5);G.box(mx-mw*.2,2*FH,mz-md*.1,mw*.45,2.8,md*.5,o.col,0,{top:o.roof});parapet(G,mx-mw*.2,mz-md*.1,mw*.47,md*.52,2*FH+2.8,.6,o.col,o.trim);yardWall(G,R,w-.3,d,z,d/2-.2,o.col,o.acc);roofKit(G,R,mx+mw*.2,mz+md*.1,mw*.5,md*.7,2*FH,o.col,.7)}
  else if(T=='unfin'){const c='#a9a294',bk='#a8714f',n=3,m=2;mass(G,R,0,0,mw,md,1,0,{...o,col:bk,roof:c,trim:c});const y=FH;for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const x=(i/n-.5)*(mw-.5),z=(j/m-.5)*(md-.5);G.box(x,y,z,.4,FH-.25,.4,c,0);if(1)for(let k=0;k<3;k++)G.cyl(x+(k-1)*.12,y+FH,z+(k%2)*.12,.025,.8+R()*.6,'#6a4030',2,{n:4,r2:.02})}
    G.box(0,y+FH-.25,-md*.12,mw,.25,md*.76,c,0,{top:'#b8b1a2'});G.box(-mw*.25,y,-md/2+.15,mw*.5,FH*.75,.2,bk,0);G.box(mw/2-.15,y,-md*.2,.2,FH*.5,md*.5,bk,0);for(let k=0;k<9;k++)G.box((R()-.5)*mw*.7,y+FH,(R()-.65)*md*.6,.8,.4,.4,tint(bk,.8+R()*.4),0,{a:R()*3});for(let k=0;k<14;k++)G.box(mw*.2+(k%5)*.45,(k/5|0)*.25,md/2+1+R()*.2,.42,.24,.22,tint(bk,.8+R()*.4),0)}
  else if(T=='shops'){mass(G,R,0,-.4,mw,md-.8,fl,0,{...o,skip:'s'});const z=md/2-.8,n=Math.max(2,mw/3.4|0);for(let i=0;i<n;i++){const x=-mw/2+(i+.5)*mw/n,W=mw/n-.5,q=R(),c=pick(ACC,R);G.box(x,0,z,W,2.6,.1,q<.3?'#191613':c,2);if(q>=.3)for(let k=0;k<6;k++)G.box(x,.2+k*.4,z+.06,W,.06,.06,tint('#ddd',.6),2);G.box(x,2.65,z+.15,W+.2,.75,.22,pick(['#c5402f','#e2b23a','#2d6d86','#e8e2d2','#3f7a4a'],R),2);G.box(x,2.85,z+.28,W*.6,.28,.04,'#f3ecd9',2);
      if(R()<.6){const A=pick(['#b8402f','#e5dcc5','#37718a','#c79a3a','#5b7c4a'],R);for(let s=0;s<4;s++){const a=x-W/2+s*W/4;G.quad([a,2.6,z],[a+W/4,2.6,z],[a+W/4,2.05,z+2],[a,2.05,z+2],s%2?'#eee5cf':A,4,[a,0,z])}}
      if(R()<.4)for(let k=0;k<4;k++)G.box(x+(R()-.5)*W,0,z+1+R(),.6,.35+R()*.4,.45,pick(['#8b5a35','#3f6f8a','#b8a27a','#b3402f'],R),2,{a:R()})}
    roofKit(G,R,0,-.4,mw,md-.8,fl*FH,o.col)}
  else if(T=='flats'){mass(G,R,0,0,mw,md,fl,0,{...o,band:true,gap:2.8});const z=md/2;for(let f=1;f<fl;f++)for(const s of[-1,1]){const x=s*mw*.27,y=f*FH;G.box(x,y-.15,z+.7,mw*.34,.18,1.4,o.trim,0);G.box(x,y+.03,z+1.36,mw*.34,.95,.09,R()<.5?o.acc:o.col,0);for(const e of[-1,1])G.box(x+e*mw*.168,y+.03,z+.7,.08,.95,1.3,o.col,0);if(R()<.5)G.quad([x-1,y+1,z+1.5],[x+.4,y+1,z+1.5],[x+.4,y,z+1.52],[x-1,y,z+1.52],pick(['#a83a34','#e8dfc8','#3e6f8e'],R),4,[x,y,z])}door(G,0,z,0,o.acc,1.6);roofKit(G,R,0,0,mw,md,fl*FH,o.col,1.7)}
  else if(T=='work'){const h=FH,c=pick(['#7f8e93','#9b6a4c','#6d8390','#a89a7e'],R);G.box(0,0,0,mw,h,md,o.col,0);windowsOn(G,R,-mw/2,-md/2,mw/2,-md/2,.5,o);G.box(0,0,md/2,mw*.4,2.9,.12,o.acc,2);const n=Math.ceil(mw/.8);for(let i=0;i<n;i++){const x0=-mw/2-.3+i*(mw+.6)/n,x1=x0+(mw+.6)/n,t=tint(c,i%2?1:.78+R()*.12);for(const s of[-1,1])G.quad([x0,h+1.4,0],[x1,h+1.4,0],[x1,h-.05,s*(md/2+.4)],[x0,h-.05,s*(md/2+.4)],t,2,[0,0,0])}for(const s of[-1,1])G.tri([s*mw/2,h,-md/2],[s*mw/2,h,md/2],[s*mw/2,h+1.35,0],o.col,0,[0,h,0])}
  else{mass(G,R,0,0,mw,md,fl,0,o);door(G,(R()-.5)*mw*.5,md/2,0,o.acc);if(R()<.4)G.box(mw*.2,fl*FH,-md*.2,mw*.45,2.7,md*.45,o.col,0,{top:o.roof});roofKit(G,R,0,0,mw,md,fl*FH,o.col)}
  // battle scars
  if(R()<.22)for(let k=0;k<5;k++){const s=R()<.5?1:-1,x=mx+(R()-.5)*mw*.8,y=1+R()*(fl*FH-1.5),r=.35+R()*.7;G.cyl(x,y,mz+s*(md/2+.02),r,.03*s,'#30261d',0,{ax:'z',n:7,r2:r*.8})}}
function mosque(G,R,b,p){const w=b.w,d=b.h,[,mz,mw,md]=p.m,c='#eadfc3',t='#f7efdb',bl='#2f8c8c',g='#d9b452';
  G.box(0,0,0,w,.35,d,'#cdbf9f',0,{top:'#dacfb2'});mass(G,R,0,mz,mw,md,2,.35,{col:c,trim:t,acc:bl,roof:'#e4d9bd',band:true,gap:4,w:.9});const z=mz+md/2,y=2*FH+.35;
  const n=7;for(let i=0;i<=n;i++)G.cyl((i/n-.5)*mw,.35,z+3.4,.28,4,t,0,{n:10});G.box(0,4.35,z+1.8,mw+.8,.6,4,t,0,{top:c});for(let i=0;i<n;i++)G.box((i/n-.5+.5/n)*mw,3.75,z+3.4,mw/n-.7,.65,.3,bl,2);
  const r=Math.min(mw,md)*.29;G.cyl(0,y,mz,r*1.12,1.9,t,0,{n:24});for(let i=0;i<16;i++){const a=i/16*TAU;G.box(Math.cos(a)*r*1.12,y+.4,mz+Math.sin(a)*r*1.12,.12,1.1,.7,'#1d3034',3,{a})}G.dome(0,y+1.9,mz,r*1.06,bl,2,28,9,1.12);G.cyl(0,y+1.9+r*1.15,mz,.1,1.8,g,2,{n:6});G.dome(0,y+3+r*1.15,mz,.35,g,2,8,6,1,true);
  for(const s of[-1,1]){G.cyl(s*mw*.36,y,mz+md*.32,1.5,.7,t,0,{n:14});G.dome(s*mw*.36,y+.7,mz+md*.32,1.45,bl,2,14,6,1.1)}
  const X=w/2-2.2,Z=d/2-2.2;G.box(X,0,Z,3.4,5,3.4,c,0);G.cyl(X,5,Z,1.35,15,t,0,{n:12,r2:1.15});G.cyl(X,9,Z,1.45,.5,bl,2,{n:12});G.cyl(X,16,Z,1.4,.9,c,0,{n:12,r2:2.2});G.cyl(X,16.9,Z,2.2,.9,t,0,{n:12});G.cyl(X,17.8,Z,1,3.2,t,0,{n:10});G.dome(X,21,Z,1.15,bl,2,12,6,1.5);G.cyl(X,22.6,Z,.07,1.4,g,2,{n:5});
  for(const s of[-1,1])G.box(s*(w/2-.15),.3,0,.3,2.2,d,c,0,{top:t});G.box(0,.3,-d/2+.15,w,2.2,.3,c,0,{top:t});palm3(G,R,-w*.3,d*.36);palm3(G,R,-w*.42,d*.2)}
function rubble(G,R,b,o){const w=b.w,d=b.h,p=plan(b),big=p.fl,con=['#b4a88f','#9c907a','#c9bb9b','#85796a'];
  // heap profile
  const N=7,ht=(i,j)=>{const u=i/N*2-1,v=j/N*2-1,e=Math.max(0,1-Math.max(Math.abs(u),Math.abs(v))**2);return e*(1+big*.55)+(((i*37+j*91+b.i*13)%17)/17)*.8*Math.sqrt(e)};
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){const f=(a,q)=>[(a/N-.5)*w*1.08,ht(a,q),(q/N-.5)*d*1.08],c=tint('#8d7d65',.75+R()*.4);G.tri(f(i,j),f(i+1,j),f(i+1,j+1),c,6,[(i/N-.5)*w,-9,(j/N-.5)*d]);G.tri(f(i,j),f(i+1,j+1),f(i,j+1),c,6,[(i/N-.5)*w,-9,(j/N-.5)*d])}
  for(let k=0;k<90;k++){const u=(R()+R()-1)*.6,v=(R()+R()-1)*.6,e=Math.max(0,1-(Math.max(Math.abs(u),Math.abs(v))*1.7)**2),s=.3+R()*R()*1.3;G.box(u*w*1.1,e*(1+big*.5)-.1,v*d*1.1,s*1.3,s*.6,s,tint(pick(con.concat(o.col),R),.75+R()*.5),6,{a:R()*6,rx:R()-.5,rz:R()-.5})}
  for(let k=0;k<4+big;k++)G.box((R()-.5)*w*.6,.5+R()*big*.7,(R()-.5)*d*.6,2.5+R()*3,.25,2+R()*2.5,tint('#b8ad97',.8+R()*.3),0,{a:R()*6,rx:(R()-.5)*1.3,rz:(R()-.5)*1.1});
  // corners left standing
  for(const[sx,sz]of[[-1,-1],[1,-1],[1,1],[-1,1]])if(R()<.7){const L=1.5+R()*w*.3,M=1.5+R()*d*.3,H=1+R()*big*FH*.8;for(let i=0;i<3;i++){G.box(sx*(w/2-.3-(i+.5)*L/3),0,sz*(d/2-.3),L/3+.02,H*(1-i*.28)*(.8+R()*.3),.28,o.col,0);G.box(sx*(w/2-.3),0,sz*(d/2-.3-(i+.5)*M/3),.28,H*(1-i*.28)*(.8+R()*.3),M/3+.02,o.col,0)}}
  for(let k=0;k<16;k++)G.cyl((R()-.5)*w*.8,.8+R()*big*.6,(R()-.5)*d*.8,.03,.8+R()*1.4,'#5d3626',2,{n:4,r2:.02})}

// Street furniture
function car3(G,R,x,z,a,burnt){const o=[G.ox,G.oz,G.ca,G.sa];G.org(x,0,z,a);const c=burnt?'#3a2a20':pick(['#e6e2d6','#d8d3c5','#a03428','#3f6380','#e6e2d6','#59616a','#c9b78f','#d8862a'],R),taxi=!burnt&&R()<.25,k=burnt?6:2,g=burnt?'#120e0b':'#18242a',van=R()<.2;
  for(const s of[-1,1])for(const t of[-1,1])G.cyl(s*1.35,.33,t*.84-.1,.33,.2,'#16130f',2,{ax:'z',n:9,top:'#77736a'});
  G.hexa([[-2.15,.35,-.86],[2.15,.35,-.86],[2.15,.35,.86],[-2.15,.35,.86]],[[-2.1,.88,-.84],[2.05,.8,-.84],[2.05,.8,.84],[-2.1,.88,.84]],c,k);
  if(van){G.box(-.1,.85,0,3.9,1.05,1.66,c,k);G.box(-.1,1.15,0,3.95,.5,1.7,g,3);G.box(-.1,1.88,0,3.7,.08,1.6,c,k)}else{G.hexa([[-1.55,.86,-.8],[1.05,.84,-.8],[1.05,.84,.8],[-1.55,.86,.8]],[[-1.05,1.38,-.65],[.4,1.38,-.65],[.4,1.38,.65],[-1.05,1.38,.65]],g,3,c);G.box(-.33,1.37,0,1.42,.05,1.28,c,k)}
  if(taxi){for(const s of[-1,1])G.box(s*1.75,.5,0,.75,.36,1.74,'#e0872a',2)}G.box(2.1,.55,-.6,.06,.16,.3,'#f4eed9',2);G.box(2.1,.55,.6,.06,.16,.3,'#f4eed9',2);G.box(-2.14,.6,-.6,.06,.16,.3,'#a32a20',2);G.box(-2.14,.6,.6,.06,.16,.3,'#a32a20',2);
  [G.ox,G.oz,G.ca,G.sa]=o}
function streetKit(G,x0,z0,x1,z1){G.org(0,0,0,0);const inn=(x,z)=>x>=x0&&x<x1&&z>=z0&&z<z1&&!(window.NOKIT&&window.NOKIT(x,z));
  for(const r of RD){if(r.br||r.bb[0]>x1||r.bb[2]<x0||r.bb[1]>z1||r.bb[3]<z0)continue;
    for(let k=1;k<r.p.length;k++){const[a,b]=r.p[k-1],[c,e]=r.p[k],L=Math.hypot(c-a,e-b),A=Math.atan2(e-b,c-a),ux=Math.cos(A),uz=Math.sin(A),Q=rng((a*31+b*17)|0);Q();
      if(r.w>8)for(let t=1;t<L;t+=3)for(const s of[-1,1]){const o=s*(r.w/2+.15),x=a+ux*t-uz*o,z=b+uz*t+ux*o;if(inn(x,z)&&free(x,z))G.box(x,0,z,2.9,.16,.28,Math.round(t/3)%2?'#d9d3c2':'#b9b09c',0,{a:A})}
      for(let t=5;t<L-4;t+=6+Q()*12){const q=Q(),sd=Q()<.5?-1:1,off=sd*(r.w/2+(r.w>8?-1.4:-.9)),x=a+ux*t-uz*off,z=b+uz*t+ux*off,o2=sd*(r.w/2+1.1),X=a+ux*t-uz*o2,Z=b+uz*t+ux*o2;if(!inn(x,z)||!free(x,z))continue;
        if(q<.2&&r.w>6)car3(G,Q,x,z,A+(Q()<.5?Math.PI:0)+(Q()-.5)*(r.w>12?1.2:.15),Q()<(r.w>12?.65:.25));
        else if(q<.36)palm3(G,Q,X,Z);else if(q<.42)tree(G,Q,X,Z,.9+Q()*.4);
        else if(q<.58)for(let i=0;i<16;i++)G.box(X+(Q()-.5)*2.8,0,Z+(Q()-.5)*2.2,.2+Q()*.6,.1+Q()*.35,.2+Q()*.5,pick(['#8f8068','#c6b897','#35302b','#a5482f','#3d6a86','#d8d2c2'],Q),6,{a:Q()*6});
        else if(q<.64)for(let i=0;i<7;i++)G.cyl(X+(Q()-.5)*1.3,(i/3|0)*.24,Z+(Q()-.5)*1.1,.36,.23,'#1e1b18',2,{n:9,top:'#0e0c0b'});
        else if(q<.7)for(let i=0;i<3;i++)G.hexa([[-1,0,-.3],[1,0,-.3],[1,0,.3],[-1,0,.3]].map(v=>[X+(v[0]+i*2.1-2)*ux-v[2]*uz,0,Z+(v[0]+i*2.1-2)*uz+v[2]*ux]),[[-1,.85,-.1],[1,.85,-.1],[1,.85,.1],[-1,.85,.1]].map(v=>[X+(v[0]+i*2.1-2)*ux-v[2]*uz,.85,Z+(v[0]+i*2.1-2)*uz+v[2]*ux]),'#c9c3b2',0)}
      // power poles and sagging wires along one side
      if(r.w>6){let pv=null;for(let t=4;t<L;t+=27){const o=r.w/2+.8,x=a+ux*t-uz*o,z=b+uz*t+ux*o;if(inn(x,z)){G.cyl(x,0,z,.13,8,'#6a5a45',2,{n:6,r2:.09});G.box(x,7.3,z,.12,.12,1.9,'#57493a',2,{a:A});if(pv)for(const s of[-.8,0,.8])for(let i=0;i<6;i++){const f=u=>[pv[0]+(x-pv[0])*u-uz*s,7.42-Math.sin(u*Math.PI)*.9,pv[1]+(z-pv[1])*u+ux*s],m=f(i/6),n=f((i+1)/6);G.quad([m[0]-uz*.03,m[1],m[2]+ux*.03],[n[0]-uz*.03,n[1],n[2]+ux*.03],[n[0]+uz*.03,n[1],n[2]-ux*.03],[m[0]+uz*.03,m[1],m[2]-ux*.03],'#1d1a17',2,[m[0],0,m[2]])}}pv=[x,z]}}}}
  // open ground scrub and stones
  const S=rng((x0*7+z0*13)|0);S();for(let i=0;i<110;i++){const x=x0+S()*(x1-x0),z=z0+S()*(z1-z0);if(!free(x,z)||onRoad(x,z)||window.NOKIT&&window.NOKIT(x,z))continue;const q=S();if(q<.45)for(let k=0;k<4;k++)G.box(x+S()*1.6,0,z+S()*1.6,.2+S()*.5,.12+S()*.3,.2+S()*.4,tint('#a08c69',.8+S()*.4),6,{a:S()*3});else if(q<.8)for(let k=0;k<6;k++){const a=S()*6.3;G.tri([x,0,z],[x+Math.cos(a)*.5,.5+S()*.4,z+Math.sin(a)*.5],[x+Math.cos(a+.7)*.35,.2,z+Math.sin(a+.7)*.35],'#8a8a45',5)}else if(q<.9)tree(G,S,x,z,.6+S()*.4)}}
const free=(x,z)=>{let ok=true;near(x-60,z-60,x+60,z+60,b=>{if(!ok)return;const dx=x-b.x,dz=z-b.y;if(Math.abs(dx*b.c+dz*b.s)<b.w/2+.5&&Math.abs(-dx*b.s+dz*b.c)<b.h/2+.5)ok=false});return ok};
const onRoad=(x,z)=>{for(const r of RD)if(x>r.bb[0]&&x<r.bb[2]&&z>r.bb[1]&&z<r.bb[3])for(let k=1;k<r.p.length;k++){const[a,b]=r.p[k-1],[c,e]=r.p[k],dx=c-a,dy=e-b,u=clamp(((x-a)*dx+(z-b)*dy)/(dx*dx+dy*dy||1),0,1);if(Math.hypot(x-a-dx*u,z-b-dy*u)<r.w/2+1.2)return true}return false};

// Vehicles, facing +x
const SAND='#b5a07c',SD2='#968568',SD3='#796c55',DK='#2a251e',TRK='#37312a';
function wheels(G,x0,x1,n,r,z,tr,top){for(const s of[-1,1]){for(let i=0;i<n;i++)G.cyl(x0+(x1-x0)*i/(n-1),r+.07,s*z-.22,r,.44,SD3,2,{ax:'z',n:12});
  G.box((x0+x1)/2,0,s*z,x1-x0+.5,.09,tr,TRK,2);G.box((x0+x1)/2,top,s*z,x1-x0+1,.09,tr,TRK,2);for(const[e,d]of[[x0,-1],[x1,1]]){const X=e+d*.25,Y=e+d*.95;G.hexa([[X,0,s*z-tr/2],[X,0,s*z+tr/2],[X,.09,s*z+tr/2],[X,.09,s*z-tr/2]],[[Y,.55,s*z-tr/2],[Y,.55,s*z+tr/2],[Y-d*.1,.62,s*z+tr/2],[Y-d*.1,.62,s*z-tr/2]],TRK,2);G.hexa([[Y,.55,s*z-tr/2],[Y,.55,s*z+tr/2],[Y-d*.1,.6,s*z+tr/2],[Y-d*.1,.6,s*z-tr/2]],[[Y-d*.2,top+.09,s*z-tr/2],[Y-d*.2,top+.09,s*z+tr/2],[Y-d*.35,top,s*z+tr/2],[Y-d*.35,top,s*z-tr/2]],TRK,2)}
  for(let x=x0;x<x1;x+=.22)G.box(x,top+.09,s*z,.07,.04,tr,'#4a4339',2)}}
const VEH={
 tank(){const h=new Geo(),t=new Geo();wheels(h,-2.9,2.9,7,.34,1.42,.6,.95);h.box(0,.5,0,7.4,.7,2.1,SD3,2);
  h.hexa([[-3.75,1.05,-1.75],[2.3,1.05,-1.75],[2.3,1.05,1.75],[-3.75,1.05,1.75]],[[-3.75,1.5,-1.72],[1.9,1.5,-1.72],[1.9,1.5,1.72],[-3.75,1.5,1.72]],SAND,2);
  h.hexa([[2.2,.75,-1.75],[3.95,.8,-1.75],[3.95,.8,1.75],[2.2,.75,1.75]],[[1.9,1.5,-1.72],[3.8,1.08,-1.72],[3.8,1.08,1.72],[1.9,1.5,1.72]],tint(SAND,1.06),2);
  for(const s of[-1,1]){for(let i=0;i<7;i++)h.box(-3.25+i*1.02,.5,s*1.78,.98,.72,.09,tint(SAND,i%2?.9:1),2);h.box(3.5,1.05,s*1.35,.12,.2,.4,'#e6dfc9',2);h.box(-2.9,1.5,s*1.3,1.5,.07,.6,SD2,2)}
  for(let i=0;i<9;i++)h.box(-3.55+i*.2,1.5,0,.09,.06,1.9,DK,2);h.box(-3.8,.8,0,.1,.5,2.6,DK,2);h.cyl(1.4,1.5,0,.38,.07,SD2,2);h.box(2.6,1.3,-.4,1.3,.05,.06,'#3d3a34',2,{rz:-.22});
  const a=[[2.15,-.75],[1.55,-1.62],[-1.6,-1.6],[-2.5,-1.25],[-2.5,1.25],[-1.6,1.6],[1.55,1.62],[2.15,.75]],b=[[1.55,-.6],[1.15,-1.3],[-1.6,-1.38],[-2.45,-1.15],[-2.45,1.15],[-1.6,1.38],[1.15,1.3],[1.55,.6]];
  t.hexa(a.map(q=>[q[0],0,q[1]]),b.map(q=>[q[0],.78,q[1]]),SAND,2,tint(SAND,1.08),1);t.box(2.1,.12,0,.6,.52,.95,SD2,2);t.cyl(2.3,.38,0,.12,4.9,SD2,2,{ax:'x',n:10,r2:.1});t.cyl(4.1,.38,0,.19,.95,SD3,2,{ax:'x',n:10});t.cyl(7.05,.38,0,.14,.2,SD3,2,{ax:'x',n:10});
  t.cyl(-.15,.78,.62,.46,.2,SD2,2,{n:12});t.cyl(-.15,.98,.62,.34,.07,DK,2,{n:12});t.box(.3,1.02,.62,.5,.2,.22,DK,2);t.cyl(.5,1.12,.62,.035,1.15,DK,2,{ax:'x',n:6});t.cyl(-.35,.78,-.65,.42,.12,SD2,2,{n:12});t.cyl(0,.95,-.65,.025,.9,DK,2,{ax:'x',n:5});t.cyl(.75,.78,-.5,.2,.5,SD3,2,{n:8});t.box(1,.78,.55,.45,.35,.4,SD3,2);
  for(const s of[-1,1]){t.box(-2.95,.1,s*.9,.9,.06,.06,SD3,2);t.box(-2.95,.5,s*1.1,.9,.05,.05,SD3,2);for(let i=0;i<3;i++)t.cyl(1-.2*i,.4,s*1.5,.06,.22,DK,2,{n:6,ax:'z'})}t.box(-3.4,.1,0,.06,.5,2.2,SD3,2);
  for(let i=0;i<5;i++)t.box(-2.95,.12,-.85+i*.42,.65,.38,.36,['#6d6a4a','#8c7a55','#4f4f3d','#7a5c3b','#9c8c68'][i],4,{a:i*.2});t.box(-1.5,.79,0,.9,.02,1.3,'#e2622e',2);for(const s of[-1,1])t.cyl(-2.1,.78,s*1,.018,2.2,DK,2,{n:4,r2:.008});
  return{hull:h,tur:t,ty:1.5,tx:.1,gun:7.2,gy:.38,R:4}},
 brad(){const h=new Geo(),t=new Geo();wheels(h,-2.4,2.4,6,.31,1.25,.5,.85);h.box(0,.45,0,6,.7,1.9,SD3,2);
  h.hexa([[-3.2,1,-1.6],[2.6,1,-1.6],[2.6,1,1.6],[-3.2,1,1.6]],[[-3.2,1.95,-1.5],[1.3,1.95,-1.5],[1.3,1.95,1.5],[-3.2,1.95,1.5]],SAND,2,tint(SAND,1.07));h.hexa([[2.2,.6,-1.5],[3.3,.95,-1.5],[3.3,.95,1.5],[2.2,.6,1.5]],[[1.3,1.95,-1.5],[3.2,1.1,-1.5],[3.2,1.1,1.5],[1.3,1.95,1.5]],SAND,2);
  for(const s of[-1,1])for(let i=0;i<6;i++){h.box(-2.7+i*.95,.75,s*1.68,.88,.85,.14,tint(SD2,i%2?.92:1.05),2);h.box(-2.7+i*.95,1.15,s*1.77,.6,.3,.08,SD3,2)}
  h.box(1.7,1.6,.55,1.1,.09,.95,DK,2,{rz:-.42});h.cyl(1.2,1.95,-.75,.36,.1,SD2,2);h.box(-2.3,1.95,0,1.4,.08,1.7,SD2,2);for(let i=0;i<4;i++)h.box(-3.4,1+i*.02,-.9+i*.6,.4,.55,.5,['#6d6a4a','#8c7a55','#4f4f3d','#7a5c3b'][i],4);
  t.hexa([[1.2,0,-.7],[.7,0,-1.15],[-1.1,0,-1.1],[-1.1,0,1.1],[.7,0,1.15],[1.2,0,.7]],[[.8,.62,-.55],[.5,.62,-.95],[-1,.62,-.95],[-1,.62,.95],[.5,.62,.95],[.8,.62,.55]],SAND,2,tint(SAND,1.08),1);t.cyl(1,.32,0,.07,2.3,DK,2,{ax:'x',n:8,r2:.05});t.box(1.05,.15,0,.4,.36,.5,SD3,2);t.box(.1,.1,-1.35,1.5,.5,.42,SD2,2);t.box(.86,.16,-1.35,.04,.38,.34,DK,2);t.cyl(-.3,.62,.4,.36,.14,SD2,2);t.box(.3,.62,.45,.5,.32,.36,SD3,2);t.box(-.5,.63,-.2,.7,.02,.8,'#e2622e',2);t.cyl(-.9,.6,.8,.016,2,DK,2,{n:4,r2:.008});
  return{hull:h,tur:t,ty:1.97,tx:.2,gun:3.3,gy:.32,R:3.3}},
 dozer(){const h=new Geo();wheels(h,-1.9,1.9,6,.34,1.25,.6,1.15);h.box(.2,.6,0,4.6,.9,1.8,'#b59a66',2);h.box(1.3,1.5,0,2.4,.75,1.5,'#c4a96f',2);for(let i=0;i<5;i++)h.box(2.52,1.55+i*.14,0,.05,.06,1.3,DK,2);h.box(-.9,1.5,0,1.9,1.65,1.8,'#b59a66',2,{top:'#cdb47f'});h.box(.07,2.2,0,.05,.5,1.3,'#14181a',3);for(const s of[-1,1]){h.box(-.9,2.25,s*.92,1.1,.4,.04,'#14181a',3);h.box(1.6,.6,s*1.68,3.2,.3,.16,SD3,2);h.cyl(1.9,1.1,s*.8,.08,1.4,'#777',2,{ax:'x',n:6})}h.cyl(1.2,2.25,.45,.1,1,DK,2,{n:7});
  h.hexa([[3.1,.1,-2.15],[3.35,.1,-2.15],[3.35,.1,2.15],[3.1,.1,2.15]],[[3.3,1.5,-2.15],[3.5,1.6,-2.15],[3.5,1.6,2.15],[3.3,1.5,2.15]],'#a08a5f',2);h.box(3.45,.05,0,.12,.2,4.4,'#cfcabc',2);h.box(-2.7,.6,0,.5,1,.3,DK,2,{rz:.5});return{hull:h,R:3}},
 hmv(){const h=new Geo();for(const s of[-1,1])for(const t of[-1,1])h.cyl(s*1.6,.47,t*.95-.16,.47,.32,'#1b1814',2,{ax:'z',n:12});h.box(0,.6,0,4.7,.4,2.05,SD2,2);h.hexa([[.5,1,-1.05],[2.4,1,-1.05],[2.4,1,1.05],[.5,1,1.05]],[[.5,1.4,-1],[2.3,1.18,-1],[2.3,1.18,1],[.5,1.4,1]],SAND,2);h.hexa([[-1.5,1,-1.05],[.8,1,-1.05],[.8,1,1.05],[-1.5,1,1.05]],[[-1.5,1.85,-.95],[.3,1.85,-.95],[.3,1.85,.95],[-1.5,1.85,.95]],SAND,2,tint(SAND,1.07));h.hexa([[-2.4,1,-1.05],[-1.4,1,-1.05],[-1.4,1,1.05],[-2.4,1,1.05]],[[-2.4,1.25,-1],[-1.4,1.8,-.95],[-1.4,1.8,.95],[-2.4,1.25,1]],SD2,2);for(const s of[-1,1]){h.box(-.1,1.35,s*1.02,.6,.35,.05,'#14181a',3);h.box(-.95,1.35,s*1.02,.6,.35,.05,'#14181a',3)}h.box(.57,1.45,0,.05,.34,1.6,'#14181a',3,{rz:.4});h.cyl(-.5,1.85,0,.5,.1,SD3,2);const t=new Geo();t.box(.45,0,0,.1,.45,.9,SD2,2);t.cyl(.2,.3,0,.04,1.3,DK,2,{ax:'x',n:6});return{hull:h,tur:t,ty:1.95,tx:-.5,gun:1.5,gy:.3,R:2.4}},
 heli(){const h=new Geo(),r=new Geo(),q=new Geo(),c='#7b7f70',e='#5c6054';h.hexa([[-2.2,-.55,-.4],[2,-.6,-.42],[2,-.6,.42],[-2.2,-.55,.4]],[[-2.2,.65,-.45],[1,.5,-.42],[1,.5,.42],[-2.2,.65,.45]],c,2,0,1);h.hexa([[2,-.6,-.4],[3.7,-.35,-.2],[3.7,-.35,.2],[2,-.6,.4]],[[1.6,.2,-.4],[3.6,0,-.18],[3.6,0,.18],[1.6,.2,.4]],c,2,0,1);h.hexa([[.3,.4,-.38],[3.1,0,-.3],[3.1,0,.3],[.3,.4,.38]],[[.6,.95,-.22],[2.3,.5,-.18],[2.3,.5,.18],[.6,.95,.22]],'#17252a',3);h.box(-.9,.6,0,2.6,.6,1,e,2);for(const s of[-1,1]){h.cyl(-2.3,.8,s*.35,.24,.9,DK,2,{ax:'x',n:8});h.box(-.3,-.1,s*1,1.1,.12,1.6,c,2);h.cyl(-.8,-.35,s*1.6,.22,1.3,'#4a4d42',2,{ax:'x',n:8});h.cyl(-.7,-.35,s*1.15,.16,1.5,'#3a3d34',2,{ax:'x',n:8});h.box(0,-1.05,s*.8,3,.08,.1,DK,2);h.box(.6,-1,s*.6,.08,.55,.08,DK,2);h.box(-.7,-1,s*.6,.08,.55,.08,DK,2)}
  h.hexa([[-7.6,.05,-.12],[-2.2,-.45,-.36],[-2.2,-.45,.36],[-7.6,.05,.12]],[[-7.6,.35,-.1],[-2.2,.5,-.34],[-2.2,.5,.34],[-7.6,.35,.1]],c,2,0,1);h.hexa([[-7.9,.1,-.07],[-7,.1,-.07],[-7,.1,.07],[-7.9,.1,.07]],[[-8.4,1.8,-.05],[-7.9,1.8,-.05],[-7.9,1.8,.05],[-8.4,1.8,.05]],e,2);h.box(-5.2,.15,0,.7,.08,2.2,e,2);h.cyl(3.3,-.65,0,.14,.3,DK,2);h.cyl(3.35,-.55,0,.06,1,DK,2,{ax:'x',n:6});h.cyl(-.6,1.15,0,.12,.75,DK,2);
  for(let i=0;i<4;i++){const a=i*TAU/4;r.box(Math.cos(a)*3.7,0,Math.sin(a)*3.7,6.9,.05,.34,'#23241f',2,{a});r.box(Math.cos(a)*6.9,.005,Math.sin(a)*6.9,.5,.055,.46,'#d8b64a',2,{a})}r.cyl(0,-.1,0,.3,.25,DK,2);for(let i=0;i<2;i++)q.box(0,-1.2+0*i,0,.14,2.4,.05,'#23241f',2,{rz:i*Math.PI/2});return{hull:h,rot:r,tail:q,R:7}},
 jet(){const h=new Geo(),c='#8f979c',d='#6f777d';h.cyl(-5.5,0,0,.75,9,c,2,{ax:'x',n:12,r2:.6});h.cyl(3.5,0,0,.6,4,c,2,{ax:'x',n:12,r2:.05});h.cyl(-6.6,0,0,.62,1.1,'#2c2b2a',2,{ax:'x',n:12,r2:.72});h.box(1,-.95,0,3.4,.6,1,d,2);h.dome(2.6,.45,0,.7,'#28363b',3,10,4,.8);for(const s of[-1,1]){h.hexa([[2.2,0,s*.6],[-2.6,0,s*.6],[-2.6,0,s*4.7],[-1.1,0,s*4.7]],[[2.2,.14,s*.6],[-2.6,.14,s*.6],[-2.6,.08,s*4.7],[-1.1,.08,s*4.7]],c,2,0,1);h.hexa([[-4.6,0,s*.6],[-6.6,0,s*.6],[-6.9,0,s*2.7],[-5.9,0,s*2.7]],[[-4.6,.1,s*.6],[-6.6,.1,s*.6],[-6.9,.06,s*2.7],[-5.9,.06,s*2.7]],d,2,0,1);h.cyl(-2.8,.04,s*4.75,.07,2.6,'#e5e3da',2,{ax:'x',n:6,r2:.03});h.cyl(-1.6,-.45,s*2.4,.2,2.7,'#5e6648',2,{ax:'x',n:8,r2:.08})}h.hexa([[-2.8,.6,-.07],[-5.9,.6,-.07],[-5.9,.6,.07],[-2.8,.6,.07]],[[-5.2,3.3,-.05],[-6.6,3.3,-.05],[-6.6,3.3,.05],[-5.2,3.3,.05]],d,2);return{hull:h,R:8}}};

// Soldiers: one mesh per look, limbs posed in the vertex shader. part: 0 torso, 1 left leg, 2 right leg, 3 arms and rifle
function soldier(k){const G=new Geo();G.part=[];const[body,vest,leg,head,skin,gun]=k.c,us=k.us,boot=us?'#8a7350':'#2b231b',wood='#80502c';
  // tapered segment between two joints
  const seg=(A,B,r,q,col)=>{const d=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],l=Math.hypot(...d);for(let i=0;i<3;i++)d[i]/=l;const t=Math.abs(d[2])>.9?[1,0,0]:[0,0,1],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],n=v=>{const h=Math.hypot(...v);return v.map(x=>x/h)},u=n(cr(d,t)),v=cr(d,u),P=(C,s)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>C.map((c,x)=>c+(u[x]*i+v[x]*j)*s));G.hexa(P(A,r),P(B,q),col,2,0,1)};
  // torso
  G.pt=0;G.box(0,.84,0,.23,.18,.33,leg,2,{bot:1});G.hexa([[-.11,.96,-.16],[.11,.96,-.16],[.11,.96,.16],[-.11,.96,.16]],[[-.12,1.47,-.23],[.1,1.47,-.23],[.1,1.47,.23],[-.12,1.47,.23]],body,2);G.box(0,1.44,0,.12,.12,.13,skin,2);
  if(us){G.hexa([[-.16,1.0,-.19],[.16,1.0,-.19],[.16,1.0,.19],[-.16,1.0,.19]],[[-.16,1.43,-.18],[.13,1.43,-.18],[.13,1.43,.18],[-.16,1.43,.18]],vest,2,0,1);G.box(0,.94,0,.27,.06,.38,tint(vest,.7),2);
    for(let i=-1;i<2;i++)G.box(.19,1.02,i*.115,.07,.19,.1,tint(vest,.82),2,{bot:1});G.box(.16,1.27,-.07,.05,.1,.14,tint(vest,.9),2);G.box(0,1.0,-.22,.15,.16,.07,tint(vest,.78),2);G.box(-.02,.98,.22,.13,.18,.07,tint(vest,.78),2);
    G.box(-.25,1.02,0,.17,.4,.33,tint(vest,.86),4,{bot:1});G.box(-.26,1.42,0,.15,.11,.38,'#7d7450',4,{bot:1});G.box(-.35,1.08,0,.05,.2,.2,tint(vest,.74),4)}
  else{G.hexa([[-.14,1.02,-.185],[.14,1.02,-.185],[.14,1.02,.185],[-.14,1.02,.185]],[[-.14,1.36,-.2],[.125,1.36,-.2],[.125,1.36,.2],[-.14,1.36,.2]],vest,2);for(let i=-1;i<2;i++)G.box(.17,1.04,i*.12,.07,.23,.09,tint(vest,.7),2,{bot:1});G.box(0,.8,0,.27,.2,.37,tint(body,.92),4);G.box(-.17,1.0,.04,.1,.22,.22,tint(vest,.8),4)}
  // head
  G.pt=6;G.dome(.02,1.66,0,.125,skin,2,8,4,1.15,true);
  if(us){G.dome(0,1.67,0,.185,head,2,10,3,1);G.cyl(0,1.63,0,.19,.05,tint(head,.82),2,{n:10,r2:.188});G.box(-.09,1.56,0,.1,.12,.3,tint(head,.9),2);G.box(.15,1.72,0,.1,.06,.17,'#20242a',3);G.box(.13,1.8,0,.07,.05,.05,DK,2)}
  else{G.dome(0,1.66,0,.155,head,4,9,3,1.12);G.box(.05,1.5,0,.21,.14,.25,head,4,{bot:1});G.box(-.12,1.44,.02,.06,.16,.17,tint(head,.8),4)}
  // legs, jointed at hip .92, knee .48, ankle .08
  for(const s of[-1,1]){G.pt=s<0?1:2;const z=s*.11;G.hexa([[-.075,.45,z-.075],[.08,.45,z-.075],[.08,.45,z+.075],[-.075,.45,z+.075]],[[-.1,.94,z-.09],[.1,.94,z-.09],[.1,.94,z+.09],[-.1,.94,z+.09]],leg,2,0,1);G.hexa([[-.06,.08,z-.06],[.06,.08,z-.06],[.06,.08,z+.06],[-.06,.08,z+.06]],[[-.08,.49,z-.075],[.075,.49,z-.075],[.075,.49,z+.075],[-.08,.49,z+.075]],tint(leg,.9),2);
    G.box(0,.08,z,.15,.13,.14,boot,2);G.hexa([[-.08,0,z-.065],[.2,0,z-.065],[.2,0,z+.065],[-.08,0,z+.065]],[[-.08,.079,z-.065],[.17,.06,z-.055],[.17,.06,z+.055],[-.08,.079,z+.065]],tint(boot,.8),2,0,1);if(us){G.box(.08,.35,z,.05,.14,.14,'#6e6248',2);if(s>0)G.box(0,.62,z+.11,.13,.17,.05,tint(vest,.75),2)}}
  // arms on the weapon
  for(const[pt,S,E,Hn]of[[3,[0,1.39,.235],[.13,1.16,.34],[.33,1.355,.14]],[4,[0,1.39,-.235],[.3,1.19,-.2],[.58,1.4,.07]]]){G.pt=pt;seg(S,E,.077,.062,body);seg(E,Hn,.06,.045,us?body:skin);G.box(Hn[0],Hn[1]-.04,Hn[2],.1,.085,.08,us?'#5a5138':skin,2,{bot:1});if(us)G.box(E[0]-.02,E[1]-.05,E[2],.11,.11,.1,'#6e6248',2,{bot:1})}
  // weapon, bore along x
  G.pt=5;const z=.12;if(us){G.box(.34,1.41,z,.3,.085,.05,gun,2,{bot:1});G.hexa([[.02,1.36,z-.022],[.2,1.41,z-.022],[.2,1.41,z+.022],[.02,1.36,z+.022]],[[.02,1.49,z-.022],[.2,1.47,z-.022],[.2,1.47,z+.022],[.02,1.49,z+.022]],gun,2,0,1);G.cyl(.49,1.455,z,.038,.28,tint(gun,1.25),2,{ax:'x',n:7});G.cyl(.77,1.46,z,.014,.24,gun,2,{ax:'x',n:5});G.cyl(.97,1.46,z,.02,.05,gun,2,{ax:'x',n:5});G.box(.79,1.46,z,.03,.085,.02,gun,2);G.box(.35,1.495,z,.17,.055,.03,gun,2);G.box(.35,1.55,z,.12,.05,.05,DK,2);G.box(.42,1.24,z,.065,.18,.028,'#3a3c3d',2,{rz:.1,bot:1});G.box(.27,1.3,z,.045,.12,.035,gun,2,{rz:-.25,bot:1})}
  else{G.box(.36,1.415,z,.3,.07,.045,gun,2,{bot:1});G.hexa([[.0,1.32,z-.022],[.21,1.41,z-.022],[.21,1.41,z+.022],[.0,1.32,z+.022]],[[.0,1.45,z-.022],[.21,1.475,z-.022],[.21,1.475,z+.022],[.0,1.45,z+.022]],wood,2,0,1);G.box(.59,1.41,z,.18,.06,.055,wood,2,{bot:1});G.box(.6,1.475,z,.17,.03,.035,wood,2);G.cyl(.67,1.44,z,.013,.28,gun,2,{ax:'x',n:5});G.box(.87,1.44,z,.025,.085,.018,gun,2);G.box(.46,1.3,z,.07,.12,.032,'#4a3424',2,{rz:.15,bot:1});G.box(.505,1.2,z,.065,.13,.03,'#4a3424',2,{rz:.5,bot:1});G.box(.29,1.3,z,.04,.12,.035,wood,2,{rz:-.25,bot:1})}
  return G.mesh()}
const LOOK=[{us:1,c:['#bda77d','#8f8058','#b39d74','#c6b084','#c08a64','#1f1d1a']},{c:['#4a4640','#5f5234','#3a3a3d','#57493c','#b07b55','#26221d']},{c:['#8a5a43','#3f3d2c','#6a6152','#d9cfb8','#a87450','#26221d']},{c:['#5f6b70','#6d5a38','#2f2d2b','#8c2f28','#b07b55','#26221d']}];
