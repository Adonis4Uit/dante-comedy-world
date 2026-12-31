// Mirare e caricare (0.1.15): si colpisce anche in alto, in basso mentre si salta e, con la leva o il disco, in diagonale. Tenendo premuto il colpo si carica.
import { g, pad, hit, save, rect, text, clamp, rnd, hasFrame, AL9 } from './core.js';
import { sfx, nota } from './audio.js';
import { app } from './scenes.js';
import { padOra } from './pad.js';
import { notaRiff } from './liuteria.js';
import { capoNuovo } from './pacchi.js';

// Con la croce si mira dritto; con la leva, il disco, la tastiera e il gamepad anche in diagonale.
const tonda = () => !app.tocco || ['leva', 'pomello', 'disco'].includes(padOra().s[0]);
export function mira(p) { const lato = pad.left || pad.right, su = pad.up && !p.scala, giu = pad.down && !p.ground && !p.low; if (su) return lato && tonda() ? [p.face * .72, -.72] : [0, -1]; if (giu) return lato && tonda() ? [p.face * .72, .72] : [0, 1]; return [p.face, 0]; }
// Punto da cui parte il colpo e velocità, in quella direzione.
export const bocca = (p, m, d, w, h) => m[1] ? { x: p.cx + m[0] * d - w / 2, y: p.cy - 2 + m[1] * (d + 6) - h / 2 } : null;
// Le armi comprate nascono dritte: qui si girano verso dove si mira.
export function gira9(p, wd, n0) {
  const m = mira(p); if (!m[1]) return; const a = Math.atan2(m[1], m[0]) - Math.atan2(0, p.face), C = Math.cos(a), S = Math.sin(a); for (const s of wd.shots.slice(n0)) { if (s.from !== 'p' || s.kind === 'gancio' || s.kind === 'virgola' || s.kind === 'giro' || s.g && s.kind !== 'eneide' || Math.abs(s.vx) < 1) continue; const x = s.x + s.w / 2 - p.cx, y = s.y + s.h / 2 - p.cy, vx = s.vx, vy = s.vy; s.x = p.cx + x * C - y * S - s.w / 2; s.y = p.cy + x * S + y * C - s.h / 2; s.vx = vx * C - vy * S; s.vy = vx * S + vy * C; if (s.kind === 'eneide') { s.vx = m[0] * 2; s.vy = m[1] < 0 ? -4.6 : 2; } }
  p.suT = m[1] < 0 ? 12 : 0;
}
const PAROLE9 = ['SELVA', 'STELLE', 'FUOCO', 'INFERNO', 'AMOR', 'VIRTUTE', 'BASTA', 'TERZINA'], PIENA = 46;
// Carica del colpo: comincia tenendo premuto, si sente quando è piena, parte quando si lascia.
export function carica9(p, gm, arma) {
  if (arma || p.angel || p.low || p.dead || p.gallina > 0) { p.carB = 0; return; } if (pad.b && !hit.b) { p.carB = Math.min(PIENA + 20, (p.carB | 0) + 1); if (p.carB === 14) sfx('luce'); if (p.carB === PIENA) { sfx('terzina'); save.lette = save.lette || {}; save.lette.carica = 1; save.lette['carica_' + p.who] = 1; } return; }
  const v = p.carB | 0; p.carB = 0; if (v < PIENA || p.who === 'bea' && p.haloOut) return; const m = mira(p), wd = gm.wd; gm.colpi++; p.idle = 0; p.suT = m[1] < 0 ? 16 : 0; wd.shake = Math.max(wd.shake, 6); gm.stat('caricati');
  if (p.who === 'dante') { const s = PAROLE9[Math.floor(rnd(PAROLE9.length))], w = s.length * 8 + 4, q = bocca(p, m, 14, w, 12) || { x: p.cx + p.face * 10 - (p.face > 0 ? 0 : w), y: p.y + 7 }; p.throwT = 18; sfx('aureola'); wd.shots.push({ kind: 'parola', s, x: q.x, y: q.y, w, h: 12, vx: m[0] * 4.4, vy: m[1] * 4.4, life: 54, dmg: 3, pierce: true, from: 'p', hits: new Map(), art: parola }); gm.pop(p.cx, p.y - 14, 'PAROLA INTERA!', 'y'); }
  else if (p.who === 'bea') { p.haloOut = true; p.throwT = 18; notaRiff(p.letter++); nota(4, true); const q = bocca(p, m, 12, 26, 18) || { x: p.cx + p.face * 10 - 13, y: p.y + 4 }; wd.shots.push({ kind: 'aureola', grande: 1, x: q.x, y: q.y, w: 26, h: 18, vx: m[0] * 5.6, vy: m[1] * 5.6, life: 220, back: 0, dmg: 3, pierce: true, from: 'p', hits: new Map() }); }
  else { p.throwT = 22; sfx('scudo'); gm.flash = Math.max(gm.flash | 0, 3); wd.shots.push({ kind: 'fascio', m, x: 0, y: 0, w: 10, h: 10, vx: 0, vy: 0, life: 18, dmg: 3, pierce: true, from: 'p', hits: new Map(), passo: fascio, art: disegnaFascio }); gm.pop(p.cx, p.y - 14, 'LUCE PIENA!', 'c'); }
}
function parola(s, X, Y, t) { const c = (t >> 2) & 1 ? 'y' : 'w'; rect(X - 1, Y - 1, s.w + 2, s.h + 2, 'k'); rect(X, Y, s.w, s.h, '#881400'); rect(X, Y, s.w, 1, 'y'); rect(X, Y + s.h - 1, s.w, 1, 'o'); text(s.s, X + 2, Y + 2, c); }
function fascio(s, gm) { const p = gm.p, [a, b] = s.m, L = Math.min(104, s.t * 16); const x0 = p.cx + a * 8, y0 = p.cy - 4 + b * 10, x1 = x0 + a * L, y1 = y0 + b * L, r = 11; s.x = Math.min(x0, x1) - (a ? 0 : r); s.y = Math.min(y0, y1) - (b ? 0 : r); s.w = Math.max(8, Math.abs(x1 - x0) + (a ? 0 : r * 2)); s.h = Math.max(8, Math.abs(y1 - y0) + (b ? 0 : r * 2)); s.L = [x0, y0, L]; gm.wd.reveal = Math.max(gm.wd.reveal | 0, 60); }
function disegnaFascio(s, X, Y) { if (!s.L) return; const ox = s.x - X, oy = s.y - Y, [x0, y0, L] = s.L, [a, b] = s.m, k = Math.min(1, s.life / 8); g.save(); g.globalCompositeOperation = 'lighter'; for (const [r, c, al] of [[15, '#f8b030', .25], [10, '#ffe070', .4], [4, '#ffffff', .8]]) { g.globalAlpha = al * k; g.fillStyle = c; g.beginPath(); g.moveTo(x0 - ox - b * 3, y0 - oy + a * 3); g.lineTo(x0 - ox + a * L - b * r, y0 - oy + b * L + a * r); g.lineTo(x0 - ox + a * L + b * r, y0 - oy + b * L - a * r); g.lineTo(x0 - ox + b * 3, y0 - oy - a * 3); g.fill(); } g.restore(); }
// Segni attorno a chi carica: puntini che si raccolgono, poi un anello che gira.
export function segnoCarica(p, X, Y) {
  const v = p.carB | 0; if (v < 14) return; const k = clamp((v - 14) / (PIENA - 14), 0, 1), c = p.who === 'bea' ? ['y', 'p'] : p.who === 'dante' ? ['o', 'y'] : ['c', 'w'], n = 8, y = Y - 16, pieno = v >= PIENA; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + p.anim * (pieno ? .16 : .07), r = pieno ? 19 + Math.sin(p.anim * .4) * 1.5 : 30 - k * 12; rect(X + Math.cos(a) * r - 1, y + Math.sin(a) * r - 1, pieno ? 3 : 2, pieno ? 3 : 2, c[(i + (p.anim >> 2)) & 1]); }
  if ((save.stat.caricati | 0) < 5) text(pieno ? 'LASCIA!' : 'TIENI…', X - (pieno ? 28 : 24), Y - 57, pieno && (p.anim >> 2) & 1 ? 'y' : 'w', 'k'); rect(X - 11, Y - 46, 22, 4, 'k'); rect(X - 10, Y - 45, 20 * k, 2, pieno && (p.anim >> 2) & 1 ? 'w' : c[0]);
}

// Chi mira in alto alza la testa e il braccio, di corsa o da fermo; in salto verso il basso si piega e guarda giù (0.1.18). Vale anche mentre si carica. Con una testa o un cappello dell'officina restano le pose di prima, dove il cappello sta al suo posto.
export function posaMira(p) {
  const tira = p.throwT > 4, m = tira ? p.m18 : (p.carB | 0) > 14 ? mira(p) : null; if (!m || !m[1]) return ''; const w = p.who + '/'; if (!hasFrame(w + 'mirasu0') || capoNuovo(p.who) || AL9[w + 'fermo0'] && !AL9[w + 'mirasu0']) return tira ? w + (m[1] < 0 ? 'guarda' : 'lancia') : '';
  if (m[1] > 0) return w + 'miragiu'; const corre = p.ground && Math.abs(p.vx) > .6; if (m[0] || corre) return w + 'miradiag' + (corre ? Math.floor(p.x / 11) & 1 : tira && p.throwT < 10 ? 1 : 0); return w + 'mirasu' + (tira && p.throwT < 10 ? 1 : 0);
}
