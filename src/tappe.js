// Ogni cerchio è diviso in tre tappe: l'inizio, uno scenario nuovo, la fine col boss. I livelli interi restano (opzione «LIVELLI INTERI»).
import { g, W, H, PAL, spr, sprBody, sprFeet, sprPart, rect, text, textC, bigText, save, storeSave, hit, clamp, rnd, hasFrame, frameSize, app } from './core.js';
import { sfx, play, orchestra } from './audio.js';
import { LEVELS } from './levels.js';
import { infila } from './cerchi.js';
import { arreda } from './botteghe.js';
import { conOspiti } from './ospiti.js';
import { fade } from './quadri.js';
import { DUE } from './mondi.js';
import { obiettivi, nomeOb, fatti9 } from './aiuti.js';
import { go } from './scenes.js';

export const NOMI_TAPPA = [['LA CENTRALE NUVOLE', 'LE PORTE D\'ORO'], ['IL BOSCO', 'LE TRE FIERE'], ['IL MOLO', 'IL TRAGHETTO'], ['IL CASTELLO', 'LO SPORTELLO'], ['VENTO FORTE', 'LA BUFERA'], ['LA DISCARICA', 'LA CUCCIA'], ['LA BANCA', 'IL CAVEAU'], ['LE MURA ROVENTI', 'IL TOUR DELLE FURIE'], ['LE PRIME BOLGE', 'IL LABIRINTO'], ['IL LAGO GELATO', 'L\'ULTIMO PIANO']];
const ENTRA3 = ['ECCO IL CANCELLO. E TUTTE QUELLE CAMPANE…', 'IL COLLE! SI VEDE LA LUCE! …E TRE PAIA DI OCCHI.', 'IL TRAGHETTO È LÀ. SPERO ACCETTI IL RESTO.', 'NUMERO SETTE MILIONI E DUE. IO HO IL TRE.', 'QUI NEL MEZZO NON SOFFIA. TROPPO COMODO.', 'SENTI ANCHE TU QUESTO ODORE DI CANE BAGNATO?', 'UNA CASSAFORTE GRANDE COME SIENA. E PIÙ SIMPATICA.', 'I MANIFESTI DICONO: TUTTO ESAURITO. ANCHE NOI.', 'SINISTRA, DESTRA, SINISTRA… SIAMO GIÀ PASSATI DI QUI.', 'FA COSÌ FREDDO CHE LE RIME SI SPEZZANO.'];
const ENTRA1 = ['TURNO DI NOTTE FINITO. PER SEMPRE.', 'NEL MEZZO DEL CAMMIN… DOVE HO MESSO LA MAPPA?', 'CHE BELLA VISTA MARE. CHE BRUTTO MARE.', 'POETI, FILOSOFI E NESSUNO CHE CUCINI.', 'MI TENGA IL CAPPELLO. ANZI, MI TENGA.', 'PIOVE SUGO. HO FAME E MI VERGOGNO.', 'QUI I SOLDI NON DORMONO. RUSSANO.', 'CITTÀ CARINA. UN PO\' CALDA. TIPO MILLE GRADI.', 'DIECI BOLGE, UN SOLO BAGNO. OCCUPATO.', 'PATTINIAMO? NO. SCIVOLIAMO.'];
const TAGLIO = [152, 262, 205, 244, 256, 240, 215, 195, 195, 200], DURO = '#=^wXDv[]_Δ?';
// Cerca vicino a x la colonna più comoda: terreno piatto, niente sopra, niente buio o fogli a metà.
function colonna(R, x0) {
  const w = R[0].length, n = R.length, su = x => { for (let y = n - 1; y >= 0; y--) if (R[y][x] !== '#') return y + 1; return 0; };
  // Il portone e le sue due pedane restano nella stessa tappa.
  const cerca = c => { const L = []; for (const r of R) for (let i = 0; i < w; i++) if (r[i] === c) L.push(i); return L; }, por = cerca('Δ')[0], ped = cerca('θ').filter(q => Math.abs(q - por) < 24);
  const buona = x => { if (por && x > Math.min(por, ...ped) - 6 && x < Math.max(por, ...ped) + 5) return 0; const t = su(x); if (t < 8 || t > n - 1) return 0; for (let k = -4; k <= 4; k++) { if (su(x + k) !== t) return 0; for (let y = t - 1; y >= Math.max(0, t - 6); y--) if (DURO.includes(R[y][x + k])) return 0; } let b = 0; for (const r of R) for (let i = 0; i < x; i++) { if (r[i] === '(' || r[i] === '{') b++; if (r[i] === ')' || r[i] === '}') b--; } return b ? 0 : t; };
  for (let d = 0; d < w / 3; d++) for (const x of [x0 - d, x0 + d]) if (x > 30 && x < w - 40) { const t = buona(x); if (t) return [x, t]; }
  return null;
}
const conta = (R, c, x) => { let k = 0; for (const r of R) for (let i = 0; i < x; i++) if (r[i] === c) k++; return k; };
// Un pezzo di terreno piatto col livello del suolo richiesto; «sopra» = {riga dal suolo: testo}.
function piatto(n, t, sopra, righe = 12) { const o = []; for (let y = 0; y < righe; y++) { const s = sopra[t - 1 - y]; o.push(y >= t ? '#'.repeat(n) : (s || '').padEnd(n, '.').slice(0, n)); } return o; }
const incolla9 = (...P) => P[0].map((_, y) => P.map(p => p[y]).join(''));
// Alla Lussuria mancava la terza pagina: adesso c'è, su una passerella verso la fine.
if (conta(LEVELS[4].map, 'P', LEVELS[4].map[0].length) === 2) LEVELS[4].map = infila(LEVELS[4].map, .93, '.....P.....\n....===....\n...........\n...........\n###########\n###########');
// Gente e nemici della 0.1.10: chi si incontra in ogni tappa e più o meno dove.
const VICINI9 = { '0-1': [[.3, 'l'], [.6, 'g']], '0-3': [[.25, 'q'], [.45, 'ჶ'], [.7, 'Ⴀ']], '1-1': [[.2, 'ხ'], [.78, 'ჷ']], '1-3': [[.18, 'ჳ'], [.34, 'Խ'], [.5, 'a'], [.8, 'ჸ']], '2-1': [[.25, 'ჯ'], [.5, 'Է'], [.65, 'g'], [.8, 'ჶ']], '2-3': [[.3, 'Ե'], [.45, 'ჷ'], [.8, 'ჺ']], '3-1': [[.24, 'ჲ'], [.5, 'Դ'], [.66, 'Ⴀ'], [.8, 'ჹ']], '3-3': [[.18, 'ჶ'], [.62, 'Խ'], [.45, 'Ա'], [.8, 'ჴ']], '4-1': [[.2, 'ჳ'], [.33, 'Կ'], [.45, 'Ը'], [.8, 'ჵ']], '4-3': [[.2, 'ჰ'], [.5, 'Ի'], [.82, 'ჷ']], '5-1': [[.24, 'ხ'], [.6, 'Խ'], [.45, 'Բ'], [.76, 'ჸ']], '5-3': [[.2, 'ჵ'], [.5, 'Զ'], [.82, 'ჺ']], '6-1': [[.2, 'ჯ'], [.4, 'ჺ'], [.6, 'q'], [.8, 'ჸ']], '6-3': [[.2, 'ჷ'], [.33, 'Կ'], [.45, 'Զ'], [.64, 'Ⴀ'], [.8, 'ჹ']], '7-1': [[.22, 'ჳ'], [.62, 'Խ'], [.45, 'Գ'], [.8, 'ჴ']], '7-3': [[.2, 'ჰ'], [.5, 'Ը'], [.82, 'ჹ']], '8-1': [[.2, 'ჯ'], [.42, 'Ե'], [.6, 'l'], [.78, 'ჴ']], '8-3': [[.2, 'ჱ'], [.33, 'Ⴀ'], [.45, 'ჸ'], [.62, 'Է'], [.8, 'ჷ']], '9-1': [[.22, 'ხ'], [.34, 'Կ'], [.45, 'Դ'], [.62, 'g'], [.78, 'ჵ']], '9-3': [[.2, 'ჰ'], [.5, 'Ի'], [.8, 'ჴ']] };
// Pezzi più grandi: tre quadri, tre leve, l'altalena sul vuoto, il gabbiano col nido (0.1.23).
const GROSSI9 = { g: '.................\n...........Ⴂ.....\n..........===....\n.................\n......==.........\n...Ⴁ.............\n#################\n#################', q: '.................\n...Թ....Թ....Թ...\n#################\n#################', l: '.....................\n...Լ......Լ......Լ...\n#####################\n#####################', a: '.......Ժ.......\n...............\n......$.$......\n...............\n...............\n...............\n...............\n###.........###\n###.........###' };
const vicini9 = (map, k) => { for (const [f, c] of VICINI9[k] || []) map = infila(map, f, GROSSI9[c] || '...........\n.....' + c + '.....\n###########\n###########'); return map; };
const memoria = {};
export function tappa(i, n) {
  const k = i + '-' + n + '-' + Object.keys(save.pacchi || {}).filter(q => save.pacchi[q]).join(','); if (memoria[k]) return memoria[k]; const B = LEVELS[i], sub = c => 'LIVELLO ' + i + ' · TAPPA ' + c + ' DI 3'; let D;
  if (n === 2) D = { ...DUE[i], sub: sub(2), livello: B.name };
  else {
    const T = arreda(conOspiti(B)), R0 = T.map, [x, t] = colonna(R0, Math.round(TAGLIO[i] * R0[0].length / B.map[0].length)) || [Math.floor(R0[0].length / 2), 10];
    if (n === 1) { let map = incolla9(R0.map(r => r.slice(0, x)), piatto(20, t, { 0: '.G...........E' })).map(r => r.replace(/O/g, '¤')); map = vicini9(infila(map, .52, '...........\n.....ნ.....\n###########\n###########'), i + '-1'); D = { ...T, map, name: B.name, titolo: NOMI_TAPPA[i][0], sub: sub(1), needObol: false, arena: null, boss: null, entra: ENTRA1[i] }; }
    else {
      const su = piatto(i === 2 ? 22 : 12, t, i === 2 ? { 0: '...S.................', 3: '............O.......', 2: '...........===......' } : { 0: '...S......' }); let map = incolla9(su, R0.map(r => r.slice(x))); map = infila(map, .3, '...........\n.....ო.....\n###########\n###########'); map = vicini9(infila(map, .62, '...........\n.....ნ.....\n###########\n###########'), i + '-3');
      const c = q => conta(R0, q, x); D = { ...T, map, name: B.name, titolo: NOMI_TAPPA[i][1], sub: sub(3), pagBase: c('P'), signs: (T.signs || []).slice(c('i')), guide: (T.guide || []).slice(c('A')), bg: hasFrame('sfondi/' + B.id + '3') ? 'sfondi/' + B.id + '3' : T.bg, strato: hasFrame('sfondi/' + B.id + '3') ? '' : undefined, entra: ENTRA3[i], conVirgilio: i > 0 };
    }
  }
  D = { ...D, tappaN: n, arredato: true, cerchio: B.id }; return memoria[k] = D;
}
export const tappaMax = i => i < save.level || save.trucchi.salti ? 3 : clamp(((save.tappa || {})[LEVELS[i] ? LEVELS[i].id : ''] | 0) || 1, 1, 3);
export function fattaTappa(i, n) { const id = LEVELS[i].id; save.tappa = save.tappa || {}; save.tappa[id] = Math.max(save.tappa[id] | 0, Math.min(3, n + 1)); storeSave(); }
export const nomeTappa = (i, n) => n === 2 ? DUE[i].name : NOMI_TAPPA[i][n === 1 ? 0 : 1];

// Cartolina di partenza: il posto, le tre tappe e una battuta. La musica della tappa comincia già qui, in piccolo: il resto dell'orchestra entra col livello.
export class CartaTappa {
  constructor(i, n, then) { this.cinema = true; this.i = i; this.n = n; this.d = tappa(i, n); this.then = then; this.t = 0; orchestra('preludio'); play(this.d.music); sfx('pagina'); }
  tap() { return true; }
  step() { this.t++; if (this.t === 26 || this.t === 34) sfx('atterra'); if (this.t > 210 || (this.t > 20 && (hit.a || hit.start))) go(this.then); }
  draw() {
    const t = this.t, D = this.d, w = save.level >= 3 && save.hero === 'bea' && D.hero !== 'bea' ? 'bea' : D.hero, k = Math.min(1, t / 40), z = 1 + (1 - k) * .12; g.save(); g.translate(160, 90); g.scale(z, z); spr(D.bg, -160, -90); g.restore(); fade(.35 + (1 - k) * .4);
    rect(0, 0, W, 22, 'k'); rect(0, 21, W, 1, 'y'); rect(0, 156, W, 24, 'k'); rect(0, 156, W, 1, 'y'); textC('LIVELLO ' + this.i + '. ' + LEVELS[this.i].name, 7, 'y');
    const s = this.n === 2 ? D.name : D.titolo, y = 27 - Math.max(0, 12 - t) * 5; if (s.length * 16 < W - 16) bigText(s, 160 - s.length * 8, y, 'w', 'k'); else { rect(160 - s.length * 4 - 8, y - 3, s.length * 8 + 16, 15, 'k'); textC(s, y, 'w'); }
    // I tre obiettivi di oggi.
    const O = obiettivi(this.i, this.n), fO = fatti9(this.i, this.n); if (O && t > 30) { const kO = Math.min(1, (t - 30) / 12); g.save(); g.globalAlpha = .78; rect(160 - 104 * kO, 49, 208 * kO, 31, 'k'); g.restore(); if (kO >= 1) O.forEach((q, j) => { rect(63, 52 + j * 9, 7, 7, 'k'); rect(64, 53 + j * 9, 5, 5, fO >> j & 1 ? 'y' : 'd'); text(nomeOb(q), 76, 52 + j * 9, fO >> j & 1 ? 'y' : 'e'); }); }
    // Le tre tappe, col corridore che arriva a quella di oggi.
    const X = j => 76 + j * 84, da = X(Math.max(0, this.n - 2)) - (this.n === 1 ? 90 : 0), a = X(this.n - 1), q = clamp((t - 16) / 50, 0, 1), px = da + (a - da) * q; for (let x = X(0); x < X(2); x += 6) rect(x, 129, 3, 2, x < px ? 'y' : 'l');
    for (let j = 0; j < 3; j++) { const on = j < this.n - 1, ora = j === this.n - 1 && q >= 1; rect(X(j) - 9, 121, 18, 18, 'k'); rect(X(j) - 8, 122, 16, 16, on ? 'g' : ora ? 'r' : 'd'); rect(X(j) - 6, 124, 12, 12, 'k'); if (j === 2) { rect(X(j) - 4, 126, 8, 6, 'w'); rect(X(j) - 3, 128, 2, 2, 'k'); rect(X(j) + 1, 128, 2, 2, 'k'); rect(X(j) - 2, 132, 4, 2, 'w'); } else text(String(j + 1), X(j) - 3, 126, on ? 'g' : ora ? 'y' : 'l'); }
    sprBody(w + '/' + (q < 1 ? 'corsa' + ((t >> 3) & 3) : t < 90 ? 'vittoria' : 'fermo0'), px, 120, false); if (t > 60 && D.entra) { const L = D.entra, n = Math.min(L.length, Math.floor((t - 60) * 1.4)); textC(L.length < 40 ? L.slice(0, n) : '', 164, 'w'); if (L.length >= 40) { let c = L.lastIndexOf(' ', 38); textC(L.slice(0, Math.min(n, c)), 160, 'w'); if (n > c) textC(L.slice(c + 1, n), 170, 'w'); } }
  }
}
// Traguardo delle prime due tappe: due pali, uno striscione e i coriandoli.
export function traguardo(gm, s, cx, cy) {
  const X = Math.round(s.x - cx), Y = s.y - cy, t = gm.t, v = Math.sin(t * .06) * 1.5; for (const d of [-26, 26]) { rect(X + d - 2, Y - 62, 5, 62, 'k'); rect(X + d - 1, Y - 61, 3, 61, 'o'); for (let y = 0; y < 61; y += 8) rect(X + d - 1, Y - 61 + y, 3, 4, 'w'); rect(X + d - 3, Y - 66, 7, 6, 'k'); rect(X + d - 2, Y - 65, 5, 4, 'y'); }
  for (let i = 0; i < 12; i++) { const y = Y - 58 + Math.sin(i / 11 * 3.14) * 5 + v; rect(X - 24 + i * 4, y - 1, 4, 16, 'k'); rect(X - 24 + i * 4, y, 4, 3, i & 1 ? 'w' : 'k'); rect(X - 24 + i * 4, y + 3, 4, 8, 'r'); rect(X - 24 + i * 4, y + 11, 4, 3, i & 1 ? 'k' : 'w'); } text('TAPPA', X - 20, Y - 51 + v, 'w'); if ((t >> 4) & 1) spr('cursore', X - 6, Y - 22);
}
