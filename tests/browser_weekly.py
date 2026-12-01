"""Partidas semanales de Trivia sin modificar el estado interno del juego."""
import json
import unittest

from playwright.sync_api import expect
from browser_support import BrowserGame, ROOT


class WeeklyTrivia(BrowserGame):
    def setUp(self):
        super().setUp()
        self.p.goto(self.url+'games/trivia/')
        expect(self.loc('#question')).not_to_be_empty()
        sources = [json.loads((ROOT/'games'/name).read_text()) for name in
                   ('trivia/questions.json','cinearg/films.json','localidarg/cities.json')]
        bank = self.p.evaluate("async files=>(await import('./engine.js')).makeBank(...files)",sources)
        self.answers = {q['prompt']:q for q in bank}

    def complete(self, perfect):
        seen = []
        for i in range(30):
            expect(self.loc('#edition')).to_contain_text(f'{i+1} de 30')
            question = self.loc('#question').inner_text()
            self.assertNotIn(question,seen)
            seen.append(question)
            fact = self.answers[question]
            buttons = self.loc('#choices button')
            expect(buttons).to_have_count(4)
            choice = fact['answer'] if perfect else fact['distractors'][0]
            button = self.loc('#choices').get_by_role('button',name=choice,exact=True)
            button.focus()
            button.press('Enter')
            expect(self.loc('#explanation')).to_contain_text(fact['why'])
            reference = self.loc('#explanation a').get_attribute('href')
            self.assertTrue(reference.startswith('https://'), (question, reference))
            self.assertEqual(reference, fact['source'])
            expect(self.loc('#question')).to_have_text(question)
            if i==0:
                self.assertEqual(sum(b.is_enabled() for b in buttons.all()),0)
                expect(self.loc('#next')).to_be_visible()
                self.p.reload()
                expect(self.loc('#question')).to_have_text(question)
                expect(self.loc('#explanation')).to_contain_text(fact['why'])
                self.loc('#practice').click()
                self.loc('#daily').click()
                expect(self.loc('#explanation')).to_contain_text(fact['why'])
                if perfect:
                    self.screenshot('trivia','explicacion')
            self.loc('#next').click()
        expect(self.loc('#end')).to_be_visible()
        score = '30/30' if perfect else '0/30'
        expect(self.loc('#result')).to_contain_text(score)
        self.p.reload()
        expect(self.loc('#result')).to_contain_text(score)
        self.check_share(score,seen)
        self.screenshot('trivia','perfecta' if perfect else 'sin-aciertos')

    def test_perfect_week(self):
        self.complete(True)

    def test_zero_week(self):
        self.complete(False)

    def test_week_rollover(self):
        # 2 Dec is Wednesday. The challenge changes on Thursday in Buenos Aires.
        self.p.clock.set_fixed_time('2026-12-03T02:59:50Z')
        self.p.reload()
        old = self.loc('#edition').inner_text()
        prompt = self.loc('#question').inner_text()
        self.loc('#choices button').first.click()
        self.loc('#next').click()
        expect(self.loc('#edition')).to_contain_text('2 de 30')
        self.p.clock.set_fixed_time('2026-12-03T03:00:01Z')
        expect(self.loc('#edition')).to_contain_text('1 de 30')
        self.assertNotEqual(self.loc('#edition').inner_text(),old)
        expect(self.loc('#explanation')).to_be_empty()
        self.assertTrue(prompt)


if __name__ == '__main__':
    unittest.main(verbosity=2)
