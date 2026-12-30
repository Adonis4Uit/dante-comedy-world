// Viaggi (0.1.17): i livelli dove ci si muove in un altro modo. Si nuota nello Stige e nel Flegetonte, si vola su Gerione, si corre sui binari con lo scrittoio a rotelle.
// Ogni livello è un Play normale con «viaggio» nella definizione: qui c'è come si muove chi guida, cosa si disegna e le mappe.
import { g, W, H, rect, spr, sprFeet, sprBody, pad, hit, save, storeSave, clamp, sign, rnd, overlap, frameSize, superG, sedici, PAL, text, textC } from './core.js';
import { sfx } from './audio.js';
import { MAKE, Enemy, ENEMY_CHARS, DECO } from './actors.js';
import { MODI } from './pacchi.js';
import { NOMI_NEMICI } from './mostri.js';
import { PLUS } from './cerchi.js';
import { Play, Card, go, trofeo } from './scenes.js';
import { Faccia, ricco } from './quadri.js';
import { alone } from './supera.js';
import { segnoCarica } from './mira.js';

const FR9 = { fogne: ['#0f4a4c', '#1c7a74', '#7ce0c8'], lava: ['#6c1000', '#d84810', '#ffd060'] };
const eroe9 = (who, k) => who + '/nuota' + k;

// ---------- come si muove chi guida ----------
export function viaggio9(p, gm) {
  const d = gm.def; if (!d.viaggio || p.dead) return false; if (p.angel > 0) p.angel = 0; const v = gm.v9 = gm.v9 || { t: 0, k: 0, a: 0, H: [], detto: 0, anelli: 0 }; v.t++; p.jumps = 0; p.coyote = 0; p.buf = 0; p.bollo = 0; p.idle = 0; p.gliding = false; p.ride = null; if (p.low) p.low = false; if (p.hurtT > 0) p.hurtT--;
  // Le battute di viaggio: una volta sola, quando ci si passa.
  const B = d.dice9 || []; while (v.detto < B.length && p.cx > B[v.detto][0] * 16) { const q = B[v.detto++]; if (!gm.talk && !gm.win) { gm.fac = new Faccia(q[1] === '*' ? p.who : q[1], q[2], q[3], 1); gm.facT = 260; } }
  // I punti di salvataggio valgono a qualunque altezza.
  for (const s of gm.wd.spawns) if (s.c === 'G' && !s.v9 && Math.abs(s.x - p.cx) < 20 && p.cx > s.x - 18) { s.v9 = 1; gm.check = { x: s.x, y: d.viaggio === 'nuoto' ? s.y : s.y }; p.hp = p.maxHp; sfx('spray'); gm.pop(p.cx, p.y - 14, 'SALVATO', 'p'); for (const e of gm.wd.ents) if (e.k === 'G') { e.on = e.s === s; if (e.on) e.t = 0; } }
  if (gm.win === 1) trofeo({ stige9: 'papera', flegetonte9: 'terme', volo9: 'volante', binari9: 'capostazione' }[d.id]);
  ({ nuoto, volo: vola, binari })[d.viaggio](p, gm, v); return true;
}
const comandi = (p, gm) => { const f = gm.control && !(p.hurtT > 8); return { f, dx: f ? (pad.right ? 1 : 0) - (pad.left ? 1 : 0) : 0, dy: f ? (pad.down ? 1 : 0) - (pad.up ? 1 : 0) : 0 }; };
const sagoma = (p, w, h) => { if (p.w === w && p.h === h) return; const x = p.cx, y = p.cy; p.w = w; p.h = h; p.x = x - w / 2; p.y = y - h / 2; };

// Nuotare: otto direzioni, un po' di inerzia, e A è una bracciata.
function nuoto(p, gm, v) {
  const wd = gm.wd, d = gm.def, { f, dx, dy } = comandi(p, gm), K = p.who === 'bea' ? 1.15 : p.who === 'dante' ? 1 : .94; sagoma(p, 15, 15); if (v.k > 0) v.k--;
  if (gm.win) { p.vx *= .95; p.vy = Math.sin(v.t * .08) * .3; v.giro = (v.giro || 0) + .14; }
  if (dx) p.face = dx; const lim = (v.k > 0 ? 3.1 : 1.65) * K * MODI.corsa; p.vx = p.vx * .95 + dx * .1 * K; p.vy = p.vy * .94 + dy * .1 * K + (dy ? 0 : .012);
  if (f && hit.a && v.k <= 2) { v.k = 16; const a = dx || p.face * (dy ? 0 : 1), b = dy || (dx ? 0 : -.35), m = Math.hypot(a, b) || 1; p.vx += a / m * 1.9; p.vy += b / m * 1.9; sfx('splash'); for (let i = 0; i < 5; i++) bolla(wd, p.cx - a * 12, p.cy + rnd(8) - 4, 26 + rnd(20)); }
  p.vx = clamp(p.vx, -lim, lim); p.vy = clamp(p.vy, -lim, lim);
  // Le correnti spingono.
  const c = wd.at(Math.floor(p.cx / 16), Math.floor(p.cy / 16)); if (c === '»') p.vx = Math.min(p.vx + .16, 2.8); if (c === '«') p.vx = Math.max(p.vx - .16, -2.8); if (c === '˄') p.vy = Math.max(p.vy - .16, -2.6); if (c === '˅') p.vy = Math.min(p.vy + .16, 2.6);
  wd.move(p, p.vx, p.vy); if (p.hitX) p.vx = 0; if (p.head || p.ground) p.vy *= -.2; p.ground = false; p.y = Math.max(p.y, 6); if (wd.touching(p, '^')) p.hurt(1, 0, true);
  if (f) { p.attack(); if (hit.c) { p.swap(); sagoma(p, 15, 15); } }
  v.a += (clamp(Math.atan2(p.vy, Math.abs(p.vx) + 1), -.9, .9) - v.a) * .15; if (v.t % 26 === 0) bolla(wd, p.cx + p.face * 14, p.y, 50);
  v.H.push([p.cx, p.cy, p.face, v.a]); if (v.H.length > 30) v.H.shift();
  if (d.lava) scotta(p, gm, v);
}
const bolla = (wd, x, y, l) => wd.part(x, y, rnd(.4) - .2, -.5 - rnd(.5), l, { c: wd.def.lava ? 'y' : 'w', s: rnd() < .5 ? 2 : 1 });
// Nel Flegetonte chi mette la testa fuori se la vede coi centauri (canto XII).
function scotta(p, gm, v) {
  const wd = gm.wd; if (p.y < 44 && !gm.win) { v.su = (v.su || 0) + 1; if (v.su === 8) { gm.pop(p.cx, p.y + 22, 'TESTA SOTTO!', 'y'); sfx('voce3'); } if (v.su > 34 && v.su % 46 === 0) { sfx('verso'); wd.shots.push({ kind: 'freccia9', chi: 'x', from: 'e', life: 140, x: p.cx + 60 * (v.su % 92 ? 1 : -1) + p.vx * 18, y: wd.cam.y - 10, w: 8, h: 8, vx: 1.5 * (v.su % 92 ? -1 : 1), vy: 2.5, art(q, X, Y) { const s = q.vx < 0 ? -1 : 1; for (let i = 0; i < 9; i++) rect(X + 4 + (i - 6) * s * 1.2, Y + 4 + (i - 6) * 2, 2, 2, i > 6 ? 'l' : i < 2 ? 'r' : 'B'); } }); } } else v.su = 0;
}

// Volare: Gerione va avanti da solo, noi lo portiamo su, giù, avanti e indietro. A è l'avvitamento.
function vola(p, gm, v) {
  const wd = gm.wd, { f, dx, dy } = comandi(p, gm), max = wd.w * 16 - W; if (v.s === undefined) { v.s = clamp(p.cx - 90, 0, max); p.vx = p.vy = 0; } sagoma(p, 46, 18); p.face = 1; if (v.giro > 0) v.giro--; if (v.cd > 0) v.cd--;
  const va = gm.win ? 0 : v.t < 40 ? v.t / 40 * 1.25 : 1.25; v.s = Math.min(max, v.s + va); wd.cam.x = v.s; wd.cam.lock = v.s;
  p.vx = p.vx * .9 + dx * .24; p.vy = p.vy * .92 + dy * .21; if (gm.win) { p.vx = Math.min(p.vx + .1, 4); p.vy = Math.sin(v.t * .1) * .4; }
  if (f && hit.a && !(v.cd > 0)) { v.giro = 32; v.cd = 62; p.inv = Math.max(p.inv, 34); p.vx += 1.4; sfx('plana'); gm.stat('avvitamenti'); }
  if (v.s >= max && !gm.win) p.vx += .07; p.x += (v.s < max ? va : 0) + p.vx; p.y += p.vy; p.vx = clamp(p.vx, -2.2, 2.6); p.x = gm.win ? p.x : clamp(p.x, v.s + 8, v.s + W - 70); p.y = clamp(p.y, 40, wd.h * 16 - 34);
  // Le rocce: si prende il colpo e si scivola verso il varco più vicino.
  const libero = y => { const a = Math.floor((p.x + 4) / 16), b = Math.floor((p.x + p.w - 4) / 16); for (let tx = a; tx <= b; tx++) for (const q of [y + 2, y + p.h - 2]) if (wd.isSolid(tx, Math.floor(q / 16))) return false; return true; };
  if (!gm.win && !libero(p.y)) { if (!(v.giro > 0)) p.hurt(1, -1); let k = 0; for (let i = 4; i < 150 && !k; i += 4) { if (p.y + i < wd.h * 16 - 34 && libero(p.y + i)) k = 1; else if (p.y - i > 38 && libero(p.y - i)) k = -1; } p.vy = clamp(p.vy + (k || -1) * .55, -3, 3); if (v.t % 4 === 0) wd.part(p.cx + 20, p.cy, -1 - rnd(1), rnd(2) - 1, 22, { c: 'S', s: 3, g: .1 }); }
  p.ground = false; if (f) { p.attack(); if (hit.c) { p.swap(); sagoma(p, 46, 18); } } v.a += (p.vy * .09 - v.a) * .15; if (v.t % 6 === 0) wd.part(p.x - 26, p.cy + rnd(14) - 7, -1.6, 0, 18, { c: 'w', s: 1 });
}

// I binari: lo scrittoio corre da solo. Avanti accelera, indietro frena, A salta, giù ci si abbassa, su e giù scelgono lo scambio.
const quota = (s, x) => s[1] + (s[3] - s[1]) * clamp((x - s[0]) / (s[2] - s[0] || 1), 0, 1);
function binari(p, gm, v) {
  const wd = gm.wd, R = gm.def.rotaie, { f, dx } = comandi(p, gm), giu = f && pad.down; if (!v.nato) { v.nato = 1; v.v = 0; v.seg = R.find(s => p.cx >= s[0] && p.cx < s[2] && Math.abs(quota(s, p.cx) - p.feet) < 40) || R[0]; v.ok = [p.cx, v.seg]; p.vy = 0; }
  p.face = 1; sagoma(p, 22, 34); if (v.fermo > 0) v.fermo--; const s = v.seg, pend = s ? (s[3] - s[1]) / (s[2] - s[0]) : 0, meta = gm.win ? 3.2 : v.fermo > 0 || !gm.control ? 0 : 2.4 + pend * 1.6 + dx * (dx > 0 ? .5 : .8);
  v.v += (meta - v.v) * (v.fermo > 0 ? .1 : .035); let x = p.cx + v.v; v.basso = !!(giu && v.seg); if (v.aria > 0) v.aria--; if (f && hit.a) v.voglia = 7; else if (v.voglia > 0) v.voglia--;
  if (v.seg) {
    v.aria = 6; if (x >= s[2]) { const L = R.filter(q => Math.abs(q[0] - s[2]) < 2 && Math.abs(q[1] - s[3]) < 3); if (L.length > 1) { const su = pad.up ? 1 : pad.down ? 0 : v.su === undefined ? 0 : v.su; v.su = su; L.sort((a, b) => a[3] - a[1] - (b[3] - b[1])); v.seg = su ? L[0] : L[L.length - 1]; sfx('leva'); gm.pop(x, p.y - 12, su ? 'DI SOPRA!' : 'DI SOTTO!', su ? 'r' : 'g'); v.basso = false; } else v.seg = L[0] || null; if (!v.seg) p.vy = pend * v.v; }
    if (v.seg) { p.vy = 0; const y = quota(v.seg, x); p.y = y - p.h; if (v.seg[2] - v.seg[0] > 90 && x > v.seg[0] + 24 && x < v.seg[2] - 70 && Math.abs(v.seg[3] - v.seg[1]) < 90) v.ok = [x, v.seg]; if (v.t % 14 === 0 && v.v > .8) sfx('voce3'); if (v.v > 2.6 && v.t % 3 === 0) wd.part(x - 16, y - 2, -1.5, -.6 - rnd(.6), 12, { c: (v.t & 4) ? 'y' : 'o', s: 2, g: .1 }); }
  }
  if (v.voglia > 0 && (v.seg || v.aria > 0) && !(v.fermo > 0) && f) { p.vy = -5.2; v.seg = null; v.aria = 0; v.voglia = 0; sfx('salto'); gm.stat('salti9'); wd.part(x - 12, p.feet, -.5, 0, 14, { f: 'fumo' }); }
  if (!v.seg) {
    const prima = p.feet; p.vy = Math.min(p.vy + (p.vy < 0 && !pad.a ? .42 : .235), 5); p.y += p.vy; if (p.vy >= 0) for (const q of R) { if (x < q[0] || x >= q[2]) continue; const y = quota(q, x); if (prima <= y + 5 && p.feet >= y) { v.seg = q; p.y = y - p.h; if (p.vy > 2.4) { sfx('atterra'); wd.shake = Math.max(wd.shake, 3); for (const k of [-14, 14]) wd.part(x + k, y, k * .06, -.4, 12, { f: 'fumo' }); } p.vy = 0; break; } }
    if (p.y > wd.h * 16 + 16) { p.safe = { x: v.ok[0] - p.w / 2, y: quota(v.ok[1], v.ok[0]) - p.h }; p.fall(); if (!p.dead) { v.seg = v.ok[1]; v.v = 0; v.fermo = 40; x = v.ok[0]; wd.cam.x = clamp(x - 110, 0, wd.w * 16 - W); } else { p.y = wd.h * 16 - 40; } }
  }
  if (p.dead) return; p.x = x - p.w / 2; p.vx = 0; p.ground = !!v.seg; const c = clamp(x - 108, 0, wd.w * 16 - W); wd.cam.x += clamp(c - wd.cam.x, -9, 9); wd.cam.lock = wd.cam.x; p.vx = 0;
  if (f) { p.attack(); if (hit.c) { p.swap(); sagoma(p, 22, 34); } } const an = v.seg ? Math.atan2(v.seg[3] - v.seg[1], v.seg[2] - v.seg[0]) : clamp(p.vy * .05, -.3, .35); v.a += (an - v.a) * .25;
}

// ---------- come si disegna chi guida ----------
// spr salta quello che ha coordinate fuori dallo schermo: qui l'origine è il personaggio, quindi si disegna spostati di 160, 90.
const qui9 = (f, x, y) => { g.save(); g.translate(x - 160, y - 90); f(160, 90); g.restore(); };
const SEDUTI = { dante: 'dante/fermo0', bea: 'bea/fermo0', virgilio: 'virgilio/fermo0' };
export function drawViaggiatori(p, cx, cy) {
  const gm = p.gm, d = gm.def, v = gm.v9; if (!d.viaggio) return false; if (!v) return true; if (p.dead && d.viaggio === 'nuoto') { sprBody(p.who + '/colpito', p.cx - cx, p.feet - cy + 8, p.face < 0); return true; }
  const lampo = p.inv > 0 && !p.dead && !(v.giro > 0) && (p.inv >> 2) & 1, tinta = p.hurtT > 12 ? PAL.w : null; if (lampo) g.globalAlpha = .45;
  if (d.viaggio === 'nuoto') {
    const vel = Math.hypot(p.vx, p.vy), k = v.k > 0 ? 3 - (v.k >> 2) & 3 : (v.t >> (vel > .7 ? 3 : 4)) & 3, uno = (who, x, y, face, a, fr, t) => { const n = eroe9(who, fr), [w, h] = frameSize(n); g.save(); g.translate(x - cx, y - cy + Math.sin((v.t + x) * .06) * 1.2); if (face < 0) g.scale(-1, 1); g.rotate(a + (gm.win ? v.giro || 0 : 0)); spr(n, -(w >> 1), -(h >> 1), false, t); g.restore(); };
    if (p.partner && v.H.length > 26) { const q = v.H[0]; uno(p.partner, q[0] - q[2] * 14, q[1] + 5, q[2], q[3], (v.t >> 3) + 2 & 3, null); }
    if (p.who === 'virgilio' && superG()) alone(p.cx - cx + p.face * 15, p.cy - cy + 4, 46, '#ffd890', .35); uno(p.who, p.cx, p.cy, p.face, v.a, k, tinta);
  } else if (d.viaggio === 'volo') {
    const f = 'viaggi/gerione' + ((v.t >> (v.giro > 0 ? 2 : 3)) & 1), [w, h] = frameSize(f), alza = (v.t >> 3) & 1 ? -1 : 1; g.save(); g.translate(p.cx - cx, p.cy - cy + alza); g.rotate(v.a + (v.giro > 0 ? (32 - v.giro) / 32 * 6.283 : 0));
    const siede = (who, x) => { const fr = who === 'virgilio' ? 'virgilio/' + (gm.win ? 'vittoria' : (v.t >> 6) % 5 === 4 ? 'clessidra' : 'fermo0') : who === p.who && p.throwT > 4 ? who + '/lancia' : who + '/' + (who === 'dante' && ((v.t >> 5) & 3) === 3 ? 'occhi' : 'fermo0'); g.save(); g.beginPath(); g.rect(x - 30, -70, 60, 66); g.clip(); qui9((X, Y) => sprBody(fr === 'virgilio/vittoria' ? 'virgilio/boh' : fr, X, Y, false, who === p.who ? tinta : null), x, 9); g.restore(); };
    qui9((X, Y) => spr(f, X, Y), -(w >> 1) - 2, -(h >> 1) - 4); siede(p.partner || 'virgilio', -22); siede(p.who, -1); g.restore(); if (v.cd > 0 && !(v.giro > 0)) { rect(p.cx - cx - 13, p.y - cy + 34, 26, 3, 'k'); rect(p.cx - cx - 12, p.y - cy + 35, 24 * (1 - v.cd / 30), 1, 'c'); }
  } else {
    const [w, h] = frameSize('viaggi/scrittoio'), X = p.cx - cx, Y = p.feet - cy + 2, trem = v.seg && v.v > .6 ? (v.t >> 2) & 1 : 0; g.save(); g.translate(X, Y); g.rotate(v.a); const b = v.basso ? 9 : 0;
    const chi = (who, x, y, fr) => qui9((a, b) => sprBody(who + '/' + fr, a, b, false, who === p.who ? tinta : null), x, y); chi(p.who, -19, -9 + b - trem, v.basso ? 'abbassa' : p.throwT > 4 ? 'lancia' : !v.seg ? (p.who === 'dante' ? 'cade' : 'salto') : (v.t >> 6) % 6 === 5 && p.who === 'dante' ? 'occhi' : 'fermo0');
    if (p.partner) chi(p.partner, 17, -25 + (v.basso ? 6 : 0) - trem, v.basso ? 'abbassa' : !v.seg ? 'salto' : p.partner === 'virgilio' && (v.t >> 6) % 7 === 6 ? 'clessidra' : 'fermo0'); qui9((a, b) => spr('viaggi/scrittoio', a, b), -(w >> 1), -h - trem); g.restore();
  }
  g.globalAlpha = 1; if (p.charge > 3) segnoCarica(p, p.cx - cx, p.feet - cy); if (p.shield) { const a = v.t * .08; for (let i = 0; i < 4; i++) spr('foglia', p.cx - cx + Math.cos(a + i * 1.57) * 24 - 2, p.cy - cy + Math.sin(a + i * 1.57) * 18 - 2); }
  return true;
}
// Dietro a tutto: i binari coi loro cavalletti. Davanti: il velo dell'acqua e le bolle.
function rotaia(X0, Y0, X1, Y1, morbida) {
  const L = Math.hypot(X1 - X0, Y1 - Y0), a = Math.atan2(Y1 - Y0, X1 - X0); g.save(); g.translate(X0, Y0); g.rotate(a); for (let i = 3; i < L; i += 11) { rect(i, 2, 6, 4, 'k'); rect(i + 1, 3, 4, 2, '#7a4a24'); } rect(0, -1, L + 1, 4, 'k'); rect(0, 0, L + 1, 2, '#9aa4b8'); rect(0, 0, L + 1, morbida ? .7 : 1, '#e4ecf8'); g.restore();
}
export function drawBinari(gm, cx, cy) {
  const R = gm.def.rotaie; if (!R) return; const t = gm.wd.h * 16 - cy; for (const [x0, y0, x1, y1] of R) { if (x1 - cx < -20 || x0 - cx > W + 20) continue; for (let x = Math.ceil(x0 / 64) * 64; x < x1; x += 64) { const X = x - cx, Y = quota([x0, y0, x1, y1], x) - cy + 5; if (X < -8 || X > W + 8) continue; g.globalAlpha = .8; rect(X - 4, Y, 8, t - Y, '#1c1428'); rect(X - 3, Y, 6, t - Y, '#4a3856'); rect(X - 3, Y, 2, t - Y, '#6c5478'); for (let y = Y + 18; y < t; y += 26) { rect(X - 9, y, 18, 4, '#1c1428'); rect(X - 8, y + 1, 16, 2, '#5c4668'); } g.globalAlpha = 1; } }
  for (const [x0, y0, x1, y1] of R) if (x1 - cx > -20 && x0 - cx < W + 20) rotaia(x0 - cx, y0 - cy, x1 - cx, y1 - cy, superG());
}
// Le correnti nei livelli a nuoto: scie leggere, si vede dove portano.
export function flusso9(c, X, Y, t, lava) {
  const v = c === '«' ? -1 : c === '»' ? 1 : 0, h = c === '˄' ? -1 : c === '˅' ? 1 : 0, C = FR9[lava ? 'lava' : 'fogne']; g.save(); g.globalAlpha = .1; rect(X, Y, 16, 16, C[2]); for (let i = 0; i < 2; i++) { const q = (t * 1.5 + i * 9) % 20 - 2, z = 3 + i * 8, a = Math.min(q + 2, 18 - q) / 9; g.globalAlpha = clamp(a, 0, 1) * .75; const x = v ? (v > 0 ? q : 14 - q) : z, y = v ? z : (h > 0 ? q : 14 - q); rect(X + x, Y + y, v ? 7 : 1, v ? 1 : 7, C[2]); if (i) { if (v) { rect(X + x + (v > 0 ? 5 : 1), Y + y - 1, 1, 3, 'w'); } else rect(X + x - 1, Y + y + (h > 0 ? 5 : 1), 3, 1, 'w'); } } g.restore();
}
export function drawVelo(gm, cx, cy) {
  const d = gm.def; if (d.viaggio !== 'nuoto') return; const C = FR9[d.lava ? 'lava' : 'fogne'], t = gm.t, fine = sedici(); g.save(); g.globalAlpha = d.lava ? .2 : .22; g.fillStyle = C[0]; g.fillRect(0, 0, W, H);
  // Lame di luce che ondeggiano dalla superficie.
  if (fine) { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const x = ((i * 83 - cx * .4 + Math.sin(t * .008 + i) * 14) % 420 + 420) % 420 - 50; g.globalAlpha = (.05 + .03 * Math.sin(t * .02 + i * 2)) * clamp(1.3 - cy / 260, .25, 1); g.fillStyle = C[2]; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 16 + i * 4, 0); g.lineTo(x - 34, H); g.lineTo(x - 78, H); g.fill(); } g.globalCompositeOperation = 'source-over'; }
  g.restore(); for (let i = 0; i < 22; i++) { const x = ((i * 61 - cx * (.5 + (i % 3) * .25) + Math.sin(t * .03 + i) * 8) % W + W) % W, y = H - ((t * (.35 + (i % 4) * .14) + i * 37 + cy * .4) % (H + 20)), r = i % 5 === 0 ? 3 : 1; if (r > 1) { rect(x, y - 1, 3, 1, C[2]); rect(x, y + 3, 3, 1, C[2]); rect(x - 1, y, 1, 3, C[2]); rect(x + 3, y, 1, 3, C[2]); } else rect(x, y, 2, 2, C[1]); }
  if (cy < 14) { const y = 22 - cy; for (let x = 0; x < W; x += fine ? 2 : 4) { const h = Math.sin((x + cx) * .06 + t * .05) * 2 + Math.sin((x + cx) * .023 - t * .03) * 2; rect(x, 0, fine ? 2 : 4, Math.max(0, y + h), C[2]); rect(x, y + h, fine ? 2 : 4, 2, 'w'); } }
}

// ---------- abitanti ----------
// I disegni nuovi guardano a destra: «dx9» dice da che parte girarli.
const faccia9 = { draw(gm, cx, cy) { const X = this.x + this.w / 2 - cx, Y = this.y + this.h - cy + 2, f = this.fr + (this.fi ? this.fi() : (this.t >> 3) & 1); if (X < -60 || X > W + 60) return; sprFeet(f, X, Y, this.dx9 ? this.face < 0 : this.face > 0, this.flash & 2 ? PAL.w : null); } };
Object.assign(MAKE, {
  // Medusa coi bigodini: sale e scende, e brontola se le si passa vicino.
  'Ⓜ': s => new Enemy(s, { fr: 'nemici/medusina', w: 18, h: 26, hp: 2, dx9: 1, stomp: false, ...faccia9, ai(gm) { const p = gm.p, k = (this.t + (this.s.num || 0) * 40) % 110; this.y += k < 34 ? -.95 : .43; this.y = clamp(this.y, this.y0 - 46, this.y0 + 30); this.face = sign(p.cx - this.x) || 1; if (!this.detto && Math.abs(p.cx - this.x) < 60 && Math.abs(p.cy - this.y) < 60) { this.detto = 1; gm.pop(this.x + 9, this.y - 8, ['ABBASSA LA VOCE!', 'I GIOVANI D\'OGGI…', 'HO LA PIEGA FRESCA!', 'NON SI CORRE!'][(this.s.num || 0) & 3], 'p'); sfx('bla2'); } }, fi() { return (this.t + (this.s.num || 0) * 40) % 110 < 34 ? 0 : 1; } }),
  // Palombaro dell'ufficio sommerso: cammina sul fondo e timbra chi passa basso.
  'Ⓟ': s => new Enemy(s, { fr: 'nemici/palombaro', w: 20, h: 30, hp: 3, dx9: 1, stomp: true, ...faccia9, ai(gm) { const p = gm.p, d = Math.abs(p.cx - this.x - 10); if (this.tm > 0) { this.tm--; if (this.tm === 26) { sfx('colpo'); gm.wd.shake = 4; for (let i = -1; i < 2; i++) gm.wd.shots.push({ kind: 'bolla9', from: 'e', life: 110, x: this.x + 10 + this.face * 12, y: this.y + 4, w: 7, h: 7, vx: this.face * 1.1 + i * .3, vy: -.5 + i * .55, art: bollaArt }); } return; } if (d < 86 && Math.abs(p.cy - this.y) < 60 && this.t % 100 === 0) { this.tm = 44; this.face = sign(p.cx - this.x) || 1; return; } this.vy = Math.min((this.vy || 0) + .1, 1.4); gm.wd.move(this, this.face * .42, this.vy); if (this.ground) this.vy = 0; if (this.hitX) this.face *= -1; else if (this.ground) { const ax = Math.floor((this.face > 0 ? this.x + this.w + 2 : this.x - 2) / 16); if (!gm.wd.isSolid(ax, Math.floor((this.y + this.h + 4) / 16))) this.face *= -1; } }, fi() { return this.tm > 20 ? 1 : 0; } }),
  // Lisca: nuota avanti e indietro, e quando ti vede parte dritta.
  'Ⓛ': s => new Enemy(s, { fr: 'nemici/lisca', w: 18, h: 12, stomp: false, ...faccia9, ai(gm) { const p = gm.p; if (this.sc > 0) { this.sc--; this.x += this.face * 2.5; return; } this.x = this.x + this.face * .7; this.y = this.y0 + Math.sin(this.t * .06) * 10; if (Math.abs(this.x - this.x0) > 56) this.face = this.x > this.x0 ? -1 : 1; if (Math.abs(p.cy - this.y - 6) < 12 && Math.abs(p.cx - this.x) < 110 && sign(p.cx - this.x) === this.face && this.t % 90 > 60) { this.sc = 34; sfx('verso'); } if (gm.wd.isSolid(Math.floor((this.x + (this.face > 0 ? 20 : -2)) / 16), Math.floor((this.y + 6) / 16))) { this.face *= -1; this.sc = 0; } } }),
  // Salamandra di lava: onde larghe e scia di faville.
  'Ⓢ': s => new Enemy(s, { fr: 'nemici/salamandra', w: 28, h: 13, hp: 2, stomp: false, ...faccia9, ai(gm) { this.x += this.face * 1.05; this.y = this.y0 + Math.sin(this.t * .045 + (this.s.num || 0)) * 26; if (Math.abs(this.x - this.x0) > 90 || gm.wd.isSolid(Math.floor((this.x + (this.face > 0 ? 30 : -2)) / 16), Math.floor((this.y + 6) / 16))) this.face = this.x > this.x0 ? -1 : 1; if (this.t % 9 === 0) gm.wd.part(this.x + 14 - this.face * 14, this.y + 6, -this.face * .4, -.3, 24, { c: 'y', s: 2 }); } }),
  // Oche in gita: arrivano in fila e fotografano (il lampo non fa male, l'oca sì).
  'Ⓞ': s => new Enemy(s, { fr: 'nemici/oca', w: 24, h: 18, stomp: true, ...faccia9, ai(gm) { const p = gm.p; if (this.x - p.x > 250) return; this.x -= 1.05; this.y = this.y0 + Math.sin(this.t * .05 + this.x0 * .02) * 12; if (!this.foto && this.x - p.cx < 120 && this.x > p.cx) { this.foto = 1; if ((this.s.num || 0) % 3 === 0) { gm.flash = Math.max(gm.flash, 7); sfx('plin'); gm.pop(this.x, this.y - 8, 'CHE BEL POETA!', 'w'); } } }, fi() { return (this.t >> 3) & 1; } }),
  // Nuvolone: sta lì, gonfia le guance e soffia un fulmine sotto di sé.
  'Ⓝ': s => new Enemy(s, { fr: 'nemici/nuvolone', w: 32, h: 24, hp: 3, dx9: 1, stomp: true, ...faccia9, ai(gm) { const p = gm.p, k = this.t % 150; this.face = -1; this.y = this.y0 + Math.sin(this.t * .03) * 7; if (k > 96 && k < 118 && k % 4 === 0) gm.wd.part(this.x + rnd(32), this.y + 24, 0, .8, 14, { c: 'y', s: 2 }); if (k === 118 && Math.abs(p.cx - this.x) < 190) { sfx('luce'); gm.wd.shots.push({ kind: 'fulmine9', from: 'e', life: 30, x: this.x + 12, y: this.y + 24, w: 8, h: 62, vx: 0, vy: 0, art(q, X, Y) { for (let i = 0; i < 10; i++) { const a = ((i * 7 + q.life) % 5) - 2; rect(X + 2 + a, Y + i * 6, 5, 7, 'y'); rect(X + 3 + a, Y + i * 6, 2, 7, 'w'); } } }); } }, fi() { return 0; } }),
  // Schedario infuriato: viene incontro sul binario.
  'Ⓚ': s => new Enemy(s, { fr: 'nemici/schedario', w: 20, h: 30, hp: 2, dx9: 1, stomp: true, ...faccia9, ai(gm) { const p = gm.p, R = gm.def.rotaie; this.face = 1; if (this.x - p.x < 260 && this.x > p.x - 60) { this.x -= .75; if (this.t % 34 === 0) { sfx('bla2'); gm.wd.shots.push({ kind: 'foglio', from: 'e', life: 60, x: this.x, y: this.y + 6, w: 8, h: 6, vx: -.4, vy: -1.6, g: .06, art(q, X, Y) { rect(X, Y, 8, 7, 'k'); rect(X + 1, Y + 1, 6, 5, 'e'); rect(X + 2, Y + 2, 4, 1, 'l'); } }); } } if (R && this.riga === undefined) this.riga = R.filter(q => this.x0 + 10 >= q[0] && this.x0 + 10 < q[2]).sort((a, b) => Math.abs(quota(a, this.x0) - this.y0 - 30) - Math.abs(quota(b, this.x0) - this.y0 - 30))[0] || null; let q = this.riga; const mx = this.x + 10; if (q && mx < q[0]) { q = R.find(z => Math.abs(z[2] - q[0]) < 2 && Math.abs(z[3] - q[1]) < 3); this.riga = q || null; } if (this.riga) this.y = quota(this.riga, mx) - 30; else { this.vy = (this.vy || 0) + .2; this.y += this.vy; if (this.y > gm.wd.h * 16) this.gone = true; } }, fi() { return 0; } }),
});
const bollaArt = (q, X, Y) => { rect(X + 1, Y, 5, 1, 'c'); rect(X + 1, Y + 6, 5, 1, 'c'); rect(X, Y + 1, 1, 5, 'c'); rect(X + 6, Y + 1, 1, 5, 'c'); rect(X + 2, Y + 2, 2, 1, 'w'); };
ENEMY_CHARS.s += 'ⓂⓅⓁⓈⓄⓃⓀ'; Object.assign(NOMI_NEMICI, { 'Ⓜ': 'MEDUSA COI BIGODINI', 'Ⓟ': 'PALOMBARO DELL\'UFFICIO', 'Ⓛ': 'LISCA IN CORSA', 'Ⓢ': 'SALAMANDRA DEL FLEGETONTE', 'Ⓞ': 'OCA IN GITA', 'Ⓝ': 'NUVOLONE', 'Ⓚ': 'SCHEDARIO INFURIATO' });
Object.assign(DECO, { 'Ⓒ': 'viaggi/corallo', 'Ⓘ': 'viaggi/segnale0', 'Ⓙ': 'viaggi/segnale1', 'Ⓑ': 'viaggi/bivio' });

// Gli iracondi stanno sotto al fango e sbuffano: le bolle spingono in su.
class Sbuffo {
  constructor(s) { this.s = s; this.x = s.x - 10; this.y = s.y - 130; this.w = 20; this.h = 130; this.t = (s.num || 0) * 70; this.n = s.num || 0; }
  step(gm) { this.t++; const p = gm.p, k = this.t % 210, su = k < 110; if (k === 1 && Math.abs(p.cx - this.x) < 190) { gm.pop(this.s.x, this.s.y - 26, ['TRISTI FUMMO!', 'GLU GLU GLU!', 'MALEDETTI!', 'BLOB!'][this.n % 4], 'g'); sfx('splash'); } if (!su) return; if (this.t % 3 === 0) gm.wd.part(this.s.x + rnd(16) - 8, this.s.y - 4, rnd(.4) - .2, -1.7 - rnd(.7), 66, { c: rnd() < .4 ? 'w' : 'c', s: 2 + (rnd() < .3 ? 1 : 0) }); if (overlap(this, p) && !p.dead) { p.vy = Math.max(p.vy - .24, -2.7); if (this.t % 20 === 0) sfx('splash'); } }
  draw(gm, cx, cy) { const X = this.s.x - cx, Y = this.s.y - cy, k = this.t % 210; if (X < -30 || X > W + 30) return; rect(X - 9, Y - 4, 18, 5, 'k'); rect(X - 8, Y - 3, 16, 4, '#3c5030'); for (const q of [-4, 3]) { rect(X + q - 1, Y - 7, 4, 4, 'k'); rect(X + q, Y - 6, 2, 2, k < 110 || (this.t >> 4) & 1 ? 'r' : 'y'); } if (k < 110) rect(X - 2, Y - 1, 4, 2, 'k'); }
}
// Getto di fuoco: si annuncia con le faville, poi esce.
class Getto {
  constructor(s) { this.s = s; this.t = (s.num || 0) * 53; this.x = s.x - 8; this.y = s.y - 92; this.w = 16; this.h = 92; }
  step(gm) { this.t++; const k = this.t % 200, p = gm.p; if (k > 40 && k < 74 && k % 4 === 0) gm.wd.part(this.s.x + rnd(12) - 6, this.s.y, rnd(1) - .5, -1.2, 22, { c: 'y', s: 2 }); this.su = k < 76 ? 0 : k < 90 ? (k - 76) / 14 : k < 150 ? 1 : k < 162 ? 1 - (k - 150) / 12 : 0; if (k === 77 && Math.abs(p.cx - this.s.x) < 170) sfx('gelo'); if (this.su > .4 && !p.dead) { const h = 92 * this.su; if (overlap({ x: this.x + 2, y: this.s.y - h, w: 12, h }, p)) p.hurt(1, sign(p.cx - this.s.x) || 1); } }
  draw(gm, cx, cy) { const X = this.s.x - cx, Y = this.s.y - cy; if (X < -30 || X > W + 30) return; rect(X - 8, Y - 3, 16, 5, 'k'); rect(X - 7, Y - 2, 14, 3, '#583028'); if (!(this.su > 0)) return; const h = 92 * this.su; for (let i = 0; i < h; i += 4) { const w = 6 + Math.sin(i * .3 + this.t * .5) * 2 + (h - i) * .05; rect(X - w, Y - i - 4, w * 2, 5, i > h - 12 ? 'o' : 'y'); rect(X - w * .5, Y - i - 4, w, 5, 'w'); } if (superG()) alone(X, Y - h / 2, 60, '#ffb040', .4 * this.su); }
}
// I nove cerchi d'oro del volo: passarci in mezzo vale un timbro sul biglietto.
const TIMBRI = ['LIMBO: POSTO FINESTRINO', 'LUSSURIA: ARIA CONDIZIONATA', 'GOLA: NOCCIOLINE FINITE', 'AVARIZIA: BAGAGLIO A PAGAMENTO', 'IRA: CHI HA TIRATO LA CODA?', 'ERESIA: IL POLLO O LA PASTA?', 'VIOLENZA: TURBOLENZE', 'FRODE: VOLO IN ORARIO', 'TRADITORI: FINE CORSA'];
class Cerchio9 {
  constructor(s) { this.s = s; this.x = s.x; this.y = s.y - 8; this.w = 1; this.h = 1; this.t = 0; this.n = s.num || 1; this.k = 'Ⓡ'; }
  step(gm) { this.t++; const p = gm.p, v = gm.v9; if (this.fatto || !v || p.cx + 14 < this.x) return; this.fatto = 1; const T = gm.timbri9 = gm.timbri9 || {}; if (Math.abs(p.cy - this.y) < 24) { this.preso = 1; if (T[this.n]) return; T[this.n] = 1; gm.anelli9 = Object.keys(T).length; gm.add(300); save.florins += 2; sfx('terzina'); gm.pop(this.x, this.y - 30, TIMBRI[(this.n - 1) % 9], 'y'); gm.wd.burst(this.x, this.y, 12); if (gm.anelli9 >= 9) { trofeo('novecerchi'); gm.p.maxHp++; gm.p.hp = gm.p.maxHp; gm.pop(p.cx, p.y - 26, 'BIGLIETTO COMPLETO!', 'g'); } } else if (!T[this.n]) sfx('no'); }
  draw(gm, cx, cy) { const X = this.x - cx, Y = this.y - cy; if (X < -30 || X > W + 30) return; const c = this.preso ? 'g' : this.fatto ? 'd' : 'y', r = 24, s = 7 + Math.sin(this.t * .06) * 2; for (let a = 0; a < 6.28; a += superG() ? .06 : .16) { const x = X + Math.cos(a) * s, y = Y + Math.sin(a) * r; rect(x - 2, y - 2, 4, 4, 'k'); } for (let a = 0; a < 6.28; a += superG() ? .06 : .16) { const x = X + Math.cos(a) * s, y = Y + Math.sin(a) * r; rect(x - 1, y - 1, 2, 2, Math.cos(a) < -.3 ? c : c === 'y' ? 'o' : c); } if (superG() && !this.fatto) alone(X, Y, 34, '#ffd040', .25); text(String(this.n), X - 4, Y - r - 11, c, 'k'); }
}
// La trave bassa: giù la testa.
class Trave {
  constructor(s, gm) { this.s = s; this.tipo9 = 'trave'; const R = gm.def.rotaie || [], q = R.filter(z => s.x >= z[0] && s.x < z[2]).sort((a, b) => Math.abs(quota(a, s.x) - s.y) - Math.abs(quota(b, s.x) - s.y))[0]; this.ry = q ? quota(q, s.x) : s.y; this.x = s.x - 5; this.w = 10; this.h = 60; this.y = this.ry - 92; }
  step(gm) { const p = gm.p, v = gm.v9; if (!v || p.dead) return; if (!this.vista && this.x - p.cx < 120 && this.x > p.cx) { this.vista = 1; gm.pop(p.cx, p.y - 24, 'GIÙ LA TESTA!', 'y'); sfx('voce3'); } if (Math.abs(p.cx - this.s.x) < 16 && !v.basso && p.feet > this.ry - 40 && p.y < this.ry - 26) { if (p.inv <= 0) sfx('colpo'); p.hurt(1, -1); } }
  draw(gm, cx, cy) { const X = this.s.x - cx, Y = this.ry - cy; if (X < -40 || X > W + 40) return; const s = Math.sin(gm.t * .05) * 1.5; rect(X - 1, 0, 2, Y - 60, 'k'); rect(X - 20 + s, Y - 62, 40, 26, 'k'); rect(X - 19 + s, Y - 61, 38, 24, '#8c5a2c'); rect(X - 19 + s, Y - 61, 38, 3, '#c89050'); for (let i = 0; i < 5; i++) rect(X - 17 + i * 8 + s, Y - 42, 4, 4, i & 1 ? 'k' : 'y'); textC2('GIÙ', X + s, Y - 55); }
}
const textC2 = (s, X, Y) => text(s, Math.round(X - s.length * 4), Math.round(Y), 'w');
// Il respingente: sonnecchia in mezzo al binario, lo si salta.
class Respinge {
  constructor(s, gm) { this.s = s; this.tipo9 = 'respinge'; const R = gm.def.rotaie || [], q = R.filter(z => s.x >= z[0] && s.x < z[2]).sort((a, b) => Math.abs(quota(a, s.x) - s.y) - Math.abs(quota(b, s.x) - s.y))[0]; this.ry = q ? quota(q, s.x) : s.y; this.x = s.x - 12; this.w = 24; this.h = 22; this.y = this.ry - 22; this.t = 0; }
  step(gm) { this.t++; const p = gm.p; if (p.dead) return; if (overlap(this, { x: p.x + 4, y: p.y + 14, w: p.w - 8, h: p.h - 16 })) { if (p.inv <= 0) { gm.pop(this.s.x, this.y - 10, 'ZZZ… AHIA!', 'r'); sfx('colpo'); if (gm.v9) { gm.v9.v = 1; } } p.hurt(1, -1); } if (this.t % 80 === 0 && Math.abs(p.cx - this.s.x) < 170) gm.wd.part(this.s.x + 8, this.y - 4, .2, -.4, 50, { ch: 'Z', c: 'w' }); }
  draw(gm, cx, cy) { const X = this.s.x - cx, Y = this.ry - cy + 2; if (X < -40 || X > W + 40) return; sprFeet('viaggi/respingente', X, Y, true); }
}
Object.assign(MAKE, { 'Ⓤ': s => new Sbuffo(s), 'Ⓕ': s => new Getto(s), 'Ⓡ': s => new Cerchio9(s), 'Ⓣ': (s, gm) => new Trave(s, gm), 'Ⓦ': (s, gm) => new Respinge(s, gm) });

// ---------- le mappe ----------
// Una grotta: soffitto e pavimento seguono i punti [colonna, soffitto, pavimento]; poi blocchi e cose.
const mettiR = (R, L) => { for (const [c, ...P] of L) for (const [x, y] of P) if (R[y] && R[y][x] !== undefined) R[y][x] = c; }, chiudi = R => R.map(r => r.join(''));
function grotta(w, h, P, blocchi, cose) {
  const R = Array.from({ length: h }, () => Array(w).fill('.')); for (let x = 0; x < w; x++) { let i = 0; while (i < P.length - 2 && x >= P[i + 1][0]) i++; const [a, b] = [P[i], P[i + 1]], k = clamp((x - a[0]) / (b[0] - a[0]), 0, 1), su = Math.round(a[1] + (b[1] - a[1]) * k), giu = Math.round(a[2] + (b[2] - a[2]) * k); for (let y = 0; y < h; y++) if (y < su || y >= giu) R[y][x] = '#'; }
  for (const [c, x, y, n, m] of blocchi) for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) if (R[y + j] && R[y + j][x + i] !== undefined) R[y + j][x + i] = c; mettiR(R, cose); return chiudi(R);
}
const fila = (x, y, n, dy = 0) => Array.from({ length: n }, (_, i) => [x + i, Math.round(y + dy * i)]);
const STIGE = grotta(196, 24, [[0, 1, 10], [14, 1, 11], [26, 1, 15], [42, 3, 21], [58, 9, 22], [74, 12, 22], [88, 8, 18], [100, 2, 13], [114, 1, 12], [128, 3, 20], [144, 11, 22], [160, 9, 20], [174, 3, 13], [186, 1, 11], [196, 1, 11]],
  [['#', 20, 6, 3, 2], ['#', 34, 8, 2, 6], ['#', 48, 12, 6, 2], ['#', 66, 15, 2, 3], ['#', 80, 13, 5, 2], ['#', 94, 8, 3, 3], ['#', 106, 5, 2, 4], ['#', 120, 8, 4, 2], ['#', 134, 12, 3, 5], ['#', 152, 15, 5, 2], ['#', 166, 12, 2, 4], ['X', 74, 12, 1, 5], ['X', 75, 12, 1, 5], ['»', 88, 9, 10, 3], ['˄', 104, 9, 2, 3], ['»', 143, 12, 8, 3], ['^', 50, 21, 4, 1], ['^', 108, 11, 3, 1], ['^', 154, 19, 4, 1]],
  [['S', [3, 9]], ['i', [6, 9]], ['$', ...fila(10, 6, 4), ...fila(24, 9, 4, .5), ...fila(38, 14, 4, .5), ...fila(49, 11, 4), ...fila(60, 18, 5), ...fila(77, 17, 3), ...fila(89, 10, 7), ...fila(108, 4, 4), ...fila(121, 7, 3), ...fila(138, 16, 4), ...fila(144, 13, 6), ...fila(170, 8, 5, -.4), ...fila(181, 5, 4)], ['o', [22, 5], [36, 18], [56, 11], [70, 20], [82, 12], [96, 4], [117, 11], [135, 19], [154, 13], [168, 7], [184, 8]], ['P', [35, 4], [73, 21], [150, 21]], ['+', [64, 20], [112, 10], [163, 18]], ['L', [97, 12]], ['T', [130, 18]], ['G', [57, 21], [102, 12], [140, 21]], ['E', [190, 10]],
    ['Ⓜ', [18, 5], [40, 12], [68, 17], [92, 5], [126, 12], [147, 17], [178, 7]], ['Ⓟ', [30, 14], [62, 21], [84, 12], [116, 11], [158, 14]], ['Ⓛ', [27, 6], [45, 17], [53, 15], [78, 20], [110, 7], [131, 9], [156, 11], [172, 10]], ['Ⓤ', [24, 13], [46, 20], [86, 17], [125, 17], [148, 21], [170, 14]], ['Ⓒ', [12, 10], [33, 17], [59, 21], [99, 12], [122, 16], [141, 21], [162, 19], [186, 10]]]);
const FLEGETONTE = grotta(186, 18, [[0, 1, 13], [20, 1, 14], [36, 1, 16], [52, 5, 17], [66, 7, 16], [80, 1, 15], [98, 1, 14], [112, 4, 17], [126, 6, 17], [140, 1, 16], [160, 1, 14], [186, 1, 13]],
  [['#', 16, 7, 3, 2], ['#', 30, 9, 2, 7], ['#', 42, 6, 2, 5], ['#', 58, 11, 5, 2], ['#', 72, 7, 2, 4], ['#', 86, 8, 6, 2], ['#', 104, 7, 2, 5], ['#', 118, 11, 4, 2], ['#', 134, 6, 2, 5], ['#', 146, 9, 6, 1], ['#', 164, 6, 2, 4], ['X', 121, 13, 1, 4], ['X', 122, 13, 1, 4], ['«', 80, 5, 10, 3], ['»', 52, 14, 8, 2], ['˅', 108, 6, 2, 5], ['»', 150, 10, 9, 2]],
  [['S', [3, 11]], ['i', [6, 12]], ['$', ...fila(10, 9, 4), ...fila(21, 11, 4), ...fila(35, 12, 4), ...fila(45, 13, 4), ...fila(53, 15, 6), ...fila(66, 12, 4), ...fila(80, 11, 5), ...fila(96, 9, 4), ...fila(110, 14, 4), ...fila(123, 15, 3), ...fila(138, 12, 4), ...fila(150, 11, 7), ...fila(170, 8, 5)], ['o', [17, 5], [31, 7], [50, 8], [61, 9], [76, 4], [88, 6], [101, 11], [116, 9], [128, 13], [147, 7], [165, 11]], ['P', [27, 2], [100, 2], [124, 15]], ['+', [48, 15], [94, 12], [142, 14]], ['L', [73, 13]], ['T', [144, 3]], ['G', [40, 15], [84, 14], [130, 16]], ['E', [180, 12]],
    ['Ⓢ', [23, 8], [38, 9], [55, 9], [70, 13], [82, 9], [98, 6], [114, 12], [131, 10], [143, 9], [157, 7], [172, 9]], ['Ⓟ', [26, 13], [60, 10], [90, 7], [148, 8], [168, 13]], ['Ⓕ', [14, 13], [34, 15], [46, 16], [64, 15], [78, 14], [96, 13], [111, 16], [127, 16], [139, 15], [154, 14], [162, 13]], ['Ⓜ', [92, 12], [160, 10]]]);
// Il cielo di Malebolge: guglie dal basso e rocce dall'alto, sempre con un varco largo.
const VOLO = (() => {
  const w = 300, h = 12, R = Array.from({ length: h }, () => Array(w).fill('.')), G = [[26, 0, 3], [40, 3, 0], [54, 2, 3], [70, 0, 5], [84, 5, 0], [97, 3, 3], [112, 0, 6], [126, 5, 1], [141, 2, 5], [156, 6, 0], [170, 3, 4], [186, 0, 6], [199, 5, 2], [213, 4, 4], [228, 0, 6], [242, 6, 1], [256, 3, 5], [268, 5, 3]];
  for (const [x, su, giu] of G) for (let i = 0; i < 4; i++) { const c = i === 0 || i === 3 ? 1 : 0; for (let y = 0; y < su + 2 - c; y++) if (su) R[y][x + i] = '#'; for (let y = h - giu + c; y < h; y++) if (giu) R[y][x + i] = '#'; }
  mettiR(R, [['S', [5, 6]], ['Ⓡ', [22, 6], [48, 7], [77, 8], [104, 6], [133, 8], [163, 9], [192, 6], [221, 5], [262, 6]], ['$', ...fila(12, 6, 5), ...fila(30, 5, 4, -.3), ...fila(43, 8, 4), ...fila(58, 6, 5), ...fila(72, 4, 4), ...fila(87, 9, 4), ...fila(100, 6, 3), ...fila(115, 3, 4), ...fila(129, 9, 3), ...fila(145, 5, 4), ...fila(159, 10, 4), ...fila(174, 6, 4), ...fila(188, 4, 3), ...fila(203, 8, 4), ...fila(216, 6, 4), ...fila(231, 3, 5), ...fila(245, 9, 4), ...fila(272, 7, 8)], ['o', [35, 9], [61, 3], [92, 4], [119, 9], [148, 10], [178, 3], [206, 5], [236, 9], [252, 4]], ['P', [70, 5], [156, 8], [242, 9]], ['+', [90, 10], [150, 4], [210, 10], [250, 10]], ['L', [122, 4]], ['T', [186, 4]], ['G', [80, 6], [160, 9], [224, 5]], ['E', [293, 8]],
    ['Ⓞ', [34, 4], [37, 5], [40, 8], [63, 8], [66, 7], [69, 9], [94, 8], [118, 6], [121, 7], [124, 8], [146, 8], [152, 6], [176, 9], [180, 7], [184, 9], [208, 7], [234, 6], [238, 8], [264, 9], [276, 4], [280, 9]], ['Ⓝ', [50, 4], [75, 9], [108, 3], [137, 4], [166, 10], [195, 9], [218, 9], [247, 5], [259, 4], [284, 6]], ['b', [102, 4], [130, 4], [182, 4], [226, 9]]]); for (let x = 285; x < w; x++) for (let y = 9; y < h; y++) R[y][x] = '#'; return chiudi(R);
})();
// La ferrovia: una penna che traccia i binari e lascia le cose sul percorso.
const [BINARIO, ROTAIE] = (() => {
  const h = 22, w = 760, R = Array.from({ length: h }, () => Array(w).fill('.')), T = []; let x = 0, y = 10 * 16; const set = (c, px, py) => { const tx = Math.floor(px / 16), ty = Math.floor(py / 16); if (R[ty] && R[ty][tx] === '.') R[ty][tx] = c; };
  const va = (n, dy = 0, o = '') => { const s = [x, y, x + n * 16, y + dy * 16]; T.push(s); [...o].forEach((c, i) => { if (c === ' ') return; const px = x + (i + .5) * n * 16 / o.length; set(c, px, quota(s, px) - ('$o+LPT'.includes(c) ? 30 : 1)); }); x = s[2]; y = s[3]; }, buco = (n, dy = 0, o = '$$$') => { [...o].forEach((c, i) => { const k = (i + .5) / o.length; if (c !== ' ') set(c, x + k * n * 16, y + dy * 16 * k - 34 - Math.sin(k * 3.14) * 26); }); x += n * 16; y += dy * 16; };
  const bivio = (su, giu) => { set('Ⓑ', x - 60, y - 1); const a = x, b = y; su(); const c = x, d = y; x = a; y = b; giu(); if (Math.abs(c - x) > 1 || Math.abs(d - y) > 1) throw new Error('scambio che non si chiude ' + [c, d, x, y]); };
  va(16, 0, ' S  Ⓙ   $$$  '); va(6, 2, '$$$'); va(12, 0, ' $o$ '); va(6, -2); va(9); buco(5); va(12, 0, '  $$$ '); va(5, 2); va(16, 0, '    Ⓦ    $ '); buco(4, -1); va(14, 0, ' $ $  Ⓣ   '); va(8, 3, '$$$'); va(12, 0, '    Ⓚ  o'); buco(5, 0, '$$$$');
  va(12, 0, ' G  $$  Ⓘ '); bivio(() => { va(8, -4, '$$$'); va(16, 0, ' $ Ⓣ  P $ '); va(8, 0); va(8, 4); }, () => { va(8, 2); va(10, 0, ' $ Ⓦ '); va(6, 0); va(8, 0, '  +  '); va(8, -2, '$$$'); });
  va(10, 0, '  Ⓙ '); buco(5, 1); va(7, 1, '$$'); buco(5, 1); va(7, 0, '$$'); buco(4, -1); va(12, -3, '$$$$'); va(14, 0, '   Ⓚ    $'); va(9, 3, '$ $ $'); buco(5, 0, '$o$'); va(15, 0, ' $  Ⓦ     '); va(12, 0, '  Ⓣ   $ '); va(10, 0, ' G   ');
  bivio(() => { va(10, -5, '$$$$'); va(9, 0, ' o '); buco(5); va(12, 0, ' Ⓚ  L '); va(10, 5, '$$$'); }, () => { va(10, 1); va(12, 0, '  Ⓣ   '); va(14, 0, '  Ⓦ  P '); va(10, -1, '$$$'); });
  va(9, 0, 'Ⓘ $$ '); buco(4, -1); va(7, -1); buco(4, -1); va(7, 0, '$$'); buco(6, 2, '$$$$'); va(10, 3, '$$$$'); va(12, 0, '  Ⓚ  '); buco(5); va(12, 0, ' Ⓣ    +'); va(8, -3); va(10, 0, ' G '); va(16, 0, '   Ⓦ    $ '); buco(5, 1); va(8, 1, '$$'); buco(6, 1, '$P$'); va(12, 0, '   Ⓚ  '); va(10, -4, '$$$$$'); va(10, 0, ' Ⓘ  '); buco(5, 2, '$$T$$'); va(14, 0, '  $$$ '); va(14, 2, '$$$$$$'); va(20, 0, '      E   Ⓙ ');
  const n = Math.ceil(x / 16); return [R.map(r => r.slice(0, n).join('')), T];
})();

const viaggio = o => ({ hero: 'dante', extra: true, spike: 'spine1', plat: 'pass_legno', guide: [], balla: ['comparse/pecora', 'comparse/gufo', 'nemici/turista', 'nemici/oca'], ...o });
export const VIAGGI = {
  stige: viaggio({ id: 'stige9', name: 'LO STIGE A NUOTO', sub: 'IL TRAGHETTO È IN SCIOPERO', viaggio: 'nuoto', biome: 'fogne', bg: 'sfondi/stige', music: 'bagliori', map: STIGE, serve: s => s.level >= 7, come: 'FINISCI L\'AVARIZIA', signs: ['VIETATO TUFFARSI. VIETATO ANCHE USCIRE.'],
    dice9: [[8, 'dante', 5, 'MAESTRO, IO NON SO NUOTARE!'], [15, 'virgilio', 2, 'HAI UNA PAPERA AL FIANCO. FIDATI DI LEI.'], [44, 'virgilio', 0, 'QUI SOTTO GLI IRACONDI SBUFFANO. SFRUTTALI.'], [72, 'dante', 3, 'UN MURO! CHI METTE UN MURO SOTT\'ACQUA?'], [104, 'dante', 1, 'HO BEVUTO. SA DI PIEDI.'], [150, 'virgilio', 4, 'QUASI ARRIVATI. LA PAPERA È STATA MAGNIFICA.']] }),
  lava: viaggio({ id: 'flegetonte9', name: 'IL FLEGETONTE', sub: 'BAGNO CALDO. MOLTO CALDO', viaggio: 'nuoto', lava: true, biome: 'dite', bg: 'sfondi/lava', music: 'dite', map: FLEGETONTE, serve: s => s.level >= 8, come: 'FINISCI DITE', signs: ['CREMA SOLARE OBBLIGATORIA. FATTORE MILLETRECENTO.'],
    dice9: [[7, 'dante', 5, 'MA QUESTA È LAVA!'], [12, 'virgilio', 0, 'TI HO SPALMATO DI UNGUENTO. NON CHIEDERE COSA C\'È DENTRO.'], [36, 'virgilio', 2, 'NON METTERE LA TESTA FUORI: I CENTAURI TIRANO.'], [80, 'dante', 3, 'LA CORRENTE VA DALL\'ALTRA PARTE!'], [120, '*', 1, 'CI SI ABITUA. COME ALLE TERME, MA PEGGIO.'], [160, 'dante', 6, 'HO IL NASO ABBRUSTOLITO.']] }),
  volo: viaggio({ id: 'volo9', name: 'GERIONE AIRLINES', sub: 'VOLO DI SOLA ANDATA', viaggio: 'volo', biome: 'malebolge', bg: 'sfondi/volo', music: 'finale', map: VOLO, serve: s => s.level >= 9, come: 'FINISCI MALEBOLGE', signs: [],
    dice9: [[10, 'virgilio', 0, 'ALLACCIA LE CINTURE. E NON GUARDARE GIÙ.'], [14, 'dante', 5, 'HO GUARDATO GIÙ.'], [42, 'dante', 3, 'OCHE! IN GITA! CON LE VALIGIE!'], [98, 'virgilio', 2, 'L\'AVVITAMENTO NON È COMPRESO NEL BIGLIETTO. È GRATIS.'], [150, 'dante', 1, 'C\'È UN MEDICO A BORDO? SERVE A ME.'], [200, 'virgilio', 4, 'STIAMO SORVOLANDO I BARATTIERI. SALUTA.'], [270, 'dante', 6, 'TERRA! FERMA! BELLISSIMA!']] }),
  binari: viaggio({ id: 'binari9', name: 'LA FERROVIA DELLE ANIME', sub: 'IN CARROZZA. ANZI, IN SCRITTOIO', viaggio: 'binari', biome: 'miniera', bg: 'sfondi/binari', music: 'treno', map: BINARIO, rotaie: ROTAIE, serve: s => s.level >= 5, come: 'FINISCI LA LUSSURIA', signs: [],
    dice9: [[9, 'dante', 5, 'IL MIO SCRITTOIO! CHI CI HA MESSO LE RUOTE?'], [16, 'virgilio', 2, 'IO. SCRIVEVI TROPPO LENTAMENTE.'], [42, 'dante', 3, 'MANCA UN PEZZO DI BINARIO!'], [100, 'virgilio', 0, 'QUI C\'È LO SCAMBIO: SU O GIÙ. TANTO È UGUALE.'], [190, 'dante', 1, 'HO SCRITTO TRE TERZINE. TUTTE STORTE.'], [300, 'virgilio', 4, 'IL TRENO È IN RITARDO. NOI INVECE CADIAMO PUNTUALI.'], [400, 'dante', 6, 'DOVE SONO I FRENI? MAESTRO? I FRENI?']] }),
};
PLUS.push(VIAGGI.binari, VIAGGI.stige, VIAGGI.lava, VIAGGI.volo);
// Dopo certi cerchi, prima di andare avanti, c'è il viaggio: una volta sola, poi si rifà quando si vuole dai livelli Plus.
const DOPO9 = { 3: 'secoli', 4: 'binari', 5: 'storia', 6: 'stige', 7: 'lava', 8: 'volo' };
export function passaViaggio(i, then) {
  const k = DOPO9[i], V = save.visti.viaggi = save.visti.viaggi || {}; if (!k || V[k] || (save.plus || {})[VIAGGI[k].id]) return then(); V[k] = 1; storeSave(); return new Card(VIAGGI[k], () => new Play(VIAGGI[k], { dopo: then }));
}
// I comandi di viaggio: una striscia piccola all'inizio.
const COME9 = { nuoto: ['{a} BRACCIATA {b} VERSI', 'LE FRECCE: NUOTI OVUNQUE'], volo: ['{a} AVVITAMENTO {b} VERSI', 'LE FRECCE: PILOTI GERIONE'], binari: ['{a} SALTI {giu} GIÙ LA TESTA', 'AGLI SCAMBI: SU OPPURE GIÙ'] };
export function hudViaggio(gm) {
  const d = gm.def, v = gm.v9; if (!d.viaggio || !v || gm.win) return; const y0 = 33;
  if (d.viaggio === 'volo') { const n = gm.anelli9 || 0; rect(W - 78, y0 - 1, 74, 11, 'k'); for (let i = 0; i < 9; i++) { rect(W - 76 + i * 8, y0 + 1, 7, 7, i < n ? 'y' : '#403858'); if (i < n) rect(W - 74 + i * 8, y0 + 3, 3, 3, 'k'); } }
  if (v.t < 260 && !save.visti['via' + d.viaggio] && !gm.talk) { const [s, z] = COME9[d.viaggio], w = 226, Y = H - 46 + Math.max(0, 14 - v.t) * 3 + Math.max(0, v.t - 246) * 3; rect(8, Y - 2, w, 28, 'k'); rect(9, Y - 1, w - 2, 26, '#282048'); rect(9, Y - 1, w - 2, 1, 'y'); ricco(s, 14, Y + 3, w - 6, 'w'); text(z, 14, Y + 15, 'y'); if (v.t === 259) save.visti['via' + d.viaggio] = 1; }
}
