// Nucleo: schermo, colori, comandi, disegno. Risoluzione vera 320x180, 60 passi al secondo.
import { ATLAS_SRC, FRAMES } from './atlas.js';

export const VERSIONE = '0.1.7';
// Versione dimostrativa: Paradiso e Selva, il resto nel gioco completo. La partita resta la stessa e continua di là.
export const DEMO = !!window.DCWDemo || /[?&]demo\b/.test(location.search);
export const W = 320, H = 180, TILE = 16;

export const PAL = {
  k: '#000000', w: '#fcfcfc', s: '#f8b888', S: '#c87048', r: '#d82800', R: '#881400',
  g: '#00a800', G: '#005800', y: '#f8d838', o: '#e48418', b: '#7c4000', B: '#c88040',
  d: '#3c3c50', l: '#a0a0a8', c: '#a4e4fc', u: '#0078f8', n: '#181868', p: '#f878c8',
  m: '#a80070', v: '#6840ac', t: '#008078', e: '#f0e0b0',
};

// ---------- schermo ----------
export const buf = document.createElement('canvas');
buf.width = W; buf.height = H;
export const g = buf.getContext('2d');
g.imageSmoothingEnabled = false;

// base = il foglio originale; atlas = quello in uso, con varianti, pacchetti e abiti (lo prepara pacchi.js).
export const base = new Image();
export let atlas = base;
export function loadAtlas() {
  return new Promise((ok, no) => { base.onload = ok; base.onerror = no; base.src = ATLAS_SRC; });
}
export function setAtlas(c) { atlas = c; for (const k in tintCache) delete tintCache[k]; for (const k in fontCache) delete fontCache[k]; for (const f of svuota) f(); }
export const svuota = []; // chi tiene copie di disegni si iscrive qui per rifarle

// Varianti ricolorate (lampo bianco, sagoma scura), create una volta sola.
const tintCache = {};
function tinted(name, color) {
  const key = name + color;
  if (tintCache[key]) return tintCache[key];
  const f = FRAMES[name], c = document.createElement('canvas');
  c.width = f[2]; c.height = f[3];
  const x = c.getContext('2d');
  x.drawImage(atlas, f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]);
  x.globalCompositeOperation = 'source-atop';
  x.fillStyle = color; x.fillRect(0, 0, f[2], f[3]);
  return (tintCache[key] = c);
}

export function hasFrame(name) { return !!FRAMES[name]; }
export function frameSize(name) { const f = FRAMES[name]; return f ? [f[2], f[3]] : [0, 0]; }

// Disegna un fotogramma con l'angolo in alto a sinistra in x,y (sempre su pixel interi).
export function spr(name, x, y, flip = false, tint = null, flipY = false) {
  const f = FRAMES[name];
  if (!f) { g.fillStyle = '#f0f'; g.fillRect(x | 0, y | 0, 8, 8); return; }
  x = Math.round(x); y = Math.round(y);
  if (x > W || y > H || x + f[2] < 0 || y + f[3] < 0) return;
  const src = tint ? tinted(name, tint) : atlas;
  const sx = tint ? 0 : f[0], sy = tint ? 0 : f[1];
  if (!flip && !flipY) { g.drawImage(src, sx, sy, f[2], f[3], x, y, f[2], f[3]); return; }
  g.save();
  g.translate(x + (flip ? f[2] : 0), y + (flipY ? f[3] : 0));
  g.scale(flip ? -1 : 1, flipY ? -1 : 1);
  g.drawImage(src, sx, sy, f[2], f[3], 0, 0, f[2], f[3]);
  g.restore();
}
// Come spr, ma ancorato ai piedi: x = centro, y = linea del terreno.
export function sprFeet(name, x, y, flip, tint) {
  const f = FRAMES[name]; if (!f) return spr(name, x, y);
  spr(name, Math.round(x) - (f[2] >> 1), Math.round(y) - f[3], flip, tint);
}
export function rect(x, y, w, h, c) { g.fillStyle = PAL[c] || c; g.fillRect(x | 0, y | 0, w | 0, h | 0); }

// ---------- testo ----------
export const FONT_ORDER = " !\"'(),-./0123456789:;?ABCDEFGHIJKLMNOPQRSTUVWXYZÀÈÉÌÒÙ«»…*♥+%_#@&©";
const fontCache = {};
export function fontCanvas(color) {
  if (fontCache[color]) return fontCache[color];
  const f = FRAMES.font, c = document.createElement('canvas');
  c.width = f[2]; c.height = f[3];
  const x = c.getContext('2d');
  x.drawImage(atlas, f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]);
  x.globalCompositeOperation = 'source-in';
  x.fillStyle = color; x.fillRect(0, 0, f[2], f[3]);
  return (fontCache[color] = c);
}
export function text(s, x, y, color = 'w', shadow = null) {
  s = String(s).toUpperCase().replace(/[’‘]/g, "'").replace(/[“”]/g, '"');
  if (shadow) text(s, x + 1, y + 1, shadow);
  const c = fontCanvas(PAL[color] || color);
  x = Math.round(x); y = Math.round(y);
  for (let i = 0; i < s.length; i++) {
    const k = FONT_ORDER.indexOf(s[i]);
    if (k > 0) g.drawImage(c, (k % 16) * 8, (k >> 4) * 8, 8, 8, x + i * 8, y, 8, 8);
  }
}
export function textC(s, y, color, shadow, cx = W / 2) { text(s, cx - String(s).length * 4, y, color, shadow); }
export function wrap(s, cols) {
  const out = []; let line = '';
  for (const w of s.split(' ')) {
    if ((line + ' ' + w).trim().length > cols) { out.push(line); line = w; } else line = (line + ' ' + w).trim();
  }
  if (line) out.push(line);
  return out;
}
export function panel(x, y, w, h, border = 'w', fill = 'k') {
  rect(x, y, w, h, 'k'); rect(x + 1, y + 1, w - 2, h - 2, border); rect(x + 3, y + 3, w - 6, h - 6, fill);
  for (const [a, b] of [[x + 1, y + 1], [x + w - 2, y + 1], [x + 1, y + h - 2], [x + w - 2, y + h - 2]]) rect(a, b, 1, 1, 'k');
}
// Dissolvenza a quattro gradini, come i vecchi cambi di tavolozza.
export function fade(t) {
  const a = Math.min(1, Math.max(0, Math.round(t * 4) / 4));
  if (a > 0) { g.fillStyle = `rgba(0,0,0,${a})`; g.fillRect(0, 0, W, H); }
}

// ---------- comandi ----------
export const KEYS = ['left', 'right', 'up', 'down', 'a', 'b', 'c', 'd', 'start'];
// Ultimo comando usato: le guide mostrano i tasti giusti (tocco, tastiera o gamepad).
export const dev = { k: 'tasti' };
const raw = {}, touch = {};
export const pad = {}, hit = {}, rel = {};
for (const k of KEYS) raw[k] = touch[k] = pad[k] = hit[k] = rel[k] = false;
const MAP = {
  ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down',
  KeyA: 'left', KeyD: 'right', KeyW: 'up', KeyS: 'down',
  Space: 'a', KeyZ: 'a', KeyK: 'a', KeyX: 'b', KeyJ: 'b', KeyC: 'c', KeyL: 'c', KeyV: 'd', KeyI: 'd', ShiftLeft: 'd', ShiftRight: 'd',
  Enter: 'start', Escape: 'start', KeyP: 'start',
};
// Gli eventi più corti di un fotogramma non vanno persi: restano in coda per un passo.
const queued = {};
export function press(k) { raw[k] = true; queued[k] = true; }
export function release(k) { raw[k] = false; }
export function setTouch(k, on) { if (on && !touch[k]) { queued[k] = true; dev.k = 'tocco'; } touch[k] = on; }
export function clearInput() { for (const k of KEYS) { raw[k] = touch[k] = pad[k] = hit[k] = rel[k] = false; queued[k] = false; } }
addEventListener('keydown', e => {
  if (window.DCWGestore) return; // nel gestore la tastiera serve per scrivere
  const k = MAP[e.code]; if (!k) return;
  e.preventDefault(); if (!e.repeat) { dev.k = 'tasti'; press(k); }
});
addEventListener('keyup', e => { if (window.DCWGestore) return; const k = MAP[e.code]; if (k) { e.preventDefault(); release(k); } });
addEventListener('blur', clearInput);

function pollPad() {
  const p = {}; const list = navigator.getGamepads ? navigator.getGamepads() : [];
  for (const gp of list) {
    if (!gp) continue;
    const b = i => gp.buttons[i] && gp.buttons[i].pressed;
    if (b(14) || gp.axes[0] < -.4) p.left = 1; if (b(15) || gp.axes[0] > .4) p.right = 1;
    if (b(12) || gp.axes[1] < -.5) p.up = 1; if (b(13) || gp.axes[1] > .5) p.down = 1;
    if (b(0)) p.a = 1; if (b(2)) p.b = 1; if (b(3) || b(4)) p.c = 1; if (b(1) || b(5)) p.d = 1; if (b(9)) p.start = 1;
    for (const k in p) if (p[k]) { dev.k = 'pad'; break; }
  }
  return p;
}
export function stepInput() {
  let gp = {}; try { gp = pollPad(); } catch (e) { /* gamepad vietato nell'iframe */ }
  for (const k of KEYS) {
    const now = !!(raw[k] || touch[k] || queued[k] || gp[k]);
    hit[k] = now && !pad[k]; rel[k] = !now && pad[k]; pad[k] = now; queued[k] = false;
  }
}

// ---------- varie ----------
let seed = 12345;
export function rnd(n = 1) { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return (seed / 0x7fffffff) * n; }
export function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
export function sign(v) { return v < 0 ? -1 : v > 0 ? 1 : 0; }
export function overlap(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }

export const save = { v: 2, trofei: {}, score: {}, stat: {}, mus: 4, fx: 4, fill: false, frame: true, still: false, vib: true, seen: {}, level: 0, faints: 0, florins: 0, pages: {}, patches: {}, best: {}, varia: {}, pacchi: {}, storia: [], poi: [], trucchi: {}, dischi: {}, gatti: {}, album: {}, visti: {}, arma: {}, armi: {}, borsa: {}, tasca: '', svieni: {}, scan: false, easy: false, mute: false };
export function loadSave() { try { Object.assign(save, JSON.parse(localStorage.getItem('dcw1') || '{}')); } catch (e) { /* senza memoria */ } }
// Chi vuole sapere quando la partita è stata salvata (la versione web coi salvataggi sul sito).
export const ganci = { salvato: null, aspetto: null };
export function storeSave() { try { localStorage.setItem('dcw1', JSON.stringify(save)); } catch (e) { /* senza memoria */ } if (ganci.salvato) ganci.salvato(); }
// Disegna solo un pezzo di un fotogramma (per le mattonelle).
export function sprPart(name, sx, sy, w, h, x, y) {
  const f = FRAMES[name]; if (!f) return;
  g.drawImage(atlas, f[0] + sx, f[1] + sy, w, h, Math.round(x), Math.round(y), w, h);
}
// Ancorato al punto forte del personaggio (corpo), così le pose larghe non "scivolano".
export function sprBody(name, x, y, flip, tint) {
  const f = FRAMES[name]; if (!f) return spr(name, x, y);
  const ax = f[4] === undefined ? f[2] >> 1 : f[4];
  spr(name, Math.round(x) - (flip ? f[2] - 1 - ax : ax), Math.round(y) - f[3], flip, tint);
}
