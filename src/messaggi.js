// Quello che si legge mentre si gioca (0.1.8): barra in alto, striscia dei messaggi che non copre, schede che fermano il gioco,
// presentazione delle super mosse, combo finale, nomi di chi festeggia.
import { TESTI9, DIS9 } from './abilita.js';
import { g, W, H, PAL, spr, sprPart, sprBody, sprFeet, rect, text, scritta9, textC, wrap, panel, hit, pad, dev, save, storeSave, clamp, sign, rnd, hasFrame, frameSize, clearInput, fade, superG, tondaS, apparecchia } from './core.js';
import { sfx, play } from './audio.js';
import { tasto, tastoW, ricco, scenetta, avvisi } from './quadri.js';
import { ARMI, OGGETTI, centra, inMano, tasca, DI } from './armi.js';
import { app, Play, bigText, trofeo, barando } from './scenes.js';
import { barraDentro, icona9 } from './barra.js';
import { grado9 } from './consigli.js';

// ---------- bollini dei tasti: piccoli, colorati come i pulsanti ----------
const BOL = { a: ['g', 'w'], b: ['r', 'w'], c: ['u', 'w'], d: ['y', 'k'], borsa: ['l', 'k'] }, BKB = { a: 'Z', b: 'X', c: 'C', d: 'V', borsa: 'Q' }, BPD = { a: 'A', b: 'X', c: 'Y', d: 'B', borsa: '☰' };
export function bollino(k, x, y) {
  const [c, t] = BOL[k]; rect(x + 1, y, 9, 11, 'k'); rect(x, y + 1, 11, 9, 'k'); rect(x + 1, y + 1, 9, 9, c); if (k === 'borsa' && dev.k !== 'tasti') { rect(x + 3, y + 5, 5, 4, 'k'); rect(x + 4, y + 3, 3, 1, 'k'); rect(x + 3, y + 4, 1, 1, 'k'); rect(x + 7, y + 4, 1, 1, 'k'); return; }
  text(dev.k === 'tasti' ? BKB[k] : dev.k === 'pad' ? BPD[k] : k.toUpperCase(), x + 2, y + 2, t);
}
export const CORNICE = { paradiso: 'y', selva: 'g', limbo: 'c', lussuria: 'p', gola: 'o', avarizia: 'y', dite: 'r', malebolge: 'v', cocito: 'c' };
// altezza della barra dentro lo schermo (2 se la barra sta fuori)
export let ALTO = 23;
export function mettiAlto(v) { ALTO = v; }

// ---------- striscia dei messaggi: un posto solo, sotto la barra; se lì c'è chi gioca, scende in basso ----------
export function messaggio(gm) {
  if (gm.annuncio) return { id: gm.annuncio, f: 'nemici/segretaria0', s: gm.annuncio.s, col: 'r', nome: 'ANNUNCIO' };
  if (gm.def.palestra && gm.lez && save.lezioni31 !== 'prima') return gm.hint ? { id: gm.hint, f: 'scena/cartello', s: gm.hint, col: 'B' } : null; // in palestra i personaggi stanno zitti: si legge la lezione (0.1.31)
  if (gm.fac && !gm.p.dead) { const q = gm.fac; return { id: q, f: q.f, s: q.s, col: q.who === 'bea' ? 'p' : q.who === 'dante' ? 'o' : 'c', k: Math.floor((q.t - 6) * 1.2), fine: q.dur - q.t, da: gm.def.viaggio ? undefined : 'eroe', who: q.who }; }
  if (gm.fumo && gm.fumo.s) { const q = gm.fumo; return { id: q.s, f: q.f || 'nemici/ciacco0', s: q.s, col: 'e', k: q.n, da: 'altri', x: q.x, y: q.y }; }
  if (gm.voce) { const v = gm.voce, due = v.t > 170; return { id: v.r[due ? 1 : 0], f: 'comparse/narratore0', s: v.r[due ? 1 : 0], col: 'e', k: (due ? v.t - 170 : v.t) >> 1, fine: 330 - v.t }; }
  if (gm.hint) return { id: gm.hint, f: 'scena/cartello', s: gm.hint, col: 'B' };
  return null;
}
// Nuvoletta da fumetto: sta vicino a chi parla, ma si mette da sola dove non c'è niente da vedere (nemici, colpi, oggetti, strada davanti).
// Se qualcosa di importante ci passa dietro, diventa quasi trasparente.
function nuvoletta(gm, m) {
  const { cx, cy } = gm.wd.view(), p = gm.p, tr = p.trail && p.trail[0]; let ax, ay; if (m.da === 'eroe') { const pr = m.who === p.partner && tr; ax = (pr ? tr.x : p.cx) - cx; ay = (pr ? tr.y - 34 : p.y - 3) - cy; } else { ax = m.x; ay = m.y; } ax = clamp(ax, 8, W - 8);
  let c = gm.nuv; if (!c || c.id !== m.id) { const col = m.s.length > 62 ? 26 : m.s.length > 30 ? 20 : 16, L = wrap(m.s, col); c = gm.nuv = { id: m.id, L, w: Math.max(...L.map(r => r.length)) * 8 + 11, h: L.length * 9 + 8, t: 0, a: .94 }; } c.t++;
  const { w, h, L } = c, O = []; if (c.t % 9 === 1) {
    const box = (x, y, a, b, q) => O.push([x - cx, y - cy, a, b, q]); box(p.x - 4, p.y - 4, p.w + 8, p.h + 6, 10); box(p.cx + (p.face > 0 ? 8 : -104), p.y - 26, 96, p.h + 34, 2.6); if (tr) box(tr.x - 9, tr.y - 32, 18, 32, 4); for (const e of gm.wd.ents) { if (e.gone || e.trig || e.x > cx + W + 20 || e.x + (e.w || 1) < cx - 20) continue; if (e.enemy) box(e.x - 6, e.y - 6, e.w + 12, e.h + 12, 7); else if (e.item) box(e.x - 2, e.y - 2, (e.w || 10) + 4, (e.h || 10) + 4, 3); else if (e.plat) box(e.x, e.y - 20, e.w, 26, 1.5); } for (const q of gm.wd.shots) if (q.from !== 'p') box(q.x - 8, q.y - 8, (q.w || 8) + 16, (q.h || 8) + 16, 9); if (gm.boss) for (const b of gm.boss.parti || [gm.boss]) if (b && b.w) box(b.x - 4, b.y - 4, b.w + 8, b.h + 8, 6);
    c.O = O; const V = [], P = (x, y, k = 0) => V.push([clamp(x, 3, W - w - 3), clamp(y, ALTO + 9, H - h - 6), k]); for (const dy of [-8, -26, -46]) for (const dx of [-w / 2, -w - 6, 8]) P(ax + dx, ay - h + dy, 0); P(3, ALTO + 9, 60); P(W - w - 3, ALTO + 9, 40); P((W - w) / 2, ALTO + 9, 50); P(p.face > 0 ? 3 : W - w - 3, H - h - 6, 130);
    const costo = ([x, y, k]) => { let s = k + Math.hypot(x + w / 2 - ax, y + h - ay) * .8; for (const [a, b, d, e, q] of O) { const u = Math.min(x + w, a + d) - Math.max(x, a), v = Math.min(y + h, b + e) - Math.max(y, b); if (u > 0 && v > 0) s += u * v * q * .3; } return s; }; let best = V[0], bc = 1e9; for (const q of V) { const z = costo(q); if (z < bc) { bc = z; best = q; } } if (c.x === undefined) { c.x = best[0]; c.y = best[1]; c.mx = best[0]; c.my = best[1]; } else if (bc < costo([c.mx, c.my, 0]) * .72 - 8) { c.mx = best[0]; c.my = best[1]; }
  }
  c.x += (c.mx - c.x) * .16; c.y += (c.my - c.y) * .16; let sotto = false; for (const [a, b, d, e, q] of c.O || []) if (q >= 6 && a < c.x + w && a + d > c.x && b < c.y + h && b + e > c.y) sotto = true; c.a += ((sotto ? .3 : .95) - c.a) * .15;
  const k = Math.min(1, c.t / 6, m.fine === undefined ? 1 : Math.max(0, m.fine / 8)), x = Math.round(c.x), y = Math.round(c.y); g.save(); g.globalAlpha = c.a * k; g.translate(x + w / 2, y + h); g.scale(.7 + .3 * k, .7 + .3 * k); g.translate(-x - w / 2, -y - h);
  const tx = clamp(ax, x + 7, x + w - 8), giu = ay > y + h - 2, B = (o, col) => { rect(x + 2 - o, y - o, w - 4 + o * 2, h + o * 2, col); rect(x - o, y + 2 - o, w + o * 2, h - 4 + o * 2, col); rect(x + 1 - o, y + 1 - o, w - 2 + o * 2, h - 2 + o * 2, col); }; const S9 = superG(); if (S9) { const punta = (d, c) => { if (!giu) return; const n = Math.min(10, Math.max(3, ay - y - h)); g.fillStyle = PAL[c] || c; g.beginPath(); g.moveTo(tx - 5 - d, y + h - 1.4); g.quadraticCurveTo(tx + (ax - tx) * .5 - 1, y + h + n * .5, ax, y + h + n + d); g.quadraticCurveTo(tx + (ax - tx) * .5 + 3, y + h + n * .4, tx + 5 + d, y + h - 1.4); g.fill(); }; tondaS(x + .6, y + 1.8, w, h, 7, 'rgba(0,0,10,.35)'); tondaS(x - 1, y - 1, w + 2, h + 2, 7, 'k'); punta(1.1, 'k'); tondaS(x, y, w, h, 6, 'w'); punta(0, 'w'); const G = g.createLinearGradient(0, y, 0, y + h); G.addColorStop(0, 'rgba(255,255,255,0)'); G.addColorStop(1, 'rgba(150,140,190,.3)'); tondaS(x, y, w, h, 6); g.fillStyle = G; g.fill(); } else B(1, 'k'); if (giu && !S9) { const n = Math.min(9, Math.max(3, ay - y - h)); for (let i = 0; i <= n; i++) { const q = i / n, X = tx + (ax - tx) * q, z = Math.max(1, Math.round((1 - q) * 5)); rect(X - z / 2 - 1, y + h + i, z + 2, 1, 'k'); } } if (!S9) B(0, 'w'); if (giu && !S9) { const n = Math.min(9, Math.max(3, ay - y - h)) - 1; for (let i = -1; i < n; i++) { const q = Math.max(0, i) / (n + 1), X = tx + (ax - tx) * q, z = Math.max(1, Math.round((1 - q) * 5) - 1); rect(X - z / 2, y + h + i, z, 1, 'w'); } }
  rect(x + (S9 ? 6 : 2), y + h - 2, w - (S9 ? 12 : 4), 1, m.col === 'e' ? 'B' : m.col); let n = m.k === undefined ? 999 : m.k; const vela = c.a < .72; if (vela) g.globalAlpha = k; L.forEach((r, i) => { const s9 = r.slice(0, Math.max(0, n)); if (vela) scritta9(s9, x + 6, y + 4 + i * 9, 'w'); else text(s9, x + 6, y + 4 + i * 9, 'k'); n -= r.length; }); g.restore();
}
export function drawStriscia(gm) {
  const m = app.zitto ? null : messaggio(gm); if (!m || app.fuori && !(m.da && save.testi !== 'striscia')) { gm.stri = null; gm.nuv = null; return; } if (m.da && save.testi !== 'striscia') { gm.stri = null; nuvoletta(gm, m); return; } gm.nuv = null; const { cy } = gm.wd.view(), p = gm.p, alto = p.y - cy < 66; let c = gm.stri;
  if (!c || c.id !== m.id) c = gm.stri = { id: m.id, t: 0, giu: c ? c.giu : alto, cam: 0 }; c.t++; if (alto !== c.giu) { if (++c.cam > 16) { c.giu = alto; c.cam = 0; c.t = Math.min(c.t, 2); } } else c.cam = 0;
  const stretto = c.giu && app.tocco && !app.ritto, X = stretto ? 52 : 3, w = stretto ? 216 : W - 6, L = wrap(m.s, Math.floor((w - 44) / 8)), h = Math.max(28, 9 + L.length * 10), k = Math.min(1, c.t / 7, m.fine === undefined ? 1 : Math.max(0, m.fine / 10)), Y = c.giu ? H - 9 - h : ALTO + 2;
  g.save(); g.globalAlpha = .88 * k; if (superG()) tondaS(X, Y, w, h, 5, 'k'); else { rect(X + 1, Y, w - 2, h, 'k'); rect(X, Y + 1, w, h - 2, 'k'); } g.globalAlpha = k; rect(X + 2, Y + h - 2, w - 4, 1, m.col); rect(X + 2, Y + 1, w - 4, 1, m.col); icona9(m, X + 3, Y + 3, 32, h - 6);
  let n = m.k === undefined ? 999 : m.k; L.forEach((r, i) => { text(r.slice(0, Math.max(0, n)), X + 40, Y + ((h - L.length * 10) >> 1) + 1 + i * 10, 'w'); n -= r.length; }); g.restore();
}

// ---------- schede: la prima volta che succede qualcosa il gioco si ferma e lo spiega ----------
// [titolo, disegno, testo]. Il disegno è una scenetta delle guide oppure una funzione (x, y, t).
export const SCHEDE = {
  potere: ['SUPER MOSSA PRONTA!', (x, y, t, gm) => scenetta('potere', x, y, t, gm), 'TRE PERGAMENE FANNO UNA TERZINA. PREMI {d} E LA USI. NE TIENI AL MASSIMO TRE.'],
  poterebea: ['SUPER MOSSA PRONTA!', (x, y, t, gm) => scenetta('potere', x, y, t, gm), '{d} : ACCORDO CHE SPACCA. TIENI {d} CON DUE TERZINE: FIAMME. CON TRE: DIVENTI ANGELO.'],
  cambio: ['SIETE IN DUE', (x, y, t, gm) => scenetta('cambio', x, y, t, gm), '{c} CAMBI CHI GUIDA. DANTE STRISCIA E PICCHIA. VIRGILIO FA LUCE, PLANA E VEDE I PONTI NASCOSTI.'],
  borsa: ['LA BORSA', (x, y, t) => { rect(x, y, 64, 52, 'n'); ['icone/fioretto', 'icone/virgola', 'icone/clessidra', 'icone/cantucci'].forEach((f, i) => { const s = (t >> 5) % 4 === i; rect(x + 4 + (i & 1) * 29, y + 4 + (i >> 1) * 23, 26, 20, s ? 'y' : 'd'); rect(x + 5 + (i & 1) * 29, y + 5 + (i >> 1) * 23, 24, 18, 'k'); if (hasFrame(f)) { const [a, b] = frameSize(f); spr(f, x + 17 + (i & 1) * 29 - (a >> 1), y + 14 + (i >> 1) * 23 - (b >> 1)); } }); }, 'PREMI {borsa} QUANDO VUOI: IL GIOCO SI FERMA, SCEGLI L\'ARMA IN MANO E L\'OGGETTO IN TASCA.'],
  tasca27: ['OGGETTI', (x, y, t, gm) => { rect(x, y, 64, 52, 'd'); sprBody('dante/guarda', x + 18, y + 46); if ((t >> 4) & 1) { tasto('su', x + 34, y + 10); tasto('g', x + 48, y + 10); } spr('icone/clessidra', x + 40, y + 28); }, '{su} + {g} APRE LE TASCHE: IL GIOCO SI FERMA, SCEGLI CON {sx} {dx} E USI CON {a} .'],
  fiorini: ['FIORINI!', (x, y, t) => { rect(x, y, 64, 52, 'n'); spr('scena/negozio', x + 4, y + 2); spr('moneta' + ((t >> 3) % 6), x + 44, y + 30); }, 'SI SPENDONO NELLE BOTTEGHE: DAVANTI ALLA PORTA PREMI {su} ED ENTRI. ARMI, OGGETTI, CUORI.'],
  cuore: ['UN CUORE SOLO', (x, y, t) => { rect(x, y, 64, 52, 'R'); spr('cuore1', x + 14, y + 20 + ((t >> 3) & 1)); spr('icone/schiacciata', x + 34, y + 18); }, 'LA SCHIACCIATA NE RIDÀ UNO. I GRAFFITI ROSA LI RIDANNO TUTTI E SALVANO IL PUNTO.'],
  nuvola: ['NUVOLA A CUORE', (x, y, t) => { rect(x, y, 64, 52, 'm'); const q = t % 120, Y = y + 26 + Math.round(Math.sin(q * .052) * 12); spr('scena/nuvolacuore', x + 14, Y); sprBody('dante/fermo0', x + 32, Y + 5); tasto(Math.cos(q * .052) > 0 ? 'giu' : 'su', x + 50, y + 3); }, 'SALI E ASPETTA: PARTE DA SOLA VERSO DESTRA. {su} E {giu} LA FANNO SALIRE E SCENDERE. {salto} SALTI GIÙ.'],
  sch_carica: ['COLPO CARICATO', (x, y, t, gm) => { const q = t % 110, w = gm.p.who, su = q < 62, X = x + 16, Y = y + 46; rect(x, y, 64, 52, 'n'); rect(x, y + 46, 64, 6, 'b'); rect(x, y + 46, 64, 1, 'o'); sprBody(w + '/' + (su ? 'fermo0' : 'lancia'), X, Y); if (su) { const k = Math.min(1, q / 50); for (let i = 0; i < 8; i++) { const a = i * .785 + t * .12, r = 24 - k * 8; rect(X + Math.cos(a) * r, Y - 16 + Math.sin(a) * r, 2, 2, i & 1 ? 'y' : 'w'); } rect(X - 11, Y - 42, 22, 4, 'k'); rect(X - 10, Y - 41, 20 * k, 2, k >= 1 && t & 4 ? 'w' : 'y'); tasto('b', x + 46, y + 4 + (q < 50 ? 1 : 0)); } else { const v = (q - 62) * 1.5; if (w === 'dante') { rect(X + 12 + v, Y - 24, 34, 11, 'k'); rect(X + 13 + v, Y - 23, 32, 9, 'R'); text('AMOR', X + 13 + v, Y - 22, 'y'); } else if (w === 'bea') { g.save(); g.translate(X + 14 + v, Y - 26); g.scale(1.8, 1.8); spr('aureola0', 0, 0); g.restore(); } else { for (let i = 0; i < 5; i++) rect(X + 14 + i * 8, Y - 24 - i, 9, 8 + i * 2, i & 1 ? 'y' : 'w'); } } }, 'TIENI PREMUTO {b} . QUANDO BRILLA, LASCIA: COLPO CHE VALE TRE. VALE PER TUTTI E TRE!'],
  angelo: ['ANGELO ELETTRICO', (x, y, t) => { rect(x, y, 64, 52, 'm'); sprBody('bea/vola' + ((t >> 3) & 1), x + 30, y + 46 - ((t >> 4) & 3)); }, 'TIENI {a} E VOLI. {b} PLETTRI A VENTAGLIO. DURA UNDICI SECONDI E NIENTE TI FA MALE.'],
};
export function scheda(gm, id, extra) { const q = extra || SCHEDE[id] || (TESTI9[id] && [TESTI9[id][0], DIS9[id], TESTI9[id][1]]); if (!q) return false; gm.scheda = { q, t: 0, id }; gm.ultScheda = gm.t || 1; clearInput(); sfx('faccia'); return true; }
// Una volta sola per partita salvata. Dalle opzioni si possono spegnere o far ripartire.
export function consiglio(gm, id, extra) { if (save.schede === 0 || grado9() === 3 && !['potere', 'poterebea', 'cambio', 'angelo'].includes(id) || gm.scheda || gm.talk || gm.domanda || gm.p.dead || gm.win || gm.trans || gm.finale || gm.taglio) return false; save.lette = save.lette || {}; if (save.lette[id] || (gm.ultScheda && gm.t - gm.ultScheda < 480 && id !== 'nuvola')) return false; save.lette[id] = 1; storeSave(); return scheda(gm, id, extra); }
export function drawScheda(gm) {
  const s = gm.scheda, q = s.q, t = s.t, k = Math.min(1, t / 8), hT = ricco(q[2], 0, 0, 172, 'w', true), h = Math.max(100, hT + 54), Y = ((H - h) >> 1) + Math.round((1 - k) * 40); fade(.62 * k);
  panel(14, Y, W - 28, h, 'y', 'n'); rect(17, Y + 3, W - 34, 15, 'k'); textC(q[0], Y + 7, 'y'); g.save(); g.beginPath(); g.rect(22, Y + 24, 82, 66); g.clip(); g.translate(23, Y + 25); g.scale(1.25, 1.25); q[1](0, 0, t, gm); g.restore(); rect(22, Y + 23, 82, 1, 'k'); rect(22, Y + 90, 82, 1, 'k');
  ricco(q[2], 114, Y + 28, 172); if (t > 20) { const x = W - 34 - tastoW('a') - 72; tasto('a', x, Y + h - 17); text('HO CAPITO', x + tastoW('a') + 4, Y + h - 15, (t >> 4) & 1 ? 'w' : 'y'); }
}
// Cosa spiegare, guardando cosa succede in partita.
function osserva(gm) {
  const p = gm.p; if (gm.t % 12 || !gm.control || !p.ground || gm.boss || gm.arena || gm.def.stanza || gm.def.palestra) return;
  if (p.angel > 0) { consiglio(gm, 'angelo'); return; } if (gm.colpi > 4 && !(save.lette || {})['carica_' + p.who] && gm.t > 300 && consiglio(gm, 'sch_carica')) return; if (p.terz > 0 && consiglio(gm, p.who === 'bea' ? 'poterebea' : 'potere')) return; if (p.partner === 'virgilio' && consiglio(gm, 'cambio')) return;
  if (gm.wd.ents.some(e => e.nuvolaCuore && Math.abs(e.x + 16 - p.cx) < 64) && consiglio(gm, 'nuvola')) return; if (p.hp === 1 && p.maxHp > 1 && consiglio(gm, 'cuore')) return;
  if (save.florins >= 5 && gm.i !== 0 && consiglio(gm, 'fiorini')) return; if ((Object.keys(save.armi || {}).length || tasca()) && consiglio(gm, 'borsa')) return; if (tasca() && gm.t > 900) consiglio(gm, 'tasca27');
}

// ---------- super mosse: nome, faccia, cosa fa ----------
const SUPER = { dante: ['TERZINA!', 'TRE ONDE CHE BUCANO TUTTO', 'y'], virgilio: ['FIAT LUX!', 'SCUDO DI LUCE: PARA TRE COLPI', 'c'], bea1: ['DRAAANG!', 'ACCORDO CHE SPACCA I MURI', 'r'], bea2: ['SKREEEOOW!', 'UNA FILA DI FIAMME DAVANTI A TE', 'o'] };
const COPPIE = { dv: ['TERZINA A DUE VOCI', 'sfondi/splash_dv', ['NEL', 'MEZZO', 'DEL CAMMIN!']], db: ['DUETTO INFERNALE', 'sfondi/splash_db', ['STROFA!', 'ASSOLO!', 'RITORNELLO!']], b: ['ASSOLO DEFINITIVO', 'sfondi/splash_b', ['DRAAN', 'SKREEE', 'KRAKABOOM!']] };
// Nome e battuta di chi balla a fine livello.
const CHI_BALLA = { pecora: ['LA PECORA NERA', 'SCAPPATA DAL GREGGE CELESTE'], voceA: ['CORISTA', 'STONA DA MILLE ANNI'], voceB: ['CORISTA TENORE', 'DICE CHE È COLPA DEGLI ALTRI'], voceC: ['CORISTA SOLISTA', 'ERA DA SOLO ANCHE ALLE PROVE'], cherubo: ['CHERUBINO', 'ALI PICCOLE, VOCE GRANDE'], gufo: ['IL GUFO GIORNALISTA', 'TITOLO GIÀ PRONTO. FALSO.'], tronco: ['IL TRONCO', 'RADICATO NELLE SUE IDEE'], lumaca: ['LA LUMACA', 'È PARTITA IERI'], critico: ['IL CRITICO', 'BALLA, MA CON RISERVE'], filosofo: ['IL FILOSOFO', 'BALLO, DUNQUE SONO'], gatto: ['IL GATTO', 'NON BALLA: SI STIRACCHIA'], turista: ['IL TURISTA', 'HA GIÀ 900 FOTO'], bibliotecaria: ['LA BIBLIOTECARIA', 'SI BALLA. IN SILENZIO.'], brunetto: ['BRUNETTO LATINI', 'VOTO: SEI MENO'], cuore: ['CUORE INFRANTO', 'STA MEGLIO, GRAZIE'], amanti: ['I DUE AMANTI', 'HANNO FATTO PACE. PER ORA.'], bufera: ['LA BUFERA', 'GIRA DA PRIMA CHE ANDASSE DI MODA'], cuoco: ['IL CUOCO', 'OGGI OFFRE LUI. FORSE.'], budino: ['IL BUDINO', 'TREMA DALL\'EMOZIONE'], ciacco: ['CIACCO', 'SOCIO AL PANINO PER CENTO'], rana: ['LA RANA', 'CRA'], spendaccione: ['LO SPENDACCIONE', 'HA PAGATO LUI LA FESTA'], masso: ['IL MASSO', 'ROTOLA CON STILE'], argenti: ['FILIPPO ARGENTI', 'FURIOSO ANCHE QUANDO BALLA'], tomba: ['LA TOMBA', 'OGNI TANTO SI APRE'], centauro: ['IL CENTAURO', 'QUATTRO PIEDI, TUTTI SINISTRI'], furia: ['LA FURIA', 'CALMISSIMA. DAVVERO.'], scagnozzo: ['LO SCAGNOZZO', 'IN PAUSA SINDACALE'], malacoda: ['MALACODA', 'TROMBETTA PERSONALE'], diavolo: ['IL DIAVOLO', 'COPERCHI NON NE FA'], pinguino: ['IL PINGUINO', 'L\'UNICO VESTITO BENE'], ulisse: ['ULISSE', 'NON CHIEDETEGLI DEL VIAGGIO'], anima: ['ANIMA IN PENA', 'MENO, DA QUANDO BALLA'], lonza: ['LA LONZA', 'NON È UN GATTINO'], leone: ['IL LEONE', 'MESSA IN PIEGA FRESCA'], lupa: ['LA LUPA', 'HA ANCORA FAME'], sub: ['IL SUB', 'CERCA LA MASCHERA'], disegnatore: ['IL DISEGNATORE', 'VI HA FATTI LUI'], mimo: ['IL MIMO', '…'], monaco: ['IL MONACO', 'SHHH'], ugolino: ['UGOLINO', 'NON CHIEDETE COSA C\'È PER CENA'], burocrate: ['IL BUROCRATE', 'SERVE IL MODULO PER BALLARE'], blatta: ['LO SCARAFAGGIO', 'NON HA MAI FRENATO'], vigile: ['IL VIGILE', 'MULTA PER ECCESSO DI RITMO'], venditore: ['IL VENDITORE', 'LA FESTA È IN ABBONAMENTO'], scaramostro: ['SCARABOCCHIO', 'LO HA FATTO UN BAMBINO'], scarauccello: ['SCARABOCCHIO CON LE ALI', 'È UN UCCELLO. CREDO.'], scarasole: ['IL SOLE', 'HA ANCHE GLI OCCHIALI'] };
const EROE = { dante: ['DANTE', 'IL POETA. SVIENE, MA CON STILE.'], bea: ['BEATRICE', 'SANTA. MA NON TROPPO.'], virgilio: ['VIRGILIO', 'LA GUIDA. SOTTO CONTRATTO.'] };
const chiE = n => CHI_BALLA[n.split('/').pop().replace(/\d$/, '')] || [n.split('/').pop().toUpperCase(), 'PASSAVA DI QUI'];

Object.assign(Play.prototype, {
  // ---------- barra in alto ----------
  hud() {
    const p = this.p, t = this.t; if (!app.fuori) barraDentro(this);
    // Vento in arrivo, sfida, tempo della stanza, trucchi, boss.
    const vn = this.def.treno ? 0 : this.avvento || Math.sign(this.wd.vento); if (vn) { const yv = this.stri && !this.stri.giu ? ALTO + 31 : ALTO + 2; rect(W - 62, yv, 58, 12, 'k'); text('VENTO', vn > 0 ? W - 59 : W - 49, yv + 2, this.avvento ? 'y' : 'p'); const f = this.avvento ? (t >> 3) & 1 : 0; for (let i = 0; i < 4; i++) { const X = vn > 0 ? W - 16 + i + f : W - 52 - i - f; rect(X, yv + 2 + i, 1, 8 - i * 2, 'w'); } }
    if (this.sfida) { const s = 'DA BATTERE ' + this.sfida.p; rect(W - s.length * 8 - 4, ALTO + 1, s.length * 8 + 4, 10, 'k'); text(s, W - s.length * 8 - 2, ALTO + 2, this.score > this.sfida.p ? 'g' : 'p'); }
    if (this.def.stanza) { const q = Math.max(0, this.tempoS / 1200); rect(60, H - 13, 200, 10, 'k'); rect(61, H - 12, 198, 8, 'w'); rect(62, H - 11, Math.round(196 * q), 6, q < .25 && (t >> 3) & 1 ? 'r' : 'u'); }
    if (barando()) { rect(0, ALTO + 1, 58, 9, 'k'); text('TRUCCHI', 1, ALTO + 2, 'p'); }
    if (this.boss && !app.fuori) { const b = this.boss, m = Math.min(6, Math.floor(130 / b.max)), n2 = b.max * m, L = b.name.length * 8, X0 = (W - L - n2 - 14) >> 1, X = X0 + L + 6; rect(X0 - 6, H - 17, L + n2 + 20, 15, 'k'); text(b.name, X0, H - 13, 'w'); rect(X - 1, H - 14, n2 + 1, 9, 'd'); for (let i = 0; i < b.max; i++) rect(X + i * m, H - 13, m - 1, 7, i < b.hp ? 'r' : 'k'); }
  },
  // Le guide fermano il gioco la prima volta; poi si rileggono con SU.
  apriGuida(info, k) { save.lette = save.lette || {}; if (save.schede !== 0 && !save.lette[k] && this.control && this.p.ground && !this.talk && !this.boss) { save.lette[k] = 1; storeSave(); return this.mostraGuida(info); } return false; },
  mostraGuida(info) { return scheda(this, info[0], [this.def.guidaChi || 'GUIDA', (x, y, t, gm) => scenetta(info[0], x, y, t, gm), info[1]]); },
  // ---------- super mosse ----------
  primoPiano(w, lv) { const k = w === 'bea' ? 'bea' + Math.min(2, lv || 1) : w; save.superViste = save.superViste || {}; const nuova = !save.superViste[k]; if (save.nopiani || !hasFrame('tagli/' + w) || (!nuova && this.pianoT && this.t - this.pianoT < 300)) return; save.superViste[k] = (save.superViste[k] | 0) + 1; this.pianoT = this.t; this.taglio = { w, t: 0, m: SUPER[k], dur: nuova ? 132 : 78 }; this.moviola9 = 46; this.buio9 = 100; },
  drawTaglio() {
    const q = this.taglio, t = q.t, D = q.dur || 54, [, h] = frameSize('tagli/' + q.w), inn = t < 8 ? (8 - t) / 8 : t > D - 8 ? (t - D + 8) / 8 : 0, dir = q.w === 'bea' ? 1 : -1, x0 = Math.round(inn * inn * W * dir * (t > D - 8 ? -1 : 1)), Y = 44; fade(.6 * (1 - inn));
    if (superG()) { g.save(); g.transform(1, .06 * dir, 0, 1, 0, Y - 9.6 * dir); g.beginPath(); g.rect(-2, -3, W + 4, h + 6); g.clip(); rect(-2, -3, W + 4, h + 6, 'k'); spr('tagli/' + q.w, x0, 0); rect(-2, -2, W + 4, 1, 'w'); rect(-2, h + 1, W + 4, 1, 'w'); g.restore(); } else { g.save(); for (let i = 0; i < W; i += 4) { const y = Math.round(Y + (i - 160) * .06 * dir); g.save(); g.beginPath(); g.rect(i, y - 3, 4, h + 6); g.clip(); rect(i, y - 3, 4, h + 6, 'k'); rect(i, y - 2, 4, 1, 'w'); rect(i, y + h + 1, 4, 1, 'w'); spr('tagli/' + q.w, x0 + Math.round(Math.sin(t * .1) * 2), y); g.restore(); } g.restore(); }
    if (q.m && t > 6) { const [n, d, c] = q.m, k = clamp((t - 6) / 7, 0, 1), sp = Math.round((1 - k) * 60 * -dir); bigText(n, 160 - n.length * 8 - 3 + sp, Y + h + 14, c); rect(160 - d.length * 4 - 6 - sp, Y + h + 40, d.length * 8 + 12, 13, 'k'); textC(d, Y + h + 43, 'w', null, 160 - sp); }
    if (t < 3) { g.globalAlpha = .7; rect(0, 0, W, H, 'w'); g.globalAlpha = 1; }
  },
  // ---------- combo finale: chi la fa, l'illustrazione, tre colpi, botto ----------
  stepFinale() {
    const f = this.finale, B = f.B, t = ++f.t; this.wd.t++; B.flash = t > 172 ? 0 : [104, 126, 148].some(k => t >= k && t < k + 5) ? 2 : 0; if (this.wd.shake > 0) this.wd.shake--; if (t === 2) sfx('faccia'); if (t === 46) { sfx('tuono'); this.buzz(80); } for (const k of [104, 126, 148]) if (t === k) { sfx('colpaccio'); this.wd.shake = 12; this.buzz(40); } if (t === 172) { sfx('boom'); this.wd.shake = 26; this.buzz(120); }
    if (t > 20 && t < 100 && (hit.a || hit.start)) f.t = 100; if (t >= 196) { this.finale = null; B.vuln = true; B.finito = true; B.hurt(99, this, { kind: 'finale', from: 'p', x: B.x, y: B.y, w: 1, h: 1, vx: this.p.face }); }
  },
  drawFinale(cx, cy) {
    const f = this.finale, t = f.t, B = f.B, p = this.p, A = [p.who, f.coppia === p.who ? 'dante' : f.coppia], set = new Set(A), Q = COPPIE[set.has('bea') ? (set.has('dante') ? 'db' : 'b') : 'dv']; if (t < 3) apparecchia([Q[1], ...A.map(w => 'tagli/' + w)]);
    if (t < 46) { // Uno sopra e uno sotto: si capisce subito chi attacca.
      const k = Math.min(1, t / 9), z = 1 - (1 - k) * (1 - k); fade(.75 * k); A.forEach((w, i) => { const [, h] = frameSize('tagli/' + w), d = i ? 1 : -1, y = i ? 104 : 24; rect(0, y - 2, W, h + 4, 'k'); spr('tagli/' + w, Math.round(d * (1 - z) * W), y); rect(0, y - 2, W, 1, 'w'); rect(0, y + h + 1, W, 1, 'w'); }); if (t > 10) { rect(0, 80, W, 23, 'k'); bigText('COMBO FINALE!', 160 - 13 * 8 - 3, 81, t & 8 ? 'y' : 'w'); }
    } else if (t < 100) { // Illustrazione a tutto schermo.
      const k = (t - 46) / 54, z = 1.12 - k * .1, s = hasFrame(Q[1]) ? Q[1] : this.def.bg; rect(0, 0, W, H, 'k'); g.save(); g.translate(160, 90); g.scale(z, z); g.translate(-160, -90); spr(s, 0, 0); g.restore(); rect(0, 0, W, 14, 'k'); rect(0, H - 34, W, 34, 'k'); rect(0, H - 34, W, 1, 'y'); const n = Q[0], x = Math.max(0, 1 - (t - 50) / 8); bigText(n, 160 - n.length * 8 - 3 + Math.round(x * x * 200), H - 28, 'y'); if (t < 50) { g.globalAlpha = 1 - (t - 46) / 4; rect(0, 0, W, H, 'w'); g.globalAlpha = 1; }
    } else { // Tre colpi in fila sul boss, ognuno con la sua parola.
      const n = t < 126 ? 0 : t < 148 ? 1 : 2, u = t - [104, 126, 148][n], fr = B.fr || null; rect(0, 0, W, H, '#100818'); for (let i = 0; i < 40; i++) { const a = i * .157 + t * .01, r0 = 60 + (i * 37) % 40; for (let r = r0; r < 200; r += 8) rect(160 + Math.cos(a) * r, 96 + Math.sin(a) * r, 5, 2, i & 1 ? '#3c1c50' : '#582858'); }
      const bw = B.w || 40, bh = B.h || 50, z = Math.min(2, 96 / bh), sc = u >= 0 && u < 8 ? (u & 2 ? 5 : -5) : 0; const vola = t >= 172 ? Math.min(1, (t - 172) / 22) : 0; g.save(); g.translate(160 + sc + vola * 190, 142 - Math.sin(vola * 2.2) * 120); if (vola) { g.translate(0, -bh * z / 2); g.rotate(vola * 8); g.scale(1 - vola * .7, 1 - vola * .7); g.translate(0, bh * z / 2); } g.scale(z, z); g.translate(-(B.x + bw / 2 - cx), -(B.y + bh - cy)); if (this.boss && this.boss.draw) this.boss.draw(cx, cy); g.restore();
      if (u >= 0 && t < 172) { const w = A[n & 1], d = n & 1 ? -1 : 1, X = 160 - d * (120 - Math.min(1, u / 6) * 74), PO = { dante: 'affondo', bea: 'elettrica', virgilio: 'tira' }; sprBody(w + '/' + PO[w], X, 144, d < 0); const r = Math.min(40, u * 6); for (let i = 0; i < 12; i++) { const a = i * .523 + n; rect(160 + Math.cos(a) * r - 3, 96 + Math.sin(a) * r - 3, 6, 6, 'yow'[i % 3]); } const s = Q[2][n]; bigText(s, 160 - s.length * 8 - 3, 22 + n * 2, 'yop'[n]); }
      // Il botto: un lampo breve, un anello che si apre e il boss che vola via. Prima restava tutto bianco (0.1.22).
      if (t >= 172) { const v = t - 172, r = v * 9; for (let i = 0; i < 28; i++) { const a = i * .2244; rect(160 + Math.cos(a) * r - 3, 96 + Math.sin(a) * r * .8 - 3, 7, 7, 'ywo'[i % 3]); rect(160 + Math.cos(a + .1) * r * .6 - 2, 96 + Math.sin(a + .1) * r * .5 - 2, 4, 4, 'rop'[i % 3]); } if (v > 3) bigText('BASTA COSÌ!', 160 - 11 * 8 - 3, 150, v & 4 ? 'y' : 'w'); const al = v < 3 ? v * .2 : Math.max(0, .6 - (v - 3) / 14); if (al > 0) { g.globalAlpha = al; rect(0, 0, W, H, 'w'); g.globalAlpha = 1; } }
    }
  },
  // ---------- festa: si presentano uno alla volta ----------
  presenta(cx, cy) {
    const t = this.win - 26; if (t < 0) return; const L = this.def.balla || ['comparse/pecora', 'comparse/gufo'], p = this.p, X = p.cx - cx, Y = p.feet - cy + 1, tutti = [[X, EROE[p.who]]]; if (p.partner) tutti.push([X - 24, EROE[p.partner]]); if (this.ciacco && !this.ciacco.gone) tutti.push([this.ciacco.x + 8 - cx, CHI_BALLA.ciacco]);
    const visti = {}; L.forEach((n, i) => { const c = chiE(n); if (visti[c[0]]) return; visti[c[0]] = 1; tutti.push([X + (i & 1 ? 1 : -1) * (42 + (i >> 1) * 30), c]); }); const k = Math.floor(t / 52); if (k >= tutti.length) return; const [x, c] = tutti[k], u = t % 52, q = Math.min(1, u / 6); if (x < 4 || x > W - 4) return;
    const ay = Y - 58 - ((u >> 3) & 1); for (let i = 0; i < 5; i++) rect(x - 4 + i, ay + i, 9 - i * 2, 1, 'y'); const w = Math.max(c[0].length, c[1].length) * 8 + 16, y = H - 2 - 26 * q; rect((W - w) / 2, y, w, 24, 'k'); rect((W - w) / 2 + 1, y + 1, w - 2, 1, 'y'); textC(c[0], y + 4, 'y'); textC(c[1], y + 14, 'w');
  },
});

// Prima di ogni passo: una scheda o la borsa veloce fermano tutto.
{
  const passo = Play.prototype.step, disegna = Play.prototype.draw;
  Play.prototype.step = function () {
    if (this.scheda) { const s = this.scheda; s.t++; if (s.t > 14 && (hit.a || hit.b || hit.start || hit.c || hit.d)) { this.scheda = null; clearInput(); sfx('ok'); } return; }
    if (this.rapida) { this.rapida.step(); return; }
    if (hit.borsa && this.control && !this.talk && !this.domanda && !this.p.dead && !this.win && !this.taglio && !this.finale && !this.trans && !this.pause && !this.entrata && !this.sguardi && !this.corsa) { hit.borsa = false; this.apriBorsa(); return; }
    osserva(this); if (this.scheda) return; passo.call(this);
  };
  Play.prototype.draw = function () { disegna.call(this); if (this.win > 26 && !this.pause) { const { cx, cy } = this.wd.view(); this.presenta(cx, cy); } if (this.rapida) this.rapida.draw(); if (this.scheda) drawScheda(this); };
}
