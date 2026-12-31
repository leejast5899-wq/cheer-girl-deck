/* ===== 2. 著色器：亮度全程用真實單位（lux、cd/m²），最後才依相機曝光轉成畫面 ===== */
const MAXL = 8, MAXA = 10;
const G_HEAD = `precision highp float; precision highp int; precision highp sampler2D; precision highp sampler3D; precision highp sampler2DShadow;
#define PI 3.14159265
#define LUM vec3(.2126,.7152,.0722)
`;
const G_VIEW = `
uniform float uExp; uniform vec3 uWB; uniform int uOut;
vec3 agx(vec3 c){
  c=mat3(.842479,.0423282,.0423757,.0784336,.878469,.0784336,.0792237,.0791661,.879143)*max(c,vec3(1e-10));
  c=(clamp(log2(c),-12.47393,4.026069)+12.47393)/16.5;
  vec3 a=c*c,b=a*a; c=15.5*b*a-40.14*b*c+31.96*b-6.868*a*c+.4298*a+.1191*c-.00232;
  c=pow(max(c,0.),vec3(1.27)); float l=dot(c,LUM); c=l+(c-l)*1.30;
  return clamp(mat3(1.196879,-.0528969,-.0529716,-.0980209,1.151903,-.0980435,-.0990297,-.0989612,1.151074)*c,0.,1.);
}
vec3 falseColor(vec3 c){
  float s=log2(max(dot(c,LUM),1e-6)/.18), g=clamp(.42+s*.075,.06,.92); vec3 k=vec3(g);
  if(s<-5.) k=vec3(.36,.16,.52); else if(s<-3.6) k=vec3(.13,.36,.78);
  else if(s>-.35&&s<.35) k=vec3(.22,.66,.30); else if(s>.7&&s<1.3) k=vec3(.95,.60,.66);
  else if(s>2.6&&s<3.4) k=vec3(.97,.87,.22); else if(s>=3.4) k=vec3(.90,.18,.14);
  return k;
}
vec4 code(float l){ float q=clamp((log2(max(l,1e-3))+10.)/30.,0.,1.)*65535.; return vec4(floor(q/256.)/255.,mod(q,256.)/255.,1.,1.); }
vec3 present(vec3 L){ vec3 c=L*uWB; return uOut==2?falseColor(c):agx(c); }
`;
/* 空間照度格：A=館內固定燈（給人和器材用），F=自己打的燈彈出來的光（所有東西都用） */
const G_PROBE = `
uniform sampler3D uA0,uA1,uF0,uF1; uniform vec4 uZa[NZ],uZb[NZ],uZc[NZ]; uniform vec3 uZs; uniform float uFon;
vec3 shE(vec3 c,vec3 d,vec3 n){ float l=max(dot(c,LUM),1e-6),m=length(d),r=min(m/l,.98),q=.5*(1.+dot(n,d)/max(m,1e-6)),k=(1.-r)/(1.+r),e=1.+2.*r; return max(c,0.)*PI*(k+(1.-k)*(e+1.)*pow(max(q,0.),e)); }
vec3 cell(vec3 p,int z){ vec4 a=uZa[z],b=uZb[z],s=uZc[z]; vec3 t=clamp((p-a.xyz)/b.xyz,0.,1.); return vec3((s.x+.5+t.x*(s.y-1.))/uZs.x,(.5+t.y*(s.z-1.))/uZs.y,(.5+t.z*(s.w-1.))/uZs.z); }
int zone(vec3 p){ for(int i=1;i<NZ;i++){ vec3 q=(p-uZa[i].xyz)/uZb[i].xyz; if(all(greaterThan(q,vec3(-.02)))&&all(lessThan(q,vec3(1.02)))) return i; } return 0; }
vec3 filmE(vec3 p,vec3 n,int z){ if(uFon<.5) return vec3(0.); vec3 u=cell(p+n*.35,z); return shE(texture(uF0,u).rgb,texture(uF1,u).xyz,n); }
`;
const G_LIGHT = `
uniform int uLn; uniform vec4 uLp[${MAXL}],uLd[${MAXL}],uLc[${MAXL}],uLr[${MAXL}]; uniform mat4 uLm[${MAXL}]; uniform vec2 uLk[${MAXL}]; uniform highp sampler2DShadow uSh; uniform float uRot;
#ifdef DYN
#define SHB .022
#else
#define SHB .008
#endif
const vec2 TAP[5]=vec2[5](vec2(.0,.35),vec2(-.72,.22),vec2(.62,.60),vec2(-.30,-.70),vec2(.66,-.42));
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
float shade(int i,vec3 p,vec3 n,float r,mat2 R){
  vec4 c=uLm[i]*vec4(p+n*(SHB+.0052*r),1.); if(c.w<.02) return 1.; vec3 s=c.xyz/c.w;
  vec2 e=abs(s.xy-.5); if(max(e.x,e.y)>.497) return 1.;
  float a=0.; vec4 t=uLr[i]; for(int k=0;k<TAPS;k++) a+=texture(uSh,vec3(t.xy+clamp(s.xy+R*TAP[k]*uLk[i].x,.003,.997)*t.zw,s.z));
  return a/float(TAPS);
}
float ggx(vec3 n,vec3 v,vec3 l,float a){
  vec3 h=normalize(v+l); float nh=max(dot(n,h),0.),vh=max(dot(v,h),0.),nl=max(dot(n,l),1e-3),nv=max(dot(n,v),1e-3),a2=a*a,d=nh*nh*(a2-1.)+1.;
  return a2/(PI*d*d)*(.04+.96*pow(clamp(1.-vh,0.,1.),5.))*.5/mix(2.*nl*nv,nl+nv,a);
}
float cone(int i,vec3 l){ float c=dot(-l,uLd[i].xyz),t=uLp[i].w; if(t<.5) return smoothstep(uLd[i].w,uLc[i].w,c); if(t<1.5) return max(c,0.); if(t<2.5) return 1.; return sqrt(max(1.-c*c,0.)); }
`;
/* 圖樣：1 木地板 2 天花礦纖板 3 防撞墊 4 鐵捲門 5 粉刷牆 6 水泥／環氧地坪 7 T-bar 天花 8 收納看台 9 鐵皮屋頂 10 沒拍到的地方（斜線） */
const G_PATTERN = `
float grid(vec2 p,float w){ vec2 d=max(abs(dFdx(p)),abs(dFdy(p)))+1e-3,a=p+.5*d,b=p-.5*d; vec2 i=(floor(a)+min(fract(a)/w,1.)-floor(b)-min(fract(b)/w,1.))*w/d; return (1.-i.x)*(1.-i.y); }
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
void pattern(int id,vec3 p,inout vec3 n,inout vec3 c,inout float r){
  if(id==0) return; vec3 a=abs(n); vec2 q=a.y>.6?p.xz:(a.x>a.z?p.zy:p.xy); float fw=max(length(dFdx(q)),length(dFdy(q)));
  if(id==1){ float row=floor(q.y/.057),o=h21(vec2(row,7.)); vec2 t=vec2(q.x/1.05+o,q.y/.057); float k=h21(vec2(floor(t.x)+row*3.1,row)),f=smoothstep(.10,.015,fw); c*=mix(1.,.80+.34*k,f); c*=mix(vec3(1.),mix(vec3(1.06,.97,.84),vec3(.98,1.01,1.06),k),f*.8); c*=mix(1.,.93+.14*vn(vec2(q.x*5.+k*40.,q.y*160.)),smoothstep(.012,.003,fw)); c*=mix(.93,1.,mix(.6,grid(t,.028),smoothstep(.05,.01,fw))); r=mix(r,r+.10*vn(q*3.),.6); }
  else if(id==2){ float g=grid(q/vec2(.605),.034); float s=mix(vn(q*110.),.5,smoothstep(.002,.012,fw)); c*=(.90+.2*s)*(.95+.08*h21(floor(q/.605))); c*=mix(.60,1.,g); }
  else if(id==3){ c*=.95+.1*vn(q*1.7); }
  else if(id==4){ float t=fract(q.y/.075); c*=.62+.55*sin(t*PI); n=normalize(n+vec3(0.,cos(t*PI)*.55,0.)); }
  else if(id==5){ c*=.955+.05*vn(q*1.1)+.04*vn(q*7.)*smoothstep(.12,.02,fw); }
  else if(id==6){ c*=.88+.16*vn(q*.9)+.08*vn(q*6.); r=clamp(r+.14*(vn(q*1.6)-.5),.05,1.); }
  else if(id==7){ float g=grid(q/vec2(.61),.03); c*=mix(.72,1.,g); }
  else if(id==8){ float t=fract(q.y/.262); c*=t<.30?.45:1.; }
  else if(id==10){ float t=fract((q.x+q.y)/.36); c=mix(vec3(.30),vec3(.42,.36,.16),smoothstep(.46,.5,t)*smoothstep(1.,.96,t)); r=.95; }
  else if(id==14){ float row=floor(q.y/.152),o=h21(vec2(row,3.)); vec2 u=vec2(q.x/.915+o,q.y/.152); float k=h21(vec2(floor(u.x)+row*5.7,row)),f=smoothstep(.12,.02,fw); c*=mix(1.,.90+.18*k,f); c*=mix(1.,.90+.16*vn(vec2(q.x*2.2+k*30.,q.y*60.)),smoothstep(.02,.004,fw)); c*=mix(.985,1.,mix(.6,grid(u,.012),smoothstep(.05,.01,fw))); r=r+.08*vn(q*4.); }
  else if(id==15){ float g=grid(q/vec2(.2),.05); c*=mix(.72,1.,g)*(.94+.1*h21(floor(q/.2))); }
  else if(id==9){ float t=fract(q.x/.2); c*=.55+.6*smoothstep(.1,.4,abs(t-.5)); }
}`;
const VS_MAIN = `
in vec3 position; in vec4 normal; in vec4 color,aux;
uniform mat4 viewMatrix,projectionMatrix,modelMatrix; uniform vec4 uClip;
out vec3 vP,vN,vC,vE,vL; flat out vec4 vA; out vec2 vT;
#ifdef LMAP
in vec2 lmuv; 
#endif
#ifdef VLIT
in vec3 ve;
#endif
#ifdef INST
in vec4 ip; in vec3 ia,id; uniform vec3 uTint;
#endif
#ifdef DYN
in vec2 tex; in vec3 rest; uniform vec3 uTint; out vec3 vR;
#endif
#ifdef PROBEV
PROBE_SRC
#endif
void main(){
  vec4 p=vec4(position,1.); vec3 n=normal.xyz; vA=aux; vC=color.rgb*color.rgb; vE=vec3(0.); vL=vec3(0.); vT=vec2(-1.);
#ifdef INST
  float c=cos(ip.w),s=sin(ip.w); p.xyz=vec3(c*position.x+s*position.z,position.y,-s*position.x+c*position.z)+ip.xyz; n=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);
  vec3 N=normalize(n); vE=shE0(ia,id,N)*(aux.y/255.); if(aux.z>.5) vC*=uTint;
#endif
#ifdef DYN
  p=modelMatrix*p; n=mat3(modelMatrix)*n; vT=tex; vR=rest; vC*=uTint;
#endif
#ifdef VLIT
  vE=ve;
#endif
#ifdef LMAP
  vL=vec3(lmuv,0.);
#endif
  vP=p.xyz; vN=n; gl_Position=projectionMatrix*viewMatrix*p;
#ifdef CLIPV
  gl_Position.z=gl_Position.z;
#endif
}`;
const G_SH0 = `vec3 shE0(vec3 c,vec3 d,vec3 n){ float l=max(dot(c,vec3(.2126,.7152,.0722)),1e-6),m=length(d),r=min(m/l,.98),q=.5*(1.+dot(n,d)/max(m,1e-6)),k=(1.-r)/(1.+r),e=1.+2.*r; return max(c,0.)*3.14159265*(k+(1.-k)*(e+1.)*pow(max(q,0.),e)); }\n`;
const FS_MAIN = `
in vec3 vP,vN,vC,vE,vL; flat in vec4 vA; in vec2 vT; out vec4 o;
uniform vec3 uEye; uniform vec3 uEm[12]; uniform vec4 uCut; uniform sampler2D uLM; uniform vec3 uGlow; uniform sampler2D uDig;
uniform sampler2D uRt; uniform mat4 uRm; uniform vec3 uRp; uniform vec4 uAc[${MAXA}]; uniform int uAn;
#ifdef DYN
in vec3 vR;
/* 人物材質：11 頭髮 12 皮膚 13 布料。用沒擺姿勢時的位置算紋路，動起來才不會滑 */
float fbm(vec2 p){ return vn(p)*.6+vn(p*2.3+9.)*.4; }
void body(int id,inout vec3 n,inout vec3 c,inout float r,out vec3 T){
  T=vec3(0.); vec3 q=vR; float fw=max(length(dFdx(q)),length(dFdy(q)));
  if(id==11){ float a=atan(q.x,-(q.z+.075)+1e-4); vec2 u=vec2(a*34.,q.y*7.); float k=mix(vn(u)*.55+vn(u*vec2(3.3,1.6)+4.)*.45,.5,smoothstep(.0015,.008,fw)); c*=.50+.95*k; T=normalize(vec3(0.,-1.,0.)-n*dot(n,vec3(0.,-1.,0.))+1e-4); vec3 b=cross(n,T); n=normalize(n+b*(k-.5)*.75); r=.46; }
  else if(id==12){ float m=vn(q.xy*70.)*.5+vn(q.zy*170.)*.5; c*=mix(vec3(1.),vec3(1.03,.97,.95),m)*(.97+.06*vn(q.xy*24.)); }
  else if(id==13){ vec2 u=vec2(q.x+q.z*.7,q.y); vec2 e=vec2(.004,0.); float s=fbm(u*vec2(26.,9.)),dx=fbm((u+e.xy)*vec2(26.,9.))-s,dy=fbm((u+e.yx)*vec2(26.,9.))-s; vec3 t=normalize(cross(vec3(0.,1.,0.),n)+1e-4),b=cross(n,t); n=normalize(n-(t*dx+b*dy)*1.5); float w=smoothstep(.0011,.0003,fw); c*=1.+w*.16*(vn(q.xy*vec2(1500.,1500.))-.5); c*=.95+.09*s; }
}
#endif
/* 館內 LED 燈條在光滑表面上的反光：椅背、油漆牆、不鏽鋼會帶一條亮線 */
const float LX[10]=float[10](17.7,15.4,11.7,7.4,2.8,-1.75,-8.5,-10.75,-15.4,-17.7); const int LE[10]=int[10](1,1,5,5,6,6,7,7,8,8);
vec3 ledSpec(vec3 P,vec3 N,vec3 V,float r){ if(abs(P.x)>22.3||abs(P.z)>27.||P.y<-.05||P.y>12.) return vec3(0.); vec3 R=reflect(-V,N); if(R.y<.06) return vec3(0.); float t=(12.45-P.y)/R.y; vec3 H=P+R*t; float w=.1+r*r*t*1.1,zf=smoothstep(10.6+w,9.4-w*.5,abs(H.z)); if(zf<=0.) return vec3(0.); vec3 s=vec3(0.); for(int i=0;i<10;i++){ float d=(H.x-LX[i])/w; s+=uEm[LE[i]]*exp(-d*d); } float F=.04+.96*pow(1.-max(dot(N,V),0.),5.); return s*zf*F*min(.1/(w*1.77),1.)*(1.-r); }
void main(){
  if(vP.y>uCut.x||(vP.y-uCut.y)*uCut.z<0.) discard;
  vec3 n=dot(vN,vN)>1e-6?normalize(vN):vec3(0.,1.,0.),V=normalize(uEye-vP),c=vC; float r=vA.y/255.;
#ifdef INST
  r=.34;
#endif
#ifdef DYN
  if(!gl_FrontFacing) n=-n; if(vT.x>=0.&&vT.x<=1.){ float d=texture(uDig,vT).r; if(vA.w>.5){ if(d<.4) discard; c=mix(vec3(.93,.92,.88),vec3(.82,.09,.03),smoothstep(.75,.95,d)); } else c*=1.; }
#endif
#ifndef LITE
  pattern(int(vA.x+.5),vP,n,c,r);
#ifdef DYN
  int mt=int(vA.x+.5); vec3 Th=vec3(0.),n0=n; if(mt>10) body(mt,n,c,r,Th);
#endif
#endif
  if(uOut==3) c=vec3(1.);
#ifdef LMAP
  vec3 E=texture(uLM,vL.xy).rgb;
#else
  vec3 E=vE;
#endif
#ifdef DYN
  int z=zone(vP); vec3 u=cell(vP+n*.12,z); E=shE(texture(uA0,u).rgb,texture(uA1,u).xyz,n);
#else
  int z=int(vA.z+.5);
#ifdef INST
  z=0;
#endif
#endif
  /* 人和器材腳下的遮蔽 */
  if(n.y>.4) for(int i=0;i<${MAXA};i++){ if(i>=uAn) break; vec4 a=uAc[i]; vec3 d=vP-a.xyz; if(abs(d.y)<.5){ float k=dot(d.xz,d.xz)/(a.w*a.w); E*=1.-.62/(1.+k*k*2.2+k); } }
  vec3 F=filmE(vP,n,z); E+=F; vec3 S=vec3(0.); float al=max(r*r,.016);
  float th=6.2831853*fract(ign(gl_FragCoord.xy)+uRot); mat2 R=mat2(cos(th),-sin(th),sin(th),cos(th));
  for(int i=0;i<${MAXL};i++){ if(i>=uLn) break;
    vec3 d=uLp[i].xyz-vP; float r2=max(dot(d,d),.0025),rr=sqrt(r2); d/=rr; float nl=dot(n,d); if(nl<=0.) continue;
#ifdef DYN
    nl*=smoothstep(0.,.10,nl);
#endif
    float f=cone(i,d); if(f<=0.) continue; vec3 e=uLc[i].rgb*(f*nl/r2); if(dot(e,LUM)<.02) continue; 
#ifndef LITE
    e*=shade(i,vP,n,rr,R); if(r<.9){ float a2=clamp(al+uLk[i].y/rr*.5,0.,1.); S+=e*ggx(n,V,d,a2)*(al*al)/(a2*a2)*mix(1.,a2*a2/(al*al),.55); }
#endif
    E+=e;
  }
  if(uOut==3||uOut==4){ o=code(uOut==3?dot(E,LUM):length(uEye-vP)); return; }
  vec3 L=c/PI*E+S;
#if defined(DYN)&&!defined(LITE)
  if(mt==11){ float th=dot(Th,normalize(V+vec3(0.,1.05,0.))),k=sqrt(max(1.-th*th,0.)); L+=E/PI*(vec3(.030)*pow(k,42.)+c*.55*pow(k,11.)); }
  if(mt==12) L+=c*E/PI*vec3(.16,.045,.025)*pow(1.-max(dot(n,V),0.),1.6);
#endif
#ifdef INST
#define SHEEN .32
#else
#define SHEEN .55
#endif
#ifndef LITE
  float nv=max(dot(n,V),0.);
  if(n.y>.9&&r<.55&&uRp.y>.5&&abs(vP.y-uRp.x)<.03){ /* 地板反射：鏡射畫面往下拉長、依粗糙度模糊 */
    vec4 q=uRm*vec4(vP,1.); vec2 s=q.xy/q.w; float D=length(uEye-vP),b=r*r*7.; vec3 a=vec3(0.); float w=0.,j=fract(ign(gl_FragCoord.xy)+uRot)-.5;
    vec2 t=vec2(vn(vP.xz*9.)-.5,vn(vP.zx*9.+7.)-.5)*.010*r*2.; for(int k=0;k<5;k++){ float g=(float(k)+j-2.)/2.5; vec2 e=s+t+vec2(g*.004*b,g*.055*b); float h=exp(-g*g*1.6); a+=min(textureLod(uRt,clamp(e,vec2(.002),vec2(.998)),1.+b*2.6).rgb,vec3(6000.))*h; w+=h; }
    float Fr=.04+.96*pow(clamp(1.-nv,0.,1.),5.); L=L*(1.-Fr*.6)+a/w*Fr*mix(1.,.55,smoothstep(.1,.5,r));
  } else if(r<.6) L+=E/PI*(.04+(max(1.-r,.04)-.04)*pow(1.-nv,5.))*SHEEN+ledSpec(vP,n,V,r);
#endif
#ifdef DYN
  L+=uGlow*(.55+.45*abs(dot(n,V)));
#else
  int em=int(vA.w+.5); if(em>0) L+=em==3?uEm[em]*vec3(.010,.15,.05):uEm[em];
#endif
  o=uOut==5?code(dot(min(L,vec3(9000.)),LUM)):vec4(uOut==0?min(L*uExp,vec3(90.)):present(L*uExp),1.);
}`;
/* 玻璃護欄：薄薄一層，斜看會反光 */
const VS_GLASS = G_HEAD + `in vec3 position; in vec4 normal; uniform mat4 viewMatrix,projectionMatrix; out vec3 vP,vN; void main(){ vP=position; vN=normal.xyz; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`;
const FS_GLASS = nz => G_HEAD + `#define NZ ${nz}
in vec3 vP,vN; out vec4 o; uniform vec3 uEye; uniform float uExp; uniform vec4 uCut;` + G_PROBE + `
void main(){ if(vP.y>uCut.x||(vP.y-uCut.y)*uCut.z<0.) discard; vec3 V=normalize(uEye-vP),N=normalize(vN); if(dot(N,V)<0.) N=-N; float c=max(dot(N,V),0.),F=.06+.94*pow(1.-c,5.); vec3 R=reflect(-V,N); int z=zone(vP+N*.15); vec3 u=cell(vP+R*.6,z),L=(shE(texture(uA0,u).rgb,texture(uA1,u).xyz,R)+filmE(vP,R,z))/PI*F*.85; o=vec4(L*uExp,clamp(F*.75+.04,0.,1.)); }`;
const vsDepth = I => G_HEAD + `in vec3 position; ${I ? 'in vec4 ip;' : ''} uniform mat4 viewMatrix,projectionMatrix,modelMatrix; void main(){ vec3 p=position; ${I ? 'float c=cos(ip.w),s=sin(ip.w); p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z)+ip.xyz;' : 'p=(modelMatrix*vec4(p,1.)).xyz;'} gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`;
const FS_DEPTH = G_HEAD + `out vec4 o; void main(){ o=vec4(1.); }`;
/* 把八組固定燈的光照圖依目前的開關與調光合成一張 */
const VS_FS = G_HEAD + `in vec3 position; out vec2 vU; void main(){ vU=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }`;
const FS_FOLD = G_HEAD + `in vec2 vU; out vec4 o; uniform sampler2D u0,u1,u2,u3; uniform vec3 uG[8]; uniform float uM[8];
float d(float v,float m){ return v*v*v*m; }
void main(){ vec3 a=texture(u0,vU).rgb,b=texture(u1,vU).rgb,c=texture(u2,vU).rgb,k=texture(u3,vU).rgb*2.; k/=max(dot(k,LUM),1e-3);
  o=vec4(k*(uG[0]*d(a.r,uM[0])+uG[1]*d(a.g,uM[1])+uG[2]*d(a.b,uM[2])+uG[3]*d(b.r,uM[3])+uG[4]*d(b.g,uM[4])+uG[5]*d(b.b,uM[5])+uG[6]*d(c.r,uM[6])+uG[7]*d(c.g,uM[7])),1.); }`;
/* 逐格累積時順便算接觸陰影：每一格只取 6 點，累積後就很細 */
const FS_ADD = G_HEAD + `in vec2 vU; out vec4 o; uniform sampler2D uT,uD; uniform mat4 uP,uPi; uniform float uJ,uExp; uniform vec2 uAo;
vec3 vp(vec2 u){ vec4 q=uPi*vec4(vec3(u,texture(uD,u).r)*2.-1.,1.); return q.xyz/q.w; }
float ig(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
void main(){ vec3 c=max(texture(uT,vU).rgb,0.); float ao=1.;
  if(uAo.x>0.&&texture(uD,vU).r<.99999){ vec2 t0=1./vec2(textureSize(uD,0)); vec3 p=vp(vU),a1=vp(vU+vec2(t0.x,0.))-p,a2=p-vp(vU-vec2(t0.x,0.)),b1=vp(vU+vec2(0.,t0.y))-p,b2=p-vp(vU-vec2(0.,t0.y)),n=normalize(cross(abs(a1.z)<abs(a2.z)?a1:a2,abs(b1.z)<abs(b2.z)?b1:b2)); if(dot(n,p)>0.) n=-n; float R=uAo.y,s=0.,j=ig(gl_FragCoord.xy); p+=n*(.004+.0012*-p.z);
    for(int i=0;i<6;i++){ float a=6.2831853*fract(j+uJ+float(i)*.61803399),z=1.-2.*fract(j*1.7+uJ*1.37+float(i)*.1667+.08),t=sqrt(max(1.-z*z,0.)),l=fract(j*3.1+uJ*2.7+float(i)*.37); vec3 d=normalize(vec3(cos(a)*t,sin(a)*t,z)+n*1.02); vec3 q=p+d*R*(.06+.94*l*l); vec4 h=uP*vec4(q,1.); vec2 u=h.xy/h.w*.5+.5; if(u.x<=0.||u.y<=0.||u.x>=1.||u.y>=1.) continue; float g=vp(u).z-q.z; s+=step(.002,g)*smoothstep(R*2.2,R*.7,g); }
    ao=1.-uAo.x*s/6.; float l=dot(c,LUM); ao=mix(ao,1.,smoothstep(1.2,5.,l)); }
  o=vec4(c*ao,1.); }`;
const FS_DOWN = G_HEAD + `in vec2 vU; out vec4 o; uniform sampler2D uT; uniform vec2 uPx; void main(){ vec3 c=vec3(0.); float w=0.; for(int i=0;i<4;i++){ vec3 a=min(texture(uT,vU+uPx*(vec2(i&1,i>>1)*2.-1.)).rgb,vec3(400.)); float k=1./(1.+dot(a,LUM)*.12); c+=a*k; w+=k; } o=vec4(c/w,1.); }`;
/* 輸出：黑柔光鏡把亮部往外暈開，再套相機曝光與色調 */
const FS_SHOW = G_HEAD + G_VIEW + `in vec2 vU; out vec4 o; uniform sampler2D uT,uB1,uB2,uB3; uniform float uK,uMist,uVig,uSharp; uniform vec4 uFr; uniform vec2 uPx;
void main(){ vec3 c=texture(uT,vU).rgb*uK; if(uOut==2){ o=vec4(present(c),1.); return; }
  if(uSharp>0.){ float l=log2(dot(c,LUM)+.004),m=0.; for(int i=0;i<4;i++){ vec2 e=vec2(i==0?1.:i==1?-1.:0.,i==2?1.:i==3?-1.:0.); m+=log2(dot(texture(uT,vU+e*uPx).rgb*uK,LUM)+.004); } c*=exp2(clamp((l-m*.25)*uSharp,-.22,.22)); }
  float m=uMist; if(m>0.){ vec3 b=texture(uB1,vU).rgb*.42+texture(uB2,vU).rgb*.34+texture(uB3,vU).rgb*.24; c=mix(c,b*uK,m); } vec2 q=(vU-uFr.xy)/uFr.zw; c*=1.-uVig*smoothstep(.35,1.1,dot(q,q)); o=vec4(present(c),1.); }`;
