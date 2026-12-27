/**
 * ============================================================================
 * PROJECTE: plecs (Step Quiz, vanilla JS)
 * FITXER: js/ui/guia.js
 * ROL: La guia per al professorat: una portada i un full A4 per activitat, amb
 *      el material, el temps, les solucions i què cal observar.
 * ARQUITECTURA: guia.html#capsa va al full d'una activitat. El dibuix de cada full
 *      és el de «Per què?» amb totes les pistes obertes, llevat de dues activitats
 *      que en tenen un de més útil (DIBUIX). Els textos són a js/ui/textos-guia.js.
 * DEPENDÈNCIES: Vertex, Textos, Comu, Llenc, Activitats
 * ============================================================================
 */
(function () {
    'use strict';
    var C = window.Comu,
        T = window.Textos,
        ACT = window.Activitats,
        PASSOS = ['plega', 'mou', 'rao', 'isi'],
        // Estimació, en minuts, de cada pas: encara no s'ha provat a classe
        MINUTS = {
            'punt-mitja': [10, 10, 20, 15],
            'atzar': [15, 10, 15, 20],
            'equilater': [10, 5, 10, 15],
            'tres-angles': [10, 10, 15, 15],
            'a4': [5, 5, 15, 10],
            'cinc-parts': [10, 10, 15, 15],
            'vertex-pla': [15, 10, 15, 15],
            'un-tall': [20, 10, 15, 10],
            'tetraedre': [20, 10, 15, 15],
            'dos-plecs': [15, 10, 15, 15],
            'parabola': [20, 10, 20, 10],
            'triseccio': [15, 10, 20, 15],
            'capsa': [25, 10, 15, 10],
        },
        FULLS = {
            'vertex-pla': 'fulls.html',
            'parabola': 'fulls.html#parabola',
            'triseccio': 'fulls.html#triseccio',
        },
        ids = Object.keys(ACT).sort(function (a, b) {
            return ACT[a].ordre - ACT[b].ordre;
        }),
        lloc = document.getElementById('guia');

    function durada(id) {
        var m = MINUTS[id];
        return { a: m[0] + m[1] + m[2], b: m[3] };
    }
    function dibuix(pare, caixa, nom) {
        var svg = document.getElementById('plantilla-svg').content.firstElementChild.cloneNode(false);
        svg.setAttribute('class', 'full');
        svg.setAttribute('role', 'img');
        svg.setAttribute('aria-label', nom);
        pare.appendChild(svg);
        return window.Llenc.munta(svg, caixa);
    }

    /** Els quatre cercles del full, i quins queden plans. */
    function cercles(L) {
        window.Vertex.CERCLES.forEach(function (c, i) {
            var o = [4.6 + 9.6 * (i % 2), 15.4 - 9.6 * Math.floor(i / 2)],
                g = c.inici,
                pla = window.Vertex.tanca(c.angles);
            L.cercle(o, 4.2, pla ? 'cercle-pla' : 'cercle-no');
            c.angles.forEach(function (a) {
                var m = L.polar(o, 2.9, g + a / 2);
                L.lin(o, L.polar(o, 4.2, g), 'plec-marcat');
                L.txt([m[0], m[1] - 0.35], a + '°', { dins: true });
                g += a;
            });
            L.txt([o[0] - 4.1, o[1] + 3.2], c.lletra, { nom: true });
        });
    }
    var DIBUIX = {
        'atzar': {
            caixa: ACT.atzar.caixa('mini'),
            pinta: function (L) {
                ACT.atzar.mini(L);
            },
        },
        'vertex-pla': { caixa: [0, 0.6, 18.8, 20.4], pinta: cercles },
    };
    function figura(pare, id) {
        var d = DIBUIX[id],
            r = T[id].rao,
            L = dibuix(pare, d ? d.caixa : ACT[id].caixa('rao'), C.text(id + '.titol'));
        if (d) return d.pinta(L);
        ACT[id].rao({ L: L, C: C, panell: document.createElement('div') })(r.pistes.length, r.passos.length);
    }

    /** repetit: el títol ja s'ha pogut revisar (?frases=1) a la primera fitxa. */
    function apartat(pare, clau, repetit) {
        var s = C.el('section', 'apartat', pare),
            h = C.el('h3', '', s);
        if (repetit) h.setAttribute('data-sense-frases', '');
        C.diu(h, 'guia.' + clau);
        return s;
    }
    function llista(pare, claus, nom) {
        var ul = C.el('ul', '', pare);
        claus.forEach(function (c) {
            C.diu(C.el('li', '', ul), nom + '.' + c);
        });
    }
    /** Un text per pas, amb el nom del pas al davant. */
    function passos(pare, clau) {
        var dl = C.el('dl', '', pare);
        PASSOS.forEach(function (p) {
            C.el('dt', '', dl, T.web.passos[p]).setAttribute('data-sense-frases', '');
            C.diu(C.el('dd', '', dl), clau + '.' + p);
        });
    }
    function peu(pare) {
        C.el('p', 'peu-fitxa', pare, 'plecs.step-quiz.net · contingut CC BY-NC-SA 4.0').setAttribute(
            'data-sense-frases',
            ''
        );
    }

    function portada() {
        var f = C.el('article', 'fitxa portada', lloc),
            cap = C.el('header', 'capcalera', f);
        C.diu(C.el('h1', '', cap), 'guia.titol');
        C.paragraf(cap, 'guia.intro');
        C.diu(
            C.boto(
                C.el('p', 'accions', cap),
                '',
                function () {
                    window.print();
                },
                'boto primari'
            ),
            'guia.imprimeix'
        );
        var t = C.el('table', '', f),
            fila = C.el('tr', '', C.el('thead', '', t)),
            cos = C.el('tbody', '', t);
        ['activitat', 'curs', 'minuts', 'full'].forEach(function (k) {
            C.diu(C.el('th', '', fila), 'guia.' + k).scope = 'col';
        });
        ids.forEach(function (id) {
            var tr = C.el('tr', '', cos),
                m = durada(id);
            tr.setAttribute('data-sense-frases', '');
            C.el('a', '', C.el('td', '', tr), C.text(id + '.titol')).href = '#' + id;
            C.el('td', '', tr, C.text(id + '.curs').replace(/^Des de /, ''));
            C.el('td', 'num', tr, m.a + ' + ' + m.b);
            var on = C.el('td', '', tr);
            if (FULLS[id]) C.el('a', '', on, FULLS[id].replace('.html', '')).href = FULLS[id];
        });
        passos(apartat(f, 'passos'), 'guia');
        llista(apartat(f, 'aula'), Object.keys(T.guia.aules), 'guia.aules');
        peu(f);
    }

    function fitxa(id, i) {
        var f = C.el('article', 'fitxa', lloc),
            cap = C.el('header', 'capcalera', f),
            clau = 'guia.' + id,
            m = durada(id);
        f.id = id;
        cap.setAttribute('data-sense-frases', '');
        C.el('p', 'curs', cap, C.text(id + '.curs'));
        C.diu(C.el('h2', '', cap), id + '.titol');
        C.el('a', '', C.el('p', 'adreca', cap), 'plecs.step-quiz.net/#' + id).href = 'index.html#' + id;
        C.paragraf(f, clau + '.mates', 'mates');
        var cos = C.el('div', 'cos-fitxa', f),
            un = C.el('div', 'columna', cos),
            dos = C.el('div', 'columna', cos),
            s;
        figura(C.el('div', 'zona-full', un), id);
        s = apartat(un, 'material', i);
        C.paragraf(s, clau + '.material');
        if (FULLS[id])
            C.el('a', '', C.el('p', 'adreca', s), 'plecs.step-quiz.net/' + FULLS[id].replace('.html', '')).href =
                FULLS[id];
        s = apartat(un, 'temps', i);
        if (i) s.setAttribute('data-sense-frases', '');
        C.paragraf(s, 'guia.durada', '', m);
        passos(apartat(dos, 'solucions', i), clau + '.solucions');
        llista(apartat(dos, 'observa', i), Object.keys(T.guia[id].observa), clau + '.observa');
        C.el('h3', '', C.el('section', 'notes', f), 'Notes'); // només al paper: espai per escriure-hi
        peu(f);
    }

    portada();
    ids.forEach(fitxa);
})();
