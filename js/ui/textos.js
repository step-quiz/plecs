/**
 * ============================================================================
 * PROJECTE: plecs (Step Quiz, vanilla JS)
 * FITXER: js/ui/textos.js
 * ROL: Tots els textos que llegeix l'alumnat. Són ESBORRANYS fins que el David
 *      els revisa (amb ?frases=1): un cop revisats, la seva redacció és la bona.
 * ARQUITECTURA: Dades pures. Cada text és una llista de frases (una frase per
 *      element: així es revisen una a una) i no passa de 40 paraules. {x} és un
 *      valor que hi posa el programa. Script clàssic amb exportació dual.
 * DEPENDÈNCIES: cap
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    var api = fabrica();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.Textos = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    return {
        'web': {
            lema: ['Un plec i una pregunta.'],
            intro: [
                'Cada activitat comença amb un full de paper.',
                'Després, a la pantalla, mous el mateix plec i observes què passa.',
            ],
            passos: { plega: 'Plega', mou: 'Mou', rao: 'Per què?', isi: 'I si…?' },
            totes: 'Totes les activitats',
            plegat: 'Ja el tinc plegat',
            anima: 'Mira com es plega',
            seguent: 'Pas següent',
            pista: 'Pista',
            altrapista: 'Una altra pista',
            ensenya: 'Ensenya’m la raó',
            torna: 'Torna a començar',
            enllac: 'Fes el mateix triangle amb regle i compàs',
            enllac12: 'Divideix un segment en tres parts iguals amb regle i compàs',
            feta: 'feta',
        },

        'punt-mitja': {
            titol: 'El vèrtex al punt mitjà',
            curs: 'Des de 2n d’ESO',
            crida: ['Amb un sol plec surt un triangle de 6 cm, 8 cm i 10 cm.', 'Per què?'],
            plega: {
                p1: ['Retalla un quadrat de 16 cm de costat d’un full A4.'],
                p2: ['Marca el punt mitjà del costat de dalt.'],
                p3: [
                    'Porta el vèrtex A, que és a baix a l’esquerra, fins al punt que has marcat, i repassa bé el plec.',
                ],
                p4: ['Mesura amb el regle els tres costats del triangle que ha quedat a dalt a l’esquerra.'],
            },
            mou: {
                inici: ['Arrossega el vèrtex A fins al costat de dalt del full.'],
                fora: ['El vèrtex A encara no és al costat de dalt.', 'Continua arrossegant-lo.'],
                meitat: ['Has plegat el full per la meitat.', 'Ara mou el vèrtex A pel costat de dalt.'],
                diagonal: ['Has plegat el full per la diagonal.', 'Ara mou el vèrtex A pel costat de dalt.'],
                dalt: [
                    'Han sortit dos triangles rectangles, un a cada banda del vèrtex A.',
                    'Mou el vèrtex pel costat de dalt: els dos triangles canvien, però sempre són semblants entre ells.',
                ],
                p8: [
                    'Ara el vèrtex A és al punt mitjà.',
                    'El triangle de l’esquerra fa exactament 6 cm, 8 cm i 10 cm.',
                    'Busca dos punts més on les tres mides siguin exactes, sense el signe ≈.',
                ],
                p4: [
                    'El triangle de l’esquerra fa exactament 7,5 cm, 4 cm i 8,5 cm.',
                    'Si fas el doble d’aquestes mides, obtens 15, 8 i 17: són tres nombres que compleixen el teorema de Pitàgores, perquè 17² = 15² + 8².',
                ],
                p12: [
                    'El triangle de l’esquerra fa exactament 3,5 cm, 12 cm i 12,5 cm.',
                    'Si fas el doble d’aquestes mides, obtens 7, 24 i 25: són tres nombres que compleixen el teorema de Pitàgores, perquè 25² = 7² + 24².',
                ],
                fet: [
                    'Fet! Has trobat els tres punts on les tres mides són un nombre exacte de mil·límetres.',
                    'Són els que divideixen el costat de dalt en quatre parts iguals.',
                ],
            },
            rao: {
                pregunta: ['Per què el triangle de l’esquerra fa exactament 6 cm, 8 cm i 10 cm?'],
                pistes: [
                    [
                        'El costat esquerre del full feia 16 cm.',
                        'Quan has plegat, ha quedat dividit en dues parts: el catet vertical i la hipotenusa del triangle.',
                    ],
                    [
                        'Per tant, si el catet vertical fa x centímetres, la hipotenusa en fa 16 − x.',
                        'L’altre catet fa 8 cm, la meitat del costat.',
                    ],
                    [
                        'El triangle té un angle recte, el del full.',
                        'Per tant, pots escriure el teorema de Pitàgores amb aquestes tres mides: surt una equació amb una sola incògnita.',
                    ],
                ],
                passos: [
                    [
                        'El catet vertical fa x centímetres i la hipotenusa, 16 − x.',
                        'El teorema de Pitàgores diu que x² + 8² = (16 − x)².',
                    ],
                    [
                        'Si desenvolupes el quadrat, els termes x² s’anul·len i queda 64 = 256 − 32x.',
                        'Per tant, x = 6, i la hipotenusa fa 16 − 6 = 10 cm.',
                    ],
                    [
                        'Al costat de dalt, els tres angles del vèrtex A sumen 180°, i el del mig és recte.',
                        'Per això el triangle de la dreta té els mateixos angles que el de l’esquerra: tots dos són semblants.',
                    ],
                    [
                        'El catet de 8 cm del triangle de la dreta correspon al catet de 6 cm del de l’esquerra.',
                        'Per tant, l’altre catet fa 8 · 8/6 = 32/3 cm, que són exactament dos terços del costat del full.',
                    ],
                ],
            },
            isi: {
                intro: [
                    'Porta el vèrtex A a una fracció qualsevol del costat de dalt.',
                    'Els tres costats del triangle sempre són proporcionals a tres nombres enters.',
                ],
                repte: ['Busca una fracció que doni el triangle de costats 20, 21 i 29.'],
                viu: ['Amb la fracció {p}/{q} surt, a escala, el triangle de costats {a}, {b} i {c}.'],
                fet: ['Fet! Amb la fracció {p}/{q} surten 20, 21 i 29.', 'Comprova-ho: 20² + 21² = 29².'],
                regla: [
                    'Amb la fracció p/q, els tres costats són proporcionals a q² − p², 2pq i q² + p².',
                    'Així surten, a escala, tots els triangles rectangles de costats enters.',
                ],
                numerador: 'Numerador',
                denominador: 'Denominador',
            },
        },

        'atzar': {
            titol: 'Triangle o quadrilàter?',
            curs: 'Des de 3r d’ESO',
            crida: ['Portes un vèrtex del full a un punt qualsevol.', 'Quina forma té la part plegada?'],
            plega: {
                p1: ['Marca un punt en qualsevol lloc d’un full quadrat.'],
                p2: [
                    'Porta el vèrtex A, que és a baix a l’esquerra, fins al punt que has marcat, i repassa bé el plec.',
                ],
                p3: ['Compta els costats de la part plegada: sempre en té tres o quatre.'],
                p4: [
                    'Repeteix-ho amb altres punts, i pinta d’un color els que donen un triangle i d’un altre color els que donen un quadrilàter.',
                ],
            },
            mou: {
                inici: ['Arrossega el vèrtex A fins a un punt qualsevol del full i deixa’l anar.'],
                t: ['La part plegada és un triangle.', 'Prova altres punts: busca on acaba la zona dels triangles.'],
                q: [
                    'La part plegada és un quadrilàter.',
                    'Prova altres punts: busca on comença la zona dels triangles.',
                ],
                molts: ['Triangles: {t}.', 'Quadrilàters: {q}.', 'Quina forma té la frontera entre els dos colors?'],
                rectes: 'Dues rectes',
                paraboles: 'Dues paràboles',
                arcs: 'Dos arcs de circumferència',
                no_rectes: [
                    'Encara no.',
                    'Segueix la frontera des del vèrtex A: va canviant de direcció, i una recta no ho fa mai.',
                ],
                no_paraboles: [
                    'Encara no.',
                    'Una paràbola es corba més en un lloc que en un altre.',
                    'En canvi, aquesta frontera es corba igual a tot arreu.',
                ],
                fet: [
                    'Fet! La frontera són dos arcs de circumferència.',
                    'El centre de cada arc és un dels dos vèrtexs veïns del vèrtex A, i el radi és igual que el costat del full.',
                ],
                plecs: 'Fes 200 plecs',
                esborra: 'Esborra els punts',
            },
            rao: {
                pregunta: ['Per què la frontera són arcs de circumferència?'],
                figura: ['Mou el punt P per l’arc: la línia del plec sempre passa pel vèrtex B.'],
                pistes: [
                    [
                        'La part plegada deixa de ser un triangle quan la línia del plec arriba just a un vèrtex veí del vèrtex A.',
                        'Al dibuix, és el vèrtex B.',
                    ],
                    [
                        'La línia del plec és la mediatriu del segment AP.',
                        'Per tant, tots els punts d’aquesta línia són a la mateixa distància del punt A que del punt P.',
                    ],
                ],
                passos: [
                    [
                        'Quan la línia del plec passa pel vèrtex B, el punt P és a la mateixa distància del vèrtex B que el vèrtex A.',
                        'Aquesta distància és el costat del full.',
                    ],
                    [
                        'Per tant, el punt P és a la circumferència que té el centre al vèrtex B i el radi igual que el costat del full.',
                        'Amb l’altre vèrtex veí del vèrtex A passa exactament el mateix.',
                    ],
                ],
            },
            isi: {
                pregunta: ['Si el punt cau a l’atzar, què és més probable que surti?'],
                triangle: 'Un triangle',
                quadrilater: 'Un quadrilàter',
                igual: 'Tots dos igual',
                no_quadrilater: [
                    'Encara no.',
                    'El punt cau més sovint a la zona que té més àrea: compara les dues zones del dibuix.',
                ],
                no_igual: ['Encara no.', 'Això només passaria si les dues zones tinguessin la mateixa àrea.'],
                fet: [
                    'Fet! És més probable un triangle.',
                    'La seva zona ocupa π/2 − 1 del full, aproximadament el 57 %.',
                ],
                calcul1: [
                    'La zona dels triangles és la que comparteixen dos quarts de cercle.',
                    'Si el costat del full fa 1, cada quart de cercle té una àrea de π/4.',
                ],
                calcul2: [
                    'Tots dos junts cobreixen el full, que té una àrea d’1.',
                    'Per tant, la part que comparteixen fa π/4 + π/4 − 1 = π/2 − 1.',
                ],
                classe: 'Amb tota la classe',
                taula: [
                    'Cada grup fa plecs a l’atzar i compta quants triangles li han sortit.',
                    'Escriu els resultats a la taula: surt una estimació de π.',
                ],
                grup: 'Grup',
                triangles: 'Triangles',
                plecs: 'Plecs',
                estimacio: ['Amb {n} plecs i {t} triangles surt π ≈ {pi}.', 'Es calcula així: 2 · ({t} : {n} + 1).'],
                malament: ['En algun grup hi ha més triangles que plecs: revisa la taula.'],
            },
        },

        'equilater': {
            titol: 'El triangle equilàter',
            curs: 'Des de 2n d’ESO',
            crida: ['Com pots construir un triangle equilàter sense regle ni compàs?'],
            plega: {
                p1: [
                    'Porta el costat dret d’un full quadrat sobre el costat esquerre, plega i desplega: el plec és la línia del mig.',
                ],
                p2: [
                    'Porta el vèrtex B, que és a baix a la dreta, fins a la línia del mig.',
                    'El plec ha de passar pel vèrtex A, que és a baix a l’esquerra.',
                ],
                p3: ['Marca el punt P on ha arribat el vèrtex B i desplega el full.'],
                p4: ['Dibuixa el triangle ABP.'],
            },
            mou: {
                inici: ['Arrossega el vèrtex B fins a la línia del mig.', 'El plec sempre passa pel vèrtex A.'],
                arc: ['Dos costats del triangle fan 16 cm, i el tercer fa {m}.', 'Continua movent el vèrtex B.'],
                fet: [
                    'Fet! El vèrtex B és a la línia del mig i els tres costats fan 16 cm.',
                    'El triangle és equilàter.',
                ],
            },
            rao: {
                pregunta: ['Per què els tres costats fan el mateix, si no has mesurat res?'],
                pistes: [
                    [
                        'El costat AP del triangle és el costat AB del full, que s’ha mogut en plegar.',
                        'Un plec no canvia les mides: per tant, AP i AB fan el mateix.',
                    ],
                    [
                        'El punt P és a la línia del mig, que és la mediatriu del segment AB.',
                        'Tots els punts d’una mediatriu són a la mateixa distància dels dos extrems del segment.',
                    ],
                ],
                passos: [
                    ['AP = AB, perquè és el mateix costat del full, abans i després de plegar.'],
                    ['AP = BP, perquè el punt P és a la mediatriu del segment AB.'],
                    [
                        'Per tant, els tres costats són iguals i el triangle és equilàter.',
                        'Cada angle fa 60°, i la línia del plec divideix l’angle A en dos angles de 30°.',
                    ],
                ],
            },
            isi: {
                intro: ['Aquest no és el triangle equilàter més gran que cap al full.', 'Gira’l i busca el més gran.'],
                gir: 'Gir',
                viu: ['Si el gires {g}°, el costat pot fer com a màxim {m}.'],
                fet: [
                    'Fet! Si el gires 15°, el costat fa 16 · (√6 − √2) cm, aproximadament 16,6 cm.',
                    'És el triangle equilàter més gran que cap al full.',
                ],
                regla1: [
                    'Si el gires un angle g, els dos costats que surten del vèrtex del full poden fer com a màxim 16/cos g i 16/cos(30° − g).',
                    'El triangle és equilàter: per tant, mana la mida més petita.',
                ],
                regla2: [
                    'Quan l’angle g creix, la primera mida augmenta i la segona disminueix.',
                    'Per tant, el màxim és on totes dues són iguals: g = 15°.',
                ],
            },
        },

        'tres-angles': {
            titol: 'Els tres angles, junts',
            curs: 'Des de 2n d’ESO',
            crida: [
                'Portes els tres vèrtexs d’un triangle de paper al mateix punt.',
                'Quin angle formen els tres angles junts?',
            ],
            plega: {
                p1: [
                    'Retalla un triangle qualsevol i pinta cada angle d’un color.',
                    'Després, posa’l amb la cara pintada contra la taula i el costat més llarg a baix.',
                ],
                p2: [
                    'Plega el costat més llarg sobre si mateix, amb un plec que passi pel vèrtex de dalt, i desplega.',
                    'El plec marca un punt en aquest costat: és el punt H.',
                ],
                p3: ['Porta el vèrtex de dalt fins al punt H i repassa bé el plec.'],
                p4: ['Porta també els altres dos vèrtexs fins al punt H, i fixa’t en els tres colors.'],
            },
            mou: {
                inici: [
                    'Mou el vèrtex A: els tres angles canvien, però junts sempre formen un angle pla, de 180°.',
                    'Hi ha algun triangle que no es pugui plegar així?',
                    'Busca’l.',
                ],
                viu: ['Angle A: {a}°.', 'Angle B: {b}°.', 'Angle C: {c}°.', 'Suma: 180°.'],
                recte: [
                    'L’angle {v} és recte, i el vèrtex {v} ja és al punt H.',
                    'Els altres dos angles, junts, cobreixen exactament l’angle recte, perquè també sumen 90°.',
                ],
                fet: [
                    'Fet! L’angle {v} és obtús, i per això el punt H queda fora del paper.',
                    'Amb aquest costat a baix, els tres angles no queden junts.',
                ],
                gira: 'Posa a baix el costat més llarg',
                girat: [
                    'Als dos extrems del costat més llarg, els angles sempre són aguts.',
                    'Per tant, si poses aquest costat a baix, qualsevol triangle es pot plegar així.',
                ],
            },
            rao: {
                pregunta: ['Per què els tres angles encaixen exactament, sense deixar cap forat?'],
                figura: ['Mou el vèrtex A: sempre passa el mateix.'],
                pistes: [
                    [
                        'El plec que porta el vèrtex A al punt H és paral·lel al costat BC, a mitja altura.',
                        'Per tant, passa pels punts mitjans dels costats AB i AC: són els punts E i F.',
                    ],
                    [
                        'Els segments EA i EB fan el mateix, perquè el punt E és el punt mitjà del costat AB.',
                        'Els segments EA i EH també, perquè el plec porta l’un sobre l’altre.',
                    ],
                ],
                passos: [
                    [
                        'Els segments EB i EH fan el mateix.',
                        'Per tant, el plec que porta el vèrtex B al punt H passa pel punt E, que és a la mateixa distància de tots dos.',
                    ],
                    [
                        'Per això els segments EA i EB cauen tots dos sobre el segment EH, i els angles A i B queden l’un al costat de l’altre.',
                        'Amb el punt F i els angles A i C passa el mateix.',
                    ],
                    [
                        'L’altre costat de l’angle B i l’altre costat de l’angle C són sobre la recta BC, un a cada banda del punt H.',
                        'Per tant, els tres angles junts formen un angle pla, que fa 180°.',
                    ],
                    [
                        'El rectangle fa la meitat de la base i la meitat de l’altura del triangle, amb dues capes de paper.',
                        'Per tant, l’àrea del triangle és el doble que la del rectangle: base per altura, dividit entre 2.',
                    ],
                ],
            },
            isi: {
                intro: [
                    'Ara plega un quadrilàter per les quatre línies que uneixen els punts mitjans de costats consecutius.',
                    'Mou els vèrtexs fins que tots quatre caiguin al mateix punt.',
                ],
                junts: [
                    'Ara els quatre vèrtexs cauen al mateix punt.',
                    'Què tenen en comú tots els quadrilàters que ho fan?',
                ],
                costats: 'Els quatre costats són iguals',
                iguals: 'Les dues diagonals són iguals',
                perpendiculars: 'Les dues diagonals són perpendiculars',
                no_costats: [
                    'Encara no.',
                    'Fixa’t en aquest estel: els quatre costats no són iguals, però els quatre vèrtexs cauen al mateix punt.',
                ],
                no_iguals: [
                    'Encara no.',
                    'Fixa’t en aquest rectangle: les dues diagonals són iguals, però els quatre vèrtexs no cauen al mateix punt.',
                ],
                fet: [
                    'Fet! Els quatre vèrtexs cauen al mateix punt quan les dues diagonals són perpendiculars.',
                    'Llavors, els quatre angles junts fan una volta sencera: 360°.',
                ],
                regla1: [
                    'Cada plec és paral·lel a una diagonal, i és a mig camí entre la diagonal i el vèrtex.',
                    'Per tant, el vèrtex cau sobre la diagonal, en direcció perpendicular.',
                ],
                regla2: [
                    'Els vèrtexs B i D cauen sobre la diagonal AC.',
                    'Només poden caure al mateix punt si el segment BD és perpendicular a aquesta diagonal.',
                ],
            },
        },

        'a4': {
            titol: 'El secret del full A4',
            curs: 'Des de 3r d’ESO',
            crida: ['Un full A4 fa 21 cm × 29,7 cm.', 'Per què no fa unes mides més senzilles, com 20 cm × 30 cm?'],
            plega: {
                p1: ['Agafa dos fulls A4 iguals.'],
                p2: ['En un dels fulls, porta el costat curt sobre el costat llarg i repassa bé el plec.'],
                p3: ['Posa el costat llarg de l’altre full sobre la línia del plec.'],
                p4: ['Compara les dues llargades.'],
            },
            mou: {
                inici: [
                    'Arrossega el costat dret per canviar la llargada del full.',
                    'Busca un full que tingui el costat llarg igual que la línia del plec.',
                ],
                curt: ['El costat llarg fa {l} i la línia del plec, ≈ 29,7 cm.', 'El full encara és massa curt.'],
                llarg: ['El costat llarg fa {l} i la línia del plec, ≈ 29,7 cm.', 'El full és massa llarg.'],
                fet: [
                    'Fet! El costat llarg i la línia del plec només es diferencien en 0,015 mm, menys que el gruix del paper.',
                    'És justament la mida d’un full A4: 21 cm × 29,7 cm.',
                ],
            },
            rao: {
                pregunta: ['Per què, en un full A4, la línia del plec fa el mateix que el costat llarg?'],
                pistes: [
                    [
                        'La línia del plec és la diagonal d’un quadrat.',
                        'El costat d’aquest quadrat és el costat curt del full.',
                    ],
                    [
                        'Si el costat d’un quadrat fa 1, la diagonal fa √2, perquè 1² + 1² = 2.',
                        'Per tant, la diagonal d’un quadrat sempre fa √2 vegades el costat.',
                    ],
                ],
                passos: [
                    ['La línia del plec fa √2 vegades el costat curt: 21 · √2 ≈ 29,7 cm.'],
                    [
                        'Els fulls A4 estan fets amb aquesta mateixa proporció: el costat llarg fa √2 vegades el costat curt, arrodonit als mil·límetres.',
                        'Per això les dues llargades coincideixen.',
                    ],
                    ['En canvi, en un full de 20 cm × 30 cm hi hauria més d’1,7 cm de diferència.'],
                ],
            },
            isi: {
                intro: [
                    'Per què els fulls tenen precisament aquesta proporció?',
                    'Mou el control fins que el full i la seva meitat tinguin la mateixa forma.',
                ],
                proporcio: 'Proporció del full',
                viu: [
                    'La proporció del full és {r} i la proporció de la meitat, {s}.',
                    'Les dues diagonals encara no coincideixen.',
                ],
                fet: [
                    'Fet! Si la proporció del full és √2, la meitat té exactament la mateixa forma.',
                    'Per això, si talles un A4 per la meitat, surten dos A5.',
                ],
                regla: [
                    'Si el costat curt fa 1 i el llarg fa r, la meitat del full té els costats 1 i r/2.',
                    'La seva proporció és 2/r.',
                    'Les dues proporcions són iguals quan r = 2/r: per tant, r² = 2.',
                ],
            },
        },

        'cinc-parts': {
            titol: 'Cinc parts iguals, gairebé a ull',
            curs: 'Des de 4t d’ESO',
            crida: ['Com pots dividir una tira de paper en cinc parts iguals sense mesurar-la?'],
            plega: {
                p1: [
                    'Talla una tira de paper i fes-hi una marca a ull, on creguis que acaba el primer cinquè començant per l’esquerra.',
                ],
                p2: [
                    'Porta l’extrem dret fins a la marca, plega i desplega: el plec és la marca nova.',
                    'Fes-ho una altra vegada, amb la marca nova.',
                ],
                p3: [
                    'Ara porta l’extrem esquerre fins a l’última marca, plega i desplega.',
                    'Fes-ho una altra vegada.',
                ],
                p4: ['Compara l’última marca amb la primera.'],
            },
            mou: {
                inici: ['Toca la tira on creguis que acaba el primer cinquè, començant per l’esquerra.'],
                tria: [
                    'A l’esquerra de l’última marca hi ha {e} i a la dreta, {d}.',
                    'Quina banda has de plegar per la meitat perquè el plec torni a caure en un cinquè?',
                ],
                esquerra: 'Plega l’esquerra',
                dreta: 'Plega la dreta',
                u: '1 cinquè',
                uns: '{k} cinquens',
                no: ['Encara no.', 'En aquesta banda hi ha {k}, un nombre senar: la meitat no cau en cap cinquè.'],
                volta: [
                    'Amb quatre plecs has tornat al primer cinquè.',
                    'Quina marca creus que és més exacta, la primera o l’última?',
                ],
                ensenya: 'Ensenya els cinquens exactes',
                fet: ['Fet! L’última marca és 16 vegades més a prop del cinquè exacte que la primera.'],
            },
            rao: {
                pregunta: ['Per què l’error es fa cada vegada més petit?'],
                pistes: [
                    ['Cada plec cau al punt mitjà entre l’última marca i un extrem de la tira.'],
                    [
                        'Si la marca està desplaçada 8 mm, el punt mitjà només està desplaçat 4 mm, perquè l’extrem de la tira no té cap error.',
                    ],
                ],
                passos: [
                    [
                        'L’extrem de la tira és exacte i la marca té un error e.',
                        'Per tant, el punt mitjà té un error e/2.',
                    ],
                    [
                        'Després de quatre plecs, l’error és e/16.',
                        'Si a ull t’has equivocat 1 cm, ara l’error és de poc més de mig mil·límetre.',
                    ],
                ],
            },
            isi: {
                intro: [
                    'Això funciona amb qualsevol nombre senar de parts.',
                    'Tria’n un i mira quants plecs calen per tornar a la primera marca.',
                ],
                parts: 'Nombre de parts',
                viu: ['Amb {n} parts calen {k} plecs, i l’error es divideix per {d}.'],
                binari: [
                    'Escriu 1 per cada plec des de la dreta i 0 per cada plec des de l’esquerra, i llegeix-ho al revés: {b}.',
                    'És el període de la fracció 1/{n} escrita en binari.',
                ],
            },
        },

        'vertex-pla': {
            titol: 'Es pot plegar pla?',
            curs: 'Des de 3r d’ESO',
            crida: [
                'Quatre plecs surten d’un mateix punt.',
                'Els pots plegar tots a la vegada i que el paper quedi pla?',
            ],
            plega: {
                p1: ['Imprimeix el full dels cercles i retalla’n els quatre.'],
                p2: ['Abans de plegar, endevina: quins cercles creus que quedaran plans?'],
                p3: ['Plega cada cercle per les seves quatre línies a la vegada.'],
                p4: ['Separa els cercles que queden plans dels altres.'],
                imprimeix: 'Obre el full dels cercles',
                sense: ['Si no el pots imprimir, dibuixa un cercle i quatre línies que vagin del centre a la vora.'],
            },
            mou: {
                inici: ['Arrossega els extrems dels plecs.', 'A la dreta veus com queda el paper plegat.'],
                obert: [
                    'El paper no tanca: els dos extrems queden separats {g}°.',
                    'Per plegar-lo així, l’hauries d’estripar.',
                ],
                tanca: [
                    'Ara els extrems coincideixen i el paper queda pla.',
                    'Busca una altra manera, amb uns altres angles.',
                ],
                pregunta: ['Ja tens dues maneres de plegar-lo pla.', 'Què tenen en comú totes les maneres?'],
                iguals: 'Els quatre angles són iguals',
                toquen: 'Dos angles que es toquen sumen 180°',
                alterns: 'Dos angles que no es toquen sumen 180°',
                no_iguals: [
                    'Encara no.',
                    'Amb quatre angles iguals el paper queda pla, però també hi queda amb angles diferents.',
                ],
                no_toquen: [
                    'Encara no.',
                    'Suma cada angle amb el del costat, a les dues maneres que has trobat: no sempre surt 180°.',
                ],
                fet: [
                    'Fet! El paper queda pla quan dos angles que no es toquen sumen 180°.',
                    'Llavors, els altres dos també sumen 180°, perquè tots quatre fan 360°.',
                ],
            },
            rao: {
                pregunta: ['Per què dos angles que no es toquen han de sumar 180°?'],
                pistes: [
                    [
                        'Resegueix la vora del paper plegat, començant per un plec.',
                        'Cada vegada que arribes a un plec, la vora canvia de sentit.',
                    ],
                    [
                        'La vora avança el primer angle, torna enrere el segon, avança el tercer i torna enrere el quart.',
                        'Al final has d’arribar al punt de sortida, perquè el paper no està estripat.',
                    ],
                ],
                passos: [
                    [
                        'Per tornar al punt de sortida, els dos angles que avancen han de sumar el mateix que els dos que tornen enrere.',
                    ],
                    ['Tots quatre fan 360°, la volta sencera.', 'Per tant, cada parella suma 180°.'],
                    [
                        'Al revés també és cert: si dos angles que no es toquen sumen 180°, el paper sempre es pot plegar pla.',
                        'És el teorema de Kawasaki.',
                    ],
                ],
            },
            isi: {
                intro: [
                    'En un plec de muntanya, la línia queda a dalt.',
                    'En canvi, en un plec de vall queda a baix.',
                    'Compta els plecs de cada mena en uns quants exemples: quina diferència hi ha entre els dos nombres?',
                ],
                muntanya: 'muntanya',
                vall: 'vall',
                altre: 'Un altre exemple',
                zero: 'Cap',
                un: '1',
                dos: '2',
                no: ['Encara no.', 'En aquest exemple hi ha {v} plecs de vall i {m} de muntanya.'],
                fet: [
                    'Fet! Quan el paper queda pla, la diferència sempre és 2, tingui els plecs que tingui.',
                    'És el teorema de Maekawa.',
                ],
                regla1: [
                    'Talla el paper plegat a prop del punt i mira el tall de cantell: és un polígon aplanat, amb un vèrtex a cada plec.',
                    'L’angle fa 360° si el plec és de muntanya i 0° si és de vall.',
                ],
                regla2: [
                    'Si hi ha M muntanyes i V valls, el polígon té M + V costats, i els seus angles sumen 180° · (M + V − 2).',
                ],
                regla3: ['Per tant, 360 · M = 180 · (M + V − 2), i d’aquí surt V − M = 2.'],
                regla4: [
                    'Si gires el paper, les muntanyes són valls i les valls, muntanyes.',
                    'La diferència continua sent 2.',
                ],
            },
        },

        'un-tall': {
            titol: 'Un sol tall',
            curs: 'Des de 2n d’ESO',
            crida: ['Es pot retallar un triangle sencer amb un sol tall recte?'],
            plega: {
                p1: ['Dibuixa un triangle gran en un full i repassa’n els costats amb un retolador.'],
                p2: [
                    'Per marcar la bisectriu de cada angle, porta un costat de l’angle sobre l’altre, plega i desplega.',
                    'Les tres bisectrius es troben en un punt.',
                ],
                p3: ['Des d’aquest punt, marca també un plec perpendicular a un dels costats.'],
                p4: [
                    'Plega per totes les línies a la vegada, fins que els tres costats quedin sobre una sola recta, i talla per aquesta recta.',
                ],
            },
            mou: {
                inici: ['Mou els vèrtexs i fes el triangle que vulguis.', 'Després, plega’l amb el control.'],
                mig: ['Continua plegant fins al final.'],
                plegat: ['Els tres costats del triangle són sobre la línia vermella.', 'Ja pots tallar.'],
                fet: ['Fet! Amb un sol tall ha sortit el triangle sencer.', 'Desplega’l amb el control per veure-ho.'],
                control: 'Plega',
                talla: 'Talla per la línia vermella',
            },
            rao: {
                pregunta: ['Per què els tres costats cauen sobre la mateixa recta?'],
                pistes: [
                    [
                        'La bisectriu és l’eix de simetria de l’angle.',
                        'Per tant, si plegues per la bisectriu, un costat de l’angle cau exactament sobre l’altre.',
                    ],
                    [
                        'Comença per l’angle A: el costat AB cau sobre la recta AC.',
                        'Ara fes el mateix raonament amb l’angle C i el costat CB.',
                    ],
                ],
                passos: [
                    [
                        'El plec per la bisectriu de l’angle A porta el costat AB sobre la recta AC.',
                        'El plec per la bisectriu de l’angle C porta el costat CB sobre la mateixa recta AC.',
                    ],
                    ['Per tant, els tres costats són sobre la recta AC, i n’hi ha prou amb un sol tall.'],
                    [
                        'Les bisectrius dels angles A i B es tallen en un punt que és a la mateixa distància dels tres costats.',
                        'Per tant, la bisectriu de l’angle C també hi passa.',
                        'Aquest punt és l’incentre.',
                    ],
                ],
            },
            isi: {
                intro: [
                    'Ara retalla un quadrat sencer amb un sol tall.',
                    'Tria per on plegues: n’hi ha prou amb dos plecs.',
                ],
                d1: 'Per la diagonal que puja',
                d2: 'Per la diagonal que baixa',
                v: 'Per la vertical',
                h: 'Per l’horitzontal',
                desfes: 'Desfés el plec',
                viu: [
                    'Els costats del quadrat són sobre {k} rectes diferents.',
                    'Han de quedar tots sobre una sola recta.',
                ],
                fet: ['Fet! Els quatre costats del quadrat són sobre una sola recta, i només has fet dos plecs.'],
                fetmes: [
                    'Els quatre costats ja són sobre una sola recta, però has fet {n} plecs.',
                    'Prova de fer-ho amb dos.',
                ],
                regla: [
                    'Això no passa només amb el triangle i el quadrat.',
                    'Qualsevol figura de costats rectes es pot retallar amb un sol tall, si abans plegues bé el paper: una estrella, una lletra o la silueta d’un peix.',
                ],
            },
        },

        'tetraedre': {
            titol: 'Quins triangles fan un tetraedre?',
            curs: 'Des de 3r d’ESO',
            crida: ['Plegues un triangle de paper per tres línies i n’aixeques les tres puntes.', 'Es troben sempre?'],
            plega: {
                p1: [
                    'Retalla un triangle amb els tres costats d’entre 15 cm i 20 cm.',
                    'Serà acutangle, perquè 15² + 15² és més gran que 20².',
                ],
                p2: [
                    'Marca els punts mitjans dels tres costats.',
                    'Per trobar el punt mitjà d’un costat, ajunta’n els dos extrems i marca el plec només a la vora.',
                ],
                p3: [
                    'Plega per les tres línies que uneixen els punts mitjans, i aixeca les tres puntes fins que es trobin.',
                    'Obtens un cos de quatre cares: és un tetraedre.',
                ],
                p4: [
                    'Fes el mateix amb un triangle rectangle i amb un triangle obtusangle.',
                    'Què passa amb les tres puntes?',
                ],
            },
            mou: {
                inici: [
                    'Mou el vèrtex A i observa què passa amb el triangle plegat.',
                    'Busca’n un que es tanqui, un que quedi pla i un que no es tanqui.',
                ],
                angles: ['Angle A: {a}°.', 'Angle B: {b}°.', 'Angle C: {c}°.'],
                tanca: ['Les tres puntes es troben: és un tetraedre.'],
                pla: ['Les tres puntes es troben, però el paper queda pla.'],
                obert: ['Les tres puntes no es troben, ni plegant les solapes del tot.'],
                fet: [
                    'Fet! Si els tres angles són aguts, el triangle es tanca i forma un tetraedre.',
                    'Si té un angle recte, queda pla.',
                    'Si té un angle obtús, no es tanca.',
                ],
                plega: 'Torna’l a plegar',
                gir: 'Gira el cos',
            },
            rao: {
                pregunta: ['Per què un triangle amb un angle obtús no es tanca?'],
                figura: ['Mou el vèrtex A i compara els tres casos.'],
                pistes: [
                    [
                        'Al punt D, que és el punt mitjà del costat BC, s’hi troben els tres angles del triangle.',
                        'L’angle A és al triangle del mig, i els altres dos són a les solapes.',
                    ],
                    [
                        'Plega les dues solapes del tot, com al dibuix.',
                        'Per poder-les ajuntar, els angles B i C, junts, han de cobrir tot l’angle A.',
                    ],
                ],
                passos: [
                    [
                        'Els tres angles sumen 180°.',
                        'Per tant, si l’angle A fa més de 90°, els altres dos junts fan menys de 90° i no el poden cobrir: queda un forat.',
                    ],
                    [
                        'Si l’angle A és recte, els altres dos junts també fan 90°.',
                        'Per tant, les solapes s’ajunten justament quan queden planes.',
                    ],
                    [
                        'Si els tres angles són aguts, els angles B i C junts sempre fan més que l’angle A.',
                        'Per tant, les solapes s’ajunten a l’aire, abans de quedar planes.',
                    ],
                ],
            },
            isi: {
                pregunta: [
                    'I si poses el tetraedre dins d’una caixa?',
                    'Hi cap just: cada aresta és la diagonal d’una cara.',
                    'Quina part de la caixa ocupa?',
                ],
                meitat: 'La meitat',
                terc: 'Una tercera part',
                quart: 'Una quarta part',
                no_meitat: [
                    'Encara no.',
                    'Fixa’t en els quatre racons buits de la caixa: tots junts ocupen més que el tetraedre.',
                ],
                no_quart: [
                    'Encara no.',
                    'Cada racó buit és una piràmide: la base és mitja cara, i l’altura és la de la caixa.',
                    'Calcula quina part de la caixa ocupen els quatre.',
                ],
                fet: [
                    'Fet! El tetraedre ocupa exactament una tercera part de la caixa.',
                    'Mou el vèrtex A i comprova que passa sempre.',
                ],
                viu: ['La caixa fa, aproximadament, {x} × {y} × {z}.'],
                volums: ['El seu volum és de {c}, i el del tetraedre, de {t}.'],
                calcul1: [
                    'Cada racó buit és una piràmide amb mitja cara per base i la mateixa altura que la caixa.',
                    'Per tant, ocupa 1/3 · 1/2 = 1/6 de la caixa.',
                ],
                calcul2: [
                    'Els quatre racons ocupen 4/6 de la caixa.',
                    'Per tant, el tetraedre n’ocupa 2/6, és a dir, 1/3.',
                ],
                calcul3: [
                    'Si les arestes fan a, b i c, i els costats de la caixa fan x, y i z, el teorema de Pitàgores dona a² = y² + z², b² = x² + z² i c² = x² + y².',
                ],
                calcul4: [
                    'Per tant, b² + c² − a² = 2x².',
                    'Si el triangle és rectangle i a és l’aresta més llarga, b² + c² = a², i llavors x = 0: la caixa no té gruix i el tetraedre queda pla.',
                ],
                calcul5: [
                    'El volum del tetraedre és V = xyz/3.',
                    'Si hi poses els valors de x, y i z, obtens 72 · V² = (a² + b² − c²) · (b² + c² − a²) · (c² + a² − b²).',
                ],
            },
        },

        'dos-plecs': {
            titol: 'Un triangle amb dos plecs a l’atzar',
            curs: 'Des de 4t d’ESO',
            crida: [
                'Plegues una tira de paper per dos llocs, a l’atzar.',
                'Pots tancar un triangle amb els tres trossos?',
            ],
            plega: {
                p1: ['Retalla una tira de paper de 20 cm de llargada i 2 cm d’amplada.'],
                p2: [
                    'Tria dos nombres a l’atzar entre 0 i 20 i marca’ls a la tira, en centímetres.',
                    'Amb la calculadora, la tecla Ran# dona un nombre entre 0 i 1: multiplica’l per 20.',
                ],
                p3: ['Plega la tira per les dues marques i prova d’ajuntar els dos extrems per tancar un triangle.'],
                p4: [
                    'Repeteix-ho amb altres nombres i apunta a la pissarra cada resultat.',
                    'En quina part dels casos de la classe es pot tancar el triangle?',
                ],
            },
            mou: {
                inici: [
                    'Mou els dos plecs i busca quan es pot tancar el triangle.',
                    'Cada tira és un punt del quadrat de sota.',
                    'Després, fes moltes tires a l’atzar.',
                ],
                si: ['Es pot tancar: cada tros és més curt que els altres dos junts.'],
                no: ['No es pot tancar: el tros de {m} és més llarg que els altres dos junts.'],
                pla: ['Queda pla: el tros de {m} fa el mateix que els altres dos junts.'],
                tires: 'Fes 200 tires a l’atzar',
                molts: ['De {n} tires, {t} es poden tancar.', 'Quina creus que és la probabilitat exacta?'],
                mig: '1/2',
                terc: '1/3',
                quart: '1/4',
                no_altres: [
                    'Encara no.',
                    'Si fos {p}, de {n} tires se’n podrien tancar aproximadament {m}, i se n’han pogut tancar {t}.',
                ],
                fet: [
                    'Fet! La probabilitat és 1/4.',
                    'Al quadrat, les tires que es poden tancar omplen dos triangles, que junts fan exactament una quarta part de l’àrea.',
                ],
                primer: 'primer plec',
                segon: 'segon plec',
                si_curt: 'es pot tancar',
                no_curt: 'no es pot tancar',
            },
            rao: {
                pregunta: ['Per què la probabilitat és exactament 1/4?'],
                figura: ['Mou el punt pel quadrat i observa com canvien els tres trossos de la tira.'],
                pistes: [
                    [
                        'El triangle es pot tancar quan cada tros és més curt que els altres dos junts.',
                        'Com que tots tres sumen 20 cm, cada tros ha de fer menys de 10 cm.',
                    ],
                    [
                        'Mira en quina meitat de la tira cau cada plec.',
                        'Si tots dos plecs cauen a la mateixa meitat, hi ha un tros de 10 cm o més.',
                    ],
                ],
                passos: [
                    [
                        'Hi ha d’haver un plec a cada meitat de la tira.',
                        'La probabilitat que passi és 1/2, perquè són dos dels quatre quadrats petits.',
                    ],
                    [
                        'A més, el tros del mig també ha de fer menys de 10 cm.',
                        'La diagonal divideix cadascun d’aquests dos quadrats en dues parts iguals, i només es compleix en una.',
                    ],
                    ['Per tant, la probabilitat és 1/2 · 1/2 = 1/4.'],
                ],
            },
            isi: {
                pregunta: [
                    'I si fas tres plecs?',
                    'Amb quatre trossos, la probabilitat de poder tancar un quadrilàter és més gran o més petita que 1/4?',
                ],
                petita: 'Més petita que 1/4',
                igual: 'Igual: 1/4',
                gran: 'Més gran que 1/4',
                no: ['Encara no.', 'Fes 200 tires amb tres plecs i compara la columna amb la de dos plecs.'],
                fet: ['Fet! La probabilitat és 1/2, el doble que amb dos plecs.'],
                viu: ['Amb {k} plecs, de {n} tires se’n poden tancar {t}.'],
                exacta: ['La línia taronja és la probabilitat exacta: {p}.'],
                plecs: 'Plecs',
                una: 'Una altra tira',
                tires: 'Fes 200 tires',
                eix: 'plecs',
                calcul1: [
                    'El quadrilàter no es pot tancar quan un tros fa més de la meitat de la tira.',
                    'Al primer tros li passa quan els tres plecs cauen a l’altra meitat: la probabilitat és 1/2 · 1/2 · 1/2 = 1/8.',
                ],
                calcul2: [
                    'Als altres tres trossos els passa amb la mateixa probabilitat, i no pot passar a dos trossos a la vegada.',
                    'Per tant, la probabilitat de poder tancar el quadrilàter és 1 − 4/8 = 1/2.',
                ],
                calcul3: [
                    'Amb n trossos, la probabilitat de poder tancar el polígon és 1 − n/2ⁿ⁻¹.',
                    'Si augmentes el nombre de plecs, s’acosta a 1 tant com vulguis.',
                ],
            },
        },

        'parabola': {
            titol: 'La paràbola dels plecs',
            curs: 'Des de 1r de Batxillerat',
            crida: ['Tots els plecs són rectes.', 'Com poden dibuixar una corba?'],
            plega: {
                p1: ['Imprimeix el full i retalla’l per la recta r.'],
                p2: ['Agafa la vora per una de les marques, porta-la fins al punt F, plega i desplega.'],
                p3: ['Fes el mateix amb totes les marques.'],
                p4: ['Repassa amb un llapis la corba que envolten els plecs.'],
                imprimeix: 'Obre el full de la paràbola',
                sense: [
                    'Si no el pots imprimir, marca un punt F a 4 cm de la vora de baix d’un full, al mig.',
                    'Després, fes una marca a la vora cada centímetre.',
                ],
            },
            mou: {
                inici: ['Arrossega el punt Q per la vora de baix.', 'El plec sempre porta el punt Q fins al punt F.'],
                plecs: ['Cada plec deixa una línia al paper.', 'Continua fins que hagis recorregut tota la vora.'],
                pregunta: [
                    'Els plecs envolten una paràbola, i cada plec la toca en un sol punt.',
                    'Mou el punt Q i observa el plec: on toca la paràbola?',
                ],
                mig: 'Al punt mitjà del plec',
                prop: 'Al punt del plec més proper al punt F',
                sobre: 'Just a sobre del punt Q',
                no_mig: [
                    'Encara no.',
                    'Porta el punt Q a un extrem de la vora: el plec toca la paràbola lluny del seu punt mitjà.',
                ],
                no_prop: [
                    'Encara no.',
                    'El punt del plec més proper al punt F és el punt mitjà del segment FQ.',
                    'Tots aquests punts mitjans són sobre una recta, no sobre la paràbola.',
                ],
                fet: [
                    'Fet! El plec toca la paràbola al punt T, que és just a sobre del punt Q.',
                    'Mou el punt Q i observa com el punt T recorre la corba.',
                ],
            },
            rao: {
                pregunta: ['Per què tots els plecs són tangents a la mateixa paràbola?'],
                pistes: [
                    [
                        'El plec és la mediatriu del segment FQ.',
                        'Per tant, tots els punts del plec són a la mateixa distància del punt F que del punt Q.',
                    ],
                    [
                        'El punt T és just a sobre del punt Q: el segment TQ és perpendicular a la vora.',
                        'Per tant, TQ és la distància del punt T a la vora.',
                    ],
                ],
                passos: [
                    [
                        'El punt T compleix TF = TQ, i TQ és la seva distància a la vora.',
                        'Per tant, T és un punt de la paràbola que té el focus al punt F i la vora com a directriu.',
                    ],
                    [
                        'Qualsevol altre punt X del plec compleix XF = XQ, però XQ no és perpendicular a la vora.',
                        'Per tant, el punt X és més a prop de la vora que del punt F, i no és de la paràbola.',
                    ],
                    [
                        'El plec toca la paràbola al punt T, i tots els altres punts del plec queden a fora.',
                        'Per tant, és la recta tangent a la paràbola al punt T.',
                    ],
                    [
                        'El plec també és la bisectriu de l’angle FTQ.',
                        'Per això, un raig perpendicular a la vora que rebota a la paràbola sempre va a parar al punt F: així funciona una antena parabòlica.',
                    ],
                ],
            },
            isi: {
                intro: [
                    'Ara el punt Q no recorre una recta, sinó una circumferència de centre O.',
                    'Mou el punt F: quines corbes envolten els plecs?',
                ],
                centre: ['El punt F és al centre.', 'Els plecs envolten una circumferència que té la meitat del radi.'],
                dins: ['El punt F és dins del cercle.', 'Els plecs envolten una el·lipse de focus O i F.'],
                sobre: ['El punt F és sobre la circumferència.', 'Tots els plecs passen pel punt O.'],
                fora: ['El punt F és fora del cercle.', 'Els plecs envolten una hipèrbola de focus O i F.'],
                fet: [
                    'Fet! Si el punt F és dins del cercle, surt una el·lipse.',
                    'En canvi, si és fora, surt una hipèrbola.',
                ],
                regla1: ['Cada plec toca la corba en un punt T de la recta OQ, i TF = TQ.'],
                regla2: [
                    'Si el punt F és dins del cercle, TO + TF = TO + TQ, que és el radi.',
                    'Com que la suma és constant, la corba és una el·lipse.',
                ],
                regla3: [
                    'Si el punt F és fora del cercle, la diferència entre TO i TF és el radi.',
                    'Com que la diferència és constant, la corba és una hipèrbola.',
                ],
            },
        },

        'triseccio': {
            titol: 'Trisecar un angle',
            curs: 'Des de 1r de Batxillerat',
            crida: [
                'Amb regle i compàs no es poden dividir tots els angles en tres parts iguals.',
                'Com ho pots fer amb un plec?',
            ],
            plega: {
                p1: ['Imprimeix el full i retalla el quadrat.', 'Marca també per darrere els punts A i B de la vora.'],
                p2: [
                    'Plega el full de manera que el vèrtex O caigui sobre la recta r i, a la vegada, el punt A caigui sobre el costat de l’angle.',
                ],
                p3: ['Sense desplegar, marca al full on han caigut el vèrtex O i el punt B.'],
                p4: [
                    'Desplega el full i uneix el vèrtex O amb cada una de les dues marques.',
                    'Mesura els tres angles amb un transportador.',
                ],
                imprimeix: 'Obre el full de l’angle',
                sense: [
                    'Si no el pots imprimir, copia el dibuix en un quadrat de 16 cm.',
                    'L’angle ha de fer entre 45° i 90°.',
                ],
                sense2: [
                    'El punt B és a 4 cm del vèrtex O, i el punt A és a 8 cm.',
                    'La recta r surt del punt B i és paral·lela a la vora de baix.',
                ],
            },
            mou: {
                inici: [
                    'Porta el vèrtex O fins a la recta r.',
                    'Després, mou-lo per la recta i busca el plec que també porta el punt A sobre el costat de l’angle.',
                ],
                busca: [
                    'El vèrtex O ja és sobre la recta r.',
                    'En canvi, el punt A encara no és sobre el costat de l’angle.',
                ],
                hi_es: [
                    'Aquest plec porta el vèrtex O sobre la recta r i, a la vegada, el punt A sobre el costat de l’angle.',
                    'Deixa anar el punt i el full es desplegarà.',
                ],
                fet: [
                    'Fet! Un sol plec ha portat dos punts sobre dues rectes.',
                    'Les rectes que van del vèrtex O als punts P i M divideixen l’angle de {a}° en tres angles de {t}°.',
                ],
                altre: 'Un altre angle',
            },
            rao: {
                pregunta: ['Per què els tres angles són iguals?'],
                pistes: [
                    [
                        'El plec és un eix de simetria: porta els punts O, B i A als punts P, M i N, en aquest ordre.',
                        'Com que OB = BA, el punt M és el punt mitjà del segment PN.',
                    ],
                    [
                        'El triangle OBP té un angle recte al vèrtex B.',
                        'El seu simètric és el triangle PMO: per tant, també té un angle recte al vèrtex M.',
                    ],
                ],
                passos: [
                    [
                        'La recta OM és perpendicular al segment PN i passa pel seu punt mitjà.',
                        'Per tant, els triangles OMN i OMP són iguals, i els dos angles de dalt també.',
                    ],
                    ['Els triangles OBP i PMO són simètrics.', 'Per tant, l’angle MOP és igual que l’angle BPO.'],
                    [
                        'La recta r és paral·lela a la vora de baix: per això l’angle BPO és igual que l’angle de baix.',
                        'Per tant, els tres angles són iguals.',
                    ],
                    [
                        'En canvi, amb regle i compàs no es pot dividir en tres parts iguals, per exemple, un angle de 60°.',
                        'Això està demostrat: no és que encara no s’hagi trobat la manera.',
                    ],
                ],
            },
            isi: {
                intro: [
                    'Ara el plec ha de portar el punt A sobre la recta r i el punt B sobre la recta s.',
                    'Arrossega el punt A per la recta r.',
                ],
                busca: ['El punt A ja és sobre la recta r.', 'En canvi, el punt B encara no és sobre la recta s.'],
                fet: ['Fet! Si OA fa 1 i OB fa {k}, llavors OX = ∛{k} {v}.'],
                llargada: 'Llargada de OB',
                regla1: [
                    'El plec és perpendicular als segments que uneixen cada punt amb el seu simètric.',
                    'Per això hi ha un angle recte al punt X i un altre al punt Y.',
                ],
                regla2: [
                    'Per tant, els triangles rectangles OAX, OXY i OYB són semblants.',
                    'Si OA = 1 i OX = t, llavors OY = t² i OB = t³.',
                    'Així, el plec troba l’arrel cúbica de OB.',
                ],
                regla3: [
                    'Un cub d’aresta ∛2 té el doble de volum que un cub d’aresta 1.',
                    'Amb regle i compàs no es pot construir un segment de llargada ∛2.',
                    'En canvi, amb un plec sí.',
                ],
            },
        },

        'capsa': {
            titol: 'La capsa de més volum',
            curs: 'Des de 2n de Batxillerat',
            crida: ['Amb un full quadrat pots plegar capses d’altures diferents.', 'Quina té més volum?'],
            plega: {
                p1: [
                    'Retalla un quadrat de 17 cm de costat i porta els quatre vèrtexs al centre.',
                    'Surt un quadrat d’uns 12 cm de costat.',
                ],
                p2: [
                    'Tria una altura d’entre 1 cm i 4 cm.',
                    'Plega cada costat cap endins a aquesta distància de la vora, repassa bé el plec i desplega’l.',
                ],
                p3: [
                    'Obre dos vèrtexs oposats i posa dretes les parets dels altres dos costats.',
                    'Després, aixeca els dos extrems, doblega’ls cap a dins i torna a portar les puntes al centre.',
                ],
                p4: ['Omple la capsa d’arròs i compara-la amb capses d’altures diferents: a quina n’hi cap més?'],
            },
            mou: {
                inici: ['Arrossega el plec per canviar l’altura de la capsa.', 'Busca la que té més volum.'],
                viu: ['Altura: {h}.', 'Base: {b} × {b}.', 'Volum: {v}.'],
                tria: 'Aquesta és la de més volum',
                petita: ['Encara no.', 'Hi ha una capsa amb menys altura que té més volum.'],
                gran: ['Encara no.', 'Hi ha una capsa amb més altura que té més volum.'],
                fet: [
                    'Fet! La capsa de 2 cm d’altura té un volum de 128 cm³, el màxim.',
                    'En canvi, la capsa tradicional japonesa fa 3 cm d’altura i té un volum de 108 cm³, aproximadament el 84 % del màxim.',
                ],
                tradicional: 'tradicional',
                maxim: 'màxim',
                altura: 'altura (cm)',
                volum: 'volum (cm³)',
            },
            rao: {
                pregunta: ['Per què el volum màxim és el de la capsa de 2 cm d’altura?'],
                pistes: [
                    [
                        'Escriu el volum en funció de l’altura h.',
                        'Si l’altura creix, la base es fa petita: cada costat perd una llargada h a cada banda.',
                    ],
                    [
                        'Quan tinguis la funció V(h), deriva-la i resol l’equació V′(h) = 0.',
                        'Recorda que l’altura ha de ser entre 0 cm i 6 cm.',
                    ],
                ],
                passos: [
                    [
                        'La base és un quadrat de costat 12 − 2h.',
                        'Per tant, V(h) = h · (12 − 2h)² = 4h³ − 48h² + 144h.',
                    ],
                    [
                        'La derivada és V′(h) = 12h² − 96h + 144 = 12 · (h − 2) · (h − 6).',
                        'Per tant, V′(h) = 0 quan h = 2 o quan h = 6.',
                    ],
                    [
                        'La derivada és positiva entre 0 i 2, i negativa entre 2 i 6.',
                        'Per tant, la funció V(h) és creixent fins a h = 2 i decreixent després: el màxim és a h = 2.',
                    ],
                ],
            },
            isi: {
                pregunta: [
                    'I si el quadrat fa 18 cm de costat en lloc de 12 cm?',
                    'Quina altura té la capsa de més volum?',
                ],
                dos: '2 cm',
                tres: '3 cm',
                quatre: '4,5 cm',
                no_dos: ['Encara no.', 'Amb 2 cm d’altura el volum és de 392 cm³, i n’hi ha una que en té més.'],
                no_quatre: ['Encara no.', 'Amb 4,5 cm d’altura el volum és de 364,5 cm³, i n’hi ha una que en té més.'],
                fet: [
                    'Fet! L’altura és de 3 cm, la sisena part del costat del quadrat, igual que abans.',
                    'El costat de la base sempre fa quatre vegades l’altura.',
                ],
                costat: 'Costat del quadrat',
                viu: ['Si el quadrat fa {s}, la capsa de més volum té una altura de {h} i un volum de {v}.'],
                regla1: [
                    'Pots trobar-ho sense derivar.',
                    'Si el costat del quadrat fa s i l’altura fa h, els nombres 4h, s − 2h i s − 2h sempre sumen 2s.',
                    'El seu producte és quatre vegades el volum.',
                ],
                regla2: [
                    'Si la suma de tres nombres positius és fixa, el producte és màxim quan tots tres són iguals.',
                    'Per tant, 4h = s − 2h, és a dir, h = s/6.',
                ],
            },
        },

        'fulls': {
            titol: 'Es pot plegar pla?',
            instruccions: [
                'Retalla els quatre cercles.',
                'Abans de plegar, endevina: quins d’ells creus que quedaran plans?',
                'Després, plega cada cercle per les seves quatre línies a la vegada.',
            ],
            imprimeix: 'Imprimeix',
            torna: 'Torna a l’activitat',
            parabola: {
                titol: 'La paràbola dels plecs',
                instruccions: [
                    'Retalla el full per la recta r.',
                    'Agafa la vora per una marca, porta-la fins al punt F, plega i desplega.',
                    'Fes el mateix amb totes les marques.',
                ],
            },
            triseccio: {
                titol: 'Trisecar un angle',
                instruccions: [
                    'Retalla el quadrat i marca també per darrere els punts A i B.',
                    'Plega’l de manera que el vèrtex O caigui sobre la recta r i, a la vegada, el punt A caigui sobre el costat de l’angle.',
                ],
            },
        },
    };
});
