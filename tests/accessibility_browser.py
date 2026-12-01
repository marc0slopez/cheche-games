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
        self.assertEqual(len(local), 12)
        screens = [('portada clara',self.url),('portada oscura',self.url)]
        screens.extend((url.removesuffix('/').split('/')[-1],url) for url in local)
        for label, url in screens:
            with self.subTest(screen=label):
                self.p.goto(url)
                expect(self.loc('h1').first).to_be_visible()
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
