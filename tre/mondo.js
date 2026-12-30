// Il mondo solido: zolle, casse, scale e zattere. Niente motori esterni: sopra si sta in piedi, di lato si viene spinti fuori.
import { M, PI, TAU, sin, cos, abs, min, max, floor, hyp, clamp, lerp, rnd, caso, semina } from './base.js';
import { Forma, scolpisci } from './scultore.js';
import { zolla, cassa, posata, scritta, lago, tubo, contorno } from './forme.js';
import { D, monta, smonta, copie, boschetto, sbuffo, qual, AV9 } from './resa.js';

const GR = 8, SCALINO = .42;
export class Solidi {
  constructor() { this.L = []; this.g = new Map(); this.mossi = []; }
  metti(s) { s.c = cos(s.ry || 0); s.s = sin(s.ry || 0); s.R = hyp(s.a, s.b) * 1.02; if (s.mosso) { this.mossi.push(s); return s; } for (let i = floor((s.x - s.R) / GR); i <= floor((s.x + s.R) / GR); i++) for (let j = floor((s.z - s.R) / GR); j <= floor((s.z + s.R) / GR); j++) { const k = i * 4096 + j; if (!this.g.has(k)) this.g.set(k, []); this.g.get(k).push(s); } this.L.push(s); return s; }
  togli(s) { s.via = true; }
  vicini(x, z) { const q = this.g.get(floor(x / GR) * 4096 + floor(z / GR)) || []; return this.mossi.length ? q.concat(this.mossi) : q; }
  // In coordinate della forma: dentro o fuori, e l'altezza lì.
  loc(s, x, z) { const X = x - s.x, Z = z - s.z; return [X * s.c - Z * s.s, X * s.s + Z * s.c]; }
  dentro(s, x, z, r = 0) { const [a, b] = this.loc(s, x, z), A = s.a + r, B = s.b + r; return s.n && s.n < 6 ? abs(a / A) ** s.n + abs(b / B) ** s.n < 1 : abs(a) < A && abs(b) < B; }
  alto(s, x, z) { if (!s.sale) return s.y; const [, b] = this.loc(s, x, z); return s.y + s.sale * clamp((b + s.b) / (2 * s.b), 0, 1); }
  // Il terreno più alto sotto i piedi (con uno scalino di tolleranza).
  suolo(x, z, y, r = .16) { let h = -1e9, q = null; for (const s of this.vicini(x, z)) { if (s.via || s.vuoto || !this.dentro(s, x, z, r)) continue; const t = this.alto(s, x, z); if (t <= y + SCALINO && t > h) { h = t; q = s; } } return { y: h, s: q }; }
  // Spinge fuori dai fianchi. Dà indietro il muro toccato.
  spinge(p, r, h) { let muro = null; for (const s of this.vicini(p.x, p.z)) { if (s.via || s.vuoto || s.sottile) continue; const su = this.alto(s, p.x, p.z); if (p.y >= su - SCALINO || p.y + h <= s.y - s.h || !this.dentro(s, p.x, p.z, r)) continue; let [a, b] = this.loc(s, p.x, p.z), na = a, nb = b; const A = s.a + r, B = s.b + r; if (s.n && s.n < 6) { const k = (abs(a / A) ** s.n + abs(b / B) ** s.n) ** (-1 / s.n); na = a * k; nb = b * k; } else if (A - abs(a) < B - abs(b)) na = (a < 0 ? -1 : 1) * A; else nb = (b < 0 ? -1 : 1) * B; const da = na - a, db = nb - b, dx = da * s.c + db * s.s, dz = -da * s.s + db * s.c; p.x += dx; p.z += dz; const l = hyp(dx, dz) || 1; muro = { s, x: dx / l, z: dz / l }; } return muro; }
  soffitto(x, z, y0, y1) { let h = 1e9; for (const s of this.vicini(x, z)) { if (s.via || s.vuoto || s.sottile || !this.dentro(s, x, z, .05)) continue; const g = s.y - s.h; if (g >= y0 - .1 && g < y1 && g < h) h = g; } return h; }
  // Un raggio, a passi: serve alla camera per non finire dentro le cose.
  raggio(o, d, l) { for (let t = .4; t < l; t += .28) { const x = o[0] + d[0] * t, y = o[1] + d[1] * t, z = o[2] + d[2] * t; for (const s of this.vicini(x, z)) if (!s.via && !s.vuoto && !s.velo && y < this.alto(s, x, z) + .12 && y > s.y - s.h && this.dentro(s, x, z, .12)) return t; } return l; }
}
// Un livello: si costruisce con poche parole (zolla, cassa, pianta, moneta…) e poi si chiude in pochi pezzi grandi per la scheda.
export class Livello {
  constructor(d) { this.d = d; this.sol = new Solidi(); this.pezzi = new Map(); this.piante = new Map(); this.cose = []; this.pezziG = []; this.luci = []; this.acque = []; this.via = []; this.t = 0; this.zone = []; this.sem = 1; this.mesh = []; this.S = { t: 0, luci: this.luci, acque: this.acque, effetti: {}, ...d.luce() }; }
  forma(F, x, z) { const k = floor(x / 40) + ',' + floor(z / 40); if (!this.pezzi.has(k)) this.pezzi.set(k, new Forma()); this.pezzi.get(k).unisci(F); }
  zolla(x, y, z, a, b, h = 3, o = {}) { const F = zolla(a, b, h, { ...this.d.terra, seme: this.sem++ * 7.31, ...o }); this.forma(posata(F, x, y, z, 0, o.ry || 0), x, z); return this.sol.metti({ x, y, z, a: a - .06, b: b - .06, h: h * .82, n: o.tondo || 5, ry: o.ry || 0, ...(o.sol || {}) }); }
  cassa(x, y, z, a, b, c, o = {}) { this.forma(posata(cassa(a, b, c, { ...this.d.muro, ...o }), x, y - b, z, 0, o.ry || 0), x, z); return o.libera ? null : this.sol.metti({ x, y, z, a, b: c, h: b * 2, ry: o.ry || 0, ...(o.sol || {}) }); }
  // Rampa: sale lungo il suo davanti (+z locale) da y a y + sale.
  rampa(x, y, z, a, c, sale, o = {}) { const l = hyp(c, sale / 2), F = cassa(a, .22, l, { ...this.d.muro, ...o }); this.forma(posata(F, x, y + sale / 2 - .22, z, -Math.atan2(sale, 2 * c), o.ry || 0), x, z); return this.sol.metti({ x, y, z, a, b: c, h: .6, sale, ry: o.ry || 0 }); }
  muro(x, y, z, a, b, h) { return this.sol.metti({ x, y, z, a, b, h, velo: 1 }); }
  pianta(k, x, y, z, s = 1, ry, o = {}) { if (!this.piante.has(k)) this.piante.set(k, []); const t = o.tinta || [1, 1, 1]; this.piante.get(k).push([x, y, z, s, ry === undefined ? caso(TAU) : ry, t[0], t[1], t[2], o.dondola || 0, o.alto || 1, o.luce || 0]); if (o.r) this.sol.metti({ x, y: y + (o.h || 3) * s, z, a: o.r * s, b: o.r * s, h: (o.h || 3) * s, n: 2, velo: 1 }); }
  // Semina piante sopra una zolla, lontano dal sentiero.
  semina(k, s, n, o = {}) { if (AV9.erba && k === 'erba') { n = Math.round(n * AV9.erba); if (o.lontano) o = { ...o, lontano: o.lontano * .55 }; } if (!qual && k === 'erba') n = Math.round(n * .45); let i = 0, v = 0; while (i < n && v++ < n * 12) { const t = caso(TAU), r = Math.sqrt(caso()) * .93, [cx, cz] = contorno(s.a, s.b, s.n || 5, t), lx = cx * r, lz = cz * r, x = s.x + lx * s.c + lz * s.s, z = s.z - lx * s.s + lz * s.c; if (o.lontano && this.via.length && this.dalSentiero(x, z) < o.lontano) continue; if (o.solo && !o.solo(x, z)) continue; if (o.fra && this.piante.has(k) && this.piante.get(k).some(q => hyp(q[0] - x, q[2] - z) < o.fra)) continue; const g = caso(.82, 1.16), T = o.tinta || [1, 1, 1]; this.pianta(k, x, s.y - (o.giu || 0), z, caso(o.s0 || .8, o.s1 || 1.25), undefined, { ...o, tinta: [T[0] * g, T[1] * g, T[2] * g] }); i++; } }
  dalSentiero(x, z) { let d = 1e9; for (let i = 0; i < this.via.length - 1; i++) { const a = this.via[i], b = this.via[i + 1], X = b[0] - a[0], Z = b[2] - a[2], k = clamp(((x - a[0]) * X + (z - a[2]) * Z) / (X * X + Z * Z || 1), 0, 1); d = min(d, hyp(x - a[0] - X * k, z - a[2] - Z * k)); } return d; }
  // Dove punta la strada qui: la camera guarda da quella parte.
  direzione(x, y, z) { let d = 1e9, r = null, V = this.via; for (let i = 0; i < V.length - 1; i++) { const a = V[i], b = V[i + 1], X = b[0] - a[0], Z = b[2] - a[2], k = clamp(((x - a[0]) * X + (z - a[2]) * Z) / (X * X + Z * Z || 1), 0, 1), q = hyp(x - a[0] - X * k, z - a[2] - Z * k) + abs(y - lerp(a[1], b[1], k)) * .8; if (q < d) { d = q; const c = V[min(V.length - 1, i + 2)], f = clamp((k - .55) / .45, 0, 1); r = { ry: Math.atan2(lerp(X, c[0] - b[0] || X, f), lerp(Z, c[2] - b[2] || Z, f)), k: i + k, d: q }; } } return r; }
  luce(x, y, z, r, c, o = {}) { const l = { x, y, z, r, c, c0: c, ...o }; this.luci.push(l); return l; }
  acqua(x, y, z, a, b, o = {}) { this.acque.push({ m: monta(lago(a, b, o.passo || 2)), T: M.trs(x, y, z), y, ...o }); }
  metti(c) { this.cose.push(c); c.L = this; return c; }
  chiudi(P) { for (const F of this.pezzi.values()) this.mesh.push({ m: monta(F) }); for (const [k, L] of this.piante) { const q = P[k](); for (const m of boschetto(q.F, L, q.lato)) this.mesh.push({ m, o: q.o }); } this.pezzi.clear(); }
  smonta() { for (const q of this.mesh) smonta(q.m); for (const q of this.acque) smonta(q.m); for (const c of this.cose) if (c.butta) c.butta(); }
  passo(dt) { this.t += dt; this.S.t = this.t; for (const l of this.luci) if (l.trema) { const k = .84 + .16 * sin(this.t * 9 + l.x * 3) * sin(this.t * 5.3 + l.z); l.c = [l.c0[0] * k, l.c0[1] * k, l.c0[2] * k]; } for (const c of this.cose) if (c.passo && !c.via) c.passo(dt, this); if (this.cose.some(c => c.via)) this.cose = this.cose.filter(c => !c.via); }
  disegna() { for (const q of this.mesh) D(q.m, null, q.o); for (const c of this.cose) if (c.disegna && !c.via) c.disegna(this); }
}
// Una piattaforma che va e viene (o gira, o affonda): porta con sé chi ci sta sopra.
export class Mobile { constructor(o) { Object.assign(this, { a: 1.6, b: 1.6, h: .5, fase: 0, tempo: 4, tondo: 4, t: 0 }, o); this.x0 = this.x; this.y0 = this.y; this.z0 = this.z; }
  nasce(L) { this.L = L; if (!this.m) this.m = this.forma ? monta(this.forma()) : monta(zolla(this.a, this.b, this.h, { ...L.d.terra, punta: .5, seme: this.x * 3, tondo: this.tondo, ...(this.o || {}) })); this.s = L.sol.metti({ x: this.x, y: this.y, z: this.z, a: this.a - .05, b: this.b - .05, h: this.h, n: this.tondo, ry: this.ry || 0, mosso: 1, vx: 0, vy: 0, vz: 0, di: this }); return this; }
  passo(dt) { this.t += dt; const s = this.s, k = (this.t / this.tempo + this.fase) % 1, e = .5 - .5 * cos(k * TAU), v = this.dove ? this.dove(this.t + this.fase * this.tempo, this) : [this.x0 + (this.dx || 0) * e, this.y0 + (this.dy || 0) * e, this.z0 + (this.dz || 0) * e]; if (this.affonda) { this.giu = clamp((this.giu || 0) + (this.sopra ? dt * this.affonda : -dt * .6), 0, 2.4); v[1] -= this.giu; } v[1] += sin(this.t * 1.6 + this.x0) * (this.bolla === undefined ? .04 : this.bolla); s.vx = v[0] - s.x; s.vy = v[1] - s.y; s.vz = v[2] - s.z; s.x = v[0]; s.y = v[1]; s.z = v[2]; if (this.gira) { s.vr = this.gira * dt; s.ry += s.vr; s.c = cos(s.ry); s.s = sin(s.ry); } this.sopra = 0; }
  disegna() { const s = this.s; D(this.m, M.trs(s.x, s.y, s.z, (this.incl || 0), s.ry), this.od); if (this.extra) this.extra(M.trs(s.x, s.y, s.z, 0, s.ry)); } butta() { smonta(this.m); } }
