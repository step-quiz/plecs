# CLAUDE.md — plecs

<!-- regles-comunes:inici -->
## Regles comunes de Step Quiz

*Aquest bloc és igual a tots els repositoris de `step-quiz`. Les regles específiques d'aquest
repositori, si n'hi ha més avall, manen sobre aquestes quan diuen una altra cosa.*

- **Llengua.** Parla amb l'usuari en català. Tot el que veu l'alumnat, també en català.
- **L'usuari.** David, llicenciat en Matemàtiques i professor d'ESO i Batxillerat a Catalunya.
  Programa en C i dissenya algorismes; d'HTML, CSS, JS, Git, GitHub, Codespaces i LaTeX en sap
  el que cal per fer-los servir, no més. Quan hagi de fer alguna cosa (pull, push, commit, pujar
  un ZIP, compilar…), dona-li els passos numerats, amb les ordres o els textos per copiar i
  enganxar, i explica què fa cada pas.
- **ZIP.** Els ZIP que lliuris, l'usuari els puja a `_uploads/` (GitHub → `_uploads/` →
  *Add file* → *Upload files*), i el workflow `unzip-upload.yml` els descomprimeix a l'arrel i en
  fa commit. Per tant, les rutes de dins del ZIP comencen a l'arrel del repositori (`js/app.js`,
  no `projecte/js/app.js`): cap carpeta que ho contingui tot. El que hi hagi a `.github/` s'ignora;
  els workflows es canvien des del web de GitHub.
- **Publicació.** Els webs es publiquen amb Cloudflare Pages a cada commit de `main`. Cap missatge
  de commit pot portar `[skip ci]`, `[ci skip]` ni `[cf-pages-skip]`, tampoc els dels workflows
  que desen fitxers generats: Cloudflare no publicaria aquell commit.
- **Webs estàtiques.** HTML, CSS i JavaScript sense compilació ni servidor, si aquest repositori
  no diu el contrari. Cap dada personal de l'alumnat en un repositori públic.
- **Documentació.** Si canvies el comportament, posa al dia el README i els documents que el
  descriuen en el mateix commit. Si el codi i un document no coincideixen, el que s'ha
  d'arreglar és el document.
- **Proves.** Abans de lliurar res, passa les proves del repositori i digues-ne el resultat.
<!-- regles-comunes:fi -->

## This repository

**Plecs** (`plecs.step-quiz.net`): paper-folding maths activities. Read first: `README.md` (map), `docs/SPEC.md`
(contracts and maths) and `docs/STATE.md` (decisions and pending work; update it with every change).

- **Works from `file://`.** Classic scripts, no ES modules, no `fetch`, no network, no build. No `style` attributes and no
  inline scripts (CSP in `_headers`). No `http(s)://` literal in JS: the base of an external link goes in the HTML.
- **No `Math.random`**: use `Plec.atzar(seed)`.
- **Never name anything `claude`** in the code: the claude.ai artifact viewer owns that name and the preview would not run.
- **Texts live only in `js/ui/textos.js`.** At most 40 words per text, one sentence per array item. Read the user's skill
  `estil-textos-mates` before writing one. Every new text is a draft: say so, and add when it appears to
  `js/ui/contextos.js` (a test checks it).
- **Verdict:** «Fet!» and one mathematical fact. Never scores, counts, ticks or tolerances. A wrong answer says «Encara no.»
  and what to look at. Paper comes first and the site never checks it.
- **Gestures:** `touch-action: none` must be on the `<svg>` itself, never on an element inside it, because Chrome ignores
  it there and the phone scrolls the page. Test with real touch events (`tests/navegador.py`), not with the mouse.
- **The user validates the mathematics.** A new activity needs its engine tested in `tests/`.

Tests, from the root:

```
node tests/run-all.js
python3 tests/navegador.py
```

After changing any CSS or JS: `python3 tools/versio.py`.
