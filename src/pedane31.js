// Le pedane nello stile della grafica scelta (0.1.31): passerelle, nuvole lunghe, ponte dell'aureola, blocchi delle campane, tasti musicali e nastri, sia in 2.5D sia nella Rubber hose.
// Un'asse è un disegno solo, lungo una cinquantina di punti: i capi restano com'erano, la faccia (se c'è) sta in mezzo, e quello che avanza si ripete senza stirarsi.
import { g, W, SUP, superG, cartone, prontaS, svuota, fine9 } from './core.js';
import { hd31 } from './nitido31.js';
import { battito30, INK30, pezzo30 } from './cartone.js';

// Nel pacchetto ogni asse ha in più due numeri: quanto è largo un capo e quanto la faccia, in punti del disegno.
const capi31 = m => m[8] !== undefined ? [m[8], m[9] || 0] : m.c30 ? [15 * m[7], 20 * m[7]] : null;
export const haAsse31 = k => !!(superG() && SUP.f[k] && capi31(SUP.f[k]));
export function asse31(k, x, y, w, al = 1) {
  const m = superG() && SUP.f[k], q = m && capi31(m); if (!q || !prontaS(m)) return false; const hd = hd31(m[0]), kk = hd ? hd[1] : 1, im = hd ? hd[0] : SUP.img[m[0]], z = m[7], M = m[3], h = m[4] / z, c = q[0], F = q[1], S = (M - 2 * c - F) / (F ? 2 : 1), fuori = m[5] / z;
  x -= fuori; w += fuori * 2; y -= m[6] / z; if (m.c30) y += Math.sin(battito30().u * 6.283) * .35; const f = F && w > F / z + 7 ? F / z : 0, a = Math.min(c / z, (w - f) / 2), al0 = g.globalAlpha; g.globalAlpha = al0 * al;
  const P = (sx, sw, X, L) => { if (L > .05) g.drawImage(im, (m[1] + sx) * kk, m[2] * kk, sw * kk, m[4] * kk, X, y, L + (X + L < x + w - .2 ? .12 : 0), h); };
  const riempi = (X, L, sx) => { if (L < .1) return; const u = S / z; if (L < u * .62) { P(sx, L * z, X, L); return; } const n = Math.max(1, Math.round(L / u)); for (let i = 0; i < n; i++) P(sx, S, X + i * L / n, L / n); };
  const R = (w - f) / 2 - a; P(0, a * z, x, a); if (f) { riempi(x + a, R, c); riempi(x + w / 2 + f / 2, R, M - c - S); P(M / 2 - F / 2, F, x + w / 2 - f / 2, f); } else riempi(x + a, w - a * 2, c); P(M - a * z, a * z, x + w - a, a); g.globalAlpha = al0; return true;
}
// Una fila di mattonelle uguali si disegna una volta sola, dalla prima che si vede. Restituisce [inizio, quante] oppure null se ci ha già pensato un'altra.
export function fila31(wd, c, tx, ty, primo) { let l = 0, n = 1; while (wd.at(tx - l - 1, ty) === c) l++; if (l && !primo) return null; while (wd.at(tx + n, ty) === c) n++; return [l, n + l]; }
const NOME31 = { nuvola: 'asse/nuvola' };
export const nomeAsse31 = k => NOME31[k] || (cartone() && SUP.f[k] && SUP.f[k].c30 ? k : 'asse/' + k);
// Restituisce true se ci ha pensato lui (anche quando la fila è già stata disegnata).
export function pedana31(wd, c, tx, ty, X, Y, primo) {
  if (!superG()) return false; const d = wd.def, K = c === '=' ? nomeAsse31(d.plat) : c === '?' ? 'asse/ponte' : c === '[' ? 'asse/rosso' : c === ']' ? 'asse/blu' : c === '♪' ? 'asse/piano' : c === '⇒' || c === '⇐' ? 'asse/nastro' : ''; if (!K || !haAsse31(K)) return false; if (!prontaS(SUP.f[K])) return false;
  if (c === '?' && !(wd.reveal > 0)) return false; const r = fila31(wd, c, tx, ty, primo); if (!r) return true; const [l, n] = r, x = X - l * 16, w = n * 16; let al = 1, y = Y;
  if (c === '?') { al = wd.reveal > 40 ? 1 : .55 + .35 * Math.sin(wd.t * .5); y += Math.sin(wd.t * .08) * .6; }
  if (c === '[' || c === ']') { const on = (c === ']') === (wd.fase === 1); if (!on) al = .2; else if (wd.faseT < 14) { y -= Math.sin(wd.faseT / 14 * 3.14) * 2.2; al = wd.faseT & 2 ? .8 : 1; } }
  if (c === '♪') { const v = wd.suono; if (!(v > 0) || v < 46 && (wd.t >> 2) & 1) al = .2; else y += Math.sin(wd.t * .1 + l) * .8; }
  if (c === '⇒' || c === '⇐') {
    // Sotto al nastro c'è la sua cassa, tonda ai lati; sopra corrono le frecce.
    g.save(); g.fillStyle = cartone() ? '#3a2c38' : '#1c1a26'; g.beginPath(); g.roundRect ? g.roundRect(x + .5, Y + 4, w - 1, 12, [0, 0, 4, 4]) : g.rect(x + .5, Y + 4, w - 1, 12); g.fill(); g.strokeStyle = cartone() ? INK30 : 'rgba(0,0,0,.7)'; g.lineWidth = cartone() ? 1.6 : 1; g.stroke(); g.restore(); asse31(K, x, Y + .5, w);
    const v = c === '⇒' ? 1 : -1, k = ((wd.t * v * .5) % 14 + 14) % 14; g.save(); g.beginPath(); g.rect(x + 7, Y - 1, w - 14, 7); g.clip(); g.lineJoin = 'round'; for (let i = -14; i < w; i += 14) { const a = x + i + k; if (a < -20 || a > W + 20) continue; g.beginPath(); g.moveTo(a, Y + .9); g.lineTo(a + 5 * v, Y + 2.8); g.lineTo(a, Y + 4.7); g.closePath(); g.fillStyle = '#ffcf3a'; g.fill(); g.strokeStyle = cartone() ? INK30 : 'rgba(60,30,0,.8)'; g.lineWidth = .7; g.stroke(); } g.restore(); return true;
  }
  return asse31(K, x, y, w, al) || true;
}
// La lastra che pende dal soffitto: un pezzo di muro con gli spigoli tondi e le punte sotto.
export function lastra31(wd, tx, ty, X, Y, primo) {
  if (!superG()) return false; const M = cartone() ? pezzo30('_muro_' + wd.def.biome) : SUP.f['_muro_' + wd.def.biome]; if (!M) return false; const r = fila31(wd, 'v', tx, ty, primo); if (!r) return true; const [l, n] = r, x = X - l * 16, w = n * 16, im = cartone() ? M[0] : SUP.img[M[0]], ink = cartone() ? INK30 : 'rgba(12,4,18,.85)';
  g.save(); g.fillStyle = cartone() ? '#4a3444' : '#2a2030'; g.strokeStyle = ink; g.lineWidth = cartone() ? 1.5 : .9; g.lineJoin = 'round'; for (let i = 3; i < w - 2; i += 6.4) { const h = 3 + (i * 7 | 0) % 3; g.beginPath(); g.moveTo(x + i - 2.2, Y + 7); g.lineTo(x + i, Y + 8 + h); g.lineTo(x + i + 2.2, Y + 7); g.fill(); g.stroke(); }
  g.beginPath(); g.roundRect ? g.roundRect(x, Y - 1, w, 9.4, 3.2) : g.rect(x, Y - 1, w, 9.4); g.save(); g.clip(); for (let i = 0; i < n; i++) g.drawImage(im, M[1] + (((tx - l + i) % 5) + 5) % 5 * 64, M[2], 64, 40, x + i * 16, Y - 1, 16.1, 10); g.restore(); g.stroke(); g.restore(); return true;
}
// Le passerelle del 2.5D coi capi tondi: nascono una volta sola da quelle che c'erano (48 punti, tre mattonelle).
const TONDE31 = {}; svuota.push(() => { for (const k in TONDE31) delete TONDE31[k]; });
export function tonda31(k, x, y, n) {
  if (!superG() || cartone()) return false; const m = SUP.f[k]; if (!m || !prontaS(m)) return false; if (!n) return true; const hd = hd31(m[0]), ch = k + n + (hd ? 'h' : '') + Math.max(6, fine9); let c = TONDE31[ch]; if (!c) {
    const z = Math.max(6, fine9), kk = hd ? hd[1] : 1, w = n * 16, im = hd ? hd[0] : SUP.img[m[0]], s = m[3] / 48, hh = m[4] / s; c = document.createElement('canvas'); c.width = (w + 4) * z; c.height = (hh + 5) * z; const q = c.getContext('2d'); q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.scale(z, z); q.translate(2, 2); const R = Math.min(3.6, hh / 2), G = p => { p.beginPath(); p.roundRect ? p.roundRect(0, 0, w, hh, R) : p.rect(0, 0, w, hh); };
    q.save(); q.shadowColor = 'rgba(0,0,12,.5)'; q.shadowBlur = 5; q.shadowOffsetY = 5; G(q); q.fillStyle = '#100818'; q.fill(); q.restore(); q.save(); G(q); q.clip(); for (let i = 0; i < n; i++) q.drawImage(im, (m[1] + (n === 1 ? 0 : i === 0 ? 0 : i === n - 1 ? 32 : 16) * s) * kk, m[2] * kk, 16 * s * kk, m[4] * kk, i * 16, 0, 16.08, hh);
    const A = q.createLinearGradient(0, 0, 0, hh); A.addColorStop(0, 'rgba(255,255,255,.3)'); A.addColorStop(.22, 'rgba(255,255,255,0)'); A.addColorStop(.7, 'rgba(0,0,14,0)'); A.addColorStop(1, 'rgba(0,0,14,.34)'); q.fillStyle = A; q.fillRect(0, 0, w, hh); for (const [a, b] of [[0, 2.4], [w, w - 2.4]]) { const B = q.createLinearGradient(a, 0, b, 0); B.addColorStop(0, 'rgba(0,0,14,.4)'); B.addColorStop(1, 'rgba(0,0,14,0)'); q.fillStyle = B; q.fillRect(Math.min(a, b), 0, 2.4, hh); } q.restore();
    G(q); q.strokeStyle = 'rgba(12,4,18,.9)'; q.lineWidth = .9; q.stroke(); TONDE31[ch] = c; c.hh = hh;
  }
  g.drawImage(c, x - 2, y - 2, n * 16 + 4, c.hh + 5); return true;
}
