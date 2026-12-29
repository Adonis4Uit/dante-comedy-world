// Nemici arrivati con la 0.1.3 e la 0.1.4: pompiere, arpia ladra, statua, tronco a cannone, fila di dannati, paparazzo, bibliotecaria, cuoco, rana, cuori alati, trombe d'aria.
import { W, PAL, spr, sprFeet, rect, text, save, clamp, sign, rnd, overlap, pad } from './core.js';
import { sfx } from './audio.js';
import { MAKE, Enemy, walker, Item, ITEM, ENEMY_CHARS } from './actors.js';

ENEMY_CHARS.s += 'παστδρωιυον';
const tira = (gm, o) => gm.wd.shots.push({ life: 150, from: 'e', w: 8, h: 8, vx: 0, vy: 0, ...o });
const drawSchiuma = (s, x, y) => spr('schiuma', x - 2, y);

// Pozza di schiuma lasciata a terra: ci scivola chi l'ha fatta.
class Pozza { constructor(x, y) { this.x = x; this.y = y; this.w = 22; this.h = 4; this.t = 0; this.pozza = true; this.deco = true; } step() { if (++this.t > 520) this.gone = true; } draw(gm, cx, cy) { const X = this.x - cx, Y = this.y - cy; if (this.t > 440 && (this.t >> 2) & 1) return; rect(X - 11, Y - 2, 22, 3, 'w'); rect(X - 8, Y - 3, 14, 1, 'w'); rect(X - 9, Y, 18, 1, 'c'); } }

// ---------- diavolo pompiere: spegne le terzine, ma scivola sulla sua schiuma ----------
MAKE['π'] = s => new Enemy(s, {
  fr: 'nemici/pompiere', w: 16, h: 26, hp: 2, k: 40, sc: 0,
  ai(gm) {
    const p = gm.p, wd = gm.wd, X = this.x + 8, d = p.cx - X; this.k++; if (this.riposo > 0) this.riposo--;
    if (this.sc > 0) {
      this.sc--; this.vy = Math.min(this.vy + .3, 4); wd.move(this, this.face * 2.7, this.vy); if (this.ground) this.vy = 0; if (this.t % 5 === 0) wd.part(X, this.y + 24, -this.face, -.5, 16, { f: 'schiuma' });
      for (const e of wd.ents) if (e.enemy && e !== this && !e.gone && overlap(this, e)) { e.hurt(9, this.face, gm); this.presi = (this.presi || 0) + 1; if (this.presi >= 2) gm.trofeo('domino'); }
      if (this.hitX || !this.sc) { this.sc = 0; this.hurt(9, this.face, gm); } return;
    }
    for (const z of wd.shots) if (z.from === 'p' && (z.kind === 'onda' || z.kind === 'fuoco') && Math.abs(z.x - X) < 60 && Math.abs(z.y - this.y) < 50) { z.life = 0; wd.part(z.x, z.y, 0, 0, 20, { f: 'fumo' }); sfx('schiuma'); gm.pop(z.x, z.y - 8, 'SPENTA!', 'c'); }
    for (const z of wd.ents) if (z.pozza && z.t > 26 && !this.riposo && Math.abs(z.x - X) < 10 && Math.abs(z.y - this.y - 26) < 6) { this.sc = 90; z.gone = true; sfx('doppio'); gm.pop(X, this.y - 6, 'OOOPS!', 'y'); return; }
    if (this.k > 130 && (this.k > 131 || (Math.abs(d) < 110 && Math.abs(p.feet - this.y - 26) < 46))) { if (this.k === 132) { this.face = sign(d) || this.face; } if (this.k === 150) { sfx('schiuma'); tira(gm, { kind: 'schiuma', chi: 'π', art: drawSchiuma, x: X + this.face * 10 - 4, y: this.y + 8, vx: this.face * 1.8, vy: -1.3, g: .06, solid: true, passo(q) { if (q.life < 140 && wd.isSolid(Math.floor((q.x + 4) / 16), Math.floor((q.y + 9) / 16))) { q.life = 0; wd.ents.unshift(new Pozza(q.x + 4, Math.floor((q.y + 9) / 16) * 16)); } }, tocca(g2, pl, q) { if (pl.inv > 0) return; q.life = 0; if (pl.terz > 0) { pl.terz--; pl.inv = 50; sfx('schiuma'); g2.pop(pl.cx, pl.y - 10, 'TERZINA SPENTA!', 'c'); g2.comment('spenta', 1); } else { g2.chi = 'π'; pl.hurt(1, sign(q.vx)); } } }); } if (this.k > 176) this.k = 0; return; }
    if (this.k > 176) this.k = 0; walker(this, gm, .62);
  },
  fi() { return this.sc > 0 ? 2 : (this.t >> 3) & 1; },
});
// ---------- arpia ladra: ti sfila un cuore e scappa ----------
MAKE['α'] = s => new Enemy(s, {
  fr: 'nemici/arpia', w: 20, h: 18, st: 0, k: 0,
  ai(gm) {
    const p = gm.p, dx = p.cx - this.x - 10, dy = p.y + 4 - this.y; this.k++;
    if (!this.st) { this.x = this.x0 + Math.sin(this.t * .02) * 22; this.y = this.y0 + Math.sin(this.t * .06) * 5; this.face = sign(dx) || -1; if (Math.abs(dx) < 112 && Math.abs(dy) < 120 && this.k > 60 && !p.dead) { this.st = 1; this.k = 0; sfx('ululato'); } }
    else if (this.st === 1) { this.face = sign(dx) || this.face; const m = Math.hypot(dx, dy) || 1, v = this.k < 18 ? -.4 : 2; this.vx += (dx / m * v - this.vx) * .08; this.vy += (dy / m * v - this.vy) * .08; this.x += this.vx; this.y += this.vy; if (this.k > 170) { this.st = 0; this.k = 0; this.x0 = this.x; this.y0 = Math.max(40, this.y - 30); } }
    else { this.x += this.face * 1.25; this.y += Math.sin(this.t * .12) * 1.1 + (this.y > 60 ? -.45 : .1); if (this.k % 50 === 0) sfx('verso'); if (this.k > 330) { this.gone = true; this.s.dead = true; gm.pop(clamp(this.x, gm.wd.cam.x + 60, gm.wd.cam.x + W - 60), 60, 'ADDIO, CUORE!', 'r'); } }
  },
  touch(gm) { const p = gm.p; if (this.st === 2) { if (p.vy > .6 && p.feet - this.y < 11 && overlap(this, p)) { p.vy = -4; p.bounced = true; this.hurt(9, 0, gm); } return; } if (p.dead || p.inv > 0 || !overlap(this, { x: p.x + 1, y: p.y + 2, w: p.w - 2, h: p.h - 2 })) return; if (p.vy > .6 && p.feet - this.y < 11) { Enemy.prototype.touch.call(this, gm); return; } const h = p.hp; gm.chi = 'α'; p.hurt(1, sign(p.cx - this.x)); if (p.hp < h || save.easy) { this.st = 2; this.k = 0; this.hp = 1; this.face = p.cx > this.x + 10 ? -1 : 1; gm.pop(this.x + 10, this.y - 8, 'MIO!', 'p'); gm.comment('furto', 1); } },
  dopo(gm) { if (this.st !== 2) return; const p = gm.p; p.hp = Math.min(p.maxHp, p.hp + 1); sfx('cura'); gm.pop(p.cx, p.y - 10, 'CUORE RIPRESO!', 'r'); gm.trofeo('ripreso'); },
  fi() { return (this.t >> 3) & 1; },
  sotto(gm, cx, cy) { if (this.st === 2) spr('cuore1', this.x + 6 - cx, this.y + 19 - cy + ((this.t >> 3) & 1)); },
});
// ---------- statua dell'angelo: cammina solo quando le volti le spalle ----------
MAKE['σ'] = s => new Enemy(s, {
  fr: 'nemici/statua', w: 16, h: 32, hp: 4, mu: 0, parola: 'MARMO!',
  ai(gm) { const p = gm.p, X = this.x + 8, d = p.cx - X, guardata = d * p.face < 0 || Math.abs(d) > 170 || p.dead; if (guardata) { if (this.mu > 0) sfx('atterra'); this.mu = 0; this.vy = Math.min(this.vy + .3, 4); gm.wd.move(this, 0, this.vy); if (this.ground) this.vy = 0; return; } this.mu++; this.face = sign(d); if (this.t % 9 === 0) sfx('struscia'); const f = this.face; walker(this, gm, 1.15); this.face = f; if (this.mu === 70) gm.comment('statua', 1); },
  para(n, dir, chi) { return !['riff', 'onda', 'fuoco', 'lume', 'polpetta'].includes(chi) && n < 9; },
  dopo(gm) { gm.trofeo('marmista'); },
  fi() { return this.mu > 0 ? 1 : 0; },
});
// ---------- tronco a cannone: spara ghiande; se lo colpisci si gira e spara agli altri ----------
MAKE['τ'] = s => new Enemy(s, {
  fr: 'nemici/cannone', w: 20, h: 28, hp: 9, k: 50, am: 0, parola: 'GIRATO!',
  ai(gm) {
    const p = gm.p, X = this.x + 10, d = p.cx - X; this.k++; if (this.am > 0) { this.am--; if (!this.am) sfx('voce3'); } else if (this.k < 90) this.face = sign(d) || -1; if (this.no > 0) this.no--;
    if (this.k > 116 && (this.am || Math.abs(d) < 170)) { this.k = 0; this.sp = 16; sfx('ghianda'); const mio = this.am > 0; tira(gm, { kind: 'ghianda', chi: 'τ', f: 'ghianda', spin: true, noflip: true, x: X + this.face * 14 - 4, y: this.y + 9, vx: this.face * 2.5, vy: -.9, g: .05, from: mio ? 'p' : 'e', dmg: 2, solid: !mio }); gm.wd.part(X + this.face * 18, this.y + 12, this.face * .5, 0, 16, { f: 'fumo' }); }
    if (this.sp > 0) this.sp--;
  },
  para(n, dir, chi) { if (chi === 'ghianda') return true; if (n >= 3 && chi !== 'ghianda') return false; if (!this.no) { this.am = 620; this.face = dir ? dir : -this.face; this.k = 70; } return true; },
  dopo(gm) { gm.add(100); },
  fi() { return this.sp > 0 || this.k > 96 ? 1 : 0; },
  sotto(gm, cx, cy) { if (this.am > 0) text('♥', this.x + 6 - cx, this.y - 12 - cy, this.am < 120 && (this.t >> 2) & 1 ? 'k' : 'g', 'k'); },
});
// ---------- fila di dannati: colpisci l'ultimo e vanno giù come il domino ----------
function dannato(s, capo, pos) {
  return new Enemy(s, {
    fr: 'nemici/dannato', w: 14, h: 26, pos, capo,
    ai(gm) {
      if (!this.capo) { this.capo = this; this.fila = [this]; this.s.temp = true; const wd = gm.wd; for (let i = 1; i < 4; i++) { const x = s.x + i * 22; if (!wd.isSolid(Math.floor(x / 16), Math.floor((s.y + 4) / 16)) || wd.isSolid(Math.floor(x / 16), Math.floor((s.y - 6) / 16))) break; const e = dannato({ c: 'δ', x, y: s.y, temp: true }, this, i); this.fila.push(e); wd.ents.push(e); } }
      if (this.cade > 0) { if (--this.cade === 0) { this.libero = true; this.hurt(9, 1, gm); } return; } const L = this.capo.fila, sv = this.capo.sveglia ? 1.25 : .5; walker(this, gm, sv); if (this.capo.fagotto === undefined) this.capo.fagotto = 0; if (this === this.capo && this.t % 50 === 0) this.capo.fagotto = (this.capo.fagotto + 1) % L.length;
    },
    dopo(gm) {
      gm.wd.part(this.x + 7, this.y + 18, (this.libero ? 1 : 0) * .3, 0, 46, { f: 'nemici/dannato2' }); const L = this.capo.fila, vivi = L.filter(e => !e.gone && !e.cade); if (this.libero) { if (!vivi.length && !L.some(e => !e.gone)) { gm.trofeo('domino'); gm.pop(this.x, this.y - 12, 'DOMINO!!', 'y'); } return; }
      const ultimo = vivi.every(e => e.pos < this.pos); if (ultimo && vivi.length) vivi.sort((a, b) => b.pos - a.pos).forEach((e, i) => { e.cade = 9 + i * 9; }); else if (vivi.length) { this.capo.sveglia = true; gm.pop(this.x, this.y - 12, 'NON LUI. L\'ULTIMO!', 'l'); }
    },
    fi() { return this.cade > 0 ? 1 : (this.t >> 3) & 1; },
  });
}
MAKE['δ'] = s => dannato(s, null, 0);
// ---------- cherubino paparazzo: ti fotografa quando strisci ----------
MAKE['ρ'] = s => new Enemy(s, {
  fr: 'nemici/paparazzo', w: 20, h: 18, k: 0, sc: 0,
  ai(gm) { const p = gm.p, d = p.cx - this.x - 10; this.k++; this.x = this.x0 + Math.sin(this.t * .017) * 40; this.y = this.y0 + Math.sin(this.t * .045) * 7; this.face = sign(d) || -1; if (this.sc > 0) this.sc--; if (this.k > 150 && Math.abs(d) < 120 && !p.dead && (p.low || p.hurtT > 0 || p.bollo > 0)) { this.k = 0; this.sc = 30; sfx('scatto'); gm.flash = 7; gm.foto = { who: p.who, f: p.frame() }; gm.pop(this.x + 10, this.y - 8, 'CLICK! PRIMA PAGINA!', 'y'); gm.comment('scoop', 1); } },
  dopo(gm) { if (gm.foto) { gm.foto = null; gm.pop(this.x, this.y - 20, 'RULLINO DISTRUTTO', 'g'); gm.trofeo('privacy'); } },
  fi() { return this.sc > 0 ? 1 : 0; },
});
// ---------- Limbo: la bibliotecaria. Se fai rumore, zittisce ----------
MAKE['ω'] = s => new Enemy(s, {
  fr: 'nemici/bibliotecaria0', w: 16, h: 26, hp: 2, k: 0, ira: 0, fi: undefined,
  ai(gm) {
    const p = gm.p, d = p.cx - this.x - 8, dy = p.cy - this.y - 13; this.k++; this.x = this.x0 + Math.sin(this.t * .012) * 30; this.y = this.y0 - 4 + Math.sin(this.t * .05) * 5; this.face = sign(d) || -1;
    const rumore = gm.wd.shots.some(z => z.from === 'p') || (p.vy < -3 && !p.low); if (rumore && Math.abs(d) < 130 && this.k > 90) { this.k = 0; sfx('spray'); gm.pop(this.x + 8, this.y - 8, 'SHHH!', 'c'); const m = Math.hypot(d, dy) || 1; for (let i = 0; i < 3; i++) tira(gm, { kind: 'shh', chi: 'ω', x: this.x + 4, y: this.y + 8, vx: d / m * 1.5, vy: dy / m * 1.5 + (i - 1) * .35, wait: i * 7 + 1, art: (q, X, Y) => text('SHH'[i], X, Y, 'c', 'n') }); }
  },
  draw(gm, cx, cy) { sprFeet('nemici/bibliotecaria0', this.x + 8 - cx, this.y + 26 - cy, this.face > 0, this.flash & 2 ? PAL.w : null); },
});
// ---------- Gola: il cuoco che lancia polpette ----------
MAKE['ι'] = s => new Enemy(s, {
  fr: 'nemici/cuoco', w: 16, h: 28, hp: 2, k: 30,
  ai(gm) { const p = gm.p, d = p.cx - this.x - 8; this.k++; if (this.k > 110 && (this.k > 112 || Math.abs(d) < 150)) { if (this.k < 114) this.face = sign(d) || this.face; if (this.k === 126) { sfx('ghianda'); const T = 46; tira(gm, { kind: 'polpettona', chi: 'ι', solid: true, x: this.x + 4, y: this.y, w: 9, h: 9, vx: clamp(d / T, -3, 3), vy: -2.7, g: .11, art: (q, x, y, t) => { rect(x + 1, y, 7, 9, 'k'); rect(x, y + 1, 9, 7, 'k'); rect(x + 1, y + 1, 7, 7, 'R'); rect(x + 2, y + 1, 4, 3, 'r'); rect(x + 2 + ((t >> 2) & 3), y + 5, 2, 2, 'B'); } }); } if (this.k > 146) this.k = 0; return; } if (this.k > 146) this.k = 0; walker(this, gm, .55); },
  fi() { return this.k > 124 ? 1 : 0; },
  draw(gm, cx, cy) { sprFeet('nemici/cuoco' + this.fi(), this.x + 8 - cx, this.y + 29 - cy - (this.k <= 110 && (this.t >> 3) & 1 ? 1 : 0), this.face > 0, this.flash & 2 ? PAL.w : null); },
});
// ---------- rana di palude: salta verso di te ----------
MAKE['ν'] = s => new Enemy(s, { fr: 'nemici/rana', w: 18, h: 14, k: 0, ai(gm) { const p = gm.p; this.k++; this.vy = Math.min((this.vy || 0) + .2, 4); if (this.ground && this.k > 70) { this.k = 0; this.face = sign(p.cx - this.x - 9) || 1; this.vy = -4.1; this.sal = this.face * 1.3; sfx('struscia'); } gm.wd.move(this, this.ground ? 0 : this.sal || 0, this.vy); if (this.ground) this.vy = 0; if (this.head && this.vy < 0) this.vy = 0; }, fi() { return this.ground ? 0 : 1; } });
// ---------- Lussuria: cuori alati che ti ronzano intorno, e trombe d'aria ----------
MAKE['υ'] = s => new Enemy(s, { fr: 'nemici/cuore', w: 18, h: 13, ai(gm) { const p = gm.p, dx = p.cx - this.x - 9, dy = p.cy - 10 - this.y; this.face = -(sign(dx) || 1); if (Math.abs(dx) < 140) { const m = Math.hypot(dx, dy) || 1; this.vx += dx / m * .035; this.vy += dy / m * .035; const v = Math.hypot(this.vx, this.vy); if (v > 1.15) { this.vx *= 1.15 / v; this.vy *= 1.15 / v; } } else { this.vx *= .97; this.vy *= .97; } this.x += this.vx + gm.wd.vento * .5; this.y += this.vy + Math.sin(this.t * .15) * .5; if (Math.abs(this.x - this.x0) > 260) { this.vx -= sign(this.x - this.x0) * .1; } }, fi() { return (this.t >> 3) & 1; } });
MAKE['ο'] = s => new Enemy(s, { fr: 'nemici/bufera', w: 20, h: 22, hp: 3, stomp: false, ai(gm) { const v = gm.wd.vento; if (v) this.face = sign(v); this.vy = Math.min((this.vy || 0) + .3, 4); walker(this, gm, .6 + Math.abs(v) * .8); const p = gm.p, d = Math.abs(p.cx - this.x - 10); if (d < 60 && Math.abs(p.cy - this.y - 11) < 50 && !p.dead && !p.angel) p.vx += sign(this.x + 10 - p.cx) * .035; if (this.t % 10 === 0) gm.wd.part(this.x + rnd(20), this.y + 20, rnd(2) - 1, -1.2, 20, { c: 'w', s: 2 }); }, fi() { return (this.t >> 2) & 1; } });
export const NOMI_NEMICI = { c: 'CHERUBINO', t: 'TRONCO', b: 'PIPISTRELLO', m: 'MOSCONE', f: 'PESCE LISCA', d: 'DIAVOLETTO', n: 'METRONOTTE', r: 'CRITICO', s: 'TURISTA', u: 'BUROCRATE', x: 'LIBRO CATTIVO', π: 'DIAVOLO POMPIERE', α: 'ARPIA LADRA', σ: 'STATUA', τ: 'TRONCO A CANNONE', δ: 'DANNATO IN FILA', ρ: 'PAPARAZZO', ω: 'BIBLIOTECARIA', ι: 'CUOCO', ν: 'RANA', υ: 'CUORE ALATO', ο: 'TROMBA D\'ARIA', buco: 'IL BURRONE', spine: 'LE SPINE', nota: 'UNA NOTA STONATA', chiave: 'LE CHIAVI DI PIETRO', forca: 'UNA FORCA', carta: 'UNA STRONCATURA', foglio: 'UN MODULO', terra: 'IL TERRENO', moneta: 'GLI SPICCIOLI', maroso: 'UN\'ONDATA', boss: 'IL BOSS' };
