// 紅館（臺北體育館）：尺寸全部來自照片／影片用籃球場線反推的量測值
import {World,Mesh,hex,sub,add,mul,cross,dot,unit,plate,mbox,mix} from './lib.mjs';
export const W=new World(); const m=(h,p=0,r=.8,x={})=>({c:hex(h),p,r,...x});
export const M={wood:m(0xD4B27C,1,.30,{d:.13}),line:m(0xF3F0E6,0,.36),blueL:m(0x5E95DE,5,.72),blueW:m(0x9CB7DA,5,.76),blueD:m(0x3A72C2,5,.70),blueF:m(0x5C95E2,5,.70),stand:m(0x6F6C68,6,.5),standR:m(0x6B6864,6,.7),nose:m(0x5C2628,0,.6),noseR:m(0x85837E,0,.6),white:m(0xE4E1D8,5,.75),cream:m(0xDCD3BE,5,.78),skirt:m(0x33221F,0,.5),pad:m(0x585955,3,.62),padL:m(0x3A3B39,0,.7),bl:m(0x144A9E,8,.42),blk:m(0x15161A,0,.55),steps:m(0x2F3134,8,.6),grey:m(0x9A9A97,0,.6),steel:m(0xB9BCC0,0,.32),truss:m(0x3A435F,0,.7),roof:m(0x242836,9,.8),soff:m(0xEDEBE5,2,.9,{d:.3}),tbar:m(0xDADBD9,7,.9),shut:m(0xCFC8BA,4,.45),red:m(0xA31D28,0,.4),redF:m(0x7E1620,0,.4),wd:m(0xC78F56,0,.5),epoxy:m(0x86867F,6,.46),board:m(0x1B1C20,0,.5),bezel:m(0x2E2E33,0,.5),duct:m(0xA9BDB9,0,.5),ac:m(0xE3E2DC,0,.6),curt:m(0x55504E,0,.9),el:m(0xA7A9AB,0,.28),hB:m(0x1D3FA6,0,.4),hW:m(0xEDEDEA,0,.4),org:m(0xE4501C,0,.45),green:m(0x1E8A4A,0,.55),hatch:m(0x8A8A86,10,.95),net:m(0x747A58,0,.95),pipe:m(0xCFC4A4,0,.6),sign:m(0xF2F1EA,0,.7),blueS:m(0x86B4E6,5,.62),led:m(0xFFFFFF,0,.6,{e:1}),vinyl:m(0x8C8276,6,.40),plank:m(0xC4AE88,14,.26,{d:.13}),peach:m(0xE6BD9C,5,.5),tile:m(0xD0A080,15,.42),nS:m(0x9A1F2A,0,.55),nW:m(0xC4C8CA,0,.34),teal:m(0x1B8C8A,0,.38),crm:m(0xE2C67F,0,.5),pnl:m(0xCFC8B0,0,.45),curb:m(0x7DADE2,5,.55),room:m(0xF1F1EE,5,.72),dwd:m(0x3A2A22,0,.35),rub:m(0x3A3A3C,0,.85),crim:m(0xA91D49,0,.5),sgB:m(0x2A62C0,0,.5),txt:m(0xF4F4F0,0,.6),stC:m(0x9FB4BC,0,.24)};
const E=(k)=>({...M.led,e:k});
/* 指定朝向的面 */
const q=(o,u,v,mt,n,k)=>{if(dot(cross(u,v),n)<0)[u,v]=[v,u];W.quad(o,u,v,mt,k);};
const hx=(x0,x1,y,z0,z1,mt,up=1,k)=>q([x0,y,z0],[x1-x0,0,0],[0,0,z1-z0],mt,[0,up,0],k);           // 水平面
const wz=(x0,x1,y0,y1,z,mt,n,k)=>q([x0,y0,z],[x1-x0,0,0],[0,y1-y0,0],mt,[0,0,n],k);                  // 牆，法線 ±z
const wx=(z0,z1,y0,y1,x,mt,n,k)=>q([x,y0,z0],[0,0,z1-z0],[0,y1-y0,0],mt,[n,0,0],k);                  // 牆，法線 ±x
/* 有開口的牆：先切成沒有洞的直條 */
function holed(a0,a1,y0,y1,H,put){let c=[...new Set([a0,a1,...H.flatMap(h=>[h[0],h[1]])])].filter(v=>v>=a0&&v<=a1).sort((a,b)=>a-b);for(let i=0;i<c.length-1;i++){const a=c[i],b=c[i+1],h=H.filter(h=>h[0]<=a+1e-6&&h[1]>=b-1e-6).sort((p,r)=>p[2]-r[2]);let y=y0;for(const o of h){if(o[2]>y+1e-3)put(a,b,y,o[2]);y=Math.max(y,o[3]);}if(y<y1-1e-3)put(a,b,y,y1);}}
const wzH=(x0,x1,y0,y1,z,mt,n,H)=>holed(x0,x1,y0,y1,H,(a,b,c,d)=>wz(a,b,c,d,z,mt,n)), wxH=(z0,z1,y0,y1,x,mt,n,H)=>holed(z0,z1,y0,y1,H,(a,b,c,d)=>wx(a,b,c,d,x,mt,n));
const box=(...a)=>W.box(...a),bx=(a,b,mt,k)=>W.box(a,b,mt,{dt:true,...k}),bar=(...a)=>W.bar(...a),tube=(...a)=>W.tube(...a);
/* 玻璃護欄：沿 x 或 z，立柱落在整數公尺 */
function rail(ax,c,a,b,y0,y1,step=1,glass=true){const P=(t,y)=>ax==='x'?[t,y,c]:[c,y,t];tube(P(a,y1),P(b,y1),.022,M.steel,6,{seg:4});for(const yy of[y0+.09,y1-.13])tube(P(a,yy),P(b,yy),.011,M.steel,5,{seg:5,cap:0});for(let t=Math.ceil(a-1e-6);t<=b+1e-6;t+=step){const p=P(t,y0),h=ax==='x'?[.022,0,.032]:[.032,0,.022];bx([p[0]-h[0],y0,p[2]-h[2]],[p[0]+h[0],y1+.03,p[2]+h[2]],M.steel,{skip:'y'});}if(glass)W.glass(P(a,y0+.08),sub(P(b,0),P(a,0)),[0,y1-y0-.18,0]);}
const py=(pts,mt,n)=>{const a=cross(sub(pts[1],pts[0]),sub(pts[2],pts[0]));W.poly(dot(a,n)<0?pts.slice().reverse():pts,mt);};
/* ========== 1. 球場 ========== */
W.z=0; hx(-22.3,22.3,0,-16.2,16.2,M.wood);
{const y=.006,w=.05,L=(x0,z0,x1,z1)=>{if(x0===x1)hx(x0-w/2,x0+w/2,y,z0,z1,M.line,1,{dt:true});else hx(x0,x1,y,z0-w/2,z0+w/2,M.line,1,{dt:true});};
 const arc=(cx,cz,r,a0,a1,n)=>{for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/n,b=a0+(a1-a0)*(i+1)/n,P=(t,R)=>[cx+Math.cos(t)*R,y,cz+Math.sin(t)*R];py([P(a,r-w/2),P(b,r-w/2),P(b,r+w/2),P(a,r+w/2)],M.line,[0,1,0]);}};
 L(-14,-7.5,14,-7.5);L(-14,7.5,14,7.5);for(const s of[-1,1]){L(s*14,-7.5,s*14,7.5);L(Math.min(s*8.2,s*14),-2.45,Math.max(s*8.2,s*14),-2.45);L(Math.min(s*8.2,s*14),2.45,Math.max(s*8.2,s*14),2.45);L(s*8.2,-2.45,s*8.2,2.45);const xb=s*(14-1.575),xs=Math.sqrt(6.75**2-6.6**2);L(Math.min(s*14,xb-s*xs),-6.6,Math.max(s*14,xb-s*xs),-6.6);L(Math.min(s*14,xb-s*xs),6.6,Math.max(s*14,xb-s*xs),6.6);const t=Math.asin(6.6/6.75);s>0?arc(xb,0,6.75,Math.PI-t,Math.PI+t,44):arc(xb,0,6.75,-t,t,44);s>0?arc(8.2,0,1.8,Math.PI/2,Math.PI*1.5,18):arc(-8.2,0,1.8,-Math.PI/2,Math.PI/2,18);s>0?arc(xb,0,1.25,Math.PI/2,Math.PI*1.5,14):arc(xb,0,1.25,-Math.PI/2,Math.PI/2,14);for(const z of[-1,1])L(s*5,z*7.5,s*5,z*(z<0?7.35:7.35));}
 L(0,-7.5,0,7.5);arc(0,0,1.8,0,Math.PI*2,36);}
/* 籃架 */
for(const s of[-1,1]){const X=v=>s*v,B=(a,b,mt,k)=>bx([X(a[0]),a[1],a[2]],[X(b[0]),b[1],b[2]],mt,k);B([16.2,.12,-.62],[18.35,.62,.62],M.hB,{seg:1});B([17.1,.62,-.45],[18.3,1.1,.45],M.hB);
 for(const z of[-.42,.42]){bar([X(17.7),.9,z],[X(14.7),3.05,z*.55],.10,.14,M.hW);bar([X(16.4),.6,z],[X(14.9),2.8,z*.55],.07,.07,M.hW);}bar([X(18.1),1.0,0],[X(15.3),3.15,0],.24,.30,M.hB);bar([X(15.6),3.2,0],[X(13.1),3.35,0],.22,.26,M.hW);B([12.9,2.98,-.38],[13.15,3.12,.38],M.hB);
 W.glass([X(12.8),2.9,-.9],[0,0,1.8],[0,1.05,0]);for(const z of[-.9,.9])B([12.78,2.9,z-.025],[12.83,3.95,z+.025],M.hW);for(const y of[2.9,3.95])B([12.78,y-.025,-.9],[12.83,y+.025,.9],M.hW);for(const z of[-.295,.295])B([12.775,3.05,z-.025],[12.785,3.5,z+.025],M.hW);for(const y of[3.05,3.5])B([12.775,y-.025,-.295],[12.785,y+.025,.295],M.hW);
 const c=[X(12.425),3.05,0];for(let i=0;i<14;i++){const a=i/14*6.2832,b=(i+1)/14*6.2832;tube([c[0]+.234*Math.cos(a),3.05,.234*Math.sin(a)],[c[0]+.234*Math.cos(b),3.05,.234*Math.sin(b)],.011,M.org,5,{cap:0});if(i%2==0){tube([c[0]+.23*Math.cos(a),3.04,.23*Math.sin(a)],[c[0]+.14*Math.cos(a+.5),2.62,.14*Math.sin(a+.5)],.006,M.hW,3,{cap:0});tube([c[0]+.23*Math.cos(a),3.04,.23*Math.sin(a)],[c[0]+.14*Math.cos(a-.5),2.62,.14*Math.sin(a-.5)],.006,M.hW,3,{cap:0});}}B([12.65,3.0,-.12],[12.8,3.2,.12],M.org);
 tube([X(13.2),3.3,0],[X(13.2),4.72,0],.035,M.blk,6);B([12.88,4.7,-.36],[13.52,5.3,.36],M.blk);}
/* ========== 2. 兩側：收納看台、女兒牆、看台 ========== */
const RY=r=>3.2+.478*r,RZ=r=>r?16.63+.933*r:16.30;
function side(s){const Z=d=>s*d,n=-s; // n：朝球場
 const tz=(a,b)=>[Z(a),Z(b)];
 const seg=s<0?[[-14.2,-11.42],[-10.07,-5.07],[-3.7,3.7],[5.07,10.07],[11.42,14.2]]:[[-18.4,-13.95],[-12.5,-5.01],[-3.67,3.58],[4.96,12.25],[13.6,18.2]];
 const gap=[];for(let i=0;i<seg.length-1;i++)gap.push([seg[i][1],seg[i+1][0]]);
 for(const[a,b]of seg){wz(a,b,.12,2.66,Z(16.2),M.bl,n,{d:.1});bx([a,0,Z(16.24)],[b,.12,Z(16.6)],M.grey,{skip:'yY'});for(let x=a+.25;x<b;x+=.92)bx([x-.05,0,Z(16.13)],[x+.05,.11,Z(16.24)],M.blk);wx(Math.min(...tz(16.2,16.6)),Math.max(...tz(16.2,16.6)),0,2.66,a,M.bl,-1,{dt:true});wx(Math.min(...tz(16.2,16.6)),Math.max(...tz(16.2,16.6)),0,2.66,b,M.bl,1,{dt:true});}
 for(const[a,b]of gap){wz(a,b,0,2.66,Z(16.6),M.steps,n);for(let k=0;k<9;k++)bx([a+.12,.18+k*.262,Z(16.34)],[b-.12,.22+k*.262,Z(16.6)],m(0x4A4C50,0,.6),{skip:'zZ'.replace(s<0?'z':'Z','')});for(const x of[a+.2,b-.2]){tube([x,.3,Z(16.28)],[x,2.55,Z(16.28)],.02,M.blk,5);tube([x,2.55,Z(16.28)],[x,2.95,Z(16.12)],.02,M.blk,5);tube([x,2.95,Z(16.12)],[(a+b)/2,3.02,Z(16.12)],.02,M.blk,5);}for(const y of[.9,1.7,2.4])tube([a+.2,y,Z(16.27)],[b-.2,y,Z(16.27)],.016,M.blk,5);}
 /* 館方標誌的位置與大小（只放色塊） */
 {const x=0,z=Z(16.19),t=(px,yy,w,h,k,mt)=>py([[px-w/2,yy,z],[px+w/2,yy,z],[px+w/2+k,yy+h,z],[px-w/2+k,yy+h,z]],mt,[0,0,n]);t(-.34,1.05,.2,.38,-.1,m(0xB82C2C));t(-.08,1.05,.24,.95,0,m(0xD9A32B));t(.3,1.05,.24,.75,.1,m(0x3E8F4A));t(0,.62,1.35,.26,0,m(0x33405E));}
 /* 橫樑色帶與玻璃護欄 */
 wz(-22.3,22.3,2.66,2.98,Z(16.16),M.blueF,n);wz(-22.3,22.3,2.98,3.2,Z(16.16),M.blueD,n);wz(-22.3,22.3,3.2,3.42,Z(16.2),M.blueD,n);hx(-22.3,22.3,3.42,Math.min(...tz(16.2,16.32)),Math.max(...tz(16.2,16.32)),M.blueD,1,{dt:true});wz(-22.3,22.3,3.2,3.42,Z(16.32),M.blueD,-n);
 rail('x',Z(16.26),-22.2,22.2,3.42,4.43);for(let x=-21.5;x<22;x+=3)bx([x-.12,3.52,Z(16.235)],[x+.12,3.58,Z(16.245)],m(0xE8C21E));
 bx([.08,3.02,Z(16.0)],[.18,3.14,Z(16.16)],M.blk);
 /* 一樓牆（看台兩端以外） */
 const e=s<0?14.3:18.4;
 if(s<0)for(const k of[-1,1])recess(k);
 else for(const k of[-1,1]){wz(Math.min(k*18.4,k*22.3),Math.max(k*18.4,k*22.3),0,2.66,Z(16.2),M.blueF,n);if(k<0){bx([-18.85,0,16.1],[-18.5,2.6,16.19],M.blk);bx([-22.2,0,16.17],[-21.55,2.05,16.19],M.blk);}}
 /* 階梯看台 */
 const tread=(r,a,b,back)=>{const z0=RZ(r),z1=back??RZ(r+1),y=RY(r);hx(a,b,y,Math.min(...tz(z0,z1)),Math.max(...tz(z0,z1)),M.stand,1,{d:.2});if(r)wz(a,b,RY(r-1),y,Z(z0),M.standR,n,{d:.24});};
 const X0=13.07;
 for(let r=0;r<11;r++){const a=s<0?X0:(r<6?15.6:X0);tread(r,-a,a,r===10?(s<0?27.25:28.85):(s>0&&r===5?22.66:undefined));}
 {const y=RY(10),z=RZ(9)+.933+.0;} 
 /* 走道踏步與止滑條 */
 const ais=s<0?[[0,.62],[-9,.55],[9,.55],[-12.95,.5,4],[12.95,.5,4]]:[[0,.52],[-8.6,.42],[8.85,.35],[5.65,.3,6],[12.15,.24,6],[-15.2,.32,6],[15.4,.18,6]];
 for(const[x,w,top=11]of ais)for(let r=1;r<top;r++){const y=RY(r-1),z=RZ(r);bx([x-w,y,Z(z-.33)],[x+w,y+.239,Z(z)],M.stand,{skip:'y'+(s<0?'z':'Z')});for(const[yy,zz]of[[y+.241,z-.33],[y+.48,z]])hx(x-w,x+w,yy,Math.min(...tz(zz,zz+.05)),Math.max(...tz(zz,zz+.05)),s<0?M.noseR:M.nose,1,{dt:true});}
 /* 柱子（A B／C D）與後牆 */
 for(const x of[-4.5,4.5]){box([x-.415,RY(6),Z(23.1)],[x+.415,12.6,Z(23.95)],M.blueW,{skip:'yY',d:.2});bx([x-.17,8.05,Z(23.08)],[x+.17,8.45,Z(23.1)],M.sign);
  const c=[x,8.12,Z(23.075)],k=.13,G=((s<0?{'-4.5':'C','4.5':'D'}:{'-4.5':'A','4.5':'B'})[x]),st={A:[[-1,0,0,2],[0,2,1,0],[-.5,.8,.5,.8]],B:[[-.7,0,-.7,2],[-.7,2,.6,1.6],[.6,1.6,-.7,1],[-.7,1,.7,.5],[.7,.5,-.7,0]],C:[[.7,1.7,-.2,2],[-.2,2,-.8,1],[-.8,1,-.2,0],[-.2,0,.7,.3]],D:[[-.7,0,-.7,2],[-.7,2,.3,1.8],[.3,1.8,.7,1],[.7,1,.3,.2],[.3,.2,-.7,0]]}[G];
  for(const[a,b,d,f]of st)bar([c[0]-n*-1*a*k*(s<0?-1:-1)*-1*(s<0?1:-1),c[1]+b*k,c[2]],[c[0]-n*-1*d*k*(s<0?-1:-1)*-1*(s<0?1:-1),c[1]+f*k,c[2]],.03,.006,M.blk);}
 const top=RY(10);
 if(s<0){wz(-X0,X0,top,12.6,Z(27.25),M.blueW,n,{d:.3});for(const k of[-1,1])wx(-27.25,-22.66,3.2,12.6,k*X0,M.blueW,-k,{d:.25});}
 else{const D=6.71,zD=28.85;wzH(-D,D,top,12.6,Z(28.85),M.blueW,n,[[-3,3,11.3,12.45],[-5.3,-3.9,11.3,12.45],[-6.6,-5.8,11.3,12.45],[5.8,6.6,11.3,12.45],[3.9,5.3,11.3,12.45]]);for(const[a,b]of[[-3,3],[-5.3,-3.9],[-6.6,-5.8],[5.8,6.6],[3.9,5.3]])wz(a,b,11.3,12.45,Z(28.92),M.curt,n);top3(top);
  for(const k of[-1,1]){q([k*12.9,3.2,Z(22.66)],[-k*(12.9-D),0,Z(zD-22.66)],[0,9.4,0],M.blueW,[-k,0,n]);}}
 if(s<0)for(const[a,b]of[[-8.3,-.5],[.5,8.3]]){const z=Z(RZ(6)+.05),y0=RY(5),yt=6.66;for(const x of[a,a+1.3,-4.95*Math.sign(-a)*1,-4.05*Math.sign(-a)*1,b-1.3,b].map(v=>v))tube([x,y0,z],[x,yt,z],.018,M.bezel,5);tube([a,yt,z],[b,yt,z],.02,M.bezel,5);}
 /* 天花與天花前緣 */
 hx(-25.75,25.75,12.6,Math.min(...tz(16.1,s<0?27.25:28.85)),Math.max(...tz(16.1,s<0?27.25:28.85)),M.soff,-1);wz(-22.3,22.3,12.6,13.3,Z(16.1),M.truss,n);
 for(let x=-21;x<=21;x+=3)for(const z of[18.4,21.6,25]){const c=[x,12.6,Z(z)];tube([x,12.6,c[2]],[x,12.585,c[2]],.09,M.grey,8);if(z>20&&z<23)bx([x+1.2,12.588,c[2]-.06],[x+2.1,12.6,c[2]+.06],M.bezel);}
 /* 兩端：高低平台 */
 for(const k of[-1,1]){const X=v=>k*v,o=(a,b)=>[Math.min(X(a),X(b)),Math.max(X(a),X(b))],dk=k*-1;
  if(s<0){for(let r=0;r<4;r++)tread(r,...o(X0,19.1),r===3?20.8:undefined);wx(...tz(16.3,20.8).sort((a,b)=>a-b),3.2,3.2,X(19.1),M.blueW,k);for(let r=1;r<4;r++)wx(...tz(RZ(r),20.8).sort((a,b)=>a-b),RY(r-1),RY(r),X(19.1),M.standR,k,{dt:true});
   q([X(X0),RY(3),Z(20.8)],[X(19.1-X0),0,0],[0,6.0-RY(3),0],M.blueW,[0,0,n]);py([[X(X0),6.0,Z(20.8)],[X(19.1),6.0,Z(20.8)],[X(19.1),7.2,Z(20.8)],[X(X0),6.84,Z(20.8)]],M.blueW,[0,0,n]);py([[X(X0),6.1,Z(20.95)],[X(19.1),6.1,Z(20.95)],[X(19.1),7.2,Z(20.95)],[X(X0),6.84,Z(20.95)]],M.blueW,[0,0,-n]);bar([X(X0),6.84,Z(20.875)],[X(19.1),7.2,Z(20.875)],.15,.02,M.blueW);
   wx(...tz(20.8,22.66).sort((a,b)=>a-b),RY(5),7.0,X(X0),M.blueW,-k);wx(...tz(20.8,22.66).sort((a,b)=>a-b),3.2,6.1,X(19.1),M.blueW,k);wx(...tz(18.8,20.8).sort((a,b)=>a-b),5.39,7.2,X(19.1),M.blueW,-k);
   box([X(19.12),5.39,Z(18.8)],[X(22.3),7.2,Z(18.95)],M.blueW,{d:.2});hx(...o(X0,19.1),6.1,...tz(20.95,22.66).sort((a,b)=>a-b),M.epoxy);hx(...o(19.1,25.75),6.1,...tz(18.95,22.66).sort((a,b)=>a-b),M.epoxy);hx(...o(19.1,25.75),5.39,...tz(18.8,22.7).sort((a,b)=>a-b),M.tbar,-1);
   hx(...o(19.1,22.3),3.2,...tz(16.3,22.7).sort((a,b)=>a-b),M.epoxy);
   wzH(...o(X0,25.75),6.1,12.6,Z(22.66),M.blueW,n,[[...o(19.4,21.2),6.1,8.3]]);door2(k,s,19.4,21.2,6.1,8.3,22.66,true);bx([X(21.5),6.9,Z(22.55)],[X(22.0),7.7,Z(22.65)],M.red);bx([X(24.0),6.1,Z(22.62)],[X(24.9),8.2,Z(22.65)],m(0xD8C77A));
   wzH(...o(19.1,25.75),3.2,5.39,Z(22.7),M.white,n,[[...o(19.5,21),3.2,5.33]]);door2(k,s,19.5,21,3.15,5.33,22.7,true);if(k>0)elev(X(22.6),3.12,Z(22.7),n);}
  else{const zT=21.1;wx(19.3,22.66,3.2,7.1,X(15.6),M.blueW,-k,{});hx(...o(15.6,22.3),3.2,16.3,19.3,M.epoxy);wz(...o(15.6,20.6),3.2,5.8,19.3,M.blueW,-1);wz(...o(15.6,20.6),4.5,5.8,19.42,M.blueW,1);hx(...o(15.6,20.6),5.8,19.3,19.42,M.blueW,1,{dt:true});tube([X(15.7),5.93,19.36],[X(20.5),5.93,19.36],.022,M.steel,6);
   hx(...o(15.6,20.6),4.5,19.42,20.18,M.stand);wz(...o(15.6,20.6),4.5,4.93,20.18,M.standR,-1);hx(...o(15.6,20.6),4.93,20.18,zT,M.stand);wx(19.3,zT,3.2,5.8,X(20.6),M.blueW,k);wxH(16.2,22.66,3.2,12.6,X(22.3),M.blueW,-k,[[16.7,20.1,3.2,5.45],[20.2,22.66,6.1,10.05],[16.65,22.66,10.85,12.45]]);wx(16.65,22.66,10.85,12.45,X(22.5),M.blueW,-k);wz(...o(15.6,22.3),4.9,7.2,zT,M.blueW,-1);hx(...o(15.6,22.3),7.2,zT,zT+.15,M.blueW,1,{dt:true});wz(...o(15.6,22.3),6.1,7.2,zT+.15,M.blueW,1);hx(...o(X0,25.75),6.1,zT+.15,22.66,M.epoxy);
   wz(...o(20.6,22.3),3.2,4.9,zT,M.blueW,-1);bx([X(21.0),3.2,zT-.03],[X(21.85),5.2,zT-.005],M.blueD);bx([X(21.0),5.3,zT-.03],[X(21.9),5.6,zT-.005],m(0x3A2A30));
   // 往一樓的樓梯口與綠網
   box([X(16.3),3.2,17.85],[X(20.5),4.2,17.97],M.blueW,{d:.2});tube([X(16.3),4.38,17.91],[X(20.5),4.38,17.91],.022,M.steel,6);wz(...o(16.4,20.4),3.21,4.6,18.02,M.net,-1,{dt:true});hx(...o(16.4,20.4),3.215,18.05,19.25,M.hatch,1);
   const H=[];if(k<0)H.push([-17,-13.2,7.9,9.4],[-17,-13.2,10.95,12.4]);else H.push([13.2,17,7.9,9.4],[13.2,17,10.95,12.4]);H.push([...o(20.9,22.9),6.1,8.3]);wzH(...o(12.9,25.75),RY(5),12.6,22.66,M.blueW,-1,H);
   wz(...o(14.7,17),7.9,9.4,22.72,M.curt,-1);wz(...o(13.2,14.7),7.9,9.4,22.72,{...m(0xBFD8F0),e:10},-1);wz(...o(13.2,17),10.95,12.4,22.72,M.curt,-1);W.lamp([X(13.2),7.9,22.7],k>0?[0,1.5,0]:[1.5*k,0,0],k>0?[1.5,0,0]:[0,1.5,0],7,1);for(const yy of[8.4,8.9])bx([X(13.2),yy-.02,22.68],[X(14.7),yy+.02,22.7],M.steel);for(const xx of[13.95])bx([X(xx)-.02,7.9,22.68],[X(xx)+.02,9.4,22.7],M.steel);
   door2(k,s,20.9,22.9,6.1,8.3,22.66,true);}
  }}
/* 雙開紅門 */
function door2(k,s,a,b,y0,y1,z,exit){const X=v=>k*v,Z=s*z,n=-s,mid=(a+b)/2;bx([X(a),y0,Z],[X(b),y1,Z-n*.12],M.redF,{skip:'yY'});for(const[c,d]of[[a+.05,mid-.01],[mid+.01,b-.05]])bx([X(c),y0+.02,Z+n*.0],[X(d),y1-.06,Z-n*.05],M.red);for(const c of[mid-.09,mid+.09])tube([X(c),y0+.95,Z+n*.06],[X(c),y0+1.3,Z+n*.06],.013,M.steel,5);if(exit){bx([X(mid-.25),y1+.08,Z+n*.06],[X(mid+.25),y1+.26,Z+n*.01],{...M.green,e:3});}}
/* 電梯門 */
function elev(x,y,z,n){bx([x-.62,y,z+n*.005],[x+.62,y+2.25,z+n*.05],M.el);bx([x-.5,y+.01,z+n*.05],[x-.005,y+2.1,z+n*.06],M.el);bx([x+.005,y+.01,z+n*.05],[x+.5,y+2.1,z+n*.06],M.el);bx([x+.75,y+1.0,z+n*.005],[x+.85,y+1.25,z+n*.03],M.steel);}
side(-1);side(1);
/* ========== 3. 兩端牆：混凝土格子、計分板、環廊 ========== */
function endw(k){const X=v=>k*v,n=-k,cz=k>0?[-16.2,-9.4,-3.3,2.75,8.75,16.2]:[-16.2,-9.65,-3.5,2.6,8.65,16.2],cw=[.35,.525,.525,.525,.525,.35];const xi=22.3,xo=23.25; W.z=0;
 const H=k>0?[[-15.7,-12.9,0,2.4]]:[[-14.5,-13.4,0,2.1],[11.9,14.4,0,2.1]];wxH(-16.2,16.2,0,3.4,X(xi),M.blueF,n,H);
 if(k>0){wx(-15.7,-12.9,0,2.4,X(xi+.08),M.shut,n);wx(-13.1,11.5,0,2.25,X(22.0),M.pad,n,{d:.14});hx(Math.min(X(22),X(22.3)),Math.max(X(22),X(22.3)),2.25,-12.9,11.5,M.pad,1,{dt:true});}
 else{wx(-14.5,-13.4,0,2.1,X(xi+.4),M.hatch,n);wx(-13.0,11.4,0,2.25,X(22.0),M.pad,n,{d:.14});hx(Math.min(X(22),X(22.3)),Math.max(X(22),X(22.3)),2.25,-13,11.4,M.pad,1,{dt:true});for(const[a,b]of[[11.95,13.13],[13.17,14.35]])bx([X(xi+.02),.01,a],[X(xi+.07),2.05,b],M.red);}
 for(const z of k>0?[-12.9,11.5]:[-13,11.4])wx(...(0,[Math.min(z,z),z+.001]),0,2.25,X(22.15),M.pad,n,{dt:true});for(let z=-12;z<11.4;z+=1.02)bx([X(21.985),.02,z-.012],[X(22.0),2.23,z+.012],M.padL,{skip:'yY'});
 tube([X(22.24),2.66,-16],[X(22.24),2.66,16],.035,M.white,6,{seg:4});tube([X(22.25),2.78,-16],[X(22.25),2.78,16],.02,M.steel,5,{seg:4});
 for(const z of k>0?[-9.4,-3.35,2.7,8.9]:[-8.9,-2.7,3.35,9.4])bx([X(22.27),2.8,z-.2],[X(22.3),3.2,z+.2],M.sign);
 const f=(y0,y1,z0,z1,sk)=>box([X(xi),y0,z0],[X(xo),y1,z1],M.blueF,{skip:sk,d:.18});
 for(const[y0,y1]of[[5.35,6.25],[10.0,10.7],[13.0,13.4]])f(y0,y1,-16.2,16.2,'zZ');for(const[y0,y1]of[[3.4,5.35],[6.25,10.0],[10.7,13.0]])cz.forEach((z,i)=>f(y0,y1,i?z-cw[i]:-16.2,i<5?z+cw[i]:16.2,'yY'));
 wx(-16.2,16.2,13.4,15.4,X(xi),M.truss,n);hx(Math.min(X(xi),X(xo)),Math.max(X(xi),X(xo)),3.4,-16.2,16.2,M.blueD);
 for(let i=0;i<5;i++)rail('z',X(22.4),cz[i]+cw[i]+(i?0:0),cz[i+1]-cw[i+1],3.4,4.45);
 /* 環廊上方的藍色橫樑：每個柱位一支，從柱子跨到外牆（IMG_0246）。樑底離地約 2.8 公尺，高度是照片估的 */
 for(let i=1;i<5;i++)bx([Math.min(X(23.25),X(25.75)),6.0,cz[i]-.3],[Math.max(X(23.25),X(25.75)),7.5,cz[i]+.3],M.blueF);
 // 計分板
 const S=k>0?[-3.55,3.0]:[-3.85,2.8],w=(S[1]-S[0])/3;for(let i=0;i<3;i++){box([X(21.95),6.25,S[0]+i*w+.015],[X(22.25),9.0,S[0]+(i+1)*w-.015],M.board,{d:.25});for(let y=6.7;y<9;y+=.46)bx([X(21.94),y-.008,S[0]+i*w+.02],[X(21.95),y+.008,S[0]+(i+1)*w-.02],M.bezel);}
 const mz=(S[0]+S[1])/2;bx([X(21.9),9.25,S[0]+.05],[X(22.2),9.55,S[1]-.05],M.bezel);bx([X(21.75),5.65,mz-1],[X(21.95),7.05,mz+1],M.bezel);bx([X(21.74),5.72,mz-.93],[X(21.75),6.98,mz+.93],m(0x8D8778));for(const[a,b,c,d]of[[-.75,8.45,.6,.4],[.15,8.45,.6,.4],[-.45,7.5,.9,.45]])for(const[e,g,h,i]of[[a,b,c,.02],[a,b+d,c,.02],[a,b,.02,d],[a+c,b,.02,d]])bx([X(21.93),g,mz+e],[X(21.95),g+i,mz+e+h],M.sign);
 W.text('H',[X(21.925),8.3,mz-k*.66],[0,0,k],[0,1,0],.2,M.txt,.5);W.text('G',[X(21.925),8.3,mz+k*.66],[0,0,k],[0,1,0],.2,M.txt,.5);
 for(let i=0;i<5;i++){const z=(cz[i]+cz[i+1])/2;bx([X(22.45),10.72,z-.62],[X(22.95),11.0,z+.62],M.ac);for(let j=0;j<4;j++)bx([X(22.44),10.76+j*.055,z-.58],[X(22.45),10.785+j*.055,z+.58],M.bezel);const a=cz[i]+cw[i],b=cz[i+1]-cw[i+1];tube([X(22.4),12.3,a],[X(22.4),12.3,b],.02,M.steel,6,{seg:4});}
 tube([X(23.5),3.2,k<0?-.5:.6],[X(23.5),12.9,k<0?-.5:.6],.075,M.red,9,{seg:2});
 // 捲起來的綠網
 for(let i=0;i<8;i++){const a=-9+i*2.25,b=a+2.25,y=z=>12.15-.55*(1-(z/9)**2);tube([X(21.5),y(a),a],[X(21.5),y(b),b],.16,M.net,6,{cap:0});}
 // 環廊
 W.z=k>0?1:2;const zw=22.7;hx(Math.min(X(xi),X(25.75)),Math.max(X(xi),X(25.75)),3.2,-zw,zw,M.epoxy,1,{d:.14});
 const win=[[17.6,18.2,3.9,5.1]];for(const[y0,y1,mt]of[[3.2,4.2,m(0xC6D0DE,5,.76)],[4.2,12.95,M.white]])wxH(-zw,zw,y0,y1,X(25.75),mt,n,y0<4?[[-18.2,-17.6,3.9,4.2],[17.6,18.2,3.9,4.2]]:[[-18.2,-17.6,4.2,5.1],[17.6,18.2,4.2,5.1]]);
 for(const z of[-17.9,17.9]){wx(z-.3,z+.3,3.9,5.1,X(25.8),{...M.led,e:4},n,{dt:true});W.lamp([X(25.79),3.9,z-.3],k>0?[0,1.2,0]:[0,0,.6],k>0?[0,0,.6]:[0,1.2,0],7,1);}
 hx(Math.min(X(xi),X(25.75)),Math.max(X(xi),X(25.75)),12.95,-16.2,16.2,M.truss,-1,{d:.4});for(const s of[-1,1]){wz(Math.min(X(xi),X(25.75)),Math.max(X(xi),X(25.75)),6.1,12.95,s*16.2,M.blueW,-s);wz(Math.min(X(xi),X(25.75)),Math.max(X(xi),X(25.75)),6.1,12.6,s*16.35,M.blueW,s);wz(Math.min(X(xi),X(25.75)),Math.max(X(xi),X(25.75)),5.39,6.1,s*16.2,M.white,-s);wx(Math.min(s*16.2,s*22.66),Math.max(s*16.2,s*22.66),6.1,12.6,X(25.7),M.blueW,n);hx(Math.min(X(xi),X(25.75)),Math.max(X(xi),X(25.75)),5.39,Math.min(s*16.2,s*18.8),Math.max(s*16.2,s*18.8),M.tbar,-1);}
 hx(Math.min(X(19.1),X(25.75)),Math.max(X(19.1),X(25.75)),5.39,18.8,22.7,M.tbar,-1);wz(Math.min(X(xi),X(25.75)),Math.max(X(xi),X(25.75)),3.2,5.39,22.7,M.white,-1);
 for(const s of[-1,1])hx(Math.min(X(xi),X(25.75)),Math.max(X(xi),X(25.75)),6.1,Math.min(s*16.35,s*(s<0?18.95:21.1)),Math.max(s*16.35,s*(s<0?18.95:21.1)),M.epoxy);
 // 牆角到二樓走道的柱
 for(const s of[-1])box([X(22.0),3.2,s*16.2],[X(22.45),12.6,s*16.75],M.white,{skip:'yY',d:.25});
 // 風管、冷氣
 box([X(24.1),9.1,-15.8],[X(24.9),9.8,15.8],M.duct,{d:.3});for(let i=0;i<5;i++){const z=(cz[i]+cz[i+1])/2;bx([X(23.35),9.25,z-.6],[X(24.1),9.7,z+.6],M.duct);bx([X(23.33),9.28,z-.56],[X(23.35),9.67,z+.56],M.ac);}
 for(const s of[-1,1]){box([X(24.9),3.2,s*15.0],[X(25.74),5.2,s*16.1],M.ac,{skip:'y',d:.2});bx([X(23.5),6.26,s*12.6],[X(24.3),7.4,s*14.0],M.ac);if(s>0){bx([X(23.4),6.26,11.0],[X(24.0),7.0,12.4],M.ac);bx([X(23.4),6.26,10.3],[X(23.8),6.65,10.8],M.teal);for(let i=0;i<10;i++)bx([X(23.385),6.32,11.06+i*.135],[X(23.4),6.94,11.1+i*.135],m(0x8E866C,0,.7));}}
 for(const[z,mt]of[[-15.3,m(0xD9731F)],[-14.6,M.green]])tube([X(23.7),3.2,z],[X(23.7),3.85,z],.24,mt,12);
 // 二樓電梯廳燈板（位置約略）
 for(const s of[-1,1])for(const z of[18.2,21]){const x=X(24.1);q([x-.3,5.385,s*z-.3],[.6,0,0],[0,0,.6],E(2),[0,-1,0]);W.lamp([x-.3,5.38,s*z-.3],[.6,0,0],[0,0,.6],5,1);}
}
endw(1);endw(-1); W.z=0;
/* ========== 4. 屋頂鋼構與 LED ========== */
hx(-22.3,22.3,15.4,-16.2,16.2,M.roof,-1,{d:.35});for(const s of[-1,1])wz(-22.3,22.3,13.3,15.4,s*16.1,M.truss,-s,{d:.35});
const BZ=[-15.6,-12.2,-9,-6,-3,0,3,6,9,12.2,15.6];
for(const z of BZ){bx([-22.3,12.75,z-.15],[22.3,12.98,z+.15],M.truss,{skip:'xX'});bx([-22.3,14.75,z-.1],[22.3,14.95,z+.1],M.truss,{skip:'xXY'});for(let i=0,x=-21.9;x<22;x+=2.25,i++){bx([x-.05,12.98,z-.05],[x+.05,14.75,z+.05],M.truss,{skip:'yY'});bar([x,i%2?14.75:13,z],[x+2.25,i%2?13:14.75,z],.07,.07,M.truss,{skip:'zZ'});}}
for(let x=-21.9;x<22;x+=2.25)bx([x-.05,12.86,-15.6],[x+.05,12.96,15.6],M.truss,{skip:'zZ'});
for(let i=0;i<10;i++)for(let x=-21.9,j=0;x+4.5<22.5;x+=4.5,j++){const a=(i+j)%2;bar([x,12.8,BZ[a?i+1:i]],[x+4.5,12.8,BZ[a?i:i+1]],.08,.08,M.truss,{skip:'zZ'});}
tube([.3,12.55,-16.1],[.3,12.55,16.1],.07,M.pipe,7,{seg:3});tube([-22,12.5,-13.6],[22,12.5,-13.6],.05,M.pipe,6,{seg:4});
export const LEDX=[[17.7,0],[15.4,0],[11.7,1],[7.4,1],[2.8,2],[-1.75,2],[-8.5,3],[-10.75,3],[-15.4,4],[-17.7,4]];
export const EMG=[1,5,6,7,8]; // 每組 LED 的發光編號
for(const[x,g]of LEDX){const cs=Math.abs(x)>14?[...Array(10)].map((_,i)=>(i-4.5)*1.94):[...Array(5)].flatMap((_,i)=>[2.1+1.55*i,-(2.1+1.55*i)]);for(const z of cs){bx([x-.05,12.46,z-.75],[x+.05,12.53,z+.75],M.hW,{seg:2});q([x-.045,12.455,z-.745],[.09,0,0],[0,0,1.49],E(EMG[g]),[0,-1,0],{dt:true});for(const e of[-1,1])q([x+e*.052,12.46,z-.745],[0,.035,0],[0,0,1.49],E(EMG[g]),[e,0,0],{dt:true});W.lamp([x-.05,12.45,z-.75],[.1,0,0],[0,0,1.5],g,1);}const r=Math.max(...cs)+.9;bx([x-.03,12.56,-r],[x+.03,12.6,r],M.steel,{skip:'zZ'});for(let z=-r;z<=r+.01;z+=r/3)bx([x-.01,12.6,z-.01],[x+.01,12.78,z+.01],M.steel,{skip:'yY'});}
/* ========== 5. 一樓貨物走道、電梯廳、樓梯（約略尺寸） ========== */
W.z=3;const c0=-26.9,c1=-23.1,ch=3.35;
hx(-19.3,19.3,0,c0,c1,M.epoxy);hx(-19.3,19.3,ch,c0,c1,M.tbar,-1);
wzH(-19.3,19.3,0,ch,c0,M.white,1,[[13.6,18.3,0,2.75],[-18.3,-13.6,0,2.75]]);wzH(-19.3,19.3,0,ch,c1,M.white,-1,[[15.6,18.2,0,2.75],[-18.8,-14.9,0,2.75],[10.95,11.85,0,2.1],[8.75,9.65,0,2.1],[-11.85,-10.95,0,2.1]]);
for(const k of[-1,1]){const X=v=>k*v,o=(a,b)=>[Math.min(X(a),X(b)),Math.max(X(a),X(b))];wz(...o(13.6,18.3),.14,2.75,c0-.12,M.shut,1);hx(...o(13.6,18.3),.005,c0-.35,c0,m(0x9A4A3A,0,.6),1,{dt:true});wz(...o(13.6,18.3),0,.12,c0-.36,{...M.led,e:4},1,{dt:true});W.lamp([o(13.6,18.3)[0],.01,c0-.34],[4.7,0,0],[0,.12,0],7,1);bx([X(13.5),2.75,c0],[X(18.4),3.2,c0+.28],M.ac);bx([X(12.9),2.45,c0],[X(13.3),2.8,c0+.35],M.grey);
 box([X(19.0),2.75,c0],[X(19.3),ch,c1],M.blueD,{skip:'zZY'});bx([X(19.3)+k*.004,2.86,-24.8],[X(19.3)+k*.01,3.2,-24.46],M.sign);
 const w=(a,b)=>bx([X(a),2.75,c0],[X(b),ch,c1],M.white,{skip:'zZY',seg:1});w(12.2,12.5);w(4.2,4.5);
 if(k<0){dr(-9.2);dr(-6.6);dr(-1.2);}}
function dr(x){bx([x-.52,0,c1-.04],[x+.52,2.18,c1+.01],m(0xC9BFAA));bx([x-.45,.01,c1-.05],[x+.45,2.1,c1-.04],M.wd);bx([x+.22,1.62,c1-.06],[x+.42,1.76,c1-.05],M.green);tube([x-.36,1.0,c1-.1],[x-.24,1.0,c1-.1],.012,M.steel,5);}
for(const z of[[c0,1],[c1,-1]])for(const[a,b]of z[1]>0?[[-13.6,13.6]]:[[-14.9,-11.85],[-10.95,8.75],[9.65,10.95],[11.85,15.6]])bx([a,0,z[0]],[b,.12,z[0]+z[1]*.015],M.skirt,{skip:'yxX'});
for(const x of[-16,-8,0,8,16]){q([x-.3,ch-.005,-25.3],[.6,0,0],[0,0,.6],E(9),[0,-1,0]);W.lamp([x-.3,ch-.01,-25.3],[.6,0,0],[0,0,.6],6,1);}
/* 樓梯間（藍）：一樓→二樓→六公尺平台；控制室那端多一段往下到 B1 的 4 號出入口（IMG_0245／0315／0317） */
for(const k of[-1,1]){W.z=3;const X=v=>k*v,o=(a,b)=>[Math.min(X(a),X(b)),Math.max(X(a),X(b))],xa=19.3,xb=25.6,zm=-25,t=.28,x1=20.9,x2=x1+10*t,B1=-3.2;
 // 面向樓梯時，往上的那一跑在左手邊
 const hA=k>0?[c0,zm-.08]:[zm+.08,c1],hB=k>0?[zm+.08,c1]:[c0,zm-.08],zA=k>0?zm-.05:zm+.05,zB=k>0?zm+.05:zm-.05,wA=k>0?c0:c1,wB=k>0?c1:c0,nA=k>0?1:-1;
 if(k>0)hx(...o(xa,xb),0,c0,c1,M.epoxy);else{hx(...o(xa,x1),0,c0,c1,M.epoxy);hx(...o(xa,x1),-.2,c0,c1,M.blueW,-1);wx(...hA,-.2,0,X(x1),M.blueF,k,{dt:true});wx(...hB,-.2,0,X(x1),M.blueF,k,{dt:true});}
 const st=(xs,y,h,[z0,z1],d)=>{const p=o(xs,xs+t),e=d>0?xs:xs+t;hx(...p,y+h,z0,z1,M.epoxy,1,{dt:true});wx(z0,z1,y,y+h,X(e),M.stand,-k*d,{dt:true});hx(...o(e,e+d*.018),y+h+.0035,z0,z1,M.nW,1,{dt:true});hx(...o(e+d*.018,e+d*.06),y+h+.003,z0,z1,M.nS,1,{dt:true});wx(z0,z1,y+h-.028,y+h+.003,X(e-d*.003),M.nW,-k*d,{dt:true});};
 // 一跑：a→b 斜邊（底板、扶手、欄杆、藍色矮牆、踢腳與牆上斜線）
 const run=(a,b,ya,yb,zr,zw,side)=>{const P=(x,y,z)=>[X(x),y,z],up=yb>ya?0:0;q([X(a),ya-.16,Math.min(zr,zw)],[X(b-a),yb-ya,0],[0,0,Math.abs(zw-zr)],M.blueW,[0,-1,0]);
  bar(P(a,ya+.02,zr),P(b,yb+.02,zr),.09,.30,M.curb,{seg:1.2});tube(P(a,ya+.95,zr),P(b,yb+.95,zr),.03,M.stC,9,{seg:1});for(let i=0;i<=16;i++){const u=i/16,x=mix(a,b,u),y=mix(ya,yb,u);tube(P(x,y+.14,zr),P(x,y+.93,zr),.011,M.steel,5,{cap:0});}
  for(const x of[a,b]){const y=x===a?ya:yb;tube(P(x,y+.95,zr),P(x+(x===Math.min(a,b)?-.16:.16),y+.95,zr),.03,M.stC,8);tube(P(x+(x===Math.min(a,b)?-.16:.16),y+.95,zr),P(x+(x===Math.min(a,b)?-.16:.16),y+.8,zr),.03,M.stC,8);}
  bar(P(a,ya+.09,zw+side*.008),P(b,yb+.09,zw+side*.008),.016,.34,M.skirt,{seg:1.2});bar(P(a,ya+.27,zw+side*.008),P(b,yb+.27,zw+side*.008),.018,.022,M.cream,{seg:1.2});bar(P(a,ya+1.35,zw+side*.02),P(b,yb+1.35,zw+side*.02),.024,.045,M.blueF,{seg:1.2});};
 const lv=[[0,3.2,3],[3.2,6.1,k>0?5:6]];for(const[y0,y1,zz]of lv){W.z=zz;const h=(y1-y0)/20;for(let i=0;i<10;i++){st(x1+i*t,y0+i*h,h,hA,1);st(x2-(i+1)*t,y0+(i+10)*h,h,hB,-1);}
  hx(...o(x2,xb),y0+10*h,c0,c1,M.epoxy);hx(...o(x2,xb),y0+10*h-.15,c0,c1,M.blueW,-1);run(x1,x2,y0,y0+10*h,zA,wA,nA);run(x2,x1,y0+10*h,y1,zB,wB,-nA);
  if(y1<6){hx(...o(xa,x1),y1,c0,c1,M.epoxy);hx(...o(xa,x1),y1-.2,c0,c1,M.blueW,-1);}else hx(...o(xa,x1),y1,c0,c1,M.epoxy);
  wz(...o(xa,xb),y0,y1,c0,M.blueS,1);wzH(...o(xa,xb),y0,y1,c1,M.blueS,-1,y0?[[...o(19.5,21),3.2,5.33]]:[]);wx(c0,c1,y0,y1,X(xb),M.blueS,-k);if(y0)wx(c0,c1,y0,y1,X(xa),M.blueS,k);else wx(c0,c1,ch,y1+.0,X(xa),M.blueD,k,{dt:true});
  for(const[a,b]of[[c0,c0+.014],[c1-.014,c1]])bx([X(x2),y0+10*h,a],[X(xb),y0+10*h+.13,b],M.skirt);bx([X(xb),y0+10*h,c0],[X(xb-.014),y0+10*h+.13,c1],M.skirt);
  // 樓梯間燈（位置約略）
  for(const x of[X(24.9),X(21.2)]){q([x-.3,y0+3.0,-25.3],[.6,0,0],[0,0,.6],E(y0?2:9),[0,-1,0]);W.lamp([x-.3,y0+2.99,-25.3],[.6,0,0],[0,0,.6],y0?5:6,4.5);}}
 if(k<0){ // 往下到 B1
  W.z=8;const h=.16,ym=-1.6;for(let i=0;i<10;i++){if(i<9)st(x1+i*t,-(i+2)*h,h,hB,-1);if(i<9)st(x2-(i+1)*t,ym-(i+2)*h,h,hA,1);}hx(...o(x2-t,x2),ym,...hB,M.stand,1,{dt:true});hx(...o(x1,x1+t),B1+.002,...hA,M.stand,1,{dt:true});
  wx(...hB,-h,0,X(x1),M.standR,k,{dt:true});hx(...o(x1-.02,x1),.0035,...hB,M.nW,1,{dt:true});hx(...o(x1-.06,x1-.02),.003,...hB,M.nS,1,{dt:true});wx(...hA,ym-h,ym,X(x2),M.standR,-k,{dt:true});hx(...o(x2,x2+.02),ym+.0035,...hA,M.nW,1,{dt:true});hx(...o(x2+.02,x2+.06),ym+.003,...hA,M.nS,1,{dt:true});
  hx(...o(x2,xb),ym,c0,c1,M.epoxy);hx(...o(x2,xb),ym-.15,c0,c1,M.blueW,-1);hx(...o(xa,xb),B1,c0,c1,M.epoxy);run(x1,x2,0,ym,zB,wB,-nA);run(x2,x1,ym,B1,zA,wA,nA);
  wz(...o(xa,xb),B1,0,c0,M.blueS,1);wzH(...o(xa,xb),B1,0,c1,M.blueS,-1,[[...o(19.42,20.86),B1,B1+2.12]]);wx(c0,c1,B1,0,X(xb),M.blueS,-k);wx(c0,c1,B1,-.2,X(xa),M.blueF,k);
  for(const[a,b,c,d]of[[19.36,19.42,B1,B1+2.18],[20.86,20.92,B1,B1+2.18],[19.36,20.92,B1+2.12,B1+2.18]])bx([X(a),c,c1-.04],[X(b),d,c1+.08],M.redF);bx([X(20.15),B1+.01,c1-.03],[X(20.86),B1+2.1,c1+.02],M.red);bx([X(20.3),B1+1.86,c1-.09],[X(20.75),B1+1.93,c1-.03],M.steel);
  wz(...o(19.3,21),B1,B1+2.2,c1+.7,M.hatch,-1);hx(...o(19.3,21),B1,c1,c1+.7,M.epoxy);wx(c1,c1+.7,B1,B1+2.2,X(19.35),M.hatch,k);wx(c1,c1+.7,B1,B1+2.2,X(20.95),M.hatch,-k);hx(...o(19.3,21),B1+2.2,c1,c1+.7,M.hatch,-1);
  // 綠門往裡開、靠在內牆這邊
  {const p=[X(19.44),B1,c1-.02],d=unit([k*.12,0,-1]),nn=[-d[2],0,d[0]],xf=a=>add(p,add(mul(d,a[0]),add([0,a[1],0],mul(nn,a[2])))),sg=nn[0]*k>0?1:-1,f=.025*sg;bx([0,.01,-.022],[.71,2.1,.022],M.teal,{xf});const RR=sg>0?d:mul(d,-1),N=mul(nn,sg);const T=(u,v)=>add(xf([u,v,0]),mul(N,.026));W.text('4號出入口',T(.355,1.68),RR,[0,1,0],.105,M.txt,.5);W.text('推',T(.355,1.36),RR,[0,1,0],.09,M.txt,.5);const st2=(u0,u1,v0,v1)=>py([T(u0,v0),T(u1,v0),T(u1,v1),T(u0,v1)],M.hW,N);st2(.08,.63,1.18,1.27);st2(.02,.69,1.06,1.08);const b0=add(xf([.05,1.02,0]),mul(N,.07)),b1=add(xf([.66,1.02,0]),mul(N,.07));tube(b0,b1,.02,M.steel,8);for(const u of[.05,.66])tube(xf([u,1.02,0]),add(xf([u,1.02,0]),mul(N,.07)),.02,M.steel,6);}
  // B1 樓層牌、導覽圖、滅火器、配電箱
  {const R=[0,0,-k],x=X(xa)+k*.006,z=zm+.25;bx([X(xa),B1+1.95,z-.17],[X(xa)+k*.012,B1+2.2,z+.17],m(0xE4E0C8,0,.6));W.text('B1',[X(xa)+k*.016,B1+1.99,z],R,[0,1,0],.22,M.bezel,.5);bx([X(xa),B1+1.35,z-.32],[X(xa)+k*.01,B1+1.8,z+.32],M.hW);bx([X(xa)+k*.012,B1+1.42,z-.05],[X(xa)+k*.014,B1+1.72,z+.05],M.sgB);
   for(const dz of[0,.2]){tube([X(22.6),B1+.02,c0+.35+dz],[X(22.6),B1+.5,c0+.35+dz],.08,M.red,10);tube([X(22.6),B1+.5,c0+.35+dz],[X(22.6),B1+.6,c0+.35+dz],.025,M.blk,6);}
   bx([X(21.7),-1.95,c1-.09],[X(22.25),-1.4,c1],M.pnl);bx([X(21.72),-1.32,c1-.08],[X(21.84),-1.1,c1],M.blk);tube([X(21.78),-2.75,c1-.02],[X(21.78),.0,c1-.02],.018,M.hW,6);}
  for(const[a,b]of[[c0,c0+.014]])bx([X(xa),B1,a],[X(xb),B1+.13,b],M.skirt);bx([X(xa),B1,c0],[X(xa)+k*.014,B1+.13,c1],M.skirt);bx([X(xb),B1,c0],[X(xb)-k*.014,B1+.13,c1],M.skirt);bx([X(xb),ym,c0],[X(xb)-k*.014,ym+.13,c1],M.skirt);
  for(const[x,y]of[[24.6,1.44],[20.1,-.21]]){q([X(x)-.3,y,-25.3],[.6,0,0],[0,0,.6],E(9),[0,-1,0]);W.lamp([X(x)-.3,y-.006,-25.3],[.6,0,0],[0,0,.6],6,1);}}
 W.z=k>0?5:6;wz(...o(xa,xb),6.1,8.9,c0,M.blueS,1);wzH(...o(xa,xb),6.1,8.9,c1,M.blueS,-1,[[...o(19.4,21.2),6.1,8.3]]);wx(c0,c1,6.1,8.9,X(xb),M.blueS,-k);wx(c0,c1,6.1,8.9,X(xa),M.blueS,k);hx(...o(xa,xb),8.9,c0,c1,M.tbar,-1);bx([X(xa)+k*.004,4.6,-24.4],[X(xa)+k*.01,4.94,-24.06],M.sign);}
/* 一樓電梯廳（+X） */
W.z=4;hx(14.6,23.6,0,c1,-20.15,M.epoxy);hx(14.6,23.6,2.95,c1,-20.15,M.tbar,-1);wx(c1,-20.15,0,2.95,14.6,M.white,1);wx(c1,-20.15,0,2.95,23.6,M.white,-1);wzH(14.6,23.6,0,2.95,-20.15,M.white,-1,[[15.3,17.9,0,2.2]]);wzH(14.6,23.6,0,2.95,c1+.05,M.white,1,[[15.6,18.2,0,2.75]]);for(const x of[15.6,18.2])wx(c1-.01,c1+.05,0,2.75,x,M.white,x<16?1:-1,{dt:true});elev(22.0,0,c1+.05,1);
bx([14.6,0,c1+.05],[15.6,.12,c1+.065],M.skirt);bx([18.2,0,c1+.05],[21.3,.12,c1+.065],M.skirt);bx([22.7,0,c1+.05],[23.6,.12,c1+.065],M.skirt);bx([14.6,0,-20.165],[15.22,.12,-20.15],M.skirt);bx([17.98,0,-20.165],[23.6,.12,-20.15],M.skirt);bx([14.6,0,c1],[14.614,.12,-20.15],M.skirt);bx([23.586,0,c1],[23.6,.12,-20.15],M.skirt);
box([18.3,2.45,c1],[18.7,2.95,-20.15],M.white,{skip:'zZY',d:.2});bx([18.15,1.95,-20.17],[18.62,2.3,-20.15],M.crim);fig([18.5,2.0,-20.175],[-1,0,0],[0,1,0],.24,M.txt);bx([19.3,1.2,-20.162],[19.42,1.28,-20.15],M.sign);bx([19.9,.3,-20.162],[20.02,.38,-20.15],M.sign);
for(const x of[17,20.8]){q([x-.3,2.945,-21.9],[1.2,0,0],[0,0,.6],E(9),[0,-1,0]);W.lamp([x-.3,2.94,-21.9],[1.2,0,0],[0,0,.6],6,1);}
bin([14.94,-20.55],M.green,'資源回收',[1,0]);bin([14.96,-21.15],m(0xE4511F,0,.45),'Trash',[1,0]);for(const z of[-21.0,-21.7])tube([14.63,.45,z],[14.63,2.95,z],.016,M.hW,5);
lobbyW();room1();rooms3();wc2();W.z=0;
/* ========== 6. 座椅（逐張數過） ========== */
export const SEAT={};const S1=(k,x,y,z,ry)=>(SEAT[k]=SEAT[k]||[]).push([x,y,z,ry]);
const rz=r=>17.2+.933*r;
for(const k of[-1,1]){const R=(t,x,r)=>S1(t,k*x,RY(r),-rz(r),0);for(let r=0;r<6;r++){for(let i=0;i<14;i++)R('rn',.9+.55*i,r);for(let i=0;i<5;i++)R('rn',9.9+.55*i,r);}
 for(let i=0;i<6;i++){R('rn',.9+.55*i,6);R('rn',8.05-.55*i,6);R('rn',9.9+.5*i,6);}for(let r=7;r<10;r++){const n=r===7?5:4;for(let i=0;i<n;i++){R('ro',.95+.5*i,r);R('ro',8.15-.5*i,r);}for(let i=0;i<6;i++)R('ro',9.95+.5*i,r);}for(let r=0;r<4;r++)for(let i=0;i<10;i++)R('rn',13.85+.55*i-.0,r);}
{const Y=(t,x,r)=>S1(t,x,RY(r),rz(r),Math.PI);for(let r=0;r<6;r++){for(let i=0;i<14;i++)Y('yn',-.6-.55*i,r);for(let i=0;i<3;i++)Y('yn',.9+.55*i,r);for(let i=0;i<5;i++)Y('bp',2.78+.56*i,r);for(let i=0;i<4;i++)Y('bp',6.28+.56*i,r);for(let i=0;i<11;i++)Y('yn',-9.35-.55*i,r);for(let i=0;i<4;i++)Y('bp',9.65+.56*i,r);for(let i=0;i<5;i++)Y('bp',12.7+.56*i,r);}
 for(const k of[-1,1]){for(let i=0;i<6;i++){Y('yn',k*(.75+.55*i),6);Y('yn',k*(7.95-.55*i),6);Y('yn',k*(9.45+.55*i),6);Y('yo',k*(.75+.5*i),7);Y('yo',k*(7.95-.5*i),7);}for(let i=0;i<4;i++)Y('yo',k*(9.45+.5*i),7);for(let i=0;i<2;i++)Y('yo',k*(9.45+.5*i),8);for(let r=8;r<10;r++)for(let i=0;i<5;i++){Y('yo',k*(.75+.5*i),r);Y('yo',k*(7.95-.5*i),r);}for(let i=0;i<8;i++){S1('yn',k*(15.95+.55*i),4.5,19.86,Math.PI);S1('yo',k*(15.95+.5*i),4.93,20.65,Math.PI);}}}
/*S*/ /* 座椅模型：面向 +z，原點在地面 */
const T1=(a,t=1,k=1)=>({c:[k,k,k],p:0,r:a,z:t});
const mk=()=>new Mesh(),bkM=T1(1,0,.012),shell=(M,w0,w1,y0,y1,z0,z1,c,mt,flip,nu=4,nv=3,rd=.12)=>plate(M,(u,v)=>{const t=2*u-1,w=(w0+(w1-w0)*v)/2*(1-rd*Math.max(0,v-.6)**2*6);return[t*w,y0+(y1-y0)*v-(Math.abs(t)**3)*rd*.35*v*v,z0+(z1-z0)*v+c*t*t];},nu,nv,mt,flip);
/* 新椅：椅背上緣往前捲成圓唇（最亮的反光在這裡），收起的座墊只蓋住下面六成多 */
function seatNew(d){const M=mk(),lip=v=>.034*Math.max(0,(v-.72)/.28)**2,bk=(o,w)=>(u,v)=>{const t=2*u-1,ww=(w+.03*v)/2*(1-.10*Math.max(0,v-.62)**2*6);return[t*ww,.40+.445*v-Math.abs(t)**3*.045*v*v,-.13-.115*v+.05*t*t+o+(o<0?lip(v)*.4:lip(v))];};
 plate(M,bk(0,.44),5,5,T1(.36),false);plate(M,bk(-.028,.45),4,3,T1(.42),true);
 if(d){plate(M,(u,v)=>{const t=2*u-1;return[t*.215*(1-.1*v*v),.425+.035*v-.03*Math.cos(t*1.3)*.6-.02*Math.sin(v*3),-.13+.42*v];},4,3,T1(.4),true);plate(M,(u,v)=>{const t=2*u-1;return[t*.215*(1-.1*v*v),.385+.045*v,-.13+.42*v];},3,2,T1(.6),false);}
 else{const w=v=>.208*(1-.30*Math.max(0,v-.6)**2*3);plate(M,(u,v)=>{const t=2*u-1;return[t*w(v),.355+.345*v-.018*t*t*v,-.062+.052*Math.sin(v*2.75)-.045*v-.028*t*t];},4,4,T1(.44),false);plate(M,(u,v)=>{const t=2*u-1;return[t*w(v),.355+.345*v,-.098-.052*v];},2,2,T1(.6),true);}
 for(const x of[-.275,.275]){mbox(M,[x-.02,.24,-.17],[x+.02,.60,-.09],bkM);mbox(M,[x-.028,.60,-.20],[x+.028,.64,.10],bkM);}mbox(M,[-.27,.33,-.17],[.27,.38,-.10],bkM);mbox(M,[-.05,.26,-.37],[.05,.34,-.12],bkM);return M;}
const dk=(M,x0,x1,y0,y1,z,s,k)=>{const n=M.p.length/3;[[x0,y0],[x1,y0],[x1,y1],[x0,y1]].forEach(v=>M.v([v[0],v[1],typeof z==='function'?z(v[1]):z],[0,0,s],T1(.6,1,k)));s>0?M.i.push(n,n+1,n+2,n,n+2,n+3):M.i.push(n,n+2,n+1,n,n+3,n+2);};
/* 舊椅：背板四個橢圓孔、凹線框，座墊厚邊加肋 */
function seatOld(d,p){const M=mk(),a=T1(.46);shell(M,.42,.42,.42,.86,-.12,-.22,.035,T1(.42),false,4,3,.06);shell(M,.43,.43,.42,.865,-.145,-.245,.035,T1(.5),true,3,2,.06);
 for(let i=0;i<4;i++){const x=-.135+i*.09;for(const[z,s]of[[-.200,1],[-.2435,-1]]){const n=M.p.length/3,c=[];for(let j=0;j<6;j++){const t=j/6*6.2832;c.push([x+Math.cos(t)*.022,.792+Math.sin(t)*.011]);}c.forEach(v=>M.v([v[0],v[1],z+(z>-.21?.0015:0)],[0,0,s],T1(.7,1,.22)));for(let j=1;j<5;j++)s>0?M.i.push(n,n+j,n+j+1):M.i.push(n,n+j+1,n+j);}}
 if(!p)for(const[x0,x1]of[[-.152,-.148],[.148,.152]])dk(M,x0,x1,.70,.755,y=>-.118-.1*(y-.42)/.44+.012,1,.62);
 if(d){mbox(M,[-.205,.40,-.12],[.205,.44,.28],T1(.5));mbox(M,[-.205,.385,.24],[.205,.45,.285],T1(.4));}else{const L=q=>[q[0],q[1],q[2]-.10*(q[1]-.41)];mbox(M,[-.20,.385,-.115],[.20,.655,-.07],T1(.5),L);plate(M,(u,v)=>{const t=2*u-1;return[t*.207,.645+.04*v-.016*(1-t*t),-.075+.05*Math.sin(v*3.1416)-.02*v];},4,2,T1(.38),false);for(const x of[-.1,0,.1])dk(M,x-.006,x+.006,.42,.60,y=>-.068-.10*(y-.41),1,.6);}
 for(const x of[-.245,.245]){mbox(M,[x-.018,.62,-.20],[x+.018,.655,.14],a);mbox(M,[x-.015,.40,-.16],[x+.015,.62,-.08],a);mbox(M,[x-.022,.24,-.36],[x+.022,.31,-.10],a);}return M;}
/* 記者席：灰色圓角小桌板立在前面，藍色斜柱、黑色套頭 */
const wtP={c:hex(0xB4B6B7),p:0,r:.5,z:0};
function tablet(M){for(const x of[-.2,.2]){mbox(M,[x-.02,.10,.46],[x+.02,.74,.50],T1(.5),p=>[p[0],p[1],p[2]+.10*(p[1]-.1)]);mbox(M,[x-.024,.70,.515],[x+.024,.76,.57],bkM);}mbox(M,[-.27,.20,.485],[.27,.66,.505],T1(.5));
 const c=[],r=.05,w=.245,y0=.72,y1=1.0;for(const[cx,cy,a0]of[[w-r,y0+r,-1.5708],[w-r,y1-r,0],[-w+r,y1-r,1.5708],[-w+r,y0+r,3.1416]])for(const t of[0,.7854,1.5708])c.push([cx+Math.cos(a0+t)*r,cy+Math.sin(a0+t)*r]);
 for(const[dz,sg]of[[.022,1],[0,-1]]){const n=M.p.length/3;c.forEach(v=>M.v([v[0],v[1],.545+.16*(v[1]-.72)+dz],[0,-.16*sg,sg],wtP));for(let j=1;j<c.length-1;j++)sg>0?M.i.push(n,n+j,n+j+1):M.i.push(n,n+j+1,n+j);}}
function seatPress(d){const M=seatOld(d,true);tablet(M);return M;}
function lite(p){const M=mk();mbox(M,[-.225,.40,-.25],[.225,.84,-.08],T1(.8),v=>[v[0],v[1],v[2]-.08*(v[1]-.4)]);if(p){mbox(M,[-.27,.20,.485],[.27,.66,.505],T1(.5));mbox(M,[-.245,.72,.55],[.245,1.0,.58],wtP,p=>[p[0],p[1],p[2]+.16*(p[1]-.72)]);}return M;}
export const SM={n:[seatNew(0),lite(),seatNew(1)],o:[seatOld(0),lite(),seatOld(1)],p:[seatPress(0),lite(1),seatPress(1)]};
export const SK={rn:['n',0x861314,'紅色新椅'],ro:['o',0x5E161B,'紅色舊椅'],yn:['n',0xF7CC12,'黃色新椅'],yo:['o',0xEFC41A,'黃色舊椅'],bp:['p',0x22408F,'藍色記者席']};
/* ========== 7. 給程式的資料 ========== */
/* ========== 新增：依補拍照片與影片 ========== */
/* 廁所人形標示：n 為法線方向 */
function fig(o,R,U,h0,mt){const P=(x,y)=>add(o,add(mul(R,x*h0),mul(U,y*h0))),n=cross(R,U);const c=[];for(let i=0;i<10;i++){const a=i/10*6.2832;c.push(P(Math.cos(a)*.1,.86+Math.sin(a)*.1));}W.poly(c,mt);py([P(-.09,.72),P(.09,.72),P(.24,.3),P(-.24,.3)],mt,n);for(const x of[-.09,.03])py([P(x,.02),P(x+.06,.02),P(x+.06,.32),P(x,.32)],mt,n);}
/* 門洞：球場兩個紅門入口。+X 依 IMG_0301／0302，−X 依 IMG_0317 */
function recess(k){W.z=0;const X=v=>k*v,o=(a,b)=>[Math.min(X(a),X(b)),Math.max(X(a),X(b))],zb=-20.1,zv=-17.45,yc=2.95,a0=k>0?14.3:14.9;
 const H=[[...o(a0,18.3),0,2.66]];if(k<0)H.push([-21.75,-18.75,.85,2.35]);wzH(...o(14.3,22.3),0,2.66,-16.2,M.blueF,1,H);
 hx(...o(a0,18.3),2.66,-16.75,-16.2,M.blueF,-1);wz(...o(a0,18.3),2.66,yc,-16.75,M.blueF,-1);hx(...o(a0,18.3),yc,zb,-16.75,M.tbar,-1);
 hx(...o(a0,18.3),0,zv,-16.2,M.wood);hx(...o(14.9,18.3),0,zb,zv,M.vinyl);bx([X(14.9),.001,zv-.02],[X(18.3),.006,zv+.02],M.rub);
 // 左右側牆
 if(k>0){wxH(zb,-17.4,0,yc,14.9,M.blueF,1,[[-18.68,-17.78,0,2.08]]);wz(14.3,14.9,0,2.66,-17.4,M.blueF,1);wx(-17.4,-16.2,0,2.66,14.3,M.blueD,1);
  wxH(zb,-16.2,0,yc,18.3,M.blueF,-1,[[-18.75,-17.8,0,2.1]]);
  // 女廁入口（白框、橘色燈光）
  for(const[z0,z1,y0,y1]of[[-18.76,-18.68,0,2.16],[-17.78,-17.7,0,2.16],[-18.76,-17.7,2.08,2.16]])bx([14.76,y0,z0],[14.93,y1,z1],M.white);
  hx(12.9,14.9,0,-19.2,-17.45,M.tile);hx(12.9,14.9,2.5,-19.2,-17.45,M.white,-1);wx(-19.2,-17.45,0,2.5,12.9,M.peach,1);wz(12.9,14.9,0,2.5,-19.2,M.peach,1);wz(12.9,14.9,0,2.5,-17.45,M.peach,-1);bx([12.91,.12,-18.95],[13.02,1.95,-18.15],m(0xE9CDB0,0,.5));q([13.5,2.49,-18.6],[.6,0,0],[0,0,.6],E(9),[0,-1,0]);W.lamp([13.5,2.485,-18.6],[.6,0,0],[0,0,.6],6,.9,[1.25,.95,.62]);
  bx([14.9,2.26,-18.42],[14.915,2.68,-18.06],M.crim);fig([14.918,2.30,-18.24],[0,0,-1],[0,1,0],.34,M.txt);bx([14.9,2.3,-18.86],[14.95,2.42,-18.76],M.hW);bx([14.9,1.2,-19.0],[14.912,1.28,-18.88],M.hW);bx([14.95,0,-18.62],[15.72,.016,-17.6],M.rub);
  bx([14.42,1.72,-17.4],[14.76,2.2,-17.386],M.hW);fig([14.59,1.78,-17.383],[1,0,0],[0,1,0],.22,M.crim);bx([14.34,0,-17.25],[14.62,1.75,-16.95],M.blk);bar([14.8,0,-17.2],[14.8,1.25,-17.32],.32,.12,M.blk);
  // 黑框木門（通往獨立休息室）：門片往裡開
  for(const[z0,z1,y0,y1]of[[-18.82,-18.75,0,2.17],[-17.8,-17.73,0,2.17],[-18.82,-17.73,2.1,2.17]])bx([18.27,y0,z0],[18.46,y1,z1],M.blk);
  bx([18.24,1.08,-17.62],[18.3,1.26,-17.52],M.grey);
  bx([18.24,.62,-17.12],[18.3,1.42,-16.5],M.red);bx([18.235,1.24,-17.07],[18.24,1.37,-16.55],M.redF);W.text('消防栓',[18.232,1.02,-16.81],[0,0,1],[0,1,0],.11,M.txt,.5);
  bx([18.27,0,-17.45],[18.3,.12,-16.2],M.skirt);tube([18.24,2.66,-16.16],[18.24,3.2,-16.16],.03,M.white,6);bx([18.2,2.2,-16.34],[18.3,2.42,-16.22],M.ac);}
 else{wx(zb,-16.2,0,yc,-14.9,M.blueF,-1);wxH(zb,-16.2,0,yc,-18.3,M.blueF,1,[]);bx([-14.91,0,-17.4],[-14.93,2.05,-16.5],M.wd);
  // 控制室的紅門（右邊牆），黑色門鎖盒
  bx([-18.3,0,-18.95],[-18.27,2.14,-17.95],M.redF);bx([-18.29,.01,-18.88],[-18.25,2.07,-18.02],M.red);bx([-18.25,1.0,-18.16],[-18.2,1.2,-18.06],M.blk);bx([-18.3,1.05,-17.85],[-18.26,1.25,-17.75],M.blk);bx([-15.7,0,-18.4],[-15.0,.016,-17.6],M.rub);}
 // 紅門：中柱、三片打開的門
 wzH(...o(14.9,18.3),0,yc,zb,M.blueF,1,[[...o(15.3,17.9),0,2.2]]);for(const[a,b,c,d]of[[15.22,15.3,0,2.28],[17.9,17.98,0,2.28],[15.22,17.98,2.2,2.28],[16.57,16.63,0,2.2]])bx([X(a),c,zb-.1],[X(b),d,zb+.06],M.redF);
 const leaf=(h,sg)=>{const p=[X(h),0,zb+.06],q0=[X(h)+k*sg*.10,0,zb+1.22],d=unit(sub(q0,p)),L=1.2,nn=[d[2],0,-d[0]],xf=a=>add(p,add(mul(d,a[2]),add(mul(nn,a[0]),[0,a[1],0])));bx([-.022,.012,.01],[.022,2.17,L],M.red,{xf});for(const e of[-.075,.075]){const A=xf([e,.98,L-.11]),B=xf([e,1.3,L-.11]);tube(A,B,.012,M.steel,6);for(const y of[.98,1.3])tube(xf([0,y,L-.11]),xf([e,y,L-.11]),.01,M.steel,5);}bx([-.03,1.12,L-.14],[.03,1.19,L-.08],M.steel,{xf});bx([-.028,.012,.0],[.028,.035,L],M.steel,{xf});};leaf(15.32,-1);leaf(16.6,-.3);leaf(17.88,1);
 bx([X(15.75),2.36,zb],[X(16.2),2.54,zb+.05],{...M.green,e:3});bx([X(16.95),2.4,zb],[X(17.35),2.53,zb+.04],M.sgB);
 q([X(16.6)-.3,yc-.005,-18.85],[.6,0,0],[0,0,.6],E(9),[0,-1,0]);W.lamp([X(16.6)-.3,yc-.01,-18.85],[.6,0,0],[0,0,.6],6,1);
 if(k>0)bx([20.3,.6,-16.19],[20.75,1.75,-16.17],M.sign);
 else{ // 控制室窗與計時字幕
  W.glass([-21.75,.85,-16.25],[3,0,0],[0,1.5,0]);wz(-21.75,-18.75,.85,2.35,-16.7,M.hatch,1);hx(-21.75,-18.75,.85,-16.7,-16.2,M.blueF,1,{dt:true});bx([-21.8,2.35,-16.19],[-18.7,2.72,-16.05],M.blk);W.text('使用時間剩',[-21.66,2.43,-16.045],[1,0,0],[0,1,0],.27,M.txt);W.text('分',[-18.8,2.43,-16.045],[1,0,0],[0,1,0],.27,M.txt,1);for(const x of[-20.75,-19.75])bx([x-.03,.85,-16.22],[x+.03,2.35,-16.18],M.steel);}}
/* 三樓黃色看台最上面的走道：電梯、輪椅席、壁柱 */
function top3(y){const zf=26.02,zw=28.85;
 // 電梯在 +X 那面斜牆上
 {const r=Math.SQRT1_2,R=[-r,0,r],nn=[-r,0,-r],c=[8.15,y,27.41],xf=a=>add(c,add(mul(R,a[0]),add([0,a[1],0],mul(nn,a[2]))));const B=(a,b,mt)=>bx(a,b,mt,{xf});B([-.75,0,.005],[.75,2.4,.05],M.el);B([-.5,.01,.05],[-.005,2.1,.06],M.stC);B([.005,.01,.05],[.5,2.1,.06],M.stC);B([-.62,2.12,.05],[.62,2.16,.09],M.steel);B([.6,.95,.05],[.7,1.3,.07],M.blk);B([-.35,0,.12],[.35,.012,.55],m(0xC9A24A,0,.7));B([-.1,2.44,.005],[.3,2.6,.02],M.sgB);W.text('3',xf([.98,2.05,.01]),R,[0,1,0],.42,M.crim,.5);}
 bx([5.55,y,28.8],[6.3,y+2.05,28.84],M.crm);bx([5.75,y+1.0,28.77],[5.8,y+1.06,28.8],M.steel);
 for(const x of[-4.5,4.5]){box([x-.415,y,28.25],[x+.415,12.6,28.85],M.blueW,{skip:'yY',d:.22});}tube([5.15,y+.02,28.45],[5.15,y+.62,28.45],.1,M.red,10);tube([5.15,y+.62,28.45],[5.15,y+.72,28.45],.03,M.blk,6);
 tube([-6.6,y+2.5,28.8],[6.6,y+2.5,28.8],.02,M.white,5,{seg:4});for(const x of[-1.9,1.9])tube([x,y+2.5,28.8],[x,12.5,28.8],.018,M.white,5);
 // 輪椅席：每側 3 格（照片看得到 +X 側至少 2 格、−X 側至少 3 格）
 for(const k of[-1,1]){const L=(x0,z0,x1,z1)=>hx(Math.min(k*x0,k*x1),Math.max(k*x0,k*x1),y+.004,z0,z1,M.line,1,{dt:true}),x0=.8,w=.95,d=1.15,z0=zf+.1,z1=z0+d;for(let i=0;i<=3;i++)L(x0+i*w-.025,z0,x0+i*w+.025,z1);L(x0-.025,z1-.05,x0+3*w+.025,z1);
  for(let i=0;i<3;i++){const cx=k*(x0+(i+.5)*w),P=(a,b)=>[cx+a*.3,y+.006,z0+.62-b*.3],S=(a,b,w0)=>{const D=unit(sub(b,a)),N=mul([D[2],0,-D[0]],w0/2);py([add(a,N),add(b,N),sub(b,N),sub(a,N)],M.line,[0,1,0]);};for(let j=0;j<9;j++){const t=q=>2.2+q/9*4.1;S(P(Math.cos(t(j))*.85-.1,Math.sin(t(j))*.85-.3),P(Math.cos(t(j+1))*.85-.1,Math.sin(t(j+1))*.85-.3),.05);}S(P(-.05,1.1),P(.1,.05),.07);S(P(.1,.05),P(.75,.02),.07);S(P(.75,.02),P(1.1,-.9),.07);S(P(0,.62),P(.6,.6),.05);{const c=[];for(let j=0;j<8;j++){const a=j/8*6.2832;c.push(P(-.05+Math.cos(a)*.17,1.4+Math.sin(a)*.17));}py(c,M.line,[0,1,0]);}}
  const xe=x0+3*w+.08,post=(x,z)=>{tube([k*x,y,z],[k*x,y+1.02,z],.045,M.steel,10);tube([k*x,y+1.02,z],[k*x,y+1.05,z],.05,M.steel,10);};for(const x of[.68,.68+(xe-.68)/3,.68+(xe-.68)*2/3,xe])post(x,zf);post(xe,zf+1.2);
  for(const yy of[.14,.92]){tube([k*.68,y+yy,zf],[k*xe,y+yy,zf],.02,M.steel,6);tube([k*xe,y+yy,zf],[k*xe,y+yy,zf+1.2],.02,M.steel,6);}W.glass([k*.7,y+.18,zf],[k*(xe-.72),0,0],[0,.7,0]);W.glass([k*xe,y+.18,zf+.05],[0,0,1.1],[0,.7,0]);}}
/* 一樓獨立空房間（IMG_0301／0302／0303）：從 +X 紅門旁的黑框木門進去 */
/* 一樓走道北側三間（IMG_0305）。門的順序、房內的東西照影片；每間的寬度照門距和官方平面圖的隔間估，進深取走道牆到球場牆，都是約略值。
   A 配電箱房（門 x=11.4，西邊讓開紅門凹口側門後面的女廁入口（x 12.9 起），所以只到 x=12.8）、B 細長空房（門 x=9.2）、C 倉庫（門 x=-11.4，-9.2 那扇是它的另一扇門，關著） */
function rooms3(){const z0=-22.98,z1=-17.6,h=2.65,V=M.room,c1=-23.1,sk=(a,b)=>bx(a,b,M.skirt),fr=m(0xC9BFAA);
 const shell=(zone,x0,x1,dx,hinge)=>{W.z=zone;hx(x0,x1,0,z0,z1,M.plank);hx(x0,x1,h,z0,z1,M.tbar,-1);
  wzH(x0,x1,0,h,z0,V,1,[[dx-.45,dx+.45,0,2.1]]);wz(x0,x1,0,h,z1,V,-1);wx(z0,z1,0,h,x0,V,1);wx(z0,z1,0,h,x1,V,-1);
  wx(c1,z0,0,2.1,dx-.45,fr,1);wx(c1,z0,0,2.1,dx+.45,fr,-1);hx(dx-.45,dx+.45,2.1,c1,z0,fr,-1);hx(dx-.45,dx+.45,.002,c1,z0,M.epoxy);
  for(const e of[dx-.5,dx+.45])bx([e,0,c1-.03],[e+.05,2.15,c1],fr);bx([dx-.5,2.1,c1-.03],[dx+.5,2.15,c1],fr);
  const hx_=dx+hinge*.45;bx([Math.min(hx_,hx_-hinge*.04),.01,z0],[Math.max(hx_,hx_-hinge*.04),2.09,z0+.88],M.wd);bx([hx_-hinge*.045-.004,1.62,z0+.5],[hx_-hinge*.045+.004,1.76,z0+.7],M.green);tube([hx_-hinge*.04,1.0,z0+.8],[hx_-hinge*.12,1.0,z0+.8],.012,M.steel,5);
  bx([dx-.78,1.15,c1-.02],[dx-.68,1.3,c1],M.bezel);
  sk([x0,0,z0],[dx-.45,.11,z0+.014]);sk([dx+.45,0,z0],[x1,.11,z0+.014]);sk([x0,0,z1-.014],[x1,.11,z1]);sk([x0,0,z0],[x0+.014,.11,z1]);sk([x1-.014,0,z0],[x1,.11,z1]);};
 const lamp=(x,z,w=.6,d=.6)=>{q([x-w/2,h-.004,z-d/2],[w,0,0],[0,0,d],E(9),[0,-1,0]);W.lamp([x-w/2,h-.01,z-d/2],[w,0,0],[0,0,d],6,.8);};
 const vent=(x,z)=>{bx([x-.3,h-.012,z-.3],[x+.3,h,z+.3],M.ac);for(let i=0;i<5;i++)bx([x-.24+i*.11,h-.016,z-.25],[x-.21+i*.11,h-.01,z+.25],M.bezel);};
 const outlet=(x,z,n)=>bx([x-(n?0:.055),.26,z-(n?.055:0)],[x+(n?.012*n:.055),.34,z+(n?.055:.012)],M.sign);
 // A：兩個米色配電箱、往下的黑色管線、牆角落地的灰色機箱、直立線槽
 {const x0=10.3,x1=12.8;shell(9,x0,x1,11.4,-1);lamp(11.55,-21.4);lamp(11.55,-19.2);vent(12.1,-20.3);
  bx([x1-.2,1.25,-18.75],[x1,1.95,-18.2],m(0xE4DFCB,0,.5));bx([x1-.2,1.4,-18.18],[x1,2.2,-17.75],m(0xE4DFCB,0,.5));for(const z of[-18.47,-17.96])bx([x1-.206,1.62,z-.04],[x1-.2,1.7,z+.04],M.bezel);
  tube([x1-.1,2.2,-17.95],[x1-.1,h,-17.95],.05,M.grey,6);tube([x1-.1,1.4,-17.9],[x1-.25,.62,-17.95],.03,M.blk,6);tube([x1-.1,1.4,-18.0],[x1-.3,.62,-18.05],.03,M.blk,6);
  bx([x1-.62,0,-18.3],[x1-.08,.6,-17.72],M.grey);for(let i=0;i<6;i++)bx([x1-.625,.12+i*.07,-18.24],[x1-.62,.15+i*.07,-17.78],M.padL);
  bx([x0,.0,-19.6],[x0+.05,h,-19.5],M.grey);for(let i=0;i<5;i++)bx([x0+.05,.5+i*.25,-19.59],[x0+.056,.62+i*.25,-19.51],M.sign);
  outlet(11.6,z1-.012,0);outlet(12.0,z1-.012,0);outlet(x0,-21.2,1);}
 // B：細長，左牆直立線槽，底牆一片暗門，出風口
 {const x0=7.2,x1=10.3;shell(10,x0,x1,9.2,1);lamp(8.75,-21.6);lamp(8.75,-19.4);vent(8.1,-20.5);
  bx([x1-.05,0,-18.5],[x1,h,-18.4],M.grey);for(let i=0;i<5;i++)bx([x1-.056,.5+i*.25,-18.49],[x1-.05,.62+i*.25,-18.41],M.sign);
  for(const[a,b,c,d]of[[8.1,.1,8.11,1.95],[8.1,1.94,9.0,1.95],[8.99,.1,9.0,1.95]])bx([a,b,z1-.006],[c,d,z1],M.bezel);outlet(x0,-20.4,1);outlet(9.6,z1-.012,0);}
 // C：倉庫。左後兩疊折疊桌（墊棧板）、前面兩排折疊椅、右牆邊紅龍柱和告示架、底牆立著粉紅和綠色隔板、左牆兩張照片
 {const x0=-14.7,x1=-9.0;shell(11,x0,x1,-11.4,1);lamp(-10.9,-21.3,.6,1.2);lamp(-12.9,-19.4,.6,1.2);vent(-12.0,-20.9);
  const top=m(0xB9BCBA,0,.5),ply=m(0xC9A774,0,.6),leg=m(0x6E7276,0,.4),ch=m(0x8E9498,0,.5),pink=m(0xD98C96,0,.7),grn=m(0x6F8F7C,0,.7);
  for(const xa of[-10.7,-12.35]){bx([xa,0,-19.35],[xa+1.55,.12,-17.75],ply);for(let i=0;i<9;i++){const y=.12+i*.115;bx([xa+.02,y,-19.33],[xa+1.53,y+.03,-17.77],ply);bx([xa+.05,y+.03,-19.3],[xa+1.5,y+.1,-17.8],i%2?leg:top);}bx([xa+.02,1.155,-19.33],[xa+.77,1.19,-17.77],top);bx([xa+.79,1.155,-19.33],[xa+1.53,1.19,-17.77],top);}
  for(const zr of[-20.75,-20.15])for(let i=0;i<24;i++){const x=-12.1+i*.1;bx([x,.02,zr],[x+.035,.86,zr+.46],ch);bx([x+.035,.02,zr+.03],[x+.05,.44,zr+.43],leg);}
  for(let i=0;i<12;i++){const x=x0+.3+(i%2)*.38,z=-22.3+Math.floor(i/2)*.42;tube([x,0,z],[x,.02,z],.17,M.steel,14);tube([x,.02,z],[x,.92,z],.026,M.steel,8);tube([x,.92,z],[x,1.0,z],.036,M.blk,8);}
  for(const z of[-19.6,-19.2,-18.8]){const x=x0+.28;for(const e of[z-.3,z+.3])tube([x,.02,e],[x,1.55,e],.012,M.blk,5);for(const y of[.75,1.55])tube([x,y,z-.3],[x,y,z+.3],.012,M.blk,5);bx([x-.2,0,z-.3],[x+.2,.02,z+.3],M.blk);}
  bx([-14.3,.08,z1-.14],[-13.1,1.7,z1-.1],grn);bx([-13.9,.08,z1-.26],[-12.7,1.7,z1-.22],pink);bx([-13.6,.08,z1-.38],[-12.4,1.7,z1-.34],m(0x8A8F93,0,.7));
  for(const z of[-20.4,-19.3])bx([x1-.008,1.45,z-.2],[x1,1.75,z+.2],m(0x9FA6A8,0,.6));outlet(-13.5,z1-.012,0);
  bx([-9.2-.45,.01,z0-.004],[-9.2+.45,2.1,z0],M.wd);}
 W.z=0;}
/* 紅色看台上方的女廁門和人形標示（IMG_0265 第 46 秒）。影片看不出是哪一端，先放在捲門端、一樓女廁的正上方；位置是推定的 */
function wc2(){W.z=0;const z=-22.655,y=6.1,pk=m(0xF1D9D6,0,.6),fr=m(0xC9BFAA);
 bx([15.2,y,z],[16.1,y+2.08,z+.012],pk);for(const x of[15.14,16.1])bx([x,y,z],[x+.06,y+2.14,z+.03],fr);bx([15.14,y+2.08,z],[16.16,y+2.14,z+.03],fr);tube([15.98,y+1.0,z+.03],[15.98,y+1.0,z+.08],.02,M.steel,6);
 bx([15.47,y+2.28,z],[15.83,y+2.64,z+.01],M.txt);fig([15.65,y+2.3,z+.012],[1,0,0],[0,1,0],.32,M.crim);
 bx([16.4,y+.45,z],[17.0,y+2.0,z+.01],M.txt);fig([16.7,y+.55,z+.012],[1,0,0],[0,1,0],1.3,M.crim);
 for(const x of[14.55,14.78]){tube([x,y,z+.12],[x,y+.5,z+.12],.07,M.red,8);tube([x,y+.5,z+.12],[x,y+.6,z+.12],.025,M.blk,6);}bx([14.5,y+1.3,z],[14.85,y+1.5,z+.01],M.red);}
function room1(){W.z=7;const x0=18.42,x1=25.6,zb=-19.95,zc=-16.35,zd=-16.7,h=2.65,V=M.room;
 hx(x0,x1,0,zb,zc,M.plank);hx(x0,x1,h,zb,zc,M.tbar,-1);wxH(zb,zc,0,h,x0,V,1,[[-18.75,-17.8,0,2.1]]);wz(x0,x1,0,h,zb,V,1);wz(x0,22,0,h,zc,V,-1);wx(zd,zc,0,h,22,V,-1);wz(22,x1,0,h,zd,V,-1);wx(zb,zd,0,h,x1,V,-1);
 box([21.95,2.24,zb],[22.45,h,zc],V,{skip:'zZY'});box([x0,2.3,zc-.35],[21.95,h,zc],V,{skip:'XxYZ'});box([x0,2.3,zb],[x0+.3,h,zc-.35],V,{skip:'xYzZ'});
 const sk=(a,b)=>bx(a,b,M.skirt);sk([x0,0,zb],[x1,.11,zb+.014]);sk([x0,0,zc-.014],[22,.11,zc]);sk([21.986,0,zd],[22,.11,zc]);sk([22,0,zd-.014],[x1,.11,zd]);sk([x1-.014,0,zb],[x1,.11,zd]);sk([x0,0,zb],[x0+.014,.11,-18.82]);sk([x0,0,-17.73],[x0+.014,.11,zc]);
 for(const z of[-19.2,-17.6]){q([24.1,h-.004,z-.3],[.6,0,0],[0,0,.6],E(9),[0,-1,0]);W.lamp([24.1,h-.01,z-.3],[.6,0,0],[0,0,.6],6,1.5);}
 bx([23.4,h-.012,-18.65],[24.0,h,-18.05],M.ac);for(let i=0;i<5;i++)bx([23.46+i*.11,h-.016,-18.6],[23.49+i*.11,h-.01,-18.1],M.bezel);tube([20.3,h,-18.1],[20.3,h-.015,-18.1],.12,M.sign,14);for(const p of[[21.2,-19.0],[23.0,-17.4]])tube([p[0],h,p[1]],[p[0],h-.05,p[1]],.055,M.hW,8);
 // 深處：兩扇小檢修門、配電箱
 for(const[a,b]of[[-19.51,-18.78],[-17.7,-17.06]]){bx([x1-.012,.47,a-.02],[x1,1.79,b+.02],M.bezel);bx([x1-.03,.49,a],[x1-.01,1.77,b],M.crm);}for(const z of[-18.86,-17.62])tube([x1-.06,1.12,z],[x1-.03,1.12,z],.025,M.steel,8);
 const pb=(a,b)=>{bx(a,b,M.pnl);};bx([x1-.05,1.28,-18.42],[x1,2.12,-17.8],M.pnl);bx([x1-.056,1.33,-18.38],[x1-.05,2.07,-17.84],m(0xC4BDA4,0,.45));bx([x1-.062,1.62,-17.92],[x1-.055,1.78,-17.88],M.bezel);
 for(const[a,b,y0]of[[24.55,25.05,1.3],[23.95,24.5,1.28],[22.85,23.85,1.24]]){bx([a,y0,zb],[b,2.06,zb+.05],M.pnl);bx([a+.04,y0+.04,zb+.05],[b-.04,2.02,zb+.056],m(0xC4BDA4,0,.45));bx([a+.08,1.6,zb+.055],[a+.12,1.76,zb+.064],M.bezel);bx([(a+b)/2-.16,1.95,zb+.055],[(a+b)/2+.16,2.0,zb+.06],M.hW);}
 for(const x of[23.6,24.2,24.7])tube([x,2.06,zb+.03],[x-.1,h,zb+.05],.012,M.hW,5);
 // 門邊：紅色消防管、白色牆板與兩個黑孔、插座
 tube([x0+.08,h,-17.5],[x0+.08,1.42,-17.5],.034,M.red,8);tube([x0+.08,1.42,-17.5],[x0+.02,1.36,-17.5],.036,M.red,8);bx([x0,1.95,-17.55],[x0+.09,2.0,-17.45],M.redF);
 bx([x0,.55,-17.12],[x0+.02,1.62,-16.5],m(0xE6E6E0,0,.6));for(const z of[-17.02,-16.6])tube([x0+.018,1.5,z],[x0+.03,1.5,z],.05,M.blk,10);
 const pl=(a,b)=>bx(a,b,M.sign);pl([x0,.28,-17.68],[x0+.012,.36,-17.58]);pl([x0,1.1,-17.7],[x0+.03,1.2,-17.62]);for(const x of[20.1,20.5,20.62])pl([x,.24,zc-.012],[x+.11,.32,zc]);for(const x of[19.6,20.0,21.3])pl([x,.28,zb],[x+.12,.36,zb+.012]);for(const y of[1.25,1.75])pl([19.25,y,zb],[19.32,y+.12,zb+.012]);for(const x of[23.2,24.6])pl([x,.24,zd-.012],[x+.11,.32,zd]);
 // 門片：上半玻璃、下半深色木板，往房間裡開
 {const p=[18.44,0,-18.76],d=unit([.93,0,-.34]),nn=[-d[2],0,d[0]],xf=a=>add(p,add(mul(d,a[0]),add([0,a[1],0],mul(nn,a[2]))));const B=(a,b,mt)=>bx(a,b,mt,{xf});for(const[a,b,c,e]of[[0,.06,.01,2.08],[.86,.92,.01,2.08],[.06,.86,2.0,2.08],[.06,.86,1.02,1.14],[.06,.86,.01,.1]])B([a,c,-.02],[b,e,.02],M.blk);for(let i=0;i<6;i++)B([.06+i*.1335,.1,-.014],[.185+i*.1335,1.02,.014],M.dwd);W.glass(xf([.06,1.14,0]),mul(d,.8),[0,.86,0]);for(const e of[-.06,.06])tube(xf([.82,1.06,0]),xf([.82,1.06,e]),.026,M.steel,8);}
 W.z=0;}
/* 一樓控制室那端的門廳（IMG_0317 前 2.6 秒） */
function lobbyW(){W.z=3;const z0=-23.1,z1=-20.15,a=-18.8,b=-14.9,h=2.95;hx(a,b,0,z0,z1,M.epoxy);hx(a,b,h,z0,z1,M.white,-1);wx(z0,z1,0,h,b,M.white,-1);wxH(z0,z1,0,h,a,M.white,1,[[-22.75,-21.65,0,2.12]]);wzH(a,b,0,h,z1,M.white,-1,[[-17.9,-15.3,0,2.2]]);
 for(const[y0,y1,p,q0]of[[0,2.2,-22.83,-22.75],[0,2.2,-21.65,-21.57],[2.12,2.2,-22.83,-21.57]])bx([a-.02,y0,p],[a+.05,y1,q0],M.redF);hx(a-.9,a,0,-22.75,-21.65,M.epoxy);wx(-22.75,-21.65,0,2.12,a-.9,M.hatch,1);wz(a-.9,a,0,2.12,-22.75,M.white,1);wz(a-.9,a,0,2.12,-21.65,M.white,-1);hx(a-.9,a,2.12,-22.75,-21.65,M.white,-1);
 for(const[p,r]of[[[a,0,-21.57],[a+.014,.12,z1]],[[a,0,z0],[a+.014,.12,-22.83]],[[b-.014,0,z0],[b,.12,z1]],[[a,0,z1-.014],[-17.98,.12,z1]],[[-15.22,0,z1-.014],[b,.12,z1]]])bx(p,r,M.skirt);
 for(const z of[-22.6,-21.9,-21.2])tube([b-.03,.3,z],[b-.03,h,z],.016,M.hW,5);tube([b-.05,2.5,z0],[b-.05,2.5,z1],.02,M.hW,5);tube([a,2.5,z1-.04],[b,2.5,z1-.04],.02,M.hW,5);for(let i=0;i<9;i++)bx([b-.05,.34,-22.9+i*.28],[b,.44,-22.67+i*.28],M.sign);
 // 廁所方向牌：上紅女、下藍男
 bx([b-.012,1.5,-22.05],[b,2.1,-21.5],M.hW);bx([b-.016,1.82,-22.02],[b-.012,2.07,-21.53],M.crim);bx([b-.016,1.53,-22.02],[b-.012,1.78,-21.53],M.sgB);for(const y of[1.55,1.84])fig([b-.02,y,-21.67],[0,0,1],[0,1,0],.2,M.txt);
 bin([a+.34,-20.55],M.green,'資源回收',[1,0]);bin([a+.36,-21.15],m(0xE4511F,0,.45),'Trash',[1,0]);}
/* 分類垃圾桶：面向 d */
function bin(p,mt,t,d){const[x,z]=p;for(let i=0;i<4;i++)tube([x,i*.2,z],[x,(i+1)*.2,z],.245+i*.012,mt,14,{cap:i===3?1:0});tube([x,.74,z],[x,.86,z],.3,m(0xC9CEC8,0,.35),14);const R=[d[1],0,-d[0]],c=[x+d[0]*.292,.3,z+d[1]*.292];py([add(c,mul(R,-.15)),add(c,mul(R,.15)),add(add(c,mul(R,.15)),[0,.28,0]),add(add(c,mul(R,-.15)),[0,.28,0])],t==='Trash'?M.hW:m(0xF0DC2E,0,.6),[d[0],0,d[1]]);W.text(t,add(c,[d[0]*.006,.1,d[1]*.006]),R,[0,1,0],t==='Trash'?.1:.068,M.nS,.5);}

/* ========== 7. 區域 ========== */
export const ZONES=[{a:[-22,.3,-26.8],b:[22,12.3,26.8],n:[17,8,21]},{a:[22.7,3.3,-22.4],b:[25.6,11.5,22.4],n:[3,5,16]},{a:[-25.6,3.3,-22.4],b:[-22.7,11.5,22.4],n:[3,5,16]},{a:[-25.4,.3,-26.7],b:[25.4,3.05,-23.3],n:[24,3,3]},{a:[14.8,.3,-22.9],b:[23.4,2.8,-18.2],n:[5,3,4]},{a:[19.5,3.3,-26.7],b:[25.4,8.6,-23.3],n:[4,4,3]},{a:[-25.4,3.3,-26.7],b:[-19.5,8.6,-23.3],n:[4,4,3]},{a:[18.6,.25,-19.8],b:[25.5,2.5,-16.55],n:[8,3,4]},{a:[-25.4,-3.0,-26.7],b:[-19.5,.2,-23.3],n:[4,3,3]},{a:[10.4,.25,-22.9],b:[12.7,2.5,-17.7],n:[3,3,5]},{a:[7.3,.25,-22.9],b:[10.2,2.5,-17.7],n:[3,3,5]},{a:[-14.6,.25,-22.9],b:[-9.1,2.5,-17.7],n:[5,3,5]}];
