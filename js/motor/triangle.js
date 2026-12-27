/**
 * ============================================================================
 * PROJECTE: plecs (Step Quiz, vanilla JS)
 * FITXER: js/motor/triangle.js
 * ROL: Un triangle de paper amb el costat BC horitzontal, a baix. Dona:
 *        - els seus angles, en graus enters, segons on és el vèrtex A;
 *        - on cauen els vèrtexs d'un quadrilàter plegat pels punts mitjans;
 *        - com es tanca plegat per les tres línies que uneixen els punts mitjans
 *          (un tetraedre, un full pla o res), i la caixa on cap el tetraedre.
 * ARQUITECTURA: Funcions pures, sense DOM. Punts [x, y] o [x, y, z]. Els angles
 *      que es donen i es tornen són en graus; els girs de les solapes, en radians.
 * DEPENDÈNCIES: cap
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    var api = fabrica();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.Triangle = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    var G = Math.PI / 180;

    function mig(p, q) {
        return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    }
    function llarg(p, q) {
        return Math.hypot(p[0] - q[0], p[1] - q[1]);
    }

    /** El vèrtex A del triangle que té els angles b i c (en graus) als vèrtexs B i C. */
    function vertex(B, C, b, c) {
        var k = ((C[0] - B[0]) * Math.sin(c * G)) / Math.sin((b + c) * G);
        return [B[0] + k * Math.cos(b * G), B[1] + k * Math.sin(b * G)];
    }

    /**
     * El punt q, portat a la zona on es pot moure el vèrtex A: dins de [x0, y0, x1, y1] i prou
     * amunt perquè els angles dels vèrtexs B i C no baixin de min graus.
     */
    function limita(q, B, C, zona, min) {
        var x = Math.max(zona[0], Math.min(zona[2], q[0])),
            t = Math.tan(min * G);
        return [x, Math.max(B[1] + t * Math.max(C[0] - x, x - B[0]), zona[1], Math.min(zona[3], q[1]))];
    }

    /**
     * Els angles { a, b, c } del triangle amb el vèrtex A a prop del punt q, en graus
     * enters: així la suma sempre és exactament 180. Cap angle no baixa de min, i a
     * 2 graus d'un angle recte, l'angle és recte.
     */
    function graus(B, C, q, min) {
        var b = Math.round(Math.atan2(Math.max(0, q[1] - B[1]), q[0] - B[0]) / G),
            c = Math.round(Math.atan2(Math.max(0, q[1] - C[1]), C[0] - q[0]) / G);
        function recte(v) {
            return Math.abs(v - 90) <= 2 ? 90 : v;
        }
        b = recte(Math.max(min, Math.min(180 - 2 * min, b)));
        c = recte(Math.max(min, Math.min(180 - min - b, c)));
        if (b + c > 180 - min) c = 180 - min - b;
        if (b !== 90 && c !== 90 && Math.abs(180 - b - c - 90) <= 2 && 90 - b >= min) c = 90 - b;
        return { a: 180 - b - c, b: b, c: c };
    }

    /**
     * Un quadrilàter plegat pels quatre costats del paral·lelogram dels punts mitjans.
     * Torna { mig: els punts mitjans, cau: on va a parar cada vèrtex }.
     */
    function quadrilater(P) {
        var m = P.map(function (p, i) {
            return mig(p, P[(i + 1) % 4]);
        });
        return {
            mig: m,
            cau: P.map(function (p, i) {
                var u = m[(i + 3) % 4],
                    v = m[i],
                    d = [v[0] - u[0], v[1] - u[1]],
                    t = ((p[0] - u[0]) * d[0] + (p[1] - u[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1]);
                return [2 * (u[0] + t * d[0]) - p[0], 2 * (u[1] + t * d[1]) - p[1]];
            }),
        };
    }

    /** On és el vèrtex V de la solapa que gira un angle t (radians) al voltant de la recta MN. */
    function solapa(V, M, N, t) {
        var l = llarg(M, N),
            u = [(N[0] - M[0]) / l, (N[1] - M[1]) / l],
            k = (V[0] - M[0]) * u[0] + (V[1] - M[1]) * u[1],
            f = [M[0] + k * u[0], M[1] + k * u[1]],
            w = [V[0] - f[0], V[1] - f[1]];
        return [f[0] + w[0] * Math.cos(t), f[1] + w[1] * Math.cos(t), Math.hypot(w[0], w[1]) * Math.sin(t)];
    }

    /**
     * Com es tanca el triangle ABC plegat pels punts mitjans D (de BC), E (de CA) i F (de AB).
     *   cas: 'tanca' (acutangle), 'pla' (rectangle) o 'obert' (obtusangle).
     *   gir: quant gira la solapa de cada vèrtex, [A, B, C]. Si no es pot tancar, les dues
     *        solapes que s'haurien de trobar giren del tot i la de l'angle obtús no es mou.
     *   punta: on es troben les tres puntes, o null.
     */
    function tanca(A, B, C) {
        var D = mig(B, C),
            E = mig(C, A),
            F = mig(A, B),
            V = [A, B, C],
            M = [D, E, F],
            r = [llarg(B, D), llarg(C, E), llarg(A, F)], // les arestes: de la punta a D, E i F
            q = [0, 1, 2].map(function (i) {
                // Positiu si l'angle del vèrtex i és agut; és el quadrat d'una mida de la caixa
                var x = r[(i + 1) % 3],
                    y = r[(i + 2) % 3];
                return (x * x + y * y - r[i] * r[i]) / 2;
            }),
            petit = Math.min(q[0], q[1], q[2]),
            cas = petit > 1e-9 ? 'tanca' : petit > -1e-9 ? 'pla' : 'obert',
            punta = null;
        if (cas !== 'obert') {
            // |P − D|² = r0², |P − E|² = r1² i |P − F|² = r2²: dues equacions lineals i l'altura
            var a1 = 2 * (E[0] - D[0]),
                b1 = 2 * (E[1] - D[1]),
                c1 = r[0] * r[0] - r[1] * r[1] + E[0] * E[0] - D[0] * D[0] + E[1] * E[1] - D[1] * D[1],
                a2 = 2 * (F[0] - D[0]),
                b2 = 2 * (F[1] - D[1]),
                c2 = r[0] * r[0] - r[2] * r[2] + F[0] * F[0] - D[0] * D[0] + F[1] * F[1] - D[1] * D[1],
                det = a1 * b2 - a2 * b1,
                x = (c1 * b2 - c2 * b1) / det,
                y = (a1 * c2 - a2 * c1) / det;
            punta = [x, y, Math.sqrt(Math.max(0, r[0] * r[0] - (x - D[0]) * (x - D[0]) - (y - D[1]) * (y - D[1])))];
        }
        return {
            cas: cas,
            mig: M,
            punta: punta,
            gir: V.map(function (v, i) {
                if (!punta) return q[i] === petit ? 0 : Math.PI;
                var m = M[(i + 1) % 3],
                    n = M[(i + 2) % 3],
                    s = solapa(v, m, n, 0),
                    t = solapa(v, m, n, Math.PI / 2), // el peu de la perpendicular, amb l'altura
                    h = t[2],
                    c = ((punta[0] - t[0]) * (s[0] - t[0]) + (punta[1] - t[1]) * (s[1] - t[1])) / (h * h);
                return Math.acos(Math.max(-1, Math.min(1, c)));
            }),
        };
    }

    /**
     * La caixa on cap just un tetraedre d'arestes a, b i c, amb una aresta a cada cara:
     * a² = y² + z², b² = x² + z² i c² = x² + y². Torna [x, y, z], o null si no hi ha tetraedre.
     */
    function caixa(a, b, c) {
        var q = [(b * b + c * c - a * a) / 2, (a * a + c * c - b * b) / 2, (a * a + b * b - c * c) / 2];
        if (Math.min(q[0], q[1], q[2]) < -1e-9) return null;
        return q.map(function (v) {
            return v < 1e-9 ? 0 : Math.sqrt(v);
        });
    }

    return {
        vertex: vertex,
        limita: limita,
        graus: graus,
        mig: mig,
        llarg: llarg,
        quadrilater: quadrilater,
        solapa: solapa,
        tanca: tanca,
        caixa: caixa,
    };
});
