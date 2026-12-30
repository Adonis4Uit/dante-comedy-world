// La cornice da sala giochi: insegna, pannello di pietra, fiancate e tasti disegnati a pixel.
import { FRAMES, PELLE } from './atlas.js';
import { atlas, fonte } from './core.js';
import { bigCanvas } from './scenes.js';
import { raddoppia, sedici, save } from './core.js';

export const el = id => document.getElementById(id);
const immagini = {}; let ultInsegna = '';
export async function caricaPelle() { await Promise.all(Object.keys(PELLE).map(k => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = PELLE[k]; immagini[k] = i; }))); vestiPelle(); }
// Colonne e insegna seguono la grafica scelta: 8 o 16 bit.
const doppie = {}; let ultBit = null;
export function vestiPelle() { const b = sedici(); if (b === ultBit) return; ultBit = b; ultInsegna = ''; for (const [id, k] of [['latoS', 'lato_dante'], ['latoD', 'lato_virgilio']]) el(id).style.backgroundImage = `url(${b ? (doppie[k] = doppie[k] || raddoppia(immagini[k]).toDataURL()) : PELLE[k]})`; }

// Insegna in alto: titolo, lampadine e i tre protagonisti.
export function insegna(cw, ch, acceso) {
  const c = el('insegna'), h = Math.min(240, Math.round(ch / (cw / 360))), key = h + '/' + acceso + (save.logo || ''); if (key === ultInsegna || h < 20) return; ultInsegna = key;
  c.width = 720; c.height = h * 2; const q = c.getContext('2d'); q.scale(2, 2); q.imageSmoothingEnabled = false; const eroi = sedici() ? (doppie.insegna = doppie.insegna || raddoppia(immagini.insegna)) : immagini.insegna, e2 = eroi.width / 360, primo = save.logo === 'primo', alto = Math.max(62, h - 141); q.fillStyle = '#181028'; q.fillRect(0, 0, 360, h);
  for (let i = 0; i < 40; i++) { q.fillStyle = i & 1 ? '#881400' : '#5a0c30'; q.beginPath(); const a = i / 40 * Math.PI - Math.PI, b = a + Math.PI / 40; q.moveTo(180, alto + 24); q.lineTo(180 + Math.cos(a) * 300, alto + 24 + Math.sin(a) * 300); q.lineTo(180 + Math.cos(b) * 300, alto + 24 + Math.sin(b) * 300); q.fill(); }
  q.drawImage(eroi, 0, 62 * e2, 360 * e2, 141 * e2, 0, alto, 360, 141);
  if (primo) { const y = (alto - 62) >> 1; q.drawImage(bigCanvas('DANTE COMEDY'), 19, 5 + y); q.drawImage(bigCanvas('WORLD'), 113, 33 + y); } else { const lh = Math.min(alto + 14, h - 8, 116), lw = lh * 680 / 251; q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(immagini.logo, 180 - lw / 2, 7, lw, lh); q.imageSmoothingEnabled = false; }
  const lamp = (x, y, i) => { const on = (i + acceso) % 3 !== 0; q.fillStyle = '#000'; q.fillRect(x - 1, y - 1, 6, 6); q.fillStyle = on ? '#f8d838' : '#7c4000'; q.fillRect(x, y, 4, 4); if (on) { q.fillStyle = '#fcfcfc'; q.fillRect(x + 1, y + 1, 1, 1); } };
  q.fillStyle = '#e48418'; q.fillRect(0, 0, 360, 2); q.fillRect(0, h - 3, 360, 3); q.fillRect(0, 0, 3, h); q.fillRect(357, 0, 3, h); let n = 0; for (let x = 8; x < 352; x += 15) lamp(x, 0, n++); for (let y = 10; y < h - 6; y += 15) { lamp(355, y, n++); lamp(1, y, n++); }
}
// Pannello: angoli interi in alto e in basso, il centro si adatta all'altezza del telefono.
let ultPan = '';
// Ogni tema del pad ha il suo pannello dipinto: si adatta allungando la parte di mezzo.
export function pannello(cw, ch, tema = 'pietra') {
  const im = tema !== 'pietra' && immagini['pan_' + tema] || immagini.pannello, bello = im !== immagini.pannello, z = bello ? 2 : 1, h = Math.max(60, Math.round(ch / (cw / 300))), key = h + tema; if (key === ultPan) return; ultPan = key; const c = el('pannello'); c.width = 300 * z; c.height = h * z; const q = c.getContext('2d'); q.scale(z, z); q.imageSmoothingEnabled = bello; q.imageSmoothingQuality = 'high';
  if (bello) { const iw = im.width, ih = im.height, r = Math.min(ih, iw * h / 300), sy = (ih - r) / 2; if (r >= ih) q.drawImage(im, 0, 0, 300, h); else { const m = h / 2, k = iw / 300; q.drawImage(im, 0, 0, iw, m * k, 0, 0, 300, m); q.drawImage(im, 0, ih - m * k, iw, m * k, 0, m, 300, m); } return; }
  const a = Math.min(150, h >> 1), b = Math.min(170, h - a); for (let y = a; y < h - b; y += 40) q.drawImage(im, 0, 110, 300, 40, 0, y, 300, 40); q.drawImage(im, 0, 0, 300, a, 0, 0, 300, a); q.drawImage(im, 0, 400 - b, 300, b, 0, h - b, 300, b);
}
