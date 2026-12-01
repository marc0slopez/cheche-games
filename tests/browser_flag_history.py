"""QA de Banderale e HistoriARG sobre el portal y las partidas diarias."""
import unittest

from playwright.sync_api import expect
from browser_support import BrowserGame


class FlagAndHistory(BrowserGame):
    def flag_answer(self):
        return self.p.evaluate("""async () => {
            const {P, flagName} = await import('./engine.js');
            const file = document.querySelector('#picture').getAttribute('src');
            return P.find(p => 'flags/' + flagName(p) + '.png' === file)[0];
        }""")

    def test_flags_cover_all_jurisdictions(self):
        self.open_game('banderale')
        targets = set()
        for day in range(1, 25):
            self.p.clock.set_fixed_time(f'2026-12-{day:02}T15:00:00Z')
            self.p.reload()
            expect(self.loc('#guess')).to_be_enabled()
            img = self.loc('#picture')
            self.assertGreater(img.evaluate('i => i.naturalHeight'), 0)
            img_box, cover_box = img.bounding_box(), self.loc('#cover').bounding_box()
            for property in ('x','y','width','height'):
                self.assertAlmostEqual(img_box[property], cover_box[property], delta=2)
            expect(self.loc('#cover .open')).to_have_count(1)
            distinct = img.evaluate("""img => {
                const first = [...document.querySelector('#cover').children].findIndex(c => c.classList.contains('open'));
                const canvas = document.createElement('canvas'); canvas.width=48; canvas.height=32;
                const ctx=canvas.getContext('2d'), w=img.naturalWidth/3, h=img.naturalHeight/2;
                ctx.drawImage(img,(first%3)*w,Math.floor(first/3)*h,w,h,0,0,48,32);
                const bytes=ctx.getImageData(0,0,48,32).data;
                const bins=new Map();
                for (let i=0; i<bytes.length; i+=4) {
                    const key=[bytes[i],bytes[i+1],bytes[i+2]].map(v=>Math.floor(v/32)).join(',');
                    bins.set(key,(bins.get(key) || 0)+1);
                }
                return [...bins.values()].filter(count=>count>=8).length;
            }""")
            self.assertGreaterEqual(distinct,2,self.flag_answer())
            targets.add(self.flag_answer())
        self.assertEqual(len(targets), 24)

    def test_flag_win_restore_practice(self):
        self.open_game('banderale')
        answer = self.flag_answer()
        wrong = 'CABA' if answer != 'Ciudad Autónoma de Buenos Aires' else 'Córdoba'
        self.guess('Lugar inventado')
        expect(self.loc('#status')).to_contain_text('válida')
        self.guess(wrong)
        expect(self.loc('#cover .open')).to_have_count(2)
        self.guess(wrong)
        expect(self.loc('#status')).to_contain_text('probaste')
        expect(self.loc('#history li')).to_have_count(1)
        self.p.reload()
        expect(self.loc('#history li')).to_contain_text('km')
        expect(self.loc('#cover .open')).to_have_count(2)
        self.screenshot('banderale', 'pista')
        self.guess(answer)
        expect(self.loc('#answer')).to_have_text(answer)
        expect(self.loc('#cover .open')).to_have_count(6)
        expect(self.loc('#guess')).to_be_disabled()
        self.screenshot('banderale', 'victoria')
        self.check_share('2/6', [answer,wrong])
        self.loc('#practice').click()
        practice_answer = self.flag_answer()
        self.assertNotEqual(practice_answer,answer)
        self.guess(practice_answer)
        self.check_share('Práctica', [practice_answer])
        self.loc('#daily').click()
        expect(self.loc('#history li')).to_have_count(2)
        expect(self.loc('#answer')).to_have_text(answer)

    def test_flag_loss(self):
        self.open_game('banderale')
        answer = self.flag_answer()
        candidates = self.loc('#options option').evaluate_all('opts=>opts.map(o=>o.value)')
        wrong = [c for c in candidates if c != answer][:6]
        for idx, guess in enumerate(wrong, 1):
            self.guess(guess)
            expect(self.loc('#history li')).to_have_count(idx)
            expect(self.loc('#cover .open')).to_have_count(min(idx+1, 6))
        self.p.reload()
        expect(self.loc('#answer')).to_have_text(answer)
        expect(self.loc('#guess')).to_be_disabled()
        self.check_share('X/6', [answer, *wrong])

    def history_order(self):
        return self.loc('#timeline li').evaluate_all('items=>items.map(i=>i.dataset.id)')

    def chronology(self):
        events = self.p.evaluate("async()=> (await import('./events.js')).events")
        current = self.history_order()
        return sorted([e for e in events if e['id'] in current],key=lambda e:e['year'])

    def reorder(self, sequence):
        for target, key in enumerate(sequence):
            while self.history_order().index(key) > target:
                control = self.loc(f'#timeline [data-id="{key}"] [data-step="-1"]')
                if self.size == 'mobile':
                    control.tap()
                else:
                    control.focus()
                    control.press('Enter')

    def test_history_exact_reload_and_practice(self):
        self.open_game('historiarg')
        actual = self.chronology()
        ids = [e['id'] for e in actual]
        self.assertEqual(len(set(ids)), 6)
        self.assertNotEqual(self.history_order(), ids)
        expect(self.loc('#timeline li').first.locator('[data-step="-1"]')).to_be_disabled()
        expect(self.loc('#timeline li').last.locator('[data-step="1"]')).to_be_disabled()
        expect(self.loc('#timeline a')).to_have_count(0)
        for event in actual:
            self.assertNotIn(str(event['year']),self.loc('#timeline').inner_text())
        self.loc('#timeline li').first.locator('[data-step="1"]').click()
        moved = self.history_order()
        self.p.reload()
        self.assertEqual(self.history_order(),moved)
        self.screenshot('historiarg','orden')
        self.reorder(ids)
        self.loc('#submit').click()
        expect(self.loc('#submit')).to_be_disabled()
        expect(self.loc('#score')).to_have_text('6/6 posiciones correctas')
        self.assertEqual(self.history_order(), ids)
        for idx,event in enumerate(actual):
            row = self.loc('#timeline li').nth(idx)
            expect(row).to_contain_text(str(event['year']))
            expect(row.locator('a')).to_have_attribute('href',event['source'])
        self.screenshot('historiarg','victoria')
        self.check_share('6/6',[e['title'] for e in actual])
        self.loc('#again').click()
        self.assertNotEqual(self.history_order(), ids)
        self.loc('#submit').click()
        self.check_share('Práctica',[e['title'] for e in self.chronology()])
        self.loc('#daily').click()
        self.p.reload()
        expect(self.loc('#score')).to_have_text('6/6 posiciones correctas')

    def test_history_reverse(self):
        self.open_game('historiarg')
        actual = self.chronology()
        self.reorder([e['id'] for e in reversed(actual)])
        self.loc('#submit').click()
        expect(self.loc('#timeline li.correct')).to_have_count(0)
        expect(self.loc('#score')).to_have_text('0/6 posiciones correctas')
        for i in range(6):
            expect(self.loc('#timeline li').nth(i)).to_contain_text('Tu posición: '+str(6-i))
        self.p.reload()
        expect(self.loc('#timeline a')).to_have_count(6)
        self.check_share('0/6',[e['title'] for e in actual])

    def test_argentle_extra_rounds(self):
        for day, province, flag, neighbor in [
            (14, 'Ciudad Autónoma de Buenos Aires', 'caba', 'Buenos Aires'),
            (24, 'Tierra del Fuego', 'tierra-del-fuego', 'Ninguna'),
        ]:
            self.p.clock.set_fixed_time(f'2026-12-{day:02}T15:00:00Z')
            self.open_game('argentle')
            self.guess(province)
            self.loc('#more-bonus summary').click()
            flags = self.loc('#flag-bonus button')
            expect(flags).to_have_count(4)
            expect(self.loc('#neighbor-bonus button')).to_have_count(4)
            for image in flags.locator('img').all():
                expect(image).to_be_visible()
                self.assertTrue(image.get_attribute('alt'))
            flags.filter(has=self.loc(f'img[src$="/{flag}.png"]')).click()
            expect(self.loc('#flag-bonus')).to_contain_text('¡Correcto!')
            self.loc('#neighbor-bonus').get_by_role('button', name=neighbor,exact=True).click()
            expect(self.loc('#neighbor-bonus')).to_contain_text('¡Correcto!')
            self.p.reload()
            self.loc('#more-bonus summary').click()
            expect(self.loc('#flag-bonus button')).to_have_count(0)
            expect(self.loc('#neighbor-bonus')).to_contain_text('¡Correcto!')
            expect(self.loc('#answer')).to_have_text(province)
            if day == 24:
                self.screenshot('argentle', 'extras')

    def test_portal_entries(self):
        for name, old in (('Banderale','bandera'), ('HistoriARG','historia')):
            slug = name.lower()
            self.p.goto(self.url)
            self.p.get_by_role('link', name=name, exact=False).click()
            self.p.wait_for_url(f'**/games/{slug}/')
            self.loc('header a').first.click()
            self.p.wait_for_url(self.url)
            self.p.goto(self.url+'?g='+old)
            self.p.wait_for_url(f'**/games/{slug}/')


if __name__ == "__main__":
    unittest.main(verbosity=2)
