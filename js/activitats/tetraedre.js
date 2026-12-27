/**
 * ============================================================================
 * PROJECTE: plecs (Step Quiz, vanilla JS)
 * FITXER: js/activitats/tetraedre.js
 * ROL: Un triangle de paper plegat per les tres línies que uneixen els punts
 *      mitjans: acutangle, es tanca en un tetraedre; rectangle, queda pla;
 *      obtusangle, no es tanca.
 * ARQUITECTURA: js/motor/triangle.js diu quant gira cada solapa. Aquí es projecta
 *      en paral·lel: el triangle del mig és a la taula i les solapes que es veuen
 *      per dins (les del darrere) es pinten abans que les que es veuen per fora.
 *      I si…?: el tetraedre dins d'una caixa, amb una aresta a cada cara.
 * DEPENDÈNCIES: Plec, Triangle, Comu
 * ============================================================================
 */
(function (arrel) {
    'use strict';
    var P = arrel.Plec,
        M = arrel.Triangle,
        C = arrel.Comu,
        ID = 'tetraedre',
        PI = Math.PI,
        ELEVACIO = 30,
        CM = 1.6; // centímetres de paper per cada unitat del dibuix: el costat BC fa 16 cm

    /** La projecció: op = { az, el (graus), k (escala), on (on va el punt c), c }. Torna { p(punt) → [x, y], w (cap a qui mira) }. */
    function vista(op) {
        var az = (op.az * PI) / 180,
            el = ((op.el === undefined ? ELEVACIO : op.el) * PI) / 180;
        return {
            p: function (q) {
                var u = q[0] - op.c[0],
                    v = q[1] - op.c[1],
                    x = u * Math.cos(az) - v * Math.sin(az),
                    y = u * Math.sin(az) + v * Math.cos(az);
                return [
                    op.on[0] + op.k * x,
                    op.on[1] + op.k * (y * Math.sin(el) + (q[2] - (op.c[2] || 0)) * Math.cos(el)),
                ];
            },
            w: [-Math.cos(el) * Math.sin(az), -Math.cos(el) * Math.cos(az), Math.sin(el)],
        };
    }
    function normal(q) {
        return [0, 1, 2].map(function (i) {
            var a = (i + 1) % 3,
                b = (i + 2) % 3;
            return (q[1][a] - q[0][a]) * (q[2][b] - q[0][b]) - (q[1][b] - q[0][b]) * (q[2][a] - q[0][a]);
        });
    }
    function escalar(u, v) {
        return u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
    }
    /** Una cara, amb l'ombra: com més de cantell li toca la llum, més fosca. */
    function cara(L, v, q, classe) {
        var p = q.map(v.p),
            n = normal(q),
            llum = Math.abs(-0.25 * n[0] - 0.45 * n[1] + 0.86 * n[2]) / Math.hypot(n[0], n[1], n[2]);
        L.pol(p, classe);
        L.pol(p, 'llum').setAttribute('fill-opacity', (0.42 * Math.max(0, 0.92 - llum)).toFixed(3));
    }

    /** El triangle V plegat: f és quant s'ha plegat, de 0 (obert) a 1. op: { az, el, k, on } */
    function plegat(L, V, f, op) {
        var t = M.tanca(V[0], V[1], V[2]),
            D = t.mig.map(function (q) {
                return [q[0], q[1], 0];
            }),
            v = vista({
                az: op.az,
                el: op.el,
                k: op.k,
                on: op.on,
                c: [0, 1].map(function (i) {
                    return (V[0][i] + V[1][i] + V[2][i]) / 3;
                }),
            }),
            solapes = V.map(function (p, i) {
                var a = D[(i + 1) % 3],
                    b = D[(i + 2) % 3],
                    q = [b, a, M.solapa(p, a, b, f * t.gir[i])],
                    n = normal(q);
                return { q: q, dins: escalar(n, v.w) };
            });
        // Vist des de dalt, el triangle del mig sempre és a sota
        cara(L, v, D, 'cara');
        // El signe del triangle del mig diu quina és la cara clara de cada solapa
        var signe = normal(D)[2] > 0 ? 1 : -1;
        solapes
            .map(function (s) {
                s.dins *= signe;
                return s;
            })
            .sort(function (a, b) {
                return (b.dins > 0) - (a.dins > 0);
            })
            .forEach(function (s) {
                if (Math.abs(s.dins) > 1e-6) cara(L, v, s.q, s.dins > 0 ? 'cara' : 'revers');
            });
        // Les arestes amagades, i les tres puntes
        solapes.forEach(function (s) {
            L.lin(v.p(s.q[0]), v.p(s.q[1]), 'plec-fi fosc');
            L.lin(v.p(s.q[0]), v.p(s.q[2]), 'plec-fi fosc');
            L.lin(v.p(s.q[1]), v.p(s.q[2]), 'plec-fi fosc');
        });
        if (op.puntes)
            solapes.forEach(function (s) {
                L.cercle(v.p(s.q[2]), 0.24, 'punt');
            });
        return t.cas;
    }
    function triangle(xe, xd, y, g) {
        var B = [xe, y],
            D = [xd, y];
        return [M.vertex(B, D, g.b, g.c), B, D];
    }
    /** El triangle de paper, amb les tres línies per on es plega. */
    function paper(L, V) {
        var m = M.tanca(V[0], V[1], V[2]).mig;
        L.pol(V, 'cara');
        L.pol(m, 'retall');
        return m;
    }
    /** Quant s'ha de córrer a l'esquerra el nom del vèrtex A, si és a tocar de la vora dreta del dibuix. */
    function vora(x) {
        return Math.max(0, x - 18.3);
    }
    /** El nom de cada vèrtex (el del vèrtex A el porta l'agafador) i, si es passen, els graus. */
    function noms(L, V, g) {
        ['A', 'B', 'C'].forEach(function (nom, i) {
            var p = [V[i][0] - (i ? 0 : vora(V[0][0])), V[i][1] + (i ? -1.35 : 1.25)];
            if (i) L.txt([p[0] - (g ? 0.2 : 0), p[1]], nom, { nom: true, a: g ? 'end' : 'middle' });
            if (g) L.txt([p[0] + (i ? 0.1 : 0.55), p[1]], g[nom.toLowerCase()] + '°', { a: 'start' });
        });
    }
    /** El control per girar el cos. */
    function gira(pare, az, quan) {
        return C.llisca(pare, {
            id: 'gir',
            nom: C.text(ID + '.mou.gir'),
            min: -180,
            max: 180,
            pas: 5,
            valor: az,
            quan: quan,
        });
    }

    arrel.Activitats[ID] = {
        ordre: 9,
        caixa: function (pas) {
            return {
                plega: [-9.6, -7.6, 9.6, 8.4],
                mou: [0, 0, 21, 22.7],
                rao: [0, 0, 21, 14.6],
                isi: [0, 0, 21, 22.7],
                mini: [0, 0, 16, 13],
            }[pas];
        },
        mini: function (L) {
            plegat(L, triangle(0, 10, 0, { b: 62, c: 56 }), 1, { az: -24, k: 1.9, on: [7.9, 3.9] });
        },

        plega: function (ctx) {
            var L = ctx.L,
                V = triangle(-7.6, 7.6, -5.4, { b: 60, c: 55 });
            function pinta(k) {
                var inclina = Math.min(1, k / 0.35),
                    f = Math.max(0, (k - 0.25) / 0.75);
                inclina = inclina * inclina * (3 - 2 * inclina);
                L.neteja();
                if (!k) return paper(L, V);
                plegat(L, V, f, {
                    az: -24 * inclina,
                    el: 90 - (90 - ELEVACIO) * inclina,
                    k: 1 + 0.25 * f,
                    on: [(V[0][0] + V[1][0] + V[2][0]) / 3, (V[0][1] + V[1][1] + V[2][1]) / 3 - 2 * f],
                });
            }
            pinta(0);
            return { anima: pinta, ms: 4200 };
        },

        mou: function (ctx) {
            var L = ctx.L,
                Y = 11.7,
                B = [5.5, Y],
                D = [15.5, Y],
                g = { a: 64, b: 62, c: 54 },
                az = -24,
                cru = null,
                vistos = {},
                fet = false,
                angles = C.el('p', 'viu', ctx.panell),
                estat = C.el('p', 'viu', ctx.panell);
            function pinta(f) {
                var V = triangle(B[0], D[0], Y, g),
                    cas;
                L.neteja();
                paper(L, V);
                noms(L, V, g);
                cas = plegat(L, V, f === undefined ? 1 : f, { az: az, k: 1.32, on: [10.5, 4.85], puntes: true });
                L.situa();
                return cas;
            }
            function mira() {
                var cas = pinta();
                vistos[cas] = true;
                C.diu(angles, ID + '.mou.angles', g);
                C.diu(estat, ID + '.mou.' + cas);
                if (!fet && vistos.tanca && vistos.pla && vistos.obert) {
                    fet = true;
                    ctx.fet('mou.fet');
                }
            }
            L.agafador({
                nom: 'Vèrtex A. Mou-lo amb les fletxes.',
                lletra: 'A',
                on: function () {
                    return triangle(B[0], D[0], Y, g)[0];
                },
                lloc: function () {
                    return [-0.25 - vora(this.on()[0]), 1.25];
                },
                pas: 0.4,
                mou: function (n, tecla) {
                    var on = this.on();
                    if (tecla && cru) n = [cru[0] + n[0] - on[0], cru[1] + n[1] - on[1]];
                    cru = M.limita(n, B, D, [1.2, Y + 2.6, 19.8, Y + 8.4], 20);
                    g = M.graus(B, D, cru, 20);
                    mira();
                },
            });
            C.boto(ctx.panell, C.text(ID + '.mou.plega'), function () {
                L.anima(2000, pinta);
            });
            L.toca(function () {
                L.atura(); // un toc a mig plegar el deixa plegat del tot
                pinta();
            });
            gira(ctx.panell, az, function (v) {
                az = v;
                L.atura();
                pinta();
            });
            mira();
            ctx.diu('mou.inici');
        },

        rao: function (ctx) {
            var L = ctx.L,
                Y = 1.8,
                B = [3, Y],
                D = [18, Y],
                A = [8.8, 6.4],
                pistes = 0;
            function pinta() {
                var V = [A, B, D],
                    m = M.tanca(A, B, D).mig, // els punts mitjans de BC, de CA i de AB
                    r = 2.3,
                    gE = (Math.atan2(m[1][1] - Y, m[1][0] - m[0][0]) * 180) / PI,
                    gF = (Math.atan2(m[2][1] - Y, m[2][0] - m[0][0]) * 180) / PI;
                function solapa(v, p, q, g0, g1, classe) {
                    var recta = P.recta(p, q),
                        fan = [m[0]];
                    for (var i = 0; i <= 14; i++) fan.push(L.polar(m[0], r, g0 + ((g1 - g0) * i) / 14));
                    L.pol([p, P.reflecteix(v, recta), q], 'revers fi');
                    L.pol(
                        fan.map(function (x) {
                            return P.reflecteix(x, recta);
                        }),
                        'ang fi ' + classe
                    );
                }
                L.neteja();
                L.pol(V, pistes > 1 ? 'rastre' : 'cara');
                if (pistes > 1) L.pol([A, m[2], m[0], m[1]], 'cara');
                if (pistes) {
                    L.sector(m[0], r, gE, gF, 'ang a');
                    if (pistes === 1) {
                        L.sector(m[0], r, 0, gE, 'ang b');
                        L.sector(m[0], r, gF, 180, 'ang c');
                    }
                }
                L.pol(m, 'retall');
                if (pistes > 1) {
                    solapa(B, m[0], m[2], gF, 180, 'c');
                    solapa(D, m[0], m[1], 0, gE, 'b');
                }
                noms(L, V);
                if (pistes) {
                    L.cercle(m[0], 0.26, 'punt');
                    L.txt([m[0][0], Y - 1.3], 'D', { nom: true });
                }
                L.situa();
            }
            L.agafador({
                nom: 'Vèrtex A. Mou-lo amb les fletxes.',
                lletra: 'A',
                on: function () {
                    return A;
                },
                mou: function (n) {
                    A = M.limita(n, B, D, [3, Y + 3, 18, Y + 10], 18);
                    pinta();
                },
            });
            C.paragraf(ctx.panell, ID + '.rao.figura', 'nota');
            return function (k) {
                pistes = k;
                pinta();
            };
        },

        isi: function (ctx) {
            var L = ctx.L,
                Y = 11.7,
                B = [5.5, Y],
                D = [15.5, Y],
                g = { a: 64, b: 62, c: 54 },
                az = 35,
                cru = null,
                viu = C.el('p', 'viu', ctx.panell),
                volums = C.el('p', 'viu', ctx.panell),
                acabat = false;
            function curt(v, unitat) {
                return C.coma(Math.round(10 * v) / 10, unitat);
            }
            function pinta() {
                var V = triangle(B[0], D[0], Y, g),
                    c = M.caixa(M.llarg(B, D) / 2, M.llarg(V[0], D) / 2, M.llarg(V[0], B) / 2),
                    v = vista({ az: az, k: 1.5, on: [10.5, 5], c: [c[0] / 2, c[1] / 2, c[2] / 2] }),
                    T = [
                        [0, 0, 0],
                        [c[0], c[1], 0],
                        [c[0], 0, c[2]],
                        [0, c[1], c[2]],
                    ],
                    amagat = v.w.map(function (w, i) {
                        return w > 0 ? 0 : c[i]; // el vèrtex de la caixa que queda darrere
                    }),
                    arestes = [];
                L.neteja();
                paper(L, V);
                noms(L, V, g);
                // Les dotze arestes de la caixa: les tres que surten del vèrtex amagat, discontínues
                [0, 1, 2].forEach(function (i) {
                    [0, 1].forEach(function (a) {
                        [0, 1].forEach(function (b) {
                            var j = (i + 1) % 3,
                                k = (i + 2) % 3,
                                p = [0, 0, 0],
                                q;
                            p[j] = a * c[j];
                            p[k] = b * c[k];
                            q = p.slice();
                            q[i] = c[i];
                            arestes.push({ p: p, q: q, lluny: p[j] === amagat[j] && p[k] === amagat[k] });
                        });
                    });
                });
                if (Math.min(c[0], c[1], c[2]) > 1e-6)
                    [
                        [0, 1, 2],
                        [0, 2, 3],
                        [0, 3, 1],
                        [1, 3, 2],
                    ]
                        .map(function (f) {
                            var q = f.map(function (i) {
                                return T[i];
                            });
                            return { q: q, davant: escalar(normal(q), v.w) > 0 };
                        })
                        .sort(function (a, b) {
                            return a.davant - b.davant;
                        })
                        .forEach(function (f) {
                            cara(L, v, f.q, f.davant ? 'revers fi' : 'revers');
                        });
                else {
                    // Sense gruix: el tetraedre és una cara de la caixa, amb les dues diagonals
                    var pla = [];
                    [0, 1].forEach(function (a) {
                        (a ? [1, 0] : [0, 1]).forEach(function (b) {
                            var i = c.indexOf(Math.min(c[0], c[1], c[2])),
                                p = [0, 0, 0];
                            p[(i + 1) % 3] = a * c[(i + 1) % 3];
                            p[(i + 2) % 3] = b * c[(i + 2) % 3];
                            pla.push(p);
                        });
                    });
                    L.pol(pla.map(v.p), 'revers fi');
                    L.lin(v.p(pla[0]), v.p(pla[2]), 'plec-fi fosc');
                    L.lin(v.p(pla[1]), v.p(pla[3]), 'plec-fi fosc');
                }
                arestes.forEach(function (a) {
                    L.lin(v.p(a.p), v.p(a.q), a.lluny ? 'guia dins' : 'caixa');
                });
                L.situa();
                C.diu(viu, ID + '.isi.viu', { x: curt(CM * c[0]), y: curt(CM * c[1]), z: curt(CM * c[2]) });
                if (acabat) {
                    var vol = CM * CM * CM * c[0] * c[1] * c[2];
                    C.diu(volums, ID + '.isi.volums', { c: curt(vol, '\u00a0cm³'), t: curt(vol / 3, '\u00a0cm³') });
                }
            }
            L.agafador({
                nom: 'Vèrtex A. Mou-lo amb les fletxes.',
                lletra: 'A',
                on: function () {
                    return triangle(B[0], D[0], Y, g)[0];
                },
                lloc: function () {
                    return [-0.25 - vora(this.on()[0]), 1.25];
                },
                pas: 0.4,
                mou: function (n, tecla) {
                    var on = this.on(),
                        o = [10.5, Y],
                        r = 5;
                    if (tecla && cru) n = [cru[0] + n[0] - on[0], cru[1] + n[1] - on[1]];
                    // Cap angle obtús: entre les verticals dels vèrtexs B i C, i fora de la semicircumferència
                    cru = M.limita(n, B, D, [B[0], Y + 2.6, D[0], Y + 8.4], 20);
                    var d = Math.hypot(cru[0] - o[0], cru[1] - o[1]);
                    if (d < r) cru = [o[0] + ((cru[0] - o[0]) * r) / d, o[1] + ((cru[1] - o[1]) * r) / d];
                    g = M.graus(B, D, cru, 20);
                    pinta();
                },
            });
            C.aposta(
                ctx.panell,
                [
                    { clau: ID + '.isi.meitat', diu: ID + '.isi.no_meitat' },
                    { clau: ID + '.isi.terc', be: true },
                    { clau: ID + '.isi.quart', diu: ID + '.isi.no_quart' },
                ],
                ctx.missatge,
                function () {
                    acabat = true;
                    pinta();
                    ctx.fet('isi.fet');
                    ['calcul1', 'calcul2', 'calcul3', 'calcul4', 'calcul5'].forEach(function (k) {
                        C.paragraf(ctx.panell, ID + '.isi.' + k, 'regla');
                    });
                }
            );
            gira(ctx.panell, az, function (v) {
                az = v;
                pinta();
            });
            pinta();
            ctx.diu('isi.pregunta');
        },
    };
})(window);
