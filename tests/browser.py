"""Browser acceptance tests. See docs/qa/acceptance.md for setup."""
import functools
import http.server
import os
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


class Acceptance(unittest.TestCase):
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
        expect(self.p.get_by_role("heading", name=slug.capitalize(), exact=True)).to_be_visible()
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

    def test_portal_and_legacy_links(self):
        self.p.goto(self.url)
        yendle = self.p.get_by_role("link", name="YENDLE", exact=False)
        expect(yendle).to_have_attribute("href", "https://marc0slopez.github.io/YENDLE/web/")
        for slug, old in [("argentle", "siluetas"), ("conexiones", "conexiones")]:
            self.p.get_by_role("link", name=slug, exact=False).click()
            self.p.wait_for_url(f"**/games/{slug}/")
            self.loc("header a").first.click()
            self.p.wait_for_url(self.url)
            self.p.goto(self.url + "?g=" + old)
            self.p.wait_for_url(f"**/games/{slug}/")
            self.p.goto(self.url)

    def test_argentle_win_resume_practice(self):
        self.open_game("argentle")
        self.loc("#help").click()
        expect(self.loc("#rules")).to_have_attribute("open", "")
        self.loc("#help").click()
        self.guess("Inventada")
        expect(self.loc("#message")).to_contain_text("válida")
        self.guess("caba")
        first_row = self.loc("#rows .row").first
        expect(first_row).to_contain_text("Ciudad Autónoma de Buenos Aires")
        expect(first_row).to_contain_text("km")
        expect(first_row).to_contain_text("%")
        self.guess("caba")
        expect(self.loc("#message")).to_contain_text("probaste")
        self.p.reload()
        expect(first_row).to_contain_text("Ciudad Autónoma de Buenos Aires")
        self.screenshot("argentle", "intento")
        self.guess("cordoba")
        expect(self.loc("#answer")).to_have_text("Córdoba")
        expect(self.loc("#guess")).to_be_disabled()
        expect(self.loc("#rows .row").nth(1)).to_contain_text("100%")
        self.loc("#capital").get_by_role("button", name="Córdoba", exact=True).click()
        self.p.reload()
        expect(self.loc("#capital")).to_contain_text("Correct")
        self.check_share("Argentle", ["Córdoba", "Ciudad Autónoma"])
        self.screenshot("argentle", "victoria")
        stats = self.loc("#stats").inner_text()
        path = self.loc("#map path").get_attribute("d")
        self.loc("#again").click()
        self.assertNotEqual(self.loc("#map path").get_attribute("d"), path)
        practice_answer = self.p.evaluate("""async () => {
          const {silhouettes} = await import('./silhouettes.js');
          const path = document.querySelector('#map path').getAttribute('d');
          return Object.keys(silhouettes).find(name => silhouettes[name] === path);
        }""")
        self.guess(practice_answer)
        expect(self.loc('#end')).to_be_visible()
        self.check_share("Práctica", [practice_answer])
        self.loc("#daily").click()
        expect(self.loc("#guess")).to_be_disabled()
        self.assertEqual(self.loc("#stats").inner_text(), stats)

    def test_argentle_loss(self):
        self.open_game("argentle")
        for province in ["Buenos Aires", "Chaco", "Salta", "Formosa", "Jujuy", "La Pampa"]:
            self.guess(province)
        expect(self.loc("#answer")).to_have_text("Córdoba")
        expect(self.loc("#submit")).to_be_disabled()
        self.p.reload()
        expect(self.loc("#end")).to_be_visible()
        self.screenshot("argentle", "derrota")
        self.check_share("X/6", ["Córdoba"])

    def test_all_24_silhouettes_render(self):
        self.open_game("argentle")
        shapes = set()
        for day in range(1, 25):
            self.p.clock.set_fixed_time(f"2026-12-{day:02}T15:00:00Z")
            self.p.reload()
            path = self.loc("#map svg path")
            expect(path).to_be_visible()
            x, y, w, h = path.evaluate("p=>{const b=p.getBBox();return [b.x,b.y,b.width,b.height]}")
            self.assertGreaterEqual(min(x,y), 0)
            self.assertTrue(w > 10 and h > 10 and x+w <= 320.1 and y+h <= 240.1)
            shapes.add(path.get_attribute("d"))
        self.assertEqual(len(shapes), 24)

    def test_day_change_and_recover_saved_games(self):
        for slug, key in [('argentle', 'argentle:v2:'), ('conexiones', 'conexiones:v3:')]:
            self.p.clock.set_fixed_time("2026-12-02T02:59:55Z")
            self.open_game(slug)
            self.p.evaluate("(key) => localStorage.setItem(key, JSON.stringify({guesses: 42, history: {}, order: null}))", key + '2026-12-01')
            self.p.reload()
            expect(self.loc("#date")).to_have_text("2026-12-01")
            if slug == 'argentle':
                expect(self.loc('#guess')).to_be_enabled()
                self.guess('caba')
            else:
                expect(self.loc('#board button')).to_have_count(16)
                self.play_group(self.board()[0][1:])
            self.p.clock.set_fixed_time("2026-12-02T03:00:01Z")
            expect(self.loc("#date")).to_have_text("2026-12-02")
            if slug == 'argentle':
                expect(self.loc('#rows .row').first).to_contain_text('#1')
            else:
                expect(self.loc('#board button')).to_have_count(16)

    def board(self):
        words = set(self.loc("#board button").all_text_contents())
        published = self.p.evaluate("async()=> (await import('./engine.mjs')).boards")
        return next(b for b in published if {w for group in b for w in group[1:]} == words)

    def select(self, words):
        for w in words:
            self.loc("#board").get_by_role("button", name=w, exact=True).click()

    def play_group(self, words):
        self.select(words)
        self.loc("#submit").click()

    def test_conexiones_win_and_stats(self):
        self.open_game("conexiones")
        board = self.board()
        expect(self.loc("#board button")).to_have_count(16)
        self.p.get_by_text("Cómo jugar", exact=True).focus()
        self.p.get_by_text("Cómo jugar", exact=True).press("Enter")
        expect(self.loc("details").first).to_have_attribute("open", "")
        self.p.get_by_text("Cómo jugar", exact=True).press("Enter")
        self.loc("#board button").first.focus()
        self.loc("#board button").first.press("Space")
        expect(self.loc("#board [aria-pressed=true]")).to_have_count(1)
        self.loc("#clear").click()
        self.select(board[0][1:])
        self.select([board[1][1]])
        expect(self.loc("#board [aria-pressed=true]")).to_have_count(4)
        self.loc("#clear").click()
        expect(self.loc("#submit")).to_be_disabled()
        near = board[0][1:4] + [board[1][1]]
        self.play_group(near)
        expect(self.loc("#status")).to_contain_text("una")
        lives = self.loc("#lives").inner_text()
        self.play_group(near[::-1])
        expect(self.loc("#status")).to_contain_text("probaste")
        expect(self.loc("#lives")).to_have_text(lives)
        self.loc("#shuffle").click()
        order = self.loc("#board button").all_text_contents()
        self.p.reload()
        self.assertEqual(self.loc("#board button").all_text_contents(), order)
        self.play_group(board[0][1:])
        expect(self.loc("#board button")).to_have_count(12)
        self.screenshot("conexiones", "grupo")
        self.loc("#practice").click()
        practice = self.board()
        self.assertNotEqual(practice, board)
        for group in practice:
            self.play_group(group[1:])
        self.check_share("Práctica", [w for g in practice for w in g])
        expect(self.loc("#stats")).to_contain_text("Victorias: 0")
        self.loc("#daily").click()
        expect(self.loc("#board button")).to_have_count(12)
        expect(self.loc("#lives")).to_have_text(lives)
        for group in board[1:]:
            self.play_group(group[1:])
        expect(self.loc("#solved .group")).to_have_count(4)
        expect(self.loc("#submit")).to_be_disabled()
        self.check_share("4/4", [w for g in board for w in g])
        self.screenshot("conexiones", "victoria")
        self.p.clock.set_fixed_time("2026-12-02T15:00:00Z")
        self.p.reload()
        for group in self.board():
            self.play_group(group[1:])
        expect(self.loc("#stats")).to_have_text("Desafíos diarios: 2 · Victorias: 2")

    def test_new_editorial_boards(self):
        challenges = []
        for day in (2, 3):
            self.p.clock.set_fixed_time(f"2026-12-{day:02}T15:00:00Z")
            self.open_game('conexiones')
            board = self.board()
            challenges.append(board)
            for group in board:
                self.play_group(group[1:])
            expect(self.loc('#solved .group')).to_have_count(4)
            expect(self.loc('#status')).to_contain_text('todos los grupos')
        self.assertNotEqual(*challenges)

    def test_conexiones_loss(self):
        self.open_game("conexiones")
        board = self.board()
        for column in range(1, 5):
            self.play_group([g[column] for g in board])
        self.p.reload()
        expect(self.loc("#solved .group")).to_have_count(4)
        expect(self.loc("#end")).to_be_visible()
        expect(self.loc("#board button")).to_have_count(0)
        self.screenshot("conexiones", "derrota")
        self.check_share("0/4", [w for g in board for w in g])


if __name__ == "__main__":
    unittest.main(verbosity=2)
