// Il controller sullo schermo: dieci versioni da scambiare al volo, tasti che cambiano con chi guida e coi menu, effetti mentre si gioca (0.1.9).
import { FRAMES } from './atlas.js';
import { fonte, save, storeSave, clamp, hit, sedici, FONT_ORDER, fontCanvas } from './core.js';
import { sfx } from './audio.js';
import { app, Play } from './scenes.js';
import { ARMI, OGGETTI, inMano, tasca, DI } from './armi.js';
import { el } from './pelle.js';
import { SPECIALI, speciale, piena } from './energia.js';

// ---------- le dieci versioni ----------
// Posti in unità di un tasto, dal centro del gruppo di destra: [x, y, grandezza]. s = gruppo di sinistra: [tipo, grandezza, x, y].
const ROMBO = { a: [0, .84, 1], b: [-.84, 0, 1], c: [0, -.84, 1], d: [.84, 0, 1], e: [-1.02, 1.04, .8] };
export const PADS = [
  { id: 'classico', n: 'CLASSICO', d: 'CROCE, QUATTRO TASTI E LA MOSSA SPECIALE.', t: 'pietra', s: ['croce', 2.3], p: ROMBO },
  { id: 'facile', n: 'FACILE', d: 'DUE FRECCE GRANDI, SALTO E COLPO. IL RESTO È PICCOLO.', t: 'gomma', s: ['frecce', 2.5], p: { a: [.42, .62, 1.5], b: [-.92, .72, 1.12], e: [-.55, -.42, .84], c: [.38, -.66, .7], d: [1.12, -.5, .7] } },
  { id: 'avanzato', n: 'AVANZATO', d: 'IN PIÙ: USA L\'OGGETTO E CAMBIA ARMA CON UN TOCCO.', t: 'neon', s: ['croce', 2.2], p: { a: [.06, .86, .95], b: [-.8, .16, .95], c: [.06, -.62, .95], d: [.92, .1, .95], e: [-.98, 1.12, .8], f: [-.82, -.82, .68], g: [.96, -.92, .68] } },
  { id: 'levetta', n: 'LEVETTA', d: 'UNA LEVA CHE SEGUE IL POLLICE.', t: 'ghiaccio', s: ['leva', 2.4], p: ROMBO },
  { id: 'gigante', n: 'GIGANTE', d: 'TASTI ENORMI, PER POLLICI ENORMI.', t: 'oro', s: ['croce', 2.65], p: { a: [.2, .92, 1.22], b: [-.92, .3, 1.16], c: [-.34, -.76, .9], d: [.72, -.42, 1.05], e: [-1.14, 1.32, .78] } },
  { id: 'mancino', n: 'MANCINO', d: 'TUTTO ALLO SPECCHIO, PER CHI USA LA SINISTRA.', t: 'pietra', s: ['croce', 2.3], p: ROMBO, specchio: 1 },
  { id: 'unamano', n: 'UNA MANO SOLA', d: 'CORRE DA SOLO: TU SALTI E COLPISCI. IN METRO FUNZIONA.', t: 'gomma', s: ['verso', 2.2], p: { a: [.2, .55, 1.6], b: [-1.05, .95, 1], e: [-.88, -.18, .86], c: [.1, -.8, .7], d: [.9, -.62, .7] } },
  { id: 'cabinato', n: 'SALA GIOCHI', d: 'LEVA COL POMELLO E SEI TASTI IN DUE FILE.', t: 'cabina', s: ['pomello', 2.4], p: { b: [-.95, -.28, .92], c: [0, -.5, .92], e: [.95, -.62, .92], a: [-.95, .72, .92], d: [0, .5, .92], f: [.95, .38, .92] } },
  { id: 'chitarra', n: 'CHITARRA', d: 'I TASTI SONO SUL MANICO. BEATRICE APPROVA.', t: 'chitarra', s: ['croce', 2.2], p: { a: [-1.05, .72, .88], b: [-.42, .22, .88], d: [.2, -.22, .88], c: [.82, -.68, .88], e: [.72, .72, .88] } },
  { id: 'libro', n: 'DIVINA COMMEDIA', d: 'UN LIBRO APERTO, INCHIOSTRO E CERALACCA.', t: 'libro', s: ['croce', 2.2], p: ROMBO },
];
export const padOra = () => PADS.find(p => p.id === save.pad) || PADS[0];
export function cambiaPad(d) { const i = PADS.indexOf(padOra()); save.pad = PADS[(i + d + PADS.length) % PADS.length].id; for (const k in disegnati) delete disegnati[k]; storeSave(); if (app.fit) app.fit(); }

// ---------- aspetto ----------
const T0 = { a: ['#00a800', '#005800', '#b8f818'], b: ['#d82800', '#881400', '#f8b888'], c: ['#0078f8', '#181868', '#a4e4fc'], d: ['#f8d838', '#ac7c00', '#fcfcfc'], e: ['#a838d8', '#501078', '#f0a8fc'], f: ['#e48418', '#7c4000', '#f8d8a0'], g: ['#a0a0a8', '#3c3c50', '#fcfcfc'] };
const uno = (c, s, l) => ({ a: [c, s, l], b: [c, s, l], c: [c, s, l], d: [c, s, l], e: [c, s, l], f: [c, s, l], g: [c, s, l] });
export const TEMI = {
  pietra: { col: T0, forma: 'tondo', croce: ['#54546c', '#a0a0a8', '#24243c', '#fcfcfc'] }, gomma: { col: { ...T0, a: ['#38d838', '#087808', '#d8f8a0'], b: ['#f85858', '#a01818', '#f8c0b0'] }, forma: 'gomma', croce: ['#f8f0d8', '#fcfcfc', '#b8a070', '#881400'] },
  neon: { col: { a: ['#103818', '#041008', '#38f858'], b: ['#401018', '#100408', '#f84858'], c: ['#102048', '#040818', '#58b8f8'], d: ['#403808', '#100c00', '#f8e038'], e: ['#381048', '#100418', '#f068f8'], f: ['#402008', '#100800', '#f8a038'], g: ['#282838', '#080810', '#d0d0e8'] }, forma: 'neon', croce: ['#18182c', '#58b8f8', '#080810', '#a4e4fc'] },
  ghiaccio: { col: uno('#78c8f0', '#2060a0', '#f0fcfc'), forma: 'tondo', croce: ['#a8e0f8', '#fcfcfc', '#3878b0', '#104070'] }, oro: { col: { ...uno('#f0b830', '#8c5400', '#fcf0a0'), e: ['#d82848', '#780818', '#f8b0b8'] }, forma: 'tondo', croce: ['#e0a020', '#fcec90', '#8c5400', '#481c00'] },
  cabina: { col: T0, forma: 'cabina', croce: ['#d82800', '#f8b888', '#881400', '#fcfcfc'] }, chitarra: { col: T0, forma: 'plettro', croce: ['#381c10', '#b87840', '#180c08', '#f8d838'] }, libro: { col: { a: ['#386020', '#183008', '#a8d070'], b: ['#a02018', '#580808', '#f0a090'], c: ['#284878', '#102040', '#90b8e8'], d: ['#c89020', '#704800', '#f8e090'], e: ['#602878', '#300c40', '#d098e8'], f: ['#a05818', '#582800', '#f0c080'], g: ['#585048', '#282018', '#c8c0b0'] }, forma: 'ceralacca', croce: ['#6c4020', '#c89860', '#381c08', '#f0e0b0'] },
};
const disegnati = {};
const Lt = (q, s, x, y, c, z = .5) => { const f = fontCanvas(c); s = String(s).toUpperCase(); for (let i = 0; i < s.length; i++) { const k = FONT_ORDER.indexOf(s[i]); if (k > 0) q.drawImage(f, (k % 16) * 16, (k >> 4) * 16, 16, 16, x + i * 8 * z, y, 8 * z, 8 * z); } };
function disco(q, cx, cy, r, c) { q.fillStyle = c; q.beginPath(); q.arc(cx, cy, r, 0, 7); q.fill(); }
// Un tasto: 40x42 unità, quattro punti per unità. e = { icona, nome, giu, spento, quota (anello di energia), taglio }
export function tastoPad(k, e) {
  const c = el('t' + k), key = JSON.stringify(e) + save.pad + sedici(); if (!c || disegnati[k] === key) return; disegnati[k] = key; c.width = 160; c.height = 168; const q = c.getContext('2d'); q.imageSmoothingEnabled = false; q.scale(4, 4); const tema = TEMI[padOra().t], [a, b, h] = tema.col[k], F = tema.forma, y = e.giu ? 21 : 18;
  if (F === 'gomma') { disco(q, 20, 22, 19, '#000'); disco(q, 20, 22, 17.6, b); disco(q, 20, y, 17.6, a); q.globalAlpha = .55; q.fillStyle = h; q.beginPath(); q.ellipse(20, y - 9, 12, 5.5, 0, 0, 7); q.fill(); q.globalAlpha = 1; }
  else if (F === 'neon') { disco(q, 20, 21, 19, '#000'); disco(q, 20, y + 2, 17.5, h); disco(q, 20, y + 2, 16, a); q.globalAlpha = e.giu ? .55 : .18; disco(q, 20, y + 2, 16, h); q.globalAlpha = 1; }
  else if (F === 'cabina') { disco(q, 20, 22, 19, '#000'); disco(q, 20, 21, 17.8, '#d0d0d8'); disco(q, 20, 21, 15.6, '#505060'); disco(q, 20, y + 2, 14.6, b); disco(q, 20, y + 1, 14, a); q.globalAlpha = .5; q.fillStyle = h; q.beginPath(); q.ellipse(16, y - 6, 6, 3.4, -.5, 0, 7); q.fill(); q.globalAlpha = 1; }
  else if (F === 'plettro') { const P = (o, z, col) => { q.fillStyle = col; q.beginPath(); q.moveTo(20, y + o + 20 * z); q.bezierCurveTo(6, y + o + 10 * z, 0 + (1 - z) * 20, y + o - 6 * z, 3 + (1 - z) * 17, y + o - 11 * z); q.bezierCurveTo(9, y + o - 18 * z, 31, y + o - 18 * z, 37 - (1 - z) * 17, y + o - 11 * z); q.bezierCurveTo(40 - (1 - z) * 20, y + o - 6 * z, 34, y + o + 10 * z, 20, y + o + 20 * z); q.fill(); }; P(3, 1, '#000'); P(2, .93, b); P(0, .93, a); q.globalAlpha = .35; P(-2, .72, h); q.globalAlpha = 1; P(-1, .7, a); }
  else if (F === 'ceralacca') { q.fillStyle = '#000'; for (const [o, col, R] of [[2.4, '#000', 19], [1.4, b, 17.6], [0, a, 17.2]]) { q.fillStyle = col; q.beginPath(); for (let i = 0; i <= 24; i++) { const an = i / 24 * 6.283, r = R + Math.sin(i * 2.6) * 1.3; q.lineTo(20 + Math.cos(an) * r, y + 1 + o + Math.sin(an) * r); } q.fill(); } disco(q, 20, y + 1, 12.6, b); disco(q, 20, y + 1.6, 12, a); }
  else { disco(q, 20, 22, 19, '#000'); disco(q, 20, 22, 17.4, b); disco(q, 20, y, 18, '#000'); disco(q, 20, y, 16.6, a); disco(q, 19, y - 1.4, 14.6, h); disco(q, 20, y, 14.4, a); }
  if (e.quota !== undefined) { q.lineWidth = 2.6; q.strokeStyle = '#000'; q.beginPath(); q.arc(20, y, 16.6, 0, 7); q.stroke(); q.lineWidth = 1.8; q.strokeStyle = e.quota >= 1 ? '#fcfcfc' : '#f8d838'; q.beginPath(); q.arc(20, y, 16.6, -1.57, -1.57 + 6.283 * Math.min(1, e.quota)); q.stroke(); }
  if (e.spento) q.globalAlpha = .38; const nome = e.nome || ''; const scuro = '#f8d838#f0b830#78c8f0#f8f0d8'.includes(a), ink = scuro ? '#000000' : '#fcfcfc', iy = y - (nome ? 4 : 0);
  if (e.icona === 'salto') { q.fillStyle = ink; for (let i = 0; i < 6; i++) q.fillRect(20 - i - .5, iy - 8 + i, i * 2 + 1, 1); q.fillRect(17.5, iy - 2, 5, 6); }
  else if (e.icona === 'ok') { q.strokeStyle = ink; q.lineWidth = 3; q.beginPath(); q.moveTo(13, iy); q.lineTo(18, iy + 5); q.lineTo(27, iy - 6); q.stroke(); }
  else if (e.icona === 'via') { q.strokeStyle = ink; q.lineWidth = 3; q.beginPath(); q.moveTo(15, iy - 5); q.lineTo(25, iy + 5); q.moveTo(25, iy - 5); q.lineTo(15, iy + 5); q.stroke(); }
  else if (e.icona && FRAMES[e.icona]) { const f = FRAMES[e.icona], [sx, sy, sw, sh] = e.taglio || [0, 0, f[2], f[3]], u = fonte(e.icona), w = u[3], m = nome ? 15 : 20, z = Math.min(1.25, 20 / sw, m / sh); q.drawImage(u[0], u[1] + sx * w, u[2] + sy * w, sw * w, sh * w, 20 - sw * z / 2, iy - sh * z / 2 + (nome ? 0 : -1), sw * z, sh * z); }
  if (nome) { const w = nome.length * 4; if (!scuro) Lt(q, nome, 20 - w / 2 + .4, y + 7.4, '#000000'); Lt(q, nome, 20 - w / 2, y + 7, ink); } q.globalAlpha = 1;
}
// Croce, frecce, leva, pomello e interruttore di verso: stesso posto, disegni diversi.
export function direzioni(giu, leva) {
  const P = padOra(), tipo = P.s[0], key = tipo + giu.join() + P.id + (leva ? leva.map(v => Math.round(v * 12)).join() : '') + (app.verso || 0); if (disegnati.croce === key) return; disegnati.croce = key; const c = el('croce'), largo = tipo === 'frecce' || tipo === 'verso'; c.width = largo ? 288 : 256; c.height = largo ? 192 : 256; const q = c.getContext('2d'); q.scale(4, 4); const [m, l, s, f] = TEMI[P.t].croce, R = (x, y, w, h, k) => { q.fillStyle = k; q.fillRect(x, y, w, h); }, tri = (cx, cy, a, b, z = 6, k = f) => { q.fillStyle = k; q.beginPath(); if (a) { q.moveTo(cx + a * z, cy); q.lineTo(cx - a * z * .6, cy - z); q.lineTo(cx - a * z * .6, cy + z); } else { q.moveTo(cx, cy + b * z); q.lineTo(cx - z, cy - b * z * .6); q.lineTo(cx + z, cy - b * z * .6); } q.fill(); };
  if (tipo === 'leva' || tipo === 'pomello') { const [dx, dy] = leva || [giu.includes('left') ? -1 : giu.includes('right') ? 1 : 0, giu.includes('up') ? -1 : giu.includes('down') ? 1 : 0]; disco(q, 32, 32, 31, '#000'); disco(q, 32, 32, 29, s); disco(q, 32, 32, 27, m); q.globalAlpha = .35; disco(q, 32, 32, 22, '#000'); q.globalAlpha = 1; tri(32, 9, 0, -1, 3.4, l); tri(32, 55, 0, 1, 3.4, l); tri(9, 32, -1, 0, 3.4, l); tri(55, 32, 1, 0, 3.4, l); const X = 32 + dx * 11, Y = 32 + dy * 11; if (tipo === 'pomello') { q.lineWidth = 7; q.strokeStyle = '#000'; q.beginPath(); q.moveTo(32, 34); q.lineTo(X, Y); q.stroke(); q.lineWidth = 4; q.strokeStyle = '#d0d0d8'; q.stroke(); disco(q, X, Y - 1, 13.5, '#000'); disco(q, X, Y - 1, 12.2, '#881400'); disco(q, X, Y - 2.4, 11.4, '#d82800'); q.globalAlpha = .8; disco(q, X - 4, Y - 6.4, 3.4, '#f8b888'); q.globalAlpha = 1; } else { disco(q, X, Y + 1, 15.5, '#000'); disco(q, X, Y + 1, 14.2, s); disco(q, X, Y - .6, 13.6, m); disco(q, X - 1, Y - 2, 9.4, l); disco(q, X, Y - .6, 9, m); } return; }
  if (tipo === 'frecce') { for (const [k, x] of [['left', 1], ['right', 37]]) { const g = giu.includes(k) ? 2 : 0; R(x, 9, 34, 34, '#000'); R(x + 1.5, 12, 31, 29.5, s); R(x + 1.5, 10.5 + g, 31, 27, giu.includes(k) ? '#d82800' : m); R(x + 1.5, 10.5 + g, 31, 2, l); tri(x + 17, 24 + g, k === 'left' ? -1 : 1, 0, 9); } for (const [k, y] of [['up', 0], ['down', 41]]) { R(24, y, 24, 8, '#000'); R(25, y + 1, 22, 6, giu.includes(k) ? '#d82800' : m); tri(36, y + 4, 0, k === 'up' ? -1 : 1, 2.6); } return; }
  if (tipo === 'verso') { const v = app.verso | 0; for (const [k, x] of [[-1, 1], [0, 25], [1, 49]]) { const su = v === k; R(x, 8, 22, 32, '#000'); R(x + 1.2, 11, 19.6, 27.6, s); R(x + 1.2, su ? 12 : 9.2, 19.6, 25, su ? '#d82800' : m); if (k) tri(x + 11, su ? 24.5 : 21.7, k, 0, 7); else R(x + 6.5, su ? 20 : 17.2, 9, 9, f); } return; }
  R(20, 1, 24, 62, '#000'); R(1, 20, 62, 24, '#000'); R(22, 3, 20, 58, m); R(3, 22, 58, 20, m); R(22, 3, 20, 2, l); R(3, 22, 19, 2, l); R(42, 22, 19, 2, l); R(3, 39, 19, 3, s); R(42, 39, 19, 3, s); R(22, 58, 20, 3, s);
  const arm = { up: [22, 3, 20, 19], down: [22, 42, 20, 19], left: [3, 22, 19, 20], right: [42, 22, 19, 20] }; for (const k of giu) if (arm[k]) R(...arm[k], '#d82800'); tri(32, 13, 0, -1, 5.4); tri(32, 51, 0, 1, 5.4); tri(13, 32, -1, 0, 5.4); tri(51, 32, 1, 0, 5.4);
  R(28, 28, 9, 6, '#f0e0b0'); R(29, 34, 7, 3, '#f0e0b0'); R(29, 30, 2, 2, '#000'); R(34, 30, 2, 2, '#000'); R(30, 35, 1, 2, '#000'); R(32, 35, 1, 2, '#000'); R(34, 35, 1, 2, '#000');
}

// ---------- cosa fanno i tasti adesso ----------
// In gioco dipende da chi guida. Nei menu ogni scena dice i suoi (tasti: { a, b, c, d }); chi non dice niente ha OK ed ESCI.
export function etichette() {
  const s = app.scene; if (!s) return {}; const gioco = s instanceof Play, p = gioco ? s.p : null;
  if (gioco && !s.pause && !s.scheda && !s.talk && !s.domanda && !s.rapida && !(s.win > 60) && !(p.dead > 60)) {
    const w = p.who, arma = (ARMI[w] || []).find(z => z[0] === inMano(w)), og = tasca(), sp = speciale(w), su = s.wd && s.wd.ents.find(e => e.pronto && !e.gone);
    return { gioco: 1, a: { icona: w === 'dante' ? 'salto' : w === 'bea' ? 'icone/ala' : 'icone/vortice', nome: w === 'bea' ? 'VOLA' : w === 'virgilio' ? 'PLANA' : 'SALTA' }, b: { icona: arma ? 'icone/' + arma[2] : 'icone/penna', nome: 'COLPO' }, c: { icona: 'ritratti/' + (p.partner || (w === 'dante' ? 'virgilio' : 'dante')) + '0', taglio: [7, 6, 18, 15], nome: 'CAMBIO', spento: !p.partner }, d: { icona: w === 'bea' ? 'icone/chitarra' : w === 'dante' ? 'icone/rima' : 'icone/cristallo', nome: 'SUPER', spento: !p.terz }, e: { icona: sp.icona, nome: 'ENERGIA', quota: s.energia ? Math.round(s.energia[w] || 0) / 100 : 0, spento: !piena(s) }, f: { icona: og ? 'icone/' + DI(og)[2] : 'icone/sacco', nome: 'USA', spento: !og }, g: { icona: 'icone/fioretto', nome: 'ARMA' }, su };
  }
  const R = gioco ? s.domanda ? { a: 'OK' } : s.rapida ? { a: 'OK', b: s.rapida.riga ? 'USA' : 'CHIUDI', c: 'EROE' } : s.pause ? { a: 'OK', b: 'GIOCA' } : { a: 'AVANTI' } : s.tasti || { a: 'OK', b: 'ESCI' }, O = {};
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

// ---------- azioni dirette: oggetto, arma ----------
export function azioneRapida(k) { const s = app.scene; if (!(s instanceof Play) || !s.control || s.talk || s.pause || s.rapida || s.scheda || s.p.dead) return; if (k === 'g') { const L = ARMI[s.p.who].filter(a => !a[0] || save.armi[a[0]]); if (L.length < 2) { sfx('no'); s.pop(s.p.cx, s.p.y - 12, 'HAI SOLO QUESTA', 'l'); return; } const i = L.findIndex(a => a[0] === inMano(s.p.who)), n = L[(i + 1) % L.length]; save.arma[s.p.who] = n[0]; s.pop(s.p.cx, s.p.y - 12, n[1], 'w'); sfx('ok'); storeSave(); } }
