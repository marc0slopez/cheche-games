"""Run against a checkout of the original YENDLE, supplied by YENDLE_ROOT."""
import functools
import http.server
import os
from pathlib import Path
import threading
from playwright.sync_api import expect, sync_playwright


class Silent(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def daily_route(page):
    return page.evaluate("""async () => {
      const {loadAllData} = await import('./js/dataloader.js');
      const {createGame, buildDisplayNames, displayName} = await import('./js/game.js');
      const {seededRandom, getBuenosAiresDateKey} = await import('./js/pro.js');
      const id = new URLSearchParams(location.search).get('p');
      const {pack, barrios, relaciones} = await loadAllData(id);
      const difficulty = pack.defaultDifficulty;
      const rng = seededRandom(['yendle', id, getBuenosAiresDateKey(), difficulty].join(':'));
      const {targetPath} = createGame(relaciones, difficulty, rng, {routeRules:pack.routeRules, geojson:barrios});
      const names = buildDisplayNames(barrios);
      return targetPath.map(k => names[k] || displayName(k));
    }""")


def exercise(browser, url, pack, width):
    context = browser.new_context(viewport={"width": width, "height": 850},
                                  is_mobile=width == 360, has_touch=width == 360)
    try:
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("dialog", lambda dialog: dialog.accept())
        page.clock.set_fixed_time("2026-12-01T15:00:00Z")
        page.goto(url)
        page.locator("#home-how-close").click()
        page.locator(f'button[data-pack="{pack}"]').click()
        page.locator("#daily-route-btn").click()
        page.wait_for_url("**/yendle.html?**")
        if page.locator("#tutorial-close-btn").is_visible():
            page.locator("#tutorial-close-btn").click()
        expect(page.locator("#mapa svg path").first).to_be_attached()
        route = daily_route(page)
        expect(page.locator("#info-partida")).to_have_text(route[0])
        expect(page.locator("#info-llegada")).to_have_text(route[-1])
        page.locator("#hint-btn").click()
        expect(page.locator("#status")).to_have_attribute("data-tone", "hint")
        for label in route[1:-1]:
            page.locator("#guess-input").fill(label)
            page.locator("#guess-btn").click()
        expect(page.locator("#endgame-title")).to_have_text("Ruta diaria completada")
        assert not errors, errors
        print(pack, width, "→".join(route), flush=True)
        if os.getenv("QA_SCREENSHOTS"):
            directory = Path(os.environ["QA_SCREENSHOTS"])
            directory.mkdir(parents=True, exist_ok=True)
            page.screenshot(path=directory / f"yendle-{pack}-{width}.png")
    finally:
        context.close()


if __name__ == "__main__":
    root = Path(os.environ["YENDLE_ROOT"]).resolve()
    assert (root / "web" / "yendle.html").is_file()
    with http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Silent, directory=root)) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
            try:
                for pack in ("caba-barrios", "gba-partidos"):
                    for width in (1366, 360):
                        exercise(browser, f"http://127.0.0.1:{server.server_port}/web/", pack, width)
            finally:
                browser.close()
                server.shutdown()
