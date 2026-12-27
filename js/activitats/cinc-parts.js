/**
 * ============================================================================
 * PROJECTE: plecs (Step Quiz, vanilla JS)
 * FITXER: js/activitats/cinc-parts.js
 * ROL: «Cinc parts iguals, gairebé a ull» (mètode de Fujimoto): cada plec
 *      parteix l'error per la meitat.
 * ARQUITECTURA: window.Activitats['cinc-parts'] = { ordre, caixa(pas), mini(L) i una
 *      funció per pas: plega, mou, rao, isi. Cada una rep ctx = { L (llenç),
 *      panell, diu(clau, valors), C (Comu), fet() }.
 * DEPENDÈNCIES: Plec, Llenc, Comu, Textos, Tira
 * ============================================================================
 */
(function (arrel) {
    'use strict';
    var P = arrel.Plec,
        F = arrel.Tira,
        C = arrel.Comu,
        ID = 'cinc-parts',
        X0 = 0.6,
        LL = 19, // la llargada de la tira al dibuix
        Y0 = 1.8,
        Y1 = 4.4;

    function px(t) {
        return X0 + LL * t;
    }
    function rect(a, b) {
        return [
            [px(a), Y0],
            [px(b), Y0],
            [px(b), Y1],
            [px(a), Y1],
        ];
    }
    /** La tira amb la banda c plegada un angle: el plec és a la posició t. */
    function tira(L, t, c, angle) {
        if (!angle) return L.pol(rect(0, 1), 'cara');
        var r = { n: c === 'D' ? [-1, 0] : [1, 0], d: c === 'D' ? -px(t) : px(t) },
            mou = c === 'D' ? rect(t, 1) : rect(0, t);
        L.pol(rect(0, 1), 'rastre');
        L.pol(c === 'D' ? rect(0, t) : rect(t, 1), 'cara');
        return L.pol(
            mou.map(function (q) {
                return P.gira(q, r, angle);
            }),
            angle > Math.PI / 2 ? 'revers' : 'cara'
        );
    }
    function marca(L, t, n, classe, dx) {
        L.lin([px(t), Y0], [px(t), Y1 + 0.7], 'marca-tira ' + (classe || ''));
        if (n) L.txt([px(t) + (dx || 0), Y1 + 1.15], String(n), { classe: classe });
    }
    /** Un arc d'una marca a la següent, amb el número del plec. */
    function salt(L, a, b, n, dalt) {
        var x0 = px(a),
            x1 = px(b),
            y = Y1 + 0.9,
            h = 1.2 + Math.abs(x1 - x0) * 0.22 + (dalt ? 0.7 : 0),
            p = [];
        for (var i = 0; i <= 16; i++) {
            var k = i / 16;
            p.push([x0 + k * (x1 - x0), y + 4 * h * k * (1 - k)]);
        }
        L.trenc(p, 'salt');
        if (n) L.txt([(x0 + x1) / 2, y + h + 0.3], String(n), { classe: 'num' });
    }
    function exactes(L, n) {
        for (var i = 1; i < n; i++) {
            L.lin([px(i / n), Y0 - 0.35], [px(i / n), Y1], 'exacte');
            if (n < 10) L.txt([px(i / n), Y0 - 1.3], i + '/' + n);
        }
    }

    arrel.Activitats[ID] = {
        ordre: 5,
        caixa: function (pas) {
            return [0, 0, 20.2, pas === 'isi' ? 11.2 : pas === 'rao' ? 8.8 : pas === 'mini' ? 9.4 : 7.2];
        },
        mini: function (L) {
            tira(L);
            var x = 0.25;
            F.volta(5).forEach(function (s, i) {
                var y = F.plec(x, s.c);
                salt(L, x, y, 0, i % 2);
                marca(L, x);
                x = y;
            });
            marca(L, x);
        },

        plega: function (ctx) {
            var L = ctx.L,
                x = [0.24];
            F.volta(5).forEach(function (s) {
                x.push(F.plec(x[x.length - 1], s.c));
            });
            function pinta(k) {
                var v = F.volta(5),
                    i = Math.min(3, Math.floor(k * 4)),
                    s = k >= 1 ? 1 : k * 4 - i;
                L.neteja();
                tira(L, x[i + 1], v[i].c, Math.PI * Math.sin(Math.PI * s));
                for (var j = 0; j <= i + (s === 1 ? 1 : 0); j++)
                    if (Math.sin(Math.PI * s) < 0.05 || j < i + 1) marca(L, x[j], j + 1);
            }
            pinta(0);
            return { anima: pinta, ms: 5200 };
        },

        mou: function (ctx) {
            var L = ctx.L,
                x = [], // les marques, en ordre
                j = 1,
                vistos = false,
                ocupat = false,
                botons = C.el('div', 'accions', ctx.panell),
                e,
                d,
                ensenya;
            function pinta(t, c, angle) {
                L.neteja();
                tira(L, t, c, angle);
                if (vistos) exactes(L, 5);
                x.forEach(function (m, i) {
                    marca(L, m, i + 1, i === x.length - 1 ? 'ultima' : '', i % 4 ? 0 : separa(i));
                });
                L.situa();
            }
            /** La marca 5 cau a tocar de la marca 1: els números se separen perquè es llegeixin. */
            function separa(i) {
                var d = x.length > 4 ? x[4] - x[0] : 1;
                return Math.abs(d) > 0.035 ? 0 : d > 0 === i > 0 ? 0.45 : -0.45;
            }
            function parts(k) {
                return k === 1 ? C.text(ID + '.mou.u') : C.text(ID + '.mou.uns', { k: k });
            }
            function estat() {
                var n = x.length;
                e.disabled = d.disabled = !n || ocupat || n > 4;
                ensenya.hidden = n < 5 || vistos;
                if (!n) ctx.diu('mou.inici');
                else if (n < 5) ctx.diu('mou.tria', { e: parts(j), d: parts(5 - j) });
                else if (!vistos) ctx.diu('mou.volta');
            }
            function plega(c) {
                var k = c === 'E' ? j : 5 - j;
                if (k % 2) return ctx.diu('mou.no', { k: parts(k) });
                var t = F.plec(x[x.length - 1], c);
                ocupat = true;
                estat();
                L.anima(
                    900,
                    function (s) {
                        pinta(t, c, Math.PI * Math.sin(Math.PI * s));
                    },
                    function () {
                        x.push(t);
                        j = F.seguent(j, 5);
                        ocupat = false;
                        pinta();
                        estat();
                    }
                );
            }
            e = C.boto(botons, C.text(ID + '.mou.esquerra'), function () {
                plega('E');
            });
            d = C.boto(botons, C.text(ID + '.mou.dreta'), function () {
                plega('D');
            });
            ensenya = C.boto(botons, C.text(ID + '.mou.ensenya'), function () {
                vistos = true;
                pinta();
                estat();
                ctx.fet('mou.fet');
            });
            C.boto(botons, C.text('web.torna'), function () {
                if (ocupat) return;
                x = [];
                j = 1;
                vistos = false;
                pinta();
                estat();
            });
            // La primera marca es posa tocant la tira, i es pot moure mentre no s'hagi plegat
            function posa(q) {
                if (x.length > 1 || ocupat) return;
                x = [Math.max(0.08, Math.min(0.42, (q[0] - X0) / LL))];
                pinta();
                estat();
            }
            L.toca(function (q) {
                if (q[1] > Y0 - 1.2 && q[1] < Y1 + 1.6) posa(q);
            });
            L.agafador({
                nom: 'Primera marca. Mou-la amb les fletxes.',
                petit: true,
                pas: 0.2,
                on: function () {
                    return [px(x.length ? x[0] : 0.5), Y0 - 0.1];
                },
                amaga: function () {
                    return x.length > 1;
                },
                mou: posa,
            });
            pinta();
            estat();
        },

        rao: function (ctx) {
            var L = ctx.L;
            return function (k, tot) {
                var bo = 0.2,
                    x = 0.275,
                    y = F.plec(x, 'D'),
                    f = Y1 + 3.6;
                L.neteja();
                tira(L);
                L.lin([px(bo), Y0], [px(bo), f], 'exacte');
                marca(L, x, '', 'ultima');
                L.txt([px(bo) - 0.3, f - 0.9], '1/5', { a: 'end' });
                L.lin([px(bo), f - 0.6], [px(x), f - 0.6], 'error');
                L.lin([px(x), Y1 + 0.7], [px(x), f], 'exacte');
                L.txt([px(x) + 0.35, f - 0.9], tot ? 'e' : 'error', { a: 'start' });
                if (k + tot) {
                    L.lin([px(0.6), Y0], [px(0.6), f], 'exacte');
                    marca(L, y, '', 'ultima');
                    L.lin([px(y), Y1 + 0.7], [px(y), f], 'exacte');
                    L.lin([px(0.6), f - 0.6], [px(y), f - 0.6], 'error');
                    L.txt([px(0.6) - 0.3, f - 0.9], '3/5', { a: 'end' });
                    L.txt([px(y) + 0.35, f - 0.9], tot ? 'e/2' : k > 1 ? 'la meitat' : '', { a: 'start' });
                }
            };
        },

        isi: function (ctx) {
            var L = ctx.L,
                grup = C.el('div', 'aposta', ctx.panell),
                viu = C.el('p', 'viu', ctx.panell),
                bin = C.el('p', 'regla', ctx.panell);
            grup.setAttribute('role', 'group');
            grup.setAttribute('aria-label', C.text(ID + '.isi.parts'));
            function tria(n) {
                var v = F.volta(n),
                    x = 1 / n;
                L.neteja();
                tira(L);
                exactes(L, n);
                v.forEach(function (s, i) {
                    var y = F.plec(x, s.c);
                    salt(L, x, y, n < 10 ? i + 1 : 0, i % 2);
                    x = y;
                });
                for (var i = 1; i < n; i++)
                    if (
                        v.some(function (s) {
                            return s.j === i;
                        })
                    )
                        marca(L, i / n);
                Array.prototype.forEach.call(grup.children, function (b) {
                    b.setAttribute('aria-pressed', String(b.textContent === String(n)));
                });
                C.diu(viu, ID + '.isi.viu', {
                    n: n,
                    k: v.length,
                    d: String(Math.pow(2, v.length)).replace(/\B(?=(\d{3})+$)/g, '.'),
                });
                C.diu(bin, ID + '.isi.binari', { n: n, b: F.periode(n) });
            }
            [3, 5, 7, 9, 11, 13].forEach(function (n) {
                C.boto(grup, String(n), function () {
                    tria(n);
                    ctx.nota();
                });
            });
            ctx.diu('isi.intro');
            tria(5);
        },
    };
})(window);
