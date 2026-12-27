#!/usr/bin/env python3
"""
PROJECTE: plecs (Step Quiz, vanilla JS)
FITXER: tests/navegador.py
ROL: Prova el web en un Chrome de debò: totes les pantalles, el dit, el teclat,
     els textos del dibuix, els fulls per imprimir, la guia per al professorat i la
     revisió de frases. No és a tests/run-all.js, perquè GitHub no hi té Playwright:
     s'executa a mà abans de lliurar cap canvi de js/ o css/.
     El DIT va amb esdeveniments tàctils reals (CDP). Amb el ratolí simulat no es
     veia que Chrome desplaçava la pàgina en lloc de moure el punt (27/12/2026).
ÚS: python3 tests/navegador.py [--captures CARPETA]
    Cal: pip install playwright, i un Chrome o Chromium instal·lat.
"""
import argparse
import math
import re
import shutil
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

ARREL = Path(__file__).resolve().parent.parent
URL = (ARREL / 'index.html').as_uri()
IDS = ['punt-mitja', 'atzar', 'equilater', 'tres-angles', 'a4', 'cinc-parts', 'vertex-pla', 'un-tall', 'tetraedre', 'dos-plecs',
       'parabola', 'triseccio', 'capsa']
PANTALLES = [''] + [i + p for i in IDS for p in ('', '-mou', '-rao', '-isi')]
FULLS = {'': 'vertex-pla', '#parabola': 'parabola', '#triseccio': 'triseccio'}  # adreça → activitat on torna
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

    def lloc(self, n=0):
        """On és l'agafador n, en les unitats del dibuix."""
        t = self.p.locator('.manec').nth(n).get_attribute('transform')
        return tuple(float(v) for v in re.findall(r'-?[\d.]+', t))

    def porta(self, x, y, n=0):
        """Arrossega l'agafador n fins al punt (x, y) i mira que tot continuï bé."""
        self.p.evaluate("document.querySelector('svg.full').scrollIntoView({block: 'center'})")
        self.arrossega(self.lloc(n), (x, y))
        self.mira(f'agafador {n} a ({x}, {y})')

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

    def text(self, selector, n=0):
        """El text que es veu, amb espais normals."""
        return (self.p.locator(selector).nth(n).text_content() or '').replace('\xa0', ' ')

    def missatge(self):
        return self.text('.missatge') if self.p.locator('.missatge').count() else ''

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
    """Totes les activitats, de cap a peus, amb el dit."""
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

    m.ves('tres-angles-mou')
    suma = lambda: sum(int(v) for v in re.findall(r': (\d+)°', m.text('.viu'))[:3])
    for x, y in ((8, 17), (13, 12), (5.6, 15)):
        m.porta(x, y)
        ok(suma() == 180, f'tres-angles-mou: amb el vèrtex A a ({x}, {y}) els angles sumen {suma()}')
    ok(m.missatge().startswith('L’angle B és recte'), f'tres-angles-mou: angle recte, i diu «{m.missatge()}»')
    m.porta(1, 9)
    m.fet('angle B obtús')
    m.boto('Posa a baix el costat més llarg')
    m.p.wait_for_timeout(1300)
    ok(m.missatge().startswith('Als dos extrems'), f'tres-angles-mou: triangle girat, i diu «{m.missatge()}»')
    m.porta(20.5, 19)
    m.fet('angle obtús a la dreta')
    m.boto('Posa a baix el costat més llarg')
    m.p.wait_for_timeout(1300)
    m.mira('girat una altra vegada')
    m.ves('tres-angles-rao')
    for x, y in ((1, 1), (20, 11), (10, 20)):
        m.porta(x, y)
    m.ves('tres-angles-isi')
    m.porta(9.6, 15.4, 3)
    m.boto('Els quatre costats són iguals', 'Les dues diagonals són iguals', 'Les dues diagonals són perpendiculars')
    m.fet('diagonals perpendiculars')
    for n, x, y in ((0, 0, 0), (1, 20, 0), (2, 21, 17), (3, 0, 17)):
        m.porta(x, y, n)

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

    m.ves('tetraedre-mou')
    estat = lambda k=1: m.text('.viu', k)
    for x, y, que in ((10, 16.7, 'queda pla'), (12, 18, 'és un tetraedre'), (10, 14, 'no es troben')):
        m.porta(x, y)
        ok(que in estat(), f'tetraedre-mou: amb el vèrtex A a ({x}, {y}) ha de dir «{que}», i diu «{estat()}»')
    m.fet('els tres casos')
    m.boto('Torna’l a plegar')
    m.toca(3, 3)  # un toc a mig plegar
    m.boto('Torna’l a plegar')
    m.p.wait_for_timeout(2200)
    for x, y in ((0, 11), (21, 21), (21, 11), (0, 21)):
        m.porta(x, y)
        for v in (-180, -70, 45, 130):
            m.control(v)
    m.ves('tetraedre-rao')
    for x, y in ((2, 1), (18, 12), (10, 14)):
        m.porta(x, y)
    m.ves('tetraedre-isi')
    m.boto('La meitat', 'Una quarta part', 'Una tercera part')
    m.fet('una tercera part')
    for x, y in ((9, 18), (10.5, 12), (1, 20), (20, 20)):
        m.porta(x, y)
        caixa, dins = (float(v.replace('.', '').replace(',', '.')) for v in re.findall(r'([\d.,]+) cm³', estat()))
        ok(abs(caixa - 3 * dins) <= 0.2, f'tetraedre-isi: amb el vèrtex A a ({x}, {y}) la caixa fa {caixa} i el tetraedre, {dins}')
        for v in (-150, 20, 90):
            m.control(v)

    m.ves('dos-plecs-mou')
    for n, cm, que in ((0, 10, 'Queda pla: el tros de 10 cm'), (0, 9, 'Es pot tancar'), (1, 11, 'Es pot tancar'),
                       (0, 0.5, 'No es pot tancar: el tros de 10,5 cm'), (1, 22, 'el tros de 19 cm'), (0, 22, 'el tros de 19 cm')):
        m.porta(1.5 + 0.9 * cm, 13.1, n)
        ok(que in estat(0), f'dos-plecs-mou: plec {n} a {cm} cm: ha de dir «{que}», i diu «{estat(0)}»')
    m.boto('Fes 200 tires a l’atzar', '1/2', 'Fes 200 tires a l’atzar', '1/3', '1/4')
    m.fet('1/4')
    m.ves('dos-plecs-rao')
    for x, y in ((4, 2), (18, 16), (18, 2), (4, 16)):
        m.porta(x, y)
    m.ves('dos-plecs-isi')
    m.boto('Més petita que 1/4', 'Igual: 1/4', 'Fes 200 tires', 'Més gran que 1/4')
    m.fet('1/2')
    m.boto('Una altra tira', 'Plecs − 1', 'Fes 200 tires')
    ok(m.p.get_by_role('button', name='Plecs − 1', exact=True).is_disabled(), 'dos-plecs-isi: amb dos plecs no se’n pot treure cap més')
    for _ in range(5):
        m.boto('Plecs + 1', 'Fes 200 tires', 'Una altra tira')

    m.ves('parabola-mou')
    m.arrossega((0, 0), (9, 0))
    ok(m.missatge().startswith('Cada plec'), 'parabola-mou: a mitja vora encara no hi ha prou plecs per preguntar')
    m.arrossega((9, 0), (15.9, 0))
    m.boto('Al punt mitjà del plec', 'Al punt del plec més proper al punt F', 'Just a sobre del punt Q')
    m.fet('amb el dit')
    for a, b in ((15.9, 11), (11, 0.2), (0.2, 8)):
        m.arrossega((a, 0), (b, 0))
        m.mira(f'punt Q a {b}')
    m.boto('Torna a començar')
    m.ves('parabola-isi')
    for a, b in (((11, 10), (9, 12)), ((9, 12), (16, 12))):
        m.arrossega(a, b)
        m.mira(f'punt F a {b}')
    m.fet('amb el punt F a dins i a fora')
    for a, b, que in (((16, 12), (18.5, 17), 'fora'), ((18.5, 17), (1, 1), 'fora'), ((1, 1), (8.7, 9), 'al centre'),
                      ((8.6, 9), (13.5, 9), 'sobre'), ((13.6, 9), (7, 6), 'dins')):
        m.arrossega(a, b)
        m.mira(f'punt F a {b}')
        ok(que in m.p.locator('.viu').text_content(), f'parabola-isi: amb el punt F a {b} ha de dir «{que}»')

    m.ves('triseccio-mou')
    for g in (66, 60, 75, 54):
        x = 4 / math.tan(math.radians(g / 3))
        m.arrossega((0, 0), (3, 1.5))
        m.mira('abans d’arribar a la recta r')
        m.arrossega((3, 1.5), (15.5, 4))
        ok('encara no' in m.missatge(), f'triseccio-mou: amb {g}° i el vèrtex a (15,5; 4) encara no és bo')
        m.arrossega((15.5, 4), (x, 4))
        m.p.wait_for_timeout(1300)
        m.fet(f'angle de {g}°')
        ok(f'tres angles de {g // 3}°' in m.missatge(), f'triseccio-mou: {g}° en tres parts')
        m.boto('Un altre angle')
    m.ves('triseccio-isi')
    for k in range(2, 9):
        u = min(7.6 / k, 5.6 / k ** (2 / 3), 3.4)
        m.arrossega((-0.6 * u, -u), (-2 * k ** (1 / 3) * u, -u))
        m.fet(f'arrel cúbica de {k}')
        if k < 8:
            m.boto('Llargada de OB + 1')
    ok(m.missatge().endswith('= 2.'), f'triseccio-isi: l’arrel cúbica de 8 és 2, i diu «{m.missatge()}»')

    m.ves('capsa-mou')
    plec = lambda h: (0.7 + 0.72 * (12 - h), 11.6 + 0.72 * 6)
    m.boto('Aquesta és la de més volum')
    ok('més altura' in m.missatge(), 'capsa-mou: amb 1 cm ha de dir que n’hi ha una de més alta')
    for a, b in ((1, 4.5), (4.5, 5.9), (5.7, 0.1), (0.3, 3)):
        m.arrossega(plec(a), plec(b))
        m.mira(f'altura {b}')
    m.boto('Aquesta és la de més volum')
    ok('menys altura' in m.missatge(), 'capsa-mou: amb 3 cm ha de dir que n’hi ha una de més baixa')
    m.arrossega(plec(3), plec(2))
    m.boto('Aquesta és la de més volum')
    m.fet('2 cm')
    m.ves('capsa-isi')
    m.boto('2 cm', '4,5 cm', '3 cm')
    m.fet('3 cm')
    for v in (6, 17, 24):
        m.control(v)
    ok('1.024' in m.p.locator('.viu').text_content(), 'capsa-isi: amb 24 cm el volum màxim és d’1.024 cm³')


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
    m.ves('tres-angles-mou')
    agafa()
    m.tecles(('ArrowLeft', 16))
    m.fet('amb el teclat')
    m.ves('tres-angles-isi')
    agafa(3)
    for _ in range(12):  # fins que les diagonals són perpendiculars
        if m.missatge().startswith('Ara els quatre'):
            break
        m.tecles(('ArrowLeft', 1))
    m.boto('Les dues diagonals són perpendiculars')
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
    m.ves('tetraedre-mou')
    agafa()
    m.tecles(('ArrowLeft', 16))
    m.fet('amb el teclat')
    m.ves('dos-plecs-mou')
    agafa()
    m.tecles(('ArrowRight', 9))
    ok('Queda pla' in m.text('.viu'), 'dos-plecs-mou: el primer plec s’ha de poder portar a 10 cm amb el teclat')
    m.ves('parabola-mou')
    agafa()
    m.tecles(('ArrowRight', 32))
    m.boto('Just a sobre del punt Q')
    m.fet('amb el teclat')
    m.ves('parabola-isi')
    agafa()
    m.tecles(('ArrowRight', 8))
    m.fet('amb el teclat')
    m.ves('triseccio-mou')
    agafa()
    m.tecles(('ArrowUp', 1), ('ArrowLeft', 23))
    m.p.wait_for_timeout(1300)
    m.fet('amb el teclat')
    m.ves('triseccio-isi')
    agafa()
    for _ in range(60):  # fins que el punt B cau sobre la recta s
        if m.missatge().startswith('Fet!'):
            break
        m.tecles(('ArrowLeft', 1))
    m.fet('amb el teclat')
    m.ves('capsa-mou')
    agafa()
    m.tecles(('ArrowLeft', 10))
    m.boto('Aquesta és la de més volum')
    m.fet('amb el teclat')


def fulls(nav):
    """Els fulls per imprimir: a la pantalla d'un mòbil i al paper (una sola pàgina A4 cada un)."""
    for on, activitat in FULLS.items():
        m = Mobil(nav, 320)
        m.on = 'fulls.html' + on
        m.p.goto((ARREL / 'fulls.html').as_uri() + on)
        m.p.wait_for_timeout(60)
        m.mira()
        ok(m.p.locator(f'a[href="index.html#{activitat}"]').count() == 1, f'{m.on}: no torna a {activitat}')
        m.c.close()
        p = nav.new_page()
        p.goto((ARREL / 'fulls.html').as_uri() + on)
        pagines = len(re.findall(rb'/Type\s*/Page\b(?!s)', p.pdf(prefer_css_page_size=True)))
        ok(pagines == 1, f'fulls.html{on}: ocupa {pagines} pàgines')
        p.close()


def guia(nav):
    """La guia per al professorat: a la pantalla, i al paper amb un full A4 per activitat i la portada."""
    for ample, alt, tema in ((320, 640, 'light'), (412, 780, 'dark'), (1280, 800, 'light')):
        m = Mobil(nav, ample, alt, tema)
        m.on = 'guia.html'
        m.p.goto((ARREL / 'guia.html').as_uri() + '#capsa')
        m.p.wait_for_timeout(200)
        m.mira()
        ok(m.p.evaluate("Math.abs(document.getElementById('capsa').getBoundingClientRect().top)") < alt, 'guia.html#capsa no va a la fitxa')
        m.c.close()
    for tema in ('light', 'dark'):
        c = nav.new_context(color_scheme=tema)
        p = c.new_page()
        p.goto((ARREL / 'guia.html').as_uri())
        p.wait_for_timeout(200)
        pagines = len(re.findall(rb'/Type\s*/Page\b(?!s)', p.pdf(prefer_css_page_size=True)))
        ok(pagines == len(IDS) + 1, f'guia.html ({tema}): {pagines} pàgines, i n’hi ha d’haver {len(IDS) + 1}')
        # Cap fitxa no pot ser més alta que el seu full: el text que sobra quedaria tapat
        p.emulate_media(media='print', color_scheme=tema)
        p.set_viewport_size({'width': 695, 'height': 1000})  # 184 mm
        p.wait_for_timeout(100)
        plenes = p.evaluate('''() => [...document.querySelectorAll('.fitxa')]
            .filter(f => f.scrollHeight > f.clientHeight + 1 || (f.querySelector('.notes') && f.querySelector('.notes').offsetHeight < 60))
            .map(f => f.id || 'portada')''')
        ok(not plenes, f'guia.html ({tema}): fitxes que no caben en un full o no deixen lloc per a notes: {plenes}')
        c.close()


def frases(nav):
    """Amb ?frases=1, cada frase de js/ui/textos.js i de js/ui/textos-guia.js es pot revisar en un sol lloc."""
    p = nav.new_page()
    p.goto((ARREL / 'guia.html').as_uri())  # aquí hi ha carregats tots dos fitxers de textos
    totes = p.evaluate('''() => {
        const r = {};
        (function volta(x, k) {
            if (typeof x === 'string') r[k] = x;
            else if (Array.isArray(x) && typeof x[0] === 'string') x.forEach((f, i) => (r[k + '.' + i] = f));
            else Object.keys(x).forEach(q => volta(x[q], k ? k + '.' + q : q));
        })(window.Textos, '');
        return r;
    }''')
    on = {}
    adreces = ['index.html?frases=1' + ('#' + q if q else '') for q in PANTALLES] + ['fulls.html?frases=1' + f for f in FULLS]
    adreces.append('guia.html?frases=1')
    for a in adreces:
        p.goto('about:blank')
        p.goto(ARREL.as_uri() + '/' + a)
        p.wait_for_timeout(250)
        vistes, caixes = p.evaluate('''() => [
            [...document.querySelectorAll('[data-frase]')]
                .filter(e => !e.closest('[data-sense-frases]') && e.getClientRects().length)
                .map(e => [e.dataset.frase, e.dataset.fraseFont || e.textContent.replace(/\\s+/g, ' ')]),
            document.querySelectorAll('frases-caixa').length,
        ]''')
        ok(len(vistes) == caixes, f'{a}: {len(vistes)} frases i {caixes} caixes')
        for k, t in vistes:
            on.setdefault(k, []).append(a)
            ok(totes.get(k) == t, f'{a}: la frase {k} no és la de textos.js')
    falten = [k for k in totes if k not in on]
    # «Imprimeix» i «Torna a l’activitat» són els mateixos botons a tots els fulls
    repetides = [k for k, v in on.items() if len(v) > 1 and k not in ('fulls.imprimeix', 'fulls.torna')]
    ok(not falten, f'frases que no es poden revisar enlloc: {falten[:10]}')
    ok(not repetides, f'frases que es revisen en més d’un lloc: {repetides[:10]}')
    p.close()
    return len(totes)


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
            print(f'Les {len(IDS)} activitats amb el dit, a {ample} px')
        m = Mobil(nav)
        amb_el_teclat(m)
        print(f'Les {len(IDS)} activitats amb el teclat')
        fulls(nav)
        print(f'{len(FULLS)} fulls per imprimir')
        guia(nav)
        print('La guia per al professorat, a la pantalla i al paper')
        print(f'{frases(nav)} frases, cada una amb un lloc on revisar-la')
        nav.close()
    print(f'\n{len(mals)} errors' if mals else '\nTot correcte.')
    sys.exit(1 if mals else 0)


if __name__ == '__main__':
    main()
