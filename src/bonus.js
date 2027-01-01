// Livelli di un altro tipo (0.1.10): il sogno dello svenuto, l'ascensore delle epoche, la scalata di Lucifero, il cielo da disegnare.
import { g, W, H, PAL, spr, sprFeet, sprBody, rect, text, textC, bigText, panel, wrap, save, storeSave, pad, hit, clamp, sign, rnd, hasFrame, app } from './core.js';
import { sfx, nota, play } from './audio.js';
import { MAKE, ENEMY_CHARS } from './actors.js';
import { butta } from './compagni.js';
import { PLUS } from './cerchi.js';
import { join } from './levels.js';
import { tasto, tastoW, Faccia } from './quadri.js';
import { VIAGGIATORI } from './portali.js';
import { go, trofeo, Play, Card, Title, MapScene } from './scenes.js';

// ---------- il sogno: ogni tanto, svenendo, si finisce qui per venti secondi ----------
const SOGNI = [join([`
..............................
...$.$......o.........$.$.....
..=====....===.......=====....
.......$.$........+...........
......=====......===....o.....
.o......................===...
===........$.$.$..............
..........========......$.$.$.
..S...$..............$........
##############################
##############################`, `
..............................
....$.$.$.........o...........
...=======.......===....$.$...
............$.$........=====..
...........=====..............
..o................$.$.$......
.===..............=======.....
.......$.$....................
......=====.....o......$..$...
##############################
##############################`])];
// Nuvole larghe una casella in più per parte, e più basse: in un sogno non si deve soffrire (0.1.26).
const larghe26 = m => m.split('\n').map(r => { const q = [...r]; for (let i = 0; i < r.length; i++) if (r[i] === '=') for (const d of [-1, 1]) if (q[i + d] === '.' && r[i + d] === '.') q[i + d] = '='; return q.join(''); }).join('\n');
export const sognoNuovo = () => { const m = SOGNI[Math.floor(rnd(SOGNI.length))]; return { ...SOGNO, map: Array.isArray(m) ? m.map(larghe26) : larghe26(m) }; };
export const SOGNO = { id: 'sogno', name: 'IL SOGNO DELLO SVENUTO', sub: 'SI SALTA ANCHE IN ARIA', hero: 'dante', biome: 'silenzio', bg: 'sfondi/sogno', music: 'bagliori', plat: 'nuvola', extra: true, stanza: true, sogno: true, map: SOGNI[0], signs: [], guide: [], balla: ['comparse/pecora', 'comparse/gufo'], serve: s => (s.stat.sogni | 0) > 0, come: 'SVIENI. CON UN PO\' DI FORTUNA, SOGNI' };
PLUS.push(SOGNO);
const PENSIERI = ['LAURA? NO, QUELLA È DI PETRARCA.', 'STO VOLANDO! …HO CHIUSO IL GAS?', 'BEATRICE MI SORRIDE. È UN SOGNO.', 'SONO IN MUTANDE ALLA LEZIONE DI BRUNETTO.', 'IL MIO LIBRO È PRIMO IN CLASSIFICA!'];
export function vaiAlSogno(gm) { // true se stavolta si sogna
  if (gm.arena || gm.def.stanza || gm.def.extra || save.nosogni || gm.sognato || Math.random() > (save.stat.sogni ? .22 : .5)) return false; gm.sognato = true; save.stat.sogni = (save.stat.sogni | 0) + 1; annota('sogno', gm); storeSave(); trofeo('sogno'); return true;
}
export function passoSogno(gm) { // aria densa: si cade piano e si può saltare anche a mezz'aria
  if (!gm.def.sogno) return; const p = gm.p; if (p.vy > 1.3) p.vy = 1.3; if (!p.ground && hit.a && (p.salti9 | 0) < 4) { p.salti9 = (p.salti9 | 0) + 1; p.vy = -3.4; p.bounced = true; hit.a = false; p.buf = 0; sfx('plin'); for (let i = 0; i < 5; i++) gm.wd.part(p.cx + rnd(12) - 6, p.feet, rnd(1) - .5, .5, 24, { f: 'piuma' }); } if (p.ground) p.salti9 = 0; if (gm.t === 40) gm.pop(p.cx, p.y - 14, 'ZZZ…', 'c'); if (gm.t === 190) gm.pop(p.cx, p.y - 18, 'SALTO… SULL\'ARIA!', 'y'); { const n26 = gm.wd.spawns.filter(s => '$oP'.includes(s.c) && s.dead).length; if (n26 > (gm.presi26 | 0)) { gm.tempoS = Math.min(gm.tempoM, gm.tempoS + 60 * (n26 - (gm.presi26 | 0))); gm.presi26 = n26; } } if (gm.t === 90) gm.pop(p.cx, p.y - 18, PENSIERI[(save.stat.sogni | 0) % PENSIERI.length], 'w'); if (gm.t % 40 === 0) gm.wd.part(gm.wd.cam.x + rnd(W), gm.wd.cam.y + H - 6, rnd(.4) - .2, -.6, 160, { ch: 'Z', c: 'c' });
}

// ---------- l'ascensore delle epoche: sei piani, sei secoli, porte che si aprono ----------
const PIANI = [
  { n: 'PREISTORIA', a: 'CINQUANTAMILA ANNI FA', chi: 'cavernicolo', nem: 'Bee', e: '', dice: 'QUI NON C\'È NIENTE. NEMMENO LE SCALE.' },
  { n: 'ROMA ANTICA', a: '44 AVANTI CRISTO', chi: 'centurione', nem: 'zzr', e: 'seppia', dice: 'IDI DI MARZO. SCENDA CHI PUÒ.' },
  { n: 'MEDIOEVO', a: 'MILLETRECENTO', chi: 'giotto', nem: 'tbt', e: '', dice: 'CASA MIA! CHE PUZZA.' },
  { n: 'RINASCIMENTO', a: 'MILLECINQUECENTO', chi: 'leonardo', nem: 'rgb', e: '', dice: 'TUTTI CHE DISEGNANO. NESSUNO CHE CUCINA.' },
  { n: 'ANNI SETTANTA', a: 'MILLENOVECENTOSETTANTASETTE', chi: 'disco', nem: 'ibi', e: 'neon', dice: 'CHE MUSICA! CHE CAPELLI! CHE PANTALONI!' },
  { n: 'FUTURO', a: 'TREMILAVENTUNO', chi: 'robot', nem: 'mzm', e: 'tascabile', dice: 'IL PARCHEGGIO. L\'AVEVA DETTO, IL ROBOT.' },
];
const VERI = { B: 'ბ', e: 'ე', z: 'ზ', r: 'r', t: 't', b: 'b', g: 'ლ', i: 'ი', m: 'm' };
PLUS.push({ id: 'epoche', name: 'L\'ASCENSORE DELLE EPOCHE', sub: 'SEI PIANI, SEI SECOLI', hero: 'dante', extra: true, ascensore: true, biome: 'posta', bg: 'sfondi/epoche', music: 'epoche', plat: 'pass_ferro', spike: 'spine1', signs: ['PORTATA MASSIMA: DUE POETI E MEZZO.'], guide: [], balla: ['celebri/robot', 'celebri/disco', 'celebri/cavernicolo', 'celebri/centurione'], serve: s => Object.keys(s.incontri || {}).length >= 5, come: 'INCONTRA 5 FRA CELEBRITÀ E TURISTI DEL TEMPO', map: join([`
....................
....................
....................
....................
....................
.....====..====.....
....................
....................
..====........====..
...S................
####################
####################`]) });
export function stepAscensore(gm) {
  if (!gm.def.ascensore || gm.win) return; const A = gm.asc = gm.asc || { i: -1, t: 0, y: 0, st: 'sale', v: 0 }, p = gm.p, wd = gm.wd; A.t++; const vive = wd.ents.filter(e => e.enemy && !e.gone).length;
  if (A.st === 'sale') { A.v = Math.min(5, A.v + .09); A.y += A.v; if (A.t % 9 === 0) sfx('atterra'); if (A.t % 3 === 0) wd.part(rnd() < .5 ? 3 : 317, 150, 0, 2, 20, { c: 'y' }); if (A.t > 130) { A.i++; A.t = 0; A.st = A.i >= PIANI.length ? 'cima' : 'piano'; A.v = 0; sfx('campana'); wd.shake = 8; if (A.st === 'piano') { const q = PIANI[A.i]; A.q = q; gm.pop(160, 60, q.n, 'y'); A.ospite = { t: 0 }; if (hasFrame('celebri/' + q.chi + '0')) { save.incontri = save.incontri || {}; if (VIAGGIATORI[q.chi] && !save.incontri[q.chi]) save.incontri[q.chi] = 1; } } else { trofeo('ascensore'); gm.over = true; gm.control = false; p.vx = 0; gm.win = 1; play('vittoria'); } } }
  else if (A.st === 'piano') { const q = A.q; if (A.t === 70) { gm.fac = new Faccia(p.who, p.who === 'bea' ? 1 : 2, q.dice, 1); gm.facT = 300; } if (A.t > 60 && A.t < 60 + q.nem.length * 100 && (A.t - 61) % 100 === 0) { const k = (A.t - 61) / 100, c = VERI[q.nem[k]], x = k & 1 ? 40 : 280, y = 'bm'.includes(q.nem[k]) ? 70 : 160; if (MAKE[c]) { wd.burst(x, y - 10, 8); sfx('luce'); wd.ents.push(MAKE[c]({ c, x, y, tx: x >> 4, ty: (y >> 4) - 1, temp: true, num: 1 }, gm)); } } if (A.t > 80 + q.nem.length * 100 && !vive || A.t > 1500) { for (const e of wd.ents) if (e.enemy) e.gone = true; gm.pop(160, 70, 'PIANO FATTO!', 'g'); butta(gm, A.i & 1 ? '+' : 'o', 150, 60, -.5, -2); for (let k = 0; k < 4; k++) butta(gm, '$', 160, 60, (k - 1.5) * .6, -2.4); A.st = 'sale'; A.t = 0; sfx('leva'); } }
}
// Dietro le porte: un quadretto per ogni secolo.
const cielo9 = (a, b) => { for (let i = 0; i < 7; i++) rect(114, 44 + i * 10, 92, 10, i < 3 ? a : b); rect(114, 104, 92, 10, 'k'); };
const EPOCA9 = [
  t => { cielo9('#c86030', '#e8a050'); for (let i = 0; i < 22; i++) rect(166 - i, 62 + i * 2, 12 + i * 2, 2, '#583020'); rect(164, 60, 16, 3, 'r'); for (let i = 0; i < 6; i++) { const k = (t + i * 14) % 60; rect(170 + Math.sin(i * 3 + t * .05) * 8, 58 - k * .3, 3, 3, i & 1 ? 'l' : 'd'); } rect(172, 63, 2, 20 + (t >> 3) % 10, 'o'); rect(114, 104, 92, 10, '#486028'); },
  () => { cielo9('#80b8e8', '#c8e0f0'); for (const x of [118, 134, 186, 200]) { rect(x, 58, 7, 46, 'w'); rect(x + 2, 58, 1, 46, 'l'); rect(x - 2, 55, 11, 3, 'w'); rect(x - 2, 102, 11, 3, 'w'); } rect(114, 50, 92, 5, 'w'); rect(114, 49, 92, 1, 'l'); rect(114, 104, 92, 10, '#c8a870'); },
  t => { cielo9('#283058', '#485088'); rect(184, 50, 9, 9, 'e'); for (const [x, y, w] of [[116, 66, 16], [136, 78, 12], [172, 72, 14], [190, 62, 14]]) { rect(x, y, w, 104 - y, '#584858'); for (let i = 0; i < w; i += 4) rect(x + i, y - 3, 2, 3, '#584858'); rect(x + w / 2 - 1, y + 8, 3, 5, (t >> 5) & 1 ? 'y' : 'o'); } rect(114, 104, 92, 10, '#385030'); },
  () => { cielo9('#98c8e8', '#f0d8a8'); for (let i = 0; i < 20; i++) { const h = Math.round(Math.sqrt(400 - (i - 10) * (i - 10) * 4) * 1.1); rect(128 + i * 2, 88 - h, 2, h, i % 5 === 0 ? 'w' : '#c85030'); } rect(126, 88, 44, 16, 'e'); rect(145, 60, 6, 7, 'w'); rect(147, 56, 2, 4, 'y'); rect(184, 58, 11, 46, 'e'); for (let y = 62; y < 100; y += 10) rect(187, y, 5, 5, '#806040'); rect(114, 104, 92, 10, '#a88858'); },
  t => { rect(114, 44, 92, 70, '#40105c'); for (let i = 0; i < 9; i++) { const a = t * .03 + i * .7; for (let r = 10; r < 70; r += 6) rect(160 + Math.cos(a) * r, 56 + Math.abs(Math.sin(a)) * r, 3, 3, 'pcygor'[i % 6]); } rect(159, 44, 2, 6, 'l'); for (let y = 0; y < 12; y += 3) for (let x = 0; x < 12; x += 3) rect(154 + x, 50 + y, 2, 2, ((x + y + (t >> 3)) % 9) < 3 ? 'w' : 'l'); for (let x = 0; x < 92; x += 12) rect(114 + x, 104, 12, 10, 'ypcr'[((x / 12) + (t >> 4)) & 3]); },
  t => { cielo9('#081838', '#103868'); for (const [x, y, w] of [[116, 60, 10], [130, 74, 12], [178, 54, 11], [192, 70, 12]]) { rect(x, y, w, 104 - y, '#286890'); for (let q = y + 3; q < 102; q += 6) rect(x + 2, q, w - 4, 2, (q + t) % 40 < 28 ? 'c' : 'd'); } const k = (t * .8) % 130; rect(100 + k, 58, 10, 3, 'p'); rect(103 + k, 56, 4, 2, 'c'); rect(98 + k, 59, 2, 1, 'y'); rect(114, 104, 92, 10, '#304868'); },
];
export function drawPelo9(cy) { const h = Math.round((78 * 16 - 180 - cy) * .45) % 360; for (let i = -1; i < 2; i++) { spr('sfondi/scalata', 0, i * 360 + h); spr('sfondi/scalata', 0, i * 360 + 180 + h, false, null, true); } }
export function drawAscensore(gm) { const A = gm.asc, y = A ? A.y % 360 : 0, k = Math.floor(y); for (let i = -1; i < 2; i++) { spr('sfondi/epoche', 0, i * 360 + k); spr('sfondi/epoche', 0, i * 360 + 180 + k, false, null, true); } if (A && A.st === 'piano' && A.t < 999) { const q = A.q, a = Math.min(1, A.t / 24); rect(112, 42, 96, 74 * a, 'k'); const hA = Math.max(0, 70 * a - 2); rect(110, 40, 100, 2, 'o'); rect(109, 40, 3, 74 * a, 'o'); rect(208, 40, 3, 74 * a, 'o'); g.save(); g.beginPath(); g.rect(114, 44, 92, hA); g.clip(); EPOCA9[A.i](A.t); g.restore(); if (a >= 1 && hasFrame('celebri/' + q.chi + '0')) sprFeet('celebri/' + q.chi + ((A.t >> 4) & 1), 160, 114); rect(160 - 48 * (1 - a), 42, 1, 74, 'k'); } }
export function hudAscensore(gm) { const A = gm.asc; if (!A || gm.win) return; const n = clamp(A.i + 1, 0, 6); rect(276, 24, 40, 34, 'k'); rect(277, 25, 38, 32, '#302008'); text('PIANO', 277, 27, 'o'); bigText(String(n), 288, 38, A.st === 'sale' && (gm.t >> 3) & 1 ? 'y' : 'r'); if (A.st === 'piano' && A.t < 200) { const q = A.q; textC(q.a, 122, 'c', 'k'); } }
export const effettoPiano = () => { const s = app.scene; return s instanceof Play && s.asc && s.asc.st === 'piano' && !s.pause && !s.win ? s.asc.q.e : ''; };

// ---------- la scalata di Lucifero: su per il pelo, e soffre il solletico ----------
const scalata = () => { // di due file in due file, sempre a portata di salto
  const R = Array.from({ length: 78 }, () => '#..................#'.split('')), P = (y, x, n, c = '=') => { for (let i = 0; i < n; i++) R[y][x + i] = c; }, X = [3, 8, 12, 7, 2, 7, 12, 14, 9, 4, 8, 13, 9, 3]; for (let x = 0; x < 20; x++) R[76][x] = R[77][x] = '#'; R[75][4] = 'S'; R[75][7] = 'i';
  for (let i = 0, y = 74; y > 7; y -= 2, i++) { const x = X[i % X.length], n = i % 5 === 4 ? 3 : 4; P(y, x, n); if (i % 3 === 1) R[y - 1][x + 1] = '$'; if (i % 3 === 1) R[y - 1][x + 2] = '$'; if (i % 7 === 3) R[y - 1][x + 1] = 'o'; if (i % 9 === 5) R[y - 1][x + 2] = 'b'; if (i % 11 === 7) R[y - 1][x + 1] = '+'; if (i === 11 || i === 22) R[y - 1][x + 1] = 'G'; if (i % 8 === 6) R[y - 3][x > 9 ? 3 : 15] = 'c'; } P(6, 2, 15, '#'); R[6][16] = '.'; R[5][5] = 'E'; R[5][10] = '$'; R[5][12] = '$'; return R.map(r => r.join('')); };
export const SCALATA = { id: 'scalata', name: 'LA SCALATA DI LUCIFERO', sub: 'SI ESCE DI QUI. SÌ, DAVVERO', hero: 'dante', extra: true, sale9: true, biome: 'cocito', bg: 'sfondi/scalata', music: 'finale', plat: 'pass_legno', spike: 'spine2', signs: ['VIETATO TIRARE IL PELO. VIETATISSIMO FARE IL SOLLETICO.'], guide: [], balla: ['nemici/pinguino', 'boss/diavolo', 'nemici/orso'], serve: s => s.level >= 10, come: 'BATTI LUCIFERO', map: scalata() };
PLUS.push(SCALATA);
const RISATE = ['HI HI HI! LÌ NO!', 'BASTA! IL FIANCO NO!', 'HA HA HA! CHI È?', 'UNA PULCE! HO UNA PULCE!', 'ETCIÙ… NO, FALSO ALLARME.'];
export function stepScalata(gm) {
  if (!gm.def.sale9 || gm.win) return; const p = gm.p, wd = gm.wd, S = gm.sca = gm.sca || { g: wd.h * 16 + 30, t: 0, r: 0 }; S.t++; if (gm.talk || p.dead) { if (p.dead) S.g = Math.max(S.g, p.feet + 150); return; }
  // Il gelo sale dal basso, ma aspetta chi resta indietro.
  const d = S.g - p.feet; S.g -= S.t < 300 ? 0 : d > 170 ? 1.1 : d > 90 ? .32 : .13; if (p.feet > S.g + 4) { p.hurt(1, p.face); p.vy = -6.2; p.bounced = true; S.g += 90; sfx('gelo'); gm.pop(p.cx, p.y - 12, 'CHE FREDDO!', 'c'); }
  // Ogni tanto ride, e il pelo trema.
  if (S.t % 640 === 560) { S.r = 90; gm.pop(160, wd.cam.y + 46, RISATE[Math.floor(S.t / 640) % RISATE.length], 'r'); sfx('ruggito'); } if (S.r > 0) { S.r--; wd.shake = Math.max(wd.shake, 4); if (!p.ground) p.x += Math.sin(S.r * .2) * .5; if (S.r % 15 === 0) wd.shots.push({ kind: 'ghiacciolo', chi: 'ghiaccio', from: 'e', life: 160, x: 24 + rnd(270), y: wd.cam.y - 8, w: 7, h: 13, vx: 0, vy: 1.4, g: .05, art(q, X, Y) { rect(X, Y, 7, 7, 'k'); rect(X + 1, Y, 5, 7, 'c'); rect(X + 2, Y + 7, 3, 5, 'w'); } }); }
}
export function drawGelo(gm, cx, cy) { const S = gm.sca; if (!S || gm.win) return; const Y = Math.round(S.g - cy), t = gm.t; if (Y > H) { return; } g.save(); g.globalAlpha = .82; rect(0, Y, W, H - Y + 8, '#a4d8fc'); g.globalAlpha = 1; for (let x = 0; x < W; x += 8) { const h = 5 + ((x * 7) % 11) + Math.sin(t * .1 + x) * 2; rect(x + 1, Y - h, 5, h + 2, 'k'); rect(x + 2, Y - h + 1, 3, h, (x >> 3) & 1 ? 'w' : 'c'); } g.restore(); }

// ---------- il cielo da disegnare: unisci le stelle ----------
const COSTELLAZIONI = [
  ['IL NASO DI DANTE', 'SI VEDE ANCHE DI GIORNO.', [[110, 40], [150, 46], [168, 62], [214, 74], [176, 82], [166, 96], [140, 104], [112, 92]]],
  ['LA CHITARRA MINORE', 'ACCORDATA UNA VOLTA SOLA, NEL DUECENTO.', [[104, 108], [122, 90], [140, 96], [206, 40], [218, 48], [150, 106], [148, 124], [122, 132], [104, 108]]],
  ['IL CARRELLO DELLA SPESA', 'UNA RUOTA VA PER CONTO SUO. DA SEMPRE.', [[92, 46], [112, 50], [124, 96], [190, 96], [202, 58], [116, 58]]],
  ['CIACCO MAGGIORE', 'SORGE A PRANZO. TRAMONTA A CENA.', [[160, 36], [186, 52], [198, 84], [184, 114], [160, 124], [136, 114], [122, 84], [134, 52], [160, 36]]],
  ['LA CIABATTA DI VIRGILIO', 'PERSA NEL QUINTO CERCHIO, RITROVATA QUASSÙ.', [[98, 100], [120, 84], [150, 80], [176, 62], [196, 70], [204, 96], [210, 106], [98, 106], [98, 100]]],
  ['IL GATTO CHE NON SCENDE', 'I POMPIERI DELL\'INFERNO CI PROVANO DA SECOLI.', [[120, 60], [128, 38], [142, 54], [160, 54], [174, 38], [182, 60], [178, 92], [204, 112], [166, 116], [130, 112], [124, 92], [120, 60]]],
  ['LUCIFERO CHE STONA', 'TRE BOCCHE, UNA NOTA. SBAGLIATA.', [[104, 44], [124, 60], [138, 48], [160, 58], [182, 48], [196, 60], [216, 44], [204, 88], [160, 118], [116, 88], [104, 44]]],
  ['L\'AMOR CHE MOVE IL SOLE', 'E L\'ALTRE STELLE. QUESTA È SERIA. PIÙ O MENO.', [[160, 118], [118, 82], [112, 56], [130, 40], [152, 46], [160, 60], [168, 46], [190, 40], [208, 56], [202, 82], [160, 118]]],
];
export class Cielo {
  constructor(poi) { this.poi = poi || (() => new Title()); this.t = 0; this.i = 0; this.k = 0; this.x = 160; this.y = 90; this.L = []; this.ok = 0; this.fil = []; app.ui = 'menu'; play('stelle'); this.st = 'intro'; }
  get tasti() { return this.st === 'gioca' ? { a: 'UNISCI', b: 'ESCI', c: 'AIUTO' } : { a: 'AVANTI', b: 'ESCI' }; }
  get C() { return COSTELLAZIONI[this.i]; }
  tap(x, y) { if (this.st !== 'gioca') return true; if (y < 16 && x > 250) { go(this.poi); return false; } this.x = clamp(x, 6, W - 6); this.y = clamp(y, 18, 150); this.tocca(); return false; }
  tocca() { const n = this.C[2][this.k]; if (Math.hypot(this.x - n[0], this.y - n[1]) < 15) { this.L.push(n); this.k++; nota(this.k % 6, true); for (let i = 0; i < 8; i++) this.fil.push({ x: n[0], y: n[1], vx: rnd(2) - 1, vy: rnd(2) - 1, l: 24 }); if (this.k >= this.C[2].length) { this.st = 'fatta'; this.t = 0; sfx('trofeo'); save.costellazioni = save.costellazioni || {}; save.costellazioni[this.i] = 1; if (Object.keys(save.costellazioni).length >= COSTELLAZIONI.length) trofeo('stelle9'); storeSave(); } } else { sfx('menu'); this.no = 16; } }
  step() {
    this.t++; for (const q of this.fil) { q.x += q.vx; q.y += q.vy; q.l--; } this.fil = this.fil.filter(q => q.l > 0); if (this.no > 0) this.no--; if (hit.b || hit.start) { sfx('menu'); go(this.poi); return; }
    if (this.st === 'intro') { if (this.t > 30 && hit.a) { this.st = 'gioca'; this.t = 0; } return; } if (this.st === 'fatta') { if (this.t > 70 && hit.a) { this.i = (this.i + 1) % COSTELLAZIONI.length; if (!this.i) { go(this.poi); return; } this.k = 0; this.L = []; this.st = 'gioca'; this.t = 0; sfx('pagina2'); } return; }
    const v = 2; if (pad.left) this.x -= v; if (pad.right) this.x += v; if (pad.up) this.y -= v; if (pad.down) this.y += v; this.x = clamp(this.x, 6, W - 6); this.y = clamp(this.y, 20, 150); if (hit.c) this.aiuto = 90; if (this.aiuto > 0) this.aiuto--; if (hit.a) this.tocca();
  }
  draw() {
    const t = this.t, [n, d, P] = this.C; spr('sfondi/cielo', 0, 0); for (let i = 0; i < 50; i++) if ((t + i * 17) % 120 > 30) rect((i * 61) % W, (i * 43) % 120, 1, 1, 'wcy'[i % 3]); g.save(); g.globalAlpha = .35; rect(0, 0, W, H, '#080820'); g.restore();
    const linea = (a, b, c, s) => { const m = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2); for (let i = 0; i <= m; i += s) rect(a[0] + (b[0] - a[0]) * i / m, a[1] + (b[1] - a[1]) * i / m, 2, 2, c); }; for (let i = 1; i < this.L.length; i++) linea(this.L[i - 1], this.L[i], this.st === 'fatta' ? (t >> 3) & 1 ? 'y' : 'w' : 'c', 1); if (this.st === 'gioca' && this.L.length) linea(this.L[this.L.length - 1], [this.x, this.y], '#6080b0', 4);
    P.forEach((q, i) => { const pros = i === this.k && this.st === 'gioca', r = i < this.k ? 2 : pros ? 2 + ((t >> 3) & 1) : 1; rect(q[0] - r - 1, q[1], r * 2 + 3, 1, i < this.k ? 'y' : 'w'); rect(q[0], q[1] - r - 1, 1, r * 2 + 3, i < this.k ? 'y' : 'w'); rect(q[0] - 1, q[1] - 1, 3, 3, i < this.k ? 'y' : 'w'); if (this.st === 'gioca' && i >= this.k && !(P.findIndex(z => z[0] === q[0] && z[1] === q[1]) < i && i !== this.k)) text(String(i + 1), q[0] + 5, q[1] - 8, pros ? 'y' : '#8898c0'); if (pros && (this.aiuto > 0 || t % 240 > 190)) for (let a = 0; a < 6.28; a += .5) rect(q[0] + Math.cos(a) * 12, q[1] + Math.sin(a) * 12, 2, 2, 'y'); });
    for (const q of this.fil) rect(q.x, q.y, 2, 2, q.l & 2 ? 'y' : 'w'); sprFeet('dante/svenuto', 60, 172); sprBody('bea/' + ((t >> 6) % 3 === 2 ? 'scuote0' : 'fermo0'), 96, 172, true); sprBody('virgilio/' + ((t >> 7) & 1 ? 'picnic' : 'fermo0'), 270, 172);
    if (this.st === 'gioca') { const X = this.x + (this.no > 0 ? (this.no & 2) - 1 : 0), Y = this.y; for (const [a, b, w, h] of [[-7, 0, 5, 1], [3, 0, 5, 1], [0, -7, 1, 5], [0, 3, 1, 5]]) { rect(X + a - 1, Y + b - 1, w + 2, h + 2, 'k'); rect(X + a, Y + b, w, h, 'y'); } spr('icone/penna', X + 5, Y - 16); }
    rect(0, 0, W, 15, 'k'); text('IL CIELO DA DISEGNARE', 6, 4, 'y'); text((this.i + 1) + '/' + COSTELLAZIONI.length, 190, 4, 'c'); { const w = tasto('b', W - 48, 2); text('ESCI', W - 45 + w, 4, 'l'); }
    if (this.st === 'intro') { panel(24, 46, W - 48, 76, 'y', 'n'); ['E QUINDI USCIMMO A RIVEDER', 'LE STELLE. SONO UN PO\' IN', 'DISORDINE: UNISCILE TU, IN', 'FILA, UN NUMERO ALLA VOLTA.'].forEach((s, i) => textC(s, 55 + i * 11, 'w')); if (t > 30) { const k = tastoW('a'); tasto('a', 126 - k, 104); text('DISEGNA', 130, 106, (t >> 4) & 1 ? 'w' : 'y'); } }
    if (this.st === 'fatta') { const y = 130 + Math.max(0, 12 - t) * 4; rect(0, y, W, 32, 'k'); rect(0, y, W, 1, 'y'); textC('«' + n + '»', y + 6, 'y'); textC(d.slice(0, 39), y + 18, 'w'); if (t > 70 && (t >> 4) & 1) spr('avanti', W - 16, y + 20); }
  }
}
PLUS.push({ id: 'cielo', name: 'IL CIELO DA DISEGNARE', sub: 'LIVELLO CALMO', cielo: true, serve: s => s.level >= 10, come: 'BATTI LUCIFERO' });
