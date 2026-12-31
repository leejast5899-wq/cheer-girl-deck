import sys,json
sys.path.insert(0,'/home/claude/gym')
from t import *
from PIL import Image
sys.path.insert(0,'/home/claude/audit'); import ex
A='/home/claude/audit/'
VIEWS=json.load(open(A+sys.argv[1]))
def shoot(land):
    def f(g,o):
        g.evaluate("setRole('all')"); g.wait_for_timeout(1200)
        g.add_style_tag(content="#top,#hud,#tags,#frame,#abar,#ring,#msg,#joy,#lux{display:none!important}")
        for v in VIEWS:
            if bool(v.get('land'))!=land: continue
            g.evaluate("([p,t,f])=>{eC(o=>{o.rig='free';o.p=p;const d=sub(t,p),L=len(d);o.yaw=Math.atan2(d[0],-d[2]);o.pitch=Math.asin(d[1]/L);o.f=f;o.roll=0});S.ex.auto=true;applyCam()}",[v['p'],v['t'],v.get('f',39)]); g.wait_for_timeout(v.get('wait',5000))
            g.locator('#gl').screenshot(path=A+f"m_{v['n']}.png")
    return f
if any(not v.get('land') for v in VIEWS): run(shoot(False),900,800,1,False)
if any(v.get('land') for v in VIEWS): run(shoot(True),1500,620,1,False)
H=620; rows=[]
for v in VIEWS:
    a=ex.frame(v['v'],v['ts'],H) if 'v' in v else Image.open(v['img']).convert('RGB'); a=a.resize((round(a.width*H/a.height),H)); b=Image.open(A+f"m_{v['n']}.png").convert('RGB'); b=b.resize((round(b.width*H/b.height),H))
    s=Image.new('RGB',(a.width+b.width+6,H),(255,0,255)); s.paste(a,(0,0)); s.paste(b,(a.width+6,0)); rows.append(s)
per=int(sys.argv[3]) if len(sys.argv)>3 else 3
for i in range(0,len(rows),per):
    R=rows[i:i+per]; W=sum(r.width for r in R)+14*(len(R)-1); s=Image.new('RGB',(W,H),(30,30,30)); x=0
    for r in R: s.paste(r,(x,0)); x+=r.width+14
    s.save(A+f"{sys.argv[2]}_{i//per}.jpg",quality=82); print(f"{sys.argv[2]}_{i//per}.jpg",s.size)
