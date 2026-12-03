"""Run all canonical links and bookmarks with the portal mounted under a subdirectory."""
import unittest
from playwright.sync_api import expect
from browser_support import BrowserGame


class Catalogue(BrowserGame):
    def test_entries_and_bookmarks(self):
        games = {
            "rutas": "yendle", "siluetas": "argentle", "conexiones": "conexiones",
            "bandera": "banderale", "historia": "historiarg",
            "departamentos": "localidarg", "provincia": "provinciale",
            "cine": "cinearg", "trivia": "trivia", "angulo": "angulito",
            "grilla": "grilla", "geo": "geoarg", "dibujo": "dibujarg",
        }
        self.p.goto(self.url)
        cards = self.loc("#cards a")
        expect(cards).to_have_count(13)
        expect(self.loc("#cards .art img")).to_have_count(13)
        self.p.wait_for_function("""() => [...document.querySelectorAll('#cards .art img')]
                                  .every(image => image.complete && image.naturalWidth > 0)""")
        sources = self.loc("#cards .art img").evaluate_all("images=>images.map(i=>i.currentSrc)")
        self.assertEqual(len(set(sources)), 13)
        self.p.evaluate("document.fonts.ready")
        complete = cards.evaluate_all("cards=>cards.filter(c=>c.getBoundingClientRect().bottom<=innerHeight).length")
        self.assertGreaterEqual(complete, 4 if self.size == "mobile" else 8)
        self.screenshot("portal", "catalogo")
        self.check_large_text()
        destinations = cards.evaluate_all("(cards) => cards.map(card => card.href)")
        self.assertEqual(len(set(destinations)), 13)
        self.assertTrue(all(link.startswith(self.url + "games/") for link in destinations))
        for previous, slug in games.items():
            with self.subTest(slug=slug):
                target = self.url + f"games/{slug}/"
                self.loc(f'#cards a[href="games/{slug}/"]').click()
                self.p.wait_for_url(target)
                expect(self.loc("h1").first).to_be_visible()
                self.assertTrue(self.p.evaluate("document.documentElement.scrollWidth <= innerWidth"))
                self.check_large_text()
                self.p.goto(self.url + "?g=" + previous)
                self.p.wait_for_url(target)
                expect(self.loc("h1").first).to_be_visible()
                self.p.goto(self.url)
        self.loc("#theme").click()
        expect(self.loc("#theme")).to_have_attribute("aria-pressed", "true")
        self.p.goto(self.url + "?g=desconocido")
        expect(cards).to_have_count(13)

    def check_large_text(self):
        if self.size == "mobile":
            style = self.p.add_style_tag(content="html {font-size:200% !important}")
            width = self.p.evaluate("document.documentElement.scrollWidth")
            self.assertLessEqual(width, self.p.viewport_size["width"], self.p.url)
            style.evaluate("style=>style.remove()")


if __name__ == "__main__":
    unittest.main(verbosity=2)
