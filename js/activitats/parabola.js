/**
 * ============================================================================
 * PROJECTE: plecs (Step Quiz, vanilla JS)
 * FITXER: js/activitats/parabola.js
 * ROL: «La paràbola dels plecs»: cada plec porta un punt Q de la vora fins al
 *      punt F, i tots envolten una paràbola; amb una circumferència, una el·lipse o
 *      una hipèrbola.
 * ARQUITECTURA: window.Activitats['parabola'] = { ordre, caixa(pas), mini(L) i una
 *      funció per pas: plega, mou, rao, isi. Cada una rep ctx = { L (llenç),
 *      panell, diu(clau, valors), C (Comu), fet() }.
 * DEPENDÈNCIES: Plec, Llenc, Comu, Textos, Conica
 * ============================================================================
 */
(function (arrel) {
    'use strict';
    var P = arrel.Plec,
        K = arrel.Conica,
        C = arrel.Comu,
        ID = 'parabola',
        c = 16,
        F = [8, 4],
        FULL = rectangle(0, 0, c, 12.5),
        CALEN = 26; // de les 33 posicions del punt Q, cada mig centímetre

    function rectangle(x0, y0, x1, y1) {
        return [
            [x0, y0],
            [x1, y0],
            [x1, y1],
            [x0, y1],
        ];
    }
    function plec(q) {
        return P.mediatriu([q, 0], F);
    }
    /** El tros d'una recta que es veu en un paper. */
    function linia(L, paper, r, classe) {
        var t = r ? P.parteix(paper, r).talls : [];
        if (t.length > 1) L.lin(t[0], t[t.length - 1], classe);
    }
    function corba(L) {
        var p = [];
        for (var x = 0; x <= c; x += 0.25) p.push(K.contacte(F, x));
        L.trenc(p, 'corba');
    }
    /** El punt F. La lletra va a la dreta, o a l'esquerra si a la dreta hi ha un segment. */
    function focus(L, esquerra) {
        L.cercle(F, 0.28, 'punt');
        L.txt([F[0] + (esquerra ? -0.55 : 0.55), F[1] - 0.35], 'F', {
            nom: true,
            dins: true,
            a: esquerra ? 'end' : 'start',
        });
    }
    function tots(L, pas) {
        for (var q = 0; q <= c; q += pas) linia(L, FULL, plec(q), 'plec-fi');
    }

    arrel.Activitats[ID] = {
        ordre: 11,
        caixa: function (pas) {
            return pas === 'isi' ? [-0.4, -0.4, 19.9, 18.4] : [-1.4, -2.4, 17.4, 13.3];
        },
        mini: function (L) {
            L.pol(FULL, 'cara');
            tots(L, 1);
            corba(L);
            L.cercle(F, 0.5, 'punt');
        },

        plega: function (ctx) {
            var L = ctx.L;
            function marques() {
                for (var q = 0; q <= c; q++) L.lin([q, 0], [q, 0.35], 'marca dins');
            }
            function pinta(k) {
                // Es pleguen les 17 marques, una darrere l'altra
                var n = Math.min(16, Math.floor(k * 17)),
                    t = k < 1 ? k * 17 - n : 0,
                    p = k > 0 && k < 1 ? P.plega(FULL, [n, 0], F) : null;
                L.neteja();
                if (p) {
                    L.pol(FULL, 'rastre');
                    L.pol(p.queda, 'cara');
                } else L.pol(FULL, 'cara');
                marques();
                for (var i = 0; i < n + (k === 1 ? 1 : 0); i++) linia(L, p ? p.queda : FULL, plec(i), 'plec-fi');
                if (p) {
                    var a = Math.PI * Math.sin(Math.PI * t);
                    L.pol(
                        p.mou.map(function (q) {
                            return P.gira(q, p.recta, a);
                        }),
                        a > Math.PI / 2 ? 'revers' : 'cara'
                    );
                }
                focus(L);
                L.txt([c - 0.3, -1.3], 'r', { nom: true, a: 'end' });
            }
            pinta(0);
            C.diu(C.el('a', 'boto', ctx.panell), ID + '.plega.imprimeix').href = 'fulls.html#parabola';
            C.paragraf(ctx.panell, ID + '.plega.sense', 'nota');
            return { anima: pinta, ms: 9000 };
        },

        mou: function (ctx) {
            var L = ctx.L,
                q = 0,
                fets = {}, // les posicions de Q que ja han deixat un plec
                quants = 0,
                estat = 'plega',
                plegat = false,
                apostes;
            function pinta() {
                var p = plegat && estat === 'plega' ? P.plega(FULL, [q, 0], F) : null,
                    paper = p ? p.queda : FULL;
                L.neteja();
                if (p) L.pol(FULL, 'rastre');
                L.pol(paper, 'cara');
                Object.keys(fets).forEach(function (k) {
                    linia(L, paper, plec(Number(k)), 'plec-fi');
                });
                if (estat !== 'plega') corba(L);
                if (p) L.pol(p.solapa, 'revers fi');
                if (quants) linia(L, FULL, plec(q), 'plec-viu');
                if (estat === 'fet') {
                    var T = K.contacte(F, q);
                    L.lin([q, 0], T, 'radi segon');
                    L.lin(F, T, 'radi segon');
                    L.cercle(T, 0.3, 'punt');
                    L.txt([Math.max(0.8, Math.min(c - 0.8, T[0])), T[1] + 0.65], 'T', { nom: true, dins: true });
                }
                focus(L, estat === 'fet' && q > F[0]);
                L.situa();
            }
            function acaba() {
                plegat = false;
                if (estat === 'plega' && quants >= CALEN) {
                    estat = 'pregunta';
                    ctx.diu('mou.pregunta');
                    apostes = C.aposta(
                        ctx.panell,
                        [
                            { clau: ID + '.mou.mig', diu: ID + '.mou.no_mig' },
                            { clau: ID + '.mou.prop', diu: ID + '.mou.no_prop' },
                            { clau: ID + '.mou.sobre', be: true },
                        ],
                        ctx.missatge,
                        function () {
                            estat = 'fet';
                            pinta();
                            ctx.fet('mou.fet');
                        }
                    );
                }
                pinta();
            }
            L.agafador({
                nom: 'Punt Q de la vora. Mou-lo amb les fletxes.',
                lletra: 'Q',
                on: function () {
                    return [q, 0];
                },
                lloc: function () {
                    return [0, -1.35];
                },
                mou: function (n, tecla) {
                    var abans = q;
                    q = Math.max(0, Math.min(c, n[0]));
                    plegat = true;
                    // També compten les posicions que el dit ha passat de pressa
                    for (var m = Math.ceil(2 * Math.min(abans, q)); m <= 2 * Math.max(abans, q); m++)
                        if (!fets[m / 2]) {
                            fets[m / 2] = true;
                            quants++;
                        }
                    pinta();
                    if (estat === 'plega') ctx.diu('mou.plecs');
                    if (tecla && quants >= CALEN) acaba();
                },
                deixa: acaba,
            });
            C.boto(C.el('div', 'accions', ctx.panell), C.text('web.torna'), function () {
                q = quants = 0;
                fets = {};
                estat = 'plega';
                plegat = false;
                if (apostes) apostes.remove();
                pinta();
                ctx.diu('mou.inici');
            });
            pinta();
            ctx.diu('mou.inici');
        },

        rao: function (ctx) {
            var L = ctx.L,
                q = 13,
                Q = [q, 0],
                r = plec(q),
                T = K.contacte(F, q),
                X = [10, 1.375]; // un altre punt del mateix plec
            return function (k, tot) {
                L.neteja();
                L.pol(FULL, 'cara');
                if (tot) corba(L);
                L.lin(F, Q, 'guia dins');
                linia(L, FULL, r, 'plec-viu');
                if (tot) {
                    L.lin([q, 12.5], T, 'guia dins');
                    L.lin(X, F, 'radi segon');
                    L.lin(X, Q, 'radi segon');
                    L.lin(X, [X[0], 0], 'guia dins');
                }
                if (k + tot) {
                    L.lin(T, F, 'radi');
                    L.lin(T, Q, 'radi');
                }
                if (k > 1 || tot) L.recte(Q, [1, 0], [0, 1]);
                L.cercle(T, 0.3, 'punt');
                L.txt([T[0] + 0.35, T[1] - 1.15], 'T', { nom: true, dins: true, a: 'start' });
                if (tot) {
                    L.cercle(X, 0.3, 'punt');
                    L.txt([X[0] - 0.5, X[1] - 0.2], 'X', { nom: true, dins: true, a: 'end' });
                }
                L.cercle(Q, 0.3, 'punt');
                L.txt([q, -1.35], 'Q', { nom: true });
                focus(L, true);
            };
        },

        isi: function (ctx) {
            var L = ctx.L,
                O = [8.6, 9],
                R = 5,
                G = [11, 10], // el punt F
                PAPER = rectangle(0, 0, 19.5, 18),
                viu = C.el('p', 'viu', ctx.panell),
                vists = {},
                acabat = false,
                exemple = 0;
            /** Com es veu el plec i (Q a 6i + 3 graus): la distància més petita entre els punts O, F, Q i T, i a la vora. */
            function claror(i) {
                var q = L.polar(O, R, 6 * i + 3),
                    t = K.contacteCercle(O, R, G, ((6 * i + 3) * Math.PI) / 180);
                if (!t) return -1;
                return Math.min(
                    Math.hypot(t[0] - q[0], t[1] - q[1]),
                    Math.hypot(t[0] - O[0], t[1] - O[1]),
                    Math.hypot(t[0] - G[0], t[1] - G[1]),
                    Math.hypot(q[0] - G[0], q[1] - G[1]),
                    Math.hypot(t[0] - G[0], t[1] - G[1] - 1.7), // la lletra F
                    t[0] - 1,
                    18.5 - t[0],
                    t[1] - 1,
                    17 - t[1]
                );
            }
            /** El plec d'exemple de les regles: els punts Q i T, i TF = TQ. */
            function regla() {
                var millor = 0;
                for (var i = 1; i < 60; i++) if (claror(i) > claror(millor)) millor = i;
                // No salta a un altre plec mentre el que hi ha encara es veu bé
                if (claror(exemple) < 0.7 * claror(millor)) exemple = millor;
                if (claror(exemple) < 0.6) return;
                var g = 6 * exemple + 3,
                    q = L.polar(O, R, g),
                    t = K.contacteCercle(O, R, G, (g * Math.PI) / 180),
                    w = L.polar([0, 0], 0.95, g + 90), // les lletres, a la banda de la recta OQ on no hi ha el punt F
                    s = w[0] * (G[0] - O[0]) + w[1] * (G[1] - O[1]) > 0 ? -1 : 1;
                L.lin(O, q, 'guia dins');
                L.lin(O, t, 'guia dins');
                linia(L, PAPER, P.mediatriu(q, G), 'plec-viu');
                L.lin(t, G, 'radi segon');
                L.lin(t, q, 'radi segon');
                [
                    [q, 'Q'],
                    [t, 'T'],
                ].forEach(function (x) {
                    L.cercle(x[0], 0.28, 'punt');
                    L.txt([x[0][0] + s * w[0], x[0][1] + s * w[1] - 0.4], x[1], { nom: true, dins: true });
                });
            }
            function pinta() {
                L.neteja();
                L.pol(PAPER, 'cara');
                L.cercle(O, R, 'contorn');
                for (var i = 0; i < 60; i++) linia(L, PAPER, P.mediatriu(L.polar(O, R, 6 * i + 3), G), 'plec-fi');
                K.corba(O, R, G, 30).forEach(function (t) {
                    // La hipèrbola surt del paper: només se'n dibuixa el que hi cap
                    var tros = [];
                    t.concat([null]).forEach(function (p) {
                        if (p && p[0] >= 0 && p[0] <= 19.5 && p[1] >= 0 && p[1] <= 18) return tros.push(p);
                        if (tros.length > 1) L.trenc(tros, 'corba');
                        tros = [];
                    });
                });
                if (acabat) regla();
                L.cercle(O, 0.25, 'punt');
                if (K.lloc(O, R, G) !== 'centre')
                    L.txt([O[0] - 0.45, O[1] - 1], 'O', { nom: true, dins: true, a: 'end' });
                L.situa();
                C.diu(viu, ID + '.isi.' + K.lloc(O, R, G));
            }
            function apunta() {
                vists[K.lloc(O, R, G)] = true;
                if (acabat || !vists.dins || !vists.fora) return;
                acabat = true;
                ctx.fet('isi.fet');
                ['regla1', 'regla2', 'regla3'].forEach(function (k) {
                    C.paragraf(ctx.panell, ID + '.isi.' + k, 'regla');
                });
                pinta();
            }
            L.agafador({
                nom: 'Punt F. Mou-lo amb les fletxes.',
                lletra: 'F',
                on: function () {
                    return G;
                },
                lloc: function () {
                    return [0, G[1] > 16 ? -1.5 : 1.25, true];
                },
                mou: function (n, tecla) {
                    var p = [Math.max(0.8, Math.min(18.7, n[0])), Math.max(0.8, Math.min(17.2, n[1]))],
                        d = Math.hypot(p[0] - O[0], p[1] - O[1]);
                    // S'enganxa al centre i a la circumferència: són els dos casos especials
                    if (d < 0.3) p = O.slice();
                    else if (Math.abs(d - R) < 0.3)
                        p = [O[0] + (R * (p[0] - O[0])) / d, O[1] + (R * (p[1] - O[1])) / d];
                    G = p;
                    pinta();
                    if (tecla) apunta();
                },
                deixa: apunta,
            });
            pinta();
            ctx.diu('isi.intro');
        },
    };
})(window);
