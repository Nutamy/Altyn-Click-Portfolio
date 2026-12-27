# Social cards from the live hero. Run `node studio/serve.mjs` first, then: python studio/og.py
import io, os, time
from PIL import Image
from playwright.sync_api import sync_playwright
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
CSS = "#hdr nav,#hdr .btn,#burger,.hero .acts,.toss-out{display:none!important}#hdr::before{display:none}.hero-in{max-width:640px!important;padding-top:30px!important}h1{font-size:66px!important}.hero-p{font-size:23px!important}.logo{font-size:30px!important}"
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'])
    for path, out in (('', 'og.jpg'), ('kz/', 'og-kz.jpg'), ('en/', 'og-en.jpg')):
        g = b.new_page(viewport={'width': 1200, 'height': 630}, device_scale_factor=2); g.goto('http://localhost:5240/' + path); g.add_style_tag(content=CSS); g.wait_for_selector('html.gl'); time.sleep(1.6)
        Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((1200, 630), Image.LANCZOS).save(os.path.join(ROOT, out), quality=86, optimize=True); g.close()
    b.close()
