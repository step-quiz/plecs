/**
 * ============================================================================
 * PROJECTE: plecs (Step Quiz, vanilla JS)
 * FITXER: js/motor/tall.js
 * ROL: Tall: plegar un full per les tres bisectrius d'un triangle (i per la
 *      perpendicular de l'incentre al costat AB) fins que els tres costats
 *      queden sobre la recta AC.
 * ARQUITECTURA: Pur, sense DOM. Els quatre plecs surten de l'incentre I i
 *      divideixen el full en quatre sectors rígids. plegat(A, B, C, t) dona una
 *      matriu de gir (3 × 3, per columnes) per a cada sector, amb t de 0 (pla) a
 *      1 (plegat del tot). El sector CA no es mou. El sector AT gira un angle
 *      π·t al voltant de IA, i la posició de IB surt de resoldre el quadrilàter
 *      esfèric: els angles entre plecs veïns no canvien mai.
 * DEPENDÈNCIES: cap
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    var api = fabrica();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.Tall = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    function dist(p, q) {
        return Math.hypot(p[0] - q[0], p[1] - q[1]);
    }
    function incentre(A, B, C) {
        var a = dist(B, C),
            b = dist(A, C),
            c = dist(A, B),
            s = a + b + c;
        return [(a * A[0] + b * B[0] + c * C[0]) / s, (a * A[1] + b * B[1] + c * C[1]) / s];
    }
    /** El peu de la perpendicular de P a la recta AB. */
    function peu(P, A, B) {
        var d = [B[0] - A[0], B[1] - A[1]],
            k = ((P[0] - A[0]) * d[0] + (P[1] - A[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1]);
        return [A[0] + k * d[0], A[1] + k * d[1]];
    }

    // ── Vectors de tres coordenades ────────────────────────────────────────
    function esc(u, v) {
        return u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
    }
    function vec(u, v) {
        return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    }
    function comb(a, u, b, v, c, w) {
        return [0, 1, 2].map(function (i) {
            return a * u[i] + b * v[i] + (c ? c * w[i] : 0);
        });
    }
    /** Gira v un angle g al voltant de l'eix unitari e. */
    function gira(v, e, g) {
        var c = Math.cos(g);
        return comb(c, v, Math.sin(g), vec(e, v), esc(e, v) * (1 - c), e);
    }
    function unitari(I, P) {
        var l = dist(I, P);
        return [(P[0] - I[0]) / l, (P[1] - I[1]) / l, 0];
    }
    /** La matriu (columnes) que porta el parell pla (u, v) al parell (u2, v2), amb el mateix angle. */
    function porta(u, v, u2, v2) {
        var d = u[0] * v[1] - u[1] * v[0],
            col = function (x, y) {
                return comb((x * v[1] - y * v[0]) / d, u2, (u[0] * y - u[1] * x) / d, v2);
            },
            i = col(1, 0),
            j = col(0, 1);
        return [i, j, vec(i, j)];
    }

    function plegat(A, B, C, t) {
        var I = incentre(A, B, C),
            T = peu(I, A, B),
            a = unitari(I, A),
            b = unitari(I, B),
            c = unitari(I, C),
            d = unitari(I, T),
            sentit = a[0] * d[1] - a[1] * d[0] > 0 ? 1 : -1,
            id = [
                [1, 0, 0],
                [0, 1, 0],
                [0, 0, 1],
            ],
            d2 = d,
            b2 = b;
        if (t > 0) {
            d2 = gira(d, a, sentit * Math.PI * Math.min(t, 1));
            var g = esc(c, d2),
                p = esc(b, c),
                q = esc(b, d),
                k = 1 - g * g,
                n = vec(c, d2),
                x = (p - g * q) / k,
                y = (q - g * p) / k,
                z = Math.sqrt(Math.max(0, 1 - (x * x + y * y + 2 * x * y * g)) / esc(n, n));
            b2 = comb(x, c, y, d2, sentit * z, n);
        }
        return {
            I: I,
            T: T,
            sectors: [
                { de: 'C', a: 'A', u: c, v: a, m: id },
                { de: 'A', a: 'T', u: a, v: d, m: porta(a, d, a, d2) },
                { de: 'T', a: 'B', u: d, v: b, m: porta(d, b, d2, b2) },
                { de: 'B', a: 'C', u: b, v: c, m: porta(b, c, b2, c) },
            ],
        };
    }
    /** On va a parar un punt del full obert que és al sector s: [x, y, z]. */
    function on(P, I, s) {
        var r = comb(P[0] - I[0], s.m[0], P[1] - I[1], s.m[1]);
        return [r[0] + I[0], r[1] + I[1], r[2]];
    }

    return { incentre: incentre, peu: peu, plegat: plegat, on: on, dist: dist };
});
