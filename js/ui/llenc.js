/**
 * ============================================================================
 * PROJECTE: plecs (Step Quiz, vanilla JS)
 * FITXER: js/ui/llenc.js
 * ROL: Llenç: el dibuix SVG de cada pas. Dibuixa papers plegats, línies, punts i
 *      mides, i deixa agafar punts amb el dit, el ratolí o el teclat.
 * ARQUITECTURA: Llenc.munta(svg, [x0, y0, x1, y1]) amb la y cap amunt. Tres
 *      capes: model (dibuix), lletres i mans (els agafadors, que neteja() no
 *      esborra). Només classes i atributs de SVG (la CSP no deixa posar style).
 *   EL GEST S'ESCOLTA A TOT L'SVG, no a l'agafador: Chrome no fa cas de
 *   «touch-action» als elements de dins d'un SVG, i el mòbil desplaçaria la
 *   pàgina (error trobat pel David en un Pixel, 27/12/2026; ho prova tests/navegador.py).
 *   El dit pot caure a prop del punt: es manté la distància que hi havia en
 *   tocar, i així el dit no el tapa.
 * DEPENDÈNCIES: js/motor/plec.js
 * ============================================================================
 */
(function (arrel) {
    'use strict';
    var Plec = arrel.Plec,
        ABAST = 54; // px: fins a quina distància del punt es pot agafar

    function munta(svg, caixa) {
        var quiet = arrel.matchMedia && arrel.matchMedia('(prefers-reduced-motion: reduce)').matches,
            ample = caixa[2] - caixa[0],
            agafadors = [],
            agafat = null,
            anima = 0;
        svg.setAttribute('viewBox', [caixa[0], -caixa[3], ample, caixa[3] - caixa[1]].join(' '));

        function el(nom, atributs, pare) {
            var e = document.createElementNS(svg.namespaceURI, nom);
            for (var k in atributs) if (atributs[k] !== undefined) e.setAttribute(k, atributs[k]);
            pare.appendChild(e);
            return e;
        }
        var model = el('g', { transform: 'scale(1,-1)' }, svg),
            lletres = el('g', {}, svg),
            mans = el('g', { transform: 'scale(1,-1)' }, svg);
        function f(v) {
            return Math.round(v * 1e4) / 1e4;
        }
        function punts(p) {
            return p
                .map(function (q) {
                    return f(q[0]) + ',' + f(q[1]);
                })
                .join(' ');
        }

        var L = {
            svg: svg,
            model: model,
            neteja: function () {
                model.textContent = '';
                lletres.textContent = '';
            },
            grup: function (classe) {
                return el('g', { class: classe }, model);
            },
            pol: function (p, classe, pare) {
                return el('polygon', { points: punts(p), class: classe }, pare || model);
            },
            trenc: function (p, classe, pare) {
                return el('polyline', { points: punts(p), class: classe }, pare || model);
            },
            lin: function (a, b, classe, pare) {
                return el('line', { x1: f(a[0]), y1: f(a[1]), x2: f(b[0]), y2: f(b[1]), class: classe }, pare || model);
            },
            cercle: function (c, r, classe, pare) {
                return el('circle', { cx: f(c[0]), cy: f(c[1]), r: r, class: classe }, pare || model);
            },
            /** Arc de centre c i radi r, dels graus g0 als graus g1 (en qualsevol sentit). */
            arc: function (c, r, g0, g1, classe, pare) {
                return el('path', { d: 'M' + L.cami(c, r, g0, g1), class: classe }, pare || model);
            },
            cami: function (c, r, g0, g1) {
                var n = Math.max(2, Math.ceil(Math.abs(g1 - g0) / 4)),
                    p = [];
                for (var i = 0; i <= n; i++) p.push(L.polar(c, r, g0 + ((g1 - g0) * i) / n));
                return punts(p).replace(/ /g, 'L');
            },
            sector: function (c, r, g0, g1, classe, pare) {
                return el(
                    'path',
                    { d: 'M' + punts([c]) + 'L' + L.cami(c, r, g0, g1) + 'Z', class: classe },
                    pare || model
                );
            },
            polar: function (c, r, g) {
                var a = (g * Math.PI) / 180;
                return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
            },
            /** op: { a: 'start'|'middle'|'end', dins (sobre el paper), nom (lletra d'un punt), gir, classe } */
            txt: function (p, text, op) {
                op = op || {};
                var t = el(
                    'text',
                    {
                        'x': f(p[0]),
                        'y': f(-p[1]),
                        'text-anchor': op.a || 'middle',
                        'class':
                            (op.nom ? 'nom' : 'mida') + (op.dins ? ' dins' : '') + (op.classe ? ' ' + op.classe : ''),
                        'transform': op.gir ? 'rotate(' + op.gir + ' ' + f(p[0]) + ' ' + f(-p[1]) + ')' : undefined,
                    },
                    lletres
                );
                t.textContent = text;
                return t;
            },
            /** Marca d'angle recte al punt p, amb els costats en les direccions u i v. */
            recte: function (p, u, v, m) {
                m = m || 0.75;
                var s = function (a, b) {
                    return [p[0] + m * (a * u[0] + b * v[0]), p[1] + m * (a * u[1] + b * v[1])];
                };
                L.trenc([s(1, 0), s(1, 1), s(0, 1)], 'angle');
            },
            /** El full amb un plec que porta A a P. angle: de 0 (pla) a π (plegat, per defecte). */
            paper: function (full, A, P, angle) {
                var p = P && Plec.plega(full, A, P),
                    t = angle === undefined ? Math.PI : angle;
                L.pol(full, 'rastre');
                if (!p) {
                    L.pol(full, 'cara');
                    return null;
                }
                var s = p.mou.map(function (q) {
                    return Plec.gira(q, p.recta, t);
                });
                L.pol(p.queda, 'cara');
                if (t > Math.PI / 2) L.pol(s, 'ombra').setAttribute('transform', 'translate(0.14,-0.16)');
                L.pol(s, t > Math.PI / 2 ? 'revers' : 'cara');
                p.solapa = s;
                return p;
            },
            /** Crida pas(k) amb k de 0 a 1 durant ms mil·lisegons, i després fi(). */
            anima: function (ms, pas, fi) {
                cancelAnimationFrame(anima);
                var inici = 0;
                if (quiet) {
                    pas(1);
                    if (fi) fi();
                    return;
                }
                anima = requestAnimationFrame(function volta(ara) {
                    if (!svg.isConnected) return;
                    inici = inici || ara;
                    var k = Math.min(1, (ara - inici) / ms);
                    pas(k * k * (3 - 2 * k));
                    if (k < 1) anima = requestAnimationFrame(volta);
                    else if (fi) fi();
                });
            },
            atura: function () {
                cancelAnimationFrame(anima);
            },
            /** Un punt que es pot agafar. op: { nom, lletra, on(), mou(q), deixa(), lloc() → [dx, dy, dins], pas } */
            agafador: function (op) {
                var g = el('g', { 'class': 'manec', 'tabindex': '0', 'role': 'button', 'aria-label': op.nom }, mans),
                    a = { op: op, g: g };
                el('circle', { class: 'halo', r: op.petit ? 0.7 : 0.95 }, g);
                el('circle', { class: 'nucli', r: op.petit ? 0.4 : 0.5 }, g);
                if (op.lletra)
                    a.text = el('text', { 'class': 'nom', 'text-anchor': 'middle', 'transform': 'scale(1,-1)' }, g);
                if (a.text) a.text.textContent = op.lletra;
                g.addEventListener('keydown', function (e) {
                    var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key],
                        p = op.on(),
                        k = (op.pas || 0.5) * (e.shiftKey ? 0.2 : 1);
                    if (d) {
                        L.atura();
                        op.mou([p[0] + k * d[0], p[1] + k * d[1]], d);
                    } else if ((e.key === 'Enter' || e.key === ' ') && op.deixa) op.deixa();
                    else return;
                    e.preventDefault();
                });
                agafadors.push(a);
                svg.classList.add('amb-gest');
                L.situa();
                return a;
            },
            /** Posa cada agafador al seu lloc. Es crida després de dibuixar. */
            situa: function () {
                agafadors.forEach(function (a) {
                    var p = a.op.on();
                    a.g.setAttribute('transform', 'translate(' + f(p[0]) + ',' + f(p[1]) + ')');
                    a.g.classList.toggle('amagat', !!(a.op.amaga && a.op.amaga()));
                    if (a.text) {
                        var d = a.op.lloc ? a.op.lloc() : [0, 1.25];
                        a.text.setAttribute('x', d[0]);
                        a.text.setAttribute('y', -d[1] + (d[1] <= 0 ? 0.4 : 0));
                        a.text.setAttribute('class', 'nom' + (d[2] ? ' dins' : ''));
                    }
                });
            },
            /** Tocar un punt qualsevol del dibuix. També compta si el toc cau a prop d'un agafador i no l'arrossega. */
            toca: function (quan) {
                svg.classList.add('amb-gest');
                svg.addEventListener('pointerup', function (e) {
                    if (!e.button && !(agafat && agafat.mogut)) quan(aModel(e));
                });
            },
        };

        function aModel(e) {
            var q = svg.createSVGPoint();
            q.x = e.clientX;
            q.y = e.clientY;
            q = q.matrixTransform(model.getScreenCTM().inverse());
            return [q.x, q.y];
        }
        svg.addEventListener('pointerdown', function (e) {
            if (agafat || e.button) return;
            var q = aModel(e),
                millor = null,
                m = (ABAST * ample) / svg.getBoundingClientRect().width;
            agafadors.forEach(function (a) {
                if (a.op.amaga && a.op.amaga()) return;
                var p = a.op.on(),
                    d = Math.hypot(q[0] - p[0], q[1] - p[1]);
                if (d <= m) {
                    m = d;
                    millor = {
                        a: a,
                        id: e.pointerId,
                        dx: p[0] - q[0],
                        dy: p[1] - q[1],
                        x: e.clientX,
                        y: e.clientY,
                        mogut: false,
                    };
                }
            });
            if (!millor) return;
            L.atura();
            agafat = millor;
            svg.setPointerCapture(e.pointerId);
            agafat.a.g.classList.add('arrossegant');
            agafat.a.g.focus({ preventScroll: true });
            e.preventDefault();
        });
        svg.addEventListener('pointermove', function (e) {
            if (!agafat || e.pointerId !== agafat.id) return;
            // Un dit mai no està quiet del tot: fins a 4 px encara és un toc, no un arrossegament
            if (!agafat.mogut && Math.hypot(e.clientX - agafat.x, e.clientY - agafat.y) < 4) return;
            agafat.mogut = true;
            var q = aModel(e);
            agafat.a.op.mou([q[0] + agafat.dx, q[1] + agafat.dy]);
        });
        function deixa(e) {
            if (!agafat || e.pointerId !== agafat.id) return;
            var a = agafat.a;
            // Es deixa anar després del «pointerup» de toca(), perquè no compti com un toc
            setTimeout(function () {
                agafat = null;
            }, 0);
            a.g.classList.remove('arrossegant');
            if (a.op.deixa && agafat.mogut) a.op.deixa();
        }
        svg.addEventListener('pointerup', deixa);
        svg.addEventListener('pointercancel', deixa);
        // Segona defensa, per a navegadors i aplicacions que no miren «touch-action»
        ['touchstart', 'touchmove'].forEach(function (nom) {
            svg.addEventListener(
                nom,
                function (e) {
                    if (agafat && e.cancelable) e.preventDefault();
                },
                { passive: false }
            );
        });
        return L;
    }

    arrel.Llenc = { munta: munta };
})(window);
