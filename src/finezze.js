// Finezze e partite diverse (0.1.10): mucchi di foglie, impronte, «per un pelo», vibrazioni con carattere, partita da tre minuti, giro d'onore, sfide.
import { g, W, H, PAL, spr, sprFeet, sprBody, rect, text, textC, bigText, panel, fade, save, storeSave, hit, clearInput, clamp, sign, rnd, app , superG } from './core.js';
import { sfx, play, stonatura } from './audio.js';
import { ENEMY_CHARS } from './actors.js';
import { tasto, tastoW } from './quadri.js';
import { LEVELS } from './levels.js';
import { tappa, nomeTappa } from './tappe.js';
import { go, trofeo, startLevel, Play, Title } from './scenes.js';
import { chiudiOb, passoOb, passoTaglia, stepFreccia, stepSportello } from './aiuti.js';

// ---------- 73. mucchi che volano quando ci passi ----------
const MUCCHI = { selva: ['g', 'o', 'b'], acheronte: ['b', 'l'], limbo: ['e', 'w'], lussuria: ['p', 'r'], gola: ['o', 'r'], avarizia: ['y', 'o'], dite: ['l', 'd'], malebolge: ['b', 'o'], cocito: ['w', 'c'], paradiso: ['w', 'c'], silenzio: ['w', 'c'] };
const terra9 = (wd, x, y) => (wd.grid[y] || [])[x] === '#';
// Nella super grafica ogni mucchio è fatto di cose vere: foglie, pagine, monete, petali, braci. La neve resta morbida.
const MUC_S = { selva: ['foglia', '#4c7a28', '#9c5a1c', '#7a8c2c'], acheronte: ['foglia', '#4a4438', '#6a5a48', '#363028'], limbo: ['pagina', '#f2e6c6', '#d8c69a', '#fbf4de'], lussuria: ['foglia', '#e0487c', '#b01c48', '#f890b0'], gola: ['tondo', '#c8702c', '#8c3818', '#e0a850'], avarizia: ['moneta', '#f0c030', '#c88818', '#ffe070'], dite: ['tondo', '#54484c', '#38302f', '#c05020'], malebolge: ['foglia', '#6a4830', '#885020', '#4a3828'] };
function mucchioS(X, Y, seme, [tipo, ...c]) {
  g.save(); g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(X, Y + .4, 11.5, 1.6, 0, 0, 7); g.fill(); for (let i = 0; i < 15; i++) { const a = ((seme * 7 + i * 53) % 97) / 97 * 2 - 1, k = ((seme * 3 + i * 31) % 89) / 89, x = X + a * 9.5, y = Y - .6 - (1 - Math.abs(a)) * k * 4.6, r = (seme + i * 2.4) % 3 - 1.5; g.save(); g.translate(x, y); g.rotate(r * (tipo === 'moneta' ? .25 : .7)); g.fillStyle = 'rgba(0,0,0,.35)';
    if (tipo === 'pagina') { g.fillRect(-2.2, -1.2, 5, 3.2); g.fillStyle = c[i % 3]; g.fillRect(-2.5, -1.6, 5, 3.2); g.fillStyle = 'rgba(80,50,20,.5)'; g.fillRect(-1.8, -.8, 3.4, .35); g.fillRect(-1.8, .2, 2.6, .35); }
    else if (tipo === 'moneta') { g.beginPath(); g.ellipse(.2, .5, 2.6, 1.5, 0, 0, 7); g.fill(); g.fillStyle = c[1]; g.beginPath(); g.ellipse(0, .2, 2.5, 1.4, 0, 0, 7); g.fill(); g.fillStyle = c[i % 2 * 2]; g.beginPath(); g.ellipse(0, -.2, 2.3, 1.2, 0, 0, 7); g.fill(); }
    else if (tipo === 'tondo') { g.beginPath(); g.arc(.3, .5, 1.7, 0, 7); g.fill(); g.fillStyle = c[i % 3]; g.beginPath(); g.arc(0, 0, 1.6, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.arc(-.5, -.6, .5, 0, 7); g.fill(); }
    else { const f = (o, q) => { g.fillStyle = q; g.beginPath(); g.moveTo(-3 - o, 0); g.quadraticCurveTo(0, -2.4 - o, 3 + o, 0); g.quadraticCurveTo(0, 2 + o, -3 - o, 0); g.fill(); }; f(.35, 'rgba(0,0,0,.45)'); f(0, c[i % 3]); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(-2.2, -.2, 4.4, .35); }
    g.restore(); } g.restore();
}
export function drawMucchi(gm, cx, cy) {
  const c = MUCCHI[gm.def.biome]; if (!c || gm.arena) return; const wd = gm.wd, F = gm.muc = gm.muc || { via: {}, sup: null }; if (!F.sup) { F.sup = []; for (let x = 6; x < wd.w - 4; x++) { if ((x * 37 + (gm.i + 3) * 11 + (gm.tappa | 0) * 5) % 13) continue; for (let y = 2; y < wd.h; y++) if (terra9(wd, x, y)) { if (!terra9(wd, x, y - 1) && terra9(wd, x - 1, y) && terra9(wd, x + 1, y) && (wd.grid[y - 1] || [])[x] === '.') F.sup.push([x * 16 + 8, y * 16]); break; } } }
  for (const [x, y] of F.sup) { const X = Math.round(x - cx), Y = Math.round(y - cy); if (X < -16 || X > W + 16 || F.via[x]) continue; if (superG() && MUC_S[gm.def.biome]) mucchioS(X, Y, x, MUC_S[gm.def.biome]); else for (let i = 0; i < 9; i++) { const a = (x * 7 + i * 5) % 17 - 8, h = Math.max(0, 3 - Math.abs(a) * .35); rect(X + a, Y - 1 - Math.round(h * ((i % 3) / 2)), 3, 2, c[(i + (x >> 4)) % c.length]); } if (gm.p.ground && Math.abs(gm.p.cx - x) < 9 && Math.abs(gm.p.feet - y) < 6 && Math.abs(gm.p.vx) > .5) { F.via[x] = 1; sfx('struscia'); for (let i = 0; i < 12; i++) wd.part(x + rnd(16) - 8, y - 3, gm.p.vx * .5 + rnd(1.6) - .8, -1.2 - rnd(1.6), 46, { c: c[i % c.length], s: 2, g: .05 }); const n = save.stat.mucchi = (save.stat.mucchi | 0) + 1; if (n >= 50) trofeo('foglie'); } }
}
// ---------- 76. impronte: scarpette di Dante, sandali di Virgilio, tacchi di Beatrice ----------
const MORBIDI = { cocito: '#7898c8', paradiso: '#b8c8e8', silenzio: '#90a0c8', acheronte: '#3c3428', gola: '#6c2018', avarizia: '#a87820', selva: '#28401c' };
export function passoOrme(gm) { if (!MORBIDI[gm.def.biome]) return; const L = gm.orme9 = gm.orme9 || [], p = gm.p, u = L[L.length - 1]; if (p.ground && !p.dead && terra9(gm.wd, Math.floor(p.cx / 16), Math.floor((p.feet + 2) / 16)) && (!u || Math.abs(u[0] - p.cx) > 9)) L.push([p.cx, p.feet, gm.t, p.who, p.face]); while (L.length && gm.t - L[0][2] > 420) L.shift(); }
export function drawOrme(gm, cx, cy) { const L = gm.orme9, c = MORBIDI[gm.def.biome]; if (!L || !c) return; g.save(); for (const [x, y, t, w, f] of L) { const X = Math.round(x - cx), Y = Math.round(y - cy); if (X < -6 || X > W + 6) continue; g.globalAlpha = Math.min(.85, (420 - gm.t + t) / 160); if (w === 'bea') { rect(X - 2 * f, Y, 1, 2, c); rect(X, Y, 3, 1, c); } else if (w === 'dante') { rect(X - 2, Y, 4, 1, c); rect(X + (f > 0 ? 2 : -3), Y - 1, 1, 1, c); } else rect(X - 2, Y, 5, 1, c); } g.restore(); }
// ---------- 77. per un pelo: atterri sull'orlo del buco e il tempo si ferma un istante ----------
export function passoPelo(gm) {
  const p = gm.p, Q = gm.pelo = gm.pelo || { t: -999, su: 0, v: 0 }; if (!p.ground) { Q.su = 1; Q.v = p.vy; return; } if (!Q.su) return; Q.su = 0; if (save.nozoom || gm.def.viaggio || p.dead || gm.win || gm.talk || gm.boss || p.inv > 0 || Q.v < 1.4 || gm.t - Q.t < 1500) return;
  const y = Math.floor((p.feet + 3) / 16), sotto = x => gm.wd.isSolid(Math.floor(x / 16), y) || gm.wd.isOneWay(Math.floor(x / 16), y), vuoto = x => { const a = Math.floor(x / 16); for (let k = y; k < gm.wd.h; k++) if (gm.wd.isSolid(a, k) || gm.wd.isOneWay(a, k)) return false; return true; }, d = !sotto(p.cx - 2) && vuoto(p.cx - 6) ? -1 : !sotto(p.cx + 2) && vuoto(p.cx + 6) ? 1 : 0;
  if (d) { Q.t = gm.t; Q.d = d; gm.stop = 34; sfx('faccia'); vibra(gm, 'pelo'); const n = save.stat.peli = (save.stat.peli | 0) + 1; if (n >= 10) trofeo('pelo'); }
}
export const zoomPelo = gm => { const k = gm.pelo ? gm.t - gm.pelo.t : 999; return k < 5 ? 1 + k * .16 : k < 30 ? 1.8 : k < 40 ? 1.8 - (k - 30) * .08 : 1; };
export function drawPelo(gm, cx, cy) { const Q = gm.pelo, k = Q ? gm.t - Q.t : 999; if (k > 36) return; const p = gm.p, X = p.cx - cx, Y = p.feet - cy; for (let i = 0; i < 4; i++) rect(X + Q.d * (5 + i * 2), Y + 2 + ((k * 2 + i * 5) % 18), 2, 2, i & 1 ? 'l' : 'b'); for (const e of [-3, 2]) { rect(X + e, Y - p.h - 9, 3, 4, 'k'); rect(X + e + 1, Y - p.h - 8, 1, 2, 'w'); } if (k > 6) { const s = 'PER UN PELO!'; text(s, clamp(X - s.length * 4, 4, W - s.length * 8 - 4), Y - p.h - 22, (k >> 2) & 1 ? 'y' : 'w', 'k'); } }
// ---------- 96. vibrazioni con carattere ----------
const VIBRA = { dante: [40, 40, 24, 60, 90], bea: [18, 24, 18, 24, 60, 24, 18], virgilio: [130], cuore: [16, 90, 24], svenuto: [30, 60, 40, 60, 60, 60, 220], trofeo: [14, 40, 14, 40, 14, 40, 90], pelo: [8, 30, 8, 30, 8], boss: [20, 60, 40, 60, 80, 60, 160] };
export const vibra = (gm, k) => { if (save.vib && app.buzz && VIBRA[k]) app.buzz(VIBRA[k]); };
export function passoVibra(gm) { const p = gm.p, V = gm.vib9 = gm.vib9 || { hp: p.hp, tr: Object.keys(save.trofei).length }; if (p.hp < V.hp) vibra(gm, p.dead ? 'svenuto' : p.who); V.hp = p.hp; if (gm.boss && !V.b) { V.b = 1; vibra(gm, 'boss'); } if (!gm.boss) V.b = 0; if (p.hp === 1 && p.maxHp > 1 && !p.dead && gm.t % 90 === 0) vibra(gm, 'cuore'); if (gm.t % 30 === 0) { const n = Object.keys(save.trofei).length; if (n > V.tr) vibra(gm, 'trofeo'); V.tr = n; } stonatura(p.hp === 1 && p.maxHp > 1 && !p.dead && !gm.win ? 1 : 0); }

// ---------- 94. giro d'onore: si ricomincia tenendo tutto, coi nemici promossi ----------
export function passoGiro(gm) { const G = save.giro | 0; if (!G) return; for (const e of gm.wd.ents) if (e.enemy && !e.giro9) { e.giro9 = 1; if (!e.ghost) e.hp += Math.min(2, G); } }
export function drawTocchi(gm, cx, cy) { if (!save.giro) return; for (const e of gm.wd.ents) if (e.giro9 && !e.gone && e.w < 40) { const X = Math.round(e.x + e.w / 2 - cx), Y = Math.round(e.y - cy) - 3; if (X < -12 || X > W + 12) continue; rect(X - 7, Y - 2, 15, 3, 'k'); rect(X - 6, Y - 1, 13, 1, 'd'); rect(X - 4, Y - 5, 9, 4, 'k'); rect(X - 3, Y - 4, 7, 2, 'd'); rect(X + 6, Y, 1, 4, 'y'); rect(X + 5, Y + 4, 3, 2, 'y'); } }
export class Giro {
  constructor(back) { this.back = back || (() => new Title()); this.t = 0; this.i = 0; app.ui = 'menu'; play('mappa'); this.ok = save.level >= 10 || save.trucchi.salti; this.v = save.giro ? ['GIRO ' + (save.giro + 1) + ': ANCORA PIÙ DURO', 'TORNA AL VIAGGIO NORMALE', 'RESTO COSÌ'] : ['SI RIPARTE!', 'CI PENSO']; }
  get tasti() { return { a: 'SCEGLI', b: 'ESCI' }; }
  tap(x, y) { if (y < 18) { go(this.back); return false; } const k = Math.floor((y - 118) / 17); if (this.ok && k >= 0 && k < this.v.length) { this.i = k; return true; } return !this.ok; }
  step() { this.t++; if (hit.b || hit.start || (!this.ok && hit.a)) { sfx('menu'); go(this.back); return; } if (!this.ok) return; const n = this.v.length; if (hit.down) { this.i = (this.i + 1) % n; sfx('menu'); } if (hit.up) { this.i = (this.i + n - 1) % n; sfx('menu'); } if (hit.a) { sfx('ok'); if (this.i === n - 1) go(this.back); else if (this.i === 0) { save.giro = Math.min(3, (save.giro | 0) + 1); trofeo('giro'); storeSave(); go(() => startLevel(0, 1)); } else { save.giro = 0; storeSave(); go(this.back); } } }
  draw() {
    rect(0, 0, W, H, '#281848'); for (let i = 0; i < 40; i++) rect((i * 53 + this.t) % W, (i * 37 + (this.t >> 1)) % 180, 3, 3, 'yprcg'[i % 5]); rect(0, 0, W, 17, 'k'); text('GIRO D\'ONORE', 8, 5, 'y'); { const w = tastoW('b'); tasto('b', W - 40 - w, 3); text('ESCI', W - 36, 5, 'l'); } panel(16, 24, 288, 88, 'y', 'n');
    const L = this.ok ? ['SI RICOMINCIA DAL PARADISO, MA', 'TENENDO TUTTO: ARMI, VESTITI,', 'FIORINI E FIGURACCE. I NEMICI SI', 'SONO LAUREATI: RESISTONO DI PIÙ.', 'GLI OBIETTIVI VALGONO DOPPIO.'] : ['PRIMA SI VEDONO LE STELLE.', 'FINISCI IL VIAGGIO, POI SI RIPARTE', 'TENENDO TUTTO. I NEMICI INTANTO', 'STUDIANO PER LA LAUREA.']; L.forEach((s, i) => text(s.slice(0, 34), 26, 34 + i * 12, i ? 'w' : 'c'));
    if (this.ok) this.v.forEach((s, i) => { const y = 118 + i * 17, su = i === this.i; rect(30, y, 260, 15, 'k'); rect(31, y + 1, 258, 13, su ? '#a01c08' : '#483070'); textC(s, y + 4, su ? 'w' : 'e'); }); else sprBody('dante/svenuto', 160, 172);
  }
}

// ---------- 91. partita veloce: tre minuti, tappe a caso, un punteggio solo ----------
const caso9 = u => { const m = save.level >= 10 || save.trucchi.salti ? 9 : Math.min(9, save.level), L = []; for (let i = 0; i <= m; i++) for (const n of [1, 2]) if (i + '-' + n !== u) L.push([i, n]); return L[Math.floor(rnd(L.length))]; };
export function partiVeloce(q) { const [i, n] = caso9(q && q.u), D = tappa(i, n), v = q || { t: 10800, pt: 0, tap: 0 }; v.u = i + '-' + n; const P = new Play({ ...D, needObol: false, arena: null, boss: null, veloce: v, extra: true, nomeV: nomeTappa(i, n), hero: D.hero }, { carry: v.c }); P.score = v.pt; return P; }
export function passoVeloce(gm) { const v = gm.def.veloce; if (!v || gm.win || v.fine) return; v.pt = gm.score; if (gm.p.dead) { if (gm.p.dead === 1) { v.t = Math.max(60, v.t - 600); gm.pop(gm.p.cx, gm.p.y - 20, '-10 SECONDI', 'r'); } return; } v.t--; if (v.t <= 600 && v.t % 60 === 0) sfx('telefono'); if (v.t <= 0) { v.fine = 1; sfx('campana'); go(() => new FineVeloce(v)); gm.sospeso = true; } }
export function drawVeloce(gm) { const v = gm.def.veloce; if (!v || gm.win) return; const s = Math.max(0, Math.ceil(v.t / 60)), q = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'), al = s <= 10; rect(124, 18, 72, 20, 'k'); rect(125, 18, 70, 19, al && (gm.t >> 3) & 1 ? '#a01c08' : '#302050'); bigText(q, 128, 18, al ? 'w' : 'y'); if (gm.t < 150 && gm.def.nomeV) textC(gm.def.nomeV, 44, 'w', 'k'); }
export function fineTappaVeloce(gm) { const v = gm.def.veloce, p = gm.p; v.tap++; v.pt = gm.score + 1500; v.t += 900; v.c = { terz: p.terz, rime: p.rime, maxHp: p.maxHp, partner: p.partner || null, who: p.who, score: v.pt }; go(() => partiVeloce(v), 'pagina'); }
export class FineVeloce {
  constructor(v) { this.v = v; this.t = 0; this.i = 0; app.ui = 'menu'; play('vittoria'); const R = save.veloce | 0; this.nuovo = v.pt > R; if (this.nuovo) save.veloce = v.pt; save.stat.veloci = (save.stat.veloci | 0) + 1; save.florins += Math.min(40, Math.floor(v.pt / 800)); trofeo('veloce'); if (v.tap >= 3) trofeo('espresso'); storeSave(); }
  get tasti() { return { a: 'SCEGLI', b: 'ESCI' }; }
  tap(x, y) { if (y > 140) { this.i = x < W / 2 ? 0 : 1; return true; } return false; }
  step() { this.t++; if (this.t < 30) return; if (hit.left || hit.right) { this.i ^= 1; sfx('menu'); } if (hit.b || hit.start) { go(() => new Title('GIOCHI')); return; } if (hit.a) { sfx('ok'); go(this.i ? () => new Title('GIOCHI') : () => partiVeloce()); } }
  draw() { rect(0, 0, W, H, 'R'); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283 + this.t * .01; for (let r = 40; r < 220; r += 7) rect(160 + Math.cos(a) * r, 90 + Math.sin(a) * r, 3, 3, i & 1 ? 'r' : 'o'); } bigText('TEMPO!', 112, 12, 'y'); panel(40, 38, 240, 92, 'y', 'n'); const n = Math.min(this.v.pt, Math.floor(this.v.pt * Math.min(1, this.t / 70))), s = String(n); bigText(s, 160 - s.length * 8, 48, 'w'); textC('TAPPE FINITE: ' + this.v.tap, 76, 'c'); textC(this.nuovo ? 'NUOVO RECORD!' : 'RECORD: ' + save.veloce, 92, this.nuovo && (this.t >> 3) & 1 ? 'p' : 'y'); textC(this.v.tap >= 3 ? 'UN CAFFÈ A VIRGILIO. DOPPIO.' : this.v.tap ? 'MICA MALE, PER UN POETA.' : 'IL MINUTO QUI DURA MENO.', 112, 'w'); sprBody('dante/' + (this.nuovo ? 'balla' + ((this.t >> 4) & 1) : 'svenuto'), 24, 174); ['ANCORA!', 'BASTA'].forEach((q, i) => { const x = 60 + i * 110; rect(x, 142, 96, 20, i === this.i ? 'y' : 'k'); rect(x + 1, 143, 94, 18, i === this.i ? '#a01c08' : '#302050'); textC(q, 149, i === this.i ? 'w' : 'l', null, x + 48); }); }
}

// ---------- tutti insieme, a ogni passo e a ogni disegno ----------
export function passoFinezze(gm) { passoOrme(gm); passoPelo(gm); passoVibra(gm); passoGiro(gm); passoTaglia(gm); passoOb(gm); stepFreccia(gm); stepSportello(gm); passoVeloce(gm); }
