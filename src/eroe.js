// Il personaggio su misura (0.1.24). Corpi senza testa in ogni posa, teste con tre facce, cappelli e cose sul viso: ogni pezzo sa dov'è pelle, stoffa, capelli.
// I disegni sono grigi più una mappa delle zone: il colore lo mette il gioco. Stanno in un pacchetto a parte (personaggio.js), fatto da tools/eroe.py.
// Si disegna una volta sola a 4 punti per punto e da lì si ricavano 16 e 8 bit: stesso personaggio in ogni grafica.
import { superG, sedici, ombreggia, mettiEroe, dimentica, clamp, hasFrame, cartone, fine9 } from './core.js';
import { tingi29, lettera29 } from './tinte.js';
import { danteCambiato34 } from './pacchi.js';

// [codice, nome, pelle chiara, pelle in ombra, capelli chiari, capelli in ombra]: i colori di serie di ogni testa. Il corpo prende la pelle della testa.
export const TESTE24 = [['', 'LA SUA'], ['dante', 'DANTE', '#f0b48c', '#b06a44', '#5a3418', '#2c160a'], ['spettinato', 'DANTE SPETTINATO', '#f0b48c', '#b06a44', '#7a4a24', '#3a200e'], ['bea', 'BEATRICE', '#f8c4a0', '#c07a54', '#fcd048', '#b8741c'], ['virgilio', 'VIRGILIO', '#e8b088', '#a8683f', '#b8b8c0', '#62626e'], ['ragazza', 'RAGAZZA', '#f4bc94', '#b87048', '#a83c1c', '#54180c'], ['ragazzo', 'RAGAZZO', '#ecb084', '#a86840', '#e0a040', '#8c5418'], ['riccia', 'RICCIOLINA', '#c88858', '#7c4826', '#4a2814', '#20100a'], ['afro', 'AFRO', '#8c5834', '#4c2a16', '#34221c', '#140c0a'], ['punk', 'PUNK', '#f0c0a4', '#b0785c', '#f060b8', '#94246c'], ['principessa', 'PRINCIPESSA', '#f8c8a8', '#c0805c', '#e07828', '#8a3c10'], ['nonna', 'NONNA', '#f0bca0', '#b47858', '#d8d8e0', '#84848e'], ['saggio', 'VECCHIO SAGGIO', '#e0a880', '#a06844', '#f0f0f4', '#96969e'], ['cavaliere', 'CAVALIERE', '#e4a474', '#9c6038', '#8c4c20', '#46220c'],
  ['mimo', 'MIMO', '#f4f0ec', '#a8a0a8', '#2c2830', '#100e14'], ['burattino', 'BURATTINO', '#e0a868', '#94602c', '#5c3418', '#2c160a'], ['pulcinella', 'PULCINELLA', '#ecb48c', '#a86c44', '#f0ece4', '#a09a94'], ['scheletro', 'SCHELETRO', '#f0e8d0', '#a8987c', '#f0e8d0', '#a8987c'], ['robot', 'ROBOT', '#90a8c0', '#4a5c74', '#90a8c0', '#4a5c74'], ['fantasma', 'FANTASMA', '#d4ecfc', '#84aed4', '#d4ecfc', '#84aed4'], ['diavolo', 'DIAVOLETTO', '#e04028', '#841408', '#3c1c20', '#180a0c'], ['medusa', 'MEDUSA', '#a4d08c', '#54844c', '#3ca048', '#185c28'], ['pecora', 'PECORA', '#4c4048', '#241c22', '#f8f4ec', '#b0a8a0'], ['gufo', 'GUFO', '#a87848', '#5c3c20', '#7c5028', '#3c2410'], ['pinguino', 'PINGUINO', '#343c54', '#141828', '#343c54', '#141828'], ['volpe', 'VOLPE', '#f09040', '#a04c14', '#e87420', '#90380c'], ['gatto', 'GATTO', '#e8a050', '#9c5c20', '#b86c28', '#6c380c'], ['toro', 'MINOTAURO', '#9c5c38', '#50280f', '#5c3018', '#2c140a'], ['rana', 'RANA', '#78c850', '#347c28', '#78c850', '#347c28']];
export const CAPPELLI24 = [['', 'NIENTE'], ['cowboy', 'DA COWBOY'], ['cilindro', 'CILINDRO'], ['corona', 'CORONA'], ['mago', 'DA MAGO'], ['pirata', 'DA PIRATA'], ['elica', 'CON L\'ELICA'], ['cuffie', 'CUFFIE'], ['astronauta', 'ASTRONAUTA'], ['cuoco', 'DA CUOCO'], ['cresta', 'CRESTA PUNK'], ['fiocco', 'FIOCCO'], ['paglia', 'DI PAGLIA'], ['natale', 'DI NATALE'], ['guardia', 'DA GUARDIA'], ['cono', 'DA PULCINELLA'], ['alloro', 'ALLORO'], ['corna', 'CORNA'], ['basco', 'BASCO'], ['turbante', 'TURBANTE'], ['elmo', 'ELMO CON CORNA'], ['coniglio', 'ORECCHIE'], ['secchio', 'SECCHIO'], ['aureola', 'AUREOLA'], ['pentola', 'PENTOLA']];
export const VISI24 = [['', 'NIENTE'], ['sole', 'OCCHIALI SCURI'], ['tondi', 'OCCHIALI TONDI'], ['cuori', 'OCCHIALI CUORE'], ['visore', 'VISORE'], ['maschera', 'MASCHERA'], ['benda', 'BENDA'], ['monocolo', 'MONOCOLO'], ['baffi', 'BAFFONI'], ['barba', 'BARBONE'], ['naso', 'NASO ROSSO'], ['bandana', 'BANDANA'], ['pipa', 'PIPA']];
// L'ordine non si cambia: i salvataggi e i pacchetti tengono il numero. Le voci nuove vanno in fondo.
export const PELLI24 = [['COME LA TESTA'], ['CHIARA', '#fcd8bc', '#c88c68'], ['OLIVA', '#d8a470', '#946034'], ['BRUNA', '#a87044', '#5e3a20'], ['SCURA', '#7c4c2c', '#3e2212'], ['MARZIANA', '#84d060', '#3c8434'], ['SPETTRALE', '#a8dcf8', '#5890c4'], ['DIABOLICA', '#e44830', '#8c180c'], ['ROSATA', '#f4bc98', '#b87450'], ['EBANO', '#543020', '#28140c'], ['D\'ORO', '#fcd458', '#b07818'], ['DI PIETRA', '#b0b0b8', '#62626c']];
export const CAPELLI24 = [['COME LA TESTA'], ['NERI', '#34303c', '#121018'], ['CASTANI', '#7c4a24', '#3a200e'], ['ROSSI', '#d85420', '#7c2408'], ['ROSA', '#f870b8', '#a02c74'], ['VERDI', '#48c050', '#186c28'], ['BLU', '#3c80f0', '#183c94'], ['BIANCHI', '#f4f4f8', '#9c9ca8'], ['BIONDI', '#fcd048', '#b8741c'], ['VIOLA', '#9058d8', '#482088'], ['TURCHESI', '#34ccc4', '#107478']];
export const VESTI24 = [['COME PRIMA'], ['ROSSA', '#d83020', '#74100c'], ['BLU', '#2c68e0', '#122c7c'], ['VERDE', '#30a83c', '#0e5420'], ['VIOLA', '#7848c0', '#381c68'], ['ROSA', '#f478b8', '#a03074'], ['NERA', '#44444f', '#17171e'], ['BIANCA', '#f8f4ec', '#a8a09c'], ['ORO', '#f8c838', '#a86c10'], ['ACQUA', '#1ca8a0', '#0a5458'], ['CUOIO', '#a8683c', '#563018'], ['ARANCIO', '#f0842c', '#94400c'], ['GRIGIA', '#9898a4', '#50505c']];
const NOMIS = ['', 'ROSSE', 'BLU', 'VERDI', 'VIOLA', 'ROSA', 'NERE', 'BIANCHE', 'D\'ORO', 'ACQUA', 'DI CUOIO', 'ARANCIO', 'GRIGIE'];
export const SCARPE24 = VESTI24.map((v, i) => i ? [NOMIS[i], v[1], v[2]] : v);
// Stoffa e scarpe di serie dei tre corpi.
const DISERIE = { dante: [['#d03426', '#6c100c'], ['#80502c', '#3a200e']], bea: [['#44404c', '#141218'], ['#483c40', '#161012']], virgilio: [['#f4ecdc', '#a49680'], ['#94602f', '#4c2c14']] };

// ---------- il pacchetto dei pezzi ----------
let PZ = null, attesaP = null, tele24 = {};
// La Rubber hose ha i suoi pezzi (0.1.33): stesso schema, disegnati a inchiostro, in un pacchetto a parte (personaggio30.js). Finché dura fa() stanno al posto degli altri.
let PZ30 = null, attesaPz30 = null; const tele30 = {};
function conPezzi30(fa) { const a = PZ, b = tele24; PZ = PZ30; tele24 = tele30; try { return fa(); } finally { PZ = a; tele24 = b; } }
const script24 = u => new Promise((ok, no) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
const apri24 = (n, Z9, T9) => T9[n] ? Promise.resolve() : new Promise((ok, no) => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(i, 0, 0); T9[n] = q; ok(); }; i.onerror = no; i.src = Z9.img[n]; });
const pezziDi = w => ['cose', 'teste', 'teste_m', ...(w ? [w, w + '_m'] : [])], aperti24 = w => PZ && pezziDi(w).every(n => tele24[n]), aperti30 = w => PZ30 && pezziDi(w).every(n => tele30[n]);
export async function caricaPezzi(w) {
  try { if (!PZ) { attesaP = attesaP || (async () => { if (!window.DCW_EROE) { try { await script24('personaggio.js'); } catch (e) { await script24('museo/personaggio.js'); } } return window.DCW_EROE; })(); PZ = await attesaP; } const P9 = PZ; await Promise.all(pezziDi(w).map(n => apri24(n, P9, tele24))); if (cartone()) await carica30(w); return true; }
  catch (e) { attesaP = null; PZ = null; return false; }
}

// Se il pacchetto del cartone manca (versioni vecchie del sito, rete giù) si va avanti col manichino di sempre, ripassato a inchiostro.
async function carica30(w) {
  try { if (!PZ30) { attesaPz30 = attesaPz30 || (async () => { if (!window.DCW_EROE30) { try { await script24('personaggio30.js'); } catch (e) { await script24('museo/personaggio30.js'); } } return window.DCW_EROE30; })(); PZ30 = await attesaPz30; } await Promise.all(pezziDi(w).map(n => apri24(n, PZ30, tele30))); return true; }
  catch (e) { PZ30 = null; return false; }
}

// ---------- colori ----------
const esa24 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), rampe24 = {};
// 256 toni da nero a ombra a colore a riflesso. «Netta» = quattro toni piatti, per i pixel.
function rampa24(chiaro, scuro, netta) {
  const k = chiaro + scuro + (netta ? 1 : 0); if (rampe24[k]) return rampe24[k]; const A = esa24(chiaro), B = esa24(scuro), O = new Uint8Array(768); for (let i = 0; i < 256; i++) {
    let s = i / 127; if (netta) s = s < .34 ? 0 : s < .74 ? .5 : s < 1.62 ? 1 : 1.5; for (let j = 0; j < 3; j++) { let v = s < .5 ? B[j] * (netta ? 0 : Math.pow(s * 2, 1.15)) : s <= 1 ? B[j] + (A[j] - B[j]) * (s - .5) * 2 : A[j] + (255 - A[j]) * (s - 1) * .72; if (netta && s === 0) v = j === 2 ? 6 : 0; O[i * 3 + j] = v; } }
  return (rampe24[k] = O);
}
const PAL24 = ['#000000', '#fcfcfc', '#d8d0c8', '#a0a0a8', '#5c5c68', '#34343e', '#f8b888', '#c87048', '#f03c28', '#d82800', '#881400', '#58b030', '#107818', '#0c4810', '#a4b030', '#6c7c20', '#3e4a14', '#f8d838', '#e48418', '#9c5814', '#7c4000', '#c88040', '#54341c', '#a4e4fc', '#3c84f0', '#1c3c9c', '#181868', '#f878c8', '#c02878', '#6840ac', '#f0e0b0', '#f4a0a0'].map(esa24), vicino24 = {};
function piatto24(r, v, b) { const k = (r >> 3) << 10 | (v >> 3) << 5 | b >> 3; let q = vicino24[k]; if (q !== undefined) return PAL24[q]; let bd = 1e9; PAL24.forEach((c, i) => { const m = (r + c[0]) / 2, a = r - c[0], d = v - c[1], e = b - c[2], x = (2 + m / 256) * a * a + 4 * d * d + (2 + (255 - m) / 256) * e * e; if (x < bd) { bd = x; q = i; } }); vicino24[k] = q; return PAL24[q]; }
// Un pezzo colorato: base grigia, mappa delle zone, tre rampe.
function colora24(nome, R, netta) {
  const f = PZ.f[nome]; if (!f) return null; const [s, x, y, w, h] = f, D = tele24[s].getImageData(x, y, w, h), a = D.data, M = R && tele24[s + '_m'] ? tele24[s + '_m'].getImageData(x, y, w, h).data : null;
  for (let i = 0; i < a.length; i += 4) {
    if (!a[i + 3]) continue; if (netta) a[i + 3] = a[i + 3] > 110 ? 255 : 0; let r = a[i], v = a[i + 1], b = a[i + 2]; const m0 = M ? M[i] : 0, m1 = M ? M[i + 1] : 0, m2 = M ? M[i + 2] : 0, t = m0 + m1 + m2;
    if (t < 12) { if (netta) { const q = piatto24(r, v, b); a[i] = q[0]; a[i + 1] = q[1]; a[i + 2] = q[2]; } continue; }
    const k = v * 3; if (netta) { const Q = m0 >= m1 && m0 >= m2 ? R[0] : m1 >= m2 ? R[1] : R[2]; if (t > 120) { a[i] = Q[k]; a[i + 1] = Q[k + 1]; a[i + 2] = Q[k + 2]; } else { const q = piatto24(r, v, b); a[i] = q[0]; a[i + 1] = q[1]; a[i + 2] = q[2]; } continue; }
    const u = Math.max(255, t), n = 1 - Math.min(255, t) / 255; for (let j = 0; j < 3; j++) a[i + j] = a[i + j] * n + (R[0][k + j] * m0 + R[1][k + j] * m1 + R[2][k + j] * m2) / u;
  }
  const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(D, 0, 0); return c;
}

// ---------- il manichino: un abito, un corpo, tutte le pose ----------
const CODA24 = { corsa: 1, passo: 1, lancia: 1, striscia: 1, nuota: 1, sfreccia: 1, strimpella: 1, miradiag: 1, infernale2: 1, spinge: 1, affondo: 1, salto: 2, miragiu: 2, tuffo: 2, cade: 2, scuote1: 2, gira: 1, balla1: 0 }, RADICE24 = [[.915, .09], [.962, .235], [.90, .94], [.863, .077]];
export class Manichino {
  constructor(w, a) { this.w = w; this.a = a; this.p = {}; }
  get testa() { return this.a.testa || this.w; }
  rampe(netta) {
    const a = this.a, T = TESTE24.find(q => q[0] === this.testa) || TESTE24.find(q => q[0] === this.w), Q9 = PZ.colT && PZ.colT[PZ.colT[this.testa] ? this.testa : this.w], D = PZ.col ? PZ.col[this.w].slice(1) : DISERIE[this.w], V = this.tunica && !a.veste ? this.tunica : VESTI24[a.veste] && a.veste ? VESTI24[a.veste].slice(1) : D[0], S = SCARPE24[a.scarpe] && a.scarpe ? SCARPE24[a.scarpe].slice(1) : D[1], P = a.pelle ? PELLI24[a.pelle].slice(1) : Q9 && Q9[0] || [T[2], T[3]], C = a.capelli ? CAPELLI24[a.capelli].slice(1) : Q9 && Q9[2] || [T[4], T[5]], r = q => rampa24(q[0], q[1], netta);
    return { corpo: [r(P), r(V), r(S)], testa: [r(P), r(Q9 && Q9[1] && !a.veste ? Q9[1] : V), r(C)], P };
  }
  tinte(netta) { const k = netta ? 'rn' : 'rl'; return this[k] || (this[k] = this.rampe(netta)); }
  // Teste e oggetti si tengono da parte già colorati; i corpi no, servono una volta sola per grafica.
  pezzo(n, netta) { const k = n + (netta ? '!' : ''); if (this.p[k] !== undefined) return this.p[k]; const R = this.tinte(netta), corpo = /\//.test(n), c = colora24(n, /^[cdv]_/.test(n) ? null : corpo ? R.corpo : R.testa, netta); return corpo ? c : (this.p[k] = c); }
  // La foto coi colori contati, per i pixel.
  foto(netta) { if (!netta) return this.a.img; if (this.fn) return this.fn; const i = this.a.img, c = document.createElement('canvas'); c.width = 60; c.height = 63; const q = c.getContext('2d', { willReadFrequently: true }); q.imageSmoothingQuality = 'high'; q.drawImage(i, 0, 0, 60, 63); const D = q.getImageData(0, 0, 60, 63), a = D.data; for (let k = 0; k < a.length; k += 4) { const p = piatto24(a[k], a[k + 1], a[k + 2]); a[k] = p[0]; a[k + 1] = p[1]; a[k + 2] = p[2]; a[k + 3] = a[k + 3] > 110 ? 255 : 0; } q.putImageData(D, 0, 0); return (this.fn = c); }
  // Le cose che stanno sulla testa, in raggi di testa: disegna(q) si chiama con l'origine al centro della testa.
  misure() {
    if (this.m) return this.m; const a = this.a, foto = this.testa === 'foto' && this.a.img, T = foto ? { f: [[-1, -1.05, 2, 2.1], [-1, -1.05, 2, 2.1], [-1, -1.05, 2, 2.1]], o: [[-.3, -.12], [.34, -.12]], n: [.03, .16], b: [.03, .5], c: [[-.94, -.42], [.94, -.5]], t: [-1, -1.05, 1, 1.05] } : PZ.teste[this.testa + (this.vera ? '_' : '')] || PZ.teste[this.testa] || PZ.teste[this.w], L = [], S = [], gr = PZ.sc ? 1 : 0, t = T.t, larg = t[2] - t[0], alt = t[3] - t[1];
    const simile = (n, f, p1, p2, q1, q2) => { const ax = p1[0], ay = p1[1] * f, bx = p2[0], by = p2[1] * f, s = Math.hypot(q2[0] - q1[0], q2[1] - q1[1]) / Math.hypot(bx - ax, by - ay), r = Math.atan2(q2[1] - q1[1], q2[0] - q1[0]) - Math.atan2(by - ay, bx - ax); return { n, r, s, x: q1[0], y: q1[1], ax, ay, h: f }; }, punto = (n, f, p, q, s, r = 0) => ({ n, r, s, x: q[0], y: q[1], ax: p[0], ay: p[1] * f, h: f });
    if (a.viso) { const V = PZ.cose['v_' + a.viso], n = 'v_' + a.viso, [o0, o1] = T.o, ew = clamp(Math.hypot(o1[0] - o0[0], o1[1] - o0[1]), .3, .62), inc = Math.atan2(o1[1] - o0[1], o1[0] - o0[0]) * .6; if (V) { const c = [(o0[0] + o1[0]) / 2, (o0[1] + o1[1]) / 2]; if (V.m === 'occhi') { const s = ew * (gr ? 1.5 : 1) / Math.hypot(V.b[0] - V.a[0], (V.b[1] - V.a[1]) * V.r); L.push({ ...punto(n, V.r, [(V.a[0] + V.b[0]) / 2, (V.a[1] + V.b[1]) / 2], c, s), r: inc }); } else L.push(punto(n, V.r, V.a, V.m === 'occhio' ? o0 : V.m === 'naso' ? T.n : V.m === 'baffi' ? [T.b[0] + .02, T.b[1] - (T.b[1] - c[1]) * .36] : T.b, V.b * (ew * .55 + .2) * (gr ? { naso: 1.3, occhio: 1.2 }[V.m] || 1 : 1), inc)); } }
    let cima = t[1]; const pr = T.p === undefined ? 1 : T.p < .02 ? -.4 : T.p / .2, alta = Math.min(t[1] - .3, Math.min(T.o[0][1], T.o[1][1]) - .7); if (a.cappello) {
      const n = 'c_' + a.cappello, C = PZ.cose[n], w = a.cappello; if (C) {
        const P = w === 'cuffie' ? [[t[0] + larg * .24, t[1] + alt * .6], [t[2] - larg * .1, t[1] + alt * .5]] : w === 'corna' || w === 'coniglio' ? [[t[0] + larg * .06, T.c[0][1] + .16 * pr], [t[2] - larg * .1, T.c[1][1] + .12 * pr]] : T.c, q = w === 'astronauta' ? punto(n, C.r, [.52, .5], [(t[0] + t[2]) / 2 + .06, (t[1] + t[3]) / 2], Math.max(larg, alt) * 1.34) : w === 'aureola' ? punto(n, C.r, [.5, .5], [(t[0] + t[2]) / 2, alta], larg * .92, .12) : simile(n, C.r, C.a, C.b, P[0], P[1]); L.push(q); if (C.d && PZ.f['d_' + w]) S.push({ ...q, n: 'd_' + w });
        for (const [x, y] of [[0, 0], [1, 0], [.5, 0]]) cima = Math.min(cima, q.y + Math.sin(q.r) * (x - q.ax) * q.s + Math.cos(q.r) * (y * q.h - q.ay) * q.s); } }
    if (this.w === 'bea' && this.testa === 'bea' && a.cappello !== 'aureola' && (!gr || this.vera && a.cappello)) L.push(punto('c_aureola', PZ.cose.c_aureola.r, [.5, .5], [(t[0] + t[2]) / 2 - .06, cima - .2], 1.5, .1));
    return (this.m = { T, L, S, coda: this.testa === 'bea' && !PZ.sc });
  }
  // Una posa: {c, l, t} con c a 4 punti per punto e l, t quanto sporge a sinistra e sopra al fotogramma di sempre.
  posa(n, netta, opz = {}) {
    const k = this.w + '/' + n, P = PZ.pose[k], C = PZ.corpi[k], f = PZ.f[k]; if (!P || !f) return null; const M = this.misure(), R = opz.R || PZ.raggio[this.w], z = opz.z || 1, [cx, cy, ang, fac0, vs0] = P, th = (ang + (n === 'svenuto' && this.testa === 'burattino' ? 34 : 0)) * Math.PI / 180, fac = opz.faccia === undefined ? fac0 : opz.faccia, vs = vs0, T = M.T, sc = PZ.sc || 1, fw = f[3] / sc, fh = f[4] / sc;
    const B = [C[0], C[1], C[0] + fw, C[1] + fh], conta = (x, y) => { B[0] = Math.min(B[0], x); B[1] = Math.min(B[1], y); B[2] = Math.max(B[2], x); B[3] = Math.max(B[3], y); }, diR = (x, y) => [cx + (Math.cos(th) * x * vs - Math.sin(th) * y) * R, cy + (Math.sin(th) * x * vs + Math.cos(th) * y) * R];
    const tf = T.f[fac]; for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { conta(...diR(tf[0] + tf[2] * x, tf[1] + tf[3] * y)); for (const q of M.L) { const X = (x - q.ax) * q.s, Y = (y * q.h - q.ay) * q.s; conta(...diR(q.x + Math.cos(q.r) * X - Math.sin(q.r) * Y, q.y + Math.sin(q.r) * X + Math.cos(q.r) * Y)); } }
    let cd = null; if (M.coda && n !== 'svenuto') { const b = n.replace(/\d$/, ''), i = CODA24[n] !== undefined ? CODA24[n] : CODA24[b] !== undefined ? CODA24[b] : /1$/.test(n) ? 3 : 0, q = PZ.f['coda' + i], lu = 3.35 * R / 170, r = diR(-.62, -.42), oscilla = /[13]$/.test(n) ? .12 : 0; cd = { i, q, lu, r, a: th * .45 + oscilla * (i === 1 ? -1 : 1), v: vs }; const d = Math.hypot(q[3], q[4]) * lu; for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const X = (x - RADICE24[i][0]) * q[3] * lu * vs, Y = (y - RADICE24[i][1]) * q[4] * lu; conta(r[0] + Math.cos(cd.a) * X - Math.sin(cd.a) * Y, r[1] + Math.sin(cd.a) * X + Math.cos(cd.a) * Y); } }
    const l = Math.ceil((-B[0] + 3) / 4) * 4, t = Math.ceil((-B[1] + 3) / 4) * 4, W4 = Math.ceil((B[2] + l + 3) / 4) * 4, H4 = Math.ceil((B[3] + t + 3) / 4) * 4, c = document.createElement('canvas'); c.width = Math.round(W4 * z); c.height = Math.round(H4 * z); const q = c.getContext('2d', { willReadFrequently: !!netta }); q.imageSmoothingEnabled = !netta; q.imageSmoothingQuality = 'high'; q.scale(z, z); q.translate(l, t);
    const solo = opz.solo || '', mia = this.testa === this.w; // solo = 'davanti' (testa, cappello, viso) o 'dietro' (coda e falde): il corpo è quello vero (0.1.29)
    if (cd && solo !== 'davanti' && !(solo && mia)) { const im = this.pezzo('coda' + cd.i, netta); q.save(); q.translate(cd.r[0], cd.r[1]); q.rotate(cd.a); q.scale(cd.v * cd.lu, cd.lu); q.drawImage(im, -RADICE24[cd.i][0] * im.width, -RADICE24[cd.i][1] * im.height); q.restore(); }
    const testa = fa => { q.save(); q.translate(cx, cy); q.rotate(th); q.scale(vs * R, R); fa(); q.restore(); }, cosa = e => { const im = this.pezzo(e.n, netta); q.save(); q.translate(e.x, e.y); q.rotate(e.r); q.scale(e.s, e.s); q.drawImage(im, -e.ax, -e.ay, 1, e.h); q.restore(); };
    // Il collo: riempie dove c'era la palla, sotto al mento.
    if (solo === 'dietro') { testa(() => { for (const e of M.S) cosa(e); }); return { c, l, t }; }
    if (solo) { testa(() => { if (!mia) { const so = this.tinte(netta).P; q.fillStyle = so[1]; q.beginPath(); q.moveTo(-.4, .2); q.lineTo(.36, .2); q.lineTo(.3, .92); q.lineTo(-.34, .92); q.fill(); q.drawImage(this.testa === 'foto' && this.a.img ? this.foto(netta) : this.pezzo((PZ.teste[this.testa] ? this.testa : this.w) + fac, netta), tf[0], tf[1], tf[2], tf[3]); } for (const e of M.L) if (PZ.sc || !mia || e.n !== 'c_aureola' || this.a.cappello === 'aureola') cosa(e); }); if (PZ.sc && PZ.f[k + '#']) this.mani30(q, k, C, sc); return { c, l, t }; }
    const so = this.tinte(netta).P; testa(() => { q.fillStyle = so[1]; q.beginPath(); q.moveTo(-.4, .2); q.lineTo(.36, .2); q.lineTo(.42, 1.06); q.lineTo(-.46, 1.06); q.fill(); if (PZ.sc) { q.strokeStyle = '#0c0808'; q.lineWidth = .09; q.stroke(); } });
    q.drawImage(this.pezzo(k, netta), C[0], C[1], fw, fh); testa(() => { for (const e of M.S) cosa(e); q.drawImage(this.testa === 'foto' && this.a.img ? this.foto(netta) : this.pezzo((PZ.teste[this.testa] ? this.testa : this.w) + fac, netta), tf[0], tf[1], tf[2], tf[3]); for (const e of M.L) cosa(e); });
    if (PZ.f[k + '#']) { if (PZ.sc) this.mani30(q, k, C, sc); else q.drawImage(this.pezzo(k + '#', netta), C[0], C[1]); }
    if (this.a.olo) ologramma24(q, c); return { c, l, t };
  }
  // Nel cartone le mani davanti alla faccia sono un pezzo più piccolo, che sta nel suo angolo del corpo.
  mani30(q, k, C, sc) { const d = this.pezzo(k + '#', false); q.drawImage(d, C[0], C[1], d.width / sc, d.height / sc); }
  // Il volto dei dialoghi: 32×32, guarda a sinistra come gli altri.
  volto(i, netta) {
    const F = FACCE24[this.w] || '', fac = +(F[i] || 0), z = 2, M = this.misure(), alto = (this.a.cappello ? 1.28 : 1) * (PZ.sc ? 1.16 : 1), R = 40 / alto, k = R / PZ.raggio[this.w], p = this.posa('fermo0', netta, { faccia: fac, z: k * (netta ? 1 : 1) }), P = PZ.pose[this.w + '/fermo0'], c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d', { willReadFrequently: !!netta }); q.imageSmoothingEnabled = !netta; q.translate(128, 0); q.scale(-1, 1); q.drawImage(p.c, 62 - (P[0] + p.l) * k, (this.a.cappello ? 80 : 66) - (P[1] + p.t) * k); return c;
  }
}
const FACCE24 = { dante: '02010211', bea: '01012100', virgilio: '00012201' };
function ologramma24(q, c) { const d = q.getImageData(0, 0, c.width, c.height), z = d.data; for (let i = 0; i < z.length; i += 4) if (z[i + 3]) { const y = (i >> 2) / c.width | 0, u = (z[i] * 2 + z[i + 1] * 4 + z[i + 2]) / 7; z[i] = u * .35; z[i + 1] = 70 + u * .7; z[i + 2] = 130 + u * .5; z[i + 3] = z[i + 3] * ((y >> 2) & 1 ? .45 : .82); } q.putImageData(d, 0, 0); }

// ---------- da 4 punti per punto a 16 e 8 bit: vince il colore più presente, il nero pesa di più, contorno nero ----------
export function riduci24(c, u) {
  const W4 = c.width, H4 = c.height, S = new Uint32Array(c.getContext('2d').getImageData(0, 0, W4, H4).data.buffer), w = Math.floor(W4 / u), h = Math.floor(H4 / u), O = new Uint32Array(w * h), nero = 0xff000000, conta4 = new Map();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    conta4.clear(); let n = 0; for (let j = 0; j < u; j++) for (let i = 0; i < u; i++) { const v = S[(y * u + j) * W4 + x * u + i]; if (v >>> 24 < 128) continue; n++; const s = (v & 255) + (v >> 8 & 255) + (v >> 16 & 255), k = s < 60 ? nero : (v | nero) >>> 0; conta4.set(k, (conta4.get(k) || 0) + (k === nero >>> 0 || s < 60 ? 1.25 : 1)); }
    if (n < u * u * .4) continue; let b = 0, bk = 0; for (const [k, v] of conta4) if (v > b) { b = v; bk = k; } O[y * w + x] = bk;
  }
  const P = new Uint32Array(O), pieno = (x, y) => x >= 0 && y >= 0 && x < w && y < h && O[y * w + x] >>> 24; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!pieno(x, y) && (pieno(x - 1, y) || pieno(x + 1, y) || pieno(x, y - 1) || pieno(x, y + 1))) P[y * w + x] = nero; return { o: P, w, h };
}
const tela24 = (o, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(o.buffer, 0, w * h * 4), w, h), 0, 0); return c; };
// La stessa posa nella grafica che serve: [tela, x, y, punti per punto, misure] come le vuole fonte() in core.js.
function inEpoca(m, n, ep) {
  const vo = /^volto(\d+)$/.exec(n); if (ep === 32) { if (vo) return [m.volto(+vo[1]), 0, 0, 4]; const p = m.posa(n); return p && [p.c, p.l, p.t, 4, [0, 0, 0, p.c.width, p.c.height, p.l, p.t, 4]]; }
  const u = ep === 8 ? 4 : 2, z = 4 / u, p = vo ? { c: m.volto(+vo[1], true), l: 0, t: 0 } : m.posa(n, true); if (!p) return null; const r = riduci24(p.c, u), o = ep === 8 ? r.o : ombreggia(r.o, r.w, r.h, 1), c = tela24(o, r.w, r.h); return vo ? [c, 0, 0, z] : [c, p.l / u, p.t / u, z, [0, 0, 0, r.w, r.h, p.l / u, p.t / u, z]];
}

// ---------- il corpo vero, coi pezzi del manichino sopra (0.1.29) ----------
const colori29 = a => ({ veste: a.veste ? VESTI24[a.veste].slice(1) : null, scarpe: a.scarpe ? SCARPE24[a.scarpe].slice(1) : null, pelle: a.pelle ? PELLI24[a.pelle].slice(1) : null, capelli: a.capelli ? CAPELLI24[a.capelli].slice(1) : null });
// Solo colori? Allora il manichino non serve: si ricolora il disegno di ogni grafica.
export const soloTinte29 = (w, a) => !(a.testa && a.testa !== w) && !a.cappello && !a.viso && !a.olo;
function tinto29(m, k) { const p = tingi29(k, m.w, colori29(m.a)); return p && [p.c, p.l, p.t, p.z, [0, 0, 0, p.c.width, p.c.height, p.l, p.t, p.z]]; }
// Toglie la testa disegnata: il cerchio della faccia, naso, cappuccio, coda e aureola, e i contorni rimasti soli.
function senzaTesta29(c, z, w, P, prima) {
  const W = c.width, H = c.height, q = c.getContext('2d', { willReadFrequently: true }), D = q.getImageData(0, 0, W, H), d = prima.getContext('2d').getImageData(0, 0, W, H).data, // si guarda il disegno coi suoi colori, non quello già tinto
    s = z / 4, R = PZ.raggio[w], th = P[2] * Math.PI / 180, C = Math.cos(th), S = Math.sin(th), L = new Array(W * H), via = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (d[i * 4 + 3] < 128) continue; const a = L[i] = lettera29(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]), X = (x + .5) / s - P[0], Y = (y + .5) / s - P[1], hx = (C * X + S * Y) * P[4] / R, hy = (-S * X + C * Y) / R; let t = Math.hypot(hx, hy) < 1.24 && hy < .96 || hy < -.9 && Math.abs(hx) < 1.8;
    if (!t && w !== 'bea' && hx > 0 && hx < 2.5 && hy > -.5 && hy < .66 && 'sSk'.includes(a)) t = true; if (!t && hx < 0 && hx > -1.75 && hy < .9 && hy > -1.3 && (w === 'dante' ? 'rRwlkgG' : 'ldgGkwsS').includes(a) && w !== 'bea') t = true; if (!t && w === 'bea' && hx < 1 && hy < 4.4 && ('yo'.includes(a) || hx < -.35 && 'Bbe'.includes(a))) t = true; if (t) via[i] = 1; }
  for (let g9 = 0; g9 < 4; g9++) { const P9 = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (L[i] !== 'k' || via[i]) continue; let tolto = 0, vivo = 0; for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const u = x + k, v = y + j; if (u < 0 || v < 0 || u >= W || v >= H) continue; const n = v * W + u; if (via[n]) tolto = 1; else if (L[n] && L[n] !== 'k') vivo = 1; } if (tolto && !vivo) P9.push(i); } if (!P9.length) break; for (const i of P9) via[i] = 1; }
  for (let i = 0; i < via.length; i++) if (via[i]) D.data[i * 4 + 3] = 0; q.putImageData(D, 0, 0);
}
function vero29(m, n, ep) {
  const w = m.w, k = w + '/' + n, P = PZ.pose[k]; if (!P || !hasFrame(k) || m.a.olo) return null; const B = tingi29(k, w, colori29(m.a)), z = ep === 8 ? 1 : 2, u = 4 / z; if (!B || B.z !== z) return null; const T = TESTE24.find(q => q[0] === m.testa), corpo = B.c; let intero = null;
  // La pelle del corpo prende quella della testa nuova, se non se n'è scelta una.
  if (m.testa !== w) { if (!m.a.pelle && T && T[2]) { const Q = tingi29(k, w, { ...colori29(m.a), pelle: [T[2], T[3]] }); corpo.getContext('2d').clearRect(0, 0, corpo.width, corpo.height); corpo.getContext('2d').drawImage(Q.c, 0, 0); } intero = document.createElement('canvas'); intero.width = corpo.width; intero.height = corpo.height; intero.getContext('2d').drawImage(corpo, 0, 0); senzaTesta29(corpo, z, w, P, tingi29(k, w, {}).c); }
  const strato = solo => { const p = m.posa(n, true, { solo }), r = riduci24(p.c, u), o = ep === 8 ? r.o : ombreggia(r.o, r.w, r.h, 1); return { c: tela24(o, r.w, r.h), l: p.l / u, t: p.t / u }; }, M = m.misure(), A = strato('davanti'), Z = M.S.length || M.coda && m.testa !== w ? strato('dietro') : null;
  const c = document.createElement('canvas'); c.width = Math.max(A.c.width, A.l + corpo.width); c.height = Math.max(A.c.height, A.t + corpo.height); const q = c.getContext('2d'); if (Z) q.drawImage(Z.c, 0, 0); q.drawImage(corpo, A.l, A.t); q.drawImage(A.c, 0, 0);
  // Le mani davanti alla faccia: lì torna il disegno vero.
  const F = PZ.f[k + '#'], da = intero || corpo; if (F) { const a = tele24[F[0]].getImageData(F[1], F[2], F[3], F[4]).data, O = PZ.corpi[k]; for (let y = 0; y < da.height; y++) for (let x = 0; x < da.width; x++) { const X = Math.round((x + .5) * u - O[0]), Y = Math.round((y + .5) * u - O[1]); if (X >= 0 && Y >= 0 && X < F[3] && Y < F[4] && a[(Y * F[3] + X) * 4 + 3] > 120) q.drawImage(da, x, y, 1, 1, A.l + x, A.t + y, 1, 1); } }
  return [c, A.l, A.t, z, [0, 0, 0, c.width, c.height, A.l, A.t, z]];
}
// Col cappello l'aureola disegnata se ne va: ne arriva una che gira sopra al cappello. È il pezzo staccato che sta tutto sopra agli occhi.
function senzaAureola30(c, B, k) {
  const W = c.width, H = c.height, q = c.getContext('2d', { willReadFrequently: true }), D = q.getImageData(0, 0, W, H), d = D.data, P = PZ.pose[k], R = PZ.raggio.bea * B.z / 4, cx = P[0] * B.z / 4 + B.l, cy = P[1] * B.z / 4 + B.t, V = new Uint8Array(W * H), y1 = Math.min(H, Math.ceil(cy + R * .2));
  for (let s0 = 0; s0 < W * y1; s0++) { if (V[s0] || d[s0 * 4 + 3] < 60) continue; const F = [s0], T = [s0]; let giu = 0, oro = 0, mx = 0; V[s0] = 1; while (F.length) { const i = F.pop(), x = i % W, y = i / W | 0; if (y > giu) giu = y; mx += x; if (d[i * 4] > 170 && d[i * 4 + 2] < 110) oro++; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + u, Y = y + v, j = Y * W + X; if (X >= 0 && Y >= 0 && X < W && Y < H && !V[j] && d[j * 4 + 3] >= 60) { V[j] = 1; F.push(j); T.push(j); } } } if (giu < cy - R * .1 && oro > T.length * .2 && Math.abs(mx / T.length - cx) < R * 1.6) for (const i of T) d[i * 4 + 3] = 0; }
  q.putImageData(D, 0, 0);
}
// Nella Rubber hose: testa nuova sul corpo a inchiostro; con la testa sua, il disegno vero con sopra cappello e occhiali.
function disegna30(m, n) {
  return conPezzi30(() => {
    const di = v => { const x = new Manichino(m.w, m.a); x.vera = v; return x; }, M = m.m30 || (m.m30 = di(false)), w = m.w, k = w + '/' + n, vo = /^volto(\d+)$/.exec(n), esce = (c, l, t, z) => { const s = [-1, 0, 0, c.width, c.height, l, t, z]; s.c30 = 2; return [c, l, t, z, s]; }; if (vo) return esce(M.volto(+vo[1]), 0, 0, 4);
    const B = M.testa === w && !m.a.olo && hasFrame(k) && tingi29(k, w, colori29(m.a)), zz = B ? B.z / 4 : fine9 ? 2 : 1.5, p = (B ? m.m31 || (m.m31 = di(true)) : M).posa(n, false, { z: zz, solo: B ? 'davanti' : '' }); if (!p) return null; const pl = Math.round(p.l * zz), pt = Math.round(p.t * zz); if (!B) return esce(p.c, pl, pt, 4 * zz);
    const L = Math.max(pl, B.l), T = Math.max(pt, B.t), c = document.createElement('canvas'); c.width = Math.max(L - pl + p.c.width, L - B.l + B.c.width); c.height = Math.max(T - pt + p.c.height, T - B.t + B.c.height); if (w === 'bea' && m.a.cappello) senzaAureola30(B.c, B, k); const q = c.getContext('2d'); q.drawImage(B.c, L - B.l, T - B.t); q.drawImage(p.c, L - pl, T - pt); return esce(c, L, T, B.z);
  });
}
const disegna24 = (m, n, ep) => { if (soloTinte29(m.w, m.a)) return tinto29(m, /^volto/.test(n) ? 'ritratti/' + m.w + n.slice(5) : m.w + '/' + n); return ep < 32 && !/^volto/.test(n) && vero29(m, n, ep) || inEpoca(m, n, ep); };

// ---------- chi è su misura adesso ----------
const vivi24 = {}; let codaP = [];
export const suMisura = w => !!(vivi24[w] && !vivi24[w].solo && aperti24(w));
export const tinto24 = w => !!(vivi24[w] && vivi24[w].solo);
const firma24 = a => JSON.stringify([a.testa, a.cappello, a.viso, a.veste, a.scarpe, a.pelle, a.capelli, a.olo, a.foto ? a.foto.length : 0]);
const PRIME24 = ['fermo0', 'corsa0', 'corsa1', 'corsa2', 'corsa3', 'salto', 'lancia', 'colpito', 'fermo1', 'abbassa', 'passo0', 'passo1', 'passo2', 'passo3', 'volto0', 'cade', 'guarda', 'balla0', 'balla1', 'striscia0', 'striscia1', 'gira', 'vola0', 'vola1', 'chitarra', 'elettrica', 'plana', 'vortice'];
// Mette (o toglie) gli abiti: L = { dante: abito, … }. Non tocca il foglio dei disegni, quindi non si ferma niente.
export async function indossa(L) {
  for (const w of ['dante', 'bea', 'virgilio']) {
    const a = L[w], f = a ? firma24(a) : ''; if ((vivi24[w] ? vivi24[w].f : '') === f) continue; if (!a) { delete vivi24[w]; dimentica(w); continue; }
    if (a.testa === 'foto') { const i = new Image(); a.img = null; await new Promise(r => { i.onload = () => { a.img = i; r(); }; i.onerror = r; i.src = a.foto || ''; }); if (!a.img) a.testa = ''; }
    const solo = soloTinte29(w, a); if (!solo && !await caricaPezzi(w)) return false; vivi24[w] = { f, solo, m: new Manichino(w, a), F: { 8: {}, 16: {}, 30: {}, 32: {} } }; dimentica(w);
  }
  codaP = []; const tutte = new Set(); for (const w in vivi24) if (vivi24[w].solo) for (const n of PRIME24) codaP.push([w, n]); else for (const n of [...PRIME24, ...Object.keys(PZ.pose).filter(k => k.startsWith(w + '/')).map(k => k.split('/')[1]), 'volto1', 'volto2', 'volto3']) if ((/^volto/.test(n) || PZ.pose[w + '/' + n]) && !tutte.has(w + '/' + n)) { tutte.add(w + '/' + n); codaP.push([w, n]); } return true;
}
const epocaOra = () => superG() ? 32 : sedici() ? 16 : 8;
function prendi24(w, n, ep) { const v = vivi24[w]; if (!v || !v.solo && !aperti24(w)) return null; if (ep === 32 && cartone() && !v.solo) { if (aperti30(w)) { const F = v.F[30]; return F[n] === undefined ? (F[n] = disegna30(v.m, n)) : F[n]; } if (!v.a30) { v.a30 = 1; carica30(w).then(ok => { if (ok) dimentica(w); }); } } const F = v.F[ep]; if (F[n] === undefined) F[n] = v.solo && !hasFrame(/^volto/.test(n) ? 'ritratti/' + w + n.slice(5) : w + '/' + n) ? null : disegna24(v.m, n, ep); return F[n]; }
mettiEroe((k, ep) => { const r = /^ritratti\/(dante|bea|virgilio)(\d+)$/.exec(k); if (r) return vivi24[r[1]] ? prendi24(r[1], 'volto' + r[2], ep) : null; const i = k.indexOf('/'); if (i < 0) return null; const w = k.slice(0, i); return vivi24[w] && (vivi24[w].solo || PZ && PZ.pose[k]) ? prendi24(w, k.slice(i + 1), ep) : null; });
// Le pose si preparano una alla volta fra un fotogramma e l'altro: quando servono sono già pronte.
export function preparaPose(ms) { if (!codaP.length || ms > 21) return; const t0 = performance.now(); while (codaP.length && performance.now() - t0 < 5) { const [w, n] = codaP.shift(); prendi24(w, n, epocaOra()); } }
// Dante ha perso cappuccio e alloro (0.1.33): sotto aveva i capelli in disordine, e il naso resta il suo. A 8 bit cambiano solo i colori in cima, come sempre. Finché i pezzi non sono arrivati torna niente, e si usa il disegno col cappuccio.
const spett34 = { F: {}, via: 0, k: '' };
export function spettinato34(f) {
  const ep = epocaOra(), c9 = ep === 32 && cartone(), v = vivi24.dante; if (ep === 8 || !f.startsWith('dante/') || danteCambiato34(f) || v && !v.solo) return null;
  if (!aperti24('dante') || c9 && !aperti30('dante')) { if (!spett34.via) { spett34.via = 1; caricaPezzi('dante').then(() => { spett34.via = aperti24('dante') && (!c9 || aperti30('dante')) ? 0 : 2; }); } return null; }
  const a = v ? v.m.a : {}, fi = firma24(a), n = f.slice(6), k = (c9 ? 30 : ep) + n; if (spett34.k !== fi) { spett34.k = fi; spett34.F = {}; spett34.m = new Manichino('dante', { ...a, testa: 'spettinato' }); spett34.n = new Manichino('dante', { ...a, testa: 'nudo' }); spett34.s = new Manichino('dante', { ...a, testa: 'spettinato' }); spett34.s.tunica = ['#b02a1a', '#4c0c08']; }
  const F = spett34.F; if (F[k] === undefined) { const r = haPosa('dante', n) || c9 ? c9 ? disegna30(spett34.n, n) : disegna24(ep === 32 ? spett34.s : spett34.m, n, ep) : null; F[k] = r ? { c: r[0], z: r[3], l: r[1] / r[3], t: r[2] / r[3] } : null; } return F[k];
}
// ---------- per la sartoria: una posa qualsiasi nella grafica di adesso, e le miniature ----------
export const posa24 = (m, n) => { if (!aperti24(m.w)) return null; const c9 = cartone() && !soloTinte29(m.w, m.a) && aperti30(m.w), e = epocaOra(), k = (c9 ? 30 : e) + n; m.v = m.v || {}; if (m.v[k] === undefined) m.v[k] = c9 ? disegna30(m, n) : disegna24(m, n, e); return m.v[k]; };
export const haPosa = (w, n) => !!(PZ && PZ.pose[w + '/' + n]);
// Il foglio del nuovo personaggio resta pronto: quando si torna in gioco non si rifà niente.
const mini24 = {};
export function miniatura(gruppo, id, w, h, in30) {
  if (!in30 && cartone() && aperti30('')) { const k9 = gruppo + id + 30; return mini24[k9] || (mini24[k9] = conPezzi30(() => miniatura(gruppo, id, w, h, true))); }
  const e = epocaOra(), k = gruppo + id + (in30 ? 30 : e); if (mini24[k]) return mini24[k]; if (!PZ || !tele24.teste || !tele24.teste_m || !tele24.cose) return null; const u = e === 32 ? 1 : e === 16 ? 2 : 4, W4 = w * 4, H4 = h * 4, c = document.createElement('canvas'); c.width = W4; c.height = H4; const q = c.getContext('2d', { willReadFrequently: true }), n = u > 1; q.imageSmoothingEnabled = !n; q.imageSmoothingQuality = 'high';
  const nome = gruppo === 'testa' ? id + 0 : gruppo === 'cappello' ? 'c_' + id : 'v_' + id, im = gruppo === 'testa' ? new Manichino('dante', { testa: id }).pezzo(nome, n) : colora24(nome, null, n); if (!im) return null; const s = Math.min((W4 - 10) / im.width, (H4 - 10) / im.height); q.drawImage(im, (W4 - im.width * s) / 2, (H4 - im.height * s) / 2, im.width * s, im.height * s); if (u === 1) return (mini24[k] = c); const r = riduci24(c, u); return (mini24[k] = tela24(r.o, r.w, r.h));
}
// Il volto preso da una foto: ovale, con il contorno come gli altri. Resta sul dispositivo.
export function volto24(b) {
  const W1 = 120, H1 = 126, l = Math.min(b.width, b.height * W1 / H1) * .84, a = l * H1 / W1, sx = (b.width - l) / 2, sy = (b.height - a) * (b.height > b.width ? .3 : .42), c = document.createElement('canvas'); c.width = W1; c.height = H1; const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.beginPath(); q.ellipse(60, 63, 57, 60, 0, 0, 7); q.fillStyle = '#1a1014'; q.fill(); q.save(); q.beginPath(); q.ellipse(60, 63, 53, 56, 0, 0, 7); q.clip(); q.filter = 'saturate(1.15) contrast(1.08)'; q.drawImage(b, sx, sy, l, a, 3, 3, W1 - 6, H1 - 6); q.filter = 'none'; const G = q.createRadialGradient(50, 46, 20, 60, 63, 62); G.addColorStop(0, 'rgba(255,255,255,.10)'); G.addColorStop(.7, 'rgba(0,0,0,0)'); G.addColorStop(1, 'rgba(30,8,0,.45)'); q.fillStyle = G; q.fillRect(0, 0, W1, H1); q.restore();
  const u = c.toDataURL('image/webp', .86); return u.startsWith('data:image/webp') ? u : c.toDataURL('image/png');
}
