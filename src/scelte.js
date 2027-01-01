// Scelte veloci (0.1.15): cambio arma in mezzo allo schermo col gioco fermo, scelta della grafica prima di partire.
import { g, W, H, Z, buf, spr, sprBody, rect, text, textC, panel, tondaS, superG, wrap, hit, pad, save, storeSave, clamp, hasFrame, frameSize, clearInput, fade, setAtlas, atlas, SUP, mettiZ } from './core.js';
import { dueM } from './lingua.js';
import { sfx } from './audio.js';
import { app, go, Play } from './scenes.js';
import { ARMI, OGGETTI, inMano, tasca, usaOggetto } from './armi.js';
import { tasto, tastoW } from './quadri.js';
import { rifai } from './pacchi.js';
import { statoS } from './supera.js';
import { immagini } from './pelle.js';
import { graficaOra, segnaGrafica, accendi30, pronto30, caricaCartone, sincrono30 } from './cartone.js';

const COLS = { dante: 'r', bea: 'p', virgilio: 'c' }, CHI5 = { dante: 'DANTE', bea: 'BEATRICE', virgilio: 'VIRGILIO' };
// Disegna un'icona ingrandita, centrata.
function icGrande(n, cx, cy, z) { const k = 'icone/' + n; if (!hasFrame(k)) return; const [w, h] = frameSize(k); g.save(); g.translate(cx, cy); g.scale(z, z); spr(k, -w / 2, -h / 2); g.restore(); }
// Arma e oggetto (0.1.27): un riquadro solo in mezzo allo schermo, col gioco fermo. Arma apre le armi; Su + Arma apre gli oggetti. Destra e sinistra scelgono, su e giù passano dalle une agli altri.
// Anche tenendo premuto Arma si arriva agli oggetti: serve ai pad senza la freccia in su.
export class CambioArma {
  constructor(gm, ogg) { this.gm = gm; this.t = 0; this.w = gm.p.who; this.tieni = !ogg; this.modo(ogg ? 1 : 0); }
  get tasti() { return this.ogg ? { a: this.L.length ? 'USA' : 'CHIUDI', b: this.L.length ? 'IN TASCA' : '', c: 'ARMI', d: '', g: this.L.length > 1 ? 'ALTRO' : '' } : { a: 'PRENDI', b: 'CHIUDI', c: 'OGGETTI', d: '', g: 'ALTRA' }; }
  modo(o) { this.ogg = o; this.L = o ? OGGETTI.filter(q => (save.borsa[q[0]] | 0) > 0) : ARMI[this.w].filter(a => !a[0] || save.armi[a[0]]); this.i = Math.max(0, this.L.findIndex(a => a[0] === (o ? tasca() : inMano(this.w)))); this.x = this.i; this.no = 0; this.cam = this.t; }
  gira(d) { const n = this.L.length; if (n < 2) { sfx('no'); this.no = 40; return; } this.i = (this.i + d + n) % n; this.x = this.i - d * .9; if (this.ogg) save.tasca = this.L[this.i][0]; else save.arma[this.w] = this.L[this.i][0]; sfx('menu'); }
  cambia() { this.tieni = false; this.modo(this.ogg ? 0 : 1); sfx('pagina2'); }
  chiudi(usa) { const gm = this.gm, q = this.L[this.i]; gm.rapida = null; clearInput(); storeSave(); if (!q) { sfx('menu'); return; } if (this.ogg) { save.tasca = q[0]; if (usa) { if (gm.volo) { sfx('no'); gm.pop(gm.p.cx, gm.p.y - 12, 'NON QUI', 'l'); } else usaOggetto(gm.p, gm); return; } } sfx('ok'); gm.pop(gm.p.cx, gm.p.y - 12, q[1], 'w'); }
  tap(x, y) { if (y < 24 || y > 158) { this.chiudi(); return false; } if (y < 46) { if ((x > 160) !== !!this.ogg) this.cambia(); return false; } if (y > 136 && x > 160) { this.chiudi(); return false; } if (x < 110 && y < 104) { this.gira(-1); return false; } if (x > 210 && y < 104) { this.gira(1); return false; } return true; }
  step() {
    this.t++; this.x += (this.i - this.x) * .3; if (this.no) this.no--; if (this.tieni && !pad.g) this.tieni = false; if (this.t < 5) return; if (this.tieni && this.t > 26) { this.cambia(); return; }
    if (hit.left) this.gira(-1); if (hit.right || hit.g || hit.armi) this.gira(1); if (hit.up || hit.down || hit.c) { this.cambia(); return; } if (hit.a) this.chiudi(1); else if (hit.b || hit.start || hit.borsa) this.chiudi();
  }
  draw() {
    const k = Math.min(1, this.t / 7), n = this.L.length, q = this.L[this.i], c = COLS[this.w], X0 = 14, W0 = W - 28, Y = 24, h = 134; fade(.55 * k); g.save(); g.globalAlpha = k; g.translate(0, Math.round((1 - k) * 8)); panel(X0, Y, W0, h, this.ogg ? 'y' : c, 'n');
    // Le due linguette: quella accesa dice che cosa si sta scegliendo.
    ['ARMA', 'OGGETTO'].forEach((s, i) => { const su = i === this.ogg, x = X0 + 6 + i * 138, L = 136; if (superG()) { tondaS(x, Y + 5, L, 15, 4, 'k'); tondaS(x + .8, Y + 5.8, L - 1.6, 13.4, 3.4, su ? i ? '#f0b828' : '#d83820' : '#2c2048'); } else { rect(x, Y + 5, L, 15, 'k'); rect(x + 1, Y + 6, L - 2, 13, su ? i ? 'y' : 'r' : '#2c2048'); } const t = su ? 0 : tastoW(i ? 'su' : 'giu') + 3, X = x + (L >> 1) - ((s.length * 8 + t) >> 1); if (!su) tasto(i ? 'su' : 'giu', X, Y + 7); text(s, X + t, Y + 9, su ? i ? 'k' : 'w' : 'l'); });
    if (!q) { icGrande('sacco', 160, Y + 46, 1.6); textC('TASCHE VUOTE', Y + 76, 'y'); wrap('GLI OGGETTI STANNO NEI LIBRI, NELLE MANI DEI NEMICI E IN BOTTEGA.', 33).forEach((r, i) => textC(r, Y + 88 + i * 10, 'w')); }
    else {
      const f = this.no ? Math.sin(this.no) * 3 : 0, cc = this.ogg ? '#c88818' : c; g.save(); g.beginPath(); g.rect(X0 + 18, Y + 22, W0 - 36, 52); g.clip(); for (let j = 0; j < n; j++) { let d = j - this.x; if (n > 2) d = ((d + n / 2) % n + n) % n - n / 2; if (Math.abs(d) > 2.4) continue; const a = Math.abs(d), z = 2.4 - Math.min(1, a) * 1.1, X = 160 + d * 68 + f; g.globalAlpha = k * (a > .6 ? .5 : 1); if (a < .5) { rect(X - 25, Y + 24, 50, 48, 'k'); rect(X - 24, Y + 25, 48, 46, cc); rect(X - 22, Y + 27, 44, 42, '#f8ecc8'); } icGrande(this.L[j][2], X, Y + 48, z); if (this.ogg && a < .5) { const s = 'X' + (save.borsa[this.L[j][0]] | 0); text(s, X + 22 - s.length * 8, Y + 61, '#881400'); } } g.restore(); g.globalAlpha = k;
      if (n > 1) { const o = (this.t >> 3) & 1; for (const [x, d] of [[X0 + 7 - o, -1], [X0 + W0 - 8 + o, 1]]) for (let i = 0; i < 9; i++) rect(x - d * i + (d < 0 ? 0 : -1), Y + 48 - (8 - Math.abs(8 - i)), 2, 1 + (8 - Math.abs(8 - i)) * 2, 'y'); }
      textC(q[1], Y + 77, 'y'); const D = n > 1 || this.ogg ? q[4].replace(/\{su\} \{giu\}/g, 'SU E GIÙ').replace(/\{b\} ?/g, dueM('COLPO ', 'HIT ')).replace(/\{\w+\} ?/g, '') : 'PER ORA HAI SOLO QUESTA. LE ALTRE SONO DAL PICCIONE, IN NEGOZIO.', R = wrap(D, 33), v = Math.floor(this.t / 170) % Math.ceil(R.length / 2) * 2; R.slice(v, v + 2).forEach((s, i) => textC(s, Y + 89 + i * 10, 'w')); if (n > 1) for (let i = 0; i < n; i++) rect(160 - n * 4 + i * 8, Y + 111, 5, 3, i === this.i ? 'y' : '#54487c');
    }
    const V = q ? this.ogg ? [['a', 'USA ORA'], ['b', 'IN TASCA']] : [['a', 'PRENDI'], ['b', 'CHIUDI']] : [['a', 'CHIUDI']], L = V.reduce((s, [z, r]) => s + tastoW(z) + 4 + r.length * 8, (V.length - 1) * 16); let x = 160 - (L >> 1); V.forEach(([z, r]) => { x += tasto(z, x, Y + 118) + 3; text(r, x, Y + 120, 'w'); x += r.length * 8 + 16; }); g.restore();
  }
}
Play.prototype.apriArmi = function (ogg) { this.rapida = new CambioArma(this, ogg); this[ogg ? 'oggettiVisti' : 'armiViste'] = true; for (const k in hit) hit[k] = false; sfx('ok'); };

// ---------- con che grafica si gioca ----------
export const GRAFICHE = [
  { v: 8, n: '8 BIT', d: 'COME UNA VOLTA. NOSTALGIA GRATIS.' },
  { v: 16, n: '16 BIT', d: 'IL DOPPIO DEI PIXEL. E DEL NASO.' },
  { v: 32, n: 'SUPER 2.5D', d: 'STATUE VIVE, LUCI VERE.' },
  { v: 30, n: 'RUBBER HOSE', d: 'GOMMA E INCHIOSTRO: METÀ È SU DANTE.' },
];
export function mettiGrafica(v) { if (graficaOra() === v) return; segnaGrafica(v); storeSave(); rifai(); if (app.fit) app.fit(); }
export class SceltaGrafica {
  get tasti() { return { a: 'GIOCA', b: 'INDIETRO' }; }
  constructor(poi, indietro) { this.poi = poi; this.indietro = indietro; this.t = 0; this.i = Math.max(0, GRAFICHE.findIndex(q => q.v === graficaOra())); this.lama = 99; app.ui = 'menu'; this.foto = anteprime(Math.floor((W - 16) / GRAFICHE.length) - 12, 64); save.graficaScelta = 1; caricaCartone(); }
  metti(i) { if (i === this.i) return; const c = document.createElement('canvas'); c.width = buf.width; c.height = buf.height; c.getContext('2d').drawImage(buf, 0, 0); this.prima = c; this.lama = 0; this.i = i; mettiGrafica(GRAFICHE[i].v); sfx('riff'); }
  tap(x, y) { const n = GRAFICHE.length, w = (W - 16) / n, k = Math.floor((x - 8) / w); if (y > 26 && y < 146 && k >= 0 && k < n) { if (k !== this.i) { this.metti(k); return false; } return true; } if (y >= 146) return true; if (x > 250 && y < 22 && this.indietro) { sfx('menu'); go(this.indietro); } return false; }
  step() { this.t++; this.lama++; const n = GRAFICHE.length; if (this.t < 10) return; if (hit.left) this.metti((this.i + n - 1) % n); if (hit.right) this.metti((this.i + 1) % n); if ((hit.b || hit.start) && this.indietro) { sfx('menu'); go(this.indietro); return; } if (hit.a) { sfx('ok'); storeSave(); this.poi(); } }
  draw() {
    if (SUP && !this.foto.vive || pronto30() && !this.foto.disegni) this.foto = anteprime(Math.floor((W - 16) / GRAFICHE.length) - 12, 64);
    const t = this.t, n = GRAFICHE.length, w = Math.floor((W - 16) / n); spr('sfondi/selva', 0, 0); fade(.55); rect(0, 0, W, 21, 'k'); textC('CON CHE GRAFICA GIOCHI?', 7, 'y');
    GRAFICHE.forEach((q, i) => { const x = 8 + i * w + 2, su = i === this.i, W1 = w - 4; rect(x - 1, 25, W1 + 2, 122, su ? 'y' : 'k'); rect(x, 26, W1, 120, su ? '#881400' : '#181028'); rect(x + 3, 42, W1 - 6, 66, 'k'); { const k = Math.min(1, (W1 - 6) / (q.n.length * 8)); g.save(); g.translate(x + W1 / 2, 31 + (1 - k) * 4); g.scale(k, k); textC(q.n, 0, su ? 'w' : 'l', null, 0); g.restore(); }
      { const f = (t >> 3) & 3, F = this.foto[q.v], S = immagini.super_ante, l = S && S.width / 4; g.save(); g.imageSmoothingEnabled = q.v >= 30; if (F) g.drawImage(F[f], x + 4, 43, W1 - 8, 64); else if (l && q.v === 32) g.drawImage(S, f * l, 0, l, S.height, x + 4, 43, W1 - 8, 64); g.restore(); if (q.v === 32 && su && !SUP || q.v === 30 && !pronto30()) { rect(x + 4, 92, W1 - 8, 15, 'k'); const s = statoS.err ? 'NON C\'È' : statoS.tot ? statoS.t + ' DI ' + statoS.tot : 'ARRIVA…'; textC(s, 95, (t >> 3) & 1 ? 'y' : 'w', null, x + W1 / 2); } } wrap(q.d, Math.floor((W1 - 4) / 6)).slice(0, 5).forEach((r, j) => { g.save(); g.translate(x + W1 / 2, 110 + j * 7); g.scale(.75, .75); textC(r, 0, su ? 'w' : 'l', null, 0); g.restore(); }); });
    rect(0, 150, W, 30, 'k'); textC('SI CAMBIA QUANDO VUOI NELLE OPZIONI', 154, 'l'); { const s = 'SI PARTE!', X = 160 - s.length * 4 + ((tastoW('a') + 4) >> 1); tasto('a', X - tastoW('a') - 4, 165); text(s, X, 167, (t >> 4) & 1 ? 'y' : 'w'); }
    if (this.lama < 40 && this.prima) { const x = Math.min(W, this.lama * 9); g.save(); g.beginPath(); g.rect(x, 0, W - x, H); g.clip(); g.imageSmoothingEnabled = false; g.drawImage(this.prima, 0, 0, W, H); g.restore(); rect(x - 2, 0, 4, H, 'w'); rect(x - 5, 0, 3, H, 'y'); }
  }
}
// Quattro fotogrammi di gioco per ogni grafica, preparati una volta sola: così si vedono tutte insieme, qualunque sia quella accesa adesso.
// Anche il 2.5D si muove (0.1.24): coi disegni veri se il pacchetto è già aperto, altrimenti con la striscia pronta super_ante (la rifà tools/ante.mjs).
export function quadretto24(v, f, w, h) {
  spr('sfondi/selva', -70, -84); const B = v === 32 && SUP && SUP.f._cima_selva, T30 = v === 30 && SUP && SUP.f._terra30_selva; if (T30) { for (let i = 0; i * 16 < w; i++) { g.drawImage(SUP.img[T30[0]], i % 10 * 80, 110, 80, 80, i * 16, h - 8, 16, 16); g.drawImage(SUP.img[T30[0]], i % 10 * 80, 0, 80, 110, i * 16, h - 14, 16, 22); } } else if (B) for (let i = 0; i * 16 < w; i++) g.drawImage(SUP.img[B[0]], B[1] + (i % 5) * 64, B[2], 64, 76, i * 16, h - 12, 16, 19); else { rect(0, h - 7, w, 7, '#5a3410'); rect(0, h - 7, w, 2, 'g'); }
  const m = w >> 1, y = h - (B || T30 ? 8 : 6); sprBody('dante/corsa' + f, m - 30, y); sprBody('bea/' + (f & 1 ? 'chitarra' : 'fermo0'), m, y); sprBody('virgilio/fermo0', m + 30, y, true);
  const c = document.createElement('canvas'); c.width = w * Z; c.height = h * Z; c.getContext('2d').drawImage(buf, 0, 0, w * Z, h * Z, 0, 0, w * Z, h * Z); return c;
}
function anteprime(w, h) {
  const era = graficaOra(), O = {}; for (const { v } of GRAFICHE) {
    if (v === 32 && !SUP || v === 30 && !pronto30()) continue;
    segnaGrafica(v); accendi30(v === 30, 1); mettiZ(v >= 30 ? 4 : 2); setAtlas(atlas); O[v] = [0, 1, 2, 3].map(f => quadretto24(v, f, w, h));
  }
  segnaGrafica(era); accendi30(era === 30, 1); mettiZ(); setAtlas(atlas); O.disegni = pronto30(); O.vive = !!SUP; return O;
}
