"""Verify one distinct local illustration inside each of the twelve Cheche games."""
import io
import os
from pathlib import Path
import unittest

from PIL import Image

from browser_support import BrowserGame, expect
from redesign_capture import ACTIONS


SURFACES = {
    "argentle": ".map-frame", "conexiones": ".word-tray",
    "banderale": ".flag-stage", "historiarg": ".archive", "cinearg": ".symbols",
    "localidarg": ".atlas-map", "trivia": ".quiz-stage", "grilla": ".axis-corner",
    "geoarg": ".province-card", "provinciale": ".clue",
    "dibujarg": ".drawing-frame", "angulito": ".protractor",
}


class Interiors(BrowserGame):
    def test_playable_illustrations(self):
        sources = set()
        directory = os.getenv("QA_INTERIORES")
        for slug, selector in ACTIONS.items():
            if slug == "portal":
                continue
            with self.subTest(slug=slug):
                self.p.goto(self.url + f"games/{slug}/")
                expect(self.loc(selector).first).to_be_visible()
                art = self.loc(".lamina-juego img.lamina-estampa")
                expect(art).to_have_count(1)
                expect(art).to_be_visible()
                source = art.evaluate("""async image => {
                    await image.decode();
                    return {src:image.currentSrc, w:image.naturalWidth, h:image.naturalHeight};
                }""")
                self.assertTrue(source["src"].startswith(self.url))
                self.assertGreater(min(source["w"], source["h"]), 0)
                sources.add(source["src"])
                if self.size == "desktop":
                    mural = self.p.evaluate("getComputedStyle(document.body,'::before').backgroundImage")
                    self.assertIn(source["src"], mural)
                surface = self.loc(SURFACES[slug]).first
                expect(surface).to_be_visible()
                background = surface.evaluate("e=>getComputedStyle(e).backgroundImage")
                self.assertIn(source["src"], background)
                viewport = self.p.viewport_size
                box = art.bounding_box()
                self.assertLess(box["y"], viewport["height"])
                self.assertGreater(box["width"], 48)
                self.assertGreater(box["height"], 48)
                self.assertLessEqual(self.p.evaluate("document.documentElement.scrollWidth"), viewport["width"])
                if directory:
                    dest = Path(directory) / self.size
                    dest.mkdir(parents=True, exist_ok=True)
                    self.p.evaluate("document.fonts.ready")
                    shot = self.p.screenshot(animations="disabled")
                    Image.open(io.BytesIO(shot)).save(dest / f"{slug}.webp",quality=86)
        self.assertEqual(len(sources), 12)


if __name__ == "__main__":
    unittest.main(verbosity=2)
