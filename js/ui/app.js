/**
 * ============================================================================
 * PROJECTE: plecs (Step Quiz, vanilla JS)
 * FITXER: js/ui/app.js
 * ROL: Decideix quina pantalla toca segons l'adreça i la munta: la portada o
 *      un dels quatre passos d'una activitat.
 * ARQUITECTURA: Una sola pàgina. Adreces (enllaços de debò, també obrint el
 *      fitxer amb doble clic):
 *        #punt-mitja        el primer pas (Plega) d'una activitat
 *        #punt-mitja-mou    un altre pas: -mou, -rao, -isi
 *      Amb ?frases=1 (revisió de textos, js/frases-web.js): «Plega» i «Per què?»
 *      es revisen al seu lloc, i a sota de «Mou» i «I si…?» surten tots els seus
 *      textos, també els que només es veuen en alguns casos, amb el moment en què
 *      surten (js/ui/contextos.js). Títol i entradeta es revisen a la portada.
 * DEPENDÈNCIES: Textos, Contextos, Comu, Llenc, Activitats
 * ============================================================================
 */
(function () {
    'use strict';
    var T = window.Textos,
        C = window.Comu,
        ACT = window.Activitats,
        PASSOS = ['plega', 'mou', 'rao', 'isi'],
        FRASES = new URLSearchParams(location.search).get('frases') === '1',
        principal = document.getElementById('principal'),
        ids = Object.keys(ACT).sort(function (a, b) {
            return ACT[a].ordre - ACT[b].ordre;
        });

    function adreca() {
        var h = location.hash.slice(1),
            r = null;
        ids.forEach(function (id) {
            if (h === id) r = { id: id, pas: 'plega' };
            PASSOS.forEach(function (p) {
                if (h === id + '-' + p) r = { id: id, pas: p };
            });
        });
        return r;
    }
    function enllac(pare, text, desti, classe) {
        var a = C.el('a', classe, pare, text);
        a.href = desti;
        return a;
    }
    function dibuix(pare, caixa, classe, nom) {
        var plantilla = document.getElementById('plantilla-svg'),
            svg = plantilla.content.firstElementChild.cloneNode(false);
        svg.setAttribute('class', classe);
        if (nom) svg.setAttribute('aria-label', nom);
        else svg.setAttribute('aria-hidden', 'true');
        pare.appendChild(svg);
        return window.Llenc.munta(svg, caixa);
    }

    // ── Portada ────────────────────────────────────────────────────────────
    function portada() {
        document.title = 'Plecs · Step Quiz';
        var cap = C.el('header', 'capcalera', principal);
        C.el('h1', '', cap, 'Plecs');
        C.paragraf(cap, 'web.lema', 'lema');
        C.paragraf(cap, 'web.intro', 'intro');
        var llista = C.el('ul', 'targetes', principal),
            fets = C.fets();
        ids.forEach(function (id) {
            var t = enllac(C.el('li', '', llista), '', '#' + id, 'targeta');
            ACT[id].mini(dibuix(t, ACT[id].caixa('mini'), 'full mini'));
            var peu = C.el('div', 'targeta-text', t);
            C.diu(C.el('h2', '', peu), id + '.titol');
            C.paragraf(peu, id + '.crida');
            var m = C.el('p', 'curs', peu);
            C.diu(C.el('span', '', m), id + '.curs');
            if (fets[id] && fets[id].mou) C.el('span', 'feta', m, T.web.feta);
        });
        if (FRASES) tots('web', '');
    }

    // ── Una activitat ──────────────────────────────────────────────────────
    function activitat(id, pas) {
        var a = ACT[id];
        document.title = C.text(id + '.titol') + ' · Plecs';
        enllac(C.el('nav', 'molla', principal), '← ' + T.web.totes, '#');
        var cap = C.el('header', 'capcalera', principal);
        if (FRASES) senseFrases(cap); // el títol i l'entradeta es revisen a la portada
        var h = C.diu(C.el('h1', '', cap), id + '.titol');
        h.tabIndex = -1;
        C.paragraf(cap, id + '.crida', 'crida');
        var nav = C.el('nav', 'passos', principal);
        nav.setAttribute('aria-label', C.text(id + '.titol'));
        PASSOS.forEach(function (p) {
            var e = enllac(nav, T.web.passos[p], '#' + id + (p === 'plega' ? '' : '-' + p));
            if (p === pas) e.setAttribute('aria-current', 'step');
        });
        var cos = C.el('div', 'cos', principal),
            zona = C.el('section', 'zona-full', cos),
            panell = C.el('section', 'zona-panell', cos),
            seguent = PASSOS[PASSOS.indexOf(pas) + 1];
        zona.setAttribute('aria-label', T.web.passos[pas]);
        if (FRASES && (pas === 'mou' || pas === 'isi')) senseFrases(panell);
        var missatge = C.el('p', 'missatge', C.el('div', 'lloc-missatge', panell));
        missatge.setAttribute('aria-live', 'polite');
        var lliure = C.el('div', 'panell', panell),
            ctx = {
                L: dibuix(zona, a.caixa(pas), 'full', C.text(id + '.titol')),
                C: C,
                panell: lliure,
                missatge: missatge,
                diu: function (clau, valors) {
                    missatge.classList.remove('fet');
                    C.diu(missatge, id + '.' + clau, valors);
                },
                fet: function (clau, valors) {
                    missatge.classList.add('fet');
                    C.diu(missatge, id + '.' + clau, valors);
                    C.desaFet(id, pas);
                },
                nota: function () {
                    C.desaFet(id, pas);
                },
            };

        if (pas === 'plega') {
            missatge.parentNode.remove();
            var ol = C.el('ol', 'instruccions');
            panell.insertBefore(ol, lliure);
            ['p1', 'p2', 'p3', 'p4'].forEach(function (p) {
                C.diu(C.el('li', '', ol), id + '.plega.' + p);
            });
            var r = a.plega(ctx);
            if (r) {
                var b = C.boto(lliure, T.web.anima, function () {
                    b.disabled = true;
                    ctx.L.anima(r.ms || 1600, r.anima, function () {
                        b.disabled = false;
                    });
                });
            }
        } else if (pas === 'rao') raons(id, a, ctx);
        else a[pas](ctx);

        enllac(
            C.el('div', 'accions final', panell),
            pas === 'plega' ? T.web.plegat : seguent ? T.web.seguent : T.web.totes,
            seguent ? '#' + id + '-' + seguent : '#',
            'boto primari'
        );
        if (FRASES) tots(id, pas);
        return h;
    }

    /** Per què?: la pregunta, les pistes d'una en una i, quan s'han vist totes, la raó pas a pas. */
    function raons(id, a, ctx) {
        var r = T[id].rao,
            pistes = 0,
            passos = 0,
            mostra = a.rao(ctx),
            llista = C.el('div', 'raons', ctx.panell),
            accions = C.el('div', 'accions', ctx.panell),
            pista = C.boto(accions, T.web.pista, function () {
                bloc(id + '.rao.pistes.' + pistes, 'pista');
                pistes++;
                actualitza();
            }),
            rao = C.boto(accions, T.web.ensenya, function () {
                r.passos.forEach(function (x, i) {
                    bloc(id + '.rao.passos.' + i, 'raonament');
                });
                passos = r.passos.length;
                C.desaFet(id, 'rao');
                if (a.enllac) {
                    var base = document.getElementById('compas');
                    var e = enllac(
                        C.el('p', 'nota', ctx.panell),
                        T.web[a.textEnllac || 'enllac'],
                        base.href + a.enllac
                    );
                    e.target = '_blank';
                    e.rel = 'noopener';
                }
                actualitza();
            });
        ctx.diu('rao.pregunta');
        ctx.missatge.classList.add('pregunta');
        function bloc(clau, classe) {
            C.paragraf(llista, clau, classe);
        }
        if (FRASES) {
            r.pistes.forEach(function (x, i) {
                bloc(id + '.rao.pistes.' + i, 'pista');
            });
            pistes = r.pistes.length;
        }
        function actualitza() {
            pista.hidden = pistes >= r.pistes.length || passos > 0;
            pista.textContent = pistes ? T.web.altrapista : T.web.pista;
            rao.hidden = pistes < r.pistes.length || passos > 0;
            mostra(pistes, passos);
        }
        actualitza();
        if (FRASES) rao.click();
    }

    // ── ?frases=1: els textos que ara no es veuen, amb el moment en què surten ─
    function senseFrases(e) {
        e.setAttribute('data-sense-frases', '');
    }
    function tots(id, pas) {
        var vistos = {},
            s = C.el('section', 'tots', principal);
        Array.prototype.forEach.call(principal.querySelectorAll('[data-frase]'), function (e) {
            if (!e.closest('[data-sense-frases]')) vistos[e.dataset.frase.replace(/\.\d+$/, '')] = true;
        });
        (function volta(x, clau) {
            if (typeof x !== 'string' && !(Array.isArray(x) && typeof x[0] === 'string'))
                return Object.keys(x).forEach(function (k) {
                    volta(x[k], clau ? clau + '.' + k : k);
                });
            if (vistos[id + '.' + clau]) return;
            senseFrases(C.el('p', 'context', s, window.Contextos[id][clau] || ''));
            C.paragraf(s, id + '.' + clau);
        })(pas ? T[id][pas] : T[id], pas);
        if (!s.firstChild) s.remove();
    }

    function pinta(inici) {
        var on = adreca();
        principal.textContent = '';
        principal.className = on ? 'activitat' : 'portada';
        principal.dataset.pas = on ? on.pas : '';
        var h = on ? activitat(on.id, on.pas) : portada();
        if (!inici) {
            window.scrollTo(0, 0);
            if (h) h.focus({ preventScroll: true });
        }
    }
    window.addEventListener('hashchange', function () {
        pinta(false);
    });
    pinta(true);
})();
