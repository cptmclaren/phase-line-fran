"use strict";
// Open desert north of the city: dirt tracks and outlying farmsteads around the forward operating base.
// Only appends to the map data; existing indexes seed the city and must not move.
{
const M=window.MAP;M.site={b0:M.b.length,r0:M.roads.length};
let s=77123;const R=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};R();R();
const r1=v=>Math.round(v*10)/10;
// smooth a few hand-placed points into a track with a point about every 12 m
const track=(w,P)=>{const o=[],q=i=>P[Math.max(0,Math.min(P.length-1,i))];for(let i=0;i<P.length-1;i++){const a=q(i-1),b=q(i),c=q(i+1),d=q(i+2),n=Math.max(1,Math.round(Math.hypot(c[0]-b[0],c[1]-b[1])/12));for(let k=0;k<n;k++){const t=k/n,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);o.push([r1(f(0)),r1(f(1))])}}o.push(P[P.length-1]);M.roads.push([w,o,"",0]);return o};
const T=[
 track(5.6,[[1083.5,572],[1062,551],[1044,522],[1023,480],[1003,436],[993,404],[993.6,384],[994.3,374.4],[996,356],[999.5,340],[1010,328],[1030,322.5],[1045,322.2],[1056,322.5],[1070,324],[1095,330],[1124,338],[1165,351],[1215,346],[1292,352]]),
 track(5.2,[[1078,325.5],[1096,306],[1103,276],[1094,232],[1080,184],[1073,132],[1066,62]]),
 track(5.2,[[993,404],[966,424],[917,420],[870,402],[820,398],[770,403],[702,396]]),
 track(5,[[870,402],[853,352],[846,282],[856,206],[850,132],[842,58]])];
const toTrack=(x,y)=>{let m=1e9;for(const p of T)for(let k=1;k<p.length;k++){const[a,b]=p[k-1],[c,e]=p[k],dx=c-a,dy=e-b,u=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1)));m=Math.min(m,Math.hypot(x-a-dx*u,y-b-dy*u))}return m};
// outline points of a footprint, grown by m
const rim=(b,m)=>{const c=Math.cos(b[4]),q=Math.sin(b[4]),o=[];for(let i=-4;i<=4;i++)for(const[u,v]of[[i/4,-1],[i/4,1],[-1,i/4],[1,i/4]]){const X=u*(b[2]/2+m),Y=v*(b[3]/2+m);o.push([b[0]+X*c-Y*q,b[1]+X*q+Y*c])}return o};
const has=(b,x,y)=>{const c=Math.cos(b[4]),q=Math.sin(b[4]),dx=x-b[0],dy=y-b[1];return Math.abs(dx*c+dy*q)<b[2]/2&&Math.abs(-dx*q+dy*c)<b[3]/2};
const all=[];
// centre, how many houses, lie of the compound
for(const[X,Y,n,A]of[[1000,190,4,.22],[1131,217,3,.9],[1140,297,4,-.18],[1156,400,4,.5],[1096,446,5,-.42],[968,480,4,.1],[897,466,4,.75],[889,350,3,-.3],[817,300,3,.35],[908,250,4,1.15],[921,177,3,-.12]]){
 const ph=R()*6.28;for(let k=0;k<n;k++)for(let t=0;t<400;t++){const g=t/400,e=ph+(k+(R()-.5)*.5)/n*6.283,d=(n>3?12.5:10.5)+g*7+R()*3,big=k==0,fl=big?(R()<.3?3:2):R()<.3?2:1;
  const b=[r1(X+Math.cos(e)*d),r1(Y+Math.sin(e)*d),r1((big?12:8.6)+R()*5),r1((big?10.5:8.2)+R()*(big?4:4.5)),Math.round((A+(R()*4|0)*Math.PI/2+(R()-.5)*.3)*1000)/1000,fl,0],o=rim(b,3.4);
  if(o.some(([x,y])=>x<807||x>1193||y<137||y>523||toTrack(x,y)<3.4)||all.some(q=>o.some(p=>has(q,p[0],p[1]))||rim(q,0).some(p=>has([b[0],b[1],b[2]+6.8,b[3]+6.8,b[4]],p[0],p[1]))))continue;
  all.push(b);M.b.push(b);break}}
}
