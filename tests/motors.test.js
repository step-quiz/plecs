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
const Conica = require('../js/motor/conica.js');
const Abe = require('../js/motor/abe.js');
const Capsa = require('../js/motor/capsa.js');
const Triangle = require('../js/motor/triangle.js');
const Trossos = require('../js/motor/trossos.js');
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
suite('5. Els plecs que envolten una cònica');
{
    const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
    let recta = 0,
        cercle = 0,
        provats = 0;
    for (let k = 0; k < 2000; k++) {
        const F = [16 * rnd(), 1 + 6 * rnd()],
            Q = [16 * rnd(), 0],
            r = Plec.mediatriu(Q, F),
            T = Conica.contacte(F, Q[0]);
        // T és al plec i a la paràbola, i tots els altres punts del plec queden a fora (més a prop de la vora que de F)
        let be = prop(Plec.distancia(T, r), 0, 1e-7) && prop(dist(T, F), T[1], 1e-7);
        for (let i = 0; i < 5; i++) {
            const s = 20 * rnd() - 10,
                X = [T[0] - s * r.n[1], T[1] + s * r.n[0]];
            if (Math.abs(s) > 1e-3 && !(dist(X, F) > Math.abs(X[1]))) be = false;
        }
        if (be) recta++;

        const O = [0, 0],
            R = 5,
            G = [16 * rnd() - 8, 16 * rnd() - 8],
            g = 2 * Math.PI * rnd(),
            U = [R * Math.cos(g), R * Math.sin(g)],
            V = Conica.contacteCercle(O, R, G, g);
        if (!V || Math.abs(dist(G, O) - R) < 0.05) continue;
        provats++;
        const c = Conica.lloc(O, R, G) === 'dins' ? dist(V, O) + dist(V, G) : Math.abs(dist(V, O) - dist(V, G));
        if (prop(Plec.distancia(V, Plec.mediatriu(U, G)), 0, 1e-6) && prop(c, R, 1e-6 * (1 + dist(V, O)))) cercle++;
    }
    eq('2.000 plecs sobre una recta: tangents a la paràbola just a sobre de Q', recta, 2000);
    eq(`${provats} plecs sobre una circumferència: el·lipse a dins, hipèrbola a fora`, cercle, provats);
    const trossos = F => Conica.corba([0, 0], 5, F, 40).length;
    eq(
        'la corba té un tros a dins i dos a fora',
        [trossos([2, 1]), trossos([0, 0]), trossos([7, 2]), trossos([5, 0])].join(),
        '1,1,2,0'
    );
}

suite('6. Un plec que porta dos punts sobre dues rectes');
{
    let terc = 0,
        arrels = 0;
    for (let k = 1; k <= 900; k++) {
        const g = k / 10,
            h = 1 + 3 * rnd(),
            t = Abe.triseca(h, Abe.lloc(h, g)),
            an = q => (Math.atan2(q[1], q[0]) * 180) / Math.PI;
        if (prop(t.angle, g, 1e-7) && prop(an(t.P), g / 3, 1e-7) && prop(an(t.M), (2 * g) / 3, 1e-7)) terc++;
    }
    eq('els angles de 0,1° a 90° queden dividits en tres parts iguals', terc, 900);
    for (let k = 1; k <= 8; k += 0.5) {
        const v = Abe.arrel(k, Math.cbrt(k)),
            esc = (p, q, r) => (p[0] - q[0]) * (r[0] - q[0]) + (p[1] - q[1]) * (r[1] - q[1]);
        const bona =
            prop(v.B[0], -k) &&
            prop(Plec.distancia(v.X, v.recta), 0) &&
            prop(Plec.distancia(v.Y, v.recta), 0) &&
            prop(esc([0, 1], v.X, v.Y), 0) &&
            prop(esc(v.X, v.Y, [k, 0]), 0);
        // I només hi cau amb l'arrel cúbica: la distància de B a la recta canvia de signe una sola vegada
        let canvis = 0;
        for (let t = 0.05; t < 4; t += 0.01)
            if ((Abe.arrel(k, t).B[0] + k) * (Abe.arrel(k, t + 0.01).B[0] + k) < 0) canvis++;
        if (bona && canvis === 1) arrels++;
    }
    eq('OX = ∛k, amb angles rectes a X i a Y, i una sola solució (k d’1 a 8)', arrels, 15);
}

suite('7. La capsa');
{
    const V = h => Capsa.volum(12, h);
    eq('amb 12 cm: volums per a 1, 2, 3, 4 i 5 cm', [1, 2, 3, 4, 5].map(V).join(), '100,128,108,64,20');
    let maxims = 0;
    for (let s = 6; s <= 24; s += 0.5) {
        const m = Capsa.millor(s);
        let be = prop(s - 2 * m, 4 * m) && prop(Capsa.volum(s, Capsa.tradicional(s)) / Capsa.volum(s, m), 27 / 32);
        for (let h = 0; h <= s / 2; h += s / 400) if (Capsa.volum(s, h) > Capsa.volum(s, m) + 1e-9) be = false;
        if (be) maxims++;
    }
    eq('de 6 a 24 cm: el màxim és a h = s/6, la base fa 4h i la tradicional en té 27/32', maxims, 37);

    // El paper és rígid i no s'estripa en cap moment del plegat
    const PI = Math.PI,
        dist = (p, q) => Math.hypot(...p.map((v, i) => v - q[i]));
    let estats = 0,
        bons = 0,
        trencats = '';
    for (const h of [1.5, 2, 3, 4.2])
        for (let k = 0; k <= 60; k++) {
            const fase = Math.floor(k / 12),
                t = (k % 12) / 12,
                st = [
                    { vx: PI * t, vy: PI * t, w: 0, e: 0, f: 0 },
                    { vx: PI * (1 - t), vy: PI, w: 0, e: 0, f: 0 },
                    { vx: 0, vy: PI, w: (PI / 2) * t, e: 0, f: 0 },
                    { vx: 0, vy: PI, w: PI / 2, e: (PI / 2) * t, f: 0 },
                    { vx: 0, vy: PI, w: PI / 2, e: PI / 2, f: PI * t },
                    Capsa.FETA,
                ][fase];
            const T = Capsa.trossos(12, h);
            let be =
                T.length === 29 &&
                prop(
                    T.reduce((s, x) => s + Plec.area(x.p), 0),
                    288,
                    1e-9
                );
            for (const x of T) {
                const mig = [0, 1].map(i => x.p.reduce((s, q) => s + q[i], 0) / x.p.length),
                    // vèrtexs, i també punts de dins: així es comprova la fórmula de cada tros
                    pts = [...x.p, mig, ...x.p.map(q => [0, 1].map(i => q[i] + 0.3 * (mig[i] - q[i])))],
                    on = pts.map(q => Capsa.lloc(q, 12, h, st));
                for (let i = 0; i < pts.length; i++)
                    for (let j = 0; j < i; j++)
                        if (!prop(dist(on[i], on[j]), dist(pts[i], pts[j]), 1e-7)) {
                            be = false;
                            trencats = trencats || `h=${h}, pas ${k}, ${x.nom}`;
                        }
            }
            estats++;
            if (be) bons++;
        }
    ok(`${estats} moments del plegat amb quatre altures: els 29 trossos són rígids i units`, bons === estats, trencats);
    const puntes = [
        [12, 0],
        [-12, 0],
        [0, 12],
        [0, -12],
    ].map(q => Capsa.lloc(q, 12, 2.5, Capsa.FETA));
    ok(
        'acabada, les quatre puntes són al centre de la base',
        puntes.every(q => Math.hypot(...q) < 1e-9)
    );
    const vora = Capsa.lloc([6, 1], 12, 2.5, Capsa.FETA);
    ok('i la vora de dalt és a l’altura h', prop(vora[2], 2.5) && prop(vora[0], 3.5));
}

suite('8. Un triangle plegat pels punts mitjans');
{
    const rnd = Plec.atzar(88),
        B = [2, 0],
        C = [11, 0],
        entre = (a, b) => a + (b - a) * rnd();
    let enters = 0,
        limits = 0,
        lluny = 0;
    for (let i = 0; i < 4000; i++) {
        const q = Triangle.limita([entre(-4, 17), entre(-3, 12)], B, C, [-2, 2.6, 15, 8.4], 20),
            g = Triangle.graus(B, C, q, 20),
            A = Triangle.vertex(B, C, g.b, g.c);
        if (g.a + g.b + g.c === 180 && [g.a, g.b, g.c].every(Number.isInteger)) enters++;
        if (Math.min(g.a, g.b, g.c) >= 20) limits++;
        lluny = Math.max(lluny, Math.hypot(A[0] - q[0], A[1] - q[1]));
    }
    ok('4.000 posicions: tres angles enters que sumen 180', enters === 4000, String(enters));
    ok('i cap angle de menys de 20 graus', limits === 4000, String(limits));
    ok('i el vèrtex A no s’allunya del dit', lluny < 1.1, lluny.toFixed(2));

    let peu = 0,
        junts = 0,
        separats = 0;
    for (let i = 0; i < 500; i++) {
        // Els tres vèrtexs d'un triangle cauen al peu de l'altura amb els plecs pels punts mitjans
        const b = entre(25, 85),
            c = entre(25, 85),
            A = Triangle.vertex(B, C, b, c),
            H = [A[0], 0],
            E = Triangle.mig(A, B),
            F = Triangle.mig(A, C);
        if (
            [Triangle.llarg(E, B), Triangle.llarg(E, H)].every(v => Math.abs(v - Triangle.llarg(E, A)) < 1e-9) &&
            Math.abs(Triangle.llarg(F, C) - Triangle.llarg(F, H)) < 1e-9
        )
            peu++;
        // Quadrilàters: els quatre vèrtexs coincideixen si i només si les diagonals són perpendiculars
        const d = [1, 2, 3, 4].map(() => entre(1, 6)),
            g = entre(0.4, 1.4),
            quad = (x, y) => [
                [-d[0], 0],
                [-d[1] * x, -d[1] * y],
                [d[2], 0],
                [d[3] * x, d[3] * y],
            ],
            obre = P => {
                const k = Triangle.quadrilater(P).cau;
                return Math.max(...k.map(v => Triangle.llarg(v, k[0])));
            };
        if (obre(quad(0, 1)) < 1e-9) junts++;
        if (obre(quad(Math.cos(g), Math.sin(g))) > 1e-3) separats++;
    }
    ok(
        '500 triangles: el punt mitjà d’un costat és a la mateixa distància dels vèrtexs i del peu de l’altura',
        peu === 500,
        String(peu)
    );
    ok(
        '500 quadrilàters de diagonals perpendiculars: els quatre vèrtexs cauen al mateix punt',
        junts === 500,
        String(junts)
    );
    ok('i si no ho són, no', separats === 500, String(separats));
}

suite('9. El tetraedre');
{
    const rnd = Plec.atzar(99),
        B = [0, 0],
        C = [10, 0];
    let casos = { tanca: 0, pla: 0, obert: 0 },
        be = 0,
        n = 0,
        volums = 0,
        acutangles = 0;
    for (let b = 20; b <= 140; b += 2)
        for (let c = 20; c <= 160 - b; c += 2) {
            const A = Triangle.vertex(B, C, b, c),
                t = Triangle.tanca(A, B, C),
                V = [A, B, C],
                max = Math.max(b, c, 180 - b - c),
                punta = i => k => Triangle.solapa(V[i], t.mig[(i + 1) % 3], t.mig[(i + 2) % 3], k * t.gir[i]);
            casos[t.cas]++;
            n++;
            if (t.cas !== (max < 90 ? 'tanca' : max === 90 ? 'pla' : 'obert')) continue;
            const p = [0, 1, 2].map(i => punta(i)(1)),
                d = (x, y) => Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
            if (t.cas === 'obert') {
                // Les dues puntes dels costats de l'angle obtús no es troben amb cap parell de girs
                const o = [180 - b - c, b, c].indexOf(max),
                    i = (o + 1) % 3,
                    j = (o + 2) % 3;
                let min = Infinity;
                for (let u = 0; u <= 40; u++)
                    for (let v = 0; v <= 40; v++)
                        min = Math.min(
                            min,
                            d(
                                Triangle.solapa(V[i], t.mig[(i + 1) % 3], t.mig[(i + 2) % 3], (u * Math.PI) / 40),
                                Triangle.solapa(V[j], t.mig[(j + 1) % 3], t.mig[(j + 2) % 3], (v * Math.PI) / 40)
                            )
                        );
                if (min > 0.05) be++;
            } else if (
                d(p[0], p[1]) < 1e-6 &&
                d(p[1], p[2]) < 1e-6 &&
                (t.cas === 'pla' ? p[0][2] < 1e-6 : p[0][2] > 1e-3)
            )
                be++;
            if (t.cas !== 'tanca') continue;
            acutangles++;
            // La caixa: les seves diagonals són les arestes, i el volum és una tercera part
            const [ea, eb, ec] = [Triangle.llarg(B, C) / 2, Triangle.llarg(C, A) / 2, Triangle.llarg(A, B) / 2],
                [x, y, z] = Triangle.caixa(ea, eb, ec),
                base = Plec.area(t.mig),
                vol = (base * t.punta[2]) / 3,
                producte =
                    (ea * ea + eb * eb - ec * ec) * (eb * eb + ec * ec - ea * ea) * (ec * ec + ea * ea - eb * eb);
            if (
                Math.abs(Math.hypot(y, z) - ea) < 1e-9 &&
                Math.abs(Math.hypot(x, z) - eb) < 1e-9 &&
                Math.abs(Math.hypot(x, y) - ec) < 1e-9 &&
                Math.abs((x * y * z) / 3 - vol) < 1e-7 &&
                Math.abs(72 * vol * vol - producte) < 1e-6 * (1 + producte)
            )
                volums++;
        }
    ok(
        `${n} triangles: es tanquen els acutangles, queden plans els rectangles i no es tanquen els obtusangles`,
        be === n,
        `${be} de ${n}`
    );
    ok('i n’hi ha de tots tres casos', casos.tanca > 50 && casos.pla > 10 && casos.obert > 50, JSON.stringify(casos));
    ok(
        'la caixa: arestes a les diagonals de les cares, volum xyz/3 i 72V² = (a² + b² − c²)(b² + c² − a²)(c² + a² − b²)',
        volums === acutangles,
        `${volums} de ${acutangles}`
    );
    const cub = Triangle.caixa(3, 3, 3);
    ok('un triangle equilàter fa un cub', Math.abs(cub[0] - cub[1]) < 1e-12 && Math.abs(cub[1] - cub[2]) < 1e-12);
    ok(
        'un de rectangle, una caixa sense gruix; un d’obtusangle, cap caixa',
        Triangle.caixa(3, 4, 5)[2] === 0 && Triangle.caixa(3, 4, 6) === null
    );
}

suite('10. La tira plegada a l’atzar');
{
    const rnd = Plec.atzar(77);
    eq('trossos, amb els plecs en qualsevol ordre', Trossos.talla([12, 5], 20).join(), '5,7,8');
    ok(
        '5, 7 i 8 fan un triangle; 4, 12 i 4, no; 6, 10 i 4, queda pla',
        Trossos.tanca([5, 7, 8]) && !Trossos.tanca([4, 12, 4]) && Math.abs(Trossos.marge([6, 10, 4])) < 1e-12
    );
    let tancats = 0,
        dolents = 0;
    for (let i = 0; i < 3000; i++) {
        const n = 3 + Math.floor(6 * rnd()),
            t = Trossos.talla(
                Array.from({ length: n - 1 }, () => 20 * rnd()),
                20
            ),
            p = Trossos.poligon(t);
        if (!p) {
            // Els trossos són units, fan el que toca i entre els dos caps queda un forat
            const s = Trossos.oberta(t),
                caps = [s[0][0], s[n - 1][1]],
                d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
            if (
                Trossos.tanca(t) ||
                !s.every((x, k) => Math.abs(d(...x) - t[k]) < 1e-9 && (!k || d(s[k - 1][1], x[0]) < 1e-9)) ||
                caps[1][0] - caps[0][0] < -2 * Trossos.marge(t) - 1e-9
            )
                dolents++;
            continue;
        }
        tancats++;
        const m = t.indexOf(Math.max(...t));
        const costats = t.every(
            (v, k) => Math.abs(Math.hypot(p[k][0] - p[(k + 1) % n][0], p[k][1] - p[(k + 1) % n][1]) - v) < 1e-5
        );
        if (!costats || Math.abs(p[m][1]) > 1e-9 || Math.abs(p[(m + 1) % n][1]) > 1e-5 || p.some(q => q[1] < -1e-5))
            dolents++;
    }
    ok(
        `3.000 tires: els ${tancats} polígons tenen els costats que toca, amb el més llarg a baix, i les altres queden obertes`,
        dolents === 0,
        String(dolents)
    );
    const tri = Trossos.poligon([7, 8, 5], 1);
    ok(
        'un triangle amb el tros del mig a baix',
        Math.hypot(tri[1][0], tri[1][1]) < 1e-9 &&
            Math.abs(tri[2][0] - 8) < 1e-6 &&
            tri[0][1] > 4 &&
            Math.abs(Math.hypot(tri[0][0], tri[0][1]) - 7) < 1e-6
    );
    eq(
        'probabilitats de 3 a 8 trossos',
        [3, 4, 5, 6, 7, 8].map(n => Trossos.probabilitat(n).join('/')).join(' '),
        '1/4 1/2 11/16 13/16 57/64 15/16'
    );
    const prova = n => {
        let k = 0;
        for (let i = 0; i < 40000; i++) if (Trossos.tanca(Trossos.talla(Array.from({ length: n - 1 }, rnd), 1))) k++;
        return k / 40000;
    };
    ok(
        'i 40.000 tires a l’atzar ho confirmen',
        [3, 4, 5, 6].every(n => Math.abs(prova(n) - Trossos.probabilitat(n)[0] / Trossos.probabilitat(n)[1]) < 0.01)
    );
}

finish('MOTORS');
