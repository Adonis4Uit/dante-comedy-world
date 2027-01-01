// Le altre trovate della corsa (0.1.26), scelte da Adonis: svenimento in corsa, faccia nel muro, compagno a bandiera, ombra rimasta indietro, strisce di fuoco, taxi di Virgilio, autovelox dell'Inferno.
import { g, rnd, save, rect, text, spr, sprBody, sprFeet, clamp, superG, overlap, hit, W } from './core.js';
import { sfx } from './audio.js';
import { alone } from './supera.js';

// ---------- 6. le strisce di fuoco di Beatrice: bruciano per un attimo, anche i nemici ----------
export function fuoco26(p, gm) { const L = gm.fuochi26 || (gm.fuochi26 = []), u = L[L.length - 1]; if (!p.ground || u && Math.abs(u.x - p.cx) < 7) return; L.push({ x: p.cx - p.face * 8, y: p.feet, t: 64, f: (rnd(6) | 0) }); if (L.length > 30) L.shift(); }
function passoFuochi(gm) { const L = gm.fuochi26; if (!L || !L.length) return; for (const q of L) q.t--; gm.fuochi26 = L.filter(q => q.t > 0); if (gm.t % 6) return; for (const e of gm.wd.ents) { if (!e.enemy || e.gone || e.boss || (e.ult26 | 0) > gm.t || !e.hurt) continue; for (const q of gm.fuochi26) if (q.x > e.x - 4 && q.x < e.x + e.w + 4 && q.y > e.y && q.y - 12 < e.y + e.h) { e.ult26 = gm.t + 40; e.hurt(1, Math.sign(e.x - q.x) || 1, gm, 'corsa'); break; } } }
// ---------- 7. l'ombra di Beatrice che resta indietro ----------
export function ombraPersa26(p, gm) { const H = gm.storia26 || (gm.storia26 = []); H.push([p.cx, p.feet, p.face, p.frame()]); if (H.length > 46) H.shift(); if (!gm.persa26 && p.corre26 > 130) { gm.persa26 = { t: 0, r: 46 }; gm.pop(H[0][0], H[0][1] - 44, 'EHI! ASPETTA!', 'd'); } }
function passoOmbra(gm) { const o = gm.persa26, H = gm.storia26; if (!o || !H || !H.length) return; o.t++; const p = gm.p; if (!(p.corre26 > 1)) { H.push([p.cx, p.feet, p.face, p.frame()]); o.r = Math.max(0, o.r - .7); if (H.length > 46) H.shift(); if (o.r <= 0 || p.who !== 'bea' || p.dead) { gm.persa26 = null; H.length = 0; if (p.who === 'bea') { sfx('plin'); gm.pop(p.cx, p.y - 14, 'UFF. ECCOMI.', 'd'); } } } }
// ---------- 12. faccia spiaccicata: la sagoma resta stampata nel muro ----------
export function muro26(p, gm, d) { p.corre26 = 0; p.sca26 = 0; p.fren26 = { t: 0, tipo: 'muro', d, v: 0 }; p.vx = 0; gm.wd.shake = Math.max(gm.wd.shake, 12); sfx('splat26'); gm.pop(p.cx, p.y - 12, p.who === 'virgilio' ? 'MURO. NOTEVOLE.' : 'SPLAT!', 'w'); gm.stat('splat'); gm.comment('splat26', 1); const L = gm.sagome26 || (gm.sagome26 = []); L.push({ x: d > 0 ? p.x + p.w : p.x, y: p.feet, d, w: p.who, t: 900 }); if (L.length > 5) L.shift(); for (let i = 0; i < 8; i++) gm.wd.part(d > 0 ? p.x + p.w : p.x, p.cy + rnd(20) - 10, -d * (.5 + rnd(1.5)), -rnd(1.5), 24, { c: i & 1 ? 'l' : 'o', s: 3, g: .1 }); }
export function disegnaMuro26(p, X, Y, flip) { const F = p.fren26, t = F.t, d = F.d, giu = clamp((t - 22) / 26, 0, 1), sx = t < 22 ? .34 + Math.sin(t * .9) * Math.exp(-t * .2) * .1 : .34 + giu * .66; g.save(); g.translate(X + d * 5 * (1 - giu), Y); g.transform(sx, 0, 0, 1 + (1 - sx) * .18, 0, 0); sprBody(p.who + '/' + (t < 50 ? 'colpito' : 'fermo0'), 0, 0, flip); g.restore(); }
// ---------- 13. chi sta dietro viene trascinato come una bandiera ----------
export function bandiera26(p, cx, cy) {
  if (!p.partner || p.resta || p.dead || !(p.corre26 > 4) || p.prova26 > 0 || p.taxi26 > 0) return false; const t = p.corre26, k = Math.min(1, t / 14), d = p.face, X = p.cx - cx - d * (10 + 12 * k), Y = p.feet - cy - 9 - 7 * k + Math.sin(t * .5) * 2; g.save(); g.translate(X, Y); g.rotate(-d * (1.32 * k + Math.sin(t * .62) * .13)); g.transform(1, 0, Math.sin(t * .62) * .16, 1, 0, 0); sprBody(p.partner + '/' + (p.partner === 'bea' ? 'salto' : 'colpito'), 0, 10, d < 0); g.restore(); if (t === 24) p.gm.pop(p.cx - d * 26, p.y - 8, { virgilio: 'LA TOGA!', dante: 'PIANOOO!', bea: 'CHE PASSAGGIO!' }[p.partner], 'w'); return true;
}
// ---------- 11. il taxi di Virgilio: una volta su dieci non ne vuole sapere ----------
export function taxi26(p, gm) { p.taxi26 = 210; sfx('fischio'); gm.pop(p.cx, p.y - 20, 'TAXI!', 'y'); gm.comment('taxi26', 1); gm.stat('taxi'); if ((save.florins | 0) > 0) save.florins--; }
export function disegnaTaxi26(p, X, Y, flip) { const t = p.anim; sprBody('virgilio/clessidra', X - 2 * p.face, Y - 9 + ((t >> 2) & 1), flip); spr('comparse/taxi0', X - 24, Y - 25 + ((t >> 2) & 1), p.face < 0); }
// ---------- 14. l'autovelox: un diavoletto in divisa fa la foto, la multa arriva alla fine ----------
function passoVelox(gm) {
  const p = gm.p; if (gm.velox26 === undefined && p.corre26 === 66 && p.ground && !gm.boss && !gm.chase && rnd() < .5) { const d = p.face, x = p.cx + d * 190, wd = gm.wd, tx = Math.floor(x / 16), ty = Math.floor((p.feet + 2) / 16); gm.velox26 = wd.isSolid(tx, ty) && !wd.isSolid(tx, ty - 1) && !wd.isSolid(tx, ty - 2) ? { x, y: ty * 16, d, t: 0, st: 0 } : null; if (!gm.velox26) gm.velox26 = undefined; }
  const v = gm.velox26; if (!v) return; v.t++; if (!v.st && Math.abs(p.cx - v.x) < 16 && (p.corre26 > 1 || p.sca26 > 0)) { v.st = 1; v.t = 0; gm.flash = Math.max(gm.flash | 0, 7); sfx('foto26'); gm.multe26 = (gm.multe26 | 0) + 1; save.stat.multe = (save.stat.multe | 0) + 1; gm.pop(v.x, v.y - 40, Math.round(90 + rnd(80)) + ' IN ZONA 30!', 'r'); if (save.stat.multe >= 5) gm.trofeo('multe26'); }
  if (v.t > (v.st ? 200 : 900)) gm.velox26 = null;
}
export const multa26 = n => n ? [['ECCESSO DI VELOCITÀ' + (n > 1 ? ' X' + n : ''), n * 30]] : [];

// ---------- a ogni passo, e dietro agli eroi ----------
export function passoGag26(gm) { passoFuochi(gm); passoOmbra(gm); passoVelox(gm); if (gm.sagome26) { for (const s of gm.sagome26) s.t--; if (gm.sagome26.length && gm.sagome26[0].t <= 0) gm.sagome26.shift(); } }
export function disegnaGag26(gm, cx, cy) {
  for (const s of gm.sagome26 || []) { g.save(); g.globalAlpha = Math.min(.55, s.t / 200); g.translate(s.x - cx + s.d * 3, s.y - cy + 1); g.scale(.5, 1); sprBody(s.w + '/colpito', 0, 0, s.d < 0, 'k'); g.restore(); }
  for (const q of gm.fuochi26 || []) { const X = q.x - cx, Y = q.y - cy, k = Math.min(1, q.t / 30), h = (5 + ((q.t + q.f * 3 >> 2) & 3) * 2) * k; if (X < -8 || X > W + 8) continue; if (superG()) alone(X, Y - 4, 12 * k, '#ff50b0', .4 * k); rect(X - 3, Y - h * .6, 7, h * .6, 'p'); rect(X - 2, Y - h, 5, h, '#ff70c8'); rect(X - 1, Y - h * .7, 3, h * .7, 'y'); rect(X, Y - h * .4, 1, h * .4, 'w'); }
  const o = gm.persa26, H = gm.storia26; if (o && H && H.length) { const q = H[Math.max(0, H.length - 1 - Math.round(o.r))]; g.globalAlpha = .55; sprBody(q[3].startsWith('bea/') ? q[3] : 'bea/corsa0', q[0] - cx, q[1] - cy + 1, q[2] < 0, 'k'); g.globalAlpha = 1; }
  const v = gm.velox26; if (v) { const X = v.x - cx, Y = v.y - cy + 1, su = v.st ? 1 : Math.min(1, v.t / 20); if (X > -40 && X < W + 40) { sprFeet('nemici/vigile' + ((v.t >> 4) & 1), X + v.d * 8, Y, v.d < 0); rect(X - 6, Y - 20 * su, 12, 9, 'k'); rect(X - 5, Y - 19 * su, 10, 7, 'l'); rect(X - 3, Y - 18 * su, 5, 5, 'k'); rect(X - 2, Y - 17 * su, 3, 3, v.st && v.t < 10 ? 'w' : 'c'); rect(X - 1, Y - 11 * su, 2, 11 * su, 'k'); if (v.st && v.t < 12) alone(X, Y - 16, 46 - v.t * 3, '#ffffff', .9 - v.t * .07); if (!v.st && (v.t >> 4) & 1) text('30', X - 8, Y - 48, 'r', 'w'); } }
}
// ---------- 4. il cappuccio che arriva dopo e gli ricade sugli occhi ----------
export function cappuccio26(t, d, X, Y, flip) { const k = t < 20 ? -1 : clamp((t - 20) / 12, 0, 1); if (k < 0) return; const ox = -d * 30 * (1 - k), oy = -12 * Math.sin(k * Math.PI) + 5 * k; g.save(); g.beginPath(); g.rect(X + ox - 16, Y + oy - 34, 32, 13); g.clip(); sprBody('dante/fermo0', X + ox, Y + oy, flip); g.restore(); }
