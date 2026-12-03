# Headless smoke test: every page at desktop and mobile width, zero console errors, screenshots.
# Usage: python3 tests/smoke.py http://127.0.0.1:8080 /out/dir [paths...]
import sys
from playwright.sync_api import sync_playwright
base, out = sys.argv[1], sys.argv[2]
paths = sys.argv[3:] or ['/']
bad = 0
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for name, vp in [('desktop', {'width': 1280, 'height': 900}), ('tablet', {'width': 820, 'height': 1180}), ('mobile', {'width': 390, 'height': 844}), ('small', {'width': 320, 'height': 640})]:
        ctx = b.new_context(reduced_motion='reduce', viewport=vp, device_scale_factor=1, is_mobile=name in ('mobile', 'small'), has_touch=name in ('mobile', 'small', 'tablet'))
        for path in paths:
            pg = ctx.new_page(); errs = []
            pg.on('console', lambda m: errs.append(m.text) if m.type in ('error', 'warning') else None)
            pg.on('pageerror', lambda e: errs.append(str(e)))
            r = pg.goto(base + path, wait_until='networkidle')
            pg.wait_for_timeout(400)
            over = pg.evaluate('document.documentElement.scrollWidth > window.innerWidth + 1')
            slug = path.strip('/').replace('/', '_') or 'home'
            pg.screenshot(path=f'{out}/{slug}-{name}.png', full_page=True)
            ok = r.status == 200 and not errs and not over
            bad += not ok
            print(('OK  ' if ok else 'FAIL'), name, path, r.status, 'overflow' if over else '', errs[:3])
            pg.close()
        ctx.close()
    b.close()
sys.exit(1 if bad else 0)
