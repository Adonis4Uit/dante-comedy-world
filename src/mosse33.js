// Il cartone si muove (0.1.33), dalle idee 201-300 di Adonis: sospesi sul vuoto, gambe che partono prima, botte a fisarmonica, parata sulle cose rosa, lampioni che si inchinano, colline che respirano,
// passi che suonano lo xilofono, fischietto quando si cade, orchestra che migliora se vai bene, disco che rallenta con un cuore solo, rumorista che sbaglia, assolo di Beatrice che fa ballare tutti. Solo nella Rubber hose.
import { g, W, H, save, clamp, sign, rnd, hit, cartone, overlap } from './core.js';
import { Play } from './scenes.js';
import { ITEM, Item } from './actors.js';
import { sfx, xilo33, lento33, mettiSbaglio33, orchestra } from './audio.js';
import { battito30, posa33, INK30 } from './cartone.js';

// Ogni idea ha la sua voce nelle opzioni (Risate e sorprese, Gag del cartone): save.no33 tiene solo quelle spente.
export const VOCI33 = [['sospeso', 'SOSPESI SUL VUOTO'], ['gambe', 'GAMBE CHE PARTONO PRIMA'], ['fisa', 'BOTTE A FISARMONICA'], ['rosa', 'PARATA SULLE COSE ROSA'], ['colline', 'COLLINE CHE RESPIRANO'], ['lampioni', 'LAMPIONI CHE SI INCHINANO'], ['xilo', 'PASSI ALLO XILOFONO'], ['fischio', 'FISCHIETTO QUANDO SI CADE'], ['orche', 'ORCHESTRA COL VOTO'], ['disco', 'DISCO LENTO CON UN CUORE'], ['ballo', 'ASSOLO CHE FA BALLARE'],
  ['notte', 'IL SOLE SI ADDORMENTA'], ['scarpa', 'LO SCARPONE GIGANTE'], ['botola', 'BOTOLE A TEMPO'], ['nube', 'LA NUVOLA D\'INCHIOSTRO'], ['cesto', 'IL CESTINO DEL PRANZO'], ['talpa', 'LA TALPA GIORNALISTA'], ['cane', 'IL CANE D\'INCHIOSTRO'], ['rumore', 'IL RUMORISTA CHE SBAGLIA'],
  ['macchie', 'MACCHIE SULLO SCHERMO'], ['inceppa', 'PELLICOLA INCEPPATA'], ['brucia', 'FOTOGRAMMA BRUCIATO'], ['matita', 'PEZZI ANCORA A MATITA'], ['grigio', 'IL COLORE LO PORTI TU'], ['rullo', 'IL RULLO FINISCE'], ['serra', 'BUCO DELLA SERRATURA'], ['negativo', 'IL NEGATIVO'], ['capovolta', 'PELLICOLA CAPOVOLTA'],
  ['eroi8', 'EROI CHE CAMBIANO GRAFICA'], ['nemico8', 'IL NEMICO A 8 BIT'], ['porta8', 'LA PORTA DEI PIXEL'], ['pezza', 'SFONDO COL NASTRO ADESIVO'], ['boss8', 'IL BOSS CHE CAMBIA GRAFICA'], ['muto', 'DIALOGHI COI CARTELLI'], ['conta', 'CONTO ALLA ROVESCIA'], ['titolo', 'TITOLI SCRITTI A MANO'], ['critico', 'IL VOTO DEL CRITICO']];
export const si33 = k => cartone() && !(save.no33 || {})[k];
export const gira33 = k => { save.no33 = { ...(save.no33 || {}), [k]: save.no33 && save.no33[k] ? 0 : 1 }; };
export const vero33 = gm => !gm.arena && !gm.def.viaggio && !gm.def.stanza && !gm.def.verticale && !gm.zen27 && !gm.sfida;
export const uno33 = L => L[Math.floor(rnd(L.length))];
export const suolo33 = (wd, x, y) => { const tx = Math.floor(x / 16); for (let ty = Math.max(0, Math.floor(y / 16)); ty < wd.h; ty++) if (wd.at(tx, ty) === '#') return ty * 16; return null; };
export const libero33 = (wd, tx, ty, n) => { for (let i = 1; i <= n; i++) if (ty - i >= 0 && wd.at(tx, ty - i) !== '.') return false; return true; };
export const monete33 = (gm, x, y, n, v = 3) => { for (let i = 0; i < n; i++) gm.wd.ents.push(new Item({ c: '$', x, y, temp: true }, ITEM.$, [(i - (n - 1) / 2) * .5, -v - rnd(1.2)])); };

// ---------- la posa di chi guida ----------
// Torna come va deformato il disegno di quel personaggio: larghezza, altezza, pendenza (in alto a destra = positiva).
posa33.f = name => {
  const P = posa33, w = name.slice(0, name.indexOf('/')); if (w !== P.chi) return null;
  if (P.fisa > 0) { const k = 1 - P.fisa / 46, a = Math.sin(k * 21) * .42 * (1 - k); return { m: null, sx: 1 + a * .6, sy: 1 - .3 * (1 - k) - a, sk: Math.sin(k * 15) * .12 * (1 - k) }; }
  if (P.gambe > 0) { const k = P.gambe / 16; return { m: null, sx: 1 + .1 * k, sy: 1 - .06 * k, sk: -P.v * .5 * k }; }
  if (P.sosp > 0) { const k = Math.min(1, P.sosp / 30); return { m: null, sx: 1 - .05 * k, sy: 1 + .1 * k, sk: Math.sin(P.sosp * .9) * .05 }; } return null;
};
// Le gambe a ruota: cinque scarpe che girano in cerchio sotto al corpo, con la scia, come quando si parte troppo in fretta.
const SCARPE33 = { dante: '#8a4a24', bea: '#2c2430', virgilio: '#c89858' };
function ruota33(w, x, y, t, v, a) { g.save(); g.translate(x, y - 6); g.globalAlpha = a * .22; g.fillStyle = INK30; g.beginPath(); g.ellipse(0, 0, 10.5, 6.6, 0, 0, 7); g.fill(); g.globalAlpha = a; g.strokeStyle = INK30; g.lineCap = 'round'; for (const [r, l, d] of [[1, .7, 0], [.66, .55, 2], [.34, .5, 4]]) { g.lineWidth = l; g.beginPath(); const b = t * .5 * v + d; g.ellipse(0, 0, 10.5 * r, 6.6 * r, 0, b, b + 1.7); g.stroke(); } for (let i = 0; i < 5; i++) { const b = t * .62 * v + i * 1.2566, X = Math.cos(b) * 9, Y = Math.sin(b) * 5; g.save(); g.globalAlpha = a * (Y > 1 ? 1 : .62); g.translate(X, Y); g.rotate(Math.sin(b) * .5 * v); g.scale(v, 1); g.fillStyle = INK30; g.beginPath(); g.ellipse(.6, 0, 4.1, 2.5, 0, 0, 7); g.arc(-2.2, -1.4, 1.9, 0, 7); g.fill(); g.fillStyle = SCARPE33[w] || SCARPE33.dante; g.beginPath(); g.ellipse(.7, 0, 3.2, 1.7, 0, 0, 7); g.arc(-2, -1.4, 1.1, 0, 7); g.fill(); g.restore(); } g.restore(); }

const VUOTO33 = { dante: ['…', 'NON GUARDO GIÙ. NON GUARDO GIÙ.', 'HO GUARDATO GIÙ.'], bea: ['…', 'CHE C\'È? STO VOLANDO?', 'AH. NO.'], virgilio: ['…', 'SECONDO LE LEGGI DELLA FISICA…', 'ECCO LE LEGGI.'] };
const PARA33 = ['IL ROSA MI DONA!', 'AL VOLO!', 'GRAZIE, ERA PER ME?', 'PARATA!'];
// Prima del passo: la parata sul rosa vuole il tasto del salto ancora fresco.
function prima33(gm) {
  const p = gm.p, wd = gm.wd; if (!gm.control || p.dead) return;
  if (si33('rosa')) for (const s of wd.shots) if (s.from === 'e' && s.rosa33 === undefined) s.rosa33 = !s.hard && !s.tocca && (s.w || 0) < 22 && rnd() < .36 ? 1 : 0;
  if (si33('rosa') && hit.a && !p.ground) { const s = wd.shots.find(q => q.rosa33 === 1 && q.life > 0 && !(q.wait > 0) && overlap(q, { x: p.x - 9, y: p.y - 9, w: p.w + 18, h: p.h + 20 })); if (s) {
    s.life = 0; hit.a = false; p.buf = 0; p.vy = -5.1; p.jumps = 0; p.bounced = true; p.inv = Math.max(p.inv, 24); gm.add(150); gm.para33 = (gm.para33 | 0) + 1; gm.stop = 4; sfx('gomma'); sfx('terzina'); gm.pop(p.cx, p.y - 16, uno33(PARA33), 'p'); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; wd.part(s.x + 4, s.y + 4, Math.cos(a) * 2, Math.sin(a) * 2, 22, { c: i & 1 ? 'p' : 'w', s: 2 }); } if (gm.para33 % 3 === 0 && p.addRima) p.addRima(); } }
}
function dopo33(gm, prima) {
  const p = gm.p, wd = gm.wd, P = posa33; P.chi = p.who; if (P.fisa > 0) P.fisa--; if (P.gambe > 0) P.gambe--;
  // La botta: il personaggio si chiude e si riapre come una fisarmonica.
  const male = p.hurtT > (gm.male33 || 0); gm.male33 = p.hurtT; if (male && !p.dead && si33('fisa')) { P.fisa = 46; sfx('fisa33'); }
  // Le gambe partono prima del resto: scatto, oppure corsa da fermo.
  if (si33('gambe') && p.ground && gm.control && !p.low && !p.dead) { const v = sign(p.vx); if (Math.abs(p.vx) > 1.9 && Math.abs(prima.vx) <= 1.9 && !(P.gambe > 0) || v && Math.abs(prima.vx) < .05 && gm.fermo33 > 40) { P.gambe = 16; P.v = v; for (let i = 0; i < 4; i++) wd.part(p.cx - v * (4 + i * 3), p.feet, -v * (.5 + rnd(.6)), -.2, 18, { f: 'fumo' }); } gm.fermo33 = Math.abs(p.vx) < .05 ? (gm.fermo33 | 0) + 1 : 0; }
  // Fuori dal bordo si resta su un momento: finché non si guarda giù. Si può ancora saltare.
  if (si33('sospeso')) {
    if (p.sosp33 > 0) { p.sosp33--; P.sosp = p.sosp33; const esce = p.vy < -1 || p.ground || p.dead || p.hurtT > 0 || p.ride || Math.abs(p.cx - p.sospX) > 30; if (esce) { p.sosp33 = P.sosp = 0; } else { p.y = p.sospY; p.vy = 0; p.coyote = 7; const L = VUOTO33[p.who] || VUOTO33.dante; if (p.sosp33 === 12 && gm.vuoto33 < 3) gm.pop(p.cx, p.y - 14, L[gm.vuoto33], 'w'); if (p.sosp33 === 0) { p.coyote = 0; p.vy = 1.4; gm.vuoto33 = (gm.vuoto33 + 1) % 6; if (si33('fischio')) { sfx('fischio33'); gm.fischiato33 = 1; } } } }
    else if (prima.ground && !p.ground && p.vy >= 0 && p.vy < 1.2 && !prima.ride && !p.ride && !(p.drop > 0) && gm.control && !p.angel && !p.gliding && !gm.volo) { let fondo = 1; for (let k = 0; k < 4; k++) if (wd.isSolid(Math.floor(p.cx / 16), Math.floor(p.feet / 16) + k)) fondo = 0; if (fondo) { p.sosp33 = P.sosp = 30; p.sospY = prima.y; p.sospX = p.cx; p.y = prima.y; p.vy = 0; if (gm.vuoto33 === undefined) gm.vuoto33 = 0; } }
  } else P.sosp = 0;
  // I suoni: xilofono sotto i piedi, fischietto in caduta, orchestra col voto, disco lento.
  if (p.ground && gm.control && Math.abs(p.vx) > .5 && !p.low && si33('xilo')) { gm.passi33 = (gm.passi33 || 0) + Math.abs(p.vx); if (gm.passi33 > 19) { gm.passi33 = 0; gm.scala33 = ((gm.scala33 | 0) + (p.vx > 0 ? 1 : 9)) % 10; xilo33(gm.scala33); } }
  if (p.ground || p.dead || p.gliding || p.angel > 0) { if (gm.fischiato33 && p.ground && !p.dead) sfx('tonfo'); gm.fischiato33 = 0; gm.aria33 = 0; } else { gm.aria33 = p.vy > 1 ? (gm.aria33 | 0) + 1 : 0; if (gm.aria33 === 20 && !gm.fischiato33 && si33('fischio') && suolo33(wd, p.cx, p.feet + 40) !== suolo33(wd, p.cx, p.feet) - 1) { gm.fischiato33 = 1; sfx('fischio33'); } }
  if (si33('orche') && !(gm.ep && gm.ep.filtro)) { const B = gm.bravo33 = male ? 0 : (gm.bravo33 === undefined ? 400 : gm.bravo33) + 1, v = B < 300 ? 1 : B < 2100 ? 2 : 3; if (v !== gm.orche33) { const sale = gm.orche33 && v > gm.orche33; gm.orche33 = v; orchestra(v === 1 ? { p1: .8, p2: 0, tr: .5, no: 0, d: .125 } : v === 2 ? 0 : { p1: 1.05, p2: 1.6, tr: 1.35, no: 1.25 }); if (v === 3 && sale && !gm.talk) { gm.pop(p.cx, p.y - 18, 'L\'ORCHESTRA SI È ALZATA IN PIEDI!', 'y'); sfx('cinque'); } } } else if (gm.orche33) { gm.orche33 = 0; orchestra(0); }
  const lento = si33('disco') && p.hp === 1 && p.maxHp > 1 && !p.dead && !gm.win ? 1.2 + Math.sin(gm.t * .05) * .06 : 1; lento33(gm.lentoF33 || lento);
  // L'assolo: quando la chitarra parte per davvero i nemici ballano.
  if (gm.ballo33 > 0) { gm.ballo33--; for (const e of wd.ents) if (ballano33(gm, e)) { e.fermo = Math.max(e.fermo | 0, 3); if (gm.t % 24 === 0) wd.part(e.x + e.w / 2, e.y - 4, rnd(.8) - .4, -.7, 30, { f: 'onda0' }); } } else if (si33('ballo') && p.who === 'bea' && wd.shots.some(s => s.from === 'p' && (s.kind === 'riff' || s.kind === 'onda') && !s.visto33 && (s.visto33 = 1))) { const n = wd.ents.filter(e => ballano33(gm, e)).length; if (n) { gm.ballo33 = 170; gm.pop(p.cx, p.y - 20, uno33(['TUTTI IN PISTA!', 'UNO, DUE, CHARLESTON!', 'ANCHE I DIAVOLI BALLANO!']), 'y'); } }
}
const ballano33 = (gm, e) => e.enemy && !e.boss && !e.gone && !e.hero && e.x > gm.wd.cam.x - 10 && e.x < gm.wd.cam.x + W + 10;
// Un oggetto che si piega da solo: i lampioni salutano chi passa, i nemici ballano. Torna la pendenza, o 0.
export function piega33(gm, e) {
  if (!cartone()) return 0; if (e.deco && /^scena\/lampione/.test(e.f) && si33('lampioni')) { const d = gm.p.cx - e.x; if (Math.abs(d) > 70) return 0; const k = clamp(1 - (Math.abs(d) - 14) / 56, 0, 1); if (k > .9 && !e.saluto33) { e.saluto33 = 1; sfx('sbadiglio'); } return (d < 0 ? -1 : 1) * k * k * .62; }
  if (gm.ballo33 > 0 && ballano33(gm, e)) { const B = battito30(); return Math.sin((B.q + B.u) * Math.PI) * .42; } return 0;
}
export function conPiega33(k, X, Y, f) { g.save(); g.transform(1, 0, -k, 1 - Math.abs(k) * .22, Y * k, Y * Math.abs(k) * .22); f(); g.restore(); }
// Lo sfondo respira: si alza e si abbassa piano, attaccato al fondo.
export function respira33(f) { if (!si33('colline') || save.fermo30) { f(); return; } const B = battito30(), k = 1.014 + Math.sin((B.q % 4 + B.u) / 4 * 6.283) * .014; g.save(); g.transform(1, 0, 0, k, 0, H - H * k); f(); g.restore(); }
// Le cose rosa brillano: quelle si possono parare al volo col salto.
export function rosa33(s, X, Y, t) { if (!s.rosa33 || s.life <= 0) return; const x = X + (s.w || 8) / 2, y = Y + (s.h || 8) / 2, r = Math.max(7, (s.w || 8) * .8) + Math.sin(t * .3) * 1.2; g.save(); g.fillStyle = 'rgba(255,104,176,.62)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = '#fff2f8'; g.lineWidth = 1.1; g.stroke(); g.strokeStyle = '#e0357f'; g.setLineDash([3, 2.4]); g.lineDashOffset = -t * .4; g.beginPath(); g.arc(x, y, r + 2.4, 0, 7); g.stroke(); g.restore(); }
export function sopraMosse33(gm, cx, cy) { const p = gm.p, P = posa33; if (P.gambe > 0 && p.ground) ruota33(p.who, p.cx - cx + P.v * 6, p.feet - cy, gm.t, P.v, Math.min(1, P.gambe / 6)); if (p.sosp33 > 0) ruota33(p.who, p.cx - cx, p.feet - cy + 1, gm.t, p.face, .85); }

// ---------- il rumorista ----------
// Finché lavora lui, un suono su due è quello sbagliato.
const SBAGLI33 = { salto: ['oca33', 'campana', 'clacson33'], doppio: ['oca33', 'sbadiglio'], atterra: ['oca33', 'clacson33'], colpo: ['campana', 'oca33'], fiorino: ['clacson33', 'voce3'], verso: ['trombetta', 'oca33'], moneta: ['oca33'], molla: ['telefono'], rima: ['clacson33'] };
export const rumore33 = { su: 0, n: 0 };
mettiSbaglio33(n => { const R = rumore33; if (!(R.su > 0) || !cartone()) return n; const L = SBAGLI33[n]; if (!L || Math.random() < .35) return n; R.n++; R.ora = 50; return L[Math.floor(Math.random() * L.length)]; });

{ const passo = Play.prototype.step; Play.prototype.step = function (...a) {
  if (!cartone()) { if (this.lentoF33 || this.orche33) { lento33(1); this.lentoF33 = 0; this.orche33 = 0; } return passo.apply(this, a); } const fermo = this.pause || this.talk || this.scheda || this.domanda || this.entrata || this.finale || this.taglio || this.sguardi || this.corsa || this.win; if (fermo) { rumore33.su = 0; lento33(1); return passo.apply(this, a); }
  prima33(this); const p = this.p, prima = { hurt: p.hurtT, vx: p.vx, y: p.y, ground: p.ground, ride: p.ride }, r = passo.apply(this, a); if (this.p === p) dopo33(this, prima); return r; }; }
