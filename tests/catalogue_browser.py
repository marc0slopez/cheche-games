"""Run all canonical links and bookmarks with the portal mounted under a subdirectory."""
import unittest
from playwright.sync_api import expect
from browser_support import BrowserGame


class Catalogue(BrowserGame):
    def test_entries_and_bookmarks(self):
        games = {
            "siluetas": "argentle", "conexiones": "conexiones",
            "bandera": "banderale", "historia": "historiarg",
            "departamentos": "localidarg", "provincia": "provinciale",
            "cine": "cinearg", "trivia": "trivia", "angulo": "angulito",
            "grilla": "grilla", "geo": "geoarg", "dibujo": "dibujarg",
        }
        self.p.goto(self.url)
        cards = self.loc("#cards a")
        expect(cards).to_have_count(13)
        self.p.wait_for_function("Array.from(document.querySelectorAll('#cards use')).every(icon => icon.getBBox().width > 0)")
        self.screenshot("portal", "catalogo")
        destinations = cards.evaluate_all("(cards) => cards.map(card => card.href)")
        self.assertEqual(len(set(destinations)), 13)
        self.assertIn("https://marc0slopez.github.io/YENDLE/web/", destinations)
        for previous, slug in games.items():
            with self.subTest(slug=slug):
                target = self.url + f"games/{slug}/"
                self.loc(f'#cards a[href="games/{slug}/"]').click()
                self.p.wait_for_url(target)
                expect(self.loc("h1").first).to_be_visible()
                self.assertTrue(self.p.evaluate("document.documentElement.scrollWidth <= innerWidth"))
                self.p.goto(self.url + "?g=" + previous)
                self.p.wait_for_url(target)
                expect(self.loc("h1").first).to_be_visible()
                self.p.goto(self.url)
        self.loc("#theme").click()
        expect(self.loc("#theme")).to_have_attribute("aria-pressed", "true")
        self.p.goto(self.url + "?g=desconocido")
        expect(cards).to_have_count(13)


if __name__ == "__main__":
    unittest.main(verbosity=2)
