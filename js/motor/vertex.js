/**
 * ============================================================================
 * PROJECTE: plecs (Step Quiz, vanilla JS)
 * FITXER: js/motor/vertex.js
 * ROL: Vertex: plecs que surten d'un mateix punt. Diu si el paper queda pla,
 *      com queda plegat i quins plecs són de muntanya i quins de vall.
 * ARQUITECTURA: Pur, sense DOM. «angles»: llista dels angles entre plecs
 *      consecutius, en graus, que sumen 360. El plec i és el que obre l'angle i.
 *      assigna() aplica el mètode de la demostració del teorema de Kawasaki:
 *      es plega l'angle més petit entre els seus dos veïns, i en queden dos menys.
 * DEPENDÈNCIES: cap
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    var api = fabrica();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.Vertex = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    /** Quants graus queden entre els dos extrems del paper plegat. 0: queda pla. */
    function obertura(angles) {
        return Math.abs(
            angles.reduce(function (s, a, i) {
                return s + (i % 2 ? -a : a);
            }, 0)
        );
    }
    function tanca(angles) {
        return obertura(angles) < 1e-9;
    }

    /** Els sectors un cop plegats: { de, a, cara }, en graus. El primer comença a 0. */
    function plegat(angles) {
        var g = 0;
        return angles.map(function (a, i) {
            var s = { de: g, a: g + (i % 2 ? -a : a), cara: i % 2 ? -1 : 1 };
            g = s.a;
            return s;
        });
    }

    /** 'M' (muntanya) o 'V' (vall) per a cada plec, o null si no es pot plegar pla. */
    function assigna(angles) {
        if (angles.length % 2 || !tanca(angles)) return null;
        var res = [],
            llista = angles.map(function (a, i) {
                return { angle: a, plec: i };
            }),
            torn = 0;
        while (llista.length > 2) {
            var n = llista.length,
                k = 0;
            llista.forEach(function (s, i) {
                if (s.angle < llista[k].angle - 1e-9) k = i;
            });
            var abans = llista[(k + n - 1) % n],
                petit = llista[k],
                despres = llista[(k + 1) % n];
            res[petit.plec] = torn % 2 ? 'V' : 'M';
            res[despres.plec] = torn % 2 ? 'M' : 'V';
            torn++;
            abans.angle = abans.angle - petit.angle + despres.angle;
            llista = llista.filter(function (s) {
                return s !== petit && s !== despres;
            });
        }
        res[llista[0].plec] = res[llista[1].plec] = 'V';
        return res;
    }

    /** Els quatre cercles de fulls.html: dos es poden plegar plans (B i C) i dos no (A i D). */
    var CERCLES = [
        { lletra: 'A', inici: 35, angles: [100, 70, 90, 100] },
        { lletra: 'B', inici: 80, angles: [100, 65, 80, 115] },
        { lletra: 'C', inici: 10, angles: [90, 60, 90, 120] },
        { lletra: 'D', inici: 145, angles: [120, 80, 70, 90] },
    ];

    return { obertura: obertura, tanca: tanca, plegat: plegat, assigna: assigna, CERCLES: CERCLES };
});
