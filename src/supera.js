// Super grafica 2.5D (0.1.16): il pacchetto a parte, il terreno con la faccia di sopra, le ombre morbide, la luce, le cose in primo piano.
import { naso9 } from './pacchi.js';
import { g, W, H, TILE, save, storeSave, SUP, mettiSuper, mettiZ, setAtlas, atlas, hasFrame, svuota, frameSize, fonte, text, leggera, cartone, prontaS } from './core.js';
import { app } from './scenes.js';
import { avvisi } from './quadri.js';
import { bordo31, timbra31, tratto31, secchi31, pieno31, buio31, lembo31 } from './bordi31.js';
import { alone30, ombra30, nera30, terra30, pezzo30 } from './cartone.js';
import { hd31 } from './nitido31.js';
// Un pezzo di foglio, nella versione grande se c'è (computer).
export const foglio31 = (q, i, x, y, w, h, X, Y, L, A) => { const v = hd31(i), k = v ? v[1] : 1; q.drawImage(v ? v[0] : SUP.img[i], x * k, y * k, w * k, h * k, X, Y, L, A); };

// ---------- si carica una volta sola, quando serve ----------
let attesaS = null;
export const statoS = { t: 0, tot: 0, err: '' };
const scriptS = u => new Promise((ok, no) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
// Il browser butta via i fogli aperti e poi li riapre nel bel mezzo del gioco (uno scatto da 150 ms, sul telefono di più). Così restano aperti; sui telefoni con poca memoria si fa come prima (0.1.24).
const tieni24 = async i => { if (navigator.deviceMemory < 3 || !window.createImageBitmap) return i; try { return await createImageBitmap(i); } catch (e) { return i; } };
export function caricaSuper() {
  if (SUP) return Promise.resolve(true); if (attesaS) return attesaS; statoS.err = '';
  attesaS = (async () => {
    if (!window.DCW_SUPER) { try { await scriptS('super-grafica.js'); } catch (e) { await scriptS('museo/super-grafica.js'); } }
    const P = window.DCW_SUPER; statoS.tot = P.img.length; statoS.t = 0; const img = await Promise.all(P.img.map((s, i9) => i9 >= (P.pigri || 999) ? (statoS.t++, s) : new Promise((ok, no) => { const i = new Image(); i.onload = () => { statoS.t++; (i.decode ? i.decode() : Promise.resolve()).then(() => tieni24(i), () => i).then(ok); }; i.onerror = no; i.src = s; })));
    mettiSuper({ f: P.f, img, hd: P.hd || {} }); P.img = null; naso9(); return true;
  })().catch(() => { attesaS = null; statoS.err = 'NON TROVO I DISEGNI DELLA SUPER GRAFICA'; return false; });
  return attesaS;
}
// Prima dei disegni si resta a 16 bit; quando sono pronti si passa di qua senza ricominciare niente.
export async function accendiSuper(poi) { const ok = await caricaSuper(); if (!ok) { if (save.grafica === 32) { save.grafica = 16; storeSave(); } avvisi.push({ sopra: 'SUPER GRAFICA', n: 'DISEGNI NON TROVATI', i: 'icone/ingranaggio', t: 0 }); } mettiZ(); setAtlas(atlas); if (app.fit) app.fit(); if (poi) poi(ok); return ok; }

// ---------- pennelli morbidi, preparati una volta ----------
const PEN = {}; svuota.push(() => { for (const k in PEN) delete PEN[k]; });
function tondoS(col) { if (PEN[col]) return PEN[col]; const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'), G = q.createRadialGradient(64, 64, 0, 64, 64, 64); G.addColorStop(0, col + 'ff'); G.addColorStop(.35, col + '90'); G.addColorStop(.7, col + '28'); G.addColorStop(1, col + '00'); q.fillStyle = G; q.fillRect(0, 0, 128, 128); return (PEN[col] = c); }
export function alone(x, y, r, col, a = 1, piu = true) { if (cartone()) { alone30(x, y, r, col, a); return; } g.save(); g.globalAlpha = a; if (piu) g.globalCompositeOperation = 'lighter'; g.drawImage(tondoS(col), x - r, y - r, r * 2, r * 2); g.restore(); }
export function ombraS(x, y, w, a = .5) { if (cartone()) { ombra30(x, y, w, a); return; } g.save(); g.globalAlpha = a; g.drawImage(tondoS('#000008'), x - w * .75, y - w * .16, w * 1.5, w * .32); g.restore(); }

// Uno sbuffo di nuvola: bianco sopra, azzurrino sotto, bordo morbido.
function sbuffo(x, y, r, a) { let c = PEN.sbuffo; if (!c) { c = PEN.sbuffo = document.createElement('canvas'); c.width = c.height = 96; const q = c.getContext('2d'), G = q.createRadialGradient(42, 34, 4, 48, 48, 47); G.addColorStop(0, '#ffffff'); G.addColorStop(.5, 'rgba(250,253,255,.98)'); G.addColorStop(.78, 'rgba(222,238,251,.85)'); G.addColorStop(.92, 'rgba(196,222,244,.35)'); G.addColorStop(1, 'rgba(180,212,240,0)'); q.fillStyle = G; q.beginPath(); q.arc(48, 48, 47, 0, 7); q.fill(); } const al = g.globalAlpha; g.globalAlpha = al * a; g.drawImage(c, x - r, y - r, r * 2, r * 2); g.globalAlpha = al; }
// ---------- terreno: faccia di sopra, muro che si scurisce scendendo, bordi arrotondati dalla luce ----------
// Dove il terreno finisce (0.1.31): spigoli tondi, fianchi che seguono il materiale, luce da una parte e ombra dall'altra. I pezzi interni restano quelli di sempre.
function terraTonda31(wd, B, M, tx, ty, X, Y, su, k) {
  const d = wd.def, A = (x, y) => wd.at(x, y) === '#', L = { s: tx > 0 && !pieno31(wd, tx - 1, ty), d: tx < wd.w - 1 && !pieno31(wd, tx + 1, ty), su: su && !pieno31(wd, tx, ty - 1), giu: ty < wd.h - 1 && !pieno31(wd, tx, ty + 1) }; let n = 0; while (n < 2 && A(tx, ty - 1 - n)) n++; const nube = d.biome === 'paradiso', lembi = () => { if (su || nube || ty < 1) return; for (const s of [-1, 1]) if (A(tx + s, ty) && !A(tx + s, ty - 1)) lembo31(d.biome, k, s, 3, hd31(B[0]) ? 'S' : 's', X, Y, (q, x) => foglio31(q, B[0], B[1] + k * 64 + .5, B[2], 63, 76, x, -3, 16, 19)); }, notte = () => buio31(wd, tx, ty, X, Y, nube ? [70, 120, 190] : [4, 0, 16], nube ? .034 : .075, .46);
  // Le nuvole sono fatte di sbuffi: coprono le giunte, i fianchi e gli spigoli.
  if (nube) { g.save(); g.translate(X, Y); sotto31(g, B, M, k, ty, su, 2, nube, 0); g.restore(); notte(); nuvola31(L, tx, ty, X, Y, su, n, wd); return true; }
  if (!L.s && !L.d && !L.giu) { const q = g; q.save(); q.translate(X, Y); sotto31(q, B, M, k, ty, su, n, nube, 0); q.restore(); notte(); lembi(); return true; }
  const c = bordo31(d.biome, k, ty, L, su ? 3 : 0, (hd31(M[0]) && hd31(B[0]) ? 'S' : 's') + n, q => {
    sotto31(q, B, M, k, ty, su, n, nube, 1);
  }, (q, o) => {
    // La luce viene da sinistra: filo chiaro di qua, ombra che gira di là e sotto; un contorno scuro sottile come quello dei personaggi.
    const T = (P, col, w, dx, dy) => { q.save(); q.globalCompositeOperation = 'source-atop'; q.strokeStyle = col; q.lineWidth = w; q.lineJoin = q.lineCap = 'round'; q.translate(dx, dy); if (P === 'giu') o.giu(); else tratto31(q, P); q.stroke(); q.restore(); };
    if (o.D) { for (const [w, a] of [[9, .07], [6, .09], [3.4, .13]]) T(o.D, nube ? `rgba(70,116,186,${a})` : `rgba(4,0,18,${a * 1.5})`, w, 0, 0); } if (L.giu) for (const [w, a] of [[7, .09], [4, .13]]) T('giu', nube ? `rgba(70,116,186,${a})` : `rgba(4,0,18,${a * 1.5})`, w, 0, 0);
    if (o.S) { T(o.S, nube ? 'rgba(255,255,255,.5)' : 'rgba(255,240,208,.16)', 4, 0, 0); T(o.S, nube ? 'rgba(255,255,255,.7)' : 'rgba(255,240,208,.34)', 1.7, .2, 0); }
    const orlo = nube ? 'rgba(92,136,196,.55)' : 'rgba(18,6,20,.8)'; for (const P of [o.S, o.D, L.giu ? 'giu' : null]) if (P) T(P, orlo, 1.1, 0, 0);
  }); timbra31(c, X, Y); notte(); lembi(); return true;
}
function nuvola31(L, tx, ty, X, Y, su, n, wd) {
  const A = (x, y) => wd.at(x, y) === '#', s = (x, y, r, i, a = .95) => { const q = ((ty * 5 + tx * 3 + i * 7) % 5 + 5) % 5; sbuffo(X + x + (q - 2) * .4, Y + y, r + q * .7, a); };
  if (!su) { if (n === 1) for (let i = 0; i < 3; i++) s(1 + i * 7, 0, 7, i, .7); else s(4 + (tx * 7 + ty * 5) % 9, 1, 8, 1, .32); }
  if (!su) for (const d of [-1, 1]) if (A(tx + d, ty) && !A(tx + d, ty - 1)) { s(d < 0 ? 1 : 15, 1, 6.5, 2); s(d < 0 ? 4 : 12, 5, 5, 3, .8); }
  if (L.s) { s(2.5, su ? 7 : 4, 6, 0); s(2, 12, 6.4, 1); if (su) s(5.5, 4.2, 5.4, 2); } if (L.d) { s(13.5, su ? 7 : 4, 6, 3); s(14, 12, 6.4, 4); if (su) s(10.5, 4.2, 5.4, 5); } if (L.giu) { s(4, 12.5, 6, 6); s(12, 12.5, 6, 7); }
}
// La pittura di una mattonella, con quelle accanto quando serve a un pezzo di bordo.
function sotto31(q, B, M, k, ty, su, n, nube, vicine) {
  for (const j of vicine ? [-1, 1, 0] : [0]) { const kk = ((k + j) % 5 + 5) % 5, w = vicine ? 16.1 : 16; if (su) foglio31(q, B[0], B[1] + kk * 64 + .5, B[2], 63, 76, j * 16, -3, w, w + 3); else foglio31(q, M[0], M[1] + kk * 64 + .5, M[2] + (((ty % 3) + 3) % 3) * 64 + .5, 63, 63, j * 16, 0, w, w); }
  if (!nube && (su || n === 1)) { const a = su ? 9 : 0, b = su ? 16 : 8, G = q.createLinearGradient(0, a, 0, b); G.addColorStop(su ? 0 : 1, 'rgba(0,0,10,0)'); G.addColorStop(su ? 1 : 0, 'rgba(0,0,10,.3)'); q.fillStyle = G; q.fillRect(vicine ? -8 : 0, a, vicine ? 32 : 16, b - a); }
}
export function terraS(wd, c, tx, ty, X, Y) {
  if (cartone()) return terra30(wd, tx, ty, X, Y);
  const d = wd.def, B = SUP.f['_cima_' + d.biome], M = SUP.f['_muro_' + d.biome]; if (!B || !M) return false; const su = ty > 0 && wd.at(tx, ty - 1) !== '#', k = ((tx % 5) + 5) % 5;
  if (!secchi31()) { const r = terraTonda31(wd, B, M, tx, ty, X, Y, su, k); if (r) return true; }
  if (su) foglio31(g, B[0], B[1] + k * 64 + .5, B[2], 63, 76, X, Y - 3, 16, 19); else foglio31(g, M[0], M[1] + k * 64 + .5, M[2] + (((ty % 3) + 3) % 3) * 64 + .5, 63, 63, X, Y, 16, 16);
  const nube = d.biome === 'paradiso'; if (!su && nube) { let n = 0; while (n < 6 && wd.at(tx, ty - 1 - n) === '#') n++; if (n > 1) { g.fillStyle = `rgba(70,120,190,${(n - 1) * .028})`; g.fillRect(X, Y, 16, 16); } if (n === 1) for (let i = 0; i < 2; i++) { const q = (tx * 7 + i * 13) % 5; sbuffo(X + 3 + i * 9 + q, Y + 1 + (tx * 3 + i * 7) % 4, 7 + q, .6); } } else if (!su) { let n = 0; while (n < 6 && wd.at(tx, ty - 1 - n) === '#') n++; const v = .07; if (n === 1) { g.fillStyle = 'rgba(0,0,10,.3)'; g.fillRect(X, Y, 16, 1); g.fillStyle = 'rgba(0,0,10,.18)'; g.fillRect(X, Y + 1, 16, 2); g.fillStyle = 'rgba(0,0,10,.08)'; g.fillRect(X, Y + 3, 16, 2); } if (n > 1) { g.fillStyle = `rgba(4,0,16,${(n - 1) * v})`; g.fillRect(X, Y, 16, 16); } }
  // In Paradiso il terreno è una nuvola: i bordi sono sbuffi, non pareti.
  if (nube) { const so = tx > 0 && wd.at(tx - 1, ty) !== '#', sd = tx < wd.w - 1 && wd.at(tx + 1, ty) !== '#', sg = ty < wd.h - 1 && wd.at(tx, ty + 1) !== '#'; const sb = (x, y, i) => { const q = (ty * 5 + tx * 3 + i * 7) % 5; sbuffo(x, y, 6 + q * 1.1, .95); }; if (so) for (let i = 0; i < 2; i++) sb(X + 2.5 + (ty + i) % 3, Y + 5 + i * 8, i); if (sd) for (let i = 0; i < 2; i++) sb(X + 13.5 - (ty + i) % 3, Y + 5 + i * 8, i + 2); if (sg) for (let i = 0; i < 2; i++) sb(X + 4 + i * 8, Y + 13, i + 4); return true; }
  const e = su ? 1 : 0; if (tx > 0 && wd.at(tx - 1, ty) !== '#') { g.fillStyle = 'rgba(255,240,210,.3)'; g.fillRect(X, Y + e, .5, 16 - e); g.fillStyle = 'rgba(255,240,210,.12)'; g.fillRect(X + .5, Y + e, 1, 16 - e); }
  if (tx < wd.w - 1 && wd.at(tx + 1, ty) !== '#') { g.fillStyle = 'rgba(0,0,12,.5)'; g.fillRect(X + 15.25, Y + e, .75, 16 - e); g.fillStyle = 'rgba(0,0,12,.24)'; g.fillRect(X + 13.5, Y + e, 1.75, 16 - e); g.fillStyle = 'rgba(0,0,12,.1)'; g.fillRect(X + 11, Y + e, 2.5, 16 - e); }
  if (ty < wd.h - 1 && wd.at(tx, ty + 1) !== '#') { g.fillStyle = 'rgba(0,0,12,.55)'; g.fillRect(X, Y + 15.25, 16, .75); g.fillStyle = 'rgba(0,0,12,.26)'; g.fillRect(X, Y + 13, 16, 2.25); }
  return true;
}
// Ombra che i blocchi e le passerelle gettano sullo sfondo: dà distanza.
export function ombreMuri(wd, x0, y0, cx, cy) {
  g.fillStyle = cartone() ? 'rgba(20,6,20,.2)' : 'rgba(0,0,14,.2)'; const T = save.spigoli31, M = (a, b) => a >= 0 && a < wd.w && wd.at(a, b) === '#';
  for (let ty = y0; ty <= y0 + 12; ty++) for (let tx = x0 - 1; tx <= x0 + 21; tx++) {
    if (tx < 0 || tx >= wd.w || wd.at(tx, ty) !== '#') continue; const d = M(tx + 1, ty), b = M(tx, ty + 1); if (d && b) continue; const X = tx * TILE - cx + 4, Y = ty * TILE - cy + 3;
    // Dove il muro è tondo anche la sua ombra è tonda.
    if (T || !g.roundRect) g.fillRect(X, Y, 16, 16); else { g.beginPath(); g.roundRect(X, Y, 16, 16, [0, !d && !M(tx, ty - 1) ? 6 : 0, !d && !b ? 6 : 0, !b && !M(tx - 1, ty) ? 6 : 0]); g.fill(); }
  }
}

// Oggetti che nelle altre grafiche sono disegnati a mano dal codice: qui hanno il loro disegno, stirato nel riquadro chiesto.
// Se il foglio è ancora chiuso (si apre quando serve) per un attimo si usa il disegno del 2.5D.
export function cosaM(k) { const m = SUP.f[k]; if (!m) return null; if (prontaS(m)) return m; const p = Object.getPrototypeOf(SUP.f)[k]; return p && prontaS(p) ? p : null; }
export function cosaS(n, x, y, w, h, a = 1) { const m = SUP && save.grafica === 32 && cosaM('cosa/' + n); if (!m) return false; if (a < 1) { g.save(); g.globalAlpha *= a; } const p = cartone() && m.c30 && pezzo30('cosa/' + n); if (p) { if (m.c30 && m[10]) { const sx = w / m[10], sy = h / m[11]; x -= m[8] * sx; y -= m[9] * sy; w = m[3] * sx; h = m[4] * sy; } g.drawImage(p[0], p[1], p[2], p[3], p[4], x, y, w, h); } else foglio31(g, m[0], m[1], m[2], m[3], m[4], x, y, w, h); if (a < 1) g.restore(); return true; }
// I colpi disegnati a rettangoli: al loro posto l'oggetto vero, girato come vola.
const girato = (n, x, y, w, h, a, sx = 1) => { if (!SUP.f['cosa/' + n]) return false; g.save(); g.translate(x, y); if (a) g.rotate(a); if (sx < 0) g.scale(-1, 1); cosaS(n, -w / 2, -h / 2, w, h); g.restore(); return true; };
const COLPI = {
  chiave: (s, X, Y, t) => girato('chiavona', X + 11, Y + 4, 30, 14, t * .2 * (s.vx < 0 ? -1 : 1)), coda: (s, X, Y, t) => { const m = cosaM('cosa/coda'); if (!m) return false; for (let i = 0; i < 15; i++) { const w = m[3] / 15, k = s.vx < 0 ? i : 14 - i, dy = Math.sin(t * .3 + i * .5) * 1.8; g.save(); g.translate(X - 6 + i * 4.4 + 2.2, 0); if (s.vx > 0) g.scale(-1, 1); foglio31(g, m[0], m[1] + k * w, m[2], w, m[4], -2.3, Y - 5 + dy, 4.7, 18); g.restore(); } return true; },
  foglio: (s, X, Y, t) => girato('modulo', X + 5, Y + 4, 13, 12, Math.sin(t * .15) * .7), bava: (s, X, Y, t) => girato('bava', X + 3.5, Y + 3.5, 10, 10, t * .1), monetona: (s, X, Y, t) => { const m = cosaM('icone/fiorino'); if (!m) return false; g.save(); g.translate(X + 13, Y + 13); g.rotate(t * .12 * (s.vx < 0 ? -1 : 1)); foglio31(g, m[0], m[1], m[2], m[3], m[4], -14, -14, 28, 28); g.restore(); return true; },
  pungolo: (s, X, Y) => girato('pungolo', X + 7, Y + 3.5, 20, 9, 0, s.vx > 0 ? -1 : 1), sasso: (s, X, Y, t) => girato('masso', X + 6.5, Y + 6, 17, 16, t * .06), caffe: (s, X, Y, t) => girato('caffe', X + 4, Y + 4, 11, 11, t * .1), cialda: (s, X, Y, t) => girato('cialda', X + 4.5, Y + 4.5, 12, 12, t * .15), stalattite: (s, X, Y) => girato('stalattite', X + 4, Y + 8, 12, 21, 0),
  pugno: (s, X, Y) => cosaS('pugno', X - 6, Y - 78, 40, 114), fiocco: (s, X, Y, t) => girato('fiamma', X + 3.5, Y + 4, 11, 13, Math.sin(t * .2) * .3), tasto: (s, X, Y) => { if (!girato('tasto', X + 4, Y + 3.5, 13, 13, 0)) return false; text(s.ch, X, Y, 'k'); return true; }
};
export const colpoS = (s, X, Y, t) => { const f = COLPI[s.kind]; return f ? f(s, X, Y, t) : false; };
export function buioS(x, y, r, q) { const G = q.createRadialGradient(x, y, r * .5, x, y, r * 1.18); G.addColorStop(0, 'rgba(0,0,0,1)'); G.addColorStop(.45, 'rgba(0,0,0,.82)'); G.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = G; q.fillRect(x - r * 1.2, y - r * 1.2, r * 2.4, r * 2.4); }
// Volume per i pezzi disegnati a tinta unita (nastri, blocchi a tempo, porte): luce sopra, ombra sotto.
export function volumeS(L) { let c = PEN.volume; if (!c) { c = PEN.volume = document.createElement('canvas'); c.width = 4; c.height = 64; const q = c.getContext('2d'), G = q.createLinearGradient(0, 0, 0, 64); G.addColorStop(0, 'rgba(255,255,255,.5)'); G.addColorStop(.2, 'rgba(255,255,255,.1)'); G.addColorStop(.5, 'rgba(0,0,10,0)'); G.addColorStop(1, 'rgba(0,0,10,.5)'); q.fillStyle = G; q.fillRect(0, 0, 4, 64); } for (const [x, y, w, h] of L) g.drawImage(c, x, y, w, h); }

// ---------- primo piano: sagome fuori fuoco che passano davanti ----------
const DAVANTI = { selva: ['scena/albero', 'scena/funghi', 'scena/cespuglio'], acheronte: ['scena/lapide', 'scena/lampione'], limbo: ['scena/candelabro', 'scena/colonna'], lussuria: ['scena/lampionecuore', 'scena/rose9'], gola: ['scena/funghi', 'scena/bidone'], avarizia: ['scena/oro', 'scena/valigie'], dite: ['scena/braciere', 'scena/teschi'], malebolge: ['scena/tronco', 'scena/teschi'], cocito: ['scena/pupazzo', 'scena/lapide'], paradiso: ['scena/colonna', 'scena/arpa'], tetti: ['scena/lampione', 'scena/comignolo'], sabbia: ['scena/ombrellone'], posta: ['scena/valigie', 'scena/telefono'], amore: ['scena/lampionecuore', 'scena/rose9'], cucina: ['scena/pentola', 'scena/bidone'], miniera: ['scena/oro', 'scena/lanterna9'], mercato: ['scena/bancarella', 'scena/cesta'], giostra: ['scena/palloncini', 'scena/lampione'], pista: ['scena/pupazzo'], silenzio: ['scena/colonna', 'scena/busto'], teatro: ['scena/riflettore', 'scena/sedia9'], biblioteca: ['scena/libreria', 'scena/candelabro'] };
function sfocata(n) {
  const k = 'sf' + n; if (PEN[k]) return PEN[k]; if (cartone()) return (PEN[k] = nera30(n)); const q = fonte(n), [w, h] = frameSize(n), P = 10, a = document.createElement('canvas'), b = document.createElement('canvas'), c = document.createElement('canvas'); a.width = w + P * 2; a.height = h + P * 2; const x = a.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(q[0], q[1], q[2], w * q[3], h * q[3], P, P, w, h); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(6,2,18,.66)'; x.fillRect(0, 0, a.width, a.height);
  // Sfocatura senza filtri (non tutti i telefoni li hanno): tante copie leggere, appena spostate.
  b.width = a.width; b.height = a.height; const y = b.getContext('2d'); let n9 = 0; for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) { const an = i * .785 + r * .4; y.globalAlpha = 1 / ++n9; y.drawImage(a, Math.cos(an) * (r + .4) * .9, Math.sin(an) * (r + .4) * .9); }
  c.width = a.width * 4; c.height = a.height * 4; const z = c.getContext('2d'); z.imageSmoothingEnabled = true; z.imageSmoothingQuality = 'high'; z.drawImage(b, 0, 0, c.width, c.height); c.p = P; return (PEN[k] = c);
}
// Nella Rubber hose e in palestra niente sagome davanti: diventavano una macchia nera sul terreno (0.1.31).
export function primoPianoS(gm, cx) {
  if (leggera || cartone() || gm.def.palestra || save.nodavanti || gm.boss || gm.def.stanza || gm.def.penna || gm.win) return; const L = (DAVANTI[gm.def.biome] || []).filter(hasFrame); if (!L.length) return; const o = cx * 1.5, passo = 620; for (let i = Math.floor(o / passo) - 1; i <= Math.floor((o + W) / passo) + 1; i++) { if (i < 1) continue; const n = L[((i * 7) % L.length + L.length) % L.length], q = sfocata(n), [w, h] = frameSize(n), z = Math.min(3.2, 128 / h), X = i * passo + ((i * 137) % 160) - o, w1 = q.width / 4 * z, h1 = q.height / 4 * z; if (X < -w1 || X > W + w1) continue; g.save(); g.globalAlpha = .96; g.translate(X, H + h1 - Math.min(h1 * .5, 32)); if (i & 1) g.scale(-1, 1); g.drawImage(q, -w1 / 2, -h1, w1, h1); g.restore(); }
}

// ---------- luce: aloni delle cose accese, polvere, angoli scuri ----------
const ACCESE = { 'scena/braciere': ['#ff8030', 46, -20], 'scena/fuoco': ['#ff7020', 40, -14], 'scena/lampione': ['#ffd070', 48, -38], 'scena/lampionecuore': ['#ff5080', 44, -40], 'scena/candelabro': ['#ffc060', 42, -34], 'scena/lanterna9': ['#ffc860', 40, -14], 'scena/jukebox': ['#ff60c0', 40, -20], 'scena/portale0': ['#b060ff', 52, -28], 'scena/distributore': ['#ff5030', 32, -20], 'scena/negozio': ['#ffc060', 44, -16], 'scena/riflettore': ['#fff0b0', 44, -20], 'scena/teschi': ['#ffb040', 34, -30], 'scena/palo': ['#ffc860', 36, -26] };
export function luceS(gm, cx, cy) {
  const t = gm.t, wd = gm.wd, p = gm.p; for (const e of wd.ents) { const n = e.f || (e.s && e.s.c && e.fr) || ''; const q = ACCESE[n] || (typeof n === 'string' && n.startsWith('scena/portale') ? ACCESE['scena/portale0'] : null); if (!q || e.gone) continue; const X = (e.s ? e.s.x : e.x) - cx, Y = (e.s ? e.s.y : e.y) - cy + q[2]; if (X < -60 || X > W + 60) continue; alone(X, Y, q[1] + Math.sin(t * .13 + X) * 3, q[0], .42 + Math.sin(t * .31 + X * .7) * .05); }
  for (const s of wd.shots) if (s.kind === 'fuoco' || s.kind === 'fiamma') alone(s.x + s.w / 2 - cx, s.y + s.h / 2 - cy, 34, '#ff7a20', .4); else if (s.from === 'p' && (s.kind === 'aureola' || s.kind === 'onda' || s.kind === 'parola' || s.kind === 'fascio')) alone(s.x + s.w / 2 - cx, s.y + s.h / 2 - cy, 20, '#ffe070', .38);
  if (p.who === 'virgilio' || p.partner === 'virgilio') { const q = p.who === 'virgilio' ? p : p.trail && p.trail[0]; if (q) alone((q.cx === undefined ? q.x : q.cx + p.face * 7) - cx, (q.feet === undefined ? q.y : q.feet) - 14 - cy, 40 + Math.sin(t * .2) * 2, '#ffb848', .22); }
}
export function veloS() { if (leggera || cartone()) return; const k = 'veloS'; let c = PEN[k]; if (!c) { c = PEN[k] = document.createElement('canvas'); c.width = 320; c.height = 180; const q = c.getContext('2d'); let G = q.createRadialGradient(160, 92, 70, 160, 92, 205); G.addColorStop(0, 'rgba(0,0,10,0)'); G.addColorStop(.62, 'rgba(0,0,12,.1)'); G.addColorStop(1, 'rgba(0,0,16,.52)'); q.fillStyle = G; q.fillRect(0, 0, 320, 180); G = q.createLinearGradient(0, 0, 0, 60); G.addColorStop(0, 'rgba(0,0,16,.2)'); G.addColorStop(1, 'rgba(0,0,16,0)'); q.fillStyle = G; q.fillRect(0, 0, 320, 60); } g.drawImage(c, 0, 0, W, H); }
// Ombra a terra sotto a chi si muove: morbida, più piccola quando salta.
export function ombreS(gm, cx, cy) {
  const wd = gm.wd, sotto = (x, y) => { const tx = Math.floor(x / TILE); for (let ty = Math.floor((y - 2) / TILE); ty < Math.floor(y / TILE) + 6 && ty < wd.h; ty++) if (wd.isSolid(tx, ty) || wd.at(tx, ty) === '=') return ty * TILE; return null; };
  const una = (x, y, w) => { if (x - cx < -40 || x - cx > W + 40) return; const s = sotto(x, y); if (s === null) return; const h = s - y; if (h > 90 || h < -6) return; ombraS(x - cx, s - cy + .6, w * (1 - h / 150), .62 * (1 - h / 100)); };
  for (const e of wd.ents) { if (e.gone) continue; if (e.enemy) una(e.x + e.w / 2, e.y + e.h, Math.max(18, e.w * 1.5)); else if (e.deco && e.f && hasFrame(e.f)) una(e.x, e.y, Math.min(70, frameSize(e.f)[0] * .95)); else if (e.k || e.trig || e.s) { const q = e.s || e; if (q.y) una(q.x, q.y, 22); } }
  const p = gm.p; una(p.cx, p.feet, 22); if (p.partner && p.trail && p.trail[0] && !p.resta) una(p.trail[0].x, p.trail[0].y, 20); if (p.resta) una(p.resta.x, p.resta.y, 20); if (gm.boss) for (const b of gm.boss.parti || [gm.boss]) if (b && b.w > 4 && !b.gone) una(b.x + b.w / 2, b.y + b.h, b.w * 1.4);
}
// ---------- acqua e lava: onde vere, trasparenza, riflessi, bagliore ----------
const FONDI = { '#0a3a9c': [18, 92, 190], '#4c2404': [150, 84, 26], '#801000': [255, 96, 20], '#0c2c38': [28, 104, 112], '#1c5890': [74, 160, 216] };
export function acquaS(wd, C, onda, su, cx, cy, davanti) {
  const t = wd.t, lava = !!wd.def.lava, v = lava ? .6 : 1, y0 = Math.floor(cy / TILE), x0 = Math.floor(cx / TILE), R = FONDI[C[0]] || [18, 92, 190], rgba = (k, a) => `rgba(${R.map(z => Math.min(255, Math.round(z * k))).join()},${a})`;
  for (let ty = y0; ty <= y0 + 12 && ty < wd.h; ty++) for (let tx = Math.max(0, x0); tx <= x0 + 21 && tx < wd.w; tx++) {
    if (wd.at(tx, ty) !== 'w' || wd.at(tx, ty - 1) === 'w') continue; let e = tx; while (e + 1 < wd.w && e < x0 + 22 && wd.at(e + 1, ty) === 'w' && wd.at(e + 1, ty - 1) !== 'w') e++; let giu = ty; while (giu + 1 < wd.h && wd.at(tx, giu + 1) === 'w') giu++;
    const X0 = tx * TILE - cx, X1 = (e + 1) * TILE - cx, Y = ty * TILE - cy - su, B = (giu + 1) * TILE - cy, riva = (o, k) => { g.beginPath(); g.moveTo(X0, B); for (let x = X0; x <= X1; x += 3) g.lineTo(x, Y + o + onda(x + cx + k, t, v)); g.lineTo(X1, Y + o + onda(X1 + cx + k, t, v)); g.lineTo(X1, B); g.closePath(); };
    if (davanti) { riva(1.5, 0); const G = g.createLinearGradient(0, Y, 0, Y + 26); G.addColorStop(0, rgba(1.5, lava ? .7 : .42)); G.addColorStop(1, rgba(.8, lava ? .92 : .62)); g.fillStyle = G; g.fill(); }
    else {
      riva(-2, 40); g.fillStyle = rgba(.62, .9); g.fill(); riva(0, 0); const G = g.createLinearGradient(0, Y, 0, B); G.addColorStop(0, rgba(1.25, .96)); G.addColorStop(.35, rgba(.8, 1)); G.addColorStop(1, rgba(.3, 1)); g.fillStyle = G; g.fill();
      if (lava) { g.save(); g.globalCompositeOperation = 'lighter'; for (let x = X0; x < X1; x += 26) alone(x + 13 + Math.sin(t * .02 + x) * 6, Y + 5, 26, '#ff7a18', .34 + Math.sin(t * .06 + x) * .08); g.restore(); }
      g.save(); riva(0, 0); g.clip(); for (let i = 0; i < (X1 - X0) / 22; i++) { const q = ((i * 97 + tx * 31) % 53), x = X0 + ((i * 22 + q + t * .22 * v) % (X1 - X0)), y = Y + 8 + ((i * 41 + q) % Math.max(8, B - Y - 12)); g.globalAlpha = .1 + .1 * Math.sin(t * .05 + i * 2); g.fillStyle = lava ? '#ffe070' : '#ffffff'; g.beginPath(); g.ellipse(x, y, 7, .7, 0, 0, 7); g.fill(); } g.restore();
    }
    g.lineWidth = .9; g.strokeStyle = lava ? 'rgba(255,236,150,.95)' : 'rgba(255,255,255,.85)'; g.beginPath(); for (let x = X0; x <= X1; x += 3) { const y = Y + (davanti ? 1.5 : 0) + onda(x + cx, t, v); if (x === X0) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke(); tx = e;
  }
}
