import sys,json,time,threading,http.server,functools,os
from playwright.sync_api import sync_playwright
os.chdir('/home/claude/gym/app')
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
def run(steps,w=390,h=844,dpr=1,touch=True,out='/tmp/s'):
    srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),H); threading.Thread(target=srv.serve_forever,daemon=True).start()
    with sync_playwright() as p:
        b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=dpr,has_touch=touch,is_mobile=touch); g=c.new_page()
        g.on('console',lambda m:m.type in('error','warning') and print('  [%s] %s'%(m.type,m.text[:900]))); g.on('pageerror',lambda e:print('  ERR',str(e.stack)[:900]))
        g.route('**/cdnjs.cloudflare.com/**',lambda r:r.fulfill(path='/tmp/t3/three.min.js',content_type='text/javascript',headers={'access-control-allow-origin':'*'})); g.route('**/fonts.g*/**',lambda r:r.abort())
        g.goto(f'http://127.0.0.1:{srv.server_port}/index.html'); g.set_default_timeout(120000)
        try: g.wait_for_function('typeof started!=="undefined"&&started===true',timeout=90000)
        except Exception as e: print('not started',str(e)[:200]); g.screenshot(path=out+'_fail.png'); return
        steps(g,out); b.close()
