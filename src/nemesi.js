// Boss della 0.1.12: Capaneo che si batte ignorandolo, il sumo dei golosi che si vince a spinte, il boss riciclato tenuto insieme con lo scotch.
import { W, H, PAL, spr, sprFeet, rect, text, textC, hit, save, clamp, sign, rnd, overlap, frameSize } from './core.js';
import { sfx, nota } from './audio.js';
import { Boss, BOSSES } from './bosses.js';
import { PLUS } from './cerchi.js';
import { join } from './levels.js';
import { BATTUTE } from './regia.js';

const TERRA9 = 160, spara9 = (gm, o) => { const s = { life: 170, from: 'e', w: 10, h: 10, vx: 0, vy: 0, chi: 'boss', ...o }; gm.wd.shots.push(s); return s; };
const onda9 = (gm, x, v = 2) => { gm.wd.shake = 14; for (const d of [-1, 1]) spara9(gm, { kind: 'terra', f: 'terra', noflip: true, hard: true, x: x - 6 + d * 18, y: TERRA9 - 9, w: 12, h: 9, vx: d * v, life: 130 }); };

// ---------- 61. Capaneo: insulta tutti. Se lo colpisci mentre parla ci gode; se gli volti le spalle scoppia ----------
const INSULTI = ['POETASTRO!', 'NASO A VELA!', 'RIMA BACIATA!', 'SVENEVOLE!', 'PROSATORE!', 'IMBRATTACARTE!', 'ENDECASILLABO ZOPPO!', 'CAPPUCCETTO ROSSO!'];
const FURIE9 = ['MI… IGNORATE?!', 'GUARDATEMI! SONO UN RE!', 'NESSUNO IGNORA CAPANEO!'];
class Capaneo extends Boss {
  constructor(gm) { super(gm, { name: 'CAPANEO', hp: 14, w: 40, h: 54, x: 236, y: TERRA9 - 54, face: -1, st: 'posa', vuln: false }); this.n = 0; this.ign = 0; }
  hurt(n, gm) { if (this.st === 'insulta' && !this.dying) { if (this.k9 && this.t - this.k9 < 30) return; this.k9 = this.t; this.ign = 0; this.hp = Math.min(this.max, this.hp + 1); sfx('trombetta'); gm.pop(this.x + 20, this.y - 8, ['CHE CAREZZA! ANCORA!', 'MI FA IL SOLLETICO!', 'VEDI CHE MI ASCOLTI?'][this.n % 3], 'r'); return; } if (!this.vuln) { if (!(this.t % 6)) sfx('no'); return; } super.hurt(Math.min(n, 3), gm); }
  ai() {
    const gm = this.gm, p = gm.p, d = p.cx - this.x - 20, F = this.hp <= 6; this.k++; if (this.st !== 'stanco') this.face = sign(d) || -1; if (this.t % (F ? 46 : 74) === 0) spara9(gm, { kind: 'fiocco', chi: 'fuoco', x: rnd(W - 10), y: -8, w: 7, h: 8, vx: rnd(.6) - .3, vy: .9, life: 220, solid: true, art(s, X, Y, t) { rect(X, Y + 1, 7, 7, 'k'); rect(X + 1, Y + 2, 5, 5, t & 4 ? 'o' : 'r'); rect(X + 2, Y + 3 - (t & 4 ? 1 : 0), 3, 3, 'y'); } });
    if (this.st === 'posa') { this.vuln = false; if (this.k > (F ? 46 : 70)) { this.st = 'insulta'; this.k = 0; this.ign = 0; this.n++; if (this.n === 1) gm.pop(p.cx, p.y - 26, 'NON DARGLI RETTA: VOLTATI!', 'c'); } }
    else if (this.st === 'insulta') { // conta quanto a lungo resti di spalle senza attaccare
      const spalle = sign(p.face) !== sign(this.x + 20 - p.cx), zitto = !(gm.wd.shots.some(s => s.from === 'p')); if (spalle && zitto) this.ign++; else if (!spalle) this.ign = Math.max(0, this.ign - 1); if (this.k % (F ? 30 : 40) === 12) { const s = INSULTI[(this.n * 3 + (this.k / 30 | 0)) % INSULTI.length]; sfx('bla2'); spara9(gm, { kind: 'insulto', hard: true, x: this.x + (this.face > 0 ? 30 : -10), y: this.y + 12 + rnd(22), w: Math.min(60, s.length * 4), h: 9, vx: this.face * 1.5, life: 240, testo: s, art(q, X, Y) { const L = q.testo.slice(0, 12), w = L.length * 8 + 6; rect(X - 2, Y - 2, w, 13, 'k'); rect(X - 1, Y - 1, w - 2, 11, 'w'); text(L, X + 2, Y + 1, 'R'); q.w = w - 8; } }); }
      if (this.ign > (F ? 84 : 100)) { this.st = 'furia'; this.k = 0; sfx('ruggito'); gm.wd.shake = 20; gm.wd.shots = gm.wd.shots.filter(s => s.kind !== 'insulto'); gm.pop(this.x + 20, this.y - 10, FURIE9[this.n % 3], 'r'); if (!save.trofei.ignora) gm.trofeo('ignora'); } else if (this.k > 330) { this.st = 'posa'; this.k = -20; gm.pop(this.x + 20, this.y - 10, 'E QUESTO ERA IL RISCALDAMENTO', 'l'); } }
    else if (this.st === 'furia') { if (this.k % 34 === 20 && this.k < 110) { onda9(gm, this.x + 20, F ? 2.5 : 2); sfx('botta'); } if (this.k > 118) { this.st = 'stanco'; this.k = 0; this.vuln = true; gm.pop(this.x + 20, this.y - 10, 'HA IL FIATONE! ORA!', 'y'); sfx('sbadiglio'); } }
    else if (this.st === 'stanco') { if (this.k > (F ? 150 : 180)) { this.st = 'posa'; this.k = 0; this.vuln = false; } }
  }
  end() { if (this.dying === 26) this.gm.pop(this.x + 20, this.y - 6, 'NESSUNO MI IGNORA COSÌ DA TEBE… BUUUH!', 'c'); if (this.dying > 30 && this.dying % 9 === 0) for (const d of [-1, 1]) this.gm.wd.part(this.x + 20 + d * 14, this.y + 18, d * 1.4, -1.6, 34, { f: 'goccia', g: .14 }); if (this.dying > 150) { this.gone = true; this.gm.nextBoss(); } }
  draw(cx, cy) { const f = this.dying ? 3 : this.st === 'insulta' ? ((this.k >> 3) & 1) : this.st === 'furia' ? 2 : this.st === 'stanco' ? 0 : 0, X = this.x + 20 - cx, Y = this.y + 55 - cy, j = this.st === 'furia' ? ((this.t & 2) - 1) : this.st === 'stanco' ? Math.round(Math.sin(this.t * .2)) : 0; sprFeet('boss/capaneo' + f, X + j, Y - (this.st === 'furia' && this.k % 34 < 20 && this.k < 110 ? Math.sin(this.k % 34 / 20 * 3.14) * 12 : 0), this.face > 0, this.flash & 2 ? PAL.w : null); if (this.st === 'stanco') for (let i = 0; i < 3; i++) rect(X - 16 + i * 14, Y - 66 + Math.abs(Math.sin(this.t * .14 + i)) * -5, 2, 4, 'c'); if (this.st === 'insulta') { const w = 44, k = Math.min(1, this.ign / 100); rect(X - w / 2 - 1, Y - 72, w + 2, 7, 'k'); rect(X - w / 2, Y - 71, Math.round(w * k), 5, k > .7 ? 'g' : 'c'); text('IGNORATO', X - 32, Y - 82, 'c', 'k'); } }
}
// ---------- 62. sumo dei golosi: i colpi spingono e basta. Chi esce dal ring è fuori ----------
class Goloso9 extends Boss {
  constructor(gm, i) { super(gm, { name: 'GOLOSO ' + (i + 1) + ' DI 3', hp: 3 - i, w: 32, h: 36, x: 196, y: 108, face: -1, vuln: true, st: 'studia' }); this.max = 3; this.hp = 3 - i; this.i = i; this.vx = 0; this.peso = [1, .8, .64][i]; }
  hurt(n, gm) { if (this.flash > 0 || this.dying) return; const d = sign(this.x + 16 - gm.p.cx) || 1; this.flash = 12; this.vx += d * (1.15 + Math.min(n, 3) * .4) * this.peso * (this.st === 'carica' ? 1.5 : 1); sfx('colpaccio'); gm.stop = 3; if (rnd() < .3) gm.pop(this.x + 16, this.y - 8, ['OHPLÀ!', 'PIANO, HO MANGIATO!', 'LA PANCIA NO!', 'BURP.'][Math.floor(rnd(4))], 'w'); }
  touch() { const p = this.gm.p; if (this.dying || p.dead || p.inv > 40) return; if (overlap({ x: this.x + 3, y: this.y + 6, w: 26, h: 30 }, p)) { const d = sign(p.cx - this.x - 16) || -1; p.vx = d * (this.st === 'carica' ? 5.4 : 3.2); p.vy = -2.4; p.inv = 46; sfx('botta'); this.gm.wd.shake = 6; this.gm.pop(p.cx, p.y - 12, this.st === 'carica' ? 'SPANCIATA!' : 'BOING!', 'o'); this.vx -= d * .8; } }
  ai() {
    const gm = this.gm, p = gm.p, d = p.cx - this.x - 16; this.k++; if (this.st === 'studia') { this.face = sign(d) || -1; this.vx += this.face * .035; if (this.k % 26 === 0) { sfx('atterra'); this.gm.wd.part(this.x + 16, this.y + 36, 0, 0, 10, { f: 'fumo' }); } if (this.k > 90 - this.i * 16) { this.st = 'carica'; this.k = 0; sfx('voce3'); gm.pop(this.x + 16, this.y - 8, 'HAKKEYOI… MERENDA!', 'r'); } } else if (this.st === 'carica') { if (this.k > 26) this.vx += this.face * (.2 + this.i * .04); if (this.k > 70) { this.st = 'studia'; this.k = 0; } }
    this.vx = clamp(this.vx * .95, -5, 5); this.x += this.vx; const c = this.x + 16; if (c < 44 || c > 276) { this.dying = 1; this.vy = -2.4; this.vuln = false; sfx('ululato'); gm.pop(clamp(c, 60, 260), this.y - 10, ['PLOF.', 'E LA CENA?!', 'ERA A DIETA. DA OGGI.'][this.i], 'y'); gm.wd.shake = 10; }
  }
  end() { this.vy += .24; this.y += this.vy; this.x += sign(this.vx) * 1.2; if (this.dying === 60) { sfx('splash'); this.gm.wd.shake = 16; } if (this.dying > 96) { this.gone = true; this.gm.nextBoss(); } }
  draw(cx, cy) { if (this.y > 260) return; sprFeet('nemici/sumo' + (this.st === 'carica' && this.k > 20 || this.dying ? 1 : 0), this.x + 16 - cx, this.y + 37 - cy - (this.st === 'studia' && (this.k >> 4) & 1 ? 2 : 0), this.face > 0, this.flash & 2 ? PAL.w : null); }
}
// ---------- 66. il boss riciclato: due vecchi boss, tanto scotch, nessun accordo ----------
const LITI9 = [['A SINISTRA!', 'A DESTRA!'], ['ERO UN BOSS SERIO!', 'IO AVEVO UN LABIRINTO!'], ['TOGLI LO ZOCCOLO!', 'TOGLI L\'AUREOLA!'], ['HAI MANGIATO AGLIO?', 'SONO UN TORO!'], ['TOCCA A ME!', 'NO, A ME!']];
class Riciclato extends Boss {
  constructor(gm) { super(gm, { name: 'BOSS RICICLATO', hp: 26, w: 40, h: 48, x: 200, y: TERRA9 - 48, face: -1, st: 'lite', vuln: true }); this.n = 0; }
  hurt(n, gm) { super.hurt(this.st === 'rotto' ? n : Math.min(n, 2), gm); }
  ai() {
    const gm = this.gm, p = gm.p, d = p.cx - this.x - 20, F = this.hp <= 12; this.k++;
    if (this.st === 'lite') { if (this.k === 10 || this.k === 48) { const L = LITI9[this.n % LITI9.length], a = this.k === 48 ? 1 : 0; gm.pop(this.x + (a ? 44 : -6), this.y - 6 - a * 11, L[a], a ? 'o' : 'w'); sfx(a ? 'voce3' : 'voce2'); } if (this.k > (F ? 76 : 100)) { this.st = this.n % 5 === 4 ? 'rotto' : ['tira', 'chiavi', 'corna'][this.n % 3]; this.n++; this.k = 0; if (this.st === 'rotto') { sfx('struscia'); gm.pop(this.x + 20, this.y - 12, 'STRAP! LO SCOTCH!', 'y'); gm.wd.shake = 12; } } }
    else if (this.st === 'tira') { const v = Math.sin(this.k * .09) * (F ? 2.4 : 1.8); this.x = clamp(this.x + v, 10, W - 50); if (this.k % 34 === 0) sfx('struscia'); if (this.k > 150) this.poi9(); }
    else if (this.st === 'chiavi') { this.face = sign(d) || -1; if (this.k % (F ? 16 : 22) === 10 && this.k < 100) { sfx('aureola'); spara9(gm, { kind: 'chiave', f: 'chiave0', spin: true, x: this.x + 14, y: this.y + 6, w: 11, h: 6, vx: clamp(d / 46, -3.2, 3.2) + rnd(.6) - .3, vy: -3.6, g: .13, life: 130 }); } if (this.k > 124) this.poi9(); }
    else if (this.st === 'corna') { if (this.k === 1) { this.dir = sign(d) || -1; this.face = this.dir; gm.pop(this.x + 20, this.y - 8, 'MUUU! …SCUSATE LUI', 'o'); } if (this.k > 34) { this.x += this.dir * (F ? 4.2 : 3.4); if (this.k % 5 === 0) gm.wd.part(this.x + 20 - this.dir * 20, TERRA9, 0, 0, 12, { f: 'fumo' }); if (this.x < 6 || this.x > W - 46) { this.x = clamp(this.x, 6, W - 46); sfx('botta'); onda9(gm, this.x + 20, 1.9); this.poi9(-60); } } }
    else if (this.st === 'rotto') { if (this.k === 1) this.face = -1; if (this.k > 200) { gm.pop(this.x + 20, this.y - 12, 'ALTRO GIRO DI SCOTCH', 'y'); sfx('struscia'); this.poi9(); } }
  }
  poi9(k = 0) { this.st = 'lite'; this.k = k; }
  touch() { if (this.st !== 'rotto') super.touch(); }
  end() { if (this.dying === 20) this.gm.pop(this.x, this.y - 6, 'È COLPA TUA.', 'w'); if (this.dying === 58) this.gm.pop(this.x + 36, this.y - 14, 'NO, È DELLO SCOTCH.', 'o'); if (this.dying > 130) { this.gone = true; this.gm.nextBoss(); } }
  draw(cx, cy) { const f = this.dying || this.st === 'rotto' ? 3 : this.st === 'tira' ? 1 : this.st === 'chiavi' || (this.st === 'corna' && this.k > 20) ? 2 : 0, X = this.x + 20 - cx, Y = this.y + 49 - cy; sprFeet('boss/riciclato' + f, X, Y - ((f < 2 && (this.t >> 3) & 1) ? 1 : 0), this.face > 0 && f === 2, this.flash & 2 ? PAL.w : null); if (f === 3) for (let i = 0; i < 4; i++) { const a = this.t * .1 + i * 1.57; rect(X + Math.cos(a) * 26 - 1, Y - 50 + Math.sin(a) * 5, 3, 3, 'y'); } }
}
Object.assign(BOSSES, { capaneo: [Capaneo], sumo: [0, 1, 2].map(i => class extends Goloso9 { constructor(gm) { super(gm, i); } }), riciclato: [Riciclato] });
Object.assign(BATTUTE, {
  capaneo: [['CAPANEO', 'capaneo1', 'IO SFIDO GLI DÈI! E ANCHE TE! SOPRATTUTTO IL TUO NASO!'], ['DANTE', 'dante5', 'MAESTRO, MI HA OFFESO IL NASO.'], ['VIRGILIO', 'virgilio0', 'VIVE DI ATTENZIONE. QUANDO INSULTA, VOLTAGLI LE SPALLE. MI RACCOMANDO: SPALLE.']],
  sumo: [['GOLOSO', 'sumo0', 'CHI ESCE DAL RING SALTA CENA! È L\'UNICA REGOLA!'], ['VIRGILIO', 'virgilio1', 'COLPIRLI NON SERVE: SONO IMBOTTITI. SPINGILI FUORI.'], ['DANTE', 'dante3', 'E SE ESCO IO?'], ['VIRGILIO', 'virgilio2', 'NIENTE CENA.']],
  riciclato: [['SAN PIETRO', 'pietro1', 'IO ERO SOLO DI PASSAGGIO!'], ['MINOTAURO', 'minotauro0', 'MI HANNO DETTO: BUDGET RIDOTTO.'], ['DANTE', 'dante6', 'MA… SONO DUE BOSS ATTACCATI CON LO SCOTCH!'], ['VIRGILIO', 'virgilio2', 'RICICLARE È UN DOVERE. ANCHE ALL\'INFERNO.']],
});
const AREE = {
  capaneo: join([`
....................
....................
....................
....................
....................
...====......====...
....................
.........==.........
....................
...S................
####################
####################`]),
  sumo: join([`
....................
....................
....................
....................
....................
....................
.........==.........
....................
...S................
..################..
..################..
..################..`]),
  riciclato: join([`
....................
....................
....................
....................
.......======.......
....................
....................
...===........===...
....................
...S................
####################
####################`]) };
const extra9 = (id, o) => PLUS.push({ id, hero: 'dante', extra: true, solaArena: true, arena: AREE[id], map: AREE[id], boss: id, signs: [], guide: [], music: 'boss', ...o });
extra9('capaneo', { name: 'CAPANEO, IL SUPERBO', sub: 'BOSS: SI BATTE IGNORANDOLO', biome: 'sabbia', bg: 'sfondi/sabbione', plat: 'pass_pietra', spike: 'spine0', balla: ['nemici/bagnino', 'nemici/granchio'], serve: s => s.level >= 8, come: 'FINISCI LA CITTÀ DI DITE' });
extra9('sumo', { name: 'IL SUMO DEI GOLOSI', sub: 'BOSS: SI VINCE A SPINTE', biome: 'cucina', bg: 'sfondi/gola3', plat: 'pass_crosta', spike: 'spine1', balla: ['nemici/sumo', 'nemici/cuoco'], serve: s => s.level >= 6, come: 'FINISCI LA GOLA' });
extra9('riciclato', { name: 'IL BOSS RICICLATO', sub: 'DUE BOSS AL PREZZO DI UNO', biome: 'mercato', bg: 'sfondi/teatro', plat: 'pass_legno', spike: 'spine0', balla: ['boss/pietro', 'boss/minotauro'], serve: s => s.level >= 9, come: 'FINISCI MALEBOLGE' });
