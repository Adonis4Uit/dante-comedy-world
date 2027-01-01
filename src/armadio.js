// L'armadio (0.1.29): in un posto solo quello che i tre hanno addosso, comprato in bottega o scelto nell'editor, e il tasto che rimette tutto com'era. Si apre dal menu, dalle opzioni e dall'editor.
import { g, W, H, save, storeSave, hit, sprBody, hasFrame, rect, text, textC, wrap, panel } from './core.js';
import { play, sfx } from './audio.js';
import { tasto, tastoW } from './quadri.js';
import { app, go, Title, SKINS, sbloccato, applySkins } from './scenes.js';
import { Sartoria } from './laboratorio.js';
import { zona29 } from './tinte.js';
import { vestiTutti } from './pacchi.js';

const CHI29 = [['dante', 'DANTE', 'o'], ['bea', 'BEATRICE', 'y'], ['virgilio', 'VIRGILIO', 'c']];
// Gli abiti di un eroe che si possono mettere adesso: comprati, o vinti.
export const abiti29 = w => SKINS.filter(s => s.w === w && s.id !== 'base' && ((save.own || {})[s.id] || s.lock && sbloccato(s.lock)));
export const addosso29 = w => SKINS.find(s => s.id === (save.wear || {})[w] && s.id !== 'base') || null;
// Mette un abito di bottega. Se l'editor aveva colorato la stessa cosa, vince l'ultima scelta: quel colore torna «come prima».
export function indossa29(w, id) {
  save.wear = save.wear || {}; save.own = save.own || {}; save.wear[w] = id || null; const s = id && SKINS.find(q => q.id === id), e = save.eroe; if (s) { save.own[id] = 1; if (e && e.on && e.corpo === w) for (const [da] of s.map) { const z = zona29(w, da); if (z) e[z] = 0; } } storeSave(); applySkins();
}
export const eroeMio29 = () => { const e = save.eroe; return !!(e && e.on && (e.testa && e.testa !== e.corpo || e.cappello || e.viso || e.veste || e.scarpe || e.pelle || e.capelli)); };
export const vestiti29 = () => CHI29.some(([w]) => addosso29(w)) || eroeMio29();
export function spoglia29() { save.wear = {}; if (save.eroe) save.eroe = { ...save.eroe, on: 0 }; storeSave(); applySkins(); vestiTutti(); }

export class Armadio29 {
  constructor(back) { this.back = back || (() => new Title()); this.t = 0; this.i = 0; this.ok = null; app.ui = 'menu'; save.own = save.own || {}; save.wear = save.wear || {}; }
  get tasti() { return { a: this.i < 3 ? 'CAMBIA' : 'OK', b: 'ESCI' }; }
  tap(x, y) { if (y < 18) { if (x > 230) { sfx('menu'); go(this.back); } return false; } const k = y < 122 ? Math.floor((x - 5) / 104) : y < 142 ? x < W / 2 ? 3 : 4 : -1; if (k < 0 || k > 4) return false; const su = this.i === k; this.i = k; if (!su) sfx('menu'); return su || k > 2; }
  dico(s) { this.ok = { s, t: 110 }; }
  fa(d = 1) {
    if (this.i < 3) { const [w, n] = CHI29[this.i], L = ['', ...abiti29(w).map(s => s.id)]; if (L.length < 2) { sfx('no'); this.dico(n + ': NIENTE IN ARMADIO. SI COMPRA IN BOTTEGA.'); return; } const k = Math.max(0, L.indexOf(save.wear[w] || '')); indossa29(w, L[(k + d + L.length) % L.length]); sfx('ok'); const s = addosso29(w); this.dico(s ? n + ': ' + s.n : n + ': ABITI DI SERIE'); }
    else if (this.i === 3) { spoglia29(); sfx('svanisce'); this.dico('TUTTO COME PRIMA. I VESTITI RESTANO IN ARMADIO.'); } else { sfx('ok'); const me = this; go(() => new Sartoria(() => me)); }
  }
  step() {
    this.t++; if (this.ok && --this.ok.t < 0) this.ok = null; if (hit.b || hit.start) { sfx('menu'); go(this.back); return; }
    if (this.i < 3) { if (hit.right) { this.i = (this.i + 1) % 3; sfx('menu'); } if (hit.left) { this.i = (this.i + 2) % 3; sfx('menu'); } if (hit.down) { this.i = this.i < 2 ? 3 : 4; sfx('menu'); } } else { if (hit.right || hit.left) { this.i = 7 - this.i; sfx('menu'); } if (hit.up) { this.i = this.i === 3 ? 0 : 2; sfx('menu'); } } if (hit.a) this.fa();
  }
  draw() {
    const t = this.t; rect(0, 0, W, H, '#3a2014'); for (let x = 0; x < W; x += 16) { rect(x, 0, 15, H, x & 16 ? '#45281a' : '#4c2e1e'); rect(x, 0, 1, H, '#2c170e'); } rect(0, 0, W, 17, 'k'); text('L\'ARMADIO', 8, 5, 'y'); { const w = tastoW('b'); tasto('b', W - 38 - w, 3); text('ESCI', W - 34, 5, 'l'); }
    CHI29.forEach(([w, n, c], i) => {
      const x = 5 + i * 104, su = this.i === i, s = addosso29(w), mio = eroeMio29() && save.eroe.corpo === w; rect(x, 20, 102, 100, 'k'); rect(x + 1, 21, 100, 98, su ? '#8a5428' : '#5c3820'); rect(x + 4, 24, 94, 66, '#20140e'); rect(x + 4, 24, 94, 2, 'B'); for (let j = 0; j < 7; j++) { const X = x + 10 + j * 14; rect(X, 26, 1, 4, 'l'); rect(X - 3, 30, 7, 1, 'l'); } // l'asta con le grucce
      g.save(); g.beginPath(); g.rect(x + 4, 24, 94, 66); g.clip(); g.translate(x + 51, 89); g.scale(1.55, 1.55); const f = su ? '/corsa' + ((t >> 3) & 3) : '/fermo' + ((t >> 6) & 1); sprBody(hasFrame(w + f) ? w + f : w + '/fermo0', 0, 0); g.restore(); if (su) { rect(x + 1, 21, 100, 1, 'y'); rect(x + 1, 118, 100, 1, 'y'); rect(x + 1, 21, 1, 98, 'y'); rect(x + 100, 21, 1, 98, 'y'); text('<', x + 6, 54, 'y'); text('>', x + 89, 54, 'y'); }
      textC(n, 93, c, null, x + 51); const q = wrap(s ? s.n : 'DI SERIE', 12).slice(0, 2); q.forEach((r, j) => textC(r, 103 + j * 8, s ? 'w' : 'l', null, x + 51)); if (mio) { rect(x + 62, 25, 36, 9, 'R'); g.save(); g.translate(x + 64, 27.5); g.scale(.5, .5); text('SU MISURA', 0, 0, 'y'); g.restore(); } });
    [['TOGLI TUTTO', 'R'], ['EDITOR DELL\'EROE', '#304878']].forEach(([s, c], j) => { const x = j ? W / 2 + 2 : 5, su = this.i === 3 + j; rect(x, 123, W / 2 - 7, 18, su ? 'y' : 'k'); rect(x + 1, 124, W / 2 - 9, 16, c); textC(s, 128, su ? 'w' : 'e', null, x + W / 4 - 3); });
    panel(5, 144, W - 10, 34, 'B', 'k'); const s = this.ok ? this.ok.s : this.i < 3 ? 'GLI ABITI COMPRATI IN BOTTEGA. QUI LI METTI E LI TOGLI QUANDO VUOI.' : this.i === 3 ? 'RIMETTE GLI ABITI DI SERIE E SPEGNE L\'EROE SU MISURA. NON SI PERDE NIENTE.' : 'TESTA, CAPPELLO, COLORI: IL PERSONAGGIO FATTO DA TE.'; wrap(s, 37).slice(0, 2).forEach((r, j) => text(r, 12, 151 + j * 11, this.ok ? 'g' : 'w'));
  }
}
