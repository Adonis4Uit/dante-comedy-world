// Scatto e super velocità (0.1.26). Due colpetti nella stessa direzione (o il tasto N, o RB: la F è dello schermo intero): si scatta. Se si tiene premuto, e c'è fiato, si corre a super velocità.
// Virgilio è pigro: prima protesta, poi corre impettito, meno degli altri, e alla fine ha il fiatone.
import { g, pad, hit, save, rect, text, rnd, sprBody, storeSave } from './core.js';
import { sfx } from './audio.js';
import { VOCI, TROFEI } from './voci.js';
import { suMisura } from './eroe.js';
import { muro26, taxi26 } from './scatto_gag.js';
import { spruzzi26, iniziaFrenata26, passoFrenata26, solchi26 } from './scatto_fx.js';

// v = velocità dello scatto, d = quanto dura, corsa = super velocità, fiato = quanti passi regge, aspetta = protesta prima di partire
export const SC26 = { dante: { v: 4.3, d: 12, corsa: 3.0, fiato: 300, aspetta: 0 }, bea: { v: 4.9, d: 13, corsa: 3.5, fiato: 340, aspetta: 0 }, virgilio: { v: 3.8, d: 12, corsa: 2.65, fiato: 210, aspetta: 26 } };
const FINESTRA = 12, CORTO = 9;
const libero26 = p => !(p.dead || p.low || p.angel > 0 || p.volo || p.scala || p.acqua || p.gancio || p.aereo > 0 || p.martello || p.hurtT > 0 || p.bollo > 0 || p.charge > 4 || p.gallina > 0 || p.lite > 0 || p.piantato > 0 || p.trans || p.auto);
const dillo26 = (p, gm, k) => { const L = { dante: { via: ['PERMESSOOO!', 'DI CORSA!', 'NON FRENO!'], no: ['HO… IL FIATONE…'] }, bea: { via: ['PIÙ VELOCE!', 'ARRIVO!', 'LEVATEVI!'], no: ['UN ATTIMO…'] }, virgilio: { via: ['VA BENE. CORRO.', 'NESSUNO MI GUARDI.', 'IO. CHE CORRO.'], prima: ['CORRERE? IO?', 'ANCHE QUESTA…', 'IN TOGA?!'], no: ['HO MILLETRECENTO ANNI…'] } }[p.who][k]; if (L) gm.pop(p.cx, p.y - 16, L[Math.floor(rnd(L.length))], { dante: 'o', bea: 'p', virgilio: 'c' }[p.who]); };

// Si chiama a ogni passo, dopo aver letto la direzione: dà la velocità massima di adesso.
export function scatto26(p, gm, dir, m, free) {
  const S = SC26[p.who]; if (p.fiato26 === undefined) p.fiato26 = 1; if (p.ripo26 > 0) p.ripo26--; if (p.affanno26 > 0) { p.affanno26--; m *= .55; if (p.affanno26 % 22 === 0) gm.wd.part(p.cx + p.face * 7, p.y + 9, p.face * .5, -.3, 24, { f: 'fumo' }); }
  if (save.noscatto || !free) { p.sca26 = 0; p.corre26 = 0; return m; }
  // Due colpetti: il primo deve essere corto, il secondo arrivare subito. Chi si aggiusta di un passo non parte per sbaglio.
  let parte = 0; p.t26 = (p.t26 | 0) + 1; for (const [k, d] of [['left', -1], ['right', 1]]) { if (hit[k]) { if (p.tap26 === d && p.t26 - p.tp26 <= FINESTRA && p.corto26) parte = d; p.tap26 = d; p.tp26 = p.t26; p.corto26 = false; } else if (!pad[k] && p.tap26 === d && !p.corto26 && p.t26 - p.tp26 <= CORTO) p.corto26 = true; }
  if (hit.scatto) parte = dir || p.face; if (parte && libero26(p) && !(p.ripo26 > 0) && !(p.sca26 > 0) && !(p.affanno26 > 0) && (p.ground || !p.usato26)) {
    p.sca26 = S.d; p.scaD26 = parte; p.face = parte; p.ripo26 = 24; p.idle = 0; if (!p.ground) p.usato26 = true; p.corre26 = 0; p.prova26 = 0; sfx('scatto26'); gm.wd.part(p.cx - parte * 6, p.feet, -parte * .8, -.2, 16, { f: 'fumo' }); gm.stat('scatti'); gm.comment('scatto');
  }
  if (p.ground) p.usato26 = false; const tiene = dir && dir === p.scaD26 && (pad.scatto || pad.left || pad.right);
  if (p.sca26 > 0) { if (!libero26(p)) { p.sca26 = 0; return m; } p.sca26--; p.vx = p.scaD26 * S.v; if (p.vy > -1) p.vy = Math.min(p.vy, .1); ombra26(p, gm, 1); if (!p.sca26) { p.vx = p.scaD26 * m * 1.1; if (tiene && p.fiato26 > .25) { p.corre26 = 1; p.prova26 = S.aspetta; if (S.aspetta && (gm.ntaxi26 = (gm.ntaxi26 | 0) + 1) > 1 && rnd() < .12) { p.corre26 = 0; p.prova26 = 0; taxi26(p, gm); } else if (S.aspetta) dillo26(p, gm, 'prima'); else parteCorsa(p, gm); } } return Math.max(m, S.v); }
  if (p.taxi26 > 0) { p.taxi26--; p.fiato26 = 1; if (!p.taxi26 || p.hitX || p.low) { p.taxi26 = 0; gm.pop(p.cx, p.y - 16, 'QUANT\'È? TROPPO.', 'c'); sfx('fiorino'); } else { p.vx = p.scaD26 * 3.3; p.face = p.scaD26; travolge(p, gm, p.scaD26); if (p.taxi26 % 4 === 0 && p.ground) gm.wd.part(p.cx - p.face * 20, p.feet, -p.face, -.3, 16, { f: 'fumo' }); return 3.3; } }
  if (p.fren26) { const v = passoFrenata26(p, gm); if (p.fren26 && p.fren26.tipo === 'sviene' && p.fren26.t < 50) travolge(p, gm, p.fren26.d); if (v !== null) return v; }
  if (p.corre26) {
    if (!tiene && p.corre26 > 40 && p.ground && !p.hitX && libero26(p) && p.fiato26 > 0) { iniziaFrenata26(p, gm); p.corre26 = 0; return S.corsa; }
    if (p.hitX && p.corre26 > 12 && !(p.prova26 > 0)) { muro26(p, gm, p.scaD26); return m; }
    if (p.fiato26 <= 0 && p.who === 'dante' && p.ground && tiene && libero26(p)) { p.corre26 = 0; p.affanno26 = 40; sfx('svanisce'); gm.comment('sviene26', 1); p.fren26 = { t: 0, tipo: 'sviene', d: p.face, v: Math.abs(p.vx) }; return S.corsa; }
    if (!tiene || !libero26(p) || p.hitX || p.fiato26 <= 0) { const finito = p.fiato26 <= 0; p.corre26 = 0; if (finito) { p.fiato26 = 0; p.affanno26 = p.who === 'virgilio' ? 110 : 56; dillo26(p, gm, 'no'); sfx('svanisce'); } return m; }
    if (p.prova26 > 0) { p.prova26--; if (!p.prova26) parteCorsa(p, gm); return m * .5; }
    p.corre26++; p.fiato26 = Math.max(0, p.fiato26 - 1 / S.fiato); p.idle = 0; if (Math.abs(p.vx) < S.corsa) p.vx += dir * .16; if (p.corre26 % 3 === 0) ombra26(p, gm, 0); spruzzi26(p, gm, p.corre26); travolge(p, gm, dir);
    if (p.corre26 % 60 === 0) { const n = save.stat.corsa26 = (save.stat.corsa26 | 0) + 1; if (n === 60) gm.trofeo('razzo26'); } return S.corsa;
  }
  if (p.ground && p.fiato26 < 1) p.fiato26 = Math.min(1, p.fiato26 + (p.affanno26 > 0 ? .0006 : .0032)); return m;
}
function parteCorsa(p, gm) { sfx('corsa26'); dillo26(p, gm, 'via'); gm.comment('corsa'); gm.wd.shake = Math.max(gm.wd.shake, 4); for (let i = 0; i < 6; i++) gm.wd.part(p.cx - p.face * 8, p.feet - 2, -p.face * (1 + rnd(1.6)), -rnd(1.1), 22, { f: 'fumo' }); if (!save.lette) save.lette = {}; if (!save.lette.corsa26) { save.lette.corsa26 = 1; storeSave(); } }
// Chi sta davanti vola via. I boss no: quelli fanno male lo stesso.
function travolge(p, gm, dir) { for (const e of gm.wd.ents) { if (!e.enemy || e.gone || e.boss || e.morto || e.innocuo || (e.ult26 | 0) > gm.t) continue; if (p.x + p.w + 5 > e.x && p.x - 5 < e.x + e.w && p.y + p.h > e.y && p.y < e.y + e.h) { e.ult26 = gm.t + 26; if (e.dolce || !e.hurt) continue; e.hurt(1, dir, gm, 'corsa'); gm.wd.burst(e.x + e.w / 2, e.y + e.h / 2, 5); gm.wd.shake = Math.max(gm.wd.shake, 5); p.fiato26 = Math.min(1, p.fiato26 + .05); } } }
// Mentre scatta passa attraverso, mentre corre travolge: in tutti e due i casi non si fa male (spine a parte).
export const intoccabile26 = (p, spina) => !spina && (p.sca26 > 0 || !!p.fren26 || p.taxi26 > 0 || p.corre26 > 1 && !(p.prova26 > 0));

// ---------- si vede ----------
function ombra26(p, gm, forte) { const L = gm.ombre26 || (gm.ombre26 = []); L.push({ f: p.frame(), x: p.cx, y: p.feet + 1, d: p.face < 0, t: forte ? 13 : 9, k: forte ? .5 : .32 }); if (L.length > 9) L.shift(); }
export function dietro26(gm, cx, cy) { solchi26(gm, cx, cy); const L = gm.ombre26; if (!L || !L.length) return; const a0 = g.globalAlpha; for (const o of L) { o.t--; if (o.t <= 0) continue; g.globalAlpha = o.k * Math.min(1, o.t / 9); sprBody(o.f, o.x - cx, o.y - cy, o.d); } g.globalAlpha = a0; gm.ombre26 = L.filter(o => o.t > 0); }
// Quanto si piega in avanti: di più nello scatto. Virgilio resta dritto come una colonna.
export const inclina26 = p => p.dead ? 0 : p.sca26 > 0 ? (p.who === 'virgilio' ? .1 : .3) * p.scaD26 : p.corre26 > 1 && !(p.prova26 > 0) ? (p.who === 'virgilio' ? -.07 : .2) * p.face : 0;
// Dante a super velocità corre con le braccia per aria: sotto le gambe della corsa, sopra il busto di quando casca (gli stessi disegni, in tutte e tre le grafiche).
export function urla26(p, f, X, Y, flip) {
  if (p.who !== 'dante' || !(p.corre26 > 16) || !p.ground || !/corsa/.test(f) || suMisura('dante')) return false; const d = flip ? -1 : 1, su = (p.anim >> 2) & 1, v = (p.anim >> 1) & 1 ? .5 : -.5, pezzo = (y0, y1, n, x) => { g.save(); g.beginPath(); g.rect(X - 40, y0, 80, y1 - y0); g.clip(); sprBody(n, x, Y - (y0 < Y - 20 ? su : 0), flip); g.restore(); };
  pezzo(Y - 12, Y + 3, f, X); pezzo(Y - 48, Y - 12, 'dante/cade', X + v + d * 2); if (p.corre26 % 46 < 26) { const t = p.corre26 % 46; text('A', X + d * (12 + t * .5), Y - 36 - t * .3, 'w', 'k'); text('A', X + d * (18 + t * .6), Y - 41 - t * .35, 'o', 'k'); } return true;
}
export function fiato26(p, X, Y) {
  const f = p.fiato26; if (f === undefined || f >= 1 || p.dead) return; const w = 22, c = f < .25 ? ((p.anim >> 2) & 1 ? 'r' : 'o') : p.who === 'bea' ? 'p' : p.who === 'dante' ? 'o' : 'c'; rect(X - w / 2 - 1, Y + 3, w + 2, 4, 'k'); rect(X - w / 2, Y + 4, Math.max(0, w * f), 2, c); if (p.affanno26 > 0 && (p.anim >> 3) & 1) text('PUFF', X + 9, Y - 40, 'w', 'k');
}

Object.assign(VOCI.dante, { splat26: [[5, 'IL MURO. ERA LÌ DA PRIMA, DICONO.'], [4, 'HO LA FACCIA PIÙ LARGA DEL NASO.']], sviene26: [[6, 'ZZZ… SONO ARRIVATO?… ZZZ…']], frena26: [[5, 'I FRENI! DOVE SONO I FRENI?!'], [7, 'MI SONO FERMATO. I PIEDI UN PO\' DOPO.']], naso26: [[5, 'AHIA. FRENATA D\'EMERGENZA.'], [3, 'IL NASO HA TOCCATO PRIMA. COME SEMPRE.'], [7, 'QUI SOTTO È BUIO.']], scatto: [[1, 'HO IMPARATO A SCATTARE. DA CHI SCAPPA SEMPRE, DICONO.'], [7, 'ERA UNO SCATTO. SEMBRAVA UNO SPAVENTO.']], corsa: [[5, 'NON SO FRENARE! NON SO FRENAAARE!'], [1, 'IL NASO ARRIVA PRIMA. POI ARRIVO IO.'], [7, 'SE SVENGO ADESSO, ARRIVO LO STESSO!']] });
Object.assign(VOCI.bea, { splat26: [[3, 'CHI HA MESSO UN MURO SUL PALCO?'], [2, 'IL TRUCCO. ERA APPENA FATTO.']], frena26: [[1, 'FRENATA DI AURA. NON PROVATECI A CASA.'], [5, 'L\'AUREOLA ARRIVA DOPO. È IN TOURNÉE.']], scatto: [[1, 'TROPPO LENTI. TUTTI.'], [5, 'SI CHIAMA ENTRATA DI SCENA.']], corsa: [[5, 'QUESTA È VELOCITÀ DA METALLO!'], [1, 'IN PARADISO ERA VIETATO CORRERE. APPUNTO.'], [2, 'L\'AUREOLA STIA DIETRO, SE RIESCE.']] });
Object.assign(VOCI.virgilio, { splat26: [[2, 'UN MURO. ALMENO LUI STA FERMO.'], [4, 'DEVO AGGIORNARE LA PIANTINA.']], taxi26: [[0, 'IO NON CORRO. IO PRENOTO.'], [1, 'ALLE PORTE DI DITE, GRAZIE. E SENZA PARLARE.']], frena26: [[2, 'IO NON FRENO. IO SMETTO.'], [0, 'L\'INERZIA. NE HA SCRITTO LUCREZIO.'], [6, 'MI FERMERÒ. È UNA PROMESSA.']], scatto: [[2, 'UN PASSO SVELTO. NON ESAGERIAMO.'], [6, 'IL REGOLAMENTO PARLAVA DI PASSEGGIATA.']], corsa: [[2, 'IO CORRO. SCRIVETELO. È LA PRIMA VOLTA DAL 19 AVANTI CRISTO.'], [6, 'LA TOGA NON È OMOLOGATA PER QUESTO.'], [4, 'SE MI VEDE OMERO SONO FINITO.']] });
TROFEI.push(['multe26', 'PATENTE RITIRATA', 'PRENDI CINQUE MULTE DALL\'AUTOVELOX', 'icone/m_trofei']);
TROFEI.push(['razzo26', 'FUORI ORARIO', 'CORRI A SUPER VELOCITÀ PER UN MINUTO IN TUTTO', 'icone/stivali']);
