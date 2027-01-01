// Quello che ci si lascia dietro correndo a super velocità (0.1.26): parole per Dante, fiamme e note per Beatrice, dignità per Virgilio.
import { g, rnd, hit, pad, rect, spr, sprBody, superG, clamp } from './core.js';
import { sfx } from './audio.js';
import { disegnaMuro26, cappuccio26, disegnaGag26, fuoco26, ombraPersa26 } from './scatto_gag.js';

const LETTERE26 = 'AAAAHPERMESSO', rosa = ['p', 'y', 'w'];
export function spruzzi26(p, gm, t) {
  const wd = gm.wd, d = p.face, X = p.cx - d * 8; if (p.ground && t % 5 === 0) wd.part(X, p.feet, -d * .6, -.3 - rnd(.3), 16, { f: 'fumo' }); if (p.ground && t % 11 === 0) sfx('passo26');
  if (p.who === 'dante') { if (t % 9 === 0) wd.part(X, p.y + 4 + rnd(8), -d * (1 + rnd(.6)), -.5 - rnd(.5), 30, { ch: LETTERE26[(t / 9 | 0) % LETTERE26.length], c: 'y' }); }
  else if (p.who === 'bea') { if (t % 2 === 0) wd.part(X, p.feet - 2 - rnd(4), -d * (.4 + rnd(.8)), -.5 - rnd(.7), 18, { c: rosa[(t >> 1) % 3], s: 3 }); if (t % 14 === 0) wd.part(X, p.y + 6, -d * .9, -.9, 32, { f: 'nota' }); fuoco26(p, gm); ombraPersa26(p, gm); }
  else if (t % 20 === 0) wd.part(X, p.y + 2, -d * .8, -.5, 30, { ch: (t / 20 | 0) % 2 ? '…' : '!', c: 'w' });
}

// ---------- le frenate: ognuno a modo suo ----------
// Dante: punta i piedi, non basta, e qualche volta finisce col naso piantato per terra. Beatrice: scivola di lato, accordo, l'aureola la supera e torna a posto.
// Virgilio: non frena. Smette di muovere le gambe e continua, con dignità. Un salto interrompe sempre tutto.
const DUR26 = { muro: 64, sviene: 86, scivola: 46, naso: 92, aura: 44, dignita: 62 };
export function iniziaFrenata26(p, gm) {
  const n = gm.nfren26 = (gm.nfren26 | 0) + 1, tipo = p.who === 'bea' ? 'aura' : p.who === 'virgilio' ? 'dignita' : n % 2 ? 'naso' : 'scivola'; p.fren26 = { t: 0, tipo, d: p.face, x0: p.cx, v: Math.abs(p.vx) }; sfx(tipo === 'aura' ? 'riff' : 'frena26'); gm.comment(tipo === 'naso' ? 'naso26' : 'frena26');
}
export function passoFrenata26(p, gm) {
  const F = p.fren26, wd = gm.wd, t = ++F.t, d = F.d; if (hit.a || !p.ground && t > 2 || p.dead || p.hurtT > 0 || t > DUR26[F.tipo] || p.low || (F.tipo === 'scivola' || F.tipo === 'aura' || F.tipo === 'dignita') && t > 12 && (d > 0 ? pad.left : pad.right)) { finisci26(p, gm); return null; }
  if (F.tipo === 'sviene' && t < 50) F.urta = 1; const k = t / ({ dignita: 58, sviene: 54 }[F.tipo] || 26); p.face = d; p.vx = d * F.v * Math.max(0, 1 - k) * (F.tipo === 'naso' && t > 30 ? 0 : 1); p.idle = 0; const corre = Math.abs(p.vx) > .5;
  if (corre && t % 2 === 0) wd.part(p.cx + d * 9, p.feet - 1, d * (.3 + rnd(.8)), -.5 - rnd(.9), 16, { c: F.tipo === 'aura' ? (t & 2 ? 'p' : 'y') : (t & 2 ? 'l' : 'o'), s: 2, g: .08 }); if (corre && t % 6 === 0) wd.part(p.cx + d * 10, p.feet, d * .5, -.3, 18, { f: 'fumo' });
  if (F.tipo === 'sviene' && t % 24 === 0) wd.part(p.cx - d * 14, p.feet - 12, 0, -.5, 40, { ch: 'Z', c: 'c' }); if (F.tipo !== 'aura' && corre) { const L = gm.solchi26 || (gm.solchi26 = []); let q = F.solco; if (!q) { q = F.solco = { a: p.cx, b: p.cx, y: p.feet, t: 420, c: F.tipo === 'dignita' ? 'l' : 'k' }; L.push(q); if (L.length > 6) L.shift(); } q.a = Math.min(q.a, p.cx + d * 6); q.b = Math.max(q.b, p.cx + d * 6); }
  if (F.tipo === 'naso') { if (t === 24) sfx('verso'); if (t === 34) { wd.shake = Math.max(wd.shake, 9); sfx('tonfo26'); gm.pop(p.cx, p.y - 2, 'TOC!', 'o'); for (let i = 0; i < 9; i++) wd.part(p.cx, p.feet - 2, rnd(3) - 1.5, -1 - rnd(1.5), 26, { c: i & 1 ? 'o' : 'l', s: 3, g: .12 }); } if (t > 40 && t % 12 === 0) wd.part(p.cx + Math.sin(t) * 12, p.feet - 30, 0, -.3, 20, { f: 'scintilla' }); if (t === DUR26.naso - 10) { sfx('molla'); for (let i = 0; i < 6; i++) wd.part(p.cx, p.feet - 2, rnd(2.4) - 1.2, -1.4 - rnd(1), 22, { c: 'o', s: 3, g: .12 }); } }
  else if (F.tipo === 'aura') { if (t === 18) { wd.shake = Math.max(wd.shake, 5); sfx('aureola'); for (const q of [-1, 1]) wd.shots.push({ kind: 'onda', x: p.cx + q * 8 - 5, y: p.feet - 14, w: 10, h: 10, vx: q * 2.8, vy: 0, life: 18, dmg: 1, pierce: true, from: 'p', hits: new Map() }); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; wd.part(p.cx, p.cy, Math.cos(a) * 1.8, Math.sin(a) * 1.3, 22, { f: i & 1 ? 'nota' : 'scintilla' }); } } if (t === 38) { sfx('plin'); gm.pop(p.cx, p.y - 20, 'DING!', 'y'); } }
  else { if (t === 40) gm.pop(p.cx, p.y - 16, '…', 'w'); }
  return Math.max(.1, Math.abs(p.vx));
}
function finisci26(p, gm) { const F = p.fren26; p.fren26 = null; if (F.tipo === 'naso' && F.t > DUR26.naso) { p.vy = -1.9; p.ground = false; p.bounced = true; } }
// Disegna chi frena al posto della posa normale. Dà true se ci ha pensato lui.
export function disegnaFrenata26(p, X, Y, flip) {
  const F = p.fren26; if (!F) return false; const t = F.t, d = F.d; if (F.tipo === 'naso') {
    if (t < 20) { g.save(); g.transform(1, 0, d * .28, 1, -d * .28 * Y, 0); sprBody('dante/colpito', X, Y, flip); g.restore(); }
    else if (t < 34) { const k = (t - 20) / 14, h = Math.sin(k * Math.PI) * 14; g.save(); g.translate(X + d * 4 * k, Y - 15 - h); g.rotate(d * k * 2.9); sprBody('dante/cade', 0, 15, flip); g.restore(); }
    else if (t < DUR26.naso - 10) { const v = Math.exp(-(t - 34) * .07) * Math.sin(t * 1.9); g.save(); g.translate(X, Y); g.transform(1, 0, v * .5, 1, 0, 0); sprBody('dante/piantato', 0, 1, flip); g.restore(); }
    else { const k = (t - DUR26.naso + 10) / 10; g.save(); g.translate(X, Y - 15 - Math.sin(k * Math.PI) * 16); g.rotate(-d * (1 - k) * 2.9); sprBody('dante/colpito', 0, 15, flip); g.restore(); } return true; }
  if (F.tipo === 'muro') { disegnaMuro26(p, X, Y, flip); return true; }
  if (F.tipo === 'sviene') { const q = t < 8 ? t / 8 : 1; if (t < 8) { g.save(); g.translate(X, Y - 10 * q); g.rotate(d * q * 1.5); sprBody('dante/colpito', 0, 10 * q, flip); g.restore(); } else if (t < 74) sprBody('dante/svenuto', X, Y, !flip); else sprBody('dante/abbassa', X, Y, flip); return true; }
  if (F.tipo === 'scivola') { const q = d * .3 * Math.max(0, 1 - t / 26); g.save(); g.transform(1, 0, q, 1, -q * Y, 0); sprBody('dante/' + (t < 22 ? 'colpito' : 'fermo1'), X, Y, flip); g.restore(); cappuccio26(t, d, X, Y, flip); return true; }
  if (F.tipo === 'dignita') { sprBody('virgilio/' + (t > 40 ? 'clessidra' : 'fermo0'), X, Y, flip); return true; }
  // Beatrice, di traverso, con l'aureola che le passa davanti e torna.
  const q = d * .26 * Math.max(0, 1 - t / 26); g.save(); g.transform(1, 0, q, 1, -q * Y, 0); sprBody('bea/' + (t < 26 ? 'piega' : t < 40 ? 'vittoria' : 'fermo0'), X, Y, flip); g.restore(); const r = clamp((t - 6) / 32, 0, 1), ox = d * Math.sin(r * Math.PI) * 54, oy = -Math.sin(r * Math.PI * 2) * 8; if (t < 38) { const ax = X + ox, ay = Y - 36 + oy; g.globalAlpha = .9; if (superG()) { g.strokeStyle = '#ffd84a'; g.lineWidth = 2.2; g.beginPath(); g.ellipse(ax, ay, 8, 2.6, 0, 0, 7); g.stroke(); } else { rect(ax - 6, ay - 2, 12, 1, 'y'); rect(ax - 6, ay + 2, 12, 1, 'y'); rect(ax - 8, ay - 1, 2, 3, 'y'); rect(ax + 6, ay - 1, 2, 3, 'y'); } g.globalAlpha = 1; }
  if (t > 16 && t < 34) { const R = (t - 16) * 4; g.save(); g.globalAlpha = 1 - (t - 16) / 18; g.strokeStyle = '#ff62c4'; g.lineWidth = 3; g.beginPath(); g.ellipse(X, Y - 2, R, R * .22, 0, 0, 7); g.stroke(); g.strokeStyle = '#ffe070'; g.lineWidth = 1; g.beginPath(); g.ellipse(X, Y - 2, R * .82, R * .18, 0, 0, 7); g.stroke(); g.restore(); } return true;
}
export function solchi26(gm, cx, cy) { disegnaGag26(gm, cx, cy); const L = gm.solchi26; if (!L || !L.length) return; for (const q of L) { q.t--; g.globalAlpha = Math.min(.6, q.t / 90); rect(q.a - cx, q.y - cy + 1, q.b - q.a + 1, 1, q.c); rect(q.a - cx + 2, q.y - cy + 3, Math.max(0, q.b - q.a - 4), 1, q.c); } g.globalAlpha = 1; if (L[0].t <= 0) L.shift(); }
