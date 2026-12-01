"""Argentina's geographic games, through public controls with a fixed BA challenge."""
import unittest

from playwright.sync_api import expect
from browser_support import BrowserGame


class Geography(BrowserGame):
    def go(self, slug):
        self.p.goto(self.url + 'games/' + slug + '/')
        expect(self.loc('#board')).to_be_visible()
        self.assertTrue(self.p.evaluate('document.documentElement.scrollWidth <= innerWidth'))

    def enter(self, name):
        self.loc('#answer').fill(name)
        self.loc('#answer').press('Enter')

    def resume(self, text):
        self.p.reload()
        expect(self.loc('#board')).to_contain_text(text)
        self.loc('#practice').click()
        expect(self.loc('#date')).to_have_text('Práctica libre')
        self.loc('#daily').click()
        expect(self.loc('#board')).to_contain_text(text)

    def test_grid_complete(self):
        self.go('grilla')
        self.enter('Inventada')
        expect(self.loc('#status')).to_contain_text('Elegí')
        self.enter('misiones')  # valid alternative to Córdoba in the first cell
        self.loc('.matrix button').nth(1).click()
        self.enter('Misiones')
        expect(self.loc('#status')).to_contain_text('ya ocupa')
        self.loc('.matrix button').nth(0).press('Enter')
        self.p.get_by_role('button',name='Liberar casilla').click()
        solution=['Córdoba','Corrientes','Chubut','Santa Fe','Chaco','Catamarca','Buenos Aires','Formosa','La Pampa']
        for i, name in enumerate(solution):
            self.loc('.matrix button').nth(i).click()
            self.enter(name)
            if i == 0:
                self.resume('1/9 cruces')
        expect(self.loc('#board')).to_contain_text('¡Grilla completa!')
        self.check_share('Grilla Argentina',solution)
        self.screenshot('grilla','victoria')

    def test_grid_loss(self):
        self.go('grilla')
        for name in ['Chubut','Chubut','Salta','Chaco']:
            self.enter(name)
        expect(self.loc('#board')).to_contain_text('Se agotaron los intentos')
        self.loc('#board summary').click()
        expect(self.loc('#board li')).to_have_count(9)
        self.screenshot('grilla','derrota')

    def score_deck(self,order,expected):
        self.go('geoarg')
        for n,i in enumerate(order):
            self.loc('.choices button').nth(i).press('Enter')
            if n==0:
                expect(self.loc('.choices button').nth(i)).to_be_disabled()
                self.resume('1/9 asignaciones')
                self.screenshot('geoarg','asignacion')
        expect(self.loc('#board')).to_contain_text(f'Tu total: {expected} puntos')
        expect(self.loc('#board')).to_contain_text('Mínimo posible para esta secuencia: 29')
        self.check_share('GeoARG',['Chubut','Córdoba','Salta'])
        self.screenshot('geoarg','optimo' if expected==29 else 'resultado')

    def test_deck_optimal(self):
        self.score_deck([2,4,3,0,1,6,5,8,7],29)

    def test_deck_suboptimal(self):
        self.score_deck(list(range(9)),138)

    def test_province_win(self):
        self.go('provinciale')
        self.enter('ninguna')
        expect(self.loc('#status')).to_contain_text('válida')
        self.enter('salta')
        self.enter('salta')
        expect(self.loc('#status')).to_contain_text('Ya probaste')
        self.resume('Intentos anteriores: Salta')
        self.enter('cordoba')
        self.p.get_by_role('button',name='Córdoba',exact=True).press('Enter')
        self.p.get_by_role('button',name='2 millones o más').click()
        expect(self.loc('#board')).to_contain_text('Recorrido perfecto')
        self.check_share('Provinciale',['Córdoba'])
        self.screenshot('provinciale','victoria')

    def test_province_loss(self):
        self.go('provinciale')
        for name in ['salta','jujuy','chaco','formosa']:
            self.enter(name)
        self.p.get_by_role('button',name='Ushuaia').click()
        self.p.get_by_role('button',name='Menos de 500 mil').click()
        self.resume('Obtuviste 0/3')
        self.screenshot('provinciale','derrota')
        self.loc('header a').click()
        self.p.wait_for_url(self.url)


if __name__ == '__main__':
    unittest.main(verbosity=2)
