#!/usr/bin/env python3
"""python3 tools/images.py : vignettes des pages d'exemple (assets/img) et og.png. A relancer si le document change."""
import subprocess,os,glob,base64,threading,functools,http.server,sys
from PIL import Image
from playwright.sync_api import sync_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));T='/tmp/ppe-img';os.makedirs(T,exist_ok=True)
JS=r'''import {charger} from '%s/tools/charger.mjs';import fs from 'node:fs';
const x=charger('kit/pdf.js','assets/data-sites.js','assets/data-regles.js','assets/data-ops.js','assets/data-proto.js','assets/moteur.js','assets/lettres.js','assets/plan.js','assets/doc.js','assets/doc-proto.js','assets/exemples.js');
for(const k of ['plan','proto']){const d=x.PP.doc(JSON.parse(JSON.stringify(x.PP.EXEMPLE[k])),null);fs.writeFileSync('%s/'+k+'.pdf',await d.bytes());console.log(k,d.pages.length)}'''%(R,T)
open(T+'/e.mjs','w').write(JS);subprocess.run(['node',T+'/e.mjs'],check=True)
for k,ps in (('plan',(1,5,6,14,15,18)),('proto',(1,4,11))):
    for p in ps:
        subprocess.run(['pdftoppm','-r','72','-scale-to-x','596','-scale-to-y','842','-f',str(p),'-l',str(p),'-png',f'{T}/{k}.pdf',f'{T}/{k}-{p}'],check=True)
        f=sorted(glob.glob(f'{T}/{k}-{p}-*.png'))[0];Image.open(f).convert('RGB').save(f'{R}/assets/img/{k}-{p}.webp',quality=84,method=6)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=R));threading.Thread(target=srv.serve_forever,daemon=True).start()
if os.path.exists(R+'/tools/og.html'):
    with sync_playwright() as p:
        b=p.chromium.launch();t=b.new_page(viewport=dict(width=1200,height=630));t.goto(f'http://127.0.0.1:{srv.server_port}/tools/og.html');t.wait_for_timeout(500);t.screenshot(path=R+'/og.png');b.close()
