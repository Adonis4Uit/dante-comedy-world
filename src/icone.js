// L'icona dell'app si sceglie (0.1.26): sul telefono cambia quella della schermata iniziale, sul computer quella della finestra, sul sito quella della linguetta. Quella di prima resta nell'elenco.
import { g, W, H, rect, text, textC, hit, save, storeSave, clamp, wrap } from './core.js';
import { play, sfx } from './audio.js';
import { tasto, tastoW } from './quadri.js';
import { app, go, Title } from './scenes.js';
import { immagini } from './pelle.js';
import { ICONE26 } from './icone_elenco.js';

const COL = 6, LATO = 40, PX = 47, PY = 45, Y0 = 24;
export const iconaOra26 = () => ICONE26.find(q => q[0] === save.icona26) || ICONE26[0];
// Sul sito: la linguetta del browser prende la stessa immagine.
export function linguetta26() { if (window.DCWApp || !save.icona26) return; const im = immagini['ic26_' + iconaOra26()[0]]; if (!im || !im.src) return; let l = document.querySelector('link[rel=icon]'); if (!l) { l = document.createElement('link'); l.rel = 'icon'; document.head.append(l); } l.href = im.src; }
export function mettiIcona26(k) { const N = window.DCWApp, prima = k === ICONE26[0][0]; let ok = true; try { if (N && N.icona) ok = N.icona(prima ? '' : k) !== false; } catch (e) { ok = false; } if (!ok) return false; if (prima) delete save.icona26; else save.icona26 = k; storeSave(); if (!N) { save.icona26 = k; linguetta26(); if (prima) delete save.icona26; } return true; }
export class SceltaIcona26 {
  get tasti() { return { a: 'USA QUESTA', b: 'INDIETRO' }; }
  constructor(back) { this.back = back || (() => new Title()); this.t = 0; this.i = Math.max(0, ICONE26.indexOf(iconaOra26())); app.ui = 'menu'; play('mappa'); }
  get r0() { const righe = Math.ceil(ICONE26.length / COL); return clamp(Math.floor(this.i / COL) - 1, 0, Math.max(0, righe - 3)); }
  posto(i) { return [20 + (i % COL) * PX, Y0 + (Math.floor(i / COL) - this.r0) * PY]; }
  tap(x, y) { if (y < 18) { this.esci(); return false; } for (let i = 0; i < ICONE26.length; i++) { const [a, b] = this.posto(i); if (b >= Y0 && x >= a - 3 && x < a + LATO + 4 && y >= b - 2 && y < b + LATO + 3) { if (this.i === i) return true; this.i = i; sfx('menu'); return false; } } return false; }
  esci() { sfx('menu'); go(this.back); }
  step() {
    this.t++; if (this.ms && --this.ms.t < 0) this.ms = null; const n = ICONE26.length; if (hit.right) { this.i = (this.i + 1) % n; sfx('menu'); } if (hit.left) { this.i = (this.i + n - 1) % n; sfx('menu'); } if (hit.down) { this.i = this.i + COL < n ? this.i + COL : this.i % COL; sfx('menu'); } if (hit.up) { this.i = this.i - COL >= 0 ? this.i - COL : this.i; sfx('menu'); } if (hit.b || hit.start) { this.esci(); return; }
    if (hit.a && this.t > 8) { const [k, s] = ICONE26[this.i]; if (mettiIcona26(k)) { sfx('trofeo'); this.ms = { s: 'FATTO: ' + s, t: 150 }; } else { sfx('no'); this.ms = { s: 'QUI NON SI PUÒ CAMBIARE', t: 120 }; } }
  }
  draw() {
    rect(0, 0, W, H, '#20102c'); for (let y = 0; y < H; y += 8) for (let x = (y / 8 & 1) * 8; x < W; x += 16) rect(x, y, 2, 2, '#341c48'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; const ora = iconaOra26(), r0 = this.r0;
    ICONE26.forEach(([k], i) => { const r = Math.floor(i / COL) - r0; if (r < 0 || r > 2) return; const [x, y] = this.posto(i), su = i === this.i, z = su ? 3 + Math.sin(this.t * .12) : 0, im = immagini['ic26_' + k]; if (su) { rect(x - 5, y - 5, LATO + 10, LATO + 10, 'y'); rect(x - 4, y - 4, LATO + 8, LATO + 8, 'k'); } if (im && im.width) g.drawImage(im, x - z / 2, y - z / 2, LATO + z, LATO + z); else rect(x, y, LATO, LATO, 'd'); if (ICONE26[i] === ora) { rect(x + LATO - 9, y + LATO - 9, 11, 11, 'k'); rect(x + LATO - 8, y + LATO - 8, 9, 9, 'g'); rect(x + LATO - 6, y + LATO - 4, 2, 2, 'w'); rect(x + LATO - 4, y + LATO - 6, 2, 4, 'w'); } }); g.imageSmoothingEnabled = false;
    rect(0, 0, W, 17, 'k'); text('L\'ICONA DELL\'APP', 8, 5, 'y'); { const s = 'INDIETRO', w = tastoW('b'); tasto('b', W - 10 - s.length * 8 - w, 2); text(s, W - 6 - s.length * 8, 5, 'l'); } rect(0, 159, W, 21, 'k'); rect(0, 159, W, 1, 'y');
    if (this.ms) textC(this.ms.s, 166, 'g'); else { textC(ICONE26[this.i][1] + (ICONE26[this.i] === ora ? ' (IN USO)' : ''), 162, 'w'); textC(window.DCWApp ? 'IL TELEFONO CI METTE QUALCHE SECONDO' : 'CAMBIA LA LINGUETTA DEL BROWSER', 171, 'l'); }
  }
}
