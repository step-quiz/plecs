/**
 * ============================================================================
 * PROJECTE: plecs (Step Quiz, vanilla JS)
 * FITXER: js/ui/fulls.js
 * ROL: Els fulls A4 per imprimir de les tres activitats que necessiten un dibuix
 *      abans de plegar. Al paper, una unitat del dibuix és 1 cm (css/fulls.css).
 * ARQUITECTURA: Un full per adreça, i cada un ocupa una sola pàgina:
 *        fulls.html              els quatre cercles de «Es pot plegar pla?» (no diu
 *                                quins queden plans: això ho troba l'alumne)
 *        fulls.html#parabola     la recta r, el punt F i les marques
 *        fulls.html#triseccio    el quadrat amb l'angle i la recta r
 * DEPENDÈNCIES: Vertex, Textos, Comu, Llenc
 * ============================================================================
 */
(function () {
    'use strict';
    var C = window.Comu,
        full = document.getElementById('full');

    function dibuix(pare, classe, caixa, nom) {
        var svg = document.getElementById('plantilla-svg').content.firstElementChild.cloneNode(false);
        svg.setAttribute('class', classe);
        svg.setAttribute('role', 'img');
        svg.setAttribute('aria-label', nom);
        pare.appendChild(svg);
        return window.Llenc.munta(svg, caixa);
    }

    function cercles() {
        var R = 4.3,
            files = C.el('div', 'cercles', full);
        window.Vertex.CERCLES.forEach(function (c) {
            var L = dibuix(
                    files,
                    'dibuix',
                    [-4.4, -4.4, 4.4, 4.4],
                    'Cercle ' + c.lletra + ', amb plecs que formen angles de ' + c.angles.join('°, ') + '°'
                ),
                g = c.inici,
                gran = 0,
                mig = 0;
            L.cercle([0, 0], R, 'vora');
            c.angles.forEach(function (a) {
                L.lin([0, 0], L.polar([0, 0], R, g), 'linia');
                // La lletra va al sector més gran, a prop de la vora
                if (a > gran) {
                    gran = a;
                    mig = g + a / 2;
                }
                g += a;
            });
            L.cercle([0, 0], 0.09, 'centre');
            var p = L.polar([0, 0], R * 0.76, mig);
            L.txt([p[0], p[1] - 0.2], c.lletra, { nom: true });
        });
    }

    function parabola() {
        var L = dibuix(full, 'dibuix ample', [0, -0.9, 18.6, 20], 'La recta r, amb 19 marques, i el punt F a 4 cm'),
            F = [9.3, 4];
        L.lin([0, 0], [18.6, 0], 'tall');
        for (var i = -9; i <= 9; i++) L.lin([F[0] + i, 0], [F[0] + i, i ? 0.35 : 0.6], 'marca');
        L.cercle(F, 0.11, 'centre');
        L.txt([F[0] + 0.3, F[1] - 0.2], 'F', { nom: true, a: 'start' });
        L.txt([18.5, 0.75], 'r', { nom: true, a: 'end' });
    }

    function triseccio() {
        var L = dibuix(
                full,
                'dibuix quadrat-16',
                [-1.1, -0.6, 16.2, 16.2],
                'Un quadrat amb un angle al vèrtex O, la recta r i els punts A i B de la vora esquerra'
            ),
            g = (66 * Math.PI) / 180;
        L.pol(
            [
                [0, 0],
                [16, 0],
                [16, 16],
                [0, 16],
            ],
            'vora'
        );
        L.lin([0, 0], [16 / Math.tan(g), 16], 'solida');
        L.lin([0, 4], [16, 4], 'solida');
        [
            [0, 'O'],
            [4, 'B'],
            [8, 'A'],
        ].forEach(function (p) {
            L.cercle([0, p[0]], 0.12, 'centre');
            // Dins del quadrat, perquè la lletra no es perdi en retallar
            L.txt([p[0] ? 0.35 : 1.1, p[0] ? p[0] + 0.25 : 0.25], p[1], { nom: true, a: 'start' });
        });
        L.txt([15.7, 4.25], 'r', { nom: true, a: 'end' });
    }

    var FULLS = {
        '': { clau: 'fulls', torna: 'vertex-pla', pinta: cercles },
        'parabola': { clau: 'fulls.parabola', torna: 'parabola', pinta: parabola },
        'triseccio': { clau: 'fulls.triseccio', torna: 'triseccio', pinta: triseccio },
    };

    function pinta() {
        var f = FULLS[location.hash.slice(1)] || FULLS[''],
            cap,
            accions;
        full.textContent = '';
        cap = C.el('header', 'capcalera', full);
        C.diu(C.el('h1', '', cap), f.clau + '.titol');
        C.paragraf(cap, f.clau + '.instruccions');
        document.title = C.text(f.clau + '.titol') + ' · Plecs';
        accions = C.el('div', 'accions', full);
        C.diu(
            C.boto(
                accions,
                '',
                function () {
                    window.print();
                },
                'boto primari'
            ),
            'fulls.imprimeix'
        );
        C.diu(C.el('a', 'boto', accions), 'fulls.torna').href = 'index.html#' + f.torna;
        f.pinta();
    }
    window.addEventListener('hashchange', pinta);
    pinta();
})();
