// Scelte veloci (0.1.15): cambio arma in mezzo allo schermo col gioco fermo, scelta della grafica prima di partire.
import { g, W, H, Z, buf, spr, sprBody, rect, text, textC, wrap, hit, save, storeSave, clamp, hasFrame, frameSize, clearInput, fade, setAtlas, atlas, SUP, mettiZ } from './core.js';
import { sfx } from './audio.js';
import { app, go, Play } from './scenes.js';
import { ARMI, inMano } from './armi.js';
import { tasto, tastoW } from './quadri.js';
import { rifai } from './pacchi.js';
import { statoS } from './supera.js';
import { immagini } from './pelle.js';

const COLS = { dante: 'r', bea: 'p', virgilio: 'c' }, CHI5 = { dante: 'DANTE', bea: 'BEATRICE', virgilio: 'VIRGILIO' };
// Disegna un'icona ingrandita, centrata.
function icGrande(n, cx, cy, z) { const k = 'icone/' + n; if (!hasFrame(k)) return; const [w, h] = frameSize(k); g.save(); g.translate(cx, cy); g.scale(z, z); spr(k, -w / 2, -h / 2); g.restore(); }
export class CambioArma {
  constructor(gm) { this.gm = gm; this.t = 0; this.w = gm.p.who; this.L = ARMI[this.w].filter(a => !a[0] || save.armi[a[0]]); this.i = Math.max(0, this.L.findIndex(a => a[0] === inMano(this.w))); this.x = this.i; }
  get tasti() { return { a: 'PRENDI', b: 'CHIUDI', c: '', d: '', g: 'ALTRA' }; }
  gira(d) { const n = this.L.length; if (n < 2) { sfx('no'); this.no = 40; return; } this.i = (this.i + d + n) % n; this.dir = d; this.x = this.i - d * .9; save.arma[this.w] = this.L[this.i][0]; sfx('menu'); }
  chiudi() { const gm = this.gm; gm.rapida = null; clearInput(); storeSave(); sfx('ok'); gm.pop(gm.p.cx, gm.p.y - 12, this.L[this.i][1], 'w'); }
  tap(x, y) { if (y < 36 || y > 148) { this.chiudi(); return false; } if (x < 110) { this.gira(-1); return false; } if (x > 210) { this.gira(1); return false; } return true; }
  step() { this.t++; this.x += (this.i - this.x) * .3; if (this.no) this.no--; if (this.t < 5) return; if (hit.left) this.gira(-1); if (hit.right || hit.g || hit.armi) this.gira(1); if (hit.a || hit.b || hit.start) this.chiudi(); }
  draw() {
    const k = Math.min(1, this.t / 7), n = this.L.length, q = this.L[this.i], c = COLS[this.w], Y = 36, h = 112; fade(.5 * k); g.save(); g.globalAlpha = k; rect(0, Y - 2, W, h + 4, 'k'); rect(0, Y, W, h, '#181028'); for (let i = 0; i < 14; i++) rect(((i * 47 + this.t * .4) % (W + 40)) - 40, Y + 2 + i * 8, 30, 1, '#2c2048'); rect(0, Y - 2, W, 2, c); rect(0, Y + h, W, 2, c);
    textC('CHE ARMA PRENDE ' + CHI5[this.w] + '?', Y + 5, 'w'); const f = (this.no ? Math.sin(this.no) * 3 : 0);
    g.save(); g.beginPath(); g.rect(26, Y + 15, W - 52, 48); g.clip(); for (let j = 0; j < n; j++) { let d = j - this.x; if (n > 2) d = ((d + n / 2) % n + n) % n - n / 2; if (Math.abs(d) > 2.4) continue; const a = Math.abs(d), z = 2.5 - Math.min(1, a) * 1.2, X = 160 + d * 74 + f; g.globalAlpha = k * (a > .6 ? .5 : 1); if (a < .5) { rect(X - 25, Y + 16, 50, 46, c); rect(X - 23, Y + 18, 46, 42, '#f8ecc8'); } icGrande(this.L[j][2], X, Y + 39, z); } g.restore(); g.globalAlpha = k;
    if (n > 1) { const o = (this.t >> 3) & 1; for (const [x, d] of [[12 - o, -1], [W - 13 + o, 1]]) for (let i = 0; i < 9; i++) rect(x - d * i + (d < 0 ? 0 : -1), Y + 39 - (8 - Math.abs(8 - i)) , 2, 1 + (8 - Math.abs(8 - i)) * 2, 'y'); }
    textC(q[1], Y + 68, 'y'); wrap(n > 1 ? q[4].replace(/\{b\} ?/g, 'COLPO ') : 'PER ORA HAI SOLO QUESTA. LE ALTRE SONO DAL PICCIONE, IN NEGOZIO.', 37).slice(0, 2).forEach((s, i) => textC(s, Y + 80 + i * 10, 'w')); if (n > 1) for (let i = 0; i < n; i++) rect(160 - n * 4 + i * 8, Y + 103, 5, 4, i === this.i ? 'y' : '#54487c'); g.restore();
  }
}
Play.prototype.apriArmi = function () { this.rapida = new CambioArma(this); this.armiViste = true; clearInput(); sfx('ok'); };

// ---------- con che grafica si gioca ----------
export const GRAFICHE = [
  { v: 8, n: '8 BIT', d: 'COME UNA VOLTA. NOSTALGIA GRATIS.' },
  { v: 16, n: '16 BIT', d: 'IL DOPPIO DEI PIXEL. E DEL NASO.' },
  { v: 32, n: 'SUPER 2.5D', d: 'STATUE VIVE, LUCI VERE.' },
];
export function mettiGrafica(v) { if ((save.grafica === 8 ? 8 : save.grafica) === v) return; save.grafica = v; storeSave(); rifai(); if (app.fit) app.fit(); }
export class SceltaGrafica {
  get tasti() { return { a: 'GIOCA', b: 'INDIETRO' }; }
  constructor(poi, indietro) { this.poi = poi; this.indietro = indietro; this.t = 0; this.i = Math.max(0, GRAFICHE.findIndex(q => q.v === (save.grafica === 8 ? 8 : save.grafica))); this.lama = 99; app.ui = 'menu'; this.foto = anteprime(Math.floor((W - 16) / GRAFICHE.length) - 12, 64); save.graficaScelta = 1; }
  metti(i) { if (i === this.i) return; const c = document.createElement('canvas'); c.width = buf.width; c.height = buf.height; c.getContext('2d').drawImage(buf, 0, 0); this.prima = c; this.lama = 0; this.i = i; mettiGrafica(GRAFICHE[i].v); sfx('riff'); }
  tap(x, y) { const n = GRAFICHE.length, w = (W - 16) / n, k = Math.floor((x - 8) / w); if (y > 26 && y < 146 && k >= 0 && k < n) { if (k !== this.i) { this.metti(k); return false; } return true; } if (y >= 146) return true; if (x > 250 && y < 22 && this.indietro) { sfx('menu'); go(this.indietro); } return false; }
  step() { this.t++; this.lama++; const n = GRAFICHE.length; if (this.t < 10) return; if (hit.left) this.metti((this.i + n - 1) % n); if (hit.right) this.metti((this.i + 1) % n); if ((hit.b || hit.start) && this.indietro) { sfx('menu'); go(this.indietro); return; } if (hit.a) { sfx('ok'); storeSave(); this.poi(); } }
  draw() {
    if (SUP && !this.foto.vive) this.foto = anteprime(Math.floor((W - 16) / GRAFICHE.length) - 12, 64);
    const t = this.t, n = GRAFICHE.length, w = Math.floor((W - 16) / n); spr('sfondi/selva', 0, 0); fade(.55); rect(0, 0, W, 21, 'k'); textC('CON CHE GRAFICA GIOCHI?', 7, 'y');
    GRAFICHE.forEach((q, i) => { const x = 8 + i * w + 2, su = i === this.i, W1 = w - 4; rect(x - 1, 25, W1 + 2, 122, su ? 'y' : 'k'); rect(x, 26, W1, 120, su ? '#881400' : '#181028'); rect(x + 3, 42, W1 - 6, 66, 'k'); textC(q.n, 31, su ? 'w' : 'l', null, x + W1 / 2);
      { const f = (t >> 3) & 3, F = this.foto[q.v], S = immagini.super_ante, l = S && S.width / 4; g.save(); g.imageSmoothingEnabled = q.v === 32; if (F) g.drawImage(F[f], x + 4, 43, W1 - 8, 64); else if (l) g.drawImage(S, f * l, 0, l, S.height, x + 4, 43, W1 - 8, 64); g.restore(); if (q.v === 32 && su && !SUP) { rect(x + 4, 92, W1 - 8, 15, 'k'); const s = statoS.err ? 'NON C\'È' : statoS.tot ? statoS.t + ' DI ' + statoS.tot : 'ARRIVA…'; textC(s, 95, (t >> 3) & 1 ? 'y' : 'w', null, x + W1 / 2); } } wrap(q.d, Math.floor((W1 - 6) / 8)).slice(0, 4).forEach((r, j) => textC(r, 110 + j * 9, su ? 'w' : 'l', null, x + W1 / 2)); });
    rect(0, 150, W, 30, 'k'); textC('SI CAMBIA QUANDO VUOI NELLE OPZIONI', 154, 'l'); { const s = 'SI PARTE!', X = 160 - s.length * 4 + ((tastoW('a') + 4) >> 1); tasto('a', X - tastoW('a') - 4, 165); text(s, X, 167, (t >> 4) & 1 ? 'y' : 'w'); }
    if (this.lama < 40 && this.prima) { const x = Math.min(W, this.lama * 9); g.save(); g.beginPath(); g.rect(x, 0, W - x, H); g.clip(); g.imageSmoothingEnabled = false; g.drawImage(this.prima, 0, 0, W, H); g.restore(); rect(x - 2, 0, 4, H, 'w'); rect(x - 5, 0, 3, H, 'y'); }
  }
}
// Quattro fotogrammi di gioco per ogni grafica, preparati una volta sola: così si vedono tutte insieme, qualunque sia quella accesa adesso.
// Anche il 2.5D si muove (0.1.24): coi disegni veri se il pacchetto è già aperto, altrimenti con la striscia pronta super_ante (la rifà tools/ante.mjs).
export function quadretto24(v, f, w, h) {
  spr('sfondi/selva', -70, -84); const B = v === 32 && SUP && SUP.f._cima_selva; if (B) for (let i = 0; i * 16 < w; i++) g.drawImage(SUP.img[B[0]], B[1] + (i % 5) * 64, B[2], 64, 76, i * 16, h - 12, 16, 19); else { rect(0, h - 7, w, 7, '#5a3410'); rect(0, h - 7, w, 2, 'g'); }
  const m = w >> 1, y = h - (B ? 8 : 6); sprBody('dante/corsa' + f, m - 30, y); sprBody('bea/' + (f & 1 ? 'chitarra' : 'fermo0'), m, y); sprBody('virgilio/fermo0', m + 30, y, true);
  const c = document.createElement('canvas'); c.width = w * Z; c.height = h * Z; c.getContext('2d').drawImage(buf, 0, 0, w * Z, h * Z, 0, 0, w * Z, h * Z); return c;
}
function anteprime(w, h) {
  const era = save.grafica, O = {}; for (const { v } of GRAFICHE) {
    if (v === 32 && !SUP) continue;
    save.grafica = v; mettiZ(v === 32 ? 4 : 2); setAtlas(atlas); O[v] = [0, 1, 2, 3].map(f => quadretto24(v, f, w, h));
  }
  save.grafica = era; mettiZ(); setAtlas(atlas); O.vive = !!SUP; return O;
}
