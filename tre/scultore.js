// Lo scultore: le figure si descrivono con palle, uova, ossa e scatole che si fondono (distanze), e qui diventano superfici lisce. Ogni pezzo ha il suo colore; il buio negli angoli si calcola una volta sola e resta nei vertici.
import { abs, min, max, floor, sqrt, hyp, sin, cos, clamp, colore, rumore, norma } from './base.js';

export const TERRE = ['liscio', 'roccia', 'muschio', 'corteccia', 'ghiaccio', 'lava', 'marmo', 'sabbia', 'monete', 'mattoni', 'assi', 'ciottoli', 'fango', 'ametista', 'brace', 'palude', 'tappeto', 'sentiero'];
export const strato = n => max(0, TERRE.indexOf(n || 'liscio'));
// Una forma alla volta: dà la distanza dal bordo (dentro è negativa).
function dForma(q, x, y, z) {
  if (q.R) { const [a, b, c, d, e, f] = q.R; let X = x - q.x, Y = y - q.y, Z = z - q.z; let t = X * b + Y * a; Y = Y * b - X * a; X = t; t = X * d - Z * c; Z = Z * d + X * c; X = t; t = Y * f + Z * e; Z = Z * f - Y * e; Y = t; x = X + q.x; y = Y + q.y; z = Z + q.z; }
  if (q.t === 'E') { const a = (x - q.x) / q.a, b = (y - q.y) / q.b, c = (z - q.z) / q.c, k = sqrt(a * a + b * b + c * c), a2 = a / q.a, b2 = b / q.b, c2 = c / q.c, k2 = sqrt(a2 * a2 + b2 * b2 + c2 * c2); return k2 < 1e-6 ? -min(q.a, q.b, q.c) : k * (k - 1) / k2; }
  if (q.t === 'K') { const bx = q.x2 - q.x, by = q.y2 - q.y, bz = q.z2 - q.z, px = x - q.x, py = y - q.y, pz = z - q.z, l2 = bx * bx + by * by + bz * bz, h = clamp((px * bx + py * by + pz * bz) / (l2 || 1), 0, 1); return hyp(px - bx * h, py - by * h, pz - bz * h) - (q.a + (q.b - q.a) * h); }
  if (q.t === 'B') { const X = abs(x - q.x) - q.a + q.r, Y = abs(y - q.y) - q.b + q.r, Z = abs(z - q.z) - q.c + q.r; return hyp(max(X, 0), max(Y, 0), max(Z, 0)) + min(max(X, Y, Z), 0) - q.r; }
  if (q.t === 'T') { const u = hyp(x - q.x, z - q.z) - q.a; return hyp(u, y - q.y) - q.b; } // ciambella sdraiata
  if (q.t === 'C') { const d = hyp(x - q.x, z - q.z) - (q.a + (q.b - q.a) * clamp((y - q.y) / q.h, 0, 1)) + q.r, e = abs(y - q.y - q.h / 2) - q.h / 2 + q.r; return min(max(d, e), 0) + hyp(max(d, 0), max(e, 0)) - q.r; } // tronco di cono dritto
  return 1e3;
}
const gira = (q, r) => { if (r) q.R = [sin(r[2]), cos(r[2]), sin(r[1]), cos(r[1]), sin(r[0]), cos(r[0])]; return q; };
// Le forme, scritte corte: palla, uovo, osso, scatola, ciambella, cono. Con «due» si ripetono a specchio; con «via» scavano.
export const palla = (x, y, z, r) => ({ t: 'E', x, y, z, a: r, b: r, c: r }), uovo = (x, y, z, a, b, c, r) => gira({ t: 'E', x, y, z, a, b, c }, r), osso = (x, y, z, x2, y2, z2, a, b = a) => ({ t: 'K', x, y, z, x2, y2, z2, a, b }), scatola = (x, y, z, a, b, c, r = .02, g) => gira({ t: 'B', x, y, z, a, b, c, r }, g), ciambella = (x, y, z, a, b, g) => gira({ t: 'T', x, y, z, a, b }, g), cono = (x, y, z, h, a, b, r = .02, g) => gira({ t: 'C', x, y, z, h, a, b, r }, g);
export const due = (...L) => L.flatMap(q => [q, { ...q, spe: 1 }]), via = (...L) => L.map(q => ({ ...q, neg: 1 }));
const dQ = (q, x, y, z) => q.spe ? dForma(q, -x, y, z) : dForma(q, x, y, z);
export function dPezzo(P, x, y, z) { let d = 1e3; const k = P.k === undefined ? .04 : P.k; for (const q of P.f) { let e = dQ(q, x, y, z); if (q.neg) { const h = max(k * .5 - abs(d + e), 0) / (k * .5 || 1); d = max(d, -e) + h * h * k * .125; } else { const h = max(k - abs(d - e), 0) / (k || 1); d = min(d, e) - h * h * k * .25; } } if (P.pie) d += sin(Math.atan2(x, z) * P.pie[0]) * P.pie[1] * clamp((P.pie[2] - y) / P.pie[3], 0, 1); if (P.ru) d += (rumore(x * P.ru[0], y * P.ru[0], z * P.ru[0]) - .5) * P.ru[1]; return d; }
const misura = q => { const m = q.t === 'K' ? [min(q.x, q.x2) - max(q.a, q.b), min(q.y, q.y2) - max(q.a, q.b), min(q.z, q.z2) - max(q.a, q.b), max(q.x, q.x2) + max(q.a, q.b), max(q.y, q.y2) + max(q.a, q.b), max(q.z, q.z2) + max(q.a, q.b)] : q.t === 'T' ? [q.x - q.a - q.b, q.y - q.b, q.z - q.a - q.b, q.x + q.a + q.b, q.y + q.b, q.z + q.a + q.b] : q.t === 'C' ? [q.x - max(q.a, q.b), q.y, q.z - max(q.a, q.b), q.x + max(q.a, q.b), q.y + q.h, q.z + max(q.a, q.b)] : [q.x - q.a, q.y - q.b, q.z - q.c, q.x + q.a, q.y + q.b, q.z + q.c]; if (q.R) { const R = hyp(m[3] - m[0], m[4] - m[1], m[5] - m[2]) / 2, c = [q.x, q.y + (q.t === 'C' ? q.h / 2 : 0), q.z], e = q.t === 'C' ? q.h / 2 : 0; for (let i = 0; i < 3; i++) { m[i] = c[i] - R - e; m[i + 3] = c[i] + R + e; } } if (q.spe) { const a = m[0]; m[0] = -m[3]; m[3] = -a; } return m; };

// Vertici pronti per la scheda: posizione, normale, colore e buio, materiale (terra, ruvido, luce propria, lucido).
export class Forma {
  constructor() { this.p = []; this.n = []; this.c = []; this.m = []; this.i = []; }
  get nv() { return this.p.length / 3; }
  v(x, y, z, nx, ny, nz, c, ao, m) { this.p.push(x, y, z); this.n.push(nx, ny, nz); this.c.push(c[0], c[1], c[2], ao); this.m.push(m[0], m[1], m[2], m[3]); return this.p.length / 3 - 1; }
  unisci(o, T) { const b = this.nv; for (let k = 0; k < o.p.length; k += 3) { let x = o.p[k], y = o.p[k + 1], z = o.p[k + 2], a = o.n[k], d = o.n[k + 1], e = o.n[k + 2]; if (T) { this.p.push(T[0] * x + T[4] * y + T[8] * z + T[12], T[1] * x + T[5] * y + T[9] * z + T[13], T[2] * x + T[6] * y + T[10] * z + T[14]); const n = norma([T[0] * a + T[4] * d + T[8] * e, T[1] * a + T[5] * d + T[9] * e, T[2] * a + T[6] * d + T[10] * e]); this.n.push(n[0], n[1], n[2]); } else { this.p.push(x, y, z); this.n.push(a, d, e); } } for (const k of o.c) this.c.push(k); for (const k of o.m) this.m.push(k); for (const k of o.i) this.i.push(k + b); return this; }
}
export const mat = (P = {}) => [strato(P.tex), P.liscio === undefined ? .62 : 1 - P.liscio, P.em || 0, P.met || 0];
// Reti di superficie: un vertice per ogni cella che contiene il bordo, messo nel punto medio degli incroci.
function rete(F, P, tutti, passo) {
  const col = colore(P.col || '#ffffff'), m = mat(P); let B = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (const q of P.f) if (!q.neg) { const b = misura(q); for (let i = 0; i < 3; i++) { B[i] = min(B[i], b[i]); B[i + 3] = max(B[i + 3], b[i + 3]); } }
  const lato = max(B[3] - B[0], B[4] - B[1], B[5] - B[2]), h = P.h || max(passo || 0, lato / (P.fino || 26)), o = [B[0] - h * 1.5, B[1] - h * 1.5, B[2] - h * 1.5], N = [0, 1, 2].map(i => Math.ceil((B[i + 3] - B[i]) / h) + 4), [a, b, c] = N, G = new Float32Array(a * b * c).fill(9), at = (i, j, k) => i + a * (j + b * k), Q = 3;
  // Prima a passi larghi: dove il bordo è lontano non si calcola niente.
  for (let k = 0; k < c; k += Q) for (let j = 0; j < b; j += Q) for (let i = 0; i < a; i += Q) { const d = dPezzo(P, o[0] + (i + 1) * h, o[1] + (j + 1) * h, o[2] + (k + 1) * h); const lontano = abs(d) > h * Q * 1.35 + (P.ru ? P.ru[1] : 0); for (let w = k; w < min(c, k + Q); w++) for (let v = j; v < min(b, j + Q); v++) for (let u = i; u < min(a, i + Q); u++) G[at(u, v, w)] = lontano ? d : dPezzo(P, o[0] + u * h, o[1] + v * h, o[2] + w * h); }
  const V = new Int32Array(a * b * c).fill(-1), e = h * .6, dT = (x, y, z) => { let d = 1e3; for (const q of tutti) d = min(d, dPezzo(q, x, y, z)); return d; };
  for (let k = 0; k < c - 1; k++) for (let j = 0; j < b - 1; j++) for (let i = 0; i < a - 1; i++) {
    let s = 0, X = 0, Y = 0, Z = 0, n = 0; const D = [G[at(i, j, k)], G[at(i + 1, j, k)], G[at(i, j + 1, k)], G[at(i + 1, j + 1, k)], G[at(i, j, k + 1)], G[at(i + 1, j, k + 1)], G[at(i, j + 1, k + 1)], G[at(i + 1, j + 1, k + 1)]]; for (let q = 0; q < 8; q++) if (D[q] < 0) s++; if (!s || s === 8) continue;
    for (const [p, q] of SPIGOLI) { const u = D[p], v = D[q]; if (u < 0 === v < 0) continue; const t = u / (u - v); X += (p & 1) + ((q & 1) - (p & 1)) * t; Y += (p >> 1 & 1) + ((q >> 1 & 1) - (p >> 1 & 1)) * t; Z += (p >> 2) + ((q >> 2) - (p >> 2)) * t; n++; }
    let x = o[0] + (i + X / n) * h, y = o[1] + (j + Y / n) * h, z = o[2] + (k + Z / n) * h; let g = [dPezzo(P, x + e, y, z) - dPezzo(P, x - e, y, z), dPezzo(P, x, y + e, z) - dPezzo(P, x, y - e, z), dPezzo(P, x, y, z + e) - dPezzo(P, x, y, z - e)]; g = norma(g); const d0 = dPezzo(P, x, y, z); x -= g[0] * d0 * .8; y -= g[1] * d0 * .8; z -= g[2] * d0 * .8;
    let ao = 1; const u = P.ao || lato * .16; for (const t of [.35, 1, 2]) ao -= max(0, u * t - dT(x + g[0] * u * t, y + g[1] * u * t, z + g[2] * u * t)) / (u * t) * .3; let C = col; if (P.sfuma) { const w = clamp((y - P.sfuma[0]) / (P.sfuma[1] - P.sfuma[0]), 0, 1), q = P.sf9 || (P.sf9 = colore(P.sfuma[2])); C = [q[0] + (col[0] - q[0]) * w, q[1] + (col[1] - q[1]) * w, q[2] + (col[2] - q[2]) * w]; } if (P.macchie) { const w = clamp((rumore(x * P.macchie[0] + 3, y * P.macchie[0], z * P.macchie[0]) - .52) * 7, 0, 1), q = P.mc9 || (P.mc9 = colore(P.macchie[1])); C = [C[0] + (q[0] - C[0]) * w, C[1] + (q[1] - C[1]) * w, C[2] + (q[2] - C[2]) * w]; }
    V[at(i, j, k)] = F.v(x, y, z, g[0], g[1], g[2], C, clamp(ao, .18, 1), m);
  }
  const quad = (p, q, r, s, f) => { if (p < 0 || q < 0 || r < 0 || s < 0) return; if (f) F.i.push(p, q, r, p, r, s); else F.i.push(p, r, q, p, s, r); };
  for (let k = 1; k < c - 1; k++) for (let j = 1; j < b - 1; j++) for (let i = 1; i < a - 1; i++) { const d = G[at(i, j, k)] < 0; if (d !== G[at(i + 1, j, k)] < 0) quad(V[at(i, j - 1, k - 1)], V[at(i, j, k - 1)], V[at(i, j, k)], V[at(i, j - 1, k)], d); if (d !== G[at(i, j + 1, k)] < 0) quad(V[at(i - 1, j, k - 1)], V[at(i - 1, j, k)], V[at(i, j, k)], V[at(i, j, k - 1)], d); if (d !== G[at(i, j, k + 1)] < 0) quad(V[at(i - 1, j - 1, k)], V[at(i, j - 1, k)], V[at(i, j, k)], V[at(i - 1, j, k)], d); }
}
const SPIGOLI = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
// Una parte del corpo: più pezzi, ognuno col suo colore, che si fanno ombra a vicenda.
export function scolpisci(...pezzi) { const F = new Forma(), L = pezzi.flat(); for (const P of L) P.f = P.f.flat(); for (const P of L) rete(F, P, L); return F; }
