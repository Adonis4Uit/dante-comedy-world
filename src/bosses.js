// San Pietro (inseguimento), le tre fiere, Caronte.
import { W, H, PAL, spr, sprFeet, sprBody, rect, text, clamp, sign, rnd, overlap, frameSize } from './core.js';
import { sfx, play } from './audio.js';
import { makeEntity } from './actors.js';
import { ono } from './ospiti.js';

export class Pietro {
  constructor(gm) { this.gm = gm; this.x = gm.wd.cam.x - 50; this.y = gm.p.feet; this.t = 0; this.k = 0; }
  step() {
    const gm = this.gm, p = gm.p; this.t++;
    if (p.dead) return;
    const sp = p.max * (this.t < 60 ? .5 : .84); this.x += sp; this.x = Math.max(this.x, gm.wd.cam.x - 46);
    this.y += clamp(p.feet - this.y, -1.6, 1.6);
    const d = p.cx - this.x; if (d > 34 && d < 230) this.k++;
    if (this.k === 96) sfx('voce3');
    if (this.k > 118) { this.k = 0; sfx('aureola'); gm.wd.shots.push({ kind: 'chiave', f: 'chiave0', spin: true, x: this.x + 14, y: this.y - 34, w: 11, h: 6, vx: 2.9, vy: -1.6, g: .07, life: 130, from: 'e' }); }
    if (Math.abs(d) < 18 && Math.abs(p.feet - this.y) < 34 && p.inv === 0) { p.hurt(1, 1); this.x -= 80; }
  }
  draw(cx, cy) { const thr = this.k > 104 || this.k < 8, b = Math.sin(this.t * .25) > 0 ? 1 : 0; sprBody('boss/pietro' + (thr ? 1 : 0), this.x - cx, this.y - cy + 1 - b, true); if (this.k > 90 && this.k < 118 && (this.t >> 2) & 1) text('!', this.x - cx - 4, this.y - cy - 56, 'r', 'k'); if (!(this.t % 8)) this.gm.wd.part(this.x, this.y, 0, 0, 12, { f: 'fumo' }); }
}

export class Boss {
  constructor(gm, o) { this.gm = gm; this.t = 0; this.k = 0; this.flash = 0; this.vuln = true; this.vx = this.vy = 0; Object.assign(this, o); this.max = this.hp; }
  hurt(n, gm) {
    if (this.flash > 0 || this.gone || this.dying) return;
    this.hp -= n; this.flash = 14; gm.stop = 4; sfx('colpo'); ono(gm, this.x + this.w / 2, this.y, 'boss'); gm.wd.part(this.x + this.w / 2, this.y + this.h / 2, 0, 0, 10, { f: 'scintilla' });
    if (this.hp <= 0) { this.hp = 0; this.dying = 1; this.vuln = false; gm.wd.shots = gm.wd.shots.filter(s => s.from === 'p'); sfx('boom'); gm.wd.shake = 24; }
  }
  touch() { const p = this.gm.p; if (!this.dying && !p.dead && overlap({ x: this.x + 4, y: this.y + 5, w: this.w - 8, h: this.h - 5 }, p)) { if (p.inv <= 0) this.gm.chi = 'boss'; p.hurt(1, sign(p.cx - this.x - this.w / 2) || 1); } }
  step() {
    this.t++; if (this.flash > 0) this.flash--;
    if (this.dying) { this.dying++; if (this.dying % 8 === 0 && this.dying < 70) { this.gm.wd.part(this.x + rnd(this.w), this.y + rnd(this.h), 0, 0, 18, { f: 'fumo' }); sfx('colpo'); } this.end(); return; }
    this.ai(); this.touch();
  }
}
const FLOOR = 160;
export class Fiera extends Boss {
  land() { this.vy += .24; this.y += this.vy; this.x = clamp(this.x + this.vx, 4, W - this.w - 4); if (this.y + this.h >= FLOOR) { this.y = FLOOR - this.h; if (this.vy > 1) { sfx('atterra'); this.gm.wd.part(this.x + 6, FLOOR, -.5, 0, 14, { f: 'fumo' }); this.gm.wd.part(this.x + this.w - 6, FLOOR, .5, 0, 14, { f: 'fumo' }); } this.vy = 0; return true; } return false; }
  end() { this.land(); if (this.dying > 74) { this.gone = true; if (!this.trio) this.gm.nextBoss(); } }
  draw(cx, cy) {
    const f = 'boss/' + this.kind + (this.air || this.open ? 1 : 0), b = this.run && (this.t >> 2) & 1 ? 1 : 0;
    if (this.dying && (this.dying >> 1) & 1 && this.kind !== 'lonza') return;
    sprFeet(f, this.x + this.w / 2 - cx, this.y + this.h - cy + 1 - b + (this.crouch ? 2 : 0), this.face > 0, this.flash & 2 ? PAL.w : null);
    if (this.dying && this.kind === 'lonza' && this.dying % 14 === 0) this.gm.wd.part(this.x + rnd(this.w), this.y, 0, -.8, 40, { ch: '♥', c: 'p' });
  }
  aim() { this.face = sign(this.gm.p.cx - this.x - this.w / 2) || -1; }
}
export class Lonza extends Fiera {
  constructor(gm) { super(gm, { kind: 'lonza', name: 'LA LONZA', hp: 6, w: 34, h: 24, x: 250, y: FLOOR - 24, face: -1 }); this.n = 0; }
  ai() {
    this.k++; const g = this.land(); this.air = !g;
    if (g && this.k > 0 && this.st === 'salto') { this.st = ''; this.k = this.n % 3 === 0 ? -34 : 14; this.vx = 0; }
    if (g && this.k === 1) this.aim();
    this.crouch = g && this.k > 24;
    if (g && this.k > 42) { this.aim(); this.n++; this.vx = clamp((this.gm.p.cx - this.x - this.w / 2) / 36, -3.4, 3.4); this.vy = -4.4; this.k = 0; this.st = 'salto'; sfx('salto'); this.air = true; }
  }
}
export class Leone extends Fiera {
  constructor(gm) { super(gm, { kind: 'leone', name: 'IL LEONE', hp: 7, w: 36, h: 30, x: 250, y: FLOOR - 30, face: -1 }); this.st = 'passo'; }
  ai() {
    this.k++; const g = this.land(); this.air = !g;
    if (this.st === 'passo') { if (this.k === 1) this.aim(); this.run = true; this.vx = this.face * .7; if (this.k > 64) { this.st = this.hp <= 4 && rnd() < .5 ? 'balzo' : 'ruggito'; this.k = 0; this.vx = 0; this.run = false; this.aim(); } }
    else if (this.st === 'ruggito') {
      this.open = this.k > 22; if (this.k === 24) { sfx('ruggito'); this.gm.wd.shake = 30; const y = FLOOR - 9; for (const d of [-1, 1]) this.gm.wd.shots.push({ kind: 'terra', f: 'terra', noflip: true, hard: true, x: this.x + this.w / 2 - 6 + d * 16, y, w: 12, h: 9, vx: d * 2.1, vy: 0, life: 150, from: 'e' }); }
      if (this.k === 60 && this.hp <= 4) for (const d of [-1, 1]) this.gm.wd.shots.push({ kind: 'terra', f: 'terra', noflip: true, hard: true, x: this.x + this.w / 2 - 6 + d * 16, y: FLOOR - 9, w: 12, h: 9, vx: d * 2.1, vy: 0, life: 150, from: 'e' });
      if (this.k > 84) { this.open = false; this.st = 'passo'; this.k = 0; }
    } else { if (this.k === 18) { this.vy = -5; this.vx = clamp((this.gm.p.cx - this.x - 18) / 42, -3, 3); sfx('salto'); } else if (this.k > 24 && g) { this.vx = 0; this.gm.wd.shake = 10; this.st = 'passo'; this.k = -20; } }
  }
}
export class Lupa extends Fiera {
  constructor(gm) { super(gm, { kind: 'lupa', name: 'LA LUPA', hp: 7, w: 34, h: 27, x: 270, y: FLOOR - 27, face: -1 }); this.st = 'ulula'; }
  ai() {
    this.k++; const g = this.land(), gm = this.gm; this.air = false;
    if (this.st === 'ulula') { this.vx = 0; this.run = false; this.open = this.k > 14 && this.k < 60; if (this.k === 16) sfx('ululato'); if (this.k === 50 && gm.wd.ents.filter(e => e.enemy && !e.gone).length < 2) { const e = makeEntity({ c: 'b', x: 40 + rnd(240), y: 40 }, gm); e.st = 1; e.k = 0; e.face = sign(gm.p.cx - e.x) || 1; gm.wd.ents.push(e); } if (this.k > 74) { this.st = 'corsa'; this.k = 0; this.n = 0; this.face = this.x > 143 ? -1 : 1; } }
    else {
      this.run = true; this.vx = this.face * (this.hp <= 3 ? 3.1 : 2.6); if (this.k < 16) { this.vx = 0; this.crouch = true; } else this.crouch = false;
      if (g && this.k > 30 && gm.p.feet < FLOOR - 24 && Math.abs(gm.p.cx - this.x - 17) < 56) { this.vy = -5.2; sfx('salto'); }
      if ((this.face < 0 && this.x <= 5) || (this.face > 0 && this.x >= W - this.w - 5)) { this.face *= -1; this.n++; this.k = 0; if (this.n >= (this.hp <= 3 ? 3 : 2)) { this.st = 'ulula'; this.k = -10; } }
    }
  }
}
export class Caronte extends Boss {
  constructor(gm) { super(gm, { name: 'CARONTE', hp: 14, w: 40, h: 42, x: 268, y: 134, st: 'fermo', side: 1 }); this.n = 0; this.struck = false; }
  ai() {
    this.k++; const gm = this.gm, wd = gm.wd, d = -this.side; this.y = 134 + (Math.sin(this.t * .06) > 0 ? 1 : 0); this.open = false;
    if (this.hp <= 7 && !this.struck) { this.struck = true; this.st = 'sciopero'; this.k = 0; play('dolce'); }
    if (this.st === 'fermo') { if (this.k > (this.hp <= 7 ? 34 : 50)) { this.st = ['remo', 'monete', 'traversa', 'onda', 'remo', 'traversa'][this.n++ % 6]; this.k = 0; } }
    else if (this.st === 'remo') {
      this.open = this.k < 40; if (this.k === 1) sfx('voce3');
      if (this.k === 40) { sfx('remo'); wd.shake = 14; sfx('botta'); const two = this.hp <= 7; for (let i = 0; i < (two ? 2 : 1); i++) wd.shots.push({ kind: 'terra', f: 'terra', noflip: true, hard: true, x: (this.side > 0 ? 242 : 66) - i * d * 58, y: 151, w: 12, h: 9, vx: d * 2.2, vy: 0, life: 84 + i * 26, from: 'e' }); }
      if (this.k > 62) this.back();
    } else if (this.st === 'monete') {
      this.open = this.k % 24 < 12; if (this.k % 24 === 12 && this.k < 80) { sfx('fiorino'); wd.shots.push({ kind: 'moneta', f: 'icone/fiorino', noflip: true, solid: true, bounce: 2.6, x: this.x + 14, y: this.y + 4, w: 11, h: 11, vx: d * (1.1 + rnd(1.3)), vy: -3.2, g: .13, life: 190, from: 'e' }); }
      if (this.k > 92) this.back();
    } else if (this.st === 'onda') {
      this.open = this.k < 30; if (this.k === 30) { sfx('splash'); wd.shots.push({ kind: 'maroso', hard: true, art: drawMaroso, x: this.side > 0 ? 268 : 38, y: 146, w: 14, h: 30, vx: d * 1.7, vy: 0, life: 170, from: 'e' }); }
      if (this.k > 80) this.back();
    } else if (this.st === 'traversa') {
      const T = 118, a = this.side > 0 ? 268 : 12, b = this.side > 0 ? 12 : 268, q = Math.min(1, this.k / T); this.x = a + (b - a) * (q < .5 ? 2 * q * q : 1 - 2 * (1 - q) * (1 - q)); this.pass = true;
      if (this.k === 58) { sfx('fiorino'); for (const v of [-1.2, 1.2]) wd.shots.push({ kind: 'moneta', f: 'icone/fiorino', noflip: true, solid: true, bounce: 2.2, x: this.x + 14, y: this.y - 4, w: 11, h: 11, vx: v, vy: -4, g: .14, life: 120, from: 'e' }); }
      if (q >= 1) { this.side *= -1; this.pass = false; this.back(); }
    } else if (this.st === 'sciopero') { if (this.k > 190) { play('boss'); this.back(); } }
  }
  back() { this.st = 'fermo'; this.k = 0; }
  touch() { if (this.st !== 'traversa' && this.st !== 'sciopero') super.touch(); }
  end() { this.y += this.dying > 40 ? .1 : 0; if (this.dying > 90) { this.gone = true; this.gm.nextBoss(); } }
  draw(cx, cy) {
    const flip = this.side > 0, f = 'boss/caronte' + (this.open ? 1 : 0), X = this.x + this.w / 2 - cx, Y = this.y + this.h - cy + 4 - (this.pass ? 12 : 0);
    sprFeet(f, X, Y, flip, this.flash & 2 ? PAL.w : null);
    if (this.st === 'sciopero' || this.dying) { const q = clamp(X, 38, W - 38); rect(q - 34, Y - 66, 68, 14, 'k'); rect(q - 33, Y - 65, 66, 12, 'w'); text('SCIOPERO', q - 32, Y - 62, 'r'); }
  }
}
export function drawMaroso(s, X, Y, t) { for (let i = 0; i < s.w; i += 2) { const h = s.h * (.55 + .45 * Math.sin((i / s.w) * 3.14)) + Math.sin(t * .3 + i) * 2; rect(X + i, Y + s.h - h, 2, h, 'u'); rect(X + i, Y + s.h - h, 2, 3, 'w'); rect(X + i, Y + s.h - h + 3, 2, 3, 'c'); } }
export const BOSSES = { fiere: [Lonza, Leone, Lupa], caronte: [Caronte] };
