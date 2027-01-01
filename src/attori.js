// Arrivi da vero attore (0.1.29): ogni personaggio entra in scena a modo suo, e ogni volta in un modo diverso. Le entrate dei luoghi (l'albero, il tuffo, il libro…) restano per la prima tappa.
import { g, W, H, save, storeSave, hit, rect, text, textC, spr, sprFeet, sprBody, tondaS, clamp, rnd, fade, hasFrame, frameSize, clearInput, superG } from './core.js';
import { sfx } from './audio.js';
import { Play } from './scenes.js';
import { darkness } from './world.js';
import { ENTRATE } from './scenette.js';

const fra29 = (t, a, b) => clamp((t - a) / (b - a), 0, 1), dolce29 = k => k * k * (3 - 2 * k), corre29 = (w, t, v = 3) => w + '/corsa' + ((t >> v) & (w === 'virgilio' ? 1 : 3));
const occhio29 = (x, y, r, a) => { darkness([[x, y - 15, r]], a); g.save(); g.globalAlpha *= .16; g.fillStyle = '#fff4c0'; g.beginPath(); g.moveTo(x - 5, 16); g.lineTo(x + 5, 16); g.lineTo(x + r * .8, y); g.lineTo(x - r * .8, y); g.fill(); g.restore(); };
const rose29 = (e, X, Y, t0) => { for (let i = 0; i < 6; i++) { const t = e.t - t0 - i * 5; if (t < 0) continue; const k = Math.min(1, t / 26), x = X + [-34, 26, -18, 40, -44, 14][i], y = Y - 4 - (1 - k) * 90; if (superG() || hasFrame('scena/rose9')) { const [w, h] = frameSize('scena/rose9'); g.save(); g.translate(x, y); g.scale(.55, .55); spr('scena/rose9', -w >> 1, -h + 6, i & 1); g.restore(); } } };
const ATTORI29 = {
  dante: [
    // L'occhio di bue illumina sempre il posto sbagliato.
    { dur: 152, passo(gm, e) { if (e.t === 44) sfx('boh'); if (e.t === 122) { sfx('applauso9'); gm.pop(e.X, e.Y - 48, 'ECCOMI! SONO QUI! ECCO.', 'o'); } if (e.t === 70 || e.t === 118) sfx('scatto'); },
      disegna(gm, e, X, Y) { const t = e.t, x = t < 40 ? X - 110 * (1 - t / 40) : t < 56 ? X : t < 78 ? X + 62 * fra29(t, 56, 78) : t < 92 ? X + 62 : X + 62 * (1 - fra29(t, 92, 118)), l = t < 66 ? X + 62 : t < 78 ? X + 62 + 74 * dolce29(fra29(t, 66, 78)) : t < 114 ? X + 136 : X + 136 * (1 - dolce29(fra29(t, 114, 124))); const va = t < 40 || t >= 56 && t < 78 || t >= 92 && t < 118; sprBody(va ? corre29('dante', t, 2) : 'dante/' + (t < 56 || t < 92 ? 'guarda' : 'vittoria'), x, Y, t >= 78 && t < 118); e.comp(t < 110 ? 0 : t - 90); occhio29(l, Y, 36, .6 * fra29(t, 0, 10) * (1 - fra29(t, 140, 152))); } },
    // Arriva di corsa, inciampa, rotola e finge che fosse tutto previsto.
    { dur: 138, passo(gm, e) { const t = e.t; if (t === 32) { sfx('tonfo'); gm.wd.shake = 6; } if (t > 32 && t < 64 && t % 8 === 0) { sfx('botta'); gm.wd.part(gm.p.cx + 90 - (t - 32) * 2.8, gm.p.feet, .4, -.4, 20, { f: 'fumo' }); } if (t === 66) sfx('atterra'); if (t === 100) { sfx('applauso9'); gm.pop(gm.p.cx, gm.p.y - 18, 'TUTTO CALCOLATO.', 'o'); } },
      disegna(gm, e, X, Y) { const t = e.t; if (t < 32) sprBody(corre29('dante', t, 2), X + 250 - t * 5, Y, true); else if (t < 64) { const k = (t - 32) / 32, x = X + 90 - 90 * k, y = Y - 13 - Math.abs(Math.sin(k * 9.4)) * 16 * (1 - k); g.save(); g.translate(x, y); g.rotate(-k * 12.56); sprBody('dante/salto', 0, 15); g.restore(); } else if (t < 92) sprBody('dante/svenuto', X, Y); else sprBody('dante/' + (t < 128 ? 'vittoria' : 'fermo0'), X, Y - (t < 100 ? Math.sin(fra29(t, 92, 100) * 3.14) * 6 : 0)); e.comp(t - 30); if (t > 96) rose29(e, X, Y, 96); } },
    // Il sipario si apre, l'inchino è perfetto. Poi vede quanta gente c'è.
    { dur: 156, passo(gm, e) { const t = e.t; if (t === 1) sfx('corda'); if (t === 40) sfx('applauso9'); if (t === 80) { sfx('vuoto'); gm.pop(gm.p.cx, gm.p.y - 18, 'OH. QUANTI SIETE…', 'o'); } if (t === 104) { sfx('tonfo'); gm.wd.shake = 3; } if (t === 142) sfx('salto'); },
      disegna(gm, e, X, Y) { const t = e.t, k = dolce29(fra29(t, 12, 46)), via = dolce29(fra29(t, 138, 156)); sprBody('dante/' + (t < 40 ? 'fermo0' : t < 78 ? (t >> 4) & 1 ? 'vittoria' : 'abbassa' : t < 100 ? 'occhi' : t < 140 ? 'svenuto' : 'fermo0'), X, Y); e.comp(t - 76); if (t > 40 && t < 84) for (let i = 0; i < 16; i++) rect(X - 60 + (i * 47) % 120, Y - 70 + ((t - 40) * 2 + i * 23) % 70, 2, 2, 'yrcpgo'[i % 6]); const [w] = frameSize('scena/sipario9'), z = 1.5 * w, lx = W / 2 + 4 - z - 136 * k - 200 * via, rx = W / 2 - 4 + 136 * k + 200 * via; g.save(); g.translate(lx, Y - 130); g.scale(1.5, 1.5); spr('scena/sipario9', 0, 0); g.restore(); g.save(); g.translate(rx, Y - 130); g.scale(1.5, 1.5); spr('scena/sipario9', 0, 0, true); g.restore(); if (lx > 0) rect(0, Y - 130, lx + 2, 135, '#881400'); if (rx + z < W) rect(rx + z - 2, Y - 130, W, 135, '#881400'); } },
  ],
  bea: [
    // Scivolata in ginocchio con l'assolo, e le fiamme ai lati.
    { dur: 116, passo(gm, e) { const t = e.t; if (t === 1) sfx('riff'); if (t < 50 && t % 2 === 0) { const x = gm.p.cx + 250 * (1 - Math.sin(t / 52 * 1.57)); gm.wd.part(x + 8, gm.p.feet - 1, 1.4 + rnd(1), -rnd(1.4), 18, { f: 'scintilla' }); } if (t === 54) { sfx('fuoco'); gm.wd.shake = 8; gm.pop(gm.p.cx, gm.p.y - 22, 'ONE, DUE, TRE, QUATTRO!', 'p'); } },
      disegna(gm, e, X, Y) { const t = e.t, k = Math.sin(Math.min(1, t / 52) * 1.57); if (t >= 54 && t < 100) for (const s of [-1, 1]) for (let i = 0; i < 34; i++) { const y = (t * 2.6 + i * 23) % 58, a = 1 - y / 58, r = 2 + 4.6 * a; g.globalAlpha = a; tondaS(X + s * 32 + Math.sin(i * 12.9 + 1) * 9 * (.35 + .65 * a) + Math.sin(i + t * .3) * 2 - r / 2, Y - y - 4, r, r * 1.3, r / 2, a > .72 ? '#fff0a0' : a > .42 ? '#f8b028' : '#e85018'); } g.globalAlpha = 1; sprBody('bea/' + (t < 54 ? 'piega' : t < 100 ? (t >> 3) & 1 ? 'infernale' : 'elettrica' : 'vittoria'), X + 250 * (1 - k), Y, t < 54); e.comp(t - 20); } },
    // Prima cade l'amplificatore, poi cade lei.
    { dur: 122, passo(gm, e) { const t = e.t; if (t === 16) { sfx('tonfo'); gm.wd.shake = 12; for (let i = 0; i < 8; i++) gm.wd.part(gm.p.cx + 26 + rnd(30) - 15, gm.p.feet, rnd(3) - 1.5, -rnd(1), 26, { f: 'fumo' }); } if (t === 24) sfx('verso'); if (t === 46) { sfx('riff'); gm.wd.shake = 6; } if (t === 62) gm.pop(gm.p.cx + 20, gm.p.y - 46, 'VOLUME: UNDICI.', 'p'); if (t === 92) sfx('salto'); },
      disegna(gm, e, X, Y) { const t = e.t, ax = X + 27, [, ah] = frameSize('scena/ampli9'), ay = Math.min(Y, -20 + (Y + 20) * (t / 16) ** 2), top = Y - ah + 1; sprFeet('scena/ampli9', ax + (t >= 46 && t < 92 ? (t & 2) - 1 : 0), ay); if (t >= 46 && t < 90) for (let i = 0; i < 3; i++) { const r = ((t - 46) * 2 + i * 22) % 66; g.globalAlpha = .6 * (1 - r / 66); g.strokeStyle = '#f878c8'; g.lineWidth = 2; g.beginPath(); g.arc(ax, Y - ah / 2, 14 + r, 0, 6.29); g.stroke(); } g.globalAlpha = 1; if (t >= 24) { const k = fra29(t, 24, 46), j = fra29(t, 92, 108); if (t < 46) sprBody('bea/tuffo', ax - 30 + 30 * k, -30 + (top + 30) * k * k); else if (t < 92) sprBody('bea/' + ((t >> 3) & 1 ? 'elettrica' : 'asta0'), ax, top); else sprBody('bea/' + (j < 1 ? 'salto' : 'saluta'), ax + (X - ax) * j, top + (Y - top) * j - Math.sin(j * 3.14) * 18, j < 1); } e.comp(t - 40); } },
    // Portata a mano dal pubblico.
    { dur: 118, passo(gm, e) { const t = e.t; if (t === 1) sfx('applauso9'); if (t % 20 === 10 && t < 70) sfx('gomma'); if (t === 72) sfx('salto'); if (t === 94) { sfx('atterra'); gm.pop(gm.p.cx, gm.p.y - 22, 'GRAZIE! LASCIATE LE SCARPE!', 'p'); } },
      disegna(gm, e, X, Y) { const t = e.t, k = Math.min(1, t / 72), x = X + 196 - 182 * k, giu = fra29(t, 84, 100); for (let i = 0; i < 13; i++) { const hx = X + 14 + i * 14; if (!gm.wd.regge(Math.floor((hx + gm.wd.view().cx) / 16), Math.floor((gm.p.feet + 3) / 16))) continue; const d = Math.abs(hx - x), su = Math.max(0, 1 - d / 60), hy = Y - 10 - su * 9 - Math.abs(Math.sin(t * .18 + i)) * 3 + giu * 40, c = ['#98a8c8', '#88b898', '#b898b8'][i % 3]; g.save(); g.beginPath(); g.rect(0, 0, W, Y); g.clip(); rect(hx - 3, hy - 1, 6, 42, 'k'); rect(hx - 2, hy, 4, 41, c); rect(hx - 4, hy - 4, 8, 5, 'k'); rect(hx - 3, hy - 3, 6, 4, c); for (let j = 0; j < 3; j++) rect(hx - 3 + j * 2.5, hy - 6, 1.5, 3, c); g.restore(); } if (t < 72) { g.save(); g.translate(x, Y - 24 + Math.sin(t * .25) * 2); g.rotate(Math.sin(t * .11) * .12); sprBody('bea/tuffo', 0, 8, true); g.restore(); } else { const j = fra29(t, 72, 94); sprBody('bea/' + (j < 1 ? 'salto' : t < 108 ? 'vittoria' : 'fermo0'), x + (X - x) * j, Y - 16 * (1 - j) - Math.sin(j * 3.14) * 34, j < 1); } e.comp(t - 40); } },
    null, // e ogni tanto la corda del Paradiso, come prima
  ],
  virgilio: [
    // Torna subito. Con calma.
    { dur: 150, passo(gm, e) { const t = e.t; if (t === 20 || t === 40) sfx('grillo'); if (t === 118) { sfx('tappo'); gm.pop(gm.p.cx, gm.p.y - 18, 'ERO IN PAUSA. DA TREDICI SECOLI.', 'c'); } },
      disegna(gm, e, X, Y) { const t = e.t, k = fra29(t, 46, 112); if (t < 118) { rect(X - 3, Y - 20, 6, 20, 'k'); rect(X - 2, Y - 20, 4, 19, 'b'); tondaS(X - 31, Y - 46, 62, 28, 3, '#000'); tondaS(X - 30, Y - 45, 60, 26, 2, '#c88040'); rect(X - 28, Y - 44, 56, 1, '#e8b070'); for (const [s, y] of [['TORNO', Y - 42], ['SUBITO', Y - 31]]) text(s, X - s.length * 4, y, 'k'); } if (t >= 46) sprBody('virgilio/' + (k < 1 ? 'passo' + ((t >> 3) & 3) : t < 140 ? 'clessidra' : 'fermo0'), X + 150 * (1 - k), Y, k < 1); e.comp(t - 60); } },
    // Dorme in poltrona: lo spettacolo può aspettare.
    { dur: 134, passo(gm, e) { const t = e.t; if (t === 10 || t === 40) sfx('sbadiglio'); if (t === 66) { sfx('campana'); gm.pop(gm.p.cx, gm.p.y - 20, 'EH? CHI? IO. PRESENTE.', 'c'); } if (t === 104) sfx('svanisce'); },
      disegna(gm, e, X, Y) { const t = e.t, giu = fra29(t, 104, 122) * 34; g.save(); g.beginPath(); g.rect(0, 0, W, Y); g.clip(); sprFeet('scena/poltrona', X, Y + giu); g.restore(); if (t < 66) { sprBody('virgilio/svenuto', X, Y - 11 + Math.sin(t * .1)); for (let i = 0; i < 3; i++) { const q = (t + i * 22) % 66; g.globalAlpha = 1 - q / 66; text('Z', X + 12 + q * .3 + Math.sin(q * .2) * 3, Y - 30 - q * .6, 'w', 'k'); } g.globalAlpha = 1; } else sprBody('virgilio/' + (t < 96 ? 'sbadiglia' : 'fermo0'), X, Y - (t < 104 ? 3 : 0)); e.comp(t - 70); } },
  ],
};
{
  const entra = Play.prototype.entra, passo = Play.prototype.stepEntrata, disegna = Play.prototype.drawEntrata;
  Play.prototype.entra = function () {
    if (this.arena || this.def.stanza || this.def.palestra || this.carry || this.def.viaggio) { entra.call(this); return; } const w = this.p.who, L = ATTORI29[w]; if (save.noattori29 || !L || ENTRATE[this.def.id] && (this.tappa | 0) < 2) { entra.call(this); return; }
    const A = save.att29 = save.att29 || {}, n = (A[w] | 0) % L.length; A[w] = n + 1; storeSave(); if (!L[n]) { entra.call(this); return; } this.entrata = { t: 0, tipo: 'att29', n, w }; this.control = false;
  };
  Play.prototype.stepEntrata = function () {
    const e = this.entrata; if (e.tipo !== 'att29') { passo.call(this); return; } const A = ATTORI29[e.w][e.n], p = this.p; e.t++; e.X = p.cx; e.Y = p.feet; A.passo(this, e); this.stepPops();
    if (e.t >= A.dur || e.t > 10 && (hit.a || hit.start)) { this.entrata = null; this.control = true; clearInput(); if (p.partner) p.trail = []; }
  };
  Play.prototype.drawEntrata = function (cx, cy) {
    const e = this.entrata; if (e.tipo !== 'att29') { disegna.call(this, cx, cy); return; } const p = this.p, X = p.cx - cx, Y = p.feet - cy + 1;
    // Il compagno arriva per conto suo, con la sua calma.
    e.comp = k => { if (!p.partner || k < 0) return; const x = Math.min(X - 17, X - 120 + k * 1.6), fermo = x >= X - 17; sprBody(p.partner + '/' + (fermo ? (p.partner === 'virgilio' ? 'bandiera' : 'fermo0') : 'corsa' + (Math.floor(x / 11) & 1)), x, Y); }; ATTORI29[e.w][e.n].disegna(this, e, X, Y);
  };
}
export const quanteEntrate29 = w => ATTORI29[w].length;
