// La gente dell'epoca (0.1.30): sette divi inventati da noi che ballano a tempo nei livelli del cartone. Con «su» fanno il loro numero. Nelle altre grafiche non ci sono.
import { g, W, save, storeSave, hit, rnd, cartone, SUP, prontaS } from './core.js';
import { Play, trofeo } from './scenes.js';
import { sfx } from './audio.js';
import { TROFEI } from './voci.js';
import { battito30, INK30 } from './cartone.js';
import { figura30 } from './luna30.js';
import { prepara30 } from './capi30.js';
import { vera27, quieto27 } from './nuove27.js';
import { piano29 } from './nuove29.js';

TROFEI.push(['divi30', 'LA DOLCE VITA (ETERNA)', 'FAI ESIBIRE TUTTI E SETTE I DIVI DEL CARTONE', 'icone/m_sala']);
// [primo disegno, guarda a destra?, battute mentre passi, il numero]
const DIVI30 = [
  { f: 0, suono: 'ahi', dice: ['IO NON PARLO. SONO MUTA DAL VENTISEI.', 'SVENGO MEGLIO DI LEI, SIGNOR DANTE.', 'LA LUCE, CARO. DA SINISTRA.'], fa: 'OH! IL MIO PUBBLICO! …SVENGO!' },
  { f: 2, suono: 'tonfo', dice: ['CENTO CHILI PER PARTE. DI SUGHERO.', 'HO SOLLEVATO MINOSSE. SI È OFFESO.', 'LE GAMBE LE ALLENO DOMANI.'], fa: 'E… OP! …AHI, LA SCHIENA.' },
  { f: 6, suono: 'fischio', dice: ['AZIONE! NO, PIÙ INFERNO!', 'CHI HA SCRITTO QUESTA SCENA? LUI? SI VEDE.', 'RIFACCIAMO. VENTESIMO GIRONE, PRIMA.'], fa: 'STOP! BUONA! …LA RIFACCIAMO!' },
  { f: 8, suono: 'applauso9', dice: ['GINOCCHIA DENTRO, PIEDI FUORI!', 'BALLO DA SETTE ANNI. NON TROVO IL FRENO.', 'IL CHARLESTON BRUCIA PIÙ DI DITE.'], fa: 'TUTTI CON ME! UNO, DUE, TREMILA!' },
  { f: 10, suono: 'foglio', dice: ['EDIZIONE STRAORDINARIA! NIENTE DI NUOVO!', 'LUCIFERO HA FREDDO! TUTTI I DETTAGLI!', 'POETA SVIENE ANCORA! LEGGETE!'], fa: 'L\'ULTIMA COPIA! …NE HO ALTRE SETTECENTO.' },
  { f: 12, suono: 'riff', dice: ['QUI RADIO ACHERONTE. TEMPO PREVISTO: CALDO.', 'E ORA UN BRANO PER CHI NON ESCE PIÙ.', 'SCUSATE IL FRUSCIO. È CERBERO.'], fa: 'DEDICATO AL SIGNORE COL NASO!' },
  { f: 14, suono: 'telefono', dice: ['PRONTO? NO, QUI INFERNO. PARADISO È L\'ALTRO.', 'RESTI IN LINEA. PER SEMPRE.', 'C\'È UNA CHIAMATA PER LEI. È SUA ZIA.'], fa: 'DRIIIN! …SONO IO CHE CHIAMO ME.' },
];
// Le battute lunghe vanno su due righe, così si leggono intere.
export function dice30(gm, x, y, s, c) { const L = ['']; for (const w of s.split(' ')) { if ((L[L.length - 1] + ' ' + w).length > 25 && L[L.length - 1]) L.push(w); else L[L.length - 1] += (L[L.length - 1] ? ' ' : '') + w; } L.forEach((r, i) => gm.pop(x, y - (L.length - 1 - i) * 11, r, c)); }
function passoDivi30(gm) {
  if (gm.divi30 === undefined) {
    gm.divi30 = null; if (!cartone() || save.nodivi30 || !vera27(gm)) return; const wd = gm.wd, L = piano29(gm, 14, wd.w - 12, 4).filter(([a]) => ![gm.scala29, gm.zia29].some(q => q && Math.abs(a * 16 + 32 - q.x - (q.w || 0) / 2) < 110 + (q.w || 0) / 2)); if (!L.length) return;
    const n = Math.min(2, 1 + (wd.w > 150 ? 1 : 0)), D = []; for (let i = 0; i < n; i++) { const Z = L.filter(([a]) => a >= 14 + i * wd.w / n && a < (i + 1) * wd.w / n - 4); if (!Z.length) continue; const [a, ty] = Z[Math.floor(rnd(Z.length))]; let k = Math.floor(rnd(7)); if (D.length && D[0].k === k) k = (k + 1) % 7; D.push({ k, x: a * 16 + 32, y: ty * 16, t: 0, num: 0, detto: 0 }); } gm.divi30 = D.length ? D : null;
  }
  if (!gm.divi30) return; if (!cartone()) return; const p = gm.p;
  for (const v of gm.divi30) {
    v.t++; if (v.num > 0) v.num--; const d = Math.abs(p.cx - v.x), vic = d < 44 && Math.abs(p.feet - v.y) < 24, q = DIVI30[v.k]; v.vic = vic && !v.num;
    if (vic && !v.num && quieto27(gm) && hit.up && p.ground) { v.num = 110; v.fatto = 1; sfx(q.suono); dice30(gm, v.x, v.y - 62, q.fa, 'y'); gm.wd.burst(v.x, v.y - 30, 8); save.divi30 = (save.divi30 | 0) | 1 << v.k; storeSave(); if (save.divi30 === 127) trofeo('divi30'); }
    else if (d < 86 && !v.num && quieto27(gm) && !(gm.facT > 0) && v.t > (v.detto ? v.detto + 430 : 0)) { v.detto = v.t; dice30(gm, v.x, v.y - 62, q.dice[(v.n = (v.n === undefined ? Math.floor(rnd(3)) : v.n + 1) % 3)], 'w'); }
  }
}
function drawDivi30(gm, cx, cy) {
  if (!gm.divi30 || !cartone()) return; const B = battito30(), s = Math.sin(B.u * 6.283) * .05;
  for (const v of gm.divi30) {
    const X = v.x - cx, Y = v.y - cy + 1; if (X < -70 || X > W + 70) continue; const q = DIVI30[v.k], m = SUP.f['cart/divo' + q.f]; if (!m || !prontaS(m)) continue; const a = v.num ? (v.num >> 3) & 1 : B.q & 1, salta = v.num ? Math.abs(Math.sin(v.num * .22)) * 7 : 0;
    g.save(); g.globalAlpha = .5; g.fillStyle = INK30; g.beginPath(); g.ellipse(X, Y, 17, 2.2, 0, 0, 7); g.fill(); g.restore(); figura30('divo' + (q.f + a), X, Y - salta, false, 1 - s * .7, 1 + s);
    if (v.vic && quieto27(gm)) { const y = Y - 56 + Math.sin(v.t * .12) * 1.5; g.fillStyle = INK30; g.beginPath(); g.moveTo(X - 6, y + 5); g.lineTo(X, y - 4); g.lineTo(X + 6, y + 5); g.closePath(); g.fill(); g.fillStyle = '#f4b62c'; g.beginPath(); g.moveTo(X - 3.4, y + 3.6); g.lineTo(X, y - 1.6); g.lineTo(X + 3.4, y + 3.6); g.closePath(); g.fill(); }
  }
}
export function mettiDivo30(gm, k, x, y) { gm.divi30 = [{ k, x, y, t: 0, num: 0, detto: 0 }]; return gm.divi30[0]; }
{ const passo = Play.prototype.step, monta = Play.prototype.build; Play.prototype.build = function (...a) { const r = monta.apply(this, a); if (cartone()) prepara30(this); return r; }; Play.prototype.step = function (...a) { const r = passo.apply(this, a); if (!this.pausa) passoDivi30(this); return r; }; Play.prototype.drawDivi30 = function (cx, cy) { drawDivi30(this, cx, cy); }; }
