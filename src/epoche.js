// La grafica impazzisce (0.1.19), da un'idea di Adonis: personaggi e mondo che cambiano epoca all'improvviso. Crepe nel tempo, porte dei secoli, lame, schermini verdi, matite, dodici pixel.
// gm.ep = stato della partita: tutto (epoca di tutta la scena), eroi (epoca di un personaggio, a tempo), lama (due epoche insieme), filtro (la lente), celle (muri che esistono in una sola epoca).
import { g, W, H, SUP, epoca, mettiEpoca, save, storeSave, rect, spr, sprFeet, sprBody, text, textC, scritta9, tondaS, frameSize, hasFrame, clamp, sign, rnd, overlap, pad, hit, superG, PAL } from './core.js';
import { sfx, play, nota } from './audio.js';
import { MAKE, DECO, ENEMY_CHARS, Item, ITEM } from './actors.js';
import { app, Play, Card, go, trofeo } from './scenes.js';
import { Faccia, ricco } from './quadri.js';
import { caricaSuper } from './supera.js';
import { passata } from './lente.js';
import { PLUS } from './cerchi.js';
import { VIAGGI } from './viaggi.js';
import { Boss, BOSSES } from './bosses.js';
import { BATTUTE } from './regia.js';
import { join } from './levels.js';
import { makeEntity } from './actors.js';

const vera = () => save.grafica === 32 && !SUP ? 16 : save.grafica, puo32 = () => !!SUP;
export const NOME_EP = { 8: '8 BIT', 16: '16 BIT', 32: '2.5D' };
// Un'altra epoca, diversa da quella scelta: la più lontana che si può disegnare.
export const altraEpoca = () => vera() === 32 ? 8 : vera() === 16 ? 8 : puo32() ? 32 : 16;
const dice = (gm, w, n, s) => { if (gm.talk || gm.win || gm.p.dead) return; gm.fac = new Faccia(w === '*' ? gm.p.who : w === '+' ? gm.p.partner || gm.p.who : w, n, s, 1); gm.facT = 260; };
const poi = (gm, w, n, s) => { gm.coda = gm.coda || []; gm.coda.push([w === '+' ? gm.p.partner || gm.p.who : w === '*' ? gm.p.who : w, n, s, 1]); };

// ---------- chi è in che epoca ----------
export const epocaDi = (gm, w) => { const q = gm.ep && gm.ep.eroi && gm.ep.eroi[w]; return q && q.t > 0 ? q.t > 70 || (q.t >> 2) & 1 ? q.v : 0 : 0; };
export const epocaQui = (gm, x) => { const E = gm.ep; if (!E) return vera(); if (E.lama && E.lama.muri) return x < E.lama.x ? E.lama.a : E.lama.b; return E.tutto || vera(); };
export function conEpoca(v, f) { if (!v) { f(); return; } const a = epoca; mettiEpoca(v); try { f(); } finally { mettiEpoca(a); } }
// Un personaggio, un nemico o un oggetto con la sua epoca addosso.
export function disegnaE(gm, e, cx, cy) { if (!e.ep9) { e.draw(gm, cx, cy); return; } conEpoca(e.ep9, () => e.draw(gm, cx, cy)); if (e.ep9 !== epocaDi(gm, gm.p.who)) { const X = e.x - cx, Y = e.y - cy; if (gm.t % 34 < 5) for (let i = 0; i < 4; i++) { const y = Y + rnd(e.h || 16); rect(X - 4 + rnd(8), y, (e.w || 16) + 4, 1 + rnd(2), ['c', 'p', 'w'][i % 3]); } } }

// ---------- la scena intera ----------
let dentro = false;
let doppio = false;
export function disegnaEpoche(gm) {
  const E = gm.ep; if (dentro || !E) return false; const T = E.tutto || (E.filtro && E.filtro.tipo === 'verde') || (E.sezF && E.sezF !== 'tubo' ? (E.sezE || 8) : 0) ? E.tutto || E.sezE || 8 : 0; if (!E.lama && !T) return false; dentro = true;
  try {
    if (E.lama) { const L = E.lama, cx = Math.round(gm.wd.cam.x), x = clamp(L.x - cx, -20, W + 20), k = 9; const pezzo = (da, v) => { g.save(); g.beginPath(); if (da) { g.moveTo(x + k, 0); g.lineTo(W, 0); g.lineTo(W, H); g.lineTo(x - k, H); } else { g.moveTo(0, 0); g.lineTo(x + k, 0); g.lineTo(x - k, H); g.lineTo(0, H); } g.closePath(); g.clip(); mettiEpoca(v); gm.draw9(); g.restore(); }; doppio = true; if (x > -k) pezzo(0, L.a); if (x < W + k) pezzo(1, L.b); doppio = false; mettiEpoca(0); lamaLuce(x, k, gm.t); lenteScena(gm); }
    else { mettiEpoca(T); gm.draw9(); }
  } finally { mettiEpoca(0); dentro = doppio = false; } return true;
}
// Prima della barra e dei fumetti: così i testi restano sempre leggibili.
export function lenteScena(gm) {
  const E = gm.ep; if (!E || doppio) return; if (E.sezF === 'lettere') drawLettere(gm); else if (E.sezF) passata({ tipo: E.sezF, t: gm.t, a: [1, 1] }); if (E.filtro) passata({ tipo: E.filtro.tipo, t: gm.t, forza: Math.min(1, E.filtro.t / 24, (E.filtro.k || 0) / 14) }); if (E.rubati && E.rubati.some(v => v > .01)) passata({ tipo: 'colori', a: E.rubati, t: gm.t }); if (E.mos > 0) passata({ tipo: 'quadri', a: [1 + Math.sin(E.mos / E.mosM * Math.PI) * 15], t: gm.t }); if (E.filtro && E.filtro.tipo === 'matita') noteMatita(gm);
}
export function veloFiltro(gm) { const E = gm.ep, k = E && (E.filtro ? E.filtro.tipo : E.sezF); if (!k) return; const V = { matita: ['#fff', .72], verde: ['#b8d020', .5], vettori: ['#000', .62], lettere: ['#000', .45], quattro: ['#40c8d8', .35] }[k]; if (!V) return; g.save(); g.globalAlpha = V[1] * (E.filtro ? Math.min(1, E.filtro.t / 24, (E.filtro.k || 0) / 14) : 1); g.fillStyle = V[0]; g.fillRect(0, 0, W, H); g.restore(); }
function lamaLuce(x, k, t) { g.save(); g.globalCompositeOperation = 'lighter'; const G = g.createLinearGradient(x - 9, 0, x + 9, 0); G.addColorStop(0, 'rgba(255,170,40,0)'); G.addColorStop(.5, 'rgba(255,230,150,.95)'); G.addColorStop(1, 'rgba(255,170,40,0)'); g.fillStyle = G; g.beginPath(); g.moveTo(x + k - 8, 0); g.lineTo(x + k + 8, 0); g.lineTo(x - k + 8, H); g.lineTo(x - k - 8, H); g.fill(); g.restore(); for (let i = 0; i < 9; i++) { const y = (t * 2.3 + i * 21) % H, X = x + k - y / H * k * 2 + Math.sin(t * .3 + i * 2) * 5; rect(X, y, 2, 2, i & 1 ? 'y' : 'w'); } }
export function mosaico(gm, n = 26) { gm.ep.mos = gm.ep.mosM = n; }

// ---------- ogni passo ----------
export function passoEpoche(gm) {
  const E = gm.ep; if (!E) return; const p = gm.p, d = gm.def; if (E.mos > 0) E.mos--;
  for (const w in E.eroi) { const q = E.eroi[w]; if (q.t > 0) { if (--q.t === 0) { sfx('svanisce'); gm.wd.burst(p.cx, p.cy, 8); if (w === p.who) { gm.pop(p.cx, p.y - 14, 'SONO TORNATO!', 'c'); gm.stat('epoche'); } } else if (w === p.who && gm.t % 7 === 0) gm.wd.part(p.cx + rnd(18) - 9, p.y + rnd(p.h), 0, -.5, 20, { c: ['c', 'w', 'p'][gm.t % 3], s: 2 }); } }
  if (E.filtro) { E.filtro.k = (E.filtro.k || 0) + 1; if (E.filtro.tipo === 'verde') gm.wd.reveal = Math.max(gm.wd.reveal, 3); if (--E.filtro.t <= 0) { E.filtro = null; sfx('svanisce'); } }
  if (d.parla9 && !gm.arena && !(E.sezT > 0)) { const B = d.parla9; E.detto = E.detto || 0; while (E.detto < B.length && p.cx > B[E.detto][0] * 16) { const q = B[E.detto++]; dice(gm, q[1], q[2], q[3]); } }
  if (E.zone && !gm.arena) for (const z of E.zone) if (!E.lama && !z.fatta && p.cx > z.da && p.cx < z.fino) E.lama = { ...z, muri: 1, t: 0, x: gm.wd.cam.x + 160 };
  if (E.lama) passoLama(gm, E.lama); if (d.sez9 && !gm.arena) passoSezioni(gm); if (E.celle) muriEpoca(gm); if (p.px9 > 0) passoPixel(gm); if (E.note && !E.filtro) E.note = null;
}
// La lama d'evento attraversa lo schermo una volta e torna indietro; quella dei livelli va e viene.
function passoLama(gm, L) {
  const c = gm.wd.cam.x; L.t++; if (L.muri) { const dentroZ = gm.p.cx > L.da && gm.p.cx < L.fino; if (!dentroZ && gm.p.cx >= L.fino) { gm.ep.tutto = L.b === vera() ? 0 : L.b; for (const z of gm.ep.zone || []) if (z.da === L.da) z.fatta = 1; gm.ep.lama = null; mosaico(gm, 14); return; } if (!dentroZ) { gm.ep.lama = null; return; } L.x = c + 160 + Math.sin(L.t * L.v) * 132; }
  else { const k = L.t / L.dur; L.x = c - 24 + (k < .5 ? k * 2 : 2 - k * 2) * (W + 48); if (L.t >= L.dur) { gm.ep.lama = null; sfx('svanisce'); dice(gm, 'virgilio', 1, 'FINITO. CONTA LE DITA, NON SI SA MAI.'); return; } }
  for (const e of gm.wd.ents) if (e.enemy && !e.gone && !e.boss9) { const lato = e.x + e.w / 2 < L.x ? 1 : 2; if (e.lato9 && e.lato9 !== lato) { e.fermo = 70; gm.wd.burst(e.x + e.w / 2, e.y + e.h / 2, 5); sfx('luce'); if (rnd() < .5) gm.pop(e.x + e.w / 2, e.y - 6, ['LE MIE GAMBE!', 'EH?', 'CHI SONO?', 'PRURITO!'][Math.floor(rnd(4))], 'c'); } e.lato9 = lato; }
  const q = gm.p.cx < L.x ? 1 : 2; if (L.lato && L.lato !== q) { sfx('trofeo'); gm.wd.burst(gm.p.cx, gm.p.cy, 6); L.volte = (L.volte || 0) + 1; if (L.volte === 1 && !L.muri) dice(gm, '*', 5, 'MI HA ATTRAVERSATO! MI SENTO DIVERSO DALLA VITA IN GIÙ!'); if (L.volte === 6) trofeo('affettato'); } L.lato = q;
}
// ---------- muri che esistono in una sola epoca ----------
const CEL9 = { '⑧': 8, '⑯': 16, '㉜': 32 };
function muriEpoca(gm) {
  const wd = gm.wd, p = gm.p; let nuovi = false; for (const c of gm.ep.celle) { const on = epocaQui(gm, c.x * 16 + 8) === c.v || (c.v === 32 && epocaQui(gm, c.x * 16 + 8) === 16 && false); if (on !== c.on) { c.on = on; c.t = 14; wd.grid[c.y][c.x] = on ? '¤' : '.'; nuovi = nuovi || on; } if (c.t > 0) c.t--; }
  if (nuovi && !p.dead) { const libero = y => wd.fits(p.x, y, p.w, p.h); if (!libero(p.feet)) { let k = 0; while (k < 56 && !libero(p.feet - k)) k += 2; if (k < 56) { p.y -= k; p.vy = Math.min(p.vy, -1.5); } } }
}
export function drawCelle(gm, cx, cy) {
  const E = gm.ep; if (!E || !E.celle) return; for (const c of E.celle) { const X = c.x * 16 - cx, Y = c.y * 16 - cy; if (X < -16 || X > W || Y < -16 || Y > H) continue; if (!c.on) { const a = .3 + .16 * Math.sin(gm.t * .06 + c.x); g.save(); g.globalAlpha = a; g.strokeStyle = { 8: '#ff9c20', 16: '#58c8ff', 32: '#ffd848' }[c.v]; g.lineWidth = 1; g.setLineDash([3, 3]); g.strokeRect(X + 1.5, Y + 1.5, 13, 13); g.restore(); continue; }
    const l = c.t > 0 && (c.t >> 1) & 1; if (c.v === 8) { rect(X, Y, 16, 16, 'k'); rect(X + 1, Y + 1, 14, 14, l ? 'w' : 'o'); rect(X + 1, Y + 1, 14, 2, 'y'); rect(X + 1, Y + 13, 14, 2, 'b'); rect(X + 4, Y + 5, 3, 3, 'b'); rect(X + 9, Y + 8, 3, 3, 'b'); }
    else if (c.v === 16) { rect(X, Y, 16, 16, 'k'); rect(X + 1, Y + 1, 14, 14, l ? 'w' : 'u'); rect(X + 1, Y + 1, 14, 1, 'c'); rect(X + 1, Y + 1, 1, 14, 'c'); rect(X + 2, Y + 14, 13, 1, 'n'); rect(X + 14, Y + 2, 1, 13, 'n'); rect(X + 5, Y + 5, 6, 6, 'n'); rect(X + 6, Y + 6, 4, 4, 'c'); }
    else { g.save(); const G = g.createLinearGradient(X, Y, X + 6, Y + 16); G.addColorStop(0, '#fff0a8'); G.addColorStop(.35, '#e8a828'); G.addColorStop(1, '#7c3c08'); tondaS(X + .3, Y + .3, 15.4, 15.4, 3, '#2c1000'); tondaS(X + 1, Y + 1, 14, 14, 2.6, l ? '#fff' : G); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(X + 3, Y + 2, 10, 1.2); g.fillStyle = '#b01838'; g.beginPath(); g.arc(X + 8, Y + 8.4, 2.6, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(X + 7.2, Y + 7.5, .8, 0, 7); g.fill(); g.restore(); } }
}
// Cambia epoca a tutta la scena, col mosaico.
export function cambiaTutto(gm, v) { const E = gm.ep, ora = E.tutto || vera(); if (ora === v) return false; E.tutto = v === vera() ? 0 : v; mosaico(gm); sfx('riff'); gm.wd.shake = 6; return true; }

// ---------- oggetti ----------
class Cosa9 { // sta per terra, si tocca
  constructor(x, y, w, h, o) { Object.assign(this, { x: x - w / 2, y: y - h, w, h, t: Math.floor(rnd(60)), ep: 1 }, o); }
  get cx() { return this.x + this.w / 2; } get feet() { return this.y + this.h; }
  step(gm) { this.t++; if (this.passo) this.passo(gm); if (!this.gone && this.tocco && !gm.p.dead && overlap(this, gm.p)) this.tocco(gm); }
  draw(gm, cx, cy) { if (this.f) sprFeet(this.f, this.cx - cx, this.feet - cy + 1 - (this.su ? Math.round(Math.sin(this.t * .07) * 2) + 3 : 0)); if (this.sopra) this.sopra(gm, cx, cy); }
}
const tieni = (gm, c) => { gm.wd.ents.push(c); return c; }, fatto = (gm, k) => { gm.ep.fatti[k] = 1; };
const moneteDa = (gm, x, y, n, forza = 3) => { for (let i = 0; i < n; i++) gm.wd.ents.push(new Item({ c: '$', x, y, temp: true }, ITEM.$, [(i - (n - 1) / 2) * .42, -forza - (i % 3) * .5])); };
// La crepa nel tempo: chi la tocca cambia epoca per venti secondi; le monete fuori tempo si prendono solo così.
const PRESE_IN_GIRO = { 8: [['+', 1, 'MA QUANTI QUADRETTI HAI IN FACCIA?'], ['+', 2, 'SEMBRI UN MOSAICO DEL BAGNO.'], ['+', 1, 'TI SI CONTANO I PIXEL. SONO SESSANTA.']], 16: [['+', 1, 'SEI A METÀ STRADA TRA UN DISEGNO E UN TAPPETO.'], ['+', 2, 'CARINO. VINTAGE. COME LE MIE SCARPE.']], 32: [['+', 5, 'HAI LE OMBRE! E ANCHE I PORI!'], ['+', 1, 'SEMBRI UNA STATUINA DEL PRESEPE.']] };
export function crepa(gm, x, y) {
  tieni(gm, new Cosa9(x, y - 2, 20, 46, { k9: 'crepa', draw(q, cx, cy) { sprFeet('epoche/crepa' + ((this.t >> 3) & 1), this.cx - cx, this.feet - cy); if (this.t % 9 === 0) q.wd.part(this.cx + rnd(24) - 12, this.y + rnd(44), 0, -.6, 26, { c: this.t & 2 ? 'c' : 'w', s: 2 }); }, tocco(q) {
    if (q.p.angel > 0 || q.win) return; this.gone = true; fatto(q, 'crepa'); const v = altraEpoca(); q.ep.eroi[q.p.who] = { v, t: 1200 }; q.flash = 12; q.wd.shake = 14; sfx('tuono'); sfx('riff'); mosaico(q, 20); q.wd.burst(this.cx, this.y + 22, 12); q.pop(q.p.cx, q.p.y - 16, NOME_EP[v] + '!', 'c'); q.stat('crepe'); if (save.stat.crepe >= 3) trofeo('crepa'); dice(q, '*', 5, v === 8 ? 'AIUTO! MI SONO SGRANATO!' : v === 32 ? 'HO TRE DIMENSIONI! QUASI!' : 'HO PIÙ COLORI DI PRIMA!'); const L = PRESE_IN_GIRO[v]; if (q.p.partner) poi(q, ...L[Math.floor(rnd(L.length))]); storeSave(); } }));
  for (let i = 0; i < 7; i++) moneta9(gm, x + 60 + i * 18, y - 14 - Math.sin(i / 6 * 3.14) * 26);
}
function moneta9(gm, x, y) { tieni(gm, new Cosa9(x, y, 14, 14, { draw(q, cx, cy) { const v = altraEpoca(), su = epocaDi(q, q.p.who); g.save(); g.globalAlpha = su ? 1 : .3 + .2 * Math.sin(q.t * .1 + this.x); conEpoca(v, () => spr('moneta' + (this.t >> 3) % 6, this.x - cx, this.y - cy)); g.restore(); }, tocco(q) { if (!epocaDi(q, q.p.who)) { if (!q.ep.dettoM) { q.ep.dettoM = 1; q.pop(this.cx, this.y - 6, 'È DI UN ALTRO TEMPO!', 'c'); } return; } this.gone = true; new Item({ c: '$', x: this.cx, y: this.feet, temp: true }, ITEM.$).take(q); } })); }
// Il mostro fuori tempo: si colpisce solo chi è della sua epoca.
export function mostroFuori(gm, x, y, c) {
  const s = { c, x, y, temp: true, tx: Math.floor(x / 16), ty: Math.floor(y / 16) - 1 }, e = makeEntity(s, gm); if (!e || !e.enemy) return; e.ep9 = altraEpoca(); const h0 = e.hurt, t0 = e.touch; e.hurt = function (n, dir, G, chi) { if (epocaDi(G, G.p.who) !== this.ep9 && !(G.ep.tutto && G.ep.tutto === this.ep9)) { if (!this.no9 || G.t - this.no9 > 40) { this.no9 = G.t; sfx('no'); G.pop(this.x + this.w / 2, this.y - 6, ['FUORI TEMPO!', 'MANCATO DI UN SECOLO', 'PRIMA CAMBIA EPOCA'][Math.floor(rnd(3))], 'c'); } return; } h0.call(this, n, dir, G, chi); if (this.gone) { moneteDa(G, this.x + this.w / 2, this.y + this.h, 8); G.pop(this.x + this.w / 2, this.y - 16, 'RIPORTATO A CASA!', 'y'); trofeo('fuoritempo'); } }; e.touch = function (G) { if (this.stomp && G.p.vy > .6 && G.p.feet - this.y < 11 && epocaDi(G, G.p.who) !== this.ep9 && overlap(this, G.p)) { G.p.vy = -3; this.hurt(1, 0, G); return; } t0.call(this, G); };
  gm.wd.ents.push(e);
}
// La tartaruga tascabile: venti secondi con quattro verdi. I passaggi e le cose nascoste si vedono solo lì.
export function tartaruga(gm, x, y) { tieni(gm, new Cosa9(x, y, 18, 18, { f: 'epoche/gioco', su: 1, tocco(q) { this.gone = true; fatto(q, 'gioco'); q.ep.filtro = { tipo: 'verde', t: 1200 }; mosaico(q, 18); sfx('trofeo'); q.stat('tartarughe'); trofeo('tascabile9'); dice(q, '*', 0, 'È TUTTO VERDE. MI SENTO UNA LATTUGA.'); if (q.p.partner) poi(q, '+', 2, 'GUARDA BENE: LE COSE NASCOSTE LAMPEGGIANO.'); } })); }
export function drawNascosti(gm, cx, cy) { // quello che si vede solo nello schermino
  const E = gm.ep; if (!E || !E.filtro || E.filtro.tipo !== 'verde') return; const wd = gm.wd, x0 = Math.floor(cx / 16), y0 = Math.floor(cy / 16), su = (gm.t >> 3) & 1; for (let ty = y0; ty < y0 + 12; ty++) for (let tx = x0; tx < x0 + 21; tx++) { const c = wd.at(tx, ty); if (c === 'X' && su) { rect(tx * 16 - cx, ty * 16 - cy, 16, 16, 'w'); rect(tx * 16 - cx + 3, ty * 16 - cy + 3, 10, 10, 'k'); text('!', tx * 16 - cx + 4, ty * 16 - cy + 4, 'w'); } }
  for (const s of wd.spawns) if (!s.dead && !s.done && 'PLζHTt'.includes(s.c)) { const X = s.x - cx, Y = s.y - cy - 24; if (X > 8 && X < W - 8 && su) { rect(X - 5, Y - 5, 11, 11, 'k'); rect(X - 4, Y - 4, 9, 9, 'w'); text('?', X - 3, Y - 3, 'k'); } }
}
// La matita gigante: dieci secondi di mondo a schizzo, con gli appunti di chi l'ha disegnato.
const APPUNTI = { dante: ['NASO: ACCORCIARE?', 'NO, LASCIARE COSÌ', 'GINOCCHIA?'], virgilio: ['PIÙ SCONTROSO', 'TOGA: STIRARE'], bea: ['CAPELLI: ANCORA', 'PIÙ PUNK!'], nemico: ['FA PAURA? BOH', 'COPIATO DA MIO ZIO', 'TROPPE GAMBE', 'QUESTO MORDE'], aria: ['QUI UN DRAGO (POI)', 'CHIEDERE A DANTE', 'MACCHIA DI CAFFÈ', 'FINIRE LO SFONDO', 'ALBERO: FACILE'] };
export function matita(gm, x, y) { tieni(gm, new Cosa9(x, y, 20, 26, { f: 'epoche/matita', su: 1, tocco(q) { this.gone = true; fatto(q, 'matita'); q.ep.filtro = { tipo: 'matita', t: 660 }; mosaico(q, 14); sfx('foglio'); sfx('spray'); q.stat('schizzi'); trofeo('schizzo'); const E = q.ep; E.note = []; const cx = q.wd.cam.x; for (let i = 0; i < 5; i++) E.note.push({ x: cx + 50 + i * 120, y: 48 + (i * 37) % 44, s: APPUNTI.aria[i % APPUNTI.aria.length] }); dice(q, '*', 5, 'DOV\'È FINITO IL COLORE? E CHI HA SCRITTO COSE SU DI ME?'); } })); }
function noteMatita(gm) {
  const E = gm.ep; if (!E || !E.note || !E.filtro) return; const { cx, cy } = gm.wd.view(), p = gm.p, a = Math.min(1, E.filtro.t / 30, E.filtro.k / 24), S = (s, x, y, ax, ay, r = -.05) => { x = clamp(x, 6, W - s.length * 5.6 - 6); g.save(); g.globalAlpha = a; g.strokeStyle = '#c02818'; g.lineWidth = 1; if (ax !== undefined) { g.beginPath(); const mx = x + s.length * 2.8, my = y + 8; g.moveTo(mx, my); g.quadraticCurveTo((mx + ax) / 2 + 8, (my + ay) / 2, ax, ay); g.stroke(); g.beginPath(); g.moveTo(ax - 3, ay - 3); g.lineTo(ax, ay); g.lineTo(ax + 3, ay - 4); g.stroke(); } g.translate(x, y); g.rotate(r); g.scale(.7, .7); text(s, 0, 0, '#c02818'); g.restore(); };
  const L = APPUNTI[p.who] || APPUNTI.dante, X = p.cx - cx, Y = p.y - cy, occ = [[X + 14, Y - 26]], vuoto = (x, y) => !occ.some(([a, b]) => Math.abs(a - x) < 104 && Math.abs(b - y) < 13); S(L[Math.floor(E.filtro.k / 200) % L.length], X + 14, Y - 26, X + 8, Y + 4); for (const n of E.note) if (n.x - cx > 0 && n.x - cx < W - 40 && vuoto(n.x - cx, n.y)) { occ.push([n.x - cx, n.y]); S(n.s, n.x - cx, n.y, undefined, undefined, .04); } let i = 0; for (const e of gm.wd.ents) if (e.enemy && !e.gone && e.x - cx > 10 && e.x - cx < W - 40 && i < 2 && vuoto(e.x - cx - 10, e.y - cy - 24)) { occ.push([e.x - cx - 10, e.y - cy - 24]); S(APPUNTI.nemico[(Math.floor(e.x0 || e.x) >> 4) % 4], e.x - cx - 10, e.y - cy - 24, e.x + e.w / 2 - cx, e.y - cy - 4, .06); i++; }
}
// Dodici pixel: tre per quattro. Il naso non conta.
const DODICI = { dante: ['rrr', 'sss', 'rrr', 'b.b'], virgilio: ['lgl', 'sss', 'www', 's.s'], bea: ['yyy', 'yss', 'dwd', 'd.d'] };
export function boccetta(gm, x, y) { tieni(gm, new Cosa9(x, y, 14, 20, { f: 'epoche/boccetta', su: 1, tocco(q) { this.gone = true; fatto(q, 'pixel'); q.p.px9 = 1080; sfx('svanisce'); q.wd.burst(q.p.cx, q.p.cy, 10); mosaico(q, 14); trofeo('dodicipixel'); dice(q, '*', 5, 'SONO DODICI PIXEL! PIÙ IL NASO.'); if (q.p.partner) poi(q, '+', 2, 'IN QUEL BUCO NEL MASSO ADESSO CI PASSI.'); } })); }
function passoPixel(gm) { const p = gm.p; p.px9--; if (p.low) return; if (p.px9 > 0) { if (p.h > 14) { p.y += p.h - 14; p.h = 14; } } if (p.px9 <= 1) { p.px9 = 1; const H9 = p.who === 'bea' ? 34 : 29; if (gm.wd.fits(p.x, p.feet, p.w, H9)) { p.px9 = 0; if (p.h < H9) { p.y -= H9 - p.h; p.h = H9; } gm.pop(p.cx, p.y - 14, 'DI NUOVO TUTTO INTERO', 'g'); sfx('trofeo'); gm.wd.burst(p.cx, p.cy, 8); } } }
export function drawPixel(p, cx, cy) {
  if (!(p.px9 > 0) || p.dead) return false; const G = DODICI[p.who] || DODICI.dante, u = 4, X = Math.round(p.cx - cx) - 6, Y = Math.round(p.feet - cy) - 16 + 1, passo = Math.abs(p.vx) > .3 && p.ground ? (p.anim >> 2) & 1 : 0, F = p.face > 0; if (p.px9 < 90 && (p.px9 >> 2) & 1) g.globalAlpha = .5; rect(X - 1, Y - 1, 14, 14, 'k');
  for (let y = 0; y < 4; y++) for (let x = 0; x < 3; x++) { let c = G[y][F ? x : 2 - x]; if (y === 3 && passo) c = x === 1 ? G[3][0] : '.'; if (c === '.') continue; if (y === 3) rect(X + x * u - 1, Y + y * u, u + 2, u + 1, 'k'); rect(X + x * u, Y + y * u, u, u, c); } const lungo = p.who === 'dante' ? 2 : 1; for (let i = 0; i < lungo; i++) { const x = F ? X + 12 + i * u : X - u - i * u; rect(x - 1, Y + u, u + 2, u + 1, 'k'); rect(x, Y + u, u, u - 1, 's'); } g.globalAlpha = 1; return true;
}
// Il masso col buco: solo chi è fatto di dodici pixel ci entra.
export function masso(gm, x, y) { tieni(gm, new Cosa9(x, y, 34, 24, { f: 'epoche/masso', tocco(q) { const p = q.p; if (this.vuoto || Math.abs(p.cx - this.cx) > 16) return; if (p.px9 > 0) { this.vuoto = 1; sfx('libro'); fatto(q, 'masso'); q.pop(this.cx, this.y - 26, 'PICCOLO MA RICCO!', 'y'); moneteDa(q, this.cx, this.y - 6, 14, 3.4); q.wd.ents.push(new Item({ c: '+', x: this.cx, y: this.y - 8, temp: true }, ITEM['+'], [0, -4])); q.stat('massi'); } else if (!this.no || q.t - this.no > 200) { this.no = q.t; q.pop(this.cx, this.y - 26, 'BUCO TROPPO PICCOLO', 'l'); } } })); }
// Lo specchio d'epoca: dentro il vetro c'è lo stesso posto in un'altra grafica, più una cosa che fuori non si vede.
export function specchio(gm, x, y) {
  const asse = tieni(gm, new Cosa9(x + 58, y - 44, 32, 8, { plat: true, dx: 0, dy: 0, draw(q, cx, cy) { if (!this.visto) return; sprFeet('epoche/asse', this.cx - cx, this.feet - cy + 3); }, passo(q) { if (q.p.ride === this && !this.visto) { this.visto = 1; sfx('segreto'); trofeo('specchio9'); q.pop(this.cx, this.y - 30, 'C\'ERA DAVVERO!', 'y'); } } }));
  const cassa = tieni(gm, new Cosa9(x + 58, y - 52, 24, 20, { draw(q, cx, cy) { if (asse.visto) sprFeet('epoche/forziere' + (this.aperto ? 1 : 0), this.cx - cx, this.feet - cy + 1); }, tocco(q) { if (!asse.visto || this.aperto) return; this.aperto = 1; fatto(q, 'specchio'); sfx('trofeo'); moneteDa(q, this.cx, this.y, 12); q.wd.ents.push(new Item({ c: '+', x: this.cx, y: this.y - 4, temp: true }, ITEM['+'], [1, -4])); } }));
  tieni(gm, new Cosa9(x, y, 46, 54, { k: 'ep', draw(q, cx, cy) {
    const X = this.cx - cx, Y = this.feet - cy, a = epoca; if (X < -40 || X > W + 40) return; if (!q.ep.vetro) { q.ep.vetro = 1; const [w, h] = frameSize('epoche/specchio'), vy = Y - h * .56; g.save(); g.beginPath(); g.ellipse(X, vy, w * .27, h * .33, 0, 0, 7); g.clip(); const v = altraEpoca(); mettiEpoca(v); try { rect(X - 40, Y - 70, 80, 80, 'n'); q.wd.drawBack(); g.save(); g.translate(X, vy); g.scale(.62, .62); g.translate(-(asse.cx - cx), -(asse.y - cy - 12)); sprFeet('epoche/asse', asse.cx - cx, asse.feet - cy + 3); sprFeet('epoche/forziere' + (cassa.aperto ? 1 : 0), asse.cx - cx, asse.y - cy + 1); g.restore(); } finally { mettiEpoca(a); } g.fillStyle = 'rgba(180,230,255,.14)'; g.fillRect(X - 30, vy - 30, 60, 60); g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.moveTo(X - 10, vy - 22); g.lineTo(X - 3, vy - 22); g.lineTo(X - 13, vy + 20); g.lineTo(X - 20, vy + 20); g.fill(); g.restore(); q.ep.vetro = 0; }
    sprFeet('epoche/specchio', X, Y + 1); }, passo(q) { if (!this.detto && Math.abs(q.p.cx - this.cx) < 40 && q.p.ground) { this.detto = 1; dice(q, '*', 0, 'NELLO SPECCHIO C\'È UN FORZIERE. QUI NO.'); if (q.p.partner) poi(q, '+', 2, 'GLI SPECCHI VECCHI NON SANNO MENTIRE. SALTA.'); } } }));
}
// Il restauratore: vuole tre colori, poi dipinge un ponte verso il tesoro.
export function restauratore(gm, x, y, fine) {
  const R = { n: 0 }, V = [['rosso', 'ROSSO'], ['verde', 'VERDE'], ['blu', 'BLU']]; const uomo = tieni(gm, new Cosa9(x, y, 30, 36, { st: 'dispera', face: 1, passo(q) {
    const d = q.p.cx - this.cx; if (!this.detto && Math.abs(d) < 54 && q.p.ground) { this.detto = 1; q.say([['RESTAURATORE', 'pittore1', 'IL MONDO SI SGRANA E IO HO FINITO I COLORI!'], ['RESTAURATORE', 'pittore0', 'PORTAMI UN ROSSO, UN VERDE E UN BLU. SONO QUI AVANTI.'], [q.p.who === 'bea' ? 'BEATRICE' : q.p.who === 'dante' ? 'DANTE' : 'VIRGILIO', q.p.who + '1', 'E IN CAMBIO?'], ['RESTAURATORE', 'pittore0', 'TI DIPINGO UN PONTE. VERO. QUASI.']], () => { this.st = 'corre'; }); }
    if (this.st === 'corre') { this.face = 1; if (this.x < fine - 16) this.x += 2.6; else { this.st = R.n >= 3 ? 'pronto' : 'aspetta'; } } else if (this.st === 'aspetta' && R.n >= 3 && Math.abs(d) < 90) { this.st = 'dipinge'; this.k = 0; dice(q, '*', 1, 'ECCO I TRE COLORI! SONO UN PO\' APPICCICOSI.'); }
    else if (this.st === 'pronto') { this.st = 'dipinge'; this.k = 0; } else if (this.st === 'dipinge') { this.k++; if (this.k % 24 === 1 && this.k < 24 * 5) { const i = Math.floor(this.k / 24), px = this.cx + 36 + i * 30, py = this.feet - 22 - i * 17; tieni(q, new Cosa9(px, py + 8, 32, 8, { plat: true, dx: 0, dy: 0, f: 'epoche/asse', nato: 14 })); q.wd.burst(px, py, 8); nota(i, true); sfx('spray'); } if (this.k === 124) { const px = this.cx + 36 + 4 * 30, py = this.feet - 22 - 4 * 17; tieni(q, new Cosa9(px, py, 24, 20, { draw(z, cx, cy) { sprFeet('epoche/forziere' + (this.aperto ? 1 : 0), this.cx - cx, this.feet - cy + 1); }, tocco(z) { if (this.aperto) return; this.aperto = 1; fatto(z, 'restauro'); sfx('trofeo'); moneteDa(z, this.cx, this.y, 18, 3.6); z.p.terz = Math.min(3, z.p.terz + 1); z.pop(this.cx, this.y - 14, 'UNA SUPER IN REGALO!', 'y'); trofeo('restauro'); } })); } if (this.k > 150) { this.st = 'inchino'; dice(q, '+', 1, 'HA FIRMATO ANCHE LE NUVOLE.'); } } },
  draw(q, cx, cy) { const f = this.st === 'dispera' ? ((this.t >> 5) % 3 ? 1 : 0) : this.st === 'corre' ? ((this.t >> 3) & 1 ? 2 : 0) : this.st === 'dipinge' ? 3 + ((this.t >> 3) & 1) : this.st === 'inchino' ? 5 : 0, d = q.p.cx - this.cx; sprFeet('gente/pittore' + f, this.cx - cx, this.feet - cy + 1 - (this.st === 'corre' && (this.t >> 2) & 1 ? 2 : 0), this.st === 'aspetta' || this.st === 'dispera' ? d < 0 : false); if (this.st === 'aspetta') { const X = this.cx - cx - 20, Y = this.y - cy - 18; tondaS(X - 1, Y - 1, 44, 16, 5, 'k'); tondaS(X, Y, 42, 14, 4, 'w'); V.forEach(([k], i) => rect(X + 5 + i * 12, Y + 3, 8, 8, R[k] ? { rosso: 'r', verde: 'g', blu: 'u' }[k] : 'l')); } } }));
  V.forEach(([k, n], i) => tieni(gm, new Cosa9(x + (fine - x) * (i + 1) / 4, y, 18, 18, { f: 'epoche/' + k, passo() { }, tocco(q) { if (!uomo.detto) return; this.gone = true; R[k] = 1; R.n++; sfx('moneta'); q.pop(this.cx, this.y - 8, n + '! ' + R.n + ' DI 3', { rosso: 'r', verde: 'g', blu: 'u' }[k]); q.wd.burst(this.cx, this.y, 5); } })));
}
// La lama: attraversa lo schermo, e di qua e di là sono due epoche.
export function lamaEvento(gm, x, y) { tieni(gm, new Cosa9(x, y, 16, 200, { draw() { }, tocco(q) { if (q.ep.lama || q.boss || q.p.angel > 0) return; this.gone = true; fatto(q, 'lama'); const a = altraEpoca(); q.ep.lama = { t: 0, x: q.wd.cam.x - 24, a, b: vera(), dur: 960 }; sfx('tuono'); q.wd.shake = 16; dice(q, 'virgilio', 5, 'UNA LAMA DI LUCE! CHI LA ATTRAVERSA CAMBIA SECOLO!'); } })); }

// ---------- dove e quando nei livelli normali ----------
const GIRO9 = ['crepa', 'tartaruga', 'lama', 'pixel', 'matita', 'specchio', 'restauro'];
function posto(gm, da, a, largo = 3, alto = 5) { // un pezzo di terra piatto e libero
  const wd = gm.wd, ok = (x, y) => { for (let i = 0; i < largo; i++) { if (!wd.isSolid(x + i, y) || wd.at(x + i, y) !== '#') return false; for (let k = 1; k <= alto; k++) if (y - k >= 0 && wd.at(x + i, y - k) !== '.') return false; } return !wd.spawns.some(s => s.tx >= x - 1 && s.tx <= x + largo && Math.abs(s.ty - y) < 6 && !'$oS'.includes(s.c)); };
  for (let x = da; x < a; x++) for (let y = 4; y < wd.h; y++) if (wd.isSolid(x, y)) { if (ok(x, y)) return [(x + largo / 2) * 16, y * 16]; break; } return null;
}
export function preparaEpoche(gm) {
  const d = gm.def, vecchio = gm.ep; gm.ep = { tutto: 0, lama: null, eroi: {}, filtro: null, mos: 0, fatti: vecchio ? vecchio.fatti : {} }; gm.p.px9 = 0; const wd = gm.wd, F = gm.ep.fatti; const C = wd.spawns.filter(s => CEL9[s.c]); if (C.length) { gm.ep.celle = C.map(s => ({ x: s.tx, y: s.ty, v: CEL9[s.c], on: false, t: 0 })); wd.spawns = wd.spawns.filter(s => !CEL9[s.c]); muriEpoca(gm); for (const c of gm.ep.celle) c.t = 0; }
  if (d.epoca9 && !gm.arena) { gm.ep.tutto = d.epoca9 === vera() ? 0 : d.epoca9; if (gm.ep.celle) muriEpoca(gm); } if (d.lama9) gm.ep.zone = d.lama9.map(z => ({ ...z })); if ((d.epoca9 || d.sez9) && !SUP) caricaSuper();
  if (save.noepoche || gm.arena || gm.i < 0 || !gm.tappa && gm.i >= 0 && !save.interi || d.stanza || d.viaggio || d.palestra || d.sogno || d.solo || d.verticale || wd.h > 12 || gm.sfida) return; if (gm.i === 0 && gm.tappa < 3) return;
  const n = gm.i * 3 + (gm.tappa || 1) + (save.stat.giriEp | 0) * 5, quale = GIRO9[n % GIRO9.length], w = wd.w; if (!gm.tappa) return; const P = (a, b, l, h) => posto(gm, Math.floor(w * a), Math.floor(w * b), l, h);
  if (quale === 'crepa' && !F.crepa) { const q = P(.35, .7, 11, 5) || P(.3, .75, 6, 5); if (q) { crepa(gm, q[0] - 40, q[1]); const c = (wd.spawns.find(s => ENEMY_CHARS.includes(s.c) && !s.taglia && s.x < q[0]) || wd.spawns.find(s => ENEMY_CHARS.includes(s.c)) || {}).c; const m = posto(gm, Math.floor(q[0] / 16) + 9, Math.floor(q[0] / 16) + 26, 5, 4); if (c && m) mostroFuori(gm, m[0], m[1], c); } }
  else if (quale === 'tartaruga' && !F.gioco) { const q = P(.2, .6, 3, 4); if (q) tartaruga(gm, ...q); }
  else if (quale === 'lama' && !F.lama) { const q = P(.4, .75, 4, 5); if (q) lamaEvento(gm, q[0], q[1]); }
  else if (quale === 'pixel' && !F.masso) { const q = P(.25, .6, 3, 4); if (q) { const m = posto(gm, Math.floor(q[0] / 16) + 5, Math.floor(q[0] / 16) + 34, 4, 4); if (m) { boccetta(gm, ...q); masso(gm, ...m); } } }
  else if (quale === 'matita' && !F.matita) { const q = P(.3, .7, 3, 4); if (q) matita(gm, ...q); }
  else if (quale === 'specchio' && !F.specchio) { const q = P(.3, .8, 7, 8); if (q) specchio(gm, q[0] - 36, q[1]); }
  else if (quale === 'restauro' && !F.restauro) { const q = P(.2, .5, 4, 5); if (q) { const m = posto(gm, Math.floor(q[0] / 16) + 20, Math.floor(q[0] / 16) + 60, 9, 9); if (m) restauratore(gm, q[0], q[1], m[0] - 60); } }
}
// La porta dei secoli: davanti si preme su.
class PortaSecoli { constructor(s, v) { this.k = 'porta9'; this.s = s; this.v = v; this.x = s.x - 14; this.y = s.y - 40; this.w = 28; this.h = 40; this.t = 0; }
  step(gm) { this.t++; if (this.cd > 0) this.cd--; const p = gm.p; this.vic = !p.dead && p.ground && Math.abs(p.cx - this.s.x) < 15 && Math.abs(p.feet - this.s.y) < 8; if (!this.vic || !gm.control || gm.talk) return; if (hit.up && !this.cd) { this.cd = 30; if (cambiaTutto(gm, this.v)) { gm.wd.burst(p.cx, p.cy, 10); gm.pop(p.cx, p.y - 16, 'ORA È TUTTO A ' + NOME_EP[this.v], this.v === 8 ? 'o' : this.v === 16 ? 'c' : 'y'); gm.stat('porte9'); if (save.stat.porte9 >= 20) trofeo('portinaio'); } else { sfx('no'); gm.pop(p.cx, p.y - 16, 'CI SEI GIÀ', 'l'); } } }
  draw(gm, cx, cy) { const X = this.s.x - cx, Y = this.s.y - cy; sprFeet('epoche/porta' + this.v, X, Y + 1); const qui = (gm.ep.tutto || vera()) === this.v; if (!qui && (this.t % 5 === 0)) gm.wd.part(this.s.x + rnd(20) - 10, this.s.y - 6 - rnd(28), 0, -.4, 24, { c: { 8: 'o', 16: 'c', 32: 'y' }[this.v], s: 1 }); const n = NOME_EP[this.v]; tondaS(X - n.length * 4 - 4, Y - 64, n.length * 8 + 8, 11, 3, '#000'); text(n, X - n.length * 4, Y - 62, qui ? 'l' : { 8: 'o', 16: 'c', 32: 'y' }[this.v]); if (this.vic && !qui) ricco('{su}', X - 7, Y - 80 + ((this.t >> 4) & 1), 40, 'w'); } }
Object.assign(MAKE, { 'Ⅷ': s => new PortaSecoli(s, 8), 'Ⅹ': s => new PortaSecoli(s, 16), 'Ⅽ': s => new PortaSecoli(s, 32) });

// ---------- la corsa nella storia: ogni pezzo di livello ha la sua grafica ----------
const NOMI_S = { vettori: ['SOLO LINEE', 'LA CORRENTE COSTAVA CARA'], lettere: ['SOLO LETTERE', 'SEI UNA CHIOCCIOLA. SENZA OFFESA'], quattro: ['QUATTRO COLORI', 'E NEANCHE I PIÙ BELLI'], verde: ['QUATTRO VERDI', 'SI GIOCA SOTTO LE COPERTE'], 8: ['8 BIT', 'OTTO! TUTTI PER NOI!'], 16: ['16 BIT', 'IL DOPPIO DEI BIT, LA STESSA NONNA'], 32: ['2.5D', 'DUE DIMENSIONI E UN PEZZO'] };
function passoSezioni(gm) {
  const E = gm.ep, S = gm.def.sez9, x = gm.p.cx / 16; let k = 0; while (k + 1 < S.length && x >= S[k + 1][0]) k++; if (E.sezT > 0) E.sezT--; if (E.sez === k) return; const primo = E.sez === undefined, v = S[k][1]; E.sez = k; E.sezT = 210; if (typeof v === 'string') { E.sezF = v; E.sezE = 8; E.tutto = 0; } else { E.sezF = null; E.tutto = v === vera() ? 0 : v; } if (!primo) { mosaico(gm, 30); sfx('riff'); gm.wd.shake = 5; if (k > (E.sezMax || 0)) { E.sezMax = k; gm.stat('secoli'); } }
}
export function drawSezione(gm) { const E = gm.ep; if (!E || !(E.sezT > 0) || gm.talk || gm.win) return; const N = NOMI_S[gm.def.sez9[E.sez][1]], a = Math.min(1, E.sezT / 20, (210 - E.sezT) / 12); g.save(); g.globalAlpha = a; const w = Math.max(N[0].length * 8, N[1].length * 8) + 20; tondaS(160 - w / 2, 34, w, 27, 5, '#100818'); tondaS(161 - w / 2, 35, w - 2, 25, 4, '#281848'); textC(N[0], 39, 'y'); textC(N[1], 50, 'w'); g.restore(); }

// Solo lettere: il mondo è una pagina scritta. Tu sei la chiocciola, i guai sono e commerciali.
const SEGNI9 = { $: 'y', '^': 'c', '=': 'o', '>': 'g' };
function segno9(c, x, y, col) { x = Math.round(x); y = Math.round(y); if (!SEGNI9[c]) { g.save(); g.translate(x, y); g.scale(2, 2); text(c, 0, 0, col); g.restore(); return; } const K = col || SEGNI9[c]; if (c === '=') { rect(x + 1, y + 2, 14, 3, K); rect(x + 1, y + 8, 14, 3, K); } else if (c === '^') for (let i = 0; i < 4; i++) { rect(x + 6 - i * 2, y + 2 + i * 3, 3, 3, K); rect(x + 7 + i * 2, y + 2 + i * 3, 3, 3, K); } else if (c === '>') for (let i = 0; i < 7; i++) rect(x + 2 + (i < 4 ? i : 6 - i) * 3, y + i * 2, 4, 2, K); else { g.save(); g.translate(x, y); g.scale(2, 2); text('S', 0, 0, K); g.restore(); rect(x + 6, y - 2, 2, 18, K); } }
function drawLettere(gm) {
  const wd = gm.wd, { cx, cy } = wd.view(), p = gm.p, A = '#ffa828', B = '#905008'; rect(0, 0, W, H, '#080400'); const x0 = Math.floor(cx / 16), y0 = Math.floor(cy / 16); g.save(); g.globalAlpha = .16; const V = 'NEL MEZZO DEL CAMMIN DI NOSTRA VITA MI RITROVAI PER UNA SELVA OSCURA CHÉ LA DIRITTA VIA ERA SMARRITA '; for (let r = 0; r < 12; r++) { const o = Math.floor(cx * .4 / 8) + r * 13, fx = -((cx * .4) % 8); let s = ''; for (let i = 0; i < 42; i++) s += V[(o + i) % V.length]; text(s, fx, 26 + r * 11, A); } g.restore();
  for (let ty = y0; ty < y0 + 12; ty++) for (let tx = x0; tx < x0 + 21; tx++) { const c = wd.at(tx, ty), X = tx * 16 - cx, Y = ty * 16 - cy; if (c === '.' || ty < 0) continue; if ('#XD_'.includes(c)) { const su = wd.at(tx, ty - 1) !== c; segno9('#', X, Y + 1, su ? A : B); } else if (c === '=') segno9('=', X, Y + 1); else if (c === '^') segno9('^', X, Y + 1); else if (c === 'w') segno9((gm.t >> 4) + tx & 1 ? '_' : '-', X, Y, 'c'); }
  for (const s of wd.spawns) if (s.c === 'E' || s.c === 'G' || s.c === 'i') { const X = s.x - cx - 8, Y = s.y - cy - 16; if (X > -16 && X < W) segno9(s.c === 'E' ? '>' : s.c === 'i' ? '!' : 'G', X, Y, s.c === 'E' ? 'g' : s.c === 'i' ? 'w' : s.on || s.done ? 'g' : 'l'); }
  for (const e of wd.ents) { if (e.gone || e.deco || e.k || e.trig) continue; const X = e.x + (e.w || 16) / 2 - cx - 8, Y = e.y + (e.h || 16) - cy - 16; if (X < -16 || X > W) continue; if (e.enemy) { segno9('&', X, Y, 'r'); if (e.hp > 1) text(String(e.hp), X + 16, Y - 4, 'r'); } else { const c = e.s ? e.s.c : ''; if ('$oPTLNHO+'.includes(c) && c) segno9({ $: '$', o: '%', P: '?', H: '♥' }[c] || c, X, Y, { $: 'y', H: 'r', P: 'w', o: 'e' }[c] || 'g'); } }
  for (const s of wd.shots) text(s.from === 'p' ? '*' : '+', s.x - cx, s.y - cy, s.from === 'p' ? 'w' : 'r'); for (const q of wd.parts) if (q.t === undefined || q.t % 2 === 0) text('.', q.x - cx, q.y - cy - 4, A);
  if (p.partner && p.trail && p.trail[0]) segno9(p.partner[0], p.trail[0].x - cx - 8, p.trail[0].y - cy - 16 - ((p.anim >> 3) & 1 && Math.abs(p.vx) > .3 ? 2 : 0), 'c'); if (!(p.inv > 0 && (gm.t >> 2) & 1)) { const j = Math.abs(p.vx) > .3 && p.ground ? (gm.t >> 2) & 1 : 0; g.save(); g.translate(Math.round(p.cx - cx), Math.round(p.feet - cy) - 9 - j); if (p.dead) g.rotate(1.57); g.scale(p.face > 0 ? 1.12 : -1.12, 1.12); segno9('@', -8, -8, 'w'); g.restore(); if (p.who === 'dante') rect(p.cx - cx + (p.face > 0 ? 9 : -14), p.feet - cy - 11 - j, 5, 2, 'w'); }
  for (let y = 24; y < H; y += 2) rect(0, y, W, .5, 'rgba(0,0,0,.35)'); if (gm.pops) for (const q of gm.pops) if (q.x - cx > -24 && q.x - cx < W + 24) text(q.s, clamp(q.x - cx - q.s.length * 4, 4, W - q.s.length * 8 - 4), Math.max(32, q.y - cy), 'w');
}

// ---------- mappe ----------
const carta9 = (w, fa) => { const R = Array.from({ length: 12 }, () => Array(w).fill('.')), M = (c, x, y, l = 1, h = 1) => { for (let j = 0; j < h; j++) for (let i = 0; i < l; i++) if (R[y + j] && x + i < w) R[y + j][x + i] = c; }, F = { M, terra: (a, b) => M('#', a, 10, b - a, 2), fossa: (a, l) => { M('^', a, 10, l); M('#', a, 11, l); }, buco: (a, l) => M('.', a, 10, l, 2), monete: (a, y, n, passo = 1) => { for (let i = 0; i < n; i++) M('$', a + i * passo, y); } }; fa(F); return R.map(r => r.join('')); };
const SECOLI9 = carta9(214, ({ M, terra, buco, monete }) => {
  terra(0, 214); M('S', 3, 9); M('i', 7, 9); M('Ⅷ', 12, 9); buco(17, 10); M('⑧', 17, 10, 10); monete(18, 8, 8); M('o', 22, 6); M('G', 30, 9); // un ponte che esiste solo a 8 bit
  M('Ⅹ', 34, 9); M('⑧', 39, 0, 1, 10); M('^', 42, 9, 9); M('⑯', 42, 7, 3); M('⑯', 47, 7, 3); monete(42, 6, 3); monete(47, 6, 3); M('t', 57, 9); M('⑯', 54, 6, 2); M('=', 57, 4, 4); M('P', 58, 3); M('$', 59, 3); // il muro e le pedane
  M('G', 63, 9); M('Ⅽ', 66, 9); M('㉜', 69, 7, 3); M('=', 73, 5, 4); M('Ⅷ', 75, 4); M('⑧', 79, 4, 3); monete(79, 2, 3); M('#', 85, 3, 3, 7); M('T', 86, 2); M('b', 90, 5); M('+', 91, 9); // la scala di due secoli
  M('G', 94, 9); M('i', 96, 9); M('Ⅽ', 99, 9); M('⑧', 103, 0, 1, 10); M('⑯', 104, 0, 1, 10); monete(106, 8, 3); M('Ⅹ', 111, 9); M('㉜', 116, 0, 1, 10); M('⑧', 117, 0, 1, 10); monete(119, 8, 3); M('t', 122, 9); M('Ⅷ', 125, 9); M('⑧', 127, 7, 2); M('=', 121, 4, 4); M('⑧', 125, 5); M('P', 122, 3); M('⑯', 131, 0, 1, 10); M('㉜', 132, 0, 1, 10); monete(134, 8, 3); // le tre dogane
  M('G', 138, 9); M('i', 140, 9); buco(147, 7); M('⑧', 147, 10, 7); monete(148, 8, 5); buco(158, 7); M('㉜', 158, 10, 7); monete(159, 8, 5); M('L', 167, 7); buco(169, 10); M('⑧', 169, 10, 5); M('㉜', 174, 10, 5); monete(170, 8, 8); M('P', 173, 5); // la lama
  M('G', 184, 9); M('Ⅷ', 189, 9); M('Ⅹ', 194, 9); M('Ⅽ', 199, 9); monete(188, 5, 12); M('H', 203, 9); M('E', 208, 9);
});
VIAGGI.secoli = { hero: 'dante', extra: true, spike: 'spine1', guide: [], id: 'secoli9', name: 'LE PORTE DEI SECOLI', sub: 'OGNI PORTA, UN\'EPOCA', porte9: true, biome: 'limbo', bg: 'sfondi/secoli', music: 'epoche', plat: 'pass_pietra', map: SECOLI9, serve: s => s.level >= 4, come: 'FINISCI IL LIMBO', balla: ['comparse/gatto', 'comparse/gufo', 'nemici/filosofo', 'celebri/robot'], signs: ['PORTE DEI SECOLI. DAVANTI ALLA PORTA PREMI SU. PULIRSI I PIEDI: DI LÀ È UN ALTRO TEMPO.', 'DOGANA DEL TEMPO. I MURI ESISTONO SOLO NELLA LORO EPOCA. TU PASSA IN UN\'ALTRA.', 'ATTENTI ALLA LAMA. DI QUA È 8 BIT, DI LÀ 2.5D. PASSA PIÙ SPESSO DEL TRAM.'], lama9: [{ da: 143 * 16, fino: 181 * 16, a: 8, b: 32, v: .019 }],
  parla9: [[9, 'dante', 3, 'UNA PORTA IN MEZZO AL NULLA. BUSSO?'], [13, 'virgilio', 0, 'PREMI SU. IL PONTE C\'È, MA SOLO A 8 BIT.'], [35, 'virgilio', 2, 'QUEL MURO È ARANCIONE: ESISTE SOLO A 8 BIT. CAMBIA PORTA.'], [67, 'dante', 1, 'I BLOCCHI D\'ORO VOGLIONO LA PORTA D\'ORO. HO CAPITO TUTTO!'], [70, 'virgilio', 2, 'SEGNATEVI LA DATA.'], [105, 'dante', 5, 'HO CAMBIATO SECOLO TRE VOLTE E HO ANCORA FAME.'], [142, 'virgilio', 5, 'LA LAMA! ASPETTA CHE IL PONTE SIA DALLA PARTE GIUSTA!'], [182, 'dante', 6, 'SONO SALVO! E HO TUTTE LE GAMBE! DELLA STESSA EPOCA!']] };
const STORIA9 = carta9(262, ({ M, terra, fossa, monete }) => {
  terra(0, 262); M('S', 3, 9); M('i', 7, 9); monete(11, 7, 4); M('#', 17, 8, 2, 2); M('#', 21, 6, 2, 4); fossa(25, 4); monete(25, 7, 4); M('=', 31, 7, 4); monete(31, 6, 4); M('b', 33, 4); // linee
  M('G', 38, 9); M('i', 41, 9); M('t', 47, 9); M('=', 49, 7, 4); M('=', 54, 4, 4); M('P', 56, 3); monete(49, 6, 4); fossa(60, 5); monete(60, 7, 5); M('t', 69, 9); // lettere
  M('G', 74, 9); M('^', 80, 9, 2); M('^', 85, 9, 2); M('^', 90, 9, 2); monete(82, 7, 3); monete(87, 7, 3); M('#', 95, 7, 3, 3); M('b', 98, 4); M('+', 96, 6); M('m', 104, 5); // quattro colori
  M('G', 110, 9); M('i', 112, 9); M('=', 116, 7, 3); M('=', 121, 5, 3); M('=', 126, 3, 3); M('P', 127, 2); monete(116, 6, 3); monete(121, 4, 3); fossa(120, 9); M('t', 136, 9); monete(132, 8, 4); // quattro verdi
  M('G', 146, 9); M('#', 151, 8, 1, 2); M('#', 154, 7, 1, 3); M('#', 157, 6, 1, 4); fossa(158, 6); M('#', 164, 6, 1, 4); monete(158, 4, 6); M('t', 170, 9); M('t', 174, 9); M('L', 164, 4); // 8 bit
  M('G', 182, 9); M('=', 186, 7, 5); M('=', 193, 5, 5); M('=', 200, 7, 5); fossa(188, 14); monete(186, 6, 5); monete(193, 4, 5); monete(200, 6, 5); M('b', 197, 3); M('T', 195, 2); // 16 bit
  M('G', 218, 9); M('i', 221, 9); M('t', 227, 9); M('#', 231, 7, 4, 3); M('P', 233, 5); fossa(238, 5); monete(238, 7, 5); M('H', 246, 9); M('i', 249, 9); M('E', 256, 9);
});
VIAGGI.storia = { hero: 'dante', extra: true, spike: 'spine1', guide: [], id: 'storia9', name: 'LA STORIA DEI VIDEOGIOCHI', sub: 'CINQUANT\'ANNI IN TRE MINUTI', biome: 'miniera', biomeArena: 'biblioteca', bg: 'sfondi/circuiti', bgArena: 'sfondi/studio', music: 'epoche', plat: 'pass_ferro', map: STORIA9, boss: 'ladro', serve: s => s.level >= 6, come: 'FINISCI LA GOLA', balla: ['gente/pittore', 'celebri/robot', 'comparse/gatto'], sez9: [[0, 'vettori'], [37, 'lettere'], [73, 'quattro'], [109, 'verde'], [145, 8], [181, 16], [217, 32]],
  signs: ['BENVENUTI NELLA PREISTORIA. IL NERO È GRATIS, LE LINEE SI PAGANO.', 'LEGENDA: @ SEI TU. & SONO GUAI. $ LO SAI GIÀ.', 'VIETATO GIOCARE AL BUIO. TANTO SI VEDE POCO ANCHE CON LA LUCE.', 'QUI LE OMBRE SONO COMPRESE NEL PREZZO.', 'STUDIO DEL PITTORE. BUSSARE PRIMA DI RUBARE I COLORI.'], arena: join([`
....................
....................
....................
....................
....................
....................
..===..........===..
....................
...S................
####################
####################`]),
  parla9: [[6, 'dante', 5, 'DOV\'È FINITO IL MIO CORPO? SONO UN FIL DI FERRO!'], [14, 'virgilio', 0, 'È LA PREISTORIA. NOI ERAVAMO GIÀ VECCHI.'], [39, 'dante', 1, 'SONO FATTO DI LETTERE! FINALMENTE UN GIOCO PER POETI!'], [76, 'virgilio', 5, 'ROSA E CELESTE. CHI HA SCELTO QUESTI COLORI? UN CONFETTO?'], [112, 'dante', 0, 'SENTO ODORE DI PILE SCARICHE.'], [148, 'virgilio', 1, 'AH, CASA. QUI IL MIO NASO AVEVA CARATTERE.'], [184, 'dante', 6, 'HO LE SFUMATURE! GUARDA COME SFUMO!'], [220, 'virgilio', 2, 'E ADESSO ABBIAMO ANCHE L\'OMBRA. PESA.'], [250, 'dante', 3, 'QUALCUNO PIANGE, LÀ DENTRO. IN TECHNICOLOR.']] };
PLUS.push(VIAGGI.secoli, VIAGGI.storia);

// ---------- il ladro dei colori ----------
const PAV9 = 160, CV9 = [['ROSSO', 'r', 'rosso'], ['VERDE', 'g', 'verde'], ['BLU', 'u', 'blu'], ['GIALLO', 'y', 'rosso']], TORNA9 = [0, 3, 1, 2];
class Ladro extends Boss {
  constructor(gm) { super(gm, { name: 'IL LADRO DEI COLORI', hp: 12, w: 38, h: 44, x: 252, y: PAV9 - 44, face: -1, st: 'ruba', vuln: false }); this.n = 0; this.meta = [0, 0, 0, 0]; this.resi = 0; this.sec = null; if (gm.ep) gm.ep.rubati = [0, 0, 0, 0]; }
  get c9() { return this.x + this.w / 2; }
  va(st) { this.st = st; this.k = 0; this.vuln = st === 'tossisce'; }
  hurt(n, gm) { if (this.dying) return; if (!this.vuln) { if (!(this.t % 5)) { sfx('no'); } if (!this.avv || this.t - this.avv > 260) { this.avv = this.t; gm.pop(this.c9, this.y - 10, this.st === 'ride' ? 'AH AH! FA IL SOLLETICO!' : 'PRIMA FAGLI INGOIARE LA VERNICE!', 'c'); } return; } const a = Math.ceil(this.hp / 3); super.hurt(Math.min(n, 3), gm); const b = Math.ceil(this.hp / 3); if (b < a && this.hp > 0) this.rende(gm); }
  rende(gm) { const i = TORNA9[this.resi++]; this.meta[i] = 0; sfx('segreto'); gm.flash = 10; gm.wd.shake = 14; gm.pop(160, 60, 'TORNA IL ' + CV9[i][0] + '!', CV9[i][1]); for (let k = 0; k < 26; k++) gm.wd.part(this.c9, this.y + 16, rnd(6) - 3, -rnd(4), 60, { c: CV9[i][1], s: 2 + rnd(2), g: .1 }); this.va('colpito'); }
  ai() {
    const gm = this.gm, p = gm.p, E = gm.ep, F = this.resi; this.k++; const R = E.rubati || (E.rubati = [0, 0, 0, 0]); for (let i = 0; i < 4; i++) R[i] += clamp(this.meta[i] - R[i], -.03, .014); const d = p.cx - this.c9;
    if (this.st === 'ruba') { this.face = -1; if (this.k === 12) { gm.pop(this.c9, this.y - 10, 'SLUUUURP!', 'w'); sfx('risucchio'); this.meta = [1, 1, 1, 1]; } if (this.k > 12 && this.k < 100) this.scie(gm); if (this.k % 40 === 20) sfx('risucchio'); if (this.k === 104) { this.va('ride'); dice(gm, '*', 5, 'HA RUBATO TUTTI I COLORI! SEMBRO UN GIORNALE!'); } }
    else if (this.st === 'ride') { if (this.k === 4) sfx('trombetta'); if (this.k > 50) { this.va('corre'); this.face = this.x > W / 2 ? -1 : 1; } }
    else if (this.st === 'corre') { const v = 1.7 + F * .28; this.x += this.face * v; if (this.k % 14 === 0) gm.wd.part(this.c9 - this.face * 16, PAV9, -this.face * .6, -.2, 16, { f: 'fumo' }); if ((this.face < 0 && this.x < 12) || (this.face > 0 && this.x > W - this.w - 12)) { this.x = clamp(this.x, 12, W - this.w - 12); this.face *= -1; this.n++; this.va(F >= 2 && this.n % 3 === 1 ? 'ride' : 'spara'); } }
    else if (this.st === 'spara') { this.face = sign(d) || 1; const N = 3 + F; if (this.k % 24 === 12 && this.k < 24 * N) { sfx('sparo'); const dx = clamp(d / 62, -3, 3) * (.8 + rnd(.4)); gm.wd.shots.push({ from: 'e', chi: 'boss', kind: 'pixel9', hard: false, x: this.c9 + this.face * 18, y: this.y + 12, w: 9, h: 9, vx: dx, vy: -3.2, g: .13, life: 200, art(s, X, Y, t) { rect(X - 1, Y - 1, 11, 11, 'k'); rect(X, Y, 9, 9, t & 4 ? 'l' : 'd'); rect(X + 1, Y + 1, 3, 3, 'w'); } }); } if (this.k > 24 * N + 14) this.va('secchio'); }
    else if (this.st === 'secchio') { if (this.k === 6) { const i = TORNA9[Math.min(3, F)]; this.sec = { i, x: clamp(this.c9 + (this.c9 < W / 2 ? 1 : -1) * (96 + rnd(50)), 50, W - 50), y: 20, vy: 0, chiuso: true, t: 0 }; sfx('fischio'); if (this.n < 3) gm.pop(this.sec.x, 60, 'UN SECCHIO! STAPPALO!', 'y'); } if (this.k > 84 - F * 8) this.va('aspira'); }
    else if (this.st === 'aspira') { this.face = this.sec ? sign(this.sec.x - this.c9) || 1 : sign(d) || 1; if (this.k % 38 === 2) sfx('risucchio'); this.scie(gm); const tira = -sign(d) * (.62 + F * .1); if (sign(d) === this.face && Math.abs(d) > 24 && !p.dead) { const x = p.x + tira; if (gm.wd.fits(x, p.feet, p.w, p.h)) p.x = x; } const s = this.sec; if (s && this.k > 26) { s.x += -this.face * (.7 + this.k * .012); if (Math.abs(s.x - this.c9) < 26) { this.sec = null; if (s.chiuso) { sfx('botta'); gm.pop(this.c9, this.y - 10, 'TOC! ERA TAPPATO!', 'l'); this.va('ride'); } else { sfx('gloglo'); sfx('splash'); gm.pop(this.c9, this.y - 12, 'COFF! COFF! È ' + CV9[s.i][0] + '!', CV9[s.i][1]); this.tinta = CV9[s.i][1]; this.va('tossisce'); this.volta = (this.volta || 0) + 1; if (this.volta === 1) dice(gm, 'virgilio', 1, 'STA SOFFOCANDO! COLPISCILO ADESSO!'); } return; } } if (this.k > 230) this.va('corre'); }
    else if (this.st === 'tossisce') { if (this.k % 16 === 4) { sfx('starnuto'); for (let i = 0; i < 5; i++) gm.wd.part(this.c9 + this.face * 18, this.y + 18, this.face * (1 + rnd(2)), -rnd(2), 40, { c: this.tinta, s: 3, g: .1 }); } if (this.k > 190 - F * 14) { this.va('corre'); this.face = this.x > W / 2 ? -1 : 1; } }
    else if (this.st === 'colpito') { this.x = clamp(this.x - this.face * Math.max(0, 2 - this.k * .06), 12, W - this.w - 12); if (this.k > 56) { this.va('corre'); this.face = this.x > W / 2 ? -1 : 1; } }
    const s = this.sec; if (s) { s.t++; if (s.y < PAV9) { s.vy += .16; s.y += s.vy; if (s.y >= PAV9) { s.y = PAV9; if (s.vy > 1.4) { sfx('atterra'); s.vy *= -.35; s.y -= 1; } else s.vy = 0; } } if (s.chiuso) { const Q = { x: s.x - 10, y: s.y - 19, w: 20, h: 19 }, col = gm.wd.shots.find(q => q.from === 'p' && overlap(q, Q)); if (col || (p.vy > .5 && !p.ground && overlap(p, Q))) { s.chiuso = false; sfx('tappo'); if (!col) p.vy = -3.4; else col.life = 0; gm.pop(s.x, s.y - 30, 'STAPPATO!', CV9[s.i][1]); for (let i = 0; i < 10; i++) gm.wd.part(s.x, s.y - 16, rnd(3) - 1.5, -1 - rnd(2), 40, { c: CV9[s.i][1], s: 2, g: .1 }); } } }
  }
  scie(gm) { if (this.t % 2) return; const a = rnd(W), y = 40 + rnd(116), x = this.c9 + this.face * 26, Y = this.y + 16, n = 26; gm.wd.part(a, y, (x - a) / n, (Y - y) / n, n, { c: ['r', 'g', 'u', 'y', 'p', 'o'][Math.floor(rnd(6))], s: 2 }); }
  touch() { if (this.st === 'colpito' || this.st === 'ruba' || this.st === 'tossisce') return; super.touch(); }
  end() { const gm = this.gm, E = gm.ep; this.sec = null; if (E.rubati) for (let i = 0; i < 4; i++) E.rubati[i] = Math.max(0, E.rubati[i] - .02); if (this.dying === 40) { gm.flash = 16; sfx('segreto'); gm.pop(160, 58, 'TUTTI I COLORI SONO TORNATI!', 'y'); } if (this.dying > 40 && this.dying < 120 && this.dying % 3 === 0) for (let i = 0; i < 4; i++) gm.wd.part(this.c9, this.y + 20, rnd(7) - 3.5, -1 - rnd(4), 70, { c: 'rgyupo'[Math.floor(rnd(6))], s: 2 + rnd(3), g: .1 }); if (this.dying === 96) gm.pop(this.c9, this.y - 6, 'PERÒ… IL ROSSO MI DONA!', 'p'); if (this.dying > 210) { this.gone = true; E.rubati = null; gm.nextBoss(); } }
  draw(cx, cy) {
    const s = this.sec, X = this.c9 - cx, Y = this.y + this.h - cy + 1; if (s) { const x = s.x - cx, y = s.y - cy + 1; sprFeet('epoche/' + CV9[s.i][2], x, y); if (CV9[s.i][0] === 'GIALLO') { rect(x - 7, y - 17, 14, 3, 'y'); rect(x - 5, y - 14, 3, 4, 'y'); rect(x + 2, y - 14, 3, 6, 'y'); } if (s.chiuso) { rect(x - 10, y - 21, 20, 5, 'k'); rect(x - 9, y - 20, 18, 3, 'l'); rect(x - 2, y - 23, 4, 3, 'k'); if ((s.t >> 4) & 1) { rect(x - 2, y - 36, 5, 6, 'k'); rect(x - 4, y - 31, 9, 3, 'k'); rect(x - 1, y - 35, 3, 6, 'y'); rect(x - 3, y - 30, 7, 1, 'y'); rect(x - 1, y - 28, 3, 1, 'y'); } } }
    const f = this.dying ? (this.dying < 60 ? 6 : 7) : { ruba: 3, ride: 4, corre: 1 + ((this.t >> 3) & 1), spara: 0, secchio: 0, aspira: 3, tossisce: 5, colpito: 6 }[this.st], j = this.st === 'aspira' || this.st === 'ruba' ? ((this.t >> 1) & 1) : 0, su = this.st === 'corre' ? ((this.t >> 3) & 1) * 2 : this.st === 'ride' ? Math.abs(Math.sin(this.k * .3)) * 3 : 0; sprFeet('boss/ladro' + f, X + j, Y - su, this.face < 0, this.flash & 2 ? PAL.w : null);
    if (this.dying > 110) { const k = Math.min(1, (this.dying - 110) / 50), x = -20 + k * 90; sprFeet('gente/pittore' + (k < 1 ? ((this.t >> 3) & 1 ? 2 : 0) : 5), x - cx, PAV9 - cy + 1); }
  }
}
Object.assign(BOSSES, { ladro: [Ladro] });
BATTUTE.ladro = [['RESTAURATORE', 'pittore1', 'È LUI! IL LADRO DEI COLORI! MI HA LASCIATO SOLO IL BEIGE!'], ['IL LADRO DEI COLORI', 'ladro0', 'IL MONDO È TROPPO VIVACE. IO LO VOGLIO GRIGIO. COME IL LUNEDÌ.'], ['DANTE', 'dante3', 'MAESTRO, COME SI FERMA UNO CHE ASPIRA?'], ['RESTAURATORE', 'pittore0', 'TI BUTTO I MIEI SECCHI: TU STAPPALI. AL RESTO PENSA LA SUA INGORDIGIA.']];
