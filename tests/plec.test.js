/**
 * ============================================================================
 * PROJECTE: plecs (Step Quiz, vanilla JS)
 * FITXER: tests/plec.test.js
 * ROL: Proves del motor d'un sol plec (js/motor/plec.js): àrees, reflexió, la
 *      forma de la solapa contra els dos arcs, i les mides del plec de Haga.
 * ÚS: node tests/plec.test.js
 * ============================================================================
 */
'use strict';
const Plec = require('../js/motor/plec.js');
let fetes = 0,
    errors = 0;
function ok(que, cond, detall) {
    fetes++;
    if (!cond) {
        errors++;
        console.log('  ✗ ' + que + (detall ? ': ' + detall : ''));
    }
}
const prop = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;

const C = 16,
    full = Plec.quadrat(C),
    A = [0, 0],
    rnd = Plec.atzar(7);

let dreta = 0,
    dalt = 0,
    esquerra = 0,
    baix = 0,
    triangles = 0;
const N = 20000;
for (let i = 0; i < N; i++) {
    const P = [C * rnd(), C * rnd()],
        p = Plec.plega(full, A, P);
    // Les dues parts fan tot el full, i la solapa té la mateixa àrea que la part que es plega
    ok(
        'àrees',
        prop(Plec.area(p.mou) + Plec.area(p.queda), C * C, 1e-6) && prop(Plec.area(p.solapa), Plec.area(p.mou), 1e-6)
    );
    // A va a parar a P, i la reflexió feta dues vegades no mou res
    const a = Plec.reflecteix(A, p.recta);
    ok('A → P', prop(a[0], P[0], 1e-9) && prop(a[1], P[1], 1e-9));
    const q = [C * rnd(), C * rnd()],
        qq = Plec.reflecteix(Plec.reflecteix(q, p.recta), p.recta);
    ok('involució', prop(q[0], qq[0], 1e-9) && prop(q[1], qq[1], 1e-9));
    ok('dos extrems', p.talls.length === 2);
    // Triangle ⇔ P és a menys d'un costat dels dos vèrtexs veïns de A
    const dB = Math.hypot(P[0] - C, P[1]),
        dD = Math.hypot(P[0], P[1] - C),
        dins = (dB < C) + (dD < C);
    if (Math.abs(dB - C) > 1e-6 && Math.abs(dD - C) > 1e-6)
        ok('forma de la solapa', p.costats === (dins === 2 ? 3 : 4) && dins >= 1, `${P} → ${p.costats}`);
    if (p.costats === 3) triangles++;
    for (const v of p.solapa) {
        dreta = Math.max(dreta, v[0] - C);
        dalt = Math.max(dalt, v[1] - C);
        esquerra = Math.max(esquerra, -v[0]);
        baix = Math.max(baix, -v[1]);
    }
}
ok('proporció de triangles ≈ π/2 − 1', prop(triangles / N, Math.PI / 2 - 1, 0.015), String(triangles / N));

// Haga: les fórmules contra la construcció (triangle de l'esquerra i tall amb el costat dret)
for (let k = 1; k < 64; k++) {
    const x = (C * k) / 64,
        P = [x, C],
        p = Plec.plega(full, A, P),
        h = Plec.haga(C, x);
    const E = p.talls.find(t => prop(t[0], 0)); // on el plec talla el costat esquerre
    ok('triangle de l’esquerra', prop(C - E[1], h.baix) && prop(Math.hypot(E[0] - P[0], E[1] - P[1]), h.plegat));
    ok('Pitàgores', prop(h.baix ** 2 + h.dalt ** 2, h.plegat ** 2, 1e-9));
    const B = Plec.reflecteix([C, 0], p.recta), // la vora plegada va de P a la imatge de B
        t = (C - P[0]) / (B[0] - P[0]),
        y = P[1] + t * (B[1] - P[1]);
    ok('tall amb el costat dret', prop(C - y, h.tall, 1e-9), `${C - y} ${h.tall}`);
}
const m = Plec.haga(C, C / 2);
ok('punt mitjà: 6, 8, 10 i dos terços', m.baix === 6 && m.dalt === 8 && m.plegat === 10 && prop(m.tall, (2 * C) / 3));
for (let n = 1; n < 50; n++) ok('de 1/n a 1/(n + 1)', prop(Plec.haga(1, 1 / n).tall / 2, 1 / (n + 1)));

console.log(
    `Sobresurt del full com a màxim: dreta ${dreta.toFixed(2)}, dalt ${dalt.toFixed(2)}, esquerra ${esquerra.toFixed(2)}, baix ${baix.toFixed(2)} cm`
);
console.log(errors ? `MALAMENT: ${errors} de ${fetes}` : `Tot correcte: ${fetes} comprovacions`);
process.exit(errors ? 1 : 0);
