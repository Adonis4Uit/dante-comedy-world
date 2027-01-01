// Abilità che si imparano scendendo (0.1.16): il super salto, diverso per ognuno, e il volo a libro aperto di Dante.
import { W, save, hit, pad, rect, spr, sprBody, rnd, clamp, g, superG } from './core.js';
import { sfx } from './audio.js';
import { ono } from './ospiti.js';
import { alone } from './supera.js';
import { tasto } from './quadri.js';

// Quando si imparano: dopo l'Acheronte il super salto, dopo il Limbo (glielo presta Omero) il libro aperto.
const DA = { supersalto: 3, libroaperto: 4 };
export const sa9 = k => (save.level | 0) >= DA[k];
const CARICA = 34;
// Giù e fermi: ci si carica. Poi A, e si parte.
export function superSalto(p, gm, giu) {
  p.alto9 = 0;  if (!sa9('supersalto') || p.angel > 0 || p.volo) { p.molla9 = 0; return; }
  if (giu && p.ground && p.low && Math.abs(p.vx) < .35 && !p.onThin()) { p.molla9 = Math.min(70, (p.molla9 | 0) + 1); if (p.molla9 === CARICA) { sfx('plin'); } }
  else if (p.molla9 > 0) p.molla9 = p.ground ? p.molla9 - 5 : 0;
  if (!(p.molla9 >= CARICA) || !hit.a || !p.canStand()) return;
  hit.a = false; p.buf = 0; p.molla9 = 0; p.setLow(false); p.ground = false; p.coyote = 0; p.idle = 0; p.jumps = 0; p.bounced = true; p.alto9 = 1; const wd = gm.wd, n = save.stat.supersalti = (save.stat.supersalti | 0) + 1; if (n >= 20) gm.trofeo('molla');
  for (let i = 0; i < 6; i++) wd.part(p.cx + rnd(16) - 8, p.feet, rnd(3) - 1.5, -rnd(1), 18, { f: 'fumo' });
  if (p.who === 'bea') { p.vy = -6.7; p.spin = 34; wd.shake = 9; sfx('riff'); ono(gm, p.cx, p.feet, 'boss'); for (const d of [-1, 1]) wd.shots.push({ kind: 'onda', x: p.cx + d * 8 - 5, y: p.feet - 14, w: 10, h: 10, vx: d * 3.2, vy: 0, life: 26, dmg: 3, pierce: true, from: 'p', hits: new Map() }); gm.pop(p.cx, p.y - 14, 'SALTO DAL PALCO!', 'p'); }
  else if (p.who === 'virgilio') { p.toga9 = 72; p.vy = -2; sfx('plana'); gm.pop(p.cx, p.y - 14, 'PERMESSO, SALGO.', 'c'); }
  else { p.vy = -7.2; p.giro9 = 44; sfx('molla'); gm.pop(p.cx, p.y - 14, 'BOIOIOING!', 'y'); }
}
// La toga gonfia porta su piano piano, e in cima si plana.
export function salita9(p) { if (p.giro9 > 0) p.giro9--; if (!(p.toga9 > 0)) return; if (p.head || p.hurtT > 0 || p.dead) { p.toga9 = 0; return; } p.toga9--; p.vy = -2; }
export const planaLibro = p => p.who === 'dante' && sa9('libroaperto');
// Sotto i piedi mentre si carica, e il libro sopra la testa.
export function drawAbilita(p, X, Y) {
  const m = p.molla9 | 0; if (m > 6) { const k = clamp(m / CARICA, 0, 1), t = p.anim, c = p.who === 'bea' ? 'p' : p.who === 'dante' ? 'y' : 'c'; if (superG()) alone(X, Y - 6, 16 + 14 * k, { p: '#ff60c0', y: '#ffd040', c: '#80e0ff' }[c], .25 + .4 * k); for (let i = 0; i < 6; i++) { const a = i * 1.05 + t * .16; rect(X + Math.cos(a) * (18 - 8 * k), Y - 3 + Math.sin(a) * 4 - k * 4 * ((t + i * 3) % 6) / 3, 2, 2, m >= CARICA && (t >> 2) & 1 ? 'w' : c); } if (m >= CARICA) for (let i = 0; i < 4; i++) rect(X - 3 + i, Y - 36 - ((t >> 2) & 3) + 3 - i, 8 - i * 2, 1, 'y'); }
  if (p.gliding && p.who === 'dante' && !(p.gallina > 0)) { const o = Math.sin(p.anim * .18), f = ['libro0', 'libro2'][1]; g.save(); g.translate(X - 1, Y - 43 + o * 1.2); g.rotate(o * .06); g.scale(1.5, 1.35); spr(f, -10, -6); g.restore(); rect(X - 5, Y - 33, 1, 7, 'k'); rect(X + 6, Y - 33, 1, 7, 'k'); }
}
// Le due schede che lo spiegano, la prima volta.
export const DIS9 = {
  supersalto: (x, y, t) => { rect(x, y, 64, 52, '#203868'); rect(x, y + 46, 64, 6, 'B'); const k = t % 130; if (k < 60) { sprBody('dante/abbassa', x + 30, y + 46); for (let i = 0; i < 5; i++) rect(x + 18 + i * 6, y + 40 - ((k + i * 5) % 12), 2, 2, k > 40 ? 'w' : 'y'); } else { const q = (k - 60) / 70; sprBody('dante/salto', x + 30, y + 46 - Math.sin(q * Math.PI) * 26); } if (k > 40 && k < 62) spr('icone/esclamativo', x + 44, y + 12); },
  scatto26: (x, y, t) => { rect(x, y, 64, 52, '#203868'); rect(x, y + 46, 64, 6, 'B'); const k = t % 120, w = ['dante', 'bea', 'virgilio'][Math.floor(t / 120) % 3], c = { dante: 'o', bea: 'p', virgilio: 'c' }[w]; g.save(); g.beginPath(); g.rect(x, y, 64, 52); g.clip(); if (k < 44) { sprBody(w + '/fermo0', x + 14, y + 46); for (const q of [10, 26]) if (k >= q && k < q + 9) rect(x + 30, y + 8, 14, 9, c); tasto('dx', x + 30, y + 7); } else { const X = x + 14 + (k - 44) * 1.1; for (let i = 3; i > 0; i--) { g.globalAlpha = .16 * (4 - i); sprBody(w + '/corsa1', X - i * 8, y + 46); } g.globalAlpha = 1; sprBody(w + '/corsa' + ((k >> 2) & 1), X, y + 46); for (let i = 0; i < 4; i++) rect(x + 2 + i * 9, y + 14 + i * 7, 12, 1, c); } g.restore(); },
  libroaperto: (x, y, t) => { rect(x, y, 64, 52, '#402868'); const q = (t % 150) / 150, X = x + 10 + q * 44, Y = y + 26 + q * 18; sprBody('dante/salto', X, Y + 6); g.save(); g.translate(X, Y - 26); g.scale(1.1, 1.1); spr('libro2', -10, -4); g.restore(); },
};
export const TESTI9 = {
  supersalto: ['HAI IMPARATO IL SUPER SALTO!', 'FERMO, TIENI {giu} FINCHÉ BRILLI, POI {salto}. DANTE RIMBALZA SUL NASO, VIRGILIO GONFIA LA TOGA, BEATRICE SALTA DAL PALCO.'],
  scatto26: ['SI PUÒ SCATTARE!', 'DUE COLPETTI NELLA STESSA DIREZIONE: SCATTI, E CHI È DAVANTI VOLA. TIENI PREMUTO E CORRI FINCHÉ HAI FIATO. VIRGILIO PRIMA PROTESTA.'],
  libroaperto: ['DANTE SA PLANARE!', 'OMERO TI PRESTA UN TRUCCO: IN ARIA TIENI {a} E LA COMMEDIA SI APRE COME UN PARACADUTE. RILEGATA BENE.'],
};
// Tesori alti: ci si arriva solo così. Due per tappa, in posti sempre uguali.
export function tesoriAlti(gm) {
  const wd = gm.wd, d = gm.def; if (!gm.tappa || !sa9('supersalto') || gm.arena || d.extra || d.sale9 || d.treno || wd.h > 12) return; let messi = 0; const seme = gm.i * 37 + gm.tappa * 91;
  for (let q = 0; q < wd.w && messi < 2; q++) { const tx = 14 + (seme + q * 53) % (wd.w - 30); if (messi && Math.abs(tx - gm.alti9[0]) < 40) continue; let suolo = -1; for (let y = 3; y < wd.h; y++) if (wd.isSolid(tx, y)) { suolo = y; break; } if (suolo < 9) continue; let ok = true; for (let x = tx - 3; x <= tx + 3 && ok; x++) for (let y = 1; y < suolo; y++) if (wd.at(x, y) !== '.') { ok = false; break; } if (!ok || !wd.isSolid(tx - 1, suolo) || !wd.isSolid(tx + 1, suolo) || wd.spawns.some(s => Math.abs(s.x - tx * 16) < 60 && s.y < suolo * 16 - 10 || s.c === '!' && Math.abs(s.x - tx * 16) < 400)) continue;
    [[-1, '$'], [0, 'o'], [1, '$']].forEach(([a, c]) => wd.spawns.push({ c, x: (tx + a) * 16 + 8, y: 4 * 16, tx: tx + a, ty: 3 })); (gm.alti9 = gm.alti9 || []).push(tx); messi++; }
}
export function vedeTesoro(gm) { return (gm.alti9 || []).some(tx => Math.abs(tx * 16 + 8 - gm.p.cx) < 26 && gm.wd.spawns.some(s => s.ty === 3 && Math.abs(s.tx - tx) < 2 && !s.dead)); }
