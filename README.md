# plecs

Static site of paper-folding maths activities for students aged 13–18 (2n ESO to 2n Batxillerat), in Catalan:
https://plecs.step-quiz.net. Motto: «Un plec i una pregunta.» It is about mathematics, not about folding animals.
The idea behind it: **paper gives one case, the screen gives all of them**.

Vanilla HTML, CSS and JavaScript. No server, no build step, no network requests, no accounts. It must work by
double-clicking `index.html` (`file://`). Cloudflare Pages publishes every commit of `main`.

Read next: `CLAUDE.md` (rules), `docs/SPEC.md` (contracts, engines, every activity), `docs/STATE.md` (decisions taken by
the user, what is pending, known traps).

## Activities

Single page. The address chooses the screen: `#<id>` opens step 1, and `#<id>-mou`, `#<id>-rao` and `#<id>-isi` open the
other three.

| Id | Title | From | Mathematics | Last step («I si…?») |
|---|---|---|---|---|
| `punt-mitja` | El vèrtex al punt mitjà | 2n ESO | Haga's first theorem: the 6-8-10 triangle, similarity | The fraction p/q gives every Pythagorean triple |
| `atzar` | Triangle o quadrilàter? | 3r ESO | Haga's random folds: the border is two arcs | Probability π/2 − 1; class table that estimates π |
| `equilater` | El triangle equilàter | 2n ESO | Two folds give an equilateral triangle | The largest one in the square is turned 15° |
| `tres-angles` | Els tres angles, junts | 2n ESO | The three angles of a triangle folded onto the foot of the altitude: 180°, and the area formula | A quadrilateral does it only if its diagonals are perpendicular |
| `a4` | El secret del full A4 | 3r ESO | The crease equals the long side: ratio √2 | Why the A series needs exactly √2 |
| `cinc-parts` | Cinc parts iguals, gairebé a ull | 4t ESO | Fujimoto's approximation: each fold halves the error | n odd: order of 2 mod n, period of 1/n in binary |
| `vertex-pla` | Es pot plegar pla? | 3r ESO | Kawasaki: alternate angles add up to 180° | Maekawa: mountains and valleys differ by 2 |
| `un-tall` | Un sol tall | 2n ESO | A triangle folded along its bisectors is cut with one cut | A square, with two folds |
| `tetraedre` | Quins triangles fan un tetraedre? | 3r ESO | A triangle folded along its midlines closes if it is acute, lies flat if it is right, never closes if it is obtuse | The tetrahedron in a box: one third of it, and Pythagoras |
| `dos-plecs` | Un triangle amb dos plecs a l’atzar | 4t ESO | A strip folded at two random places makes a triangle with probability 1/4 | n pieces: 1 − n/2ⁿ⁻¹ |
| `parabola` | La paràbola dels plecs | 1r Batxillerat | Folds that take a point of the edge to F are the tangents of a parabola | A circle instead of the edge: ellipse or hyperbola |
| `triseccio` | Trisecar un angle | 1r Batxillerat | Abe's fold: two points onto two lines trisect an angle | The same fold finds cube roots |
| `capsa` | La capsa de més volum | 2n Batxillerat | Masu box of any height: V(h) = h(12 − 2h)², maximum at h = 2 | The best box always has h = s/6, also without calculus |

Four steps in every activity: **Plega** (a real sheet of paper; a button lets the student go on without it, and nothing is
checked), **Mou** (the same fold on the screen: drag the vertex, see the lengths), **Per què?** (the question, hints one
by one, then the reasoning) and **I si…?** (the generalisation, for older students).

Sheets to print, one A4 page each, at real size:

| Address | Activity | What it has |
|---|---|---|
| `fulls.html` | `vertex-pla` | Four discs with four creases each. **Teacher's key: B and C fold flat; A and D do not (20° are missing).** The page does not say it |
| `fulls.html#parabola` | `parabola` | The line r with a mark every centimetre, and F at 4 cm |
| `fulls.html#triseccio` | `triseccio` | A square of 16 cm with an angle at O, the line r at 4 cm, and B and A. **Teacher's key: the angle is 66°, so each part is 22°.** The page does not say it |

`guia.html` is the teacher's guide: a cover page and one A4 page per activity with material, time, solutions and what to watch
for, plus an empty box for notes on paper. It has the solutions, so **no student page links to it** and it carries `noindex`.
The minutes are estimates that nobody has tried in class.

## Files

| File | Role |
|---|---|
| `index.html`, `fulls.html`, `guia.html` | The app, the sheets to print and the teacher's guide |
| `js/motor/plec.js` | One-fold engine: crease = perpendicular bisector, reflection, Haga lengths, several layers, seeded PRNG |
| `js/motor/vertex.js` | Creases that meet at a point: does it close, folded state, mountain/valley assignment, the four discs |
| `js/motor/tira.js` | Strip divided into n equal parts (Fujimoto) |
| `js/motor/tall.js` | Triangle folded along its bisectors: rigid 3D motion of four sectors |
| `js/motor/conica.js` | Folds that take a point of a line or of a circle to F: point of contact and envelope (the three conics) |
| `js/motor/abe.js` | One fold that takes two points onto two lines: trisection and cube roots |
| `js/motor/capsa.js` | Masu box of any height: volume, 29 facets and their rigid 3D motion |
| `js/motor/triangle.js` | A triangle folded at its midpoints: angles in whole degrees, folded quadrilateral, tetrahedron and its box |
| `js/motor/trossos.js` | Strip folded at several places: pieces, whether they close, the polygon, the probability |
| `js/ui/textos.js` | **Every text the student reads**, one sentence per array item |
| `js/ui/contextos.js` | When each text appears; shown only with `?frases=1` |
| `js/ui/textos-guia.js`, `js/ui/guia.js` | Texts of the teacher's guide (with the solutions) and its renderer |
| `js/ui/comu.js` | Helpers: write a text sentence by sentence, buttons, bets, sliders, counters, saved progress |
| `js/ui/llenc.js` | The SVG board: drawing primitives and handles for finger, mouse and keyboard |
| `js/activitats/punt-mitja.js` and the other twelve | One file per activity |
| `js/ui/app.js` | Router, home page, the four steps, hints, review mode |
| `js/ui/fulls.js` | Draws the three sheets of `fulls.html` |
| `js/frases-web.js` | Sentence review (`?frases=1`): exact copy of the asset of the user's skill `artifact-revisio`. Do not edit |
| `css/tokens.css`, `css/plecs.css`, `css/fulls.css`, `css/guia.css` | Colours (light and dark), styles, print styles |

Saved in the browser (`localStorage`, nothing leaves the device): `plecs:v1:fets`, the steps already done.

## Reviewing the texts

All texts are drafts until the user reviews them. He opens the site with `?frases=1`: each sentence gets a box, and
«Copiar les frases» copies the changes as JSON. Addresses: `/?frases=1` (home and general buttons),
`/?frases=1#punt-mitja`, `/?frases=1#punt-mitja-mou`…, `/fulls.html?frases=1`, `/fulls.html?frases=1#parabola`…,
`/guia.html?frases=1`. Links inside the site keep the mode. The `id` of each change is its key in `js/ui/textos.js`
(`punt-mitja.mou.p8.1` = second sentence of `mou.p8`) or, if it starts with `guia.`, in `js/ui/textos-guia.js`. His wording
is final. What he has not sent yet lives only in his browser, tied to the key and to the original wording: do not rename
keys or reword published sentences that he has not sent back.

## Tests

From the root of the repository (Node and Python 3 only; GitHub runs it on every push):

```
node tests/run-all.js
```

Before delivering any change to `js/` or `css/`, also the browser test, which GitHub cannot run (needs Playwright and
Chrome). It opens every screen at 320, 412 and 1280 px, completes the thirteen activities with real touch events and with the
keyboard, prints the three sheets and the teacher's guide, and checks that every sentence can be reviewed in exactly one
place:

```
python3 tests/navegador.py
```

After changing any CSS or JS: `python3 tools/versio.py` (updates the `?v=` of the HTML files).

## Uploading changes

The user uploads a ZIP to `_uploads/` (GitHub → `_uploads/` → *Add file* → *Upload files*); the workflow
`.github/workflows/unzip-upload.yml` extracts it at the root, commits it and launches the tests. A ZIP uploaded to the root
of the repository works too. Files under `.github/` cannot travel in a ZIP: they are edited on GitHub's web page.

<!-- atribucio-centre:inici -->

---

Material desenvolupat per **David Arso Civil** per al Departament de Matemàtiques de l'INS Miquel Tarradell.
Contingut sota CC BY-NC-SA 4.0, codi sota llicència MIT. Vegeu [`LLICENCIA.md`](LLICENCIA.md).

<!-- atribucio-centre:final -->
