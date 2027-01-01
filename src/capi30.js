// Gli altri boss del cartone anni '30 (0.1.30): il Grammofono nel Limbo, la Torta nella Gola, la Sveglia nell'Avarizia. Tre forme a testa, come la Luna; i boss di prima restano nelle altre tre grafiche.
import { g, W, SUP, sign, clamp, rnd, prontaS, apparecchia } from './core.js';
import { Luna30, BOSS30, DOVE30, DETTI30, figura30, nota30, macchia30, pozza30 } from './luna30.js';
import { sfx } from './audio.js';
import { battito30, INK30 } from './cartone.js';

const SUOLO30 = 160;
// Un disegno del foglio usato come colpo: al centro in x, y, alto h, girato di a.
function colpo30(n, x, y, h, a = 0, flip = false) { const m = SUP && SUP.f['cart/' + n]; if (!m || !prontaS(m)) return; const k = h / m[4]; g.save(); g.translate(x, y); g.rotate(a); g.scale(flip ? -k : k, k); g.drawImage(SUP.img[m[0]], m[1], m[2], m[3], m[4], -m[3] / 2, -m[4] / 2, m[3], m[4]); g.restore(); }
const gira30 = (n, h) => (s, X, Y, t) => colpo30(n, X + s.w / 2, Y + s.h / 2, h, t * .2 * (s.vx < 0 ? -1 : 1));
const disco30 = gira30('gram15', 21), biscotto30 = gira30('tort15', 21), rotella30 = gira30('sveg15', 22);
// L'onda del suono: archi d'inchiostro che si allargano.
const archi30 = (s, X, Y, t) => { const d = s.vx < 0 ? Math.PI : 0, x = X + s.w / 2, y = Y + s.h / 2; g.save(); g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const r = 5 + i * 4 + Math.sin(t * .5 + i) * .8, c = x - Math.cos(d) * (7 - i * 1.5); for (const [l, q] of [[3.4, INK30], [1.5, '#ffe9a8']]) { g.strokeStyle = q; g.lineWidth = l; g.beginPath(); g.arc(c, y, r, d - .8, d + .8); g.stroke(); } } g.restore(); };
const lancetta30 = (s, X, Y) => { const v = s.vx < 0 ? -1 : 1, x = X + s.w / 2, y = Y + s.h / 2; g.save(); g.translate(x, y); g.scale(v, 1); g.fillStyle = INK30; g.fillRect(-14, -1.5, 22, 3); g.beginPath(); g.moveTo(5, -5.5); g.lineTo(16, 0); g.lineTo(5, 5.5); g.lineTo(8, 0); g.fill(); g.beginPath(); g.arc(-14, 0, 3.4, 0, 7); g.fill(); g.fillStyle = '#f4d9a0'; g.beginPath(); g.arc(-14, 0, 1.3, 0, 7); g.fill(); g.restore(); };
const fiamma30 = (s, X, Y, t) => { const x = X + s.w / 2, y = Y + s.h, k = Math.min(1, (s.life || 30) / 14, ((s.t || 0) + 3) / 9), a = (s.alta || 18) * k, d = Math.sin(t * .55 + X) * 2.4; for (const [q, l, c] of [[1.28, 1.24, INK30], [1, 1, '#e2542a'], [.58, .6, '#f9c440']]) { g.fillStyle = c; g.beginPath(); g.moveTo(x - 6 * l, y + 1); g.quadraticCurveTo(x - 9 * l, y - a * .45 * q, x + d, y - a * q); g.quadraticCurveTo(x + 9 * l, y - a * .4 * q, x + 6 * l, y + 1); g.closePath(); g.fill(); } };
const panna30 = (s, X, Y, t) => { const x = X + s.w / 2, y = Y + s.h / 2; for (const [o, c] of [[1.5, INK30], [0, '#fff4dc']]) { g.fillStyle = c; for (const [a, b, r] of [[0, 0, 5.4], [-4.4, 1.6, 3.6], [4.2, 1.8, 3.8], [0, -4.4, 3.4]]) { g.beginPath(); g.arc(x + a, y + b + Math.sin(t * .4 + a) * .6, r + o, 0, 7); g.fill(); } } };
const uovo30 = (s, X, Y, t) => { g.save(); g.translate(X + 6, Y + 7); g.rotate(Math.sin(t * .3) * .3); for (const [r, c] of [[1.25, INK30], [1, '#bcd6e6']]) { g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, 5.2 * r, 7 * r, 0, 0, 7); g.fill(); } g.restore(); };

// La base: quello che la Luna sa già fare, più le mosse in comune.
class Capo30 extends Luna30 {
  constructor(gm, fig, o) { super(gm); this.fig = fig; this.squ = 0; Object.assign(this, { h: 50, w: 42, y: -80 }, o); this.max = this.hp; }
  get forte() { return this.hp <= this.max / 2; }
  spara(o) { this.gm.wd.shots.push(Object.assign({ w: 13, h: 13, vx: this.face * 2, vy: 0, life: 210, from: 'e', chi: 'boss', x: this.c + this.face * 24 - 6, y: 138 }, o)); }
  arriva(st, grido) { this.fr = this.cadeFr; if (this.cade(.2) && this.k > 20) { this.vuln = true; this.onde(1.7); this.gm.pop(this.c, this.y - 12, grido, 'y'); this.va(st); } }
  // Fermo a pensare: se chi gioca è appiccicato, si sposta lui.
  sosta() { const d = this.c - this.gm.p.cx; this.vx = Math.abs(d) < 74 ? (this.c < 70 ? 1 : this.c > W - 70 ? -1 : sign(d) || 1) * 1.25 : 0; this.cade(); this.aim(); }
  riposo(fr, n, poi) { this.vx = 0; this.cade(); this.fr = fr; if (this.k > (this.forte ? n * .64 : n)) { this.aim(); this.va(poi); } }
  // Si schiaccia, salta addosso e fa tremare il terreno.
  molla(f0, f1, poi, v = 2) { if (this.k < 24) { this.cade(); this.fr = f0; this.sq = -.14 - Math.sin(this.k * .6) * .05; return; } if (this.k === 24) { this.aim(); this.vx = clamp((this.gm.p.cx - this.c) / 45, -3.2, 3.2); this.vy = -6.3; this.sq = .32; sfx('gomma'); } this.fr = f1; if (this.cade(.28) && this.k > 30) { this.vx = 0; this.onde(this.forte ? v + .5 : v); this.va(poi); } }
  // Attraversa il palco di corsa, rasoterra: si salta.
  corre(fr, poi, v = 3.4) { this.fr = this.k < 20 ? this.corsaFr : fr; this.cade(); if (this.k < 20) { this.vx = 0; this.sq = -.12; return; } if (this.k === 20) { this.aim(); this.vx = this.face * (this.forte ? v + .7 : v); sfx('scatto'); } if (this.k % 6 === 0) this.gm.wd.part(this.c - this.face * 20, SUOLO30, -this.face * .6, 0, 16, { f: 'fumo' }); if (this.x <= 6 || this.x >= W - this.w - 6) { this.vx = 0; this.gm.wd.shake = 10; sfx('botta'); this.sq = -.3; this.va(poi); } }
  tira(n) { const p = this.gm.p, d = this.c - p.cx; if (!p.dead && Math.abs(d) > 10) { const x = p.x + sign(d) * n * (p.ground ? 1 : .7); if (this.gm.wd.fits(x, p.feet, p.w, p.h)) p.x = x; } }
  trasforma(o) {
    const k = this.k, gm = this.gm; this.cade(); this.face = -1; this.fr = o.fr; this.sq = Math.sin(k * .5) * .17 * Math.min(1, k / 30); if (k === 2) { sfx('strappo'); gm.pop(this.c, this.y - 8, o.dice, 'w'); } if (k % 7 === 0) gm.wd.part(this.c + rnd(40) - 20, this.y + rnd(40), rnd(3) - 1.5, -rnd(2), 30, { c: k & 1 ? 'k' : 'y', s: 2, g: .12 });
    if (k > 96) { this.fase++; this.name = o.nome; this.hp = this.max = o.hp; this.w = o.w || this.w; this.h = o.h || this.h; this.y = SUOLO30 - this.h; this.vuln = true; this.nofin = this.fase < 3; this.n = 0; this.sq = .5; sfx('ruggito'); gm.wd.shake = 18; for (const d of [-1, 1]) gm.wd.part(this.c + d * 18, SUOLO30, d, 0, 20, { f: 'fumo' }); gm.pop(160, 60, o.grido, 'y'); this.va(o.st); }
  }
  touch() { if (this.fermo30 && this.fermo30.includes(this.st)) return; super.touch(); }
  end() { this.gm.wd.senzaLuna = false; super.end(); this.fr = this.dying < 46 ? 13 : 14; }
  draw(cx, cy) { const k = this.sq, X = this.c - cx, Y = this.piedi - cy + 1, b = this.st === 'muta' || this.dying ? 0 : Math.sin(battito30().u * 6.283) * .04, z = this.grande || 1; figura30(this.fig + this.fr, X, Y, this.face > 0, (1 - k * .7 - b) * z, (1 + k + b) * z, this.rot, !!(this.flash & 2)); }
}

// ---------- Limbo: il Grammofono, poi il Serpentone d'ottone, poi l'Uomo Orchestra ----------
export class Grammofono30 extends Capo30 {
  constructor(gm) { super(gm, 'gram', { name: 'IL GRAMMOFONO', hp: 7, cadeFr: 0, corsaFr: 7 }); this.fermo30 = ['scende', 'muta', 'seduto', 'nodo']; }
  ai() {
    const gm = this.gm, wd = gm.wd, B = battito30(), F = this.forte; this.k++; this.sq *= .86; const nuovo = B.q !== this.q0; this.q0 = B.q;
    if (this.st === 'muta') return this.fase === 1 ? this.trasforma({ fr: 4, dice: 'LA TROMBA SE NE VA DA SOLA!', nome: 'IL SERPENTONE D\'OTTONE', hp: 7, h: 44, grido: 'E ADESSO IN SI BEMOLLE!', st: 'striscia' }) : this.trasforma({ fr: 8, dice: 'CHIAMO GLI ALTRI…', nome: 'L\'UOMO ORCHESTRA', hp: 8, w: 46, h: 54, grido: 'TUTTI INSIEME!', st: 'ghigna' });
    if (this.st === 'scende') return this.arriva('balla', 'MUSICA!');
    if (this.fase === 1) {
      if (this.st === 'balla') { this.cade(); this.fr = 0; if (nuovo) { this.aim(); this.sq = .16; this.vx = this.face * .9; } this.vx *= .95; if (this.k > (F ? 46 : 74)) { this.vx = 0; this.va(this.n++ % 2 ? 'lancia' : 'canta'); } }
      else if (this.st === 'canta') { this.cade(); this.fr = 1; this.sq += Math.sin(this.k * .8) * .02; if (this.k === 1) sfx('ululato'); if (this.k > 16) { this.tira(-.55); if (nuovo) { this.sq = .2; sfx('rima'); this.spara({ kind: 'nota30', art: nota30, w: 11, h: 12, onda30: this.k & 1 ? 9 : 5, y0: this.k & 1 ? 106 : 138, vx: this.face * (F ? 2.3 : 1.8) }); } } if (this.k > 128) this.va('seduto'); }
      else if (this.st === 'lancia') { this.cade(); const q = this.k % 36; this.fr = q < 14 ? 0 : 2; if (q === 14) { sfx('disco'); this.sq = .18; const alto = this.k > 36 && this.k < 72; this.spara({ kind: 'disco30', art: disco30, w: 15, h: 15, y: alto ? 108 : 142, vx: this.face * 4.4, torna30: -this.face * .062, life: 170 }); } if (this.k > (F ? 108 : 72)) this.va('seduto'); }
      else this.riposo(3, 66, 'balla');
    } else if (this.fase === 2) {
      if (this.st === 'striscia') { this.sosta(); this.fr = 5; if (this.k > (F ? 22 : 38)) this.va(['morso', 'molla', 'strombazza'][this.n++ % 3]); }
      else if (this.st === 'morso') this.corre(6, 'nodo');
      else if (this.st === 'molla') this.molla(7, 6, 'nodo');
      else if (this.st === 'strombazza') { this.cade(); this.aim(); const q = this.k % 24; this.fr = q < 12 ? 5 : 6; if (q === 12) { this.sq = .2; sfx('trombetta'); this.spara({ kind: 'suono30', art: archi30, w: 14, h: 20, y: (this.k / 24 | 0) % 2 ? 100 : 136, vx: this.face * (F ? 3 : 2.4) }); } if (this.k > (F ? 118 : 94)) this.va('nodo'); }
      else this.riposo(8, 60, 'striscia');
    } else {
      if (this.st === 'ghigna') { this.sosta(); this.fr = 9; if (this.k > (F ? 24 : 42)) this.va(['piatti', 'urlo', 'fisarmonica', 'salto'][this.n++ % 4]); }
      else if (this.st === 'piatti') { this.cade(); const q = this.k % 40; this.fr = q < 22 ? 9 : 10; if (q === 22) { this.sq = -.2; sfx('campana'); this.onde(F ? 2.7 : 2.2); } if (this.k > (F ? 118 : 78)) this.va('ghigna'); }
      else if (this.st === 'urlo') { this.cade(); this.fr = 12; if (this.k === 2) sfx('ruggito'); const q = this.k % 24; if (q === 12) { const i = this.k / 24 | 0; sfx('disco'); this.sq = .16; this.spara({ kind: 'disco30', art: disco30, solid: true, bounce: 3.3, y: this.y + 20, vx: this.face * (1.2 + i * .45), vy: -2.8, g: .13, life: 190 }); } if (this.k > (F ? 110 : 84)) this.va('ghigna'); }
      else if (this.st === 'fisarmonica') { this.corsaFr = 9; this.corre(11, 'ghigna', 2.9); if (this.k > 20 && nuovo) { sfx('terzina'); this.sq = .14; } }
      else this.molla(9, 10, 'ghigna', 2.3);
    }
  }
}

// ---------- Gola: la Torta di compleanno, poi il Forno, poi il Budino gigante ----------
export class Torta30 extends Capo30 {
  constructor(gm) { super(gm, 'tort', { name: 'LA TORTA DI COMPLEANNO', hp: 7, cadeFr: 0, corsaFr: 9 }); this.fermo30 = ['scende', 'muta', 'stanca', 'fuma', 'trema']; }
  ai() {
    const wd = this.gm.wd, p = this.gm.p, F = this.forte; this.k++; this.sq *= .86;
    if (this.st === 'muta') return this.fase === 1 ? this.trasforma({ fr: 4, dice: 'CHI HA PRESO UNA FETTA?', nome: 'IL FORNO A LEGNA', hp: 7, h: 52, grido: 'SI RICOMINCIA DA DUECENTO GRADI!', st: 'scalda' }) : this.trasforma({ fr: 8, dice: 'CREDO DI AVERE ESAGERATO…', nome: 'IL BUDINO SUPREMO', hp: 8, w: 48, h: 50, grido: 'IL DOLCE ARRIVA SEMPRE ALLA FINE!', st: 'trema' });
    if (this.st === 'scende') return this.arriva('fiera', 'TANTI AUGURI!');
    if (this.fase === 1) {
      if (this.st === 'fiera') { this.sosta(); this.fr = 0; if (this.k > (F ? 26 : 46)) this.va(['soffia', 'panna', 'salta'][this.n++ % 3]); }
      else if (this.st === 'soffia') { this.cade(); this.fr = this.k < 14 ? 0 : 1; if (this.k >= 14 && this.k % 14 === 0) { const i = this.k / 14 | 0; sfx('fuoco'); this.sq = .12; this.spara({ kind: 'candela30', art: fiamma30, alta: 15, w: 11, h: 13, y: this.y - 4, vx: this.face * (.7 + i * .52), vy: -3.2, g: .15, solid: true, macchia: 1, pozza: 'fuoco', life: 150 }); } if (this.k > 80) this.va('stanca'); }
      else if (this.st === 'panna') { this.cade(); this.aim(); const q = this.k % 30; this.fr = q > 9 && q < 24 ? 2 : 0; if (q === 12) { sfx('splat26'); this.sq = .18; this.spara({ kind: 'panna30', art: panna30, solid: true, y: this.y + 4, vx: clamp((p.cx - this.c) / 52, -3.2, 3.2), vy: -3.9, g: .15, life: 150 }); } if (this.k > (F ? 118 : 88)) this.va('stanca'); }
      else if (this.st === 'salta') this.molla(0, 4, 'stanca');
      else this.riposo(3, 60, 'fiera');
    } else if (this.fase === 2) {
      if (this.st === 'scalda') { this.sosta(); this.fr = 5; if (this.k > (F ? 24 : 42)) this.va(['vampata', 'salta', 'sforna'][this.n++ % 3]); }
      else if (this.st === 'vampata') { this.cade(); this.fr = this.k < 24 ? 5 : 6; if (this.k < 24) this.sq = -.06 * Math.sin(this.k); else if (this.k % (F ? 8 : 10) === 0) { const i = (this.k - 24) / (F ? 8 : 10) | 0, x = this.c + this.face * (34 + i * 25); if (x > 6 && x < W - 6) { sfx('fuoco'); this.spara({ kind: 'vampa30', art: fiamma30, alta: 26, hard: true, x: x - 7, y: SUOLO30 - 20, w: 14, h: 20, vx: 0, life: 42 }); } else if (this.k > 60) this.va('fuma'); } if (this.k > 170) this.va('fuma'); }
      else if (this.st === 'sforna') { this.cade(); this.aim(); const q = this.k % 24; this.fr = q > 6 ? 6 : 5; if (q === 10) { const i = this.k / 24 | 0; sfx('sparo'); this.sq = .18; this.spara({ kind: 'biscotto30', art: biscotto30, solid: true, bounce: 3, y: this.y + 20, vx: this.face * (1.3 + i * .5), vy: -2.5, g: .13, life: 190 }); } if (this.k > (F ? 118 : 92)) this.va('fuma'); }
      else if (this.st === 'salta') this.molla(5, 7, 'fuma', 2.3);
      else this.riposo(8, 60, 'scalda');
    } else {
      if (this.st === 'trema') { this.sosta(); this.fr = 9; this.sq += Math.sin(this.k * .45) * .016; this.h = 50; this.y = Math.min(this.y, SUOLO30 - this.h); if (this.k > (F ? 32 : 52)) this.va(['striscia', 'ingoia', 'torre'][this.n++ % 3]); }
      else if (this.st === 'striscia') { this.h = 26; this.corsaFr = 10; this.corre(10, 'trema', 3.1); if (this.st === 'trema') this.h = 50; this.y = SUOLO30 - this.h; }
      else if (this.st === 'torre') { this.corsaFr = 9; this.molla(10, 11, 'trema', 2.5); }
      else { this.cade(); this.fr = this.k < 16 ? 9 : 12; if (this.k === 16) { this.aim(); sfx('risucchio'); } if (this.k > 16 && this.k < 84) { this.tira(F ? 1.05 : .85); if (this.k % 4 === 0) wd.part(this.c + this.face * (60 + rnd(90)), this.y + rnd(46), -this.face * 3.4, 0, 22, { c: 'y', s: 2 }); } if (this.k >= 90 && this.k % 14 === 6) { sfx('splat26'); this.sq = .2; this.spara({ kind: 'biscotto30', art: biscotto30, solid: true, bounce: 3.2, y: this.y + 14, vx: this.face * (1.2 + (this.k - 90) / 30), vy: -2.6, g: .13, life: 180 }); } if (this.k > (F ? 138 : 122)) this.va('trema'); }
    }
  }
}

// ---------- Avarizia: la Sveglia, poi il Cucù, poi la Pendola. Il tempo è denaro ----------
export class Sveglia30 extends Capo30 {
  constructor(gm) { super(gm, 'sveg', { name: 'LA SVEGLIA', hp: 7, cadeFr: 0, corsaFr: 5 }); this.fermo30 = ['scende', 'muta', 'stordita', 'annodato']; }
  ai() {
    const gm = this.gm, wd = gm.wd, p = gm.p, F = this.forte; this.k++; this.sq *= .86;
    if (this.st === 'muta') return this.fase === 1 ? this.trasforma({ fr: 4, dice: 'MI SALTANO LE MOLLE!', nome: 'IL CUCÙ', hp: 7, w: 34, h: 46, grido: 'CUCÙ! SONO LE TRE MENO TUTTO!', st: 'sbircia' }) : this.trasforma({ fr: 8, dice: 'NONNO! PENSACI TU!', nome: 'LA PENDOLA', hp: 8, w: 38, h: 62, grido: 'IL TEMPO È SCADUTO!', st: 'conta' });
    if (this.st === 'scende') return this.arriva('aspetta', 'SVEGLIA!');
    if (this.fase === 1) {
      if (this.st === 'aspetta') { this.sosta(); this.fr = 0; if (this.k % 16 === 0) { sfx('plin'); this.sq = -.06; } if (this.k > (F ? 30 : 50)) this.va(['suona', 'lancia', 'salta'][this.n++ % 3]); }
      else if (this.st === 'suona') { this.cade(); this.fr = 1; this.rot = Math.sin(this.k * 1.7) * .07; if (this.k % 10 === 1) sfx('telefono'); if (this.k % (F ? 26 : 34) === 12) for (const d of [-1, 1]) this.spara({ kind: 'suono30', art: archi30, w: 14, h: 20, x: this.c + d * 24 - 7, y: (this.k / 26 | 0) % 2 ? 102 : 137, vx: d * 2.2 }); if (this.k > 116) { this.rot = 0; this.va('stordita'); } }
      else if (this.st === 'lancia') { this.cade(); this.aim(); const q = this.k % 30; this.fr = q < 14 ? 0 : 2; if (q === 14) { sfx('scatto2'); this.sq = .14; this.spara({ kind: 'lancetta30', art: lancetta30, w: 22, h: 7, y: (this.k / 30 | 0) % 2 ? 112 : 146, vx: this.face * (F ? 4 : 3.4) }); } if (this.k > (F ? 118 : 88)) this.va('stordita'); }
      else if (this.st === 'salta') this.molla(0, 1, 'stordita');
      else this.riposo(3, 62, 'aspetta');
    } else if (this.fase === 2) {
      if (this.st === 'sbircia') { this.sosta(); this.fr = 5; if (this.k > (F ? 24 : 42)) this.va(this.n++ % 2 ? 'vola' : 'collo'); }
      else if (this.st === 'collo') {
        this.cade(); this.fr = this.k % 44 > 18 && this.k % 44 < 38 ? 6 : 5; if (this.k % 44 < 18) this.sq = -.1; if (this.k % 44 === 19) { this.aim(); sfx('molla'); gm.pop(this.c + this.face * 60, this.y - 10, 'CUCÙ!', 'y'); this.spara({ kind: 'rotella30', art: rotella30, solid: true, x: this.c + this.face * 20 - 7, y: 142, w: 14, h: 14, vx: this.face * 2.3, g: .1 }); }
        if (this.fr === 6 && p.inv <= 0 && !p.dead) { const x0 = this.face < 0 ? this.c - 62 : this.c + 10; if (p.x + p.w > x0 && p.x < x0 + 52 && p.y < this.piedi - 34 && p.feet > this.piedi - 58) { gm.chi = 'boss'; p.hurt(1, this.face); } } if (this.k > (F ? 130 : 88)) this.va('annodato');
      } else if (this.st === 'vola') { this.fr = 7; if (this.k === 1) { this.x0 = this.c; this.d0 = this.c > W / 2 ? -1 : 1; this.face = this.d0; this.vy = 0; sfx('verso'); } const T = F ? 130 : 160, u = this.k / T, R = this.d0 > 0 ? W - 34 - this.x0 : this.x0 - 34; this.x = this.x0 + this.d0 * R * u - this.w / 2; this.y = SUOLO30 - this.h - Math.sin(Math.min(1, u) * Math.PI) ** .5 * 66 + Math.sin(this.k * .2) * 3; if (this.k % (F ? 18 : 24) === 12) { sfx('bolla9'); this.spara({ kind: 'uovo30', art: uovo30, solid: true, x: this.c - 6, y: this.piedi - 10, w: 12, h: 14, vx: 0, vy: 0, g: .12, life: 110 }); } if (u >= 1) { this.y = SUOLO30 - this.h; this.vy = 0; this.sq = -.24; this.va('annodato'); } }
      else this.riposo(8, 60, 'sbircia');
    } else {
      if (this.st === 'conta') { this.sosta(); this.fr = 9; this.rot = Math.sin(this.k * .12) * .05; if (this.k > (F ? 30 : 50)) { this.rot = 0; this.va(['pendolo', 'urla', 'salta'][this.n++ % 3]); } }
      else if (this.st === 'pendolo') { this.cade(); const q = this.k % 36; this.fr = q < 18 ? 9 : 10; if (q === 18) { this.aim(); this.sq = .14; sfx('boom'); wd.shake = 8; const d = this.face; wd.shots.push({ kind: 'terra', f: 'terra', noflip: true, hard: true, x: this.c - 6 + d * 30, y: SUOLO30 - 9, w: 12, h: 9, vx: d * (F ? 3 : 2.4), vy: 0, life: 150, from: 'e' }); this.vx = d * 1.4; } this.vx *= .93; if (this.k > (F ? 144 : 108)) { this.vx = 0; this.va('conta'); } }
      else if (this.st === 'urla') { this.cade(); this.fr = 11; if (this.k === 2) sfx('ruggito'); const q = this.k % 22; if (q === 12) { const i = this.k / 22 | 0; sfx('moneta'); this.sq = .15; this.spara({ kind: 'rotella30', art: rotella30, solid: true, bounce: 3.2, w: 14, h: 14, y: this.y + 24, vx: this.face * (1.1 + i * .45), vy: -2.7, g: .13, life: 190 }); } if (this.k > (F ? 112 : 88)) this.va('conta'); }
      else this.molla(9, 12, 'conta', 2.3);
    }
  }
}
Object.assign(BOSS30, { grammofono: [Grammofono30], torta: [Torta30], sveglia: [Sveglia30] }); Object.assign(DOVE30, { limbo: 'grammofono', gola: 'torta', avarizia: 'sveglia' });
Object.assign(DETTI30, {
  grammofono: [['DANTE', 'dante3', 'MINOSSE NON C\'È. HA LASCIATO IL GRAMMOFONO ACCESO.'], ['VIRGILIO', 'virgilio0', 'È ACCESO DAL MILLENOVECENTOVENTI. NESSUNO HA MAI GIRATO IL DISCO.'], ['DANTE', 'dante7', 'I DISCHI LI LANCIA. E TORNANO INDIETRO!'], ['VIRGILIO', 'virgilio1', 'SALTALI DUE VOLTE. QUANDO SI SIEDE, TOCCA A TE.']],
  torta: [['DANTE', 'dante5', 'UNA TORTA! PER ME?'], ['VIRGILIO', 'virgilio1', 'HA PIÙ FAME LEI DI TE. GUARDA COME SI LECCA I BAFFI.'], ['DANTE', 'dante2', 'NON HA I BAFFI.'], ['VIRGILIO', 'virgilio2', 'È PANNA. NON STARE SOTTO ALLE CANDELINE.']],
  sveglia: [['DANTE', 'dante7', 'CHE ORE SONO?'], ['VIRGILIO', 'virgilio0', 'DIPENDE DA CHE LANCETTA TI TIRA.'], ['DANTE', 'dante2', 'TIRA LE LANCETTE?'], ['VIRGILIO', 'virgilio1', 'IL TEMPO VOLA. TU ABBASSATI, O SALTA.']],
});
// I fogli di questi boss sono pigri: si aprono appena si entra nel cerchio.
const FIGURE30 = { grammofono: 'gram0', torta: 'tort0', sveglia: 'sveg0', luna: 'luna0' };
export const prepara30 = gm => { const d = gm.def; apparecchia(['_terra30_' + d.biome, 'cart/' + (FIGURE30[DOVE30[d.id]] || 'divo0')]); };
