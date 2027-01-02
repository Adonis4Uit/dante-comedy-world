// Cartone anni '30 (0.1.30): la quarta grafica. Il motore è quello della 2.5D, ma i disegni sono d'inchiostro, tutto balla a tempo e sopra passa la pellicola.
// Chi ha il disegno nuovo usa quello (museo/cartone.js); chi non ce l'ha viene inchiostrato qui, partendo dal disegno 2.5D.
import { g, W, H, TILE, save, storeSave, SUP, mettiSuper, mettiCart30, mettiInchiostro, mettiVivo30, mettiOcchi30, text, textC, spr, wrap, clamp, cartone, fonte, frameSize, hasFrame, FRAMES, mettiZ, setAtlas, atlas, leggera, svuota, rnd } from './core.js';
import { app } from './scenes.js';
import { tempo, grammofono30, mettiBuffi30 } from './audio.js';
import { caricaSuper } from './supera.js';
import { avvisi } from './quadri.js';
import { bordo31, timbra31, tratto31, secchi31, pieno31, buio31, lembo31 } from './bordi31.js';

export const INK30 = '#1a1018';
// ---------- il pacchetto dei disegni ----------
let SUP30 = null, SUP00 = null, attesa30 = null;
const script30 = u => new Promise((ok, no) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
const apre30 = async i => { if (navigator.deviceMemory < 3 || !window.createImageBitmap) return i; try { return await createImageBitmap(i); } catch (e) { return i; } };
export const pronto30 = () => !!SUP30;
export function caricaCartone() {
  if (SUP30) return Promise.resolve(true); if (attesa30) return attesa30;
  attesa30 = (async () => {
    if (!await caricaSuper()) throw 0; if (!window.DCW_CARTONE) { try { await script30('cartone.js'); } catch (e) { await script30('museo/cartone.js'); } if (window.DCW_CARTONE.altro) await script30(window.DCW_CARTONE.altro); }
    const P = window.DCW_CARTONE, img = await Promise.all(P.img.map((s, i9) => i9 >= (P.pigri || 999) ? s : new Promise((ok, no) => { const i = new Image(); i.onload = () => (i.decode ? i.decode() : Promise.resolve()).then(() => apre30(i), () => i).then(ok); i.onerror = no; i.src = s; })));
    SUP00 = SUP; if (!SUP00.apre) SUP00.apre = {}; const n0 = SUP00.img.length; SUP00.img.push(...img); const f = Object.create(SUP00.f); for (const k in P.f) { const v = P.f[k].slice(); v[0] += n0; v.c30 = 1; f[k] = v; }
    const hd = { ...SUP00.hd }; for (const k in P.hd || {}) hd[+k + n0] = P.hd[k]; SUP30 = { f, img: SUP00.img, apre: SUP00.apre, base: SUP00, hd }; P.img = null; return true;
  })().catch(() => { attesa30 = null; return false; });
  return attesa30;
}
// Accende o spegne i disegni del cartone. Si chiama ogni volta che cambia la grafica.
export function accendi30(si, zitto) { const v = !!(si && SUP30); mettiCart30(v); if (SUP30) mettiSuper(v ? SUP30 : SUP00); if (!zitto) suono30(); }
export const suono30 = () => grammofono30(cartone() && !save.nogrammo30);
export const vuole30 = () => save.grafica === 32 && !!save.cart30;
export function sincrono30(poi) { if (!vuole30()) { accendi30(false); return true; } if (SUP30) { accendi30(true); return true; } accendi30(false); caricaCartone().then(ok => { if (!ok) { save.cart30 = 0; storeSave(); avvisi.push({ sopra: 'CARTONE', n: 'DISEGNI NON TROVATI', i: 'icone/ingranaggio', t: 0 }); } if (poi) poi(ok); }); return false; }
// Quale grafica è accesa, col numero che si vede nei menu: 8, 16, 32 o 30.
export const graficaOra = () => save.grafica === 32 ? (save.cart30 ? 30 : 32) : save.grafica === 8 ? 8 : 16;
export function segnaGrafica(v) { save.cart30 = v === 30 ? 1 : 0; save.grafica = v === 30 ? 32 : v; }

// ---------- l'inchiostratore ----------
// Toglie le sfumature dipinte (tre tinte piatte), ripassa i bordi a china, mette il tratteggio nelle ombre e un contorno nero grosso attorno.
function china30(im, X, Y, w, h, z, pieno) {
  const P = pieno ? 0 : Math.ceil(z * .6) + 1, c = document.createElement('canvas'); c.width = w + P * 2; c.height = h + P * 2; const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(im, X, Y, w, h, P, P, w, h);
  const L = c.width, A = c.height, I = q.getImageData(0, 0, L, A), d = I.data, n = L * A, R = new Float32Array(n), V = new Float32Array(n), B = new Float32Array(n), r = Math.max(1, Math.round(z / 4));
  // Media dei vicini: via la pittura, restano le macchie.
  for (let y = 0; y < A; y++) for (let x = 0; x < L; x++) { let a = 0, b = 0, e = 0, s = 0; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const u = x + i, v = y + j; if (u < 0 || v < 0 || u >= L || v >= A) continue; const p = (v * L + u) * 4, k = d[p + 3]; if (k < 90) continue; a += d[p] * k; b += d[p + 1] * k; e += d[p + 2] * k; s += k; } const m = y * L + x; if (s) { R[m] = a / s; V[m] = b / s; B[m] = e / s; } else R[m] = -1; }
  const o = new Uint8ClampedArray(d.length), passo = z * 1.15, soglia = pieno ? 74 : 92;
  for (let y = 0; y < A; y++) for (let x = 0; x < L; x++) {
    const m = y * L + x, p = m * 4, al = d[p + 3]; if (!al || R[m] < 0) continue; let a = R[m], b = V[m], e = B[m]; const mx = Math.max(a, b, e), mn = Math.min(a, b, e), S = (x1, y1) => { const k = y1 * L + x1; return x1 < 0 || y1 < 0 || x1 >= L || y1 >= A || R[k] < 0 ? m : k; }, s1 = S(x - r, y), s2 = S(x + r, y), s3 = S(x, y - r), s4 = S(x, y + r), D = (i, j) => Math.abs(R[i] - R[j]) + Math.abs(V[i] - V[j]) + Math.abs(B[i] - B[j]), bordo = D(s1, s2) + D(s3, s4);
    const lu = a * .3 + b * .59 + e * .11, vic = ((R[s1] + R[s2] + R[s3] + R[s4]) * .3 + (V[s1] + V[s2] + V[s3] + V[s4]) * .59 + (B[s1] + B[s2] + B[s3] + B[s4]) * .11) / 4;
    let ink = mx < 46 ? 1 : mx < 62 ? (62 - mx) / 16 : 0; if (bordo > soglia && lu <= vic + 5) ink = Math.max(ink, Math.min(1, (bordo - soglia) / 46)); if (pieno) ink *= .72;
    const liv = mx > 196 ? 244 : mx > 128 ? 186 : mx > 84 ? 122 : 74, k = liv / (mx || 1), sat = pieno ? .84 : 1.06; a = (mx - (mx - a) * sat) * k; b = (mx - (mx - b) * sat) * k; e = (mx - (mx - e) * sat) * k;
    if (pieno) { a = a * .8 + 44; b = b * .78 + 34; e = e * .76 + 40; } else if (liv <= 122 && ((x + y) % passo) < passo * .24) { a *= .62; b *= .58; e *= .6; }
    a = a * 1.03 + 3; b = b * .99; e = e * .91 + 4; o[p] = a + (26 - a) * ink; o[p + 1] = b + (16 - b) * ink; o[p + 2] = e + (24 - e) * ink; o[p + 3] = al > 200 ? 255 : al;
  }
  I.data.set(o); q.putImageData(I, 0, 0); if (pieno) return [c, 0];
  // Il contorno: la sagoma nera, spostata tutto attorno, sotto al disegno.
  const s = document.createElement('canvas'); s.width = L; s.height = A; const t = s.getContext('2d'); t.drawImage(c, 0, 0); t.globalCompositeOperation = 'source-in'; t.fillStyle = INK30; t.fillRect(0, 0, L, A);
  const f = document.createElement('canvas'); f.width = L; f.height = A; const u = f.getContext('2d'), R9 = z * .5; for (let i = 0; i < 12; i++) u.drawImage(s, Math.cos(i * .5236) * R9, Math.sin(i * .5236) * R9); u.drawImage(c, 0, 0); return [f, P];
}
const PIENI = /^(sfondi|speciale|copertine|tagli)\//;
mettiInchiostro((k, v) => {
  if (k === 'font' || k.startsWith('tasti')) return v; const m = v[4], z = v[3], f = FRAMES[k], X = m ? m[1] : v[1], Y = m ? m[2] : v[2], w = m ? m[3] : f[2] * z, h = m ? m[4] : f[3] * z, pieno = PIENI.test(k);
  try { const [c, P] = china30(v[0], X, Y, w, h, z, pieno), ml = (m ? m[5] : 0) + P, mt = (m ? m[6] : 0) + P, s = [-1, 0, 0, c.width, c.height, ml, mt, z]; s.c30 = 2; s.oc = apreOcchi30(k, c, P, z); return [c, ml, mt, z, s]; } catch (e) { return v; }
});
// Un pezzo che non è un fotogramma (cosa/…, _cima_…, _muro_…): il disegno del cartone, oppure quello 2.5D inchiostrato.
const SCIOLTI = {}; svuota.push(() => { for (const k in SCIOLTI) delete SCIOLTI[k]; });
export function pezzo30(k) { if (SCIOLTI[k]) return SCIOLTI[k]; const m = SUP.f[k]; if (!m) return null; const im = SUP.img[m[0]]; if (!im || typeof im === 'string') return null; if (m.c30) return (SCIOLTI[k] = [im, m[1], m[2], m[3], m[4]]); const muro = k[0] === '_', [c, P] = china30(im, m[1], m[2], m[3], m[4], 4, muro); return (SCIOLTI[k] = [c, P, P, m[3], m[4]]); }

// ---------- tutto balla a tempo ----------
// Il battito: q conta i quarti, u va da 0 a 1 dentro al quarto. Se la musica tace si balla lo stesso, a memoria.
// Senza musica si conta coi passi del gioco.
export function battito30() { const k = tempo(), t = (k.t || 6) * 4, n = k.passo > 0 ? k.passo : app.t; return { q: Math.floor(n / t), u: n % t / t }; }
const BALLO = [[/^scena\/(luna|albero|alberofinto|cespuglio|funghi|lapide|lampione|cartello|tronco|ragnatela|rose9|palloncini|pupazzo|arpa|busto)/, .05, .05], [/^scena\/(portale|porta|negozio|ponte|scala|binari|parete|finestra)/, 0, 0], [/^scena\/(colonna|panchina|libreria)/, .012, 0], [/^scena\//, .03, .02], [/^nemici\//, .05, 0], [/^(comparse|celebri|gente|ospiti|cart)\//, .035, .015], [/^(dante|bea|virgilio)\/(fermo|aspetta)/, .022, 0], [/^icone\/(rima|pagina|schiacciata|alloro|cuore)$/, 0, 0]], memoB = {};
mettiBuffi30(() => cartone() && !save.nosuoni30);
// Chi è finito sotto a un'incudine resta piatto per un po', e poi si rigonfia (gag30.js).
export const schiaccia30 = { chi: '', n: 0 };
// La posa da cartone di chi guida (mosse33.js): fisarmonica, gambe che partono prima, sospeso sul vuoto.
export const posa33 = { chi: '', f: null, fisa: 0, gambe: 0, sosp: 0, v: 1 };
mettiVivo30(name => {
  if (schiaccia30.n > 0 && name.startsWith(schiaccia30.chi + '/')) { const k = schiaccia30.n > 22 ? 1 : schiaccia30.n / 22 * (1 + Math.sin(schiaccia30.n) * .3); return { m: null, sx: 1 + .6 * k, sy: 1 - .68 * k, sk: 0 }; }
  if (posa33.f && (posa33.fisa > 0 || posa33.gambe > 0 || posa33.sosp > 0)) { const q = posa33.f(name); if (q) return q; }
  let b = memoB[name]; if (b === undefined) { b = BALLO.find(q => q[0].test(name)); b = memoB[name] = b && (b[1] || b[2]) ? b : /^(scena|nemici|comparse|celebri|cart)\//.test(name) ? [0, 0, 0] : 0; } if (!b || save.fermo30) return null;
  const T = battito30(), m = T.q & 1 ? SUP.f[name + '#2'] : null, s = Math.sin(T.u * Math.PI * 2), k = b[1] * s, lato = (T.q & 1 ? 1 : -1) * Math.sin(T.u * Math.PI) * b[2]; if (!k && !lato && !m) return null; return { m: m && m.c30 ? m : null, sx: 1 - k * .7, sy: 1 + k, sk: lato };
});

// ---------- luci, ombre e sagome d'inchiostro ----------
export function alone30(x, y, r, col, a) { g.save(); g.fillStyle = col; g.globalAlpha = Math.min(.3, a * .34); g.beginPath(); g.arc(x, y, r * .62, 0, 7); g.fill(); g.globalAlpha = Math.min(.4, a * .4); g.beginPath(); g.arc(x, y, r * .34, 0, 7); g.fill(); g.restore(); }
export function ombra30(x, y, w, a) { g.save(); g.globalAlpha = Math.min(.8, a * 1.15); g.fillStyle = INK30; g.beginPath(); g.ellipse(x, y, w * .5, Math.max(1.2, w * .075), 0, 0, 7); g.fill(); g.restore(); }
export function nera30(n) { const q = fonte(n), m = q[4], [w, h] = frameSize(n), c = document.createElement('canvas'), P = 10, z = 4; c.width = (w + P * 2) * z; c.height = (h + P * 2) * z; const x = c.getContext('2d'); x.imageSmoothingEnabled = true; if (m) x.drawImage(q[0], m[1], m[2], m[3], m[4], (P - m[5] / q[3]) * z, (P - m[6] / q[3]) * z, m[3] / q[3] * z, m[4] / q[3] * z); else x.drawImage(q[0], q[1], q[2], w * q[3], h * q[3], P * z, P * z, w * z, h * z); x.globalCompositeOperation = 'source-in'; x.fillStyle = INK30; x.fillRect(0, 0, c.width, c.height); c.p = P; return c; }

// ---------- terreno ----------
// Strisce larghe dieci mattonelle: l'erba sta sopra al muro, così la giunta non si vede. Dove non c'è la striscia nuova si inchiostra quella 2.5D.
// Il terreno balla: il bordo respira a tempo, e quando qualcuno atterra parte un'onda.
export const onde30 = [];
const alza30 = (tx, x) => { if (save.fermo30) return 0; let y = Math.sin(battito30().u * 6.283 + tx * .8) * .55; for (const o of onde30) { const d = Math.abs(x - o.x) - o.t * 2.5; y += Math.cos(d * .11) * Math.exp(-d * d / 620) * 4.2 * o.f * (1 - o.t / 46); } return y; };
export function terra30(wd, tx, ty, X, Y) {
  const d = wd.def, S = SUP.f['_terra30_' + d.biome], A = (x, y) => wd.at(x, y) === '#', su = ty > 0 && !A(tx, ty - 1); let n = 0; while (n < 7 && A(tx, ty - 1 - n)) n++;
  const L = { s: tx > 0 && !pieno31(wd, tx - 1, ty), d: tx < wd.w - 1 && !pieno31(wd, tx + 1, ty), su: su && !pieno31(wd, tx, ty - 1), giu: ty < wd.h - 1 && !pieno31(wd, tx, ty + 1) }, bordo = (L.s || L.d || L.giu) && !secchi31(), T30 = S && prontaS(S), B = T30 ? null : pezzo30('_cima_' + d.biome), M = T30 ? null : pezzo30('_muro_' + d.biome); if (!T30 && (!B || !M)) return false;
  const k = ((tx % 10) + 10) % 10, nube = d.biome === 'paradiso', notte = () => buio31(wd, tx, ty, X, Y, nube ? [52, 74, 132] : [34, 10, 34], nube ? .05 : .1, .5);
  // alto = righe del bordo, sopra = quante stanno sopra al piano, file = quante mattonelle è alto il muro. Le gocce lunghe scendono anche sulla mattonella di sotto.
  const im = T30 && SUP.img[S[0]], z = T30 ? S[7] : 4, T = 16 * z, sopra = !T30 ? 3 : S[6] ? S[6] / z : 6, alto = T30 && S[6] ? 38 : 22, file = T30 ? Math.round((S[4] / z - alto) / 16) : 3, a0 = Math.min(alto, sopra + 16), riga = ((ty % file) + file) % file;
  // Una colonna di terreno: la stessa pittura serve alla mattonella intera e ai pezzi di bordo, che sporgono un po' e prendono anche le colonne vicine.
  const pezzo = (q, kk, x, up = 0) => {
    kk = ((kk % 10) + 10) % 10; if (T30) { q.drawImage(im, S[1] + kk * T, S[2] + alto * z + riga * T, T, T, x, 0, 16.1, 16.1); if (su) q.drawImage(im, S[1] + kk * T, S[2], T, a0 * z, x - .1, -sopra - up, 16.2, a0 + up); else if (n === 1 && alto > sopra + 16) q.drawImage(im, S[1] + kk * T, S[2] + (sopra + 16) * z, T, (alto - sopra - 16) * z, x, 0, 16, alto - sopra - 16); }
    else if (su) q.drawImage(B[0], B[1] + kk % 5 * 64, B[2], 64, 76, x, -3, 16, 19); else q.drawImage(M[0], M[1] + kk % 5 * 64, M[2] + ((ty % 3) + 3) % 3 * 64, 64, 64, x, 0, 16, 16);
  };
  const up = su ? alza30(tx, tx * 16 + 8) : 0, lembi = () => { if (su || secchi31() || ty < 1) return; for (const s of [-1, 1]) if (A(tx + s, ty) && !A(tx + s, ty - 1)) lembo31(d.biome, k, s, T30 ? sopra : 3, T30 ? 'c' : 'p', X, Y, (q, x) => { if (T30) q.drawImage(im, S[1] + k * T, S[2], T, a0 * z, x, -sopra, 16, a0); else q.drawImage(B[0], B[1] + k % 5 * 64, B[2], 64, 76, x, -3, 16, 19); }, INK30); };
  if (!bordo) { g.save(); g.translate(X, Y); pezzo(g, k, 0, up); g.restore(); notte(); lembi(); if (!secchi31()) return true; }
  else {
    const c = bordo31(d.biome, k, ty, L, su ? sopra : 0, (T30 ? 'c' : 'p') + (su ? 0 : n === 1 ? 1 : 2), q => {
      // Sotto a tutto una tinta del muro: se il fianco sporge non si vede mai il vuoto.
      for (const j of [-1, 1, 0]) pezzo(q, k + j, j * 16);
      if (d.biome === 'paradiso') { const G = q.createLinearGradient(0, 0, 16, 0); if (L.s) { G.addColorStop(0, 'rgba(120,160,210,.0)'); } if (L.d) { G.addColorStop(.55, 'rgba(96,138,196,0)'); G.addColorStop(1, 'rgba(96,138,196,.28)'); q.fillStyle = G; q.fillRect(0, -sopra, 20, 40); } } else if (L.d) { const G = q.createLinearGradient(9, 0, 17, 0); G.addColorStop(0, 'rgba(34,10,34,0)'); G.addColorStop(1, 'rgba(34,10,34,.26)'); q.fillStyle = G; q.fillRect(8, 0, 12, 20); }
    }, (q, o) => {
      // La china: una riga piena che segue il contorno, più grossa a destra e sotto, come fatta col pennino.
      q.globalCompositeOperation = 'source-atop'; q.strokeStyle = INK30; q.lineJoin = q.lineCap = 'round'; for (const [P, w] of [[o.S, 2.9], [o.D, 3.5]]) if (P) { q.lineWidth = w; tratto31(q, P); q.stroke(); } if (L.giu) { q.lineWidth = 3.5; o.giu(); q.stroke(); }
      // Due trattini d'inchiostro dentro al fianco, ogni tanto.
      const h = (k * 7 + ty * 13) % 5; q.lineWidth = .7; if (o.S && h < 2) { q.beginPath(); q.moveTo(2.6, 7 + h); q.quadraticCurveTo(4.4, 8.6 + h, 3.2, 11 + h); q.stroke(); } if (o.D && h > 2) { q.beginPath(); q.moveTo(13.2, 5 + h); q.quadraticCurveTo(11.6, 6.8 + h, 12.9, 9 + h); q.stroke(); }
    }); timbra31(c, X, Y, up); notte(); lembi(); return true;
  }
  // I bordi di prima, dritti (opzione «SPIGOLI DEL TERRENO: DRITTI»).
  g.fillStyle = INK30; const e = su ? 2 : 0, j = (tx * 7 + ty * 13) % 3 * .25; if (L.s) g.fillRect(X - .5, Y + e, 1.5 + j, 16 - e); if (L.d) g.fillRect(X + 15 - j, Y + e, 1.5 + j, 16 - e); if (L.giu) g.fillRect(X - .5, Y + 15 - j, 17, 1.5 + j); return true;
}
// ---------- la pellicola ----------
export const FILM30 = [['', 'A COLORI'], ['nero', 'NERO SERIO'], ['seppia', 'SEPPIA 1928']];
export const film30 = () => FILM30.find(q => q[0] === (save.film30 || '')) || FILM30[0];
const PEL = {}; svuota.push(() => { for (const k in PEL) delete PEL[k]; });
function grana30() { const c = document.createElement('canvas'); c.width = 960; c.height = 540; const q = c.getContext('2d'), I = q.createImageData(960, 540), d = I.data; for (let i = 0; i < d.length; i += 4) { const v = Math.random(); d[i] = d[i + 1] = d[i + 2] = v < .5 ? 0 : 255; d[i + 3] = Math.random() * Math.random() * 46; } q.putImageData(I, 0, 0); return c; }
function cornice30() { const c = document.createElement('canvas'); c.width = 640; c.height = 360; const q = c.getContext('2d'), G = q.createRadialGradient(320, 180, 190, 320, 180, 400); G.addColorStop(0, 'rgba(26,14,22,0)'); G.addColorStop(.6, 'rgba(26,14,22,.14)'); G.addColorStop(1, 'rgba(20,8,16,.66)'); q.fillStyle = G; q.fillRect(0, 0, 640, 360); return c; }
export function pellicola30() {
  if (!cartone()) return; const t = app.t, F = Math.floor(t / 5), f = save.film30 || ''; g.save(); g.setTransform(g.getTransform());
  if (f) { g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(0, 0, W, H); if (f === 'seppia') { g.globalCompositeOperation = 'color'; g.globalAlpha = .62; g.fillStyle = '#a8743c'; g.fillRect(0, 0, W, H); } else { g.globalCompositeOperation = 'soft-light'; g.globalAlpha = .5; g.fillStyle = '#20141c'; g.fillRect(0, 0, W, H); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  if (!save.nograffi30 && !leggera) {
    const V = n => { const s = Math.sin(F * 12.9898 + n * 78.233) * 43758.5453; return s - Math.floor(s); }, A = PEL.grana || (PEL.grana = grana30()), ox = V(1) * 160, oy = V(2) * 90; g.globalAlpha = leggera ? .5 : .8; g.drawImage(A, ox, oy, 800, 450, 0, 0, W, H); g.globalAlpha = 1;
    // Graffi dritti, peli e macchioline: pochi, e mai fermi nello stesso posto.
    for (let i = 0; i < 2; i++) if (V(10 + i) > .62) { g.fillStyle = V(20 + i) > .5 ? 'rgba(255,246,224,.3)' : 'rgba(20,8,14,.34)'; g.fillRect(V(30 + i) * W, 0, .45, H); } for (let i = 0; i < 4; i++) if (V(40 + i) > .55) { g.fillStyle = V(50 + i) > .4 ? 'rgba(24,10,18,.55)' : 'rgba(255,248,230,.5)'; g.beginPath(); g.arc(V(60 + i) * W, V(70 + i) * H, .4 + V(80 + i) * .9, 0, 7); g.fill(); }
    if (V(90) > .8) { const x = V(91) * W, y = V(92) * H; g.strokeStyle = 'rgba(24,10,18,.5)'; g.lineWidth = .4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 6, y - 7 * V(93), x + 12 * V(94), y + 5); g.stroke(); }
    if (!save.still) { g.fillStyle = `rgba(20,8,14,${V(95) * .045})`; g.fillRect(0, 0, W, H); } g.drawImage(PEL.cornice || (PEL.cornice = cornice30()), 0, 0, W, H);
  }
  g.restore();
}

// Lo sfondo resta lontano: un velo di carta rosa lo separa da chi gioca.
export function velo30() { if (!cartone()) return; g.fillStyle = 'rgba(226,176,186,.2)'; g.fillRect(0, 0, W, H); }

// ---------- occhi a spicchio ----------
// La regola numero uno del cartone: ovale bianco, pupilla nera con la fetta tagliata. x, y = in mezzo ai due occhi, r = mezza larghezza di un occhio, v = da che parte guardano.
export function occhi30(x, y, r, v = 1, chiusi = false) {
  const h = r * 1.55, d = r * 1.02; if (chiusi) { g.strokeStyle = INK30; g.lineWidth = Math.max(.5, r * .34); g.lineCap = 'round'; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * d, y + r * .4, r * .7, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } return; }
  const b = Math.max(.35, r * .22); for (const s of [-1, 1]) { const X = x + s * d; g.fillStyle = INK30; g.beginPath(); g.ellipse(X, y, r + b, h + b, 0, 0, 7); g.fill(); g.fillStyle = '#fffdf4'; g.beginPath(); g.ellipse(X, y, r, h, 0, 0, 7); g.fill(); }
  for (const s of [-1, 1]) { const X = x + s * d + v * r * .2, Y = y + h * .14, pr = r * .62, ph = h * .66, a = v > 0 ? -.75 : Math.PI + .75; g.fillStyle = INK30; g.beginPath(); g.moveTo(X, Y); for (let i = 0; i <= 16; i++) { const q = a + .42 + (6.283 - .84) * i / 16; g.lineTo(X + Math.cos(q) * pr, Y + Math.sin(q) * ph); } g.closePath(); g.fill(); }
}
// Tutto è vivo: anche gli oggetti che non hanno ancora il disegno nuovo aprono gli occhi. Il posto lo trova l'inchiostratore: il punto più largo nella metà di sopra.
const CIECHI30 = /^scena\/(portale|porta|ponte|scala|binari|parete|finestra|strato|fuoco|ragnatela|nuvola|fumo|cielo|luna|insegna|scritta|graffito|cartellone|tenda|sipario|rotaia|corda|catena|acqua|onda|vetrata|quadro|foto|poster)/;
function posto30(c, P, z, w, h) {
  const q = c.getContext('2d'), L = c.width, A = c.height, d = q.getImageData(0, 0, L, A).data; let m = null; for (let y = Math.round(A * .16); y < A * .58; y += 2) { let x0 = -1; for (let x = 0; x <= L; x++) { const su = x < L && d[(y * L + x) * 4 + 3] > 200; if (su && x0 < 0) x0 = x; if (!su && x0 >= 0) { const l = x - x0, v = l * (1 - Math.abs(y / A - .34) * .9); if (!m || v > m[0]) m = [v, (x0 + x) / 2, y, l]; x0 = -1; } } }
  if (!m || m[3] < 7 * z) return null; const r = Math.max(1.5, Math.min(4.4, m[3] / z * .115, h * .075)); return [(m[1]) / z, m[2] / z, r];
}
export const apreOcchi30 = (k, c, P, z) => { if (!/^scena\//.test(k) || CIECHI30.test(k)) return null; const [w, h] = frameSize(k); if (w < 9 || h < 9) return null; try { return posto30(c, P, z, w, h); } catch (e) { return null; } };
mettiOcchi30((m, flip) => { const o = m.oc, t = app.t, k = (t + Math.round(o[0] * 37 + o[1] * 91)) % 260; occhi30(o[0], o[1], o[2], flip ? -1 : 1, k < 7); });

// ---------- iride e cartelli del cinema muto ----------
// Fra una schermata e l'altra lo schermo si chiude a cerchio sul naso del protagonista; la battuta sta su un cartello bianco e nero.
export const iride30su = () => cartone() && !save.noiride30;
export function iride30(q, chiude) {
  const s = app.scene, p = s && s.p, v = s && s.wd && s.wd.view ? s.wd.view() : null, x = chiude && p && v ? clamp(p.cx - v.cx + 4, 40, W - 40) : W / 2, y = chiude && p && v ? clamp(p.y + 8 - v.cy, 50, H - 40) : H / 2, k = 1 - q, r = Math.max(0, k * k * 30 + k * 200 - 6); g.save(); g.fillStyle = INK30; g.beginPath(); g.rect(-2, -2, W + 4, H + 4); if (r > .5) for (let i = 0; i <= 96; i++) { const a = -i / 96 * 6.2832, R = r + Math.sin(a * 9 + (app.t >> 2)) * Math.min(.8, r * .02), X = x + Math.cos(a) * R, Y = y + Math.sin(a) * R; i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.closePath(); g.fill('evenodd'); g.restore();
}
export function cartello30(B, q, nome) {
  const a = clamp((q - .72) / .28, 0, 1); if (!B || a <= 0) return; const C = '#f6ecd2', R = wrap(B.s, 26), j = (app.t >> 2) % 3 * .2; g.save(); g.globalAlpha = a; g.translate(j, -j); g.strokeStyle = C; g.lineWidth = 1.6; g.strokeRect(12, 12, W - 24, H - 24); g.lineWidth = .6; g.strokeRect(16, 16, W - 32, H - 32);
  for (const [x, y, sx, sy] of [[16, 16, 1, 1], [W - 16, 16, -1, 1], [16, H - 16, 1, -1], [W - 16, H - 16, -1, -1]]) { g.save(); g.translate(x, y); g.scale(sx, sy); g.fillStyle = INK30; g.fillRect(-6, -6, 21, 21); g.lineWidth = 1.3; g.beginPath(); g.moveTo(15, -4); g.quadraticCurveTo(-4, -4, -4, 15); g.moveTo(15, 0); g.bezierCurveTo(4, 0, 0, 4, 4, 9); g.bezierCurveTo(8, 13, 13, 9, 9, 6); g.stroke(); g.restore(); }
  const y0 = 92 - R.length * 7 + 20; g.fillStyle = C; g.beginPath(); g.ellipse(W / 2, 50, 21, 23, 0, 0, 7); g.fill(); g.fillStyle = '#8c8478'; g.beginPath(); g.ellipse(W / 2, 50, 19.4, 21.4, 0, 0, 7); g.fill(); g.save(); g.beginPath(); g.ellipse(W / 2, 50, 19.4, 21.4, 0, 0, 7); g.clip(); const [w, h] = frameSize(B.f); g.translate(W / 2, 53); g.scale(1.15, 1.15); spr(B.f, -w / 2, -h / 2); g.restore(); textC(nome, 78, '#b8ac90'); if (B.n === undefined) R.forEach((r, i) => textC(r, y0 + i * 14, C)); else { let n = B.n; const y1 = Math.max(94, 112 - R.length * 6); R.forEach((r, i) => { if (n > 0) text(r.slice(0, n), Math.round((W - r.length * 8) / 2), y1 + i * 13, C); n -= r.length; }); }
  g.fillStyle = C; for (const d of [-1, 1]) g.fillRect(W / 2 + d * 46 - 26, H - 29, 52, .7); g.beginPath(); g.moveTo(W / 2, H - 32); g.lineTo(W / 2 + 4, H - 28.6); g.lineTo(W / 2, H - 25.2); g.lineTo(W / 2 - 4, H - 28.6); g.fill(); g.restore();
}
