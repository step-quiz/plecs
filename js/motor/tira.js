/**
 * ============================================================================
 * PROJECTE: plecs (Step Quiz, vanilla JS)
 * FITXER: js/motor/tira.js
 * ROL: Tira: dividir una tira en n parts iguals (n senar) a partir d'una marca
 *      feta a ull. Cada plec porta un extrem fins a l'última marca, i la marca
 *      nova és el punt mitjà. Mètode de Shuzo Fujimoto.
 * ARQUITECTURA: Pur, sense DOM. La tira va de 0 a 1. La marca j vol dir j/n.
 *      Es plega sempre la banda que té un nombre parell de parts: 'E' (esquerra)
 *      si j és parell, 'D' (dreta) si j és senar.
 * DEPENDÈNCIES: cap
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    var api = fabrica();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.Tira = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    function costat(j) {
        return j % 2 ? 'D' : 'E';
    }
    /** La marca que surt en plegar: el punt mitjà entre x i l'extrem. */
    function plec(x, c) {
        return c === 'D' ? (x + 1) / 2 : x / 2;
    }
    function seguent(j, n) {
        return j % 2 ? (j + n) / 2 : j / 2;
    }
    /** Els plecs que porten de 1/n fins a 1/n una altra vegada: [{ c, j }]. */
    function volta(n) {
        var j = 1,
            r = [];
        do {
            var c = costat(j);
            j = seguent(j, n);
            r.push({ c: c, j: j });
        } while (j !== 1);
        return r;
    }
    /** El període de 1/n en binari: els plecs llegits al revés, D = 1 i E = 0. */
    function periode(n) {
        return volta(n)
            .map(function (p) {
                return p.c === 'D' ? '1' : '0';
            })
            .reverse()
            .join('');
    }

    return { costat: costat, plec: plec, seguent: seguent, volta: volta, periode: periode };
});
