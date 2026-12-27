/**
 * ============================================================================
 * PROJECTE: plecs (Step Quiz, vanilla JS)
 * FITXER: js/motor/conica.js
 * ROL: Les corbes que envolten els plecs quan un punt Q recorre una recta o una
 *      circumferència i cada plec el porta fins a un punt fix F.
 * ARQUITECTURA: Pur, sense DOM. Script clàssic amb exportació dual.
 *   El plec és la mediatriu del segment FQ. Toca la corba al punt T del plec que
 *   és a la perpendicular a la recta (o al radi OQ) pel punt Q: allà TF = TQ.
 *     · Q a la recta y = 0: paràbola de focus F.
 *     · Q a la circumferència de centre O i radi R: focus O i F. Si F és a dins,
 *       TO + TF = R (el·lipse); si és a fora, |TO − TF| = R (hipèrbola).
 * DEPENDÈNCIES: cap
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    var api = fabrica();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.Conica = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    /** El punt de contacte quan Q = (q, 0). És la paràbola y(x) de focus F i directriu y = 0. */
    function contacte(F, q) {
        return [q, ((q - F[0]) * (q - F[0]) + F[1] * F[1]) / (2 * F[1])];
    }

    /** El punt de contacte quan Q és a l'angle g (radians) de la circumferència. null si el plec és una asímptota. */
    function contacteCercle(O, R, F, g) {
        var u = [Math.cos(g), Math.sin(g)],
            f = [F[0] - O[0], F[1] - O[1]],
            den = 2 * (R - u[0] * f[0] - u[1] * f[1]);
        if (Math.abs(den) < 1e-9) return null;
        var t = (R * R - f[0] * f[0] - f[1] * f[1]) / den;
        return [O[0] + t * u[0], O[1] + t * u[1]];
    }

    /** On és F respecte de la circumferència: 'centre' | 'dins' | 'sobre' | 'fora'. */
    function lloc(O, R, F) {
        var d = Math.hypot(F[0] - O[0], F[1] - O[1]);
        return d < 1e-9 ? 'centre' : Math.abs(d - R) < 1e-9 ? 'sobre' : d < R ? 'dins' : 'fora';
    }

    /** La corba, a trossos (una branca de la hipèrbola per tros), fins a la distància max del centre. */
    function corba(O, R, F, max) {
        var on = lloc(O, R, F),
            trossos = [],
            ara = null,
            n = 720;
        if (on === 'sobre') return trossos;
        // La hipèrbola es comença a recórrer per una asímptota: així cada branca surt sencera
        var d = Math.hypot(F[0] - O[0], F[1] - O[1]),
            g0 = Math.atan2(F[1] - O[1], F[0] - O[0]) + (on === 'fora' ? Math.acos(R / d) : 0),
            abans = 0;
        for (var i = 0; i <= n; i++) {
            var g = g0 + (2 * Math.PI * i) / n,
                T = contacteCercle(O, R, F, g),
                t = T ? (T[0] - O[0]) * Math.cos(g) + (T[1] - O[1]) * Math.sin(g) : Infinity;
            if (!T || Math.abs(t) > max || t * abans < 0) ara = null;
            if (T && Math.abs(t) <= max) {
                if (!ara) trossos.push((ara = []));
                ara.push(T);
                abans = t;
            }
        }
        return trossos.filter(function (x) {
            return x.length > 1;
        });
    }

    return { contacte: contacte, contacteCercle: contacteCercle, lloc: lloc, corba: corba };
});
