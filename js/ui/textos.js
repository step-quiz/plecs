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
                'Després, a la pantalla, mous el mateix plec i busques què passa sempre i per què.',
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
                    'Si dobles les tres mides, surten 15, 8 i 17: tres nombres enters que compleixen el teorema de Pitàgores.',
                ],
                p12: [
                    'El triangle de l’esquerra fa exactament 3,5 cm, 12 cm i 12,5 cm.',
                    'Si dobles les tres mides, surten 7, 24 i 25: tres nombres enters que compleixen el teorema de Pitàgores.',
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
            crida: ['Com pots fer un triangle equilàter sense regle, sense compàs i sense mesurar res?'],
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

        'a4': {
            titol: 'El secret del full A4',
            curs: 'Des de 3r d’ESO',
            crida: ['Un full A4 fa 21 cm × 29,7 cm.', 'Per què no fa 21 cm × 30 cm?'],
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
                    ['En canvi, en un full de 21 cm × 30 cm hi hauria més de 3 mm de diferència.'],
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
                p2: ['Abans de plegar, aposta: quins cercles creus que quedaran plans?'],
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

        'fulls': {
            titol: 'Es pot plegar pla?',
            instruccions: [
                'Retalla els quatre cercles.',
                'Abans de plegar, aposta: quins creus que quedaran plans?',
                'Després, plega cada cercle per les seves quatre línies a la vegada.',
            ],
            imprimeix: 'Imprimeix',
            torna: 'Torna a l’activitat',
        },
    };
});
