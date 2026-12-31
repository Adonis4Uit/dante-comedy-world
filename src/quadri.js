// Riquadri del gioco: tasti disegnati, testo con i tasti dentro, guide con la dimostrazione, facce a fumetto, trofei.
import { g, W, H, PAL, superG, tondaS, lustroS, spr, sprBody, sprFeet, sprPart, rect, text, textC, panel, dev, clamp, rnd, hasFrame, frameSize, wrap } from './core.js';
import { sfx } from './audio.js';

// ---------- tasti ----------
export const TASTO = { a: ['A', 'g', 'G'], b: ['B', 'r', 'R'], c: ['C', 'u', 'n'], d: ['D', 'y', 'o'], e: ['E', 'p', 'v'], f: ['F', 'o', 'b'], g: ['G', 'l', 'd'] };
const PADN = { a: 'A', b: 'X', c: 'Y', d: 'B', e: 'R', f: 'L', g: 'Z' }, KBN = { a: 'SPAZIO', b: 'X', c: 'C', d: 'V', e: 'E', f: 'G', g: 'R', start: 'INVIO', borsa: 'Q', z9: 'Z' };
const FRECCIA = { su: [0, -1], giu: [0, 1], sx: [-1, 0], dx: [1, 0] };
// Il volto di chi parla: il ritratto se c'è, altrimenti il personaggio intero dentro al riquadro.
const VOLTI9 = { pegni0: [10, -20], pegni1: [12, -22], banditore0: [2, 2], banditore1: [2, 2] };
export function volto(f, x, y) {
  if (hasFrame(f) && f.startsWith('ritratti/')) { spr(f, x, y); return; } const n = f.split('/').pop(), q = ['comparse/', 'nemici/', 'boss/', 'ospiti/', 'celebri/'].map(z => z + n).find(z => hasFrame(z)) || (hasFrame(f) ? f : null); if (!q) return; const [w, h] = frameSize(q), [ox, oy] = VOLTI9[n] || [0, 0]; rect(x - 3, y - 3, 38, 38, 'd'); g.save(); g.beginPath(); g.rect(x - 3, y - 3, 38, 38); g.clip(); spr(q, x + 16 - (w >> 1) + ox, y - 1 + Math.max(0, 34 - h) + oy, true); g.restore();
}
// Gli stessi tasti, lisci e lucidi, per la super grafica. Tornano la stessa larghezza.
function tastoS(k, x, y) {
  const T = TASTO[k], tb = dev.k === 'tasti' && !FRECCIA[k], s = tb ? KBN[k] : '', w = tb ? s.length * 8 + 4 : T ? 12 : 11, h = T && !tb ? 12 : 11; g.save(); tondaS(x, y + .8, w, h, T && !tb ? 6 : 3, 'rgba(0,0,8,.45)');
  if (T && !tb) { tondaS(x, y, 12, 12, 6, 'k'); tondaS(x + .8, y + .8, 10.4, 10.4, 5.2, T[2]); tondaS(x + .8, y + .8, 10.4, 9.2, 4.8, T[1]); tondaS(x + .8, y + .8, 10.4, 9.2, 4.8); lustroS(x, y, 12, 11, 1.4); g.fill(); text(dev.k === 'pad' ? PADN[k] : T[0], x + 2.5, y + 2, k === 'd' ? 'k' : 'w'); g.restore(); return 13; }
  tondaS(x, y, w, h, 3, 'k'); tondaS(x + .8, y + .8, w - 1.6, h - 1.6, 2.4, '#b8b4cc'); tondaS(x + .8, y + .8, w - 1.6, h - 3, 2.4, '#fcfcff');
  if (FRECCIA[k]) { const [a, b] = FRECCIA[k], X = x + 5.5, Y = y + 5; g.fillStyle = '#181028'; g.beginPath(); if (a) { g.moveTo(X + a * 3, Y); g.lineTo(X - a * 2, Y - 3.4); g.lineTo(X - a * 2, Y + 3.4); } else { g.moveTo(X, Y + b * 3); g.lineTo(X - 3.4, Y - b * 2); g.lineTo(X + 3.4, Y - b * 2); } g.closePath(); g.fill(); }
  else if (tb) text(s, x + 2, y + 2, 'k'); else if (k === 'borsa') { tondaS(x + 2.6, y + 4.4, 5.8, 4.2, 1, '#181028'); g.lineWidth = .9; tondaS(x + 4, y + 2.6, 3, 3, 1.2, null, '#181028'); } else { tondaS(x + 3, y + 2.6, 1.9, 5, .6, '#181028'); tondaS(x + 6.1, y + 2.6, 1.9, 5, .6, '#181028'); }
  g.restore(); return tb ? w + 1 : 12;
}
export function tastoW(k) { if (k === 'salto') return tastoW('a') + (dev.k === 'tasti' ? 9 + tastoW('z9') : 0); return FRECCIA[k] ? 12 : dev.k === 'tasti' ? KBN[k].length * 8 + 5 : k === 'start' ? 12 : 12; }
export function tasto(k, x, y) {
  x |= 0; y |= 0; if (k === 'salto') { const w = tasto('a', x, y); if (dev.k !== 'tasti') return w; text('O', x + w, y + 2, 'l'); return w + 9 + tasto('z9', x + w + 9, y); } // al computer si salta con SPAZIO oppure con Z
  if (superG()) return tastoS(k, x, y);
  if (FRECCIA[k]) {
    const [a, b] = FRECCIA[k]; rect(x, y, 11, 11, 'k'); rect(x + 1, y + 1, 9, 8, 'w'); rect(x + 1, y + 9, 9, 1, 'l');
    for (let i = 0; i < 4; i++) { const p = 3 - i; if (a) rect(x + 5 + a * (p - 1), y + 5 - i, 1, i * 2 + 1 - (i > 3 ? 1 : 0), 'k'); else rect(x + 5 - i, y + 5 + b * (p - 1), i * 2 + 1, 1, 'k'); }
    return 12;
  }
  if (dev.k === 'tasti') { const s = KBN[k], w = s.length * 8 + 4; rect(x, y, w, 11, 'k'); rect(x + 1, y + 1, w - 2, 8, 'w'); rect(x + 1, y + 9, w - 2, 1, 'l'); text(s, x + 2, y + 2, 'k'); return w + 1; }
  if (k === 'borsa') { rect(x, y, 11, 11, 'k'); rect(x + 1, y + 1, 9, 9, 'l'); rect(x + 3, y + 5, 5, 4, 'k'); rect(x + 4, y + 3, 3, 1, 'k'); rect(x + 3, y + 4, 1, 1, 'k'); rect(x + 7, y + 4, 1, 1, 'k'); return 12; }
  if (k === 'start') { rect(x, y, 11, 11, 'k'); rect(x + 1, y + 1, 9, 9, 'l'); rect(x + 3, y + 3, 2, 5, 'k'); rect(x + 6, y + 3, 2, 5, 'k'); return 12; }
  const [n, c, q] = TASTO[k]; rect(x + 2, y, 8, 12, 'k'); rect(x, y + 2, 12, 8, 'k'); rect(x + 1, y + 1, 10, 10, 'k'); rect(x + 2, y + 1, 8, 10, q); rect(x + 1, y + 2, 10, 8, q); rect(x + 2, y + 1, 8, 8, c); rect(x + 1, y + 2, 10, 7, c);
  text(dev.k === 'pad' ? PADN[k] : n, x + 2.5, y + 2, k === 'd' ? 'k' : 'w'); return 13;
}
// Testo che va a capo da solo e può contenere tasti: "PREMI {salto} PER SALTARE".
export function ricco(s, x, y, w, c = 'w', soloMisura) {
  let X = 0, Y = 0; for (const t of s.split(' ')) {
    const m = /^\{(\w+)\}$/.exec(t), tw = m ? tastoW(m[1]) : t.length * 8; if (X && X + tw > w) { X = 0; Y += 12; }
    if (!soloMisura) { if (m) tasto(m[1], x + X, y + Y - 2); else text(t, x + X, y + Y, c); } X += tw + 6;
  }
  return Y + 10;
}

// «ESCI» sempre in vista nei minigiochi (0.1.22): si tocca, oppure ESC / pausa. inUscita dice se il dito è lì.
const largoU = () => dev.k === 'tasti' ? 63 : 46;
export function uscita9(x, y) {
  const w = largoU(), k = dev.k === 'tasti'; if (superG()) { tondaS(x, y, w, 13, 4, 'k'); tondaS(x + .8, y + .8, w - 1.6, 11.4, 3.4, '#a01c10'); } else { rect(x, y, w, 13, 'k'); rect(x + 1, y + 1, w - 2, 11, '#881400'); rect(x + 1, y + 1, w - 2, 1, '#d82800'); }
  if (k) { rect(x + 2, y + 2, 26, 9, 'l'); rect(x + 2, y + 2, 26, 8, 'w'); text('ESC', x + 3, y + 3, 'k'); text('ESCI', x + 30, y + 3, 'w'); } else { for (let i = 0; i < 4; i++) rect(x + 3 + i, y + 6 - i, 1, 1 + i * 2, 'w'); rect(x + 7, y + 5, 3, 3, 'w'); text('ESCI', x + 12, y + 3, 'w'); } return w;
}
export const inUscita = (x, y, X, Y) => X > x - 4 && X < x + largoU() + 5 && Y > y - 5 && Y < y + 19;

// ---------- dimostrazioni animate delle guide ----------
// Una scenetta di 64x50 pixel: si vede la mossa, poi si prova.
export function scenetta(tipo, X, Y, t, gm) {
  const d = gm.def, h = gm.p.who === 'virgilio' ? 'dante' : gm.p.who, B = h === 'bea', y0 = Y + 45, suolo = (a = 0, b = 64) => { for (let i = a; i < b; i += 16) sprPart(d.biome + '_top', 0, 0, Math.min(16, b - i), 8, X + i, y0 - 1); };
  const run = `${h}/corsa${(t >> 3) & 3}`, k = t % 120, arco = (q, a) => -4 * a * q * (1 - q);
  rect(X, Y, 64, 52, B ? 'c' : d.id === 'selva' ? 'n' : 'd');
  if (tipo === 'salto') { suolo(); const q = clamp((k - 40) / 40, 0, 1); sprBody(q > 0 && q < 1 ? h + '/salto' : run, X + 10 + k * .4, y0 + arco(q, 18)); if (k > 34 && k < 74) tasto('a', X + 63 - tastoW('a'), Y + 3); }
  else if (tipo === 'doppio') { suolo(); const q = clamp((k - 20) / 30, 0, 1), z = clamp((k - 50) / 40, 0, 1); let y = arco(q, 16); if (k > 38) y = -14 + arco(z, 6) + (z > .5 ? (z - .5) * 28 : 0); sprBody(k > 38 && k < 80 ? h + '/gira' : k > 20 && k < 92 ? h + '/salto' : run, X + 12 + k * .34, y0 + Math.min(0, y)); if ((k > 16 && k < 28) || (k > 36 && k < 50)) tasto('a', X + 63 - tastoW('a'), Y + 3); }
  else if (tipo === 'testata') { suolo(); const q = clamp((k - 24) / 36, 0, 1), u = k > 42; sprBody(q > 0 && q < 1 ? h + '/salto' : h + '/fermo0', X + 32, y0 + arco(q, 10)); spr(u ? 'libro2' : 'libro' + ((t >> 3) & 1), X + 20, Y + 1 - (k > 40 && k < 46 ? 3 : 0)); if (u) { const z = (k - 42) / 40; if (z < 1) spr('icone/fiorino', X + 32 + z * 20, Y + 2 + arco(z, 10) + z * 26); } }
  else if (tipo === 'abbassa') { suolo(); for (let i = 20; i < 64; i += 16) { sprPart(d.biome + '_fill', 0, 0, Math.min(16, 64 - i), 21, X + i, Y); rect(X + i, Y + 20, Math.min(16, 64 - i), 1, 'k'); } sprBody(k < 20 ? h + '/fermo0' : h + '/striscia' + ((t >> 3) & 1), X + 8 + Math.max(0, k - 20) * .5, y0); if (k > 12) tasto('giu', X + 2, Y + 3); if (k > 24) tasto('dx', X + 14, Y + 3); }
  else if (tipo === 'ronda') { suolo(); sprFeet('nemici/metronotte' + ((t >> 4) & 1), X + 54, y0, false); for (let i = 0; i < 40; i += 3) for (let j = -Math.floor(i * .3) - 2; j <= i * .3 + 2; j += 3) if ((i / 3 + Math.round(j / 3)) & 1) rect(X + 40 - i, Y + 27 + j, 2, 2, 'y'); sprBody(h + '/striscia' + ((t >> 3) & 1), X + 4 + k * .3, y0); tasto('giu', X + 2, Y + 3); }
  else if (tipo === 'attacco') { suolo(); sprBody(k % 60 < 12 ? h + '/lancia' : h + '/fermo0', X + 14, y0); const z = k % 60; if (z > 4) { if (B) { const p = z < 30 ? z : 60 - z; spr('aureola0', X + 18 + p * 1.1, Y + 22); } else for (let i = 0; i < 3; i++) if (z > 6 + i * 6) { const x = 24 + (z - i * 6) * 1.4; if (x < 56) text('NEL'[i], X + x, Y + 22, 'y', 'k'); } } if (z < 14) tasto('b', X + 2, Y + 3); }
  else if (tipo === 'potere') { suolo(); const r = k - 40; for (let i = 0; i < 3; i++) if (k < 40) spr('icone/rima', X + 30 + i * 11 - 4, Y + 2 + ((k >> 3) + i) % 2); sprBody(k > 40 && k < 80 ? h + (B ? '/elettrica' : '/lancia') : h + '/fermo0', X + 16, y0); if (r > 0 && r < 36) { if (B) for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, x = 16 + Math.cos(a) * r, y = 28 + Math.sin(a) * r; if (x > 0 && x < 62 && y > 0 && y < 44) rect(X + x, Y + y, 2, 2, i & 1 ? 'y' : 'r'); } else spr('onda0', X + 24 + r, Y + 20); } if (r < 10) spr('crepa', X + 47, y0 - 17); if (k > 34 && k < 52) tasto('d', X + 2, Y + 3); }
  else if (tipo === 'cambio') { suolo(); const s = k < 50, five = k > 50 && k < 72; if (five) spr('scena/cinque', X + 10, y0 - 32); else { sprBody((s ? 'virgilio' : 'dante') + '/fermo0', X + 16, y0); sprBody((s ? 'dante' : 'virgilio') + '/fermo0', X + 44, y0); } if (k > 44 && k < 72) tasto('c', X + 26, Y + 1); }
  else if (tipo === 'ponte') { suolo(0, 16); suolo(48, 64); if ((t >> 3) & 1 || k > 20) { rect(X + 16, y0, 32, 1, 'w'); rect(X + 16, y0 + 1, 32, 3, (t >> 3) & 1 ? 'c' : 'y'); } sprBody('virgilio/corsa' + ((t >> 3) & 1), X + 6 + k * .42, y0); }
  else if (tipo === 'plana') { rect(X + 14, Y + 44, 40, 8, 'k'); for (let i = 14; i < 50; i += 14) sprPart('spine0', 0, 6, 14, 8, X + i, Y + 44); suolo(0, 14); suolo(52, 64); const q = clamp((k - 14) / 86, 0, 1); sprBody(q > .12 && q < 1 ? 'virgilio/plana' : 'virgilio/fermo0', X + 8 + q * 48, y0 - (q < .15 ? q * 60 : 9 * (1 - q) / .85)); if (q > 0 && q < 1) tasto('a', X + 2, Y + 3); }
  else if (tipo === 'lume') { suolo(); const z = k % 60; sprBody(z < 14 ? 'virgilio/lanterna' : 'virgilio/fermo0', X + 18, y0); if (z < 12) for (let i = 0; i < 8; i++) { const a = -1.4 + i * .26; rect(X + 22 + Math.cos(a) * 18, Y + 26 + Math.sin(a) * 18, 3, 3, i & 1 ? 'y' : 'o'); } if (z > 14 || z < 4) spr('forca', X + 60 - ((z + 46) % 60) * .5, Y + 20); if (z < 16) tasto('b', X + 2, Y + 3); }
  else if (tipo === 'obolo') { suolo(); spr('icone/fiorino', X + 8, Y + 4 + ((t >> 4) & 1)); const o = k > 60; rect(X + 40, Y + 4, 14, o ? 6 : 41, 'k'); for (let i = 0; i < 2; i++) rect(X + 42 + i * 6, Y + 4, 3, o ? 5 : 40, 'y'); sprBody(run, X + 4 + k * .4, y0); if (k > 20 && k < 60) spr('icone/fiorino', X + 4 + k * .4 - 8, Y + 0); }
  // cornice
  rect(X - 1, Y - 1, 66, 1, 'k'); rect(X - 1, Y + 52, 66, 1, 'k'); rect(X - 1, Y - 1, 1, 54, 'k'); rect(X + 64, Y - 1, 1, 54, 'k');
}
export function drawGuida(info, t, gm, sotto) {
  const hh = Math.max(60, ricco(info[1], 0, 0, 220, 'w', true) + 24), y = sotto ? H - hh - 2 : 20; panel(4, y, W - 8, hh, 'y', 'n');
  // La scenetta si disegna in un angolo pulito e poi si ritaglia nel riquadro.
  g.save(); g.beginPath(); g.rect(10, y + ((hh - 52) >> 1), 64, 52); g.clip(); scenetta(info[0], 10, y + ((hh - 52) >> 1), t, gm); g.restore();
  text(gm.def.guidaChi, 82, y + 6, 'y'); ricco(info[1], 82, y + 19, 224);
}

// ---------- facce a fumetto ----------
export class Faccia {
  constructor(who, e, s, prio) { this.who = who; this.f = 'ritratti/' + who + e; this.s = s; this.l = wrap(s, 24); this.n = this.l.join('').length; this.t = 0; this.prio = prio; this.dur = 110 + this.n * 1.6; }
  step() { this.t++; if (this.t === 4) sfx('faccia'); if (this.t < this.n * .7 && this.t % 6 === 0) sfx(this.who === 'bea' ? 'voce2' : this.who === 'dante' ? 'voce1' : 'voce3'); return this.t < this.dur; }
  draw() {
    const t = this.t, inn = t < 8 ? (8 - t) * (8 - t) * 3 : t > this.dur - 8 ? (t - this.dur + 8) ** 2 * 3 : 0, X = 4 - inn, Y = 21, j = t < 26 ? ((t >> 2) & 1 ? 1 : -1) : 0;
    const bg = this.who === 'bea' ? 'p' : this.who === 'dante' ? 'o' : 'c'; rect(X, Y, 38, 38, 'k'); rect(X + 1, Y + 1, 36, 36, 'w'); rect(X + 2, Y + 2, 34, 34, bg);
    for (let i = 0; i < 34; i += 4) rect(X + 2 + i, Y + 2 + ((i * 3 + (t >> 2) * 4) % 34), 3, 1, 'w'); spr(this.f, X + 3, Y + 4 + j);
    if (t < 9) return; const w = Math.max(...this.l.map(s => s.length)) * 8 + 12, h = this.l.length * 10 + 9, bx = X + 46, by = Y + 3 + (this.l.length < 3 ? 4 : 0);
    rect(bx, by + 1, w, h - 2, 'k'); rect(bx + 2, by - 1, w - 4, h + 2, 'k'); rect(bx + 1, by + 1, w - 2, h - 2, 'w'); rect(bx + 3, by, w - 6, h, 'w');
    for (let i = 0; i < 6; i++) { rect(bx - 6 + i, by + 9 - (i >> 1), 2, 2 + i, 'k'); if (i > 1) rect(bx - 5 + i, by + 10 - (i >> 1), 3, i, 'w'); }
    let k = Math.floor((t - 9) * 1.1); this.l.forEach((s, i) => { text(s.slice(0, Math.max(0, k)), bx + 6, by + 5 + i * 10, 'k'); k -= s.length; });
  }
}

// ---------- trofeo conquistato ----------
export const avvisi = [];
let ferme9 = false; // durante una mossa speciale o un finale i trofei aspettano: prima coprivano il titolo (0.1.22)
export function stepAvvisi(aspetta) { const a = avvisi[0]; ferme9 = !!aspetta; if (!a || aspetta) return; if (a.t === 0) sfx('trofeo'); if (++a.t > 190) avvisi.shift(); }
function drawInAlto24(a, x, w, alto) { const y = alto - (a.t < 10 ? (10 - a.t) * 4 : a.t > 180 ? (a.t - 180) * 4 : 0); panel(x, y, w, 26, 'y', 'n'); spr(a.i, x + 6, y + 5); text(a.sopra || 'TROFEO!', x + 28, y + 5, 'y'); text(a.n, x + 28, y + 15, 'w'); }
export function drawAvvisi(su, alto) {
  const a = avvisi[0]; if (!a || ferme9) return; const w = Math.max(a.n.length * 8, 72) + 36, x = (W - w) >> 1, y = H - (su ? 50 : 30) + (a.t < 10 ? (10 - a.t) * 4 : a.t > 180 ? (a.t - 180) * 4 : 0); if (alto !== undefined) { drawInAlto24(a, x, w, alto); return; }
  panel(x, y, w, 26, 'y', 'n'); spr(a.i, x + 6, y + 5); text(a.sopra || 'TROFEO!', x + 28, y + 5, 'y'); text(a.n, x + 28, y + 15, 'w');
}
