# SPEC — plecs

Static web (`plecs.step-quiz.net`). Catalan UI, students aged 13–18. English docs for a cold-start agent.

## Hard constraints
- Classic scripts, works from `file://`; no ES modules, `fetch`, network, `Math.random`, inline scripts/styles or `style`
  attributes (CSP in `_headers`). ES5-style code (`var`, `function`), 4 spaces, Prettier config in `.prettierrc.json`.
- Every JS file has the banner with `FITXER: <path>`. No `http(s)://` literal in JS (`#compas` in `index.html` holds a base).
- Phone first: 320 px without horizontal scroll, controls ≥ 44 px, light and dark, `prefers-reduced-motion`, keyboard parity.
- Paper is light in both themes, so anything drawn on it uses dark ink (class `dins`, `--tinta-paper`).

## Units and conventions
- Model coordinates: y up, 1 unit = 1 cm on a 16 × 16 sheet (a square of 16 cm can be cut out of an A4). In `a4.js` one cm
  is `E = 0.45` units; `parabola.js` uses a 16 × 12.5 sheet; `capsa.js` places several drawings in one box, each with its own
  scale; in `tetraedre.js` one unit is 1.6 cm and in `dos-plecs.js` one cm is `K = 0.9` units. Angles in degrees in the UI,
  radians inside `Plec.gira`.
- An exact length has at most one decimal in cm; anything else carries `≈` (`Comu.coma`). Decimal comma, dot for thousands.

## Activity contract
`window.Activitats['<id>'] = { ordre, caixa(pas), mini(L), plega(ctx), mou(ctx), rao(ctx), isi(ctx), enllac?, textEnllac? }`
- `caixa(pas)` → `[x0, y0, x1, y1]`, the visible box; `pas` ∈ `plega | mou | rao | isi | mini`.
- `mini(L)` draws the card of the home page.
- `plega(ctx)` draws the flat sheet; may return `{ anima: paint(k), ms }`, k from 0 to 1, for «Mira com es plega».
- `rao(ctx)` returns `paint(hintsOpen, stepsOpen)`; `app.js` handles the hints and calls it after every change.
- `ctx = { L, C, panell, missatge, diu(key, values), fet(key, values), nota() }`. `diu` writes a message; `fet` writes it as
  the verdict and saves the step; `nota` only saves it. Keys are relative to the activity (`'mou.inici'`).
- `enllac`: hash of the matching challenge in `compas.step-quiz.net` (`equilater`: `#E1`, `triseccio`: `#E12`). `textEnllac`:
  key of its text inside `web` (default `enllac`).

## Shared pieces
| File | Contract |
|---|---|
| `js/ui/comu.js` | `Comu.diu(el, 'id.step.key', values)` writes one `<span data-frase="key.n">` per sentence; `{x}` placeholders; no line break inside «16 cm», «16 − x», «la recta r» or «V′(h)» (the last one with an invisible U+2060, so the source goes to `data-frase-font`). Nothing is marked inside `[data-sense-frases]`. `aposta` = question with options: wrong → `diu` of that option, right → removes the options and calls back. |
| `js/ui/llenc.js` | `Llenc.munta(svg, box)` → `L`: `pol, trenc, lin, cercle, arc, sector, txt, paper, anima, agafador, toca, situa, neteja`. `neteja()` clears the drawing but not the handles. Pointer events are listened on the whole SVG; the nearest handle within 54 px is grabbed and keeps its offset to the finger; a movement under 4 px is a tap. |
| `js/ui/app.js` | Router by `location.hash`; review mode by `?frases=1`. |
| `js/ui/guia.js` | Teacher's guide. Reuses the figure of «Per què?» with every hint open (`DIBUIX` = the two exceptions) and `MINUTS` = estimated minutes per step. Print: `.fitxa` = one A4 page, the rest of the page is a box for notes. |
| `js/ui/fulls.js` | `FULLS[hash] = { clau, torna, pinta }`: keys of the texts, activity to go back to, drawing. One A4 page each; one unit of the drawing is 1 cm on paper (`css/fulls.css` fixes the width in mm). |

## Engines (pure, no DOM, dual export)
| File | What |
|---|---|
| `js/motor/plec.js` | `mediatriu(p, q)`, `plega(sheet, A, P)` → `{recta, mou, queda, solapa, talls, costats}`, `haga(c, x)` → `{baix, dalt, plegat, tall}`, `capes`/`plegaCapes` (stacked layers as isometries), `rectesDe(segments)` = number of different carrier lines, `atzar(seed)` |
| `js/motor/vertex.js` | `obertura(angles)` = abs(a₁ − a₂ + a₃ − …); `tanca` = 0; `assigna(angles)` → M/V by the crimp proof of Kawasaki's theorem (fold the smallest angle, merge, repeat); `CERCLES` for `fulls.html` |
| `js/motor/tira.js` | Marks j/n: odd j folds the right side, even j the left one; `volta(n)`, `periode(n)` |
| `js/motor/tall.js` | Four rigid sectors around the incentre; sector CA is fixed, sector AT turns π·t around IA, IB is solved from the spherical linkage. At t = 1 the three sides lie on line AC |
| `js/motor/conica.js` | `contacte(F, q)` = point where the fold of Q = (q, 0) touches the parabola; `contacteCercle(O, R, F, g)` the same for Q on a circle (`null` on an asymptote); `lloc` → `centre / dins / sobre / fora`; `corba` → list of branches (a hyperbola starts at an asymptote so that no branch is split) |
| `js/motor/abe.js` | `triseca(h, x)`: fold that takes O to P = (x, h) → `{recta, P, M, N, angle}`, where `angle` is the one it trisects; `lloc(h, degrees)` = the x that solves a given angle; `arrel(k, t)`: fold that takes A = (0, 1) to (−2t, −1) → images of A and B = (k, 0), X, Y; it solves t³ = k when B falls on x = −k |
| `js/motor/triangle.js` | Triangle with BC horizontal. `vertex(B, C, b, c)`; `limita(q, B, C, zone, min)` and `graus(B, C, q, min)` → `{a, b, c}` in whole degrees that add up to 180, snapped to 90 within 2°; `quadrilater(P)` → midpoints and where each vertex lands; `solapa(V, M, N, t)` = vertex of a flap turned t radians; `tanca(A, B, C)` → `{cas: tanca / pla / obert, mig, gir, punta}`; `caixa(a, b, c)` → box of the tetrahedron or `null` |
| `js/motor/trossos.js` | `talla(folds, total)` → pieces; `marge`, `tanca`; `poligon(t, base)` = cyclic polygon with that side horizontal; `oberta(t)` = the pieces of a strip that cannot close, laid over the longest one; `probabilitat(n)` → `[p, q]` |
| `js/motor/capsa.js` | `volum, millor (s/6), tradicional (s/4)`; `trossos(s, h)` → the 29 facets of the open sheet abs(x) + abs(y) ≤ s; `lloc(q, s, h, state)` → 3D position of a point for the state `{vx, vy, w, e, f}` (corners to the centre, walls, ends up, ends over); `FETA` = finished |

## Mathematics, by activity
- `punt-mitja`: sheet of side c, vertex to (x, c): legs x and (c² − x²)/2c, hypotenuse (c² + x²)/2c; second triangle: legs
  c − x and 2cx/(c + x). With c = 160 mm the three lengths are whole mm only for x = 40, 80 and 120. x = c·p/q gives
  q² − p², 2pq, q² + p². 20-21-29 comes from 2/5 and also from 3/7: both are accepted.
- `atzar`: the flap is a triangle iff P is inside both circles of radius c centred at the two neighbours of A. Area π/2 − 1.
  Estimate shown: 2(t/n + 1).
- `equilater`: AB' = AB and B' on the bisector of AB. Largest: side c/cos 15° = c(√6 − √2) at 15°.
- `a4`: crease of a 45° fold = √2 · short side. Half a sheet of ratio r has ratio 2/r.
- `cinc-parts`: folds for 1/n = order of 2 mod n (n odd); the error is divided by 2^k; R/L sequence read backwards = binary
  period of 1/n.
- `vertex-pla`: Kawasaki (both directions) and Maekawa, proved with the flattened polygon (interior angles 0° and 360°).
- `un-tall`: triangle molecule (three bisectors and the perpendicular from the incentre to AB). Square: two diagonals.
- `tres-angles`: H = foot of the altitude on BC. The crease A → H joins the midpoints E and F; EA = EB = EH, so the crease
  B → H goes through E. It fails when B or C is obtuse (H outside the paper); with the longest side as base it always works.
  With a right angle at B, H = B and only two vertices move. The folded sheet is a rectangle, double everywhere: area = base ·
  height/2. Quadrilateral: each crease is parallel to a diagonal, so each vertex lands on the foot of the perpendicular to it;
  the four coincide iff the diagonals are perpendicular (convex quadrilaterals only: the handles do not leave them).
- `tetraedre`: at the midpoint D of BC meet the angles C, A and B: the flaps B and C can join iff A < B + C. Edges a, b, c =
  half the sides; box x² = (b² + c² − a²)/2 and so on, volume xyz/3 (four corners of xyz/6 are empty). Right triangle: x = 0.
  72V² = (a² + b² − c²)(b² + c² − a²)(c² + a² − b²).
- `dos-plecs`: strip of 20 cm, two independent uniform folds. Triangle iff every piece < 10 cm: one fold in each half (1/2) and
  middle piece < 10 (1/2 of that). n pieces: each one is longer than half with probability 1/2ⁿ⁻¹, never two at once. The seed
  60 gives an ordinary series (48 triangles in the first 200 strips). A different experiment, only in the guide: fold once and
  then fold the longer piece, 2 ln 2 − 1 ≈ 0.39.
- `parabola`: the crease is the perpendicular bisector of FQ; its only point just above Q is at the same distance from F and
  from the edge. Focus F = (8, 4), directrix y = 0. With Q on a circle of centre O and radius R: F inside, TO + TF = R
  (ellipse, foci O and F); F outside, the difference is R (hyperbola); F = O, circle of radius R/2; F on the circle, every
  crease goes through O. The question («on toca la paràbola?») appears after 26 of the 33 positions of Q.
- `triseccio`: sheet of 16 cm, r at h = 4, OB = BA = 4. P = (4/tan(θ/3), 4). It fits in the sheet for θ from 42.1° to 90°;
  the text says 45° to 90°. The handle snaps to the solution within 2.8 mm. Angles offered: 66, 60, 75 and 54 (60° cannot
  be trisected with ruler and compass; it is the example in the reasoning). Cube roots: right triangles OAX, OXY and OYB are
  similar, 1 : t : t² : t³.
- `capsa`: s = side of the square with the four corners at the centre (12 cm from a sheet of 17 cm). V(h) = h(s − 2h)²,
  maximum at h = s/6, where the side of the base is 4h. Traditional h = s/4: 27/32 = 84.4 % of the maximum. Without
  calculus: 4h + (s − 2h) + (s − 2h) = 2s is constant. **The corner triangles have legs h and lie on an end of width s − 2h:
  they fit only if h ≤ s/3**, so the paper step asks for 1 to 4 cm, and the finished box is drawn without them.

## Texts and review mode
- `js/ui/textos.js` is data only: activity → step → key → array of sentences. `rao` = `{pregunta, pistes[], passos[]}`.
- `js/ui/textos-guia.js` is the same for the teacher's guide, and hangs from `Textos.guia` in the browser:
  activity → `mates, material, solucions{plega, mou, rao, isi}, observa[]`. A separate file so that the students' page does not
  load the solutions.
- `?frases=1`: «Plega» and «Per què?» are reviewed in place (everything open); under «Mou» and «I si…?» a list shows every
  text of the step with the moment when it appears (`js/ui/contextos.js`). Titles and summaries are reviewed on the home
  page only. Each sentence can be reviewed in exactly one place.

## Tests
- `tests/plec.test.js`: 20,000 random folds (area, congruent flap, triangle/quadrilateral against the two arcs), Haga lengths.
- `tests/motors.test.js`: layers, Kawasaki/Maekawa on 3,000 random vertices, n ≤ 199 for the strip, 500 random triangles
  (rigid, joined, collinear sides), the four discs, 2,000 folds tangent to the parabola, constant sum or difference for the
  other conics, trisection from 0.1° to 90°, cube roots, the box (volumes, maximum, rigid and joined facets), 1,891 triangles
  folded into a tetrahedron (closed, flat, open; box and volume), 1,000 quadrilaterals and 3,000 folded strips.
- `tests/guia.test.js`: every number of the teacher's solutions, recomputed with the engines.
- `tests/repo.test.js`: cited files, script order, forbidden APIs, banners, texts (≤ 40 words, quotes, one sentence per item,
  contexts, missing keys), licence, CSP, workflows.
- `tests/docs_vs_codi.py`: README table, routes, storage key and teacher's key against the code.
- `tests/navegador.py` (manual, Playwright): 53 screens × 3 sizes, thirteen activities by touch at 412 and 320 px, keyboard,
  labels inside the drawing, controls ≥ 44 px, with `window.claude` defined; the three sheets (one page each)
  and the teacher's guide (cover + one page per activity, nothing cut); with `?frases=1`, every sentence in exactly one place.
