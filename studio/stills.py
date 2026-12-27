# Posters of the glass figures, the match board fallback and social cards, all taken from the live scene.
# Run `node studio/serve.mjs` first, then: python studio/stills.py [figures|og], and rebuild after `figures`
import io, os, sys, time
from PIL import Image
from playwright.sync_api import sync_playwright
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); IMG = os.path.join(ROOT, 'studio', 'public', 'img'); WHAT = sys.argv[1] if len(sys.argv) > 1 else 'figures'
OG = "#hdr nav,#hdr .btn,#burger,.hero .acts,.pick{display:none!important}#hdr{background:none!important;border:0!important;box-shadow:none!important;backdrop-filter:none!important;top:18px!important}.hero-g{min-height:630px!important;padding-top:70px!important;grid-template-columns:1.12fr 1fr!important}h1{font-size:62px!important}.hero-p{font-size:23px!important}.logo{font-size:30px!important}"
shot = lambda g, q=None: Image.open(io.BytesIO(g.screenshot(clip=q) if q else g.screenshot())).convert('RGB')
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'])
    if WHAT == 'og':
        for path, out in (('', 'og.jpg'), ('kz/', 'og-kz.jpg'), ('en/', 'og-en.jpg')):
            g = b.new_page(viewport={'width': 1200, 'height': 630}, device_scale_factor=2); g.goto('http://localhost:5240/' + path); g.add_style_tag(content=OG); g.wait_for_selector('html.gl'); time.sleep(3)
            shot(g).resize((1200, 630), Image.LANCZOS).save(os.path.join(ROOT, out), quality=88, optimize=True); g.close()
    else:
        g = b.new_page(viewport={'width': 1440, 'height': 1000}, device_scale_factor=2); g.goto('http://localhost:5240/'); g.add_style_tag(content='#hdr,.pick{display:none!important}'); g.wait_for_selector('html.gl'); time.sleep(3)
        for name, sel, size in [('fig-site', '#sites .fig', (760, 640)), ('fig-game', '#games .fig', (760, 640)), ('fig-ad', '#ads .fig', (760, 640)), ('fig-vr', '#vr .fig', (760, 640)), ('fig-talk', '#contact .fig', (760, 640)), ('match-board', '#matchStage', (900, 900))]:
            g.evaluate("s=>document.querySelector(s).scrollIntoView({block:'center',behavior:'instant'})", sel); time.sleep(2.2); q = g.locator(sel).bounding_box(); im = shot(g, q).resize(size, Image.LANCZOS)
            im.save(os.path.join(IMG, name + '.webp'), quality=82, method=6); print(name, os.path.getsize(os.path.join(IMG, name + '.webp')) >> 10, 'KB')
    b.close()
