/**
 * ============================================================================
 * PROJECTE: plecs (Step Quiz, vanilla JS)
 * FITXER: tests/motors.test.js
 * ROL: Proves dels motors de les activitats amb dibuix propi: capes (plegar més
 *      d'una vegada), vèrtex pla, tira i un sol tall.
 * ÚS: node tests/motors.test.js
 * ============================================================================
 */
'use strict';
const { suite, ok, eq, finish } = require('./harness');
const Plec = require('../js/motor/plec.js');
const Vertex = require('../js/motor/vertex.js');
const Tira = require('../js/motor/tira.js');
const Tall = require('../js/motor/tall.js');
const rnd = Plec.atzar(11);
const prop = (a, b, t = 1e-9) => Math.abs(a - b) <= t;

suite('1. Capes: un full plegat diverses vegades');
{
    let bones = 0;
    for (let k = 0; k < 400; k++) {
        let c = Plec.capes(Plec.quadrat(16));
        for (let i = 0; i < 4; i++)
            c = Plec.plegaCapes(c, Plec.recta([16 * rnd(), 16 * rnd()], [16 * rnd(), 16 * rnd()]));
        const area = c.reduce((s, x) => s + Plec.area(x.lloc), 0);
        // Cada capa és una isometria: un segment del full fa el mateix a totes les capes on surt sencer
        const llarg = c.reduce((s, x) => {
            const g = Plec.segmentACapa(x, [1, 2], [13, 9]);
            return s + (g ? Math.hypot(g[0][0] - g[1][0], g[0][1] - g[1][1]) : 0);
        }, 0);
        if (prop(area, 256, 1e-6) && prop(llarg, Math.hypot(12, 7), 1e-6)) bones++;
    }
    eq('400 fulls amb 4 plecs a l’atzar: l’àrea i els segments es conserven', bones, 400);
    const q = [
            [4, 4],
            [12, 4],
            [12, 12],
            [4, 12],
        ],
        L = {
            d1: [
                [0, 0],
                [16, 16],
            ],
            d2: [
                [16, 0],
                [0, 16],
            ],
            v: [
                [8, 0],
                [8, 16],
            ],
            h: [
                [0, 8],
                [16, 8],
            ],
        };
    const rectes = seq => {
        let c = Plec.capes(Plec.quadrat(16));
        for (const s of seq) c = Plec.plegaCapes(c, Plec.recta(...L[s]));
        return Plec.rectesDe(c.flatMap(x => q.map((p, i) => Plec.segmentACapa(x, p, q[(i + 1) % 4])).filter(Boolean)));
    };
    eq('quadrat sense plegar: 4 rectes', rectes([]), 4);
    eq('dues diagonals: 1 recta', rectes(['d1', 'd2']), 1);
    eq('una diagonal: 2 rectes', rectes(['d2']), 2);
    eq('vertical, horitzontal i la diagonal que travessa el paper que queda: 1 recta', rectes(['v', 'h', 'd2']), 1);
}

suite('2. Vèrtex pla');
{
    let be = 0,
        dif = 0,
        total = 0;
    for (let k = 0; k < 3000; k++) {
        const n = 2 + Math.floor(rnd() * 4),
            part = () => {
                const v = Array.from({ length: n }, () => 1 + Math.floor(rnd() * 30)),
                    s = v.reduce((a, b) => a + b);
                return v.map(x => (180 * x) / s);
            };
        const a = part(),
            b = part(),
            angles = a.flatMap((x, i) => [x, b[i]]);
        total++;
        const s = Vertex.plegat(angles);
        if (Vertex.tanca(angles) && prop(s[s.length - 1].a, 0, 1e-7)) be++;
        const mv = Vertex.assigna(angles),
            M = mv.filter(x => x === 'M').length;
        if (mv.length === 2 * n && mv.every(Boolean) && Math.abs(2 * M - 2 * n) === 2) dif++;
    }
    eq('3.000 vèrtexs amb els angles alterns que sumen 180°: tots tanquen', be, total);
    eq('i la diferència entre muntanyes i valls sempre és 2', dif, total);
    ok(
        '100, 70, 90, 100 no tanca, i li falten 20°',
        !Vertex.tanca([100, 70, 90, 100]) &&
            Vertex.obertura([100, 70, 90, 100]) === 20 &&
            Vertex.assigna([100, 70, 90, 100]) === null
    );
    // L'angle més petit, si ho és de debò, té un plec de cada mena
    let g = 0;
    for (let k = 0; k < 2000; k++) {
        const x = 20 + rnd() * 140,
            y = 20 + rnd() * 140,
            a = [x, y, 180 - x, 180 - y],
            m = Math.min(...a);
        if (a.filter(v => v < m + 1e-6).length > 1) {
            g++;
            continue;
        }
        const i = a.indexOf(m),
            mv = Vertex.assigna(a);
        if (mv[i] !== mv[(i + 1) % 4]) g++;
    }
    eq('l’angle més petit sempre queda entre una muntanya i una vall', g, 2000);
    // El full per imprimir: si algú canvia els angles, el README ha de continuar dient quins queden plans
    const suma = c => c.angles.reduce((a, b) => a + b);
    ok(
        'fulls.html: cada cercle té quatre angles que sumen 360°',
        Vertex.CERCLES.every(c => c.angles.length === 4 && suma(c) === 360)
    );
    eq(
        'fulls.html: queden plans els cercles B i C',
        Vertex.CERCLES.filter(c => Vertex.tanca(c.angles))
            .map(c => c.lletra)
            .join(' '),
        'B C'
    );
    ok(
        'fulls.html: als altres dos falten 20° (es nota a mà)',
        Vertex.CERCLES.every(c => [0, 20].includes(Vertex.obertura(c.angles)))
    );
}

suite('3. La tira de paper');
{
    const ordre = n => {
        let k = 1,
            v = 2 % n;
        while (v !== 1) {
            v = (2 * v) % n;
            k++;
        }
        return k;
    };
    const binari = (n, k) => {
        let r = 1,
            s = '';
        for (let i = 0; i < k; i++) {
            r *= 2;
            s += Math.floor(r / n);
            r %= n;
        }
        return s;
    };
    let be = 0,
        tot = 0;
    for (let n = 3; n < 200; n += 2) {
        tot++;
        const v = Tira.volta(n);
        let x = 1 / n + 0.01;
        for (const p of v) x = Tira.plec(x, p.c);
        if (
            v.length === ordre(n) &&
            Tira.periode(n) === binari(n, v.length) &&
            prop(x - 1 / n, 0.01 / 2 ** v.length, 1e-12)
        )
            be++;
    }
    eq('n senar fins a 199: tants plecs com l’ordre de 2, el període binari i l’error dividit per 2ᵏ', be, tot);
    eq(
        'cinc parts: dreta, dreta, esquerra, esquerra',
        Tira.volta(5)
            .map(p => p.c)
            .join(''),
        'DDEE'
    );
}

suite('4. Un sol tall');
{
    let rigid = 0,
        final = 0,
        valls = 0,
        tot = 0;
    const len = v => Math.hypot(...v),
        esc = (u, v) => u.reduce((s, x, i) => s + x * v[i], 0);
    for (let k = 0; k < 500; k++) {
        const A = [rnd() * 6, rnd() * 5],
            B = [11 + rnd() * 5, rnd() * 5],
            C = [3 + rnd() * 10, 10 + rnd() * 6];
        tot++;
        let be = true;
        for (const t of [0, 0.1, 0.35, 0.6, 0.9, 0.999, 1]) {
            const p = Tall.plegat(A, B, C, t);
            for (const s of p.sectors)
                be = be && s.m.every(c => prop(len(c), 1, 1e-7)) && prop(esc(s.m[0], s.m[1]), 0, 1e-7);
            // Dos sectors veïns comparteixen el plec: el mateix punt va al mateix lloc
            const P = { A, B, C, T: p.T };
            p.sectors.forEach((s, i) => {
                const v = p.sectors[(i + 1) % 4],
                    a = Tall.on(P[s.a], p.I, s),
                    b = Tall.on(P[v.de], p.I, v);
                be = be && prop(len([a[0] - b[0], a[1] - b[1], a[2] - b[2]]), 0, 1e-6);
            });
        }
        if (be) rigid++;
        const f = Tall.plegat(A, B, C, 1),
            P = { A, B, C, T: f.T };
        const h = q => ((q[0] - A[0]) * (C[1] - A[1]) - (q[1] - A[1]) * (C[0] - A[0])) / Tall.dist(A, C);
        if (
            f.sectors.every(s =>
                [s.de, s.a].every(n => {
                    const q = Tall.on(P[n], f.I, s);
                    return prop(h(q), 0, 1e-6) && prop(q[2], 0, 1e-6);
                })
            )
        )
            final++;
        // Els tres plecs de les bisectrius es dobleguen cap al mateix costat i el de la perpendicular, cap a l'altre
        const m = Tall.plegat(A, B, C, 0.4),
            nz = m.sectors.map(s => s.m[2]);
        const sig = m.sectors.map((s, i) => {
            const v = m.sectors[(i + 1) % 4],
                e = Tall.on(P[s.a], m.I, s).map((x, j) => x - (j < 2 ? m.I[j] : 0));
            return Math.sign(
                esc(
                    [
                        nz[i][1] * nz[(i + 1) % 4][2] - nz[i][2] * nz[(i + 1) % 4][1],
                        nz[i][2] * nz[(i + 1) % 4][0] - nz[i][0] * nz[(i + 1) % 4][2],
                        nz[i][0] * nz[(i + 1) % 4][1] - nz[i][1] * nz[(i + 1) % 4][0],
                    ],
                    e
                )
            );
        });
        if (sig[0] === sig[2] && sig[2] === sig[3] && sig[1] === -sig[0]) valls++;
    }
    eq('500 triangles: els quatre sectors són rígids i continuen units pels plecs', rigid, tot);
    eq('plegat del tot, els tres costats són sobre la recta AC', final, tot);
    eq('les bisectrius són plecs d’una mena i la perpendicular, de l’altra', valls, tot);
}
finish('MOTORS');
