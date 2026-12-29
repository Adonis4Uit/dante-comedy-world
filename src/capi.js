// Boss nuovi: San Pietro (campane), Minosse (sportello), gli Amanti nella bufera, Cerbero, il Direttore dell'Ufficio Anime, le tre fiere insieme.
import { W, H, PAL, spr, sprFeet, sprBody, rect, text, clamp, sign, rnd, overlap } from './core.js';
import { sfx, play } from './audio.js';
import { makeEntity } from './actors.js';
import { Boss, BOSSES, Lonza, Leone, Lupa } from './bosses.js';

const SUOLO = 160;
const colpo = (gm, o) => gm.wd.shots.push({ life: 160, from: 'e', w: 10, h: 10, vx: 0, vy: 0, chi: 'boss', ...o });
const onde = (gm, x, v = 2.1, n = 1) => { gm.wd.shake = 14; for (let i = 0; i < n; i++) for (const d of [-1, 1]) colpo(gm, { kind: 'terra', f: 'terra', noflip: true, hard: true, x: x - 6 + d * (14 + i * 40), y: SUOLO - 9, w: 12, h: 9, vx: d * v, life: 130 }); };

// ---------- San Pietro: si batte solo quando tutte le campane suonano insieme ----------
const chiaveGigante = (s, X, Y, t) => { const k = (t >> 2) & 3, L = [[0, 0, 22, 6], [4, -4, 14, 14], [8, -8, 6, 22], [4, -4, 14, 14]][k]; if (k === 0) { rect(X - 1, Y - 3, 12, 12, 'k'); rect(X, Y - 2, 10, 10, 'y'); rect(X + 3, Y + 1, 4, 4, 'k'); rect(X + 10, Y, 14, 6, 'k'); rect(X + 10, Y + 1, 13, 4, 'y'); rect(X + 18, Y + 5, 3, 4, 'k'); rect(X + 19, Y + 5, 1, 3, 'o'); } else if (k === 2) { rect(X + 4, Y - 11, 12, 12, 'k'); rect(X + 5, Y - 10, 10, 10, 'y'); rect(X + 8, Y - 7, 4, 4, 'k'); rect(X + 7, Y, 6, 14, 'k'); rect(X + 8, Y, 4, 13, 'y'); } else for (let i = 0; i < 9; i++) { const f = k === 1 ? i : 8 - i; rect(X + 2 + i * 2, Y - 6 + f * 2, 5, 5, 'k'); rect(X + 3 + i * 2, Y - 5 + f * 2, 3, 3, i < 3 ? 'o' : 'y'); } };
export class PietroBoss extends Boss {
  constructor(gm) { super(gm, { name: 'SAN PIETRO', hp: 10, w: 24, h: 40, x: 262, y: SUOLO - 40, face: -1, vuln: false, st: 'passo' }); this.n = 0; }
  get campane() { return this.gm.wd.ents.filter(e => e.k === '&'); }
  suona(c) { if (this.dying || this.st === 'sordo') return; c.luce = 620; const L = this.campane, n = L.filter(e => e.luce > 0).length; this.gm.pop(c.x, c.y - 42, n + ' SU ' + L.length, 'y'); if (n >= L.length) { this.st = 'sordo'; this.k = 0; this.vuln = true; this.gm.wd.shake = 26; sfx('trofeo'); this.gm.pop(this.x + 12, this.y - 12, 'BASTAAA!', 'r'); for (const e of L) e.luce = 0; } }
  ai() {
    this.k++; const gm = this.gm, p = gm.p, d = p.cx - this.x - 12; this.y = SUOLO - this.h; if (this.st !== 'sordo') this.face = sign(d) || this.face;
    if (this.st === 'passo') { this.x = clamp(this.x + this.face * (this.hp <= 4 ? .85 : .6), 6, W - this.w - 6); this.fr = (this.t >> 3) & 1 ? 0 : 0; if (this.k > (this.hp <= 4 ? 70 : 96)) { this.st = ['chiavi', 'botta', 'chiavi', 'lucchetto'][this.n++ % 4]; this.k = 0; } }
    else if (this.st === 'chiavi') { const N = this.hp <= 4 ? 3 : 2; if (this.k % 34 === 20 && this.k < N * 34) { sfx('aureola'); const T = 52, v = clamp(d / T, -3, 3); colpo(gm, { kind: 'chiave', art: chiaveGigante, x: this.x + 6, y: this.y - 4, w: 20, h: 9, vx: v, vy: -3.3 - rnd(.6), g: .115, life: 190 }); } if (this.k > N * 34 + 6) this.passo(); }
    else if (this.st === 'botta') { if (this.k === 34) { sfx('botta'); onde(gm, this.x + 12 + this.face * 16, 2.2, this.hp <= 4 ? 2 : 1); } if (this.k > 66) this.passo(); }
    else if (this.st === 'lucchetto') { if (this.k === 26) { const L = this.campane.filter(e => !e.lucchetto); if (L.length) { const c = L[Math.floor(rnd(L.length))]; c.lucchetto = 2; sfx('leva'); gm.pop(c.x, c.y - 44, 'CHIUSO!', 'l'); } } if (this.k > 54) this.passo(); }
    else if (this.st === 'sordo') { if (this.k > 210) { this.vuln = false; this.passo(); gm.pop(this.x + 12, this.y - 10, 'SILENZIO!', 'w'); } }
  }
  passo() { this.st = 'passo'; this.k = 0; }
  touch() { if (this.st !== 'sordo') super.touch(); }
  end() { if (this.dying === 20) this.gm.pop(this.x + 12, this.y - 10, 'IL TELEFONO… ANCHE LUI…', 'w'); if (this.dying > 110) { this.gone = true; this.gm.nextBoss(); } }
  draw(cx, cy) { const f = this.dying || this.st === 'sordo' ? 'boss/pietro4' : this.st === 'botta' ? (this.k < 34 ? 'boss/pietro2' : 'boss/pietro3') : this.st === 'chiavi' ? (this.k % 34 > 18 && this.k % 34 < 28 ? 'boss/pietro1' : 'boss/pietro2') : this.st === 'lucchetto' ? 'boss/pietro2' : 'boss/pietro0'; const b = this.st === 'passo' && (this.t >> 3) & 1 ? 1 : 0; sprFeet(f, this.x + 12 - cx, this.y + this.h - cy + 1 - b, this.face > 0, this.flash & 2 ? PAL.w : null); if (this.st === 'sordo') for (let i = 0; i < 3; i++) { const a = this.t * .12 + i * 2.1; spr('scintilla' + (i & 1), this.x + 10 + Math.cos(a) * 16 - cx, this.y - 4 + Math.sin(a) * 5 - cy); } }
}

// ---------- Minosse: la coda gira tante volte quante sono le frustate in arrivo ----------
const codaArt = (s, X, Y, t) => { for (let i = 0; i < 9; i++) { const y = Y + Math.round(Math.sin(t * .3 + i * .8) * 2); rect(X + i * 6 - 1, y - 1, 8, 9, 'k'); rect(X + i * 6, y, 7, 7, i & 1 ? 'r' : 'R'); } const a = s.vx < 0 ? -8 : 54; rect(X + a - 1, Y - 4, 11, 15, 'k'); rect(X + a, Y - 3, 9, 13, 'r'); rect(X + a + 2, Y - 1, 4, 4, 'o'); };
export class Minosse extends Boss {
  constructor(gm) { super(gm, { name: 'MINOSSE', hp: 12, w: 46, h: 46, x: 256, y: SUOLO - 46, vuln: false, st: 'conta' }); this.n = 2; }
  ai() {
    this.k++; const gm = this.gm, ira = this.hp <= 5, p = gm.p; this.vuln = false; if (p.x + p.w > this.x + 6) { p.x = this.x + 6 - p.w; p.vx = Math.min(p.vx, 0); }
    if (this.st === 'conta') { if (this.k === 1) { this.giri = this.n; this.n = this.n % 4 + 1; if (ira) this.giri = Math.min(4, this.giri + 1); } if (this.k % 22 === 0 && this.k / 22 <= this.giri) { sfx('verso'); this.mostra = this.k / 22; gm.pop(this.x + 30, this.y - 6, String(this.mostra), 'r'); } if (this.k > this.giri * 22 + 34) { this.st = 'frusta'; this.k = 0; this.f = 0; } }
    else if (this.st === 'frusta') { const T = ira ? 58 : 72; if (this.k % T === 6) { this.alta = rnd() < .42; this.avv = 1; gm.pop(this.x - 6, this.alta ? this.y - 2 : this.y + 34, this.alta ? 'ALTO!' : 'BASSO!', this.alta ? 'c' : 'y'); sfx('voce3'); } if (this.k % T === 34) { this.avv = 0; sfx('remo'); this.f++; colpo(gm, { kind: 'coda', hard: true, art: codaArt, x: this.x - 50, y: this.alta ? SUOLO - 34 : SUOLO - 10, w: 54, h: this.alta ? 9 : 8, vx: ira ? -3.5 : -3, life: 130 }); } if (this.f >= this.giri && this.k % T > 54) { this.st = 'timbra'; this.k = 0; this.mostra = 0; } }
    else if (this.st === 'timbra') { this.vuln = this.k > 24 && this.k < (ira ? 120 : 150); if (this.k === 24) { sfx('timbro'); gm.wd.shake = 10; gm.pop(this.x + 10, this.y - 8, 'AVANTI IL PROSSIMO!', 'w'); if (ira) for (let i = 0; i < 4; i++) colpo(gm, { kind: 'foglio', w: 8, h: 8, solid: true, art: (q, X, Y, t) => { const w = (t >> 3) & 1 ? 8 : 5; rect(X, Y, w + 2, 8, 'k'); rect(X + 1, Y + 1, w, 6, 'w'); rect(X + 2, Y + 3, w - 2, 1, 'r'); }, x: this.x, y: this.y + 8, vx: -.9 - i * .7, vy: -2.4, g: .07 }); } if (this.k > 164) { this.st = 'conta'; this.k = 0; } }
  }
  end() { if (this.dying > 100) { this.gone = true; this.gm.nextBoss(); } }
  draw(cx, cy) { const f = this.dying ? 'boss/minosse1' : this.st === 'timbra' && this.k > 20 ? 'boss/minosse1' : 'boss/minosse0', X = this.x + 24 - cx, Y = this.y + this.h - cy + 1; if (this.mostra) for (let i = 0; i < this.mostra; i++) { rect(X + 16, Y - 14 - i * 6, 16, 6, 'k'); rect(X + 17, Y - 13 - i * 6, 14, 4, 'r'); } sprFeet(f, X + (this.avv && (this.t >> 1) & 1 ? 1 : 0), Y, false, this.flash & 2 ? PAL.w : null); if (this.vuln && (this.t >> 3) & 1) text('!', X - 4, Y - 58, 'y', 'k'); }
}

// ---------- gli Amanti nella bufera: leggono protetti dal vento; quando litigano si possono colpire ----------
const LITI = ['HAI PERSO IL SEGNO!', 'LEGGEVO IO!', 'ERA IL MIO CAPITOLO!', 'GALEOTTO SARAI TU!', 'HAI PIEGATO LA PAGINA?!'];
export class Amanti extends Boss {
  constructor(gm) { super(gm, { name: 'LA BUFERA', hp: 12, w: 34, h: 32, x: 143, y: 52, vuln: false, st: 'legge' }); this.n = 0; }
  ai() {
    this.k++; const gm = this.gm, ira = this.hp <= 6, T = this.t * (ira ? .021 : .016); this.x = 143 + Math.sin(T) * 108; const alto = 50 + Math.sin(T * 2) * 14; this.y += ((this.st === 'litiga' ? 96 : alto) - this.y) * .05; this.vuln = this.st === 'litiga'; gm.wd.vento = this.st === 'litiga' ? 0 : Math.sin(this.t * .012) > 0 ? .8 : -.8;
    if (this.st === 'legge') { if (this.k % (ira ? 46 : 62) === 30) { sfx('luce'); const m = ira ? 5 : 3; for (let i = 0; i < m; i++) { const a = 1.57 + (i - (m - 1) / 2) * .42; colpo(gm, { kind: 'cuoricino', w: 9, h: 8, x: this.x + 12, y: this.y + 26, vx: Math.cos(a) * 1.4, vy: Math.sin(a) * 1.4, passo(q) { q.x += gm.wd.vento * .5; }, art: (q, X, Y, t) => { spr('cuore1', X, Y); } }); } } if (this.k % 150 === 100) { sfx('vento'); const da = gm.wd.vento > 0; colpo(gm, { kind: 'tromba', hard: true, w: 18, h: 22, x: da ? -10 : W - 8, y: SUOLO - 22, vx: da ? 1.7 : -1.7, life: 210, art: (q, X, Y, t) => sprFeet('nemici/bufera' + ((t >> 2) & 1), X + 9, Y + 23) }); } if (this.k > (ira ? 300 : 360)) { this.st = 'litiga'; this.k = 0; sfx('botta'); gm.pop(this.x + 17, this.y - 8, LITI[this.n++ % LITI.length], 'p'); } }
    else { if (this.k === 80) gm.pop(this.x + 17, this.y - 8, LITI[this.n++ % LITI.length], 'c'); if (this.k > 200) { this.st = 'legge'; this.k = 0; gm.pop(this.x + 17, this.y - 8, 'SCUSA. DOV\'ERAVAMO?', 'w'); } }
  }
  touch() { if (this.st !== 'litiga') super.touch(); }
  end() { this.gm.wd.vento = 0; this.y += .3; if (this.dying > 110) { this.gone = true; this.gm.nextBoss(); } }
  draw(cx, cy) { const X = this.x + 17 - cx, Y = this.y + 32 - cy; if (this.st === 'legge' && !this.dying) for (let i = 0; i < 18; i++) { const a = this.t * .11 + i * .35, q = 8 + i * 1.5; rect(X + Math.cos(a) * q * 1.3, Y + 6 - i * 2.4, 5, 2, i & 1 ? 'w' : 'p'); } sprFeet('boss/amanti' + (this.vuln || this.dying ? 1 : 0), X, Y, false, this.flash & 2 ? PAL.w : null); }
}

// ---------- Cerbero: apre le bocche una alla volta. Solo le bocche aperte sentono i colpi ----------
export class Cerbero extends Boss {
  constructor(gm) { super(gm, { name: 'CERBERO', hp: 12, w: 50, h: 44, x: 254, y: SUOLO - 44, face: -1, vuln: false, st: 'annusa' }); this.n = 0; }
  ai() {
    this.k++; const gm = this.gm, p = gm.p, ira = this.hp <= 5, d = p.cx - this.x - 25; this.vuln = false; this.run = false; this.apre = false; this.vy = Math.min((this.vy || 0) + .26, 5); this.y += this.vy; if (this.y + this.h >= SUOLO) { if (this.vy > 2) { sfx('botta'); onde(gm, this.x + 25, 2); } this.y = SUOLO - this.h; this.vy = 0; }
    if (this.st === 'annusa') { this.face = sign(d) || this.face; if (this.k > (ira ? 34 : 54)) { this.st = ['abbaia', 'carica', 'abbaia', 'balzo', 'cacca'][this.n++ % 5]; if (this.st === 'cacca') this.st = 'sbava'; this.k = 0; } }
    else if (this.st === 'abbaia') { const T = 50, i = Math.floor(this.k / T); this.apre = this.k % T > 10; this.vuln = this.apre; if (this.k % T === 18) { sfx('ruggito'); gm.wd.shake = 8; gm.pop(this.x + 25 + (i - 1) * 16, this.y - 4, 'BAU!', 'ryp'[i % 3]); const y = [SUOLO - 14, SUOLO - 40, SUOLO - 14][i % 3]; colpo(gm, { kind: 'bau', hard: true, x: this.x + (this.face > 0 ? 44 : -4), y, w: 12, h: 12, vx: this.face * (ira ? 2.4 : 1.9), art: (q, X, Y, t) => { for (let j = 0; j < 3; j++) { const r = 5 + j * 4; for (let a = -1; a <= 1; a += .25) rect(X + 6 + Math.cos(a) * r * sign(q.vx) - 6 * sign(q.vx), Y + 6 + Math.sin(a) * r, 2, 2, (j + (t >> 1)) & 1 ? 'w' : 'y'); } } }); } if (this.k >= T * 3) this.torna(); }
    else if (this.st === 'carica') { if (this.k < 30) { this.x += (this.k >> 1) & 1 ? 1 : -1; if (this.k === 4) sfx('ululato'); } else { this.run = true; this.x += this.face * (ira ? 3.3 : 2.7); if (this.x < 4 || this.x > W - this.w - 4) { this.x = clamp(this.x, 4, W - this.w - 4); gm.wd.shake = 16; sfx('botta'); this.st = 'stordito'; this.k = 0; gm.pop(this.x + 25, this.y - 6, 'CAI! CAI! CAI!', 'w'); } } }
    else if (this.st === 'stordito') { this.apre = this.vuln = true; if (this.k > 140) { this.face *= -1; this.torna(); } }
    else if (this.st === 'balzo') { if (this.k === 26) { this.vy = -5.6; this.sx = clamp(d / 44, -3, 3); sfx('salto'); } if (this.k > 26 && this.vy !== 0) this.x = clamp(this.x + this.sx, 4, W - this.w - 4); if (this.k > 80 && this.vy === 0) this.torna(); }
    else if (this.st === 'sbava') { this.apre = this.vuln = true; if (this.k % 16 === 8 && this.k < 90) { sfx('verso'); colpo(gm, { kind: 'bava', x: this.x + 25, y: this.y + 8, w: 7, h: 7, solid: true, vx: (rnd(2) - 1) * 2.2, vy: -3.4, g: .11, art: (q, X, Y) => { rect(X, Y, 7, 7, 'k'); rect(X + 1, Y + 1, 5, 5, 'g'); rect(X + 2, Y + 1, 2, 2, 'w'); } }); } if (this.k > 110) this.torna(); }
  }
  torna() { this.st = 'annusa'; this.k = 0; }
  end() { if (this.dying === 30) this.gm.pop(this.x + 25, this.y - 8, 'VOLEVA UN BISCOTTO…', 'w'); if (this.dying > 120) { this.gone = true; this.gm.nextBoss(); } }
  draw(cx, cy) { const b = this.run && (this.t >> 2) & 1 ? 2 : 0; sprFeet('boss/cerbero' + (this.apre || this.run || this.vy < 0 ? 1 : 0), this.x + 25 - cx, this.y + this.h - cy + 1 - b, this.face > 0, this.flash & 2 ? PAL.w : null); if (this.st === 'stordito') for (let i = 0; i < 3; i++) spr('scintilla' + (i & 1), this.x + 8 + i * 16 - cx, this.y - 6 + ((this.t + i * 5) >> 3 & 1) * 2 - cy); }
}

// ---------- il Direttore dell'Ufficio Anime: timbra dall'alto con la scrivania volante ----------
export class Direttore extends Boss {
  constructor(gm) { super(gm, { name: 'IL DIRETTORE', hp: 12, w: 40, h: 34, x: 140, y: 40, vuln: false, st: 'vola' }); this.n = 0; }
  ai() {
    this.k++; const gm = this.gm, p = gm.p, ira = this.hp <= 6; this.vuln = false;
    if (this.st === 'vola') { this.x += clamp((p.cx - 20 - this.x) * .03, ira ? -2.2 : -1.6, ira ? 2.2 : 1.6); this.y += (36 + Math.sin(this.t * .06) * 5 - this.y) * .08; if (this.k > (ira ? 74 : 104)) { this.st = this.n++ % 3 === 2 ? 'carte' : 'mira'; this.k = 0; } }
    else if (this.st === 'mira') { this.x += (this.k >> 1) & 1 ? 1 : -1; if (this.k === 2) { sfx('voce3'); gm.pop(this.x + 20, this.y - 6, 'TIMBRO!', 'r'); } if (this.k > 24) { this.st = 'giu'; this.k = 0; this.vy = 1; } }
    else if (this.st === 'giu') { this.vy += .4; this.y += this.vy; if (this.y >= SUOLO - 34) { this.y = SUOLO - 34; this.vy = 0; this.st = 'fermo'; this.k = 0; sfx('timbro'); onde(gm, this.x + 20, 2.3); this.timbro = { x: this.x + 20, t: 200 }; } }
    else if (this.st === 'fermo') { this.vuln = this.k > 6; if (this.k > (ira ? 64 : 88)) { this.st = 'vola'; this.k = 0; sfx('plana'); } }
    else if (this.st === 'carte') { this.y += (52 - this.y) * .06; if (this.k % 9 === 0 && this.k < 82) { sfx('verso'); const a = (this.k / 9) * .42 - .1; colpo(gm, { kind: 'foglio', w: 8, h: 8, x: this.x + 16, y: this.y + 20, vx: Math.cos(a) * 1.7, vy: Math.sin(a) * 1.5 + .2, art: (q, X, Y, t) => { const w = (t >> 3) & 1 ? 8 : 5; rect(X, Y, w + 2, 8, 'k'); rect(X + 1, Y + 1, w, 6, 'w'); rect(X + 2, Y + 3, w - 2, 1, 'l'); } }); } if (this.k > 100) { this.st = 'vola'; this.k = 30; } }
    if (this.timbro && --this.timbro.t < 0) this.timbro = null;
  }
  touch() { if (this.st !== 'fermo') super.touch(); }
  end() { if (this.dying === 26) this.gm.pop(this.x + 20, this.y - 8, 'FARÒ RAPPORTO! IN TRIPLICE COPIA!', 'w'); if (this.dying > 110) { this.gone = true; this.gm.nextBoss(); } }
  draw(cx, cy) { if (this.timbro) { const X = this.timbro.x - cx; rect(X - 22, SUOLO - 2 - cy, 44, 2, 'r'); if (this.timbro.t > 60 || (this.timbro.t >> 2) & 1) text('RESPINTO', X - 32, SUOLO + 4 - cy, 'r', 'k'); } const f = 'boss/direttore' + (this.dying || this.st === 'fermo' ? 2 : this.st === 'mira' || this.st === 'giu' ? 1 : 0), X = this.x + 20 - cx, Y = this.y + 34 - cy + 1; if (this.st !== 'fermo' && !this.dying) { const a = (this.t >> 2) & 1; for (const d of [-1, 1]) { rect(X + d * 26 - 5, Y - 14 - (a ? 5 : 0), 10, 4, 'k'); rect(X + d * 26 - 4, Y - 13 - (a ? 5 : 0), 8, 2, 'w'); } } sprFeet(f, X, Y, false, this.flash & 2 ? PAL.w : null); }
}

// ---------- rivincita segreta: Lonza, Leone e Lupa tutte insieme ----------
export class Trio {
  constructor(gm) { this.gm = gm; this.name = 'LE TRE FIERE'; this.parti = [new Lonza(gm), new Leone(gm), new Lupa(gm)]; this.parti.forEach((b, i) => { b.trio = true; b.hp = b.max = 4; b.x = 150 + i * 56; b.k = -40 - i * 60; }); this.max = 12; this.vuln = true; this.t = 0; }
  get hp() { return this.parti.reduce((a, b) => a + Math.max(0, b.hp), 0); }
  get x() { const v = this.parti.find(b => !b.gone) || this.parti[0]; return v.x; } get y() { const v = this.parti.find(b => !b.gone) || this.parti[0]; return v.y; } get w() { return 34; } get h() { return 27; }
  hurt(n, gm) { const v = this.parti.find(b => !b.gone && !b.dying); if (v) v.hurt(n, gm); }
  // Attaccano due alla volta: la terza si riposa e non fa male.
  step() { this.t++; const vive = this.parti.filter(b => !b.gone && !b.dying), ferma = vive.length > 1 ? vive[Math.floor(this.t / 280) % vive.length] : null; for (const b of this.parti) if (!b.gone) { if (b === ferma) { b.vx = 0; b.run = b.open = b.crouch = false; b.k = -20; b.st = b === this.parti[0] ? '' : b === this.parti[1] ? 'passo' : 'ulula'; b.air = !b.land(); if (b.flash > 0) b.flash--; } else b.step(); } if (!this.fine && this.parti.every(b => b.gone)) { this.fine = true; this.gm.nextBoss(); } }
  draw(cx, cy) { for (const b of this.parti) if (!b.gone) b.draw(cx, cy); }
}
Object.assign(BOSSES, { pietro: [PietroBoss], minosse: [Minosse], amanti: [Amanti], cerbero: [Cerbero], direttore: [Direttore], trio: [Trio] });
