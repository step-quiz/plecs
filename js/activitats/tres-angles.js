/**
 * ============================================================================
 * PROJECTE: plecs (Step Quiz, vanilla JS)
 * FITXER: js/activitats/tres-angles.js
 * ROL: Els tres angles, junts. Els vèrtexs d'un triangle de paper es pleguen fins
 *      al peu de l'altura (el punt H): els tres angles formen un angle pla.
 * ARQUITECTURA: V = [vèrtex de dalt, esquerre, dret], amb el costat de baix horitzontal.
 *      Cada plec és la mediatriu del segment entre un vèrtex i el punt H, i els tres
 *      passen pels punts mitjans dels costats. Els angles són graus enters.
 *      I si…?: un quadrilàter plegat pels punts mitjans dels costats.
 * DEPENDÈNCIES: Plec, Triangle, Comu
 * ============================================================================
 */
(function (arrel) {
    'use strict';
    var P = arrel.Plec,
        M = arrel.Triangle,
        C = arrel.Comu,
        ID = 'tres-angles',
        PI = Math.PI,
        R = 1.3; // el radi dels angles pintats

    function peu(V) {
        return [V[0][0], V[1][1]];
    }
    /** El triangle amb el costat de baix entre xe i xd, a l'altura y, i els angles g = { a (dalt), b, c }. */
    function triangle(xe, xd, y, g) {
        var B = [xe, y],
            D = [xd, y];
        return [M.vertex(B, D, g.b, g.c), B, D];
    }
    /** L'angle del vèrtex i, pintat: un sector fet polígon, perquè es pugui plegar. */
    function pintat(L, V, i, r) {
        var v = V[i],
            g = [1, 2].map(function (k) {
                var w = V[(i + k) % 3];
                return (Math.atan2(w[1] - v[1], w[0] - v[0]) * 180) / PI;
            }),
            obre = ((g[1] - g[0] + 540) % 360) - 180,
            p = [v];
        for (var k = 0; k <= 16; k++) p.push(L.polar(v, r, g[0] + (obre * k) / 16));
        return p;
    }
    /** Quant s'ha de córrer a l'esquerra el nom del vèrtex de dalt, si és a tocar de la vora dreta del dibuix. */
    function vora(x) {
        return Math.max(0, x - 18.3);
    }
    /** El triangle obert, amb els tres angles pintats i el nom i els graus de cada vèrtex. */
    function obert(L, V, noms, g) {
        L.pol(V, 'cara');
        noms.forEach(function (nom, i) {
            L.pol(pintat(L, V, i, R), 'ang ' + nom.toLowerCase());
        });
        if (!g) return;
        [g.a, g.b, g.c].forEach(function (v, i) {
            var on = [V[i][0] - (i ? 0 : vora(V[0][0])), V[i][1] + (i ? -1.35 : 1.25)];
            if (i) L.txt([on[0] - 0.2, on[1]], noms[i], { nom: true, a: 'end' });
            L.txt([on[0] + (i ? 0.1 : 0.55), on[1]], v + '°', { a: 'start' });
        });
    }
    /**
     * El triangle plegat. t: quant ha girat la solapa de cada vèrtex, de 0 a π.
     * Si un angle de baix és obtús, el punt H és fora del paper i només es plega el vèrtex de dalt.
     */
    function plegat(L, V, noms, t, op) {
        var H = peu(V),
            fora = H[0] < V[1][0] - 1e-6 || H[0] > V[2][0] + 1e-6,
            queda = V,
            solapes = [];
        V.forEach(function (v, i) {
            var p = !t[i] || (i && fora) ? null : P.plega(V, v, H);
            if (!p) return;
            queda = P.parteix(queda, p.recta).queda;
            solapes.push({ i: i, p: p });
        });
        if (op && op.rastre) L.pol(V, 'rastre');
        L.pol(queda, 'cara');
        solapes.forEach(function (s) {
            var gir = function (q) {
                    return P.gira(q, s.p.recta, t[s.i]);
                },
                darrere = t[s.i] > PI / 2,
                mou = s.p.mou.map(gir),
                pinta = P.parteix(pintat(L, V, s.i, (op && op.r) || R), s.p.recta).mou;
            L.pol(mou, darrere ? 'revers' : 'cara');
            if (darrere) L.pol(pinta.map(gir), 'ang ' + noms[s.i].toLowerCase());
            if (darrere && op && op.lletres) {
                var c = mou.reduce(
                    function (m, q) {
                        return [m[0] + q[0] / 3, m[1] + q[1] / 3];
                    },
                    [0, 0]
                );
                L.txt([c[0], c[1] - (s.i ? 0.15 : -0.1)], noms[s.i], { nom: true, dins: true });
            }
        });
        return { H: H, fora: fora };
    }

    arrel.Activitats[ID] = {
        ordre: 4,
        caixa: function (pas) {
            return {
                plega: [-1, -1.6, 17, 11.4],
                mou: [0, 0, 21, 19.6],
                rao: [0, 0, 21, 12.6],
                isi: [-0.4, -1.4, 21.4, 18.4],
                mini: [0, 0, 16, 13],
            }[pas];
        },
        mini: function (L) {
            plegat(L, triangle(1, 15, 1.6, { b: 62, c: 50 }), ['A', 'B', 'C'], [PI, PI, PI], { rastre: true, r: 2.6 });
        },

        plega: function (ctx) {
            var L = ctx.L,
                V = triangle(1, 15, 0, { b: 60, c: 52 });
            function pinta(k) {
                L.neteja();
                var r = plegat(
                    L,
                    V,
                    ['A', 'B', 'C'],
                    [0, 1, 2].map(function (i) {
                        var t = Math.max(0, Math.min(1, 3.4 * k - 1.2 * i));
                        return PI * t * t * (3 - 2 * t);
                    }),
                    { rastre: true }
                );
                if (!k) L.lin(V[0], r.H, 'plec-marcat');
                L.cercle(r.H, 0.26, 'punt');
                L.txt([r.H[0], -1.2], 'H', { nom: true });
            }
            pinta(0);
            return { anima: pinta, ms: 4200 };
        },

        mou: function (ctx) {
            var L = ctx.L,
                Y = 8.8, // el costat de baix del triangle obert
                Y2 = 1.5, // i el del triangle plegat
                noms = ['A', 'B', 'C'],
                xe = 5.5,
                xd = 15.5,
                g = { a: 62, b: 66, c: 52 },
                cru = null,
                vist = false,
                girant = false,
                viu = C.el('p', 'viu', ctx.panell),
                gira;
            function pinta() {
                var V = triangle(xe, xd, Y, g),
                    W = triangle(xe, xd, Y2, g),
                    H = peu(V);
                L.neteja();
                obert(L, V, noms, g);
                L.lin(V[0], H, 'guia dins');
                if (H[0] < xe || H[0] > xd) L.lin(H, H[0] < xe ? V[1] : V[2], 'guia');
                L.cercle(H, 0.2, 'punt');
                var r = plegat(L, W, noms, [PI, PI, PI], { lletres: true });
                L.cercle(r.H, 0.2, 'punt');
                L.txt([r.H[0], r.H[1] - 1.2], 'H', { nom: true });
                L.situa();
                var v = {};
                noms.forEach(function (nom, i) {
                    v[nom.toLowerCase()] = [g.a, g.b, g.c][i];
                });
                C.diu(viu, ID + '.mou.viu', v);
            }
            function diu() {
                var i = g.b >= 90 ? 1 : 2,
                    gran = Math.max(g.b, g.c);
                gira.hidden = gran <= 90;
                if (gran > 90) {
                    vist = true;
                    ctx.fet('mou.fet', { v: noms[i] });
                } else if (gran === 90) ctx.diu('mou.recte', { v: noms[i] });
                else ctx.diu(vist ? 'mou.girat' : 'mou.inici');
            }
            var dalt = L.agafador({
                nom: 'Vèrtex de dalt. Mou-lo amb les fletxes.',
                lletra: 'A',
                on: function () {
                    return triangle(xe, xd, Y, g)[0];
                },
                lloc: function () {
                    return [-0.25 - vora(this.on()[0]), 1.25];
                },
                amaga: function () {
                    return girant;
                },
                pas: 0.4,
                mou: function (n, tecla) {
                    var on = this.on();
                    if (tecla && cru) n = [cru[0] + n[0] - on[0], cru[1] + n[1] - on[1]];
                    cru = M.limita(n, [xe, Y], [xd, Y], [1.2, Y + 2.6, 19.8, Y + 8.4], 20);
                    g = M.graus([xe, Y], [xd, Y], cru, 20);
                    pinta();
                    diu();
                },
            });
            /** El triangle gira fins que el costat més llarg queda a baix. Només s'encongeix si no hi cap. */
            gira = C.boto(ctx.panell, C.text(ID + '.mou.gira'), function () {
                var i = g.b > 90 ? 1 : 2, // el vèrtex de l'angle obtús, que anirà a dalt
                    V = triangle(xe, xd, Y, g),
                    ordre = [i, (i + 1) % 3, (i + 2) % 3],
                    llarg = M.llarg(V[ordre[1]], V[ordre[2]]),
                    w = Math.min(16, llarg),
                    angles = [g.a, g.b, g.c],
                    d = [V[ordre[2]][0] - V[ordre[1]][0], V[ordre[2]][1] - V[ordre[1]][1]],
                    volta = -Math.atan2(d[1], d[0]),
                    mig = function (T) {
                        return [(T[0][0] + T[1][0] + T[2][0]) / 3, (T[0][1] + T[1][1] + T[2][1]) / 3];
                    },
                    g2 = { a: angles[ordre[0]], b: angles[ordre[1]], c: angles[ordre[2]] },
                    m0 = mig(V),
                    m1 = mig(triangle(10.5 - w / 2, 10.5 + w / 2, Y, g2));
                gira.hidden = true;
                girant = true;
                L.situa();
                L.anima(
                    1100,
                    function (k) {
                        var e = 1 + k * (w / llarg - 1),
                            co = e * Math.cos(k * volta),
                            si = e * Math.sin(k * volta);
                        L.neteja();
                        obert(
                            L,
                            V.map(function (q) {
                                var x = q[0] - m0[0],
                                    y = q[1] - m0[1];
                                return [
                                    m0[0] + k * (m1[0] - m0[0]) + co * x - si * y,
                                    m0[1] + k * (m1[1] - m0[1]) + si * x + co * y,
                                ];
                            }),
                            noms
                        );
                    },
                    function () {
                        girant = false;
                        g = g2;
                        noms = ordre.map(function (j) {
                            return noms[j];
                        });
                        xe = 10.5 - w / 2;
                        xd = 10.5 + w / 2;
                        cru = null;
                        dalt.text.textContent = noms[0];
                        pinta();
                        diu();
                    }
                );
            });
            pinta();
            diu();
        },

        rao: function (ctx) {
            var L = ctx.L,
                Y = 1.6,
                xe = 3.6,
                xd = 17.4,
                g = { b: 58, c: 48 },
                pistes = 0,
                passos = 0;
            function pinta() {
                var V = triangle(xe, xd, Y, g),
                    H = peu(V),
                    E = M.mig(V[0], V[1]),
                    F = M.mig(V[0], V[2]);
                L.neteja();
                plegat(L, V, ['A', 'B', 'C'], [PI, PI, PI], { rastre: true });
                if (pistes) L.lin(E, F, 'plec-viu');
                if (pistes > 1) {
                    [V[0], V[1], H].forEach(function (q) {
                        L.lin(E, q, 'radi');
                    });
                    if (passos)
                        [V[0], V[2], H].forEach(function (q) {
                            L.lin(F, q, 'radi segon');
                        });
                }
                if (pistes) {
                    L.cercle(E, 0.28, 'punt');
                    L.cercle(F, 0.28, 'punt');
                    L.txt([E[0] - 0.55, E[1] + 0.35], 'E', { nom: true, a: 'end' });
                    L.txt([F[0] + 0.55, F[1] + 0.35], 'F', { nom: true, a: 'start' });
                }
                L.cercle(H, 0.28, 'punt');
                L.txt([H[0], Y - 1.3], 'H', { nom: true });
                L.txt([xe - 0.3, Y - 1.3], 'B', { nom: true });
                L.txt([xd + 0.3, Y - 1.3], 'C', { nom: true });
                L.situa();
            }
            L.agafador({
                nom: 'Vèrtex A. Mou-lo amb les fletxes.',
                lletra: 'A',
                on: function () {
                    return triangle(xe, xd, Y, g)[0];
                },
                lloc: function () {
                    return [1.2, 0.2];
                },
                mou: function (n) {
                    n = [Math.max(xe + 2.4, Math.min(xd - 2.4, n[0])), Math.max(Y + 3.2, Math.min(Y + 9, n[1]))];
                    g = {
                        b: (Math.atan2(n[1] - Y, n[0] - xe) * 180) / PI,
                        c: (Math.atan2(n[1] - Y, xd - n[0]) * 180) / PI,
                    };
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
                NOMS = ['A', 'B', 'C', 'D'],
                Q = [
                    [2.2, 7.4],
                    [8.4, 1.6],
                    [18.6, 6.2],
                    [12.6, 15.2],
                ],
                junts = false,
                acabat = false;
            /** El producte vectorial de les diagonals i el seu angle amb la perpendicular, en graus. */
            function torcit(q) {
                var u = [q[2][0] - q[0][0], q[2][1] - q[0][1]],
                    v = [q[3][0] - q[1][0], q[3][1] - q[1][1]];
                return (
                    90 -
                    (Math.acos((u[0] * v[0] + u[1] * v[1]) / (Math.hypot(u[0], u[1]) * Math.hypot(v[0], v[1]))) * 180) /
                        PI
                );
            }
            function convex(q) {
                return q.every(function (p, i) {
                    var a = q[(i + 3) % 4],
                        b = q[(i + 1) % 4];
                    return (p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0]) > 7;
                });
            }
            function pinta() {
                var r = M.quadrilater(Q);
                L.neteja();
                L.pol(Q, 'rastre');
                L.pol(r.mig, 'cara');
                Q.forEach(function (p, i) {
                    L.pol([r.mig[(i + 3) % 4], r.cau[i], r.mig[i]], 'revers fi');
                });
                if (acabat) {
                    L.lin(Q[0], Q[2], 'guia');
                    L.lin(Q[1], Q[3], 'guia');
                    if (Math.abs(torcit(Q)) < 1e-6) {
                        var l = M.llarg(Q[0], Q[2]),
                            u = [(Q[2][0] - Q[0][0]) / l, (Q[2][1] - Q[0][1]) / l];
                        L.recte(r.cau[0], u, [-u[1], u[0]], 0.9);
                    }
                }
                r.cau.forEach(function (p) {
                    L.cercle(p, 0.3, 'punt');
                });
                L.situa();
            }
            function mira() {
                if (acabat) return;
                if (Math.abs(torcit(Q)) < 1e-6 && !junts) {
                    junts = true;
                    ctx.diu('isi.junts');
                    C.aposta(
                        apostes,
                        [
                            { clau: ID + '.isi.costats', diu: ID + '.isi.no_costats', valors: posa(ESTEL) },
                            { clau: ID + '.isi.perpendiculars', be: true },
                            { clau: ID + '.isi.iguals', diu: ID + '.isi.no_iguals', valors: posa(RECTANGLE) },
                        ],
                        ctx.missatge,
                        function () {
                            acabat = true;
                            if (Math.abs(torcit(Q)) > 1e-6) Q = ESTEL.slice();
                            pinta();
                            ctx.fet('isi.fet');
                            C.paragraf(ctx.panell, ID + '.isi.regla1', 'regla');
                            C.paragraf(ctx.panell, ID + '.isi.regla2', 'regla');
                        }
                    );
                }
            }
            var ESTEL = [
                    [3.4, 5.6],
                    [10.5, 1.2],
                    [17.6, 5.6],
                    [10.5, 15.6],
                ],
                RECTANGLE = [
                    [2.6, 3.4],
                    [18.4, 3.4],
                    [18.4, 13],
                    [2.6, 13],
                ],
                apostes = C.el('div', '', ctx.panell);
            /** En dir per què no és aquesta resposta, el dibuix ensenya el contraexemple. */
            function posa(q) {
                return function () {
                    Q = q.slice();
                    pinta();
                    return {};
                };
            }
            NOMS.forEach(function (nom, i) {
                L.agafador({
                    nom: 'Vèrtex ' + nom + ' del quadrilàter. Mou-lo amb les fletxes.',
                    lletra: nom,
                    petit: true,
                    on: function () {
                        return Q[i];
                    },
                    lloc: function () {
                        // Cap enfora: en la direcció que s'allunya del centre
                        var c = [0, 1].map(function (k) {
                                return (Q[0][k] + Q[1][k] + Q[2][k] + Q[3][k]) / 4;
                            }),
                            u = [Q[i][0] - c[0], Q[i][1] - c[1]],
                            l = Math.hypot(u[0], u[1]);
                        return [(1.25 * u[0]) / l, (1.25 * u[1]) / l - (u[1] < 0 ? 0 : 0.35)];
                    },
                    mou: function (n) {
                        var abans = Q[i],
                            q = Q.slice(),
                            k = 1;
                        n = [Math.max(1.4, Math.min(19.6, n[0])), Math.max(1.4, Math.min(16, n[1]))];
                        for (var volta = 0; volta < 9; volta++, k /= 2) {
                            q[i] = [abans[0] + k * (n[0] - abans[0]), abans[1] + k * (n[1] - abans[1])];
                            if (convex(q)) break;
                        }
                        if (!convex(q)) return;
                        if (Math.abs(torcit(q)) < 3) {
                            // Gairebé perpendiculars: el vèrtex va a la perpendicular que passa pel vèrtex oposat
                            var o = q[(i + 2) % 4],
                                a = q[(i + 1) % 4],
                                b = q[(i + 3) % 4],
                                l = M.llarg(a, b),
                                u = [(b[1] - a[1]) / l, (a[0] - b[0]) / l],
                                t = (q[i][0] - o[0]) * u[0] + (q[i][1] - o[1]) * u[1],
                                recte = q.slice();
                            recte[i] = [o[0] + t * u[0], o[1] + t * u[1]];
                            if (convex(recte)) q = recte;
                        }
                        Q = q;
                        pinta();
                        mira();
                    },
                });
            });
            pinta();
            ctx.diu('isi.intro');
        },
    };
})(window);
