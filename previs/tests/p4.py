from t import *
import sys
def mk(tag):
  def f(g,o):
    g.evaluate("setRole('all')"); g.wait_for_timeout(2200); c=g.context.new_cdp_session(g)
    def T(t,P): c.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in enumerate(P)]})
    R=lambda s: g.evaluate("s=>{const r=document.querySelector(s).getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,Math.round(r.width),Math.round(r.height)]}",s)
    C=lambda: g.evaluate("(()=>{const c=curCam();return[+c.p[0].toFixed(2),+c.p[1].toFixed(2),+c.p[2].toFixed(2),+c.yaw.toFixed(2)]})()")
    Eye=lambda: g.evaluate("(()=>{const e=orbEye();return[+e[0].toFixed(2),+e[1].toFixed(2),+e[2].toFixed(2),+orb.az.toFixed(2),+orb.el.toFixed(2),!!S.fly]})()")
    j=R('#joyS'); u=R('#upB'); d=R('#dnB'); print(tag,'joy',j,u,d, g.evaluate("getComputedStyle($('joy')).display"))
    def push(dx,dy,ms): T('touchStart',[(j[0],j[1])]); T('touchMove',[(j[0]+dx,j[1]+dy)]); g.wait_for_timeout(ms); T('touchEnd',[])
    def hold(b,ms): T('touchStart',[(b[0],b[1])]); g.wait_for_timeout(ms); T('touchEnd',[])
    print(' cam start',C()); push(0,-38,900); g.wait_for_timeout(300); print(' fwd',C()); push(38,0,900); g.wait_for_timeout(300); print(' right',C()); hold(u,1500); g.wait_for_timeout(300); print(' up',C(), g.evaluate("$('msg').hidden?'':$('msg').textContent")); g.screenshot(path=f'/tmp/j_{tag}_0.png')
    g.wait_for_timeout(700); print(' undo count',g.evaluate("Store.hi"))
    g.evaluate("setView('free')"); g.wait_for_timeout(900); print(' free start',Eye()); push(0,-38,1200); g.wait_for_timeout(200); print(' fly fwd',Eye()); hold(u,1200); print(' fly up',Eye()); hold(d,2500); print(' fly down',Eye()); push(-38,0,800); print(' fly left',Eye())
    v=R('#gl'); T('touchStart',[(v[0],v[1]-40)]); [T('touchMove',[(v[0]+i*12,v[1]-40-i*4)]) for i in range(1,8)]; T('touchEnd',[]); g.wait_for_timeout(500); print(' look in place',Eye()); g.screenshot(path=f'/tmp/j_{tag}_1.png')
    g.evaluate("setView('free')"); g.wait_for_timeout(600); print(' home',Eye())
    g.evaluate("setView('cam');setRole('light')"); g.wait_for_timeout(800); c0=C(); push(0,-38,800); g.wait_for_timeout(500); print(' light role: stick',g.evaluate("S.view"),C()==c0,Eye(), g.evaluate("$('msg').textContent"))
  return f
for tag,w,h in [('P',390,844),('L',844,390)]:
    if len(sys.argv)>1 and tag not in sys.argv[1]: continue
    run(mk(tag),w,h,2,True)
