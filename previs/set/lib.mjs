// 場館建模工具：面片、方盒、棍子、座椅；輸出給烘焙器與網頁
import fs from 'fs'; import { execFileSync } from 'child_process';
export const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(...a),unit=a=>{const l=len(a)||1;return mul(a,1/l);},mix=(a,b,t)=>a+(b-a)*t;
export const hex=h=>[h>>16&255,h>>8&255,h&255].map(c=>{c/=255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4;});
export class Mesh{constructor(){this.p=[];this.n=[];this.c=[];this.a=[];this.uv=[];this.i=[];}
 v(p,n,m,uv){this.p.push(...p);this.n.push(...n);this.c.push(...m.c);this.a.push(m.p||0,Math.round((m.r??.8)*255),m.z||0,m.e||0);if(uv)this.uv.push(...uv);return this.p.length/3-1;}}
export class World{
 constructor(){this.st=new Mesh();this.dt=new Mesh();this.gl=new Mesh();this.rects=[];this.gi=[];this.em=[];this.z=0;this.den=1;}
 // 平行四邊形，法線 u×v。預設進光照圖；k.dt 走頂點光
 quad(o,u,v,m,k={}){const n=unit(cross(u,v)),lu=len(u),lv=len(v),mm={...m,z:m.z??this.z};if(lu<1e-4||lv<1e-4)return;
  if((k.gi??(lu*lv>1.2&&!k.dt))&&!m.e)this.gi.push([...o,...u,...v,...m.gc||m.c]);
  const small=k.dt??(lu<.16||lv<.16||lu*lv<.12);
  if(small){const M=this.dt,s=k.seg||2.2,a=Math.max(1,Math.ceil(lu/s)),b=Math.max(1,Math.ceil(lv/s)),q=M.p.length/3;for(let j=0;j<=b;j++)for(let i=0;i<=a;i++)M.v(add(o,add(mul(u,i/a),mul(v,j/b))),n,mm);for(let j=0;j<b;j++)for(let i=0;i<a;i++){const x=q+j*(a+1)+i;M.i.push(x,x+1,x+a+2,x,x+a+2,x+a+1);}return;}
  const d=(k.d||m.d||.16)/this.den,w=Math.max(1,Math.min(420,Math.ceil(lu/d))),h=Math.max(1,Math.min(420,Math.ceil(lv/d))),r=this.rects.push({w,h,o,u,v,n})-1,M=this.st,q=M.p.length/3;for(const[s,t]of[[0,0],[1,0],[1,1],[0,1]]){M.v(add(o,add(mul(u,s),mul(v,t))),n,mm);M.uv.push(r,s,t);}M.i.push(q,q+1,q+2,q,q+2,q+3);}
 box(a,b,m,k={}){const x0=Math.min(a[0],b[0]),x1=Math.max(a[0],b[0]),y0=Math.min(a[1],b[1]),y1=Math.max(a[1],b[1]),z0=Math.min(a[2],b[2]),z1=Math.max(a[2],b[2]),X=x1-x0,Y=y1-y0,Z=z1-z0,s=k.skip||'';const F=[['X',[x1,y0,z1],[0,0,-Z],[0,Y,0]],['x',[x0,y0,z0],[0,0,Z],[0,Y,0]],['Y',[x0,y1,z1],[X,0,0],[0,0,-Z]],['y',[x0,y0,z0],[X,0,0],[0,0,Z]],['Z',[x0,y0,z1],[X,0,0],[0,Y,0]],['z',[x1,y0,z0],[-X,0,0],[0,Y,0]]];
  for(const[id,o,u,v]of F){if(s.includes(id))continue;const mm=k['m'+id]||m;if(k.xf){const p=k.xf(o);this.quad(p,sub(k.xf(add(o,u)),p),sub(k.xf(add(o,v)),p),mm,k);}else this.quad(o,u,v,mm,k);}}
 bar(p,q,w,h,m,k={}){const d=sub(q,p),L=len(d),z=unit(d),x=unit(Math.abs(z[1])>.95?cross([0,0,1],z):cross([0,1,0],z)),y=cross(z,x);this.box([-w/2,-h/2,0],[w/2,h/2,L],m,{dt:true,...k,xf:a=>add(p,add(mul(x,a[0]),add(mul(y,a[1]),mul(z,a[2]))))});}
 tube(p,q,r,m,nu=8,k={}){const M=this.dt,mm={...m,z:m.z??this.z},d=sub(q,p),z=unit(d),x=unit(Math.abs(z[1])>.95?cross([0,0,1],z):cross([0,1,0],z)),y=cross(z,x),L=len(d),b=Math.max(1,Math.ceil(L/(k.seg||2.5))),s=M.p.length/3;for(let j=0;j<=b;j++)for(let i=0;i<nu;i++){const t=i/nu*2*Math.PI,n=add(mul(x,Math.cos(t)),mul(y,Math.sin(t)));M.v(add(add(p,mul(d,j/b)),mul(n,r)),n,mm);}for(let j=0;j<b;j++)for(let i=0;i<nu;i++){const a=s+j*nu+i,c=s+j*nu+(i+1)%nu;M.i.push(a,c,c+nu,a,c+nu,a+nu);}if(k.cap!==0)for(const[e,sg]of[[0,-1],[1,1]]){const c=M.v(e?q:p,mul(z,sg),mm),t0=M.p.length/3;for(let i=0;i<nu;i++){const t=i/nu*2*Math.PI;M.v(add(e?q:p,mul(add(mul(x,Math.cos(t)),mul(y,Math.sin(t))),r)),mul(z,sg),mm);}for(let i=0;i<nu;i++)sg>0?M.i.push(c,t0+i,t0+(i+1)%nu):M.i.push(c,t0+(i+1)%nu,t0+i);}}
 glass(o,u,v){const n=unit(cross(u,v)),M=this.gl,q=M.p.length/3;for(const[s,t]of[[0,0],[1,0],[1,1],[0,1]])M.v(add(o,add(mul(u,s),mul(v,t))),n,{c:[1,1,1]});M.i.push(q,q+1,q+2,q,q+2,q+3);}
 poly(pts,m,k={}){ // 凸多邊形，走頂點光
  const n=unit(cross(sub(pts[1],pts[0]),sub(pts[2],pts[0]))),M=this.dt,mm={...m,z:m.z??this.z},q=pts.map(p=>M.v(p,n,mm));for(let i=1;i<q.length-1;i++)M.i.push(q[0],q[i],q[i+1]);if(k.gi)this.gi.push([...pts[0],...sub(pts[1],pts[0]),...sub(pts[pts.length-1],pts[0]),...m.c]);}
 lamp(o,u,v,g,M,rgb=[1,1,1],two=0){this.em.push([...o,...u,...v,...unit(cross(u,v)),g,M,...rgb,two]);}
}
// 光照圖排版
export function pack(R,W){const o=R.map((r,i)=>i).sort((a,b)=>R[b].h-R[a].h||R[b].w-R[a].w);let x=0,y=0,H=0;const rot=[];for(const i of o){const r=R[i],w=r.w+2,h=r.h+2;if(x+w>W){x=0;y+=H;H=0;}r.x=x;r.y=y;x+=w;H=Math.max(H,h);}return y+H;}
// 平滑曲面 → 座椅零件
export function plate(M,f,nu,nv,m,flip){const s=M.p.length/3,e=1e-3;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,p=f(u,v),a=sub(f(Math.min(1,u+e),v),f(Math.max(0,u-e),v)),b=sub(f(u,Math.min(1,v+e)),f(u,Math.max(0,v-e)));let n=unit(cross(a,b));if(flip)n=mul(n,-1);M.v(p,n,m);}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const k=s+j*(nu+1)+i;flip?M.i.push(k,k+nu+2,k+1,k,k+nu+1,k+nu+2):M.i.push(k,k+1,k+nu+2,k,k+nu+2,k+nu+1);}}
export function mbox(M,a,b,m,xf){const w=new World();w.dt=M;w.box(a,b,m,{dt:true,seg:9,gi:false,xf});}
export const S16=a=>{const o=new Int16Array(a.length);for(let i=0;i<a.length;i++){const v=Math.round(a[i]*1000);if(Math.abs(v)>32767)throw Error('range '+a[i]);o[i]=v;}return o;};
/* 招牌字：字形輪廓切三角形，走頂點光 */
import {ShapeUtils,Vector2} from '/tmp/t3/package/build/three.module.js';
const GLY=JSON.parse(fs.readFileSync(new URL('./glyph.json',import.meta.url)));
const inPoly=(p,C)=>{let r=false;for(let i=0,j=C.length-1;i<C.length;j=i++){const a=C[i],b=C[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])r=!r;}return r;};
World.prototype.text=function(str,o,R,U,size,mt,al=0){let L=0;for(const ch of str)L+=ch===' '?.35:GLY[ch].w;let x=-L*al;const n=cross(R,U),M=this.dt,mm={...mt,z:mt.z??this.z};
 for(const ch of str){if(ch===' '){x+=.35;continue;}const C=GLY[ch].c,V=C.map(c=>c.map(p=>new Vector2(...p))),dep=C.map((c,i)=>C.reduce((s,d,j)=>s+(j!==i&&inPoly(c[0],d)?1:0),0));
  C.forEach((c,i)=>{if(dep[i]%2)return;const H=V.filter((_,j)=>dep[j]===dep[i]+1&&inPoly(C[j][0],c)),A=V[i];if(ShapeUtils.area(A)<0)A.reverse();H.forEach(h=>{if(ShapeUtils.area(h)>0)h.reverse();});const F=ShapeUtils.triangulateShape(A,H),P=[...A,...H.flat()],q=P.map(p=>M.v(add(o,add(mul(R,(p.x+x)*size),mul(U,p.y*size))),n,mm));for(const f of F){const a=P[f[0]],b=P[f[1]],d=P[f[2]],k=(b.x-a.x)*(d.y-a.y)-(b.y-a.y)*(d.x-a.x);k>0?M.i.push(q[f[0]],q[f[1]],q[f[2]]):M.i.push(q[f[0]],q[f[2]],q[f[1]]);}});x+=GLY[ch].w;}};
