from t import *
import sys
def shots(tag):
    def f(g,o):
        g.evaluate("setRole('all')"); g.wait_for_timeout(2500)
        I=lambda: g.evaluate("JSON.stringify([UI.f,UI.m[UI.f],UI.sh,$('plan').clientWidth,$('plan').clientHeight,VW,VH,Math.round(PL.k*10)/10,PL.user])")
        print(tag,'start',I()); g.screenshot(path=f'/tmp/p_{tag}_0.png')
        # 選人 -> 快捷列
        g.evaluate("select('coco')"); g.wait_for_timeout(700); print(' sel actor',I(), g.evaluate("$('quick').innerText.replace(/\\n/g,'|')")); g.screenshot(path=f'/tmp/p_{tag}_1.png')
        # 開抽屜
        g.evaluate("tabTap('cast')"); g.wait_for_timeout(700); print(' sheet',I(), g.evaluate("[$('pane').clientHeight,$('pane').scrollHeight,$('pane').children.length]")); g.screenshot(path=f'/tmp/p_{tag}_2.png')
        g.evaluate("tabTap('cast')"); g.wait_for_timeout(400); print(' shut',I())
        if g.evaluate("UI.f")=='P':
            g.evaluate("setMode('big')"); g.wait_for_timeout(900); print(' big',I()); g.screenshot(path=f'/tmp/p_{tag}_3.png')
            g.evaluate("setView('free')"); g.wait_for_timeout(1200); g.screenshot(path=f'/tmp/p_{tag}_4.png'); g.evaluate("setView('cam')")
            g.evaluate("$('pswap').click()"); g.wait_for_timeout(700); print(' back',I())
        elif g.evaluate("UI.f")=='L':
            g.evaluate("$('pswap').click()"); g.wait_for_timeout(900); print(' map',I()); g.screenshot(path=f'/tmp/p_{tag}_3.png')
            g.evaluate("tabTap('light')"); g.wait_for_timeout(900); print(' map+drawer',I()); g.screenshot(path=f'/tmp/p_{tag}_4.png'); g.evaluate("sheet(false)")
            g.evaluate("$('vswap').click()"); g.wait_for_timeout(900); print(' back',I())
        g.evaluate("select(null)"); g.wait_for_timeout(300); print(' quick none:',g.evaluate("$('quick').innerText.replace(/\\n/g,'|')"))
    return f
for tag,w,h in [('P',390,844),('L',844,390),('S',340,640),('D',1280,800)]:
    if len(sys.argv)>1 and tag not in sys.argv[1]: continue
    run(shots(tag),w,h,2 if tag!='D' else 1,tag!='D')
