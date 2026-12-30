// Il controller sullo schermo: quindici versioni da scambiare al volo, tasti che cambiano con chi guida e coi menu, effetti mentre si gioca (0.1.9).
import { FRAMES } from './atlas.js';
import { fonte, save, storeSave, sedici, FONT_ORDER, fontCanvas } from './core.js';
import { app, Play } from './scenes.js';
import { ARMI, inMano, tasca, DI } from './armi.js';
import { el, immagini } from './pelle.js';
import { SPECIALI, speciale, piena } from './energia.js';

// ---------- le quindici versioni ----------
// Posti in unità di un tasto, dal centro del gruppo di destra: [x, y, grandezza]. s = gruppo di sinistra: [tipo, grandezza].
// a salta, b colpo, c cambio, d super, e mossa, f oggetto, g arma (sempre piccolo, appena sopra al colpo).
const ROMBO = { a: [0, .84, 1], b: [-.84, 0, 1], c: [0, -.84, 1], d: [.84, 0, 1], e: [-1.02, 1.04, .82], g: [-.95, -.93, .7] };
export const PADS = [
  { id: 'classico', n: 'CLASSICO', d: 'CROCE, QUATTRO TASTI E LA MOSSA SPECIALE.', t: 'pietra', s: ['croce', 2.3], p: ROMBO },
  { id: 'facile', n: 'FACILE', d: 'DUE FRECCE GRANDI, SALTO E COLPO. IL RESTO È PICCOLO.', t: 'gomma', s: ['frecce', 2.4], p: { a: [.42, .62, 1.5], b: [-.92, .72, 1.12], g: [-1.08, -.22, .68], e: [-.36, -.56, .84], c: [.44, -.78, .74], d: [1.13, -.54, .74] } },
  { id: 'avanzato', n: 'AVANZATO', d: 'IN PIÙ: USA L\'OGGETTO CHE HAI IN TASCA CON UN TOCCO.', t: 'neon', s: ['croce', 2.2], p: { a: [.06, .86, .95], b: [-.8, .16, .95], c: [.06, -.62, .95], d: [.92, .1, .95], e: [-.98, 1.12, .8], f: [.98, -.92, .72], g: [-.88, -.76, .7] } },
  { id: 'levetta', n: 'LEVETTA', d: 'UNA LEVA CHE SEGUE IL POLLICE.', t: 'ghiaccio', s: ['leva', 2.3], p: ROMBO },
  { id: 'gigante', n: 'GIGANTE', d: 'TASTI ENORMI, PER POLLICI ENORMI.', t: 'oro', s: ['croce', 2.45], p: { a: [.24, .92, 1.24], b: [-.9, .32, 1.16], c: [-.28, -.8, .9], d: [.74, -.42, 1.06], e: [-.98, 1.34, .8], g: [-1.1, -.64, .66] } },
  { id: 'mancino', n: 'MANCINO', d: 'TUTTO ALLO SPECCHIO, PER CHI USA LA SINISTRA.', t: 'pietra', s: ['croce', 2.3], p: ROMBO, specchio: 1 },
  { id: 'unamano', n: 'UNA MANO SOLA', d: 'CORRE DA SOLO: TU SALTI E COLPISCI. IN METRO FUNZIONA.', t: 'gomma', s: ['verso', 2.3], p: { a: [.24, .58, 1.6], b: [-1.02, .82, 1], g: [-1.12, -.08, .68], e: [-.5, -.68, .86], c: [.34, -.84, .74], d: [1.06, -.6, .74] } },
  { id: 'cabinato', n: 'SALA GIOCHI', d: 'LEVA COL POMELLO E SEI TASTI IN DUE FILE.', t: 'cabina', s: ['pomello', 2.3], p: { b: [-.95, -.2, .94], c: [0, -.42, .94], e: [.95, -.54, .94], a: [-.95, .8, .94], d: [0, .58, .94], f: [.95, .46, .94], g: [-.95, -1.06, .7] } },
  { id: 'chitarra', n: 'CHITARRA', d: 'I TASTI SONO PLETTRI IN FILA SUL MANICO. BEATRICE APPROVA.', t: 'chitarra', s: ['croce', 2.2], p: { a: [-.92, 1.02, .98], b: [-.36, .2, .98], d: [.26, -.6, .94], c: [1.02, -1.18, .84], e: [.78, .7, .96], g: [-1.1, -.4, .7] } },
  { id: 'libro', n: 'DIVINA COMMEDIA', d: 'UN LIBRO APERTO, INCHIOSTRO E CERALACCA.', t: 'libro', s: ['croce', 2.25], p: ROMBO },
  { id: 'nuvola', n: 'PARADISO', d: 'TASTI MORBIDI COME NUVOLE, A VENTAGLIO SOTTO AL POLLICE.', t: 'nuvola', s: ['disco', 2.3], p: { a: [.56, .74, 1.24], b: [-.6, .68, 1.06], g: [-1.18, -.06, .68], e: [-.86, -.86, .84], d: [-.04, -.48, .96], c: [.92, -.56, .92] } },
  { id: 'lava', n: 'FUCINA', d: 'PIETRE ROVENTI. QUANDO LA MOSSA È CARICA, SI VEDE.', t: 'lava', s: ['croce', 2.3], p: ROMBO },
  { id: 'vetrata', n: 'CATTEDRALE', d: 'UN ROSONE PER MUOVERSI, GEMME PER COLPIRE.', t: 'vetrata', s: ['disco', 2.4], p: ROMBO },
  { id: 'tasca', n: 'TASCABILE', d: 'DUE TASTI GRANDI IN DIAGONALE, COME SULLE CONSOLE DA VIAGGIO.', t: 'tasca', s: ['croce', 2.2], p: { a: [.76, .06, 1.28], b: [-.5, .62, 1.28], g: [-1.0, -.42, .7], d: [-.06, -.78, .88], c: [.86, -1.06, .8], e: [.68, 1.24, .92] } },
  { id: 'aria', n: 'INVISIBILE', d: 'SOLO I CONTORNI: SI VEDE TUTTO IL GIOCO.', t: 'aria', s: ['disco', 2.3], p: ROMBO },
];
export const padOra = () => PADS.find(p => p.id === save.pad) || PADS[0];
export function mettiPad(id) { save.pad = id; for (const k in disegnati) delete disegnati[k]; storeSave(); if (app.fit) app.fit(); }
export function cambiaPad(d) { const i = PADS.indexOf(padOra()); mettiPad(PADS[(i + d + PADS.length) % PADS.length].id); }

// ---------- aspetto ----------
// Il colore dice sempre la stessa cosa in tutti i pad: verde salta, rosso colpisce, azzurro cambia, giallo super, viola mossa.
const T0 = { a: ['#18b030', '#005c18', '#a8f878'], b: ['#e03018', '#841008', '#ffb098'], c: ['#1c7cf0', '#0c2c80', '#a8dcff'], d: ['#f4c020', '#946000', '#fff4b0'], e: ['#a83ce0', '#4c1080', '#ecb4ff'], f: ['#ec8820', '#7c3c00', '#ffdca0'], g: ['#8890a8', '#343c54', '#f0f4ff'] };
const misto = (a, b, k) => { const n = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = n(a), B = n(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const tinta = (c, k, s = c, l = c) => Object.fromEntries(Object.entries(T0).map(([z, [a, b, h]]) => [z, [misto(a, c, k), misto(b, s, k), misto(h, l, k)]]));
// col = tasti, forma, croce = [faccia, luce, ombra, freccia], targa = [fondo, bordo, scritta], stemma al centro della croce
export const TEMI = {
  pietra: { col: T0, forma: 'tondo', croce: ['#5c5478', '#b8b0d0', '#241c38', '#fcfcfc'], targa: ['#140c20', '#8878b0', '#fcfcfc'], stemma: 'teschio' },
  gomma: { col: tinta('#ffffff', .12), forma: 'gomma', croce: ['#fff4dc', '#ffffff', '#c89858', '#c02810'], targa: ['#ffffff', '#c89858', '#401808'], stemma: 'cuore' },
  neon: { col: T0, forma: 'neon', croce: ['#141830', '#48b8ff', '#04060e', '#a4ecff'], targa: ['#04060e', '#48b8ff', '#dcf8ff'], stemma: 'fulmine' },
  ghiaccio: { col: tinta('#b8ecff', .3, '#2060a0', '#ffffff'), forma: 'ghiaccio', croce: ['#a0dcf8', '#ffffff', '#2868a8', '#0c3c70'], targa: ['#0c2c50', '#b8ecff', '#ffffff'], stemma: 'fiocco' },
  oro: { col: tinta('#f0b830', .22, '#6c3c00', '#fff4c0'), forma: 'oro', croce: ['#e8ac28', '#fff0a8', '#7c4800', '#4c2000'], targa: ['#3c1c04', '#f8d860', '#fff0b8'], stemma: 'corona' },
  cabina: { col: T0, forma: 'cabina', croce: ['#d02818', '#ffb098', '#701008', '#fcfcfc'], targa: ['#101018', '#d0d0e0', '#fcfcfc'], stemma: 'stella' },
  chitarra: { col: T0, forma: 'plettro', croce: ['#5c2c14', '#d89858', '#240c04', '#ffdc60'], targa: ['#1c0a04', '#ffdc60', '#fff4d0'], stemma: 'nota' },
  libro: { col: tinta('#6c4020', .22, '#2c1404', '#f8ecc8'), forma: 'ceralacca', croce: ['#7c4c24', '#e0b478', '#381c08', '#f8ecc8'], targa: ['#f4e4bc', '#7c4c24', '#381808'], stemma: 'penna' },
  nuvola: { col: tinta('#ffffff', .3, '#c878a8', '#ffffff'), forma: 'nuvola', croce: ['#fff8fc', '#ffffff', '#e0a0c0', '#e07098'], targa: ['#ffffff', '#f0b8d0', '#70305c'], stemma: 'aureola' },
  lava: { col: tinta('#30201c', .3, '#180804', '#ffd060'), forma: 'roccia', croce: ['#48342c', '#ff9838', '#180c08', '#ffc850'], targa: ['#180c08', '#ff7818', '#ffe8a0'], stemma: 'fiamma' },
  vetrata: { col: T0, forma: 'gemma', croce: ['#3c4468', '#c8d0f0', '#10142c', '#ffe890'], targa: ['#10142c', '#c8b068', '#fff8dc'], stemma: 'croce' },
  tasca: { col: tinta('#a82858', .16), forma: 'piatto', croce: ['#34343c', '#74747e', '#0c0c10', '#d8d8d0'], targa: ['#d8d4c4', '#8c8878', '#28284c'], stemma: 'punto' },
  aria: { col: T0, forma: 'filo', croce: ['#ffffff', '#ffffff', '#000000', '#ffffff'], targa: ['#000000', '#ffffff', '#ffffff'], stemma: 'punto' },
};
const disegnati = {};
function disco(q, cx, cy, r, c) { q.fillStyle = c; q.beginPath(); q.arc(cx, cy, r, 0, 7); q.fill(); }
function tondo(q, x, y, w, h, r) { q.beginPath(); q.moveTo(x + r, y); q.arcTo(x + w, y, x + w, y + h, r); q.arcTo(x + w, y + h, x, y + h, r); q.arcTo(x, y + h, x, y, r); q.arcTo(x, y, x + w, y, r); q.closePath(); }
// Il contorno di ogni forma, centrato in (x, y) con raggio r: ombra, faccia, livello e luci usano tutti questo.
const SASSO = [1, .93, 1.02, .95, 1.03, .94, 1, .96, 1.02, .92, .99, .95];
const FORME = {
  tondo: (q, x, y, r) => { q.beginPath(); q.arc(x, y, r, 0, 7); },
  gomma: (q, x, y, r) => { const n = 40; q.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * 6.2832, c = Math.cos(a), s = Math.sin(a); q.lineTo(x + Math.sign(c) * Math.abs(c) ** .72 * r, y + Math.sign(s) * Math.abs(s) ** .72 * r * .97); } q.closePath(); },
  neon: (q, x, y, r) => { q.beginPath(); for (let i = 0; i < 6; i++) { const a = i * 1.0472, b = a + 1.0472, R = r * 1.06, p = [Math.cos(a) * R, Math.sin(a) * R], s = [Math.cos(b) * R, Math.sin(b) * R], m = k => [p[0] + (s[0] - p[0]) * k, p[1] + (s[1] - p[1]) * k]; if (!i) q.moveTo(x + m(.22)[0], y + m(.22)[1]); q.lineTo(x + m(.78)[0], y + m(.78)[1]); const n = [Math.cos(b + 1.0472) * R, Math.sin(b + 1.0472) * R]; q.quadraticCurveTo(x + s[0], y + s[1], x + s[0] + (n[0] - s[0]) * .22, y + s[1] + (n[1] - s[1]) * .22); } q.closePath(); },
  plettro: (q, x, y, r) => { q.beginPath(); q.moveTo(x, y + r * 1.06); q.bezierCurveTo(x - r * .5, y + r * .95, x - r * 1.12, y - r * .1, x - r * 1.02, y - r * .52); q.bezierCurveTo(x - r * .9, y - r * 1.02, x + r * .9, y - r * 1.02, x + r * 1.02, y - r * .52); q.bezierCurveTo(x + r * 1.12, y - r * .1, x + r * .5, y + r * .95, x, y + r * 1.06); q.closePath(); },
  ceralacca: (q, x, y, r) => { q.beginPath(); for (let i = 0; i <= 72; i++) { const a = i / 72 * 6.2832, R = r * (.97 + .045 * Math.sin(a * 7) + .025 * Math.sin(a * 3 + 1)); q.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); } q.closePath(); },
  nuvola: (q, x, y, r) => { q.beginPath(); for (let i = 0; i <= 96; i++) { const a = i / 96 * 6.2832, R = r * (.88 + .15 * Math.abs(Math.sin(a * 4 + .4))); q.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); } q.closePath(); },
  roccia: (q, x, y, r) => { q.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832 + .13; q.lineTo(x + Math.cos(a) * r * SASSO[i], y + Math.sin(a) * r * SASSO[i]); } q.closePath(); },
  gemma: (q, x, y, r) => { q.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832 + .3927; q.lineTo(x + Math.cos(a) * r * 1.05, y + Math.sin(a) * r * 1.05); } q.closePath(); },
}; for (const k of ['ghiaccio', 'oro', 'cabina', 'piatto', 'filo']) FORME[k] = FORME.tondo;
// Scritta a punti, nitida a ogni grandezza: m = larghezza di una lettera.
function scrivi(q, s, cx, y, c, m) { const f = fontCanvas(c); s = String(s).toUpperCase(); let x = cx - s.length * m / 2; q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; for (let i = 0; i < s.length; i++, x += m) { const k = FONT_ORDER.indexOf(s[i]); if (k > 0) q.drawImage(f, (k % 16) * f.z * 8, (k >> 4) * f.z * 8, f.z * 8, f.z * 8, x, y, m, m); } }
// La targhetta col nome: larga quanto serve, mai più del tasto, e la scritta ci sta sempre.
function targa(q, nome, cx, y, T, col, W0, spento, acceso) { const m = Math.min(5, (W0 - 4) / nome.length), w = nome.length * m + 4, h = m + 3.4, [f, b, i] = T; q.globalAlpha = 1; tondo(q, cx - w / 2 - .6, y - .6, w + 1.2, h + 2, 2.6); q.fillStyle = '#000'; q.fill(); tondo(q, cx - w / 2, y, w, h, 2); q.fillStyle = acceso ? col[2] : b; q.fill(); tondo(q, cx - w / 2 + .7, y + .7, w - 1.4, h - 1.4, 1.5); q.fillStyle = acceso ? col[1] : f; q.fill(); q.fillStyle = col[0]; q.globalAlpha = spento ? .3 : 1; q.fillRect(cx - w / 2 + 1.6, y + h - 1.7, w - 3.2, .8); q.globalAlpha = spento ? .5 : 1; scrivi(q, nome, cx, y + 1.3, acceso ? '#ffffff' : i, m); q.globalAlpha = 1; }
// Le icone dipinte, se ci sono (assets/pelle/ic_*.webp): nitide a qualunque grandezza e uguali in tutte le grafiche.
const PARI = { 'icone/pagina': 'libro', 'icone/fioretto': 'fioretto' };
export const bella9 = n => { const k = PARI[n] || n.replace('icone/', '').replace('ritratti/', 'v_'), im = immagini['ic_' + k]; return im && im.width ? im : null; };
const ultIcona = {};
// Un tasto: 40x44 unità, otto punti per unità, disco al centro in (20, 19). e = { icona, nome, giu, spento, quota (carica della mossa), taglio }
export function tastoPad(k, e) {
  const c = el('t' + k), key = JSON.stringify(e) + save.pad + sedici(); if (!c || disegnati[k] === key) return; disegnati[k] = key; const ic = (e.icona || '') + (e.nome || ''); if (ultIcona[k] !== undefined && ultIcona[k] !== ic && e.nome) { c.classList.remove('cambia'); void c.offsetWidth; c.classList.add('cambia'); } ultIcona[k] = ic;
  c.width = 320; c.height = 352; const q = c.getContext('2d'); q.scale(8, 8); const tema = TEMI[padOra().t], F = tema.forma, col = tema.col[k], [a, b, h] = col, forma = FORME[F], X = 20, r = 16.2, y = 18 + (e.giu ? 1.8 : 0), pieno = e.quota >= 1, G = (x0, y0, r0, r1, ...s) => { const w = q.createRadialGradient(x0, y0, r0, x0, y0, r1); s.forEach(([p, z]) => w.addColorStop(p, z)); return w; };
  if (F === 'filo') { // solo contorni
    q.globalAlpha = e.spento ? .45 : 1; forma(q, X, y, r); q.fillStyle = e.giu ? a : 'rgba(0,0,0,.28)'; q.fill(); if (e.quota !== undefined) { q.save(); forma(q, X, y, r); q.clip(); q.fillStyle = a; q.globalAlpha = .6; q.fillRect(0, y + r - 2 * r * Math.min(1, e.quota), 40, 40); q.restore(); } q.lineWidth = 3; q.strokeStyle = '#000'; forma(q, X, y, r); q.stroke(); q.lineWidth = 1.5; q.strokeStyle = h; q.stroke();
  } else {
    q.fillStyle = 'rgba(0,0,0,.42)'; forma(q, X, 22, r * 1.14); q.fill(); q.fillStyle = '#000'; forma(q, X, 18, r * 1.09); q.fill(); forma(q, X, 21, r * 1.09); q.fill();
    if (F === 'cabina' || F === 'oro') { const l = q.createLinearGradient(4, 2, 36, 38); for (const [p, z] of F === 'oro' ? [[0, '#fff8d0'], [.3, '#f0b830'], [.55, '#8c5400'], [.8, '#f8d860'], [1, '#6c3c00']] : [[0, '#ffffff'], [.35, '#a0a4b4'], [.55, '#50546c'], [.8, '#e8ecf8'], [1, '#404458']]) l.addColorStop(p, z); q.fillStyle = l; forma(q, X, 19.4, r * 1.03); q.fill(); q.fillStyle = '#181420'; forma(q, X, 19.4, r * .87); q.fill(); }
    const R = F === 'cabina' || F === 'oro' ? r * .82 : r; q.fillStyle = b; forma(q, X, 20.6, R); q.fill(); q.save(); forma(q, X, y, R); q.clip();
    q.fillStyle = F === 'neon' ? G(X, y, 2, R * 1.1, [0, misto(b, a, .5)], [1, misto(b, '#000000', .55)]) : F === 'piatto' ? a : G(X - R * .35, y - R * .45, R * .1, R * 1.65, [0, misto(a, h, .62)], [.42, a], [1, misto(a, b, .8)]); q.fillRect(0, 0, 40, 44);
    if (e.quota !== undefined) { q.fillStyle = misto(b, '#000000', .35); q.globalAlpha = .82; q.fillRect(0, 0, 40, 44); q.globalAlpha = 1; const v = Math.min(1, e.quota), Y = y + R - 2 * R * v; const l = q.createLinearGradient(0, Y, 0, y + R); l.addColorStop(0, pieno ? h : misto(a, h, .4)); l.addColorStop(1, a); q.fillStyle = l; q.beginPath(); q.moveTo(0, Y); for (let i = 0; i <= 40; i += 2) q.lineTo(i, Y + (pieno ? 0 : Math.sin(i * .5) * .9)); q.lineTo(40, 44); q.lineTo(0, 44); q.fill(); if (!pieno && v > .03) { q.strokeStyle = h; q.lineWidth = .9; q.beginPath(); for (let i = 0; i <= 40; i += 2) q.lineTo(i, Y + Math.sin(i * .5) * .9); q.stroke(); } }
    if (F === 'gemma') { q.strokeStyle = h; q.globalAlpha = .5; q.lineWidth = .7; for (let i = 0; i < 8; i++) { const an = i / 8 * 6.2832 + .3927, C = Math.cos(an), S = Math.sin(an); q.beginPath(); q.moveTo(X + C * R * .66, y + S * R * .66); q.lineTo(X + C * R * 1.05, y + S * R * 1.05); q.stroke(); } forma(q, X, y, R * .63); q.stroke(); q.globalAlpha = .28; q.fillStyle = '#ffffff'; q.beginPath(); q.moveTo(X - R * .66, y - R * .27); q.lineTo(X - R * .27, y - R * .66); q.lineTo(X - R * .4, y - R); q.lineTo(X - R, y - R * .4); q.fill(); q.globalAlpha = 1; }
    if (F === 'roccia') { q.lineCap = 'round'; for (const [w, z] of [[2.2, '#ff5000'], [.9, '#ffe070']]) { q.strokeStyle = z; q.lineWidth = w; q.globalAlpha = e.spento ? .35 : .95; q.beginPath(); q.moveTo(X - 17, y - 5); q.lineTo(X - 12, y - 7); q.lineTo(X - 10, y - 12); q.moveTo(X + 17, y - 3); q.lineTo(X + 12.4, y - 5); q.lineTo(X + 12, y - 11); q.moveTo(X + 15, y + 9); q.lineTo(X + 11, y + 6.4); q.moveTo(X - 15, y + 8); q.lineTo(X - 11.4, y + 5); q.stroke(); } q.globalAlpha = 1; }
    if (F === 'ghiaccio') { q.strokeStyle = '#ffffff'; q.globalAlpha = .55; q.lineWidth = .8; q.beginPath(); q.moveTo(X - 15, y + 2); q.lineTo(X - 9, y - 3); q.lineTo(X - 10, y - 9); q.moveTo(X + 6, y - 15); q.lineTo(X + 10, y - 8); q.lineTo(X + 15, y - 7); q.stroke(); q.globalAlpha = 1; }
    if (F === 'ceralacca') { q.strokeStyle = misto(b, '#000000', .3); q.lineWidth = 1.1; q.beginPath(); q.arc(X, y, R * .76, 0, 7); q.stroke(); q.strokeStyle = h; q.globalAlpha = .4; q.lineWidth = .6; q.beginPath(); q.arc(X, y + .7, R * .76, .3, 2.8); q.stroke(); q.globalAlpha = 1; }
    if (F !== 'piatto' && F !== 'neon' && F !== 'roccia') { const l = q.createLinearGradient(0, y - R, 0, y - R * .1); l.addColorStop(0, 'rgba(255,255,255,.72)'); l.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = l; q.beginPath(); q.ellipse(X, y - R * .52, R * .74, R * .4, 0, 0, 7); q.fill(); }
    q.restore(); if (F === 'neon' || F === 'roccia') { q.lineWidth = 1.5; q.strokeStyle = e.spento ? misto(h, '#000000', .55) : F === 'neon' ? h : '#ff8828'; if (!e.spento) { q.shadowColor = F === 'neon' ? h : '#ff5000'; q.shadowBlur = 26; } forma(q, X, y, R * .97); q.stroke(); q.shadowBlur = 0; } else { q.lineWidth = .9; q.strokeStyle = misto(h, '#ffffff', .2); q.globalAlpha = .55; forma(q, X, y, R - .7); q.stroke(); q.globalAlpha = 1; }
    if (pieno) { q.lineWidth = 1.8; q.strokeStyle = '#ffffff'; q.shadowColor = h; q.shadowBlur = 30; forma(q, X, y, R); q.stroke(); q.shadowBlur = 0; }
    if (e.spento && e.quota === undefined) { q.fillStyle = 'rgba(10,6,18,.5)'; forma(q, X, y, R + .4); q.fill(); }
  }
  // Il disegno: grande, al centro della parte libera, con la sua ombra.
  const nome = e.nome || '', iy = y - (nome ? 2.6 : 0), largo = F === 'plettro' ? 21 : 22, alto = nome ? 17.5 : 21; q.globalAlpha = e.spento ? .5 : 1;
  const tratto = (f, z, w) => { q.lineCap = q.lineJoin = 'round'; q.lineWidth = w + 2.4; q.strokeStyle = 'rgba(0,0,0,.75)'; q.beginPath(); f(0, .5); q.stroke(); q.lineWidth = w; q.strokeStyle = z; q.beginPath(); f(0, 0); q.stroke(); };
  if (e.icona === 'salto') tratto((x, d) => { q.moveTo(X, iy + 7 + d); q.lineTo(X, iy - 6 + d); q.moveTo(X - 6.4, iy + d); q.lineTo(X, iy - 6.6 + d); q.lineTo(X + 6.4, iy + d); }, '#ffffff', 3.6);
  else if (e.icona === 'ok') tratto((x, d) => { q.moveTo(X - 6.6, iy + d); q.lineTo(X - 1.6, iy + 5 + d); q.lineTo(X + 7, iy - 5.6 + d); }, '#ffffff', 3.4);
  else if (e.icona === 'via') tratto((x, d) => { q.moveTo(X - 5, iy - 5 + d); q.lineTo(X + 5, iy + 5 + d); q.moveTo(X + 5, iy - 5 + d); q.lineTo(X - 5, iy + 5 + d); }, '#ffffff', 3.4);
  else if (e.icona && bella9(e.icona)) { const im = bella9(e.icona), z = Math.min((largo + 1.5) / im.width, (alto + 1) / im.height), w = im.width * z, hh = im.height * z; q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.shadowColor = 'rgba(0,0,0,.6)'; q.shadowBlur = 8; q.shadowOffsetY = 5; q.drawImage(im, X - w / 2, iy - hh / 2, w, hh); q.shadowColor = 'transparent'; q.shadowBlur = 0; q.shadowOffsetY = 0; }
  else if (e.icona && FRAMES[e.icona]) {
    const f = FRAMES[e.icona], volto = e.icona.startsWith('ritratti/'), [sx, sy, sw, sh] = e.taglio || [0, 0, f[2], f[3]], u = fonte(e.icona), w = u[3]; q.imageSmoothingEnabled = false;
    if (volto) { const R = nome ? 9.6 : 11; q.save(); disco(q, X, iy, R + 1.1, '#000'); disco(q, X, iy, R + .4, h); q.beginPath(); q.arc(X, iy, R - .4, 0, 7); q.clip(); q.fillStyle = b; q.fillRect(0, 0, 40, 40); q.drawImage(u[0], u[1] + sx * w, u[2] + sy * w, sw * w, sh * w, X - R - .6, iy - R - .4, R * 2 + 1.2, (R * 2 + 1.2) * sh / sw); q.restore(); }
    else { const z = Math.min(largo / sw, alto / sh, 1.7), D = (dx, dy) => q.drawImage(u[0], u[1] + sx * w, u[2] + sy * w, sw * w, sh * w, X - sw * z / 2 + dx, iy - sh * z / 2 + dy, sw * z, sh * z); q.shadowColor = 'rgba(0,0,0,.8)'; q.shadowBlur = 5; q.shadowOffsetY = 6; D(0, 0); q.shadowBlur = 0; q.shadowOffsetY = 0; q.shadowColor = 'transparent'; }
  }
  q.globalAlpha = 1; if (nome) targa(q, nome, X, 32.6 + (e.giu ? .8 : 0), tema.targa, col, 40, e.spento && e.quota === undefined, pieno);
}
// Stemma al centro della croce: un segno piccolo che dice che pad è.
function stemma(q, s, x, y, c, o = '#000') {
  const P = (...p) => { q.beginPath(); p.forEach(([a, b], i) => i ? q.lineTo(x + a, y + b) : q.moveTo(x + a, y + b)); q.closePath(); q.fill(); }; q.fillStyle = c; q.strokeStyle = c; q.lineWidth = 1.2; q.lineCap = 'round';
  if (s === 'teschio') { q.beginPath(); q.arc(x, y - .8, 4.6, 0, 7); q.fill(); q.fillRect(x - 2.6, y + 2, 5.2, 3.4); disco(q, x - 1.9, y - .6, 1.3, o); disco(q, x + 1.9, y - .6, 1.3, o); q.fillStyle = o; q.fillRect(x - 1.1, y + 3.4, .7, 2); q.fillRect(x + .4, y + 3.4, .7, 2); }
  else if (s === 'cuore') { q.beginPath(); q.moveTo(x, y + 4.6); q.bezierCurveTo(x - 7, y - .4, x - 4.4, y - 5.4, x, y - 2); q.bezierCurveTo(x + 4.4, y - 5.4, x + 7, y - .4, x, y + 4.6); q.fill(); }
  else if (s === 'fulmine') P([1.6, -5.4], [-3.4, .8], [-.4, .8], [-1.6, 5.4], [3.4, -1], [.4, -1]);
  else if (s === 'fiocco') for (let i = 0; i < 6; i++) { const a = i * 1.0472; q.beginPath(); q.moveTo(x, y); q.lineTo(x + Math.cos(a) * 5, y + Math.sin(a) * 5); q.moveTo(x + Math.cos(a - .4) * 4.4, y + Math.sin(a - .4) * 4.4); q.lineTo(x + Math.cos(a) * 3, y + Math.sin(a) * 3); q.lineTo(x + Math.cos(a + .4) * 4.4, y + Math.sin(a + .4) * 4.4); q.stroke(); }
  else if (s === 'corona') P([-5, 3.6], [-5.4, -3], [-2.6, .2], [0, -4.6], [2.6, .2], [5.4, -3], [5, 3.6]);
  else if (s === 'stella') P(...Array.from({ length: 10 }, (_, i) => { const a = i * .6283 - 1.5708, r = i & 1 ? 2.3 : 5.4; return [Math.cos(a) * r, Math.sin(a) * r]; }));
  else if (s === 'nota') { disco(q, x - 2, y + 3, 2.3, c); q.fillRect(x - .6, y - 5, 1.1, 8); P([.4, -5], [4, -3], [3.4, -.4], [.4, -2.4]); }
  else if (s === 'penna') { P([4.6, -5], [1.6, 2.4], [-1.6, 3.4], [-.6, -.6]); q.beginPath(); q.moveTo(x - 4.4, y + 5.4); q.lineTo(x + 2, y - 1.6); q.stroke(); }
  else if (s === 'aureola') { q.lineWidth = 1.7; q.strokeStyle = '#f0b020'; q.beginPath(); q.ellipse(x, y, 5.4, 2.5, 0, 0, 7); q.stroke(); }
  else if (s === 'fiamma') { q.beginPath(); q.moveTo(x, y - 5.6); q.bezierCurveTo(x + 1, y - 2, x + 4.6, y - .6, x + 3.6, y + 2.8); q.bezierCurveTo(x + 2.6, y + 5.6, x - 2.6, y + 5.6, x - 3.6, y + 2.8); q.bezierCurveTo(x - 4.4, y, x - 1.4, y - 1.4, x, y - 5.6); q.fill(); }
  else if (s === 'croce') { q.fillRect(x - .9, y - 5, 1.8, 10); q.fillRect(x - 5, y - .9, 10, 1.8); disco(q, x, y, 2.4, c); disco(q, x, y, 1.2, o); }
  else disco(q, x, y, 2, c);
}
// Croce, disco, frecce, leva, pomello e interruttore di verso: stesso posto, disegni diversi. 64x64 unità (72x48 per frecce e verso).
export function direzioni(giu, leva) {
  const P = padOra(), tipo = P.s[0], key = tipo + giu.join() + P.id + (leva ? leva.map(v => Math.round(v * 12)).join() : '') + (app.verso || 0); if (disegnati.croce === key) return; disegnati.croce = key; const c = el('croce'), largo = tipo === 'frecce' || tipo === 'verso'; c.width = largo ? 576 : 512; c.height = largo ? 384 : 512; const q = c.getContext('2d'); q.scale(8, 8); const tema = TEMI[P.t], [m, l, s, f] = tema.croce, filo = tema.forma === 'filo', acc = '#f04020', LG = (x0, y0, x1, y1, ...z) => { const w = q.createLinearGradient(x0, y0, x1, y1); z.forEach(([p, k]) => w.addColorStop(p, k)); return w; };
  const tri = (cx, cy, a, b, z = 6, k = f) => { q.lineJoin = 'round'; q.beginPath(); if (a) { q.moveTo(cx + a * z, cy); q.lineTo(cx - a * z * .6, cy - z); q.lineTo(cx - a * z * .6, cy + z); } else { q.moveTo(cx, cy + b * z); q.lineTo(cx - z, cy - b * z * .6); q.lineTo(cx + z, cy - b * z * .6); } q.closePath(); q.lineWidth = z * .36; q.strokeStyle = k; q.fillStyle = k; q.stroke(); q.fill(); };
  // Un tasto rettangolare con spessore: serve a frecce e verso.
  const mattone = (x, y, w, h, su, r = 5) => { q.fillStyle = 'rgba(0,0,0,.4)'; tondo(q, x - .6, y + 1.6, w + 1.2, h + 1, r); q.fill(); q.fillStyle = '#000'; tondo(q, x, y, w, h, r); q.fill(); if (filo) { q.clearRect(x - 2, y - 2, w + 4, h + 6); q.globalAlpha = .3; tondo(q, x, y, w, h, r); q.fill(); q.globalAlpha = 1; } q.fillStyle = s; tondo(q, x + 1.2, y + 3.4, w - 2.4, h - 4.6, r - 1); if (!filo) q.fill(); const Y = y + 1.2 + (su ? 1.8 : 0), H = h - 5; q.fillStyle = su ? LG(0, Y, 0, Y + H, [0, '#ff8060'], [1, acc]) : LG(0, Y, 0, Y + H, [0, misto(m, l, .6)], [.4, m], [1, misto(m, s, .5)]); tondo(q, x + 1.2, Y, w - 2.4, H, r - 1); if (!filo || su) q.fill(); q.lineWidth = .8; q.strokeStyle = l; q.globalAlpha = .7; tondo(q, x + 1.8, Y + .6, w - 3.6, H - 1.2, r - 1.6); q.stroke(); q.globalAlpha = 1; return su ? 1.8 : 0; };
  if (tipo === 'leva' || tipo === 'pomello') {
    const [dx, dy] = leva || [giu.includes('left') ? -1 : giu.includes('right') ? 1 : 0, giu.includes('up') ? -1 : giu.includes('down') ? 1 : 0], X = 32 + dx * 11, Y = 32 + dy * 11, RG = (x, y, r, ...z) => { const w = q.createRadialGradient(x - r * .3, y - r * .4, r * .1, x, y, r * 1.1); z.forEach(([p, k]) => w.addColorStop(p, k)); return w; };
    disco(q, 32, 33.4, 30.4, 'rgba(0,0,0,.45)'); disco(q, 32, 32, 30.4, '#000'); disco(q, 32, 32, 29, LG(6, 4, 58, 60, [0, l], [.5, m], [1, s])); disco(q, 32, 32, 24.6, s); disco(q, 32, 32.8, 23.6, LG(0, 8, 0, 56, [0, '#000000'], [1, misto(s, m, .5)])); for (const [a, b, k] of [[0, -1, 'up'], [0, 1, 'down'], [-1, 0, 'left'], [1, 0, 'right']]) tri(32 + a * 26.8, 32 + b * 26.8, a, b, 2.1, giu.includes(k) || a && a === Math.sign(Math.round(dx * 2)) || b && b === Math.sign(Math.round(dy * 2)) ? '#ffffff' : f);
    if (tipo === 'pomello') { q.lineCap = 'round'; q.lineWidth = 8; q.strokeStyle = '#000'; q.beginPath(); q.moveTo(32, 33); q.lineTo(X, Y); q.stroke(); q.lineWidth = 5.4; q.strokeStyle = LG(28, 0, 36, 0, [0, '#f4f4ff'], [.5, '#9094a8'], [1, '#484c60']); q.stroke(); disco(q, X, Y + 1.2, 13.6, 'rgba(0,0,0,.5)'); disco(q, X, Y - .6, 13.4, '#000'); disco(q, X, Y - .6, 12.4, RG(X, Y - .6, 12.4, [0, '#ffc0a8'], [.3, '#f04028'], [1, '#700c04'])); q.globalAlpha = .85; q.fillStyle = '#ffffff'; q.beginPath(); q.ellipse(X - 4, Y - 6.4, 3.2, 2, -.6, 0, 7); q.fill(); q.globalAlpha = 1; }
    else { disco(q, X, Y + 2.2, 15.4, 'rgba(0,0,0,.5)'); disco(q, X, Y, 15.4, '#000'); disco(q, X, Y, 14.2, RG(X, Y, 14.2, [0, l], [.5, m], [1, s])); disco(q, X, Y, 9.8, s); disco(q, X, Y, 9, RG(X, Y + 3, 9, [0, misto(m, s, .4)], [1, m])); stemma(q, tema.stemma, X, Y, f, m); } return;
  }
  if (tipo === 'frecce') { for (const [k, x] of [['left', 1], ['right', 37]]) { const d = mattone(x, 10, 34, 29, giu.includes(k), 8); tri(x + 17, 23 + d, k === 'left' ? -1 : 1, 0, 7.6, giu.includes(k) ? '#ffffff' : f); } for (const [k, y] of [['up', 0], ['down', 39.6]]) { const d = mattone(25, y, 22, 8.4, giu.includes(k), 3.4); tri(36, y + 3 + d * .5, 0, k === 'up' ? -1 : 1, 1.9, giu.includes(k) ? '#ffffff' : f); } return; }
  if (tipo === 'verso') { const v = app.verso | 0; for (const [k, x] of [[-1, 1], [0, 25], [1, 49]]) { const su = v === k, d = mattone(x, 8, 22, 32, su, 6); if (k) tri(x + 11, 22.4 + d, k, 0, 5.6, su ? '#ffffff' : f); else { q.fillStyle = su ? '#ffffff' : f; tondo(q, x + 7, 18.4 + d, 8, 8, 1.6); q.fill(); } } return; }
  if (tipo === 'disco') { // rosone: quattro petali che si accendono
    disco(q, 32, 33.8, 30.6, filo ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,.42)'); if (!filo) { disco(q, 32, 32, 30.6, '#000'); disco(q, 32, 32, 29.2, LG(6, 4, 58, 60, [0, l], [.5, m], [1, s])); disco(q, 32, 32, 25.6, misto(s, '#000000', .35)); } const vetro = tema.forma === 'gemma' ? ['#e03838', '#2c78f0', '#28b048', '#f0b820'] : null; ['up', 'right', 'down', 'left'].forEach((k, i) => { const a = i * 1.5708 - 1.5708, su = giu.includes(k); q.beginPath(); q.moveTo(32 + Math.cos(a) * 6, 32 + Math.sin(a) * 6); q.arc(32, 32, 9.4, a - .5, a - .5, true); q.arc(32, 32, filo ? 29 : 24.4, a - .7, a + .7); q.arc(32, 32, 9.4, a + .5, a + .5); q.closePath(); const w = q.createRadialGradient(32, 32, 8, 32, 32, 26), z = vetro ? vetro[i] : m; w.addColorStop(0, su ? '#ffffff' : misto(z, l, vetro ? .25 : .5)); w.addColorStop(1, su ? acc : vetro ? misto(z, '#000000', .35) : misto(m, s, .35)); q.globalAlpha = filo ? su ? .8 : .26 : 1; q.fillStyle = filo && !su ? '#000000' : w; q.fill(); q.globalAlpha = 1; q.lineWidth = filo ? 1.2 : 1; q.strokeStyle = l; q.stroke(); tri(32 + Math.cos(a) * 17.6, 32 + Math.sin(a) * 17.6, Math.round(Math.cos(a)), Math.round(Math.sin(a)), 4.4, su ? '#ffffff' : f); }); if (!filo) { disco(q, 32, 32, 8.6, '#000'); disco(q, 32, 32, 7.6, LG(26, 25, 38, 40, [0, l], [1, m])); stemma(q, tema.stemma, 32, 32, f, m); } return; }
  // La croce: un pezzo solo con gli angoli morbidi.
  const croce = (o, d) => { const a = 21 - o, b = 43 + o, u = 2 - o, v = 62 + o, r = 4; q.beginPath(); q.moveTo(a + r, u + d); q.arcTo(b, u + d, b, a + d, r); q.lineTo(b, a + d); q.arcTo(v, a + d, v, b + d, r); q.arcTo(v, b + d, b, b + d, r); q.lineTo(b, b + d); q.arcTo(b, v + d, a, v + d, r); q.arcTo(a, v + d, a, b + d, r); q.lineTo(a, b + d); q.arcTo(u, b + d, u, a + d, r); q.arcTo(u, a + d, a, a + d, r); q.lineTo(a, a + d); q.arcTo(a, u + d, b, u + d, r); q.closePath(); };
  const ix = giu.includes('left') ? -1 : giu.includes('right') ? 1 : 0, iy = giu.includes('up') ? -1 : giu.includes('down') ? 1 : 0; q.save(); q.translate(32, 31); q.scale(.95, .93); q.translate(-32, -32); q.fillStyle = 'rgba(0,0,0,.42)'; croce(1.6, 3.4); q.fill(); q.fillStyle = '#000'; croce(1.6, 0); q.fill(); croce(1.6, 2.6); q.fill(); q.fillStyle = s; croce(0, 2.4); q.fill(); q.translate(ix * .5, iy * .5 + (giu.length ? .8 : 0)); croce(0, 0); q.fillStyle = LG(10, 6, 54, 60, [0, misto(m, l, .55)], [.45, m], [1, misto(m, s, .55)]); q.fill(); q.save(); croce(0, 0); q.clip(); for (const k of giu) { const [x, y, w, h, gx, gy, hx, hy] = { up: [21, 0, 22, 22, 32, 2, 32, 24], down: [21, 42, 22, 22, 32, 62, 32, 40], left: [0, 21, 22, 22, 2, 32, 24, 32], right: [42, 21, 22, 22, 62, 32, 40, 32] }[k] || []; if (w) { q.fillStyle = LG(gx, gy, hx, hy, [0, acc], [1, 'rgba(240,64,32,0)']); q.fillRect(x, y, w, h); } } q.restore(); q.lineWidth = .9; q.strokeStyle = l; q.globalAlpha = .75; croce(-.9, 0); q.stroke(); q.globalAlpha = 1;
  tri(32, 11.6, 0, -1, 4.8, iy < 0 ? '#ffffff' : f); tri(32, 52.4, 0, 1, 4.8, iy > 0 ? '#ffffff' : f); tri(11.6, 32, -1, 0, 4.8, ix < 0 ? '#ffffff' : f); tri(52.4, 32, 1, 0, 4.8, ix > 0 ? '#ffffff' : f); disco(q, 32, 32.4, 8.4, misto(s, '#000000', .2)); disco(q, 32, 32, 7.8, LG(26, 26, 38, 40, [0, misto(m, s, .5)], [1, misto(m, l, .25)])); stemma(q, tema.stemma, 32, 32, tema.stemma === 'teschio' ? '#f4e8c8' : f, misto(m, s, .5)); q.restore();
}

// ---------- cosa fanno i tasti adesso ----------
// In gioco dipende da chi guida. Nei menu ogni scena dice i suoi (tasti: { a, b, c, d }); chi non dice niente ha OK ed ESCI.
export function etichette() {
  const s = app.scene; if (!s) return {}; const gioco = s instanceof Play, p = gioco ? s.p : null;
  if (gioco && !s.pause && !s.scheda && !s.talk && !s.domanda && !s.rapida && !(s.win > 60) && !(p.dead > 60)) {
    const w = p.who, arma = (ARMI[w] || []).find(z => z[0] === inMano(w)), og = tasca(), sp = speciale(w), su = s.wd && s.wd.ents.find(e => e.pronto && !e.gone);
    return { gioco: 1, a: { icona: w === 'dante' ? 'salto' : w === 'bea' ? 'icone/ala' : 'icone/vortice', nome: w === 'bea' ? 'VOLA' : w === 'virgilio' ? 'PLANA' : 'SALTA' }, b: { icona: arma ? 'icone/' + arma[2] : 'icone/penna', nome: 'COLPO' }, c: { icona: 'ritratti/' + (p.partner || (w === 'dante' ? 'virgilio' : 'dante')) + '0', taglio: [3, 2, 26, 26], nome: 'CAMBIO', spento: !p.partner }, d: { icona: w === 'bea' ? 'icone/chitarra' : w === 'dante' ? 'icone/rima' : 'icone/cristallo', nome: 'SUPER', spento: !p.terz }, e: { icona: sp.icona, nome: 'MOSSA', quota: s.energia ? Math.round(s.energia[w] || 0) / 100 : 0, spento: !piena(s) }, f: { icona: og ? 'icone/' + DI(og)[2] : 'icone/sacco', nome: 'USA', spento: !og }, g: { icona: arma ? 'icone/' + arma[2] : 'icone/fioretto', nome: 'ARMA' }, su };
  }
  const R = gioco ? s.domanda ? { a: 'OK' } : s.rapida && s.rapida.tasti ? s.rapida.tasti : s.rapida ? { a: 'OK', b: s.rapida.riga ? 'USA' : 'CHIUDI', c: 'EROE' } : s.pause ? { a: 'OK', b: 'GIOCA' } : { a: 'AVANTI' } : s.tasti || { a: 'OK', b: 'ESCI' }, O = {};
  for (const k of ['a', 'b', 'c', 'd', 'e', 'f', 'g']) { const n = R[k]; O[k] = n ? { icona: k === 'a' ? 'ok' : k === 'b' && /ESCI|INDIETRO|CHIUDI|GIOCA/.test(n) ? 'via' : null, nome: n } : { nome: '', spento: true }; } return O;
}

// ---------- effetti sul controller ----------
let P = [], cvE = null, ultHp = 0, ultK = 0, ultE = 0, attivo = false;
const lista = (...c) => c;
export function fxPremi(k, x, y) { if (save.padfx === 0) return; const col = (TEMI[padOra().t].col[k] || ['#fcfcfc'])[2]; P.push({ o: 1, x, y, r: 10, v: 3.4, c: col, a: .8 }); for (let i = 0; i < 7; i++) { const a = Math.random() * 6.28, v = 1.4 + Math.random() * 2.6; P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, c: col, a: 1, s: 3 + Math.random() * 3 }); } }
export function fxPad() {
  if (save.padfx === 0) { if (attivo) { el('fxpad').style.display = 'none'; attivo = false; } return; } const s = app.scene, g2 = s instanceof Play ? s : null, z = el('croce').getBoundingClientRect(); if (!z.width) return;
  if (g2) { // Colpi presi, nemici battuti, energia piena: il controller se ne accorge.
    const hp = g2.p.hp, k = g2.kills, e = piena(g2); if (hp < ultHp && !g2.p.dead) { for (let i = 0; i < 26; i++) P.push({ x: Math.random() * innerWidth, y: innerHeight, vx: 0, vy: -4 - Math.random() * 6, c: '#d82800', a: 1, s: 5 }); const r = el('gioco'); r.classList.remove('botta'); void r.offsetWidth; r.classList.add('botta'); } if (k > ultK) { const q = el('tb').getBoundingClientRect(); for (let i = 0; i < 10; i++) { const a = i * .628; P.push({ x: q.left + q.width / 2, y: q.top + q.height / 2, vx: Math.cos(a) * 3, vy: Math.sin(a) * 3, c: '#f8d838', a: 1, s: 4 }); } }
    if (e) { const q = el('te').getBoundingClientRect(); if (q.width && g2.t % 5 === 0) { const a = Math.random() * 6.28, r = q.width / 2; P.push({ x: q.left + r + Math.cos(a) * r, y: q.top + r + Math.sin(a) * r, vx: 0, vy: -1.6, c: lista('#f068f8', '#f8d838', '#fcfcfc')[g2.t % 3], a: 1, s: 4 }); } if (!ultE) P.push({ o: 1, x: q.left + q.width / 2, y: q.top + q.height / 2, r: 8, v: 5, c: '#f068f8', a: 1 }); } ultHp = hp; ultK = k; ultE = e;
  }
  if (!P.length) { if (attivo) { cvE.clearRect(0, 0, innerWidth, innerHeight); el('fxpad').style.display = 'none'; attivo = false; } return; }
  const c = el('fxpad'); if (!attivo || c.width !== innerWidth || c.height !== innerHeight) { c.width = innerWidth; c.height = innerHeight; c.style.cssText = 'display:block;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:5'; cvE = c.getContext('2d'); attivo = true; } cvE.clearRect(0, 0, c.width, c.height);
  for (const q of P) { cvE.globalAlpha = Math.max(0, q.a); if (q.o) { q.r += q.v; q.a -= .045; cvE.strokeStyle = q.c; cvE.lineWidth = 4; cvE.beginPath(); cvE.arc(q.x, q.y, q.r, 0, 7); cvE.stroke(); } else { q.x += q.vx; q.y += q.vy; q.vy += .12; q.a -= .032; cvE.fillStyle = q.c; cvE.fillRect(q.x - q.s / 2, q.y - q.s / 2, q.s, q.s); } } P = P.filter(q => q.a > 0).slice(-160); cvE.globalAlpha = 1;
}

// ---------- azioni dirette: arma ----------
export function azioneRapida(k) { const s = app.scene; if (!(s instanceof Play) || !s.control || s.talk || s.pause || s.rapida || s.scheda || s.p.dead) return; if (k === 'g') s.apriArmi(); }
