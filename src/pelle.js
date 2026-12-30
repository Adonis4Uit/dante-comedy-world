// La cornice da sala giochi: insegna, pannello di pietra, fiancate e tasti disegnati a pixel.
import { FRAMES, PELLE } from './atlas.js';
import { atlas, fonte } from './core.js';
import { bigCanvas } from './scenes.js';

export const el = id => document.getElementById(id);
const immagini = {};
export async function caricaPelle() { await Promise.all(Object.keys(PELLE).map(k => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = PELLE[k]; immagini[k] = i; }))); for (const [id, k] of [['latoS', 'lato_dante'], ['latoD', 'lato_virgilio']]) el(id).style.backgroundImage = `url(${PELLE[k]})`; }

// Insegna in alto: titolo, lampadine e i tre protagonisti.
let ultInsegna = '';
export function insegna(cw, ch, acceso) {
  const c = el('insegna'), h = Math.min(203, Math.round(ch / (cw / 360))), key = h + '/' + acceso; if (key === ultInsegna || h < 20) return; ultInsegna = key;
  c.width = 360; c.height = h; const q = c.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(immagini.insegna, 0, 0); q.fillStyle = '#181028'; q.fillRect(0, 0, 360, 62);
  for (let i = 0; i < 40; i++) { q.fillStyle = i & 1 ? '#881400' : '#5a0c30'; q.beginPath(); const a = i / 40 * Math.PI - Math.PI, b = a + Math.PI / 40; q.moveTo(180, 70); q.lineTo(180 + Math.cos(a) * 260, 70 + Math.sin(a) * 260); q.lineTo(180 + Math.cos(b) * 260, 70 + Math.sin(b) * 260); q.fill(); }
  q.drawImage(immagini.insegna, 0, 62, 360, 141, 0, 62, 360, 141); q.drawImage(bigCanvas('DANTE COMEDY'), 19, 5); q.drawImage(bigCanvas('WORLD'), 113, 33);
  const lamp = (x, y, i) => { const on = (i + acceso) % 3 !== 0; q.fillStyle = '#000'; q.fillRect(x - 1, y - 1, 6, 6); q.fillStyle = on ? '#f8d838' : '#7c4000'; q.fillRect(x, y, 4, 4); if (on) { q.fillStyle = '#fcfcfc'; q.fillRect(x + 1, y + 1, 1, 1); } };
  q.fillStyle = '#e48418'; q.fillRect(0, 0, 360, 2); q.fillRect(0, h - 3, 360, 3); q.fillRect(0, 0, 3, h); q.fillRect(357, 0, 3, h); let n = 0; for (let x = 8; x < 352; x += 15) lamp(x, 0, n++); for (let y = 10; y < h - 6; y += 15) { lamp(355, y, n++); lamp(1, y, n++); }
}
// Pannello: angoli interi in alto e in basso, il centro si adatta all'altezza del telefono.
let ultPan = '';
export function pannello(cw, ch) {
  const h = Math.max(60, Math.round(ch / (cw / 300))), key = '' + h; if (key === ultPan) return; ultPan = key; const c = el('pannello'); c.width = 300; c.height = h; const q = c.getContext('2d'); q.imageSmoothingEnabled = false; const im = immagini.pannello, a = Math.min(150, h >> 1), b = Math.min(170, h - a);
  for (let y = a; y < h - b; y += 40) q.drawImage(im, 0, 110, 300, 40, 0, y, 300, 40); q.drawImage(im, 0, 0, 300, a, 0, 0, 300, a); q.drawImage(im, 0, 400 - b, 300, b, 0, h - b, 300, b);
}

// ---------- tasti ----------
const COL = { a: ['#00a800', '#005800', '#b8f818'], b: ['#d82800', '#881400', '#f8b888'], c: ['#0078f8', '#181868', '#a4e4fc'], d: ['#f8d838', '#ac7c00', '#fcfcfc'] };
function disco(q, cx, cy, r, c) { q.fillStyle = c; for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r + r * .6 - y * y)); q.fillRect(cx - w, cy + y, w * 2 + 1, 1); } }
const stato = {};
export function bottone(k, giu, spento, icona, taglio) {
  const key = [giu, spento, icona].join(), c = el('t' + k); if (stato[k] === key) return; stato[k] = key; c.width = 74; c.height = 78; const q = c.getContext('2d'); q.imageSmoothingEnabled = false; q.scale(2, 2); const [a, b, h] = COL[k], y = giu ? 20 : 17;
  disco(q, 18, 20, 18, '#000'); disco(q, 18, 20, 16, b); disco(q, 18, y, 16, '#000'); disco(q, 18, y, 15, a); disco(q, 17, y - 1, 13, h); disco(q, 18, y, 13, a);
  if (spento) q.globalAlpha = .4; const f = FRAMES[icona];
  if (icona === 'freccia') { q.fillStyle = '#fcfcfc'; for (let i = 0; i < 6; i++) q.fillRect(18 - i, y - 11 + i, i * 2 + 1, 1); q.fillRect(16, y - 5, 5, 6); }
  else if (f) { const [sx, sy, sw, sh] = taglio || [0, 0, f[2], f[3]]; const u = fonte(icona), w = u[3]; q.drawImage(u[0], u[1] + sx * w, u[2] + sy * w, sw * w, sh * w, 18 - (sw >> 1), y - 13, sw, sh); }
  q.globalAlpha = 1; const l = FRAMES.font, i = 'ABCD'.indexOf(k.toUpperCase()) + 23; const t = document.createElement('canvas'); t.width = t.height = 8; const z = t.getContext('2d'); z.drawImage(atlas, l[0] + (i % 16) * 8, l[1] + (i >> 4) * 8, 8, 8, 0, 0, 8, 8); z.globalCompositeOperation = 'source-in'; z.fillStyle = k === 'd' ? '#000' : '#fcfcfc'; z.fillRect(0, 0, 8, 8); q.drawImage(t, 15, y + 5);
}
export function croce(giu) {
  const key = giu.join(); if (stato.croce === key) return; stato.croce = key; const c = el('croce'); c.width = c.height = 64; const q = c.getContext('2d'); const R = (x, y, w, h, k) => { q.fillStyle = k; q.fillRect(x, y, w, h); };
  R(20, 1, 24, 62, '#000'); R(1, 20, 62, 24, '#000'); R(22, 3, 20, 58, '#54546c'); R(3, 22, 58, 20, '#54546c'); R(22, 3, 20, 2, '#a0a0a8'); R(3, 22, 19, 2, '#a0a0a8'); R(42, 22, 19, 2, '#a0a0a8'); R(3, 39, 19, 3, '#24243c'); R(42, 39, 19, 3, '#24243c'); R(22, 58, 20, 3, '#24243c');
  const arm = { up: [22, 3, 20, 19], down: [22, 42, 20, 19], left: [3, 22, 19, 20], right: [42, 22, 19, 20] }; for (const k of giu) if (arm[k]) R(...arm[k], '#d82800');
  const fr = (cx, cy, a, b) => { for (let i = 0; i < 6; i++) { q.fillStyle = '#fcfcfc'; if (a) q.fillRect(cx + a * (3 - i), cy - i, 1, i * 2 + 1); else q.fillRect(cx - i, cy + b * (3 - i), i * 2 + 1, 1); } }; fr(32, 12, 0, -1); fr(32, 51, 0, 1); fr(12, 32, -1, 0); fr(51, 32, 1, 0);
  // Un piccolo teschio nel mezzo.
  R(28, 28, 9, 6, '#f0e0b0'); R(29, 34, 7, 3, '#f0e0b0'); R(29, 30, 2, 2, '#000'); R(34, 30, 2, 2, '#000'); R(30, 35, 1, 2, '#000'); R(32, 35, 1, 2, '#000'); R(34, 35, 1, 2, '#000');
}
