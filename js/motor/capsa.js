/**
 * ============================================================================
 * PROJECTE: plecs (Step Quiz, vanilla JS)
 * FITXER: js/motor/capsa.js
 * ROL: La capsa masu amb qualsevol altura: el volum, i on és cada tros de paper
 *      mentre es plega (moviment rígid en tres dimensions).
 * ARQUITECTURA: Pur, sense DOM. Script clàssic amb exportació dual.
 *   El full obert és el quadrat |x| + |y| ≤ s, vist en forma de rombe. Amb els
 *   quatre vèrtexs al centre queda un quadrat de costat s, i la capsa té altura h
 *   i base s − 2h.   a = s/2;  b = a − h (mig costat de la base).
 *   Estat del plegat, en radians:
 *     vx, vy  els vèrtexs de cada eix cap al centre (0 oberts, π plegats)
 *     w       les parets de l'eix y (0 planes, π/2 dretes); demana vy = π
 *     e       els extrems de l'eix x (0 plans, π/2 drets); demana w = π/2 i vx = 0
 *     f       aquests extrems, doblegats cap a dins (0 amunt, π avall); demana e = π/2
 * DEPENDÈNCIES: cap
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    var api = fabrica();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.Capsa = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    function volum(s, h) {
        return h * (s - 2 * h) * (s - 2 * h);
    }
    /** L'altura de la capsa de més volum. */
    function millor(s) {
        return s / 6;
    }
    /** L'altura de la tradicional: cada vora es porta a la línia del mig. */
    function tradicional(s) {
        return s / 4;
    }

    /**
     * Els 29 trossos del full, amb nom, i els vèrtexs en ordre antihorari al full obert.
     * nom: 'base', 'paret y+', 'extrem x-', 'cantó x ++', 'cantó y +-', 'dins y+' …
     */
    function trossos(s, h) {
        var a = s / 2,
            b = a - h,
            r = [{ nom: 'base', p: gira([-b, -b, b, -b, b, b, -b, b], false) }];
        function gira(v, cal) {
            var p = [];
            for (var i = 0; i < v.length; i += 2) p.push([v[i], v[i + 1]]);
            return cal ? p.reverse() : p;
        }
        ['+', '-'].forEach(function (sy) {
            var y = sy === '+' ? 1 : -1;
            // Eix y (x i y canviats de lloc respecte de l'eix x: canvia el sentit de gir)
            r.push({ nom: 'paret y' + sy, p: gira([-b, y * b, b, y * b, b, y * a, -b, y * a], y < 0) });
            r.push({ nom: 'dins y' + sy, p: gira([-b, y * a, b, y * a, b, y * (a + h), -b, y * (a + h)], y < 0) });
            r.push({ nom: 'punta y' + sy, p: gira([-b, y * (a + h), b, y * (a + h), 0, y * s], y < 0) });
            r.push({ nom: 'extrem x' + sy, p: gira([y * b, -b, y * a, -b, y * a, b, y * b, b], y < 0) });
            r.push({ nom: 'dins x' + sy, p: gira([y * a, -b, y * (a + h), -b, y * (a + h), b, y * a, b], y < 0) });
            r.push({ nom: 'punta x' + sy, p: gira([y * (a + h), -b, y * s, 0, y * (a + h), b], y < 0) });
            ['+', '-'].forEach(function (sx) {
                var x = sx === '+' ? 1 : -1,
                    cal = x * y < 0,
                    k = ' ' + sx + sy;
                r.push({ nom: 'cantó x' + k, p: gira([x * b, y * b, x * a, y * b, x * a, y * a], cal) });
                r.push({ nom: 'cantó y' + k, p: gira([x * b, y * b, x * a, y * a, x * b, y * a], cal) });
                r.push({ nom: 'orella x' + k, p: gira([x * a, y * b, x * (a + h), y * b, x * a, y * a], cal) });
                r.push({ nom: 'orella y' + k, p: gira([x * b, y * a, x * a, y * a, x * b, y * (a + h)], cal) });
            });
        });
        return r;
    }

    /** On és el punt q del full obert en un estat del plegat: [x, y, z]. */
    function lloc(q, s, h, st) {
        var a = s / 2,
            b = a - h,
            sx = q[0] < 0 ? -1 : 1,
            sy = q[1] < 0 ? -1 : 1,
            r = quadrant(Math.abs(q[0]), Math.abs(q[1]));
        return [sx * r[0], sy * r[1], r[2]];

        function quadrant(x, y) {
            if (y > a + 1e-9) {
                // Vèrtex de l'eix y: gira al voltant de la recta y = a. Plegat, va amb el paper que té a sota.
                if (st.vy > Math.PI - 1e-9) return quadrant(x, 2 * a - y);
                return [x, a + (y - a) * Math.cos(st.vy), (y - a) * Math.sin(st.vy)];
            }
            if (st.vx && x > a) {
                if (st.vx > Math.PI - 1e-9) return quadrant(2 * a - x, y);
                return [a + (x - a) * Math.cos(st.vx), y, (x - a) * Math.sin(st.vx)];
            }
            if (y <= b + 1e-9) return x <= b ? [x, y, 0] : extrem(x - b, y);
            if (x <= b + 1e-9) return [x, b + (y - b) * Math.cos(st.w), (y - b) * Math.sin(st.w)];
            // El cantó: fins que els extrems no s'aixequen, continua la paret y
            if (!st.e) return [x, b + (y - b) * Math.cos(st.w), (y - b) * Math.sin(st.w)];
            return canto(x - b, y - b);
        }
        /** L'extrem x: r és la distància a la vora de la base. */
        function extrem(r, y) {
            if (r <= h + 1e-9 || !st.f) return [b + r * Math.cos(st.e), y, r * Math.sin(st.e)];
            var d = r - h,
                d1 = Math.min(d, h),
                g = Math.min(st.f, Math.PI / 2);
            return [
                b - d1 * Math.sin(st.f) - (d - d1) * Math.sin(g),
                y,
                h + d1 * Math.cos(st.f) + (d - d1) * Math.cos(g),
            ];
        }
        /** El cantó es plega per la seva diagonal cap a dins. c: on va a parar el seu vèrtex de fora. */
        function canto(p, q) {
            var sin = Math.sin(st.e),
                d1 = [Math.cos(st.e), 0, sin],
                al = h / (1 + sin),
                c = [al * d1[0], -h * Math.sqrt((2 * sin) / (1 + sin)), al * (sin + 1)],
                r,
                k = [b, b, 0];
            if (q >= p) {
                // Va amb la paret y, que ja és dreta
                r = [(p / h) * c[0], (p / h) * c[1], q - p + (p / h) * c[2]];
            } else if (p <= h + 1e-9) {
                r = [0, 1, 2].map(function (i) {
                    return (p - q) * d1[i] + (q / h) * c[i];
                });
            } else {
                // L'orella: el triangle del costat de l'extrem, més enllà de la vora de dalt
                var m = extrem(p, b),
                    o = extrem(h, b),
                    l = (p - h) / h,
                    fi = extrem(2 * h, b);
                r = [0, 1, 2].map(function (i) {
                    return o[i] - k[i] + l * (fi[i] - o[i]) + (q / h) * (c[i] - (o[i] - k[i]));
                });
                if (q < 1e-12) return m;
            }
            return [k[0] + r[0], k[1] + r[1], k[2] + r[2]];
        }
    }

    /** La capsa acabada. */
    var FETA = { vx: 0, vy: Math.PI, w: Math.PI / 2, e: Math.PI / 2, f: Math.PI };

    return { volum: volum, millor: millor, tradicional: tradicional, trossos: trossos, lloc: lloc, FETA: FETA };
});
