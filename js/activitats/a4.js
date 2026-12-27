/**
 * ============================================================================
 * PROJECTE: plecs (Step Quiz, vanilla JS)
 * FITXER: js/activitats/a4.js
 * ROL: «El secret del full A4»: la línia del plec i el costat llarg fan el
 *      mateix, i per què la proporció dels fulls és √2.
 * ARQUITECTURA: window.Activitats['a4'] = { ordre, caixa(pas), mini(L) i una
 *      funció per pas: plega, mou, rao, isi. Cada una rep ctx = { L (llenç),
 *      panell, diu(clau, valors), C (Comu), fet() }.
 * DEPENDÈNCIES: Plec, Llenc, Comu, Textos
 * ============================================================================
 */
(function (arrel) {
    'use strict';
    var P = arrel.Plec,
        C = arrel.Comu,
        CURT = 21, // cm
        R2 = Math.SQRT2,
        E = 0.45, // un centímetre del full, en unitats del dibuix
        ID = 'a4';

    function full(l) {
        return [
            [0, 0],
            [l * E, 0],
            [l * E, CURT * E],
            [0, CURT * E],
        ];
    }
    /** El full de llargada l amb el costat curt portat sobre el llarg. */
    function plegat(L, l, angle) {
        return L.paper(full(l), [0, CURT * E], [CURT * E, 0], angle);
    }
    function dos(v) {
        return C.coma(v, '', 2);
    }

    arrel.Activitats[ID] = {
        ordre: 4,
        caixa: function (pas) {
            return pas === 'isi'
                ? [-1, -1.2, 20.2, 11.4]
                : pas === 'mou'
                  ? [-1.6, -2.6, 19.6, 11.6]
                  : [-1.8, -2.2, 15.2, 10.6];
        },
        mini: function (L) {
            plegat(L, 29.7);
            L.lin([0, 0], [CURT * E, CURT * E], 'radi');
            L.lin([0, 0], [29.7 * E, 0], 'radi');
        },

        plega: function (ctx) {
            var L = ctx.L;
            function pinta(k) {
                L.neteja();
                if (k) plegat(L, 29.7, Math.PI * k);
                else L.pol(full(29.7), 'cara');
                if (k === 1) L.lin([0, 0], [CURT * E, CURT * E], 'radi');
                L.txt([(29.7 * E) / 2, -1.2], '29,7 cm');
                if (k < 0.5) L.txt([-0.6, (CURT * E) / 2], '21 cm', { gir: -90 });
            }
            pinta(0);
            return { anima: pinta };
        },

        mou: function (ctx) {
            var L = ctx.L,
                l = 24;
            function pinta() {
                var igual = l === 29.7,
                    fi = [CURT * E, CURT * E];
                L.neteja();
                plegat(L, l);
                L.arc([0, 0], CURT * E * R2, 45, 0, 'guia');
                L.lin([0, 0], fi, 'radi' + (igual ? ' be' : ''));
                L.lin([0, 0], [l * E, 0], 'radi' + (igual ? ' be' : ''));
                L.txt([(l * E) / 2, -1.3], C.coma(l));
                L.txt([3.9, 5], '≈ 29,7 cm', { gir: -45, dins: false });
                L.situa();
                if (igual) ctx.fet('mou.fet');
                else ctx.diu(l < 29.7 ? 'mou.curt' : 'mou.llarg', { l: C.coma(l) });
            }
            L.agafador({
                nom: 'Costat dret del full. Mou-lo amb les fletxes.',
                on: function () {
                    return [l * E, (CURT * E) / 2];
                },
                pas: 0.045 * 5,
                mou: function (n) {
                    l = Math.round(Math.max(CURT, Math.min(42, n[0] / E)) * 10) / 10;
                    if (Math.abs(l - 29.7) < 0.65) l = 29.7;
                    pinta();
                },
            });
            pinta();
            ctx.diu('mou.inici');
        },

        rao: function (ctx) {
            var L = ctx.L;
            return function (k, tot) {
                var s = CURT * E;
                L.neteja();
                plegat(L, 29.7);
                if (k + tot) L.pol(P.quadrat(s), 'quadrat');
                L.lin([0, 0], [s, s], 'radi');
                if (tot > 1) L.lin([0, 0], [29.7 * E, 0], 'radi');
                L.txt([s / 2, -1.3], tot > 1 ? '21 · √2 ≈ 29,7 cm' : k + tot ? '21 cm' : '');
                if (tot) L.txt([3.4, 5.4], '21 · √2', { gir: -45 });
            };
        },

        isi: function (ctx) {
            var L = ctx.L,
                viu,
                U = 9.4; // la llargada del costat curt al dibuix
            function pinta(r) {
                var igual = r === R2;
                L.neteja();
                // El full i, damunt, la seva meitat girada 90°: tenen la mateixa forma si les diagonals coincideixen
                L.pol(
                    [
                        [0, 0],
                        [U * r, 0],
                        [U * r, U],
                        [0, U],
                    ],
                    'cara'
                );
                L.lin([(U * r) / 2, 0], [(U * r) / 2, U], 'plec-marcat');
                L.pol(
                    [
                        [0, 0],
                        [U, 0],
                        [U, (U * r) / 2],
                        [0, (U * r) / 2],
                    ],
                    'meitat'
                );
                L.lin([0, 0], [U * r, U], 'radi' + (igual ? ' be' : ''));
                L.lin([0, 0], [U, (U * r) / 2], 'radi' + (igual ? ' be' : ' segon'));
                if (igual) {
                    ctx.fet('isi.fet');
                    viu.hidden = true;
                    if (!ctx.panell.querySelector('.regla')) C.paragraf(ctx.panell, ID + '.isi.regla', 'regla');
                } else {
                    ctx.diu('isi.intro');
                    viu.hidden = false;
                    C.diu(viu, ID + '.isi.viu', { r: dos(r), s: dos(2 / r) });
                }
            }
            var ll = C.llisca(ctx.panell, {
                id: 'proporcio',
                nom: C.text(ID + '.isi.proporcio'),
                min: 1,
                max: 2,
                pas: 0.01,
                valor: 1.7,
                quan: function (r) {
                    if (Math.abs(r - R2) < 0.018) r = R2;
                    pinta(r);
                },
            });
            viu = C.el('p', 'viu', ctx.panell);
            pinta(ll.valor());
        },
    };
})(window);
