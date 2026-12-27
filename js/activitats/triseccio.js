/**
 * ============================================================================
 * PROJECTE: plecs (Step Quiz, vanilla JS)
 * FITXER: js/activitats/triseccio.js
 * ROL: «Trisecar un angle» (Abe): un plec que porta dos punts sobre dues rectes
 *      divideix un angle en tres parts iguals; i el mateix plec troba arrels cúbiques.
 * ARQUITECTURA: window.Activitats['triseccio'] = { ordre, caixa(pas), mini(L) i una
 *      funció per pas: plega, mou, rao, isi. Cada una rep ctx = { L (llenç),
 *      panell, diu(clau, valors), C (Comu), fet() }.
 * DEPENDÈNCIES: Plec, Llenc, Comu, Textos, Abe
 * ============================================================================
 */
(function (arrel) {
    'use strict';
    var P = arrel.Plec,
        X = arrel.Abe,
        C = arrel.Comu,
        ID = 'triseccio',
        c = 16,
        H = 4, // la recta r és a 4 cm de la vora de baix
        FULL = P.quadrat(c),
        O = [0, 0],
        A = [0, 2 * H],
        B = [0, H],
        ANGLES = [66, 60, 75, 54];

    /** On surt del full la recta que passa per O amb una inclinació de g graus. */
    function fins(g) {
        var a = (g * Math.PI) / 180;
        return g > 45 ? [c / Math.tan(a), c] : [c, c * Math.tan(a)];
    }
    /** El tros de la recta ab que hi ha en un paper. */
    function linia(L, paper, a, b, classe) {
        var t = P.parteix(paper, P.recta(a, b)).talls;
        if (t.length > 1) L.lin(t[0], t[t.length - 1], classe);
    }
    /**
     * La recta r i el costat de l'angle de g graus. Si el full és plegat, paper és el tros que
     * no s'ha mogut, i a la resta només en queda el rastre.
     */
    function rectes(L, g, paper) {
        if (paper) {
            L.lin(B, [c, H], 'guia');
            L.lin(O, fins(g), 'guia');
        }
        linia(L, paper || FULL, B, [c, H], 'recta-r');
        linia(L, paper || FULL, O, fins(g), 'costat');
        L.txt([c - 0.4, H - 1.15], 'r', { nom: true, dins: true, a: 'end' });
    }
    function lletra(L, p, t, dx, dy, dins) {
        L.txt([p[0] + dx, p[1] + dy], t, {
            nom: true,
            dins: dins !== false,
            a: dx < 0 ? 'end' : dx > 0 ? 'start' : 'middle',
        });
    }
    function esquerra(L) {
        [
            [O, 'O', -0.7],
            [B, 'B', -0.4],
            [A, 'A', -0.4],
        ].forEach(function (x) {
            L.cercle(x[0], 0.26, 'punt');
            lletra(L, x[0], x[1], -0.6, x[2], false);
        });
    }
    /** El full desplegat, amb l'angle de g graus dividit en tres. mides: escriu els graus de cada part. */
    function dividit(L, g, mides) {
        var t = X.triseca(H, X.lloc(H, g));
        L.pol(FULL, 'cara');
        rectes(L, g);
        var talls = P.parteix(FULL, t.recta).talls;
        L.lin(talls[0], talls[talls.length - 1], 'plec-marcat');
        L.lin(O, fins(g / 3), 'radi');
        L.lin(O, fins((2 * g) / 3), 'radi');
        [0, 1, 2].forEach(function (i) {
            var mig = ((i + 0.5) * g) / 3,
                // Lluny de la línia del plec; la del mig, just damunt de la recta r
                m = L.polar(O, [7.6, (H + 0.7) / Math.sin((mig * Math.PI) / 180), 8.4][i], mig);
            L.arc(O, 4.6 + 0.35 * (i % 2), (i * g) / 3, ((i + 1) * g) / 3, 'angle');
            if (mides) L.txt([m[0], m[1] - 0.35], g / 3 + '°', { dins: true });
        });
        return t;
    }

    arrel.Activitats[ID] = {
        ordre: 12,
        caixa: function (pas) {
            return pas === 'isi' ? [-9.8, -12.6, 9.8, 5.2] : [-2.4, -1.6, 18.4, pas === 'mou' ? 18.6 : 16.8];
        },
        enllac: '#E12',
        textEnllac: 'enllac12',
        mini: function (L) {
            dividit(L, 66);
            L.lin(O, fins(66), 'radi');
        },

        plega: function (ctx) {
            var L = ctx.L,
                g = ANGLES[0],
                fi = [X.lloc(H, g), H];
            function pinta(k) {
                L.neteja();
                if (k === 1) dividit(L, g);
                else {
                    // Es plega, es marquen al full els punts on cauen O i B, i es desplega
                    var t = Math.PI * (k < 0.45 ? k / 0.45 : k < 0.65 ? 1 : (1 - k) / 0.35),
                        p = k > 0 ? P.plega(FULL, O, fi) : null;
                    if (!p) L.pol(FULL, 'cara');
                    else {
                        L.pol(FULL, 'rastre');
                        L.pol(p.queda, 'cara');
                    }
                    rectes(L, g, p && p.queda);
                    if (k > 0.65) marques();
                    if (p) {
                        L.pol(
                            p.mou.map(function (q) {
                                return P.gira(q, p.recta, t);
                            }),
                            t > Math.PI / 2 ? 'revers' : 'cara'
                        );
                        [O, B, A].forEach(function (q) {
                            L.cercle(P.gira(q, p.recta, t), 0.3, 'punt');
                        });
                    }
                }
                if (k === 1) marques();
                if (k === 0 || k === 1) esquerra(L);
            }
            function marques() {
                var d = X.triseca(H, fi[0]);
                L.cercle(d.P, 0.3, 'punt');
                L.cercle(d.M, 0.3, 'punt');
            }
            pinta(0);
            C.diu(C.el('a', 'boto', ctx.panell), ID + '.plega.imprimeix').href = 'fulls.html#triseccio';
            C.paragraf(ctx.panell, ID + '.plega.sense', 'nota');
            C.paragraf(ctx.panell, ID + '.plega.sense2', 'nota');
            return { anima: pinta, ms: 4200 };
        },

        mou: function (ctx) {
            var L = ctx.L,
                n = 0,
                q = null, // on és el vèrtex O; null si el full és pla
                enR = false, // un cop arriba a la recta r, ja no en surt
                be = false,
                obert = false, // resolt i desplegat
                animant = false;
            function pinta(angle) {
                var g = ANGLES[n],
                    t = angle === undefined ? Math.PI : angle;
                L.neteja();
                if (obert && !animant) {
                    var d = dividit(L, g, true);
                    esquerra(L);
                    L.cercle(d.M, 0.3, 'punt');
                    lletra(L, d.M, 'M', 0.15, -1.2);
                    lletra(L, d.P, 'P', 0, 1.1);
                } else {
                    var p = q && P.plega(FULL, O, q);
                    L.pol(FULL, p ? 'rastre' : 'cara');
                    if (p) L.pol(p.queda, 'cara');
                    rectes(L, g, p && p.queda);
                    if (be) linia(L, p.queda, O, fins(g), 'radi be');
                    if (p)
                        L.pol(
                            p.mou.map(function (x) {
                                return P.gira(x, p.recta, t);
                            }),
                            (t > Math.PI / 2 ? 'revers' : 'cara') + ' fi'
                        );
                    [
                        [B, 'B'],
                        [A, 'A'],
                    ].forEach(function (x) {
                        // Un punt de la vora només es mou si és a la part que es plega
                        var mou = !!p && P.distancia(x[0], p.recta) < 0,
                            on = mou ? P.gira(x[0], p.recta, t) : x[0];
                        L.cercle(on, x[1] === 'A' ? 0.36 : 0.26, 'punt');
                        lletra(L, on, x[1], mou ? 0.6 : -0.6, mou ? 0.3 : -0.4, mou);
                    });
                    if (q) lletra(L, q, 'O', 0, 1.1);
                    else lletra(L, O, 'O', -1.1, -0.4, false);
                }
                L.situa();
            }
            function resol() {
                if (!be || obert) return;
                obert = animant = true;
                ctx.fet('mou.fet', { a: ANGLES[n], t: ANGLES[n] / 3 });
                L.anima(
                    1100,
                    function (k) {
                        pinta(Math.PI * (1 - k));
                    },
                    function () {
                        animant = false;
                        pinta();
                    }
                );
            }
            L.agafador({
                nom: 'Vèrtex O. Mou-lo per la recta r amb les fletxes.',
                on: function () {
                    return q || O;
                },
                pas: 0.25,
                amaga: function () {
                    return animant;
                },
                mou: function (m, tecla) {
                    if (tecla && !enR) m = [c - 0.5, H];
                    if (!enR && m[1] > H - 1.1) enR = true;
                    var x = Math.max(0, Math.min(c, m[0])),
                        bo = X.lloc(H, ANGLES[n]);
                    obert = false;
                    if (!enR) q = Math.hypot(x, m[1]) < 0.4 ? null : [x, Math.max(0, m[1])];
                    else q = [Math.abs(x - bo) < 0.28 ? bo : Math.max(0.2, x), H];
                    be = enR && q[0] === bo;
                    pinta();
                    if (tecla && be) return resol();
                    ctx.diu(be ? 'mou.hi_es' : enR ? 'mou.busca' : 'mou.inici');
                },
                deixa: resol,
            });
            C.boto(ctx.panell, C.text(ID + '.mou.altre'), function () {
                if (animant) return;
                n = (n + 1) % ANGLES.length;
                q = null;
                enR = be = obert = false;
                pinta();
                ctx.diu('mou.inici');
            });
            pinta();
            ctx.diu('mou.inici');
        },

        rao: function (ctx) {
            var L = ctx.L,
                g = 66;
            return function (k, tot) {
                L.neteja();
                var t = dividit(L, g),
                    f = fins(g);
                L.lin(O, f, 'radi');
                if (k + tot) L.lin(t.P, t.N, 'radi segon');
                if (k > 1 || tot) {
                    L.pol([O, B, t.P], 'triangle');
                    L.pol([t.P, t.M, O], 'triangle be');
                    L.recte(B, [1, 0], [0, -1]);
                    var u = [t.P[0] - t.M[0], t.P[1] - t.M[1]],
                        l = Math.hypot(u[0], u[1]);
                    L.recte(t.M, [u[0] / l, u[1] / l], [u[1] / l, -u[0] / l]);
                }
                esquerra(L);
                L.cercle(t.P, 0.28, 'punt');
                L.cercle(t.M, 0.28, 'punt');
                L.cercle(t.N, 0.28, 'punt');
                lletra(L, t.P, 'P', -0.2, 0.75);
                lletra(L, t.M, 'M', -0.5, 0.45);
                lletra(L, t.N, 'N', -0.55, 0.35);
            };
        },

        isi: function (ctx) {
            var L = ctx.L,
                k = 2,
                t = 0.3,
                acabat = false,
                cp;
            /** Una unitat (OA), perquè tot el dibuix hi càpiga. */
            function u() {
                return Math.min(7.6 / k, 5.6 / Math.pow(k, 2 / 3), 3.4);
            }
            function e(p) {
                return [p[0] * u(), p[1] * u()];
            }
            function pinta() {
                var v = X.arrel(k, t),
                    be = t === Math.cbrt(k),
                    a = e([0, 1]),
                    b = e([k, 0]),
                    x = e(v.X),
                    y = e(v.Y),
                    paper = [
                        [-9.4, -12.2],
                        [9.4, -12.2],
                        [9.4, 4.8],
                        [-9.4, 4.8],
                    ];
                L.neteja();
                L.pol(paper, 'cara');
                L.lin([-9.4, 0], [9.4, 0], 'guia dins');
                L.lin([0, -12.2], [0, 4.8], 'guia dins');
                L.lin([-9.4, -u()], [9.4, -u()], 'recta-r');
                L.lin([-k * u(), -12.2], [-k * u(), 4.8], 'recta-r');
                L.txt([8.9, -u() - 1.1], 'r', { nom: true, dins: true, a: 'end' });
                L.txt([-k * u() - 0.4, 1], 's', { nom: true, dins: true, a: 'end' });
                var r = { n: v.recta.n, d: v.recta.d * u() },
                    talls = P.parteix(paper, r).talls;
                L.lin(a, e(v.A), 'guia dins');
                L.lin(b, e(v.B), 'guia dins');
                if (talls.length > 1) L.lin(talls[0], talls[talls.length - 1], 'plec-viu');
                if (be) {
                    L.pol([[0, 0], a, x], 'triangle');
                    L.pol([[0, 0], x, y], 'triangle be');
                    L.pol([[0, 0], y, b], 'triangle');
                    L.lin([0, 0], x, 'radi be');
                    [
                        [x, 'X', -0.45, 0.45],
                        [y, 'Y', 0.5, -1.1],
                    ].forEach(function (q) {
                        L.cercle(q[0], 0.28, 'punt');
                        lletra(L, q[0], q[1], q[2], q[3]);
                    });
                }
                L.cercle([0, 0], 0.2, 'punt');
                lletra(L, [0, 0], 'O', 0.4, 0.4);
                L.cercle(a, 0.28, 'punt');
                // Amb una unitat petita, la lletra A va a sobre: a la dreta taparia la O
                if (u() > 2) lletra(L, a, 'A', 0.5, 0.1);
                else lletra(L, a, 'A', 0, 0.6);
                L.cercle(b, 0.28, 'punt');
                lletra(L, b, 'B', 0, 0.6);
                L.cercle(e(v.B), 0.36, 'punt');
                L.situa();
                if (!be) return ctx.diu(t === 0.3 ? 'isi.intro' : 'isi.busca');
                ctx.fet('isi.fet', { k: k, v: k === 8 ? '= 2' : C.coma(t, '', 2) });
                if (!acabat)
                    ['regla1', 'regla2', 'regla3'].forEach(function (q) {
                        C.paragraf(ctx.panell, ID + '.isi.' + q, 'regla');
                    });
                acabat = true;
            }
            L.agafador({
                nom: 'Punt A. Mou-lo per la recta r amb les fletxes.',
                on: function () {
                    return e([-2 * t, -1]);
                },
                pas: 0.25,
                mou: function (n) {
                    var bo = Math.cbrt(k);
                    t = Math.max(0.1, Math.min(4.6 / u(), -n[0] / (2 * u())));
                    if (Math.abs(t - bo) * 2 * u() < 0.28) t = bo;
                    pinta();
                },
            });
            cp = C.comptador(C.el('div', 'comptadors', ctx.panell), {
                nom: C.text(ID + '.isi.llargada'),
                valor: k,
                min: function () {
                    return 2;
                },
                max: function () {
                    return 8;
                },
                quan: function (v) {
                    k = v;
                    t = 0.3;
                    pinta();
                    cp.limits();
                },
            });
            cp.limits();
            pinta();
        },
    };
})(window);
