from t import *
import sys
def mk(tag):
  def f(g,o):
    g.evaluate("setRole('all')"); g.wait_for_timeout(2200); c=g.context.new_cdp_session(g)
    def T(t,P): c.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in enumerate(P)]})
    R=lambda s,i=0: g.evaluate("([s,i])=>{const e=document.querySelectorAll(s)[i];if(!e)return null;const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,Math.round(r.width),Math.round(r.height),e.textContent]}",[s,i])
    tap=lambda p:(g.touchscreen.tap(p[0],p[1]),g.wait_for_timeout(500))
    C=lambda: g.evaluate("(()=>{const c=curCam();return[+c.p[0].toFixed(2),+c.p[1].toFixed(2),+c.p[2].toFixed(2),+c.yaw.toFixed(2),+c.pitch.toFixed(2)]})()")
    I=lambda: g.evaluate("JSON.stringify([UI.f,UI.m[UI.f],UI.sh,getComputedStyle($('joy')).display,$('top').className])")
    print(tag,I(),'lv:',g.evaluate("[...$('lv').children].map(e=>e.textContent)"),'bar:',g.evaluate("[...$('planbar').children].map(e=>e.textContent||e.title)"))
    if tag=='P':
        tap(R('#lv button')); print(' menu',g.evaluate("[...$('lv').children].map(e=>e.textContent)")); g.screenshot(path='/tmp/u0.png'); tap(R('#lv button',3)); print(' level',g.evaluate("PL.lv"),g.evaluate("[...$('lv').children].map(e=>e.textContent)")); g.evaluate("planFit(0)")
        # long press empty plan
        pr=g.evaluate("(()=>{const r=$('plan').getBoundingClientRect();return[r.left+(8-PL.cx)*PL.k+PL.W/2,r.top+(6-PL.cz)*PL.k+PL.H/2]})()"); T('touchStart',[pr]); g.wait_for_timeout(1800); T("touchEnd",[]); g.wait_for_timeout(400); print(' longpress menu',g.evaluate("$('pmenu')&&[...$('pmenu').children].map(e=>e.textContent)")); g.screenshot(path='/tmp/u1.png')
        tap(R('#pmenu button',0)); print('  cam moved',C())
        pr=g.evaluate("(()=>{const r=$('plan').getBoundingClientRect();return[r.left+(4-PL.cx)*PL.k+PL.W/2,r.top+(-8-PL.cz)*PL.k+PL.H/2]})()"); T('touchStart',[pr]); g.wait_for_timeout(1800); T("touchEnd",[]); g.wait_for_timeout(400); tap(R('#pmenu button',1)); print('  add light: sheet',I(), g.evaluate("!!UI.at")); g.locator('#pane .chip.two >> nth=0').tap(); g.wait_for_timeout(1200); print('  light at',g.evaluate("(()=>{const l=items('light')[0];return l&&[+l.x.toFixed(2),+l.z.toFixed(2),+l.y.toFixed(2)]})()"),I())
        g.evaluate("select(null)"); pr2=g.evaluate("(()=>{const r=$('plan').getBoundingClientRect();return[r.left+(-6-PL.cx)*PL.k+PL.W/2,r.top+(4-PL.cz)*PL.k+PL.H/2]})()"); T('touchStart',[pr2]); g.wait_for_timeout(1800); T("touchEnd",[]); g.wait_for_timeout(400); tap(R('#pmenu button',2)); g.locator('#pane .chip.who >> nth=1').tap(); g.wait_for_timeout(1200); print('  actor at',g.evaluate("(()=>{const a=items('actor').pop();return[a.who,+a.x.toFixed(2),+a.z.toFixed(2),a.y]})()"),I())
        # deck
        b=g.evaluate("(()=>{const e=[...$('planbar').children].pop();const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]})()"); tap(b); g.wait_for_timeout(700); print(' deck',I(),R('#joyS'),R('#joyL'),R('#upB')); g.screenshot(path='/tmp/u2.png')
        c0=C(); j=R('#joyS'); T('touchStart',[(j[0],j[1])]); T('touchMove',[(j[0],j[1]-50)]); g.wait_for_timeout(800); T('touchEnd',[]); g.wait_for_timeout(300); c1=C(); l=R('#joyL'); T('touchStart',[(l[0],l[1])]); T('touchMove',[(l[0]+50,l[1]-30)]); g.wait_for_timeout(800); T('touchEnd',[]); g.wait_for_timeout(300); print('  move',c0,c1,'look',C())
        g.evaluate("tabTap('cam')"); g.wait_for_timeout(500); print('  sheet over deck',I()); g.evaluate("sheet(false)"); 
        tap(R('#bigB')); g.wait_for_timeout(700); print(' big',I(),R('#joyS'),R('#upB')); g.screenshot(path='/tmp/u3.png'); tap(R('#bigB')); print(' back',I()); tap(R('#pswap')); print(' mini tap',I(), g.evaluate("lget('pm')"))
        g.wait_for_timeout(4800); print(' idle',I())
    else:
        print(' L',R('#joyS'),R('#upB')); g.screenshot(path='/tmp/u4.png'); tap(R('#pswap')); g.wait_for_timeout(600); print(' map lv',g.evaluate("[...$('lv').children].map(e=>e.textContent)"),I())
  return f
for tag,w,h in [('P',390,844),('L',844,390)]:
    if len(sys.argv)>1 and tag not in sys.argv[1]: continue
    run(mk(tag),w,h,2,True)
