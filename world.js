"use strict";
// World data, ground baking, buildings, unit art. All coordinates are metres.
const G3D=!!window.THREE;
const MAPD=window.MAP,W=MAPD.W,H=MAPD.H,TAU=Math.PI*2;
const rng=s=>()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const BL=MAPD.b.map((b,i)=>{const c=Math.cos(b[4]),s=Math.sin(b[4]),hw=b[2]/2,hh=b[3]/2,R=rng(i*7919+13);R();
  return{i,x:b[0],y:b[1],w:b[2],h:b[3],a:b[4],c,s,fl:b[5],m:b[6],ht:b[5]*3.5,t:R()*14|0,dead:false,
  p:[[-hw,-hh],[hw,-hh],[hw,hh],[-hw,hh]].map(([u,v])=>[b[0]+u*c-v*s,b[1]+u*s+v*c])}});
const BK=160,BX=Math.ceil(W/BK),BY=Math.ceil(H/BK),buck=Array.from({length:BX*BY},()=>[]);
for(const b of BL)buck[(b.y/BK|0)*BX+(b.x/BK|0)].push(b);
const near=(x0,y0,x1,y1,f)=>{for(let j=Math.max(0,y0/BK|0);j<=Math.min(BY-1,y1/BK|0);j++)for(let i=Math.max(0,x0/BK|0);i<=Math.min(BX-1,x1/BK|0);i++)for(const b of buck[j*BX+i])if(b.x>x0&&b.x<x1&&b.y>y0&&b.y<y1)f(b)};
const RD=MAPD.roads.map(([w,p,n,br])=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const[x,y]of p){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}return{w,p,n,br,bb:[a-9,b-9,c+9,d+9]}}).sort((a,b)=>a.w-b.w);
const railY=x=>{let best=1e9,y=0;for(const p of MAPD.rails)for(let k=1;k<p.length;k++){const[a,b]=p[k-1],[c,e]=p[k];if((a-x)*(c-x)<=0&&a!=c)return b+(x-a)/(c-a)*(e-b);if(Math.abs(a-x)<best){best=Math.abs(a-x);y=b}}return y};
const tr=(g,p)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]))};
const noise=(sz,sd,lo,hi)=>{const c=mk(sz,sz),g=c.getContext('2d'),d=g.createImageData(sz,sz),R=rng(sd);for(let i=0;i<d.data.length;i+=4){const v=R();d.data[i]=d.data[i+1]=d.data[i+2]=v<.5?0:255;d.data[i+3]=lo+Math.abs(v-.5)*2*(hi-lo)}g.putImageData(d,0,0);return c};
const N1=noise(256,5,0,26),N2=noise(64,9,0,30);

// Ground painter, used for both the far view and the near chunks
function ground(g,x0,y0,x1,y1,close){
  g.fillStyle='#b59d77';g.fillRect(x0,y0,x1-x0,y1-y0);
  const R=rng(((x0*73+y0*179)|0)+7);R();
  for(let i=0;i<(x1-x0)*(y1-y0)/900;i++){const x=x0+R()*(x1-x0),y=y0+R()*(y1-y0),r=6+R()*26;g.fillStyle=R()<.5?'rgba(140,116,82,.13)':'rgba(208,186,146,.14)';g.beginPath();g.ellipse(x,y,r,r*.6,R()*3,0,TAU);g.fill()}
  const hit=b=>b[0]<x1&&b[2]>x0&&b[1]<y1&&b[3]>y0;
  for(const p of MAPD.water){tr(g,p);g.closePath();g.lineWidth=26;g.strokeStyle='#7c8450';g.stroke();g.lineWidth=9;g.strokeStyle='#5d6b3c';g.stroke();g.fillStyle='#4d6663';g.fill();g.save();g.clip();g.lineWidth=40;g.strokeStyle='rgba(150,150,108,.25)';g.stroke();g.lineWidth=16;g.stroke();g.restore()}
  for(const p of MAPD.cem){tr(g,p);g.closePath();g.fillStyle='#a8926d';g.fill();g.strokeStyle='#d0bd98';g.lineWidth=1;g.stroke();
    if(close){g.save();g.clip();for(let y=Math.floor(y0/5)*5;y<y1;y+=5)for(let x=Math.floor(x0/3)*3;x<x1;x+=3)if(Math.abs(Math.sin(x*12.9+y*78.2))>.3){g.fillStyle='rgba(60,45,30,.35)';g.fillRect(x+.3,y+.3,1,2.2);g.fillStyle='#d3c6aa';g.fillRect(x,y,1,2.2)}g.restore()}}
  // railway embankment
  for(const p of MAPD.rails){tr(g,p);g.lineWidth=20;g.strokeStyle='#8d7753';g.stroke();g.save();g.translate(-1.5,-2.5);g.lineWidth=13;g.strokeStyle='#c4ac82';g.stroke();g.restore();g.lineWidth=5;g.strokeStyle='#7d7162';g.stroke();
    if(close){g.setLineDash([.4,.5]);g.lineWidth=2.6;g.strokeStyle='#4d4236';g.stroke();g.setLineDash([]);for(const o of[-.75,.75]){g.save();g.translate(0,o);g.lineWidth=.16;g.strokeStyle='#8f8a84';g.stroke();g.restore()}}}
  g.lineJoin=g.lineCap='round';
  const V=RD.filter(r=>hit(r.bb));
  for(const r of V){tr(g,r.p);g.lineWidth=r.w+2.6;g.strokeStyle=r.br?'#8b8a80':'#c2ae8a';g.stroke()}
  for(const r of V){tr(g,r.p);g.lineWidth=r.w;g.strokeStyle=r.w>8?(G3D?'#57534c':'#6f695f'):r.w>6?(G3D?'#7a6f5c':'#8d8069'):'#a08c69';g.stroke()}
  for(const r of V){tr(g,r.p);
    if(r.w>8){g.lineWidth=r.w*.45;g.strokeStyle='rgba(52,48,42,.22)';g.stroke();if(close){g.setLineDash([3,5]);g.lineWidth=.18;g.strokeStyle='rgba(225,215,190,.55)';g.stroke();g.setLineDash([])}}
    else{g.lineWidth=r.w*.5;g.strokeStyle='rgba(185,163,124,.28)';g.stroke()}}
  for(const r of V)if(r.br)for(const o of[-1,1]){g.save();g.translate(0,o*(r.w/2+.4));tr(g,r.p);g.lineWidth=.8;g.strokeStyle='#4c5b50';g.stroke();g.restore()}
  // yards and shadows
  const bs=[];near(x0-30,y0-30,x1+30,y1+30,b=>{if(!b.dead)bs.push(b)});
  g.fillStyle='rgba(199,181,147,.5)';
  for(const b of bs){g.save();g.translate(b.x,b.y);g.rotate(b.a);g.fillRect(-b.w/2-1.2,-b.h/2-1.2,b.w+2.4,b.h+2.4);g.restore()}
  g.fillStyle='rgba(42,30,20,.42)';
  if(!G3D)for(const b of bs){const d=b.ht*.62,q=b.p,s=q.map(v=>[v[0]+d,v[1]+d*.8]);g.beginPath();
    // hull of the footprint and its offset copy
    const pts=q.concat(s).sort((m,n)=>m[0]-n[0]||m[1]-n[1]),cr=(o,a,c)=>(a[0]-o[0])*(c[1]-o[1])-(a[1]-o[1])*(c[0]-o[0]),lo=[],up=[];
    for(const p of pts){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}
    for(const p of pts.slice().reverse()){while(up.length>1&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}
    lo.concat(up).forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.fill()}
  if(!close)return;
  // cars, palms, rubbish and poles beside roads
  if(!G3D)for(const r of V)if(!r.br)for(let k=1;k<r.p.length;k++){
    const[a,b]=r.p[k-1],[c,e]=r.p[k],L=Math.hypot(c-a,e-b),A=Math.atan2(e-b,c-a),Q=rng((a*31+b*17)|0);Q();
    for(let t=6;t<L-4;t+=9+Q()*16){
      const q=Q(),sd=Q()<.5?-1:1;g.save();g.translate(a+Math.cos(A)*t,b+Math.sin(A)*t);g.rotate(A);g.translate(0,sd*(r.w/2-.7));
      if(q<.16&&r.w>6)car(g,Q);
      else if(q<.3){g.translate(0,sd*1.4);palm(g,Q)}
      else if(q<.5)for(let z=0;z<9;z++){g.fillStyle=['#8a7858','#cfc0a0','#5e5240','#8f5a44'][Q()*4|0];g.fillRect(Q()*4-2,Q()*2-1,.2+Q()*.5,.2+Q()*.4)}
      else if(q<.6){g.fillStyle='rgba(30,22,14,.4)';g.fillRect(0,0,4,.15);g.fillStyle='#3c342a';g.beginPath();g.arc(0,0,.22,0,TAU);g.fill()}
      g.restore()}}
  const pt=g.createPattern(N1,'repeat'),p2=g.createPattern(N2,'repeat');pt.setTransform(new DOMMatrix().scale(.5));p2.setTransform(new DOMMatrix().scale(.25));
  g.fillStyle=pt;g.fillRect(x0,y0,x1-x0,y1-y0);g.fillStyle=p2;g.fillRect(x0,y0,x1-x0,y1-y0);
}
function car(g,Q){const burnt=Q()<.3,c=burnt?'#3b2f27':['#d9d4c6','#c9c3b3','#8e2f26','#3d5566','#d39a2d','#d9d4c6'][Q()*6|0];
  g.fillStyle='rgba(25,18,10,.4)';g.fillRect(-1.9,-.6,4.6,2.1);g.fillStyle=c;g.beginPath();g.roundRect(-2.2,-.9,4.4,1.8,.5);g.fill();g.fillStyle=burnt?'#15110e':'#26302f';g.fillRect(-1.2,-.75,2.4,1.5);g.fillStyle=c;g.fillRect(-.7,-.7,1.3,1.4)}
function palm(g,Q){g.fillStyle='rgba(28,24,12,.35)';g.beginPath();g.ellipse(1.8,1.5,2.3,1.9,0,0,TAU);g.fill();g.lineCap='round';
  for(let i=0;i<11;i++){const a=i*TAU/11+Q()*.3,r=2+Q()*.8;g.strokeStyle=i%2?'#5c6b36':'#72803f';g.lineWidth=.5;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(Math.cos(a)*r*.6,Math.sin(a)*r*.6,Math.cos(a+.25)*r,Math.sin(a+.25)*r);g.stroke()}
  g.fillStyle='#4a4a28';g.beginPath();g.arc(0,0,.4,0,TAU);g.fill()}

// Roof art
const ROOF=Array.from({length:14},(_,i)=>{const S=192,c=mk(S,S),g=c.getContext('2d'),R=rng(i*991+77);R();
  g.fillStyle=['#cdb994','#d8c7a5','#bfa984','#c7b79a','#b9a68a','#d2bd92','#c4ae8c'][i%7];g.fillRect(0,0,S,S);
  for(let k=0;k<26;k++){g.fillStyle=R()<.6?'rgba(88,70,48,.08)':'rgba(240,226,196,.1)';g.beginPath();g.ellipse(R()*S,R()*S,8+R()*36,5+R()*20,R()*3,0,TAU);g.fill()}
  if(i%3==0){g.strokeStyle='rgba(90,72,50,.25)';for(let k=0;k<S;k+=24){g.strokeRect(k,-2,24,S+4);g.strokeRect(-2,k,S+4,24)}}
  g.fillStyle=g.createPattern(N2,'repeat');g.fillRect(0,0,S,S);
  g.fillStyle='rgba(50,36,22,.4)';g.fillRect(8,8,S-16,9);g.fillRect(8,8,9,S-16);
  g.lineWidth=8;g.strokeStyle='#e3d4b3';g.strokeRect(4,4,S-8,S-8);g.lineWidth=1.5;g.strokeStyle='rgba(95,76,52,.6)';g.strokeRect(8.5,8.5,S-17,S-17);
  const hx=R()<.5?16:118,hy=R()<.5?16:112;g.fillStyle='rgba(40,28,16,.45)';g.fillRect(hx+9,hy+9,58,62);g.fillStyle='#ddcdab';g.fillRect(hx,hy,56,60);g.strokeStyle='#b09b76';g.lineWidth=3;g.strokeRect(hx+2,hy+2,52,56);g.fillStyle='#4a3b2c';g.fillRect(hx+20,hy+56,16,5);
  const wx=hx<60?132:24,wy=24+R()*110;
  for(let k=0;k<1+(i%2);k++){g.fillStyle='rgba(40,28,16,.45)';g.beginPath();g.arc(wx+6+k*30,wy+6,12,0,TAU);g.fill();g.fillStyle=i%4==1?'#4f6f82':'#e8e4d8';g.beginPath();g.arc(wx+k*30,wy,12,0,TAU);g.fill();g.strokeStyle='rgba(60,60,55,.5)';g.lineWidth=2;g.beginPath();g.arc(wx+k*30,wy,6,0,TAU);g.stroke()}
  if(i%3!=1){const x=90+R()*20,y=150;g.fillStyle='rgba(40,28,16,.4)';g.fillRect(x+4,y+4,22,15);g.fillStyle='#b5b3aa';g.fillRect(x,y,22,15);g.fillStyle='#6d6c66';g.beginPath();g.arc(x+11,y+7,6,0,TAU);g.fill()}
  if(i%4==2)for(let k=0;k<5;k++){g.fillStyle=['#8d3b33','#e6ddca','#41606b','#c99b45','#e6ddca'][k];g.fillRect(78+k*9,96,7,16)}
  if(i%5==3){g.fillStyle='#dedad0';g.beginPath();g.ellipse(86,70,11,8,.6,0,TAU);g.fill();g.fillStyle='#777';g.beginPath();g.arc(88,69,2,0,TAU);g.fill()}
  return c});
const RUB=Array.from({length:4},(_,i)=>{const S=160,c=mk(S,S),g=c.getContext('2d'),R=rng(i*311+5);R();
  g.fillStyle='rgba(84,70,54,.9)';g.beginPath();g.ellipse(80,80,76,74,0,0,TAU);g.fill();
  for(let k=0;k<420;k++){const a=R()*TAU,r=Math.sqrt(R())*76,s=2+R()*9;g.save();g.translate(80+Math.cos(a)*r,80+Math.sin(a)*r);g.rotate(R()*3);g.fillStyle='rgba(30,22,16,.5)';g.fillRect(1,1,s,s*.7);g.fillStyle=['#a8977a','#c6b592','#7d6d57','#93826a','#5b4e40'][R()*5|0];g.fillRect(0,0,s,s*.7);g.restore()}
  return c});

// Baked layers
let base=null,budget=0;const CH=160,CS=5,chunks=new Map();
function stampRoof(g,b){g.save();g.translate(b.x,b.y);g.rotate(b.a);if(b.dead)g.drawImage(RUB[b.i%4],-b.w/2-2,-b.h/2-2,b.w+4,b.h+4);else if(b.m)mosqueRoof(g,b);else g.drawImage(ROOF[b.t],-b.w/2,-b.h/2,b.w,b.h);g.restore()}
function bakeBase(){base=mk(W,H);const g=base.getContext('2d');ground(g,0,0,W,H,false);for(const b of BL)stampRoof(g,b)}
function chunk(i,j){const k=j*1000+i;let c=chunks.get(k);if(c){chunks.delete(k);chunks.set(k,c);return c}
  if(budget<=0)return null;budget--;c=mk(CH*CS,CH*CS);const g=c.getContext('2d');g.setTransform(CS,0,0,CS,-i*CH*CS,-j*CH*CS);
  ground(g,i*CH,j*CH,(i+1)*CH,(j+1)*CH,true);near(i*CH-15,j*CH-15,(i+1)*CH+15,(j+1)*CH+15,b=>{if(b.dead)stampRoof(g,b)});
  chunks.set(k,c);if(chunks.size>64)chunks.delete(chunks.keys().next().value);return c}
function mosqueRoof(g,b){const w=b.w,h=b.h,r=Math.min(w,h)*.24;g.fillStyle='#ded2b4';g.fillRect(-w/2,-h/2,w,h);g.strokeStyle='#f0e7cf';g.lineWidth=.9;g.strokeRect(-w/2+.5,-h/2+.5,w-1,h-1);
  g.fillStyle='rgba(40,28,16,.35)';g.beginPath();g.arc(r*.35,r*.3,r*1.05,0,TAU);g.fill();const q=g.createRadialGradient(-r*.4,-r*.4,r*.1,0,0,r);q.addColorStop(0,'#8fd0c4');q.addColorStop(.6,'#3f8d88');q.addColorStop(1,'#1f5456');g.fillStyle=q;g.beginPath();g.arc(0,0,r,0,TAU);g.fill();g.fillStyle='#e6c66a';g.beginPath();g.arc(-r*.08,-r*.08,r*.09,0,TAU);g.fill()}
const PK=.0032; // perspective per metre of height
const lift=(x,y,h,cam)=>{const f=1+h*PK;return[cam.x+(x-cam.x)*f,cam.y+(y-cam.y)*f]};
function drawBuildings(g,cam,v){const L=[];near(v[0]-20,v[1]-20,v[2]+20,v[3]+20,b=>{if(!b.dead){b.d=(b.x-cam.x)**2+(b.y-cam.y)**2;L.push(b)}});L.sort((a,b)=>b.d-a.d);
  for(const b of L){const f=1+b.ht*PK,p=b.p,q=p.map(t=>[cam.x+(t[0]-cam.x)*f,cam.y+(t[1]-cam.y)*f]);
    for(let k=0;k<4;k++){const l=(k+1)%4,nx=p[l][1]-p[k][1],ny=p[k][0]-p[l][0];if(nx*(cam.x-p[k][0])+ny*(cam.y-p[k][1])<=0)continue;
      const n=Math.hypot(nx,ny),s=clamp(.62-(nx*.65+ny*.75)/n*.32,.3,1);g.fillStyle=`rgb(${190*s|0},${166*s|0},${128*s|0})`;g.beginPath();g.moveTo(p[k][0],p[k][1]);g.lineTo(p[l][0],p[l][1]);g.lineTo(q[l][0],q[l][1]);g.lineTo(q[k][0],q[k][1]);g.fill();
      if(cam.z>3){g.fillStyle='rgba(28,22,18,.75)';const m=Math.max(2,n/4|0),P=(t,h)=>{const ax=p[k][0]+(p[l][0]-p[k][0])*t,ay=p[k][1]+(p[l][1]-p[k][1])*t;return[ax+(ax-cam.x)*(f-1)*h,ay+(ay-cam.y)*(f-1)*h]};
        for(let e=0;e<b.fl;e++)for(let w=0;w<m;w++){const t0=(w+.32)/m,t1=(w+.62)/m,h0=(e+.35)/b.fl,h1=(e+.75)/b.fl;g.beginPath();g.moveTo(...P(t0,h0));g.lineTo(...P(t1,h0));g.lineTo(...P(t1,h1));g.lineTo(...P(t0,h1));g.fill()}}}
    g.save();g.translate(cam.x+(b.x-cam.x)*f,cam.y+(b.y-cam.y)*f);g.rotate(b.a);g.scale(f,f);if(b.m)mosqueRoof(g,b);else g.drawImage(ROOF[b.t],-b.w/2,-b.h/2,b.w,b.h);g.restore();
    if(b.m){const[bx,by]=p[0],[tx,ty]=lift(bx,by,30,cam);g.lineCap='round';g.lineWidth=2.6;g.strokeStyle='#b9a67f';g.beginPath();g.moveTo(bx,by);g.lineTo(tx,ty);g.stroke();g.lineWidth=1;g.strokeStyle='#ece0c0';g.beginPath();g.moveTo(bx-.5,by-.5);g.lineTo(tx-.5,ty-.5);g.stroke();g.fillStyle='#e9dec2';g.beginPath();g.arc(tx,ty,2,0,TAU);g.fill();g.fillStyle='#3f8d88';g.beginPath();g.arc(tx,ty,1.2,0,TAU);g.fill()}
  }}

// Units, drawn at the origin facing +x
const VS=1.25;
const box=(g,x,y,w,h,c,r=.2)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
const ART={
 tank(g,ta){box(g,-3.6,-1.3,8.6,4.1,'rgba(20,14,8,.4)');
  for(const s of[-1.83,1.13]){box(g,-4,s,8,.7,'#3a352b');g.strokeStyle='#5c5444';g.lineWidth=.1;g.beginPath();for(let x=-3.8;x<4;x+=.36){g.moveTo(x,s+.05);g.lineTo(x,s+.65)}g.stroke()}
  box(g,-3.9,-1.6,7.7,.55,'#b8a37a');box(g,-3.9,1.05,7.7,.55,'#8f7c58');box(g,-3.9,-1.15,7.5,2.3,'#a8946d');g.fillStyle='#bba781';g.beginPath();g.moveTo(1.9,-1.15);g.lineTo(3.9,-1);g.lineTo(3.9,1);g.lineTo(1.9,1.15);g.fill();g.fillStyle='#4f4636';for(let k=0;k<5;k++)g.fillRect(-3.7,-.85+k*.36,1.3,.17);
  g.save();g.rotate(ta);g.fillStyle='rgba(20,14,8,.38)';g.beginPath();g.ellipse(-.2,.4,2.6,1.6,0,0,TAU);g.fill();box(g,1.9,-.15,4.7,.3,'#84724f',.1);box(g,3.6,-.22,.9,.44,'#96835e',.15);
  g.fillStyle='#b5a079';g.beginPath();g.moveTo(2.2,-.75);g.lineTo(1.5,-1.5);g.lineTo(-1.9,-1.45);g.lineTo(-2.7,-1.1);g.lineTo(-2.7,1.1);g.lineTo(-1.9,1.45);g.lineTo(1.5,1.5);g.lineTo(2.2,.75);g.fill();g.fillStyle='#9a8660';g.fillRect(-2.7,-1.1,.9,2.2);g.strokeStyle='rgba(60,48,30,.6)';g.lineWidth=.08;g.strokeRect(-1.7,-1.2,2.6,2.4);
  for(const[x,y,r]of[[-.2,.65,.42],[-.3,-.65,.38]]){g.fillStyle='#7c6b4a';g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.fillStyle='#c3af88';g.beginPath();g.arc(x-.05,y-.05,r*.65,0,TAU);g.fill()}g.strokeStyle='#2c271e';g.lineWidth=.13;g.beginPath();g.moveTo(0,.65);g.lineTo(1.1,.7);g.stroke();g.restore()},
 brad(g,ta){box(g,-2.8,-1.2,6.6,3.7,'rgba(20,14,8,.4)');for(const s of[-1.6,1])box(g,-3.2,s,6.4,.6,'#3a352b');box(g,-3.2,-1.4,6.2,.45,'#b5a077');box(g,-3.2,.95,6.2,.45,'#8c7955');box(g,-3.2,-1,6.3,2,'#a5916a');g.fillStyle='#5a503e';g.fillRect(1.3,-.9,1.1,.8);g.strokeStyle='rgba(60,48,30,.6)';g.lineWidth=.08;g.strokeRect(-2.9,-.7,1.6,1.4);
  g.save();g.translate(.1,.2);g.rotate(ta);g.fillStyle='rgba(20,14,8,.35)';g.fillRect(-1,-.6,2.4,1.9);box(g,-1.1,-.95,2.2,1.9,'#b7a37c',.4);box(g,1,-.09,2.4,.18,'#443d30',.05);box(g,-.7,-1.5,1.6,.5,'#8b7853',.1);g.fillStyle='#7c6b4a';g.beginPath();g.arc(-.3,.3,.4,0,TAU);g.fill();g.restore()},
 dozer(g){box(g,-2.4,-1.3,6,3.9,'rgba(20,14,8,.4)');for(const s of[-1.6,.9])box(g,-2.8,s,5.2,.7,'#35302a');box(g,-2.6,-.9,4.6,1.8,'#a8946d');box(g,-2,-.85,2,1.7,'#8b7853');g.fillStyle='#2b2a27';g.fillRect(-1.7,-.6,1.4,1.2);box(g,2.5,-2.1,.6,4.2,'#6b5f4b',.1);g.fillStyle='#c9bb9b';g.fillRect(2.95,-2.1,.14,4.2);g.strokeStyle='#5b503d';g.lineWidth=.25;g.beginPath();g.moveTo(1.6,-1.2);g.lineTo(2.6,-1.2);g.moveTo(1.6,1.2);g.lineTo(2.6,1.2);g.stroke()},
 heli(g,ta,t){g.save();g.translate(7,7);g.fillStyle='rgba(15,10,6,.3)';g.beginPath();g.ellipse(0,0,4.5,.9,0,0,TAU);g.fill();g.fillRect(-9,-.2,8,.4);g.restore();
  box(g,-8.6,-.22,6,.44,'#5d6155');box(g,-8.8,-1.1,.8,2.2,'#4d5147',.1);g.fillStyle='#6c7063';g.beginPath();g.ellipse(0,0,4.6,.75,0,0,TAU);g.fill();box(g,-.8,-1.7,1.2,3.4,'#565a4e',.1);for(const s of[-1.6,1.2])box(g,-.6,s,1.8,.4,'#2f312b',.1);g.fillStyle='#1c2624';g.beginPath();g.ellipse(2.4,0,1.5,.5,0,0,TAU);g.fill();
  g.fillStyle='rgba(30,30,28,.13)';g.beginPath();g.arc(0,0,7.3,0,TAU);g.fill();g.strokeStyle='rgba(25,25,22,.75)';g.lineWidth=.35;g.beginPath();g.moveTo(Math.cos(t*31)*7.3,Math.sin(t*31)*7.3);g.lineTo(-Math.cos(t*31)*7.3,-Math.sin(t*31)*7.3);g.stroke()},
 ac130(g){box(g,-14,-2.2,29,4.4,'#4a4f52',2.1);g.fillStyle='#42474a';g.beginPath();g.moveTo(5,-2);g.lineTo(2.6,-20);g.lineTo(-.4,-20);g.lineTo(-1,0);g.lineTo(-.4,20);g.lineTo(2.6,20);g.lineTo(5,2);g.fill();g.beginPath();g.moveTo(-11,0);g.lineTo(-13,-8);g.lineTo(-15.5,-8);g.lineTo(-15,0);g.lineTo(-15.5,8);g.lineTo(-13,8);g.fill();
  for(const y of[-10.5,-5.5,5.5,10.5]){box(g,1,y-.8,5.5,1.6,'#33383a',.7);g.fillStyle='rgba(20,20,20,.2)';g.beginPath();g.ellipse(6.8,y,.5,2.2,0,0,TAU);g.fill()}g.fillStyle='#1e2426';g.fillRect(12,-1.1,1.6,2.2);g.fillStyle='#565c5f';g.fillRect(-13,-.25,26,.5)}
};
const SK=[['#b39d74','#8e7b58','#c4b088'],['#5b5348','#3c3a38','#2b2624'],['#7a4a3a','#4e4a44','#b9ad97'],['#3e4650','#6a6152','#1f1d1c']];
function man(g,x,y,a,mar,i,t,moving){g.save();g.translate(x,y);g.rotate(a);const k=mar?SK[0]:SK[1+i%3],s=moving?Math.sin(t*9+i)*.28:0;
  g.fillStyle='rgba(15,10,6,.4)';g.beginPath();g.ellipse(.35,.35,.6,.45,0,0,TAU);g.fill();g.fillStyle=k[1];g.fillRect(-.2+s,-.34,.5,.24);g.fillRect(-.2-s,.1,.5,.24);g.fillStyle=k[0];g.beginPath();g.ellipse(0,0,.34,.58,0,0,TAU);g.fill();if(mar){g.fillStyle='#7f6f4e';g.fillRect(-.5,-.3,.3,.6)}
  g.strokeStyle='#1d1a16';g.lineWidth=.15;g.beginPath();g.moveTo(.1,.25);g.lineTo(1.15,.05);g.stroke();g.fillStyle=k[2];g.beginPath();g.arc(.06,0,.27,0,TAU);g.fill();if(mar){g.fillStyle='rgba(120,100,64,.7)';g.beginPath();g.arc(.02,.05,.13,0,TAU);g.fill()}g.restore()}

// Soft sprites
const soft=(c0,c1)=>{const c=mk(64,64),g=c.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,c0);q.addColorStop(1,c1);g.fillStyle=q;g.fillRect(0,0,64,64);return c};
const puff=(col,sd)=>{const c=mk(96,96),g=c.getContext('2d'),R=rng(sd);R();for(let i=0;i<22;i++){const a=R()*TAU,r=R()*26,s=10+R()*11,x=48+Math.cos(a)*r,y=48+Math.sin(a)*r,q=g.createRadialGradient(x,y,0,x,y,s);q.addColorStop(0,`rgba(${col},.22)`);q.addColorStop(1,`rgba(${col},0)`);g.fillStyle=q;g.fillRect(0,0,96,96)}return c};
const SPR={fire:soft('rgba(255,214,130,1)','rgba(255,90,10,0)'),flash:soft('rgba(255,246,214,1)','rgba(255,170,60,0)'),glow:soft('rgba(255,160,70,.55)','rgba(255,110,30,0)'),heat:soft('rgba(255,255,255,.8)','rgba(255,255,255,0)'),smoke:[1,2,3].map(i=>puff('38,34,31',i)),dust:[4,5,6].map(i=>puff('190,165,124',i))};
