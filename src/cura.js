// Cura dei dettagli (0.1.15): acqua viva con onde e schiuma, pesci che escono dall'acqua con le gocce, spruzzi quando qualcosa entra o esce.
import { g, rect, spr, frameSize, rnd, sedici, clamp, sign, superG } from './core.js';
import { acquaS } from './supera.js';
import { sfx } from './audio.js';

// [fondo, in mezzo, chiaro, schiuma]
const TINTE = { acqua: ['#0a3a9c', '#1264d8', '#48a8f8', '#e8fcff'], brodo: ['#4c2404', '#8c5010', '#d08c34', '#ffe8a8'], lava: ['#801000', '#d83008', '#ff8c18', '#ffe860'], stige: ['#0c2c38', '#185864', '#409890', '#c8f0d8'], gelo: ['#1c5890', '#4090c8', '#98d8f8', '#ffffff'] };
export const tinta9 = d => TINTE[d.lava ? 'lava' : d.biome === 'gola' || d.biome === 'avarizia' ? 'brodo' : d.biome === 'acheronte' || d.biome === 'dite' || d.biome === 'fogne' ? 'stige' : d.biome === 'cocito' ? 'gelo' : 'acqua'];
// Altezza dell'onda in un punto del mondo: la stessa per il disegno, per i pesci e per gli spruzzi.
const ondA9 = (x, t, v = 1) => Math.sin(x * .085 + t * .045 * v) * 1.7 + Math.sin(x * .19 - t * .06 * v) * .9;
const SU = 6; // la superficie sta un po' sopra alla casella: così non resta la striscia vuota verso lo sfondo
export function drawAcqua9(wd, tx, ty, X, Y) {
  const C = tinta9(wd.def), su = wd.at(tx, ty - 1) !== 'w', t = wd.t, p = sedici() ? 1 : 2, v = wd.def.lava ? .6 : 1; if (!su) { rect(X, Y, 16, 16, C[0]); if ((tx * 7 + ty * 3 + (t >> 5)) % 5 === 0) rect(X + 4, Y + 6, 7, 1, C[1]); return; }
  rect(X, Y + 5, 16, 11, C[0]); for (let i = 0; i < 16; i += p) { const x = tx * 16 + i, h = Math.round(ondA9(x, t, v) / p) * p, y = Y - SU + h; g.fillStyle = C[1]; g.fillRect(X + i, y, p, SU + 6 - h); g.fillStyle = C[2]; g.fillRect(X + i, y + p, p, 2); g.fillStyle = C[3]; g.fillRect(X + i, y, p, ondA9(x + 3, t, v) < ondA9(x, t, v) - .1 ? p : 1); const q = (x + t * .5 * v) % 46; if (q < 9) { g.fillStyle = C[2]; g.fillRect(X + i, Y + 4 + ((tx * 5) & 3), p, 1); } const r = (x * 1.3 - t * .35 * v + 400) % 61; if (r < 7) { g.fillStyle = C[1]; g.fillRect(X + i, Y + 10, p, 1); } }
}
export const drawAcquaS = (wd, cx, cy, davanti) => acquaS(wd, tinta9(wd.def), ondA9, SU, cx, cy, davanti);
// Il velo davanti: chi è nell'acqua si vede immerso.
export function acquaSopra(gm, cx, cy) {
  if (superG()) { drawAcquaS(gm.wd, cx, cy, true); return; }
  const wd = gm.wd, C = tinta9(wd.def), t = wd.t, v = wd.def.lava ? .6 : 1, y0 = Math.floor(cy / 16), x0 = Math.floor(cx / 16); for (let ty = y0; ty <= y0 + 12; ty++) for (let tx = Math.max(0, x0); tx <= x0 + 21 && tx < wd.w; tx++) if (wd.at(tx, ty) === 'w' && wd.at(tx, ty - 1) !== 'w') { const X = tx * 16 - cx, Y = ty * 16 - cy; g.globalAlpha = wd.def.lava ? .75 : .5; for (let i = 0; i < 16; i += 2) { const h = ondA9(tx * 16 + i + 21, t * 1.15, v); g.fillStyle = C[1]; g.fillRect(X + i, Y - 2 + h, 2, 18 - h); g.fillStyle = C[2]; g.fillRect(X + i, Y - 2 + h, 2, 1); } g.globalAlpha = 1; }
}
// Pelo dell'acqua sotto a un punto, se c'è: serve agli spruzzi.
export function pelo9(wd, x, y) { const tx = Math.floor(x / 16); for (let k = -1; k < 3; k++) { const ty = Math.floor(y / 16) + k; if (wd.at(tx, ty) === 'w' && wd.at(tx, ty - 1) !== 'w') return ty * 16 - SU + ondA9(x, wd.t, wd.def.lava ? .6 : 1); } return null; }
export function spruzzo9(wd, x, y, n = 9, f = 1) { const C = tinta9(wd.def); for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i / (n - 1) - .5) * 1.9, v = (1.4 + rnd(1.6)) * f; wd.part(x + (i / (n - 1) - .5) * 14, y - 2, Math.cos(a) * v, Math.sin(a) * v, 26 + rnd(12), { c: C[i % 3 === 0 ? 3 : 2], s: i % 3 === 1 ? 3 : 2, g: .13 }); } for (const d of [-1, 1]) wd.part(x + d * 5, y, d * 1.1, 0, 16, { c: C[3], s: 3 }); }
// ---------- il pesce: bolle, salto ad arco, tuffo ----------
export const PESCE9 = {
  fr: 'nemici/lisca', w: 16, h: 14, stomp: true, ghost: true,
  ai(gm) {
    const wd = gm.wd, k = this.t % 168, cx = this.x + 8; if (this.pelo === undefined) { const q = pelo9(wd, cx, this.y0); this.pelo = q === null ? this.y0 + 4 : q; } if (k < 44) { this.ghost = true; this.fuori = 0; this.y = this.pelo + 6; this.x = this.x0; if (k > 6 && k % 7 === 0) wd.part(cx + rnd(8) - 4, this.pelo, rnd(.4) - .2, -.35, 16, { c: 'w', s: 2 }); return; }
    if (k === 44) { this.face = sign(gm.p.cx - cx) || -1; this.vy = -5; this.vx = this.face * .55; this.ghost = false; this.fuori = 1; sfx('splash'); spruzzo9(wd, cx, this.pelo, 11, 1.1); }
    if (this.fuori) { this.x += this.vx; this.y += this.vy; this.vy += .15; if (k % 5 === 0 && this.vy < 1) wd.part(cx, this.y + 12, -this.vx * .5, .6, 22, { c: tinta9(wd.def)[2], s: 2, g: .1 }); if (this.vy > 0 && this.y > this.pelo - 2) { this.fuori = 0; this.ghost = true; sfx('splash'); spruzzo9(wd, this.x + 8, this.pelo, 9, .9); } } else { this.ghost = true; this.y = Math.min(this.y + 1, this.pelo + 12); }
  },
  draw(gm, cx, cy) {
    if (!this.fuori) { const k = this.t % 168; if (k < 44 && k > 14) { const X = this.x + 8 - cx, Y = this.pelo - cy, r = 3 + (k - 14) * .3; g.globalAlpha = .7; rect(X - r, Y + 1, 3, 1, 'w'); rect(X + r - 3, Y + 1, 3, 1, 'w'); if (k > 28) { rect(X - 5, Y - 2, 2, 3, 'w'); rect(X + 3, Y - 2, 2, 3, 'w'); rect(X - 2, Y - 3, 4, 2, 'w'); } g.globalAlpha = 1; } return; }
    const f = this.fr + ((this.t >> 3) & 1), [w, h] = frameSize(f), a = Math.atan2(-this.vy, 1.5); g.save(); g.translate(this.x + 8 - cx, this.y + 7 - cy); if (this.face > 0) g.scale(-1, 1); g.rotate(clamp(a, -1.25, 1.25)); spr(f, -(w >> 1), -(h >> 1), false, this.flash > 3 ? '#fcfcfc' : null); g.restore();
  },
};

