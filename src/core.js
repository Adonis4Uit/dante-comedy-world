// Nucleo: schermo, colori, comandi, disegno. Risoluzione vera 320x180, 60 passi al secondo.
import { ATLAS_SRC, FRAMES, HD_SRC, HDF, LUCI_SRC, LUCIG_SRC } from './atlas.js';

export const VERSIONE = '0.1.33';
// Versione dimostrativa: Paradiso e Selva, il resto nel gioco completo. La partita resta la stessa e continua di là.
export const DEMO = !!window.DCWDemo || /[?&]demo\b/.test(location.search);
export const W = 320, H = 180, TILE = 16;
// Punti veri per ogni punto del disegno: il gioco ragiona in 320x180, ma i personaggi sono disegnati al doppio della definizione.
export let Z = 2;

export const PAL = {
  k: '#000000', w: '#fcfcfc', s: '#f8b888', S: '#c87048', r: '#d82800', R: '#881400',
  g: '#00a800', G: '#005800', y: '#f8d838', o: '#e48418', b: '#7c4000', B: '#c88040',
  d: '#3c3c50', l: '#a0a0a8', c: '#a4e4fc', u: '#0078f8', n: '#181868', p: '#f878c8',
  m: '#a80070', v: '#6840ac', t: '#008078', e: '#f0e0b0',
};

// ---------- schermo ----------
export const buf = document.createElement('canvas');
buf.width = W * Z; buf.height = H * Z;
export const g = buf.getContext('2d');
g.imageSmoothingEnabled = false; g.setTransform(Z, 0, 0, Z, 0, 0);

// base = il foglio originale; atlas = quello in uso, con varianti, pacchetti e abiti (lo prepara pacchi.js).
export const base = new Image();
export let atlas = base;
export function loadAtlas() {
  const una = (im, src) => new Promise((ok, no) => { im.onload = ok; im.onerror = no; im.src = src; });
  return Promise.all([una(base, ATLAS_SRC), una(luci31 = new Image(), LUCI_SRC), una(luciG31 = new Image(), LUCIG_SRC), ...(window.DCWGestore ? [] : HD_SRC).map((s, i) => una(fogliHD[i] = new Image(), s))]);
}
// Grafica a 8 o a 16 bit. Ogni fotogramma ha una fonte [immagine, x, y, punti per punto].
// 8 bit: i pixel grossi di sempre, con le facce al doppio della definizione. 16 bit: disegni al doppio della definizione
// (o raddoppiati con gli spigoli smussati, se manca l'originale), luci e ombre calcolate qui, sfondi dipinti.
const fogliHD = [], ORIG = { ...FRAMES }, fonti = {}, VOLTI_HD = /^(ritratti|tagli|sigla)\//; let lett = null, orig = null;
// Epoca (0.1.19): per un pezzo di disegno, per un personaggio o per tutta la scena si può usare un'altra grafica, qualunque sia quella scelta. 0 = quella scelta.
export let epoca = 0; const fontiE = { 8: {}, 16: {}, 32: {} };
export function mettiEpoca(v) { epoca = v === save.grafica ? 0 : v || 0; g.imageSmoothingEnabled = (epoca || save.grafica) === 32 && !!SUP; return epoca; }
export const sedici = () => (epoca || save.grafica) !== 8;
// Super grafica (0.1.16): un pacchetto a parte coi disegni a quattro punti per punto, già ombreggiati come statuine. Ogni voce: [foglio, x, y, w, h, margine sinistro, margine sopra].
export let SUP = null;
export const superG = () => !!SUP && (epoca || save.grafica) === 32;
export function mettiSuper(o) { SUP = o; }
// Cartone anni '30 (0.1.30): sta sopra alla 2.5D. Chi inchiostra i disegni vecchi e chi li fa ballare si iscrive da cartone.js.
let cart30 = false, inch30 = null, vivo30 = null, balla30 = null;
export function mettiCart30(v) { cart30 = v; }
export function mettiInchiostro(f) { inch30 = f; }
export function mettiVivo30(f) { vivo30 = f; }
let apre30su = null;
export function mettiOcchi30(f) { apre30su = f; }
export const cartone = () => cart30 && superG();
let vestiS = null; // chi veste gli eroi anche a quattro punti per punto (pacchi.js)
export function mettiVestiS(f) { vestiS = f; }
// Il gioco ragiona sempre in 320x180: cambia solo quanti punti veri ci sono per ogni punto.
// Se il telefono fatica, la super grafica si alleggerisce da sola: tre punti per punto, senza primo piano né veli.
export let leggera = 0;
export function mettiLeggera(v) { leggera = v; }
// Sui monitor grandi la super grafica si disegna più fitta: testi, luci e forme restano nitidi (0.1.22).
export let fine9 = 0;
export function mettiFine(v) { fine9 = v; }
export function mettiZ(forza) { const z = forza || (superG() ? leggera ? 3 : fine9 || 4 : 2); if (z === Z && buf.width === W * z) return false; Z = z; buf.width = W * Z; buf.height = H * Z; g.setTransform(Z, 0, 0, Z, 0, 0); g.imageSmoothingEnabled = z > 2; return true; }
const uguale0 = k => { if (atlas === base) return true; const f = FRAMES[k], o = ORIG[k]; if (!o || o[0] !== f[0] || o[1] !== f[1]) return false; if (!orig) orig = leggi(base, base.width, base.height); if (!lett) lett = leggi(atlas, atlas.width, atlas.height); const a = punti(lett, f[0], f[1], f[2], f[3]), b = punti(orig, f[0], f[1], f[2], f[3]); for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; };
const leggi = (im, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(im, 0, 0); return q; };
const punti = (q, x, y, w, h) => new Uint32Array(q.getImageData(x, y, w, h).data.buffer);
const tela2 = (o, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(o.buffer), w, h), 0, 0); return c; };
function smussa(a, w, h) {
  const o = new Uint32Array(w * h * 4), P = (x, y) => a[(y < 0 ? 0 : y >= h ? h - 1 : y) * w + (x < 0 ? 0 : x >= w ? w - 1 : x)];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = a[y * w + x], s = P(x, y - 1), g2 = P(x, y + 1), l = P(x - 1, y), r = P(x + 1, y), i = (y * 4 * w) + x * 2, v = s !== g2 && l !== r; o[i] = v && l === s ? l : p; o[i + 1] = v && s === r ? r : p; o[i + w * 2] = v && l === g2 ? l : p; o[i + w * 2 + 1] = v && g2 === r ? r : p; }
  return o;
}
// Luce dall'alto a sinistra: chiaro dopo un contorno in alto, ombra prima di un contorno in basso, in due gradini.
const luceMem = {}, luceDi = (c, k) => { const q = c + '.' + k; if (luceMem[q] !== undefined) return luceMem[q]; let r = c & 255, v = c >> 8 & 255, b = c >> 16 & 255; if (k > 0) { r += (255 - r) * .16 * k; v += (255 - v) * .14 * k; b += (255 - b) * .1 * k; } else { const m = 1 + .15 * k; r *= m * (1 + .02 * k); v *= m * (1 + .015 * k); b = b * m + 9 * -k; } return (luceMem[q] = (c & 0xff000000 | Math.min(255, b) << 16 | v << 8 | r) >>> 0); };
export function ombreggia(a, w, h, bordi) {
  if (!filtro31() && !superG()) return accendi31(a, luceSola31(a, w, h), w, h); // niente effetto plastica, da nessuna parte (0.1.31)
  const o = new Uint32Array(a), duro = new Uint8Array(w * h); for (let i = 0; i < a.length; i++) { const c = a[i]; duro[i] = (c >>> 24) < 128 ? 1 : (c & 255) + (c >> 8 & 255) + (c >> 16 & 255) < 70 ? 1 : 0; }
  const D = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? bordi : duro[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (duro[i]) continue; const su = D(x, y - 1) || D(x - 1, y) ? 2 : D(x, y - 2) || D(x - 1, y - 1) ? 1 : 0, gi = D(x, y + 1) || D(x + 1, y) ? 2 : D(x, y + 2) || D(x + 2, y) || D(x + 1, y + 1) ? 1.4 : D(x, y + 3) || D(x + 2, y + 2) ? .7 : 0; const k = su && gi ? 0 : su ? su * .8 : -gi; if (k) o[i] = luceDi(a[i], k); }
  return o;
}
// Virgilio ha due serie di disegni piccoli, col naso nuovo e quelli di prima (vprima/…): qui si scambiano di posto (0.1.22).
let vScambio = false;
export function scambiaV(on, BASE) { if (on === vScambio) return; vScambio = on; for (const k in ORIG) if (k.startsWith('vprima/')) { const a = 'virgilio/' + k.slice(7); for (const T of [ORIG, HDF, BASE]) { const q = T[a]; T[a] = T[k]; T[k] = q; } } }
// Le illustrazioni grandi (speciali, introduzione, titolo) si aprono solo quando servono: finché non sono pronte si usa il disegno a 16 bit (0.1.22).
export function prontaS(s) {
  const I = SUP.img, i = s[0], v = I[i]; if (!v || typeof v !== 'string') return !!(v && v.width); if (!SUP.apre) SUP.apre = {}; if (SUP.apre[i]) return false; SUP.apre[i] = 1; const im = new Image(); im.onload = () => { (im.decode ? im.decode().catch(() => 0) : Promise.resolve()).then(() => { I[i] = im; for (const f of [fonti, ...Object.values(fontiE)]) for (const k in f) if (SUP.f[k] && SUP.f[k][0] === i) delete f[k]; }); }; im.src = v; return false;
}
// Gli eroi a 8 punti (otto/…): si usano per il gigante e sugli schermi grandi, solo quando il disegno in uso è proprio quello di serie (niente vestiti).
let nitido9 = 0, piuGrande31 = null;
// Chi sa dare lo stesso foglio più grande, per i computer (nitido31.js).
export const mettiHd31 = f => { piuGrande31 = f; };
export function nitidi(si) { nitido9 = si ? 1 : 0; }
// Il gigante a 8 e 16 bit (0.1.31): non si ingrandisce quello piccolo, si usa il disegno grande (assets/hd), che ha il doppio dei pixel: così i suoi sono grandi come quelli del resto della scena. Nessun filtro.
const GRANDI31 = {}; function grande31(k) { const v = GRANDI31[k]; if (v) return v; const ep = epoca; return (GRANDI31[k] = liscio31(k, ep || save.grafica) || fonte(k)); }
// ---------- i 16 bit veri (0.1.31) ----------
// Un 16 bit non ha più punti di un 8 bit: ha più colori. Ogni pixel dell'8 bit prende luce o ombra lungo la sua scala di toni; quanta, lo dice il foglio delle luci (tools/arte/sedici31.py). Il colore resta quello dell'8 bit: valgono vestiti, colori dell'eroe e pacchetti.
let luci31 = null, luciD = null, luciG31 = null, luciGD = null;
// «16 bit (Filtro 2x)»: quello di prima, raddoppiato e con la luce automatica.
export const filtro31 = () => save.modo16 === 'filtro';
export const veri31 = () => save.modo16 === 'cartuccia' && (epoca || save.grafica) === 16;
const TONI31 = new Map(), tono31 = (c, l) => {
  const q = c * 16 + l + 8; let v = TONI31.get(q); if (v !== undefined) return v; let r = c & 255, v2 = c >> 8 & 255, b = c >> 16 & 255; const gr = Math.max(r, v2, b) - Math.min(r, v2, b) < 34;
  if (l > 0) { const k = l > 1 ? .52 : .26; r += (255 - r) * k; v2 += (252 - v2) * k * (gr ? 1 : .92); b += gr ? (255 - b) * k : b < 224 ? (224 - b) * k * .62 : 0; } else if (l === -3) { r *= .42; v2 *= .36; b = b * .44 + 10; } else if (l < 0) { const k = l < -1 ? .6 : .8; r *= k * (1 + .02 * l); v2 *= k * (1 + .035 * l); b = b * k - 13 * l; }
  const d5 = n => { n = Math.max(0, Math.min(255, n | 0)); return n & 0xf8 | n >> 5; }; v = (c & 0xff000000 | d5(b) << 16 | d5(v2) << 8 | d5(r)) >>> 0; TONI31.set(q, v); return v;
};
// Dove manca la luce disegnata (eroe su misura, pacchetti): dall'alto a sinistra, misurata sui contorni.
function luceSola31(a, w, h) {
  const du = new Uint8Array(w * h), o = new Uint8Array(w * h); for (let i = 0; i < a.length; i++) { const c = a[i]; du[i] = (c >>> 24) < 128 ? 2 : (c & 255) + (c >> 8 & 255) + (c >> 16 & 255) < 110 ? 1 : 0; } const D = (x, y) => x < 0 || y < 0 || x >= w || y >= h || du[y * w + x] > 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (du[i] === 2) continue; if (du[i]) { o[i] = 6; continue; } const su = D(x, y - 1) || D(x - 1, y), gi = D(x, y + 1) || D(x + 1, y); o[i] = su && !gi ? 4 : gi && !su ? 2 : 3; } return o;
}
function accendi31(a, L, w, h) {
  const o = new Uint32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, c = a[i], v = L[i]; if ((c >>> 24) < 128) { o[i] = c >>> 24 ? c : 0; continue; } if (!v || v === 3) { o[i] = tono31(c, 0); continue; } if (v === 6) { o[i] = 0xff140810; continue; } if (v < 6) { o[i] = tono31(c, v - 3); continue; }
    let n = 0; for (const [j, k] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { const X = x + j, Y = y + k; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const z = Y * w + X; if (L[z] && L[z] < 6) { n = a[z]; break; } } o[i] = n ? tono31(n, -3) : 0xff140810; }
  return o;
}
// Gli sfondi dipinti: pixel grandi come tutto il resto, e pochi toni con il retino a quadretti dei vecchi schermi.
const RETINO31 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function fondo31(im, sx, sy, w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d', { willReadFrequently: true }); q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(im, sx, sy, w * 2, h * 2, 0, 0, w, h); const D = q.getImageData(0, 0, w, h), d = D.data, P = 17; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, k = (RETINO31[(y & 3) * 4 + (x & 3)] + .5) / 16; for (let n = 0; n < 3; n++) d[i + n] = Math.min(255, Math.floor(d[i + n] / P + .22 + k * .56) * P); } q.putImageData(D, 0, 0); return c; }
function vero31(k, f) {
  const w = f[2], h = f[3], o = ORIG[k], hd = HDF[k]; if (k.startsWith('sfondi/') || k.startsWith('copertine/')) { if (hd && o && o[0] === f[0] && o[1] === f[1] && fogliHD[hd[0]] && uguale0(k)) return [fondo31(fogliHD[hd[0]], hd[1], hd[2], w, h), 0, 0, 1]; return [atlas, f[0], f[1], 1]; }
  if (!lett) lett = atlas === base ? orig || (orig = leggi(base, base.width, base.height)) : leggi(atlas, atlas.width, atlas.height); const a = punti(lett, f[0], f[1], w, h); if (k === 'font') return [atlas, f[0], f[1], 1];
  let L = null; if (o && luci31 && luci31.width) { if (!luciD) luciD = leggi(luci31, luci31.width, luci31.height); const q = punti(luciD, o[0], o[1], w, h); L = new Uint8Array(w * h); for (let i = 0; i < q.length; i++) L[i] = Math.round((q[i] & 255) / 30); } return [tela2(accendi31(a, L || luceSola31(a, w, h), w, h), w, h), 0, 0, 1];
}
function otto9(k, m) { const h = SUP.f['otto/' + k]; return h && h[8] === m[0] && h[9] === m[1] && h[10] === m[2] && prontaS(h) ? h : null; }
export const apparecchia = L => { if (superG()) for (const k of L) if (SUP.f[k]) prontaS(SUP.f[k]); };
// Apre in anticipo le immagini grandi (copertine, sfondi), così il cambio di scena non si inceppa (0.1.23).
export function scalda(L) { for (const k of L) { const hd = HDF[k], im = hd && fogliHD[hd[0]]; if (im && im.decode && !hd[1] && !hd[2]) im.decode().catch(() => 0); } apparecchia(L); }
// Il personaggio su misura (eroe.js) dà lui i disegni dell'eroe vestito, in ogni grafica (0.1.24).
let eroeSu = null;
export function mettiEroe(f) { eroeSu = f; }
export function dimentica(w) { const mio = k => k.startsWith(w + '/') || k.startsWith('ritratti/' + w); for (const M of [fonti, tintCache, ...Object.values(fontiE)]) for (const k in M) if (mio(k)) delete M[k]; for (const f of svuota) f(); }
// Il disegno com'era prima di vestire l'eroe: serve a chi lo ricolora (0.1.29).
let vera29 = false;
export function fonteVera(k) { const M9 = epoca ? fontiE[epoca] : fonti, v = M9[k]; delete M9[k]; vera29 = true; let r; try { r = fonte(k); } finally { vera29 = false; } if (v) M9[k] = v; else delete M9[k]; return r; }
// Foglio del cartone ancora chiuso: per un attimo si usa il disegno com'era, senza ricordarselo (0.1.30).
const provv30 = {};
// Dante ha perso il cappuccio: anche il ritratto nella barra e nei dialoghi resta senza, finché non lo ritrova (0.1.33).
let capo34 = false;
export const aCapoNudo = v => { capo34 = v; };
export function fonte(k) {
  if (capo34 && k.startsWith('ritratti/dante') && !vera29) { const n = 'senza/volto' + k.slice(14), s = superG() && SUP.f[n]; if (FRAMES[n] && (!superG() || s && prontaS(s))) k = n; }
  const M9 = epoca ? fontiE[epoca] : fonti; if (M9[k]) return M9[k]; if (cart30 && superG()) { const s = SUP.f[k]; if (s && s.c30 && !/^(dante|bea|virgilio)\//.test(k) && !prontaS(s)) { const b = SUP.base && SUP.base.f[k], i = b && SUP.img[b[0]]; return i && typeof i !== 'string' ? [i, b[1] + b[5], b[2] + b[6], b[7] || 4, b] : provv30[k] || fonteNuda(k, provv30); } }
  const v = fonteNuda(k, M9); return cart30 && inch30 && superG() && !(v[4] && v[4].c30) ? (M9[k] = inch30(k, v)) : v;
}
function fonteNuda(k, M9) {
  if (eroeSu && !vera29) { const V = veri31(), v = eroeSu(k, superG() ? 32 : sedici() && !V ? 16 : 8); if (v) { if (V && v[3] === 1) { const f = FRAMES[k], a = punti(leggi31(v[0], v[1], v[2], f[2], f[3]), 0, 0, f[2], f[3]); return (M9[k] = [tela2(accendi31(a, luceSola31(a, f[2], f[3]), f[2], f[3]), f[2], f[3]), 0, 0, 1]); } return (M9[k] = v); } } if (superG()) { const s = SUP.f[k]; if (s && (s.c30 || uguale0(k)) && prontaS(s)) return (M9[k] = [SUP.img[s[0]], s[1] + s[5], s[2] + s[6], s[7] || 4, s]); if (vestiS && atlas !== base) { const v = vestiS(k); if (v) return (M9[k] = v); } }
  const f = FRAMES[k]; if (veri31()) return (M9[k] = vero31(k, f)); if (!sedici() && !VOLTI_HD.test(k)) return (M9[k] = [atlas, f[0], f[1], 1]);
  return (M9[k] = liscio31(k, epoca || save.grafica) || [atlas, f[0], f[1], 1]);
}
const leggi31 = (im, x, y, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(im, x, y, w, h, 0, 0, w, h); return q; };
// Il disegno al doppio dei punti (i «16 bit lisci» di prima, e il gigante). modo 8 = senza luci.
function liscio31(k, modo) {
  const M9 = {}, f = FRAMES[k], bella = modo !== 8; if (modo === 16 && !filtro31() && (k === 'font' || !HDF[k])) return vero31(k, f); // senza disegno grande si accende quello piccolo: mai arrotondarlo col filtro (0.1.31)
  const hd = HDF[k], o = ORIG[k], w = f[2] * 2, h = f[3] * 2; if (!lett) lett = atlas === base ? orig || (orig = leggi(base, base.width, base.height)) : leggi(atlas, atlas.width, atlas.height); let a = null, z = null;
  if (hd && o && o[0] === f[0] && o[1] === f[1] && fogliHD[hd[0]]) {
    // Un pacchetto o un vestito può aver cambiato i colori: se il cambio è regolare si ricolora anche il disegno grande.
    let M = null, regolare = true; if (atlas !== base) { if (!orig) orig = leggi(base, base.width, base.height); a = punti(lett, f[0], f[1], f[2], f[3]); const b = punti(orig, f[0], f[1], f[2], f[3]); let uguali = true; M = new Map(); for (let i = 0; i < a.length; i++) { if (a[i] !== b[i]) uguali = false; const m = M.get(b[i]); if (m === undefined) M.set(b[i], a[i]); else if (m !== a[i]) { regolare = false; break; } } if (uguali && regolare) M = null; }
    if (regolare) { if (!M && (k.startsWith('sfondi/') || !bella)) return ([fogliHD[hd[0]], hd[1], hd[2], 2]); const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(fogliHD[hd[0]], hd[1], hd[2], w, h, 0, 0, w, h); z = punti(q, 0, 0, w, h); if (M) for (let i = 0; i < z.length; i++) { const m = M.get(z[i]); if (m !== undefined) z[i] = m; } }
  }
  if (!z) z = smussa(a || punti(lett, f[0], f[1], f[2], f[3]), f[2], f[3]); if (bella && save.modo16 !== 'filtro' && !superG() && !k.startsWith('sfondi/') && k !== 'font') { let L = null; if (hd && o && luciG31 && luciG31.width && hd[0] === 0) { if (!luciGD) luciGD = leggi(luciG31, luciG31.width, luciG31.height); const q = punti(luciGD, hd[1], hd[2], w, h); L = new Uint8Array(w * h); for (let i = 0; i < q.length; i++) L[i] = Math.round((q[i] & 255) / 30); if (!L.some(v => v)) L = null; } z = accendi31(z, L || luceSola31(z, w, h), w, h); }
  else if (bella && k !== 'font' && !k.startsWith('sfondi/')) z = ombreggia(z, w, h, /_(top|fill)|passerella|dettaglio/.test(k) ? 0 : 1);
  if (superG() && !k.startsWith('sfondi/')) return (M9[k] = [tela2(smussa(z, w, h), w * 2, h * 2), 0, 0, 4]);
  return (M9[k] = [tela2(z, w, h), 0, 0, 2]);
}
// Raddoppia un'immagine sciolta (insegna, colonne) con gli stessi spigoli e le stesse ombre dei disegni.
export function raddoppia(im) { const w = im.width, h = im.height, a = punti(leggi(im, w, h), 0, 0, w, h); return tela2(ombreggia(smussa(a, w, h), w * 2, h * 2, 0), w * 2, h * 2); }
export function setAtlas(c) { atlas = c; lett = null; for (const k in GRANDI31) delete GRANDI31[k]; for (const k in fonti) delete fonti[k]; for (const v in fontiE) fontiE[v] = {}; for (const k in tintCache) delete tintCache[k]; for (const k in fontCache) delete fontCache[k]; for (const f of svuota) f(); }
export const svuota = []; // chi tiene copie di disegni si iscrive qui per rifarle

// Varianti ricolorate (lampo bianco, sagoma scura), create una volta sola.
const tintCache = {};
function tinted(name, color) {
  const key = name + color + (epoca || '');
  if (tintCache[key]) return tintCache[key];
  const f = FRAMES[name], c = document.createElement('canvas');
  const s = fonte(name), m = s[4]; c.width = m ? m[3] : f[2] * s[3]; c.height = m ? m[4] : f[3] * s[3];
  const x = c.getContext('2d');
  x.drawImage(s[0], m ? m[1] : s[1], m ? m[2] : s[2], c.width, c.height, 0, 0, c.width, c.height);
  x.globalCompositeOperation = 'source-atop';
  x.fillStyle = color; x.fillRect(0, 0, c.width, c.height);
  return (tintCache[key] = c);
}

// Nomi scambiati al volo: quando al posto di Dante c'è Gemma, ogni suo fotogramma diventa quello di lei.
export const AL9 = {};
export function hasFrame(name) { return !!FRAMES[name]; }
export function frameSize(name) { const f = FRAMES[AL9[name] || name]; return f ? [f[2], f[3]] : [0, 0]; }

// Disegna un fotogramma con l'angolo in alto a sinistra in x,y (sempre su pixel interi).
export const mancanti = {};
// La coda viva di Beatrice: chi la porta mette qui il filo prima di disegnarla (coda.js).
let filoB = null, codaB = null;
export const mettiCoda25 = f => { codaB = f; }, codaViva25 = f => { filoB = f; };
// Nei menu e nella barra i disegnini Rubber hose con braccia e piedi si stringono nella loro casella, centrati; nel mondo restano grandi (0.1.31).
let stretti31 = false;
export const stringi31 = v => { stretti31 = !!v; };
export function spr(name, x, y, flip = false, tint = null, flipY = false) {
  name = AL9[name] || name;
  const f = FRAMES[name];
  if (!f) { mancanti[name] = (mancanti[name] | 0) + 1; return; } // niente quadratini viola: i nomi che mancano si leggono dalle prove
  if (cart30 && vivo30 && !balla30 && superG()) { const v = vivo30(name); if (v) { balla30 = v; const X = Math.round(x) + f[2] / 2, Y = Math.round(y) + f[3]; g.save(); g.transform(v.sx, 0, -v.sk, v.sy, X - X * v.sx + Y * v.sk, Y - Y * v.sy); spr(name, x, y, flip, tint, flipY); g.restore(); balla30 = null; return; } }
  x = Math.round(x); y = Math.round(y);
  if (x > W || y > H || x + f[2] < 0 || y + f[3] < 0) return;
  const q = nitido9 && !tint && !superG() ? grande31(name) : fonte(name); let src = tint ? tinted(name, tint) : q[0], m = q[4]; if (balla30 && balla30.m && !tint) { m = balla30.m; src = SUP.img[m[0]]; }
  if (filoB && codaB && !flipY && name.startsWith('bea/')) { g.save(); g.translate(x + (flip ? f[2] : 0), y); if (flip) g.scale(-1, 1); const z = m ? 4 : q[3], fine = m && (nitido9 || fine9) && !tint && src === SUP.img[m[0]] && otto9(name, m), gr = fine && nitido9 && fine9 && piuGrande31 && piuGrande31(fine, 'otto/' + name), fatto = m ? (m[7] || 4) === 4 && (fine ? codaB(name, filoB, gr ? gr[0] : SUP.img[fine[0]], fine[1] / 2, fine[2] / 2, m[3], m[4], 4, -m[5] / 4, -m[6] / 4, m[3] / 4, m[4] / 4, gr ? gr[1] * 2 : 2) : codaB(name, filoB, src, tint ? 0 : m[1], tint ? 0 : m[2], m[3], m[4], 4, -m[5] / 4, -m[6] / 4, m[3] / 4, m[4] / 4)) : codaB(name, filoB, src, tint ? 0 : q[1], tint ? 0 : q[2], f[2] * z, f[3] * z, z, 0, 0, f[2], f[3]); g.restore(); if (fatto) return; }
  if (m) { let kk = 1; if ((nitido9 || fine9) && !tint && superG() && src === SUP.img[m[0]]) { const h = otto9(name, m); if (h) { src = SUP.img[h[0]]; m = h; if (nitido9 && fine9 && piuGrande31) { const q9 = piuGrande31(m, 'otto/' + name); if (q9) { src = q9[0]; kk = q9[1]; } } } else if (piuGrande31) { const q9 = piuGrande31(m, name); if (q9) { src = q9[0]; kk = q9[1]; } } } const z9 = m[7] || 4, a = m[5] / z9, b = m[6] / z9, w = m[3] / z9, h = m[4] / z9, X = tint ? 0 : m[1], Y = tint ? 0 : m[2]; if (stretti31 && m.c30 && f[2] <= 24 && f[3] <= 24 && (w > f[2] * 1.14 || h > f[3] * 1.14 || a > 2.5 || b > 2.5)) { const k = Math.min(f[2] * 1.06 / w, f[3] * 1.06 / h), q9 = g.imageSmoothingEnabled; g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.translate(x + f[2] / 2, y + f[3] / 2); g.scale(flip ? -k : k, flipY ? -k : k); g.drawImage(src, X * kk, Y * kk, m[3] * kk, m[4] * kk, -w / 2, -h / 2, w, h); g.restore(); g.imageSmoothingEnabled = q9; return; } if (!flip && !flipY) { g.drawImage(src, X * kk, Y * kk, m[3] * kk, m[4] * kk, x - a, y - b, w, h); if (m.oc && !tint) { g.save(); g.translate(x - a, y - b); apre30su(m, false); g.restore(); } return; } g.save(); g.translate(x + (flip ? f[2] : 0), y + (flipY ? f[3] : 0)); g.scale(flip ? -1 : 1, flipY ? -1 : 1); g.drawImage(src, X * kk, Y * kk, m[3] * kk, m[4] * kk, -a, -b, w, h); if (m.oc && !tint) { g.translate(-a, -b); apre30su(m, flip); } g.restore(); return; }
  let sx = tint ? 0 : q[1], sy = tint ? 0 : q[2], sw = f[2] * q[3], sh = f[3] * q[3];
  // Sfondi e copertine: sul computer c'è la versione a schermo intero (0.1.31).
  if (fine9 && piuGrande31 && !tint && superG() && q[3] === 2 && SUP.hd && SUP.hd[name] && HDF[name] && q[0] === fogliHD[HDF[name][0]]) { const b = piuGrande31(null, name); if (b) { src = b[0]; sx = sy = 0; sw = src.width; sh = src.height; } }
  if (!flip && !flipY) { g.drawImage(src, sx, sy, sw, sh, x, y, f[2], f[3]); return; }
  g.save();
  g.translate(x + (flip ? f[2] : 0), y + (flipY ? f[3] : 0));
  g.scale(flip ? -1 : 1, flipY ? -1 : 1);
  g.drawImage(src, sx, sy, sw, sh, 0, 0, f[2], f[3]);
  g.restore();
}
// Come spr, ma ancorato ai piedi: x = centro, y = linea del terreno.
export function sprFeet(name, x, y, flip, tint) {
  name = AL9[name] || name;
  const f = FRAMES[name]; if (!f) return spr(name, x, y);
  spr(name, Math.round(x) - (f[2] >> 1), Math.round(y) - f[3], flip, tint);
}
// Neve, scintille e polvere: nella super grafica i puntini diventano tondi e morbidi.
let polvere = false; const fiocchi = {}; svuota.push(() => { for (const k in fiocchi) delete fiocchi[k]; });
function fiocco(c) { if (fiocchi[c]) return fiocchi[c]; const q = document.createElement('canvas'); q.width = q.height = 32; const x = q.getContext('2d'); if (cart30) { x.fillStyle = '#1a1018'; x.beginPath(); x.arc(16, 16, 15, 0, 7); x.fill(); x.fillStyle = c; x.beginPath(); x.arc(16, 16, 11.5, 0, 7); x.fill(); return (fiocchi[c] = q); } const G = x.createRadialGradient(16, 16, 0, 16, 16, 16); x.fillStyle = c; x.beginPath(); x.arc(16, 16, 15, 0, 7); x.fill(); x.globalCompositeOperation = 'destination-in'; G.addColorStop(0, '#000'); G.addColorStop(.45, '#000d'); G.addColorStop(1, '#0000'); x.fillStyle = G; x.fillRect(0, 0, 32, 32); return (fiocchi[c] = q); }
export function pulviscolo(si) { polvere = si && superG(); }
export function rect(x, y, w, h, c) { if (polvere && w <= 4 && h <= 4) { const r = (Math.max(w, h) * .95 + .35) * (cart30 ? .68 : 1); g.drawImage(fiocco(PAL[c] || c), x + w / 2 - r, y + h / 2 - r, r * 2, r * 2); return; } g.fillStyle = PAL[c] || c; g.fillRect(x | 0, y | 0, w | 0, h | 0); }

// ---------- testo ----------
export const FONT_ORDER = " !\"'(),-./0123456789:;?ABCDEFGHIJKLMNOPQRSTUVWXYZÀÈÉÌÒÙ«»…*♥+%_#@&©";
const fontCache = {};
export function fontCanvas(color) {
  if (fontCache[color]) return fontCache[color];
  const f = FRAMES.font, s = superG() ? fonte('font') : save.testo31 === 'tondi' ? [tela2(smussa(punti(leggi31(atlas, f[0], f[1], f[2], f[3]), 0, 0, f[2], f[3]), f[2], f[3]), f[2] * 2, f[3] * 2), 0, 0, 2] : [atlas, f[0], f[1], 1], c = document.createElement('canvas');
  const zf = superG() ? Math.max(4, fine9) : 2; c.width = f[2] * zf; c.height = f[3] * zf; c.z = zf;
  const x = c.getContext('2d'), L30 = cartone() && !save.font30 && SUP.f._font30; x.imageSmoothingEnabled = !!L30; x.imageSmoothingQuality = 'high';
  if (L30) x.drawImage(SUP.img[L30[0]], 0, 0, L30[3], L30[4], 0, 0, c.width, c.height); else x.drawImage(s[0], s[1], s[2], f[2] * s[3], f[3] * s[3], 0, 0, c.width, c.height);
  x.globalCompositeOperation = 'source-in';
  x.fillStyle = color; x.fillRect(0, 0, c.width, c.height);
  if (!superG() && !save.testo31) { const [r, v, b] = (/^#(..)(..)(..)$/.exec(color) || [0, '00', '00', '00']).slice(1).map(s => parseInt(s, 16)); if (r + v + b > 190) { const T = [1, 1, 1, 0, 0, -1, -1, -1].map(l => tono31((0xff000000 | b << 16 | v << 8 | r) >>> 0, l)); x.globalCompositeOperation = 'source-atop'; for (let y = 0; y < f[3]; y++) { const q = T[y & 7]; x.fillStyle = `rgb(${q & 255},${q >> 8 & 255},${q >> 16 & 255})`; x.fillRect(0, y * zf, c.width, zf); } } } // lettere a due toni, come nelle cartucce; «netti» e «tondi» si scelgono nelle opzioni (save.testo31)
  return (fontCache[color] = c);
}
export function text(s, x, y, color = 'w', shadow = null) {
  s = String(s).toUpperCase().replace(/[’‘]/g, "'").replace(/[“”]/g, '"');
  if (window.SPIA9) window.SPIA9(s, x, y, g.getTransform(), Z); // solo nelle prove: chi scrive, dove (tools/prove/fuori27.mjs)
  if (shadow) text(s, x + 1, y + 1, shadow);
  const c = fontCanvas(PAL[color] || color);
  x = Math.round(x); y = Math.round(y);
  for (let i = 0; i < s.length; i++) {
    const k = FONT_ORDER.indexOf(s[i]);
    if (k > 0) { const u = c.z * 8; g.drawImage(c, (k % 16) * u, (k >> 4) * u, u, u, x + i * 8, y, 8, 8); }
  }
}
// Scrive col carattere del gioco su un'altra tela.
export function scriviSu(q, s, x, y, c = 'w') { const f = fontCanvas(PAL[c] || c); s = String(s).toUpperCase(); for (let i = 0; i < s.length; i++) { const k = FONT_ORDER.indexOf(s[i]); if (k > 0) { const u = f.z * 8; q.drawImage(f, (k % 16) * u, (k >> 4) * u, u, u, x + i * 8, y, 8, 8); } } }
// Testo col contorno intero: si legge su qualunque sfondo.
export function scritta9(s, x, y, c) { for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1]]) text(s, x + a, y + b, 'k'); text(s, x, y, c); }
// Un disegno Rubber hose tutto intero dentro a una casella della barra: braccia e piedi compresi (0.1.31). Torna false se il disegno è di un'altra grafica.
export function intera31(n, cx, cy, w, h) { const q = cartone() && fonte(n), m = q && q[4]; if (!m || !m.c30) return false; const z = Math.min(w / m[3], h / m[4]); g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(q[0], m[1], m[2], m[3], m[4], cx - m[3] * z / 2, cy - m[4] * z / 2, m[3] * z, m[4] * z); g.restore(); return true; }
export function textC(s, y, color, shadow, cx = W / 2) { text(s, cx - String(s).length * 4, y, color, shadow); }
export function wrap(s, cols) {
  const out = []; let line = '';
  for (const w of s.split(' ')) {
    if ((line + ' ' + w).trim().length > cols) { out.push(line); line = w; } else line = (line + ' ' + w).trim();
  }
  if (line) out.push(line);
  return out;
}
// Riquadri lisci della super grafica: angoli tondi, ombra, bordo con la luce sopra.
export function tondaS(x, y, w, h, r, c, bordo) { g.beginPath(); r = Math.min(r, w / 2, h / 2); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); if (c) { g.fillStyle = PAL[c] || c; g.fill(); } if (bordo) { g.strokeStyle = PAL[bordo] || bordo; g.stroke(); } }
export function lustroS(x, y, w, h, a = 1) { const G = g.createLinearGradient(0, y, 0, y + h); G.addColorStop(0, `rgba(255,255,255,${.34 * a})`); G.addColorStop(.3, `rgba(255,255,255,${.06 * a})`); G.addColorStop(.62, 'rgba(0,0,10,0)'); G.addColorStop(1, `rgba(0,0,10,${.42 * a})`); g.fillStyle = G; }
export function panel(x, y, w, h, border = 'w', fill = 'k') {
  if (cartone()) { g.save(); tondaS(x + 1.4, y + 2, w, h, 6, 'rgba(20,8,16,.5)'); tondaS(x, y, w, h, 6, '#1a1018'); tondaS(x + 1.6, y + 1.6, w - 3.2, h - 3.2, 4.8, border); tondaS(x + 3, y + 3, w - 6, h - 6, 3.8, '#1a1018'); tondaS(x + 3.9, y + 3.9, w - 7.8, h - 7.8, 3.2, fill); g.restore(); return; }
  if (superG()) { g.save(); tondaS(x + .5, y + 1.6, w, h, 5, 'rgba(0,0,8,.4)'); tondaS(x, y, w, h, 5, 'k'); tondaS(x + .75, y + .75, w - 1.5, h - 1.5, 4.4, border); tondaS(x + .75, y + .75, w - 1.5, h - 1.5, 4.4); lustroS(x, y, w, h, 1.3); g.fill(); tondaS(x + 2.5, y + 2.5, w - 5, h - 5, 3, 'k'); tondaS(x + 3, y + 3, w - 6, h - 6, 2.6, fill); tondaS(x + 3, y + 3, w - 6, h - 6, 2.6); const G = g.createLinearGradient(0, y, 0, y + h); G.addColorStop(0, 'rgba(160,140,255,.2)'); G.addColorStop(.5, 'rgba(120,100,220,.06)'); G.addColorStop(1, 'rgba(0,0,10,.25)'); g.fillStyle = G; g.fill(); g.restore(); return; }
  rect(x, y, w, h, 'k'); rect(x + 1, y + 1, w - 2, h - 2, border); rect(x + 3, y + 3, w - 6, h - 6, fill);
  for (const [a, b] of [[x + 1, y + 1], [x + w - 2, y + 1], [x + 1, y + h - 2], [x + w - 2, y + h - 2]]) rect(a, b, 1, 1, 'k');
}
// Dissolvenza a quattro gradini, come i vecchi cambi di tavolozza.
export function fade(t) {
  const a = Math.min(1, Math.max(0, Math.round(t * 4) / 4));
  if (a > 0) { g.fillStyle = `rgba(0,0,0,${a})`; g.fillRect(0, 0, W, H); }
}

// ---------- comandi ----------
export const KEYS = ['left', 'right', 'up', 'down', 'a', 'b', 'c', 'd', 'start', 'borsa', 'e', 'f', 'g', 'scatto'];
// Ultimo comando usato: le guide mostrano i tasti giusti (tocco, tastiera o gamepad).
export const dev = { k: 'tasti' };
const raw = {}, touch = {};
export const pad = {}, hit = {}, rel = {};
for (const k of KEYS) raw[k] = touch[k] = pad[k] = hit[k] = rel[k] = false;
const MAP = {
  ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down',
  KeyA: 'left', KeyD: 'right', KeyW: 'up', KeyS: 'down',
  Space: 'a', KeyZ: 'a', KeyK: 'a', KeyX: 'b', KeyJ: 'b', KeyC: 'c', KeyL: 'c', KeyV: 'd', KeyI: 'd', ShiftLeft: 'd', ShiftRight: 'd',
  KeyE: 'e', KeyB: 'e', KeyG: 'f', KeyR: 'g', KeyN: 'scatto', KeyH: 'scatto', KeyO: 'scatto', KeyQ: 'borsa', Tab: 'borsa', Enter: 'start', Escape: 'start', KeyP: 'start',
};
// Gli eventi più corti di un fotogramma non vanno persi: restano in coda per un passo.
const queued = {};
export function press(k) { raw[k] = true; queued[k] = true; }
export function release(k) { raw[k] = false; }
export function setTouch(k, on) { if (on && !touch[k]) { queued[k] = true; dev.k = 'tocco'; } touch[k] = on; }
export function clearInput() { for (const k of KEYS) { raw[k] = touch[k] = pad[k] = hit[k] = rel[k] = false; queued[k] = false; } }
addEventListener('keydown', e => {
  if (window.DCWGestore) return; // nel gestore la tastiera serve per scrivere
  const k = MAP[e.code]; if (!k) return;
  e.preventDefault(); if (!e.repeat) { dev.k = 'tasti'; press(k); }
});
addEventListener('keyup', e => { if (window.DCWGestore) return; const k = MAP[e.code]; if (k) { e.preventDefault(); release(k); } });
addEventListener('blur', clearInput);

function pollPad() {
  const p = {}; const list = navigator.getGamepads ? navigator.getGamepads() : [];
  for (const gp of list) {
    if (!gp) continue;
    const b = i => gp.buttons[i] && gp.buttons[i].pressed;
    if (b(14) || gp.axes[0] < -.4) p.left = 1; if (b(15) || gp.axes[0] > .4) p.right = 1;
    if (b(12) || gp.axes[1] < -.5) p.up = 1; if (b(13) || gp.axes[1] > .5) p.down = 1;
    if (b(0)) p.a = 1; if (b(2)) p.b = 1; if (b(3)) p.c = 1; if (b(1)) p.d = 1; if (b(7)) p.e = 1; if (b(5)) p.scatto = 1; if (b(4)) p.f = 1; if (b(6)) p.g = 1; if (b(9)) p.start = 1; if (b(8)) p.borsa = 1;
    for (const k in p) if (p[k]) { dev.k = 'pad'; break; }
  }
  return p;
}
// Un colpetto su: premuto e lasciato in fretta, senza colpire. Chi tiene su per mirare non apre guide e negozi (0.1.26).
let su26 = 0, tira26 = false, toc26 = false;
export const colpettoSu = () => toc26;
export function stepInput() {
  let gp = {}; try { gp = pollPad(); } catch (e) { /* gamepad vietato nell'iframe */ }
  for (const k of KEYS) {
    const now = !!(raw[k] || touch[k] || queued[k] || gp[k]);
    hit[k] = now && !pad[k]; rel[k] = !now && pad[k]; pad[k] = now; queued[k] = false;
  }
  toc26 = false; if (pad.up) { su26 = hit.up ? 1 : su26 + 1; if (hit.up) tira26 = false; if (pad.b) tira26 = true; } else { if (rel.up && su26 < 16 && !tira26) toc26 = true; su26 = 0; }
}

// ---------- varie ----------
let seed = 12345;
export function rnd(n = 1) { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return (seed / 0x7fffffff) * n; }
export function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
export function sign(v) { return v < 0 ? -1 : v > 0 ? 1 : 0; }
export function overlap(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }

export const save = { v: 2, trofei: {}, score: {}, stat: {}, mus: 4, fx: 4, fill: false, frame: true, still: false, vib: true, seen: {}, level: 0, faints: 0, florins: 0, pages: {}, patches: {}, best: {}, varia: {}, pacchi: {}, storia: [], poi: [], trucchi: {}, dischi: {}, gatti: {}, album: {}, visti: {}, arma: {}, armi: {}, borsa: {}, tasca: '', svieni: {}, scan: false, easy: false, mute: false, grafica: 8 };
export const SALVA0 = JSON.stringify(save); // la partita appena nata: serve ai posti di salvataggio
export function loadSave() { try { Object.assign(save, JSON.parse(localStorage.getItem('dcw1') || '{}')); } catch (e) { /* senza memoria */ } }
// Chi vuole sapere quando la partita è stata salvata (la versione web coi salvataggi sul sito).
export const ganci = { salvato: null, aspetto: null, muto: false };
export function storeSave() { if (ganci.muto) return; try { localStorage.setItem('dcw1', JSON.stringify(save)); } catch (e) { /* senza memoria */ } if (ganci.salvato) ganci.salvato(); }
// Un disegno intero, con tutto quello che sporge dal riquadro (nasi, code, cappucci), pronto da ritoccare: {c, z, l, t}. Chi ritocca un eroe passa da qui: copiando solo f[2] × f[3] in 2.5D e nel cartone lo si taglia ai bordi (0.1.33).
export function figura34(k) {
  const q = fonte(k), f = FRAMES[k]; if (!q || !f) return null; const m = q[4], z = m ? m[7] || 4 : q[3], w = Math.round(m ? m[3] : f[2] * z), h = Math.round(m ? m[4] : f[3] * z), c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d', { willReadFrequently: true }).drawImage(q[0], m ? m[1] : q[1], m ? m[2] : q[2], w, h, 0, 0, w, h); return { c, z, l: m ? m[5] / z : 0, t: m ? m[6] / z : 0 };
}
// Lo rimette al suo posto: X = centro del corpo, Y = linea del terreno, come sprBody.
export function rimetti34(o, k, X, Y, flip) {
  const f = FRAMES[k], ax = f[4] === undefined ? f[2] >> 1 : f[4], w = o.c.width / o.z, h = o.c.height / o.z, x = Math.round(X) - (flip ? f[2] - 1 - ax : ax), y = Math.round(Y) - f[3]; if (!flip) { g.drawImage(o.c, x - o.l, y - o.t, w, h); return; } g.save(); g.translate(x + f[2], y); g.scale(-1, 1); g.drawImage(o.c, -o.l, -o.t, w, h); g.restore();
}
// Disegna solo un pezzo di un fotogramma (per le mattonelle).
export function sprPart(name, sx, sy, w, h, x, y) {
  name = AL9[name] || name;
  const f = FRAMES[name]; if (!f) return;
  const q = fonte(name), z = q[3]; g.drawImage(q[0], q[1] + sx * z, q[2] + sy * z, w * z, h * z, Math.round(x), Math.round(y), w, h);
}
// Ancorato al punto forte del personaggio (corpo), così le pose larghe non "scivolano".
export function sprBody(name, x, y, flip, tint) {
  name = AL9[name] || name;
  const f = FRAMES[name]; if (!f) return spr(name, x, y);
  const ax = f[4] === undefined ? f[2] >> 1 : f[4];
  spr(name, Math.round(x) - (flip ? f[2] - 1 - ax : ax), Math.round(y) - f[3], flip, tint); if (ganci.maglia29 && !tint) ganci.maglia29(name, Math.round(x) - (flip ? f[2] - 1 - ax : ax), Math.round(y) - f[3], flip); if (ganci.testona) ganci.testona(name, x, y, flip);
}
