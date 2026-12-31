from t import *
def f(g,o):
    g.wait_for_timeout(800); g.screenshot(path='/tmp/r0.png'); print('pick shown',g.evaluate("[!$('pick').hidden,$('app').inert]"))
    g.locator('#pick [data-r=cam]').tap(); g.wait_for_timeout(2500); g.evaluate("E.N=8"); print('cam tabs',g.evaluate("[...$('tabs').children].map(b=>b.textContent)"),g.evaluate('S.tab'))
    g.evaluate("S.role='all';threePoint(item('coco'));setRole('cam')"); g.wait_for_timeout(2500); g.screenshot(path='/tmp/r1.png'); c=g.context.new_cdp_session(g)
    def T(t,P): c.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in enumerate(P)]})
    r=g.evaluate("(()=>{const r=$('plan').getBoundingClientRect();return[r.left,r.top]})()")
    def hit(kind,id): h=g.evaluate("([k,i])=>{planDraw();const t=PL.hits.find(q=>q.kind===k&&q.id.split('~')[0]===i);return t&&[t.x,t.y]}",[kind,id]); return (h[0]+r[0],h[1]+r[1])
    lid=g.evaluate("items('light')[0].id"); L="(()=>{const l=items('light')[0],c=curCam();return[+l.x.toFixed(2),+l.z.toFixed(2),+c.p[0].toFixed(2),+c.yaw.toFixed(2),S.sel,$('msg').hidden?'':$('msg').textContent.slice(0,12)]})()"
    print('before',g.evaluate(L)); x,y=hit('light',lid); T('touchStart',[(x,y)]); [T('touchMove',[(x+i*9,y+i*4)]) for i in range(1,6)]; T('touchEnd',[]); g.wait_for_timeout(600); print('cam role drags light',g.evaluate(L))
    x,y=hit('cam','c1'); T('touchStart',[(x,y)]); [T('touchMove',[(x-i*8,y)]) for i in range(1,5)]; T('touchEnd',[]); g.wait_for_timeout(600); print('cam role drags cam',g.evaluate(L))
    g.evaluate("setTab('more')"); g.wait_for_timeout(500); g.evaluate("$('body').scrollTop=300"); g.wait_for_timeout(300); g.screenshot(path='/tmp/r2.png'); g.evaluate("setRole('light')"); g.wait_for_timeout(2500); print('light tabs',g.evaluate("[...$('tabs').children].map(b=>b.textContent)"),g.evaluate('S.tab')); g.screenshot(path='/tmp/r3.png')
    x,y=hit('cam','c1'); T('touchStart',[(x,y)]); [T('touchMove',[(x-i*8,y)]) for i in range(1,5)]; T('touchEnd',[]); g.wait_for_timeout(600); print('light role drags cam',g.evaluate(L))
    T('touchStart',[(120,150)]); T('touchMove',[(150,150)]); T('touchMove',[(190,154)]); T('touchEnd',[]); g.wait_for_timeout(600); print('light role turns 3d cam',g.evaluate(L))
    x,y=hit('light',lid); T('touchStart',[(x,y)]); [T('touchMove',[(x+i*9,y+i*4)]) for i in range(1,6)]; T('touchEnd',[]); g.wait_for_timeout(600); print('light role drags light',g.evaluate(L))
    x,y=hit('actor','coco'); T('touchStart',[(x,y)]); [T('touchMove',[(x+i*6,y+i*6)]) for i in range(1,5)]; T('touchEnd',[]); g.wait_for_timeout(600); print('light role drags actor',g.evaluate("[item('coco').x.toFixed(2),S.tab]"))
    g.reload(); g.wait_for_function('typeof started!=="undefined"&&started===true'); g.wait_for_timeout(800); print('after reload: pick hidden',g.evaluate("[$('pick').hidden,S.role]"))
run(f,390,844,2,True)
