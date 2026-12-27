/**
 * ============================================================================
 * PROJECTE: plecs (Step Quiz, vanilla JS)
 * FITXER: tests/guia.test.js
 * ROL: Les solucions de la guia per al professorat, tornades a calcular amb els
 *      motors: cada nombre que hi surt ha de ser el que dona el càlcul.
 * ÚS: node tests/guia.test.js
 * ============================================================================
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { suite, ok, eq, finish } = require('./harness');
const Plec = require('../js/motor/plec.js');
const Vertex = require('../js/motor/vertex.js');
const Tira = require('../js/motor/tira.js');
const Conica = require('../js/motor/conica.js');
const Capsa = require('../js/motor/capsa.js');
const Triangle = require('../js/motor/triangle.js');
const Trossos = require('../js/motor/trossos.js');
const T = require('../js/ui/textos.js');
const G = require('../js/ui/textos-guia.js');

const read = f => fs.readFileSync(path.resolve(__dirname, '..', f), 'utf8');
const n = (v, d = 1) => String(Math.round(v * 10 ** d) / 10 ** d).replace('.', ',');
const text = (id, pas) => G[id].solucions[pas].join(' ');
const diu = (id, pas, tros) => ok(`${id}, ${pas}: «${tros}»`, text(id, pas).includes(tros), text(id, pas));

suite('1. Hi són totes les activitats, amb tots els apartats');
{
    const ids = Object.keys(T).filter(k => k !== 'web' && k !== 'fulls');
    ok(
        'cada activitat té matemàtiques, material, quatre solucions i tres coses per observar',
        ids.every(
            i =>
                G[i] &&
                G[i].mates &&
                G[i].material &&
                Object.keys(G[i].solucions).join() === 'plega,mou,rao,isi' &&
                G[i].observa.length === 3
        ),
        ids.filter(i => !G[i]).join(', ')
    );
    const minuts = [...read('js/ui/guia.js').matchAll(/^ {12}'([\w-]+)': \[(\d+), (\d+), (\d+), (\d+)\]/gm)].map(
        m => m[1]
    );
    eq('i els seus minuts', minuts.sort().join(), ids.sort().join());
}

suite('2. Els nombres de les solucions');
{
    const mides = x => {
        const h = Plec.haga(16, x);
        return `${n(h.baix)} cm, ${n(h.dalt)} cm i ${n(h.plegat)} cm`;
    };
    diu('punt-mitja', 'plega', mides(8));
    diu('punt-mitja', 'mou', `${mides(4)}; ${mides(8)}; i ${mides(12)}`);
    const fraccions = [];
    for (let q = 2; q <= 12; q++)
        for (let p = 1; p < q; p++) {
            const c = [q * q - p * p, 2 * p * q].sort((a, b) => a - b);
            if (c[0] * 21 === c[1] * 20 && !fraccions.some(f => f[0] * q === f[1] * p)) fraccions.push([p, q]);
        }
    diu('punt-mitja', 'isi', fraccions.map(f => f.join('/')).join(' i també amb '));

    const p = Math.PI / 2 - 1,
        s = Math.sqrt(200 * p * (1 - p));
    diu('atzar', 'isi', `el ${Math.round(100 * p)} %`);
    diu('atzar', 'isi', `entre ${Math.round(200 * p - 1.96 * s)} i ${Math.round(200 * p + 1.96 * s)}`);

    diu('equilater', 'isi', `aproximadament ${n(16 * (Math.sqrt(6) - Math.sqrt(2)))} cm`);
    diu('a4', 'mou', `de ${n(10 * Math.abs(29.7 - 21 * Math.SQRT2), 3)} mm`);
    diu('a4', 'rao', `21 · √2 ≈ ${n(21 * Math.SQRT2)}`);

    diu('cinc-parts', 'plega', `aproximadament ${n(10 / 16)} mm`);
    diu(
        'cinc-parts',
        'mou',
        `1/5, ${Tira.volta(5)
            .slice(0, 3)
            .map(m => m.j + '/5')
            .join(', ')} i, una altra vegada, 1/5`
    );
    diu(
        'cinc-parts',
        'isi',
        `${Tira.volta(3).length} per a 3 parts, ${[7, 9, 11].map(k => `${Tira.volta(k).length} per a ${k}`).join(', ')} i ${Tira.volta(13).length} per a 13`
    );

    const plans = Vertex.CERCLES.filter(c => Vertex.tanca(c.angles)).map(c => c.lletra),
        altres = Vertex.CERCLES.filter(c => !Vertex.tanca(c.angles));
    diu('vertex-pla', 'plega', `Queden plans els cercles ${plans.join(' i ')}.`);
    diu('vertex-pla', 'plega', `Els cercles ${altres.map(c => c.lletra).join(' i ')} no tanquen`);
    eq(
        'vertex-pla: als altres, els extrems queden separats 20°',
        altres.map(c => Math.abs(Vertex.obertura(c.angles))).join(),
        '20,20'
    );

    const full = read('js/ui/fulls.js');
    const marques = full.match(/for \(var i = -(\d+); i <= (\d+); i\+\+\)/);
    diu('parabola', 'plega', `les ${Number(marques[1]) + Number(marques[2]) + 1} marques`);
    diu('parabola', 'plega', `a ${n(Conica.contacte([9.3, 4], 9.3)[1])} cm de la recta r`);

    const angle = Number(full.match(/g = \((\d+) \* Math\.PI\) \/ 180/)[1]),
        angles = read('js/activitats/triseccio.js')
            .match(/ANGLES = \[([\d, ]+)\]/)[1]
            .split(', ')
            .map(Number),
        llista = a => `${a.slice(0, -1).join('°, ')}° i ${a[a.length - 1]}°`;
    diu('triseccio', 'plega', `fa ${angle}°, i cada part fa ${angle / 3}°`);
    diu('triseccio', 'mou', `fan ${llista(angles)}: les parts fan ${llista(angles.map(a => a / 3))}`);
    diu('triseccio', 'isi', `∛2 ≈ ${n(Math.cbrt(2), 2)} i ∛8 = ${Math.cbrt(8)}`);

    diu('capsa', 'plega', [1, 1.5, 2, 2.5, 3, 4].map(h => `${n(h)} cm, ${n(Capsa.volum(12, h))} cm³`).join('; '));
    diu('capsa', 'mou', `${n(Capsa.millor(12))} cm`);
    diu('capsa', 'isi', `${n(Capsa.millor(18))} cm`);
    // El tetraedre: el volum i el costat de la caixa, amb un triangle qualsevol
    const [a, b, c] = [7, 6, 5],
        [x, y, z] = Triangle.caixa(a, b, c),
        A = Triangle.vertex(
            [0, 0],
            [2 * a, 0],
            (Math.acos((a * a + c * c - b * b) / (2 * a * c)) * 180) / Math.PI,
            (Math.acos((a * a + b * b - c * c) / (2 * a * b)) * 180) / Math.PI
        ),
        cos = Triangle.tanca(A, [0, 0], [2 * a, 0]);
    ok(
        'tetraedre: xyz/3 és el volum, i x² = (b² + c² − a²)/2',
        Math.abs((Plec.area(cos.mig) * cos.punta[2]) / 3 - (x * y * z) / 3) < 1e-9 &&
            Math.abs(x * x - (b * b + c * c - a * a) / 2) < 1e-9
    );
    diu('tetraedre', 'isi', 'el volum del tetraedre és xyz/3, i x² = (b² + c² − a²)/2');

    const [p3, q3] = Trossos.probabilitat(3),
        entre = k => {
            const m = (k * p3) / q3,
                e = 1.96 * Math.sqrt(m * (1 - p3 / q3));
            return `De ${k} tires, és normal que se’n puguin tancar entre ${Math.round(m - e)} i ${Math.round(m + e)}.`;
        };
    diu('dos-plecs', 'plega', entre(30));
    diu('dos-plecs', 'mou', `${p3}/${q3}`);
    diu('dos-plecs', 'mou', entre(200));
    diu(
        'dos-plecs',
        'isi',
        `Amb tres plecs la probabilitat és ${Trossos.probabilitat(4).join('/')}, i amb quatre, ${Trossos.probabilitat(5).join('/')}`
    );
    const rnd = Plec.atzar(39);
    let k = 0;
    for (let i = 0; i < 200000; i++) {
        const u = rnd(),
            l = Math.max(u, 1 - u),
            v = l * rnd();
        if (Trossos.tanca([1 - l, v, l - v])) k++;
    }
    ok(
        'dos-plecs: plegar el tros més llarg dona 2 · ln 2 − 1',
        Math.abs(k / 200000 - (2 * Math.log(2) - 1)) < 0.005 &&
            G['dos-plecs'].observa
                .flat()
                .join(' ')
                .includes(`2 · ln 2 − 1, aproximadament ${n(2 * Math.log(2) - 1, 2)}`),
        String(k / 200000)
    );
    ok('la capsa més gran té 128 cm³', G.capsa.material.join(' ').includes(`${Capsa.volum(12, 2)} cm³`));
}

finish('GUIA');
