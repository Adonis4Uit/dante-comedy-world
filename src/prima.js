// La prima volta che si apre il gioco (0.1.16): tre inferni affiancati, la stessa scena dal vivo a 8 bit, a 16 bit e in super grafica.
// Chi corre da una parte all'altra si trasforma passando la lama. Dopo un aggiornamento chiede se si continua come prima.
import { g, W, H, Z, VERSIONE, save, storeSave, hit, pad, rect, text, textC, scritta9, wrap, clamp, rnd, fonte, frameSize, hasFrame, FRAMES, setAtlas, atlas, SUP, mettiZ, superG, tondaS, lustroS, clearInput } from './core.js';
import { app, go } from './scenes.js';
import { sfx, play } from './audio.js';
import { tasto, tastoW } from './quadri.js';
import { GRAFICHE, mettiGrafica } from './scelte.js';
import { caricaSuper, statoS, accendiSuper } from './supera.js';
import { rifai } from './pacchi.js';
import { graficaOra, segnaGrafica, accendi30, caricaCartone, sincrono30 } from './cartone.js';
import { SceltaLingua27 } from './scelta_lingua.js';

const MODI16 = [8, 16, 32, 30], N16 = MODI16.length;
const DICE16 = {
  8: [['dante', 'VEDO TUTTO A QUADRETTI!'], ['virgilio', 'È L\'ETÀ. IN PIXEL, MA È L\'ETÀ.'], ['bea', 'HO DODICI COLORI E LI SPENDO TUTTI IN CAPELLI.'], ['dante', 'IL NASO È MEZZO SCHERMO. FEDELE.']],
  16: [['dante', 'HO LE GINOCCHIA! E SI PIEGANO!'], ['virgilio', 'IL DOPPIO DEI PIXEL, LA STESSA PAZIENZA.'], ['bea', 'ADESSO SI VEDE CHE LA CHITARRA È ACCORDATA.'], ['dante', 'QUANTE SFUMATURE DI ROSSO. TUTTE SUDATE.']],
  30: [['dante', 'PERCHÉ HO I GUANTI BIANCHI?'], ['virgilio', 'HO LE GAMBE DI GOMMA. SI VEDE CHE SONO FINTE?'], ['bea', 'HO GLI OCCHI A FETTA DI TORTA. E HO FAME.'], ['dante', 'L\'ALBERO MI HA FATTO L\'OCCHIOLINO.']],
  32: [['dante', 'SI VEDE OGNI PORO DEL NASO. OGNI. PORO.'], ['virgilio', 'SEMBRO UNA STATUA. FINALMENTE.'], ['bea', 'LUCI VERE! QUALCUNO MI FACCIA UN VIDEO!'], ['virgilio', 'BELLO. PESA DI PIÙ. COME DANTE.']],
};
// Le tre grafiche a colpo d'occhio: numero grande, frase, colori della targa, tre misure serie (più o meno) da 1 a 5.
const TARGA18 = {
  8: { n: '8', s: 'BIT', f: 'COME UNA VOLTA, COL CUORE', c: ['#ff9c20', '#7c2c00', '#ffe8a0'], m: [2, 1, 3] },
  16: { n: '16', s: 'BIT', f: 'PIÙ COLORI, PIÙ DETTAGLI', c: ['#40c8ff', '#083878', '#d8f8ff'], m: [3, 2, 4] },
  32: { n: '2.5D', s: 'SUPER', f: 'DIPINTA, CON LUCI E OMBRE', c: ['#ffd848', '#8c1060', '#fff8d0'], m: [5, 4, 5] },
  30: { n: 'HOSE', s: 'RUBBER', su: 1, t: 'RUBBER HOSE', f: 'INCHIOSTRO: METÀ È SU DANTE', c: ['#f0b048', '#7c1c28', '#fff0d0'], m: [5, 4, 5] },
}, MISURE18 = ['DETTAGLI', 'FATICA', 'NASO'];
const NOMI5 = ['sfondi/selva', 'selva_top', 'selva_fill', 'scena/luna', 'scena/albero', 'scena/funghi', 'scena/cespuglio', 'scena/lampione', 'scena/lapide', 'moneta0', 'moneta1', 'moneta2', 'moneta3', 'moneta4', 'moneta5', 'dante/impreca', 'dante/salto', 'bea/salto', 'virgilio/salto', 'bea/chitarra', 'dante/vittoria', 'bea/vittoria', 'virgilio/boh', 'nemici/tronco0', 'nemici/tronco1', 'dante/corsa0', 'dante/corsa1', 'dante/corsa2', 'dante/corsa3', 'bea/corsa0', 'bea/corsa1', 'bea/corsa2', 'bea/corsa3', 'virgilio/corsa0', 'virgilio/corsa1', ...['dante', 'virgilio', 'bea'].flatMap(w => [0, 1, 2, 3].map(i => 'ritratti/' + w + i))];
// Serve? Mai aperto prima, oppure aperto con una versione diversa. In prova e nelle demo no.
export const vuoleScelta = () => location.hash !== '#prova' && save.vers !== VERSIONE;
// Chi non ha mai aperto il gioco sceglie prima la lingua, poi la grafica.
export const conScelta = poi => vuoleScelta() ? (!save.linguaScelta && nuovo16() ? new SceltaLingua27(() => new PrimaVolta(poi), 1) : new PrimaVolta(poi)) : poi();
const nuovo16 = () => !save.vers && !save.level && !save.faints && !Object.keys(save.stat || {}).length && !save.graficaScelta;

export class PrimaVolta {
  constructor(poi, tipo) {
    this.cinema = true; this.poi = poi; this.nuovo = tipo ? tipo === 'nuovo' : nuovo16(); this.t = 0; this.prima = graficaOra(); this.i = MODI16.indexOf(this.prima); app.ui = 'menu'; this.salto = {}; this.dt = 0; this.dk = 0; this.sci = [];
    this.w = MODI16.map(() => W / N16); this.corri = [{ n: 'bea', x: -30 }, { n: 'virgilio', x: -92 }, { n: 'dante', x: -140 }, { n: 'tronco', x: -186 }]; this.F = {}; this.leggi(8); this.leggi(16);
    caricaSuper().then(ok => { if (ok) { this.leggi(32); this.pronta = 1; caricaCartone().then(si => { if (si && !this.fine) { this.leggi(30); this.pronta30 = 1; } }); app.zeta = 4; mettiZ(4); if (app.fit) app.fit(); } }); play('titolo');
  }
  get tasti() { return { a: 'QUESTA', b: '', c: '', d: '' }; }
  // Le fonti dei disegni di una grafica si leggono una volta: poi si usano anche se quella accesa è un'altra.
  leggi(v) { const era = graficaOra(), z = Z; segnaGrafica(v); accendi30(v === 30, 1); mettiZ(); setAtlas(atlas); const O = this.F[v] = {}; for (const n of NOMI5) if (FRAMES[n]) O[n] = fonte(n); if (v === 32 && SUP) for (const k of ['_cima_selva', '_muro_selva']) O[k] = SUP.f[k]; if (v === 30) { O.terra30 = SUP.f._terra30_selva; } segnaGrafica(era); accendi30(era === 30, 1); mettiZ(z === 4 ? 4 : undefined); setAtlas(atlas); }
  dis(v, n, x, y, flip) { const q = this.F[v][n]; if (!q) return; const [w, h] = frameSize(n), m = q[4]; g.save(); g.translate(x + (flip ? w : 0), y); if (flip) g.scale(-1, 1); if (m) { const z = m[7] || 4; g.drawImage(q[0], m[1], m[2], m[3], m[4], -m[5] / z, -m[6] / z, m[3] / z, m[4] / z); } else { g.imageSmoothingEnabled = v >= 30; g.drawImage(q[0], q[1], q[2], w * q[3], h * q[3], 0, 0, w, h); } g.restore(); }
  piedi(v, n, x, y, flip) { if (!FRAMES[n]) return; const [w, h] = frameSize(n); if (v === 30) { const k = Math.sin(this.t * .22) * .045; g.save(); g.transform(1 - k * .7, 0, 0, 1 + k, x - x * (1 - k * .7), y - y * (1 + k)); this.dis(v, n, x - w / 2, y - h, flip); g.restore(); return; } this.dis(v, n, x - w / 2, y - h, flip); }
  scegli(i) { if (i === this.i) return; this.i = i; this.dk++; this.dt = 0; sfx(['menu', 'riff', 'eroe', 'riff'][i] || 'menu'); this.lampo = 10; for (const c of this.corri) this.salto[c.n] = this.salto[c.n] || 1; }
  conferma() { if (this.fine) return; if (MODI16[this.i] === 32 && !this.pronta || MODI16[this.i] === 30 && !this.pronta30) { sfx('no'); this.no = 50; return; } this.fine = 1; sfx('trofeo'); for (let i = 0; i < 60; i++) this.sci.push({ x: 160 + rnd(120) - 60, y: 100, vx: rnd(6) - 3, vy: -2 - rnd(4), c: 'yropgcu'[i % 7] }); }
  tap(x, y) {
    if (this.t < 20 || this.fine) return false; if (y > 146) { this.conferma(); return false; } let a = 0; for (let i = 0; i < N16; i++) { if (x < a + this.w[i]) { if (i !== this.i) this.scegli(i); else { const c = this.corri.slice().sort((p, q) => Math.abs(p.x - x) - Math.abs(q.x - x))[0]; if (c && Math.abs(c.x - x) < 26) { this.salto[c.n] = this.salto[c.n] || 1; sfx(c.n === 'bea' ? 'riff' : 'salto'); } } return false; } a += this.w[i]; } return false;
  }
  step() {
    this.t++; this.dt++; if (this.no) this.no--; if (this.lampo) this.lampo--; if (this.dt > 260) { this.dt = 0; this.dk++; }
    const L = this.t < 40 ? MODI16.map(() => W / N16) : MODI16.map((_, i) => this.fine ? (i === this.i ? W : 0) : i === this.i ? 200 : 40); for (let i = 0; i < N16; i++) this.w[i] += (L[i] - this.w[i]) * (this.fine ? .2 : .13);
    for (const c of this.corri) { c.x += 1.35; if (c.x > W + 40) c.x = -40 - (c.n === 'tronco' ? 30 : 0); if (this.salto[c.n]) { this.salto[c.n]++; if (this.salto[c.n] > 34) this.salto[c.n] = 0; } }
    if (this.t % 200 === 120) { const c = this.corri[Math.floor(rnd(3))]; if (!this.salto[c.n]) this.salto[c.n] = 1; } for (const s of this.sci) { s.x += s.vx; s.y += s.vy; s.vy += .16; }
    if (this.fine) { if (++this.fine === 16) { save.vers = VERSIONE; segnaGrafica(MODI16[this.i]); storeSave(); } if (this.fine > 84 && this.fine < 900) { this.fine = 900; clearInput(); app.zeta = 0; rifai(); mettiZ(); setAtlas(atlas); if (save.grafica === 32) accendiSuper(() => sincrono30(() => rifai())); if (app.fit) app.fit(); go(this.poi); } return; }
    if (this.t < 20) return; if (hit.left && this.i > 0) this.scegli(this.i - 1); if (hit.right && this.i < N16 - 1) this.scegli(this.i + 1); if (hit.up) { this.salto.dante = this.salto.dante || 1; sfx('salto'); } if (hit.a || hit.start) this.conferma();
  }
  scena(v, t) {
    const F = this.F[v], vera = F ? v : 16, su = 128; const off = (t * .22) % 640; for (let i = 0; i < 3; i++) this.dis(vera, 'sfondi/selva', i * 320 - off, 0, i & 1); this.dis(vera, 'scena/luna', 214, 24);
    const pas = (t * 1.0) % 32; const E = [['scena/albero', 40], ['scena/lampione', 150], ['scena/funghi', 236], ['scena/cespuglio', 330], ['scena/lapide', 410]]; for (const [n, x] of E) { const X = ((x - t * 1.0) % 480 + 480) % 480 - 60; this.piedi(vera, n, X, su + 1); }
    if (vera === 30 && F.terra30) { const T = F.terra30, im = SUP.img[T[0]]; for (let i = -1; i < 22; i++) { const k = (((i + Math.floor(t / 16)) % 10) + 10) % 10, X = i * 16 - (t % 16); for (let r = 0; r < 4; r++) g.drawImage(im, k * 80, 110 + r % 3 * 80, 80, 80, X, su + r * 16, 16.1, 16.1); g.drawImage(im, k * 80, 0, 80, 110, X, su - 6, 16.1, 22); } }
    else if (vera === 32 && F._cima_selva) { const C = F._cima_selva, M = F._muro_selva; for (let i = -1; i < 22; i++) { const k = (((i + Math.floor(t / 16)) % 5) + 5) % 5, X = i * 16 - (t % 16); g.drawImage(SUP.img[C[0]], C[1] + k * 64, C[2], 64, 76, X, su - 3, 16.1, 19); for (let r = 0; r < 3; r++) g.drawImage(SUP.img[M[0]], M[1] + k * 64, M[2] + r * 64, 64, 64, X, su + 16 + r * 16, 16.1, 16.1); } }
    else { const A = F_(this, vera, 'selva_top'), B = F_(this, vera, 'selva_fill'); g.imageSmoothingEnabled = false; for (let i = -1; i < 11; i++) { const X = Math.round(i * 32 - pas); g.drawImage(A[0], A[1], A[2], 32 * A[3], 16 * A[3], X, su, 32, 16); g.drawImage(B[0], B[1], B[2], 32 * B[3], 32 * B[3], X, su + 16, 32, 32); g.drawImage(B[0], B[1], B[2], 32 * B[3], 16 * B[3], X, su + 48, 32, 16); } }
    for (let i = 0; i < 5; i++) { const X = ((i * 26 + 120 - t * 1.0) % 520 + 520) % 520 - 60; this.dis(vera, 'moneta' + ((t >> 3) % 6), X, 74 - Math.sin(i * .8) * 10); }
    for (const c of this.corri) { const s = this.salto[c.n], y = s ? Math.sin(s / 34 * Math.PI) * (c.n === 'bea' ? 44 : 34) : 0, k = c.n === 'tronco' ? 'nemici/tronco' + ((t >> 3) & 1) : s && c.n !== 'tronco' ? c.n + '/salto' : c.n + '/corsa' + (c.n === 'virgilio' ? (t >> 3) & 1 : (t >> 2) & 3); if (vera === 32) { g.save(); g.globalAlpha = .45 - y * .006; g.fillStyle = '#000010'; g.beginPath(); g.ellipse(c.x, su + 1, 12 - y * .1, 2.4, 0, 0, 7); g.fill(); g.restore(); } this.piedi(vera, k, c.x, su + 1 - y); }
    if (vera === 32) { const G = g.createRadialGradient(236, 46, 4, 236, 46, 190); G.addColorStop(0, 'rgba(255,236,190,.2)'); G.addColorStop(.35, 'rgba(255,236,190,0)'); G.addColorStop(1, 'rgba(10,4,40,.24)'); g.fillStyle = G; g.fillRect(0, 0, W, H); for (let i = 0; i < 14; i++) { const x = (i * 53 + t * .3) % 330, y = 30 + (i * 37) % 90 + Math.sin(t * .03 + i) * 6; g.fillStyle = `rgba(190,255,130,${.35 + .35 * Math.sin(t * .08 + i)})`; g.beginPath(); g.arc(x, y, 1.1, 0, 7); g.fill(); } }
  }
  // La grafica scelta: targa, frase, lente con la faccia vista da vicino, fumetto e tre misure.
  cartello(x0, larg, m, K) {
    const t = this.t, X = x0 + (this.i ? 13 : 7), D = x0 + larg - (this.i < N16 - 1 ? 13 : 7), k = clamp((larg - 150) / 60, 0, 1), z = 1 + (this.lampo || 0) * .025, nome = K.t || (K.s === 'BIT' ? K.n + ' BIT' : 'SUPER ' + K.n), w = nome.length * 16 + 16; g.save(); g.globalAlpha = k;
    g.save(); g.translate(clamp((X + D) / 2, w / 2 + 4, W - w / 2 - 4), 46); g.scale(z, z); tondaS(-w / 2 - 1, -11.5, w + 2, 25, 6, '#000'); tondaS(-w / 2, -10.5, w, 22, 5, K.c[1]); { const G = g.createLinearGradient(0, -10, 0, 11); G.addColorStop(0, 'rgba(255,255,255,.28)'); G.addColorStop(.48, 'rgba(255,255,255,.06)'); G.addColorStop(.52, 'rgba(0,0,0,.16)'); G.addColorStop(1, 'rgba(0,0,0,.3)'); tondaS(-w / 2, -10.5, w, 22, 5, K.c[1]); g.fillStyle = G; g.fill(); } g.strokeStyle = K.c[0]; g.lineWidth = 1.4; tondaS(-w / 2 + 1.5, -9, w - 3, 19, 4, 'rgba(0,0,0,0)'); g.stroke(); g.scale(2, 2); scritta9(nome, -nome.length * 4, -3.6, (t >> 4) & 1 ? 'y' : 'w'); g.restore();
    { const f = K.f; g.save(); g.translate(clamp((X + D) / 2, f.length * 3 + 6, W - f.length * 3 - 6), 61.5); tondaS(-f.length * 3 - 5, -1.5, f.length * 6 + 10, 9.5, 3, 'rgba(0,0,0,.66)'); g.scale(.75, .75); scritta9(f, -f.length * 4, 0, 'w'); g.restore(); }
    // La lente: la stessa faccia, ingrandita, così si vede subito quanto cambia.
    const q = DICE16[m][this.dk % DICE16[m].length], cx = X + 27, cy = 97, r = 24, v = 'ritratti/' + q[0] + [0, 1, 3, 2][this.dk & 3], F = this.F[m] || this.F[16], f = F[v] || F['ritratti/' + q[0] + '0']; if (f) {
      g.save(); g.lineCap = 'round'; g.strokeStyle = '#000'; g.lineWidth = 8; g.beginPath(); g.moveTo(cx - r * .7, cy + r * .74); g.lineTo(cx - r * 1.0, cy + r * 1.12); g.stroke(); g.strokeStyle = '#7c4818'; g.lineWidth = 5; g.stroke(); g.fillStyle = '#000'; g.beginPath(); g.arc(cx, cy, r + 3.6, 0, 7); g.fill(); g.fillStyle = K.c[0]; g.beginPath(); g.arc(cx, cy, r + 2.4, 0, 7); g.fill(); g.fillStyle = K.c[1]; g.beginPath(); g.arc(cx, cy, r + .4, 0, 7); g.fill(); g.beginPath(); g.arc(cx, cy, r - .4, 0, 7); g.clip(); g.fillStyle = K.c[1]; g.fillRect(cx - r, cy - r, r * 2, r * 2); const y = Math.sin(t * .06) * 1.2, M = f[4], L = r * 2.16; g.imageSmoothingEnabled = m >= 30; if (M) g.drawImage(f[0], M[1], M[2], M[3], M[4], cx - L / 2, cy - L / 2 + 2 + y, L, L); else g.drawImage(f[0], f[1], f[2], 32 * f[3], 32 * f[3], cx - L / 2, cy - L / 2 + 2 + y, L, L);
      g.strokeStyle = 'rgba(255,255,255,.65)'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, r - 4, -2.6, -1.9); g.stroke(); g.lineWidth = 1.2; g.beginPath(); g.arc(cx, cy, r - 4, -1.75, -1.6); g.stroke(); g.restore(); }
    if (this.dt > 10 && t > 40) { const L = wrap(q[1], 15), n = Math.min(1, (this.dt - 10) / 8), bw = Math.max(...L.map(s => s.length)) * 7 + 12, bh = L.length * 9 + 7, bx = Math.min(cx + r + 8, D - bw - 2), by = clamp(cy - 6 - bh / 2, 74, 127 - bh); g.save(); g.translate(bx, by + bh / 2); g.scale(n, n); g.translate(-bx, -by - bh / 2); const cod = (o, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(bx + 3, by + bh / 2 - 4 - o); g.lineTo(bx + 3, by + bh / 2 + 5 + o); g.lineTo(bx - 7 - o * 1.4, by + bh / 2 + 1); g.fill(); }; tondaS(bx - 1.2, by - 1.2, bw + 2.4, bh + 2.4, 6, 'k'); cod(1.2, '#000'); tondaS(bx, by, bw, bh, 5, 'w'); cod(0, '#fcfcfc'); L.forEach((s, i) => { g.save(); g.translate(bx + 6, by + 5 + i * 9); g.scale(.875, .875); text(s, 0, 0, 'k'); g.restore(); }); g.restore(); }
    // Tre misure sotto i piedi.
    { const w3 = (D - X) / 3; tondaS(X - 1, 131, D - X + 2, 14, 4, 'rgba(6,2,16,.78)'); MISURE18.forEach((n, i) => { const x = X + i * w3 + w3 / 2; g.save(); g.translate(x, 133); g.scale(.625, .625); textC(n, 0, 'l', null, 0); g.restore(); for (let j = 0; j < 5; j++) { const su = j < K.m[i] && this.dt > 4 + j * 4; g.fillStyle = su ? K.c[0] : 'rgba(255,255,255,.16)'; g.fillRect(x - 14.5 + j * 6, 139.6, 5, 3.2); if (su) { g.fillStyle = K.c[2]; g.fillRect(x - 14.5 + j * 6, 139.6, 5, 1); } } }); }
    g.restore(); if (!this.nuovo && m === this.prima) this.nastro(this.i === N16 - 1 ? D - 30 : X + 2, 36, this.i === N16 - 1);
  }
  // «Come adesso»: il cartellino di quella che si usa già.
  nastro(x, y, dx) { g.save(); g.translate(x + (dx ? 12 : 16), y + 8); g.rotate(dx ? .2 : -.2); tondaS(-24, -5.5, 48, 13, 3, '#000'); tondaS(-23, -4.5, 46, 11, 2.5, '#d82020'); g.scale(.625, .625); scritta9('COME ORA', -32, -2.6, 'w'); g.restore(); }
  // Le altre due: una lapide col numero grande, che invita a toccarla.
  lapide(cx, K, i, m) {
    const t = this.t, dir = i < this.i ? -1 : 1, su = Math.sin(t * .09 + i * 2) * 1.6, L = 40, z = K.n.length > 3 ? 1.12 : K.n.length > 1 ? 2 : 2.8; g.save(); g.translate(cx, 86 + su); g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.ellipse(0, 31 - su, 18, 2.6, 0, 0, 7); g.fill();
    const f = (o, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(-L / 2 - o, 27 + o); g.lineTo(-L / 2 - o, -10); g.quadraticCurveTo(-L / 2 - o, -30 - o, 0, -30 - o); g.quadraticCurveTo(L / 2 + o, -30 - o, L / 2 + o, -10); g.lineTo(L / 2 + o, 27 + o); g.closePath(); g.fill(); }; f(2.4, '#000'); f(1.2, K.c[0]); f(0, K.c[1]); { const G = g.createLinearGradient(-L / 2, 0, L / 2, 0); G.addColorStop(0, 'rgba(255,255,255,.2)'); G.addColorStop(.5, 'rgba(255,255,255,0)'); G.addColorStop(1, 'rgba(0,0,0,.3)'); f(0, G); }
    g.save(); g.translate(0, K.su ? 3 : -8); g.scale(z, z); scritta9(K.n, -K.n.length * 4, -4, 'w'); g.restore(); g.save(); g.translate(0, K.su ? -14 : 9); { const w9 = K.s.length > 5 ? .72 : .875; g.scale(w9, .875); } scritta9(K.s, -K.s.length * 4, 0, 'y'); g.restore(); if (!this.nuovo && m === this.prima) { g.save(); g.translate(0, 19); g.scale(.5, .5); textC('COME ORA', 0, 'w', null, 0); g.restore(); }
    g.restore(); if ((t >> 5) & 1) freccia16(cx, 126, dir);
  }
  draw() {
    const t = this.t, obl = 9; rect(0, 0, W, H, 'k'); let a = 0; const B = [];
    for (let i = 0; i < N16; i++) { const b = a + this.w[i]; if (this.w[i] > .5) { g.save(); g.beginPath(); const s0 = i ? obl : 0, s1 = i < N16 - 1 ? obl : 0; g.moveTo(a + s0, 0); g.lineTo(b + s1, 0); g.lineTo(b - s1, H); g.lineTo(a - s0, H); g.closePath(); g.clip(); g.imageSmoothingEnabled = true; this.scena(MODI16[i], t); if (i !== this.i && !this.fine) { g.fillStyle = 'rgba(6,2,20,.42)'; g.fillRect(0, 0, W, H); } g.restore(); g.imageSmoothingEnabled = superG(); } a = b; if (i < N16 - 1 && this.w[i] > .5 && a < W - .5) B.push(a); }
    // La lama: una striscia di luce che trasforma chi ci passa.
    for (const x of B) { g.save(); g.globalCompositeOperation = 'lighter'; const G = g.createLinearGradient(x - 8, 0, x + 8, 0); G.addColorStop(0, 'rgba(255,180,40,0)'); G.addColorStop(.5, 'rgba(255,220,120,.9)'); G.addColorStop(1, 'rgba(255,180,40,0)'); g.fillStyle = G; g.beginPath(); g.moveTo(x + obl - 7, 0); g.lineTo(x + obl + 7, 0); g.lineTo(x - obl + 7, H); g.lineTo(x - obl - 7, H); g.fill(); g.restore(); g.fillStyle = '#fffbe0'; g.beginPath(); g.moveTo(x + obl - .9, 0); g.lineTo(x + obl + .9, 0); g.lineTo(x - obl + .9, H); g.lineTo(x - obl - .9, H); g.fill(); for (let k = 0; k < 6; k++) { const y = (t * 1.7 + k * 31) % H, X = x + obl - y / H * obl * 2 + Math.sin(t * .2 + k) * 4; rect(X, y, 2, 2, k & 1 ? 'y' : 'w'); } for (const c of this.corri) if (Math.abs(c.x - x + 4) < 12) for (let k = 0; k < 5; k++) rect(x - 6 + rnd(14), 96 + rnd(34), 2, 2, 'wyo'[k % 3]); }
    // Titoli.
    const v = MODI16[this.i], T = this.nuovo ? ['BENVENUTO ALL\'INFERNO!', 'COME LO VUOI VEDERE?'] : ['È ARRIVATA LA ' + VERSIONE + '!', 'CONTINUI COME PRIMA O CAMBI?']; if (!this.fine || this.fine < 20) { const k = Math.min(1, t / 16), y = -34 + 34 * k; g.save(); g.globalAlpha = .82; rect(0, y, W, 29, 'k'); g.restore(); rect(0, y + 29, W, 1, 'y'); textC(T[0], y + 5, 'y'); textC(T[1], y + 16, 'w'); }
    a = 0; for (let i = 0; i < N16; i++) { const x0 = a, larg = this.w[i], sc = i === this.i, m = MODI16[i], K = TARGA18[m]; a += larg; if (this.fine) continue; if (sc && larg > 150) this.cartello(x0, larg, m, K); else this.lapide(x0 + larg / 2, K, i, m); }
    // Tasto grande in basso.
    if (!this.fine) {
      const come = !this.nuovo && MODI16[this.i] === this.prima, s = MODI16[this.i] === 32 && !this.pronta ? statoS.err ? 'NON SCARICATA: SERVE LA RETE' : 'ARRIVA… ' + (statoS.tot ? statoS.t + ' DI ' + statoS.tot : '') : come ? 'CONTINUO COME PRIMA' : 'GIOCO COSÌ!', kA = tastoW('a'), w = s.length * 8 + 18 + kA, x = (W - w) / 2, y = 149 + (this.no ? Math.sin(this.no) * 2 : 0), b = Math.sin(t * .12) * 1; g.save(); tondaS(x - 1, y + 1.5, w + 2, 21, 8, 'rgba(0,0,0,.6)'); tondaS(x, y + b, w, 19, 7, 'k'); tondaS(x + 1, y + 1 + b, w - 2, 17, 6, this.no ? 'r' : 'g'); tondaS(x + 1, y + 1 + b, w - 2, 17, 6); lustroS(x, y + b, w, 18, 1.2); g.fill(); tasto('a', x + 6, y + 3 + b); scritta9(s, x + 11 + kA, y + 6 + b, 'w'); g.restore();
      rect(0, 171, W, 9, 'k'); g.save(); g.translate(160, 173); g.scale(.62, .62); textC('SI CAMBIA QUANDO VUOI NELLE OPZIONI', 0, 'l', null, 0); g.restore();
    } else { for (const s of this.sci) rect(s.x, s.y, 3, 3, s.c); const F = this.fine; if (F > 12) { const s = { 8: 'ALLA VECCHIA MANIERA!', 16: 'SEDICI BIT DI PECCATI!', 32: 'CHE SPETTACOLO D\'INFERNO!', 30: 'SI BALLA! ANCHE I SASSI!' }[v] || ''; g.save(); g.translate(160, 62); const z = Math.min(1.5, .4 + F * .05); g.scale(z, z); scritta9(s, -s.length * 4, -4, (F >> 2) & 1 ? 'y' : 'w'); g.restore(); textC('LE ALTRE TRE SI SONO OFFESE.', 88, 'w', 'k'); } if (F > 66) { g.fillStyle = `rgba(0,0,0,${Math.min(1, (F - 66) / 16)})`; g.fillRect(0, 0, W, H); } }
    if (this.lampo > 4) { g.fillStyle = `rgba(255,255,255,${(this.lampo - 4) * .07})`; g.fillRect(0, 0, W, H); }
  }
}
const F_ = (s, v, n) => s.F[v][n];
const freccia16 = (x, y, d) => { g.fillStyle = '#000'; g.beginPath(); g.moveTo(x + d * 7, y); g.lineTo(x - d * 6, y - 9); g.lineTo(x - d * 6, y + 9); g.fill(); g.fillStyle = '#f8d838'; g.beginPath(); g.moveTo(x + d * 5, y); g.lineTo(x - d * 4, y - 6); g.lineTo(x - d * 4, y + 6); g.fill(); };
