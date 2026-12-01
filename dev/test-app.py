# test-app.py — end-to-end test of Pantry Phantom in headless Chrome via CDP.
# Run: PYTHONPATH=$HOME/.local/lib/python3.12/site-packages python3 dev/test-app.py
# (the Python playwright module lives in ~/.local/lib/python3.12/site-packages, outside the default sys.path)
# Chrome is launched manually (headless + CDP) because Playwright's default launch flags
# trigger SIGTRAP on this VM (found 18 Nov 2026, still true).
# The Chrome profile + Chrome log use /tmp (ephemeral, not project files).
import sys, time, threading, http.server, functools, subprocess, os, signal
from playwright.sync_api import sync_playwright

ROOT = "/home/hatch/workspace/prize-runs/kiroween-pantry-phantom"
BASE = "http://127.0.0.1:8321/"
OUT = f"{ROOT}/shots"
CHROME = "/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome"

os.makedirs(OUT, exist_ok=True)
_handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
_srv = http.server.ThreadingHTTPServer(("127.0.0.1", 8321), _handler)
threading.Thread(target=_srv.serve_forever, daemon=True).start()

import urllib.request, json
_prof = "/tmp/pp-chrome-profile"
subprocess.run(["rm", "-rf", _prof])
_log = open("/tmp/pp-chrome.log", "w")
chrome = subprocess.Popen([CHROME, "--headless=new", "--no-sandbox", "--disable-gpu",
    "--remote-debugging-port=9222", f"--user-data-dir={_prof}",
    "--window-size=1280,900", "--hide-scrollbars", "--mute-audio", "about:blank"],
    stdout=_log, stderr=subprocess.STDOUT)
for _ in range(40):
    try:
        urllib.request.urlopen("http://127.0.0.1:9222/json/version", timeout=2)
        break
    except Exception:
        time.sleep(0.5)
else:
    print("CHROME CDP NEVER CAME UP"); print(open("/tmp/pp-chrome.log").read()[-2000:])
    raise SystemExit(1)

errors = []
checks = []
def check(cond, msg):
    checks.append((cond, msg))
    print(f"{'PASS' if cond else 'FAIL'}  {msg}")

try:
    with sync_playwright() as p:
        b = p.chromium.connect_over_cdp("http://127.0.0.1:9222")
        ctx = b.contexts[0] if b.contexts else b.new_context(viewport={"width": 1280, "height": 900})
        pg = ctx.pages[0] if ctx.pages else ctx.new_page()
        pg.set_viewport_size({"width": 1280, "height": 900})
        pg.on("console", lambda m: errors.append(f"console.{m.type}: {m.text}") if m.type == "error" else None)
        pg.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
        pg.goto(BASE, wait_until="networkidle")
        time.sleep(1)
        pg.screenshot(path=f"{OUT}/01-hero-empty.png")
        check(pg.locator(".card").count() == 26, f"empty pantry: 26 recipe cards ({pg.locator('.card').count()})")
        check("26 recipes found" in pg.locator("#result-count").inner_text(), "empty pantry: '26 recipes found'")

        # Demo pantry -> Nasi Goreng 100% on top, 6 recipes at 100%
        pg.click("#demo-pantry")
        time.sleep(0.6)
        print("pantry count:", pg.locator("#pantry-count").inner_text())
        print("cookable line:", pg.locator("#cookable-count").inner_text())
        print("result count:", pg.locator("#result-count").inner_text())
        check("6 recipes fully cookable" in pg.locator("#cookable-count").inner_text(), "demo pantry: 6 recipes at 100%")
        first = pg.locator(".card").first.locator("h3").inner_text()
        first_pct = pg.locator(".card").first.locator(".match").inner_text()
        print("first card:", first, first_pct)
        check("100% match" in first_pct, f"first card 100% ({first} {first_pct})")
        pg.screenshot(path=f"{OUT}/02-demo-pantry.png")

        # Open a recipe that is NOT 100% -> modal + add to shopping list
        pg.evaluate("""() => {
          const cards = [...document.querySelectorAll('.card')];
          const c = cards.find(x => !x.querySelector('.match').textContent.includes('100%'));
          (c || cards[0]).click();
        }""")
        time.sleep(0.5)
        print("modal title:", pg.locator("#modal-title").inner_text())
        print("modal match:", pg.locator("#modal-match").inner_text())
        check(pg.locator("#modal").get_attribute("aria-hidden") == "false", "modal opens")
        check(pg.locator("#share-recipe").count() == 1, "Share recipe button present")
        pg.screenshot(path=f"{OUT}/03-recipe-modal.png")
        pg.click("#add-missing")
        time.sleep(0.4)
        print("shopping count:", pg.locator("#shopping-count").inner_text())
        check(int(pg.locator("#shopping-count").inner_text()) > 0, "shopping list grows")
        pg.click("#modal-close")
        time.sleep(0.3)

        # Vegetarian filter only
        pg.check("#veg-only")
        time.sleep(0.4)
        veg_count = pg.locator("#result-count").inner_text()
        print("vegetarian result:", veg_count)
        check(veg_count == "9 recipes found", f"vegetarian filter: 9 recipes ({veg_count})")
        pg.uncheck("#veg-only")

        # Under 30 minutes filter
        pg.check("#under30")
        time.sleep(0.4)
        u30 = pg.locator("#result-count").inner_text()
        print("under30 result:", u30)
        check(u30 == "10 recipes found", f"<30 min filter: 10 recipes ({u30})")
        pg.uncheck("#under30")

        # Search "rendang"
        pg.fill("#search", "rendang")
        time.sleep(0.4)
        print("search rendang:", pg.locator("#result-count").inner_text())
        check(pg.locator("#result-count").inner_text() == "1 recipe found", "search rendang: 1 recipe")
        pg.fill("#search", "")

        # Cook tonight -> opens a 100% recipe (Nasi Goreng)
        pg.click("#cook-tonight")
        time.sleep(0.5)
        tonight = pg.locator("#modal-title").inner_text()
        print("cook tonight:", tonight)
        check(tonight == "Nasi Goreng", f"cook tonight opens Nasi Goreng ({tonight})")
        pg.screenshot(path=f"{OUT}/04-cook-tonight.png")
        pg.click("#modal-close")

        # Favorite: mark the first card, filter favorites only
        pg.locator(".card").first.locator(".fav").click()
        time.sleep(0.3)
        pg.check("#favs-only")
        time.sleep(0.4)
        check(pg.locator("#result-count").inner_text() == "1 recipe found", "favorites filter: 1 recipe")
        pg.screenshot(path=f"{OUT}/05-favorites.png")
        pg.uncheck("#favs-only")

        # Summon a recipe (random, >=60% if any)
        pg.click("#summon")
        time.sleep(0.5)
        print("summon modal:", pg.locator("#modal-title").inner_text())
        check(pg.locator("#modal").get_attribute("aria-hidden") == "false", "summon opens the modal")
        pg.click("#modal-close")

        # Full page + phone view (disable smooth scroll first so the
        # phone screenshot is not caught mid-scroll-animation)
        pg.evaluate("window.scrollTo(0, document.body.scrollHeight)")
        time.sleep(0.5)
        pg.screenshot(path=f"{OUT}/06-full-page.png", full_page=True)
        pg.evaluate("() => { document.documentElement.style.scrollBehavior = 'auto'; }")
        pg.set_viewport_size({"width": 390, "height": 844})
        time.sleep(1.2)
        pg.evaluate("window.scrollTo(0, 0)")
        time.sleep(0.8)
        pg.screenshot(path=f"{OUT}/07-mobile.png")
        check(pg.locator("h1").is_visible(), "390px phone: hero renders")
        b.close()
finally:
    chrome.terminate()

failed = [m for c, m in checks if not c]
print("JS errors:", errors if errors else "NONE")
print(f"Checks: {len(checks) - len(failed)}/{len(checks)} passed")
if failed or errors:
    print("FAILED:", failed, errors)
    raise SystemExit(1)
print("ALL BROWSER TESTS PASSED.")
