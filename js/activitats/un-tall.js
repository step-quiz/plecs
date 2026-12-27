/**
 * ============================================================================
 * PROJECTE: plecs (Step Quiz, vanilla JS)
 * FITXER: js/activitats/un-tall.js
 * ROL: «Un sol tall» (Spreafico i Tramuns): un triangle plegat per les
 *      bisectrius es retalla amb un sol tall, i un quadrat, amb dos plecs.
 * ARQUITECTURA: window.Activitats['un-tall'] = { ordre, caixa(pas), mini(L) i una
 *      funció per pas: plega, mou, rao, isi. Cada una rep ctx = { L (llenç),
 *      panell, diu(clau, valors), C (Comu), fet() }.
 * DEPENDÈNCIES: Plec, Llenc, Comu, Textos, Tall
 * ============================================================================
 */
(function (arrel) {
    'use strict';
    var P = arrel.Plec,
        F = arrel.Tall,
        C = arrel.Comu,
        ID = 'un-tall',
        SOBRA = 1.9, // cm de paper que hi ha al voltant del triangle
        TERRA = -0.2; // la vora de baix del dibuix

    var TRI = { A: [1.9, 4.2], B: [6.6, 13.4], C: [16.9, 4.2] };

    function fullDe(t) {
        var x = [t.A[0], t.B[0], t.C[0]],
            y = [t.A[1], t.B[1], t.C[1]],
            a = Math.min.apply(null, x) - SOBRA,
            b = Math.max.apply(null, x) + SOBRA,
            c = Math.min.apply(null, y) - SOBRA,
            d = Math.max.apply(null, y) + SOBRA;
        return [
            [a, c],
            [b, c],
            [b, d],
            [a, d],
        ];
    }
    /** El tros del polígon que queda a l'esquerra de la recta p → q (dins = false: a la dreta). */
    function tros(pol, p, q, esquerra) {
        var r = P.parteix(pol, P.recta(p, q));
        return esquerra ? r.mou : r.queda;
    }
    function sentit(t) {
        return (t.B[0] - t.A[0]) * (t.C[1] - t.A[1]) - (t.B[1] - t.A[1]) * (t.C[0] - t.A[0]) > 0;
    }
    /**
     * Dibuixa el full plegat una fracció t. tallat: separa el triangle de la resta.
     * En plegar, el paper baixa: es puja el dibuix tot el que cal perquè hi càpiga (r.dy).
     */
    function dibuixa(L, tri, t, op) {
        var full = fullDe(tri),
            r = F.plegat(tri.A, tri.B, tri.C, t),
            aprop = F.plegat(tri.A, tri.B, tri.C, Math.min(t, 0.985)),
            I = r.I,
            P0 = { A: tri.A, B: tri.B, C: tri.C, T: r.T },
            peces = [],
            anti = sentit(tri),
            baix = Infinity;
        r.sectors.forEach(function (s, i) {
            // El sector entre les semirectes I → s.de i I → s.a, dins del full
            var gira = (P0[s.de][0] - I[0]) * (P0[s.a][1] - I[1]) - (P0[s.de][1] - I[1]) * (P0[s.a][0] - I[0]) > 0,
                sector = tros(tros(full, I, P0[s.de], gira), I, P0[s.a], !gira),
                costat = s.de === 'A' || s.de === 'T' ? ['A', 'B'] : s.de === 'B' ? ['B', 'C'] : ['C', 'A'];
            [true, false].forEach(function (dins) {
                var pol = tros(sector, P0[costat[0]], P0[costat[1]], dins === anti);
                if (pol.length < 3 || P.area(pol) < 1e-6) return;
                var z = 0;
                pol.forEach(function (q) {
                    z += F.on(q, I, aprop.sectors[i])[2] / pol.length;
                });
                peces.push({
                    dins: dins,
                    z: z,
                    cara: s.m[2][2] > 0,
                    pol: pol.map(function (q) {
                        var x = F.on(q, I, s);
                        baix = Math.min(baix, x[1]);
                        return [x[0], x[1]];
                    }),
                });
            });
        });
        peces.sort(function (a, b) {
            return (op.tallat ? a.dins - b.dins : 0) || a.z - b.z;
        });
        r.dy = Math.max(0, TERRA + 0.4 - baix);
        peces.forEach(function (p) {
            var d = op.tallat && p.dins ? [0.9 * (1 - t), 0.8 + 0.7 * (1 - t)] : [0, 0];
            p.pol = p.pol.map(function (q) {
                return [q[0] + d[0], q[1] + d[1] + r.dy];
            });
            L.pol(p.pol, (p.cara ? 'cara' : 'revers') + (p.dins ? ' dins-tri' : ' fora-tri'));
        });
        if (!op.tallat) {
            // Els costats del triangle, repassats amb retolador
            r.sectors.forEach(function (s) {
                var c = s.de === 'A' ? ['A', 'T'] : s.de === 'T' ? ['T', 'B'] : [s.de, s.a];
                var a = F.on(P0[c[0]], I, s),
                    b = F.on(P0[c[1]], I, s);
                L.lin([a[0], a[1] + r.dy], [b[0], b[1] + r.dy], 'retolador');
            });
        }
        return r;
    }

    arrel.Activitats[ID] = {
        ordre: 8,
        caixa: function (pas) {
            return pas === 'isi'
                ? [-1.2, -1.2, 17.2, 17.2]
                : pas === 'rao'
                  ? [-0.7, 1.7, 19.7, 15.9]
                  : [-0.7, TERRA, 19.7, 15.9];
        },
        mini: function (L) {
            dibuixa(L, TRI, 0.45, {});
        },

        plega: function (ctx) {
            var L = ctx.L;
            function pinta(k) {
                L.neteja();
                var y = TRI.A[1] + dibuixa(L, TRI, k, {}).dy;
                if (k === 1) L.lin([0, y], [19, y], 'tall');
            }
            pinta(0);
            return { anima: pinta, ms: 2600 };
        },

        mou: function (ctx) {
            var L = ctx.L,
                tri = { A: TRI.A.slice(), B: TRI.B.slice(), C: TRI.C.slice() },
                t = 0,
                tallat = false,
                ll,
                talla;
            function pinta() {
                L.neteja();
                var y = tri.A[1] + dibuixa(L, tri, t, { tallat: tallat }).dy;
                if (t === 1 && !tallat) L.lin([0, y], [19.4, y], 'tall');
                L.situa();
                talla.disabled = t < 1 || tallat;
                if (tallat) ctx.fet('mou.fet');
                else ctx.diu(t === 0 ? 'mou.inici' : t < 1 ? 'mou.mig' : 'mou.plegat');
            }
            /** A i C són a la mateixa altura; tots els angles han de fer 25° com a mínim. */
            function val(x) {
                var d = F.dist,
                    a = d(x.B, x.C),
                    b = d(x.A, x.C),
                    c = d(x.A, x.B),
                    an = function (o, p, q) {
                        return Math.acos((p * p + q * q - o * o) / (2 * p * q));
                    },
                    m = (25 * Math.PI) / 180;
                return an(a, b, c) > m && an(b, a, c) > m && an(c, a, b) > m && x.C[0] - x.A[0] > 6;
            }
            ['A', 'B', 'C'].forEach(function (k) {
                L.agafador({
                    nom: 'Vèrtex ' + k + '. Mou-lo amb les fletxes.',
                    lletra: k,
                    petit: true,
                    on: function () {
                        return tri[k];
                    },
                    lloc: function () {
                        return k === 'B' ? [0, 0.95, true] : k === 'A' ? [-1.1, -0.9, true] : [1.1, -0.9, true];
                    },
                    amaga: function () {
                        return t > 0 || tallat;
                    },
                    mou: function (n) {
                        var nou = { A: tri.A.slice(), B: tri.B.slice(), C: tri.C.slice() };
                        nou[k] = [
                            Math.max(1.9, Math.min(16.9, n[0])),
                            k === 'B' ? Math.max(8.5, Math.min(13.4, n[1])) : 4.2,
                        ];
                        if (val(nou)) tri = nou;
                        pinta();
                    },
                });
            });
            ll = C.llisca(ctx.panell, {
                id: 'plega',
                nom: C.text(ID + '.mou.control'),
                min: 0,
                max: 1,
                pas: 0.01,
                valor: 0,
                quan: function (v) {
                    t = v > 0.985 ? 1 : v;
                    pinta();
                },
            });
            var accions = C.el('div', 'accions', ctx.panell);
            talla = C.boto(accions, C.text(ID + '.mou.talla'), function () {
                tallat = true;
                pinta();
            });
            C.boto(accions, C.text('web.torna'), function () {
                t = 0;
                tallat = false;
                ll.posa(0);
                pinta();
            });
            pinta();
        },

        rao: function (ctx) {
            var L = ctx.L,
                A = TRI.A,
                B = TRI.B,
                D = TRI.C,
                I = F.incentre(A, B, D);
            function sobre(p, o) {
                // On va a parar p en plegar per la bisectriu de l'angle o
                return P.reflecteix(p, P.recta(o, I));
            }
            return function (k, tot) {
                var n = Math.max(k, tot ? 2 : 0);
                L.neteja();
                L.pol(fullDe(TRI), 'cara');
                L.lin(A, I, 'plec neutre');
                if (n > 1) L.lin(D, I, 'plec neutre');
                if (tot > 2) L.lin(B, I, 'plec neutre');
                L.lin([0, A[1]], [19, A[1]], 'guia');
                L.pol([A, B, D], 'contorn-tri');
                if (n) {
                    L.lin(A, B, 'radi');
                    L.lin(A, sobre(B, A), 'radi baixat');
                    var g = (Math.atan2(B[1] - A[1], B[0] - A[0]) * 180) / Math.PI;
                    L.arc(A, 3, g, 0, 'guia');
                }
                if (n > 1) {
                    L.lin(D, B, 'radi segon');
                    L.lin(D, sobre(B, D), 'radi segon baixat');
                }
                if (tot > 2) {
                    [
                        [A, B],
                        [B, D],
                        [A, D],
                    ].forEach(function (s) {
                        L.lin(I, F.peu(I, s[0], s[1]), 'cami-plec');
                    });
                    L.cercle(I, 0.35, 'punt');
                }
                L.txt([A[0] - 1, A[1] - 1.3], 'A', { nom: true, dins: true });
                L.txt([B[0], B[1] + 0.8], 'B', { nom: true, dins: true });
                L.txt([D[0] + 1, D[1] - 1.3], 'C', { nom: true, dins: true });
            };
        },

        isi: function (ctx) {
            var L = ctx.L,
                Q = [
                    [4, 4],
                    [12, 4],
                    [12, 12],
                    [4, 12],
                ],
                LINIES = {
                    d1: [
                        [0, 0],
                        [16, 16],
                    ],
                    d2: [
                        [0, 16],
                        [16, 0],
                    ],
                    v: [
                        [8, 0],
                        [8, 16],
                    ],
                    h: [
                        [0, 8],
                        [16, 8],
                    ],
                },
                fets = [],
                botons = {},
                grup = C.el('div', 'aposta', ctx.panell),
                accions = C.el('div', 'accions', ctx.panell),
                desfes;
            grup.setAttribute('role', 'group');
            /** Plega per la línia k, i mou la part més petita. null si la línia no talla el paper. */
            function plega(capes, k) {
                var r = P.recta(LINIES[k][0], LINIES[k][1]),
                    mou = 0,
                    queda = 0;
                capes.forEach(function (c) {
                    var p = P.parteix(c.lloc, r);
                    mou += P.area(p.mou);
                    queda += P.area(p.queda);
                });
                if (mou < 1e-6 || queda < 1e-6) return null;
                if (mou > queda + 1e-6) r = P.recta(LINIES[k][1], LINIES[k][0]);
                return P.plegaCapes(capes, r);
            }
            function capes(llista) {
                return llista.reduce(plega, P.capes(P.quadrat(16)));
            }
            function costats(cs) {
                var s = [];
                cs.forEach(function (c) {
                    Q.forEach(function (p, i) {
                        var g = P.segmentACapa(c, p, Q[(i + 1) % 4]);
                        if (g) s.push(g);
                    });
                });
                return s;
            }
            function pinta() {
                var cs = capes(fets),
                    s = costats(cs),
                    n = P.rectesDe(s);
                L.neteja();
                L.pol(P.quadrat(16), 'rastre');
                cs.forEach(function (c) {
                    L.pol(c.lloc, c.cara > 0 ? 'cara' : 'revers');
                });
                s.forEach(function (g) {
                    L.lin(g[0], g[1], 'retolador');
                });
                Object.keys(LINIES).forEach(function (k) {
                    var es = plega(cs, k);
                    botons[k].disabled = !es || n === 1;
                    if (es && n > 1) L.lin(LINIES[k][0], LINIES[k][1], 'plec-marcat');
                });
                desfes.disabled = !fets.length;
                if (!fets.length) ctx.diu('isi.intro');
                else if (n > 1) ctx.diu('isi.viu', { k: n });
                else {
                    L.lin(
                        [s[0][0][0] - 40 * (s[0][1][0] - s[0][0][0]), s[0][0][1] - 40 * (s[0][1][1] - s[0][0][1])],
                        [s[0][0][0] + 40 * (s[0][1][0] - s[0][0][0]), s[0][0][1] + 40 * (s[0][1][1] - s[0][0][1])],
                        'tall'
                    );
                    if (fets.length === 2) {
                        ctx.fet('isi.fet');
                        if (!ctx.panell.querySelector('.regla')) C.paragraf(ctx.panell, ID + '.isi.regla', 'regla');
                    } else ctx.diu('isi.fetmes', { n: fets.length });
                }
            }
            Object.keys(LINIES).forEach(function (k) {
                botons[k] = C.boto(grup, C.text(ID + '.isi.' + k), function () {
                    fets.push(k);
                    pinta();
                });
            });
            desfes = C.boto(accions, C.text(ID + '.isi.desfes'), function () {
                fets.pop();
                pinta();
            });
            pinta();
        },
    };
})(window);
