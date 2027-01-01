// Gente nuova: metronotte, critico, turista, burocrate, libro cattivo e le comparse che chiacchierano sullo sfondo.
import { g, W, H, PAL, spr, sprFeet, rect, text, hit, save, clamp, sign, rnd, overlap, frameSize, superG, cartone, tondaS } from './core.js';
import { sfx } from './audio.js';
import { MAKE, DECO, Enemy, walker, Item, ITEM } from './actors.js';

Object.assign(DECO, { 1: 'scena/fontana', 2: 'scena/busto', 3: 'scena/panca', 4: 'scena/funghi', 5: 'scena/ragnatela', 6: 'scena/tronco', 7: 'scena/numeri', 8: 'scena/souvenir', 9: 'scena/teschi', 0: 'scena/palo' });

// Tra due punti alla stessa altezza c'è un muro?
function muro(wd, x0, x1, y) { const ty = Math.floor(y / 16); for (let tx = Math.floor(Math.min(x0, x1) / 16); tx <= Math.floor(Math.max(x0, x1) / 16); tx++) if (wd.isSolid(tx, ty)) return true; return false; }

// ---------- Paradiso: il metronotte. Vede solo chi sta in piedi dentro la luce ----------
MAKE.n = s => new Enemy(s, {
  fr: 'nemici/metronotte', w: 16, h: 28, hp: 2, al: 0, nas: 0,
  ai(gm) {
    const p = gm.p, wd = gm.wd, d = (p.cx - this.x - 8) * this.face, dy = Math.abs(p.cy - this.y - 13), dentro = d > 4 && d < 84 && dy < 9 + d * .3 && !p.dead && !muro(wd, this.x + 8, p.cx, this.y + 12);
    if (this.al > 0) {
      this.al++; if (this.al < 34) return; const giu = p.cx - this.x - 8;
      if (this.al === 34) for (const v of [-.9, 0, .7]) wd.shots.push({ kind: 'nota', f: 'nota', noflip: true, x: this.x + 4, y: this.y + 8, w: 7, h: 7, vx: this.face * 1.7, vy: v, life: 110, from: 'e' });
      if (Math.abs(giu) > 10 && this.al % 30 === 0) this.face = sign(giu); walker(this, gm, .95); if (this.al > 190) this.al = 0;
    } else {
      walker(this, gm, .4);
      if (dentro && !p.low && !p.inv) { this.al = 1; sfx('telefono'); gm.pop(this.x + 8, this.y - 6, 'ALTOLÀ!', 'r'); gm.comment('spia'); }
      else if (dentro && p.low) { if (++this.nas === 40) gm.trofeo('spia'); }
    }
  },
  fi() { return this.al > 0 && this.al < 40 ? 2 : (this.t >> 3) & 1; },
  sotto(gm, cx, cy) { if (this.al > 0 && this.al < 40) return; const X = this.x + 8 - cx + this.face * 15, Y = this.y + 13 - cy, c = this.al ? 'r' : 'y'; for (let i = 0; i < 66; i += 3) { const h = 3 + i * .3; for (let j = -h; j <= h; j += 3) if (((i / 3 + Math.round(j / 3)) & 1) === 0) rect(X + this.face * i, Y + j, 2, 2, c); } },
});

// ---------- Selva: il critico letterario. Il librone ferma i colpi di fronte ----------
MAKE.r = s => new Enemy(s, {
  fr: 'nemici/critico', w: 14, h: 30, hp: 2, k: 0, gira: 0,
  ai(gm) {
    const p = gm.p, d = p.cx - this.x - 7; this.k++; if (this.no > 0) this.no--;
    if (sign(d) !== this.face && Math.abs(d) > 6) { if (++this.gira > 55) { this.face = sign(d); this.gira = 0; } } else this.gira = 0;
    if (this.k > 150 && Math.abs(d) < 140) { if (this.k === 168) { sfx('verso'); gm.wd.shots.push({ kind: 'carta', art: (q, X, Y, t) => { rect(X, Y, 7, 7, 'k'); rect(X + 1, Y + 1, 5, 5, 'w'); rect(X + 2 + ((t >> 2) & 1), Y + 2, 2, 1, 'l'); rect(X + 1, Y + 4, 2, 1, 'l'); }, x: this.x + 4, y: this.y + 8, w: 7, h: 7, vx: this.face * 1.5, vy: -2.2, g: .09, life: 140, from: 'e', solid: true }); } if (this.k > 190) this.k = 0; return; }
    if (this.k > 190) this.k = 0; const f = this.face; walker(this, gm, .28); if (this.face !== f) { this.face = f; }
  },
  fi() { return this.k > 150 ? 2 : (this.t >> 4) & 1; },
  para(n, dir) { return dir === -this.face && n < 3 && !(this.k > 150); },
});

// ---------- Acheronte: lo scheletro turista. La foto ricordo si paga ----------
MAKE.s = s => new Enemy(s, {
  fr: 'nemici/turista', w: 14, h: 30, k: 60,
  ai(gm) {
    const p = gm.p, d = p.cx - this.x - 7; this.k++;
    if (this.k > 130 && (this.k > 131 || (Math.abs(d) < 104 && Math.abs(p.feet - this.y - this.h) < 40))) {
      if (this.k === 131 || this.k === 132) this.face = sign(d) || this.face; if (this.k === 134) { sfx('plin'); gm.pop(this.x + 7, this.y - 6, 'SORRIDI!', 'w'); }
      if (this.k === 172) { gm.flash = 9; sfx('luce'); if (d * this.face > 0 && Math.abs(d) < 112 && p.face !== this.face && !p.dead && !p.angel && !p.low) { const n = Math.min(3, save.florins); save.florins -= n; p.bollo = 26; p.bolloF = 'foto'; gm.pop(p.cx, p.y - 10, n ? 'FOTO: -' + n + ' FIORINI' : 'FOTO: GRATIS, VA\'', 'y'); for (let i = 0; i < n; i++) { const it = new Item({ c: '$', x: p.cx, y: p.y, temp: true }, ITEM.$, [(i - 1) * 1.3 - p.face * .8, -3.2]); gm.wd.ents.push(it); } gm.comment('foto'); } }
      if (this.k > 196) this.k = 0; return;
    }
    walker(this, gm, .5);
  },
  fi() { return this.k > 131 ? 2 : (this.t >> 3) & 1; },
});

// ---------- Acheronte: il burocrate. Se ti timbra compili il modulo ----------
MAKE.u = s => new Enemy(s, {
  fr: 'nemici/burocrate', w: 18, h: 28, hp: 2, k: 0, st: 0,
  ai(gm) {
    const p = gm.p, d = p.cx - this.x - 9, vic = Math.abs(d) < 36 && Math.abs(p.feet - this.y - this.h) < 26 && !p.dead; this.k++; if (!this.st) this.face = sign(d) || -1; if (this.riposo > 0) this.riposo--;
    if (this.st) { this.st++; if (this.st === 20) { sfx('botta'); gm.wd.shake = 6; if (vic && d * this.face > 0 && !p.inv && !p.angel && !p.bollo) { p.bollo = 100; p.bolloF = 'modulo'; gm.pop(p.cx, p.y - 12, 'COMPILI IL 33/B!', 'r'); gm.comment('bollo', 1); } } if (this.st > 46) { this.st = 0; this.riposo = 70; } return; }
    if (vic && !this.riposo && !p.bollo) { this.st = 1; sfx('voce3'); return; }
    if (this.k > 170 && Math.abs(d) < 150) { this.k = 0; sfx('verso'); for (const v of [-1.7, -2.6]) gm.wd.shots.push({ kind: 'foglio', art: (q, X, Y, t) => { const w = (t >> 3) & 1 ? 8 : 5; rect(X, Y, w + 2, 8, 'k'); rect(X + 1, Y + 1, w, 6, 'w'); rect(X + 2, Y + 3, w - 2, 1, 'l'); rect(X + 2, Y + 5, w - 2, 1, 'l'); }, x: this.x + 6, y: this.y + 4, w: 8, h: 8, vx: this.face * (1.1 - v * .1), vy: v, g: .05, life: 170, from: 'e', solid: true }); }
  },
  touch(gm) { if (gm.p.bollo) return; Enemy.prototype.touch.call(this, gm); },
  fi() { return this.st > 6 ? 2 : this.k > 150 ? 1 : 0; },
});

// ---------- Ovunque: il libro cattivo. Sembra un libro volante, poi morde ----------
MAKE.x = s => new Enemy(s, {
  fr: 'cattivo', w: 18, h: 13, st: 0,
  ai(gm) {
    if (!this.gia) { this.gia = true; this.x = this.x0 = s.x - 9; this.y = this.y0 = s.y - 14; } const p = gm.p, dx = p.cx - this.x - 9, dy = p.cy - this.y - 6;
    if (!this.st) { this.y = this.y0 + Math.round(Math.sin(this.t * .06) * 1.4); if (Math.abs(dx) < 34 && dy > -20 && dy < 110 && !p.dead) { this.st = 1; sfx('voce3'); gm.pop(this.x + 9, this.y - 8, 'GNAM!', 'm'); } }
    else { this.st++; if (this.st < 26) { this.x += (this.st >> 1) & 1 ? 1 : -1; return; } const m = Math.hypot(dx, dy) || 1, v = this.st < 260 ? 1.05 : -1.2; this.vx += (dx / m * v - this.vx) * .05; this.vy += (dy / m * v - this.vy) * .05; this.x += this.vx; this.y += this.vy + Math.sin(this.t * .2) * .4; if (this.st > 420) { this.gone = true; this.s.dead = true; } }
  },
  touch(gm) { if (this.st > 20 || !this.st) Enemy.prototype.touch.call(this, gm); },
  dopo(gm) { gm.trofeo('lettore'); const it = new Item({ c: 'o', x: this.x + 9, y: this.y + 8, temp: true }, ITEM.o, [0, -3]); gm.wd.ents.push(it); },
  draw(gm, cx, cy) { const X = this.x - cx - 3, Y = this.y - cy - 2; if (!this.st) { spr('libro' + ((this.t >> 4) & 1), X, Y); if (this.t % 150 < 9) { rect(X + 9, Y + 6, 2, 2, 'w'); rect(X + 13, Y + 6, 2, 2, 'w'); } return; } spr('cattivo' + ((this.t >> 3) & 1), X, Y - 2, this.vx > 0, this.flash & 2 ? PAL.w : null); },
});

// ---------- comparse ----------
const DICE = {
  p: ['pecora', ['BEEE… BELLA QUESTA.', 'ASCOLTO METAL. NON DIRLO A PIETRO.', 'CONTO GLI UOMINI PER DORMIRE.']],
  e: ['coro', ['ALLELUIA. ALLE DIECI STACCHIAMO.', 'TREMILA ANNI DI PROVE. MAI UN CONCERTO.', 'IL TENORE È STONATO DAL 312.']],
  g: ['gufo', ['«SCOMPARSO POETA». ANCORA.', '«SELVA OSCURA: AFFITTI ALLE STELLE».', 'CHI? CHI? AH, LEI.']],
  j: ['lumaca', ['VADO IN FERIE. ARRIVO NEL 1412.', 'PERMESSO! …FRA UN\'ORETTA.', 'TRAFFICO INTENSO, STAMATTINA.']],
  I: ['anima', ['HO IL 37. SERVONO IL 4.', 'SONO IN FILA DAL 1200.', 'CHI È L\'ULTIMO?', 'MI HANNO DETTO: CINQUE MINUTI.']],
  K: ['sub', ['BLUB. TUTTO BENE QUA SOTTO.', 'HO PERSO LE CHIAVI NEL 1250.', 'L\'ACQUA È CALDA. TROPPO.']],
};
class Comparsa {
  constructor(s) { this.s = s; this.deco = true; this.x = s.x; this.y = s.y; this.w = this.h = 1; [this.n, this.d] = DICE[s.c]; this.t = Math.floor(rnd(200)); this.f = 0; this.i = Math.floor(s.x / 16) % this.d.length; }
  step(gm) { this.t++; const d = Math.abs(gm.p.cx - this.x), v = d < 26 && Math.abs(gm.p.feet - this.y) < 44; if (v && !this.v) { this.f = 1; if (this.gia) this.i = (this.i + 1) % this.d.length; this.gia = true; sfx('bla'); } this.v = v; if (this.f) this.f++; if (!v && this.f > 150) this.f = 0; }
  draw(gm, cx, cy) { const X = this.x - cx, Y = this.y - cy + 1; sprFeet((this.n.includes('/') ? '' : 'comparse/') + this.n + ((this.t % 90 < 45 ? 0 : 1)), X, Y + (this.s.c === 'K' ? 6 : this.s.c === 'I' ? Math.round(Math.sin(this.t * .05) * 2) - 2 : 0), this.s.c !== 'g' && gm.p.cx > this.x && this.s.c !== 'e' && this.s.c !== 'K'); if (this.f && !gm.guida) gm.fumo = { x: X, y: Y - 32, s: this.d[this.i], n: this.f, f: (this.n.includes('/') ? '' : 'comparse/') + this.n + '0' }; }
}
for (const c in DICE) MAKE[c] = s => new Comparsa(s);
// Chi chiacchiera ha solo un fumettino coi puntini: le parole vanno nella striscia, così non coprono chi gioca.
export function drawPuntini(f, t) { const x = clamp(Math.round(f.x), 10, W - 12), y = Math.max(28, f.y - 6) - ((t >> 4) & 1); if (superG()) { tondaS(x - 8, y - 9, 17, 11, 5.5, 'k'); tondaS(x - 2, y + 1, 5, 5, 2.5, 'k'); tondaS(x - 7, y - 8, 15, 9, 4.5, 'w'); tondaS(x - 1, y + 1.6, 3, 3, 1.5, 'w'); for (let i = 0; i < 3; i++) if ((t >> 3) % 4 > i) tondaS(x - 4 + i * 4, y - 4.6, 2.4, 2.4, 1.2, 'k'); return; } rect(x - 7, y - 8, 15, 10, 'k'); rect(x - 6, y - 7, 13, 8, 'w'); rect(x - 1, y + 1, 3, 3, 'k'); rect(x - 1, y, 2, 2, 'w'); for (let i = 0; i < 3; i++) if ((t >> 3) % 4 > i) rect(x - 4 + i * 4, y - 4, 2, 2, 'k'); }
// La nuvoletta grande delle prime versioni resta per il museo e per i pacchetti.
export function drawFumo(gm) {
  const f = gm.fumo; if (!f) return; const L = []; let r = ''; for (const w of f.s.split(' ')) { if (r && (r + ' ' + w).length > 18) { L.push(r); r = w; } else r = r ? r + ' ' + w : w; } L.push(r);
  const w = Math.max(...L.map(s => s.length)) * 8 + 10, h = L.length * 9 + 7, x = clamp(Math.round(f.x - w / 2), 3, W - w - 3), y = Math.max(20, f.y - h); rect(x, y + 1, w, h - 2, 'k'); rect(x + 1, y, w - 2, h, 'k'); rect(x + 1, y + 1, w - 2, h - 2, 'w'); const tx = clamp(f.x, x + 6, x + w - 8); for (let i = 0; i < 4; i++) { rect(tx - 1, y + h - 1 + i, 6 - i, 1, 'k'); if (i < 3) rect(tx, y + h - 2 + i, 4 - i, 1, 'w'); }
  let k = f.n; L.forEach((s, i) => { text(s.slice(0, Math.max(0, k)), x + 5, y + 4 + i * 9, 'k'); k -= s.length; });
}
// Il modulo da compilare o la foto appena scattata sopra la testa.
export function drawBollo(p, X, Y) {
  if (!(p.bollo > 0)) return; const y = Y - 58 + ((p.bollo >> 3) & 1);
  if (p.bolloF === 'autografo') { rect(X - 10, y + 2, 20, 16, 'k'); rect(X - 9, y + 3, 18, 14, 'w'); rect(X - 9, y + 3, 3, 14, 'r'); const n = clamp((80 - p.bollo) / 80 * 11, 0, 11); for (let i = 0; i < n; i++) rect(X - 4 + i, y + 9 + ((i * 5) % 4), 1, 2, 'n'); spr('var/colpod/penne/0', X - 4 + n, y + 2); return; }
  if (p.bolloF === 'foto') { for (let i = 0; i < 4; i++) { const a = p.bollo * .2 + i * 1.57; spr('scintilla' + (i & 1), X + Math.cos(a) * 13 - 3, Y - 36 + Math.sin(a) * 5); } return; }
  rect(X - 9, y, 18, 21, 'k'); rect(X - 8, y + 1, 16, 19, 'w'); text('33', X - 7, y + 2, 'r'); for (let i = 0; i < 3; i++) rect(X - 6, y + 11 + i * 3, clamp((100 - p.bollo) / 100 * 36 - i * 12, 0, 12), 1, 'n'); rect(X + 5, y + 14 - (p.bollo >> 2) % 3, 2, 6, 'y');
}

// ---------- aria: foglie, lucciole, piume, braci ----------
const resto = (v, m) => ((v % m) + m) % m;
// Pagina strappata che volteggia (super grafica): un foglietto vero, con le righe scritte, che gira su sé stesso.
function foglio9(x, y, a, v) { g.save(); g.translate(x, y); g.rotate(Math.sin(a) * .7); g.scale(.35 + Math.abs(v) * .75, 1); g.fillStyle = 'rgba(20,14,6,.3)'; g.fillRect(-2.6, -3.1, 6, 7.4); g.fillStyle = v > 0 ? '#f6ecd0' : '#d8c8a0'; g.beginPath(); g.moveTo(-3, -3.6); g.quadraticCurveTo(0, -4.4, 3, -3.5); g.lineTo(3, 3.4); g.quadraticCurveTo(0, 2.6, -3, 3.6); g.fill(); g.fillStyle = 'rgba(90,60,30,.55)'; for (let i = 0; i < 4; i++) g.fillRect(-2, -2.3 + i * 1.4, i === 3 ? 2.2 : 4, .5); g.restore(); }
// Foglie, petali e piume veri al posto dei puntini, in 2.5D e Rubber hose (0.1.31): una goccia a due punte con la sua nervatura; nella Rubber hose ha il bordo d'inchiostro.
function foglia31(x, y, L, a, giro, c, c2) { const s = Math.max(.25, Math.abs(Math.cos(giro))); g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(-L, 0); g.quadraticCurveTo(-L * .1, -L * .95 * s, L, 0); g.quadraticCurveTo(-L * .1, L * .95 * s, -L, 0); g.closePath(); if (cartone()) { g.lineWidth = 1.5; g.lineJoin = 'round'; g.strokeStyle = '#17090d'; g.stroke(); } g.fillStyle = c; g.fill(); g.lineWidth = .5; g.strokeStyle = c2; g.beginPath(); g.moveTo(-L * .8, 0); g.lineTo(L * .7, 0); g.stroke(); g.restore(); }
const FOGLIE31 = [['#b5772e', '#7c4a18'], ['#5f8f43', '#3b6127'], ['#c9992f', '#8a6216'], ['#8f4d24', '#5d2d12']], PETALI31 = [['#f48fb4', '#c85a86'], ['#f9c4d6', '#e08aa8']], PIUME31 = [['#ffffff', '#c9d6e8'], ['#f4f0e2', '#cdbf9e']];
export function aria(id, t, cx, cy, davanti) {
  if (['teatro', 'biblioteca', 'sviluppo', 'pennarello', 'battito', 'treno', 'autogrill'].includes(id)) return;
  if (id === 'cocito') { if (davanti) for (let i = 0; i < 18; i++) { const x = resto(i * 73 - cx * (.8 + (i % 3) * .2) + Math.sin(t * .02 + i) * 18, W + 20) - 10, y = resto(i * 41 + t * (.3 + (i % 4) * .14), 176); rect(x, y, i % 5 ? 1 : 2, i % 5 ? 1 : 2, i & 1 ? 'w' : 'c'); } return; }
  if (id === 'ritorno') id = 'selva';
  if (id === 'paradiso') { if (davanti) for (let i = 0; i < 9; i++) { const x = resto(i * 97 - cx * (.7 + (i % 3) * .2) + Math.sin(t * .02 + i) * 14, W + 20) - 10, y = resto(i * 53 + t * (.18 + (i % 4) * .06), 150) + 8; if (superG()) { const f = PIUME31[i & 1]; foglia31(x, y, 3.2, Math.sin(t * .02 + i) * .9, t * .03 + i, f[0], f[1]); continue; } rect(x, y, i % 3 ? 2 : 3, 1, 'w'); if (!(i % 3)) rect(x + 1, y + 1, 2, 1, 'w'); } return; }
  if (id === 'selva') {
    if (davanti) for (let i = 0; i < 11; i++) { const x = resto(i * 83 - cx * 1.05 - t * (.3 + (i % 3) * .12), W + 20) - 10, y = resto(i * 47 + t * (.35 + (i % 4) * .08), 170); if (superG()) { const f = FOGLIE31[i & 3]; foglia31(x, y, 2.6 + (i % 3) * .5, t * .03 + i * 2, t * .05 + i, f[0], f[1]); continue; } rect(x, y, (t + i * 9 >> 4) & 1 ? 3 : 2, (t + i * 9 >> 4) & 1 ? 1 : 2, i % 2 ? 'b' : 'G'); }
    else for (let i = 0; i < 8; i++) if ((t + i * 41) % 130 < 74) { const x = resto(i * 61 - cx * .6 + Math.sin(t * .013 + i * 2) * 22, W + 10) - 5, y = 92 + (i * 29) % 52 + Math.sin(t * .021 + i) * 9 - cy + 12; rect(x - 1, y, 4, 2, 'G'); rect(x, y - 1, 2, 4, 'G'); rect(x, y, 2, 2, 'y'); }
    return;
  }
  if (id === 'limbo' || id === 'gatti') { if (davanti) for (let i = 0; i < 7; i++) { const x = resto(i * 97 - cx * (.8 + (i % 2) * .2) + Math.sin(t * .015 + i * 2) * 26, W + 20) - 10, y = resto(i * 53 + t * (.14 + (i % 3) * .05), 170), k = (t + i * 17 >> 4) & 1; if (superG()) { foglio9(x + 3, y + 3, t * .02 + i, Math.sin(t * .05 + i * 2)); continue; } rect(x, y, k ? 6 : 4, k ? 4 : 6, 'k'); rect(x + 1, y + 1, k ? 4 : 2, k ? 2 : 4, 'w'); } return; }
  if (id === 'lussuria') { if (davanti) for (let i = 0; i < 10; i++) { const x = resto(i * 83 - cx * 1.05 - t * (.5 + (i % 3) * .3), W + 20) - 10, y = resto(i * 47 + Math.sin(t * .03 + i) * 14 + t * .2, 170); if (superG()) { const f = PETALI31[i & 1]; foglia31(x, y, 2.6, t * .025 + i * 2, t * .045 + i, f[0], f[1]); continue; } rect(x, y, 2, 2, 'p'); rect(x + 3, y, 2, 2, 'p'); rect(x + 1, y + 2, 3, 1, 'm'); } return; }
  if (id === 'gola') { if (davanti) for (let i = 0; i < 16; i++) { const y = resto(i * 47 + t * 3.2, 190) - 6, x = resto(i * 61 - cx * 1.1 - y * .4, W + 20) - 10; rect(x, y, 1, 7, i & 1 ? '#8c8430' : '#5c5420'); } return; }
  if (davanti) for (let i = 0; i < 13; i++) { const x = resto(i * 71 - cx * (.9 + (i % 2) * .2) + Math.sin(t * .03 + i * 3) * 10, W + 20) - 10, y = 176 - resto(i * 59 + t * (.4 + (i % 4) * .13), 168); rect(x, y, i % 4 ? 1 : 2, i % 4 ? 1 : 2, i % 3 ? 'o' : 'r'); }
}
