/**
 * ============================================================================
 * PROJECTE: plecs (Step Quiz, vanilla JS)
 * FITXER: js/motor/abe.js
 * ROL: El plec que porta dos punts sobre dues rectes a la vegada. Amb regle i
 *      compàs no es pot fer: divideix un angle en tres parts iguals (Abe) i
 *      troba arrels cúbiques (Beloch).
 * ARQUITECTURA: Pur, sense DOM. Script clàssic amb exportació dual. L'alumne fa
 *      lliscar el primer punt per la primera recta; aquí es calcula on cau el segon.
 * DEPENDÈNCIES: js/motor/plec.js
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    if (typeof module === 'object' && module.exports) module.exports = fabrica(require('./plec.js'));
    else arrel.Abe = fabrica(arrel.Plec);
})(typeof self !== 'undefined' ? self : this, function (Plec) {
    'use strict';

    /**
     * Angle amb el vèrtex O = (0, 0) i un costat a la vora de baix. A la vora
     * esquerra, B = (0, h) i A = (0, 2h). El plec porta O a P = (x, h).
     *   P, M, N: on van a parar O, B i A.   angle: els graus de la recta ON.
     * Sempre és el triple de l'angle de la recta OP, i OM és a dos terços.
     */
    function triseca(h, x) {
        var r = Plec.mediatriu([0, 0], [x, h]),
            N = Plec.reflecteix([0, 2 * h], r);
        return {
            recta: r,
            P: [x, h],
            M: Plec.reflecteix([0, h], r),
            N: N,
            angle: (Math.atan2(N[1], N[0]) * 180) / Math.PI,
        };
    }
    /** On ha de ser P perquè el punt A caigui sobre el costat d'un angle de g graus. */
    function lloc(h, g) {
        return h / Math.tan((g * Math.PI) / 540);
    }

    /**
     * Dues rectes perpendiculars que es tallen a O = (0, 0). A = (0, 1), B = (k, 0).
     * El plec porta A a la recta y = −1, al punt (−2t, −1). Si també porta B a la
     * recta x = −k, llavors t³ = k.   X, Y: on talla el plec les dues rectes de O.
     */
    function arrel(k, t) {
        var A2 = [-2 * t, -1],
            r = Plec.mediatriu([0, 1], A2);
        return { recta: r, A: A2, B: Plec.reflecteix([k, 0], r), X: [-t, 0], Y: [0, -t * t] };
    }

    return { triseca: triseca, lloc: lloc, arrel: arrel };
});
