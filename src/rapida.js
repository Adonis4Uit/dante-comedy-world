// Borsa veloce (Q, o il pulsante della borsa): il gioco si ferma e si danno armi e oggetti ai personaggi. E il manuale, sempre a portata.
import { VERSIONE, g, W, H, spr, sprPart, sprBody, sprFeet, rect, text, textC, wrap, panel, hit, dev, save, storeSave, clamp, hasFrame, frameSize, clearInput, fade } from './core.js';
import { sfx, play } from './audio.js';
import { tasto, tastoW, ricco, scenetta } from './quadri.js';
import { ARMI, OGGETTI, MOSSE, centra, inMano, tasca, DI, usaOggetto } from './armi.js';
import { app, go, Play, Title, bigText } from './scenes.js';
import { bollino, CASELLE, ALTO, scheda } from './messaggi.js';

const NOMI3 = { dante: 'DANTE', bea: 'BEATRICE', virgilio: 'VIRGILIO' };
export class Rapida {
  constructor(gm, riga = 1) { this.gm = gm; this.t = 0; this.riga = riga; this.i = 0; this.w = gm.p.who; this.ms = null; this.allinea(); }
  chi() { const p = this.gm.p; return p.partner ? [p.who, p.partner] : [p.who]; }
  allinea() { this.i = this.riga ? Math.max(0, OGGETTI.findIndex(o => o[0] === tasca())) : Math.max(0, ARMI[this.w].findIndex(a => a[0] === inMano(this.w))); }
  L() { return this.riga ? OGGETTI : ARMI[this.w]; }
  chiudi() { this.gm.rapida = null; clearInput(); storeSave(); sfx('menu'); }
  dice(s, no) { this.ms = { s, no, t: 90 }; }
  premi() {
    const q = this.L()[this.i], id = q[0]; if (!this.riga) { if (!id || save.armi[id]) { save.arma[this.w] = id; sfx('ok'); this.dice(q[1] + ' A ' + NOMI3[this.w]); } else this.compra(q, () => { save.armi[id] = 1; save.arma[this.w] = id; }); return; }
    if ((save.borsa[id] | 0) > 0) { save.tasca = id; sfx('ok'); this.dice('PRONTO IN TASCA'); } else this.compra(q, () => { save.borsa[id] = 1; save.tasca = id; });
  }
  compra(q, fa) { if (save.florins < q[3]) { sfx('no'); this.dice('MANCANO ' + (q[3] - save.florins) + ' FIORINI', 1); return; } save.florins -= q[3]; fa(); sfx('moneta'); this.dice('COMPRATO!'); }
  tap(x, y) {
    if (y > 150 && x > 220) { this.chiudi(); return false; } if (y > 28 && y < 48) { const C = this.chi(); if (C.length > 1 && !this.riga) { this.w = this.w === C[0] ? C[1] : C[0]; this.allinea(); sfx('menu'); } return false; }
    for (const r of [0, 1]) { const Y = r ? 92 : 50; if (y >= Y && y < Y + 30) { const n = (r ? OGGETTI : ARMI[this.w]).length, X0 = (W - n * 30) >> 1, k = Math.floor((x - X0) / 30); if (k >= 0 && k < n) { if (this.riga === r && this.i === k) return true; this.riga = r; this.i = k; sfx('menu'); } return false; } } return false;
  }
  step() {
    this.t++; if (this.ms && --this.ms.t < 0) this.ms = null; if (this.t < 6) return; const n = this.L().length; if (hit.borsa || hit.start) { this.chiudi(); return; }
    if (hit.right) { this.i = (this.i + 1) % n; sfx('menu'); } if (hit.left) { this.i = (this.i + n - 1) % n; sfx('menu'); } if (hit.up || hit.down) { this.riga ^= 1; this.allinea(); sfx('menu'); }
    if (hit.c) { const C = this.chi(); if (C.length > 1) { this.w = this.w === C[0] ? C[1] : C[0]; this.riga = 0; this.allinea(); sfx('menu'); } else sfx('no'); }
    if (hit.a) this.premi(); if (hit.b) { const q = this.L()[this.i], gm = this.gm; if (this.riga && (save.borsa[q[0]] | 0) > 0) { save.tasca = q[0]; this.chiudi(); usaOggetto(gm.p, gm); } else this.chiudi(); }
  }
  draw() {
    const k = Math.min(1, this.t / 7), Y = Math.round((1 - k) * -30); fade(.6 * k); g.save(); g.translate(0, Y); panel(4, 10, W - 8, 164, 'B', '#1c1410'); text('BORSA VELOCE', 14, 17, 'y'); spr('soldo', 122, 16); text(String(save.florins), 132, 17, 'w'); textC('IL GIOCO ASPETTA', 17, 'l', null, 244);
    const C = this.chi(); C.forEach((w, i) => { const x = 14 + i * 98, su = w === this.w; rect(x, 30, 92, 16, su ? 'R' : 'k'); rect(x + 1, 31, 15, 14, 'n'); sprPart('ritratti/' + w + '0', 7, w === 'bea' ? 9 : 5, 15, 14, x + 1, 31); text(NOMI3[w], x + 20, 35, su ? 'w' : 'l'); }); if (C.length > 1) { const z = tasto('c', 214, 32); text('ALTRO', 214 + z + 3, 34, 'l'); }
    [ARMI[this.w], OGGETTI].forEach((Q, r) => { const y = r ? 92 : 50, X0 = (W - Q.length * 30) >> 1; Q.forEach((q, i) => { const x = X0 + i * 30, sel = this.riga === r && this.i === i, n = save.borsa[q[0]] | 0, ho = r ? n > 0 : !q[0] || save.armi[q[0]], inUso = r ? tasca() === q[0] && ho : inMano(this.w) === q[0]; rect(x + 1, y, 28, 30, sel ? 'y' : inUso ? 'g' : 'd'); rect(x + 2, y + 1, 26, 28, 'k'); rect(x + 3, y + 2, 24, 26, inUso ? '#103818' : sel ? '#4c3420' : '#241a14'); if (!ho) g.globalAlpha = .45; centra(q[2], x + 15, y + 13); g.globalAlpha = 1; if (!ho) { const s = String(q[3]); text(s, x + 26 - s.length * 8, y + 20, save.florins >= q[3] ? 'y' : 'r', 'k'); } else if (r) text(String(n), x + 18, y + 20, 'w', 'k'); if (inUso) { rect(x + 21, y + 3, 5, 5, 'k'); rect(x + 22, y + 4, 3, 3, 'g'); } if (sel) spr('cursore', x + 11, y - 9 - ((this.t >> 3) & 1)); }); });
    const q = this.L()[this.i], ho = this.riga ? (save.borsa[q[0]] | 0) > 0 : !q[0] || save.armi[q[0]]; rect(8, 124, W - 16, 32, 'k'); text(q[1], 13, 126, 'y'); if (this.ms) text(this.ms.s.slice(0, 34), 13, 138, this.ms.no ? 'r' : 'g'); else { const s = q[4].replace(/\{b\}/g, 'B').replace(/\{su\} \{giu\}/g, 'SU E GIÙ').replace(/\{\w+\} ?/g, ''), L = wrap(s, 37), n = Math.floor(this.t / 200) % Math.ceil(L.length / 2) * 2; L.slice(n, n + 2).forEach((r, i) => text(r, 13, 136 + i * 10, 'w')); if (L.length > 2) text('…', W - 22, 126, 'l'); }
    let x = 14; const v = (kk, s) => { x += tasto(kk, x, 158) + 3; text(s, x, 160, 'w'); x += s.length * 8 + 8; }; v('a', ho ? (this.riga ? 'IN TASCA' : 'IN MANO') : 'COMPRA'); if (this.riga && ho) v('b', 'USA ORA'); text('CHIUDI', W - 64, 160, 'y'); bollino('borsa', W - 78, 158); g.restore();
  }
}
Play.prototype.apriBorsa = function (riga) { this.rapida = new Rapida(this, riga === undefined ? 1 : riga); this.borsaVista = true; clearInput(); sfx('ok'); };
// Tocchi sulla barra in alto: arma, oggetto, compagno, borsa. Un tocco sull'arma passa alla prossima che hai.
{
  const prima = Play.prototype.tap; Play.prototype.tap = function (x, y) {
    if (this.scheda) return true; if (this.rapida) return this.rapida.tap(x, y); if (this.domanda || this.pause || this.talk || this.win || this.p.dead) return prima.call(this, x, y);
    if (y < ALTO + 2 && this.control) { const Q = CASELLE, su = k => x >= Q[k][0] - 2 && x < Q[k][0] + Q[k][1] + 2, p = this.p; if (su('borsa') || su('tasca')) { this.apriBorsa(); return false; } if (su('arma')) { const L = ARMI[p.who].filter(a => !a[0] || save.armi[a[0]]); if (L.length < 2) { this.apriBorsa(); return false; } const i = L.findIndex(a => a[0] === inMano(p.who)); save.arma[p.who] = L[(i + 1) % L.length][0]; this.pop(p.cx, p.y - 12, L[(i + 1) % L.length][1], 'w'); sfx('ok'); storeSave(); return false; } if (su('compagno') && p.partner && p.ground) { p.swap(); return false; } }
    return prima.call(this, x, y);
  };
}

// ---------- manuale: tutto quello che c'è da sapere, a pagine ----------
const RIQ = (x, y, w, h, c) => { rect(x, y, w, h, 'k'); rect(x + 1, y + 1, w - 2, h - 2, c); };
const PAGINE = [
  ['I COMANDI', (t) => { [['sx', 'dx', 'CAMMINI'], ['a', '', 'SALTI (TIENI: PIÙ ALTO)'], ['b', '', 'ATTACCHI CON L\'ARMA IN MANO'], ['c', '', 'CAMBI PERSONAGGIO'], ['d', '', 'SUPER MOSSA (SERVE UNA TERZINA)'], ['giu', '', 'TI ABBASSI, STRISCI, SCENDI'], ['su', '', 'PARLI, ENTRI, LEGGI'], ['su', 'd', 'USI L\'OGGETTO IN TASCA']].forEach(([a, b, s], i) => { const y = 34 + i * 14; let x = 14; x += tasto(a, x, y); if (b) x += tasto(b, x + 2, y) + 2; text(s, Math.max(66, x + 6), y + 2, 'w'); }); bollino('borsa', 16, 34 + 8 * 14); text('BORSA VELOCE: IL GIOCO SI FERMA', 66, 36 + 8 * 14 - 1, 'y'); }],
  ['LA BARRA IN ALTO', (t) => { rect(10, 36, 300, 24, 'k'); RIQ(12, 36, 24, 24, 'o'); sprPart('ritratti/dante0', 4, 4, 22, 22, 13, 37); for (let i = 0; i < 3; i++) spr('cuore1', 42 + i * 9, 38); for (let i = 0; i < 3; i++) { rect(42 + i * 6, 50, 5, 7, 'l'); rect(43 + i * 6, 51, 3, 5, i < 2 ? 'y' : 'k'); } spr('onda0', 64, 49); RIQ(112, 38, 20, 20, 'n'); sprPart('ritratti/virgilio0', 7, 5, 18, 18, 113, 39); RIQ(138, 38, 20, 20, 'R'); centra('penna', 148, 48); RIQ(164, 38, 20, 20, 'n'); centra('clessidra', 174, 48); bollino('borsa', 190, 43); spr('soldo', 226, 44); text('12', 236, 45, 'y'); const Q = [['1', 'CHI GUIDA, E COME STA', 24], ['2', 'CUORI. SOTTO: RIME E TERZINE', 52], ['3', 'IL COMPAGNO. TOCCA E CAMBI', 122], ['4', 'L\'ARMA IN MANO', 148], ['5', 'L\'OGGETTO IN TASCA', 174], ['6', 'FIORINI DA SPENDERE', 230]]; const k = Math.floor(t / 70) % Q.length; Q.forEach(([n, s, x], i) => { text(n, x - 2, 63, i === k ? 'y' : 'l'); text(n + ' ' + s, 22, 80 + i * 13, i === k ? 'y' : 'w'); }); }],
  ['LE SUPER MOSSE', (t) => { const Q = [['dante', 'lancia', 'TERZINA', 'TRE ONDE CHE BUCANO TUTTO'], ['virgilio', 'lanterna', 'FIAT LUX', 'SCUDO: PARA TRE COLPI'], ['bea', 'elettrica', 'DRAAANG', '1 TERZINA: SPACCA I MURI'], ['bea', 'infernale', 'SKREEEOOW', '2 TERZINE: FIAMME'], ['bea', 'vola' + ((t >> 3) & 1), 'ANGELO', '3 TERZINE: VOLI']]; Q.forEach(([w, f, n, s], i) => { const y = 34 + i * 25; rect(12, y, 40, 23, 'd'); g.save(); g.beginPath(); g.rect(13, y + 1, 38, 21); g.clip(); sprBody(w + '/' + f, 30, y + 34); g.restore(); text(n, 58, y + 3, 'y'); text(s, 58, y + 13, 'w'); }); { let x = 14; text('3', x, 162, 'w'); spr('icone/rima', x + 9, 157); text('= UNA TERZINA. POI', x + 28, 162, 'w'); tasto('d', x + 28 + 19 * 8, 160); } }],
  ['FIORINI E BOTTEGHE', (t) => { spr('scena/negozio', 16, 40); for (let i = 0; i < 3; i++) spr('moneta' + ((t >> 3) + i) % 6, 92, 38 + i * 18); if (hasFrame('icone/sacco')) spr('icone/sacco', 90, 92); ['UNA MONETA: UN FIORINO.', 'UN SACCO: DA 10 A 25!', 'NEI LIVELLI CI SONO LE', 'BOTTEGHE: ENTRI CON SU.', 'VENDONO CUORI, ARMI,', 'OGGETTI E INDOVINELLI.'].forEach((s, i) => text(s, 116, 42 + i * 13, i === 1 ? 'y' : 'w')); wrap('LE ARMI RESTANO PER SEMPRE. GLI OGGETTI SI CONSUMANO. LA BOTTEGA DI CARONTE, SULLA MAPPA, VENDE ANCHE GLI ABITI.', 36).forEach((s, i) => text(s, 16, 126 + i * 11, 'c')); }],
  ['COSA SI TROVA', (t) => { const Q = [['icone/rima', 'RIMA: TRE FANNO UNA SUPER MOSSA'], ['icone/schiacciata', 'CIBO: UN CUORE'], ['icone/alloro', 'ALLORO: UN COLPO GRATIS'], ['icone/pagina', 'PAGINA PERDUTA: TRE PER LIVELLO'], ['icone/toppa', 'TOPPA PUNK: UNA, BEN NASCOSTA'], ['icone/disco', 'DISCO: MUSICA PER IL JUKE-BOX'], ['icone/cuore', 'CUORE ARDENTE: UNO IN PIÙ']]; Q.forEach(([f, s], i) => { const y = 34 + i * 18; if (hasFrame(f)) { const [a, b] = frameSize(f); spr(f, 24 - (a >> 1), y + 8 - (b >> 1)); } text(s, 44, y + 5, 'w'); }); }],
  ['CHI È CHI', (t) => { [['dante', 'DANTE', 'CERCA BEATRICE. SVIENE.'], ['virgilio', 'VIRGILIO', 'GUIDA TURISTICA, ANNO 19 A.C.'], ['bea', 'BEATRICE', 'SCAPPA DAL PARADISO, POI']].forEach(([w, n, s], i) => { const y = 32 + i * 36; rect(12, y, 34, 34, w === 'bea' ? 'p' : w === 'dante' ? 'o' : 'c'); spr('ritratti/' + w + (1 + (t >> 6) % 2), 13, y + 1); text(n, 54, y + 6, 'y'); text(s, 54, y + 18, 'w'); }); text('LUCIFERO LA RAPISCE.', 54, 32 + 72 + 28, 'w'); wrap('DAL LIMBO PUOI GIOCARE ANCHE CON LEI: È LA SUA VERSIONE DEI FATTI, RACCONTATA DALLA GABBIA.', 36).forEach((s, i) => text(s, 14, 144 + i * 10, 'p')); }],
];
export class Manuale {
  constructor(torna, p = 0) { this.torna = torna || (() => new Title()); this.i = p; this.t = 0; app.ui = 'menu'; }
  tap(x, y) { if (y > 20) { this.gira(x < 90 ? -1 : 1); return false; } if (x > 250) { sfx('menu'); go(this.torna); } return false; }
  get tasti() { return { a: 'AVANTI', b: 'ESCI' }; }
  gira(d) { this.i = (this.i + d + PAGINE.length) % PAGINE.length; this.t = 0; sfx('menu'); }
  step() { this.t++; if (hit.right || hit.a) this.gira(1); if (hit.left) this.gira(-1); if (hit.b || hit.start) { sfx('menu'); go(this.torna); } }
  draw() { rect(0, 0, W, H, '#181848'); for (let y = 0; y < H; y += 12) for (let x = (y / 12 & 1) * 12; x < W; x += 24) rect(x, y, 11, 11, '#1c1c50'); rect(0, 0, W, 20, 'k'); rect(0, 20, W, 1, 'y'); text((this.i + 1) + '/' + PAGINE.length, 6, 6, 'l'); textC(PAGINE[this.i][0], 6, 'y'); { const k = tastoW('b'); tasto('b', W - 40 - k, 4); text('ESCI', W - 36, 6, 'w'); } PAGINE[this.i][1](this.t); for (let i = 0; i < 5; i++) { rect(W - 6 - i, 92 - 4 + i, 1, 9 - i * 2 > 0 ? 9 - i * 2 : 1, 'k'); } }
}