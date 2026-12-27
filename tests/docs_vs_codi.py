#!/usr/bin/env python3
"""
PROJECTE: plecs (Step Quiz, vanilla JS)
FITXER: tests/docs_vs_codi.py
ROL: Que la documentació diu el mateix que el codi:
  - les rutes entre `cometes` del README, de CLAUDE.md i de docs/ existeixen;
  - la taula d'activitats del README té les mateixes activitats, en el mateix
    ordre, amb el títol i el curs de js/ui/textos.js;
  - la clau de localStorage i la solució del full dels cercles són les del codi.
ÚS: python3 tests/docs_vs_codi.py   (només biblioteca estàndard)
"""
import pathlib
import re
import sys

ARREL = pathlib.Path(__file__).resolve().parent.parent
llegeix = lambda rel: (ARREL / rel).read_text(encoding='utf-8')
errors = []


def comprova(cond, msg):
    if not cond:
        errors.append(msg)


readme = llegeix('README.md')

# 1. Rutes citades (les que només tenen nom de fitxer es busquen a tot el repositori)
tots = {p.name for p in ARREL.rglob('*') if '.git/' not in str(p)}
FORA = {'comuns.json', 'plantilles/comuns.yml', 'gest.js', 'tour.html'}  # són de step-quiz-commons i d'operacions
for doc in ('README.md', 'CLAUDE.md', 'docs/SPEC.md', 'docs/STATE.md'):
    text = re.sub(r'<!-- regles-comunes:inici -->.*?<!-- regles-comunes:fi -->', '', llegeix(doc), flags=re.S)
    for ruta in re.findall(r'`/?([\w./-]+\.(?:js|css|html|py|yml|json|md))(?:\?[^`]*)?`', text):
        if ruta in FORA:
            continue
        comprova((ARREL / ruta).exists() or ('/' not in ruta and ruta in tots), f'{doc} cita `{ruta}`, que no existeix')

# 2. Taula d'activitats
textos = llegeix('js/ui/textos.js')
codi = []
for f in (ARREL / 'js/activitats').glob('*.js'):
    s = f.read_text(encoding='utf-8')
    codi.append((int(re.search(r'^\s+ordre: (\d+),', s, re.M).group(1)), f.stem))
codi.sort()
comprova([n for n, _ in codi] == list(range(1, len(codi) + 1)), f'js/activitats: els «ordre» no van seguits: {codi}')
files = re.findall(r'^\| `([a-z0-9-]+)` \| ([^|]+) \| ([^|]+) \|', readme, re.M)
comprova([f[0] for f in files] == [i for _, i in codi], f'README.md: la taula no va en l’ordre {[i for _, i in codi]}')
for i, titol, curs in files:
    m = re.search(rf"\n        '?{re.escape(i)}'?: \{{\n\s+titol: '([^']+)',\n\s+curs: '([^']+)'", textos)
    comprova(m, f'js/ui/textos.js: no trobo {i}')
    if m:
        comprova(m.group(1) == titol.strip(), f'README.md: {i} es diu «{m.group(1)}», no «{titol.strip()}»')
        ple = curs.strip().replace(' ESO', ' d’ESO').replace(' Batxillerat', ' de Batxillerat')
        comprova(m.group(2) == f'Des de {ple}', f'README.md: el curs de {i} és «{m.group(2)}»')

# 3. Desat
claus = set(re.findall(r"'(plecs:v1:\w+)'", llegeix('js/ui/comu.js')))
comprova(claus and all(f'`{c}`' in readme for c in claus), f'README.md no cita les claus de localStorage {claus}')

# 4. Quins cercles es pleguen plans
plans = []
for lletra, angles in re.findall(r"lletra: '(\w)'.*?angles: \[([\d, ]+)\]", llegeix('js/motor/vertex.js')):
    a = [int(x) for x in angles.split(',')]
    if a[0] + a[2] == 180:
        plans.append(lletra)
comprova(f'{" and ".join(plans)} fold' in readme, f'README.md: els cercles que queden plans són {plans}')

if errors:
    print(f'✗ plecs: {len(errors)} discrepàncies entre la documentació i el codi:')
    for e in errors:
        print('  - ' + e)
    sys.exit(1)
print('✓ plecs: la documentació quadra amb el codi.')
