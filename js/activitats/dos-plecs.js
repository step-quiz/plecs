/**
 * ============================================================================
 * PROJECTE: plecs (Step Quiz, vanilla JS)
 * FITXER: js/activitats/dos-plecs.js
 * ROL: Una tira de 20 cm plegada per dos llocs a l'atzar: els tres trossos fan un
 *      triangle si cap no arriba a la meitat de la tira (probabilitat 1/4).
 * ARQUITECTURA: Cada tira és un punt del quadrat [0, 20] × [0, 20]: a l'eix
 *      horitzontal, el primer plec, i al vertical, el segon. Els trossos es
 *      dibuixen com barres de paper damunt de la tira, amb el tros del mig a baix;
 *      si no es poden tancar, a baix hi ha el tros massa llarg.
 *      I si…?: més plecs, i la probabilitat 1 − n/2ⁿ⁻¹.
 * DEPENDÈNCIES: Plec, Trossos, Comu
 * ============================================================================
 */
(function (arrel) {
    'use strict';
    var P = arrel.Plec,
        M = arrel.Trossos,
        C = arrel.Comu,
        ID = 'dos-plecs',
        T = 20, // cm: la llargada de la tira
        K = 0.9, // unitats del dibuix per centímetre
        X0 = 1.5, // on comença la tira
        MAXIM = 1200,
        LLAVOR = 60, // una sèrie normal: les primeres 200 tires donen 48 triangles
        PI = Math.PI;

    function xt(cm) {
        return X0 + K * cm;
    }
    function nombre(n) {
        return C.coma(n, '', 0);
    }
    /** Un tros de la tira, vist de cantell: una barra de paper del punt p al punt q. */
    function barra(L, p, q, classe, gruix) {
        var l = Math.hypot(q[0] - p[0], q[1] - p[1]);
        if (l < 1e-6) return;
        var g = gruix || 0.27,
            u = [(g * (q[0] - p[0])) / l, (g * (q[1] - p[1])) / l];
        L.pol(
            [
                [p[0] - u[1], p[1] + u[0]],
                [q[0] - u[1], q[1] + u[0]],
                [q[0] + u[1], q[1] - u[0]],
                [p[0] + u[1], p[1] - u[0]],
            ],
            classe || 'cara'
        );
    }
    /** La mida d'un tros, al costat de fora (signe 1: a l'esquerra de p → q). */
    function mida(L, p, q, signe, text) {
        var l = Math.hypot(q[0] - p[0], q[1] - p[1]),
            n = [(-signe * (q[1] - p[1])) / l, (signe * (q[0] - p[0])) / l];
        L.txt([(p[0] + q[0]) / 2 + 0.75 * n[0], (p[1] + q[1]) / 2 + (n[1] < 0 ? 1.1 : 1.2) * n[1] - 0.33], text, {
            a: n[0] < -0.35 ? 'end' : n[0] > 0.35 ? 'start' : 'middle',
        });
    }
    /**
     * Els tres trossos d'una tira plegada als centímetres a < b, damunt de la línia y.
     * Torna 'si', 'no' o 'pla'.
     */
    function tira(L, a, b, y) {
        var t = M.talla([a, b], T),
            m = M.marge(t),
            pla = Math.abs(m) < 1e-9,
            on,
            s;
        if (m > 1e-9) {
            var p = M.poligon(t, 1);
            on = a;
            s = [
                [p[0], p[1]],
                [p[1], p[2]],
                [p[2], p[0]],
            ];
        } else {
            s = M.oberta(t);
            on = [0, a, b][t.indexOf(Math.max.apply(null, t))];
        }
        s = s.map(function (x) {
            return x.map(function (q) {
                return [xt(on + q[0]), y + K * q[1]];
            });
        });
        var llarg = m > 1e-9 ? 1 : t.indexOf(Math.max.apply(null, t));
        s.forEach(function (x, i) {
            barra(L, x[0], x[1], i === llarg && m <= 1e-9 ? 'massa' : 'cara');
        });
        s.forEach(function (x, i) {
            if (t[i] < 0.25) return;
            // La base, per sota; els altres, per fora del triangle o per damunt
            mida(L, x[0], x[1], i === llarg ? -1 : m > 1e-9 ? -1 : x[1][0] > x[0][0] ? 1 : -1, C.coma(t[i]));
        });
        return pla ? 'pla' : m > 0 ? 'si' : 'no';
    }
    /** El quadrat de tots els casos, de costat c, amb el vèrtex de baix a l'esquerra a (x, y). mig: també hi ha el 10. */
    function mapa(L, x, y, c, mig) {
        function q(a, b) {
            return [x + (c * a) / T, y + (c * b) / T];
        }
        L.pol([q(0, 0), q(T, 0), q(T, T), q(0, T)], 'cara');
        L.txt([x + c / 2, y - (mig ? 2.35 : 1.15)], C.text(ID + '.mou.primer'));
        L.txt([x - (mig ? 1.9 : 0.55), y + c / 2], C.text(ID + '.mou.segon'), { gir: -90 });
        L.txt([x, y - 1.15], '0');
        L.txt([x + c, y - 1.15], '20');
        if (mig) {
            L.txt([x + c / 2, y - 1.15], '10');
            L.txt([x - 0.4, y + c / 2 - 0.33], '10', { a: 'end' });
            L.txt([x - 0.4, y + c - 0.33], '20', { a: 'end' });
        }
        return q;
    }
    /** Les dues zones on es pot tancar el triangle. */
    function zones(L, q) {
        L.pol([q(0, 10), q(10, 10), q(10, 20)], 'triangle');
        L.pol([q(10, 0), q(10, 10), q(20, 10)], 'triangle');
    }

    arrel.Activitats[ID] = {
        ordre: 10,
        caixa: function (pas) {
            return {
                plega: [0, 0, 21, 12.4],
                mou: [0, 0, 21, 22.6],
                rao: [0, 0, 21, 19.4],
                isi: [0, 0, 21, 20.6],
                mini: [0, 0, 16, 13],
            }[pas];
        },
        mini: function (L) {
            var p = M.poligon([7, 8, 5], 1).map(function (q) {
                return [2.4 + 1.4 * q[0], 2.6 + 1.4 * q[1]];
            });
            [0, 1, 2].forEach(function (i) {
                barra(L, p[i], p[(i + 1) % 3], 'revers', 0.55);
            });
            [1, 2].forEach(function (i) {
                L.cercle(p[i], 0.8, 'punt'); // els dos plecs
            });
        },

        plega: function (ctx) {
            var L = ctx.L,
                Y = 3.2,
                p = M.poligon([7, 8, 5], 1),
                angle = Math.atan2(p[0][1], p[0][0]), // entre el tros esquerre i el del mig
                altre = Math.atan2(p[0][1], p[0][0] - 8);
            function pinta(k) {
                var a = [xt(7), Y],
                    b = [xt(15), Y],
                    u = PI + k * (angle - PI),
                    v = k * altre;
                L.neteja();
                if (k) {
                    L.pol(
                        [
                            [xt(0), Y - 0.27],
                            [xt(T), Y - 0.27],
                            [xt(T), Y + 0.27],
                            [xt(0), Y + 0.27],
                        ],
                        'rastre'
                    );
                }
                barra(L, a, b);
                barra(L, a, [a[0] + 7 * K * Math.cos(u), a[1] + 7 * K * Math.sin(u)]);
                barra(L, b, [b[0] + 5 * K * Math.cos(v), b[1] + 5 * K * Math.sin(v)]);
                [a, b].forEach(function (q) {
                    L.cercle(q, 0.3, 'punt');
                });
                L.txt([xt(0), Y - 1.7], '0');
                L.txt([xt(7), Y - 1.7], '7');
                L.txt([xt(15), Y - 1.7], '15');
                L.txt([xt(T), Y - 1.7], '20');
            }
            pinta(0);
            return { anima: pinta, ms: 2600 };
        },

        mou: function (ctx) {
            var L = ctx.L,
                Y = 13.1,
                x = 5.5,
                y = 13,
                punts = [],
                preguntat = false,
                acabat = false,
                rnd = P.atzar(LLAVOR),
                viu = C.el('p', 'viu', ctx.panell),
                apostes = C.el('div', '', ctx.panell),
                accions = C.el('div', 'accions', ctx.panell);
            function bona(a, b) {
                return M.tanca(M.talla([a, b], T));
            }
            function pinta() {
                L.neteja();
                L.pol(
                    [
                        [xt(0), Y - 0.27],
                        [xt(T), Y - 0.27],
                        [xt(T), Y + 0.27],
                        [xt(0), Y + 0.27],
                    ],
                    'rastre'
                );
                var cas = tira(L, Math.min(x, y), Math.max(x, y), Y),
                    q = mapa(L, 1.9, 1.7, 9);
                punts.forEach(function (p) {
                    L.cercle(q(p.x, p.y), 0.13, p.be ? 'p-tri' : 'p-quad');
                });
                if (acabat) zones(L, q);
                L.lin(q(x, 0), q(x, y), 'guia dins');
                L.lin(q(0, y), q(x, y), 'guia dins');
                L.cercle(q(x, y), 0.32, 'punt');
                [
                    ['p-tri', 'si_curt'],
                    ['p-quad', 'no_curt'],
                ].forEach(function (v, i) {
                    L.cercle([12.5, 7.6 - 1.7 * i], 0.24, v[0]);
                    L.txt([13.2, 7.25 - 1.7 * i], C.text(ID + '.mou.' + v[1]), { a: 'start' });
                });
                L.situa();
                return cas;
            }
            function trossos() {
                return M.talla([x, y], T);
            }
            function mira() {
                var cas = pinta(),
                    t = trossos();
                C.diu(viu, ID + '.mou.' + cas, { m: C.coma(Math.max.apply(null, t)) });
            }
            function quants() {
                return punts.filter(function (p) {
                    return p.be;
                }).length;
            }
            function afegeix(a, b) {
                if (punts.length < MAXIM) punts.push({ x: a, y: b, be: bona(a, b) });
            }
            function pregunta() {
                if (acabat) return;
                ctx.diu('mou.molts', { n: nombre(punts.length), t: quants() });
                if (preguntat) return;
                preguntat = true;
                function no(nom, p) {
                    return {
                        clau: ID + '.mou.' + nom,
                        diu: ID + '.mou.no_altres',
                        valors: function () {
                            return {
                                p: C.text(ID + '.mou.' + nom),
                                n: nombre(punts.length),
                                m: Math.round(punts.length * p),
                                t: quants(),
                            };
                        },
                    };
                }
                C.aposta(
                    apostes,
                    [{ clau: ID + '.mou.quart', be: true }, no('terc', 1 / 3), no('mig', 1 / 2)],
                    ctx.missatge,
                    function () {
                        acabat = true;
                        pinta();
                        ctx.fet('mou.fet');
                    }
                );
            }
            ['Primer plec', 'Segon plec'].forEach(function (nom, i) {
                L.agafador({
                    nom: nom + '. Mou-lo per la tira amb les fletxes.',
                    petit: true,
                    pas: K / 2,
                    on: function () {
                        return [xt(i ? y : x), Y];
                    },
                    mou: function (n) {
                        var v = Math.max(0.5, Math.min(T - 0.5, Math.round((2 * (n[0] - X0)) / K) / 2)),
                            ara = i ? y : x,
                            altre = i ? x : y;
                        // Els dos plecs no poden ser al mateix lloc: aquest es queda al costat, a la banda on era
                        if (v === altre) v += altre === 0.5 || (ara > altre && altre < T - 0.5) ? 0.5 : -0.5;
                        if (i) y = v;
                        else x = v;
                        mira();
                    },
                });
            });
            C.boto(accions, C.text(ID + '.mou.tires'), function () {
                for (var i = 0; i < 200; i++) afegeix(T * rnd(), T * rnd());
                pinta();
                pregunta();
            });
            mira();
            ctx.diu('mou.inici');
        },

        rao: function (ctx) {
            var L = ctx.L,
                p = [6, 13],
                pistes = 0,
                passos = 0,
                q;
            function pinta() {
                var Y = 17.7,
                    a = Math.min(p[0], p[1]),
                    b = Math.max(p[0], p[1]),
                    t = M.talla(p, T);
                L.neteja();
                q = mapa(L, 4.9, 2.8, 12, pistes > 0);
                if (passos) {
                    // Els dos quadrats petits amb un plec a cada meitat: la part bona i la que no ho és
                    L.pol([q(0, 10), q(10, 20), q(0, 20)], 'zona-quad');
                    L.pol([q(10, 0), q(20, 0), q(20, 10)], 'zona-quad');
                }
                if (pistes > 1) {
                    L.lin(q(10, 0), q(10, 20), 'guia dins');
                    L.lin(q(0, 10), q(20, 10), 'guia dins');
                }
                L.pol([q(0, 10), q(10, 10), q(10, 20)], 'zona-tri');
                L.pol([q(10, 0), q(10, 10), q(20, 10)], 'zona-tri');
                zones(L, q);
                L.cercle(q(p[0], p[1]), 0.3, 'punt');
                // La tira, amb els dos plecs del punt
                [
                    [0, a],
                    [a, b],
                    [b, T],
                ].forEach(function (s, i) {
                    barra(L, [xt(s[0]), Y], [xt(s[1]), Y], pistes && t[i] >= 10 ? 'massa' : 'cara');
                    if (t[i] >= 2.4) L.txt([xt((s[0] + s[1]) / 2), Y + 0.75], C.coma(t[i]));
                });
                if (pistes) L.lin([xt(10), Y - 0.7], [xt(10), Y - 0.3], 'eix');
                if (pistes) L.txt([xt(10), Y - 1.65], '10');
                L.situa();
            }
            L.agafador({
                nom: 'Una tira. Mou el punt pel quadrat amb les fletxes.',
                petit: true,
                pas: 0.6,
                on: function () {
                    return q ? q(p[0], p[1]) : [0, 0];
                },
                mou: function (n) {
                    p = [n[0] - 4.9, n[1] - 2.8].map(function (v) {
                        return Math.max(0.5, Math.min(T - 0.5, Math.round((v * T) / 12)));
                    });
                    pinta();
                },
            });
            C.paragraf(ctx.panell, ID + '.rao.figura', 'nota');
            return function (k, n) {
                pistes = k;
                passos = n;
                pinta();
            };
        },

        isi: function (ctx) {
            var L = ctx.L,
                rnd = P.atzar(LLAVOR + 1),
                compta = {}, // per a cada nombre de plecs: { n: tires, t: les que es tanquen }
                acabat = false,
                t = M.talla([3.4, 8.9, 14.2], T),
                viu = C.el('p', 'viu', ctx.panell),
                exacta = C.el('p', 'viu', ctx.panell),
                apostes = C.el('div', '', ctx.panell),
                plecs = C.comptador(C.el('div', 'comptadors', ctx.panell), {
                    nom: C.text(ID + '.isi.plecs'),
                    valor: 3,
                    min: function () {
                        return 2;
                    },
                    max: function () {
                        return 7;
                    },
                    quan: function () {
                        t = nova(plecs.valor());
                        plecs.limits();
                        pinta();
                    },
                }),
                accions = C.el('div', 'accions', ctx.panell);
            function nova(k) {
                var p = [];
                for (var i = 0; i < k; i++) p.push(T * rnd());
                return M.talla(p, T);
            }
            function suma(k, n) {
                var c = (compta[k] = compta[k] || { n: 0, t: 0 });
                for (var i = 0; i < n && c.n < MAXIM; i++) {
                    c.n++;
                    if (M.tanca(nova(k))) c.t++;
                }
            }
            function pinta() {
                var ple = M.tanca(t),
                    llarg = t.indexOf(Math.max.apply(null, t)),
                    a = 0,
                    y = 9.2,
                    p;
                L.neteja();
                t.forEach(function (v, i) {
                    barra(L, [xt(a), 19.2], [xt(a + v), 19.2], !ple && i === llarg ? 'massa' : 'cara');
                    a += v;
                });
                if (ple) {
                    p = M.poligon(t);
                    var xs = p.map(function (q) {
                            return q[0];
                        }),
                        x0 = 10.5 - (K * (Math.min.apply(null, xs) + Math.max.apply(null, xs))) / 2;
                    p.forEach(function (q, i) {
                        var r = p[(i + 1) % p.length];
                        barra(L, [x0 + K * q[0], y + K * q[1]], [x0 + K * r[0], y + K * r[1]]);
                    });
                } else
                    M.oberta(t).forEach(function (s, i) {
                        var x1 = 10.5 - (K * t[llarg]) / 2;
                        barra(
                            L,
                            [x1 + K * s[0][0], y + K * s[0][1]],
                            [x1 + K * s[1][0], y + K * s[1][1]],
                            i === llarg ? 'massa' : 'cara'
                        );
                    });
                // Les barres: quina part de les tires es tanca, segons el nombre de plecs
                L.lin([2.6, 1.7], [20, 1.7], 'eix');
                L.txt([0.4, 0.35], C.text(ID + '.isi.eix'), { a: 'start' });
                for (var k = 2; k <= 7; k++) {
                    var x = 4 + 2.9 * (k - 2),
                        c = compta[k],
                        e = M.probabilitat(k + 1);
                    L.txt([x, 0.35], String(k), k === plecs.valor() ? { classe: 'ultima' } : {});
                    if (c) {
                        var h = 5 * (c.t / c.n);
                        L.pol(
                            [
                                [x - 0.85, 1.7],
                                [x + 0.85, 1.7],
                                [x + 0.85, 1.7 + h],
                                [x - 0.85, 1.7 + h],
                            ],
                            'columna'
                        );
                        L.txt([x, 2 + Math.max(h, acabat ? (5 * e[0]) / e[1] : 0)], pct(c));
                    }
                    if (acabat) {
                        var z = 1.7 + (5 * e[0]) / e[1];
                        L.lin([x - 1.1, z], [x + 1.1, z], 'exacta');
                    }
                }
                L.situa();
                var ara = compta[plecs.valor()];
                viu.hidden = !ara;
                if (ara) C.diu(viu, ID + '.isi.viu', { k: plecs.valor(), n: nombre(ara.n), t: nombre(ara.t) });
                exacta.hidden = !acabat;
                if (acabat) C.diu(exacta, ID + '.isi.exacta', { p: M.probabilitat(plecs.valor() + 1).join('/') });
            }
            function pct(c) {
                return Math.round((100 * c.t) / c.n) + '\u00a0%';
            }
            C.boto(accions, C.text(ID + '.isi.una'), function () {
                t = nova(plecs.valor());
                pinta();
            });
            C.boto(accions, C.text(ID + '.isi.tires'), function () {
                suma(plecs.valor(), 200);
                pinta();
            });
            suma(2, 200);
            C.aposta(
                apostes,
                [
                    { clau: ID + '.isi.petita', diu: ID + '.isi.no' },
                    { clau: ID + '.isi.igual', diu: ID + '.isi.no' },
                    { clau: ID + '.isi.gran', be: true },
                ],
                ctx.missatge,
                function () {
                    acabat = true;
                    if (!compta[3]) suma(3, 200);
                    pinta();
                    ctx.fet('isi.fet');
                    ['calcul1', 'calcul2', 'calcul3'].forEach(function (k) {
                        C.paragraf(ctx.panell, ID + '.isi.' + k, 'regla');
                    });
                }
            );
            pinta();
            ctx.diu('isi.pregunta');
        },
    };
})(window);
