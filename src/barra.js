// La barra in alto (0.1.15): più grande, con scritto cosa sono le cose. Sul telefono in verticale sta fuori dallo schermo di gioco e non copre niente,
// messaggi compresi; sul computer e in orizzontale resta dentro, in una riga sola.
import { stringi31, intera31, g, W, H, Z, buf, PAL, spr, sprPart, sprFeet, rect, text, textC, wrap, dev, save, storeSave, clamp, hasFrame, frameSize, app, fonte, cartone } from './core.js';
import { ARMI, centra, inMano, tasca, DI } from './armi.js';
import { Play, TROFEI, nPagine } from './scenes.js';
import { messaggio, CORNICE, mettiAlto } from './messaggi.js';
import { umore9 } from './carattere.js';
import { nomeTappa } from './tappe.js';
import { el } from './pelle.js';
import { etichette } from './pad.js';

export const BW = 240, BH = 62, CASELLE = {};
// Quattro modi, da Opzioni o dal tasto Pad: stretta dentro allo schermo, col percorso in fondo (di serie) o senza; grande sopra allo schermo, col percorso dentro alla barra o in fondo.
export const BARRE = [{ v: '', n: 'STRETTA, TRAGUARDO SOTTO', d: 'UNA RIGA SOLA IN ALTO, LA STRISCIA DEL TRAGUARDO IN FONDO.' }, { v: 'liscia', n: 'STRETTA E BASTA', d: 'UNA RIGA SOLA IN ALTO. IL TRAGUARDO È UNA SORPRESA.' }, { v: 'grande', n: 'GRANDE', d: 'TUTTO SPIEGATO, SOPRA ALLO SCHERMO. NON COPRE NIENTE.' }, { v: 'sotto', n: 'GRANDE, TRAGUARDO SOTTO', d: 'LA BARRA SOPRA, LA STRISCIA DEL TRAGUARDO IN FONDO ALLO SCHERMO.' }];
export const barraStretta = () => !['grande', 'sotto'].includes(save.barra || '');
export const barraOra = () => BARRE.find(q => q.v === (save.barra || '')) || BARRE[0];
export function cambiaBarra(d) { const i = BARRE.indexOf(barraOra()); save.barra = BARRE[(i + d + BARRE.length) % BARRE.length].v; storeSave(); if (app.fit) app.fit(); }
export function barraFuori(v) { app.fuori = v; mettiAlto(v ? 2 : 23); }
// Scritta a metà grandezza: serve per i nomi delle caselle.
export function mini9(s, x, y, c = 'l') { g.save(); g.translate(x, y); g.scale(.5, .5); text(s, 0, 0, c); g.restore(); }
export const miniC9 = (s, cx, y, c) => mini9(s, cx - String(s).length * 2, y, c);
const FACCIA = (gm, p) => p.dead ? (p.who === 'dante' ? 4 : p.who === 'bea' ? 7 : 5) : p.hurtT > 0 ? (p.who === 'dante' ? 7 : p.who === 'bea' ? 2 : 4) : p.angel > 0 ? 5 : p.hp === 1 && p.maxHp > 1 && (gm.t >> 5) & 1 ? (p.who === 'dante' ? 5 : 3) : umore9(p, gm);
const NOMEP = { dante: 'DANTE', bea: 'BEATRICE', virgilio: 'VIRGILIO' }, SFONDOP = { bea: 'p', dante: 'o', virgilio: 'c' }, COLE = { dante: ['R', 'r', 'o'], bea: ['v', 'p', 'w'], virgilio: ['n', 'u', 'c'] };
// I vestiti della barra (0.1.17): stesso contenuto, cornici e colori diversi. orn = quello che spunta sotto alla barra stretta.
export const VESTIB = [
  { v: '', n: 'COME IL CERCHIO', d: 'OGNI CERCHIO HA LA SUA. NEI MENU RESTA VIOLA.', c: '#40305c', f: '#120c1c', s: '#b8a8d8' },
  { v: 'notte', n: 'NOTTE VIOLA', d: 'QUELLA DI SEMPRE.', c: '#40305c', f: '#120c1c', s: '#b8a8d8' },
  { v: 'gironi', n: 'NOVE GIRONI', d: 'OGNI CASELLA HA IL COLORE DI UN CERCHIO.', c: '#c04028', f: '#180a0c', s: '#f0c8a0', orn: 'smalti', arco: ['#7c98b8', '#c0408c', '#68a048', '#d8a828', '#388878', '#c04028', '#e07020', '#8048b8', '#80d0f0'] },
  { v: 'bronzo', n: 'PORTA DI BRONZO', d: 'BORCHIE E ALLORO, COME LA PORTA DELL\'INFERNO.', c: '#a8682c', f: '#1c0c06', s: '#f0c080', orn: 'borchie' },
  { v: 'codice', n: 'CODICE MINIATO', d: 'ORO E BLU OLTREMARE, CON LE FOGLIOLINE.', c: '#d0a030', f: '#141c4c', s: '#f8e0a0', orn: 'foglie' },
  { v: 'fiamme', n: 'FIAMME ETERNE', d: 'SOTTO ALLA BARRA BRUCIA DAVVERO.', c: '#d04810', f: '#1c0804', s: '#ffb868', orn: 'fiamme' },
  { v: 'cocito', n: 'GHIACCIO DI COCITO', d: 'GHIACCIOLI CHE GOCCIOLANO SUI NEMICI. QUASI.', c: '#5c9ccc', f: '#081c30', s: '#c0ecff', orn: 'ghiaccio' },
  { v: 'teatro', n: 'SIPARIO ROSSO', d: 'VELLUTO E FRANGE D\'ORO, COME AL CINEMA NEL 1930.', c: '#d8a048', f: '#2c1018', s: '#f8e4bc', orn: 'sipario' },
  { v: 'marmo', n: 'MARMO DEL PARADISO', d: 'BIANCO, ORO E MOLTA PUZZA SOTTO AL NASO.', c: '#c8c0b0', f: '#343044', s: '#fff4d8', orn: 'perle' },
];
// Un vestito per cerchio (0.1.27): il materiale è quello del posto.
const CERCHIB27 = {
  paradiso: { c: '#d8c890', f: '#3c4468', s: '#fff8e0', orn: 'nuvole' }, selva: { c: '#5c7c34', f: '#141c10', s: '#c8e0a0', orn: 'rami' }, acheronte: { c: '#4c8090', f: '#0c1c24', s: '#b0dce8', orn: 'gocce' }, limbo: { c: '#4868b0', f: '#101834', s: '#c0d0f8', orn: 'greca' }, lussuria: { c: '#c04080', f: '#280c20', s: '#ffc0dc', orn: 'cuori' },
  gola: { c: '#b86020', f: '#200c04', s: '#f8d0a0', orn: 'sugo' }, avarizia: { c: '#d0a028', f: '#201804', s: '#fff0a8', orn: 'monete' }, dite: { c: '#d04810', f: '#1c0804', s: '#ffb868', orn: 'fiamme' }, malebolge: { c: '#8048b0', f: '#180c20', s: '#e0c0f8', orn: 'catena' }, cocito: { c: '#5c9ccc', f: '#081c30', s: '#c0ecff', orn: 'ghiaccio' },
};
let VB9 = VESTIB[0], giro9b = 0;
export const vesteBarra = () => VESTIB.find(q => q.v === (save.vestebar || '')) || VESTIB[0];
const vesteQui27 = () => { const v = vesteBarra(), s = app.scene; return !v.v && cartone() ? VESTIB.find(q => q.v === 'teatro') : v.v || !(s instanceof Play) ? v : CERCHIB27[s.def.cerchio || s.def.id] || CERCHIB27[s.def.biome] || v; };
export function cambiaVeste(d) { const i = VESTIB.indexOf(vesteBarra()); save.vestebar = VESTIB[(i + d + VESTIB.length) % VESTIB.length].v; storeSave(); }
// Il bordo di sotto: pochi punti, animati, mai più bassi di sei.
function orloBarra(t) {
  const o = VB9.orn, Y = 22; if (!o) return; rect(0, Y, W, 1, VB9.c); if (o === 'fiamme') { for (let x = 0; x < W; x += 4) { const h = 2 + Math.round((Math.sin(x * .31 + t * .21) + Math.sin(x * .17 - t * .13) + 2) * 1.1); rect(x, Y + 1, 4, h, '#e05010'); rect(x + 1, Y + 1, 2, h - 1, '#ffb020'); if (h > 4) rect(x + 1, Y + 1, 1, 1, '#fff0a0'); } }
  else if (o === 'sipario') { for (let x = 0, i = 0; x < W; x += 16, i++) { const b = Math.sin(t * .05 + i * .9) * .5; g.fillStyle = '#1a1018'; g.beginPath(); g.ellipse(x + 8, Y, 8.6, 5.2 + b, 0, 0, Math.PI); g.fill(); g.fillStyle = i & 1 ? '#b02430' : '#c83038'; g.beginPath(); g.ellipse(x + 8, Y, 7.6, 4.2 + b, 0, 0, Math.PI); g.fill(); g.fillStyle = '#f0b840'; for (let k = 0; k < 5; k++) { const a = .35 + k * .61; g.beginPath(); g.arc(x + 8 + Math.cos(a) * 7.4, Y + Math.sin(a) * (4.3 + b), .75, 0, 7); g.fill(); } } rect(0, Y, W, 1, '#1a1018'); }
  else if (o === 'ghiaccio') { for (let x = 0; x < W; x += 7) { const h = 2 + ((x * 13) % 5); rect(x + 1, Y + 1, 4, 1, '#e8fcff'); for (let i = 0; i < h; i++) rect(x + 2 + (i > h * .6 ? 1 : 0), Y + 1 + i, i > h * .6 ? 1 : 2, 1, i & 1 ? '#a8e4ff' : '#e8fcff'); const k = (t + x * 31) % 260; if (k < 30 && x % 21 === 0) rect(x + 2, Y + 3 + h + k * .5, 1, 2, '#c0f0ff'); } }
  else if (o === 'borchie') { rect(0, Y + 1, W, 2, '#6c3c14'); for (let x = 5; x < W; x += 16) { rect(x - 2, Y, 5, 4, 'k'); rect(x - 1, Y, 3, 3, '#e0a050'); rect(x - 1, Y, 1, 1, '#fff0c0'); } }
  else if (o === 'smalti') { for (let x = 4, i = 0; x < W; x += 9, i++) { rect(x - 3, Y, 6, 4, 'k'); rect(x - 2, Y, 4, 3, VB9.arco[i % 9]); if (((t >> 3) + i) % 24 === 0) rect(x - 2, Y, 4, 3, 'w'); } }
  else if (o === 'foglie') { rect(0, Y + 1, W, 1, '#f0d060'); for (let x = 3, i = 0; x < W; x += 11, i++) { rect(x, Y + 1, 1, 3, '#2848b8'); rect(x - 2, Y + 2, 2, 2, i & 1 ? '#d03828' : '#38a048'); rect(x + 1, Y + 3, 2, 2, i & 1 ? '#38a048' : '#d03828'); if (i % 4 === 0) rect(x, Y + 4, 1, 1, '#f0d060'); } }
  else if (o === 'nuvole') { for (let x = 0, i = 0; x < W; x += 9, i++) { const h = 3 + (i * 7 % 3); rect(x, Y + 1, 8, h - 1, '#fff'); rect(x + 1, Y + h, 6, 1, '#d8e0f8'); if (i % 5 === 2) { rect(x + 3, Y, 2, 2, '#f8d838'); } } }
  else if (o === 'rami') { rect(0, Y + 1, W, 2, '#4c3018'); for (let x = 4, i = 0; x < W; x += 9, i++) { const d = i & 1, v = Math.sin(t * .05 + i) > .6 ? 1 : 0; rect(x + v, Y + 2, 3, 3, d ? '#3c8028' : '#6cac38'); rect(x + 1 + v, Y + 5, 1, 1, '#2c6018'); if (i % 6 === 3) rect(x + 5, Y + 3, 2, 2, '#d83020'); } }
  else if (o === 'gocce') { rect(0, Y + 1, W, 2, '#3c90a8'); for (let x = 3, i = 0; x < W; x += 12, i++) { const k = (t + i * 47) % 150, h = Math.min(4, k >> 4); rect(x, Y + 3, 2, h, '#70c8e0'); if (k > 100) rect(x, Y + 5 + (k - 100) * .5, 1, 2, '#a8ecff'); } }
  else if (o === 'greca') { for (let x = 0; x < W; x += 8) { rect(x, Y + 1, 7, 1, '#e0d8b8'); rect(x, Y + 1, 1, 4, '#e0d8b8'); rect(x, Y + 4, 5, 1, '#e0d8b8'); rect(x + 4, Y + 3, 1, 1, '#e0d8b8'); rect(x + 2, Y + 3, 2, 1, '#e0d8b8'); } }
  else if (o === 'cuori') { rect(0, Y + 1, W, 1, '#f080b0'); for (let x = 6, i = 0; x < W; x += 14, i++) { const b = Math.sin(t * .09 - i * .5) > .7 ? 1 : 0; rect(x - 2, Y + 2, 2, 2, '#f03c70'); rect(x + 1, Y + 2, 2, 2, '#f03c70'); rect(x - 2, Y + 3 + b, 5, 1, '#f03c70'); rect(x - 1, Y + 4 + b, 3, 1, '#c02058'); rect(x, Y + 5 + b, 1, 1, '#c02058'); } }
  else if (o === 'sugo') { rect(0, Y + 1, W, 2, '#c83818'); for (let x = 2, i = 0; x < W; x += 10, i++) { const h = 1 + Math.round((Math.sin(t * .02 + i * 1.7) + 1) * 2.2); rect(x, Y + 3, 4, h, '#c83818'); rect(x + 1, Y + 3 + h, 2, 1, '#982008'); rect(x + 1, Y + 2, 1, h, '#f07850'); } }
  else if (o === 'monete') { for (let x = 4, i = 0; x < W; x += 9, i++) { const k = ((t >> 3) + i) % 30, w = k < 4 ? [4, 2, 1, 3][k] : 5; rect(x - w / 2 - 1, Y, w + 2, 6, '#604008'); rect(x - w / 2, Y + 1, w, 4, '#f8c830'); rect(x - w / 2, Y + 1, 1, 2, '#fff4a8'); } }
  else if (o === 'catena') { for (let x = 0, i = 0; x < W; x += 6, i++) { if (i & 1) rect(x, Y + 2, 6, 2, '#a090b0'); else { rect(x, Y + 1, 6, 4, '#8878a0'); rect(x + 2, Y + 2, 2, 2, '#180c20'); } } }
  else for (let x = 3; x < W; x += 8) { rect(x - 1, Y + 1, 4, 3, '#8c8474'); rect(x, Y, 2, 3, '#ffffff'); if (x % 40 === 3) { rect(x - 1, Y, 4, 4, '#e0b030'); rect(x, Y, 1, 1, '#fff8c0'); } }
}
const cella15 = (x, y, w, h, s, col = VB9.arco ? VB9.arco[giro9b++ % 9] : VB9.c) => { rect(x, y, w, h, col); rect(x + 1, y + 1, w - 2, h - 2, VB9.f); if (s) mini9(s, x + 3, y + 2, VB9.s); };
function cuori(p, x, y, w, t) { const n = p.maxHp, d = Math.min(9, Math.floor((w - 8) / Math.max(1, n - 1))); if (cartone()) { for (let i = 0; i < n; i++) cuore30(x + i * d + 4, y + 4.4 - (p.hp === 1 && i === 0 && (t >> 4) & 1 ? 1 : 0), i < p.hp); return; } for (let i = 0; i < n; i++) spr('cuore' + (i < p.hp ? 1 : 0), x + i * d, y - (p.hp === 1 && i === 0 && (t >> 4) & 1 ? 1 : 0)); }
// Il cuore del cartone: contorno di china, rosso pieno e un lampo bianco; quello perso resta vuoto.
function cuore30(x, y, pieno) { const c = (k, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x, y + 4 * k); g.bezierCurveTo(x - 6.4 * k, y - .4 * k, x - 3.6 * k, y - 5.2 * k, x, y - 1.8 * k); g.bezierCurveTo(x + 3.6 * k, y - 5.2 * k, x + 6.4 * k, y - .4 * k, x, y + 4 * k); g.fill(); }; c(1.5, '#1a1018'); c(1.16, pieno ? '#e0322c' : '#4a2c38'); if (pieno) { g.fillStyle = '#fff4e4'; g.beginPath(); g.ellipse(x - 2.5, y - 1.9, 1, .65, -.7, 0, 7); g.fill(); } }
// Una pergamena arrotolata, 10 x 9.
function rotolo9(x, y) { rect(x + 1, y, 8, 9, 'k'); rect(x, y, 10, 3, 'k'); rect(x, y + 6, 10, 3, 'k'); rect(x + 2, y + 2, 6, 5, 'e'); rect(x + 1, y + 1, 8, 1, 'y'); rect(x + 1, y + 7, 8, 1, 'o'); rect(x + 3, y + 3, 4, 1, 'b'); rect(x + 3, y + 5, 3, 1, 'b'); }
// Tre pergamene = una super mossa: le tacche dicono quante ne mancano.
function superi(p, x, y, t) { for (let i = 0; i < 3; i++) if (i < p.terz) rotolo9(x + i * 11, y - ((t >> 3) % 8 === i ? 1 : 0)); else { rect(x + i * 11 + 1, y + 1, 8, 6, '#2c2440'); rect(x + i * 11 + 2, y + 2, 6, 4, VB9.f); } }
const tacche = (p, x, y) => { for (let i = 0; i < 3; i++) { rect(x + i * 4, y, 3, 4, 'l'); rect(x + i * 4 + 1, y + 1, 1, 2, i < p.rime % 3 ? 'y' : 'k'); if (i < p.rime % 3) rect(x + i * 4, y, 3, 4, 'y'); } };
function mossa(gm, x, y, w, h) { const v = ((gm.energia || {})[gm.p.who] || 0) / 100, C = COLE[gm.p.who], pieno = v >= 1, n = Math.round(w * Math.min(1, v)); rect(x - 1, y - 1, w + 2, h + 2, VB9.c); rect(x, y, w, h, 'k'); rect(x, y, n, h, pieno && (gm.t >> 3) & 1 ? 'y' : C[1]); rect(x, y, n, 1, C[2]); rect(x, y + h - 1, n, 1, C[0]); if (pieno) for (let i = 0; i < 2; i++) rect(x + (gm.t + i * (w >> 1)) % (w - 2), y + 1, 2, h - 2, 'w'); return pieno; }
const pagine = (gm, x, y) => { const n = save.pages[gm.def.id] || 0; for (let k = 0; k < 3; k++) { rect(x + k * 7, y, 6, 8, n >> k & 1 ? 'B' : VB9.c); rect(x + k * 7 + 1, y + 1, 4, 6, n >> k & 1 ? 'e' : 'k'); } };
const armaDi = p => (ARMI[p.who] || []).find(z => z[0] === inMano(p.who));
function volto9(gm, x, y, w, h) { const p = gm.p, e = FACCIA(gm, p); rect(x, y, w, h, 'w'); rect(x + 1, y + 1, w - 2, h - 2, SFONDOP[p.who]); faccia20('ritratti/' + p.who + e, x + 1, y + 1, w - 2, h - 2); }
// La faccia entra tutta nel riquadro, naso compreso: si rimpicciolisce con cura invece di tagliarla (0.1.20).
function faccia20(n, x, y, w, h) { const [a, b] = frameSize(n), q9 = cartone() && fonte(n), m = q9 && q9[4]; if (m && m.c30) { const z = w / m[3] * 1.2; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(q9[0], m[1], m[2], m[3], m[4], x + .3, y + .6, m[3] * z, m[4] * z); g.restore(); return; } const z = Math.max(Math.min(w / a, h / b), Math.min(w / a, h / b * 1.22)); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; disegnoLibero(n, x + (w - a * z) / 2, y, a, b, z); } g.restore(); }

// ---------- fuori dallo schermo: 240 x 62 ----------
function barraGioco(gm) {
  const p = gm.p, t = gm.t, C = CORNICE[gm.def.biome] || CORNICE[gm.def.id] || 'r'; volto9(gm, 2, 2, 32, 30); miniC9(NOMEP[p.who] === 'DANTE' && save.gemma ? 'GEMMA' : NOMEP[p.who], 18, 34, 'w'); if (gm.obol) { rect(26, 24, 7, 8, 'k'); rect(27, 25, 5, 6, 'y'); }
  cella15(36, 1, 52, 18, 'VITA'); cuori(p, 40, 8, 45, t);
  cella15(88, 1, 42, 18, 'SUPER'); tacche(p, 114, 2); superi(p, 93, 8, t); if (p.terz > 0 && (t >> 4) & 1) { rect(88, 1, 42, 1, 'y'); rect(88, 18, 42, 1, 'y'); }
  cella15(130, 1, 50, 18, null); const pieno = mossa(gm, 134, 9, 42, 6); mini9(pieno ? 'MOSSA PRONTA!' : 'MOSSA', pieno ? 131 : 133, 3, pieno ? (t >> 4) & 1 ? 'y' : 'w' : VB9.s);
  cella15(180, 1, 59, 18, 'PUNTI'); text(String(gm.score).padStart(6, '0'), 186, 8, gm.comboT > 60 && (t >> 3) & 1 ? 'y' : 'w'); if (gm.combo > 1 && gm.comboT > 0) { mini9('COMBO X' + gm.combo, 206, 3, 'yorp'[Math.min(3, gm.combo - 2)]); }
  const a = armaDi(p), id = tasca(); cella15(36, 20, 68, 18, null); if (a) { centra(a[2], 45, 29); mini9('ARMA', 56, 22, VB9.s); wrap(a[1], 11).slice(0, 2).forEach((s, i) => mini9(s, 56, 27 + i * 5, 'w')); }
  cella15(104, 20, 66, 18, null); mini9('OGGETTO', 122, 22, VB9.s); if (id) { centra(DI(id)[2], 113, 29); wrap(DI(id)[1], 11).slice(0, 2).forEach((s, i) => mini9(s, 122, 27 + i * 5, 'w')); mini9('X' + save.borsa[id], 156, 22, 'y'); } else { rect(109, 28, 8, 2, VB9.c); mini9('NIENTE', 122, 28, 'l'); }
  cella15(170, 20, 28, 18, 'PAGINE'); pagine(gm, 174, 28); cella15(198, 20, 41, 18, 'FIORINI'); const f = String(save.florins); if (f.length < 4 && !intera31('soldo', 206, 32.4, 10, 10)) spr('soldo', 201, 27); text(f, 237 - f.length * 8, 28, 'y');
  // Terza riga: chi parla, il boss, oppure dove sei.
  rect(1, 40, BW - 2, 21, C); rect(2, 41, BW - 4, 19, VB9.f); const m = app.zitto || gm.talk || gm.scheda ? null : messaggio(gm);
  if (m && !(m.da && save.testi !== 'striscia')) { rigaMessaggio(gm, m); return; } gm.riga9 = null;
  if (gm.boss) { const b = gm.boss, w = 110; mini9('BOSS', 6, 43, 'r'); if (b.name.length > 13) mini9(b.name, 6, 50, 'w'); else text(b.name, 6, 50, 'w'); rect(BW - w - 8, 46, w + 2, 9, 'l'); rect(BW - w - 7, 47, w, 7, 'k'); for (let i = 0; i < b.max; i++) { const x0 = Math.round(i * w / b.max), x1 = Math.round((i + 1) * w / b.max); if (i < b.hp) { rect(BW - w - 7 + x0, 47, x1 - x0 - 1, 7, 'r'); rect(BW - w - 7 + x0, 47, x1 - x0 - 1, 2, 'o'); } } return; }
  const nome = gm.tappa ? nomeTappa(gm.i, gm.tappa) : gm.def.name || '', giu = save.barra === 'sotto', y0 = giu ? 48 : 42; if (gm.tappa) mini9('TAPPA ' + gm.tappa + ' DI 3', 6, y0 + 1, VB9.s); if (nome.length > (gm.tappa ? 20 : 28)) mini9(nome, gm.tappa ? 60 : 6, y0 + 1, 'w'); else text(nome, gm.tappa ? 60 : 6, y0, 'w'); if (!giu) percorsoBarra(gm, 6, 54, BW - 12);
}
function percorsoBarra(gm, x0, y, w) {
  if (gm.def.stanza || gm.def.tavola || gm.wd.w < 40 || gm.volo) return; const L = gm.wd.w * 16, X = x => x0 + Math.round(clamp(x / L, 0, 1) * w); rect(x0 - 1, y, w + 2, 4, VB9.c); rect(x0, y + 1, w, 2, 'k'); rect(x0, y + 1, X(gm.p.cx) - x0, 2, 'y'); if (!gm.perG || gm.t % 60 === 0) gm.perG = gm.wd.spawns.filter(s => s.c === 'G' || s.c === 'E');
  for (const s of gm.perG) { const a = X(s.x); if (s.c === 'E') { rect(a - 3, y - 3, 6, 8, 'k'); rect(a - 2, y - 2, 4, 6, 'r'); rect(a, y + 1, 1, 1, 'y'); } else { rect(a - 1, y - 3, 2, 8, 'k'); rect(a, y - 3, 1, 7, 'w'); rect(a + 1, y - 3, 4, 3, s.live && s.on || gm.check && gm.check.x === s.x ? 'p' : 'l'); } } const a = X(gm.p.cx), c = gm.p.who === 'bea' ? 'y' : gm.p.who === 'dante' ? 'r' : 'w'; rect(a - 3, y - 3, 7, 9, 'k'); rect(a - 2, y - 2, 5, 3, c); rect(a - 2, y + 1, 5, 3, 's');
}
// Il messaggio sta tutto in due righe; se è più lungo gira pagina, con il tempo di leggerlo.
function rigaMessaggio(gm, m) {
  let c = gm.riga9; if (!c || c.id !== m.id) { const L = wrap(m.s, 25), P = []; for (let i = 0; i < L.length; i += 2) P.push(L.slice(i, i + 2)); c = gm.riga9 = { id: m.id, P, t: 0 }; } c.t++;
  const dura = m.fine === undefined ? 150 : Math.max(60, (c.t + Math.max(0, m.fine)) / c.P.length), n = Math.min(c.P.length - 1, m.fine === undefined ? Math.floor(c.t / dura) % c.P.length : Math.floor(c.t / dura)), k = Math.min(1, c.t / 6);
  icona9(m, 3, 42, 30, 17); g.save(); g.globalAlpha = k; const P = c.P[n], y0 = P.length > 1 ? 43 : 47; P.forEach((r, i) => text(r, 37, y0 + i * 9, m.col === 'e' ? 'e' : 'w')); g.restore(); if (c.P.length > 1) for (let i = 0; i < c.P.length; i++) rect(BW - 6, 43 + i * 4, 2, 3, i === n ? 'y' : VB9.c);
}
// La faccia di chi parla entra sempre intera nel suo riquadro.
export function icona9(m, x, y, w, h) {
  rect(x, y, w, h, m.col === 'e' || m.col === 'B' ? '#3c2c20' : m.col); if (m.f.startsWith('ritratti/')) { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); const z = h / 24; g.translate(x + w / 2, y); g.scale(z, z); sprPart(m.f, 2, m.f.includes('bea') ? 6 : 3, 28, 24, -14, 0); g.restore(); return; }
  if (!hasFrame(m.f)) return; const [a, b] = frameSize(m.f), z = Math.min(1, (w - 2) / a, (h - 1) / b), Q = g; Q.save(); Q.imageSmoothingEnabled = z < 1; Q.imageSmoothingQuality = 'high'; Q.translate(x + w / 2, y + h - 1); Q.scale(z, z); Q.translate(200, 200); Q.translate(-200, -200); disegnoLibero(m.f, -a / 2, -b, a, b); Q.restore(); g.imageSmoothingEnabled = false;
}
function disegnoLibero(n, x, y, a, b, z = 1) { const q = fonte(n); g.drawImage(q[0], q[1], q[2], a * q[3], b * q[3], x, y, a * z, b * z); }

// ---------- nei menu: cosa fanno i tasti, e quello che hai ----------
const COLT = { a: ['g', 'VERDE'], b: ['r', 'ROSSO'], c: ['u', 'BLU'], d: ['y', 'GIALLO'], e: ['v', 'VIOLA'] };
function barraMenu(s) {
  const T = Object.keys(save.trofei || {}).length; const Q = [['FIORINI', String(save.florins | 0), 'y'], ['TROFEI', T + '/' + TROFEI.length, 'c'], ['SVENIMENTI', String(save.faints | 0), 'p'], ['CERCHIO', String(Math.min(10, (save.level | 0) + 1)) + ' DI 10', 'w']]; Q.forEach(([a, b, c], i) => { cella15(1 + i * 60, 1, 59, 20, a); text(b, 1 + i * 60 + ((59 - b.length * 8) >> 1), 10, c); });
  cella15(1, 23, BW - 2, 38, null); mini9('CROCE: SCEGLI', 6, 27, VB9.s); mini9('I TASTI ADESSO', BW - 62, 27, VB9.s); const E = etichette(), L = ['a', 'b', 'c', 'd', 'e'].filter(k => E[k] && E[k].nome); let x = 6, y = 36; for (const k of L) { const n = E[k].nome, w = n.length * 8 + 17; if (x + w > BW - 4) { x = 6; y += 13; if (y > 52) break; } rect(x + 1, y - 1, 8, 10, 'k'); rect(x, y, 10, 8, 'k'); rect(x + 1, y, 8, 8, COLT[k][0]); rect(x + 2, y + 1, 3, 2, 'w'); text(n, x + 13, y, 'w'); x += w; }
}
export function disegnaBarra() {
  stringi31(true);  const c = el('barra'), z = 4; if (c.width !== BW * z || c.height !== BH * z) { c.width = BW * z; c.height = BH * z; } const q = c.getContext('2d'); q.imageSmoothingEnabled = false; g.save(); g.setTransform(Z, 0, 0, Z, 0, 0); g.globalAlpha = 1; VB9 = vesteQui27(); giro9b = 0; rect(0, 0, BW, BH, VB9.v === undefined || VB9.v && VB9.v !== 'notte' ? VB9.f : '#0c0814'); const s = app.scene; if (s instanceof Play) barraGioco(s); else barraMenu(s); g.restore(); q.drawImage(buf, 0, 0, BW * Z, BH * Z, 0, 0, c.width, c.height);
}
// Dito sulla barra: arma, oggetto, faccia.
export function toccaBarra(x, y) { const s = app.scene; if (!(s instanceof Play)) return ''; if (y > 20 && y < 39) return x < 36 ? 'cambio' : x < 104 ? 'armi' : x < 170 ? 'borsa' : x > 198 ? 'negozio' : ''; return x < 36 ? 'cambio' : ''; }

// ---------- dentro lo schermo: una riga di 23 punti ----------
const KB9 = { c: 'C', b: 'X', borsa: 'Q', d: 'V', e: 'E' }, PD9 = { c: 'Y', b: 'X', borsa: '=', d: 'B', e: 'R' };
// Il tasto da premere sta in una linguetta che pende sotto alla casella: non copre facce, armi e oggetti (0.1.20). Sul telefono non serve.
const tastino = (k, cx, su) => { if (dev.k === 'tocco') return; const x = Math.round(cx) - 4; g.save(); g.globalAlpha = .92; rect(x, 22, 9, 6, 'k'); rect(x + 1, 28, 7, 1, 'k'); rect(x + 1, 22, 7, 5, su ? 'y' : VB9.c); rect(x + 2, 27, 5, 1, su ? 'y' : VB9.c); g.restore(); mini9((dev.k === 'pad' ? PD9 : KB9)[k], x + 2.5, 22.6, su ? 'k' : 'w'); };
// Punti e fiorini nella riga stretta (0.1.29): numeri piccoli, grandi uguali tutti e due, allineati a destra e mai sopra alle scritte. Ogni cifra è larga cinque punti e alta sette.
const CIFRE29 = ['01110100011001110101110011000101110', '00100011000010000100001000010001110', '01110100010000100110010001000011111', '11111000100010000010000011000101110', '00010001100101010010111110001000010', '11111100001111000001000011000101110', '00110010001000011110100011000101110', '11111000010001000100010000100001000', '01110100011000101110100011000101110', '01110100011000101111000010001001100'];
function cifre29(s, xr, y, c) { if (cartone() && !save.font30) { g.save(); g.translate(xr + 1, y - .4); text(s, -s.length * 8, 0, c); g.restore(); return; } let x = xr - s.length * 6 + 1; for (const z of s) { const B = CIFRE29[+z]; if (B) for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) if (B[j * 5 + i] === '1') { let n = 1; while (i + n < 5 && B[j * 5 + i + n] === '1') n++; rect(x + i, y + j, n, 1, c); i += n - 1; } x += 6; } }
export function barraDentro(gm) {
  const p = gm.p, t = gm.t, C = CORNICE[gm.def.id] || 'r'; VB9 = vesteQui27(); giro9b = 0; rect(0, 0, W, 22, 'k'); rect(0, 22, W, 1, C); orloBarra(t); volto9(gm, 0, 0, 26, 22); let x = 26; const N = (w, s) => { const a = x; cella15(x, 0, w, 22, s); x += w - 1; return a; }; let a = N(46, 'VITA'); cuori(p, a + 4, 10, 39, t);
  a = N(42, 'SUPER'); superi(p, a + 5, 10, t); tacche(p, a + 27, 2); if (p.terz > 0) tastino('d', a + 21, 1); a = N(38, null); { const pieno = mossa(gm, a + 4, 11, 30, 6); mini9(pieno ? 'PRONTA!' : 'MOSSA', a + 3, 2, pieno && (t >> 4) & 1 ? 'y' : VB9.s); if (pieno) tastino('e', a + 19, 1); }
  a = N(22, null); CASELLE.compagno = [a, 22]; mini9('CON', a + 5, 2, VB9.s); if (p.partner) { icona9({ f: 'ritratti/' + p.partner + 0, col: 'n' }, a + 2, 7, 18, 14); tastino('c', a + 11); if (gm.boss && p.partner === 'virgilio') { rect(a + 3, 19, 16, 1, 'd'); rect(a + 3, 19, Math.round(16 * gm.noia), 1, 'c'); } } else rect(a + 8, 13, 6, 1, VB9.c);
  const q = armaDi(p), id = tasca(); a = N(22, 'ARMA'); CASELLE.arma = [a, 22]; if (q) { g.save(); g.translate(a + 10, 14); g.scale(.85, .85); centra(q[2], 0, 0); g.restore(); } tastino('b', a + 11); a = N(31, null); mini9('OGGETTO', a + 2, 2, VB9.s); CASELLE.tasca = [a, 31]; CASELLE.borsa = [a, 31]; if (id) { g.save(); g.translate(a + 10, 14); g.scale(.85, .85); centra(DI(id)[2], 0, 0); g.restore(); mini9('X' + save.borsa[id], a + 20, 8, 'w'); } else rect(a + 8, 13, 5, 1, VB9.c); tastino('borsa', a + 15);
  a = N(28, 'PAGINE'); pagine(gm, a + 4, 9); a = x; cella15(a, 0, W - a, 22, null); const f = String(save.florins), cb = gm.combo > 1 && gm.comboT > 0; mini9(cb ? 'X' + gm.combo : 'PUNTI', a + 2, 4, cb ? 'yorp'[Math.min(3, gm.combo - 2)] : VB9.s); cifre29(String(gm.score).padStart(6, '0'), W - 2, 2.5, gm.comboT > 60 && (t >> 3) & 1 ? 'y' : 'w'); mini9('FIORINI', a + 2, 14, VB9.s); cifre29(f, W - 2, 12.5, 'y'); if (gm.obol) { rect(20, 13, 6, 8, 'k'); rect(21, 14, 4, 6, 'y'); }
}
