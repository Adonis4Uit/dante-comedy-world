// I boss del cartone anni '30 (0.1.30): sono altri rispetto alle altre grafiche, e cambiano forma tre volte. Il primo, nella Selva, è la Luna: è scesa a terra, ha le scarpe e suona la tromba.
import { g, W, H, save, SUP, PAL, sign, clamp, rnd, rect, text, cartone, prontaS } from './core.js';
import { Boss, BOSSES } from './bosses.js';
import { sfx, play } from './audio.js';
import { battito30, occhi30, INK30 } from './cartone.js';

const TERRA30 = 160;
// Un disegno del cartone che non è un fotogramma del gioco: x al centro, y ai piedi.
export function figura30(n, x, y, flip, sx = 1, sy = 1, rot = 0, bianco = false, a = 1) {
  const m = SUP && SUP.f['cart/' + n]; if (!m || !prontaS(m)) return false; const z = m[7], im = SUP.img[m[0]], w = m[3] / z, h = m[4] / z, ax = m[5] / z + 32, ay = m[6] / z + 64; g.save(); g.globalAlpha *= a; g.translate(x, y); if (rot) { g.translate(0, -30); g.rotate(rot); g.translate(0, 30); } g.scale(flip ? -sx : sx, sy); g.drawImage(im, m[1], m[2], m[3], m[4], -ax, -ay, w, h);
  if (bianco) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .55 * a; g.drawImage(im, m[1], m[2], m[3], m[4], -ax, -ay, w, h); } g.restore(); return true;
}
// Note, stelle e macchie d'inchiostro: piccole, nere di contorno e con gli occhi.
export const nota30 = (s, X, Y, t) => { const x = X + 5, y = Y + 7, k = Math.sin(t * .3) * .25; g.save(); g.translate(x, y); g.rotate(k); g.fillStyle = INK30; g.beginPath(); g.ellipse(0, 2, 7, 5.4, -.3, 0, 7); g.fill(); g.fillRect(4.6, -15, 2, 17); g.beginPath(); g.moveTo(5, -15); g.quadraticCurveTo(13, -12, 11, -4); g.quadraticCurveTo(10, -9, 5, -9.5); g.fill(); occhi30(0, 1.6, 2, s.vx < 0 ? -1 : 1); g.restore(); };
const stella30 = (s, X, Y, t) => { g.save(); g.translate(X + 6, Y + 6); g.rotate(t * .12 * (s.vx < 0 ? -1 : 1)); for (const [r, c] of [[9.4, INK30], [7.4, '#f4b62c']]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * .6283 - 1.57, q = i & 1 ? r * .52 : r; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fill(); } g.rotate(-t * .12 * (s.vx < 0 ? -1 : 1)); occhi30(0, -.4, 1.9, s.vx < 0 ? -1 : 1); g.restore(); };
export const macchia30 = (s, X, Y, t) => { const k = Math.min(1.35, 1 + Math.abs(s.vy) * .09); g.save(); g.translate(X + 6, Y + 6); g.rotate(Math.atan2(s.vy, s.vx)); g.scale(k, 1 / k); g.fillStyle = INK30; g.beginPath(); g.arc(0, 0, 7, 0, 7); g.fill(); g.beginPath(); g.arc(-8, 1 + Math.sin(t * .4), 2.6, 0, 7); g.fill(); g.restore(); occhi30(X + 6, Y + 5, 2, s.vx < 0 ? -1 : 1); };
// La pozza d'inchiostro: resta a terra un poco, scotta.
export const pozza30 = (s, X, Y) => { const k = Math.min(1, s.life / 30, (s.t || 0) / 6); g.fillStyle = INK30; g.beginPath(); g.ellipse(X + s.w / 2, Y + s.h, s.w * .6 * k, 3.4 * k, 0, 0, 7); g.fill(); for (let i = 0; i < 3; i++) { const u = ((s.t || 0) * .05 + i * .33) % 1; g.beginPath(); g.arc(X + 3 + i * 6, Y + s.h - 1 - u * 5, 1.6 * (1 - u) * k, 0, 7); g.fill(); } };

export class Luna30 extends Boss {
  constructor(gm) { super(gm, { name: 'LA LUNA PIENA', hp: 7, w: 40, h: 46, x: 226, y: -70, face: -1, st: 'scende', vuln: false }); this.fase = 1; this.n = 0; this.sq = 0; this.nofin = true; this.fr = 0; this.rot = 0; this.buio = 0; gm.wd.senzaLuna = true; this.fermo30 = ['seduta', 'seduto', 'satolla']; }
  get c() { return this.x + this.w / 2; }
  get piedi() { return this.y + this.h; }
  va(st) { this.st = st; this.k = 0; this.rot = 0; }
  aim() { this.face = sign(this.gm.p.cx - this.c) || -1; }
  cade(g0 = .28) { this.vy += g0; this.y += this.vy; this.x = clamp(this.x + this.vx, 4, W - this.w - 4); if (this.piedi >= TERRA30) { const v = this.vy; this.y = TERRA30 - this.h; this.vy = 0; if (v > 1.5) { this.sq = -.34; sfx('atterra'); for (const d of [-1, 1]) this.gm.wd.part(this.c + d * 16, TERRA30, d * .8, 0, 16, { f: 'fumo' }); } return true; } return false; }
  onde(v = 2) { const wd = this.gm.wd; sfx('botta'); wd.shake = 16; for (const d of [-1, 1]) wd.shots.push({ kind: 'terra', f: 'terra', noflip: true, hard: true, x: this.c - 6 + d * 18, y: TERRA30 - 9, w: 12, h: 9, vx: d * v, vy: 0, life: 150, from: 'e' }); }
  hurt(n, gm) {
    if (this.flash > 0 || this.gone || this.dying || !this.vuln) return; if (this.fase < 3 && this.hp - n <= 0) { this.hp = 0; this.flash = 14; sfx('colpo'); gm.stop = 6; gm.wd.shots = gm.wd.shots.filter(s => s.from === 'p'); this.vuln = false; this.vx = 0; this.va('muta'); gm.add(500); return; }
    super.hurt(n, gm); this.sq = .2;
  }
  // Fra una fase e l'altra si trasforma davanti a tutti: niente dialoghi, niente cure, solo elastico.
  muta() {
    const k = this.k, gm = this.gm; this.cade(); this.face = -1;
    if (this.fase === 1) {
      this.fr = k < 46 ? 4 : 5; this.sq = k < 46 ? Math.sin(k * .5) * .2 : this.sq; if (k === 46) { sfx('denti') || sfx('colpaccio'); gm.pop(this.c, this.y - 6, 'GNAM!', 'y'); gm.wd.shake = 10; for (let i = 0; i < 14; i++) gm.wd.part(this.c + 14, this.y + 8, rnd(3) - .6, -rnd(3), 36, { c: i & 1 ? 'e' : 'n', s: 2, g: .14 }); }
      if (k === 84) gm.pop(this.c, this.y - 6, 'CHI È STATO?', 'w'); if (k > 124) { this.fase = 2; this.name = 'LO SPICCHIO'; this.hp = this.max = 7; this.vuln = true; this.n = 0; sfx('eroe'); this.va('ride'); }
    } else {
      this.fr = 10; if (k === 2) { sfx('bolla9'); gm.pop(this.c, this.y - 6, 'MI SCIOLGO…', 'w'); } this.squ = Math.min(1, k / 90); if (k % 6 === 0) gm.wd.part(this.c + rnd(30) - 15, this.y + 20, 0, 1, 26, { c: 'k', s: 3, g: .1 }); this.buio = Math.min(1, k / 90);
      if (k > 104) { this.fase = 3; this.name = 'LA LUNA NUOVA'; this.hp = this.max = 8; this.vuln = true; this.nofin = false; this.n = 0; this.squ = 0; this.sq = .5; sfx('ruggito'); gm.wd.shake = 20; gm.pop(160, 60, 'BUIO IN SALA!', 'y'); this.va('ghigna'); }
    }
  }
  ai() {
    const gm = this.gm, wd = gm.wd, p = gm.p; this.k++; this.sq *= .86; if (this.fase === 3) this.buio = Math.max(.5, this.buio - .005); const F = this.hp <= this.max / 2, B = battito30();
    if (this.st === 'muta') { this.muta(); return; }
    if (this.st === 'scende') { this.fr = 0; if (this.cade(.2) && this.k > 20) { this.vuln = true; this.onde(1.7); gm.pop(this.c, this.y - 8, 'TA-DÀ!', 'y'); this.va('suona'); } return; }
    // ---------- prima fase: la tromba ----------
    if (this.fase === 1) {
      if (this.st === 'suona') {
        this.cade(); this.vx = 0; if (this.k === 1) { this.aim(); this.q0 = B.q; this.note = 0; } const tocca = B.q !== this.q0 && (F || (B.q & 1)); this.fr = this.k - (this.soffio || -99) < 16 ? 1 : 0;
        if (tocca && this.k > 14) { this.soffio = this.k; this.sq = .22; sfx(this.note & 1 ? 'terzina' : 'rima'); const alta = this.note % 3 === 1; wd.shots.push({ kind: 'nota30', art: nota30, x: this.c + this.face * 30 - 5, y: alta ? 104 : 138, w: 11, h: 12, vx: this.face * (F ? 2 : 1.6), vy: 0, onda30: alta ? 9 : 5, y0: alta ? 104 : 138, life: 210, from: 'e', chi: 'boss' }); this.note++; } this.q0 = B.q; if (this.note >= (F ? 6 : 4)) this.va('carica');
      } else if (this.st === 'carica') { this.cade(); this.fr = 2; this.sq = -.1 - Math.sin(this.k * .6) * .05; if (this.k > 26) { this.aim(); const d = p.cx - this.c; this.vx = clamp(d / 46, -3, 3); this.vy = -6.3; this.sq = .3; sfx('salto'); this.va('balzo'); } }
      else if (this.st === 'balzo') { this.fr = 2; if (this.cade(.27) && this.k > 4) { this.vx = 0; this.onde(F ? 2.5 : 2); this.n++; this.va(F && this.n & 1 ? 'carica' : 'seduta'); } }
      else if (this.st === 'seduta') { this.cade(); this.fr = 3; if (this.k > (F ? 46 : 70)) { this.aim(); this.va('suona'); } }
    }
    // ---------- seconda fase: lo spicchio, che è un bumerang ----------
    else if (this.fase === 2) {
      if (this.st === 'ride') { this.vx = 0; this.cade(); this.aim(); this.fr = 6; if (this.k > (F ? 24 : 42)) this.va(this.n++ % 2 ? 'stelle' : 'gira'); }
      else if (this.st === 'gira') {
        this.fr = 7; if (this.k === 1) { this.vx = this.vy = 0; this.x0 = this.c; this.d0 = this.face; sfx('fionda') || sfx('verso'); } const T = F ? 96 : 120, u = this.k / T, a = u * Math.PI * 2, R = this.d0 > 0 ? W - 30 - this.x0 : this.x0 - 30; this.rot = this.k * .42 * this.d0; this.x = this.x0 + this.d0 * R * (1 - Math.cos(a)) / 2 - this.w / 2; this.y = TERRA30 - this.h - Math.sin(a) * (this.n % 4 > 1 ? -62 : 62) - (this.n % 4 > 1 ? 62 : 0) * Math.sin(u * Math.PI); this.y = Math.min(this.y, TERRA30 - this.h); if (this.k % 9 === 0) sfx('verso'); if (u >= 1) { this.y = TERRA30 - this.h; this.x = this.x0 - this.w / 2; this.sq = -.2; this.va(F && !this.bis ? 'gira' : 'seduto'); this.bis = !this.bis; }
      } else if (this.st === 'stelle') { this.cade(); this.fr = this.k % 26 < 14 ? 8 : 6; if (this.k % 26 === 5) { const i = Math.floor(this.k / 26); sfx('fiorino'); this.sq = .15; wd.shots.push({ kind: 'stella30', art: stella30, solid: true, bounce: 3.1, x: this.c + this.face * 18 - 6, y: this.y + 8, w: 12, h: 12, vx: this.face * (1.1 + i * .45), vy: -2.6, g: .13, life: 190, from: 'e', chi: 'boss' }); } if (this.k > (F ? 104 : 78)) this.va('seduto'); }
      else if (this.st === 'seduto') { this.vx = 0; this.cade(); this.fr = 9; if (this.k > (F ? 34 : 54)) this.va('ride'); }
    }
    // ---------- terza fase: luna nuova. È tutta nera, e si porta via la luce ----------
    else {
      if (this.st === 'ghigna') { this.vx = 0; this.cade(); this.aim(); this.fr = 11; if (this.k > (F ? 28 : 46)) this.va(['risucchia', 'sputa', 'salta'][this.n++ % 3]); }
      else if (this.st === 'risucchia') { this.cade(); this.fr = this.k < 18 ? 13 : 12; if (this.k === 18) { sfx('ululato'); this.aim(); } if (this.k > 18 && this.k < 120) { this.sq = Math.sin(this.k * .5) * .05; const d = this.c - p.cx; if (!p.dead && Math.abs(d) > 10) { const x = p.x + sign(d) * (F ? 1.05 : .85) * (p.ground ? 1 : .7); if (wd.fits(x, p.feet, p.w, p.h)) p.x = x; } if (this.k % 4 === 0) wd.part(this.c + this.face * (60 + rnd(90)), this.y + rnd(46), -this.face * 3.4, 0, 22, { c: 'k', s: 2 }); } if (this.k > 132) this.va('satolla'); }
      else if (this.st === 'satolla') { this.cade(); this.fr = 13; this.sq = -.12; if (this.k > 40) this.va('ghigna'); }
      else if (this.st === 'sputa') { this.cade(); this.aim(); this.fr = this.k % 22 > 8 ? 13 : 11; if (this.k % 22 === 10) { sfx('bolla9'); this.sq = .2; const d = clamp((p.cx - this.c) / 60, -3, 3); wd.shots.push({ kind: 'macchia30', art: macchia30, solid: true, x: this.c + this.face * 18 - 6, y: this.y + 12, w: 12, h: 12, vx: d + rnd(.6) - .3, vy: -4.2, g: .15, life: 160, from: 'e', chi: 'boss', macchia: 1 }); } if (this.k > (F ? 92 : 70)) this.va('ghigna'); }
      else if (this.st === 'salta') { if (this.k < 24) { this.cade(); this.fr = 11; this.sq = -.18; } else { if (this.k === 24) { this.aim(); this.vx = clamp((p.cx - this.c) / 44, -3.2, 3.2); this.vy = -6.4; this.sq = .34; this.buio = 1; sfx('salto'); } this.fr = 12; if (this.cade(.28) && this.k > 30) { this.vx = 0; this.onde(F ? 2.6 : 2.1); this.va('ghigna'); } } }
    }
  }
  touch() { if (this.st === 'scende' || this.st === 'muta' || this.st === 'seduta' || this.st === 'seduto') return; super.touch(); }
  end() { this.vx = 0; this.cade(); this.buio = Math.max(0, this.buio - .02); this.fr = this.dying < 46 ? 14 : 15; if (this.dying < 46) this.sq = Math.sin(this.dying) * .06; if (this.dying === 46) { sfx('tuono'); this.gm.flash = 12; this.gm.pop(this.c, this.y - 8, 'MI ARRENDO!', 'w'); } if (this.dying > 150) { this.gone = true; this.gm.wd.senzaLuna = false; this.gm.nextBoss(); } }
  // Il buio: resta la luce attorno a chi gioca; della luna nuova si vedono solo gli occhi e il ghigno.
  drawBuio(cx, cy) {
    const a = this.buio; if (a < .02) return; const p = this.gm.p, c = Luna30.tela || (Luna30.tela = document.createElement('canvas')); if (c.width !== 640) { c.width = 640; c.height = 360; } const q = c.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, 640, 360); q.fillStyle = INK30; q.fillRect(0, 0, 640, 360); q.globalCompositeOperation = 'destination-out'; const L = [[p.cx - cx, p.cy - cy, 46]]; if (p.partner && p.trail && p.trail[0]) L.push([p.trail[0].x - cx, p.trail[0].y - 16 - cy, 30]); for (const s of this.gm.wd.shots) L.push([s.x + s.w / 2 - cx, s.y + s.h / 2 - cy, 13]); if (this.fr === 12 || this.dying) L.push([this.c - cx, this.y + 26 - cy, 40]);
    for (const [x, y, r] of L) { q.beginPath(); for (let i = 0; i <= 72; i++) { const b = i / 72 * 6.283, R = (r + Math.sin(b * 9 + (this.t >> 3)) * .9) * 2; q.lineTo(x * 2 + Math.cos(b) * R, y * 2 + Math.sin(b) * R); } q.fill(); } g.save(); g.globalAlpha = Math.min(.94, a); g.drawImage(c, 0, 0, W, H); g.restore(); if (a > .62 && !this.dying && this.fr === 11) occhi30(this.c - cx + this.face * 7, this.piedi - 46 - cy, 5, this.face);
  }
  draw(cx, cy) {
    const s = this.squ ? 1 - this.squ * .62 : 1, k = this.sq, X = this.c - cx, Y = this.piedi - cy + 1, b = this.st === 'muta' || this.dying ? 0 : Math.sin(battito30().u * 6.283) * .035; figura30('luna' + this.fr, X, Y, this.face > 0, (1 - k * .7 - b) * (this.squ ? 1 + this.squ * .5 : 1), (1 + k + b) * s, this.rot, !!(this.flash & 2));
  }
}
// Quali capi ha il cartone, e dove. Gli altri posti tengono i loro, inchiostrati.
export const BOSS30 = { luna: [Luna30] }, DOVE30 = { selva: 'luna' };
export const capiDi = gm => gm.boss30 ? BOSS30[gm.boss30] : BOSSES[gm.def.boss];
export function scegliBoss30(gm) { gm.boss30 = cartone() && !gm.def.alt && SUP.f['cart/luna0'] ? DOVE30[gm.def.id] || '' : ''; return gm.boss30; }
export const DETTI30 = { luna: [['DANTE', 'dante3', 'LA LUNA È SCESA A TERRA. E HA LE SCARPE.'], ['VIRGILIO', 'virgilio0', 'SUONA LA TROMBA DA STANOTTE. I VICINI HANNO FATTO UN ESPOSTO.'], ['DANTE', 'dante7', 'E PERCHÉ GUARDA ME?'], ['VIRGILIO', 'virgilio1', 'CERCA UN TAMBURO.']] };
// Ogni passo: le note ondeggiano, le macchie che toccano terra diventano pozze.
export function passoColpi30(gm) { for (const s of gm.wd.shots) { if (s.torna30) s.vx += s.torna30; if (s.onda30) s.y = s.y0 + Math.sin((s.t || 0) * .13) * s.onda30; if (s.macchia && s.life <= 0) { sfx('bolla9'); if (s.pozza === 'fuoco') gm.wd.shots.push({ kind: 'vampa30', art: s.art, alta: 15, hard: true, x: s.x - 2, y: TERRA30 - 13, w: 14, h: 13, vx: 0, vy: 0, life: 80, from: 'e', chi: 'boss' }); else gm.wd.shots.push({ kind: 'pozza30', art: pozza30, hard: true, x: s.x - 4, y: TERRA30 - 7, w: 20, h: 7, vx: 0, vy: 0, life: 130, from: 'e', chi: 'boss' }); s.macchia = 0; } } }
