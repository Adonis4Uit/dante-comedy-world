// Cartoline (0.1.17): si sceglie quale mandare. Quella di sempre, più quattro dipinte in stile dantesco: codice miniato, posta infernale, manifesto da viaggio, bronzo.
import { g, W, H, buf, hit, save, storeSave, rect, spr, sprBody, text, textC, bigText, wrap, clamp } from './core.js';
import { sfx, play } from './audio.js';
import { go } from './scenes.js';
import { tagli16, caricaTagli } from './pelle.js';
import { classica, spedisci9 } from './premi.js';
import { tasto } from './quadri.js';

const INK = '#38160a', quadro = (k, senza) => { const im = tagli16['car_' + k]; if (!im) { rect(0, 0, W, H, senza); return false; } g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, W, H); g.imageSmoothingEnabled = false; return true; };
const righe = (s, n, x, y, c, passo = 10, cen = 0) => { const L = wrap(s, n); L.forEach((r, i) => cen ? text(r, Math.round(cen - r.length * 4), y + i * passo, c) : text(r, x, y + i * passo, c)); return y + L.length * passo; };
const nomeD = r => (r.nome || 'INFERNO').slice(0, 24), plurale = (n, a, b) => n + ' ' + (n === 1 ? a : b);
const PS = ['P.S. MANDA CALZINI.', 'P.S. NON DIRLO A FIRENZE.', 'P.S. QUI IL CAFFÈ È PESSIMO.', 'P.S. HO PERSO L\'OMBRELLO.', 'P.S. VIRGILIO RUSSA.'];
export const CARTOLINE = [
  { id: '', n: 'QUELLA DI SEMPRE', f: classica },
  { id: 'posta', n: 'CARA MAMMA', f(r) { // il retro, scritto a mano: la mamma di Dante riceve notizie
    quadro('posta', '#e8d8b0'); let y = righe('CARA MAMMA,', 18, 14, 20, INK); y = righe('SONO QUI: ' + nomeD(r) + '. SI STA CALDI.', 18, 14, y + 2, INK); y = righe('HO BATTUTO ' + plurale(r.nemici | 0, 'BRUTTO CEFFO', 'BRUTTI CEFFI') + ' E FATTO ' + (r.punti | 0) + ' PUNTI.', 18, 14, y + 2, INK); y = righe(save.faints ? 'SVENUTO SOLO ' + plurale(save.faints, 'VOLTA', 'VOLTE') + '.' : 'NON SONO MAI SVENUTO. GIURO.', 18, 14, y + 2, INK); if (y < 140) righe('TUO DANTE', 18, 62, y + 4, '#b01c10'); if (y < 128) righe(PS[(r.punti | 0) % PS.length], 18, 14, y + 18, INK);
    ['ALLA MAMMA', 'DI DANTE', 'VIA DEI CERCHI 9', 'FIRENZE'].forEach((s, i) => text(s, 172, 97 + i * 16, INK)); } },
  { id: 'codice', n: 'CODICE MINIATO', f(r) {
    quadro('codice', '#e8d4a0'); textC('CANTO ' + ((r.i | 0) + 1 > 0 ? (r.i | 0) + 1 : 'SEGRETO'), 40, '#b01c10'); textC(nomeD(r), 52, '#1c3c9c'); const L = ['NEL MEZZO TROVAI ' + (r.nemici | 0) + ' BRUTTI', 'E, SVENENDO ' + plurale(save.faints | 0, 'VOLTA', 'VOLTE') + ' APPENA,', 'COI MIEI VERSI LI STESI TUTTI.', (r.punti | 0) + ' PUNTI. CHE SCHIENA!']; L.forEach((s, i) => textC(s, 68 + i * 11, INK)); sprBody('dante/scrive', 160, 143); } },
  { id: 'inferno', n: 'SALUTI DALL\'INFERNO', f(r) {
    quadro('inferno', '#e07830'); bigText('SALUTI DA', 88, 12, 'y'); const n = nomeD(r); if (n.length <= 17) bigText(n, 160 - n.length * 8, 34, 'w'); else textC(n, 38, 'w', 'k'); textC('SI TORNA ABBRONZATI. O FRITTI.', 56, 'y', 'k'); rect(0, 154, W, 26, 'k'); rect(0, 154, W, 1, 'y'); sprBody('dante/vittoria', 116, 156); sprBody('bea/vittoria', 160, 156); sprBody('virgilio/boh', 204, 156, true); textC('PUNTI ' + (r.punti | 0) + '   NEMICI ' + (r.nemici | 0) + '   SVENUTO ' + (save.faints | 0), 162, 'w'); } },
  { id: 'bronzo', n: 'LAPIDE DI BRONZO', f(r) {
    quadro('bronzo', '#3c0c10'); textC('PER ME SI VA', 46, '#f8d880'); textC('NELLA CITTÀ DOLENTE.', 57, '#f8d880'); textC('QUI PASSÒ DANTE.', 76, 'w'); textC('FECE ' + (r.punti | 0) + ' PUNTI,', 88, 'w'); textC('SVENNE ' + plurale(save.faints | 0, 'VOLTA', 'VOLTE') + ',', 99, 'w'); textC('SE NE VANTA ANCORA.', 110, 'w'); textC(nomeD(r), 126, '#f8a860'); } },
];
export class Cartoline {
  constructor(r, torna) { this.r = r; this.torna = torna; this.t = 0; this.i = clamp(save.cartolina | 0, 0, CARTOLINE.length - 1); caricaTagli(); if (r.canzone) play(r.canzone); }
  get tasti() { return { a: 'MANDA', b: 'ESCI' }; }
  gira(d) { this.i = (this.i + d + CARTOLINE.length) % CARTOLINE.length; save.cartolina = this.i; storeSave(); sfx('pagina2'); this.v = 10 * d; }
  tap(x, y) { if (y < 26 && x > W - 60) { sfx('menu'); go(() => this.torna); return false; } if (x < 70) { this.gira(-1); return false; } if (x > W - 70) { this.gira(1); return false; } return true; }
  step() { this.t++; if (this.v) this.v -= Math.sign(this.v); if (hit.left) this.gira(-1); if (hit.right) this.gira(1); if (hit.b || hit.start) { sfx('menu'); go(() => this.torna); return; } if (hit.a && this.t > 12) { sfx('ok'); this.manda = 2; } if (this.manda && --this.manda === 0) spedisci9(this.r, CARTOLINE[this.i].f); }
  draw() {
    rect(0, 0, W, H, '#1c1230'); for (let i = 0; i < 12; i++) rect(((i * 53 + this.t * .3) % 340) - 10, (i * 37) % 170, 2, 2, i & 1 ? '#40305c' : '#5c4080'); const z = .82, x0 = 29 + (this.v || 0) * 12, y0 = 16; rect(x0 - 2, y0 - 1, W * z + 5, H * z + 4, 'k'); g.save(); g.beginPath(); g.rect(x0, y0, W * z, H * z); g.clip(); g.translate(x0, y0); g.scale(z, z); CARTOLINE[this.i].f(this.r); g.restore();
    rect(0, 0, W, 13, 'k'); rect(0, 13, W, 1, 'y'); text((this.i + 1) + '/' + CARTOLINE.length, 5, 3, 'c'); textC(CARTOLINE[this.i].n, 3, 'y'); { const w = tasto('b', W - 48, 1); text('ESCI', W - 45 + w, 3, 'l'); }
    const o = (this.t >> 4) & 1; spr('avanti', W - 13 + o, 84); g.save(); g.translate(13 - o, 84); g.scale(-1, 1); spr('avanti', 0, 0); g.restore(); if ((this.t >> 5) & 1) { const w = tasto('a', 122, H - 13); text('MANDALA', 125 + w, H - 11, 'w'); }
  }
}
