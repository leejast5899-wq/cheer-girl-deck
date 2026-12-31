from t import *
def f(g,o):
    g.evaluate("setRole('all')"); g.wait_for_timeout(1800); g.evaluate("setView('free')"); g.wait_for_timeout(800)
    def fly(x,y,v,n,az=None,el=None):
        if az is not None: g.evaluate("(()=>{const e=orbEye();orb.az=%f;orb.el=%f;orb.t=sub(e,mul(orbDir(),orb.r));})()"%(az,el))
        for i in range(n): g.evaluate("flyMove(%f,%f,%f,.1)"%(x,y,v))
        g.wait_for_timeout(2500); return g.evaluate("orbEye().map(v=>+v.toFixed(1)).concat([+E.U.uCut.value.x.toFixed(1)])")
    print('start push',fly(0,1,0,5)); 
    print('down low',fly(0,0,-1,40,0.5,0.0))
    print('to +x end',fly(0,1,0,80,-1.5708,0.0)); g.screenshot(path='/tmp/f_0.png')
    print('up high',fly(0,0,1,60,1.5708,0.2)); g.screenshot(path='/tmp/f_1.png')
    print('toward red stand (-z)',fly(0,1,0,80,0.0,-0.1)); g.screenshot(path='/tmp/f_2.png')
    print('down',fly(0,0,-1,60,3.14,0.3)); g.screenshot(path='/tmp/f_3.png')
    # 走道 → 門 → 房間
    g.evaluate("(()=>{const e=orbEye();orb.az=3.1416;orb.el=0;orb.t=add(orb.t,sub([9.2,1.5,-25],e));})()"); print('corridor to room B',fly(0,1,0,45)); g.screenshot(path='/tmp/f_4.png')
    # 繞場館看時眼睛在牆外 → 開始飛
    g.evaluate("setView('free')"); g.wait_for_timeout(500); g.evaluate("orb.r=60;orb.az=1.2;orb.el=.3;E.dirty.view=true"); g.wait_for_timeout(500); print('orbit eye',g.evaluate("orbEye().map(v=>+v.toFixed(1))"),'fly:',fly(0,1,0,2)); g.screenshot(path='/tmp/f_5.png')
run(f,844,390,1,True)
