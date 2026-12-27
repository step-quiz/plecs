/**
 * ============================================================================
 * PROJECTE: plecs (Step Quiz, vanilla JS)
 * FITXER: tests/repo.test.js
 * ROL: Comprovacions de tot el repositori (sense navegador):
 *   1. Cada fitxer local que citen els HTML existeix; l'ordre dels scripts.
 *   2. Cap petició a internet ni mòduls (també fa que funcioni amb doble clic).
 *   3. Cap Math.random a js/ (l'atzar va amb llavor).
 *   4. Cada JS té la capçalera estàndard amb el seu camí.
 *   5. Textos: 40 paraules com a màxim, cometes i apòstrofs, claus que existeixen.
 *   6. Llicència, atribució del README, _headers, regles comunes.
 * ÚS: node tests/repo.test.js
 * ============================================================================
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { suite, ok, eq, finish } = require('./harness');
const T = require('../js/ui/textos.js');
const GUIA = require('../js/ui/textos-guia.js');
const CTX = require('../js/ui/contextos.js');

const ARREL = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.join(ARREL, f), 'utf8');
const exists = f => fs.existsSync(path.join(ARREL, f));
const llista = (dir, ext) =>
    fs
        .readdirSync(path.join(ARREL, dir), { withFileTypes: true })
        .flatMap(e =>
            e.isDirectory() ? llista(path.join(dir, e.name), ext) : e.name.endsWith(ext) ? [path.join(dir, e.name)] : []
        );
const htmls = fs.readdirSync(ARREL).filter(f => f.endsWith('.html'));
const COPIA = 'js/frases-web.js'; // còpia exacta d'una skill: no segueix les regles d'estil d'aquí
const jss = llista('js', '.js').filter(f => f !== COPIA);
const sense = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"])\/\/[^\n]*/g, '$1'); // sense comentaris
const ACTIVITATS = Object.keys(T).filter(k => k !== 'web' && k !== 'fulls');

suite('1. Fitxers citats i ordre dels scripts');
{
    const falten = [];
    for (const h of htmls)
        for (const m of read(h).matchAll(/\b(?:src|href)="([^"#]+)"/g)) {
            const rel = m[1].split('?')[0];
            if (!/^(https?:|mailto:|\/\/)/.test(rel) && !exists(rel)) falten.push(`${h} → ${rel}`);
        }
    ok(`tots els fitxers que citen els ${htmls.length} HTML existeixen`, !falten.length, falten.join(', '));
    const scripts = h => [...read(h).matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
    const i = scripts('index.html');
    const posicio = f => i.indexOf(f);
    ok(
        'index.html: motors → textos → contextos → comu → llenc → activitats → app → frases-web',
        [
            ...['plec', 'vertex', 'tira', 'tall', 'conica', 'abe', 'capsa', 'triangle', 'trossos'].map(
                f => `js/motor/${f}.js`
            ),
            'js/ui/textos.js',
            'js/ui/contextos.js',
            'js/ui/comu.js',
            'js/ui/llenc.js',
            ...i.filter(f => f.startsWith('js/activitats/')),
            'js/ui/app.js',
            COPIA,
        ].every((f, k, tots) => posicio(f) >= 0 && (!k || posicio(tots[k - 1]) < posicio(f))),
        i.join(' ')
    );
    eq(
        'cada activitat de textos.js té el seu fitxer, i index.html les carrega totes',
        ACTIVITATS.map(a => `js/activitats/${a}.js`)
            .sort()
            .join(' '),
        i
            .filter(f => f.startsWith('js/activitats/'))
            .sort()
            .join(' ')
    );
    const fulls = read('js/ui/fulls.js');
    const enllacos = ACTIVITATS.flatMap(a =>
        [...read(`js/activitats/${a}.js`).matchAll(/'fulls\.html(?:#([\w-]+))?'/g)].map(m => [a, m[1] || ''])
    );
    const malament = enllacos.filter(([a, h]) => !new RegExp(`'${h}': \\{[^}]*torna: '${a}'`).test(fulls));
    ok(
        `cada full per imprimir (${enllacos.map(([a]) => a).join(', ')}) existeix i torna a la seva activitat`,
        enllacos.length && !malament.length,
        malament.map(([a, h]) => `${a} → fulls.html#${h}`).join(', ')
    );
    const amb = f => htmls.filter(h => new RegExp(`["']${f}`).test(read(h)));
    ok(
        'la guia, que té les solucions, no s’enllaça des de cap pàgina de l’alumnat',
        !jss.some(f => f !== 'js/ui/guia.js' && /\bguia\.html/.test(sense(read(f)))) &&
            amb('guia\\.html').length === 0 &&
            amb('js/ui/textos-guia\\.js').join() === 'guia.html' &&
            /<meta name="robots" content="noindex">/.test(read('guia.html'))
    );
    const orfes = jss.filter(f => !htmls.some(h => scripts(h).includes(f)));
    ok('no hi ha cap JS que no carregui cap pàgina', !orfes.length, orfes.join(', '));
}

suite('2. Cap petició a internet (i funciona amb doble clic)');
{
    const externes = htmls.flatMap(h =>
        [...read(h).matchAll(/<(?:script|link|img|iframe|source)\b[^>]*\b(?:src|href)="((?:https?:)?\/\/[^"]+)"/g)].map(
            m => `${h} → ${m[1]}`
        )
    );
    ok('cap script, estil ni imatge de fora', !externes.length, externes.join(', '));
    ok('cap <script type="module"> (Chrome no els obre amb file://)', !htmls.some(h => /type="module"/.test(read(h))));
    const prohibits = [];
    for (const f of [...jss, COPIA])
        for (const [nom, re] of [
            ['fetch(', /\bfetch\s*\(/],
            ['XMLHttpRequest', /XMLHttpRequest/],
            ['Worker', /new\s+Worker\b/],
            ['import', /^\s*import\s/m],
            ['adreça http', /['"`]https?:\/\//],
            ['eval', /\beval\s*\(|new\s+Function\s*\(/],
            ['una variable o funció que es diu claude (el visor de claude.ai ja fa servir el nom)', /\bclaude\b/],
        ])
            if (re.test(sense(read(f)))) prohibits.push(`${f}: ${nom}`);
    ok(
        'cap fetch, XMLHttpRequest, Worker, import, adreça http, eval ni claude a js/',
        !prohibits.length,
        prohibits.join(', ')
    );
    const inline = htmls.filter(h => /<script(?![^>]*\bsrc=)[^>]*>\s*\S/.test(read(h)) || /\sstyle="/.test(read(h)));
    ok('cap script ni estil dins dels HTML (la CSP de _headers no els deixaria)', !inline.length, inline.join(', '));
    ok(
        'cap atribut style als JS (la CSP no el deixaria)',
        !jss.some(f => /setAttribute\(\s*['"]style['"]|\.style\s*=|\bstyle="/.test(sense(read(f))))
    );
}

suite('3. Atzar amb llavor');
{
    const amb = jss.filter(f => /Math\.random/.test(sense(read(f))));
    ok('cap Math.random a js/', !amb.length, amb.join(', '));
}

suite('4. Capçaleres dels fitxers');
{
    const mal = jss.filter(f => !read(f).includes(`FITXER: ${f.split(path.sep).join('/')}`));
    ok(`els ${jss.length} JS tenen la capçalera amb el seu camí`, !mal.length, mal.join(', '));
    ok(
        'el dibuix amb gest porta touch-action a l’SVG (a dins, Chrome no en fa cas)',
        /\.full\.amb-gest \{\s*touch-action: none/.test(read('css/plecs.css'))
    );
}

suite('5. Textos');
{
    const textos = []; // [clau, [frases]]
    (function volta(x, clau) {
        if (typeof x === 'string') textos.push([clau, [x]]);
        else if (Array.isArray(x) && typeof x[0] === 'string') textos.push([clau, x]);
        else for (const k of Object.keys(x)) volta(x[k], clau ? `${clau}.${k}` : k);
    })({ ...T, guia: GUIA }, '');
    const frases = textos.reduce((s, [, f]) => s + f.length, 0);
    const mal = (que, prova) => {
        const r = textos.filter(([, f]) => prova(f)).map(([c]) => c);
        ok(que, !r.length, r.join(', '));
    };
    mal(
        `cap dels ${textos.length} textos (${frases} frases) passa de 40 paraules`,
        f => f.join(' ').split(/\s+/).length > 40
    );
    mal('cada element de la llista és una sola frase', f => f.length > 1 && f.some(x => !/[.!?…:]$/.test(x)));
    mal('cometes «…» i apòstrof ’', f => f.some(x => /["“”']/.test(x)));
    mal('cap apòstrof davant d’un símbol («de la matriu A», no «d’A»)', f => f.some(x => /\b[dl]’[A-Z]\b/i.test(x)));
    mal('segona persona del singular: cap «-em» ni «-eu» d’instrucció habitual', f =>
        f.some(x =>
            /\b(calculem|dibuixem|pleguem|mesurem|mirem|comprovem|calculeu|dibuixeu|plegueu|mesureu|mireu|proveu)\b/i.test(
                x
            )
        )
    );
    const pas = clau => clau.split('.')[1];
    const calen = textos
        .map(([c]) => c)
        .filter(
            c =>
                !c.startsWith('fulls.') &&
                !c.startsWith('guia.') &&
                (c.startsWith('web.') ? !['lema', 'intro'].includes(pas(c)) : ['mou', 'isi'].includes(pas(c)))
        );
    const hiSon = Object.keys(CTX).flatMap(a => Object.keys(CTX[a]).map(k => `${a}.${k}`));
    const dif = [
        ...calen.filter(c => !hiSon.includes(c)),
        ...hiSon.filter(c => !calen.includes(c)).map(c => c + ' (sobra)'),
    ];
    ok(
        'contextos.js diu quan surt cada text de «Mou», «I si…?» i del web, i no en sobra cap',
        !dif.length,
        dif.join(', ')
    );

    // Les claus que demana cada activitat existeixen, i no hi ha cap text que no es faci servir
    const demana = new Set();
    for (const a of ACTIVITATS) {
        const s = sense(read(`js/activitats/${a}.js`));
        for (const m of s.matchAll(/(?:ID \+ '\.|ctx\.(?:diu|fet)\([^)]*?')((?:plega|mou|rao|isi)\.\w+)'/g))
            demana.add(`${a}.${m[1]}`);
        for (const m of s.matchAll(/'((?:plega|mou|rao|isi)\.\w+)'/g)) demana.add(`${a}.${m[1]}`);
    }
    const claus = new Set(textos.map(([c]) => c));
    const perdudes = [...demana].filter(c => !claus.has(c) && !/\.p$/.test(c));
    ok('cada clau que demana una activitat és a textos.js', !perdudes.length, perdudes.join(', '));
}

suite('6. Llicència, atribució i capçaleres de Cloudflare');
{
    ok('LICENSE i LLICENCIA.md', exists('LICENSE') && exists('LLICENCIA.md'));
    const bloc =
        "<!-- atribucio-centre:inici -->\n\n---\n\nMaterial desenvolupat per **David Arso Civil** per al Departament de Matemàtiques de l'INS Miquel Tarradell.\nContingut sota CC BY-NC-SA 4.0, codi sota llicència MIT. Vegeu [`LLICENCIA.md`](LLICENCIA.md).\n\n<!-- atribucio-centre:final -->";
    ok('el README acaba amb el bloc d’atribució', read('README.md').trimEnd().endsWith(bloc));
    ok("_headers: la CSP diu connect-src 'none'", /connect-src 'none'/.test(read('_headers')));
    ok(
        'CLAUDE.md porta el bloc de regles comunes',
        /<!-- regles-comunes:inici -->[\s\S]+<!-- regles-comunes:fi -->/.test(read('CLAUDE.md'))
    );
    const salta = fs
        .readdirSync(path.join(ARREL, '.github/workflows'))
        .filter(f => /git commit[^\n]*\[(skip ci|ci skip|cf-pages-skip)\]/i.test(read(`.github/workflows/${f}`)));
    ok('cap workflow fa commits que Cloudflare Pages no publicaria', !salta.length, salta.join(', '));
}

finish('REPOSITORI');
