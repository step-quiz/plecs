/**
 * ============================================================================
 * PROJECTE: plecs (Step Quiz, vanilla JS)
 * FITXER: js/motor/trossos.js
 * ROL: Una tira de paper plegada per uns quants llocs: quant fa cada tros, si amb
 *      tots els trossos es pot tancar un polígon, i quina forma té tancada o oberta.
 * ARQUITECTURA: Funcions pures, sense DOM. Els plecs són distàncies a l'extrem
 *      esquerre, en qualsevol ordre.
 * DEPENDÈNCIES: cap
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    var api = fabrica();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.Trossos = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    /** Els trossos d'una tira de llargada total, d'esquerra a dreta. */
    function talla(plecs, total) {
        var p = [0].concat(
            plecs.slice().sort(function (a, b) {
                return a - b;
            }),
            [total]
        );
        return p.slice(1).map(function (v, i) {
            return v - p[i];
        });
    }
    function suma(t) {
        return t.reduce(function (s, v) {
            return s + v;
        }, 0);
    }
    /** Quant falta al tros més llarg per arribar a la meitat: positiu si el polígon es tanca, 0 si queda pla. */
    function marge(t) {
        return suma(t) / 2 - Math.max.apply(null, t);
    }
    function tanca(t) {
        return marge(t) > 1e-9;
    }

    /**
     * El polígon que té aquests costats i els vèrtexs sobre una circumferència, amb el costat
     * «base» (si no es diu, el més llarg) a baix i horitzontal, des del punt (0, 0).
     * El costat i va del punt i al punt i + 1. null si no es tanca.
     */
    function poligon(t, base) {
        if (!tanca(t)) return null;
        var m = Math.max.apply(null, t),
            llarg = t.indexOf(m),
            r0 = m / 2,
            r1 = suma(t) * 1e4,
            angle = function (v, r) {
                return Math.asin(Math.min(1, v / (2 * r)));
            },
            // El centre és dins del polígon si, amb el radi més petit, els angles ja omplen la volta
            dins =
                suma(
                    t.map(function (v) {
                        return angle(v, r0);
                    })
                ) >= Math.PI,
            falta = function (r) {
                // Creix amb el radi: 0 quan el polígon es tanca
                var s = 0;
                t.forEach(function (v, i) {
                    s += i === llarg ? (dins ? angle(v, r) : -angle(v, r)) : angle(v, r);
                });
                return dins ? Math.PI - s : s;
            };
        for (var k = 0; k < 200; k++) {
            var r = Math.sqrt(r0 * r1);
            if (falta(r) < 0) r0 = r;
            else r1 = r;
        }
        var g = 0,
            p = [];
        t.forEach(function (v, i) {
            p.push([r0 * Math.cos(g), r0 * Math.sin(g)]);
            g += 2 * angle(v, r0) * (i === llarg && !dins ? -1 : 1);
        });
        // Gira'l perquè la base quedi a baix
        base = base === undefined ? llarg : base;
        var a = p[base],
            b = p[(base + 1) % p.length],
            co = (b[0] - a[0]) / t[base],
            si = (b[1] - a[1]) / t[base];
        p = p.map(function (q) {
            var x = q[0] - a[0],
                y = q[1] - a[1];
            return [co * x + si * y, co * y - si * x];
        });
        var amunt = Math.max.apply(
            null,
            p.map(function (q) {
                return q[1];
            })
        );
        return amunt > 1e-9
            ? p
            : p.map(function (q) {
                  return [q[0], -q[1]];
              });
    }

    /**
     * Una tira que no es pot tancar: el tros més llarg, a baix i horitzontal des del punt (0, 0), i els
     * altres, estirats per damunt des dels seus dos extrems i un xic aixecats perquè es vegin.
     * Torna un segment [p, q] per a cada tros: entre els dos caps de la tira queda un forat.
     */
    function oberta(t) {
        var m = Math.max.apply(null, t),
            llarg = t.indexOf(m),
            co = Math.cos(Math.PI / 15),
            si = Math.sin(Math.PI / 15),
            s = [],
            p = [0, 0],
            q,
            i;
        s[llarg] = [
            [0, 0],
            [m, 0],
        ];
        for (i = llarg - 1; i >= 0; i--) {
            q = [p[0] + t[i] * co, p[1] + t[i] * si];
            s[i] = [q, p];
            p = q;
        }
        p = [m, 0];
        for (i = llarg + 1; i < t.length; i++) {
            q = [p[0] - t[i] * co, p[1] + t[i] * si];
            s[i] = [p, q];
            p = q;
        }
        return s;
    }

    /** Probabilitat de poder tancar un polígon amb n trossos, amb els plecs a l'atzar: 1 − n/2ⁿ⁻¹, com a fracció [p, q]. */
    function probabilitat(n) {
        var q = Math.pow(2, n - 1),
            p = q - n;
        while (p % 2 === 0 && q % 2 === 0) {
            p /= 2;
            q /= 2;
        }
        return [p, q];
    }

    return {
        talla: talla,
        marge: marge,
        tanca: tanca,
        poligon: poligon,
        oberta: oberta,
        probabilitat: probabilitat,
    };
});
