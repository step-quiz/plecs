/**
 * ============================================================================
 * PROJECTE: plecs (Step Quiz, vanilla JS)
 * FITXER: js/activitats/capsa.js
 * ROL: «La capsa de més volum»: la capsa masu amb qualsevol altura, el volum en
 *      funció de l'altura, i per què la millor sempre té la mateixa forma.
 * ARQUITECTURA: window.Activitats['capsa'] = { ordre, caixa(pas), mini(L) i una
 *      funció per pas: plega, mou, rao, isi. Cada una rep ctx = { L (llenç),
 *      panell, diu(clau, valors), C (Comu), fet() }.
 *      La capsa es dibuixa en perspectiva paral·lela a partir dels 29 trossos de
 *      Capsa. Es mira des de davant (y−) i de la dreta (x+), des de dalt: per això
 *      l'ordre de dibuix, del tros més llunyà al més proper, és sempre el mateix.
 * DEPENDÈNCIES: Capsa, Plec, Llenc, Comu, Textos
 * ============================================================================
 */
(function (arrel) {
    'use strict';
    var P = arrel.Plec,
        M = arrel.Capsa,
        C = arrel.Comu,
        ID = 'capsa',
        S = 12, // cm: el costat del quadrat amb els vèrtexs al centre
        PI = Math.PI,
        VISTA = { az: -28, el: 42 };

    // ── La capsa en tres dimensions ─────────────────────────────────────────
    /** Els noms dels trossos, del més llunyà al més proper. */
    function noms(st) {
        function dos(nom, signe) {
            // «cantó x» i «orella x» de l'extrem del signe; els de l'eix y, igual, un cop els extrems s'aixequen
            return [nom + ' ' + signe + '+', nom + ' ' + signe + '-'];
        }
        function creuat(nom, signe) {
            return [nom + ' +' + signe, nom + ' -' + signe];
        }
        var X = ['cantó x', 'orella x'],
            Y = ['cantó y', 'orella y'];
        function junts(llista, com, signe) {
            return llista.reduce(function (r, nom) {
                return r.concat(com(nom, signe));
            }, []);
        }
        if (!st.w)
            return ['base', 'paret y+', 'paret y-', 'extrem x+', 'extrem x-']
                .concat(junts(X, dos, '+'), junts(X, dos, '-'), junts(Y, dos, '+'), junts(Y, dos, '-'))
                .concat(['dins y+', 'dins y-', 'dins x+', 'dins x-', 'punta y+', 'punta y-', 'punta x+', 'punta x-']);
        if (!st.e)
            // Els cantons encara van amb les dues parets
            return ['paret y+']
                .concat(junts(X, creuat, '+'), junts(Y, creuat, '+'))
                .concat(['dins y+', 'base', 'punta y+', 'punta y-'])
                .concat(['extrem x-', 'dins x-', 'punta x-', 'extrem x+', 'dins x+', 'punta x+', 'dins y-'])
                .concat(junts(Y, creuat, '-').reverse(), junts(X, creuat, '-'), ['paret y-']);
        // Els cantons ja van amb els extrems: a l'extrem llunyà es veuen per dins, i al proper, per fora
        var cantons = X.concat(Y),
            lluny = junts(cantons, dos, '-'),
            prop = junts(cantons, dos, '+').reverse(),
            doblegat = st.f > PI / 2;
        return ['paret y+', 'dins y+', 'base', 'punta y+', 'punta y-', 'extrem x-']
            .concat(doblegat ? lluny.concat(['dins x-', 'punta x-']) : ['dins x-', 'punta x-'].concat(lluny))
            .concat(doblegat ? ['punta x+', 'dins x+'].concat(prop) : prop.concat(['punta x+', 'dins x+']))
            .concat(['extrem x+', 'dins y-', 'paret y-']);
    }
    /**
     * Dibuixa la capsa a mig plegar o acabada.
     * op: { s, h, st (estat de Capsa.lloc), k (escala), on (centre de la base), vista }
     */
    function capsa(L, op) {
        var v = op.vista || VISTA,
            az = (v.az * PI) / 180,
            el = (v.el * PI) / 180,
            st = op.st || M.FETA,
            peces = {};
        function mira(p) {
            var x = p[0] * Math.cos(az) - p[1] * Math.sin(az),
                y = p[0] * Math.sin(az) + p[1] * Math.cos(az);
            return [op.on[0] + op.k * x, op.on[1] + op.k * (y * Math.sin(el) + p[2] * Math.cos(el))];
        }
        M.trossos(op.s, op.h).forEach(function (t) {
            peces[t.nom] = t.p.map(function (q) {
                return M.lloc(q, op.s, op.h, st);
            });
        });
        noms(st).forEach(function (nom) {
            // A la capsa feta els cantons no es veuen: són entre les dues capes dels extrems. Amb h > s/3
            // no hi caben i s'han de tornar a doblegar; per això tampoc no se'n dibuixa el que sobraria.
            if (st === M.FETA && /^(cantó|orella)/.test(nom)) return;
            var q = peces[nom],
                p = q.map(mira),
                gir = 0,
                n = [0, 1, 2].map(function (i) {
                    var a = (i + 1) % 3,
                        b = (i + 2) % 3;
                    return (q[1][a] - q[0][a]) * (q[2][b] - q[0][b]) - (q[1][b] - q[0][b]) * (q[2][a] - q[0][a]);
                }),
                l = Math.hypot(n[0], n[1], n[2]);
            for (var i = 0; i < p.length; i++) {
                var u = p[i],
                    w = p[(i + 1) % p.length];
                gir += u[0] * w[1] - w[0] * u[1];
            }
            if (Math.abs(gir) < 1e-6) return; // es veu de cantell
            L.pol(p, (gir > 0 ? 'cara' : 'revers') + ' tros');
            // Ombra: com més de cantell li toca la llum (de dalt i de davant), més fosc
            var llum = Math.abs(-0.25 * n[0] - 0.45 * n[1] + 0.86 * n[2]) / l;
            L.pol(p, 'llum').setAttribute('fill-opacity', (0.5 * Math.max(0, 0.86 - llum)).toFixed(3));
        });
        return mira;
    }
    /** El quadrat de costat S amb els quatre plecs a la distància h de les vores. */
    function patro(L, x0, y0, k, h) {
        var q = function (x, y) {
            return [x0 + k * x, y0 + k * y];
        };
        L.pol([q(0, 0), q(S, 0), q(S, S), q(0, S)], 'revers');
        L.lin(q(0, 0), q(S, S), 'plec-fi fosc');
        L.lin(q(S, 0), q(0, S), 'plec-fi fosc');
        L.pol([q(h, h), q(S - h, h), q(S - h, S - h), q(h, S - h)], 'base');
        [h, S - h].forEach(function (d) {
            L.lin(q(d, 0), q(d, S), 'plec-capsa');
            L.lin(q(0, d), q(S, d), 'plec-capsa');
        });
        return q;
    }
    function cub(v) {
        return C.coma(v, '\u00a0cm³');
    }

    arrel.Activitats[ID] = {
        ordre: 13,
        caixa: function (pas) {
            return {
                plega: [-10.2, -10.2, 10.2, 10.2],
                mou: [0, -1, 21, 20.4],
                rao: [0, 0, 21, 11.6],
                isi: [0, 0, 21, 9.4],
                mini: [0, 0, 16, 13],
            }[pas];
        },
        mini: function (L) {
            capsa(L, { s: S, h: 3, k: 1.35, on: [8, 5] });
        },

        plega: function (ctx) {
            var L = ctx.L,
                h = 3;
            function tram(k, a, b) {
                var t = Math.max(0, Math.min(1, (k - a) / (b - a)));
                return t * t * (3 - 2 * t);
            }
            function pinta(k) {
                L.neteja();
                var c = tram(k, 0.02, 0.2),
                    g = tram(k, 0.38, 0.6);
                if (k < 0.24) {
                    // Els quatre vèrtexs, cap al centre
                    var a = 0.8 * (S / 2),
                        t = PI * c;
                    L.pol(
                        [
                            [-a, -a],
                            [a, -a],
                            [a, a],
                            [-a, a],
                        ],
                        'cara'
                    );
                    [0, 90, 180, 270].forEach(function (gr) {
                        var u = L.polar([0, 0], 1, gr),
                            v = L.polar([0, 0], 1, gr + 90),
                            q = function (x, y) {
                                return [a * (x * u[0] + y * v[0]), a * (x * u[1] + y * v[1])];
                            },
                            r = P.recta(q(1, -1), q(1, 1));
                        L.pol([q(1, -1), P.gira(q(2, 0), r, t), q(1, 1)], t > PI / 2 ? 'revers' : 'cara');
                    });
                    return;
                }
                capsa(L, {
                    s: S,
                    h: h,
                    st: {
                        vx: k < 0.28 ? PI : PI * (1 - tram(k, 0.28, 0.38)),
                        vy: PI,
                        w: (PI / 2) * tram(k, 0.42, 0.6),
                        e: k < 0.6 ? 0 : (PI / 2) * tram(k, 0.6, 0.78),
                        f: k < 0.78 ? 0 : PI * tram(k, 0.78, 1),
                    },
                    k: 0.8 + 0.7 * tram(k, 0.6, 1),
                    on: [0, -1.5 * g],
                    vista: { az: VISTA.az * g, el: 90 + (VISTA.el - 90) * g },
                });
            }
            pinta(0);
            return { anima: pinta, ms: 9000 };
        },

        mou: function (ctx) {
            var L = ctx.L,
                h = 1,
                K = 0.72, // l'escala del patró
                X0 = 0.7,
                Y0 = 11.6,
                vists = {},
                acabat = false,
                viu = C.el('p', 'viu', ctx.panell);
            function g(a, v) {
                return [2.5 + 2.9 * a, 2 + 0.045 * v];
            }
            function grafic() {
                L.lin(g(0, 0), g(6.15, 0), 'eix');
                L.lin(g(0, 0), g(0, 142), 'eix');
                for (var i = 0; i <= 6; i++) {
                    L.lin(g(i, 0), g(i, -5), 'eix');
                    L.txt([g(i, 0)[0], 0.7], String(i));
                }
                [50, 100].forEach(function (v) {
                    L.lin(g(0, v), [g(0, v)[0] - 0.2, g(0, v)[1]], 'eix');
                    L.txt([g(0, v)[0] - 0.45, g(0, v)[1] - 0.33], String(v), { a: 'end' });
                });
                L.txt([20.6, -0.6], C.text(ID + '.mou.altura'), { a: 'end' });
                L.txt([1.4, 8.9], C.text(ID + '.mou.volum'), { a: 'start' });
                if (acabat) {
                    var p = [];
                    for (var a = 0; a <= 6.001; a += 0.1) p.push(g(a, M.volum(S, a)));
                    L.trenc(p, 'corba');
                }
                Object.keys(vists).forEach(function (a) {
                    L.cercle(g(Number(a), M.volum(S, Number(a))), 0.13, 'p-quad');
                });
                if (acabat) {
                    var m = g(2, 128),
                        t = g(3, 108);
                    L.lin(m, g(2, 0), 'guia');
                    L.lin(t, g(3, 0), 'guia');
                    L.cercle(t, 0.28, 'punt');
                    L.txt([m[0] - 0.3, m[1] + 0.6], C.text(ID + '.mou.maxim'), { a: 'start' });
                    L.txt([t[0] + 0.6, t[1] + 0.1], C.text(ID + '.mou.tradicional'), { a: 'start' });
                }
                L.cercle(g(h, M.volum(S, h)), 0.34, 'punt');
            }
            function pinta() {
                L.neteja();
                patro(L, X0, Y0, K, h);
                L.txt([X0 + (K * S) / 2, Y0 - 1.1], C.coma(S - 2 * h));
                L.txt([X0 + K * Math.max(S - h / 2 + 0.3, S / 2 + 4.6), Y0 - 1.1], C.coma(h), { classe: 'num' });
                capsa(L, { s: S, h: h, k: 0.6, on: [15.7, 14.2 - 0.12 * h] });
                grafic();
                L.situa();
                C.diu(viu, ID + '.mou.viu', { h: C.coma(h), b: C.coma(S - 2 * h), v: cub(M.volum(S, h)) });
            }
            L.agafador({
                nom: 'Plec de la dreta. Mou-lo amb les fletxes per canviar l’altura.',
                on: function () {
                    return [X0 + K * (S - h), Y0 + (K * S) / 2];
                },
                petit: true,
                pas: K * 0.1,
                mou: function (n) {
                    var abans = h;
                    h = Math.round(10 * Math.max(0.3, Math.min(5.7, S - (n[0] - X0) / K))) / 10;
                    for (var a = Math.min(abans, h); a <= Math.max(abans, h) + 1e-9; a += 0.1)
                        vists[a.toFixed(1)] = true;
                    pinta();
                    if (!acabat) ctx.diu('mou.inici');
                },
            });
            var tria = C.boto(ctx.panell, C.text(ID + '.mou.tria'), function () {
                if (h !== 2) return ctx.diu(h > 2 ? 'mou.petita' : 'mou.gran');
                acabat = true;
                tria.remove();
                pinta();
                ctx.fet('mou.fet');
            });
            vists['1.0'] = true;
            pinta();
            ctx.diu('mou.inici');
        },

        rao: function (ctx) {
            var L = ctx.L;
            return function (k, tot) {
                var q,
                    h = 2;
                L.neteja();
                q = patro(L, 0.8, 1.7, 0.78, h);
                capsa(L, { s: S, h: h, k: 0.62, on: [15.9, 5.2] });
                L.txt([q(S / 2, 0)[0], 0.5], '12 cm');
                L.txt([q(h / 2, 0)[0], q(0, S / 2)[1] - 0.3], 'h', { nom: true, dins: true });
                L.txt([q(S - h / 2, 0)[0], q(0, S / 2)[1] - 0.3], 'h', { nom: true, dins: true });
                if (tot) L.txt([q(S / 2, 0)[0], q(0, S / 2)[1] - 0.3], '12 − 2h', { dins: true, classe: 'ultima' });
            };
        },

        isi: function (ctx) {
            var L = ctx.L,
                viu;
            function peu(x, linies) {
                linies.forEach(function (t, i) {
                    L.txt([x, 1.6 - 1.15 * i], t, { classe: i ? '' : 'ultima' });
                });
            }
            /** Les tres respostes, a la mateixa escala. */
            function tres() {
                L.neteja();
                [2, 3, 4.5].forEach(function (h, i) {
                    capsa(L, { s: 18, h: h, k: 0.31, on: [3.6 + 6.9 * i, 5.6 - 0.1 * h] });
                    peu(3.6 + 6.9 * i, [C.coma(h)]);
                });
            }
            /** La millor capsa i la tradicional, amb un quadrat de costat s. */
            function dues(s) {
                L.neteja();
                [
                    [M.millor(s), 'maxim'],
                    [M.tradicional(s), 'tradicional'],
                ].forEach(function (x, i) {
                    capsa(L, { s: s, h: x[0], k: 0.36, on: [5.4 + 10.2 * i, 5.75 - 0.12 * x[0]] });
                    peu(5.4 + 10.2 * i, [C.text(ID + '.mou.' + x[1]), cub(M.volum(s, x[0]))]);
                });
                C.diu(viu, ID + '.isi.viu', { s: C.coma(s), h: C.coma(M.millor(s)), v: cub(M.volum(s, M.millor(s))) });
            }
            C.aposta(
                ctx.panell,
                [
                    { clau: ID + '.isi.dos', diu: ID + '.isi.no_dos' },
                    { clau: ID + '.isi.tres', be: true },
                    { clau: ID + '.isi.quatre', diu: ID + '.isi.no_quatre' },
                ],
                ctx.missatge,
                function () {
                    ctx.fet('isi.fet');
                    C.llisca(ctx.panell, {
                        id: 'costat',
                        nom: C.text(ID + '.isi.costat'),
                        min: 6,
                        max: 24,
                        pas: 1,
                        valor: 18,
                        quan: dues,
                    });
                    viu = C.el('p', 'viu', ctx.panell);
                    ['regla1', 'regla2'].forEach(function (k) {
                        C.paragraf(ctx.panell, ID + '.isi.' + k, 'regla');
                    });
                    dues(18);
                }
            );
            tres();
            ctx.diu('isi.pregunta');
        },
    };
})(window);
