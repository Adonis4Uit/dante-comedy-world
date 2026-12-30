// La prima volta che si apre il gioco (0.1.16): tre inferni affiancati, la stessa scena dal vivo a 8 bit, a 16 bit e in super grafica.
// Chi corre da una parte all'altra si trasforma passando la lama. Dopo un aggiornamento chiede se si continua come prima.
import { g, W, H, Z, VERSIONE, save, storeSave, hit, pad, rect, text, textC, scritta9, wrap, clamp, rnd, fonte, frameSize, hasFrame, FRAMES, setAtlas, atlas, SUP, mettiZ, superG, tondaS, lustroS, clearInput } from './core.js';
import { app, go } from './scenes.js';
import { sfx, play } from './audio.js';
import { tasto, tastoW } from './quadri.js';
import { GRAFICHE, mettiGrafica } from './scelte.js';
import { caricaSuper, statoS, accendiSuper } from './supera.js';
import { rifai } from './pacchi.js';

const MODI16 = [8, 16, 32], ETICH = { 8: '8 BIT', 16: '16 BIT', 32: 'SUPER 2.5D' };
const DICE16 = {
  8: [['dante', 'VEDO TUTTO A QUADRETTI!'], ['virgilio', 'È L\'ETÀ. IN PIXEL, MA È L\'ETÀ.'], ['bea', 'HO DODICI COLORI E LI SPENDO TUTTI IN CAPELLI.'], ['dante', 'IL NASO È MEZZO SCHERMO. FEDELE.']],
  16: [['dante', 'HO LE GINOCCHIA! E SI PIEGANO!'], ['virgilio', 'IL DOPPIO DEI PIXEL, LA STESSA PAZIENZA.'], ['bea', 'ADESSO SI VEDE CHE LA CHITARRA È ACCORDATA.'], ['dante', 'QUANTE SFUMATURE DI ROSSO. TUTTE SUDATE.']],
  32: [['dante', 'SI VEDE OGNI PORO DEL NASO. OGNI. PORO.'], ['virgilio', 'SEMBRO UNA STATUA. FINALMENTE.'], ['bea', 'LUCI VERE! QUALCUNO MI FACCIA UN VIDEO!'], ['virgilio', 'BELLO. PESA DI PIÙ. COME DANTE.']],
};
const NOMI5 = ['sfondi/selva', 'selva_top', 'selva_fill', 'scena/luna', 'scena/albero', 'scena/funghi', 'scena/cespuglio', 'scena/lampione', 'scena/lapide', 'moneta0', 'moneta1', 'moneta2', 'moneta3', 'moneta4', 'moneta5', 'dante/impreca', 'dante/salto', 'bea/salto', 'virgilio/salto', 'bea/chitarra', 'dante/vittoria', 'bea/vittoria', 'virgilio/boh', 'nemici/tronco0', 'nemici/tronco1', 'dante/corsa0', 'dante/corsa1', 'dante/corsa2', 'dante/corsa3', 'bea/corsa0', 'bea/corsa1', 'bea/corsa2', 'bea/corsa3', 'virgilio/corsa0', 'virgilio/corsa1'];
// Serve? Mai aperto prima, oppure aperto con una versione diversa. In prova e nelle demo no.
export const vuoleScelta = () => location.hash !== '#prova' && save.vers !== VERSIONE;
export const conScelta = poi => vuoleScelta() ? new PrimaVolta(poi) : poi();
const nuovo16 = () => !save.vers && !save.level && !save.faints && !Object.keys(save.stat || {}).length && !save.graficaScelta;

export class PrimaVolta {
  constructor(poi, tipo) {
    this.cinema = true; this.poi = poi; this.nuovo = tipo ? tipo === 'nuovo' : nuovo16(); this.t = 0; this.prima = save.grafica === 8 ? 8 : save.grafica === 32 ? 32 : 16; this.i = MODI16.indexOf(this.prima); app.ui = 'menu'; this.salto = {}; this.dt = 0; this.dk = 0; this.sci = [];
    this.w = [W / 3, W / 3, W / 3]; this.corri = [{ n: 'bea', x: -30 }, { n: 'virgilio', x: -92 }, { n: 'dante', x: -140 }, { n: 'tronco', x: -186 }]; this.F = {}; this.leggi(8); this.leggi(16);
    caricaSuper().then(ok => { if (ok) { this.leggi(32); this.pronta = 1; app.zeta = 4; mettiZ(4); if (app.fit) app.fit(); } }); play('titolo');
  }
  get tasti() { return { a: 'QUESTA', b: '', c: '', d: '' }; }
  // Le fonti dei disegni di una grafica si leggono una volta: poi si usano anche se quella accesa è un'altra.
  leggi(v) { const era = save.grafica, z = Z; save.grafica = v; mettiZ(); setAtlas(atlas); const O = this.F[v] = {}; for (const n of NOMI5) if (FRAMES[n]) O[n] = fonte(n); if (v === 32 && SUP) for (const k of ['_cima_selva', '_muro_selva']) O[k] = SUP.f[k]; save.grafica = era; mettiZ(z === 4 ? 4 : undefined); setAtlas(atlas); }
  dis(v, n, x, y, flip) { const q = this.F[v][n]; if (!q) return; const [w, h] = frameSize(n), m = q[4]; g.save(); g.translate(x + (flip ? w : 0), y); if (flip) g.scale(-1, 1); if (m) g.drawImage(q[0], m[1], m[2], m[3], m[4], -m[5] / 4, -m[6] / 4, m[3] / 4, m[4] / 4); else { g.imageSmoothingEnabled = v === 32; g.drawImage(q[0], q[1], q[2], w * q[3], h * q[3], 0, 0, w, h); } g.restore(); }
  piedi(v, n, x, y, flip) { if (!FRAMES[n]) return; const [w, h] = frameSize(n); this.dis(v, n, x - w / 2, y - h, flip); }
  scegli(i) { if (i === this.i) return; this.i = i; this.dk++; this.dt = 0; sfx(['menu', 'riff', 'eroe'][i] || 'menu'); this.lampo = 10; for (const c of this.corri) this.salto[c.n] = this.salto[c.n] || 1; }
  conferma() { if (this.fine) return; if (MODI16[this.i] === 32 && !this.pronta) { sfx('no'); this.no = 50; return; } this.fine = 1; sfx('trofeo'); for (let i = 0; i < 60; i++) this.sci.push({ x: 160 + rnd(120) - 60, y: 100, vx: rnd(6) - 3, vy: -2 - rnd(4), c: 'yropgcu'[i % 7] }); }
  tap(x, y) {
    if (this.t < 20 || this.fine) return false; if (y > 146) { this.conferma(); return false; } let a = 0; for (let i = 0; i < 3; i++) { if (x < a + this.w[i]) { if (i !== this.i) this.scegli(i); else { const c = this.corri.slice().sort((p, q) => Math.abs(p.x - x) - Math.abs(q.x - x))[0]; if (c && Math.abs(c.x - x) < 26) { this.salto[c.n] = this.salto[c.n] || 1; sfx(c.n === 'bea' ? 'riff' : 'salto'); } } return false; } a += this.w[i]; } return false;
  }
  step() {
    this.t++; this.dt++; if (this.no) this.no--; if (this.lampo) this.lampo--; if (this.dt > 260) { this.dt = 0; this.dk++; }
    const L = this.t < 40 ? [W / 3, W / 3, W / 3] : [0, 1, 2].map(i => this.fine ? (i === this.i ? W : 0) : i === this.i ? 212 : 54); for (let i = 0; i < 3; i++) this.w[i] += (L[i] - this.w[i]) * (this.fine ? .2 : .13);
    for (const c of this.corri) { c.x += 1.35; if (c.x > W + 40) c.x = -40 - (c.n === 'tronco' ? 30 : 0); if (this.salto[c.n]) { this.salto[c.n]++; if (this.salto[c.n] > 34) this.salto[c.n] = 0; } }
    if (this.t % 200 === 120) { const c = this.corri[Math.floor(rnd(3))]; if (!this.salto[c.n]) this.salto[c.n] = 1; } for (const s of this.sci) { s.x += s.vx; s.y += s.vy; s.vy += .16; }
    if (this.fine) { if (++this.fine === 16) { save.vers = VERSIONE; save.grafica = MODI16[this.i]; storeSave(); } if (this.fine > 84 && this.fine < 900) { this.fine = 900; clearInput(); app.zeta = 0; rifai(); mettiZ(); setAtlas(atlas); if (save.grafica === 32) accendiSuper(); if (app.fit) app.fit(); go(this.poi); } return; }
    if (this.t < 20) return; if (hit.left && this.i > 0) this.scegli(this.i - 1); if (hit.right && this.i < 2) this.scegli(this.i + 1); if (hit.up) { this.salto.dante = this.salto.dante || 1; sfx('salto'); } if (hit.a || hit.start) this.conferma();
  }
  scena(v, t) {
    const F = this.F[v], vera = F ? v : 16, su = 128; const off = (t * .22) % 640; for (let i = 0; i < 3; i++) this.dis(vera, 'sfondi/selva', i * 320 - off, 0, i & 1); this.dis(vera, 'scena/luna', 214, 24);
    const pas = (t * 1.0) % 32; const E = [['scena/albero', 40], ['scena/lampione', 150], ['scena/funghi', 236], ['scena/cespuglio', 330], ['scena/lapide', 410]]; for (const [n, x] of E) { const X = ((x - t * 1.0) % 480 + 480) % 480 - 60; this.piedi(vera, n, X, su + 1); }
    if (vera === 32 && F._cima_selva) { const C = F._cima_selva, M = F._muro_selva; for (let i = -1; i < 22; i++) { const k = (((i + Math.floor(t / 16)) % 5) + 5) % 5, X = i * 16 - (t % 16); g.drawImage(SUP.img[C[0]], C[1] + k * 64, C[2], 64, 76, X, su - 3, 16.1, 19); for (let r = 0; r < 3; r++) g.drawImage(SUP.img[M[0]], M[1] + k * 64, M[2] + r * 64, 64, 64, X, su + 16 + r * 16, 16.1, 16.1); } }
    else { const A = F_(this, vera, 'selva_top'), B = F_(this, vera, 'selva_fill'); g.imageSmoothingEnabled = false; for (let i = -1; i < 11; i++) { const X = Math.round(i * 32 - pas); g.drawImage(A[0], A[1], A[2], 32 * A[3], 16 * A[3], X, su, 32, 16); g.drawImage(B[0], B[1], B[2], 32 * B[3], 32 * B[3], X, su + 16, 32, 32); g.drawImage(B[0], B[1], B[2], 32 * B[3], 16 * B[3], X, su + 48, 32, 16); } }
    for (let i = 0; i < 5; i++) { const X = ((i * 26 + 120 - t * 1.0) % 520 + 520) % 520 - 60; this.dis(vera, 'moneta' + ((t >> 3) % 6), X, 74 - Math.sin(i * .8) * 10); }
    for (const c of this.corri) { const s = this.salto[c.n], y = s ? Math.sin(s / 34 * Math.PI) * (c.n === 'bea' ? 44 : 34) : 0, k = c.n === 'tronco' ? 'nemici/tronco' + ((t >> 3) & 1) : s && c.n !== 'tronco' ? c.n + '/salto' : c.n + '/corsa' + (c.n === 'virgilio' ? (t >> 3) & 1 : (t >> 2) & 3); if (vera === 32) { g.save(); g.globalAlpha = .45 - y * .006; g.fillStyle = '#000010'; g.beginPath(); g.ellipse(c.x, su + 1, 12 - y * .1, 2.4, 0, 0, 7); g.fill(); g.restore(); } this.piedi(vera, k, c.x, su + 1 - y); }
    if (vera === 32) { const G = g.createRadialGradient(236, 46, 4, 236, 46, 190); G.addColorStop(0, 'rgba(255,236,190,.2)'); G.addColorStop(.35, 'rgba(255,236,190,0)'); G.addColorStop(1, 'rgba(10,4,40,.24)'); g.fillStyle = G; g.fillRect(0, 0, W, H); for (let i = 0; i < 14; i++) { const x = (i * 53 + t * .3) % 330, y = 30 + (i * 37) % 90 + Math.sin(t * .03 + i) * 6; g.fillStyle = `rgba(190,255,130,${.35 + .35 * Math.sin(t * .08 + i)})`; g.beginPath(); g.arc(x, y, 1.1, 0, 7); g.fill(); } }
  }
  draw() {
    const t = this.t, obl = 9; rect(0, 0, W, H, 'k'); let a = 0; const B = [];
    for (let i = 0; i < 3; i++) { const b = a + this.w[i]; if (this.w[i] > .5) { g.save(); g.beginPath(); const s0 = i ? obl : 0, s1 = i < 2 ? obl : 0; g.moveTo(a + s0, 0); g.lineTo(b + s1, 0); g.lineTo(b - s1, H); g.lineTo(a - s0, H); g.closePath(); g.clip(); g.imageSmoothingEnabled = true; this.scena(MODI16[i], t); if (i !== this.i && !this.fine) { g.fillStyle = 'rgba(6,2,20,.42)'; g.fillRect(0, 0, W, H); } g.restore(); g.imageSmoothingEnabled = superG(); } a = b; if (i < 2 && this.w[i] > .5 && a < W - .5) B.push(a); }
    // La lama: una striscia di luce che trasforma chi ci passa.
    for (const x of B) { g.save(); g.globalCompositeOperation = 'lighter'; const G = g.createLinearGradient(x - 8, 0, x + 8, 0); G.addColorStop(0, 'rgba(255,180,40,0)'); G.addColorStop(.5, 'rgba(255,220,120,.9)'); G.addColorStop(1, 'rgba(255,180,40,0)'); g.fillStyle = G; g.beginPath(); g.moveTo(x + obl - 7, 0); g.lineTo(x + obl + 7, 0); g.lineTo(x - obl + 7, H); g.lineTo(x - obl - 7, H); g.fill(); g.restore(); g.fillStyle = '#fffbe0'; g.beginPath(); g.moveTo(x + obl - .9, 0); g.lineTo(x + obl + .9, 0); g.lineTo(x - obl + .9, H); g.lineTo(x - obl - .9, H); g.fill(); for (let k = 0; k < 6; k++) { const y = (t * 1.7 + k * 31) % H, X = x + obl - y / H * obl * 2 + Math.sin(t * .2 + k) * 4; rect(X, y, 2, 2, k & 1 ? 'y' : 'w'); } for (const c of this.corri) if (Math.abs(c.x - x + 4) < 12) for (let k = 0; k < 5; k++) rect(x - 6 + rnd(14), 96 + rnd(34), 2, 2, 'wyo'[k % 3]); }
    // Titoli.
    const v = MODI16[this.i], T = this.nuovo ? ['BENVENUTO ALL\'INFERNO!', 'COME LO VUOI VEDERE?'] : ['È ARRIVATA LA ' + VERSIONE + '!', 'CONTINUI COME PRIMA O CAMBI?']; if (!this.fine || this.fine < 20) { const k = Math.min(1, t / 16), y = -34 + 34 * k; g.save(); g.globalAlpha = .82; rect(0, y, W, 29, 'k'); g.restore(); rect(0, y + 29, W, 1, 'y'); textC(T[0], y + 5, 'y'); textC(T[1], y + 16, 'w'); }
    a = 0; for (let i = 0; i < 3; i++) { const cx = a + this.w[i] / 2, sc = i === this.i, n = ETICH[MODI16[i]]; a += this.w[i]; if (this.fine) continue; if (sc && this.w[i] > 120) { const w = n.length * 16 + 14; g.save(); g.translate(clamp(cx, w / 2 + 4, W - w / 2 - 4), 45); const z = 1 + (this.lampo || 0) * .03; g.scale(z, z); tondaS(-w / 2, -11, w, 23, 5, 'rgba(0,0,0,.72)'); g.scale(2, 2); scritta9(n, -n.length * 4, -4, (t >> 4) & 1 ? 'y' : 'o'); g.restore(); } else { [...(MODI16[i] === 32 ? 'SUPER' : n)].forEach((c, j) => scritta9(c, cx - 4 - (j * 9 / H * obl * 2 - 3), 50 + j * 11, 'w')); } }
    // Chi commenta.
    const q = DICE16[v][this.dk % DICE16[v].length], chi = this.corri.find(c => c.n === q[0]); if (!this.fine && t > 60 && this.dt > 16 && this.dt < 236 && chi && chi.x > 20 && chi.x < W - 20) { const L = wrap(q[1], 22), w = Math.max(...L.map(s => s.length)) * 8 + 12, h = L.length * 10 + 7, x = clamp(chi.x - w / 2, 4, W - w - 4), y = 88 - h; g.save(); tondaS(x - 1, y - 1, w + 2, h + 2, 6, 'k'); g.fillStyle = '#000'; g.beginPath(); g.moveTo(chi.x - 6, y + h); g.lineTo(chi.x + 6, y + h); g.lineTo(chi.x, y + h + 9); g.fill(); tondaS(x, y, w, h, 5, 'w'); g.fillStyle = '#fcfcfc'; g.beginPath(); g.moveTo(chi.x - 4, y + h - 1); g.lineTo(chi.x + 4, y + h - 1); g.lineTo(chi.x, y + h + 6); g.fill(); L.forEach((s, i) => text(s, x + 6, y + 5 + i * 10, 'k')); g.restore(); }
    // Tasto grande in basso.
    if (!this.fine) {
      const come = !this.nuovo && MODI16[this.i] === this.prima, s = MODI16[this.i] === 32 && !this.pronta ? statoS.err ? 'NON SCARICATA: SERVE LA RETE' : 'ARRIVA… ' + (statoS.tot ? statoS.t + ' DI ' + statoS.tot : '') : come ? 'CONTINUO COME PRIMA' : 'GIOCO COSÌ!', w = s.length * 8 + 34, x = (W - w) / 2, y = 149 + (this.no ? Math.sin(this.no) * 2 : 0), b = Math.sin(t * .12) * 1; g.save(); tondaS(x - 1, y + 1.5, w + 2, 21, 8, 'rgba(0,0,0,.6)'); tondaS(x, y + b, w, 19, 7, 'k'); tondaS(x + 1, y + 1 + b, w - 2, 17, 6, this.no ? 'r' : 'g'); tondaS(x + 1, y + 1 + b, w - 2, 17, 6); lustroS(x, y + b, w, 18, 1.2); g.fill(); tasto('a', x + 6, y + 3 + b); scritta9(s, x + 26, y + 6 + b, 'w'); g.restore();
      if ((t >> 5) & 1) { if (this.i > 0) freccia16(9, 100, -1); if (this.i < 2) freccia16(W - 9, 100, 1); } rect(0, 171, W, 9, 'k'); g.save(); g.translate(160, 173); g.scale(.62, .62); textC('SI CAMBIA QUANDO VUOI NELLE OPZIONI', 0, 'l', null, 0); g.restore();
    } else { for (const s of this.sci) rect(s.x, s.y, 3, 3, s.c); const F = this.fine; if (F > 12) { const s = { 8: 'ALLA VECCHIA MANIERA!', 16: 'SEDICI BIT DI PECCATI!', 32: 'CHE SPETTACOLO D\'INFERNO!' }[v]; g.save(); g.translate(160, 62); const z = Math.min(1.5, .4 + F * .05); g.scale(z, z); scritta9(s, -s.length * 4, -4, (F >> 2) & 1 ? 'y' : 'w'); g.restore(); textC('LE ALTRE DUE SI SONO OFFESE.', 88, 'w', 'k'); } if (F > 66) { g.fillStyle = `rgba(0,0,0,${Math.min(1, (F - 66) / 16)})`; g.fillRect(0, 0, W, H); } }
    if (this.lampo > 4) { g.fillStyle = `rgba(255,255,255,${(this.lampo - 4) * .07})`; g.fillRect(0, 0, W, H); }
  }
}
const F_ = (s, v, n) => s.F[v][n];
const freccia16 = (x, y, d) => { g.fillStyle = '#000'; g.beginPath(); g.moveTo(x + d * 7, y); g.lineTo(x - d * 6, y - 9); g.lineTo(x - d * 6, y + 9); g.fill(); g.fillStyle = '#f8d838'; g.beginPath(); g.moveTo(x + d * 5, y); g.lineTo(x - d * 4, y - 6); g.lineTo(x - d * 4, y + 6); g.fill(); };
