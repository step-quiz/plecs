/**
 * ============================================================================
 * PROJECTE: plecs (Step Quiz, vanilla JS)
 * FITXER: js/ui/fulls.js
 * ROL: El full A4 per imprimir de «Es pot plegar pla?»: quatre cercles amb
 *      quatre plecs marcats. No diu quins queden plans: això ho troba l'alumne.
 * ARQUITECTURA: Dibuixa els cercles de Vertex.CERCLES, un per SVG. Al paper, una
 *      unitat del dibuix és 1 cm (css/fulls.css).
 * DEPENDÈNCIES: Vertex, Textos, Comu, Llenc
 * ============================================================================
 */
(function () {
    'use strict';
    var C = window.Comu,
        full = document.getElementById('full'),
        cap = C.el('header', 'capcalera', full),
        accions = C.el('div', 'accions', full),
        cercles = C.el('div', 'cercles', full),
        R = 4.3; // cm

    C.diu(C.el('h1', '', cap), 'fulls.titol');
    C.paragraf(cap, 'fulls.instruccions');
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
    C.diu(C.el('a', 'boto', accions), 'fulls.torna').href = 'index.html#vertex-pla';

    window.Vertex.CERCLES.forEach(function (c) {
        var svg = document.getElementById('plantilla-svg').content.firstElementChild.cloneNode(false),
            g = c.inici,
            gran = 0,
            L;
        svg.setAttribute('class', 'cercle');
        svg.setAttribute('role', 'img');
        svg.setAttribute(
            'aria-label',
            'Cercle ' + c.lletra + ', amb plecs que formen angles de ' + c.angles.join('°, ') + '°'
        );
        cercles.appendChild(svg);
        L = window.Llenc.munta(svg, [-4.4, -4.4, 4.4, 4.4]);
        L.cercle([0, 0], R, 'vora');
        c.angles.forEach(function (a, i) {
            L.lin([0, 0], L.polar([0, 0], R, g), 'linia');
            // La lletra va al sector més gran, a prop de la vora
            if (a > c.angles[gran] || i === 0) {
                gran = i;
                c.mig = g + a / 2;
            }
            g += a;
        });
        L.cercle([0, 0], 0.09, 'centre');
        var p = L.polar([0, 0], R * 0.76, c.mig);
        L.txt([p[0], p[1] - 0.2], c.lletra, { nom: true });
    });
})();
