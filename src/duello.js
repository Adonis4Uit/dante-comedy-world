// Duello col plettro d'oro: lo scheletro suona una frase, Beatrice la rifà con le frecce. Chi sbaglia perde una corda.
import { W, H, PAL, spr, sprFeet, sprBody, rect, text, textC, panel, hit, save, storeSave, clamp, rnd } from './core.js';
import { play, sfx, tono } from './audio.js';
import { tasto, tastoW, uscita9, inUscita } from './quadri.js';
import { app, go, bigText, trofeo, Talk } from './scenes.js';
import { Plus } from './premi.js';

const DIR = ['left', 'down', 'up', 'right'], SEGNO = ['sx', 'giu', 'su', 'dx'], ALT = [64, 67, 71, 76], COLN = 'ucyr';
const FRASI = { vince: ['QUESTA ERA FACILE.', 'HO LE DITA D\'OSSO. LETTERALMENTE.', 'SENTI CHE ASSOLO!'], perde: ['EHI! CHI TI HA INSEGNATO?!', 'NON VALE, SEI VIVA! …QUASI.', 'LA MIA CORDA PREFERITA!'] };
export class Duello {
  constructor() { this.cinema = false; this.t = 0; this.giro = 0; this.io = 4; this.lui = 5; this.st = 'inizio'; this.seq = []; this.n = 0; this.k = 0; this.say = null; this.sc = 0; app.ui = 'gioco'; this.def = { biome: 'acheronte' }; play('duello'); this.talk = new Talk([['CHITARRISTA DANNATO', 'chitarrista0', 'IO SFIDO TUTTI, DAL 1300. SE PERDI, MI LASCI LA CHITARRA.'], ['BEATRICE', 'bea1', 'E SE VINCO?'], ['CHITARRISTA DANNATO', 'chitarrista0', 'IL PLETTRO D\'ORO. RIPETI QUELLO CHE SUONO, CON LE FRECCE. SE CI RIESCI.']], () => { this.talk = null; this.nuova(); }, true); }
  nuova() { this.giro++; const n = Math.min(3 + this.giro - 1, 8), s = []; for (let i = 0; i < n; i++) { let q = Math.floor(rnd(4)); if (i > 1 && q === s[i - 1] && q === s[i - 2]) q = (q + 1) % 4; s.push(q); } this.seq = s; this.st = 'ascolta'; this.k = -30; this.n = 0; this.passo = Math.max(17, 32 - this.giro * 2); }
  get tasti() { return this.st === 'fine' || this.talk ? { a: 'AVANTI' } : { c: 'ESCI' }; }
  esci23() { sfx('menu'); go(() => new Plus()); }
  dice(L) { this.frase = { s: L[Math.floor(rnd(L.length))], t: 100 }; }
  tap(x, y) { if (this.st !== 'fine' && inUscita(129, 4, x, y)) { sfx('menu'); go(() => new Plus()); return false; } return !!this.talk || this.st === 'fine'; }
  step() {
    this.t++; if (this.sc > 0) this.sc--; if (this.frase && --this.frase.t < 0) this.frase = null; if (this.talk) { this.talk.step(); return; } if (this.lampo > 0) this.lampo--;
    if (hit.start || hit.c) { sfx('menu'); go(() => new Plus()); return; }
    if (this.st === 'ascolta') { this.k++; if (this.k >= 0 && this.k % this.passo === 0) { const i = this.k / this.passo; if (i < this.seq.length) { this.v = i; tono(ALT[this.seq[i]] - 12, this.passo - 3, .5); this.lui1 = 12; } else { this.st = 'tocca'; this.k = 0; this.n = 0; this.v = -1; } } }
    else if (this.st === 'tocca') {
      this.k++; const lim = this.passo * 2.6 + (this.n ? 0 : 50); let d = -1; DIR.forEach((q, i) => { if (hit[q]) d = i; });
      if (d >= 0) { if (d === this.seq[this.n]) { tono(ALT[d], 12, .5); this.n++; this.k = 0; this.lampo = 8; this.io1 = 12; if (this.n >= this.seq.length) this.esito(true); } else this.esito(false); } else if (this.k > lim) this.esito(false);
    } else if (this.st === 'pausa') { if (++this.k > 80) { if (this.lui <= 0 || this.io <= 0) { this.st = 'fine'; this.k = 0; play(this.lui <= 0 ? 'vittoria' : 'svenuto'); if (this.lui <= 0) { trofeo('duello'); save.plus = save.plus || {}; save.plus.duello = 1; save.florins += 30; save.dischi.duello = 1; storeSave(); } } else this.nuova(); } }
    else if (this.st === 'fine') { if (++this.k > 60 && (hit.a || hit.b)) go(() => new Plus()); }
    if (this.io1 > 0) this.io1--; if (this.lui1 > 0) this.lui1--;
  }
  esito(ok) { this.st = 'pausa'; this.k = 0; this.sc = 16; this.ok = ok; if (ok) { this.lui--; sfx('riff'); this.dice(FRASI.perde); } else { this.io--; sfx('ahi'); this.dice(FRASI.vince); } }
  draw() {
    const t = this.t, s = this.sc && (this.sc >> 1) & 1 ? 2 : 0; spr('sfondi/palco', s, 0); const b = (t >> 3) & 1; for (let i = 0; i < 12; i++) { const h = 6 + Math.abs(Math.sin(t * .12 + i)) * 6; rect(8 + i * 27, H - h, 14, h, '#0c0414'); }
    const perso = this.lui <= 0, vinto = this.io <= 0; sprFeet('boss/chitarrista' + (perso ? 2 : this.lui1 > 0 ? 1 : 0), 250 - s, 160 - (this.lui1 > 0 ? 1 : 0)); sprBody(vinto ? 'bea/colpito' : perso ? 'bea/balla' + b : this.io1 > 0 ? 'bea/duello1' : 'bea/duello0', 72, 160);
    [[this.io, 4, 14, 'BEATRICE'], [this.lui, 5, 196, 'DANNATO']].forEach(([n, m, x, q]) => { rect(x - 4, 4, 114, 24, 'k'); text(q, x, 7, 'w'); for (let i = 0; i < m; i++) { rect(x + i * 21, 18, 18, 6, 'd'); if (i < n) { rect(x + i * 21, 20, 18, 2, 'y'); rect(x + i * 21, 20, 18, 1, 'w'); } } });
    if (!this.talk && this.st !== 'fine') {
      const n = this.seq.length, w = n * 26 + 12, x = (W - w) >> 1; panel(x, 60, w, 40, this.st === 'tocca' ? 'g' : 'y', 'n'); this.seq.forEach((d, i) => { const X = x + 8 + i * 26, on = this.st === 'ascolta' ? i === this.v : i < this.n, vis = this.st === 'ascolta' ? i <= this.v : this.st === 'pausa' || i < this.n; rect(X, 68, 22, 24, 'k'); rect(X + 1, 69, 20, 22, on ? COLN[d] : 'd'); if (vis) tasto(SEGNO[d], X + 5, 74); else text('?', X + 7, 76, 'l'); });
      rect(110, 104, 100, 12, 'k'); textC(this.st === 'ascolta' ? 'ASCOLTA…' : this.st === 'tocca' ? 'ORA TU!' : this.ok ? 'PERFETTO!' : 'STONATO!', 106, this.st === 'pausa' ? (this.ok ? 'g' : 'r') : 'w', 'k'); if (this.st === 'tocca') { const lim = this.passo * 2.6 + (this.n ? 0 : 50); rect(x, 101, w * (1 - this.k / lim), 3, 'y'); }
    }
    if (this.frase && !this.talk) { const w = this.frase.s.length * 8 + 12, x = clamp((this.ok ? 250 : 250) - w / 2, 4, W - w - 4); rect(x, 34, w, 16, 'k'); rect(x + 1, 35, w - 2, 14, 'w'); text(this.frase.s, x + 6, 38, 'k'); }
    if (this.st === 'fine') { bigText(perso ? 'PLETTRO D\'ORO!' : 'RIVINCITA?', perso ? 48 : 80, 62, 'y'); if (perso) { spr('var/moneta/plettro/' + ((t >> 3) % 6), 152, 90); textC('+30 FIORINI E UN DISCO NUOVO', 112, 'w', 'k'); } else textC('LA CHITARRA TE LA TIENI. PER ORA.', 96, 'w', 'k'); }
    if (this.talk) this.talk.draw(); else if (this.st !== 'fine') uscita9(129, 4);
  }
}
