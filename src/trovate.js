// Le trovate della 0.1.23: statua che bara, gabbiano ladro, metronomo, virgola gigante, previsioni sbagliate, risate registrate, il tuo fantasma, colori per chi li vede male.
import { g, W, H, PAL, save, storeSave, rect, spr, sprFeet, sprBody, sprPart, text, textC, scritta9, wrap, tondaS, clamp, sign, rnd, overlap, hasFrame, superG, cartone, SUP, apparecchia } from './core.js'; import { figura31 } from './gigante31.js';
import { sfx, nota } from './audio.js';
import { MAKE, Enemy, Item, ENEMY_CHARS, DESTRI9 } from './actors.js';
import { Tipo, butta } from './compagni.js';
import { NOMI_NEMICI } from './mostri.js';
import { OGGETTI, FA } from './armi.js';
import { Faccia } from './quadri.js';
import { Play, trofeo } from './scenes.js';

ENEMY_CHARS.s += 'ႠႡ'; Object.assign(NOMI_NEMICI, { 'Ⴀ': 'STATUA BARA', 'Ⴁ': 'GABBIANO LADRO' });
for (const f of ['bara0', 'bara1', 'bara2', 'bara3', 'gabbiano0', 'gabbiano1', 'gabbiano2']) DESTRI9.add('nemici/' + f);
const lontano23 = (e, gm) => gm.p.cx - e.x - e.w / 2;
const dico23 = (gm, w, n, s) => { gm.fac = new Faccia(w, n, s, 1); gm.facT = 240; };
const uno23 = L => L[Math.floor(rnd(L.length))];
const calmo23 = gm => gm.control && !gm.talk && !gm.win && !gm.p.dead && !gm.taglio && !gm.finale && !gm.domanda && !gm.pause && !gm.scheda && !gm.rapida && !gm.scenaSp;
const tappa23 = gm => gm.i >= 0 && gm.tappa && !gm.arena && !gm.sfida && !gm.def.viaggio && !gm.def.stanza && !gm.def.palestra;

// Quello che succede nel livello finisce sul giornale (71): si azzera quando il livello ricomincia da capo.
export const cronaca23 = {};

// ---------- 16. la statua che bara: si muove solo quando sbatti le palpebre. E giura di no ----------
const GIURA = ['IO? FERMISSIMA', 'È IL VENTO', 'SEI TU CHE TI AVVICINI', 'SONO DI CARRARA', 'CHE SGUARDO!', 'ERO GIÀ QUI. DAL 1300'];
MAKE['Ⴀ'] = s => new Enemy(s, { fr: 'nemici/bara', w: 20, h: 38, hp: 3, statua23: 1, salta: 0, scoperta: 0, fischia: 0, giri23: 0, parola: 'È DI MARMO', para() { return !this.scoperta && !this.salta; },
  ai(gm) {
    this.vy = Math.min((this.vy || 0) + .28, 4.6); gm.wd.move(this, this.salta > 0 ? this.face * 1.9 : 0, this.vy); if (this.ground) this.vy = 0; if (this.y > gm.wd.h * 16 + 30) { this.gone = true; this.s.dead = true; }
    if (this.salta > 0) { if (--this.salta === 0 || this.hitX) { this.salta = 0; this.scoperta = 54; gm.pop(this.x + 10, this.y - 8, 'UFFA', 'l'); } } else if (this.scoperta > 0) { if (--this.scoperta === 0) sfx('atterra'); } else if (this.fischia > 0 && --this.fischia % 16 === 0) gm.wd.part(this.x + 10 + this.face * 12, this.y + 8, this.face * .6, -.4, 34, { f: 'nota' });
  },
  // La chiama la palpebra, a occhi chiusi.
  scatto23(gm) {
    const d = lontano23(this, gm); if (Math.abs(d) > 180 || this.salta || this.scoperta || !this.ground) return; this.face = sign(d) || -1; this.giri23++;
    if (Math.abs(d) < 62) { this.salta = 30; this.vy = -3.1; sfx('ruggito'); gm.pop(this.x + 10, this.y - 10, 'PRESO!', 'r'); return; }
    for (let k = 0; k < 14; k++) { const ax = Math.floor((this.face > 0 ? this.x + this.w + 4 : this.x - 4) / 16), ay = Math.floor((this.y + this.h + 4) / 16); if (!gm.wd.isSolid(ax, ay) && !gm.wd.isOneWay(ax, ay)) break; gm.wd.move(this, this.face * 2, 0); if (this.hitX) break; } this.ground = true;
    if (this.giri23 % 3 === 0) { this.scoperta = 66; sfx('no'); gm.pop(this.x + 10, this.y - 10, 'EHM.', 'y'); } else { this.fischia = 60; if (this.giri23 % 2) gm.pop(this.x + 10, this.y - 10, uno23(GIURA), 'l'); }
  },
  touch(gm) { if (this.salta > 0) { if (gm.p.inv <= 0 && overlap(this, gm.p)) cronaca23.presa = 1; Enemy.prototype.touch.call(this, gm); } else if (this.scoperta > 0 && gm.p.vy > .6 && gm.p.feet - this.y < 11 && overlap(this, gm.p)) Enemy.prototype.touch.call(this, gm); },
  fi() { return this.salta > 0 ? 3 : this.scoperta > 0 ? 1 : this.fischia > 0 ? 2 : 0; } });
function palpebre23(gm) {
  if (gm.bat23 > 0) { gm.bat23--; if (gm.bat23 === 7) for (const e of gm.wd.ents) if (e.statua23 && !e.gone) e.scatto23(gm); return; }
  if (!calmo23(gm) || gm.boss) return; const c = gm.wd.cam.x; if (!gm.wd.ents.some(e => e.statua23 && !e.gone && e.x > c - 20 && e.x < c + W + 10 && Math.abs(lontano23(e, gm)) < 180)) { gm.att23 = 60; return; }
  gm.att23 = (gm.att23 === undefined ? 60 : gm.att23) - 1; if (gm.att23 <= 0) { gm.bat23 = 15; gm.att23 = 120 + Math.floor(rnd(80)); if (!save.visti.palpebra) { save.visti.palpebra = 1; dico23(gm, gm.p.who, 2, 'HO SBATTUTO LE PALPEBRE. QUELLA STATUA NON ERA LÌ.'); } }
}
function disegnaPalpebre(gm) { const t = gm.bat23; if (!(t > 0)) return; const k = Math.min(1, (t > 7 ? 15 - t : t) / 5), h = Math.round(84 * k); g.fillStyle = '#1a0808'; g.beginPath(); g.moveTo(-10, 17); g.lineTo(W + 10, 17); g.lineTo(W + 10, 17 + h * .7); g.quadraticCurveTo(160, 17 + h * 1.28, -10, 17 + h * .7); g.fill(); g.beginPath(); g.moveTo(-10, H); g.lineTo(W + 10, H); g.lineTo(W + 10, H - h * .7); g.quadraticCurveTo(160, H - h * 1.28, -10, H - h * .7); g.fill(); }

// ---------- 21. il gabbiano ladro: prende l'arma e la porta al nido ----------
const rendi23 = (gm, x, y) => { const R = save.rubata23; save.rubata23 = null; if (!R) return; if (R.a) { save.arma = save.arma || {}; save.arma[R.w] = R.a; gm.pop(x, y - 12, 'ARMA RIPRESA!', 'g'); } for (let i = 0; i < Math.min(10, R.n || 0); i++) butta(gm, '$', x, y, (i - 4) * .4, -3 - (i & 1) * .6); sfx('trofeo'); storeSave(); };
MAKE['Ⴁ'] = s => new Enemy(s, { fr: 'nemici/gabbiano', w: 22, h: 16, hp: 2, st: 0, k: 0, gabbiano23: 1,
  ai(gm) {
    const p = gm.p, d = lontano23(this, gm); this.k++;
    if (this.st === 0) { this.x = this.x0 + Math.sin(this.t * .018) * 70; this.y = this.y0 - 44 + Math.sin(this.t * .05) * 8; this.face = Math.cos(this.t * .018) > 0 ? 1 : -1; if (Math.abs(d) < 116 && this.k > 70 && calmo23(gm) && !save.rubata23) { this.st = 1; this.k = 0; sfx('verso'); gm.pop(this.x + 11, this.y - 8, 'GNEC GNEC!', 'w'); } }
    else if (this.st === 1) { const dy = p.y - 2 - this.y, L = Math.hypot(d, dy) || 1; this.x += d / L * 2.1; this.y += dy / L * 2.1; this.face = sign(d) || 1; if (p.inv <= 0 && !p.dead && overlap(this, p) && !(p.vy > .6 && p.feet - this.y < 11)) this.ruba23(gm); else if (this.k > 170) { this.st = 0; this.k = 0; this.x0 = this.x; this.y0 = this.y + 44; } }
    else if (this.st === 2) { const n = gm.wd.ents.find(e => e.nido23) || { x: this.x0, y: this.y0 - 60 }, dx = n.x - this.x - 11, dy = n.y - 18 - this.y, L = Math.hypot(dx, dy) || 1; this.x += dx / L * 1.7; this.y += dy / L * 1.7; this.face = sign(dx) || 1; if (L < 5) { this.st = 3; this.k = 0; sfx('sbadiglio'); } }
    else { this.y = (gm.wd.ents.find(e => e.nido23) || { y: this.y + 18 }).y - 18; this.face = 1; if (this.k % 200 === 60) gm.pop(this.x + 11, this.y - 16, uno23(['TUTTO MIO', 'PATRIMONIO DI FAMIGLIA', 'CHI TROVA TIENE']), 'l'); }
  },
  ruba23(gm) { const p = gm.p, w = p.who, a = (save.arma || {})[w]; this.st = 2; this.k = 0; p.inv = 50; sfx('no'); if (a) { save.arma[w] = ''; save.rubata23 = { w, a }; gm.pop(p.cx, p.y - 14, 'LA MIA ARMA!', 'r'); } else { const n = Math.min(10, save.florins | 0); save.florins -= n; save.rubata23 = { w, n }; gm.pop(p.cx, p.y - 14, n ? '-' + n + ' FIORINI!' : 'NON HO NIENTE!', 'r'); } dico23(gm, p.partner || w, p.partner === 'virgilio' ? 2 : 3, 'LADRO CON LE PIUME! SEGUILO: AVRÀ UN NIDO, LASSÙ.'); gm.stat('furti23'); cronaca23.furto = 1; },
  touch(gm) { if (this.st < 3 && gm.p.vy > .6) Enemy.prototype.touch.call(this, gm); }, dopo(gm) { if (this.st >= 2) rendi23(gm, this.x + 11, this.y); },
  fi() { return this.st === 3 ? 3 : this.st === 2 && (this.t >> 3) & 1 ? 2 : (this.t >> 3) & 1; } });
MAKE['Ⴂ'] = s => new Tipo(s, { nido23: 1, raggio: 22, alto: 40, guarda: false, fatto() { return !!s.fatto; }, fr() { return 'nemici/gabbiano3'; }, draw(gm, cx, cy) { const casa = gm.wd.ents.find(e => e.gabbiano23 && e.st === 3 && !e.gone), X = this.x - cx, Y = this.y - cy + 1; if (X < -60 || X > W + 60) return; if (!casa) { g.save(); g.beginPath(); g.rect(X - 24, Y - 14, 48, 16); g.clip(); sprFeet('nemici/gabbiano3', X, Y); g.restore(); } if (this.pronto) text('?', X - 4, Y - 44 + ((this.t >> 4) & 1), 'y', 'k'); }, usa(gm) {
  s.fatto = true; const e = gm.wd.ents.find(q => q.gabbiano23 && !q.gone && q.st >= 2); if (e) { e.gone = true; e.s.dead = true; for (let i = 0; i < 10; i++) gm.wd.part(this.x + rnd(20) - 10, this.y - 16, rnd(3) - 1.5, -1 - rnd(1.5), 50, { c: 'w', s: 2, g: .03 }); gm.pop(this.x, this.y - 40, 'SCIÒ!', 'w'); trofeo('nido'); cronaca23.nido = 1; rendi23(gm, this.x, this.y - 16); } else { gm.pop(this.x, this.y - 34, 'UN CUCCHIAIO, UN CALZINO…', 'l'); for (let i = 0; i < 4; i++) butta(gm, '$', this.x, this.y - 16, (i - 1.5) * .6, -3); sfx('fiorino'); } } });

// ---------- 59. il metronomo e 66. la virgola gigante: due oggetti da tasca ----------
OGGETTI.push(['metronomo', 'METRONOMO', 'metronomo', 12, 'PER DIECI SECONDI I NEMICI SI MUOVONO SOLO A TEMPO. TU NO.'], ['virgolona', 'VIRGOLA GIGANTE', 'virgolona', 14, 'LA LANCI E TUTTI FANNO UNA PAUSA. ANCHE I BOSS. POI SI RIPRENDE.']);
FA.metronomo = (p, gm) => { if (gm.metro23 > 0) return false; gm.metro23 = 600; sfx('plin'); gm.pop(p.cx, p.y - 14, 'A TEMPO!', 'y'); return true; };
FA.virgolona = (p, gm) => {
  if (gm.wd.shots.some(s => s.kind === 'virgolona')) return false; const f = p.face, x0 = p.cx - 8, y0 = p.y + 2; sfx('aureola');
  gm.wd.shots.push({ from: 'p', kind: 'virgolona', x: x0, y: y0, w: 16, h: 22, vx: 0, vy: 0, life: 260, dmg: 1, pierce: true, hits: new Map(), passo(s, G) {
    const t = s.t; if (t < 46) { const k = t / 46; s.x = x0 + f * Math.sin(k * 1.57) * 104; s.y = y0 - Math.sin(k * 1.57) * 34; } else if (t === 46) { sfx('sbadiglio'); G.pop(s.x + 8, s.y - 10, uno23(['PAUSA CAFFÈ', 'PAUSA, GRAZIE', 'UN RESPIRO']), 'y'); for (const e of G.wd.ents) if (e.enemy && !e.gone && Math.abs(e.x - s.x) < 230) e.fermo = Math.max(e.fermo | 0, 190); for (const q of G.wd.shots) if (q.from === 'e') { q.life = 0; G.wd.part(q.x, q.y, 0, -.4, 20, { f: 'fumo' }); } pausaBoss(G.boss, 130); }
    else if (t > 176) { const q = G.p, dx = q.cx - s.x - 8, dy = q.cy - s.y - 11, L = Math.hypot(dx, dy) || 1; s.x += dx / L * 4.4; s.y += dy / L * 4.4; if (L < 12) { s.life = 0; sfx('plin'); } } else s.y += Math.sin(t * .1) * .2;
  }, art(s, X, Y, t) { const gira = t < 46 || t > 176; g.save(); g.translate(X + 8, Y + 11); if (gira) g.rotate(t * .4 * f); else g.rotate(Math.sin(t * .07) * .12); sprFeet('scena/virgolona', 0, 12); g.restore(); if (!gira && t % 40 < 26) text('Z', X + 14 + (t % 40) * .2, Y - 4 - (t % 40) * .3, 'w', 'k'); } }); gm.colpi++; return true;
};
// Ferma un boss per un po' senza toccare il suo codice: il suo passo salta qualche giro.
function pausaBoss(B, n) { if (!B || B.dying || B.pausa23) return; B.pausa23 = n; B.step = function () { this.t++; if (--this.pausa23 <= 0) { delete this.step; delete this.pausa23; } }; }
function passoMetro(gm) { if (!(gm.metro23 > 0) || !calmo23(gm)) return; gm.metro23--; const q = gm.metro23 % 44; if (q === 43) { sfx('scatto2'); gm.lato23 = (gm.lato23 || 1) * -1; } if (q < 34) for (const e of gm.wd.ents) if (e.enemy && !e.gone && !e.statua23) e.fermo = Math.max(e.fermo | 0, 2); if (gm.metro23 === 0) gm.pop(gm.p.cx, gm.p.y - 14, 'FINE DEL TEMPO', 'l'); }
function disegnaMetro(gm) { if (!(gm.metro23 > 0) || gm.talk || gm.win) return; const X = 30, Y = 58; sprFeet('scena/metronomo', X, Y); const a = Math.sin((gm.metro23 % 88) / 88 * 6.283) * .6; g.save(); g.translate(X, Y - 6); g.rotate(a); rect(-1, -20, 2, 20, 'k'); rect(-2, -17, 4, 4, 'y'); g.restore(); rect(X - 15, Y + 2, 30, 4, 'k'); rect(X - 14, Y + 3, Math.round(28 * gm.metro23 / 600), 2, 'y'); }

// ---------- 72. le previsioni del tempo: non ne indovina una ----------
export const METEO23 = [
  { s: 'OGGI SOLE PIENO, SENZA UNA NUVOLA.', i: 'sole', k: 'pioggia', d: 'SOLE PIENO, EH? HO LA TUNICA CHE PESA VENTI CHILI.' }, { s: 'NESSUN OGGETTO IN CADUTA. USCITE TRANQUILLI.', i: 'calma', k: 'fiorini', d: 'PIOVONO SOLDI! ADORO CHI SBAGLIA!' },
  { s: 'PIOGGIA FORTE. PORTATE L\'OMBRELLO.', i: 'pioggia', k: 'sole', d: 'IO L\'OMBRELLO L\'HO PORTATO. MI SENTO UN CRETINO.' }, { s: 'ARIA IMMOBILE. NON SI MUOVE UNA FOGLIA.', i: 'calma', k: 'vento', d: 'MI È APPENA PASSATO DAVANTI UN ALBERO.' }, { s: 'VENTI GRADI SOTTO ZERO. COPRITEVI BENE.', i: 'neve', k: 'sole', d: 'SIAMO ALL\'INFERNO. CHI GLI HA DATO IL LAVORO?' },
];
function passoMeteo(gm) {
  if (gm.meteo23 === undefined) { const n = save.stat.previsioni | 0; gm.meteo23 = !save.nometeo && tappa23(gm) && gm.i > 0 && !gm.def.buia && !gm.def.muta && rnd() < .34 ? { q: METEO23[n % METEO23.length], t: -200 } : null; if (gm.meteo23) save.stat.previsioni = n + 1; }
  const M = gm.meteo23; if (!M) return; if (gm.boss || gm.win) { gm.meteo23 = null; return; } if (!calmo23(gm)) return; if (M.t <= 300) { const o = gm.nuv || gm.stri; M.via = clamp((M.via || 0) + (o ? 1 : -1), 0, 12); if (o) return; } M.t++; const { cx, cy } = gm.wd.view(); // se qualcuno parla il televisore si fa da parte e aspetta (0.1.24)
  if (M.t === 0) sfx('telefono'); if (M.t === 330) { cronaca23.meteo = M.q.k; sfx(M.q.k === 'sole' ? 'luce' : M.q.k === 'fiorini' ? 'moneta' : M.q.k === 'vento' ? 'vento' : 'tuono'); } if (M.t === 430 && !gm.fac) dico23(gm, gm.p.who === 'bea' ? 'bea' : 'dante', M.q.k === 'fiorini' ? 6 : 5, M.q.d); if (M.t > 330 && M.t < 900) { const u = M.t - 330;
    if (M.q.k === 'pioggia') { if (u % 5 === 0) gm.wd.part(cx + rnd(W), cy + 158, rnd(1) - .5, -1, 12, { c: 'c', s: 1 }); } else if (M.q.k === 'fiorini' && u % 46 === 1 && u < 420) butta(gm, '$', clamp(gm.p.cx + gm.p.face * 40 + rnd(130) - 65, cx + 8, cx + W - 8), cy + 22, 0, 0); else if (M.q.k === 'vento' && u % 3 === 0) gm.wd.part(cx + W + 6, cy + 20 + rnd(120), -3 - rnd(3), rnd(1) - .4, 80, { c: 'gGoB'[Math.floor(rnd(4))], s: 2 }); }
  if (M.t > 900) gm.meteo23 = null;
}
// Il televisore in 2.5D e Rubber hose (0.1.31): un disegno vero, più piccolo di prima e su in alto, così non copre le piattaforme. [riquadro dello schermo e della scritta, in parti del disegno]
const TIVU31 = [[.139, .272, .72, .745, 0], [.095, .29, .735, .655, .765]];
function tivu31(M, t) {
  if (t > 300 || M.via >= 12) return; const c = cartone(), m = SUP.f['scena/tivu31'], L = c ? 98 : 90, A = L * m[4] / m[3], inn = (M.via || 0) ** 2 + (t < 12 ? (12 - t) ** 2 : t > 288 ? (t - 288) ** 2 : 0), x = 5 - inn, y = (c ? 20 : 18) + (c ? Math.round(Math.abs(Math.sin(t * .12)) * -2) / 2 : 0); if (!figura31('scena/tivu31', x + L / 2, y + A / 2, L)) return;
  const [a, b, d, e, s] = TIVU31[c ? 0 : 1], X = x + L * a, Y = y + A * b, w = L * (d - a), h = A * (e - b) - (s ? 0 : 10); g.save(); g.beginPath(); g.rect(X, Y, w, h); g.clip(); g.translate(X + w * .27, Y + h); g.scale(c ? .56 : .66, c ? .56 : .66); sprFeet('nemici/meteo' + ((t >> 4) & 1), 0, 0, false); g.restore();
  figura31('tempo/' + M.q.i, X + w * .74, Y + h * .5 + Math.sin(t * .09), 20, h * .9, M.q.i === 'sole' ? t * .012 : 0); const xS = s ? x + L * .07 : X, wS = s ? L * .86 : w, yS = s ? y + A * s : Y + h; tondaS(xS, yS, wS, 10, s ? 2 : 0, '#0a0608'); g.save(); g.beginPath(); g.rect(xS + 1, yS, wS - 2, 10); g.clip(); text(M.q.s, xS + wS - t * 1.25, yS + 1, 'y'); g.restore();
}
function disegnaMeteo(gm) {
  const M = gm.meteo23; if (!M || M.t < 0 || gm.talk || gm.win || gm.pause) return; const t = M.t; if (M.q.k === 'pioggia' && t > 330) { const k = Math.min(1, (t - 330) / 30, (900 - t) / 30); g.save(); g.globalAlpha = .7; for (let i = 0; i < 70 * k; i++) { const x = (i * 71 - t * 2 + 9000) % (W + 20) - 10, y = 17 + (i * 43 + t * 7) % 165; rect(x, y, 1, 7, i % 3 ? 'c' : 'w'); } g.restore(); if (t < 344 && t & 2) { g.save(); g.globalAlpha = .4; rect(0, 17, W, H, 'w'); g.restore(); } }
  if (M.q.k === 'vento' && t > 372 && t < 470) { const u = t - 372; g.save(); g.translate(W + 50 - u * 4.6, 78 + Math.sin(u * .12) * 14); g.rotate(-u * .09); g.scale(1.2, 1.2); sprFeet('scena/albero', 0, 26); g.restore(); } if (M.q.k === 'sole' && t > 330) { const k = Math.min(1, (t - 330) / 40, (900 - t) / 40), X = 278, Y = 50 + (1 - k) * -60; if (figura31('tempo/solefigo', X, Y, 54, 0, Math.sin(t * .03) * .08)) return; for (let i = 0; i < 12; i++) { const a = i * .5236 + t * .01; rect(X + Math.cos(a) * 24 - 1, Y + Math.sin(a) * 24 - 1, 4, 4, i & 1 ? 'y' : 'o'); } tondaS(X - 17, Y - 17, 34, 34, 17, '#000'); tondaS(X - 16, Y - 16, 32, 32, 16, '#f8d838'); rect(X - 12, Y - 5, 10, 6, 'k'); rect(X + 2, Y - 5, 10, 6, 'k'); rect(X - 2, Y - 4, 4, 2, 'k'); rect(X - 6, Y + 6, 12, 2, 'k'); rect(X - 8, Y + 4, 2, 2, 'k'); rect(X + 6, Y + 4, 2, 2, 'k'); }
  if (superG() && SUP.f['scena/tivu31']) { tivu31(M, t); return; }
  if (t > 300 || M.via >= 12) return; const inn = (M.via || 0) ** 2 + (t < 12 ? (12 - t) ** 2 : t > 288 ? (t - 288) ** 2 : 0), x = 16 - inn, y = 24; rect(x + 26, y - 7, 1, 8, 'l'); rect(x + 34, y - 7, 1, 8, 'l'); tondaS(x, y, 116, 72, 6, '#000'); tondaS(x + 2, y + 2, 112, 68, 5, '#6c4420'); rect(x + 6, y + 6, 88, 48, 'k'); rect(x + 7, y + 7, 86, 46, '#2848a0'); for (let i = 0; i < 5; i++) rect(x + 7, y + 10 + i * 9, 86, 1, '#3458b8'); for (let i = 0; i < 3; i++) { rect(x + 100, y + 10 + i * 12, 8, 8, 'k'); rect(x + 101, y + 11 + i * 12, 6, 6, i ? 'l' : 'r'); }
  sprFeet('nemici/meteo' + ((t >> 4) & 1), x + 26, y + 53, false); const X = x + 68, Y = y + 28; if (M.q.i === 'sole') { tondaS(X - 9, Y - 9, 18, 18, 9, '#f8d838'); for (let i = 0; i < 8; i++) rect(X + Math.cos(i * .785 + t * .03) * 14 - 1, Y + Math.sin(i * .785 + t * .03) * 14 - 1, 3, 3, 'o'); } else if (M.q.i === 'calma') { for (let i = 0; i < 3; i++) rect(X - 12, Y - 6 + i * 6, 24, 2, 'w'); } else { tondaS(X - 13, Y - 9, 26, 12, 6, '#fcfcfc'); tondaS(X - 6, Y - 14, 14, 12, 6, '#fcfcfc'); for (let i = 0; i < 4; i++) rect(X - 9 + i * 6, Y + 5 + ((t >> 2) + i * 3) % 9, 2, M.q.i === 'neve' ? 2 : 4, M.q.i === 'neve' ? 'w' : 'c'); }
  rect(x + 6, y + 56, 88, 12, 'k'); g.save(); g.beginPath(); g.rect(x + 7, y + 57, 86, 10); g.clip(); text(M.q.s, x + 94 - t * 1.25, y + 58, 'y'); g.restore(); if ((t >> 4) & 1) { rect(x + 98, y + 57, 5, 5, 'r'); }
}

// ---------- 74. le risate registrate, come nei telefilm: quasi sempre al momento sbagliato ----------
function passoNastro23(gm) {
  if (save.norisate) return; if (gm.rid23 > 0) gm.rid23--; gm.ridA = (gm.ridA === undefined ? 1500 : gm.ridA) - 1; if (gm.ridA > 0 || gm.arena || gm.def.muta) return; const p = gm.p, male = p.hurtT === 18 && !p.dead, sviene = p.dead === 40, caso = calmo23(gm) && !gm.fac && Math.abs(p.vx) < .1 && gm.t % 900 === 450;
  if ((male && rnd() < .5) || sviene || caso) { gm.rid23 = 96; gm.ridA = 2600; sfx(sviene && rnd() < .5 ? 'applauso9' : 'risata9'); gm.ridS = caso ? 'RISATE (?)' : 'RISATE'; if (caso) gm.ridD = 60; } if (gm.ridD > 0 && --gm.ridD === 0 && calmo23(gm)) dico23(gm, p.who, 2, uno23(['CHI RIDE? NON HO DETTO NIENTE.', 'SCUSATE, DOV\'ERA LA BATTUTA?', 'MAESTRO, CI SONO DELLE VOCI. E RIDONO.']));
}
function disegnaNastro23(gm) { if (!(gm.rid23 > 0) || gm.talk) return; const s = gm.ridS || 'RISATE', w = s.length * 8 + 16, x = 160 - w / 2, y = 22, on = (gm.rid23 >> 3) & 1; tondaS(x - 2, y - 2, w + 4, 19, 4, '#000'); tondaS(x, y, w, 15, 3, on ? '#e03018' : '#601008'); textC(s, y + 4, on ? 'w' : 'o'); for (let i = 0; i < 8; i++) rect(x + 4 + i * (w - 10) / 7, y - 1, 2, 1, on ? 'y' : 'b'); }

// ---------- 84. contro il tuo fantasma: la tua corsa migliore, che ti prende in giro ----------
const CHI23 = ['dante', 'bea', 'virgilio', 'gemma'], POSE23 = ['fermo0', 'corsa0', 'corsa1', 'corsa2', 'corsa3', 'salto', 'cade', 'abbassa']; let archivio23 = null;
const leggi23 = () => { if (!archivio23) try { archivio23 = JSON.parse(localStorage.getItem('dcw_fantasmi') || '{}') || {}; } catch (e) { archivio23 = {}; } return archivio23; };
export const cancella23 = () => { archivio23 = {}; try { localStorage.removeItem('dcw_fantasmi'); } catch (e) { /* memoria chiusa */ } };
const chiave23 = gm => gm.i + '-' + gm.tappa;
const AVANTI23 = ['IO QUI ERO GIÀ PASSATO', 'TI ASPETTO ALL\'USCITA', 'VUOI CHE RALLENTI?', 'BEL PANORAMA, DA DAVANTI'], DIETRO23 = ['EHI! NON VALE!', 'MI SI È SCIOLTO UN LENZUOLO', 'HAI PRESO UNA SCORCIATOIA?', 'ERO PIÙ GIOVANE'];
function passoFantasma(gm) {
  if (save.nofantasma || !tappa23(gm)) return; if (!gm.scia23) { const R = leggi23()[chiave23(gm)]; gm.scia23 = { s: '', t: 0, R: R && R.s ? R : null }; if (gm.scia23.R) { gm.pop(gm.p.cx, gm.p.y - 30, 'RECORD: ' + tempo23(R.t), 'c'); } } const F = gm.scia23, p = gm.p;
  if (gm.win) { if (!F.fine) { F.fine = 1; const k = chiave23(gm), A = leggi23(), v = A[k]; if (!(save.trucchi && Object.values(save.trucchi).some(Boolean))) { if (!v || F.t < v.t) { A[k] = { t: F.t, s: F.s }; try { localStorage.setItem('dcw_fantasmi', JSON.stringify(A)); } catch (e) { delete A[k]; } if (v) { F.vinto = 1; cronaca23.fantasma = 1; gm.pop(p.cx, p.y - 34, 'FANTASMA BATTUTO! ' + tempo23(F.t), 'g'); trofeo('fantasma9'); } } else gm.pop(p.cx, p.y - 34, 'IL FANTASMA RIDE: ' + tempo23(v.t), 'c'); } } return; }
  if (!gm.control || gm.talk || gm.pause || gm.scheda || gm.rapida || gm.domanda || gm.entrata) return; if (F.t % 6 === 0 && F.s.length < 9000) { const f = p.frame().split('/'), w = Math.max(0, CHI23.indexOf(f[0])), n = p.low ? 7 : p.ground ? Math.abs(p.vx) > .2 ? 1 + ((F.t / 6) & 3) : 0 : p.vy < 0 ? 5 : 6; F.s += String.fromCharCode(clamp(Math.round(p.cx), 0, 50000) + 1, clamp(Math.round(p.feet), 0, 511) + 1 + (p.face < 0 ? 512 : 0) + (n + w * 8) * 1024); } F.t++;
  if (F.R) { const q = posto23(F.R, F.t); if (q && F.t % 520 === 400) { const d = q.x - p.cx, c = gm.wd.cam.x; if (Math.abs(d) > 24) gm.pop(clamp(q.x, c + 40, c + W - 40), clamp(q.y - 40, gm.wd.cam.y + 40, gm.wd.cam.y + H - 30), uno23(d > 0 ? AVANTI23 : DIETRO23), 'c'); } }
}
const tempo23 = t => Math.floor(t / 3600) + ':' + String(Math.floor(t / 60) % 60).padStart(2, '0');
function posto23(R, t) { const i = Math.floor(t / 6) * 2, s = R.s; if (i >= s.length - 1) return null; const a = s.charCodeAt(i) - 1, b = s.charCodeAt(i + 1) - 1, j = Math.min(i + 2, s.length - 2), a2 = s.charCodeAt(j) - 1, b2 = s.charCodeAt(j + 1) - 1, k = t % 6 / 6, salto = Math.abs(a2 - a) > 60; return { x: salto ? a : a + (a2 - a) * k, y: salto ? b & 511 : (b & 511) + ((b2 & 511) - (b & 511)) * k, sin: !!(b & 512), n: b >> 10 & 7, w: CHI23[b >> 13 & 3] || 'dante' }; }
// Sta nel mondo, dietro agli eroi: lo chiama scenes.js.
export function drawFantasma(gm, cx, cy) {
  const F = gm.scia23; if (!F || !F.R || gm.win || gm.boss) return; const q = posto23(F.R, F.t); if (!q) return; const X = q.x - cx, Y = q.y - cy + 1 + Math.sin(gm.t * .08) * 1.2; if (X < -30 || X > W + 30) { const x = X < 0 ? 5 : W - 11, y = clamp(Y - 20, 40, H - 40); g.save(); g.globalAlpha = .7; text(X < 0 ? '«' : '»', x, y, 'c', 'k'); g.restore(); return; }
  const f = q.w + '/' + POSE23[q.n]; g.save(); g.globalAlpha = .34 + Math.sin(gm.t * .05) * .06; sprBody(hasFrame(f) ? f : q.w + '/fermo0', X, Y, q.sin, PAL.c); g.globalAlpha = .4; sprBody(hasFrame(f) ? f : q.w + '/fermo0', X, Y, q.sin); g.restore(); if (F.t < 240) scritta9('TU, L\'ALTRA VOLTA', clamp(X - 68, 4, W - 140), Math.max(34, Y - 46), 'c');
}

// ---------- 98. colori per chi li vede male: si spostano le differenze dove l'occhio le vede ----------
const VEDE = { protan: [.152286, 1.052583, -.204868, .114503, .786281, .099216, -.003882, -.048116, 1.051998], deutan: [.367322, .860646, -.227968, .280085, .672501, .047413, -.01182, .04294, .968881], tritan: [1.255528, -.076749, -.178779, -.078411, .930809, .147602, .004733, .691367, .3039] };
export const COLORI23 = [['', 'DI SERIE'], ['deutan', 'ROSSO E VERDE'], ['protan', 'ROSSO DEBOLE'], ['tritan', 'BLU E GIALLO']];
export const nomeColori = () => (COLORI23.find(q => q[0] === (save.colori23 || '')) || COLORI23[0])[1];
export function cambiaColori(d) { const i = COLORI23.findIndex(q => q[0] === (save.colori23 || '')); save.colori23 = COLORI23[(i + d + COLORI23.length) % COLORI23.length][0]; mettiColori(); }
export function mettiColori() {
  const c = document.getElementById('schermo'), v = save.colori23; if (!c) return; const S = VEDE[v]; if (!S) { c.style.filter = ''; return; } if (!document.getElementById('col-' + v)) { const M = v === 'tritan' ? [1, 0, .7, 0, 1, .7, 0, 0, 0] : [0, 0, 0, .7, 1, 0, .7, 0, 1], E = S.map((q, i) => (i % 4 === 0 ? 1 : 0) - q), R = []; for (let r = 0; r < 3; r++) { for (let k = 0; k < 3; k++) { let z = r === k ? 1 : 0; for (let j = 0; j < 3; j++) z += M[r * 3 + j] * E[j * 3 + k]; R.push(z.toFixed(4)); } R.push(0, 0); } const d = document.createElement('div'); d.innerHTML = `<svg width="0" height="0" style="position:absolute"><filter id="col-${v}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${R.join(' ')} 0 0 0 1 0"/></filter></svg>`; document.body.appendChild(d.firstChild); } c.style.filter = `url(#col-${v})`;
}

// ---------- agganci ----------
{
  const passo = Play.prototype.step, disegna = Play.prototype.draw, monta = Play.prototype.build;
  Play.prototype.build = function (c) { monta.call(this, c); if (!c && !this.carry && !this.arena) for (const k in cronaca23) delete cronaca23[k]; this.bat23 = 0; this.metro23 = 0; if (save.rubata23) { const R = save.rubata23; save.rubata23 = null; if (R.a) { save.arma = save.arma || {}; save.arma[R.w] = save.arma[R.w] || R.a; } } const C = new Set(this.wd.spawns.map(s => s.c)), L = []; if (C.has('Ⴀ')) L.push('nemici/bara0'); if (C.has('Ⴁ')) L.push('nemici/gabbiano0'); if (L.length) apparecchia(L); };
  Play.prototype.step = function () { passo.call(this); if (!this.control && !this.win && !this.p.dead) return; palpebre23(this); passoMetro(this); passoMeteo(this); passoNastro23(this); passoFantasma(this); if (this.win === 2 && save.rubata23) { rendi23(this, this.p.cx, this.p.y); this.pop(this.p.cx, this.p.y - 30, 'IL GABBIANO TE LA SPEDISCE', 'w'); } };
  Play.prototype.draw = function () { disegna.call(this); if (this.pause || this.scheda || this.rapida || this.taglio || this.finale || this.scenaSp) return; disegnaMeteo(this); disegnaMetro(this); disegnaNastro23(this); disegnaPalpebre(this); };
}
