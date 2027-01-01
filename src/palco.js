// Fogli dipinti dei passaggi e palchetto di fine livello (0.1.29). I disegni stanno in fogli.js, accanto alla pagina (tools/fogli29.py), nelle tre grafiche; finché non arrivano si usano quelli fatti a mano libera dal codice.
import { g, W, H, save, spr, sprFeet, rect, hasFrame, clamp, superG, sedici, frameSize, text } from './core.js';
import { sfx } from './audio.js';
import { dueG } from './lingua.js';
import { suonatori } from './amici.js';
import { mini9 } from './barra.js';

const F29 = {}; let arriva29 = null;
export function caricaFogli29() {
  if (arriva29) return arriva29; const s1 = u => new Promise((ok, no) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  return (arriva29 = (async () => { if (!window.DCW_FOGLI) { try { await s1('fogli.js'); } catch (e) { await s1('museo/fogli.js'); } } const D = window.DCW_FOGLI; await Promise.all(Object.entries(D).flatMap(([n, L]) => Object.entries(L).map(([k, u]) => new Promise(r => { const i = new Image(); i.onload = () => { F29[n + k] = i; r(); }; i.onerror = r; i.src = u; })))); window.DCW_FOGLI = null; })().catch(() => { arriva29 = null; }));
}
// Il disegno giusto per la grafica di adesso; null se non è ancora arrivato.
export const foglio29 = n => F29[n + (superG() ? 32 : sedici() ? 16 : 8)] || null;
export function metti29(im, x, y, w, h) { const v = g.imageSmoothingEnabled; g.imageSmoothingEnabled = superG(); if (superG()) g.imageSmoothingQuality = 'high'; else { x = Math.round(x * 2) / 2; y = Math.round(y * 2) / 2; } g.drawImage(im, x, y, w, h); g.imageSmoothingEnabled = v; }

// ---------- il foglio di chi parla ----------
// Il riquadro del ritratto (x, y, larghezza, altezza) e il colore dietro alla faccia.
const QUADRO29 = { dante: [34, 45, 90.5, 90, '#0c2c94', '#2c5cd0'], bea: [30.5, 35.7, 97.3, 93.8, '#f0c010', '#fce860'], virgilio: [38.7, 47.5, 88.8, 90.7, '#309c90', '#90dccc'] };
// Disegna il foglio col bordo sinistro in x; torna dove scrivere, o null se il disegno non c'è.
export function drawFoglio29(w, f, x, t) {
  const im = save.foglio29 === 'prima' ? null : foglio29('fo-' + w); if (!im) return null; const [qx, qy, qw, qh, c1, c2] = QUADRO29[w], X = x + qx, n = Math.max(qw, qh) / 29;
  g.save(); g.beginPath(); g.rect(X - 1, qy - 1, qw + 2, qh + 2); g.clip(); rect(X - 1, qy - 1, qw + 2, qh + 2, c1); if (superG()) { const G = g.createRadialGradient(X + qw / 2, qy + qh / 2, 6, X + qw / 2, qy + qh / 2, qw * .7); G.addColorStop(0, c2); G.addColorStop(1, c1); g.fillStyle = G; g.fillRect(X - 1, qy - 1, qw + 2, qh + 2); } else for (let i = 0; i < 12; i += 2) { const a = i / 12 * 6.283 + t * .01; g.fillStyle = c2; g.beginPath(); g.moveTo(X + qw / 2, qy + qh / 2); g.lineTo(X + qw / 2 + Math.cos(a) * 90, qy + qh / 2 + Math.sin(a) * 90); g.lineTo(X + qw / 2 + Math.cos(a + .5) * 90, qy + qh / 2 + Math.sin(a + .5) * 90); g.fill(); }
  const [fw, fh] = frameSize(f); g.translate(X + qw / 2, qy + qh + 1 + Math.abs(Math.sin(t * .11)) * 1.2); g.scale(n, n); g.imageSmoothingEnabled = superG(); spr(f, -fw / 2, -fh + .5); g.restore(); metti29(im, x, 0, W, H); return [x + 141, 150];
}

// ---------- il palchetto di fine livello ----------
// Sale dal pavimento (o scende con le corde, se sotto non c'è terra), si apre una botola alla volta e saltano fuori quelli che hai salvato: ballano, fanno l'inchino, volano i coriandoli.
const LARGO29 = 256, ALTO29 = 95, PIANO29 = 52; // del disegno: larghezza, altezza, e dove si appoggiano i piedi
function legno29(x, y) { rect(x + 14, y + PIANO29 - 2, 228, 8, 'k'); rect(x + 15, y + PIANO29 - 1, 226, 6, 'B'); rect(x + 15, y + PIANO29 + 4, 226, 1, 'b'); rect(x + 17, y + PIANO29 + 6, 222, 34, 'k'); for (let i = 0; i < 22; i++) rect(x + 18 + i * 10, y + PIANO29 + 6, 9, 32, i & 1 ? 'r' : 'R'); for (let i = 0; i < 44; i++) rect(x + 18 + i * 5, y + PIANO29 + 36, 4, 4, 'y'); for (const X of [22, 234]) { rect(x + X - 3, y + 22, 7, PIANO29 - 22, 'b'); rect(x + X - 5, y + 10 , 11, 10, 'o'); rect(x + X - 3, y + 6, 7, 10, 'y'); } }
const COR29 = ['#f8d838', '#fcfcfc', '#d82800', '#00a800', '#0078f8', '#e48418', '#a4e4fc'];
export function palco29(gm) {
  const { cx, cy } = gm.wd.view(), p = gm.p, t = gm.win - 14; if (!gm.pal29) { if (!p.ground) return; caricaFogli29(); const X = p.cx - cx, c = clamp(clamp(X, 132, W - 132), X - 84, X + 84); let L = [...(gm.def.balla || ['comparse/pecora', 'comparse/gufo']).slice(0, 5), ...suonatori()].slice(0, 7); const hx = X - c, A = [-84, -60, -36, -12, 12, 36, 60, 84].filter(v => Math.abs(v - hx) > 21 && c + v > 10 && c + v < W - 10), n = Math.min(L.length, A.length), S = n ? [...new Set(Array.from({ length: n }, (_, i) => A[n < 2 ? 0 : Math.round(i * (A.length - 1) / (n - 1))]))] : []; gm.pal29 = { x: c + cx, y: p.feet, L, S, t0: t, v: gm.win, modo: (save.stat.palchi29 = (save.stat.palchi29 | 0) + 1) % 3, aria: p.feet - cy + 44 < H - 14 }; }
  const q = gm.pal29, u = t - q.t0, Y = q.y - cy + 1, c = q.x - cx, k = clamp(u / 20, 0, 1), e = k >= 1 ? 1 : 1 - (1 - k) * (1 - k) * (1 - k) + Math.sin(k * 3.1416) * .07, dy = q.aria ? -(Y + 50) * (1 - e) : (H - Y + PIANO29 + 6) * (1 - e), x0 = c - LARGO29 / 2, y0 = Y - PIANO29 + dy, nuovo = q.v !== gm.win; q.v = gm.win;
  if (nuovo && u === 19) { sfx('tonfo26'); gm.shake = Math.max(gm.shake | 0, 6); } if (nuovo && u === 64) sfx('applauso9');
  // due fari dall'alto
  if (u > 24) { g.save(); g.globalCompositeOperation = 'lighter'; const a = Math.min(1, (u - 24) / 16) * (superG() ? .2 : .16); for (const [X, d, col] of [[x0 + 40, 1, '#ffd870'], [x0 + LARGO29 - 40, -1, '#ffb060']]) { const m = c + Math.sin(u * .045 + d) * 58; g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.moveTo(X - 3, 0); g.lineTo(X + 3, 0); g.lineTo(m + 30, Y + 2); g.lineTo(m - 30, Y + 2); g.fill(); } g.restore(); }
  if (q.aria) for (const X of [x0 + 23, x0 + LARGO29 - 23]) { rect(X - 1, 0, 3, Math.max(0, y0 + 6), 'k'); for (let y = 0; y < y0 + 6; y += 4) rect(X, y, 1, 3, 'B'); }
  const im = foglio29('palco'); if (im) metti29(im, x0, y0, LARGO29, ALTO29); else legno29(x0, y0);
  // un cartello sul velluto: chi sono
  const s = dueG('GRAZIE! DA CHI HAI SALVATO', 'THANKS! FROM ALL YOU SAVED'), sy = Y + dy + 15, sw = s.length * 4 + 14; if (sy + 9 < H - 2) { rect(c - sw / 2 - 1, sy - 1, sw + 2, 12, 'k'); rect(c - sw / 2, sy, sw, 10, 'y'); rect(c - sw / 2 + 1, sy + 1, sw - 2, 8, 'R'); mini9(s, c - s.length * 2, sy + 3, 'w'); }
  // le botole: uno alla volta
  const b = Math.floor(u / 13); q.S.forEach((sl, i) => {
    const ts = 20 + ((i * 3) % q.S.length) * 7, m = u - ts, X = c + sl, n = q.L[i % q.L.length]; if (m < 0) return; if (nuovo && m === 0) sfx(i & 1 ? 'salto' : 'plin'); const z = clamp(m / 22, 0, 1), giu = z < 1 ? (1 - z) * 38 - Math.sin(z * 3.1416) * 30 : 0, v = m - 22, f = hasFrame(n + ((b + i) & 1)) ? n + ((b + i) & 1) : hasFrame(n) ? n : n + '0', [fw, fh] = frameSize(f); let alt = giu, sx = 1, sy2 = 1, ang = 0, fl = ((b >> 1) + i) & 1;
    if (z < 1) { rect(X - fw / 2 - 1, Y - 2, fw + 2, 3, 'k'); if (m < 9) for (let j = 0; j < 7; j++) { const a = j / 7 * 6.283, r = 4 + m * 1.6; rect(X + Math.cos(a) * r - 1, Y - 4 + Math.sin(a) * r * .5, 3, 3, j & 1 ? 'w' : 'e'); } }
    else if (v > 46 && v % 104 > 78) { const a = Math.sin(((v % 104) - 78) / 26 * 3.1416); sy2 = 1 - a * .3; sx = 1 + a * .12; ang = a * .22 * (sl < 0 ? 1 : -1); } // l'inchino, tutti insieme
    else if (q.modo === 0) alt = -Math.max(0, Math.sin(u * .17 - sl * .045)) * 15; // l'onda
    else if (q.modo === 1) { alt = -Math.abs(Math.sin((u + i * 4) * .24)) * 9; } // a tempo
    else { const w = (v + i * 9) % 60; alt = w < 24 ? -Math.sin(w / 24 * 3.1416) * 20 : 0; if (w < 24) ang = w / 24 * 6.283 * (i & 1 ? 1 : -1); } // le capriole
    g.save(); if (z < .5) { g.beginPath(); g.rect(0, -20, W, Y + 20); g.clip(); } g.translate(X, Y + alt); if (ang) { const h2 = Math.abs(ang) > .5 ? fh / 2 : 0; g.translate(0, -h2); g.rotate(ang); g.translate(0, h2); } g.scale(sx, sy2); sprFeet(f, 0, 0, !!fl); g.restore();
  });
  if (!gm.trans && !gm.entrata && !gm.corsa && !(p.nasc9 > 0)) p.draw(cx, cy); // chi guida sta davanti a tutti
  // coriandoli sparati dalle due torce
  if (u > 26) for (let i = 0; i < 46; i++) { const n = (u - 26 - (i * 5) % 90); if (n < 0) continue; const m = n % 90, d = i & 1 ? 1 : -1, X = c + d * 104 - d * (m * (.5 + (i * 37 % 20) * .09)) + Math.sin(m * .2 + i) * 3, yy = Y - 46 - Math.sin(Math.min(1, m / 30) * 1.57) * (30 + i * 29 % 50) + Math.max(0, m - 24) * 1.5; if (yy < H && X > 0 && X < W) rect(X, yy, ((m >> 2) + i) & 1 ? 3 : 1, 2, COR29[i % 7]); }
}
