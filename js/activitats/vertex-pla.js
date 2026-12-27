/**
 * ============================================================================
 * PROJECTE: plecs (Step Quiz, vanilla JS)
 * FITXER: js/activitats/vertex-pla.js
 * ROL: «Es pot plegar pla?»: quatre plecs que surten d'un punt (teorema de
 *      Kawasaki) i quants són de muntanya i quants de vall (teorema de Maekawa).
 * ARQUITECTURA: window.Activitats['vertex-pla'] = { ordre, caixa(pas), mini(L) i una
 *      funció per pas: plega, mou, rao, isi. Cada una rep ctx = { L (llenç),
 *      panell, diu(clau, valors), C (Comu), fet() }.
 * DEPENDÈNCIES: Plec, Llenc, Comu, Textos, Vertex
 * ============================================================================
 */
(function (arrel) {
    'use strict';
    var V = arrel.Vertex,
        C = arrel.Comu,
        ID = 'vertex-pla',
        O = [6.6, 7.3], // el centre del cercle obert
        R = 5.6,
        O2 = [16.4, 5.2], // el punt del paper plegat
        R2 = 4;

    /** El cercle obert amb els plecs. dir: graus de cada plec; mv: 'M' o 'V' de cada un. */
    function obert(L, o, r, angles, inici, op) {
        var g = inici;
        L.cercle(o, r, 'cara');
        angles.forEach(function (a, i) {
            var m = L.polar(o, r * 0.58, g + a / 2);
            L.lin(o, L.polar(o, r, g), 'plec ' + (op.mv ? (op.mv[i] === 'M' ? 'muntanya' : 'vall') : 'neutre'));
            if (op.angles) L.txt([m[0], m[1] - 0.3], String(a) + '°', { dins: true });
            g += a;
        });
    }
    /** El paper plegat: els sectors un damunt de l'altre. */
    function tancat(L, o, r, angles) {
        var s = V.plegat(angles),
            v = s
                .map(function (x) {
                    return x.a;
                })
                .concat(0),
            gir = 90 - (Math.min.apply(null, v) + Math.max.apply(null, v)) / 2,
            fi = s[s.length - 1].a;
        s.forEach(function (x) {
            L.sector(o, r, x.de + gir, x.a + gir, x.cara > 0 ? 'cara capa' : 'revers capa');
        });
        if (Math.abs(fi) > 1e-9) {
            L.lin(o, L.polar(o, r + 0.5, gir), 'extrem');
            L.lin(o, L.polar(o, r + 0.5, fi + gir), 'extrem');
            L.arc(o, r + 0.5, gir, fi + gir, 'extrem prim');
        }
        return gir;
    }

    arrel.Activitats[ID] = {
        ordre: 7,
        caixa: function (pas) {
            return pas === 'rao' ? [-0.6, -1, 20.6, 15] : [0, 0, 21.2, 14.6];
        },
        mini: function (L) {
            obert(L, O, R, [100, 65, 80, 115], 20, { mv: ['M', 'V', 'M', 'M'] });
            tancat(L, O2, R2, [100, 65, 80, 115]);
        },

        plega: function (ctx) {
            var L = ctx.L;
            L.neteja();
            obert(L, O, R, [100, 65, 80, 115], 20, {});
            tancat(L, O2, R2, [100, 65, 80, 115]);
            var a = C.diu(C.el('a', 'boto', ctx.panell), ID + '.plega.imprimeix');
            a.href = 'fulls.html';
            C.paragraf(ctx.panell, ID + '.plega.sense', 'nota');
        },

        mou: function (ctx) {
            var L = ctx.L,
                g = [20, 110, 190, 285], // on és cada plec, en graus
                trobades = [],
                acabat = false,
                apostes;
            function angles() {
                return g.map(function (x, i) {
                    return i < 3 ? g[i + 1] - x : g[0] + 360 - x;
                });
            }
            function pinta() {
                var a = angles();
                L.neteja();
                obert(L, O, R, a, g[0], { angles: true });
                tancat(L, O2, R2, a);
                L.situa();
                return a;
            }
            /** Què passa amb els angles d'ara. Mentre s'arrossega només ho diu; en deixar anar, també ho apunta. */
            function mira(deixat) {
                var a = angles(),
                    tanca = V.tanca(a);
                if (tanca && deixat) {
                    var clau = a
                        .slice()
                        .sort(function (x, y) {
                            return x - y;
                        })
                        .join();
                    if (trobades.indexOf(clau) < 0) trobades.push(clau);
                }
                if (acabat || apostes) return;
                if (!tanca) return ctx.diu('mou.obert', { g: V.obertura(a) });
                if (trobades.length < 2) return ctx.diu('mou.tanca');
                ctx.diu('mou.pregunta');
                apostes = C.aposta(
                    ctx.panell,
                    [
                        { clau: ID + '.mou.iguals', diu: ID + '.mou.no_iguals' },
                        { clau: ID + '.mou.toquen', diu: ID + '.mou.no_toquen' },
                        { clau: ID + '.mou.alterns', be: true },
                    ],
                    ctx.missatge,
                    function () {
                        acabat = true;
                        ctx.fet('mou.fet');
                    }
                );
            }
            g.forEach(function (x, i) {
                L.agafador({
                    nom: 'Plec ' + (i + 1) + '. Mou-lo amb les fletxes.',
                    petit: true,
                    on: function () {
                        return L.polar(O, R, g[i]);
                    },
                    mou: function (n, tecla) {
                        var nou = tecla
                                ? g[i] + 5 * (tecla[1] - tecla[0])
                                : (Math.atan2(n[1] - O[1], n[0] - O[0]) * 180) / Math.PI,
                            d = ((((nou - g[i] + 180) % 360) + 360) % 360) - 180,
                            min = i ? g[i - 1] + 25 : g[3] - 360 + 25,
                            max = i < 3 ? g[i + 1] - 25 : g[0] + 360 - 25;
                        g[i] = Math.max(min, Math.min(max, Math.round((g[i] + d) / 5) * 5));
                        pinta();
                        mira(!!tecla);
                    },
                    deixa: function () {
                        mira(true);
                    },
                });
            });
            pinta();
            ctx.diu('mou.inici');
        },

        rao: function (ctx) {
            var L = ctx.L,
                a = [100, 65, 80, 115],
                o = [10, 0.4],
                gir = 32.5,
                s = V.plegat(a);
            return function (k, tot) {
                L.neteja();
                s.forEach(function (x) {
                    L.sector(o, 12.2, x.de + gir, x.a + gir, x.cara > 0 ? 'cara capa' : 'revers capa');
                });
                s.forEach(function (x, i) {
                    var r = 4.2 + 2.3 * i,
                        fi = x.a + gir,
                        sentit = x.a > x.de ? 1 : -1,
                        punta = L.polar(o, r, fi),
                        u = L.polar([0, 0], 1, fi - 90 * sentit),
                        w = L.polar([0, 0], 1, fi);
                    if (i) L.lin(L.polar(o, r - 2.3, x.de + gir), L.polar(o, r, x.de + gir), 'cami-plec');
                    L.arc(o, r, x.de + gir, fi, 'cami ' + (sentit > 0 ? 'avanca' : 'torna'));
                    L.trenc(
                        [
                            [punta[0] + 0.55 * u[0] + 0.32 * w[0], punta[1] + 0.55 * u[1] + 0.32 * w[1]],
                            punta,
                            [punta[0] + 0.55 * u[0] - 0.32 * w[0], punta[1] + 0.55 * u[1] - 0.32 * w[1]],
                        ],
                        'cami ' + (sentit > 0 ? 'avanca' : 'torna')
                    );
                    if (k + tot) {
                        var m = L.polar(o, r - 0.8, (x.de + x.a) / 2 + gir);
                        L.txt([m[0], m[1] - 0.35], (sentit > 0 ? '+' : '−') + a[i] + '°', { dins: true });
                    }
                });
                L.cercle(o, 0.3, 'punt');
            };
        },

        isi: function (ctx) {
            var L = ctx.L,
                exemples = [
                    [100, 65, 80, 115],
                    [70, 40, 50, 90, 60, 50],
                    [45, 45, 45, 45, 45, 45, 45, 45],
                    [120, 75, 60, 105],
                    [60, 60, 60, 60, 60, 60],
                ],
                n = 0,
                acabat = false;
            function compta() {
                var mv = V.assigna(exemples[n]),
                    m = mv.filter(function (x) {
                        return x === 'M';
                    }).length;
                return { m: m, v: mv.length - m };
            }
            function pinta() {
                L.neteja();
                obert(L, O, R, exemples[n], 20, { mv: V.assigna(exemples[n]) });
                tancat(L, O2, R2, exemples[n]);
                L.lin([12.6, 13.3], [14.2, 13.3], 'plec muntanya');
                L.txt([14.7, 13], C.text(ID + '.isi.muntanya'), { a: 'start' });
                L.lin([12.6, 11.7], [14.2, 11.7], 'plec vall');
                L.txt([14.7, 11.4], C.text(ID + '.isi.vall'), { a: 'start' });
            }
            ctx.diu('isi.intro');
            C.aposta(
                ctx.panell,
                ['zero', 'un', 'dos'].map(function (k) {
                    return { clau: ID + '.isi.' + k, be: k === 'dos', diu: ID + '.isi.no', valors: compta };
                }),
                ctx.missatge,
                function () {
                    acabat = true;
                    ctx.fet('isi.fet');
                    ['regla1', 'regla2', 'regla3', 'regla4'].forEach(function (k) {
                        C.paragraf(ctx.panell, ID + '.isi.' + k, 'regla');
                    });
                }
            );
            C.boto(C.el('div', 'accions', ctx.panell), C.text(ID + '.isi.altre'), function () {
                n = (n + 1) % exemples.length;
                pinta();
                if (!acabat) ctx.diu('isi.intro');
            });
            pinta();
        },
    };
})(window);
