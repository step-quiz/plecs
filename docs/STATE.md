# STATE — plecs

Agent memory. English. Update on every change.

## Now
- Online at https://plecs.step-quiz.net since 2026-12-27 (first lot). Ten activities once the ZIP `lot-2` is uploaded: the
  seven of ESO and the three of Batxillerat. Nothing else is approved: a new activity needs a new proposal.
- **Texts: 508 sentences, all drafts except the four he corrected** (below). He is reviewing them with `?frases=1`, a few
  at a time. The ones of the second lot are new and nobody has read them yet.
- Finger gesture confirmed by the user on his Google Pixel (2026-12-27).

## 2026-12-27 — second lot: Batxillerat
- `parabola`, `triseccio` and `capsa`, with engines `conica.js`, `abe.js` and `capsa.js`, and two more sheets to print
  (`fulls.html#parabola`, `fulls.html#triseccio`). `fulls.html` alone is still the sheet of the discs.
- First texts corrected by the user, applied word for word: `web.intro.1`, `equilater.crida.0`, `a4.crida.1` and
  `fulls.instruccions.1`. Two drafts he had not touched follow them, and he was told: `a4.rao.passos.2` (the example sheet is
  now 20 cm × 30 cm: 30 − 20√2 = 1.7 cm) and `vertex-pla.plega.p2` (the same instruction as the sheet of the discs).
- He types ' on his keyboard and the site has ’: with the old `js/frases-web.js`, an applied correction with an apostrophe
  stayed in his list as pending. Fixed on 2026-12-27 in the skill `artifact-revisio` and in this copy: a correction that the
  site already has, typeset or not, leaves the list.
- What the corrections teach: shorter and more direct, «construir» rather than «fer», «endevina» rather than «aposta»,
  «sense X ni Y», and say what the student does («observes què passa»), not what he should look for.

## 2026-12-27 — v1, first lot: the seven ESO activities
- Origin: the user asked for research on origami and mathematics for ages 13–18 (Claude doc «Origami i matemàtiques de 13 a
  18 anys») and then for a site proposal (review artifact «Proposta de web: Plecs», both in his claude.ai account). He
  approved the twenty points.
- Bootstrapped from `compas`: `_headers`, `tools/versio.py`, `tests/harness.js`, `tests/run-all.js`, `tests/repo.test.js`,
  `tests/docs_vs_codi.py`, `.prettierrc.json`, workflows `tests.yml` and `unzip-upload.yml`.
- Preview: his artifact «Plecs (previsualització)» holds the first lot, plus a footer link to the review mode. It is no
  longer updated: the site is online. If he pastes a JSON from there, `web` is the artifact's address; the ids are the same.

## Decisions of the user (2026-12-27)
| Point | Decision |
|---|---|
| Name | Plecs, repository `plecs`, `plecs.step-quiz.net`, motto «Un plec i una pregunta.» |
| Level | One site from 2n ESO to 2n Batxillerat; the first steps for ESO, the last one harder |
| Steps | Plega · Mou · Per què? · I si…? |
| Paper | Always a real sheet first; a button lets the student continue; the site checks nothing |
| Sheets to print | Only where a drawing is needed before folding: `vertex-pla`, `parabola`, `triseccio` |
| Gesture | Drag the vertex; the crease appears by itself |
| Lengths | Visible in cm while folding, `≈` when not exact; verdict «Fet!» and one sentence, no scores or tolerances |
| Lots | First lot = every ESO activity he approved; second lot = parabola, trisection and box |
| Texts | Reviewed on the site itself, `?frases=1` |

## Known traps
- **Finger drag on Android** (reported by the user on a Pixel, 2026-12-27, on the prototype): the page scrolled instead of
  moving the vertex. `touch-action: none` was on a `<g>` inside the SVG and Chrome ignores it there. It is now on the
  `<svg>`, with a non-passive `touchmove` as a second defence. Simulated mouse events did not show the fault:
  `tests/navegador.py` uses real touch events.
- **His unsent corrections live only in his browser** (`localStorage`, tied to the key and to the original wording). If a
  published sentence that he has not sent back is reworded or its key renamed, his edit no longer shows in its box, and the
  JSON he pastes later carries an original that is not on the site. Only add keys.
- `Comu.diu` does not write `data-frase` inside `[data-sense-frases]`. It was needed because `js/frases-web.js` ignored that
  attribute; fixed in the skill and in this copy on 2026-12-27.
- The user has no Codespaces credits: never give him Codespace steps. He uploads a ZIP to `_uploads/`; a workflow is pasted
  on GitHub's web page. This `unzip-upload.yml` is shorter than the one in the other repositories, also accepts a ZIP in the
  root, and skips the tests while `tests.yml` does not exist.
- Lines drawn on the paper use the classes `guia dins` and `marca dins`: the paper is light in both themes, and the plain
  classes follow the theme.
- The box (`capsa.js`) has no depth buffer: `noms(state)` lists the facets from far to near for the fixed point of view
  (azimuth −28°, elevation 42°). Another point of view needs another order.
- The folded sheet of `un-tall` can go below the drawing: `dibuixa()` raises everything by `dy` to keep it inside.
- `LICENSE` and `LLICENCIA.md` are plain copies. If they should follow `step-quiz-commons`, add an entry `plecs` to its
  `comuns.json` and copy `plantilles/comuns.yml` to `.github/workflows/`.

## Ideas not done
- The hand that shows the gesture (`gest.js` of `step-quiz-commons`) the first time.
- Links from `compas` (E1, E12) and `mosaics` to Plecs, and a stop in `tour.html` of `operacions`.
