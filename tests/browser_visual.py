"""Play Angulito and DibujARG through the real numeric, pointer and keyboard controls."""
import math
import unittest

from browser_support import BrowserGame, expect


class VisualGames(BrowserGame):
    def actual_angle(self):
        return self.p.evaluate("""async () => {
            const {targetFor}=await import('./engine.js');
            return targetFor(Math.floor(Date.parse('2026-12-01')/86400000));
        }""")

    def test_angle_win(self):
        self.open_game("angulito")
        target = self.actual_angle()
        self.guess("360")
        expect(self.loc("#status")).to_contain_text("entero")
        self.guess(str(target - 1))
        expect(self.loc("#history")).to_contain_text("mayor")
        self.guess(str(target - 1))
        expect(self.loc("#remaining")).to_have_text("Intentos usados: 1 de 4")
        self.p.reload()
        expect(self.loc("#history li")).to_have_count(1)
        self.loc("#practice").click()
        expect(self.loc("#remaining")).to_have_text("Intentos usados: 0 de 4")
        self.loc("#daily").click()
        self.guess(str(target))
        expect(self.loc("#score")).to_contain_text("Puntaje: 3/4")
        self.check_share("Angulito", [str(target) + "°"])
        self.screenshot("angulito", "victoria")

    def test_angle_loss(self):
        self.open_game("angulito")
        target = self.actual_angle()
        for value in [v for v in range(5) if v != target][:4]:
            self.guess(str(value))
        self.p.reload()
        self.screenshot("angulito","derrota")
        expect(self.loc("#answer")).to_have_text(f"El ángulo era de {target}°")
        self.loc("#again").click()
        expect(self.loc("#form")).to_be_visible()
        self.loc("#plus").click()
        expect(self.loc("#guess")).to_have_value("1")

    def pointer_trace(self, vertices):
        pad = self.loc("#pad")
        pad.scroll_into_view_if_needed()
        points = pad.evaluate("""(svg, pts) => pts.map(([x,y])=>{
              const p=new DOMPoint(x,y).matrixTransform(svg.getScreenCTM());
              return {x:p.x,y:p.y};
        })""", vertices)
        if self.size == "mobile":
            session = self.context.new_cdp_session(self.p)
            try:
                for i, p in enumerate(points):
                    session.send("Input.dispatchTouchEvent", {
                        "type": "touchStart" if i == 0 else "touchMove", "touchPoints": [p]})
                session.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
            finally:
                session.detach()
        else:
            self.p.mouse.move(**points[0])
            self.p.mouse.down()
            for point in points[1:]:
                self.p.mouse.move(**point)
            self.p.mouse.up()

    def test_draw_win(self):
        self.open_game("dibujarg")
        name = self.loc("#target").inner_text()
        self.loc("#submit").click()
        expect(self.loc("#status")).to_contain_text("antes de comparar")
        self.pointer_trace([[90,70]])
        expect(self.loc("#undo")).to_be_disabled()
        rings = self.p.evaluate("""async () => {
            const {normalized,reference}=await import('./engine.js');
            const name=document.querySelector('#target').textContent.replace(/^Dibujá /,'');
            return normalized(reference(name),220).map(ring=>
                ring.filter((_,i)=>i%Math.max(1,Math.floor(ring.length/60))===0)
                    .map(([x,y])=>[x+40,y+40]));
        }""")
        for ring in rings:
            self.pointer_trace(ring)
        expect(self.loc("#undo")).to_be_enabled()
        self.p.reload()
        self.loc("#submit").click()
        expect(self.loc("#verdict")).to_contain_text("Superaste")
        self.loc("#show-official").click()
        expect(self.loc("#official")).to_have_attribute("visibility","hidden")
        self.loc("#show-official").click()
        self.check_share("DibujARG",[name.removeprefix("Dibujá ")])
        self.screenshot("dibujarg","superposicion")
        self.loc("#practice").click()
        expect(self.loc("#target")).not_to_have_text(name)
        expect(self.loc("#undo")).to_be_disabled()
        self.loc("#daily").click()
        expect(self.loc("#verdict")).to_contain_text("Superaste")

    def test_draw_long_stroke(self):
        self.open_game("dibujarg")
        self.loc("#pad").scroll_into_view_if_needed()
        before = self.p.evaluate("scrollY")
        vertices = [[150 + 105*math.cos(i*math.tau/180),
                     150 + 65*math.sin(i*math.tau/180)] for i in range(181)]
        self.pointer_trace(vertices)
        self.assertEqual(self.p.evaluate("scrollY"), before)
        points = self.p.evaluate("""JSON.parse(localStorage.getItem('dibujarg:v1:2026-12-01')).strokes[0].length""")
        self.assertGreater(points, 100)
        self.screenshot("dibujarg","trazo")
        self.loc("#clear").click()
        expect(self.loc("#undo")).to_be_disabled()
        self.p.reload()
        expect(self.loc("#undo")).to_be_disabled()

    def test_draw_loss_keyboard(self):
        self.open_game("dibujarg")
        pad=self.loc("#pad")
        keys=["Space", "Shift+ArrowRight", "Shift+ArrowRight", "Shift+ArrowRight",
              "Shift+ArrowRight","Shift+ArrowRight","Space","ArrowDown","Space","Enter"]
        for key in keys:
            pad.press(key)
        self.loc("#undo").click()
        expect(self.loc("#undo")).to_be_disabled()
        for key in keys:
            pad.press(key)
        self.loc("#submit").click()
        expect(self.loc("#verdict")).to_contain_text("objetivo")
        self.p.reload()
        expect(self.loc("#verdict")).to_contain_text("objetivo")
        self.loc("#again").click()
        expect(pad).to_be_visible()


if __name__ == "__main__":
    unittest.main(verbosity=2)
