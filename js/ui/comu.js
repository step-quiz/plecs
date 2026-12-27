/**
 * ============================================================================
 * PROJECTE: plecs (Step Quiz, vanilla JS)
 * FITXER: js/ui/comu.js
 * ROL: Peces petites que fan servir totes les activitats: escriure un text
 *      frase per frase, botons, apostes, controls lliscants, comptadors, i
 *      desar quines activitats s'han fet.
 * ARQUITECTURA: window.Comu. Un text es demana per la seva clau
 *      («punt-mitja.mou.inici»), que és el camí dins de js/ui/textos.js. Cada
 *      frase va en un <span data-frase="clau.n"> perquè ?frases=1 la trobi.
 *      Desat: localStorage «plecs:v1:fets» (sempre amb try/catch).
 * DEPENDÈNCIES: js/ui/textos.js
 * ============================================================================
 */
(function (arrel) {
    'use strict';
    var T = arrel.Textos,
        CLAU = 'plecs:v1:fets';

    function busca(clau) {
        return clau.split('.').reduce(function (o, k) {
            return o && o[k];
        }, T);
    }
    /**
     * Hi posa els valors, i evita que la línia es trenqui pel mig de «16 cm», «16 − x», «la recta r» o «V′(h)»
     * (aquí, amb un caràcter invisible: per això diu() en desa la font per a la revisió de frases).
     */
    function omple(s, valors) {
        return s
            .replace(/\{(\w+)\}/g, function (m, k) {
                return valors && k in valors ? valors[k] : m;
            })
            .replace(/≈ /g, '≈\u00a0')
            .replace(/([\d)²³]) (?=(cm|mm|%)(?![a-zà-ÿ]))/g, '$1\u00a0')
            .replace(/ ([·×−+:]) /g, '\u00a0$1\u00a0')
            .replace(/\)\u00a0·\u00a0\(/g, ')\u00a0· (')
            .replace(/(recta|punts?|vèrtexs?|altura|angle|centre|funció) ([A-Zrsh])(?![\wà-ÿ])/g, '$1\u00a0$2')
            .replace(/I si…/g, 'I\u00a0si…')
            .replace(/ a l’atzar/g, ' a\u00a0l’atzar')
            .replace(/(^|[\s(])([A-Za-z][²³]?) = /g, '$1$2\u00a0=\u00a0')
            .replace(/: (?=\d+°)/g, ':\u00a0')
            .replace(/′\(/g, '′\u2060(');
    }
    /** El text d'una clau, en una sola cadena. */
    function text(clau, valors) {
        var t = busca(clau);
        return omple(Array.isArray(t) ? t.join(' ') : t, valors);
    }
    function el(nom, classe, pare, contingut) {
        var e = document.createElement(nom);
        if (classe) e.className = classe;
        if (contingut !== undefined) e.textContent = contingut;
        if (pare) pare.appendChild(e);
        return e;
    }
    /** Escriu un text en un element, una frase per <span>. No el toca si ja hi és. */
    function diu(e, clau, valors) {
        var frases = busca(clau),
            tot = text(clau, valors),
            revisa = !e.closest('[data-sense-frases]');
        if (e.dataset.ara === clau && e.textContent === tot) return e;
        e.dataset.ara = clau;
        e.textContent = '';
        (Array.isArray(frases) ? frases : [frases]).forEach(function (f, i) {
            if (i) e.appendChild(document.createTextNode(' '));
            var s = el('span', '', e, omple(f, valors));
            if (!revisa) return;
            s.dataset.frase = Array.isArray(frases) ? clau + '.' + i : clau;
            if (/\{\w+\}|′\(/.test(f)) s.dataset.fraseFont = f;
        });
        return e;
    }
    function paragraf(pare, clau, classe, valors) {
        return diu(el('p', classe, pare), clau, valors);
    }
    function boto(pare, contingut, quan, classe) {
        var b = el('button', classe, pare, contingut);
        b.type = 'button';
        b.addEventListener('click', quan);
        return b;
    }

    /** Un nombre amb coma i punt als milers: «6 cm», «1.024 cm³», o «≈ 10,7 cm» si no és exacte amb aquests decimals. */
    function coma(v, unitat, decimals) {
        var d = Math.pow(10, decimals === undefined ? 1 : decimals),
            r = Math.round(v * d) / d,
            t = String(r).split('.');
        t[0] = t[0].replace(/\B(?=(\d{3})+$)/g, '.');
        return (Math.abs(r - v) < 1e-9 ? '' : '≈\u00a0') + t.join(',') + (unitat === undefined ? '\u00a0cm' : unitat);
    }

    /**
     * Una pregunta amb respostes per triar. opcions: [{ clau, be, diu }]. Amb una
     * resposta que no és bona diu per què i deixa continuar; amb la bona, acaba.
     */
    function aposta(pare, opcions, resposta, quanFet) {
        var grup = el('div', 'aposta', pare);
        grup.setAttribute('role', 'group');
        opcions.forEach(function (o) {
            boto(grup, text(o.clau), function () {
                Array.prototype.forEach.call(
                    grup.children,
                    function (b) {
                        b.classList.toggle('triada', b === this);
                    },
                    this
                );
                if (o.be) {
                    grup.remove();
                    quanFet();
                } else diu(resposta, o.diu, o.valors && o.valors());
            });
        });
        return grup;
    }

    /** Control lliscant amb etiqueta. Torna { valor(), posa(v) }. */
    function llisca(pare, op) {
        var bloc = el('div', 'llisca', pare),
            et = el('label', '', bloc, op.nom),
            i = el('input', '', bloc),
            id = 'll-' + op.id;
        i.type = 'range';
        i.id = et.htmlFor = id;
        i.min = op.min;
        i.max = op.max;
        i.step = op.pas;
        i.value = op.valor;
        i.addEventListener('input', function () {
            op.quan(Number(i.value));
        });
        return {
            valor: function () {
                return Number(i.value);
            },
            posa: function (v) {
                i.value = v;
            },
            bloc: bloc,
        };
    }

    /** Un nombre enter amb − i +. */
    function comptador(pare, op) {
        var bloc = el('div', 'comptador', pare),
            v = op.valor;
        el('span', 'nom', bloc, op.nom);
        var menys = boto(bloc, '−', function () {
                posa(v - 1);
            }),
            n = el('output', '', bloc, v),
            mes = boto(bloc, '+', function () {
                posa(v + 1);
            });
        menys.setAttribute('aria-label', op.nom + ' − 1');
        mes.setAttribute('aria-label', op.nom + ' + 1');
        function limits() {
            menys.disabled = v <= op.min();
            mes.disabled = v >= op.max();
        }
        function posa(x) {
            v = Math.max(op.min(), Math.min(op.max(), x));
            n.textContent = v;
            op.quan(v);
        }
        return {
            valor: function () {
                return v;
            },
            limits: limits,
            posa: posa,
        };
    }

    // ── Què s'ha fet ───────────────────────────────────────────────────────
    function fets() {
        try {
            var o = JSON.parse(localStorage.getItem(CLAU));
            return o && typeof o === 'object' ? o : {};
        } catch (e) {
            return {};
        }
    }
    function desaFet(id, pas) {
        var o = fets();
        if (typeof o[id] !== 'object' || !o[id]) o[id] = {};
        o[id][pas] = true;
        try {
            localStorage.setItem(CLAU, JSON.stringify(o));
        } catch (e) {
            /* sense desar també funciona */
        }
    }

    arrel.Comu = {
        text: text,
        busca: busca,
        el: el,
        diu: diu,
        paragraf: paragraf,
        boto: boto,
        coma: coma,
        aposta: aposta,
        llisca: llisca,
        comptador: comptador,
        fets: fets,
        desaFet: desaFet,
    };
    arrel.Activitats = {};
})(window);
