"""Exercise the integrated YENDLE through the public catalogue and both maps."""
import io
import os
import re
from pathlib import Path
from urllib.parse import parse_qs, urlsplit
import unittest

from PIL import Image

from browser_support import BrowserGame, expect
from yendle_integration import daily_route


class Yendle(BrowserGame):
    def capture(self, state):
        directory = os.environ.get("QA_INTERIORES")
        if directory:
            dest = Path(directory) / self.size
            dest.mkdir(parents=True, exist_ok=True)
            self.p.evaluate("document.fonts.ready")
            if state.endswith("-pista"):
                self.loc("#status").scroll_into_view_if_needed()
            shot = self.p.screenshot(animations="disabled")
            Image.open(io.BytesIO(shot)).save(dest / f"yendle-{state}.webp", quality=86)

    def home(self):
        self.p.goto(self.url)
        self.loc('#cards a[href="games/yendle/"]').click()
        self.p.wait_for_url(self.url + "games/yendle/")
        expect(self.loc("#home-how-modal")).to_be_hidden()
        self.loc("#home-help-btn").click()
        expect(self.loc("#home-how-title")).to_be_visible()
        self.loc("#home-how-start").click()
        expect(self.loc("#home-how-modal")).to_be_hidden()

    def start(self, pack):
        self.home()
        self.loc(f'button[data-pack="{pack}"]').click()
        expect(self.loc("#home-region-label")).to_contain_text("CABA" if pack == "caba-barrios" else "GBA")
        sprites = self.loc("#sprite-field img")
        self.assertGreater(sprites.count(), 0)
        self.assertTrue(sprites.evaluate_all("""async images => {
            await Promise.all(images.map(i => i.decode()));
            return images.every(i => i.naturalWidth > 0 && new URL(i.src).origin === location.origin);
        }"""))
        cover = self.loc(".cover-art")
        expect(cover).to_be_visible()
        background = cover.evaluate("e=>getComputedStyle(e).backgroundImage")
        expected_art = "/assets/estampas/" + ("casas" if pack == "caba-barrios" else "ciudad") + ".webp"
        self.assertIn(expected_art, background)
        if pack == "caba-barrios":
            self.capture("entrada")
        self.loc("#daily-route-btn").click()
        self.p.wait_for_url(self.url + "games/yendle/yendle.html?**")
        expect(self.loc("#mapa svg path").first).to_be_attached()
        expect(self.loc("#mapa .barrio-path")).to_have_count(48 if pack == "caba-barrios" else 34)
        map_art = self.loc(".catalog-map-art")
        expect(map_art).to_be_visible()
        self.assertIn(expected_art, map_art.evaluate("e=>getComputedStyle(e).backgroundImage"))
        if self.loc("#tutorial-close-btn").is_visible():
            self.loc("#tutorial-close-btn").click()
        self.loc("#instructions-btn").click()
        expect(self.loc("#tutorial-modal")).to_be_visible()
        self.loc("#tutorial-close-btn").click()
        if self.size == "mobile":
            field = self.loc("#guess-input")
            self.assertTrue(field.evaluate("""element => {
                const box = element.getBoundingClientRect();
                return document.elementFromPoint(box.x + box.width/2, box.y + box.height/2) === element;
            }"""), "El centro del campo debe aceptar un toque sin desplazar la pantalla")
        route = daily_route(self.p)
        expect(self.loc("#info-partida")).to_have_text(route[0])
        expect(self.loc("#info-llegada")).to_have_text(route[-1])
        self.assertGreater(len(route), 2)
        return route

    def submit(self, name):
        self.loc("#guess-input").fill(name)
        self.loc("#guess-input").press("Enter")

    def back(self):
        self.p.get_by_role("link", name=re.compile("catálogo",re.I)).first.click()
        self.p.wait_for_url(self.url)
        expect(self.loc("#cards a")).to_have_count(13)

    def win(self, pack):
        route = self.start(pack)
        history = self.loc("#guesses-history .history-item")
        self.submit(route[0])
        expect(history).to_have_count(0)
        self.submit("Lugar inexistente")
        expect(history).to_have_count(1)
        self.loc("#silhouette-btn").click()
        expect(self.loc("#mapa .is-silhouette")).to_have_count(1)
        self.loc("#silhouette-btn").click()
        expect(self.loc("#status")).to_contain_text("ya fue usada")
        self.loc("#hint-btn").click()
        expect(self.loc("#status")).to_have_attribute("data-tone", "hint")
        expect(self.loc("#status")).to_contain_text("(2/3)")
        self.capture(pack + "-pista")
        self.loc("#hint-btn").click()
        expect(self.loc("#status")).to_contain_text("(3/3)")
        self.loc("#hint-btn").click()
        expect(self.loc("#status")).to_contain_text("No quedan pistas")
        interior = list(reversed(route[1:-1]))
        self.submit(interior[0])
        if len(interior) > 1:
            self.p.reload()
            expect(history).to_have_count(2)
            self.loc("#hint-btn").click()
            expect(self.loc("#status")).to_contain_text("No quedan pistas")
            self.submit(interior[0])
            expect(history).to_have_count(2)
        for label in interior[1:]:
            self.submit(label)
        expect(self.loc("#endgame-title")).to_have_text("Ruta diaria completada")
        expect(self.loc("#status")).to_have_attribute("data-tone", "success")
        self.loc("#share-result-btn").scroll_into_view_if_needed()
        expect(self.loc("#share-result-btn")).to_be_in_viewport()
        self.capture(pack + "-victoria")
        self.loc("#share-result-btn").click()
        shared = self.p.evaluate("navigator.clipboard.readText()")
        self.assertIn("YENDLE", shared.upper())
        result_link = urlsplit(shared.splitlines()[-1])
        self.assertEqual(result_link.path, urlsplit(self.p.url).path)
        self.assertEqual(parse_qs(result_link.query).get("p"), [pack])
        self.assertEqual(parse_qs(result_link.query).get("daily"), ["1"])
        visitor = self.browser.new_context()
        try:
            page = visitor.new_page()
            page.clock.set_fixed_time("2026-12-01T15:00:00Z")
            page.goto(result_link.geturl())
            expect(page.locator("#info-partida")).to_have_text(route[0])
            expect(page.locator("#info-llegada")).to_have_text(route[-1])
        finally:
            visitor.close()
        for label in interior:
            self.assertNotIn(label.casefold(), shared.casefold())
        self.loc("#stats-btn").click()
        expect(self.loc("#stat-played")).to_have_text("1")
        expect(self.loc("#stat-wins")).to_have_text("1 (100%)")
        self.loc("#stats-close-btn").click()
        self.p.reload()
        expect(self.loc("#endgame-title")).to_have_text("Ruta diaria completada")
        expect(self.loc("#status")).not_to_contain_text("Cargando")
        self.back()

    def test_caba_route(self):
        self.win("caba-barrios")

    def test_gba_route(self):
        self.win("gba-partidos")

    def test_giveup_and_return(self):
        self.start("gba-partidos")
        self.p.once("dialog",lambda dialog: dialog.accept())
        self.loc("#giveup-btn").click()
        expect(self.loc("#endgame-title")).to_have_text("Ruta revelada")
        self.p.reload()
        expect(self.loc("#endgame-title")).to_have_text("Ruta revelada")
        expect(self.loc("#status")).not_to_contain_text("Cargando")
        self.loc("#stats-btn").click()
        expect(self.loc("#stat-played")).to_have_text("1")
        expect(self.loc("#stat-wins")).to_have_text("0 (0%)")
        self.loc("#stats-close-btn").click()
        self.back()


if __name__ == "__main__":
    unittest.main(verbosity=2)
