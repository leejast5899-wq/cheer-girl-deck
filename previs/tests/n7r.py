from t import *
A="(()=>{const a=item('coco');const w=actorBase(a);return{x:+w.x.toFixed(2),y:+w.y.toFixed(2),z:+w.z.toFixed(2),ry:+(a.ry||0).toFixed(2),hy:a.hy||0,pose:a.pose,seat:a.seat,sel:S.sel}})()"
def f(g,o):
    g.evaluate("setRole('all')"); g.wait_for_timeout(600)
    g.evaluate("E.N=8"); g.wait_for_timeout(1500); c=g.context.new_cdp_session(g); cam0=g.evaluate("curCam().yaw")
    def T(t,P): c.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in enumerate(P)]})
    off=g.evaluate("(()=>{const r=$('gl').getBoundingClientRect();return[r.left,r.top]})()")
    def body(): p=g.evaluate("(()=>{const w=walkers.get('coco').pos;return px2([w.x,w.y+.9,w.z])})()"); return p[0]+off[0],p[1]+off[1]
    print('start',g.evaluate(A))
    x,y=body(); T('touchStart',[(x,y)]); [T('touchMove',[(x+i*10,y)]) for i in range(1,5)]; T('touchEnd',[]); g.wait_for_timeout(700); print('quick drag on unselected = camera turns',round(g.evaluate("curCam().yaw")-cam0,3),g.evaluate(A)['x']); g.evaluate("Store.undo(-1)"); g.wait_for_timeout(500)
    x,y=body(); T('touchStart',[(x,y)]); g.wait_for_timeout(330); [T('touchMove',[(x+i*9,y+i*3)]) for i in range(1,7)]; g.wait_for_timeout(200); g.screenshot(path='/tmp/a0.png'); T('touchEnd',[]); g.wait_for_timeout(900); print('hold then drag',g.evaluate(A)); g.screenshot(path='/tmp/a1.png')
    x,y=body(); T('touchStart',[(x,y)]); [T('touchMove',[(x-i*8,y)]) for i in range(1,6)]; T('touchEnd',[]); g.wait_for_timeout(700); print('selected: drag at once',g.evaluate(A))
    h=g.evaluate("RING.h"); x,y=h[0]+off[0],h[1]+off[1]; T('touchStart',[(x,y)]); [T('touchMove',[(x+i*10,y-i*2)]) for i in range(1,6)]; T('touchEnd',[]); g.wait_for_timeout(700); print('turn by handle',g.evaluate(A))
    b=g.evaluate("[...$('abar').children].map(e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,e.textContent,Math.round(r.width),Math.round(r.height)]})"); print([q[2:] for q in b])
    g.touchscreen.tap(b[2][0],b[2][1]); g.wait_for_timeout(600); print('look at camera',g.evaluate(A)['ry'], round(g.evaluate("(()=>{const w=actorBase(item('coco')),c=curCam();return Math.atan2(c.p[0]-w.x,c.p[2]-w.z)})()"),2))
    g.touchscreen.tap(b[0][0],b[0][1]); g.wait_for_timeout(500); print('turn btn',g.evaluate(A)['ry']); g.touchscreen.tap(b[1][0],b[1][1]); g.wait_for_timeout(1200); g.screenshot(path='/tmp/a2.png'); print('pose btn',g.evaluate("[S.tab,$('body').scrollTop>50,document.querySelectorAll('.po').length]"))
    g.locator('.po >> nth=3').tap(); g.wait_for_timeout(900); print('pose pick',g.evaluate(A)['pose'])
    # 搬到看台椅子上
    g.evaluate("goPlace(2);eC(o=>{o.f=24;o.pitch=-.5})"); g.wait_for_timeout(1500); s=g.evaluate("(()=>{const i=nearSeat(3.6,RY=4.156,-19.06,1.5);const q=SEATS[i];const w=actorBase(item('coco'));Store.put('V','coco',{...item('coco'),id:undefined,x:q.x+1.2,y:q.y,z:q.z+.5,seat:null});refresh();return[q.x,q.y,q.z]})()"); g.wait_for_timeout(1500)
    x,y=body(); tgt=g.evaluate("s=>px2([s[0],s[1]+.02,s[2]])",s); T('touchStart',[(x,y)]); g.wait_for_timeout(100)
    fp=g.evaluate("(()=>{const w=walkers.get('coco').pos;return px2([w.x,w.y,w.z])})()"); dx=tgt[0]-fp[0]; dy=tgt[1]-fp[1]; [T('touchMove',[(x+dx*i/8,y+dy*i/8)]) for i in range(1,9)]; g.wait_for_timeout(300); T('touchEnd',[]); g.wait_for_timeout(1500); print('drop on seat',g.evaluate(A)); g.screenshot(path='/tmp/a3.png')
    x,y=body(); T('touchStart',[(x,y)]); [T('touchMove',[(x+i*14,y+i*10)]) for i in range(1,8)]; T('touchEnd',[]); g.wait_for_timeout(1200); print('drag off seat',g.evaluate(A))
run(f,390,844,2,True)
