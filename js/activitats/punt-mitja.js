/**
 * ============================================================================
 * PROJECTE: plecs (Step Quiz, vanilla JS)
 * FITXER: js/activitats/punt-mitja.js
 * ROL: «El vèrtex al punt mitjà» (Haga): el triangle 6-8-10, els altres punts
 *      amb mides exactes i les ternes pitagòriques.
 * ARQUITECTURA: window.Activitats['punt-mitja'] = { ordre, caixa(pas), mini(L) i una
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
        ID = 'punt-mitja';

    /** Al costat de dalt, el vèrtex s'enganxa a la vora i als quarts del costat. */
    function ajusta(q) {
        var x = Math.min(c, Math.max(0, q[0])),
            y = Math.min(c, Math.max(0, q[1]));
        if (y < c - 1.3) return Math.hypot(x, y) < 0.5 ? null : [x, y];
        [0, 4, 8, 12, 16].forEach(function (m) {
            if (Math.abs(x - m) < 0.45) x = m;
        });
        return [x, c];
    }
    function marques(L) {
        [0.25, 0.5, 0.75].forEach(function (k) {
            L.lin([k * c, c], [k * c, c + (k === 0.5 ? 0.5 : 0.28)], 'marca');
        });
    }
    /** El full plegat amb A a (x, c), els dos triangles i les etiquetes que calguin. */
    function haga(L, x, e) {
        var h = P.haga(c, x),
            E = [0, c - h.baix],
            Q = [c, c - h.tall];
        L.pol([[0, c], E, [x, c]], 'triangle');
        L.pol([[x, c], [c, c], Q], 'triangle');
        if (x > 1.6 && h.baix > 1.2) L.recte([0, c], [1, 0], [0, -1]);
        if (c - x > 1.6 && h.tall > 1.2) L.recte([c, c], [-1, 0], [0, -1]);
        if (e.dalt) {
            if (x > 4.4) L.txt([x / 2, c + 0.6], e.dalt);
            else L.txt([x + 1.15, c + 0.6], e.dalt, { a: 'start' });
        }
        if (e.baix && h.baix > 1) L.txt([-0.5, c - h.baix / 2], e.baix, { gir: -90 });
        if (e.plegat) L.txt([x / 2 + 0.5, c - h.baix / 2 - 1.15], e.plegat, { a: 'start', dins: true });
        if (e.tall && c - x > 5.2 && h.tall > 3) L.txt([c - 0.4, c - 2.2], e.tall, { a: 'end', dins: true });
        if (e.dreta) L.txt([x + (c - x) / 2, c + 0.6], e.dreta);
    }
    function mcd(a, b) {
        return b ? mcd(b, a % b) : a;
    }

    arrel.Activitats[ID] = {
        ordre: 1,
        caixa: function (pas) {
            return [-2.6, -1.5, 18.6, pas === 'rao' ? 19.4 : 18.4];
        },
        mini: function (L) {
            L.paper(FULL, A, [8, c]);
            haga(L, 8, {});
        },

        plega: function (ctx) {
            var L = ctx.L;
            function pinta(k) {
                L.neteja();
                L.paper(FULL, A, k > 0 ? [8, c] : null, Math.PI * k);
                marques(L);
                L.cercle([8, c], 0.3, 'punt');
                var q = k > 0 ? P.gira(A, P.mediatriu(A, [8, c]), Math.PI * k) : A;
                L.cercle(q, 0.3, 'punt');
                if (k < 1) L.txt([q[0] - 0.9, q[1] - 0.3], 'A', { nom: true, a: 'end' });
                else L.txt([8, c + 0.9], 'A', { nom: true });
            }
            pinta(0);
            return { anima: pinta };
        },

        mou: function (ctx) {
            var L = ctx.L,
                q = null,
                trobats = {};
            function pinta() {
                L.neteja();
                L.paper(FULL, A, q);
                marques(L);
                if (q && q[1] === c && q[0] > 0 && q[0] < c) {
                    var h = P.haga(c, q[0]);
                    haga(L, q[0], {
                        dalt: C.coma(h.dalt),
                        baix: C.coma(h.baix),
                        plegat: C.coma(h.plegat),
                        tall: C.coma(h.tall),
                    });
                }
                L.situa();
            }
            function diu() {
                if (!q) return ctx.diu('mou.inici');
                if (q[1] !== c) return ctx.diu('mou.fora');
                if (q[0] === 0) return ctx.diu('mou.meitat');
                if (q[0] === c) return ctx.diu('mou.diagonal');
                if ([4, 8, 12].indexOf(q[0]) < 0) return ctx.diu('mou.dalt');
                ctx.diu('mou.p' + q[0]);
            }
            L.agafador({
                nom: 'Vèrtex A. Mou-lo amb les fletxes.',
                lletra: 'A',
                on: function () {
                    return q || A;
                },
                lloc: function () {
                    return q ? [0, 1.25, q[1] + 1.3 < c] : [-1.35, -0.05];
                },
                mou: function (n, tecla) {
                    q = ajusta(n);
                    pinta();
                    diu();
                    if (tecla) apunta();
                },
                deixa: apunta,
            });
            /** Apunta el punt on s'ha deixat el vèrtex, si és un dels tres amb mides exactes. */
            function apunta() {
                if (!q || q[1] !== c || [4, 8, 12].indexOf(q[0]) < 0) return;
                trobats[q[0]] = true;
                if (Object.keys(trobats).length === 3) ctx.fet('mou.fet');
            }
            C.boto(ctx.panell, C.text('web.torna'), function () {
                q = null;
                trobats = {};
                pinta();
                diu();
            });
            pinta();
            diu();
        },

        rao: function (ctx) {
            var L = ctx.L;
            return function (k, tot) {
                L.neteja();
                L.paper(FULL, A, [8, c]);
                haga(L, 8, {
                    dalt: '8 cm',
                    dreta: '8 cm',
                    baix: tot > 1 ? '6 cm' : k > 1 || tot ? 'x' : '',
                    plegat: tot > 1 ? '10 cm' : k > 1 || tot ? '16 − x' : '',
                    tall: tot > 3 ? '32/3 cm' : '',
                });
                L.txt([8, c + 1.7], 'A', { nom: true });
            };
        },

        isi: function (ctx) {
            var L = ctx.L,
                p = 1,
                q = 2,
                cp,
                cq,
                fet = false,
                files = C.el('div', 'comptadors', ctx.panell),
                viu = C.el('p', 'viu', ctx.panell);
            function pinta() {
                var a = q * q - p * p,
                    b = 2 * p * q,
                    h = q * q + p * p,
                    g = mcd(mcd(a, b), h),
                    x = (c * p) / q;
                L.neteja();
                L.paper(FULL, A, [x, c]);
                for (var i = 1; i < q; i++) L.lin([(i * c) / q, c], [(i * c) / q, c + 0.35], 'marca');
                haga(L, x, { dalt: String(b / g), baix: String(a / g), plegat: String(h / g) });
                L.cercle([x, c], 0.35, 'punt');
                C.diu(viu, ID + '.isi.viu', { p: p, q: q, a: a / g, b: b / g, c: h / g });
                if (cp) {
                    cp.limits();
                    cq.limits();
                }
                if (!fet && h / g === 29) {
                    fet = true;
                    ctx.fet('isi.fet', { p: p, q: q });
                    C.paragraf(ctx.panell, ID + '.isi.regla', 'regla');
                }
            }
            cp = C.comptador(files, {
                nom: C.text(ID + '.isi.numerador'),
                valor: p,
                min: function () {
                    return 1;
                },
                max: function () {
                    return q - 1;
                },
                quan: function (v) {
                    p = v;
                    pinta();
                },
            });
            cq = C.comptador(files, {
                nom: C.text(ID + '.isi.denominador'),
                valor: q,
                min: function () {
                    return p + 1;
                },
                max: function () {
                    return 9;
                },
                quan: function (v) {
                    q = v;
                    pinta();
                },
            });
            ctx.diu('isi.intro');
            C.paragraf(ctx.panell, ID + '.isi.repte', 'pregunta');
            pinta();
        },
    };
})(window);
