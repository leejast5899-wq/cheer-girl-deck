from t import *
def mk(tag):
  def f(g,o):
    g.evaluate("setRole('all')"); g.wait_for_timeout(1800); g.evaluate("setMode('deck')"); g.wait_for_timeout(1200)
    print(tag,g.evaluate("(()=>{const r=$('planbox').getBoundingClientRect(),j=$('joyS').getBoundingClientRect(),t=$('joyT').getBoundingClientRect();return[Math.round(r.top),Math.round(r.bottom),Math.round(r.width),Math.round(j.top),Math.round(t.top),PL.W,PL.H]})()")); g.screenshot(path=f'/tmp/d_{tag}.png')
  return f
run(mk('P'),390,844,2,True); run(mk('S'),340,640,2,True)
