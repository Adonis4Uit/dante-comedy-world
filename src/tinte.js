// I colori scelti nell'editor, messi sui disegni veri di ogni grafica (0.1.29): il Dante a 8 bit resta il Dante a 8 bit, solo di un altro colore. Il manichino di eroe.js serve per teste, cappelli e cose sul viso.
import { PAL, fonteVera, superG, sedici } from './core.js';
import { FRAMES, TESTE } from './atlas.js';

const esa29 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), LET29 = Object.entries(PAL).map(([k, h]) => [k, ...esa29(h)]), vic29 = {};
// La lettera della tavolozza più vicina a un colore: a 16 bit le sfumature stanno sempre vicino al loro colore.
export function lettera29(r, v, b) { const q = (r >> 2) << 12 | (v >> 2) << 6 | b >> 2; let l = vic29[q]; if (l) return l; let bd = 1e9; for (const [k, R, V, B] of LET29) { const m = (r + R) / 2, a = r - R, d = v - V, e = b - B, x = (2 + m / 256) * a * a + 4 * d * d + (2 + (255 - m) / 256) * e * e; if (x < bd) { bd = x; l = k; } } return (vic29[q] = l); }
const lum29 = (r, v, b) => r * .3 + v * .55 + b * .15, mix29 = (L, la, lb, A, B, j) => L >= la ? A[j] + (255 - A[j]) * Math.min(1, (L - la) / (256 - la)) * .7 : L >= lb ? B[j] + (A[j] - B[j]) * (L - lb) / (la - lb) : B[j] * L / lb;
// Che lettere ha ogni zona di ogni eroe, e dove: 't' sulla testa, 'c' sul corpo, 'p' ai piedi, '' ovunque. Poi la luce piena e quella in ombra.
const ZONE29 = {
  dante: { scarpe: ['bB', 'p', 150, 75], veste: ['rR', '', 87, 50], pelle: ['sS', '', 196, 132], capelli: ['wl', 'n', 252, 162] },
  bea: { scarpe: ['d', 'p', 64, 24], veste: ['d', 'c', 64, 24], pelle: ['sS', '', 196, 132], capelli: ['yo', 't', 196, 144] },
  virgilio: { scarpe: ['bBo', 'p', 140, 72], veste: ['wle', 'c', 252, 162], pelle: ['sS', '', 196, 132], capelli: ['ld', 't', 162, 64] },
};
const sal29 = (x, a, b) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// Le stesse zone nella super grafica, dove i colori sono dipinti: quanto un punto somiglia alla zona (0-1), e la sua luce media.
const DIP29 = {
  rosso: [(r, v, b) => sal29(r / (Math.max(v, b) + 6), 1.75, 2.35) * sal29(r, 34, 70), 92], nero: [(r, v, b) => { const M = Math.max(r, v, b); return sal29(M, 108, 78) * sal29(M - Math.min(r, v, b), 36, 20) * sal29(M, 12, 30); }, 56],
  bianco: [(r, v, b) => sal29(r, 80, 120) * sal29((r - b) / r, .5, .38) * sal29(v / r, .76, .82), 205], grigio: [(r, v, b) => sal29(r, 40, 70) * sal29(Math.max(Math.abs(r - v), Math.abs(v - b)), 34, 20), 150],
  giallo: [(r, v, b) => sal29(r, 48, 82) * sal29(v / r, .38, .48) * sal29(b / (v + 1), .64, .48), 172], pelle: [(r, v, b) => sal29(r, 92, 116) * sal29(v / r, .46, .53) * sal29(v / r, .88, .83) * sal29(b / r, .26, .33) * sal29(b / (v + 1), .97, .91) * sal29(b / (v + 1), .5, .6), 186], cuoio: [(r, v, b) => sal29(r, 26, 50) * sal29(r / (v + 1), 1.16, 1.3) * sal29(v / r, .34, .46) * sal29(r, 205, 175), 96],
};
const SUP29 = { dante: { scarpe: 'cuoio', veste: 'rosso', pelle: 'pelle', capelli: 'bianco' }, bea: { scarpe: 'nero', veste: 'nero', pelle: 'pelle', capelli: 'giallo' }, virgilio: { scarpe: 'cuoio', veste: 'bianco', pelle: 'pelle', capelli: 'grigio' } };
// C = { veste: [chiaro, scuro], … } (colori esadecimali); k = nome del disegno. Torna { c, l, t, z }: la tela ricolorata, quanto sporge a sinistra e sopra, punti per punto.
export function tingi29(k, w, C) {
  const s = fonteVera(k), f = FRAMES[k]; if (!s || !f) return null; const m = s[4], z = m ? m[7] || 4 : s[3], l = m ? m[5] : 0, t = m ? m[6] : 0, W = m ? m[3] : f[2] * z, H = m ? m[4] : f[3] * z, c = document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(s[0], s[1] - l, s[2] - t, W, H, 0, 0, W, H);
  const Z = Object.keys(C).filter(n => C[n]); if (!Z.length) return { c, l, t, z }; const volto = k.startsWith('ritratti/'), T = TESTE[k] || (k.startsWith('senza/') ? TESTE['dante/' + k.slice(6)] : undefined), su = (T ? T[2] : volto ? 23 : 0) * z + t, cima = (T ? T[1] : 0) * z + t, cx = volto ? W * .5 : ((T ? T[0] : f[2] / 2) + .5) * z + l, steso = !volto && f[2] > f[3] * 1.5, ritto = !!T && !volto && !steso, piedi = ritto ? (f[3] - { dante: 6, bea: 9, virgilio: 5 }[w]) * z + t : 1e9, D = q.getImageData(0, 0, W, H), d = D.data, dip = z > 2, col = Object.keys(ZONE29[w]).map(n => [n, C[n] && esa29(C[n][0]), C[n] && esa29(C[n][1]), ...(dip ? DIP29[SUP29[w][n]] : ZONE29[w][n])]).sort((a, b) => (b[0] === 'scarpe') - (a[0] === 'scarpe'));
  const dove = (n, x, y) => n === 'scarpe' ? y >= piedi : n === 'veste' ? !(w === 'bea' && y >= piedi) && (w !== 'virgilio' || !(T || volto) || (steso ? x > cx + 4 * z : y > su + z * .5)) : n === 'capelli' ? steso && w !== 'bea' ? x <= cx + 4 * z : w === 'bea' ? y > cima - z * 1.5 || volto : (T || volto) && y <= su + (w === 'dante' ? 2 * z : 0) && (w !== 'dante' || (volto ? x > cx : x < cx - z)) : true;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4; if (d[i + 3] < 8) continue; const r = d[i], v = d[i + 1], b = d[i + 2];
    if (!dip) { const a = lettera29(r, v, b); for (const [n, A, B, let9, , la, lb] of col) if (let9.includes(a) && dove(n, x, y)) { if (!A) break; const L = lum29(r, v, b); for (let j = 0; j < 3; j++) d[i + j] = mix29(L, la, lb, A, B, j); break; } continue; }
    let p = 0, S = null; for (const q9 of col) { if (!dove(q9[0], x, y)) continue; const n = q9[3](r, v, b); if (n > p + .02) { p = n; S = q9; } } if (p < .03 || !S[1]) continue; const u = lum29(r, v, b) / S[4]; for (let j = 0; j < 3; j++) { const n = u < .5 ? S[2][j] * u * 2 : u < 1 ? S[2][j] + (S[1][j] - S[2][j]) * (u - .5) * 2 : S[1][j] + (255 - S[1][j]) * Math.min(.7, (u - 1) * .8); d[i + j] += (n - d[i + j]) * p; }
  }
  q.putImageData(D, 0, 0); return { c, l, t, z };
}
export const epoca29 = () => superG() ? 32 : sedici() ? 16 : 8;
// Che zona tocca un colore dei vestiti di bottega: così bottega ed editor non si pestano i piedi, e vale l'ultima scelta.
export const zona29 = (w, h) => ({ '#d82800': 'veste', '#881400': 'veste', '#3c3c50': w === 'bea' ? 'veste' : '', '#f8d838': w === 'bea' ? 'capelli' : '', '#fcfcfc': w === 'virgilio' ? 'veste' : '' })[h] || '';
