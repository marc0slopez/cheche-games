"""Capture comparable first viewports from a Git checkout mounted under a prefix."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import io
import json
import os
from pathlib import Path
import threading

from PIL import Image
from playwright.sync_api import sync_playwright


GAMES = {
    'portal':'', 'argentle':'siluetas', 'conexiones':'conexiones', 'banderale':'bandera',
    'historiarg':'historia', 'cinearg':'cine', 'localidarg':'departamentos',
    'grilla':'grilla', 'geoarg':'geo', 'provinciale':'provincia',
    'dibujarg':'dibujo', 'trivia':'trivia', 'angulito':'angulo',
}
ACTIONS = {
    'portal':'#cards a, #catalogo a', 'argentle':'#guess','conexiones':'#board button',
    'banderale':'#guess', 'historiarg':'#timeline button:not(:disabled)',
    'cinearg':'#answer', 'localidarg':'#answer', 'grilla':'.matrix button',
    'geoarg':'.choices button','provinciale':'#answer','dibujarg':'#pad',
    'trivia':'#choices button','angulito':'#guess',
}
SIZES = {'escritorio':(1366,900),'movil':(360,800)}


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def capture(root, output):
    root = root.resolve()
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=root.parent)) as server:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        base = f'http://127.0.0.1:{server.server_port}/{root.name}/'
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
            for label,(width,height) in SIZES.items():
                dest=output/label
                dest.mkdir(parents=True,exist_ok=True)
                context=browser.new_context(viewport={'width':width,'height':height},
                                            is_mobile=label=='movil',has_touch=label=='movil',
                                            locale='es-AR',timezone_id='America/Argentina/Buenos_Aires',
                                            reduced_motion='reduce')
                entries={}
                for slug, route in GAMES.items():
                    page=context.new_page()
                    errors=[]
                    page.on('pageerror',lambda e:errors.append(str(e)))
                    page.on('response',lambda r:errors.append(f'{r.status} {r.url}') if r.status>=400 else None)
                    page.on('requestfailed',lambda r:errors.append(r.failure+' '+r.url) if r.failure!='net::ERR_ABORTED' else None)
                    page.clock.set_fixed_time('2026-12-01T15:00:00Z')
                    page.goto(base + ('games/'+slug+'/' if route else ''))
                    if slug=='portal':
                        selector='#cards a'
                    else:
                        selector=ACTIONS[slug]
                    action=page.locator(selector).first
                    action.wait_for(state='visible',timeout=9000)
                    page.evaluate('document.fonts.ready')
                    page.evaluate("""async()=>{await Promise.allSettled([...document.images].map(i=>i.decode()));
                                             await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));}""")
                    box=action.bounding_box() if action.count() else None
                    entry={'ancho':width,'alto':height,'control_y':round(box['y']) if box else None,
                           'desborde':page.evaluate('document.documentElement.scrollWidth>innerWidth'),
                           'errores':errors}
                    if slug=='portal':
                        entry['tarjetas_legibles']=page.locator('#cards a').evaluate_all(
                            "(cards)=>cards.filter(c=>c.querySelector('p').getBoundingClientRect().bottom<=innerHeight).length")
                        entry['tarjetas_completas']=page.locator('#cards a').evaluate_all(
                            "(cards)=>cards.filter(c=>c.getBoundingClientRect().bottom<=innerHeight).length")
                    if slug=='conexiones':
                        entry['confirmar_fin']=round(page.locator('#submit').evaluate('e=>e.getBoundingClientRect().bottom'))
                    if slug=='argentle':
                        entry['primera_fila_fin']=round(page.locator('#rows .row').first.evaluate('e=>e.getBoundingClientRect().bottom'))
                    entries[slug]=entry
                    im=Image.open(io.BytesIO(page.screenshot(animations='disabled')))
                    im.save(dest/(slug+'.webp'),quality=86)
                    if slug == 'argentle':
                        page.locator('#guess').fill('CABA')
                        page.locator('#guess').press('Enter')
                        row = page.locator('#rows .row').first
                        row.get_by_text('Ciudad Autónoma de Buenos Aires', exact=False).first.wait_for()
                        entry['fila_con_intento_fin'] = round(row.evaluate('e=>e.getBoundingClientRect().bottom'))
                        feedback_image = Image.open(io.BytesIO(page.screenshot(animations='disabled')))
                        feedback_image.save(dest/'argentle-intento.webp',quality=86)
                    page.close()
                (dest/'metricas.json').write_text(json.dumps(entries,ensure_ascii=False,indent=2)+'\n')
                context.close()
            browser.close()
        server.shutdown()


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('root',type=Path)
    parser.add_argument('output',type=Path)
    args=parser.parse_args()
    capture(args.root,args.output)
