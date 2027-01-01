// Disegni e corpi dei tasti del pad (0.1.27): si scelgono dal menu «Pad & Skin» e valgono per tutti i pad. I disegni dipinti stanno nella pagina (assets/pelle/ic_*.webp);
// gli altri pacchetti e i corpi stanno in tasti.js, accanto alla pagina, e si caricano solo quando servono (li chiude tools/tasti.py).
import { save, storeSave } from './core.js';
import { el, immagini } from './pelle.js';

export const DISEGNI27 = [
  { v: '', n: 'DIPINTI', d: 'A OLIO, A MANO, CON AMORE.' }, { v: 'pixel', n: 'PIXEL', d: 'QUADRATI. TUTTI. ANCHE LE COSE TONDE.' }, { v: 'fumetto', n: 'FUMETTO', d: 'CHINA, PUNTINI E COLORI CHE URLANO.' }, { v: 'neon', n: 'NEON', d: 'INSEGNE DI UN BAR CHE NON CHIUDE MAI.' },
  { v: 'vetrata', n: 'VETRATA', d: 'SCHEGGE DI CATTEDRALE. NON TIRATE SASSI.' }, { v: 'adesivi', n: 'ADESIVI', d: 'STACCATI DAL DIARIO DI BEATRICE.' }, { v: 'incisioni', n: 'INCISIONI', d: 'INCHIOSTRO, TORCHIO E MOLTA PAZIENZA.' }, { v: 'cartone', n: 'RUBBER HOSE', d: 'HANNO GLI OCCHI. ANCHE LE ARMI.' }, { v: 'prima', n: 'COME PRIMA', d: 'I DISEGNI E LE FRECCE DI UNA VOLTA.' },
];
export const CORPI27 = [
  { v: '', n: 'QUELLI DEL PAD', d: 'OGNI PAD PORTA I PROPRI.' }, { v: 'gelatina', n: 'GELATINA', d: 'SI SCHIACCIANO DA SOLI. QUASI.' }, { v: 'legno', n: 'LEGNO E OTTONE', d: 'DALLA BARCA DI CARONTE, LUCIDATI.' }, { v: 'pietra', n: 'PIETRA DEI DANNATI', d: 'QUATTRO TESCHI VI GUARDANO I POLLICI.' },
  { v: 'velluto', n: 'VELLUTO', d: 'POLTRONE DI PRIMA FILA, TAGLIA DITO.' }, { v: 'cromo', n: 'CROMO E LUCI', d: 'SPECCHIO, SPECCHIO DEL MIO PAD.' }, { v: 'alloro', n: 'CORONA D\'ALLORO', d: 'PREMI IL TASTO, VINCI LA CORONA.' }, { v: 'cartone', n: 'RUBBER HOSE', d: 'GIRATI A MANO NEL 1930. ANCORA TIEPIDI.' },
];
// Col cartone i tasti hanno i loro disegni, finché non se ne scelgono altri (0.1.30).
const nelTasti31 = () => !!save.cart30 && save.grafica === 32;
export const disegno27 = () => (nelTasti31() && DISEGNI27.find(q => q.v === (typeof save.tasti30 === 'string' ? save.tasti30 : 'cartone'))) || DISEGNI27.find(q => q.v === (save.disegni27 || '')) || DISEGNI27[0], corpo27 = () => (nelTasti31() && CORPI27.find(q => q.v === (typeof save.corpo31 === 'string' ? save.corpo31 : 'cartone'))) || CORPI27.find(q => q.v === (save.corpo27 || '')) || CORPI27[0];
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
export function cambiaDisegno(d) { const i = DISEGNI27.indexOf(disegno27()); const v31 = DISEGNI27[(i + d + DISEGNI27.length) % DISEGNI27.length].v; if (nelTasti31()) save.tasti30 = v31; else save.disegni27 = v31; carica27(); stato27.n++; storeSave(); }
export function cambiaCorpo(d) { const i = CORPI27.indexOf(corpo27()); const v31 = CORPI27[(i + d + CORPI27.length) % CORPI27.length].v; if (nelTasti31()) save.corpo31 = v31; else save.corpo27 = v31; carica27(); stato27.n++; storeSave(); }

// ---------- il foglio sopra al tasto, che si muove ----------
// Ogni tasto ha un foglio suo (#ia … #ig) con uno, due o tre strati: si muovono con le animazioni della pagina, che non costano niente al gioco.
const VERSO27 = { v_dante: -1, v_bea: -1, v_virgilio: 1, v_gemma: -1 }, ult27 = {};
function strato27(box, i) { let c = box.children[i]; if (!c) { c = document.createElement('canvas'); c.width = 240; c.height = 264; box.appendChild(c); } c.style.display = 'block'; const q = c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, 240, 264); q.scale(6, 6); q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; return q; }
function posa27(q, nome, x, y, w, h, gira, alfa = 1) { const p = pezzo27(nome); if (!p) return false; const z = Math.min(w / p[3], h / p[4]), L = p[3] * z, A = p[4] * z; q.globalAlpha = alfa; q.shadowColor = 'rgba(0,0,0,.55)'; q.shadowBlur = 5; q.shadowOffsetY = 4; q.save(); q.translate(x, y); if (gira) q.scale(-1, 1); q.drawImage(p[0], p[1], p[2], p[3], p[4], -L / 2, -A / 2, L, A); q.restore(); q.shadowColor = 'transparent'; q.globalAlpha = 1; return true; }
// Il contorno di un disegno, misurato una volta su un foglietto: serve a farlo stare giusto dentro al tasto, qualunque forma abbiano tutti e due (0.1.29).
const bordi29 = new Map();
function bordo29(p) {
  const chi = p[0].src ? p[0].src.length + p[0].src.slice(-60) : p[0].width, key = [chi, p[1], p[2], p[3], p[4]].join(); if (bordi29.has(key)) return bordi29.get(key); const N = 48, c = document.createElement('canvas'); c.width = c.height = N; const q = c.getContext('2d', { willReadFrequently: true }), z = N / Math.max(p[3], p[4]), L = p[3] * z, A = p[4] * z; q.drawImage(p[0], p[1], p[2], p[3], p[4], (N - L) / 2, (N - A) / 2, L, A); let D; try { D = q.getImageData(0, 0, N, N).data; } catch (e) { D = null; }
  const V = Array.from({ length: 32 }, (_, i) => [Math.cos(i * .19635), Math.sin(i * .19635), -99, 0, 0]); if (D) { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (D[(y * N + x) * 4 + 3] > 50) { const X = x + .5 - N / 2, Y = y + .5 - N / 2; for (const v of V) { const d = X * v[0] + Y * v[1]; if (d > v[2]) { v[2] = d; v[3] = X; v[4] = Y; } } } } const P = V.filter(v => v[2] > -99).map(v => [v[3] / N, v[4] / N]), R = P.length ? P : [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]]; bordi29.set(key, R); return R;
}
// Il più grande possibile dentro al cerchio A (centro x, y, raggio r) e sopra alla riga A.giu. Torna [centro x, centro y, lato].
function entra29(p, A) {
  const P = bordo29(p), mx = (Math.min(...P.map(v => v[0])) + Math.max(...P.map(v => v[0]))) / 2; let best = [A.x, A.y, 0];
  for (let j = 0; j <= 28; j++) { const oy = -A.r * .62 + j * A.r * .035; let s = 99; for (const [u, v] of P) { const a = (u - mx) * (u - mx) + v * v, b = v * oy, c = oy * oy - A.r * A.r; s = Math.min(s, (-b + Math.sqrt(Math.max(0, b * b - a * c))) / (a || 1e-6)); if (v > 0) s = Math.min(s, (A.giu - A.y - oy) / v); } if (s > best[2]) best = [A.x - mx * s, A.y + oy, s]; } return best;
}
// e.i27 = nome del disegno, oppure ['scambio', chi guida, chi entra]. A = { x, y, r, giu }: il cerchio libero dentro al tasto e la riga sotto cui non si scende.
export function sopra27(k, e, A) {
  const box = el('i' + k); if (!box) return false; const L = e && e.i27; if (!L || disegno27().v === 'prima') { if (box.firstChild) for (const c of box.children) c.style.display = 'none'; box.className = 't strato'; return false; }
  const n = Array.isArray(L) ? 3 : 1, al = e.spento ? .5 : 1; for (let i = n; i < box.children.length; i++) box.children[i].style.display = 'none'; let ok, cy = A.y;
  if (n === 3) { ok = pezzo27(L[1]) && pezzo27(L[2]); if (ok) { const h = Math.min(A.r * 1.36, (A.giu - A.y + A.r) * .94), y = Math.min(A.y, A.giu - h * .5); cy = y; posa27(strato27(box, 0), 'scambio', A.x, y - h * .02, h * 1.1, h * 1.02, 0, e.spento ? .35 : 1); posa27(strato27(box, 1), L[1], A.x - h * .32, y - h * .15, h * .52, h * .52, VERSO27[L[1]] < 0, al); posa27(strato27(box, 2), L[2], A.x + h * .2, y + h * .1, h * .72, h * .72, VERSO27[L[2]] > 0, al); } }
  else { const p = pezzo27(L); if (p) { const [x, y, s] = entra29(p, A), m = Math.max(p[3], p[4]), t = s * .97; cy = y; ok = posa27(strato27(box, 0), L, x, y, p[3] / m * t, p[4] / m * t, 0, al); } }
  if (!ok) { for (const c of box.children) c.style.display = 'none'; return false; }
  box.style.setProperty('--cy', (cy / 44 * 100).toFixed(1) + '%'); const mossa = e.quota >= 1 ? 'piena' : e.m27 && !e.spento ? e.m27 : '', nuovo = String(L) !== ult27[k]; ult27[k] = String(L); box.className = 't strato ' + (save.padfx === 0 ? '' : 'an-' + mossa) + (e.giu ? ' giu premi27' : ''); if (nuovo && e.nome && save.padfx !== 0) { box.classList.remove('cambia'); void box.offsetWidth; box.classList.add('cambia'); } return true;
}
