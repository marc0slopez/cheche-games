"""Browser acceptance tests. See docs/qa/acceptance.md for setup."""
import functools
import http.server
import os
import re
from pathlib import Path
import threading
import unittest

from playwright.sync_api import expect, sync_playwright


ROOT = Path(os.environ.get("QA_ROOT", Path(__file__).resolve().parents[1])).resolve()
EVIDENCE = os.environ.get("QA_SCREENSHOTS")
VIEWPORTS = {"desktop": (1366, 900), "mobile": (360, 800)}


class SilentHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


class BrowserGame(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        handler = functools.partial(SilentHandler, directory=ROOT.parent)
        cls.http = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
        threading.Thread(target=cls.http.serve_forever, daemon=True).start()
        cls.url = f"http://127.0.0.1:{cls.http.server_port}/{ROOT.name}/"
        cls.pw = sync_playwright().start()
        cls.browser = cls.pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
        print("Chromium", cls.browser.version, flush=True)

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.pw.stop()
        cls.http.shutdown()
        cls.http.server_close()

    def setUp(self):
        size = os.getenv("QA_VIEWPORT", "desktop")
        self.size = size
        w, h = VIEWPORTS[size]
        self.context = self.browser.new_context(
            viewport={"width": w, "height": h}, is_mobile=size == "mobile",
            has_touch=size == "mobile", locale="es-AR", timezone_id="America/Argentina/Buenos_Aires",
            permissions=["clipboard-read", "clipboard-write"],
        )
        self.addCleanup(self.context.close)
        self.errors = []
        self.p = self.context.new_page()
        self.p.set_default_timeout(4000)
        self.p.on("pageerror", lambda err: self.errors.append(str(err)))
        self.p.on("console", lambda m: self.errors.append(m.text) if m.type == "error" else None)
        self.p.on("response", lambda r: self.errors.append(f"{r.status} {r.url}") if r.status >= 400 else None)
        self.p.on("requestfailed", lambda r: self.errors.append(f"{r.failure} {r.url}") if r.failure != "net::ERR_ABORTED" else None)
        self.p.on("request", lambda r: self.errors.append(f"External asset: {r.url}") if r.url.startswith("http") and not r.url.startswith(self.url.rsplit("/", 2)[0] + "/") else None)
        self.p.clock.set_fixed_time("2026-12-01T15:00:00Z")
        self.loc = self.p.locator

    def tearDown(self):
        self.assertFalse(self.errors, self.errors)

    def screenshot(self, game, state):
        if EVIDENCE:
            target = Path(EVIDENCE)
            target.mkdir(parents=True, exist_ok=True)
            self.p.screenshot(path=target / f"{game}-{self.size}-{state}.png", full_page=True)

    def open_game(self, slug):
        self.p.goto(self.url + f"games/{slug}/")
        expect(self.p.get_by_role("heading", name=re.compile("^" + re.escape(slug) + "$", re.I))).to_be_visible()
        self.assertIn(slug, self.p.title().lower())
        self.assertTrue(self.p.evaluate("document.documentElement.scrollWidth <= innerWidth"))

    def check_share(self, name, spoilers):
        self.loc("#share").click()
        content = self.p.evaluate("navigator.clipboard.readText()")
        self.assertIn(name, content)
        for word in spoilers:
            self.assertNotIn(word, content)

    def guess(self, name):
        self.loc("#guess").fill(name)
        self.loc("#guess").press("Enter")
