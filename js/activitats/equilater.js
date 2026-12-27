/**
 * ============================================================================
 * PROJECTE: plecs (Step Quiz, vanilla JS)
 * FITXER: js/activitats/equilater.js
 * ROL: «El triangle equilàter»: dos plecs i surt un triangle equilàter; després,
 *      el més gran que cap al full.
 * ARQUITECTURA: window.Activitats['equilater'] = { ordre, caixa(pas), mini(L) i una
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
        ID = 'equilater';

    function graus(g) {
        return (g * Math.PI) / 180;
    }
    function mig(L) {
        L.lin([c / 2, 0], [c / 2, c], 'plec-marcat');
    }

    arrel.Activitats[ID] = {
        ordre: 3,
        caixa: function () {
            return [-2.6, -1.8, 18.6, 18.4];
        },
        mini: function (L) {
            L.pol(FULL, 'cara');
            mig(L);
            L.pol([A, B, [8, c * Math.sin(graus(60))]], 'triangle');
        },

        plega: function (ctx) {
            var L = ctx.L,
                fi = L.polar(A, c, 60);
            function pinta(k) {
                // Primera meitat: es plega el full pel mig i es desplega. Segona: B va a la línia del mig.
                var a = Math.min(1, k * 2),
                    b = Math.max(0, k * 2 - 1),
                    lletra = function (p, t, op) {
                        L.txt(p, t, op);
                    };
                L.neteja();
                if (b > 0) {
                    L.paper(FULL, B, fi, Math.PI * b);
                    mig(L);
                    var q = P.gira(B, P.mediatriu(B, fi), Math.PI * b);
                    L.cercle(q, 0.3, 'punt');
                    lletra([q[0] + 0.9, q[1] + 0.3], b === 1 ? 'P' : 'B', { nom: true, a: 'start', dins: q[0] < 14 });
                } else {
                    L.paper(FULL, B, a > 0 && a < 1 ? A : null, Math.PI * Math.sin(Math.PI * a));
                    if (a > 0) mig(L);
                    lletra([c + 0.5, -0.5], 'B', { nom: true, a: 'start' });
                }
                lletra([-0.5, -0.5], 'A', { nom: true, a: 'end' });
            }
            pinta(0);
            return { anima: pinta, ms: 2600 };
        },

        mou: function (ctx) {
            var L = ctx.L,
                g = 0;
            function on() {
                return L.polar(A, c, g);
            }
            function pinta() {
                var p = on(),
                    tercer = 2 * c * Math.sin(graus(g / 2));
                L.neteja();
                L.paper(FULL, B, g ? p : null);
                mig(L);
                if (g) {
                    L.arc(A, c, 0, 90, 'guia dins');
                    L.pol([A, B, p], 'triangle');
                    L.txt([c / 2, -1.1], '16 cm');
                    var m = L.polar(A, c / 2, g);
                    L.txt([m[0] - 0.5, m[1] + 0.7], '16 cm', { a: 'end', dins: m[0] > 4 });
                    L.txt([(p[0] + c) / 2 - 0.6, p[1] / 2 + 0.25], C.coma(tercer), { a: 'end', dins: true });
                }
                L.txt([-0.5, -0.5], 'A', { nom: true, a: 'end' });
                L.situa();
                if (!g) ctx.diu('mou.inici');
                else if (g === 60) ctx.fet('mou.fet');
                else ctx.diu('mou.arc', { m: C.coma(tercer) });
            }
            L.agafador({
                nom: 'Vèrtex B. Mou-lo per l’arc amb les fletxes.',
                lletra: 'B',
                on: on,
                lloc: function () {
                    return g ? [0.9, 0.9, on()[0] < 14 && on()[1] < 14] : [1.4, -0.05];
                },
                mou: function (n, tecla) {
                    var v = tecla ? g + 2 * (tecla[1] - tecla[0]) : (Math.atan2(n[1], n[0]) * 180) / Math.PI;
                    if (v < -90) v = 90;
                    g = Math.max(0, Math.min(90, v));
                    if (g < 1.5) g = 0;
                    if (Math.abs(g - 60) < (tecla ? 0.9 : 1.6)) g = 60;
                    pinta();
                },
            });
            C.boto(ctx.panell, C.text('web.torna'), function () {
                g = 0;
                pinta();
            });
            pinta();
        },

        rao: function (ctx) {
            var L = ctx.L,
                p = L.polar(A, c, 60);
            return function (k, tot) {
                L.neteja();
                L.paper(FULL, B, p);
                mig(L);
                L.pol([A, B, p], 'triangle');
                if (k + tot) {
                    L.lin(A, B, 'radi');
                    L.lin(A, p, 'radi');
                }
                if (k > 1 || tot > 1) L.lin(p, B, 'radi');
                if (tot > 2) L.txt([2.6, 2.1], '30°', { dins: true });
                if (tot > 2) L.txt([4.6, 0.7], '30°');
                L.cercle(p, 0.3, 'punt');
                L.txt([-0.5, -0.5], 'A', { nom: true, a: 'end' });
                L.txt([c + 0.5, -0.5], 'B', { nom: true, a: 'start' });
                L.txt([8.6, p[1] + 0.6], 'P', { nom: true, a: 'start', dins: true });
            };
        },
        enllac: '#E1',

        isi: function (ctx) {
            var L = ctx.L,
                viu;
            function costat(g) {
                return Math.min(c / Math.cos(graus(g)), c / Math.cos(graus(30 - g)));
            }
            function pinta(g) {
                var s = costat(g),
                    u = L.polar(A, s, g),
                    v = L.polar(A, s, g + 60);
                L.neteja();
                L.pol(FULL, 'cara');
                L.pol([A, u, v], 'triangle' + (g === 15 ? ' be' : ''));
                L.txt([(u[0] + v[0]) / 2 - 1.6, (u[1] + v[1]) / 2 - 1], C.coma(s), { a: 'end', dins: true });
                if (g === 15) {
                    ctx.fet('isi.fet');
                    viu.hidden = true;
                    if (!ctx.panell.querySelector('.regla'))
                        ['regla1', 'regla2'].forEach(function (r) {
                            C.paragraf(ctx.panell, ID + '.isi.' + r, 'regla');
                        });
                } else {
                    ctx.diu('isi.intro');
                    viu.hidden = false;
                    C.diu(viu, ID + '.isi.viu', { g: String(g).replace('.', ','), m: C.coma(s) });
                }
            }
            var ll = C.llisca(ctx.panell, {
                id: 'gir',
                nom: C.text(ID + '.isi.gir'),
                min: 0,
                max: 30,
                pas: 0.5,
                valor: 0,
                quan: function (g) {
                    if (Math.abs(g - 15) < 0.8) ll.posa((g = 15));
                    pinta(g);
                },
            });
            viu = C.el('p', 'viu', ctx.panell);
            pinta(0);
        },
    };
})(window);
