// Risate e opzioni nuove della 0.1.19: la regola del minuto, lo scontrino dei danni, la bolletta della lanterna, l'ufficio reclami, Dante che fa il figo, i tasti che si consumano, la vibrazione del terreno.
import { g, W, H, save, storeSave, rect, spr, sprFeet, sprBody, text, textC, wrap, fade, tondaS, clamp, rnd, pad, hit, hasFrame, superG } from './core.js';
import { multa26 } from './scatto_gag.js';
import { sfx, play, nota } from './audio.js';
import { app, go, trofeo } from './scenes.js';
import { Faccia, tasto, tastoW } from './quadri.js';
import { scivola } from './ambienti.js';

const libero9 = gm => !gm.talk && !gm.win && !gm.p.dead && !gm.taglio && !gm.finale && !gm.domanda && !gm.boss && gm.control;
const dico9 = (gm, w, n, s) => { gm.fac = new Faccia(w, n, s, 1); gm.facT = 240; };
const normale = gm => gm.i > 0 && gm.tappa && !gm.arena && !gm.sfida && !gm.def.viaggio && !gm.def.stanza && !gm.def.veloce;

// ---------- 61. la regola del minuto ----------
const LEGGI = [
  { n: 'VIETATO ANDARE A SINISTRA', d: 'NUOVA LEGGE: PER UN MINUTO NESSUNO VA A SINISTRA. NESSUNO!', male: (gm, R) => { const p = gm.p; R.k = pad.left && p.vx < -.4 ? (R.k || 0) + 1 : 0; return R.k > 16; }, mostri: e => { if (e.x < e.xl) { e.x = e.xl; return ['DIVIETO!', 'NON POSSO!', 'E ADESSO?', 'UFFA']; } } },
  { n: 'VIETATO STARE FERMI', d: 'NUOVA LEGGE: VIETATO STARE FERMI. ANCHE PER PENSARE. SOPRATTUTTO TU.', male: (gm, R) => { const p = gm.p; R.k = Math.abs(p.vx) < .3 && p.ground ? (R.k || 0) + 1 : 0; return R.k > 84; } },
  { n: 'SI SALTA OGNI 5 SECONDI', d: 'NUOVA LEGGE: UN SALTO OGNI CINQUE SECONDI. È GINNASTICA DI STATO.', male: (gm, R) => { R.k = gm.p.ground ? (R.k || 0) + 1 : 0; return R.k > 300; }, resta: R => Math.max(0, 5 - Math.floor((R.k || 0) / 60)), salta: true },
  { n: 'CHI COLPISCE CHIEDE SCUSA', d: 'NUOVA LEGGE: CHI PICCHIA CHIEDE SCUSA. SIAMO ALL\'INFERNO, NON DEI SELVAGGI.', male: () => false, scusa: true },
  { n: 'VIETATO FISSARE I MOSTRI', d: 'NUOVA LEGGE: NON SI FISSANO I MOSTRI. È MALEDUCAZIONE. VOLTATI!', male: (gm, R) => { const p = gm.p, e = gm.wd.ents.find(q => q.enemy && !q.gone && Math.abs(q.x + q.w / 2 - p.cx) < 66 && Math.abs(q.y - p.y) < 40 && Math.sign(q.x + q.w / 2 - p.cx) === p.face); R.k = e ? (R.k || 0) + 1 : 0; return R.k > 50; } },
];
const SCUSE = ['SCUSI!', 'PERDONI!', 'NIENTE DI PERSONALE!', 'MI DISPIACE!', 'OPS, PARDON!'], PREGO = ['SI FIGURI', 'NON È NULLA', 'CAPITA', 'AHIA. PREGO.'];
export function legge(gm, i) { const L = LEGGI[i]; gm.legge = { L, t: 3600, multe: 0, cd: 120, k: 0, v: gm.kills }; dico9(gm, 'virgilio', 0, L.d); sfx('campana'); gm.stat('leggi'); }
function passoLegge(gm) {
  const R = gm.legge; if (!R) { if (gm.minT === undefined) gm.minT = !save.nominuto && normale(gm) && gm.i >= 2 && !gm.ep9 && rnd() < .15 ? 500 + Math.floor(rnd(900)) : -1; if (gm.minT > 0 && --gm.minT === 0) { if (libero9(gm) && (gm.p.partner === 'virgilio' || gm.p.who === 'virgilio') && !(gm.ep && (gm.ep.filtro || gm.ep.lama))) legge(gm, Math.floor(rnd(LEGGI.length))); else gm.minT = 90; } return; }
  if (gm.boss || gm.win) { gm.legge = null; return; } if (gm.talk || gm.p.dead) return; R.t--; if (R.cd > 0) R.cd--;
  for (const e of gm.wd.ents) if (e.enemy && !e.gone) { if (R.L.mostri && e.xl !== undefined && !e.ghost) { const s = R.L.mostri(e); if (s && e.x > gm.wd.cam.x && e.x < gm.wd.cam.x + W && gm.t % 170 === (Math.floor(e.x0 || 0) % 170)) gm.pop(e.x + e.w / 2, e.y - 6, s[Math.floor(rnd(s.length))], 'c'); } e.xl = e.x; }
  if (R.L.scusa && gm.kills > R.v) { R.v = gm.kills; gm.pop(gm.p.cx, gm.p.y - 18, SCUSE[Math.floor(rnd(SCUSE.length))], 'w'); (gm.coda = gm.coda || []); gm.pregoT = 34; } if (gm.pregoT > 0 && --gm.pregoT === 0) gm.pop(gm.p.cx + gm.p.face * 34, gm.p.y - 4, PREGO[Math.floor(rnd(PREGO.length))], 'l');
  if (R.L.male(gm, R) && !R.cd) { R.cd = 110; R.k = 0; R.multe++; const pago = Math.min(1, save.florins | 0); save.florins -= pago; sfx('timbro'); gm.pop(gm.p.cx, gm.p.y - 16, pago ? 'MULTA! UN FIORINO' : 'MULTA! A CREDITO', 'r'); for (let i = 0; i < 5; i++) gm.wd.part(gm.p.cx, gm.p.y, rnd(2) - 1, -1 - rnd(1), 40, { c: 'w', s: 3, g: .06 }); if (R.multe === 5) dico9(gm, 'virgilio', 2, 'CINQUE MULTE. TI TOLGO I PUNTI DALLA TOGA.'); }
  if (R.t <= 0) { gm.legge = null; sfx(R.multe ? 'svanisce' : 'trofeo'); if (!R.multe) { save.florins = (save.florins | 0) + 10; gm.pop(gm.p.cx, gm.p.y - 18, 'PREMIO: 10 FIORINI', 'y'); trofeo('cittadino'); } dico9(gm, 'virgilio', R.multe ? 1 : 6, R.multe ? 'LEGGE ABROGATA. ' + R.multe + (R.multe === 1 ? ' MULTA' : ' MULTE') + ' E NESSUNA LEZIONE IMPARATA.' : 'CITTADINO MODELLO! DOMANI LA CAMBIO, COSÌ NON TI ABITUI.'); storeSave(); }
}
export function drawLegge(gm) {
  const R = gm.legge; if (!R || gm.talk || gm.win || gm.p.dead) return; const s = R.L.n, w = s.length * 8 + 44, x = Math.round(160 - w / 2), y = 19 - Math.max(0, R.t - 3585); tondaS(x - 1, y - 1, w + 2, 14, 4, '#000'); tondaS(x, y, w, 12, 3, R.cd > 80 && (gm.t >> 2) & 1 ? '#d82800' : '#f0e0b0'); rect(x + 4, y + 2, 8, 8, 'r'); rect(x + 5, y + 5, 6, 2, 'w'); text(s, x + 16, y + 2, 'k'); const n = R.L.resta ? R.L.resta(R) : Math.ceil(R.t / 60); text(String(n).padStart(2, ' '), x + w - 20, y + 2, n < 4 && (gm.t >> 3) & 1 ? 'r' : 'b');
}
export const salto9 = (gm, e) => gm.legge && gm.legge.L.salta && e.enemy && !e.gone ? Math.abs(Math.sin(gm.t * .08 + (e.x0 || 0) * .1)) * 9 : 0;

// ---------- 65. Dante fa il figo: tre nemici di fila, posa. Una volta su quattro inciampa ----------
const VANTI = ['CHI È IL POETA? EH? CHI È?', 'IL NASO NON MENTE: SONO IO.', 'AUTOGRAFI DOPO. ANZI, ADESSO.', 'BEATRICE, HAI VISTO? …BEATRICE?'], SFOTTO = ['MOLTO ELEGANTE. IL PAVIMENTO RINGRAZIA.', 'QUATTRO SECONDI DI GLORIA. RECORD.', 'NON HO VISTO NIENTE. HO VISTO TUTTO.'];
function passoFigo(gm) {
  const p = gm.p; if (save.nofigo) return; if (gm.combo === 3 && gm.comboK !== gm.kills) { gm.comboK = gm.kills; if (p.who === 'dante') gm.figoA = 130; }
  if (p.figo) { const F = p.figo; F.t++; if (F.male) { if (F.t < 18) p.vx = p.face * 1.1; else p.vx *= .8; if (F.t === 18) { sfx('tonfo'); gm.wd.shake = 7; gm.pop(p.cx, p.y - 6, 'PATAPUM!', 'o'); gm.wd.part(p.cx, p.feet, -.6, -.2, 18, { f: 'fumo' }); gm.wd.part(p.cx, p.feet, .6, -.2, 18, { f: 'fumo' }); } if (F.t === 34 && p.partner) dico9(gm, p.partner, 1, SFOTTO[Math.floor(rnd(SFOTTO.length))]); if (F.t > 62) p.figo = null; } else { if (F.t % 12 === 4) gm.wd.part(p.cx + rnd(30) - 15, p.y + rnd(26), 0, -.4, 22, { c: F.t & 8 ? 'y' : 'w', s: 2 }); if (F.t > 74) p.figo = null; } if (F.t > 6 && (pad.left || pad.right || hit.a || hit.b || p.hurtT > 0 || !p.ground) && !(F.male && F.t < 44)) p.figo = null; return; }
  if (gm.figoA > 0) { gm.figoA--; if (p.who === 'dante' && p.ground && libero9(gm) && !gm.legge && p.hurtT <= 0 && !p.low && !p.px9 && !gm.wd.ents.some(e => e.enemy && !e.gone && Math.abs(e.x - p.x) < 74 && Math.abs(e.y - p.y) < 50)) { gm.figoA = 0; const male = rnd() < .25; p.figo = { t: 0, male, f: ['vittoria', 'balla0', 'lancia'][Math.floor(rnd(3))] }; sfx(male ? 'scatto2' : 'riff'); if (!male) dico9(gm, 'dante', 6, VANTI[Math.floor(rnd(VANTI.length))]); else { gm.stat('inciampi'); trofeo('figo'); } } }
}
export const posaFigo = p => { const F = p.figo; if (!F || p.who !== 'dante') return null; return 'dante/' + (F.male ? F.t < 8 ? F.f : F.t < 18 ? 'cade' : F.t < 48 ? 'svenuto' : 'abbassa' : F.f); };

// ---------- 64. ufficio reclami ----------
const RECLAMI = [['I NEMICI NON SI SPOSTANO', 'GENTILE UTENTE, I NEMICI SI SPOSTANO IL SECONDO GIOVEDÌ DEL MESE. OGGI NON È GIOVEDÌ.'], ['IL PAVIMENTO È TROPPO DURO', 'ABBIAMO ASSAGGIATO IL PAVIMENTO. CI RISULTA AL DENTE.'], ['È COLPA DEL TELEFONO', 'IL SUO TELEFONO HA GIÀ SPORTO RECLAMO CONTRO DI LEI. HA VINTO LUI.'], ['VOGLIO UN ALTRO NASO', 'IL NASO NON È SOSTITUIBILE. È UN MURO PORTANTE.'], ['VIRGILIO MI GUARDA MALE', 'VERIFICATO: VIRGILIO GUARDA MALE TUTTI. IL SERVIZIO È REGOLARE.'], ['VOGLIO PARLARE COL DIRETTORE', 'IL DIRETTORE È LEI. SE N\'ERA DIMENTICATO. ARRIVEDERCI.'], ['LA MUSICA MI SEGUE OVUNQUE', 'È ORCHESTRA. SI È AFFEZIONATA. NON LE DIA DA MANGIARE.'], ['IL LIVELLO È IN DISCESA', 'ABBIAMO MISURATO: È IN DISCESA SOLO QUANDO CADE LEI.']];
export class Reclamo {
  constructor(back) { this.back = back; this.cinema = false; this.t = 0; this.i = 0; this.st = 'modulo'; this.k = 0; app.ui = 'menu'; play('mappa'); sfx('pagina'); const n = save.stat.reclami | 0; this.L = [0, 1, 2].map(i => RECLAMI[(n * 3 + i) % RECLAMI.length]); this.num = 743 + n * 12; save.stat.reclami = n + 1; storeSave(); }
  get tasti() { return { a: this.st === 'modulo' ? 'FIRMA' : 'AVANTI', b: 'ESCI' }; }
  tap(x, y) { if (this.st === 'modulo' && y > 72 && y < 130) { this.i = clamp(Math.floor((y - 74) / 18), 0, 2); return true; } return true; }
  step() { this.t++; this.k++; if (this.st === 'modulo') { if (hit.down) { this.i = (this.i + 1) % 3; sfx('menu'); } if (hit.up) { this.i = (this.i + 2) % 3; sfx('menu'); } if (hit.a && this.t > 12) { this.st = 'timbro'; this.k = 0; sfx('spray'); } } else if (this.st === 'timbro') { if (this.k === 34) { sfx('timbro'); } if (this.k > 70) { this.st = 'risposta'; this.k = 0; sfx('foglio'); trofeo('reclamo'); } } else if (this.k > 20 && (hit.a || hit.start)) { sfx('ok'); go(this.back, 'pagina'); } if (hit.b) { sfx('menu'); go(this.back, 'pagina'); } }
  draw() {
    rect(0, 0, W, H, '#30384c'); for (let i = 0; i < 24; i++) rect((i * 71) % W, 0, 1, H, '#2a3144'); rect(0, 150, W, 30, '#5c3a1c'); rect(0, 149, W, 2, '#8c5c30'); sprBody('nemici/bibliotecaria0', 288, 151); const e = Math.max(0, 14 - this.t) * 8, x = 14, y = 8 + e; rect(x + 2, y + 2, 250, 148, 'rgba(0,0,0,.4)'); rect(x, y, 250, 148, 'e'); rect(x, y, 250, 16, 'R'); text('UFFICIO RECLAMI DELL\'INFERNO', x + 8, y + 4, 'w'); text('MODULO N. ' + this.num, x + 8, y + 22, 'b'); rect(x + 8, y + 33, 234, 1, 'b');
    if (this.st !== 'risposta') { text('SVENIMENTI: TRE. MOTIVO:', x + 8, y + 40, 'k'); text('(UNA SOLA CROCETTA, PREGO)', x + 8, y + 51, 'l'); this.L.forEach(([s], i) => { const Y = y + 66 + i * 18, su = this.i === i; if (su) rect(x + 4, Y - 3, 242, 15, '#f8d838'); rect(x + 8, Y, 9, 9, 'k'); rect(x + 9, Y + 1, 7, 7, 'w'); if (su) text('*', x + 9, Y + 1, 'r'); text(s.slice(0, 28), x + 22, Y + 1, 'k'); }); text('FIRMA:', x + 8, y + 130, 'k'); rect(x + 60, y + 138, 120, 1, 'k'); if (this.st === 'timbro') { const n = Math.min(1, this.k / 24); g.save(); g.beginPath(); g.rect(x + 60, y + 118, 110 * n, 24); g.clip(); g.strokeStyle = '#1838a8'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x + 64, y + 134); for (let i = 0; i < 30; i++) g.lineTo(x + 64 + i * 3.4, y + 130 + Math.sin(i * 1.3) * (6 - i * .14)); g.stroke(); g.restore(); if (this.k > 32) { const z = Math.max(1, 3 - (this.k - 32) * .35); g.save(); g.translate(x + 176, y + 92); g.rotate(-.24); g.scale(z, z); g.globalAlpha = .85; g.strokeStyle = '#c01818'; g.lineWidth = 2.4; g.strokeRect(-46, -13, 92, 26); textC('RESPINTO', -4, 'r', null, 0); g.restore(); } } }
    else { text('RISPOSTA UFFICIALE:', x + 8, y + 40, 'k'); const s = this.L[this.i][1]; let n = Math.floor(this.k * 1.2); wrap(s, 28).forEach((q, i) => { if (n > 0) text(q.slice(0, n), x + 10, y + 56 + i * 11, 'n'); n -= q.length; }); text('DISTINTI SALUTI', x + 118, y + 120, 'b'); text('NESSUNO', x + 176, y + 132, 'b'); }
    { const w = tastoW('a'); rect(0, 160, W, 20, 'k'); tasto('a', 8, 163); text(this.st === 'modulo' ? 'FIRMA' : 'AVANTI', 12 + w, 166, 'y'); if (this.st === 'modulo') { const z = tastoW('su') + tastoW('giu'); tasto('su', 92, 163); tasto('giu', 93 + tastoW('su'), 163); text('SCEGLI', 98 + z, 166, 'w'); } }
  }
}
const pausa9 = (gm, C) => { const torna = () => { app.ui = 'gioco'; gm.sospeso = false; play(''); play(gm.def.music); return gm; }; gm.sospeso = true; go(() => new C(torna), 'pagina'); };

// ---------- 62. lo scontrino dei danni ----------
const VARIE9 = [['STATUA SPETTINATA', 12], ['MURO PRESO DI NASO', 4], ['ENDECASILLABO ROTTO', 11], ['VASO, GIÀ ROTTO', 6], ['GATTO SVEGLIATO', 9], ['ERBA CALPESTATA', 2], ['SILENZIO INTERROTTO', 5], ['ECO CONSUMATA', 3]];
export class Scontrino {
  constructor(r, poi) { this.poi = poi; this.t = 0; app.ui = 'menu'; const n = save.stat.scontrini = (save.stat.scontrini | 0) + 1, L = []; if (r.nemici) L.push(['MOSTRI AMMACCATI ' + r.nemici, r.nemici * 2]); L.push(VARIE9[(n * 3) % 8], VARIE9[(n * 5 + 1) % 8]); if (r.colpi) L.push(['CEROTTI ' + r.colpi, r.colpi * 3]); if (r.svenuti) L.push(['TERRA BACIATA', r.svenuti * 7]); L.push(...multa26(r.multe26 | 0)); L.push(['DIGNITÀ (USATA)', 0]); this.L = L; this.tot = L.reduce((a, q) => a + q[1], 0); this.pago = Math.min(1 + (n % 3), save.florins | 0); this.sconto = this.tot - this.pago; save.florins = (save.florins | 0) - this.pago; this.n = n; trofeo('scontrino'); storeSave(); play('fumetto'); }
  get tasti() { return { a: 'PAGA' }; }
  tap() { return true; }
  step() { this.t++; if (this.t < 100 && this.t % 11 === 5 && this.t / 11 < this.L.length + 2) sfx('plin'); if (this.t === 104) sfx('timbro'); if (this.t > 26 && (hit.a || hit.start || hit.b)) { if (this.t < 110) this.t = 110; else { sfx('fiorino'); go(this.poi, 'strappo'); } } }
  draw() {
    rect(0, 0, W, H, '#402010'); for (let y = 0; y < H; y += 20) { rect(0, y, W, 1, '#2c1408'); for (let x = (y / 20 & 1) * 40; x < W; x += 80) rect(x, y, 1, 20, '#2c1408'); } const h = 158, y = Math.min(6, -h + this.t * 7), x = 26; rect(x + 3, y + 3, 196, h, 'rgba(0,0,0,.45)'); rect(x, y, 196, h, 'w'); for (let i = 0; i < 196; i += 8) { rect(x + i, y + h, 4, 3, 'w'); } textC('INFERNO S.P.A.', y + 7, 'k', null, x + 98); textC('SCONTRINO DEI DANNI', y + 18, 'R', null, x + 98); textC('N. ' + this.n, y + 29, 'l', null, x + 98); rect(x + 8, y + 40, 180, 1, 'l');
    const riga = (s, v, Y, c = 'k') => { text(s, x + 8, Y, c); const q = String(v); text(q, x + 188 - q.length * 8, Y, c); }; this.L.forEach(([s, v], i) => { if (this.t > 11 * (i + 1)) riga(s.slice(0, 19), v || '0', y + 46 + i * 11); }); const Y = y + 48 + this.L.length * 11; if (this.t > 11 * (this.L.length + 1)) { rect(x + 8, Y, 180, 1, 'l'); riga('TOTALE', this.tot, Y + 5); riga('SCONTO FEDELTÀ', '-' + this.sconto, Y + 16, 'G'); } if (this.t > 104) { rect(x + 6, Y + 28, 184, 14, 'y'); riga('DA PAGARE', this.pago + (this.pago === 1 ? ' FIORINO' : ' FIORINI'), Y + 31, 'k'); }
    const w = this.t > 104 ? 'svenuto' : 'boh'; sprBody(this.t > 104 && this.tot > 60 ? 'dante/svenuto' : 'dante/orecchie', 268, 146); sprBody('virgilio/fermo0', 298, 146, false); rect(222, 145, 98, 3, '#2c1408'); if (this.t > 60) { tondaS(226, 40, 90, 46, 5, '#000'); tondaS(227, 41, 88, 44, 4, '#fff'); wrap(this.t > 104 ? 'E MI È ANDATA BENE.' : 'IO NON HO ROTTO NIENTE!', 10).forEach((s, i) => text(s, 231, 46 + i * 11, 'k')); } { const q = tastoW('a'); rect(0, 166, W, 14, 'k'); tasto('a', 236, 167); text('PAGA', 240 + q, 169, 'y'); }
  }
}
// ---------- 63. la bolletta della lanterna: capita, ma di rado ----------
export class Bolletta {
  constructor(poi) { this.poi = poi; this.t = 0; this.i = 0; app.ui = 'menu'; this.ore = Math.floor((save.stat.lume | 0) / 3600) + 1; this.costo = 7; play('mappa'); sfx('plin'); this.r = ''; }
  get tasti() { return { a: 'SCEGLI' }; }
  tap(x, y) { if (y > 128 && !this.r) this.i = x < W / 2 ? 0 : 1; return true; }
  step() { this.t++; if (this.r) { if (this.t > 30 && (hit.a || hit.start)) go(this.poi, 'pagina'); return; } if (hit.left || hit.right) { this.i ^= 1; sfx('menu'); } if (hit.a && this.t > 24) { this.t = 0; save.stat.lume = 0; if (!this.i && (save.florins | 0) >= this.costo) { save.florins -= this.costo; save.fiamma = 0; this.r = 'GRAZIE. LA SUA FIAMMA RESTA ACCESA. LA PROSSIMA BOLLETTA ARRIVERÀ QUANDO MENO SE L\'ASPETTA.'; sfx('fiorino'); trofeo('bolletta'); } else { save.fiamma = 2; this.r = this.i ? 'ABBIAMO PRESO NOTA. PER DUE LIVELLI LA LANTERNA FARÀ I CAPRICCI. CORDIALMENTE, IL BUIO.' : 'NON HA ABBASTANZA FIORINI. LE ABBASSIAMO LA FIAMMA CON SINCERO AFFETTO.'; sfx('svanisce'); } storeSave(); } }
  draw() {
    rect(0, 0, W, H, '#101828'); for (let i = 0; i < 30; i++) rect((i * 47) % W, (i * 31) % 90, 1, 1, '#384868'); rect(0, 150, W, 30, '#202c18'); const x = 20, y = 8; rect(x + 3, y + 3, 206, 116, 'rgba(0,0,0,.5)'); rect(x, y, 206, 116, 'w'); rect(x, y, 206, 18, '#e48418'); text('INFERNO LUCE E GAS', x + 8, y + 5, 'k'); spr('icone/lanterna', x + 184, y + 1);
    if (!this.r) { text('INTESTATO A: VIRGILIO', x + 8, y + 26, 'k'); text('LANTERNA ACCESA:', x + 8, y + 40, 'b'); text(this.ore + (this.ore === 1 ? ' MINUTO' : ' MINUTI'), x + 8, y + 50, 'R'); text('LETTURA CONTATORE: NO', x + 8, y + 64, 'l'); text('TASSA SUL BUIO: SÌ', x + 8, y + 75, 'l'); rect(x + 6, y + 90, 194, 16, 'y'); text('TOTALE: ' + this.costo + ' FIORINI', x + 12, y + 94, 'k'); ['PAGO', 'FACCIO FINTA DI NIENTE'].forEach((s, i) => { const X = i ? 104 : 20, w = i ? 196 : 72; rect(X, 130, w, 18, 'k'); rect(X + 1, 131, w - 2, 16, this.i === i ? 'y' : 'd'); text(s, X + 10, 135, this.i === i ? 'k' : 'w'); }); } else wrap(this.r, 24).forEach((s, i) => { if (this.t > i * 6) text(s, x + 8, y + 28 + i * 11, 'k'); });
    sprBody('virgilio/' + (this.r ? 'boh' : 'fermo0'), 262, 122); { const q = tastoW('a'); rect(0, 164, W, 16, 'k'); tasto('a', 8, 165); text(this.r ? 'AVANTI' : 'SCEGLI', 12 + q, 168, 'y'); }
  }
}
// Fine livello: qualche volta, prima del giornale, arriva la carta da pagare.
export function carte9(gm, r, giornale) {
  const n = save.stat.finiti9 = (save.stat.finiti9 | 0) + 1; let f = giornale; if (!save.noscontrino && n % 2 === 1 && r.i !== 0) f = (k => () => new Scontrino(r, k))(f); if (!save.nobolletta && (save.stat.lume | 0) > 3600 && rnd() < .4) f = (k => () => new Bolletta(k))(f); else if (save.fiamma > 0) save.fiamma--; return f;
}

// ---------- 78. i tasti si consumano ----------
const SOGLIE9 = [30, 110, 280, 600, 1200, 2600];
export const usuraDi = k => { if (!save.consumo) return 0; const n = (save.usura || {})[k] | 0; let l = 0; while (l < SOGLIE9.length && n >= SOGLIE9[l]) l++; return l; };
export function premeTasto(k) { if (!save.consumo) return; const U = save.usura = save.usura || {}; U[k] = (U[k] | 0) + 1; }
export function drawUsura(q, k, X, y, R, forma) {
  const l = usuraDi(k); if (!l) return; q.save(); forma(q, X, y, R); q.clip(); const G = q.createRadialGradient(X - 1, y + 1, 1, X - 1, y + 1, R * (.5 + l * .07)); G.addColorStop(0, `rgba(255,255,255,${.1 + l * .055})`); G.addColorStop(.7, `rgba(255,250,235,${.04 + l * .035})`); G.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = G; q.fillRect(X - R, y - R, R * 2, R * 2); const s0 = k.charCodeAt(0), h = i => { const v = Math.sin(s0 * 12.9 + i * 78.2) * 43758.5; return v - Math.floor(v); }; q.lineCap = 'round';
  for (let i = 0; i < l * 5; i++) { const a = h(i) * 6.28, r0 = R * (.2 + h(i + 50) * .65), x0 = X + Math.cos(a) * r0, y0 = y + Math.sin(a) * r0, b = h(i + 90) * 6.28, n = 1.5 + h(i + 20) * (2 + l * .8), x1 = x0 + Math.cos(b) * n, y1 = y0 + Math.sin(b) * n; q.lineWidth = .3 + h(i + 7) * .4; q.strokeStyle = 'rgba(0,0,0,.38)'; q.beginPath(); q.moveTo(x0, y0 + .4); q.lineTo(x1, y1 + .4); q.stroke(); q.strokeStyle = 'rgba(255,255,255,.62)'; q.beginPath(); q.moveTo(x0, y0); q.lineTo(x1, y1); q.stroke(); }
  if (l > 3) for (let i = 0; i < (l - 3) * 3; i++) { const a = h(i + 200) * 6.28; q.fillStyle = 'rgba(40,20,10,.55)'; q.beginPath(); q.ellipse(X + Math.cos(a) * R * .96, y + Math.sin(a) * R * .96, 1.2 + h(i + 210) * 1.6, .8 + h(i + 220), a, 0, 7); q.fill(); } q.restore();
}
// ---------- 79. il terreno si sente nelle mani ----------
function passoTerra(gm) {
  if (!save.vib || save.novibterra || !app.buzz || gm.p.dead || gm.win || gm.talk) return; const p = gm.p, wd = gm.wd, v = Math.abs(p.vx); let k = '';
  if (gm.def.viaggio === 'binari') k = p.ground ? 'binari' : ''; else if (v > .5 && scivola(p, gm)) k = 'ghiaccio'; else if (p.ground && v > .4 && (wd.at(Math.floor(p.cx / 16), Math.floor((p.feet - 3) / 16)) === 'w' || /stige|avarizia|fogne/.test(gm.def.biome || '') && gm.def.fango)) k = 'fango'; else if (Math.abs(wd.vento) > .12) k = 'vento'; if (!k) { gm.vibT = 0; return; }
  const T = { binari: [30, [5, 60, 5]], ghiaccio: [34, [3, 24, 3, 24, 3]], fango: [24, [16]], vento: [46, [4, 18, 7, 18, 10, 18, 7, 18, 4]] }[k]; if ((gm.vibT = (gm.vibT || 0) + 1) % T[0] === 1) { app.buzz(T[1]); gm.vibK = k; }
}
export function passoRisate(gm) {
  const p = gm.p; passoLegge(gm); passoFigo(gm); passoTerra(gm); if (p.who === 'virgilio' && gm.wd.darkA > .3 && !p.dead) { save.stat.lume = (save.stat.lume | 0) + 1; } if (save.fiamma > 0 && gm.wd.darkA > .3 && gm.t % 240 < 26 && (gm.t >> 2) & 1) gm.wd.darkA = Math.min(1, gm.wd.darkA + .12);
  if (!save.noreclami && gm.svenuto >= 3 && !gm.reclamo && libero9(gm) && p.ground && gm.t > 60 && (gm.aspR = (gm.aspR || 0) + 1) > 50 && !gm.arena) { gm.reclamo = 1; pausa9(gm, Reclamo); }
}
