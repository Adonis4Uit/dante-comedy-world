// Armi da cambiare e oggetti da tasca (0.1.4). Ogni arma dice cosa succede quando si preme B; gli oggetti si usano con SU + D.
import { g, W, H, PAL, spr, sprFeet, sprBody, rect, text, textC, wrap, panel, hit, pad, save, storeSave, clamp, sign, rnd, overlap, hasFrame, frameSize, clearInput } from './core.js';
import { sfx, nota, play } from './audio.js';
import { tasto, tastoW } from './quadri.js';
import { Player, Enemy, Item, PRESI, USA } from './actors.js';
import { app, go, trofeo } from './scenes.js';

// [codice, nome, icona, prezzo, spiegazione]
export const ARMI = {
  dante: [['', 'PAROLE', 'penna', 0, 'FINO A TRE LETTERE ALLA VOLTA. IL CLASSICO.'], ['fioretto', 'PENNA-FIORETTO', 'fioretto', 25, 'COLPI CORTI E VELOCISSIMI. IL TERZO È UNA STOCCATA IN AVANTI.'], ['esclamativo', 'PUNTO ESCLAMATIVO', 'esclamativo', 40, 'UN MARTELLO. LENTO, MA IL TERRENO SE LO RICORDA.'], ['virgole', 'VIRGOLE BOOMERANG', 'virgola', 30, 'GIRANO DIETRO GLI OSTACOLI E TORNANO. DUE ALLA VOLTA.'], ['puntini', 'PUNTINI DI SOSPENSIONE', 'puntini', 35, 'LI LASCI A TERRA. UN ATTIMO DI SILENZIO… E POI NO.'], ['domanda', 'PUNTO INTERROGATIVO', 'domanda', 45, 'UN RAMPINO: AGGANCIA PASSERELLE E SPORGENZE E TI TIRA SU.'], ['macchina', 'MACCHINA PER SCRIVERE', 'macchina', 60, 'ARRIVATA CHISSÀ COME NEL 1300. TIENI {b} : RAFFICA, FINCHÉ NON FUMA.']],
  bea: [['', 'AUREOLA', 'aureola', 0, 'COLPISCE, TIRA LE LEVE E TORNA.'], ['basso', 'BASSO', 'basso', 35, 'UN\'ONDA LENTA E PESANTE CHE SPINGE NEMICI E CASSE.'], ['asta', 'ASTA DEL MICROFONO', 'asta', 40, 'LE GIRA ATTORNO E RIMANDA INDIETRO I COLPI.'], ['plettri', 'PLETTRI A VENTAGLIO', 'plettri', 30, 'TRE ALLA VOLTA, DA VICINO FANNO MALE.']],
  virgilio: [['', 'LANTERNA', 'lanterna', 0, 'PICCHIA E SPEGNE I COLPI.'], ['eneide', 'ENEIDE RILEGATA', 'eneide', 40, 'SI LANCIA. PESA DODICI CHILI. FA UN BUCO.'], ['bandierina', 'BASTONE DA GUIDA', 'bandierina', 35, 'PIANTI LA BANDIERINA E I NEMICI SI METTONO IN FILA.'], ['megafono', 'MEGAFONO', 'megafono', 45, 'UN ANNUNCIO NOIOSO FERMA TUTTI PER DUE SECONDI.'], ['vortice', 'TOGA A VORTICE', 'vortice', 50, 'TIENI {b} : RISUCCHIA FIORINI E NEMICI PICCOLI.']],
};
// Le due mosse in più di Beatrice non sostituiscono l'aureola: si comprano e restano.
export const MOSSE = [['ampli', 'AMPLIFICATORE', 'ampli', 50, 'BEATRICE: {giu} + {b} LO APPOGGIA. LÌ VICINO TUTTO SUONA DOPPIO.'], ['tuffo', 'LANCIO NEL PUBBLICO', 'tuffo', 45, 'BEATRICE: IN ARIA {giu} + {b} . RIMBALZA SULLE TESTE.']];
export const EXTRA = ['polizza', 'ASSICURAZIONE DI VIAGGIO', 'giornale', 20, 'A OGNI DANNO COMPILA LA CLAUSOLA IN CUI NON SEI COPERTO.'];
MOSSE.push(EXTRA); const sue = w => w === 'bea' ? MOSSE.slice(0, 2) : w === 'virgilio' ? [EXTRA] : [];
export const OGGETTI = [
  ['cantuccio', 'CANTUCCIO INVISIBILE', 'cantucci', 8, 'NESSUNO TI VEDE, FINCHÉ NON ATTACCHI. MASTICA PIANO.'], ['specchio', 'SPECCHIO TASCABILE', 'specchio', 8, 'RIMANDA INDIETRO COLPI, LAMPI E SGUARDI.'], ['gomma', 'GOMMA DA CANCELLARE', 'gomma', 8, 'TOGLIE L\'OSTACOLO DAVANTI. ERA DISEGNATO MALE.'], ['segnalibro', 'SEGNALIBRO', 'segnalibro', 12, 'UN PUNTO DI RITORNO DOVE VUOI TU. UNO PER LIVELLO.'], ['clessidra', 'CLESSIDRA DA TASCHINO', 'clessidra', 15, 'TORNI INDIETRO DI TRE SECONDI. COI CUORI DI ALLORA.'],
  ['aereo', 'AEROPLANINO DI CARTA', 'aeroplanino', 10, 'CI SALI SOPRA E PLANI PER UN TRATTO. {su} {giu} LO GUIDI.'], ['fischietto', 'FISCHIETTO PER PICCIONI', 'fischietto', 8, 'UN PICCIONE INFERNALE TI PORTA L\'OGGETTO PIÙ VICINO.'], ['tappo', 'TAPPO DI SUGHERO', 'tappo', 6, 'CHIUDE GETTI E BOCCHE CHE SPARANO. POI SI GONFIANO.'], ['aglio', 'COLLANA D\'AGLIO', 'aglio', 8, 'TIENE LONTANI I NEMICI. E ANCHE VIRGILIO.'],
];
const DI = id => OGGETTI.find(q => q[0] === id);
export const icona = n => 'icone/' + n;
export const inMano = who => (save.arma || {})[who] || '';
export const quantaRoba = () => Object.values(save.borsa || {}).reduce((a, b) => a + (b | 0), 0);
export const tasca = () => { const t = save.tasca; if (t && (save.borsa[t] | 0) > 0) return t; const q = OGGETTI.find(o => (save.borsa[o[0]] | 0) > 0); return q ? q[0] : ''; };

// ---------- attrezzi comuni ----------
const tira2 = (gm, o) => { const s = { from: 'p', x: 0, y: 0, w: 8, h: 8, vx: 0, vy: 0, life: 40, dmg: 1, ...o }; gm.wd.shots.push(s); return s; };
const solido = (wd, x, y) => wd.isSolid(Math.floor(x / 16), Math.floor(y / 16));
const posa = (p, f, t) => { p.posaA = f; p.posaT = t; };
// Il colpo segue chi lo dà.
const addosso = (dx, dy) => (s, gm) => { const p = gm.p; s.x = p.cx + (p.face > 0 ? dx : -dx - s.w); s.y = p.y + dy; };

// ---------- armi di Dante ----------
Object.assign(USA, {
  fioretto(p, gm) {
    if (!hit.b || p.throwT > 4) return; p.idle = 0; p.stocco = p.comboF > 0 ? (p.stocco + 1) % 3 : 0; p.comboF = 36; const tre = p.stocco === 2; gm.colpi++; p.throwT = tre ? 20 : 11; posa(p, 'affondo', tre ? 18 : 9); sfx(tre ? 'aureola' : 'verso'); if (tre) p.spinta = 9;
    tira2(gm, { kind: 'lama', x: p.cx, y: p.y + 9, w: tre ? 32 : 24, h: 11, life: tre ? 11 : 7, dmg: tre ? 3 : 1, pierce: true, hits: new Map(), passo: addosso(6, 9), art(s, X, Y, t) { const f = p.face, x = f > 0 ? X + s.w - 6 : X + 6; if (t < 7) for (let i = 0; i < 3; i++) rect(x - f * i * 7, Y + 4 + (i & 1), 5, 1, 'wcy'[i]); } });
  },
  esclamativo(p, gm) { if (!hit.b || p.throwT > 0) return; p.idle = 0; p.throwT = 40; p.martello = 1; gm.colpi++; sfx('plana'); },
  virgole(p, gm) {
    if (!hit.b || p.throwT > 4 || gm.wd.shots.filter(s => s.kind === 'virgola').length > 1) return; p.idle = 0; p.throwT = 14; sfx('aureola'); gm.colpi++; const f = p.face, su = p.virg = -(p.virg || 1), y0 = p.y + (p.low ? 4 : 10);
    tira2(gm, { kind: 'virgola', x: p.cx - 5, y: y0, w: 10, h: 10, life: 130, pierce: true, hits: new Map(), x0: p.cx - 5, y0, passo(s, G) {
      const q = G.p, k = s.t * .062; if (k < Math.PI) { const giro = su < 0 ? k > 1.57 : k < 1.57; s.x = s.x0 + f * Math.sin(k) * 92; s.y = s.y0 - (giro ? Math.abs(Math.sin(k * 2)) * 38 : 0); s.vx = f; if (Math.abs(k - 1.6) < .04) s.hits.clear(); }
      else { const dx = q.cx - s.x - 5, dy = q.cy - s.y - 5, d = Math.hypot(dx, dy) || 1; s.vx = 0; s.x += dx / d * 4; s.y += dy / d * 4; if (d < 12) s.life = 0; }
      for (const e of G.wd.ents) if (e.item && !(e.ph && e.t < 16) && overlap(s, e)) e.take(G);
    }, art(s, X, Y, t) { g.save(); g.translate(Math.round(X + 5), Math.round(Y + 5)); g.rotate((t >> 2) * 1.5708); rect(-4, -5, 7, 7, 'k'); rect(-1, 1, 5, 5, 'k'); rect(-3, -4, 5, 5, 'w'); rect(0, 1, 3, 2, 'w'); rect(0, 3, 2, 2, 'c'); g.restore(); } });
  },
  puntini(p, gm) { if (!hit.b || p.throwT > 4) return; const n = gm.wd.ents.filter(e => e.bomba && !e.gone).length; if (n > 2) { sfx('no'); return; } p.idle = 0; p.throwT = 16; sfx('menu'); gm.colpi++; gm.wd.ents.push(new Puntino(p.cx + p.face * 8, p.feet - 9, p.face * 1.2 + p.vx * .4)); },
  domanda(p, gm) {
    if (!hit.b || p.throwT > 0 || p.gancio) return; p.idle = 0; p.throwT = 22; sfx('corda'); gm.colpi++; const dr = pad.up && !pad.left && !pad.right;
    tira2(gm, { kind: 'gancio', x: p.cx - 4, y: p.y, vx: dr ? 0 : p.face * 4.4, vy: -4.8, life: 24, pierce: true, hits: new Map(), passo(s, G) {
      const wd = G.wd, tx = Math.floor((s.x + 4) / 16), ty = Math.floor((s.y + 4) / 16), pl = wd.ents.find(e => e.plat && !e.gone && !e.libro && s.x + 4 > e.x && s.x + 4 < e.x + e.w && Math.abs(s.y - e.y) < 8);
      if (pl || wd.isSolid(tx, ty) || wd.isOneWay(tx, ty)) { s.life = 0; const pieno = !pl && wd.isSolid(tx, ty) && wd.isSolid(tx, ty - 1); G.p.gancio = { x: s.x + 4, y: pl ? pl.y - 2 : ty * 16 - 2, su: !pieno, t: 0 }; sfx('leva'); wd.burst(s.x + 4, s.y, 4); }
    }, art(s, X, Y) { corda(p, s.x + 4, s.y + 6, s.x - X, s.y - Y); text('?', X, Y, 'r', 'k'); } });
  },
  macchina(p, gm) {
    p.caldo = p.caldo || 0; if (p.fuma > 0) { if (hit.b) { sfx('vuoto'); gm.pop(p.cx, p.y - 10, 'SCOTTA!', 'o'); } return; } if (!pad.b) return; p.idle = 0; if (p.throwT > 0) return; p.throwT = 6; posa(p, 'scrive', 9); p.caldo += 8; sfx('scatto2'); gm.colpi++;
    tira2(gm, { kind: 'tasto', x: p.cx + p.face * 12 - 4, y: p.y + (p.low ? 3 : 11), vx: p.face * 4.4, vy: rnd(1) - .5, life: 34, dmg: .5, ch: 'QWERTYUIOPASDFGHJKLZXCVBNM'[Math.floor(rnd(26))], passo(s, G) { if (solido(G.wd, s.x + 4, s.y + 4)) { s.life = 0; G.wd.part(s.x + 4, s.y + 4, 0, 0, 8, { f: 'scintilla' }); } }, art(s, X, Y) { rect(X - 1, Y - 1, 10, 9, 'e'); text(s.ch, X, Y, 'k'); } });
    if (p.caldo >= 100) { p.fuma = 110; p.caldo = 0; sfx('schiuma'); gm.pop(p.cx, p.y - 14, 'SURRISCALDATA!', 'r'); }
  },
  // ---------- armi di Beatrice ----------
  basso(p, gm) {
    if (!hit.b || p.throwT > 4) return; p.idle = 0; p.throwT = 28; posa(p, 'basso', 24); gm.colpi++; nota(0, true); gm.wd.shake = Math.max(gm.wd.shake, 5);
    tira2(gm, { kind: 'bassa', x: p.cx + (p.face > 0 ? 6 : -24), y: p.feet - 26, w: 18, h: 24, vx: p.face * 1.75, life: 66, dmg: 2, pierce: true, hits: new Map(), passo(s, G) { for (const e of G.wd.ents) if (!e.gone && (e.enemy || e.cassa) && overlap(s, e)) { const gr = e.ground; G.wd.move(e, sign(s.vx) * (e.cassa ? 1.75 : 1.4), 0); e.ground = gr; } if (solido(G.wd, s.x + 9, s.y + 10)) { G.wd.breakAt(s.x + 9, s.y + 10, 14); s.life = 0; } }, art(s, X, Y, t) { const f = sign(s.vx); for (let i = 0; i < 3; i++) { const r = 11 - i * 3 + ((t >> 2) & 1), x = X + 9 - f * i * 5; for (let a = -1.2; a <= 1.2; a += .24) rect(x + Math.cos(a) * r * f, Y + 12 + Math.sin(a) * r, 2, 2, 'cun'[i]); } } });
  },
  asta(p, gm) {
    if (!hit.b || p.throwT > 4) return; p.idle = 0; p.throwT = 26; posa(p, 'asta0', 24); p.giraA = 24; gm.colpi++; sfx('aureola');
    tira2(gm, { kind: 'giro', x: p.cx - 27, y: p.y - 4, w: 54, h: 36, life: 24, dmg: 1, pierce: true, hits: new Map(), passo(s, G) { s.x = p.cx - 27; s.y = p.y - 4; if (s.t === 12) s.hits.clear(); for (const q of G.wd.shots) if (q.from === 'e' && !q.hard && overlap(s, q)) rimanda(q, G); }, art(s, X, Y, t) { const a = t * .52; for (const k of [0, Math.PI]) for (let r = 8; r < 27; r += 4) rect(X + 27 + Math.cos(a + k) * r - 1, Y + 18 + Math.sin(a + k) * r * .55 - 1, 4, 3, r > 21 ? 'w' : 'd'); } });
  },
  plettri(p, gm) { if (!hit.b || p.throwT > 4 || gm.wd.shots.filter(s => s.pl).length > 5) return; p.idle = 0; p.throwT = 17; nota(p.letter++ % 6); gm.colpi++; for (const v of [-.9, 0, .9]) tira2(gm, { kind: 'corda', pl: 1, f: 'plettro', noflip: true, x: p.cx + p.face * 10 - 4, y: p.y + (p.low ? 5 : 11), vx: p.face * 4.3, vy: v, life: 24 }); },
  // ---------- armi di Virgilio ----------
  eneide(p, gm) {
    if (!hit.b || p.throwT > 0) return; p.idle = 0; p.throwT = 46; posa(p, 'tira', 22); sfx('remo'); gm.colpi++; const f = p.face;
    tira2(gm, { kind: 'eneide', x: p.cx + (f > 0 ? 2 : -20), y: p.y - 2, w: 18, h: 14, vx: f * 2.4, vy: -1.8, g: .17, life: 150, dmg: 5, pierce: true, hits: new Map(), passo(s, G) { if (!s.giu && s.vy > 0 && (solido(G.wd, s.x + 9, s.y + 14) || G.wd.isOneWay(Math.floor((s.x + 9) / 16), Math.floor((s.y + 14) / 16)))) { s.giu = 1; s.y = Math.floor((s.y + 14) / 16) * 16 - 14; s.vx = s.vy = s.g = 0; s.life = 46; s.dmg = 0; s.x -= 8; s.w = 34; s.hits.clear(); s.dmg = 2; G.wd.shake = 12; sfx('tonfo'); G.buzz(40); G.wd.breakAt(s.x + 17, s.y + 8, 22); for (let i = 0; i < 6; i++) G.wd.part(s.x + 17, s.y + 12, rnd(4) - 2, -rnd(2), 26, { ch: 'ARMAVI'[i], c: 'e', g: .1 }); } if (s.giu > 0 && ++s.giu === 5) { s.x += 8; s.w = 18; s.dmg = 0; s.y -= 200; s.ombraY = 200; } }, art(s, X, Y, t) { const y = Y + (s.ombraY || 0); if (s.giu && s.life < 14 && s.life & 2) return; spr('icone/eneide', X + (s.w - 16) / 2, y - 1, f < 0, null, !s.giu && (t >> 3) & 1); } });
  },
  bandierina(p, gm) { if (!hit.b || p.throwT > 4) return; const wd = gm.wd, v = wd.ents.find(e => e.bandiera && !e.gone); if (v) v.gone = true; p.idle = 0; p.throwT = 20; posa(p, 'bandiera', 18); sfx('trombetta'); gm.colpi++; wd.ents.unshift(new Bandiera(p.cx, p.feet)); gm.pop(p.cx, p.y - 14, 'DA QUESTA PARTE!', 'y'); },
  megafono(p, gm) {
    if (!hit.b || p.throwT > 0) return; if (p.mega > 0) { sfx('no'); gm.pop(p.cx, p.y - 12, 'RIPRENDO FIATO', 'l'); return; } p.idle = 0; p.throwT = 30; p.mega = 260; posa(p, 'megafono', 44); sfx('telefono'); gm.colpi++; const wd = gm.wd; let n = 0; for (const e of wd.ents) if (e.enemy && !e.gone && e.x > wd.cam.x - 20 && e.x < wd.cam.x + W + 20) { e.fermo = 130; n++; } wd.shots = wd.shots.filter(s => s.from !== 'e' || s.hard); gm.annuncio = { s: ANNUNCI[Math.floor(rnd(ANNUNCI.length))], t: 130 }; if (n > 3) gm.trofeo('annuncio');
  },
  vortice(p, gm) {
    if (p.vort > 0) { if (!pad.b || --p.vort === 0) { p.vort = 0; p.throwT = 26; return; } p.idle = 0; posa(p, 'vortice', 3); if (p.vort % 9 === 0) sfx('plana'); const wd = gm.wd; if (!p.ground) p.vy = Math.min(p.vy, .7);
      for (const e of wd.ents) { if (e.gone) continue; const dx = p.cx - e.x - e.w / 2, dy = p.cy - e.y - e.h / 2, d = Math.hypot(dx, dy) || 1; if (d > 96) continue; if (e.item && e.c !== 'P' && e.c !== 'O') { e.x += dx / d * 3; e.y += dy / d * 3; e.by = e.y; } else if (e.enemy && !e.ghost && e.w <= 18 && e.h <= 21) { e.x += dx / d * 1.1; if (e.vy === undefined || !e.ground) e.y += dy / d * .8; if (d < 26 && p.vort % 12 === 0) e.hurt(1, sign(dx) || 1, gm, 'lume'); } }
      if (p.vort % 3 === 0) { const a = rnd(6.28); wd.part(p.cx + Math.cos(a) * 60, p.cy + Math.sin(a) * 34, -Math.cos(a) * 3, -Math.sin(a) * 1.7, 18, { c: 'w', s: 1 }); } p.inv = Math.max(p.inv, 3); return; }
    if (hit.b && p.throwT === 0) { p.vort = 62; gm.colpi++; sfx('plana'); }
  },
});
const ANNUNCI = ['ATTENZIONE. OGGI SI RICORDA CHE IERI ERA IERI.', 'IL SIGNORE CON LA TOGA È ATTESO ALLA TOGA.', 'INFORMIAMO CHE QUESTO ANNUNCIO STA PER FINIRE. FORSE.', 'SI PREGA DI NON CORRERE. NEMMENO COL PENSIERO.', 'ARTICOLO UNO, COMMA UNO, PRIMO CAPOVERSO, PREMESSA…', 'CANTO PRIMO. IN LATINO. TUTTO. SENZA PAUSE.'];
const corda = (p, x, y, ox, oy) => { const a = p.cx, b = p.y + 8, n = Math.ceil(Math.hypot(x - a, y - b) / 5); for (let i = 0; i <= n; i++) rect(a + (x - a) * i / n - ox, b + (y - b) * i / n - oy, 2, 2, i & 1 ? 'B' : 'e'); };
export function rimanda(q, gm) { q.from = 'p'; q.vx = -(q.vx || -gm.p.face) * 1.4; q.vy = (q.vy || 0) * -.6; q.g = 0; q.dmg = 2; q.life = 90; q.pierce = false; q.hits = null; q.tocca = null; sfx('scudo'); gm.wd.part(q.x + 4, q.y + 4, 0, 0, 12, { f: 'scintilla' }); gm.stat('rimandi'); }

// ---------- cose che restano in giro ----------
class Puntino {
  constructor(x, y, vx) { this.bomba = true; this.x = x - 5; this.y = y; this.w = 10; this.h = 9; this.vx = vx; this.vy = -1.6; this.t = 0; }
  step(gm) { const wd = gm.wd; this.t++; this.vy = Math.min(this.vy + .22, 4); wd.move(this, this.vx, this.vy); if (this.ground) { this.vy = 0; this.vx *= .8; } if (this.hitX) this.vx *= -.5; if (this.t === 40 || this.t === 54 || this.t === 68) sfx('menu'); if (this.t < 96) return; this.gone = true; sfx('boom'); wd.shake = 14; gm.buzz(50); wd.breakAt(this.x + 5, this.y, 34); tira2(gm, { kind: 'scoppio', x: this.x - 27, y: this.y - 32, w: 64, h: 50, life: 6, dmg: 3, pierce: true, hits: new Map(), art(s, X, Y, t) { const r = 14 + t * 5; for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; rect(X + 32 + Math.cos(a) * r - 2, Y + 30 + Math.sin(a) * r * .8 - 2, 5, 5, 'yowr'[(i + t) & 3]); } } }); for (let i = 0; i < 8; i++) wd.part(this.x + 5, this.y, rnd(5) - 2.5, -1 - rnd(3), 34, { ch: '.', c: 'w', g: .14 }); }
  draw(gm, cx, cy) { const X = this.x - cx, Y = this.y - cy, n = this.t < 40 ? 0 : this.t < 54 ? 1 : this.t < 68 ? 2 : 3; spr('icone/puntino', X - 1, Y - 1, false, this.t > 82 && this.t & 2 ? PAL.w : null); for (let i = 0; i < n; i++) rect(X - 1 + i * 5, Y - 9, 3, 3, 'w'); }
}
class Bandiera {
  constructor(x, y) { this.bandiera = this.deco = true; this.x = x; this.y = y; this.w = 1; this.h = 1; this.t = 0; }
  step(gm) { if (++this.t > 340) { this.gone = true; gm.wd.part(this.x, this.y - 12, 0, 0, 16, { f: 'fumo' }); return; } let n = 0; for (const e of gm.wd.ents) if (e.enemy && !e.gone && !e.immune && Math.abs(e.x - this.x) < 136 && Math.abs(e.y + e.h - this.y) < 70) { n++; e.segue = { x: this.x + 16 + n * 20, t: 3 }; } if (n > 2) gm.trofeo('gitanti'); }
  draw(gm, cx, cy) { if (this.t > 280 && (this.t >> 2) & 1) return; const X = this.x - cx, Y = this.y - cy, o = (this.t >> 3) & 1; rect(X - 1, Y - 34, 3, 35, 'k'); rect(X, Y - 33, 1, 34, 'B'); for (let i = 0; i < 12; i++) rect(X + 2 + i, Y - 33 + (i >> 1) + (i + o & 2 ? 1 : 0), 1, 12 - i, 'y'); }
}
class Ampli {
  constructor(x, y) { this.cassa = this.ampli = true; this.w = 20; this.h = 20; this.x = x - 10; this.y = y - 20; this.vy = 0; this.t = 0; }
  step(gm) { const wd = gm.wd, p = gm.p; this.t++; this.vy = Math.min(this.vy + .3, 4); wd.move(this, 0, this.vy); if (this.ground) this.vy = 0; if (this.y > wd.h * 16) this.gone = true; if (p.ground && Math.abs(p.feet - this.y - this.h) < 4 && overlap(this, { x: p.x - 1, y: p.y, w: p.w + 2, h: p.h }) && Math.abs(p.vx) > .4 && sign(p.vx) === sign(this.x + 10 - p.cx)) { wd.move(this, sign(p.vx) * .8, 0); if (p.who === 'bea') posa(p, 'spinge', 3); } }
  draw(gm, cx, cy) { const X = this.x - cx, Y = this.y - cy, b = this.suona > 0 ? (this.suona--, 1) : 0; sprFeet('scena/ampli', X + 10, Y + 21 + b); if (b && this.t & 2) for (let i = 0; i < 3; i++) spr('nota', X + rnd(20), Y - 8 - rnd(10)); }
}
class Piccione {
  constructor(gm, it) { this.it = it; this.x = gm.p.cx - gm.p.face * 190; this.y = 30; this.w = 16; this.h = 12; this.st = 0; this.t = 0; sfx('verso'); }
  step(gm) { this.t++; const p = gm.p, q = this.st ? { x: p.cx - 8, y: p.y - 14 } : { x: this.it.x, y: this.it.y - 10 }, dx = q.x - this.x, dy = q.y - this.y, d = Math.hypot(dx, dy) || 1, v = 3.6; this.face = sign(dx) || 1; this.x += dx / d * Math.min(v, d); this.y += dy / d * Math.min(v, d); if (this.st && this.it && !this.it.gone) { this.it.x = this.x; this.it.y = this.it.by = this.y + 9; } if (d < 7) { if (!this.st) { this.st = 1; if (this.it.gone) this.gone = true; sfx('rima'); } else if (this.st === 1) { if (!this.it.gone) this.it.take(gm); this.st = 2; this.gone = true; gm.wd.burst(this.x, this.y, 6, 'piuma'); } } if (this.t > 500) this.gone = true; }
  draw(gm, cx, cy) { sprFeet('comparse/piccione' + ((this.t >> 2) & 1), this.x + 8 - cx, this.y + 12 - cy, this.face > 0); }
}

// ---------- oggetti: SU + D ----------
const FA = {
  cantuccio(p, gm) { p.invis = 480; sfx('svanisce'); gm.pop(p.cx, p.y - 12, 'GNAM… SSSH!', 'c'); return true; },
  specchio(p, gm) { p.specchio = 480; sfx('luce'); gm.pop(p.cx, p.y - 12, 'SPECCHIO RIFLESSO', 'c'); return true; },
  gomma(p, gm) {
    const wd = gm.wd, tx = Math.floor(p.cx / 16), ty = Math.floor((p.feet - 4) / 16); let n = 0;
    for (let i = 1; i < 6 && !n; i++) for (let j = -2; j <= 1; j++) { const x = tx + p.face * i, y = ty + j, c = wd.at(x, y); if (c === '^' || c === 'X' || c === '_') { for (let a = 0; a < 5; a++) for (let b = -2; b <= 2; b++) if (wd.at(x + p.face * a, y + b) === c && wd.grid[y + b]) { wd.grid[y + b][x + p.face * a] = c === '_' ? '#' : '.'; wd.part((x + p.face * a) * 16 + 8, (y + b) * 16 + 8, rnd(2) - 1, -rnd(1), 30, { c: 'p', s: 2, g: .05 }); n++; } break; } }
    if (!n) { const e = wd.ents.filter(q => q.enemy && !q.gone && !q.immune && (q.x - p.cx) * p.face > 0 && Math.abs(q.x - p.cx) < 110).sort((a, b) => Math.abs(a.x - p.cx) - Math.abs(b.x - p.cx))[0]; if (e) { e.gone = e.s.dead = true; for (let i = 0; i < 14; i++) wd.part(e.x + rnd(e.w), e.y + rnd(e.h), rnd(2) - 1, -rnd(1), 34, { c: 'pwl'[i % 3], s: 2, g: .05 }); gm.kill(e, e.s.c); n = 1; } }
    if (!n) return false; sfx('struscia'); gm.pop(p.cx + p.face * 24, p.y - 12, 'CANCELLATO!', 'p'); return true;
  },
  segnalibro(p, gm) { if (gm.segnato || !p.ground || gm.arena || p.ride) { gm.pop(p.cx, p.y - 12, gm.segnato ? 'UNO PER LIVELLO!' : 'NON QUI', 'l'); return false; } gm.segnato = { x: p.cx, y: p.feet }; gm.check = { x: p.cx, y: p.feet }; sfx('spray'); gm.pop(p.cx, p.y - 14, 'SI RIPARTE DA QUI', 'r'); return true; },
  clessidra(p, gm) { if (!p.nastro || p.nastro.length < 20) return false; p.riavvolge = p.nastro.length - 1; sfx('gomma'); gm.pop(p.cx, p.y - 12, 'INDIETRO…', 'c'); return true; },
  aereo(p, gm) { if (p.low || p.aereo) return false; p.aereo = 210; p.vy = -2.4; sfx('plana'); return true; },
  fischietto(p, gm) { const it = gm.wd.ents.filter(e => e.item && !e.gone && e.c !== '$').concat(gm.wd.ents.filter(e => e.item && !e.gone && e.c === '$')).sort((a, b) => (a.c === '$') - (b.c === '$') || Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]; if (!it) { gm.pop(p.cx, p.y - 12, 'NESSUN PICCIONE RISPONDE', 'l'); return false; } sfx('telefono'); gm.wd.ents.push(new Piccione(gm, it)); return true; },
  tappo(p, gm) { const e = gm.wd.ents.filter(q => !q.gone && (q.getto || (q.enemy && 'τπcριdnω'.includes(q.s.c))) && !q.tappo && Math.abs(q.x - p.cx) < 90 && Math.abs(q.y - p.y) < 60).sort((a, b) => Math.abs(a.x - p.cx) - Math.abs(b.x - p.cx))[0]; if (!e) { gm.pop(p.cx, p.y - 12, 'NIENTE DA TAPPARE', 'l'); return false; } e.tappo = 1; sfx('fiorino'); gm.pop(e.x + e.w / 2, e.y - 10, 'POC!', 'B'); return true; },
  aglio(p, gm) { p.aglio = 900; sfx('bla'); gm.pop(p.cx, p.y - 12, 'CHE ALITO!', 'g'); return true; },
};
export function usaOggetto(p, gm) {
  const id = tasca(); if (!id) { sfx('no'); gm.pop(p.cx, p.y - 12, 'BORSA VUOTA', 'l'); return; } if (!FA[id](p, gm)) { sfx('no'); return; } save.borsa[id]--; gm.stat('oggetti'); if ((save.stat.oggetti | 0) >= 10) gm.trofeo('tascapane'); storeSave();
}
// Oggetti trovati in giro: escono dai libri e dai nemici.
PRESI['*'] = (gm, it) => { const id = it.s.ogg; save.borsa[id] = (save.borsa[id] | 0) + 1; if (!save.tasca) save.tasca = id; sfx('pagina'); gm.pop(gm.p.cx, gm.p.y - 8, DI(id)[1], 'c'); if (!save.visti.tasca) { save.visti.tasca = 1; gm.guidaV = { t: 300, r: ['oggetto', 'UN OGGETTO! {su} + {d} LO USI. IN PAUSA, ALLA VOCE BORSA, SCEGLI QUALE.'] }; } };
export function regalo(gm, x, y) { const q = OGGETTI[Math.floor(rnd(OGGETTI.length))], it = new Item({ c: '*', ogg: q[0], x, y, temp: true }, icona(q[2]), [rnd(1.4) - .7, -3.4]); gm.wd.ents.push(it); return it; }

// ---------- ogni passo: effetti che durano ----------
export function dopoPasso(p, gm) {
  const wd = gm.wd; for (const k of ['comboF', 'posaT', 'mega', 'invis', 'specchio', 'aglio', 'giraA', 'fuma']) if (p[k] > 0) p[k]--; if (p.caldo > 0 && !pad.b) p.caldo = Math.max(0, p.caldo - 1.4); if (p.fuma > 0 && p.fuma % 6 === 0) wd.part(p.cx + p.face * 10, p.y + 10, rnd(1) - .5, -1, 24, { f: 'fumo' });
  if (gm.annuncio && --gm.annuncio.t < 0) gm.annuncio = null; if (p.dead) { p.gancio = null; p.aereo = 0; p.tuffo = 0; p.martello = 0; p.riavvolge = 0; return; }
  if (p.spinta > 0) { p.spinta--; const gr = p.ground; wd.move(p, p.face * 2.4, 0); p.ground = gr; }
  // Martello: si alza, poi cade.
  if (p.martello) { const k = p.martello++; p.vx *= .7; posa(p, k < 17 ? 'martello0' : 'martello1', 2); if (k === 17) { sfx('botta'); wd.shake = 12; gm.buzz(50); const x = p.cx + p.face * 18; wd.breakAt(x, p.feet - 10, 20); tira2(gm, { kind: 'urto', x: x - 14, y: p.feet - 26, w: 28, h: 28, life: 5, dmg: 4, pierce: true, hits: new Map(), vx: p.face * .01, art() { } }); if (p.ground) for (const d of [-1, 1]) tira2(gm, { kind: 'urto', x: x - 6 + d * 12, y: p.feet - 14, w: 12, h: 13, vx: d * 2.8, life: 22, dmg: 2, pierce: true, hits: new Map(), passo(s, G) { if (!solido(G.wd, s.x + 6, s.y + 18) || solido(G.wd, s.x + 6, s.y + 6)) s.life = 0; }, art(s, X, Y, t) { const h = 6 + (t & 3) * 2; for (let i = 0; i < 3; i++) rect(X + i * 4, Y + 13 - h + i * 2, 4, h - i * 2, 'yow'[i]); } }); gm.pop(x, p.feet - 40, 'BAM!', 'y'); } if (k > 36) p.martello = 0; }
  // Rampino: la corda tira su.
  if (p.gancio) { const q = p.gancio, tx = q.x, ty = q.su ? q.y - p.h : q.y + 18, dx = tx - p.cx, dy = ty - p.y, d = Math.hypot(dx, dy) || 1; q.t++; p.vy = 0; p.vx = 0; p.ground = false; const v = Math.min(5, d); const oy = p.y, ox = p.x; if (q.su) { p.x += dx / d * v; p.y += dy / d * v; if (!wd.fits(p.x, p.y + p.h, p.w, p.h - 6)) { p.x = ox; if (!wd.fits(p.x, p.y + p.h, p.w, p.h - 6)) { p.y = oy; q.t += 6; } } } else wd.move(p, dx / d * v, dy / d * v); if (d < 6 || q.t > 44) { p.gancio = null; p.vy = d < 6 && q.su ? -1.2 : -2.6; p.bounced = true; p.coyote = 5; } }
  // Aeroplanino: avanti da solo, su e giù si guida.
  if (p.aereo > 0) { p.aereo--; const sw = p.aereo > 186 ? -1.9 : pad.up ? -1.5 : pad.down ? 1.7 : .25; p.vy = 0; const y0 = p.y; wd.move(p, p.face * 1.1, sw); p.vx = p.face * 1.5; p.ground = false; p.jumps = 0; if (p.y < 22) p.y = 22; if (p.aereo % 8 === 0) wd.part(p.cx - p.face * 16, p.y + 24, -p.face, 0, 14, { c: 'w', s: 1 }); if (p.hitX || hit.a || (sw > 0 && Math.abs(p.y - y0) < .05) || !p.aereo) { p.aereo = 0; p.vy = -2.6; p.bounced = true; sfx('pagina2'); wd.part(p.cx, p.feet, 0, 0, 16, { f: 'fumo' }); } }
  // Lancio nel pubblico.
  if (p.tuffo > 0) { p.tuffo++; p.inv = Math.max(p.inv, 5); if (p.ground && p.tuffo > 3) { p.tuffo = 0; sfx('atterra'); } else { if (p.vy > 0) p.vy = Math.min(p.vy + .15, 4.4); const z = { x: p.x - 9, y: p.y + 12, w: p.w + 18, h: 18 }; if (p.vy > 0) { let ok = false; for (const e of wd.ents) if (e.enemy && !e.gone && !e.ghost && overlap(z, e)) { e.hurt(2, p.face, gm); ok = true; break; } if (!ok && gm.boss) for (const B of gm.boss.parti || [gm.boss]) if (!B.gone && B.vuln && overlap(z, B)) { B.hurt(1, gm, { kind: 'tuffo' }); ok = true; break; } if (ok) { p.vy = -4.7; p.bounced = true; p.jumps = 0; p.rimb = (p.rimb | 0) + 1; nota(p.rimb % 6); gm.pop(p.cx, p.y - 10, 'OLÉ' + (p.rimb > 1 ? ' X' + p.rimb : '') + '!', 'p'); if (p.rimb >= 4) gm.trofeo('pogo'); } } } } else p.rimb = 0;
  // Riavvolgere: si rifanno i passi al contrario.
  if (p.riavvolge > 0) { p.riavvolge -= 2; const q = p.nastro[Math.max(0, p.riavvolge)]; p.x = q.x; p.y = q.y; p.face = q.f; p.vx = p.vy = 0; p.inv = Math.max(p.inv, 6); p.hp = Math.max(p.hp, q.hp); if (p.riavvolge % 6 === 0) wd.part(p.cx, p.cy, 0, 0, 12, { f: 'fumo' }); if (p.riavvolge <= 0) { p.riavvolge = 0; p.nastro = []; p.inv = 50; if (p.low !== q.low) p.setLow(q.low); } }
  else if (gm.t % 2 === 0) { p.nastro = p.nastro || []; p.nastro.push({ x: p.x, y: p.y, f: p.face, hp: p.hp, low: p.low }); if (p.nastro.length > 90) p.nastro.shift(); }
  // Specchio: rimanda colpi e lampi. Aglio: spinge via tutti.
  if (p.specchio > 0) { for (const s of wd.shots) if (s.from === 'e' && !s.hard && Math.abs(s.x + s.w / 2 - p.cx) < 18 && Math.abs(s.y + s.h / 2 - p.cy) < 24) rimanda(s, gm); if (p.bollo > 0 && p.bolloF !== 'modulo') { p.bollo = 0; sfx('luce'); for (const e of wd.ents) if (e.enemy && !e.gone && Math.abs(e.x - p.cx) < 140) e.fermo = 160; gm.pop(p.cx, p.y - 12, 'SORRIDA LEI!', 'c'); } }
  if (p.aglio > 0) for (const e of wd.ents) if (e.enemy && !e.gone && !e.immune) { const dx = e.x + e.w / 2 - p.cx; if (Math.abs(dx) < 54 && Math.abs(e.y + e.h - p.feet) < 50) { const gr = e.ground; wd.move(e, (sign(dx) || 1) * 1.6, 0); e.ground = gr; if (gm.t % 24 === 0) wd.part(e.x + e.w / 2, e.y - 4, 0, -.5, 20, { ch: '!', c: 'g' }); } }
  if (p.invis > 0 && p.invis % 60 === 0) { sfx('struscia'); wd.part(p.cx + p.face * 6, p.y + 12, p.face * .5, -.4, 16, { c: 'B', s: 1 }); }
}
// Prima dell'attacco: mosse speciali e cose che si annullano a vicenda.
export function primaDiAttacco(p, gm) {
  if (p.riavvolge > 0 || p.gancio || p.martello) return true; if (p.gallina > 0) { if (hit.b) { sfx('miao'); gm.pop(p.cx, p.y - 8, 'COCCODÈ!', 'y'); } return true; }
  if (hit.d && pad.up && !p.angel && p.charge === 0) { hit.d = false; p.niente = 12; usaOggetto(p, gm); return true; } if (p.niente > 0) { p.niente--; if (pad.d) { p.niente = 2; return true; } }
  if (p.who === 'bea' && hit.b && pad.down && save.armi.tuffo && !p.ground && !p.tuffo) { hit.b = false; p.tuffo = 1; p.vy = Math.max(p.vy, 1.5); sfx('ululato'); gm.pop(p.cx, p.y - 12, 'PRENDETEMI!', 'p'); return true; }
  if (p.who === 'bea' && hit.b && pad.down && p.ground && save.armi.ampli) { hit.b = false; const v = gm.wd.ents.find(e => e.ampli && !e.gone); if (v) { v.gone = true; gm.wd.part(v.x + 10, v.y + 10, 0, 0, 16, { f: 'fumo' }); } if (!v || Math.abs(v.x + 10 - p.cx) > 40) gm.wd.ents.push(new Ampli(p.cx + p.face * 18, p.feet)); sfx('leva'); return true; }
  if (p.tuffo > 0 || p.aereo > 0) return p.tuffo > 0; if ((hit.b || hit.d) && p.invis > 0) { p.invis = 0; sfx('schiuma'); gm.pop(p.cx, p.y - 12, 'CRUNCH! TI HANNO SENTITO', 'o'); } return false;
}
// Vicino all'amplificatore tutto quello che Beatrice suona vale doppio.
export function amplifica(p, gm, n0) { if (p.who !== 'bea') return; const a = gm.wd.ents.find(e => e.ampli && !e.gone && Math.abs(e.x + 10 - p.cx) < 92 && Math.abs(e.y - p.y) < 70), S = gm.wd.shots; if (!a || S.length <= n0) return; a.suona = 14; for (let i = n0; i < S.length; i++) if (S[i].from === 'p') { S[i].dmg *= 2; S[i].gold = false; S[i].doppio = 1; if (S[i].life < 90) S[i].life = Math.round(S[i].life * 1.4); } }
export const pesoBorsa = () => { const n = quantaRoba(); return n > 6 ? Math.min(.1, (n - 6) * .015) : 0; };

// ---------- quello che si vede addosso ----------
export function sottoEroe(p, X, Y) { if (p.aereo > 0 && !(p.who === 'dante')) { spr('scena/aereo', X - 18, Y - 14, p.face < 0); } if (p.gancio) corda(p, p.gancio.x, p.gancio.y + 4, p.cx - X, p.feet - Y + 1); }
export function sopraEroe(p, X, Y) {
  if (p.aglio > 0 && (p.aglio > 120 || (p.aglio >> 2) & 1)) { spr('icone/aglio', X - 7, Y - 20); if (p.anim % 20 < 10) for (let i = 0; i < 3; i++) rect(X - 14 + i * 13, Y - 34 - ((p.anim >> 2) & 3) - i % 2 * 3, 2, 3, 'g'); }
  if (p.specchio > 0 && (p.specchio > 90 || (p.specchio >> 2) & 1)) { const a = p.anim * .09; spr('icone/specchio', X + Math.cos(a) * 17 - 7, Y - 24 + Math.sin(a) * 6); }
  if (p.lana && p.shield && !p.low) { rect(X - 6, Y - 19, 12, 10, 'k'); for (let i = 0; i < 8; i++) rect(X - 5, Y - 18 + i, 10, 1, i & 2 ? 'e' : 'w'); rect(X - 1, Y - 16, 3, 3, 'r'); } else if (!p.shield) p.lana = 0;
  if (p.caldo > 20 || p.fuma > 0) { const k = p.fuma > 0 ? p.fuma / 110 : p.caldo / 100; rect(X - 13, Y - 44, 26, 4, 'k'); rect(X - 12, Y - 43, 24 * k, 2, p.fuma > 0 ? 'l' : k > .7 ? 'r' : 'o'); }
  if (p.giraA > 0 && p.giraA < 24) return;
}
export function hudArmi(p, gm) {
  const id = tasca(), a = inMano(p.who); let y = 28; if (a && !gm.boss || id) { if (a) { const q = ARMI[p.who].find(z => z[0] === a); if (q) { rect(2, y, 18, 18, 'k'); rect(3, y + 1, 16, 16, 'd'); centra(q[2], 11, y + 9); y += 20; } } if (id) { rect(2, y, 18, 18, 'k'); rect(3, y + 1, 16, 16, 'n'); centra(DI(id)[2], 11, y + 9); text(String(save.borsa[id]), 14, y + 11, 'w', 'k'); } }
  if (gm.annuncio) { const L = wrap(gm.annuncio.s, 34); panel(16, 24, W - 32, 12 + L.length * 10, 'r', 'k'); L.forEach((s, i) => textC(s, 30 + i * 10, 'e')); }
}
const centra = (n, x, y) => { const f = icona(n); if (!hasFrame(f)) return; const [w, h] = frameSize(f); if (w > 17 || h > 17) { const k = 15 / Math.max(w, h); g.save(); g.translate(Math.round(x - w * k / 2), Math.round(y - h * k / 2)); g.scale(k, k); spr(f, 0, 0); g.restore(); } else spr(f, x - (w >> 1), y - (h >> 1)); };

// ---------- la borsa: si apre dalla pausa, dalla mappa e dalla bottega ----------
export class Borsa {
  constructor(torna) { this.torna = torna; this.t = 0; this.pg = 0; this.i = 0; this.ms = null; app.ui = 'menu'; this.fai(); }
  fai() { const T = [['DANTE', 'dante'], ['BEATRICE', 'bea'], ['VIRGILIO', 'virgilio'], ['OGGETTI', '']]; this.T = T; const w = T[this.pg][1]; this.L = w ? [...ARMI[w], ...sue(w)] : OGGETTI; this.i = clamp(this.i, 0, this.L.length - 1); }
  gira(d) { this.pg = (this.pg + d + 4) % 4; this.i = 0; this.fai(); sfx('menu'); }
  tap(x, y) { if (y < 16 && x > 236) { sfx('menu'); go(this.torna); return false; } if (y < 34) { this.pg = clamp(Math.floor(x / 80), 0, 3); this.i = 0; this.fai(); sfx('menu'); return false; } const k = Math.floor((y - 38) / 11); if (k >= 0 && k < this.L.length && y < 137) { if (this.i === k) return true; this.i = k; sfx('menu'); } return false; }
  premi() {
    const q = this.L[this.i], w = this.T[this.pg][1], id = q[0], ho = !id || save.armi[id]; if (w && ho) { if (MOSSE.includes(q)) { this.msg('È GIÀ TUO'); return; } save.arma[w] = id; sfx('ok'); this.msg(q[1] + ' IN MANO'); storeSave(); return; }
    if (!w && (save.borsa[id] | 0) > 0 && save.tasca !== id) { save.tasca = id; sfx('ok'); this.msg('PRONTO IN TASCA'); storeSave(); return; }
    if (save.florins < q[3]) { sfx('no'); this.msg('MANCANO ' + (q[3] - save.florins) + ' FIORINI', 1); return; } save.florins -= q[3]; sfx('moneta'); if (w) { save.armi[id] = 1; if (!MOSSE.includes(q)) save.arma[w] = id; if (Object.keys(save.armi).length >= 8) trofeo('arsenale'); } else { save.borsa[id] = (save.borsa[id] | 0) + 1; save.tasca = id; } this.msg('CONSEGNATO DAL PICCIONE'); storeSave();
  }
  msg(s, no) { this.ms = { s, t: 80, no }; }
  step() { this.t++; if (this.ms && --this.ms.t < 0) this.ms = null; if (hit.b || hit.start) { sfx('menu'); go(this.torna); return; } if (hit.right) this.gira(1); if (hit.left) this.gira(-1); const n = this.L.length; if (hit.down) { this.i = (this.i + 1) % n; sfx('menu'); } if (hit.up) { this.i = (this.i + n - 1) % n; sfx('menu'); } if (hit.a) this.premi(); }
  draw() {
    rect(0, 0, W, H, '#1c1410'); for (let y = 0; y < H; y += 10) for (let x = (y / 10 & 1) * 10; x < W; x += 20) rect(x, y, 9, 9, '#241a14'); rect(0, 0, W, 15, 'k'); text('LA BORSA', 8, 4, 'y'); spr('soldo', 92, 3); text(String(save.florins), 102, 4, 'w'); { const k = tastoW('b'); tasto('b', W - 38 - k, 2); text('ESCI', W - 34, 4, 'l'); }
    this.T.forEach(([n], i) => { rect(i * 80 + 1, 17, 78, 16, i === this.pg ? 'R' : 'k'); textC(n, 21, i === this.pg ? 'w' : 'l', null, i * 80 + 40); }); const w = this.T[this.pg][1];
    this.L.forEach((q, i) => { const y = 39 + i * 11, sel = i === this.i, ho = w ? !q[0] || save.armi[q[0]] : (save.borsa[q[0]] | 0) > 0, su = w ? !MOSSE.includes(q) && inMano(w) === q[0] : tasca() === q[0] && ho; if (sel) rect(4, y - 2, W - 8, 11, '#4c3420'); if (sel) spr('cursore', 8, y); text(q[1], 20, y, sel ? 'w' : ho ? 'e' : 'l'); const s = w ? (su ? 'IN MANO' : ho ? (MOSSE.includes(q) ? 'TUO' : 'TUA') : q[3] + ' ♦') : (su ? '>' : '') + 'X' + (save.borsa[q[0]] | 0) + '  ' + q[3]; text(s.replace('♦', ''), W - 12 - s.length * 8 + (s.includes('♦') ? -4 : -12), y, su ? 'y' : ho ? 'g' : save.florins >= q[3] ? 'c' : 'd'); if (!ho || !w) spr('soldo', W - 20, y - 1); });
    const q = this.L[this.i]; panel(4, 139, W - 8, 38, 'B', 'k'); rect(10, 144, 28, 28, '#4c3420'); g.save(); g.translate(24, 158); g.scale(1.6, 1.6); centra(q[2], 0, 0); g.restore(); { const L = []; let r = ''; for (const z of q[4].split(' ')) { if ((r + ' ' + z).replace(/\{\w+\}/g, 'XX').length > 33) { L.push(r); r = z; } else r = r ? r + ' ' + z : z; } L.push(r); L.slice(0, 3).forEach((s, i) => { let x = 46; for (const z of s.split(' ')) { const m = /^\{(\w+)\}$/.exec(z); if (m) x += tasto(m[1], x, 143 + i * 10 - 1) + 6; else { text(z, x, 144 + i * 10, 'w'); x += z.length * 8 + 6; } } }); }
    if (this.ms) { const k = this.ms.s.length * 8 + 20, x = (W - k) >> 1; panel(x, 72, k, 24, this.ms.no ? 'r' : 'g', 'k'); textC(this.ms.s, 80, this.ms.no ? 'r' : 'g'); }
  }
}
