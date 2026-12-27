#!/usr/bin/env python3
"""
PROJECTE: plecs (Step Quiz, vanilla JS)
FITXER: tests/navegador.py
ROL: Prova el web en un Chrome de debò: totes les pantalles, el dit, el teclat i
     els textos del dibuix. No és a tests/run-all.js, perquè GitHub no hi té
     Playwright: s'executa a mà abans de lliurar cap canvi de js/ o css/.
     El DIT va amb esdeveniments tàctils reals (CDP). Amb el ratolí simulat no es
     veia que Chrome desplaçava la pàgina en lloc de moure el punt (27/12/2026).
ÚS: python3 tests/navegador.py [--captures CARPETA]
    Cal: pip install playwright, i un Chrome o Chromium instal·lat.
"""
import argparse
import math
import shutil
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

ARREL = Path(__file__).resolve().parent.parent
URL = (ARREL / 'index.html').as_uri()
IDS = ['punt-mitja', 'atzar', 'equilater', 'a4', 'cinc-parts', 'vertex-pla', 'un-tall']
PANTALLES = [''] + [i + p for i in IDS for p in ('', '-mou', '-rao', '-isi')]
mals = []


def ok(cond, que):
    if not cond:
        mals.append(que)
        print('  ✗ ' + que)


class Mobil:
    """Una pestanya de mòbil amb un dit."""

    def __init__(self, nav, ample=412, alt=780, tema='light'):
        self.ample = ample
        self.c = nav.new_context(viewport={'width': ample, 'height': alt}, device_scale_factor=1.5,
                                 is_mobile=True, has_touch=True, color_scheme=tema)
        # El visor d'artifacts de claude.ai defineix window.claude: el web hi ha de funcionar igual
        self.c.add_init_script('window.claude = {};')
        self.p = self.c.new_page()
        self.errors = []
        self.p.on('pageerror', lambda e: self.errors.append(str(e)))
        self.cdp = self.c.new_cdp_session(self.p)

    def ves(self, on):
        self.p.goto('about:blank')
        self.p.goto(URL + ('#' + on if on else ''))
        self.p.wait_for_timeout(60)
        self.on = on or 'portada'

    def mira(self, estat=''):
        """El que ha de ser cert sempre: cap error, cap desplaçament horitzontal i cap text fora del dibuix."""
        d = self.p.evaluate('''() => {
            const fora = [];
            document.querySelectorAll('svg').forEach(s => {
                const c = s.getBoundingClientRect();
                s.querySelectorAll('text').forEach(t => {
                    const r = t.getBoundingClientRect();
                    if (r.width && (r.left < c.left - 1 || r.right > c.right + 1 || r.top < c.top - 1 || r.bottom > c.bottom + 1))
                        fora.push(t.textContent);
                });
            });
            const petits = [...document.querySelectorAll('button, .boto, input, .passos a')].filter(b => b.offsetHeight && b.offsetHeight < 43.5);
            return { ample: document.documentElement.scrollWidth, fora, petits: petits.map(b => b.textContent) };
        }''')
        on = f'{self.on} {estat} ({self.ample} px)'
        ok(not self.errors, f'{on}: {self.errors[:1]}')
        ok(d['ample'] <= self.ample, f'{on}: la pàgina fa {d["ample"]} px')
        ok(not d['fora'], f'{on}: textos fora del dibuix: {d["fora"]}')
        ok(not d['petits'], f'{on}: controls de menys de 44 px: {d["petits"]}')
        self.errors.clear()

    # ── El dit ──
    def px(self, x, y):
        return self.p.evaluate('''([x, y]) => {
            const s = document.querySelector('svg.full'), q = s.createSVGPoint();
            q.x = x; q.y = y;
            const r = q.matrixTransform(s.querySelector('g').getScreenCTM());
            return [r.x, r.y];
        }''', [x, y])

    def toc(self, tipus, punts):
        self.cdp.send('Input.dispatchTouchEvent', {'type': tipus, 'touchPoints': [{'x': x, 'y': y} for x, y in punts]})

    def arrossega(self, a, b, passos=12):
        a, b = self.px(*a), self.px(*b)
        abans = self.p.evaluate('scrollY')
        self.toc('touchStart', [a])
        for i in range(1, passos + 1):
            self.toc('touchMove', [(a[0] + (b[0] - a[0]) * i / passos, a[1] + (b[1] - a[1]) * i / passos)])
            self.p.wait_for_timeout(10)
        self.toc('touchEnd', [])
        self.p.wait_for_timeout(40)
        ok(self.p.evaluate('scrollY') == abans, f'{self.on}: en arrossegar, la pàgina es desplaça')

    def toca(self, x, y):
        q = self.px(x, y)
        self.toc('touchStart', [q])
        self.toc('touchEnd', [])
        self.p.wait_for_timeout(40)

    # ── Botons, control i missatge ──
    def boto(self, *noms):
        for n in noms:
            b = self.p.get_by_role('button', name=n, exact=True)
            b.wait_for(timeout=3000)
            b.tap(timeout=3000)
            self.p.wait_for_timeout(40)
            self.mira(f'després de «{n}»')

    def control(self, v):
        self.p.locator('input[type=range]').fill(str(v))
        self.p.wait_for_timeout(30)
        self.mira(f'control a {v}')

    def missatge(self):
        return self.p.evaluate("(document.querySelector('.missatge') || {}).textContent || ''")

    def fet(self, com):
        m = self.missatge()
        ok(m.startswith('Fet!'), f'{self.on}, {com}: no surt «Fet!», sinó «{m}»')
        self.mira('al final')

    def tecles(self, *t):
        for k, n in t:
            for _ in range(n):
                self.p.keyboard.press(k)


def polar(c, r, g):
    return c[0] + r * math.cos(math.radians(g)), c[1] + r * math.sin(math.radians(g))


def amb_el_dit(m):
    """Les set activitats, de cap a peus, amb el dit."""
    m.ves('punt-mitja-mou')
    m.arrossega((0, 0), (6, 9))
    m.mira('a mig camí')
    for a, b in (((6, 9), (8, 15.8)), ((8, 16), (4, 16)), ((4, 16), (12, 16))):
        m.arrossega(a, b)
        m.mira(f'a {b}')
    m.fet('amb el dit')
    m.ves('punt-mitja-isi')
    m.boto('Denominador + 1', 'Denominador + 1', 'Denominador + 1', 'Numerador + 1')
    m.fet('2/5')

    m.ves('atzar-mou')
    m.arrossega((0, 0), (7, 8))
    ok('triangle' in m.missatge(), 'atzar-mou: (7, 8) ha de donar un triangle')
    m.arrossega((7, 8), (3, 13))
    ok('quadrilàter' in m.missatge(), 'atzar-mou: (3, 13) ha de donar un quadrilàter')
    m.boto('Fes 200 plecs', 'Dues rectes', 'Dues paràboles', 'Dos arcs de circumferència')
    m.fet('amb el dit')
    m.ves('atzar-rao')
    m.arrossega(polar((16, 0), 16, 128), polar((16, 0), 16, 100))
    m.mira('punt P a dalt')
    m.ves('atzar-isi')
    m.boto('Un quadrilàter', 'Tots dos igual', 'Un triangle')
    m.fet('amb el dit')
    for k, v in enumerate(['17', '30', '11', '20', '19', '35']):
        m.p.locator('.classe input').nth(k).fill(v)
    ok('3,106' in m.p.locator('.classe + .viu').text_content(), 'atzar-isi: 47 de 85 dona 3,106')

    m.ves('equilater-mou')
    for a, b in ((0, 35), (35, 80), (80, 60.7)):
        m.arrossega(polar((0, 0), 16, a), polar((0, 0), 16, b))
        m.mira(f'a {b}°')
    m.fet('amb el dit')
    m.ves('equilater-isi')
    for v in (0, 7.5, 30, 15.5):
        m.control(v)
    m.fet('15°')

    m.ves('a4-mou')
    e = 0.45
    for a, b in ((24, 42), (42, 21), (21, 29.9)):
        m.arrossega((a * e, 10.5 * e), (b * e, 10.5 * e))
        m.mira(f'full de {b} cm')
    m.fet('amb el dit')
    m.ves('a4-isi')
    for v in (1.2, 1.9, 1.41):
        m.control(v)
    m.fet('√2')

    m.ves('cinc-parts-mou')
    x = lambda t: 0.6 + 19 * t
    m.toca(x(0.35), 3)  # a prop de l'agafador: també ha de comptar com un toc
    ok(m.missatge().startswith('A l’esquerra'), 'cinc-parts-mou: un toc a prop de l’agafador no posa la marca')
    m.arrossega((x(0.35), 1.7), (x(0.24), 1.7))
    m.boto('Plega l’esquerra')
    ok(m.missatge().startswith('Encara no'), 'cinc-parts-mou: plegar 1 cinquè no pot ser bo')
    for b in ('Plega la dreta', 'Plega la dreta', 'Plega l’esquerra', 'Plega l’esquerra'):
        m.boto(b)
        m.p.wait_for_timeout(1000)
    m.boto('Ensenya els cinquens exactes')
    m.fet('amb el dit')
    m.ves('cinc-parts-isi')
    m.boto('3', '7', '9', '11', '13')

    m.ves('vertex-pla-mou')
    o = (6.6, 7.3)
    for a, b in ((110, 120), (285, 270), (120, 130), (270, 260)):
        m.arrossega(polar(o, 5.6, a), polar(o, 5.6, b))
        m.mira(f'plec a {b}°')
    m.boto('Els quatre angles són iguals', 'Dos angles que es toquen sumen 180°', 'Dos angles que no es toquen sumen 180°')
    m.fet('amb el dit')
    m.ves('vertex-pla-isi')
    m.boto('Cap', *['Un altre exemple'] * 5, '1', '2')
    m.fet('amb el dit')

    m.ves('un-tall-mou')
    for a, b in (((6.6, 13.4), (14, 12)), ((1.9, 4.2), (5, 4.2)), ((16.9, 4.2), (15, 4.2))):
        m.arrossega(a, b)
        m.mira(f'vèrtex a {b}')
    for v in (0.3, 0.6, 0.8, 0.95, 1):
        m.control(v)
    m.boto('Talla per la línia vermella')
    m.fet('amb el dit')
    m.control(0)
    m.ves('un-tall-isi')
    m.boto('Per la vertical', 'Per l’horitzontal')
    ok('2 rectes' in m.missatge(), 'un-tall-isi: amb la vertical i l’horitzontal queden 2 rectes')
    m.boto('Desfés el plec', 'Desfés el plec', 'Per la diagonal que puja', 'Per la diagonal que baixa')
    m.fet('dues diagonals')


def amb_el_teclat(m):
    """Els «Mou» que tenen agafadors, només amb el teclat."""
    def agafa(n=0):
        m.p.locator('.manec').nth(n).focus()

    m.ves('punt-mitja-mou')
    agafa()
    m.tecles(('ArrowUp', 32), ('ArrowRight', 24))
    m.fet('amb el teclat')
    m.ves('atzar-mou')
    agafa()
    for i in range(12):
        m.tecles(('ArrowUp', 1), ('ArrowRight', 2), ('Enter', 1))
    ok('Quina forma' in m.missatge(), 'atzar-mou: amb 12 punts marcats amb Retorn ha de preguntar la frontera')
    m.ves('equilater-mou')
    agafa()
    m.tecles(('ArrowUp', 30))
    m.fet('amb el teclat')
    m.ves('a4-mou')
    agafa()
    m.tecles(('ArrowRight', 11))
    m.fet('amb el teclat')
    m.ves('cinc-parts-mou')
    agafa()
    m.tecles(('ArrowLeft', 30))
    ok(m.missatge().startswith('A l’esquerra'), 'cinc-parts-mou: la marca s’ha de poder posar amb el teclat')
    m.ves('vertex-pla-mou')
    agafa(1)
    m.tecles(('ArrowUp', 2))
    agafa(3)
    m.tecles(('ArrowDown', 3))
    ok('tanca' in m.missatge() or 'coincideixen' in m.missatge(), f'vertex-pla-mou amb el teclat: {m.missatge()}')
    m.ves('un-tall-mou')
    agafa(1)
    m.tecles(('ArrowRight', 6))
    m.mira('vèrtex B amb el teclat')


def main():
    a = argparse.ArgumentParser()
    a.add_argument('--captures', type=Path)
    a = a.parse_args()
    exe = next(filter(None, map(shutil.which, ('google-chrome', 'chromium', 'chrome'))), None)
    with sync_playwright() as p:
        nav = p.chromium.launch(executable_path=exe, args=['--no-sandbox'])
        for ample, alt, tema in ((320, 640, 'light'), (412, 780, 'dark'), (1280, 800, 'light')):
            m = Mobil(nav, ample, alt, tema)
            for q in PANTALLES:
                m.ves(q)
                if q.endswith('-rao'):
                    m.mira('sense pistes')
                    while m.p.locator('.accions button:visible').count():
                        m.p.locator('.accions button:visible').first.tap()
                        m.mira('amb pistes')
                else:
                    m.mira()
                if a.captures:
                    a.captures.mkdir(parents=True, exist_ok=True)
                    m.p.screenshot(path=a.captures / f'{ample}-{tema}-{q or "portada"}.png', full_page=True)
            m.c.close()
            print(f'{len(PANTALLES)} pantalles a {ample} × {alt}, tema {tema}')
        for ample in (412, 320):
            m = Mobil(nav, ample)
            amb_el_dit(m)
            m.c.close()
            print(f'Les set activitats amb el dit, a {ample} px')
        m = Mobil(nav)
        amb_el_teclat(m)
        print('Les set activitats amb el teclat')
        nav.close()
    print(f'\n{len(mals)} errors' if mals else '\nTot correcte.')
    sys.exit(1 if mals else 0)


if __name__ == '__main__':
    main()
