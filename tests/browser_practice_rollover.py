"""A saved practice round that becomes today's puzzle must not disclose the answer."""
import unittest
from playwright.sync_api import expect
from browser_support import BrowserGame


class PracticeDayChange(BrowserGame):
    def exercise(self, slug, catalogue, live):
        self.p.goto(self.url + f'games/{slug}/')
        expect(self.loc('#edition')).to_contain_text('Desafío')
        # Choose tomorrow's target via the regular practice control, then solve it.
        tomorrow = self.p.evaluate("""
          async file => {
            const {dailyItem,dayNumber} = await import('../cultura-compartida/engine.js');
            const items = await(await fetch(file)).json();
            const today = dailyItem(items,dayNumber('2026-12-01'));
            const tomorrow = dailyItem(items,dayNumber('2026-12-02'));
            const eligible = items.filter(item => item !== today);
            const index = eligible.indexOf(tomorrow);
            if(index < 0) throw Error('Fixture requires different daily answers');
            Math.random = () => (index + 0.5) / eligible.length;
            return tomorrow.name;
          }""", catalogue)
        self.loc('#practice').click()
        self.loc('#answer').fill(tomorrow)
        self.loc('#answer').press('Enter')
        expect(self.loc('#result strong')).to_have_text(tomorrow)
        self.p.clock.set_fixed_time('2026-12-02T15:00:00Z')
        if live:
            self.p.evaluate("window.dispatchEvent(new Event('focus'))")
        else:
            self.p.reload()
        expect(self.loc('#edition')).to_contain_text('Práctica · 0 de')
        expect(self.loc('#end')).to_be_hidden()
        self.loc('#answer').fill(tomorrow)
        self.loc('#answer').press('Enter')
        expect(self.loc('#status')).to_contain_text('incorrecto')
        self.loc('#daily').click()
        self.loc('#answer').fill(tomorrow)
        self.loc('#answer').press('Enter')
        expect(self.loc('#result strong')).to_have_text(tomorrow)

    def test_cinearg_reload(self):
        self.exercise('cinearg','films.json',False)

    def test_localidarg_live(self):
        self.exercise('localidarg','cities.json',True)


if __name__=='__main__':
    unittest.main(verbosity=2)
