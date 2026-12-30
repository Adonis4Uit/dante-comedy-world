// La schermata del titolo: i tre regni della Commedia in un solo quadro, e il menu del viaggio.
import { g, W, H, PAL, spr, sprFeet, sprBody, rect, text, textC, save, hit, clamp, rnd, hasFrame, frameSize, app } from './core.js';
import { sfx } from './audio.js';
import { tasto, tastoW } from './quadri.js';
import { LEVELS } from './levels.js';
import { go, Title } from './scenes.js';
import { CELEBRI, VIAGGIATORI } from './portali.js';
import { COPIE } from './mondi.js';
import { tappaMax, nomeTappa } from './tappe.js';

const mini = (z, x, y, f) => { g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(z, z); f(); g.restore(); };
// Il quadro vive: stelle, luce che gira, la barca sul mare, due viandanti sull'orlo, braci che salgono, due occhi in fondo.
export function drawRegni(t) {
  spr('sfondi/titolo', 0, 0); for (let i = 0; i < 26; i++) { const x = (i * 53) % 190 + 4, y = (i * 37) % 62 + 3; if ((t + i * 23) % 110 > 70) rect(x, y, 1, 1, 'wyc'[i % 3]); } const st = t % 420; if (st < 26) for (let i = 0; i < 7; i++) rect(30 + st * 5 - i * 4, 8 + st * 1.6 - i * 1.3, 2, 1, i ? 'c' : 'w');
  for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283 + t * .012, r = 26 + (i % 3) * 14, x = 277 + Math.cos(a) * r, y = 16 + Math.sin(a) * r * .4; if (x < W && y > 0) rect(x, y, 2, 2, (i + (t >> 3)) & 1 ? 'w' : 'y'); } mini(.55, 250 + Math.sin(t * .02) * 5, 45 + Math.sin(t * .05) * 2, () => { sprBody('bea/' + (t % 260 > 200 ? 'scuote' + ((t >> 3) & 1) : 'elettrica'), 0, 0, true); }); if (t % 40 < 30) spr('nota', 238 - (t % 40) * .5, 30 - (t % 40) * .5);
  mini(.6, 128 + Math.sin(t * .013) * 16, 20 + Math.sin(t * .05) * 5, () => spr('nemici/cherubo' + ((t >> 3) & 1), -8, -8, Math.cos(t * .013) > 0));
  if (hasFrame('boss/caronte0')) { const k = (t * .1) % 130, [w, h] = frameSize('boss/caronte0'); mini(.42, 328 - k, 86 + Math.sin(t * .06), () => spr('boss/caronte0', -(w >> 1), -h)); }
  { const k = (t * .16) % 250, x = 78 + k, y = 92 + Math.sin(k * .02) * 2; mini(.6, x, y, () => sprBody('dante/corsa' + ((t >> 3) & 3), 0, 0)); mini(.6, x - 15, y, () => sprBody('virgilio/corsa' + ((t >> 3) & 1), 0, 0)); }
  for (let i = 0; i < 34; i++) { const k = (t * (.4 + (i % 5) * .12) + i * 29) % 100, x = 192 + Math.sin(i * 7 + t * .012) * (30 + k * .75), y = 178 - k; g.globalAlpha = 1 - k / 100; rect(x, y, i % 4 ? 1 : 2, i % 4 ? 1 : 2, i & 1 ? 'o' : 'y'); } g.globalAlpha = 1; if (t % 170 > 8) for (const d of [-7, 4]) { rect(192 + d, 160, 4, 3, 'k'); rect(192 + d + 1, 161, 2, 1, (t >> 4) & 1 ? 'y' : 'r'); }
}
// ---------- voci del menu ----------
export const VOCI_MENU = { // icona e tre righe, al massimo 25 lettere l'una
  'CONTINUA': ['m_viaggio', 'E QUINDI USCIMMO', 'A RIVEDER LE STELLE.', '(MANCANO SOLO I BOSS.)'], 'GIOCA': ['m_viaggio', 'NEL MEZZO DEL CAMMIN', 'DI NOSTRA VITA…', 'TROVAI UN VIDEOGIOCO.'], 'NUOVA PARTITA': ['m_bivio', 'MI RITROVAI PER UNA', 'SELVA OSCURA, CHÉ IL', 'SALVATAGGIO ERA SMARRITO.'], 'DAVVERO?': ['m_bivio', 'SI RICOMINCIA DA CAPO!', 'PROGRESSI PERSI.', 'PREMI ANCORA PER DIRE SÌ.'],
  'SALA GIOCHI': ['m_sala', 'VUOLSI COSÌ COLÀ DOVE', 'SI GIOCA. E PIÙ NON', 'DIMANDARE GETTONI.'], 'BOTTEGA': ['m_portale', 'LASCIATE OGNE FIORINO,', 'VOI CH\'INTRATE.', '(SI ACCETTANO SOLO QUELLI)'], 'RICORDI': ['m_trofei', 'NESSUN MAGGIOR DOLORE', 'CHE UN TROFEO MANCANTE', 'NELLA VETRINA.'], 'LABORATORIO': ['m_labora', 'FATTI NON FOSTE A VIVER', 'COME BRUTI: CAMBIATEVI', 'ALMENO I VESTITI.'],
  'GIOCHI': ['m_sala', 'FATTI NON FOSTE A VIVER', 'COME BRUTI, MA PER', 'GIOCARE E FARE RECORD.'], 'TRE MINUTI': ['m_oroscopo', 'IL TEMPO FUGGE, E NON', 'S\'ARRESTA UN\'ORA.', 'ANZI, SOLO TRE MINUTI.'], 'LIVELLI PLUS': ['m_portale', 'PER ALTRA VIA, PER ALTRI', 'PORTI: LIVELLI NASCOSTI,', 'SOGNI E ASCENSORI.'], 'GIRO D\'ONORE': ['m_inferno', 'ESTA SELVA SELVAGGIA', 'E ASPRA E FORTE:', 'MA STAVOLTA DI PIÙ.'], 'ENCICLOPEDIA': ['m_guida', 'CHI SON QUESTI CHE', 'MI CORRONO DIETRO?', 'RISPONDE VIRGILIO.'], 'BACHECA': ['m_nube', 'QUI SI CONVIEN LASCIARE', 'OGNE SOSPETTO, OGNI BUG', 'E OGNI IDEA.'],
  'LETTERE': ['m_nube', 'AMOR MI MOSSE, CHE MI FA', 'SCRIVERE. E LEI', 'CORREGGE IN ROSSO.'], 'COPERTINE': ['m_album', 'IN QUELLA PARTE DEL LIBRO', 'DELLA MIA MEMORIA', 'C\'ERANO LE FIGURE.'], 'COMPAGNI': ['m_viaggio', 'O ANIMAL GRAZIOSO', 'E BENIGNO, VIENI', 'ANCHE TU ALL\'INFERNO?'],
  'GUIDA': ['m_guida', 'TU SE\' LO MIO MAESTRO', 'E IL MIO AUTORE.', 'SÌ, MA COME SI SALTA?'], 'OPZIONI': ['m_opzioni', 'AMOR, CH\'A NULLO AMATO', 'IL VOLUME TROPPO ALTO', 'PERDONA.'], 'ALTRO': ['m_inferno', 'NON RAGIONIAM DI LOR,', 'MA GUARDA E PREMI.', ''],
  'TROFEI': ['m_trofei', 'CONSIDERATE LA VOSTRA', 'SEMENZA. E POI', 'LA VOSTRA VETRINA.'], 'ALBUM': ['m_album', 'GALEOTTO FU L\'ALBUM', 'E CHI LO RIEMPÌ', 'DI FIGURINE.'], 'INCONTRI': ['m_viaggio', 'CELEBRITÀ DI PASSAGGIO,', 'TURISTI DEL TEMPO', 'E COPIE DEL LIBRO.'], 'OROSCOPO': ['m_oroscopo', 'L\'AMOR CHE MOVE IL SOLE', 'E L\'ALTRE STELLE.', 'E ANCHE IL TUO SEGNO.'], 'MUSICA': ['m_portale', 'DI CANTI NE HO CENTO.', 'DI DISCHI UN PO\' MENO.', ''],
  'OFFICINA': ['m_labora', 'SOLO PER CHI SA', 'LA PAROLA.', 'E NON LA DICE.'], 'SALVATAGGIO': ['m_nube', 'LA PARTITA È SCRITTA', 'FRA LE NUVOLE:', 'TI ASPETTA OVUNQUE.'], 'MUSEO': ['m_album', 'QUANDO ERAVAMO PIXEL:', 'TUTTE LE VERSIONI VECCHIE', 'DEL GIOCO, DALLA PRIMA.'], 'ESCI': ['m_bivio', 'E CADDI COME', 'CORPO MORTO CADE.', 'A DOMANI!'],
};
export const vociMenu = s => VOCI_MENU[s] || (s.startsWith('NOVITÀ') ? ['m_nube', 'NUOVE COSE IO SCORSI:', 'C\'È UNA VERSIONE', 'PIÙ RECENTE.'] : ['m_guida', '', '', '']);
export function drawVoce(s, x, y, w, h, su, prima, t) {
  const V = vociMenu(s), f = 'icone/' + V[0]; rect(x + 1, y + 2, w, h, 'k'); rect(x, y, w, h, su ? 'y' : '#5c3c18'); rect(x + 1, y + 1, w - 2, h - 2, 'k'); rect(x + 2, y + 2, w - 4, h - 4, su ? (prima ? '#a01c08' : '#801c10') : prima ? '#481830' : '#20183c'); rect(x + 2, y + 2, w - 4, 1, su ? 'o' : prima ? '#784060' : '#403468');
  if (hasFrame(f)) { const [a, b] = frameSize(f), k = Math.min(1, (h - 3) / b), j = su ? Math.sin(t * .15) * 1.5 : 0; g.save(); g.translate(x + 17, Math.round(y + h / 2 + j)); g.scale(k, k); spr(f, -(a >> 1), -(b >> 1)); g.restore(); } text(s, x + 34, y + (h >> 1) - 3, su ? 'w' : prima ? 'y' : 'e'); if (su) for (const [a, b] of [[0, 0], [w - 3, 0], [0, h - 3], [w - 3, h - 3]]) rect(x + a, y + b, 3, 3, (t >> 3) & 1 ? 'w' : 'y');
}
export function drawVerso(s, x, y, w) { const V = vociMenu(s), n = V[3] ? 3 : 2; g.save(); g.globalAlpha = .82; rect(x, y, w, n * 10 + 3, 'k'); g.restore(); rect(x, y, 2, n * 10 + 3, 'y'); for (let i = 0; i < n; i++) text(V[1 + i], x + 6, y + 2 + i * 10, i === n - 1 ? 'y' : 'e'); }
export const doveSei = () => { const i = Math.min(save.level, LEVELS.length - 1); return save.interi ? 'LIVELLO ' + i : 'LIV. ' + i + ' TAPPA ' + tappaMax(i); };

// ---------- incontri e copie della Commedia ----------
export class Incontri {
  constructor(back) { this.back = back || (() => new Title()); this.t = 0; this.i = 0; app.ui = 'menu'; this.L = [...Object.keys(CELEBRI).map(k => [k, CELEBRI]), ...Object.keys(VIAGGIATORI).map(k => [k, VIAGGIATORI])]; this.C = Object.keys(COPIE); }
  get tasti() { return { b: 'ESCI' }; }
  tap(x, y) { if (y < 18 && x > 250) { go(this.back); return false; } if (y > 20 && y < 114) { const c = clamp(Math.floor((x - 4) / 26), 0, 11), r = y > 67 ? 1 : 0; this.i = r * 12 + c; sfx('menu'); } else if (y >= 114 && y < 138) { this.i = 24 + clamp(Math.floor((x - 60) / 25), 0, 9); sfx('menu'); } return false; }
  step() { this.t++; const n = 34; if (hit.right) { this.i = (this.i + 1) % n; sfx('menu'); } if (hit.left) { this.i = (this.i + n - 1) % n; sfx('menu'); } if (hit.down) { this.i = this.i < 12 ? this.i + 12 : this.i < 24 ? 24 + Math.min(9, this.i - 12) : this.i - 24; sfx('menu'); } if (hit.up) { this.i = this.i < 12 ? 24 + Math.min(9, this.i) : this.i < 24 ? this.i - 12 : this.i - 12; sfx('menu'); } if (hit.b || hit.start) { sfx('menu'); go(this.back); } }
  draw() {
    rect(0, 0, W, H, '#281018'); for (let y = 0; y < H; y += 16) for (let x = (y / 16 & 1) * 16; x < W; x += 32) rect(x, y, 15, 15, '#301420'); rect(0, 0, W, 17, 'k'); text('INCONTRI', 8, 5, 'y'); const S = save.incontri || {}, K = save.copie || {}; text(Object.keys(S).length + '/24   COPIE ' + Object.keys(K).length + '/10', 86, 5, 'w'); { const k = tastoW('b'); tasto('b', W - 40 - k, 3); text('ESCI', W - 36, 5, 'l'); }
    this.L.forEach(([k], i) => { const x = 4 + (i % 12) * 26, y = 20 + Math.floor(i / 12) * 47, su = i === this.i, ok = S[k]; rect(x, y, 25, 45, su ? 'y' : 'k'); rect(x + 1, y + 1, 23, 43, ok ? (i < 18 ? '#3c4878' : '#486038') : '#180c18'); const f = 'celebri/' + k + (su && ok && (this.t >> 4) & 1 ? 1 : 0); if (!hasFrame(f)) return; g.save(); g.beginPath(); g.rect(x + 1, y + 1, 23, 43); g.clip(); sprFeet(f, x + 12, y + 45, false, ok ? null : '#402838'); g.restore(); if (!ok) text('?', x + 9, y + 18, '#907080'); });
    text('COPIE', 8, 122, 'o'); this.C.forEach((k, i) => { const x = 60 + i * 25, su = this.i === 24 + i, ok = K[k]; rect(x, 115, 23, 22, su ? 'y' : 'k'); rect(x + 1, 116, 21, 20, '#180c18'); rect(x + 5, 118, 13, 16, 'k'); rect(x + 6, 119, 11, 14, ok ? 'r' : '#402838'); rect(x + 6, 119, 2, 14, ok ? 'R' : '#301c28'); if (ok) { rect(x + 10, 122, 5, 2, 'y'); rect(x + 10, 126, 5, 1, 'y'); } });
    rect(0, 141, W, 39, 'k'); rect(0, 141, W, 1, 'y'); if (this.i < 24) { const [k, Q] = this.L[this.i], q = Q[k]; if (S[k]) { text(q[0], 8, 146, 'y'); this.riga(q[1], 157); } else { text('?  ?  ?', 8, 146, 'l'); this.riga(Q === CELEBRI ? 'QUALCUNO DI FAMOSO. PASSEGGIA NELLE TAPPE 2 E 3.' : 'VIENE DA UN ALTRO SECOLO: ESCE DAI PORTALI CHE FANNO CILECCA.', 157); } } else { const k = this.C[this.i - 24], q = COPIE[k], l = LEVELS.find(z => z.id === k); if (K[k]) { text(q[0].slice(0, 38), 8, 146, 'y'); this.riga('A MARGINE: ' + q[1], 157); } else { text('COPIA MANCANTE', 8, 146, 'l'); this.riga('UN LIBRO ROSSO, IN ALTO, NELLA TAPPA 2 DI ' + (l ? l.name : '?') + '.', 157); } }
  }
  riga(s, y) { const c = s.length <= 38 ? s.length : s.lastIndexOf(' ', 38); text(s.slice(0, c), 8, y, 'w'); if (c < s.length) text(s.slice(c + 1), 8, y + 10, 'w'); }
}
