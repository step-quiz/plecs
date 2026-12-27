# STATE — plecs

Agent memory. English. Update on every change.

## 2026-12-27 — v1, first lot: the seven ESO activities
- Origin: the user asked for research on origami and mathematics for ages 13–18 (Claude doc «Origami i matemàtiques de 13 a
  18 anys») and then for a site proposal (review artifact «Proposta de web: Plecs», both in his claude.ai account). He
  approved the twenty points.
- Bootstrapped from `compas`: `_headers`, `tools/versio.py`, `tests/harness.js`, `tests/run-all.js`, `tests/repo.test.js`,
  `tests/docs_vs_codi.py`, `.prettierrc.json`, workflows `tests.yml` and `unzip-upload.yml`.
- **All texts in `js/ui/textos.js` are drafts** (336 sentences). He reviews them on the site with `?frases=1`.
- Preview: his artifact «Plecs (previsualització)» holds the same files, plus a footer link to the review mode. If he
  pastes a JSON from there, `web` is the artifact's address; the ids are the same.
- Not tested on a real phone yet: only in Chrome with real touch events (`tests/navegador.py`).

## Decisions of the user (2026-12-27)
| Point | Decision |
|---|---|
| Name | Plecs, repository `plecs`, `plecs.step-quiz.net`, motto «Un plec i una pregunta.» |
| Level | One site from 2n ESO to 2n Batxillerat; the first steps for ESO, the last one harder |
| Steps | Plega · Mou · Per què? · I si…? |
| Paper | Always a real sheet first; a button lets the student continue; the site checks nothing |
| Sheets to print | Only where a drawing is needed before folding: `vertex-pla` (done), parabola and trisection (pending) |
| Gesture | Drag the vertex; the crease appears by itself |
| Lengths | Visible in cm while folding, `≈` when not exact; verdict «Fet!» and one sentence, no scores or tolerances |
| Lots | First lot = every ESO activity he approved |
| Texts | Reviewed on the site itself, `?frases=1` |

## Pending: second lot (approved, Batxillerat)
1. **La paràbola dels plecs** (1r Batx.): F goes many times onto a line; the creases are tangent to a parabola. I si…?: a
   circle instead of the line gives an ellipse or a hyperbola. Needs a sheet to print.
2. **Trisecar un angle** (1r–2n Batx.): one fold that takes two points onto two lines (Abe). The student slides one point
   along the first line until the other falls on the second. I si…?: cube root of 2, cubic equations. Link to challenge E12
   of `compas`. Needs a sheet to print.
3. **La capsa de més volum** (2n Batx.): the traditional masu box holds 84,4 % of the maximum, V(h) = h(s − 2h)², maximum at
   h = s/6. Needs its own drawing.

## Known traps
- **Finger drag on Android** (reported by the user on a Pixel, 2026-12-27, on the prototype): the page scrolled instead of
  moving the vertex. `touch-action: none` was on a `<g>` inside the SVG and Chrome ignores it there. It is now on the
  `<svg>`, with a non-passive `touchmove` as a second defence. Simulated mouse events did not show the fault:
  `tests/navegador.py` uses real touch events.
- `js/frases-web.js` ignores `data-sense-frases` on elements that carry `data-frase`; `Comu.diu` therefore does not write
  `data-frase` inside such an area.
- The folded sheet of `un-tall` can go below the drawing: `dibuixa()` raises everything by `dy` to keep it inside.
- `LICENSE` and `LLICENCIA.md` are plain copies. If they should follow `step-quiz-commons`, add an entry `plecs` to its
  `comuns.json` and copy `plantilles/comuns.yml` to `.github/workflows/`.

## Ideas not done
- The hand that shows the gesture (`gest.js` of `step-quiz-commons`) the first time.
- Links from `compas` (E1) and `mosaics` to Plecs, and a stop in `tour.html` of `operacions`.
