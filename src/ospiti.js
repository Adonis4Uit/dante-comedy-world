// Ospiti dei pacchetti, duello rapido del Far West, scritte da fumetto.
import { g, W, H, PAL, spr, sprPart, sprFeet, sprBody, rect, text, textC, panel, pad, hit, save, storeSave, clamp, sign, rnd, hasFrame, frameSize } from './core.js';
import { sfx, play, tono } from './audio.js';
import { MAKE } from './actors.js';
import { Tipo, butta } from './compagni.js';
import { attivi, MODI } from './pacchi.js';
import { infila } from './cerchi.js';

const LETT = 'ＡＢＣＤＥＦＧＨＩＪＫＬ', LETT2 = 'ａｂｃｄｅｆｇｈｉｊｋｌ'; // maiuscole: ospiti del livello; minuscole: ospiti in visita nei cerchi della storia
const FACCE = { dante: ['DANTE', 'dante1'], virgilio: ['VIRGILIO', 'virgilio0'], bea: ['BEATRICE', 'bea1'] };
function ospite(s, o) {
  const f2 = hasFrame(o.f + '1');
  return new Tipo(s, { raggio: 28, alto: (hasFrame(o.f + '0') ? frameSize(o.f + '0')[1] : 34) + 12, fatto: () => false, fr() { return hasFrame(o.f + '0') ? o.f + (f2 && (this.t >> 5) & 1 ? 1 : 0) : 'comparse/anima0'; }, usa(gm) {
    const p = gm.p, viso = o.f.split('/').pop() + '0'; p.vx = 0; if (this.s.fatto) { gm.say([[o.chi, viso, o.dopo || 'CI SIAMO GIÀ DETTI TUTTO.']]); return; }
    gm.say(o.dice.map(r => Array.isArray(r) ? [FACCE[r[0]][0], FACCE[r[0]][1], r[1]] : [o.chi, viso, r]), () => { this.s.fatto = true; gm.trofeo('ospite'); if (o.prezzo) { const n = Math.min(o.prezzo, save.florins); save.florins -= n; storeSave(); if (n) { sfx('moneta'); gm.pop(p.cx, p.y - 12, '-' + n + ' FIORINI', 'r'); } } [...o.dono].forEach((c, i) => butta(gm, c, this.x, this.y - 22, (i - o.dono.length / 2) * .7, -3)); if (o.dono) sfx('trofeo'); });
  } });
}
[...LETT].forEach((c, i) => { MAKE[c] = (s, gm) => { const o = (gm.def.ospiti || [])[i]; return o ? ospite(s, o) : null; }; });
let visita = [];
[...LETT2].forEach((c, i) => { MAKE[c] = s => visita[i] ? ospite(s, visita[i]) : null; });
// Nei cerchi della storia gli ospiti arrivano su un tratto di terreno piano, senza toccare la mappa originale.
export function conOspiti(D) {
  if (!D || D.extra || D.arenaRun) return D; const L = attivi().flatMap(p => p.ospiti).filter(o => o.dove.includes(D.id)).slice(0, 3), C = attivi().map(p => p.cartelliDi[D.id]).filter(Boolean).pop(); if (!L.length && !C) return D; let map = D.map; visita = visita.filter(o => L.includes(o) || true); L.forEach((o, i) => { let k = visita.indexOf(o); if (k < 0) { visita.push(o); if (visita.length > 12) visita = visita.slice(-12); k = visita.indexOf(o); } map = infila(map, .24 + i * .3, '........' + LETT2[k] + '.......\n################\n################'); });
  return { ...D, map, signs: C ? D.signs.map((s, i) => C[i] || s) : D.signs };
}

// ---------- duello rapido: si aspetta «ORA!», poi si preme per primi ----------
class DuelloRapido {
  constructor(gm, s) { this.gm = gm; this.s = s; this.t = 0; this.via = 130 + Math.floor(rnd(190)); this.lui = 30 - Math.min(12, (save.stat.duelli | 0) * 2) + Math.floor(rnd(8)); this.fine_ = 0; play(''); sfx('campana'); }
  tap() { return true; }
  step() {
    this.t++; const k = this.t; if (this.fine_) { if (++this.fine_ > 90 || (this.fine_ > 40 && (hit.a || hit.b))) { this.gm.chiedi(null); play(this.gm.def.music); this.chiudi(); } return; }
    if (k < this.via && k % 50 === 0) sfx('atterra'); if (k === this.via) sfx('tuono');
    if (k > 24 && (hit.a || hit.b || hit.d)) { if (k < this.via) this.esito(0, 'TROPPO PRESTO!'); else this.esito(1, (k - this.via) + ' SCATTI. FULMINEO!'); } else if (k >= this.via + this.lui) this.esito(0, 'TROPPO LENTO!');
  }
  esito(v, s) { this.v = v; this.ms = s; this.fine_ = 1; sfx(v ? 'trofeo' : 'trombetta'); }
  chiudi() { const gm = this.gm, p = gm.p; this.s.fatto = true; if (this.v) { save.stat.duelli = (save.stat.duelli | 0) + 1; storeSave(); gm.trofeo('pistolero'); for (let i = 0; i < 8; i++) butta(gm, i === 7 ? 'o' : '$', this.s.x, this.s.y - 20, (i - 4) * .5, -3 - rnd(1)); gm.pop(p.cx, p.y - 14, 'SONO VOLATE PAROLE GROSSE', 'y'); } else { this.s.fatto = false; const n = Math.min(3, save.florins); save.florins -= n; gm.pop(p.cx, p.y - 14, n ? '-' + n + ' FIORINI. RIPROVA!' : 'RIPROVA!', 'r'); } }
  draw() {
    const t = this.t, ora = t >= this.via, f = this.fine_; sprPart('sfondi/ovest', 0, 0, 320, 180, 0, 0); rect(0, 128, W, 52, '#200818'); rect(0, 0, W, 22, 'k'); rect(0, 158, W, 22, 'k'); for (let i = 0; i < 9; i++) rect((i * 47 + t) % W, 132 + (i * 13) % 20, 10, 1, '#483038');
    const x = (t * 1.3) % 420 - 50; g.save(); g.translate(x, 122 - Math.abs(Math.sin(t * .1)) * 10); g.rotate(t * .12); spr('ospiti/rotolacampo', -8, -8); g.restore();
    const w = this.gm.p.who; g.save(); g.translate(58, 150); g.scale(2, 2); sprBody(w + '/' + (f && this.v ? 'lancia' : f ? 'colpito' : 'fermo0'), 0, 0); g.restore(); g.save(); g.translate(256, 150); g.scale(2, 2); sprFeet('comparse/pistolero' + (f && !this.v ? 1 : 0), 0, f && this.v ? 4 : 0, false, f && this.v && f < 8 ? PAL.w : null); g.restore();
    if (!ora && !f) { textC('MANO ALLA PENNA…', 30, 'y', 'k'); if (t > 60) rect(150 + (t >> 4) % 3 * 8, 46, 4, 4, 'w'); } else if (!f) { g.save(); g.translate(160, 52); const k = 3 + Math.sin(t * .8) * .3; g.scale(k, k); text('ORA!', -16, -4, 'r', 'k'); g.restore(); } else { rect(66, 28, 188, 18, 'k'); textC(this.ms, 33, this.v ? 'y' : 'r'); textC(this.v ? 'RESTA DI SASSO. ANZI, DI OSSO.' : 'E SPARA PURE UNA BANDIERINA.', 164, 'w'); }
  }
}
MAKE['╳'] = s => new Tipo(s, { raggio: 34, alto: 52, fr: () => 'comparse/pistolero0', usa(gm) { gm.p.vx = 0; gm.say([['SCHELETRO', 'pistolero0', 'QUESTA TERZINA È TROPPO PICCOLA PER TUTTI E DUE.'], [FACCE[gm.p.who][0], FACCE[gm.p.who][1], 'QUANDO SENTI «ORA», PREMO. CIOÈ, SPARO. CIOÈ, SCRIVO.']], () => gm.chiedi(new DuelloRapido(gm, this.s))); } });

// ---------- onomatopee: solo con lo stile fumetto ----------
const ONO = { colpo: ['SBAM!', 'PUM!', 'SDENG!', 'TOC!'], fine: ['SBARABAM!', 'SPLAT!', 'PATAPUM!'], ahi: ['AHIA!', 'GASP!', 'OUCH!'], salto: ['HOP!'], tonfo: ['TONF!'], boss: ['CRASH!', 'KABOOM!', 'SKRANG!'] };
export const fumettoOn = () => (save.trucchi.effetto || MODI.effetto) === 'fumetto';
export function ono(gm, x, y, k) { if (!fumettoOn()) return; const L = ONO[k]; gm.onos = gm.onos || []; if (gm.onos.length > 4) gm.onos.shift(); gm.onos.push({ x, y, s: L[Math.floor(rnd(L.length))], t: 0, r: (rnd(.4) - .2) }); }
export function drawOno(gm, cx, cy) {
  if (!gm.onos || !gm.onos.length) return; for (const o of gm.onos) { o.t++; const k = Math.min(1, o.t / 5) * (o.t > 30 ? 1 - (o.t - 30) / 8 : 1), w = o.s.length * 4 + 10; if (k <= 0) continue; g.save(); g.translate(Math.round(clamp(o.x - cx, w + 4, W - w - 4)), Math.round(clamp(o.y - cy - 14, 36, 150))); g.rotate(o.r); g.scale(k, k); for (const [c, e] of [['#000', 3], ['#fff', 0]]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283, r = (i & 1 ? .78 : 1.12); g.lineTo(Math.cos(a) * (w * r + e), Math.sin(a) * (12 * r + e)); } g.fill(); } text(o.s, -o.s.length * 4, -4, 'k'); g.restore(); } gm.onos = gm.onos.filter(o => o.t < 38);
}
