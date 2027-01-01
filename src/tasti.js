// Disegni e corpi dei tasti del pad (0.1.27): si scelgono dal menu «Pad & Skin» e valgono per tutti i pad. I disegni dipinti stanno nella pagina (assets/pelle/ic_*.webp);
// gli altri pacchetti e i corpi stanno in tasti.js, accanto alla pagina, e si caricano solo quando servono (li chiude tools/tasti.py).
import { save, storeSave } from './core.js';
import { el, immagini } from './pelle.js';

export const DISEGNI27 = [
  { v: '', n: 'DIPINTI', d: 'A OLIO, A MANO, CON AMORE.' }, { v: 'pixel', n: 'PIXEL', d: 'QUADRATI. TUTTI. ANCHE LE COSE TONDE.' }, { v: 'fumetto', n: 'FUMETTO', d: 'CHINA, PUNTINI E COLORI CHE URLANO.' }, { v: 'neon', n: 'NEON', d: 'INSEGNE DI UN BAR CHE NON CHIUDE MAI.' },
  { v: 'vetrata', n: 'VETRATA', d: 'SCHEGGE DI CATTEDRALE. NON TIRATE SASSI.' }, { v: 'adesivi', n: 'ADESIVI', d: 'STACCATI DAL DIARIO DI BEATRICE.' }, { v: 'incisioni', n: 'INCISIONI', d: 'INCHIOSTRO, TORCHIO E MOLTA PAZIENZA.' }, { v: 'prima', n: 'COME PRIMA', d: 'I DISEGNI E LE FRECCE DI UNA VOLTA.' },
];
export const CORPI27 = [
  { v: '', n: 'QUELLI DEL PAD', d: 'OGNI PAD PORTA I PROPRI.' }, { v: 'gelatina', n: 'GELATINA', d: 'SI SCHIACCIANO DA SOLI. QUASI.' }, { v: 'legno', n: 'LEGNO E OTTONE', d: 'DALLA BARCA DI CARONTE, LUCIDATI.' }, { v: 'pietra', n: 'PIETRA DEI DANNATI', d: 'QUATTRO TESCHI VI GUARDANO I POLLICI.' },
  { v: 'velluto', n: 'VELLUTO', d: 'POLTRONE DI PRIMA FILA, TAGLIA DITO.' }, { v: 'cromo', n: 'CROMO E LUCI', d: 'SPECCHIO, SPECCHIO DEL MIO PAD.' }, { v: 'alloro', n: 'CORONA D\'ALLORO', d: 'PREMI IL TASTO, VINCI LA CORONA.' },
];
export const disegno27 = () => DISEGNI27.find(q => q.v === (save.disegni27 || '')) || DISEGNI27[0], corpo27 = () => CORPI27.find(q => q.v === (save.corpo27 || '')) || CORPI27[0];
const fogli27 = {}; let attesa27 = null;
export const stato27 = { n: 0 }; // n cambia quando arriva qualcosa: i tasti si ridisegnano
export function carica27() {
  if (attesa27) return attesa27; const s1 = u => new Promise((ok, no) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  return (attesa27 = (async () => { if (!window.DCW_TASTI) { try { await s1('tasti.js'); } catch (e) { await s1('museo/tasti.js'); } } const T = window.DCW_TASTI; fogli27.N = T.nomi; fogli27.M = T.misure; fogli27.C = T.cella; await Promise.all(Object.entries(T.fogli).map(([k, u]) => new Promise(r => { const i = new Image(); i.onload = () => { fogli27[k] = i; r(); }; i.onerror = r; i.src = u; }))); window.DCW_TASTI = null; stato27.n++; })().catch(() => { attesa27 = null; stato27.n++; }));
}
// Un disegno: [immagine, x, y, larghezza, altezza]. Se il pacchetto scelto non è ancora arrivato si vede quello dipinto.
export function pezzo27(nome) {
  const v = disegno27().v; if (v && v !== 'prima') { const F = fogli27['d_' + v]; if (F) { const i = fogli27.N.indexOf(nome), m = i < 0 ? null : fogli27.M[v][i]; if (m) return [F, (i % 8) * fogli27.C + m[0], (i >> 3) * fogli27.C + m[1], m[2], m[3]]; } else carica27(); }
  const im = immagini['ic_' + nome]; return im && im.width ? [im, 0, 0, im.width, im.height] : null;
}
// Il corpo del tasto: otto colori per foglio, nell'ordine dei tasti.
export function fondo27(k) { const v = corpo27().v; if (!v) return null; const F = fogli27['c_' + v]; if (!F) { carica27(); return null; } const i = 'abcdefg'.indexOf(k), L = F.width / 4; return [F, (i % 4) * L, (i >> 2) * L, L, L]; }
export function cambiaDisegno(d) { const i = DISEGNI27.indexOf(disegno27()); save.disegni27 = DISEGNI27[(i + d + DISEGNI27.length) % DISEGNI27.length].v; carica27(); stato27.n++; storeSave(); }
export function cambiaCorpo(d) { const i = CORPI27.indexOf(corpo27()); save.corpo27 = CORPI27[(i + d + CORPI27.length) % CORPI27.length].v; carica27(); stato27.n++; storeSave(); }

// ---------- il foglio sopra al tasto, che si muove ----------
// Ogni tasto ha un foglio suo (#ia … #ig) con uno, due o tre strati: si muovono con le animazioni della pagina, che non costano niente al gioco.
const VERSO27 = { v_dante: -1, v_bea: -1, v_virgilio: 1, v_gemma: -1 }, ult27 = {};
function strato27(box, i) { let c = box.children[i]; if (!c) { c = document.createElement('canvas'); c.width = 240; c.height = 264; box.appendChild(c); } c.style.display = 'block'; const q = c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, 240, 264); q.scale(6, 6); q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; return q; }
function posa27(q, nome, x, y, w, h, gira, alfa = 1) { const p = pezzo27(nome); if (!p) return false; const z = Math.min(w / p[3], h / p[4]), L = p[3] * z, A = p[4] * z; q.globalAlpha = alfa; q.shadowColor = 'rgba(0,0,0,.55)'; q.shadowBlur = 5; q.shadowOffsetY = 4; q.save(); q.translate(x, y); if (gira) q.scale(-1, 1); q.drawImage(p[0], p[1], p[2], p[3], p[4], -L / 2, -A / 2, L, A); q.restore(); q.shadowColor = 'transparent'; q.globalAlpha = 1; return true; }
// e.i27 = nome del disegno, oppure ['scambio', chi guida, chi entra]. A = { y, h }: dove sta la parte libera del tasto.
export function sopra27(k, e, A) {
  const box = el('i' + k); if (!box) return false; const L = e && e.i27; if (!L || disegno27().v === 'prima') { if (box.firstChild) for (const c of box.children) c.style.display = 'none'; box.className = 't strato'; return false; }
  const n = Array.isArray(L) ? 3 : 1, al = e.spento ? .5 : 1; for (let i = n; i < box.children.length; i++) box.children[i].style.display = 'none'; let ok;
  if (n === 3) { ok = pezzo27(L[1]) && pezzo27(L[2]); if (ok) { posa27(strato27(box, 0), 'scambio', 20, A.y - .3, A.h * 1.1, A.h * 1.04, 0, e.spento ? .35 : 1); posa27(strato27(box, 1), L[1], 13.4, A.y - A.h * .15, A.h * .56, A.h * .56, VERSO27[L[1]] < 0, al); posa27(strato27(box, 2), L[2], 24.4, A.y + A.h * .1, A.h * .76, A.h * .74, VERSO27[L[2]] > 0, al); } } else ok = posa27(strato27(box, 0), L, 20, A.y, 28, A.h, 0, al);
  if (!ok) { for (const c of box.children) c.style.display = 'none'; return false; }
  box.style.setProperty('--cy', (A.y / 44 * 100).toFixed(1) + '%'); const mossa = e.quota >= 1 ? 'piena' : e.m27 && !e.spento ? e.m27 : '', nuovo = String(L) !== ult27[k]; ult27[k] = String(L); box.className = 't strato ' + (save.padfx === 0 ? '' : 'an-' + mossa) + (e.giu ? ' giu premi27' : ''); if (nuovo && e.nome && save.padfx !== 0) { box.classList.remove('cambia'); void box.offsetWidth; box.classList.add('cambia'); } return true;
}
