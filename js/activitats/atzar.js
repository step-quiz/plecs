/**
 * ============================================================================
 * PROJECTE: plecs (Step Quiz, vanilla JS)
 * FITXER: js/activitats/atzar.js
 * ROL: «Triangle o quadrilàter?» (Haga): el vèrtex va a un punt qualsevol, la
 *      frontera són dos arcs i la probabilitat dona una estimació de π.
 * ARQUITECTURA: window.Activitats['atzar'] = { ordre, caixa(pas), mini(L) i una
 *      funció per pas: plega, mou, rao, isi. Cada una rep ctx = { L (llenç),
 *      panell, diu(clau, valors), C (Comu), fet() }.
 * DEPENDÈNCIES: Plec, Llenc, Comu, Textos
 * ============================================================================
 */
(function (arrel) {
    'use strict';
    var P = arrel.Plec,
        C = arrel.Comu,
        c = 16,
        FULL = P.quadrat(c),
        A = [0, 0],
        B = [c, 0],
        D = [0, c],
        ID = 'atzar',
        MAXIM = 1200;

    function dins(q) {
        return [Math.min(c, Math.max(0, q[0])), Math.min(c, Math.max(0, q[1]))];
    }
    function costats(q) {
        return P.plega(FULL, A, q).costats;
    }
    function arcs(L, classe) {
        L.arc(B, c, 180, 90, classe);
        L.arc(D, c, -90, 0, classe);
    }
    /** La zona dels triangles: el que comparteixen els dos quarts de cercle. */
    function lent(L, classe) {
        var g = [];
        for (var i = 0; i <= 45; i++) g.push(L.polar(B, c, 180 - 2 * i));
        for (i = 0; i <= 45; i++) g.push(L.polar(D, c, -2 * i));
        return L.pol(g, classe);
    }

    arrel.Activitats[ID] = {
        ordre: 2,
        caixa: function () {
            return [-2.6, -1.5, 18.6, 18.4];
        },
        mini: function (L) {
            L.pol(FULL, 'cara');
            var r = P.atzar(5);
            for (var i = 0; i < 260; i++) {
                var q = [c * r(), c * r()];
                L.cercle(q, 0.26, costats(q) === 3 ? 'p-tri' : 'p-quad');
            }
        },

        plega: function (ctx) {
            var L = ctx.L,
                q = [6, 11];
            function pinta(k) {
                L.neteja();
                L.paper(FULL, A, k > 0 ? q : null, Math.PI * k);
                L.cercle(q, 0.3, 'punt');
                var a = k > 0 ? P.gira(A, P.mediatriu(A, q), Math.PI * k) : A;
                L.cercle(a, 0.3, 'punt');
                L.txt([a[0] + (k ? 0 : -0.9), a[1] + (k ? 0.8 : -0.3)], 'A', {
                    nom: true,
                    a: k ? 'middle' : 'end',
                    dins: k > 0,
                });
            }
            pinta(0);
            return { anima: pinta };
        },

        mou: function (ctx) {
            var L = ctx.L,
                q = null,
                punts = [],
                vist = false,
                preguntat = false,
                rnd = P.atzar(2026);
            function pinta() {
                L.neteja();
                L.paper(FULL, A, q);
                punts.forEach(function (p) {
                    L.cercle(p.q, 0.17, p.n === 3 ? 'p-tri' : 'p-quad');
                });
                if (vist) arcs(L, 'frontera');
                L.situa();
            }
            function recompte() {
                var t = punts.filter(function (p) {
                    return p.n === 3;
                }).length;
                return { t: t, q: punts.length - t };
            }
            function pregunta() {
                if (vist) return;
                ctx.diu('mou.molts', recompte());
                if (preguntat) return;
                preguntat = true;
                C.aposta(
                    apostes,
                    [
                        { clau: ID + '.mou.rectes', diu: ID + '.mou.no_rectes' },
                        { clau: ID + '.mou.arcs', be: true },
                        { clau: ID + '.mou.paraboles', diu: ID + '.mou.no_paraboles' },
                    ],
                    ctx.missatge,
                    function () {
                        vist = true;
                        q = null;
                        pinta();
                        ctx.fet('mou.fet');
                    }
                );
            }
            function afegeix(p) {
                if (punts.length < MAXIM) punts.push({ q: p, n: costats(p) });
            }
            L.agafador({
                nom: 'Vèrtex A. Mou-lo amb les fletxes i prem Retorn per marcar el punt.',
                lletra: 'A',
                on: function () {
                    return q || A;
                },
                lloc: function () {
                    return q ? [0, 1.25, q[1] + 1.3 < c] : [-1.35, -0.05];
                },
                mou: function (n) {
                    n = dins(n);
                    q = Math.hypot(n[0], n[1]) < 0.5 ? null : n;
                    pinta();
                },
                deixa: function () {
                    if (!q) return;
                    afegeix(q);
                    pinta();
                    if (punts.length >= 12) pregunta();
                    else if (!vist) ctx.diu(costats(q) === 3 ? 'mou.t' : 'mou.q');
                },
            });
            var apostes = C.el('div', '', ctx.panell),
                accions = C.el('div', 'accions', ctx.panell);
            C.boto(accions, C.text(ID + '.mou.plecs'), function () {
                for (var i = 0; i < 200; i++) afegeix([c * rnd(), c * rnd()]);
                q = null;
                pinta();
                pregunta();
            });
            C.boto(accions, C.text(ID + '.mou.esborra'), function () {
                punts = [];
                q = null;
                vist = preguntat = false;
                apostes.textContent = '';
                pinta();
                ctx.diu('mou.inici');
            });
            pinta();
            ctx.diu('mou.inici');
        },

        rao: function (ctx) {
            var L = ctx.L,
                g = 128,
                k = 0;
            function on() {
                return L.polar(B, c, g);
            }
            function pinta() {
                var q = on(),
                    p;
                L.neteja();
                p = L.paper(FULL, A, q);
                L.arc(B, c, 180, 90, 'frontera');
                L.lin(p.talls[0], p.talls[1], 'plec-viu');
                if (k) {
                    L.lin(B, A, 'radi');
                    L.lin(B, q, 'radi');
                }
                L.cercle(A, 0.3, 'punt');
                L.cercle(B, 0.3, 'punt');
                L.txt([-0.9, -0.4], 'A', { nom: true, a: 'end' });
                L.txt([c + 0.6, -0.4], 'B', { nom: true, a: 'start' });
                L.situa();
            }
            L.agafador({
                nom: 'Punt P. Mou-lo per l’arc amb les fletxes.',
                lletra: 'P',
                on: on,
                lloc: function () {
                    return [0, 1.25, on()[1] + 1.3 < c];
                },
                mou: function (n, tecla) {
                    if (tecla) g -= 3 * (tecla[0] || tecla[1]);
                    else g = (Math.atan2(n[1], n[0] - c) * 180) / Math.PI;
                    g = Math.max(93, Math.min(170, g < 0 ? g + 360 : g));
                    pinta();
                },
            });
            C.paragraf(ctx.panell, ID + '.rao.figura', 'nota');
            return function (pistes, passos) {
                k = pistes + passos;
                pinta();
            };
        },

        isi: function (ctx) {
            var L = ctx.L,
                resposta = C.el('div', '', ctx.panell);
            L.neteja();
            L.pol(FULL, 'zona-quad');
            lent(L, 'zona-tri');
            L.pol(FULL, 'contorn');
            L.txt([8, 7.7], C.text(ID + '.isi.triangle').replace(/^Un /, ''), { dins: true });
            L.txt([0.6, 13.6], C.text(ID + '.isi.quadrilater').replace(/^Un /, ''), { dins: true, a: 'start' });
            L.txt([15.4, 1.8], C.text(ID + '.isi.quadrilater').replace(/^Un /, ''), { dins: true, a: 'end' });
            ctx.diu('isi.pregunta');
            C.aposta(
                resposta,
                [
                    { clau: ID + '.isi.triangle', be: true },
                    { clau: ID + '.isi.quadrilater', diu: ID + '.isi.no_quadrilater' },
                    { clau: ID + '.isi.igual', diu: ID + '.isi.no_igual' },
                ],
                ctx.missatge,
                function () {
                    ctx.fet('isi.fet');
                    C.paragraf(resposta, ID + '.isi.calcul1');
                    C.paragraf(resposta, ID + '.isi.calcul2');
                }
            );

            // La taula de classe: els números els escriu el professor o cada grup
            C.el('h2', '', ctx.panell, C.text(ID + '.isi.classe'));
            C.paragraf(ctx.panell, ID + '.isi.taula');
            var taula = C.el('table', 'classe', ctx.panell),
                cap = C.el('tr', '', C.el('thead', '', taula)),
                cos = C.el('tbody', '', taula),
                surt = C.el('p', 'viu', ctx.panell);
            surt.setAttribute('aria-live', 'polite');
            ['grup', 'triangles', 'plecs'].forEach(function (k) {
                C.el('th', '', cap, C.text(ID + '.isi.' + k)).scope = 'col';
            });
            function calcula() {
                var t = 0,
                    n = 0,
                    mal = false;
                Array.prototype.forEach.call(cos.rows, function (f) {
                    var i = f.querySelectorAll('input'),
                        a = parseInt(i[0].value, 10),
                        b = parseInt(i[1].value, 10);
                    if (!(a >= 0) || !(b > 0)) return;
                    if (a > b) mal = true;
                    t += a;
                    n += b;
                });
                surt.textContent = '';
                surt.dataset.ara = '';
                if (mal) C.diu(surt, ID + '.isi.malament');
                else if (n)
                    C.diu(surt, ID + '.isi.estimacio', {
                        n: n,
                        t: t,
                        pi: C.coma(2 * (t / n + 1), '', 3).replace(/^≈\s/, ''),
                    });
            }
            function fila(i) {
                var f = C.el('tr', '', cos);
                C.el('th', '', f, String(i)).scope = 'row';
                ['triangles', 'plecs'].forEach(function (k) {
                    var e = C.el('input', '', C.el('td', '', f));
                    e.type = 'number';
                    e.min = 0;
                    e.inputMode = 'numeric';
                    e.setAttribute('aria-label', C.text(ID + '.isi.' + k) + ', ' + C.text(ID + '.isi.grup') + ' ' + i);
                    e.addEventListener('input', function () {
                        calcula();
                        if (f === cos.lastChild && cos.rows.length < 12) fila(i + 1);
                    });
                });
            }
            for (var i = 1; i < 4; i++) fila(i);
        },
    };
})(window);
