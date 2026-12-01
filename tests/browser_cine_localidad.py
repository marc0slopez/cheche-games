"""Pruebas de las partidas de CineARG y LocalidARG usando teclado y navegador."""
from datetime import date, timedelta
import json
import unittest

from playwright.sync_api import expect
from browser_support import BrowserGame, ROOT


class Cultura(BrowserGame):
    def play(self, slug, filename, limit, win):
        self.open_game(slug)
        items = json.loads((ROOT / "games" / slug / filename).read_text())
        key = f"cheche:{slug}:r1:2026-12-01"
        saved = lambda k: self.p.evaluate("k=>JSON.parse(localStorage.getItem(k))", k)
        expect(self.loc("#options option")).to_have_count(len(items))
        target = saved(key)["target"]
        wrong = [item["name"] for item in items if item["name"] != target]

        def submit(name):
            self.loc("#answer").fill(name)
            self.loc("#answer").press("Enter")

        submit("Respuesta inexistente")
        expect(self.loc("#log li")).to_have_count(0)
        submit(wrong[0])
        submit(wrong[0])
        expect(self.loc("#status")).to_contain_text("Ya probaste")
        expect(self.loc("#log li")).to_have_count(1)
        if slug == "cinearg":
            self.loc("#hint").click()
            self.loc("#hint").click()
            expect(self.loc("#hint")).to_be_disabled()
            expect(self.loc("#cue img")).to_have_count(4)
        else:
            expect(self.loc("#hints li")).to_have_count(1)
            submit(wrong[1])
        expect(self.loc("#hints li")).to_have_count(2)
        self.p.reload()
        expect(self.loc("#hints li")).to_have_count(2)
        self.screenshot(slug, "pistas")
        if win:
            item = next(i for i in items if i["name"] == target)
            submit((item["aliases"] or [target])[0].upper())
            expect(self.loc("#result h2")).to_contain_text("Acertaste")
        else:
            start = self.loc("#log li").count()
            for attempt in wrong[start:limit]:
                submit(attempt)
            expect(self.loc("#result h2")).to_contain_text("Fin")
        expect(self.loc("#result strong")).to_have_text(target)
        expect(self.loc("#answer")).to_be_disabled()
        self.check_share("CineARG" if slug == "cinearg" else "LocalidARG", [target])
        self.screenshot(slug, "victoria" if win else "derrota")
        daily = saved(key)
        self.loc("#another").click()
        practice_key = f"cheche:{slug}:r1:practica"
        practice = saved(practice_key)["target"]
        self.assertNotEqual(practice, target)
        self.p.reload()
        submit(practice)
        expect(self.loc("#result h2")).to_contain_text("Acertaste")
        self.loc("#daily").click()
        expect(self.loc("#result strong")).to_have_text(target)
        self.assertEqual(saved(key), daily)

    def test_cine_win(self):
        self.play("cinearg", "films.json", 3, True)

    def test_cine_loss(self):
        self.play("cinearg", "films.json", 3, False)

    def test_localidad_win(self):
        self.play("localidarg", "cities.json", 6, True)

    def test_localidad_loss(self):
        self.play("localidarg", "cities.json", 6, False)

    def test_homonymous_capitals(self):
        self.open_game('localidarg')
        cities = json.loads((ROOT/'games/localidarg/cities.json').read_text())
        sample = self.p.evaluate("""async cities => {
            const {dailyItem, dayNumber} = await import('../cultura-compartida/engine.js');
            const start=dayNumber('2026-12-01'), days={};
            for (let i=0; i<cities.length*2; i++) {
                const city=dailyItem(cities,start+i);
                if (city.name === city.province)
                    days[city.name]=new Date((start+i)*86400000).toISOString().slice(0,10);
            }
            return days;
        }""", cities)
        self.assertEqual(len(sample),12)
        for answer,day in sample.items():
            self.p.clock.set_fixed_time(day+'T15:00:00Z')
            self.p.reload()
            for wrong in ('Rosario','Tandil'):
                self.loc('#answer').fill(wrong)
                self.loc('#answer').press('Enter')
            hints = self.loc('#hints li')
            expect(hints).to_have_count(2)
            self.assertNotIn(answer.casefold(), hints.all_inner_texts()[1].casefold())
            self.assertNotIn(answer.casefold(), hints.all_inner_texts()[0].casefold())

    def test_film_pictograms(self):
        films = json.loads((ROOT / "games/cinearg/films.json").read_text())
        loaded = set()
        for i in range(2 * len(films)):
            day = date(2026, 12, 1) + timedelta(days=i)
            self.p.clock.set_fixed_time(day.isoformat() + "T15:00:00Z")
            self.open_game("cinearg")
            self.p.wait_for_function("""() => {
              const images = [...document.querySelectorAll('#cue img')];
              return images.length === 4 && images.every(i => i.complete && i.naturalWidth > 0);
            }""")
            loaded.add(self.loc("#cue [role=img]").get_attribute("aria-label"))
            if len(loaded) == len(films):
                break
        self.assertEqual(loaded, {film["alt"] for film in films})


if __name__ == "__main__":
    unittest.main(verbosity=2)
