// Protagonisti, nemici, oggetti e proiettili.
import { g, W, H, PAL, spr, sprBody, sprFeet, rect, text, textC, pad, hit, rel, save, clamp, sign, rnd, overlap, frameSize } from './core.js';
import { sfx, play } from './audio.js';
import { VERSE, FAINT_LINES, FAINT_BEA } from './levels.js';

const HERO = {
  dante: { w: 10, h: 27, max: 1.5, acc: .1, fric: .14, jump: -4.4, up: .19, down: .3, cut: .5 },
  bea: { w: 10, h: 28, max: 1.85, acc: .14, fric: .16, jump: -4.4, up: .19, down: .3, cut: .5, dbl: -3.9 },
};
export class Player {
  constructor(gm, who) {
    Object.assign(this, HERO[who]); this.gm = gm; this.who = who; this.x = 0; this.y = 0; this.vx = 0; this.vy = 0; this.face = 1; this.nudge = true;
    this.maxHp = 3; this.hp = 3; this.inv = 0; this.hurtT = 0; this.coyote = 0; this.buf = 0; this.anim = 0; this.throwT = 0; this.charge = 0; this.chargeOk = false;
    this.shield = false; this.pen = 0; this.rime = 0; this.terz = 0; this.dead = 0; this.jumps = 0; this.spin = 0; this.idle = 0; this.letter = 0; this.safe = null; this.auto = null; this.pose = null; this.bub = '';
    this.virgil = null; this.vCool = 0; this.hasVirgil = false; this.haloOut = false; this.ground = false; this.riffT = 0; this.angel = 0; this.trans = 0; this.riffPose = 'elettrica';
  }
  place(x, y) { this.x = x - this.w / 2; this.y = y - this.h; this.vx = this.vy = 0; this.safe = { x: this.x, y: this.y }; }
  get cx() { return this.x + this.w / 2; } get cy() { return this.y + this.h / 2; } get feet() { return this.y + this.h; }
  step() {
    const gm = this.gm, wd = gm.wd; this.anim++;
    if (this.inv > 0) this.inv--; if (this.throwT > 0) this.throwT--; if (this.vCool > 0) this.vCool--; if (this.riffT > 0) this.riffT--; if (this.pen > 0) this.pen--;
    if (this.angel > 0) this.stepAngel();
    if (this.dead) { this.dead++; this.vy = Math.min(this.vy + .3, 5); if (this.y < wd.h * 16 + 60) wd.move(this, 0, this.vy); return; }
    const free = gm.control && !this.auto, L = free ? pad.left : this.auto === 'left', R = free ? pad.right : this.auto === 'right';
    const A = free && hit.a, AH = free && pad.a;
    if (this.hurtT > 0) { this.hurtT--; } else {
      const dir = (R ? 1 : 0) - (L ? 1 : 0), m = this.max * (this.auto ? .8 : 1);
      if (dir) { this.face = dir; this.vx += dir * this.acc * (this.vx * dir < 0 ? 2 : 1); this.vx = clamp(this.vx, -m, m); this.idle = 0; }
      else { this.vx = Math.abs(this.vx) < this.fric ? 0 : this.vx - sign(this.vx) * this.fric * (this.ground ? 1 : .5); this.idle++; }
      if (A) this.buf = 7; else if (this.buf > 0) this.buf--;
      if (this.ground) { this.coyote = 7; this.jumps = 0; this.spin = 0; } else if (this.coyote > 0) this.coyote--;
      if (this.angel > 0) { this.buf = 0; if (AH) this.vy = Math.max(this.vy - .42, -2.3); this.jumps = 0; }
      else if (this.buf > 0) {
        if (this.coyote > 0) { this.vy = this.jump; this.coyote = 0; this.buf = 0; this.idle = 0; sfx('salto'); wd.part(this.cx, this.feet, 0, 0, 12, { f: 'fumo' }); }
        else if (this.dbl && this.jumps < 1) { this.vy = this.dbl; this.jumps++; this.buf = 0; this.spin = 24; sfx('doppio'); for (let i = 0; i < 5; i++) wd.part(this.cx + rnd(10) - 5, this.feet, rnd(1) - .5, .6 + rnd(1), 18, { f: 'piuma' }); }
      }
      if (this.vy < -1 && !AH && !this.bounced && free) this.vy *= this.cut;
      if (free) this.attack();
    }
    if (this.vy >= 0) this.bounced = false;
    if (this.spin > 0) this.spin--;
    this.vy = this.angel > 0 ? Math.min(this.vy + .12, 1.1) : Math.min(this.vy + (this.vy < 0 ? this.up : this.down), 4.6);
    if (this.angel > 0 && this.y < 26) { this.y = 26; this.vy = Math.max(0, this.vy); }
    if (this.ride) this.x += this.ride.dx || 0;
    const was = this.ground, vy = this.vy;
    wd.move(this, this.vx, this.vy);
    if (this.hitX) this.vx = 0;
    if (this.head && this.vy < 0) this.vy = 0;
    if (this.ground) {
      if (!was && vy > 2.5) { sfx('atterra'); wd.part(this.cx - 5, this.feet, -.4, 0, 12, { f: 'fumo' }); wd.part(this.cx + 5, this.feet, .4, 0, 12, { f: 'fumo' }); }
      this.vy = 0;
      if (this.ride && this.ride.onRide) this.ride.onRide();
      const tx = Math.floor(this.cx / 16), ty = Math.floor((this.feet + 2) / 16);
      if (!this.ride && wd.at(tx, ty) === '#' && wd.at(tx - 1, ty) === '#' && wd.at(tx + 1, ty) === '#' && wd.at(tx, ty - 1) === '.' && wd.at(tx - 1, ty - 1) !== '^' && wd.at(tx + 1, ty - 1) !== '^') this.safe = { x: this.x, y: this.y };
    }
    this.x = clamp(this.x, wd.cam.lock !== null ? wd.cam.lock + 2 : 2, (wd.cam.lock !== null ? wd.cam.lock + W : wd.w * 16) - this.w - 2);
    if (wd.touching(this, '^')) this.hurt(1, 0, true);
    if (wd.touching(this, 'w') || this.y > wd.h * 16 + 8) this.fall();
    if (this.virgil) this.stepVirgil(); else if (free && hit.c) this.callVirgil();
  }
  attack() {
    const wd = this.gm.wd;
    if (hit.b && this.throwT <= 4) {
      if (this.who === 'dante') {
        if (wd.shots.filter(s => s.kind === 'verso').length < 3) {
          const ch = VERSE[this.letter++ % VERSE.length]; this.throwT = 14; this.idle = 0; sfx('verso');
          wd.shots.push({ kind: 'verso', ch, x: this.cx + this.face * 10 - 4, y: this.y + 9, w: 8, h: 8, vx: this.face * 3.6 + this.vx * .3, vy: 0, life: 42, dmg: 1, pierce: this.pen > 0, gold: this.pen > 0, from: 'p' });
        }
      } else if (this.angel > 0) {
        this.throwT = 8; sfx('corda'); for (const v of [-.7, 0, .7]) wd.shots.push({ kind: 'corda', f: 'plettro', noflip: true, x: this.cx + this.face * 14 - 4, y: this.y + 12, w: 8, h: 8, vx: this.face * 4.6, vy: v, life: 60, dmg: 2, pierce: false, from: 'p' });
      } else if (!this.haloOut) {
        this.haloOut = true; this.throwT = 14; this.idle = 0; sfx('aureola');
        wd.shots.push({ kind: 'aureola', x: this.cx + this.face * 8 - 7, y: this.y + 8, w: 14, h: 9, vx: this.face * 4.4, vy: 0, life: 200, back: 0, dmg: 1, pierce: true, from: 'p', hits: new Map() });
      }
    }
    // Terzina: si carica tenendo premuto, parte al rilascio.
    if (pad.b && this.terz > 0 && !this.angel) { const top = this.who === 'bea' ? this.terz * 34 : 34; if (this.charge < top) { this.charge++; if (this.charge % 34 === 0) sfx('luce'); } } else {
      if (this.charge >= 34 && this.terz > 0) this.unleash(Math.floor(this.charge / 34));
      this.charge = 0;
    }
  }
  unleash(lv = 1) {
    const wd = this.gm.wd; this.terz -= lv; this.throwT = this.who === 'dante' ? 20 : 0;
    if (this.who === 'dante') {
      sfx('boom'); wd.shake = 14;
      for (const a of [-.5, 0, .5]) wd.shots.push({ kind: 'onda', x: this.cx + this.face * 10 - 5, y: this.y + 8, w: 10, h: 10, vx: this.face * 4.2, vy: a, life: 60, dmg: 3, pierce: true, from: 'p', hits: new Map() });
      for (let i = 0; i < 14; i++) wd.part(this.cx, this.cy, rnd(5) - 2.5, -rnd(3), 40, { ch: VERSE[i], c: 'yrwp'[i & 3], g: .12 });
    } else if (lv === 1) {
      // Elettrica classica: un'onda sonora tutt'intorno.
      sfx('riff'); wd.shake = 16; this.riffT = 34; this.riffPose = 'elettrica'; this.gm.pop(this.cx, this.y - 14, 'DRAAANG!', 'r');
      wd.shots.push({ kind: 'riff', x: this.cx, y: this.cy, w: 0, h: 0, vx: 0, vy: 0, r: 6, life: 28, dmg: 3, pierce: true, from: 'p', hits: new Map() });
    } else if (lv === 2) {
      // Infernale: l'onda più colonne di fuoco che corrono davanti a lei.
      sfx('boom'); wd.shake = 26; this.riffT = 44; this.riffPose = 'infernale'; this.gm.pop(this.cx, this.y - 14, 'SKREEEOOOW!', 'o');
      wd.shots.push({ kind: 'riff', x: this.cx, y: this.cy, w: 0, h: 0, vx: 0, vy: 0, r: 6, life: 28, dmg: 3, pierce: true, from: 'p', hits: new Map() });
      for (let i = 0; i < 6; i++) wd.shots.push({ kind: 'fuoco', x: this.cx + this.face * (26 + i * 30) - 9, y: this.feet - 46, w: 18, h: 48, vx: 0, vy: 0, wait: i * 5, life: 40 + i * 5, dmg: 4, pierce: true, from: 'p', hits: new Map() });
    } else this.transform();
  }
  // Angelica: chitarra al cielo, fulmine, ali. Durante la trasformazione il mondo resta fermo.
  transform() { this.trans = 1; this.gm.trans = this; this.vx = 0; sfx('menu'); }
  stepTrans() {
    const t = ++this.trans, wd = this.gm.wd;
    if (t === 22) sfx('eroe');
    if (t === 70) { sfx('tuono'); wd.shake = 30; }
    if (t > 70 && t < 110 && t % 4 === 0) wd.burst(this.cx + 12 * this.face + rnd(20) - 10, this.y - 10 + rnd(30), 5);
    if (t === 132) { this.trans = 0; this.gm.trans = null; this.angel = 660; this.angelSong = this.gm.chase ? 'punk' : this.gm.boss ? 'boss' : this.gm.def.music; play('angelica'); for (const e of wd.ents) if (e.enemy && !e.gone && e.x > wd.cam.x - 20 && e.x < wd.cam.x + W + 20) { this.bolt(e.x + e.w / 2, e.y + e.h); e.hurt(9, 1, this.gm); } if (this.gm.boss && this.gm.boss.vuln) { this.bolt(this.gm.boss.x + this.gm.boss.w / 2, this.gm.boss.y + this.gm.boss.h); this.gm.boss.hurt(4, this.gm); } wd.breakAt(this.cx, this.cy, 90); }
  }
  bolt(x, y) { this.gm.wd.bolts.push({ x, y, t: 12 }); }
  stepAngel() {
    const gm = this.gm, wd = gm.wd; this.angel--; this.inv = Math.max(this.inv, 2); this.haloOut = false;
    if (this.angel % 6 === 0) wd.part(this.cx - this.face * 10 + rnd(8) - 4, this.y + 14, -this.face * .4, .5, 30, { f: 'piuma' });
    if (this.angel % 46 === 0) { let b = null, bd = 170; for (const e of wd.ents) if (e.enemy && !e.gone && !e.ghost && e.x > wd.cam.x && e.x < wd.cam.x + W) { const d = Math.abs(e.x - this.cx); if (d < bd) { bd = d; b = e; } } if (b) { this.bolt(b.x + b.w / 2, b.y + b.h); sfx('tuono'); b.hurt(5, this.face, gm); } else if (gm.boss && gm.boss.vuln) { this.bolt(gm.boss.x + gm.boss.w / 2, gm.boss.y + gm.boss.h); sfx('tuono'); gm.boss.hurt(2, gm); } }
    for (const e of wd.ents) if (e.enemy && !e.gone && !e.ghost && overlap(e, { x: this.x - 8, y: this.y - 6, w: this.w + 16, h: this.h + 8 })) e.hurt(5, this.face, gm);
    if (this.angel === 0) { this.inv = 90; wd.burst(this.cx, this.cy, 10, 'piuma'); sfx('svanisce'); play(this.angelSong); }
  }
  addRima() { this.rime++; save.florins += 0; if (this.rime % 3 === 0) { if (this.terz < 3) this.terz++; sfx('terzina'); this.gm.pop(this.cx, this.y - 6, 'TERZINA!', 'y'); } else sfx('rima'); }
  hurt(n, dir, spike) {
    if (this.inv > 0 || this.dead || this.gm.over) return;
    if (this.shield) { this.shield = false; this.inv = 70; sfx('svanisce'); this.gm.wd.burst(this.cx, this.cy, 8, 'foglia'); return; }
    if (this.virgil && this.virgil.guard) { this.virgil.guard = false; this.inv = 60; sfx('luce'); this.gm.wd.burst(this.cx, this.cy, 8); return; }
    this.gm.hits++; if (!save.easy) this.hp -= n;
    this.inv = 90; this.hurtT = 20; this.vy = -2.8; this.vx = (dir || -this.face) * 1.6; this.charge = 0; this.gm.wd.shake = 8; this.gm.stop = 5; sfx('ahi');
    if (this.hp <= 0) this.faint();
  }
  fall() {
    if (this.dead) return; const wd = this.gm.wd; if (this.angel > 0) { this.y = wd.h * 16 - 70; this.vy = -2.3; return; } sfx('splash'); this.gm.hits++;
    for (let i = 0; i < 8; i++) wd.part(this.cx, wd.h * 16 - 20, rnd(3) - 1.5, -2 - rnd(2), 40, { f: 'goccia', g: .18 });
    if (!save.easy) this.hp--;
    if (this.hp <= 0) { this.faint(); return; }
    this.x = this.safe.x; this.y = this.safe.y; this.vx = this.vy = 0; this.inv = 110; this.gm.flash = 10; sfx('ahi');
    if (this.haloOut) { this.haloOut = false; wd.shots = wd.shots.filter(s => s.kind !== 'aureola'); }
    if (this.gm.chase) this.gm.chase.x = Math.min(this.gm.chase.x, this.x - 120);
  }
  faint() {
    if (this.dead) return; this.dead = 1; this.hp = 0; save.faints++; this.vx = 0; this.virgil = null; play('svenuto');
    this.gm.onFaint((this.who === 'dante' ? FAINT_LINES : FAINT_BEA)[save.faints % (this.who === 'dante' ? FAINT_LINES : FAINT_BEA).length]);
  }
  callVirgil() {
    if (!this.hasVirgil) return;
    if (this.vCool > 0) { sfx('no'); return; }
    this.virgil = { t: 0, x: this.cx - this.face * 20, y: this.feet, guard: true, face: this.face }; this.gm.wd.reveal = 420; sfx('luce'); this.gm.wd.burst(this.virgil.x, this.virgil.y - 16, 8);
    this.gm.pop(this.virgil.x, this.y - 12, ['DI NUOVO?', 'ECCOMI. PURTROPPO.', 'TE L\'AVEVO DETTO.', 'GUARDA AVANTI.', 'STAVO LEGGENDO.'][Math.floor(rnd(5))], 'w');
  }
  stepVirgil() {
    const v = this.virgil; v.t++; const tx = this.cx - this.face * 20; v.moving = Math.abs(tx - v.x) > 1; v.x += clamp(tx - v.x, -2, 2); v.y += clamp(this.feet - v.y, -4, 4); v.face = this.face;
    this.gm.wd.reveal = Math.max(this.gm.wd.reveal, 420 - v.t);
    if (v.t > 420) { this.gm.wd.burst(v.x, v.y - 16, 8); this.virgil = null; this.vCool = 420; }
  }
  frame() {
    const w = this.who + '/';
    if (this.pose) return w + this.pose;
    if (this.dead) return this.dead < 26 || !this.ground ? w + 'colpito' : w + (this.who === 'dante' ? 'svenuto' : 'colpito');
    if (this.hurtT > 0) return w + 'colpito';
    if (this.trans) return w + (this.trans < 22 ? 'piega' : 'alza');
    if (this.angel > 0) return w + (this.angel < 90 && (this.angel >> 2) & 1 ? 'salto' : this.throwT > 0 ? 'strimpella' : Math.abs(this.vx) > 1.2 && !this.ground ? 'sfreccia' : 'vola' + ((this.anim >> 3) & 1));
    if (this.riffT > 0) return w + this.riffPose;
    if (this.throwT > 4) return w + 'lancia';
    if (this.spin > 0) return w + 'gira';
    if (!this.ground) return w + (this.vy < .4 ? 'salto' : this.who === 'dante' ? 'cade' : 'salto');
    if (Math.abs(this.vx) > .25) return w + 'corsa' + (Math.floor(this.x / (this.who === 'dante' ? 9 : 11)) & 3);
    return w + 'fermo' + (this.idle > 110 && (this.idle % 220) > 150 ? 1 : 0);
  }
  draw(cx, cy) {
    if (this.virgil) {
      const v = this.virgil, k = v.t < 10 || v.t > 380;
      if (!k || (v.t >> 1) & 1) sprBody('virgilio/' + (v.t < 40 || v.t % 160 > 130 ? 'lanterna' : v.moving ? 'corsa' + ((v.t >> 3) & 1) : v.t > 330 ? 'clessidra' : 'fermo0'), v.x - cx, v.y - cy, v.face < 0);
    }
    if (this.inv > 0 && !this.dead && !this.angel && (this.inv >> 1) & 1 && !this.hurtT) return;
    let f = this.frame(), flip = this.face < 0, X = this.cx - cx, Y = this.feet - cy + 1;
    const lv = Math.floor(this.charge / 34), tint = lv && (this.anim >> 2) & 1 ? (lv === 1 ? PAL.y : lv === 2 ? PAL.o : PAL.w) : this.hurtT > 16 && !this.dead ? PAL.w : null;
    if (f.endsWith('/gira')) { const k = (this.spin >> 2) & 3; const [a, b] = frameSize(f); spr(f, X - (a >> 1), Y - 30, k === 1 || k === 2 ? !flip : flip, tint, k >= 2); }
    else sprBody(f, X, Y, flip, tint);
    // L'aureola è disegnata nei fotogrammi: quando è in volo la si toglie.
    if (this.shield) { const a = this.anim * .08; for (let i = 0; i < 4; i++) spr('foglia', X + Math.cos(a + i * 1.57) * 17 - 2, Y - 15 + Math.sin(a + i * 1.57) * 15 - 2); }
    if (this.virgil && this.virgil.guard && (this.anim >> 2) & 1) { g.strokeStyle = PAL.c; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + this.anim * .05; rect(X + Math.cos(a) * 20, Y - 16 + Math.sin(a) * 20, 2, 2, 'c'); } }
    if (this.charge > 6) {
      const n = this.who === 'bea' ? this.terz : 1, wT = n * 16; rect(X - wT / 2 - 1, Y - 48, wT + 1, 5, 'k');
      for (let i = 0; i < n; i++) rect(X - wT / 2 + i * 16, Y - 47, clamp((this.charge - i * 34) / 34, 0, 1) * 15, 3, 'yow'[i]);
      if (this.who === 'bea' && lv) { const ic = 'scena/chitarra' + ['r', 'f', 'a'][lv - 1], [q, h] = frameSize(ic); spr(ic, X - (q >> 1), Y - 52 - h + ((this.anim >> 3) & 1)); }
    }
    if (this.angel > 0) { rect(X - 17, Y - 52, 34, 4, 'k'); rect(X - 16, Y - 51, 32 * this.angel / 660, 2, (this.anim >> 2) & 1 ? 'y' : 'w'); }
  }
}

// ---------- proiettili ----------
export function stepShots(gm) {
  const wd = gm.wd, p = gm.p;
  for (const s of wd.shots) {
    s.life--; s.t = (s.t || 0) + 1; s.x += s.vx; s.y += s.vy; if (s.g) s.vy += s.g;
    if (s.kind === 'verso') s.y += Math.sin(s.t * .5) * .5;
    if (s.wait > 0) { s.wait--; if (s.wait === 0) { sfx('colpo'); if (wd.breakAt(s.x + 9, s.y + 24, 20)) sfx('botta'); } continue; }
    if (s.kind === 'aureola') {
      if (s.t > 13 || (Math.sign(s.vx) !== 0 && wd.isSolid(Math.floor((s.x + (s.vx > 0 ? s.w : 0)) / 16), Math.floor((s.y + 4) / 16)))) s.back = 1;
      if (s.back) { const ax = p.cx - s.x - 7, ay = p.y + 4 - s.y, d = Math.hypot(ax, ay) || 1, v = Math.min(5.2, 1 + (s.t - 10) * .3); s.vx = ax / d * v; s.vy = ay / d * v; if (d < 12) { s.life = 0; p.haloOut = false; } if (s.life <= 1) p.haloOut = false; }
      if (!(s.t % 14)) s.hits.clear();
      for (const e of wd.ents) if (e.item && overlap(s, e)) e.take(gm);
    }
    if (s.kind === 'riff') { s.r += 3.4; s.x = p.cx - s.r; s.y = p.cy - s.r; s.w = s.h = s.r * 2; wd.breakAt(p.cx, p.cy, s.r * .8) && sfx('botta'); }
    if (s.kind === 'onda') { if (wd.breakAt(s.x + 5, s.y + 5, 10)) sfx('botta'); }
    else if (s.from === 'p' && s.kind === 'verso' && wd.isSolid(Math.floor((s.x + 4) / 16), Math.floor((s.y + 4) / 16))) { s.life = 0; wd.part(s.x + 4, s.y + 4, 0, 0, 8, { f: 'scintilla' }); if (wd.at(Math.floor((s.x + 4) / 16), Math.floor((s.y + 4) / 16)) === 'X') sfx('no'); }
    if (s.from === 'e' && s.solid && wd.isSolid(Math.floor((s.x + s.w / 2) / 16), Math.floor((s.y + s.h) / 16))) { if (s.bounce) { s.y = Math.floor((s.y + s.h) / 16) * 16 - s.h; s.vy = -s.bounce; } else { s.life = 0; wd.part(s.x + 4, s.y + 4, 0, 0, 10, { f: 'fumo' }); } }
    if (s.from === 'p') {
      for (const e of wd.ents) if (e.enemy && !e.gone && !e.ghost && overlap(s, e) && !(s.hits && s.hits.has(e))) { if (s.hits) s.hits.set(e, 1); e.hurt(s.dmg * (s.gold ? 2 : 1), sign(s.vx) || sign(e.x - p.x), gm); if (!s.pierce) { s.life = 0; break; } }
      if (gm.boss && !gm.boss.gone && gm.boss.vuln && overlap(s, gm.boss) && !(s.hits && s.hits.has(gm.boss))) { if (s.hits) s.hits.set(gm.boss, 1); gm.boss.hurt(s.dmg, gm); if (!s.pierce) s.life = 0; }
      if (s.kind !== 'riff') for (const q of wd.shots) if (q.from === 'e' && !q.hard && overlap(s, q)) { q.life = 0; if (!s.pierce) s.life = 0; wd.part(q.x + 4, q.y + 4, 0, 0, 10, { f: 'scintilla' }); sfx('colpo'); }
    } else if (overlap(s, { x: p.x + 1, y: p.y + 3, w: p.w - 2, h: p.h - 4 })) { p.hurt(1, sign(s.vx)); if (!s.hard) s.life = 0; }
  }
  wd.shots = wd.shots.filter(s => s.life > 0 && s.x > wd.cam.x - 90 && s.x < wd.cam.x + W + 90 && s.y < wd.h * 16 + 40);
  if (p.haloOut && !wd.shots.some(s => s.kind === 'aureola')) p.haloOut = false;
}
export function drawShots(gm, cx, cy) {
  for (const s of gm.wd.shots) {
    const X = s.x - cx, Y = s.y - cy, f = ((s.t || 0) >> 2) & 1;
    if (s.wait > 0) continue;
    if (s.kind === 'fuoco') { const [q, h] = frameSize('scena/fuoco'); spr('scena/fuoco', X + 9 - q / 2, Y + 50 - h, f); continue; }
    if (s.kind === 'verso') { rect(X - 1, Y - 1, 10, 9, 'k'); text(s.ch, X + .5, Y, s.gold ? (f ? 'w' : 'y') : f ? 'y' : 'w'); }
    else if (s.kind === 'aureola') { if (f) spr('aureola0', X, Y); else spr('aureola1', X + 4, Y - 1); }
    else if (s.kind === 'onda') spr('onda0', X, Y, f);
    else if (s.kind === 'riff') { for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283; rect(X + s.r + Math.cos(a) * s.r, Y + s.r + Math.sin(a) * s.r, 3, 3, (i + f) & 1 ? 'y' : 'r'); } }
    else if (s.art) s.art(s, X, Y, s.t || 0);
    else if (s.f) { const [a, b] = frameSize(s.f); spr(s.f, X + s.w / 2 - a / 2, Y + s.h / 2 - b / 2, s.vx > 0 && !s.noflip, null, s.spin && (s.t >> 3) & 1); }
    else rect(X, Y, s.w, s.h, s.c || 'w');
  }
}

// ---------- oggetti ----------
const ITEM = { o: 'icone/rima', $: 'icone/fiorino', P: 'icone/pagina', T: 'icone/toppa', '+': 'icone/schiacciata', L: 'icone/alloro', N: 'icone/penna', H: 'icone/cuore', O: 'icone/fiorino' };
class Item {
  constructor(s, f) { this.item = true; this.s = s; this.c = s.c; this.f = f; this.x = s.x - 7; this.y = s.y - 15; this.w = 14; this.h = 14; this.t = Math.floor(s.x / 7); this.by = this.y; }
  step(gm) { this.t++; if (overlap(this, gm.p) && !gm.p.dead) this.take(gm); }
  take(gm) {
    if (this.gone) return; this.gone = true; this.s.dead = true; const p = gm.p, wd = gm.wd; wd.part(this.x + 7, this.y + 7, 0, 0, 14, { f: 'scintilla' });
    switch (this.c) {
      case 'o': p.addRima(); break;
      case '$': save.florins++; sfx('fiorino'); break;
      case 'P': { const k = gm.def.id; save.pages[k] = (save.pages[k] || 0) | (1 << this.s.idx); sfx('pagina'); gm.pop(p.cx, p.y - 8, 'PAGINA PERDUTA!', 'e'); break; }
      case 'T': save.patches[gm.def.id] = 1; sfx('pagina'); gm.pop(p.cx, p.y - 8, 'TOPPA PUNK!', 'p'); break;
      case '+': p.hp = Math.min(p.maxHp, p.hp + 1); sfx('cura'); gm.pop(p.cx, p.y - 8, '+ CORAGGIO', 'r'); break;
      case 'L': p.shield = true; sfx('cura'); gm.pop(p.cx, p.y - 8, 'ALLORO: UN COLPO GRATIS', 'g'); break;
      case 'N': p.pen = 1200; sfx('cura'); gm.pop(p.cx, p.y - 8, 'PENNA D\'ORO!', 'y'); break;
      case 'H': p.maxHp++; p.hp = p.maxHp; sfx('cura'); gm.pop(p.cx, p.y - 8, 'CUORE ARDENTE!', 'r'); break;
      case 'O': gm.obol = true; sfx('pagina'); gm.pop(p.cx, p.y - 8, 'L\'OBOLO!', 'y'); break;
    }
  }
  draw(gm, cx, cy) {
    const y = this.y + Math.round(Math.sin(this.t * .07) * 2) - cy, x = this.x - 1 - cx;
    if (this.c === '$' || this.c === 'O') { const k = (this.t >> 3) & 3; if (k === 0) spr(this.f, x, y); else { const w = k === 2 ? 3 : 8; rect(x + 8 - w / 2 - 1, y + 1, w + 2, 14, 'k'); rect(x + 8 - w / 2, y + 2, w, 12, 'y'); rect(x + 8 + w / 2 - 1, y + 2, 1, 12, 'o'); } if (this.c === 'O' && this.t % 30 < 8) spr('scintilla0', x + 10, y - 2); return; }
    spr(this.f, x, y); if (this.t % 90 < 8) spr('scintilla' + ((this.t >> 2) & 1), x + 9, y);
  }
}
// ---------- piattaforme mobili ----------
class Plat {
  constructor(s, gm, vert) { this.plat = true; this.s = s; this.vert = vert; const raft = gm.def.id === 'acheronte' && !vert; this.f = raft ? 'scena/zattera' : gm.def.plat; const [a] = frameSize(this.f); this.fw = a; this.w = raft ? a - 4 : 48; this.h = 8; this.x0 = s.x - this.w / 2; this.y0 = s.y - 14; this.x = this.x0; this.y = this.y0; this.raft = raft; this.dx = this.dy = 0; }
  step(gm) {
    const t = gm.wd.t * .017, a = Math.sin(t + this.x0 * .01); const ox = this.x, oy = this.y;
    if (this.vert) this.y = Math.round(this.y0 + a * 26); else this.x = Math.round(this.x0 + a * 40);
    if (this.raft) this.y = this.y0 + (Math.sin(gm.wd.t * .06) > 0 ? 1 : 0);
    this.dx = this.x - ox; this.dy = this.y - oy;
  }
  draw(gm, cx, cy) { if (this.raft) spr(this.f, this.x - 2 - cx, this.y - 4 - cy); else spr(this.f, this.x - cx, this.y - cy); }
}
class Vanish {
  constructor(s) { this.plat = true; this.s = s; this.x = s.x - 8; this.y = s.y - 14; this.w = 32; this.h = 8; this.dx = this.dy = 0; this.t = -1; this.gone = false; }
  onRide() { if (this.t < 0) { this.t = 0; sfx('svanisce'); } }
  step(gm) { if (this.t >= 0) { this.t++; if (this.t === 46) { this.gone = true; gm.wd.part(this.x + 16, this.y + 5, 0, 0, 14, { f: 'fumo' }); } if (this.t > 150) { this.t = -1; this.gone = false; } } }
  draw(gm, cx, cy) { if (this.gone) return; const j = this.t > 0 && this.t < 46 ? (this.t >> 1) & 1 : 0; spr(this.t > 26 && (this.t >> 2) & 1 ? 'nuvola2' : 'nuvola', this.x - cx + j, this.y - 2 - cy); }
}
// ---------- arredi con funzione ----------
class Prop {
  constructor(s, k) { this.s = s; this.k = k; this.x = s.x; this.y = s.y; this.w = 1; this.h = 1; this.on = false; this.t = 0; }
  step(gm) {
    const p = gm.p, d = Math.abs(p.cx - this.x), near = d < 14 && Math.abs(p.feet - this.y) < 26; this.t++;
    if (this.k === 'i') { if (near && !p.dead) gm.hint = gm.def.signs[this.s.sign] || ''; }
    else if (this.k === 'G') { if (near && !this.on && !p.dead) { for (const e of gm.wd.ents) if (e.k === 'G') e.on = false; this.on = true; this.t = 0; gm.check = { x: this.x, y: this.y }; p.hp = p.maxHp; sfx('spray'); gm.pop(this.x, this.y - 40, 'SALVATO', 'p'); } }
    else if (this.k === 'h') { if (d < 13 && p.vy > .5 && p.feet > this.y - 18 && p.feet < this.y) { p.vy = -6.6; p.bounced = true; p.jumps = 0; p.ground = false; this.t = 0; this.on = true; sfx('molla'); for (let i = 0; i < 3; i++) gm.wd.part(this.x, this.y - 16, rnd(2) - 1, -1, 30, { f: 'nota' }); } if (this.on && this.t > 16) this.on = false; }
    else if (this.k === 'l') { if (!this.on) for (const s of gm.wd.shots) if (s.from === 'p' && overlap(s, { x: this.x - 8, y: this.y - 20, w: 16, h: 20 })) { this.on = true; sfx('leva'); gm.wd.openDoor(); gm.wd.shake = 10; gm.pop(this.x, this.y - 26, 'CLANG!', 'y'); break; } }
  }
  draw(gm, cx, cy) {
    const X = this.x - cx, Y = this.y - cy + 1; if (X < -80 || X > W + 80) return;
    if (this.k === 'i') sprFeet('scena/cartello', X, Y);
    else if (this.k === 'h') { sprFeet('scena/arpa', X + (this.on ? ((this.t >> 1) & 1 ? 1 : -1) : 0), Y); }
    else if (this.k === 'l') { const [a, b] = frameSize('scena/leva'); spr('scena/leva', X - (a >> 1), Y - b, this.on); }
    else if (this.k === 'G') {
      // Graffito di Beatrice: un'aureola con la A di anarchia, spruzzata in rosa.
      const c = this.on ? 'p' : 'd', n = this.on ? Math.min(20, this.t) : 20; rect(X - 13, Y - 27, 26, 24, 'k'); rect(X - 12, Y - 26, 24, 22, this.on ? 'n' : 'l'); rect(X - 2, Y - 4, 4, 4, 'k');
      const px = [[-6, -23, 12, 2], [-8, -21, 2, 2], [6, -21, 2, 2], [-6, -19, 12, 2], [-1, -17, 3, 3], [-3, -14, 3, 4], [2, -14, 3, 4], [-6, -11, 13, 2], [-5, -9, 3, 3], [4, -9, 3, 3]];
      px.slice(0, Math.ceil(n / 2)).forEach(([a, b, w, h]) => rect(X + a, Y + b, w, h, c));
    }
  }
}
const DECO = { C: 'scena/colonna', k: 'scena/cespuglio', a: 'scena/albero', R: 'scena/braciere', Y: 'scena/lampione', q: 'scena/lapide' };
class Deco { constructor(s) { this.s = s; this.x = s.x; this.y = s.y; this.w = 1; this.h = 1; this.f = DECO[s.c]; this.deco = true; } step() { } draw(gm, cx, cy) { sprFeet(this.f, this.x - cx, this.y - cy + 1); if (this.s.c === 'R' && !(gm.wd.t % 9)) gm.wd.part(this.x + rnd(8) - 4, this.y - 20, 0, -.6, 20, { c: 'y', s: 1 }); } }

// ---------- nemici ----------
class Enemy {
  constructor(s, o) { Object.assign(this, { enemy: true, s, vx: 0, vy: 0, t: Math.floor(rnd(60)), face: -1, hp: 1, flash: 0, dmg: 1, stomp: true }, o); this.x = s.x - this.w / 2; this.y = s.y - this.h; this.x0 = this.x; this.y0 = this.y; }
  hurt(n, dir, gm) {
    this.hp -= n; this.flash = 6; gm.stop = 3;
    if (this.hp <= 0) { this.gone = true; this.s.dead = true; sfx('colpo'); gm.wd.part(this.x + this.w / 2, this.y + this.h / 2, 0, 0, 20, { f: 'fumo' }); gm.wd.burst(this.x + this.w / 2, this.y + this.h / 2, 5); if (rnd() < .3) gm.wd.ents.push(new Item({ c: rnd() < .22 ? '+' : '$', x: this.x + this.w / 2, y: this.y + this.h }, 0)); const it = gm.wd.ents[gm.wd.ents.length - 1]; if (it.item && !it.f) { it.f = ITEM[it.c]; it.s.temp = true; } gm.kills++; }
    else { sfx('colpo'); this.x += dir * 3; }
  }
  touch(gm) {
    const p = gm.p; if (p.dead || this.gone) return;
    if (!overlap(this, { x: p.x + 1, y: p.y + 2, w: p.w - 2, h: p.h - 2 })) return;
    if (this.stomp && p.vy > .6 && p.feet - this.y < 11) { p.vy = pad.a ? -4.4 : -3; p.bounced = true; p.jumps = 0; p.y = this.y - p.h; this.hurt(1, 0, gm); return; }
    p.hurt(this.dmg, sign(p.cx - this.x - this.w / 2) || 1);
  }
  step(gm) { this.t++; if (this.flash > 0) this.flash--; this.ai(gm); this.touch(gm); }
  draw(gm, cx, cy) { sprFeet(this.fr + (this.fi ? this.fi() : (this.t >> 3) & 1), this.x + this.w / 2 - cx, this.y + this.h - cy + 1, this.face > 0, this.flash & 2 ? PAL.w : null); }
}
function walker(e, gm, sp) {
  const wd = gm.wd; e.vy = Math.min((e.vy || 0) + .3, 4); wd.move(e, e.face * sp, e.vy); if (e.ground) e.vy = 0;
  if (e.hitX) e.face *= -1;
  else if (e.ground) { const ax = Math.floor((e.face > 0 ? e.x + e.w + 2 : e.x - 2) / 16), ay = Math.floor((e.y + e.h + 4) / 16); if (!wd.isSolid(ax, ay) && wd.at(ax, ay) !== '=' || wd.at(ax, ay - 1) === '^') e.face *= -1; }
}
const MAKE = {
  c: s => new Enemy(s, { fr: 'nemici/cherubo', w: 16, h: 16, ai(gm) { const p = gm.p; this.x = this.x0 + Math.sin(this.t * .02) * 34; this.y = this.y0 + Math.sin(this.t * .05) * 8; this.face = sign(p.cx - this.x) || -1; this.sh = this.t % 130; if (this.sh === 0 && Math.abs(p.cx - this.x) < 130 && gm.wd.t > 60) { const d = Math.hypot(p.cx - this.x, p.cy - this.y) || 1; sfx('telefono'); gm.wd.shots.push({ kind: 'nota', f: 'nota', noflip: true, x: this.x, y: this.y + 4, w: 7, h: 7, vx: (p.cx - this.x) / d * 1.3, vy: (p.cy - this.y) / d * 1.3, life: 160, from: 'e' }); } }, fi() { return this.sh < 24 ? 1 : 0; } }),
  t: s => new Enemy(s, { fr: 'nemici/tronco', w: 16, h: 17, hp: 2, ai(gm) { walker(this, gm, .45); } }),
  b: s => new Enemy(s, { fr: 'nemici/pipistrello', w: 14, h: 12, st: 0, ai(gm) { const p = gm.p; if (!this.st) { if (Math.abs(p.cx - this.x) < 92) { this.st = 1; this.face = sign(p.cx - this.x) || -1; this.k = 0; sfx('verso'); } } else { this.k++; this.x += this.face * 1.35; this.y = this.y0 + Math.min(this.k * 1.1, clamp(p.cy - 6 - this.y0, 10, 90)) + Math.sin(this.k * .12) * 12; if (this.k > 260) this.gone = true; } }, fi() { return this.st ? (this.t >> 2) & 1 : 1; } }),
  m: s => new Enemy(s, { fr: 'nemici/mosca', w: 16, h: 13, ai(gm) { const p = gm.p, k = this.t % 120; this.face = sign(p.cx - this.x) || -1; if (k === 0) { this.tx = clamp(p.cx - 8, this.x0 - 70, this.x0 + 70); this.ty = clamp(p.y - 4, this.y0 - 10, this.y0 + 60); sfx('voce3'); } if (this.tx !== undefined && k < 50) { this.x += (this.tx - this.x) * .06; this.y += (this.ty - this.y) * .06; } else { this.x += Math.sin(this.t * .3) * .6; this.y += Math.cos(this.t * .2) * .6 + (this.y0 - this.y) * .015; } }, fi() { return (this.t >> 1) & 1; } }),
  f: s => new Enemy(s, { fr: 'nemici/pesce', w: 16, h: 15, stomp: true, ai(gm) { const k = this.t % 130; if (k === 0) { this.y = this.y0 + 18; this.vy = -5.4; sfx('splash'); for (let i = 0; i < 4; i++) gm.wd.part(this.x + 8, this.y0 - 4, rnd(2) - 1, -1.5 - rnd(1.5), 26, { f: 'goccia', g: .15 }); } if (k < 100) { this.y += this.vy; this.vy += .15; this.ghost = false; if (this.y > this.y0 + 24) { this.y = this.y0 + 24; this.ghost = true; } } else this.ghost = true; } }),
  d: s => new Enemy(s, { fr: 'boss/diavolo', w: 16, h: 26, hp: 3, stomp: true, ai(gm) { const p = gm.p, d = Math.abs(p.cx - this.x); this.k = (this.k || 0) + 1; if (this.k > 110 && d < 130 && Math.abs(p.feet - this.y - this.h) < 50) { this.face = sign(p.cx - this.x) || -1; if (this.k === 130) { sfx('aureola'); gm.wd.shots.push({ kind: 'forca', c: 'l', f: 'forca', x: this.x, y: this.y + 8, w: 10, h: 6, vx: this.face * 2, vy: 0, life: 120, from: 'e' }); } if (this.k > 146) this.k = 0; } else { if (this.k > 146) this.k = 0; walker(this, gm, .55); } }, fi() { return this.k > 110 ? 1 : (this.t >> 4) & 1 ? 0 : 0; } }),
};
MAKE['~'] = s => new Vanish(s);
export function makeEntity(s, gm) {
  if (ITEM[s.c]) return new Item(s, ITEM[s.c]);
  if (MAKE[s.c]) return MAKE[s.c](s);
  if (s.c === 'Z') return new Plat(s, gm, false);
  if (s.c === 'z') return new Plat(s, gm, true);
  if ('iGhl'.includes(s.c)) return new Prop(s, s.c);
  if (DECO[s.c]) return new Deco(s);
  return null;
}
export const ENEMY_CHARS = 'ctbmfd';
