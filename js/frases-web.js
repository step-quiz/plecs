/* Sentence review on the site itself: open any page with ?frases=1.
 * Under each sentence there is a box with its text. Changes are saved in this browser, and «Copiar les frases» copies
 * the changed ones as JSON: {frases:1, web, quan, canvis:[{id, pagina, original, nou}]}. An empty box means «remove it».
 * Without ?frases=1 this file does nothing.
 *
 * What counts as a sentence:
 *   data-frase="pistes.91.1"   on the element that holds ONE sentence; the key says where it lives in the source (preferred)
 *   data-frase-font="…"        its source text, when the screen shows something else ($formula$, [name] for what the program fills in)
 *   data-auto="main"           on this <script> (or data-frases-auto on <html>): splits by itself every text inside that selector
 *   data-sense-frases          on any element: nothing inside it is reviewed, not even what has data-frase
 */
(() => {
  "use strict";
  const AUTO = (document.currentScript && document.currentScript.dataset.auto) || document.documentElement.dataset.frasesAuto || "";
  if (new URLSearchParams(location.search).get("frases") !== "1") return;

  const CLAU = "frases:canvis", PAGINA = location.pathname;
  const FORA = "script,style,noscript,template,pre,svg,math,textarea,input,select,iframe,canvas,video,audio,object,[data-sense-frases],frases-caixa,frases-barra";
  const CLICABLE = "button,a[href],label,summary,[role=button],[role=link],[role=option],[role=tab],[role=menuitem]";
  const ABREV = ["p. ex", "ex", "etc", "sr", "sra", "dr", "dra", "núm", "pàg", "pàgs", "fig", "cap", "vol", "ed", "aprox", "màx", "mín", "art", "tel"];

  /* ---- Storage: {key: {id, pagina, original, nou}}. Read again before each write: other tabs share it. ---- */
  let memoria = {}, desa = true;
  const llegeix = () => { if (desa) try { memoria = JSON.parse(localStorage.getItem(CLAU)) || {}; } catch (e) { desa = false; } return memoria; };
  const escriu = (o) => { memoria = o; if (desa) try { localStorage.setItem(CLAU, JSON.stringify(o)); } catch (e) { desa = false; } pintaBarra(); };

  /* ---- Text ---- */
  const net = (s) => s.replace(/\s+/g, " ").trim();
  /* The same wording once typeset: ’ for ', «» for "", × for x, m² for m^2, 3 cm for 3cm. Commas and full stops still count. */
  const nus = (s) => s.replace(/×/g, "x").replace(/[’‘´`]/g, "'").replace(/[«»“”]/g, '"').normalize("NFKC").replace(/[\s^]/g, "");
  /* The same words, also once the accents and the punctuation are corrected: only for sentences with a key of their own */
  const mots = (s) => s.replace(/×/g, "x").normalize("NFKD").replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();
  const lletres = (s) => /\p{L}{2}/u.test(s);
  const empremta = (s) => { let h = 5381; for (const c of s) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
  const propi = (n) => [...n.childNodes].some((c) => c.nodeType === 3 && lletres(c.data));
  const esLinia = (e) => { const d = getComputedStyle(e).display; return d === "contents" || d.startsWith("inline"); };
  /* Is this inline element part of its parent's sentence? A word in bold is; each button of a row is not. */
  const dinsDelPare = (e) => esLinia(e) && (propi(e.parentElement) || (getComputedStyle(e).display === "inline" && !e.matches(CLICABLE)));
  /* The source text of an element: formulas drawn by KaTeX go back to $…$. In auto mode, inner blocks are left for their own turn. */
  function font(e, auto) {
    let s = "";
    for (const c of e.childNodes) {
      if (c.nodeType === 3) s += c.data;
      else if (c.nodeType !== 1) continue;
      else if (c.matches(".katex,.katex-display")) { const a = c.querySelector('annotation[encoding="application/x-tex"]'); if (a) s += "$" + a.textContent + "$"; }
      else if (c.localName === "br") s += " ";
      else if (c.matches(FORA) || (auto && (c.matches("[data-frase]") || !dinsDelPare(c)))) s += " ";
      else s += c.localName === "code" ? "`" + c.textContent + "`" : font(c, auto);
    }
    return s;
  }
  /* Same rules as scripts/munta.py: never inside a formula or code, never after an abbreviation */
  function talla(t) {
    const cec = t.replace(/\$[^$]*\$|`[^`]*`/g, (m) => "x".repeat(m.length)), r = [];
    let inici = 0;
    for (const m of cec.matchAll(/[.!?…]+[»”")\]]*\s+(?=[«“"(¿¡$`*]*[A-ZÀ-ÖØ-Þ0-9x$])/g)) {
      const abans = cec.slice(inici, m.index).toLowerCase();
      if (cec[m.index] === "." && (ABREV.some((a) => abans === a || /[\s(«]/.test(abans.at(-a.length - 1) || "") && abans.endsWith(a)) || /(^|\s)[a-zà-ÿ0-9]$/.test(abans))) continue;
      r.push(t.slice(inici, m.index + m[0].length).trim());
      inici = m.index + m[0].length;
    }
    r.push(t.slice(inici).trim());
    return r.filter(Boolean);
  }

  /* ---- The boxes. Shadow DOM and a constructed style sheet: the site's CSS does not reach them, and a strict CSP allows them. ---- */
  const estil = (css) => { const f = new CSSStyleSheet(); f.replaceSync(css); return f; };
  const BASE = "*{box-sizing:border-box;font:16px/1.4 system-ui,sans-serif;color:#000}button{cursor:pointer;min-height:40px;padding:4px 12px;border:1.5px solid #555;border-radius:4px;background:#fff}@media(hover:hover){button:hover{border-color:#000;box-shadow:0 0 0 1.5px #000;background:#ececec}}:focus-visible{outline:3px solid #1d4ea6;outline-offset:1px}[hidden]{display:none!important}";
  const CAIXA = estil(BASE + ":host{all:initial;display:block!important;flex:none;align-self:stretch;grid-column:1/-1;margin:4px 0 12px;text-align:left;min-width:min(190px,60vw)}textarea{display:block;width:100%;padding:7px 9px;border:1.5px solid #8a7a2f;border-radius:4px;background:#fffbe6;resize:none;overflow:hidden}.canvi textarea{background:#ffe9a8;border-color:#000}.peu{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:4px}.peu span{font-size:14px;background:#fff;padding:0 4px}");
  const BARRA = estil(BASE + ":host{all:initial;display:block!important;height:66px;flex:none;grid-column:1/-1}div{position:fixed;top:8px;left:8px;z-index:2147483647;max-width:calc(100vw - 16px);display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:6px;background:#ffe9a8;border:1.5px solid #000;border-radius:6px}.copia{font-weight:700}.mal{background:#c2142b;color:#fff;padding:4px 8px;flex-basis:100%}textarea{flex:1 0 100%;height:40vh;min-width:min(520px,85vw);padding:8px}");
  const CEGUES = ["keydown", "keyup", "keypress", "input", "beforeinput", "change", "paste", "copy", "cut", "click", "dblclick", "mousedown", "mouseup", "pointerdown", "pointerup", "touchstart", "touchend", "focusin", "focusout", "submit"];
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; if (t === "button") e.type = "button"; return e; };
  function amfitrio(nom, full) {
    const h = document.createElement(nom), o = h.attachShadow({ mode: "open" });
    o.adoptedStyleSheets = [full];
    for (const t of CEGUES) h.addEventListener(t, (e) => e.stopPropagation()); // the site's shortcuts do not hear what is typed here
    return [h, o];
  }

  const caixes = new Map(); // sentence element -> {text, hosts}
  const perClau = new Map(); // storage key -> Set of repaint functions (the same sentence can be on the screen twice)
  function caixa(frase) {
    const [h, o] = amfitrio("frases-caixa", CAIXA), d = el("div"), t = el("textarea"), peu = el("div", "peu"), n = el("span"), b = el("button", "", "Torna a l'original"), clau = frase.id;
    t.rows = 1; t.lang = "ca"; t.spellcheck = true; t.setAttribute("aria-label", "Frase: " + frase.text);
    peu.append(n, b); d.append(t, peu); o.append(d);
    const alt = () => { t.style.height = "auto"; if (t.scrollHeight) t.style.height = t.scrollHeight + 3 + "px"; };
    const pinta = (mateix) => {
      const c = llegeix()[clau], canvi = !!c && c.original === frase.text;
      if (!mateix) t.value = canvi ? c.nou : frase.text;
      d.classList.toggle("canvi", canvi); peu.hidden = !canvi; n.textContent = canvi && !c.nou ? "Es traurà" : "Canviada"; alt();
    };
    const guarda = (nou) => {
      const q = llegeix();
      if (nou === frase.text) delete q[clau]; else q[clau] = { id: frase.id, pagina: PAGINA, original: frase.text, nou };
      escriu(q); for (const f of perClau.get(clau)) f(f === pinta);
    };
    t.addEventListener("input", () => { if (t.value.includes("\n")) { const i = t.selectionStart; t.value = t.value.replace(/\n/g, " "); t.setSelectionRange(i, i); } guarda(net(t.value)); });
    b.addEventListener("click", () => { t.value = frase.text; guarda(frase.text); t.focus(); });
    if (!perClau.has(clau)) perClau.set(clau, new Set());
    perClau.get(clau).add(pinta); h.oblida = () => { perClau.get(clau).delete(pinta); h.remove(); };
    h.pinta = pinta;
    return h;
  }
  function tracta(e, frases) {
    const text = frases.map((f) => f.text).join("\n"), abans = caixes.get(e);
    if (abans) { if (abans.text === text && abans.hosts.every((h) => h.isConnected)) return; abans.hosts.forEach((h) => h.oblida()); }
    const q = llegeix(); let surt = false;
    for (const f of frases) { // a change that is already on the site, even typeset, leaves the list by itself
      const fet = (c, igual) => c.nou === f.text || (c.original !== f.text && igual(c.nou) === igual(f.text));
      if (q[f.id] && fet(q[f.id], mots)) { delete q[f.id]; surt = true; }
      if (f.auto) for (const k in q) if (k.startsWith("auto:") && fet(q[k], nus)) { delete q[k]; surt = true; }
    }
    if (surt) escriu(q);
    const hosts = frases.map(caixa);
    posa(e, hosts);
    caixes.set(e, { text, hosts }); hosts.forEach((h) => h.pinta());
  }
  /* Right under the sentence; inside a list item or a cell; and under the whole row when it sits in a one-line row of buttons */
  function posa(e, hosts) {
    const fila = (x) => { const s = getComputedStyle(x); return s.display.endsWith("flex") && s.flexDirection.startsWith("row") ? s.flexWrap : ""; };
    let a = e.closest(CLICABLE) || e;
    while (a.parentElement && a.parentElement !== document.body && fila(a.parentElement) === "nowrap") a = a.parentElement;
    if (a.matches("li,td,th,dt,dd,caption,legend")) { a.append(...hosts); return; }
    if (fila(a.parentElement)) for (const h of hosts) h.style.flex = "1 0 100%"; // a row that wraps: a line of its own
    while (a.nextElementSibling && a.nextElementSibling.localName === "frases-caixa") a = a.nextElementSibling;
    a.after(...hosts);
  }
  const visible = (e) => e.isConnected && e.getClientRects().length > 0;
  const revisable = (e) => visible(e) && !e.closest("[data-sense-frases]");
  function blocs(arrel) {
    const r = new Set(), w = document.createTreeWalker(arrel, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) {
      const n = w.currentNode; let e = n.parentElement;
      if (!lletres(n.data) || e.closest(FORA + ",.katex,[data-frase]")) continue;
      while (e !== arrel && dinsDelPare(e)) e = e.parentElement;
      if (visible(e)) r.add(e);
    }
    return r;
  }
  function escaneja() {
    for (const [e, c] of caixes) if (!revisable(e)) { c.hosts.forEach((h) => h.oblida()); caixes.delete(e); }
    for (const e of document.querySelectorAll("[data-frase]")) {
      const text = net(e.dataset.fraseFont || font(e, false));
      if (text && revisable(e)) tracta(e, [{ id: e.dataset.frase, text }]);
    }
    if (AUTO) for (const a of document.querySelectorAll(AUTO)) for (const e of blocs(a)) {
      const f = talla(net(font(e, true))).filter(lletres).map((text) => ({ id: "auto:" + empremta(text), text, auto: true }));
      if (f.length) tracta(e, f);
    }
    ull.takeRecords();
  }

  /* ---- «Copiar les frases», always at the top left ---- */
  const [barra, ob] = amfitrio("frases-barra", BARRA), db = el("div"), copia = el("button", "copia", "Copiar les frases"), quants = el("span"), buida = el("button", "", "Buidar"), mal = el("span", "mal", "Aquest navegador no desa els canvis: copia les frases abans de sortir de la pàgina."), manual = el("textarea");
  manual.hidden = mal.hidden = true; manual.readOnly = true; manual.setAttribute("aria-label", "Frases canviades, per copiar"); quants.setAttribute("role", "status");
  db.append(copia, quants, buida, mal, manual); ob.append(db);
  function pintaBarra(missatge) {
    const n = Object.keys(llegeix()).length;
    quants.textContent = missatge || (n === 1 ? "1 canviada" : n + " canviades"); buida.hidden = !n; mal.hidden = desa;
  }
  copia.addEventListener("click", async () => {
    const canvis = Object.values(llegeix()).map(({ id, pagina, original, nou }) => ({ id, pagina, original, nou }));
    const text = JSON.stringify({ frases: 1, web: location.host, quan: new Date().toISOString(), canvis }, null, 1);
    try { await navigator.clipboard.writeText(text); manual.hidden = true; pintaBarra(canvis.length === 1 ? "Copiada 1 frase" : "Copiades " + canvis.length + " frases"); }
    catch (e) { manual.hidden = false; manual.value = text; manual.focus(); manual.select(); pintaBarra("Copia aquest text"); }
    setTimeout(() => pintaBarra(), 4000);
  });
  let segur = 0;
  buida.addEventListener("click", () => {
    if (Date.now() - segur > 4000) { segur = Date.now(); buida.textContent = "Segur? Torna a clicar"; setTimeout(() => { buida.textContent = "Buidar"; }, 4000); return; }
    segur = 0; buida.textContent = "Buidar"; escriu({}); for (const s of perClau.values()) for (const f of s) f();
  });

  /* ---- Start; the site can draw or change its texts at any time. Links to the same site keep the mode. ---- */
  let pendent = false;
  const ull = new MutationObserver(() => { if (!pendent) { pendent = true; setTimeout(() => { pendent = false; escaneja(); }, 200); } });
  addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[href]"); if (!a) return;
    const u = new URL(a.href, location.href);
    if (u.protocol === location.protocol && u.host === location.host && !u.searchParams.has("frases")) { u.searchParams.set("frases", "1"); a.href = u.href; }
  }, true);
  addEventListener("storage", (e) => { if (e.key === CLAU) { pintaBarra(); for (const s of perClau.values()) for (const f of s) f(); } });
  const comenca = () => {
    document.body.prepend(barra); pintaBarra(); escaneja();
    ull.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["class", "style", "hidden", "open", "data-frase", "data-frase-font", "data-sense-frases"] });
  };
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", comenca); else comenca();
})();
