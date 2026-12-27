/**
 * ============================================================================
 * PROJECTE: plecs (Step Quiz, vanilla JS)
 * FITXER: js/motor/plec.js
 * ROL: Plec: el motor d'un sol plec. Un full és un polígon convex; un plec porta
 *      un punt A del full a un punt P. La línia del plec és la mediatriu del
 *      segment AP, i la part del full que queda a la banda de A es reflecteix.
 * ARQUITECTURA: Pur, sense DOM (es prova amb Node). Unitats: cm de paper, y cap
 *      amunt. Punt: [x, y]. Script clàssic amb exportació dual.
 *   Recta: { n: [a, b], d } amb (a, b) unitari i a·x + b·y = d. El costat
 *   negatiu (a·x + b·y < d) és el que es plega: hi ha el punt A.
 *   Capes: un full plegat més d'una vegada és una llista de capes, de baix a
 *   dalt: { lloc: polígon on és ara, m: isometria del full obert al lloc, cara: 1 | -1 }.
 * DEPENDÈNCIES: cap
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    var api = fabrica();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.Plec = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var EPS = 1e-9;

    function mediatriu(A, P) {
        var dx = P[0] - A[0],
            dy = P[1] - A[1],
            l = Math.hypot(dx, dy);
        if (l < EPS) return null;
        var n = [dx / l, dy / l];
        return { n: n, d: (n[0] * (A[0] + P[0]) + n[1] * (A[1] + P[1])) / 2 };
    }

    /** Distància amb signe del punt a la recta. */
    function distancia(q, r) {
        return r.n[0] * q[0] + r.n[1] * q[1] - r.d;
    }

    /**
     * La part del full que es mou, vista des de dalt quan ha girat un angle t
     * (de 0, pla, a π, plegada): la distància a la línia del plec es multiplica
     * per cos t. Amb t = π és la reflexió.
     */
    function gira(q, r, t) {
        var k = distancia(q, r) * (1 - Math.cos(t));
        return [q[0] - k * r.n[0], q[1] - k * r.n[1]];
    }
    function reflecteix(q, r) {
        return gira(q, r, Math.PI);
    }

    /** Talla un polígon convex per la recta: { mou, queda, talls }. */
    function parteix(poligon, r) {
        var mou = [],
            queda = [],
            talls = [];
        for (var i = 0; i < poligon.length; i++) {
            var a = poligon[i],
                b = poligon[(i + 1) % poligon.length],
                da = distancia(a, r),
                db = distancia(b, r);
            if (da <= EPS) mou.push(a);
            if (da >= -EPS) queda.push(a);
            if (Math.abs(da) <= EPS) talls.push(a);
            if ((da < -EPS && db > EPS) || (da > EPS && db < -EPS)) {
                var k = da / (da - db),
                    q = [a[0] + k * (b[0] - a[0]), a[1] + k * (b[1] - a[1])];
                mou.push(q);
                queda.push(q);
                talls.push(q);
            }
        }
        return { mou: mou, queda: queda, talls: talls };
    }

    /** El plec que porta el punt A del full al punt P. null si P és A. */
    function plega(full, A, P) {
        var r = mediatriu(A, P);
        if (!r) return null;
        var p = parteix(full, r);
        return {
            recta: r,
            mou: p.mou, // la part que es plega, on era
            queda: p.queda, // la part que no es mou
            solapa: p.mou.map(function (q) {
                return reflecteix(q, r);
            }), // la part que es plega, on va a parar
            talls: p.talls, // els extrems de la línia del plec
            costats: p.mou.length, // quants costats té la solapa
        };
    }

    function area(p) {
        var s = 0;
        for (var i = 0; i < p.length; i++) {
            var a = p[i],
                b = p[(i + 1) % p.length];
            s += a[0] * b[1] - b[0] * a[1];
        }
        return Math.abs(s) / 2;
    }

    function quadrat(c) {
        return [
            [0, 0],
            [c, 0],
            [c, c],
            [0, c],
        ];
    }

    /**
     * Mides del plec de Haga: el vèrtex A = (0, 0) d'un quadrat de costat c va al
     * punt (x, c) del costat de dalt, amb 0 < x < c.
     *   baix, dalt, plegat: els costats del triangle rectangle de l'esquerra.
     *   tall: distància del cantó de dalt a la dreta fins on la vora plegada
     *   talla el costat dret.
     */
    function haga(c, x) {
        var baix = (c * c - x * x) / (2 * c);
        return { baix: baix, dalt: x, plegat: c - baix, tall: (2 * x * c) / (c + x) };
    }

    /** La recta que passa per p i q. El costat negatiu és el de l'esquerra de p → q. */
    function recta(p, q) {
        var dx = q[0] - p[0],
            dy = q[1] - p[1],
            l = Math.hypot(dx, dy),
            n = [dy / l, -dx / l];
        return { n: n, d: n[0] * p[0] + n[1] * p[1] };
    }

    // ── Diversos plecs, un darrere l'altre ─────────────────────────────────
    function aplica(m, q) {
        return [m[0] * q[0] + m[2] * q[1] + m[4], m[1] * q[0] + m[3] * q[1] + m[5]];
    }
    function reflexioDespres(r, m) {
        var a = r.n[0],
            b = r.n[1],
            s = [1 - 2 * a * a, -2 * a * b, -2 * a * b, 1 - 2 * b * b],
            t = aplica([s[0], s[1], s[2], s[3], 2 * a * r.d, 2 * b * r.d], [m[4], m[5]]);
        return [
            s[0] * m[0] + s[2] * m[1],
            s[1] * m[0] + s[3] * m[1],
            s[0] * m[2] + s[2] * m[3],
            s[1] * m[2] + s[3] * m[3],
            t[0],
            t[1],
        ];
    }
    function capes(poligon) {
        return [{ lloc: poligon, m: [1, 0, 0, 1, 0, 0], cara: 1 }];
    }
    /** Plega totes les capes per la recta: es mou la part del costat negatiu, i queda a sobre. */
    function plegaCapes(llista, r) {
        var queden = [],
            mouen = [];
        llista.forEach(function (c) {
            var p = parteix(c.lloc, r);
            if (area(p.queda) > 1e-7) queden.push({ lloc: p.queda, m: c.m, cara: c.cara });
            if (area(p.mou) > 1e-7)
                mouen.push({
                    lloc: p.mou.map(function (q) {
                        return reflecteix(q, r);
                    }),
                    m: reflexioDespres(r, c.m),
                    cara: -c.cara,
                });
        });
        return queden.concat(mouen.reverse());
    }
    /** El tros del segment pq (del full obert) que es veu a una capa, ja al seu lloc. null si no n'hi ha. */
    function segmentACapa(capa, p, q) {
        var a = aplica(capa.m, p),
            b = aplica(capa.m, q),
            pol = capa.lloc,
            t0 = 0,
            t1 = 1,
            gir = 0;
        for (var k = 0; k < pol.length; k++) {
            var u0 = pol[k],
                v0 = pol[(k + 1) % pol.length];
            gir += u0[0] * v0[1] - v0[0] * u0[1];
        }
        for (var i = 0; i < pol.length; i++) {
            var u = pol[i],
                v = pol[(i + 1) % pol.length],
                nx = -(v[1] - u[1]) * (gir > 0 ? 1 : -1),
                ny = (v[0] - u[0]) * (gir > 0 ? 1 : -1),
                fa = nx * (a[0] - u[0]) + ny * (a[1] - u[1]),
                fb = nx * (b[0] - u[0]) + ny * (b[1] - u[1]);
            if (fa < -EPS && fb < -EPS) return null;
            if (fa < -EPS) t0 = Math.max(t0, fa / (fa - fb));
            else if (fb < -EPS) t1 = Math.min(t1, fa / (fa - fb));
        }
        if (t1 - t0 < 1e-7) return null;
        var en = function (t) {
            return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
        };
        return [en(t0), en(t1)];
    }
    /** Quantes rectes diferents contenen aquests segments. */
    function rectesDe(segments) {
        var vistes = [];
        segments.forEach(function (s) {
            var r = recta(s[0], s[1]),
                g = r.n[0] < -1e-6 || (Math.abs(r.n[0]) <= 1e-6 && r.n[1] < 0) ? -1 : 1,
                v = [g * r.n[0], g * r.n[1], g * r.d];
            if (
                !vistes.some(function (w) {
                    return Math.hypot(w[0] - v[0], w[1] - v[1], w[2] - v[2]) < 1e-5;
                })
            )
                vistes.push(v);
        });
        return vistes.length;
    }

    /** Punts a l'atzar amb llavor (mulberry32): sempre la mateixa llista. */
    function atzar(llavor) {
        var s = llavor >>> 0;
        return function () {
            s = (s + 0x6d2b79f5) >>> 0;
            var t = Math.imul(s ^ (s >>> 15), 1 | s);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    return {
        mediatriu: mediatriu,
        distancia: distancia,
        gira: gira,
        reflecteix: reflecteix,
        parteix: parteix,
        plega: plega,
        area: area,
        quadrat: quadrat,
        haga: haga,
        recta: recta,
        capes: capes,
        plegaCapes: plegaCapes,
        segmentACapa: segmentACapa,
        rectesDe: rectesDe,
        atzar: atzar,
    };
});
