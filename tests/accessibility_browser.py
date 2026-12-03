"""Check initial game screens using a locally supplied axe-core bundle."""
import os
from pathlib import Path
import unittest

from browser_support import BrowserGame, expect


class Accessibility(BrowserGame):
    def test_initial_screens(self):
        axe = Path(os.environ['AXE_BUNDLE'])
        self.assertTrue(axe.is_file(), str(axe))
        self.p.goto(self.url)
        cards = self.loc('#cards a')
        expect(cards).to_have_count(13)
        destinations = cards.evaluate_all("items=>items.map(a=>a.href)")
        local = [url for url in destinations if url.startswith(self.url)]
        self.assertEqual(len(local), 13)
        screens = [('portada clara',self.url),('portada oscura',self.url)]
        screens.extend((url.removesuffix('/').split('/')[-1],url) for url in local)
        yendle = self.url + "games/yendle/"
        screens.extend((("YENDLE con ayuda", yendle),
                        ("YENDLE partida", yendle + "yendle.html?p=caba-barrios&daily=1")))
        for label, url in screens:
            with self.subTest(screen=label):
                self.p.goto(url)
                if label == "YENDLE partida":
                    expect(self.loc("#mapa .barrio-path").first).to_be_attached()
                    if self.loc("#tutorial-close-btn").is_visible():
                        self.loc("#tutorial-close-btn").click()
                else:
                    expect(self.loc("h1").first).to_be_visible()
                if label == "YENDLE con ayuda":
                    self.loc("#home-help-btn").click()
                    expect(self.loc("#home-how-modal")).to_be_visible()
                elif label == "yendle":
                    expect(self.loc("#home-how-modal")).to_be_hidden()
                if label == 'portada oscura':
                    self.loc('#theme').click()
                self.p.add_script_tag(path=axe)
                failed = self.p.evaluate("""async () => {
                  const {violations} = await axe.run(document, {
                    runOnly: {type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}
                  });
                  return violations.map(v=>[v.id,v.impact,v.nodes.map(n=>n.target)]);
                }""")
                self.assertFalse(failed, failed)


if __name__ == '__main__':
    unittest.main(verbosity=2)
