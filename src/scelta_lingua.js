// La scelta della lingua (0.1.27): due cartoline dal vivo, italiano e inglese, e sotto, per chi vuole, menu e gioco in lingue diverse. Si apre la prima volta e da Opzioni.
// Qui i testi sono già nelle due lingue: non si traducono (lingue/non-testo.json).
import { g, W, H, save, storeSave, hit, rect, text, textC, scritta9, clamp, sprBody, spr, clearInput, superG } from './core.js';
import { inglese, menuInglese } from './lingua.js';
import { app, go } from './scenes.js';
import { sfx, play } from './audio.js';
import { tasto, tastoW } from './quadri.js';

const DUE27 = [
  { v: 'it', n: 'ITALIANO', s: 'NEL MEZZO DEL CAMMIN…', r: ['SVENGO DA', 'SETTECENTO ANNI.'], c: '#1e7a3c', d: '#0c3c1c', chi: 'dante', f: t => t % 220 > 150 ? 'svenuto' : t % 220 > 90 ? 'impreca' : 'fermo0' },
  { v: 'en', n: 'ENGLISH', s: 'MIDWAY UPON THE JOURNEY…', r: ['I ALSO FAINT', 'IN ENGLISH.'], c: '#2a4aa8', d: '#101c50', chi: 'bea', f: t => t % 220 > 90 ? 'chitarra' : 'fermo0' },
];
const PAROLE27 = { it: { m: 'MENU', g: 'GIOCO', d: 'ANCHE DIVERSE, SE VUOI', ok: 'QUESTA', e: 'ESCI' }, en: { m: 'MENUS', g: 'GAME', d: 'MIX THEM IF YOU LIKE', ok: 'THIS ONE', e: 'EXIT' } };
export class SceltaLingua27 {
  constructor(poi, prima) { this.cinema = true; this.poi = poi; this.prima = !!prima; this.t = 0; this.m = menuInglese() ? 'en' : 'it'; this.k = inglese() ? 'en' : 'it'; if (prima) { try { if (!/^it/i.test(navigator.language || 'it')) this.m = this.k = 'en'; } catch (e) { /* resta italiano */ } } this.i = this.m === 'en' ? 1 : 0; this.w = [0, 0]; app.ui = 'menu'; if (!prima) play('mappa'); else play('titolo'); }
  get P() { return PAROLE27[this.i === 1 || this.i > 1 && this.m === 'en' ? 'en' : 'it']; }
  get tasti() { return { a: this.P.ok, b: this.prima ? '' : this.P.e, c: '', d: '' }; }
  usa(m, k) {
    if (this.fine) return; save.linguaM = m; save.linguaG = k; save.linguaScelta = 1; storeSave(); sfx('trofeo'); const diversa = (m === 'en') !== !!menuInglese() || (k === 'en') !== !!inglese(); this.fine = 1; clearInput();
    // I testi si leggono quando il gioco si apre: per cambiarli tutti si ricarica.
    if (diversa) setTimeout(() => { try { location.replace(location.pathname + (location.hash === '#prova' ? '#prova' : '')); if (location.hash) location.reload(); } catch (e) { location.reload(); } }, 260); else go(this.poi);
  }
  tap(x, y) {
    if (y < 18 && x > 250 && !this.prima) { go(this.poi); return false; } if (y > 26 && y < 132) { const i = x < W / 2 ? 0 : 1; if (this.i === i) return true; this.i = i; sfx('menu'); return false; } if (!this.prima && y > 138 && y < 176) { this.i = y < 157 ? 2 : 3; this.gira(); return false; } return false;
  }
  gira() { if (this.i === 2) this.m = this.m === 'en' ? 'it' : 'en'; else this.k = this.k === 'en' ? 'it' : 'en'; this.misto = 1; sfx('ok'); }
  step() {
    this.t++; if (this.fine) return; if (this.t < 10) return; const n = this.prima ? 2 : 5;
    if (this.i < 2) { if (hit.left || hit.right) { this.i ^= 1; sfx('menu'); } if (hit.down && !this.prima) { this.i = 2; sfx('menu'); } } else { if (hit.down && this.i < n - 1 && (this.i < 3 || this.misto)) { this.i++; sfx('menu'); } if (hit.up) { this.i = this.i === 2 ? (this.m === 'en' ? 1 : 0) : this.i - 1; sfx('menu'); } if ((hit.left || hit.right) && this.i < 4) this.gira(); }
    if (hit.a || hit.start) { if (this.i < 2) this.usa(DUE27[this.i].v, DUE27[this.i].v); else if (this.i === 4) this.usa(this.m, this.k); else this.gira(); } else if (hit.b && !this.prima) { sfx('menu'); if (this.misto) this.usa(this.m, this.k); else go(this.poi); }
  }
  draw() {
    const t = this.t, su9 = this.prima ? 10 : 0; rect(0, 0, W, H, '#140a24'); for (let y = 0; y < H; y += 12) for (let x = (y / 12 & 1) * 12; x < W; x += 24) rect(x, y, 11, 11, '#180c2c'); if (this.prima) textC('CHE LINGUA?  WHICH LANGUAGE?', 11, 'y'); else text('LINGUA / LANGUAGE', 10, 5, 'y'); if (!this.prima) { const w = tastoW('b'); tasto('b', W - 38 - w, 3); text(this.P.e, W - 34, 5, 'l'); }
    DUE27.forEach((q, i) => {
      const su = this.i === i, h = 104, a = this.w[i] += ((su ? 1 : 0) - this.w[i]) * .2, x = 10 + i * 154, y = 24 + su9 - a * 3, w = 146; rect(x - 2, y - 2, w + 4, h + 4, su ? ((t >> 3) & 1 ? 'y' : 'o') : 'k'); rect(x, y, w, h, q.d); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); for (let k = 0; k < 6; k++) { g.globalAlpha = .12 + .05 * k; rect(x, y + 34 + k * 9, w, 9, q.c); } g.globalAlpha = 1; rect(x, y + h - 20, w, 20, '#241408'); rect(x, y + h - 20, w, 2, '#6a4420');
      rect(x + w - 60, y + 17, 54, 36, 'k'); rect(x + w - 59, y + 18, 52, 34, '#f4ead0'); const B = su ? q.r : [q.v === 'it' ? 'CIAO!' : 'HELLO!', '']; B.forEach((s, k) => { const L = s.split(' '); if (!su) text(s, x + w - 33 - s.length * 4, y + 31, '#301808'); }); if (su) { rect(x + w - 60, y + 17, 54, 36, q.d); rect(x + 56, y + 20, w - 62, 34, 'k'); rect(x + 57, y + 21, w - 64, 32, '#f4ead0'); rect(x + 52, y + 42, 6, 4, '#f4ead0'); const P = this.spezza(q.r.join(' '), 10); P.slice(0, 3).forEach((s, k) => text(s, x + 60, y + 24 + k * 9, '#301808')); }
      const k = q.chi + '/' + (su ? q.f(t) : 'fermo0'); g.save(); g.translate(x + 30, y + h - 19); const z = su ? 1.35 : 1.15; g.scale(z, z); sprBody(k, 0, 0); g.restore(); g.restore(); const nw = q.n.length * 8; rect(x + w / 2 - nw / 2 - 5, y - 1, nw + 10, 14, su ? '#881400' : '#281440'); scritta9(q.n, x + w / 2 - nw / 2, y + 2, su ? 'w' : 'l'); this.riga(q.s, x + w / 2, y + h - 12, su ? 'y' : 'l', w - 4);
    });
    if (this.prima) { const P = this.P, w = tastoW('a') + 6 + P.ok.length * 8, x = 160 - w / 2; tasto('a', x, 152); text(P.ok, x + tastoW('a') + 6, 155, 'w'); }
    else { const P = PAROLE27[this.m], R = [[P.m, this.m], [P.g, this.k]]; R.forEach(([n, v], k) => { const y = 138 + k * 15, su = this.i === 2 + k; rect(10, y, W - 20, 13, su ? '#3c1c50' : '#1c1030'); text(n, 30, y + 3, su ? 'w' : 'l'); if (su) spr('cursore', 16, y + 3); ['it', 'en'].forEach((l, j) => { const s = DUE27[j].n, X = 130 + j * 84, on = v === l; rect(X - 4, y + 1, s.length * 8 + 8, 11, on ? (j ? '#2a4aa8' : '#1e7a3c') : '#100818'); text(s, X, y + 3, on ? 'w' : 'd'); }); }); const s = this.misto ? 'OK' : P.d; if (this.misto) { const su = this.i === 4; rect(120, 168, 80, 12, su ? '#881400' : '#281440'); textC(s, 170, su ? 'y' : 'l'); } else textC(s, 170, 'd'); }
    if (this.fine) { g.globalAlpha = clamp((this.f9 = (this.f9 || 0) + 1) / 14, 0, 1); rect(0, 0, W, H, 'k'); g.globalAlpha = 1; }
  }
  spezza(s, n) { const o = []; let r = ''; for (const w of s.split(' ')) { if ((r + ' ' + w).trim().length > n) { o.push(r); r = w; } else r = (r + ' ' + w).trim(); } o.push(r); return o; }
  // Una riga che si stringe se non ci sta.
  riga(s, cx, y, c, w) { const l = s.length * 8, z = Math.min(1, w / l); g.save(); g.translate(cx, y); g.scale(z, 1); text(s, -l / 2, 0, c); g.restore(); }
}
