// Chi segue: Virgilio (o chi non guida) e Ciacco camminano sulle orme vere di chi guida.
// Le orme sono i punti in cui è passato davvero, quindi nessuno attraversa muri, resta indietro o si ferma a mezz'aria.
import { clamp, sign } from './core.js';

const PASSO = 1.6;
export class Orme {
  constructor() { this.O = []; this.n0 = 0; this.giro = 0; }
  get fine() { return this.n0 + this.O.length - 1; }
  punto(k) { return this.O[clamp(k, this.n0, this.fine) - this.n0]; }
  azzera(da) { this.O = []; this.n0 = 0; this.giro++; this.da = da || null; }
  // Dopo una caduta o un cambio di stanza chi segue ricompare a terra, un passo dietro.
  parti(p, wd) {
    const y = p.cy + p.h / 2, su = x => appoggio(wd, x, y) && wd.fits(x - 5, y, 10, 26); let x0 = p.cx;
    if (this.da) x0 = this.da.x; else for (const d of [20, 16, 12, 8]) { if (su(p.cx - p.face * d)) { x0 = p.cx - p.face * d; break; } if (su(p.cx + p.face * d)) { x0 = p.cx + p.face * d; break; } }
    const y0 = this.da ? this.da.y : y, n = Math.min(120, Math.ceil(Math.abs(p.cx - x0) / PASSO)); this.da = null;
    for (let i = 0; i < n; i++) this.O.push({ x: x0 + (p.cx - x0) * i / n, y: Math.abs(y0 - y) < 3 ? y : y0, face: sign(p.cx - x0) || p.face, g: true, vy: 0, low: false });
  }
  segna(p, wd, scala) {
    if (!this.O.length) this.parti(p, wd);
    const r = p.ground && p.ride && !p.ride.gone && !p.ride.scala ? p.ride : null, q = { x: p.cx, y: p.feet, face: p.face, g: p.ground || !!scala, vy: p.vy, low: p.low, r, ox: r ? p.cx - r.x : 0, oy: r ? p.feet - r.y : 0 }, u = this.O[this.O.length - 1];
    if (u && u.g === q.g && u.r === q.r && (r ? Math.abs(u.ox - q.ox) < .05 : u.x === q.x && u.y === q.y)) { u.low = q.low; return; }
    this.O.push(q); if (this.O.length > 900) { this.O.shift(); this.n0++; }
  }
}
export function appoggio(wd, x, y) { const tx = Math.floor(x / 16), ty = Math.floor((y + 2) / 16); return wd.isSolid(tx, ty) || wd.isOneWay(tx, ty); }

export class Seguace {
  constructor(orme, ritardo) { this.o = orme; this.rit = ritardo; this.k = 0; this.giro = -1; this.q = null; this.fermo = 0; this.dx = 0; }
  passo(p, wd) {
    const o = this.o; if (!o.O.length) return; if (this.giro !== o.giro) { this.giro = o.giro; this.k = o.n0; this.dx = 0; this.fermo = 0; this.nuovo = true; }
    this.k = clamp(this.k, o.n0, o.fine); let cur = o.punto(this.k), n = 0; const dietro = o.fine - this.k, retto = c => !c.r || (!c.r.gone && !(c.r.t >= 0 && c.r.t < 46));
    // Si resta fermi solo su qualcosa che regge: mai a mezz'aria, mai su una nuvola che sta sparendo, mai giù dalla zattera che parte.
    if (dietro > this.rit) n = dietro > this.rit * 4 ? 3 : dietro > this.rit + 5 ? 2 : 1;
    else if (dietro > 0) { const X = cur.r ? cur.r.x + cur.ox : cur.x, Y = cur.r ? cur.r.y + cur.oy : cur.y, u = o.punto(o.fine); if (!cur.g || !retto(cur) || (!cur.r && !cur.scala && cur.g && !appoggio(wd, X, Y) && u.g) || (u.r && u.r !== cur.r)) n = 1; }
    if (n) { this.k += n; cur = o.punto(this.k); this.fermo = 0; } else this.fermo++;
    let x = cur.r ? cur.r.x + cur.ox : cur.x; const y = cur.r ? cur.r.y + cur.oy : cur.y;
    // Se è finito addosso a chi guida, si sposta di lato, ma solo dove c'è pavimento.
    let want = 0; const largo = this.rit > 25 ? 30 : 17; if (!n && cur.g && (!cur.low || wd.fits(x - 5, y, 10, 26))) { const d = x - p.cx; if (Math.abs(p.feet - y) < 6 && Math.abs(d) < largo) { const s = d ? sign(d) : -p.face; for (const v of [s, -s]) { const X = p.cx + v * largo; let ok = true; for (let i = x; Math.abs(i - X) > 1; i += sign(X - i) * Math.min(7, Math.abs(X - i))) if (!this.regge(wd, cur, i, y)) { ok = false; break; } if (ok && this.regge(wd, cur, X, y)) { want = X - x; break; } } } }
    const v = clamp(want - this.dx, -1.3, 1.3); this.dx += v; x += this.dx; const u = this.q, vx = u && !this.nuovo ? Math.abs(x - u.x) : 0, cammina = Math.abs(v) > .2; this.nuovo = false;
    this.q = { x, y, face: cammina ? sign(v) : n ? cur.face : sign(p.cx - x) || cur.face, g: cur.g, vx: cur.r && !n && !cammina ? 0 : vx, vy: cur.vy, low: cur.low, i: cammina ? 0 : this.fermo };
  }
  regge(wd, c, x, y) { if (c.r) return x > c.r.x + 3 && x < c.r.x + c.r.w - 3; return appoggio(wd, x, y) && wd.fits(x - 5, y, 10, 26); }
}
