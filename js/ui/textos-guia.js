/**
 * ============================================================================
 * PROJECTE: plecs (Step Quiz, vanilla JS)
 * FITXER: js/ui/textos-guia.js
 * ROL: Tots els textos de la guia per al professorat (guia.html). Té les
 *      solucions: per això és en un fitxer a part, que la pàgina de l'alumnat no carrega.
 * ARQUITECTURA: Només dades. Al navegador s'afegeix a Textos.guia, i cada frase
 *      té la seva clau («guia.capsa.solucions.mou.0»), com a js/ui/textos.js.
 *      Per activitat: mates, material, solucions (un text per pas) i observa.
 *      tests/guia.test.js torna a calcular els nombres amb els motors.
 * DEPENDÈNCIES: js/ui/textos.js (es carrega abans)
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    var api = fabrica();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.Textos.guia = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    return {
        'titol': 'Guia per al professorat',
        'intro': [
            'Un full per a cada activitat, amb el material, el temps, les solucions i què cal observar.',
            'Com que té les solucions, no s’hi arriba des de cap pàgina de l’alumnat.',
        ],
        'imprimeix': 'Imprimeix la guia',
        'passos': 'Els quatre passos',
        'plega': ['Primer, sempre amb paper.', 'El web no comprova què ha sortit: ho has de mirar tu.'],
        'mou': ['El mateix plec, a la pantalla, serveix per veure tots els casos i no només el del paper.'],
        'rao': ['La pregunta, les pistes d’una en una i, al final, la raó.', 'Deixa temps abans de cada pista.'],
        'isi': ['La generalització.', 'És més difícil: la pots deixar per a qui acabi abans o per a un curs més alt.'],
        'aula': 'A l’aula',
        'aules': {
            pantalla: ['N’hi ha prou amb un mòbil per parella, o amb una sola pantalla projectada.'],
            dades: [
                'No demana cap compte, no posa nota i no envia res.',
                'El que fa cada persona només queda desat al seu navegador.',
            ],
            quadrat: [
                'A quatre activitats, la pantalla fa servir un quadrat de 16 cm de costat, que surt d’un full A4.',
            ],
            temps: ['Els temps són una estimació: encara no s’han provat amb alumnes.'],
        },
        'activitat': 'Activitat',
        'curs': 'Des de',
        'minuts': 'Minuts (+ I si…?)',
        'full': 'Full per imprimir',
        'material': 'Material',
        'temps': 'Temps',
        'durada': ['{a} minuts, i {b} més amb «I si…?».'],
        'solucions': 'Solucions',
        'observa': 'Què cal observar',

        'punt-mitja': {
            mates: 'Teorema de Pitàgores, equacions de primer grau i semblança.',
            material: ['Un full A4, tisores i un regle per persona.'],
            solucions: {
                plega: [
                    'El triangle fa 6 cm, 8 cm i 10 cm.',
                    'Amb el regle és normal trobar un o dos mil·límetres de diferència.',
                ],
                mou: [
                    'Els punts són a 4 cm, 8 cm i 12 cm de l’extrem esquerre.',
                    'Els triangles fan 7,5 cm, 4 cm i 8,5 cm; 6 cm, 8 cm i 10 cm; i 3,5 cm, 12 cm i 12,5 cm.',
                ],
                rao: ['Si el catet vertical fa x centímetres, x² + 8² = (16 − x)², i x = 6.'],
                isi: ['El triangle 20, 21 i 29 s’obté amb la fracció 2/5 i també amb 3/7.'],
            },
            observa: [
                [
                    'El catet vertical i la hipotenusa sumen 16 cm: és la clau de l’equació.',
                    'Pregunta d’on surt aquest 16.',
                ],
                [
                    'Els triangles de l’esquerra i de la dreta són semblants.',
                    'Demana quins angles són iguals abans de parlar de proporcions.',
                ],
                [
                    'El costat dret queda dividit en 2/3 i 1/3.',
                    'Per tant, aquest plec serveix per dividir un costat en tres parts iguals i exactes.',
                ],
            ],
        },

        'atzar': {
            mates: 'Lloc geomètric, circumferència i probabilitat geomètrica.',
            material: [
                'Un full quadrat i dos colors per persona.',
                'Per a la taula de la classe, una pantalla projectada.',
            ],
            solucions: {
                plega: ['La part plegada sempre té tres o quatre costats.'],
                mou: [
                    'La frontera són dos arcs de circumferència.',
                    'Els centres són els dos vèrtexs veïns del vèrtex A, i el radi és el costat del full.',
                ],
                rao: [
                    'Un vèrtex veí es plega quan és més a prop del vèrtex A que del punt on portes el vèrtex A.',
                    'La frontera és on les dues distàncies són iguals.',
                ],
                isi: [
                    'És més probable un triangle: π/2 − 1, aproximadament el 57 %.',
                    'Amb 200 plecs és normal que en surtin entre 100 i 128.',
                ],
            },
            observa: [
                [
                    'El vèrtex oposat al vèrtex A no es plega mai.',
                    'Pregunta per què: sempre és més a prop del punt on portes el vèrtex A que del vèrtex A.',
                ],
                ['Per trobar la frontera cal provar punts on es toquen els dos colors, i no al mig de cada zona.'],
                [
                    'Els punts triats a ull no són ben bé a l’atzar.',
                    'Pregunta com es podrien triar millor abans d’omplir la taula de la classe.',
                ],
            ],
        },

        'equilater': {
            mates: 'Triangles equilàters, mediatriu i demostració; trigonometria a «I si…?».',
            material: ['Un full quadrat per persona, i cap regle.'],
            solucions: {
                plega: ['Els tres costats del triangle fan el mateix que el costat del full.'],
                mou: ['El vèrtex B és a la línia del mig quan el costat AP forma un angle de 60° amb el costat AB.'],
                rao: [
                    'AP = AB, perquè és el mateix costat abans i després de plegar.',
                    'AP = BP, perquè el punt P és a la mediatriu del segment AB.',
                ],
                isi: ['Amb un gir de 15°, el costat fa 16 · (√6 − √2) cm, aproximadament 16,6 cm.'],
            },
            observa: [
                ['El segon plec ha de passar exactament pel vèrtex A.', 'Si no hi passa, AP i AB ja no són iguals.'],
                ['No s’ha mesurat res: la igualtat ve dels plecs.', 'Demana que ho expliquin sense regle.'],
                ['Aquest triangle no és el més gran que cap al full.', 'Pregunta-ho abans de passar a «I si…?».'],
            ],
        },

        'tres-angles': {
            mates: 'Suma dels angles d’un triangle, punts mitjans i àrea.',
            material: [
                'Un full, unes tisores i tres colors per persona.',
                'Convé que a cada taula hi hagi triangles ben diferents.',
            ],
            solucions: {
                plega: [
                    'Els tres angles formen un angle pla.',
                    'El paper plegat és un rectangle amb dues capes a tot arreu.',
                ],
                mou: [
                    'El plec no funciona quan l’angle B o l’angle C és obtús, perquè el punt H queda fora del paper.',
                    'Amb el costat més llarg a baix, sempre funciona.',
                ],
                rao: [
                    'El primer plec passa pels punts mitjans E i F.',
                    'Com que EA = EB = EH, els angles A i B comparteixen el costat EH, i el mateix passa a l’altra banda.',
                ],
                isi: [
                    'Els quatre vèrtexs només coincideixen si les dues diagonals són perpendiculars.',
                    'Passa, per exemple, en els rombes i en els estels.',
                ],
            },
            observa: [
                [
                    'Si algú no ha posat a baix el costat més llarg, pot ser que no li surti.',
                    'Aprofita-ho: és la pregunta de «Mou».',
                ],
                [
                    'Plegar un triangle no demostra res sobre els altres.',
                    'Demana què caldria comprovar perquè el plec funcioni sempre: aquesta és la pregunta de «Per què?».',
                ],
                [
                    'El rectangle té la meitat de l’àrea del triangle.',
                    'Demana quant fan la base i l’altura del rectangle abans d’ensenyar la raó.',
                ],
            ],
        },

        'a4': {
            mates: 'Diagonal del quadrat, √2 i semblança.',
            material: ['Dos fulls A4 iguals per parella, i cap regle.'],
            solucions: {
                plega: ['Les dues llargades coincideixen: 29,7 cm.'],
                mou: ['El full ha de fer 29,7 cm: la diferència amb la línia del plec és de 0,015 mm.'],
                rao: ['El plec és la diagonal d’un quadrat de 21 cm de costat, i 21 · √2 ≈ 29,7.'],
                isi: ['√2, aproximadament 1,41: és l’única proporció que es manté quan talles el full per la meitat.'],
            },
            observa: [
                ['Les llargades es comparen posant un full sobre l’altre, sense mesurar.'],
                [
                    'Un A5 té la meitat d’àrea que un A4. En canvi, els costats no es divideixen per 2, sinó per √2.',
                    'Pregunta per què.',
                ],
                [
                    'Amb un full d’una altra proporció, les dues llargades no coincideixen.',
                    'Si en tens algun, prova-ho.',
                ],
            ],
        },

        'cinc-parts': {
            mates: 'Fraccions, error i potències de 2; nombres binaris a «I si…?».',
            material: ['Una tira de paper per persona, com més llarga millor, i un regle per comprovar-ho al final.'],
            solucions: {
                plega: [
                    'Són dos plecs des de la dreta i dos des de l’esquerra.',
                    'Si la primera marca té un error d’1 cm, l’última en té un d’aproximadament 0,6 mm.',
                ],
                mou: ['Les marques cauen a prop de 1/5, 3/5, 4/5, 2/5 i, una altra vegada, 1/5.'],
                rao: [
                    'Cada plec és un punt mitjà, i per això divideix l’error per 2.',
                    'Amb quatre plecs, l’error queda dividit per 2⁴ = 16.',
                ],
                isi: ['Plecs que calen: 2 per a 3 parts, 3 per a 7, 6 per a 9, 10 per a 11 i 12 per a 13.'],
            },
            observa: [
                ['No cal encertar la primera marca: val més que sigui dolenta, perquè es vegi com millora.'],
                [
                    'Sempre es plega la banda que té un nombre parell de cinquens.',
                    'Pregunta què passaria si es plegués l’altra.',
                ],
                ['L’error no canvia mai de costat: si la primera marca cau massa a la dreta, totes hi cauen.'],
            ],
        },

        'vertex-pla': {
            mates: 'Angles, conjectura i demostració: els teoremes de Kawasaki i de Maekawa.',
            material: ['El full dels cercles, un per parella, i tisores.'],
            solucions: {
                plega: [
                    'Queden plans els cercles B i C.',
                    'Els cercles A i D no tanquen: els dos extrems queden separats 20°.',
                ],
                mou: ['El paper queda pla quan dos angles que no es toquen sumen 180°.'],
                rao: [
                    'Cada plec canvia el sentit de gir: els angles se sumen i es resten per torns.',
                    'Per tornar al punt de sortida, el resultat ha de ser 0.',
                ],
                isi: ['La diferència sempre és 2.', 'Amb quatre plecs, n’hi ha tres d’una mena i un de l’altra.'],
            },
            observa: [
                [
                    'Els quatre plecs es fan a la vegada, i no un darrere l’altre.',
                    'Abans, convé marcar-los tots, d’un en un.',
                ],
                [
                    'Hi ha dues afirmacions: si queda pla, els angles sumen 180°; i si sumen 180°, es pot plegar pla.',
                    'Pregunta quina de les dues comprova el paper.',
                ],
                ['El full no diu quins cercles queden plans.', 'No ho avancis: és la pregunta de l’activitat.'],
            ],
        },

        'un-tall': {
            mates: 'Bisectrius, incentre i perpendicularitat.',
            material: [
                'Un full, un retolador i tisores per persona.',
                'El triangle ha de ser gran: com a mínim, de mig full.',
            ],
            solucions: {
                plega: ['Els tres costats queden sobre una sola recta, i amb un tall surt el triangle sencer.'],
                mou: ['Funciona amb qualsevol triangle.'],
                rao: [
                    'El plec per la bisectriu porta un costat de l’angle sobre l’altre.',
                    'Amb les tres bisectrius, els tres costats acaben sobre la mateixa recta.',
                ],
                isi: [
                    'Les dues diagonals.',
                    'En canvi, amb la vertical i l’horitzontal, els costats queden sobre dues rectes.',
                ],
            },
            observa: [
                [
                    'Les tres bisectrius s’han de trobar en un punt, l’incentre.',
                    'Si no s’hi troben, alguna no està ben plegada.',
                ],
                [
                    'El pas difícil és plegar per totes les línies a la vegada.',
                    'Les tres bisectrius es pleguen cap a un costat i la perpendicular, cap a l’altre.',
                ],
                ['Si cada persona dibuixa un triangle diferent, es veu que el resultat no en depèn.'],
            ],
        },

        'tetraedre': {
            mates: 'Triangles segons els angles, punts mitjans, teorema de Pitàgores i volum.',
            material: [
                'Tres fulls A4, un regle i unes tisores per grup.',
                'Per al triangle rectangle, aprofita un angle del full, que ja fa 90°.',
            ],
            solucions: {
                plega: [
                    'L’acutangle es tanca, el rectangle queda pla i l’obtusangle no es tanca: les tres puntes no es troben.',
                ],
                mou: [
                    'Només es tanca si els tres angles són aguts.',
                    'Per veure el cas pla, cal que un angle faci exactament 90°.',
                ],
                rao: [
                    'A cada vèrtex del tetraedre s’hi troben els tres angles del triangle.',
                    'El més gran ha de ser més petit que la suma dels altres dos: per tant, ha de fer menys de 90°.',
                ],
                isi: [
                    'Una tercera part.',
                    'Si els costats de la caixa fan x, y i z, el volum del tetraedre és xyz/3, i x² = (b² + c² − a²)/2, on a, b i c són les arestes.',
                ],
            },
            observa: [
                [
                    'Les quatre cares del tetraedre són iguals, i les arestes oposades també.',
                    'Pregunta per què abans de passar a la pantalla.',
                ],
                [
                    'Amb l’obtusangle, convé plegar les solapes del tot contra el triangle del mig.',
                    'Així es veu el forat del dibuix de «Per què?».',
                ],
                [
                    'Cada parella d’arestes oposades són diagonals de dues cares oposades de la caixa.',
                    'Costa de veure en un dibuix: gira el cos amb el control.',
                ],
            ],
        },

        'dos-plecs': {
            mates: 'Probabilitat geomètrica, desigualtat triangular i àrees.',
            material: [
                'Una tira de 20 cm, un regle i una calculadora per persona.',
                'Una taula a la pissarra per apuntar els resultats.',
            ],
            solucions: {
                plega: [
                    'El triangle es pot tancar si els tres trossos fan menys de 10 cm.',
                    'De 30 tires, és normal que se’n puguin tancar entre 3 i 12.',
                ],
                mou: ['La probabilitat és 1/4.', 'De 200 tires, és normal que se’n puguin tancar entre 38 i 62.'],
                rao: [
                    'Hi ha d’haver un plec a cada meitat de la tira, i el tros del mig ha de fer menys de 10 cm.',
                    'La probabilitat és 1/2 · 1/2 = 1/4.',
                ],
                isi: ['Amb tres plecs la probabilitat és 1/2, i amb quatre, 11/16.', 'Amb n trossos és 1 − n/2ⁿ⁻¹.'],
            },
            observa: [
                [
                    'Si tries els plecs a ull, no són a l’atzar.',
                    'Ho pots provar: la meitat de la classe amb calculadora i l’altra meitat a ull.',
                ],
                [
                    'Si plegues la tira per un lloc i després plegues només el tros més llarg, l’experiment és un altre.',
                    'Llavors la probabilitat és 2 · ln 2 − 1, aproximadament 0,39.',
                ],
                [
                    'Cada punt del quadrat representa una tira sencera.',
                    'Demana on són les tires que tenen el primer plec a 10 cm, i les que tenen els dos plecs junts.',
                ],
            ],
        },

        'parabola': {
            mates: 'Mediatriu, lloc geomètric, paràbola i recta tangent.',
            material: [
                'El full de la paràbola, un per persona, i un llapis.',
                'Amb paper vegetal, els plecs es veuen millor.',
            ],
            solucions: {
                plega: [
                    'Amb les 19 marques s’obté una paràbola.',
                    'El vèrtex és a 2 cm de la recta r, just a sota del punt F.',
                ],
                mou: ['El plec toca la paràbola just a sobre del punt Q.'],
                rao: [
                    'El punt T compleix TF = TQ, i TQ és la seva distància a la vora.',
                    'Els altres punts del plec són més a prop de la vora que del punt F.',
                ],
                isi: [
                    'Una el·lipse si el punt F és dins del cercle, i una hipèrbola si és a fora.',
                    'Si és al centre, una circumferència.',
                ],
            },
            observa: [
                ['El punt F no es mou: el que canvia és el punt de la vora que hi portes.'],
                [
                    'Cap plec no dibuixa la corba: l’envolten tots junts.',
                    'Pregunta quina part del paper no toca cap plec.',
                ],
                ['Cada plec toca la corba en un sol punt, encara que a la vista sembli que en toca un tros.'],
            ],
        },

        'triseccio': {
            mates: 'Simetria, angles i triangles iguals; equacions de tercer grau a «I si…?».',
            material: ['El full de l’angle, un per persona, tisores i un transportador.'],
            solucions: {
                plega: ['L’angle del full fa 66°, i cada part fa 22°.', 'El full no ho diu.'],
                mou: ['Els quatre angles de la pantalla fan 66°, 60°, 75° i 54°: les parts fan 22°, 20°, 25° i 18°.'],
                rao: [
                    'Els triangles rectangles OBP, PMO i NMO són iguals, i l’angle BPO és igual que l’angle de baix.',
                ],
                isi: ['Si OA fa 1, OX és l’arrel cúbica de OB: ∛2 ≈ 1,26 i ∛8 = 2.'],
            },
            observa: [
                [
                    'Han de caure dos punts a la vegada: el vèrtex O sobre la recta r i el punt A sobre el costat de l’angle.',
                    'Primer, porta el vèrtex O a la recta i, després, fes-lo lliscar.',
                ],
                [
                    'Les marques del darrere calen perquè, en plegar, els punts A i B es veuen per l’altra cara del full.',
                ],
                [
                    'Amb regle i compàs no es poden trisecar tots els angles, i això no ho contradiu: el plec és una altra eina.',
                    'Pregunta què fa el plec que no pot fer el compàs.',
                ],
            ],
        },

        'capsa': {
            mates: 'Funcions polinòmiques, derivada i optimització.',
            material: [
                'Un quadrat de 17 cm de costat i un regle per grup.',
                'Arròs i un vas mesurador: a la capsa més gran n’hi caben 128 cm³.',
            ],
            solucions: {
                plega: [
                    'Volum segons l’altura: 1 cm, 100 cm³; 1,5 cm, 121,5 cm³; 2 cm, 128 cm³; 2,5 cm, 122,5 cm³; 3 cm, 108 cm³; 4 cm, 64 cm³.',
                ],
                mou: ['La de més volum fa 2 cm d’altura.'],
                rao: ['V(h) = h · (12 − 2h)² i V′(h) = 12 · (h − 2) · (h − 6).'],
                isi: ['3 cm: sempre és la sisena part del costat del quadrat.'],
            },
            observa: [
                [
                    'Entre 1,5 cm i 2,5 cm d’altura, el volum gairebé no canvia, i amb arròs costa de distingir.',
                    'Pregunta què diu això de la derivada.',
                ],
                [
                    'Reparteix altures d’entre 1 cm i 4 cm.',
                    'Amb més de 4 cm, els triangles de les cantonades no caben als extrems de la capsa.',
                ],
                [
                    'La capsa tradicional fa 3 cm d’altura perquè es plega sense mesurar: cada vora es porta fins a la línia del mig.',
                ],
            ],
        },
    };
});
