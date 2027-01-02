// Sigla d'apertura: chi presenta, i personaggi uno per uno, la gran corsa e il titolo. Si salta con qualsiasi tasto.
import { dueM } from './lingua.js';
import { conScelta } from './prima.js';
import { g, W, H, PAL, spr, sprBody, sprFeet, sprPart, rect, text, textC, wrap, fade, hit, rnd, frameSize, clamp, apparecchia, superG, cartone } from './core.js';
import { play, sfx, initAudio } from './audio.js';
import { drawBolt } from './world.js';
import { tasto, tastoW } from './quadri.js';
import { app, go, logo, bigText, Loading, CREDITO } from './scenes.js';

// Nel browser il suono parte solo dopo un tocco: ecco la gettoniera.
export class Gettone {
  constructor() { this.cinema = true; this.t = 0; app.ui = 'menu'; }
  tap() { return true; }
  step() { this.t++; if (this.via) { if (++this.via > 34) { this.via = -999; go(() => conScelta(() => new Sigla(() => new Loading()))); } return; } if (hit.a || hit.b || hit.c || hit.d || hit.start) { initAudio(); sfx('fiorino'); this.via = 1; } }
  draw() {
    const t = this.t; for (let i = 0; i < 46; i++) { const a = i * 2.4 + t * .004, r = (i * 7 + t * .5) % 190; rect(160 + Math.cos(a) * r, 84 + Math.sin(a) * r * .7, 2, 2, ['r', 'o', 'y'][i % 3]); }
    logo(160, 2, .8);
    // Feritoia e fiorino.
    rect(140, 112, 40, 26, 'k'); rect(141, 113, 38, 24, 'l'); rect(143, 115, 34, 20, 'd'); rect(157, 118, 6, 14, 'k'); rect(158, 119, 4, 12, (t >> 4) & 1 ? 'r' : 'R');
    const v = this.via > 0 ? this.via : 0, y = 104 + (v ? Math.min(20, v) : Math.sin(t * .08) * 3), k = (t >> 2) & 3; if (v < 22) { const w = v ? 4 : [14, 8, 3, 8][k]; rect(160 - w / 2 - 1, y, w + 2, 16, 'k'); rect(160 - w / 2, y + 1, w, 14, 'y'); rect(160 + w / 2 - 1, y + 1, 1, 14, 'o'); }
    if (v || (t >> 5) & 1) textC(v ? 'GRAZIE, NIENTE RESTO' : 'INSERISCI UN FIORINO', 146, 'w'); if (!v) textC('(TOCCA O PREMI UN TASTO)', 157, 'l'); textC(CREDITO, 170, 'o');
  }
}

const CARTE = [
  ['dante', 'DANTE', 'POETA. ANSIOSO. SI È PERSO.', 'o', 'r'], ['bea', 'BEATRICE', 'SANTA. MA NON TROPPO.', 'p', 'm'], ['virgilio', 'VIRGILIO', 'GUIDA TURISTICA. DA 1300 ANNI.', 'c', 'u'],
  ['pietro', 'SAN PIETRO', 'PORTINAIO. MOLTO SEVERO.', 'y', 'o'], ['fiere', 'LE TRE FIERE', 'SONO ALLEGORIE. MORDONO.', 'g', 'G'], ['caronte', 'CARONTE', 'SOLO CONTANTI.', 't', 'n'],
  ['minosse', 'MINOSSE', 'AVANTI IL PROSSIMO!', 'v', 'n'], ['cerbero', 'CERBERO', 'TRE BOCCHE. ZERO BISCOTTI.', 'B', 'b'], ['lucifero', 'LUCIFERO', 'TRE TESTE. NESSUNA D\'ACCORDO.', 'r', 'R'],
];
const BAR = 80, T1 = BAR * 2, T2 = T1 + BAR * CARTE.length, T3 = T2 + BAR * 3, FINE = T3 + 290;
// I raggi del titolo in 2.5D e in Rubber hose: spicchi veri, col bordo netto (0.1.31). A 8 e 16 bit restano a quadretti.
function raggi31(t) {
  const c = cartone(), [f1, f2, f3] = c ? ['#d8434a', '#e9a24a', '#f6d48a'] : ['#8a1410', '#c83410', '#f08a1c']; g.save(); g.fillStyle = f1; g.fillRect(0, -4, W, H + 8); g.translate(160, 96); g.rotate(t * .008); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 260, Math.sin(a) * 260); g.lineTo(Math.cos(a + .262) * 260, Math.sin(a + .262) * 260); g.closePath(); g.fillStyle = f2; g.fill(); if (c) { g.lineWidth = 1.4; g.strokeStyle = '#3a0f1c'; g.stroke(); } }
  const q = g.createRadialGradient(0, 0, 10, 0, 0, 150); q.addColorStop(0, f3); q.addColorStop(1, 'rgba(255,200,90,0)'); g.globalAlpha = c ? .55 : .7; g.fillStyle = q; g.fillRect(-260, -260, 520, 520); g.restore();
}
export class Sigla {
  constructor(then) { this.cinema = true; this.then = then; this.t = 0; this.shake = 0; app.ui = 'menu'; play('sigla'); apparecchia([...CARTE.map(c => 'sigla/' + c[0]), 'sfondi/carica', 'sfondi/discesa', 'titolo/luci', 'titolo/logo', ...[1, 2, 3, 4, 5, 6].map(n => 'sfondi/fumetto' + n)]); }
  tap() { return true; }
  step() {
    const t = ++this.t; if (this.shake) this.shake--;
    if (t === 74) { sfx('tuono'); this.shake = 20; } if (t < 60 && t % 7 === 0 && t / 7 < 9) sfx('colpo');
    for (const k of [T3 + 10, T3 + 26, T3 + 42]) if (t === k) { sfx('botta'); this.shake = 12; } if (t === T3 + 80) sfx('riff');
    if (!this.done && (t > FINE || (t > 14 && (hit.a || hit.b || hit.start)))) { this.done = true; go(this.then); }
  }
  draw() {
    const t = this.t, s = this.shake ? ((this.shake >> 1) & 1 ? 2 : -2) : 0; g.save(); g.translate(0, s);
    if (t < T1) this.presenta(t); else if (t < T2) this.carta(CARTE[Math.floor((t - T1) / BAR)], (t - T1) % BAR, Math.floor((t - T1) / BAR)); else if (t < T3) this.corsa(t - T2); else this.titolo(t - T3);
    g.restore(); if (t < 200) { const w = tastoW('start'); text(dueM('SALTA', 'SKIP'), W - 48 - w, H - 13, 'l'); tasto('start', W - 5 - w, H - 15); }
  }
  presenta(t) {
    for (let i = 0; i < 50; i++) if ((t + i * 7) % 60 > 12) rect((i * 71) % W, (i * 43) % H, 1, 1, 'wcy'[i % 3]);
    const N = 'ADONIS4U'; for (let i = 0; i < N.length; i++) { const k = t - 6 - i * 7; if (k > 0) big(N[i], 52 + i * 27, 62 - Math.max(0, 8 - k) * 12); }
    if (t > 74 && t < 92) { drawBolt(160, 60, t); if (t < 80 && t & 1) { g.globalAlpha = .45; g.fillStyle = '#fcfcfc'; g.fillRect(0, -4, W, H + 8); g.globalAlpha = 1; } }
    if (t > 80) { bigText('PRESENTA', 96, 104, (t >> 3) & 1 ? 'w' : 'c'); const [a] = frameSize('scena/chitarrar'); spr('scena/chitarrar', 26 - (a >> 1), 58 + ((t >> 3) & 1)); spr('scena/chitarraf', 294 - (a >> 1), 58 + ((t >> 3) & 1)); }
    if (t > 100) textC('UN GIOCO DI ADONIS4U', 138, 'y');
  }
  carta([id, nome, dice, c1, c2], k, i) {
    const f = 'sigla/' + id, [a, b] = frameSize(f), dx = i & 1 ? 1 : -1, q = k < 10 ? (10 - k) ** 2 * 2.2 : 0; rect(0, -4, W, H + 8, c2);
    // Raggi veloci in diagonale dietro al personaggio.
    if (superG()) { g.fillStyle = PAL[c1] || c1; for (let j = -3; j < 8; j++) { const x = j * 62 + (this.t * 3.2 * -dx % 62 + 62) % 62; g.beginPath(); g.moveTo(x, -4); g.lineTo(x + 30, -4); g.lineTo(x + 30 + 64, H + 4); g.lineTo(x + 64, H + 4); g.fill(); } const G = g.createRadialGradient(i & 1 ? W - 60 : 60, 100, 10, i & 1 ? W - 60 : 60, 100, 230); G.addColorStop(0, 'rgba(255,255,255,.35)'); G.addColorStop(.35, 'rgba(255,255,255,0)'); G.addColorStop(1, 'rgba(0,0,30,.5)'); g.fillStyle = G; g.fillRect(0, -4, W, H + 8); } else for (let y = -4; y < H + 4; y += 4) { const o = ((y * 3 + this.t * 7 * -dx) % 96 + 96) % 96; for (let x = -96; x < W; x += 96) rect(x + o + (y & 4 ? 9 : 0), y, 46, 4, c1); }
    rect(0, -4, W, 22, 'k'); rect(0, H - 18, W, 24, 'k');
    const px = (i & 1 ? W - a - 14 : 14) + dx * q, py = H - 18 - b + (k > 20 && (k >> 3) & 1 ? 1 : 0); if (k < 16) spr(f, px + 4, py, false, PAL.k); spr(f, px, py);
    const x0 = i & 1 ? 12 : W - 12, w = nome.length * 16, nx = i & 1 ? x0 : x0 - w, z = k < 14 ? (14 - k) ** 2 * 1.6 : 0; if (k > 4) bigText(nome, clamp(nx, 4, W - w - 4) - dx * z, 40, 'w');
    if (k > 22) { const lw = Math.min(172, W - a - 34), l = wrap(dice, Math.floor((lw - 10) / 8)), lx = i & 1 ? 12 : W - lw - 12; rect(lx, 70, lw, 8 + l.length * 11, 'k'); l.forEach((r, j) => text(r, lx + 6, 75 + j * 11, 'y')); }
    if (k < 3) { g.globalAlpha = .45; g.fillStyle = '#fcfcfc'; g.fillRect(0, -4, W, H + 8); g.globalAlpha = 1; }
  }
  // Prima i mostri inseguono gli eroi; poi Beatrice si gira con la chitarra.
  corsa(k) {
    const back = k > 128, bg = back ? 'sfondi/acheronte' : 'sfondi/selva', b = back ? 'acheronte' : 'selva', v = back ? -1 : 1, off = ((k * 1.5 * v) % (W * 2) + W * 2) % (W * 2);
    for (let i = -1; i < 3; i++) spr(bg, i * W - off, 0, (i & 1) !== 0); const go2 = ((k * 4 * v) % 32 + 32) % 32; for (let x = -32; x < W + 32; x += 32) { sprPart(b + '_top', 0, 0, 32, 16, x - go2, 140); sprPart(b + '_fill', 0, 0, 32, 32, x - go2, 156); }
    const R = i => (k >> 2) + i, y = i => 141 - ((k + i * 5) % 12 < 6 ? 2 : 0);
    if (!back) {
      const e = Math.min(0, k * 3 - 150); for (const [f, x, fl, n] of [['boss/lucifero', -10, true, 0], ['boss/cerbero', 50, true, 1], ['boss/caronte', 92, true, 2], ['boss/leone', 128, true, 3], ['nemici/pipistrello', 104, true, 4]]) sprFeet(f + (R(n) & 1), x + e * .8, n === 4 ? 80 + Math.sin(k * .3) * 8 : y(n), fl);
      sprBody('virgilio/corsa' + (R(0) >> 1 & 1), 186, y(5)); sprBody('dante/corsa' + (R(1) & 3), 226, y(6)); sprBody('bea/corsa' + (R(2) & 3), 272, y(7)); if (k > 30) bigText('AAAAAH!', 168, 74 + ((k >> 2) & 1) * 2, 'y');
    } else {
      const e = k - 128; for (const [f, x, n] of [['boss/lucifero', 40, 0], ['boss/cerbero', 86, 1], ['boss/caronte', 124, 2], ['boss/leone', 164, 3], ['nemici/pipistrello', 130, 4]]) sprFeet(f + (R(n) & 1), x - e * .55, n === 4 ? 78 + Math.sin(k * .3) * 8 : y(n), false);
      const X = Math.max(214, 340 - e * 5); if (e < 100) for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283, r = (e * 3) % 90; rect(X - 6 + Math.cos(a) * r, 122 + Math.sin(a) * r, 3, 3, i & 1 ? 'y' : 'r'); } sprBody('bea/sfreccia', X, y(5) - 6, true); sprBody('dante/corsa' + (R(1) & 3), X + 50, y(6), true); sprBody('virgilio/corsa' + (R(0) >> 1 & 1), X + 84, y(7), true); if (e > 14) bigText('DRAAANG!', 96, 40 + ((k >> 2) & 1) * 2, (k >> 2) & 1 ? 'r' : 'y');
    }
    if (k === 128 || k === 129) { g.globalAlpha = .45; g.fillStyle = '#fcfcfc'; g.fillRect(0, -4, W, H + 8); g.globalAlpha = 1; }
  }
  titolo(k) {
    rect(0, -4, W, H + 8, 'R'); if (superG()) raggi31(this.t); else for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283 + this.t * .008; for (let r = 30; r < 220; r += 5) rect(160 + Math.cos(a) * r, 96 + Math.sin(a) * r, 2 + r / 16, 2 + r / 16, i & 1 ? 'r' : 'o'); }
    for (const [f, x] of [['sigla/dante', 8], ['sigla/virgilio', 214], ['sigla/bea', 113]]) { const [, b] = frameSize(f); spr(f, x, H - 14 - b + 30 + Math.max(0, 24 - k) * 5 + ((k + x) % 40 < 20 ? 0 : 1)); }
    if (k > 6) { const u = clamp((k - 6) / 22, 0, 1), z = .86 + (1 - u) * (1 - u) * 1.6; logo(160, 2 - (z - .86) * 40, z); if (k > 28 && k < 34) { g.globalAlpha = .5 - (k - 28) / 12; rect(0, -4, W, H + 8, 'w'); g.globalAlpha = 1; } }
    rect(0, H - 16, W, 20, 'k'); if (k > 60) textC(CREDITO, H - 11, 'y'); if (k < 3) { g.globalAlpha = .45; g.fillStyle = '#fcfcfc'; g.fillRect(0, -4, W, H + 8); g.globalAlpha = 1; }
  }
}
