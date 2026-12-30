// Come si comportano i luoghi nuovi: ghiaccio, scale che si spostano, correnti, crollo, treno, teatro, passerelle a tempo, porta del calendario.
import { cosaS } from './supera.js';
import { g, W, H, PAL, spr, sprPart, sprFeet, rect, text, textC, pad, hit, save, storeSave, clamp, sign, rnd, overlap, hasFrame } from './core.js';
import { sfx, play, nota, tono, tempo, audioRunning, currentSong } from './audio.js';
import { MAKE, DECO } from './actors.js';
import { Tipo, Domanda, butta, invito } from './compagni.js';

const CORR = '«»˄˅';
export const corrente = c => CORR.includes(c);
// ---------- effetti del luogo su chi guida (chiamato prima di muoversi) ----------
export function ambiente(p, gm) {
  const wd = gm.wd, tx = Math.floor(p.cx / 16), a = wd.at(tx, Math.floor(p.cy / 16)), b = wd.at(tx, Math.floor((p.feet - 3) / 16)), k = corrente(a) ? a : corrente(b) ? b : '';
  if (!k) { p.acqua = 0; return; } if (!p.acqua) { sfx('splash'); for (let i = 0; i < 5; i++) wd.part(p.cx, p.cy, rnd(3) - 1.5, -1 - rnd(2), 26, { f: 'goccia', g: .15 }); } p.acqua = 1; p.jumps = 0;
  if (k === '«') p.vx = Math.max(p.vx - .3, -2.5); if (k === '»') p.vx = Math.min(p.vx + .3, 2.5);
  if (k === '«' || k === '»') { p.vy = clamp(p.vy, -4.4, .8); p.coyote = 4; } else if (k === '˄') { p.vy = Math.max(p.vy - .62, -3.3); p.bounced = true; } else p.vy = Math.min(p.vy + .3, 3.4);
}
export const scivola = (p, gm) => gm.wd.def.ghiaccio && p.ground && !p.ride && gm.wd.at(Math.floor(p.cx / 16), Math.floor((p.feet + 2) / 16)) === '#';
export function drawCorrente(c, X, Y, t, su) {
  rect(X, Y, 16, 16, '#1c5c30'); const v = c === '«' ? -1 : c === '»' ? 1 : 0, h = c === '˄' ? -1 : c === '˅' ? 1 : 0;
  for (let i = 0; i < 3; i++) { const q = (t * 1.4 + i * 7) % 16; if (v) rect(X + (v > 0 ? q : 15 - q) - 2, Y + 3 + i * 5, 5, 1, i & 1 ? '#80e890' : '#48b860'); else rect(X + 2 + i * 5, Y + (h > 0 ? q : 15 - q) - 2, 1, 5, i & 1 ? '#80e890' : '#48b860'); }
  if (su) { rect(X, Y, 16, 1, 'k'); rect(X, Y + 1, 16, 1, ((X + t) >> 2) & 1 ? '#c8f8d0' : '#80e890'); }
}

// ---------- scale che si spostano da sole ----------
class Scala {
  constructor(s, gm) { this.plat = this.scala = true; this.s = s; const wd = gm.wd; this.tx = s.tx; let y = s.ty; while (y < wd.h - 1 && !wd.isSolid(s.tx, y + 1) && !(y > s.ty && wd.isOneWay(s.tx, y + 1))) y++; this.y = s.y - 16; this.b = (y + 1) * 16; this.w = 22; this.h = 8; this.a = gm.def.passoScale || 34; this.k = (s.num || 0) * 1.7; this.x = this.dove(wd.t); this.dx = this.dy = 0; }
  dove(t) { return Math.round(this.s.x - 11 + Math.sin(t * .011 + this.k) * this.a); }
  step(gm) { const o = this.x; this.x = this.dove(gm.wd.t); this.dx = this.x - o; if (this.dx && gm.wd.t % 40 === 0 && Math.abs(gm.p.cx - this.x) < 90) sfx('voce3'); }
  draw(gm, cx, cy) { const X = this.x - cx, Y = this.y - cy, h = this.b - this.y; for (const q of [0, 18]) { rect(X + q, Y - 3, 4, h - 2, 'k'); rect(X + q + 1, Y - 2, 2, h - 4, q ? 'b' : 'B'); } for (let y = 4; y < h - 6; y += 9) { rect(X + 3, Y + y, 16, 4, 'k'); rect(X + 3, Y + y + 1, 16, 2, 'B'); } const r = (this.x >> 2) & 1; for (const q of [-1, 17]) { rect(X + q, Y + h - 6, 6, 6, 'k'); rect(X + q + 1, Y + h - 5, 4, 4, r ? 'l' : 'd'); } rect(X, Y, 22, 2, 'S'); }
}
MAKE['╫'] = (s, gm) => new Scala(s, gm);
export function suScala(p, gm) {
  const wd = gm.wd; let e = p.scala; if (!gm.control || p.hurtT > 0 || p.bollo > 0 || p.angel > 0 || p.volo) { p.scala = null; return false; }
  if (!e) { const giu = pad.down && p.ride && p.ride.scala; if ((!pad.up && !giu) || p.low) return false; e = wd.ents.find(q => q.scala && Math.abs(p.cx - q.x - 11) < 11 && (giu ? q === p.ride : p.feet > q.y + 3 && p.y < q.b - 6)); if (!e) return false; p.scala = e; if (giu) p.y += 5; p.appeso = 0; sfx('leva'); }
  p.x = e.x + 11 - p.w / 2; p.vx = p.vy = 0; p.ride = null; p.jumps = 0; p.idle = 0; const v = pad.up ? -1.4 : pad.down ? 1.7 : 0; p.y += v; if (v) { p.appeso++; if (p.appeso % 14 === 0) sfx('struscia'); }
  if (hit.a) { p.scala = null; p.vy = -3.9; p.vx = ((pad.right ? 1 : 0) - (pad.left ? 1 : 0)) * p.max; p.face = p.vx ? sign(p.vx) : p.face; p.coyote = p.buf = 0; p.bounced = true; hit.a = false; sfx('salto'); return false; }
  if (p.feet <= e.y + 1) { p.y = e.y - p.h; p.scala = null; p.ground = true; p.ride = e; return false; } if (p.feet >= e.b) { p.y = e.b - p.h; p.scala = null; return false; }
  p.ground = false; p.attack(); if (p.partner && !p.resta) { p.orme.segna(p, wd, true); p.orme.punto(p.orme.fine).scala = true; p.scia.passo(p, wd); } return true;
}

// ---------- quinte di cartone: un colpo e diventano un ponte ----------
class Cartone {
  constructor(s) { this.s = s; this.x = s.x; this.y = s.y; this.w = 24; this.h = 56; this.a = s.giu ? 90 : 0; this.d = s.verso || 1; this.dx = this.dy = 0; if (this.a >= 90) this.stendi(); }
  get zona() { return { x: this.s.x - 14, y: this.s.y - 60, w: 28, h: 60 }; }
  colpo(gm) { if (this.va || this.plat) return; this.va = 1; this.d = sign(this.s.x - gm.p.cx) || 1; this.s.verso = this.d; sfx('gomma'); gm.pop(this.s.x, this.s.y - 64, 'ERA DI CARTONE!', 'w'); gm.trofeo('scenografo'); }
  stendi() { this.plat = true; this.a = 90; this.s.giu = true; this.w = 58; this.x = this.d > 0 ? this.s.x - 4 : this.s.x - 54; this.y = this.s.y; this.h = 8; }
  step(gm) { if (this.va && !this.plat) { this.a += 1 + this.a * .08; if (this.a >= 90) { this.stendi(); sfx('botta'); gm.wd.shake = 8; for (let i = 0; i < 5; i++) gm.wd.part(this.x + rnd(56), this.y - 2, 0, -.5, 16, { f: 'fumo' }); } } }
  draw(gm, cx, cy) { const X = this.s.x - cx, Y = this.s.y - cy + (this.plat ? 4 : 1); g.save(); g.translate(Math.round(X), Math.round(Y)); if (this.a) g.rotate(this.d * this.a * Math.PI / 180); sprFeet('scena/alberofinto', 0, 0, this.d < 0); g.restore(); if (!this.a && this.colpibile !== false && gm.t % 90 < 8) spr('scintilla0', X - 4, Y - 40); }
}
MAKE['¶'] = s => new Cartone(s);

// ---------- riflettore: nella luce bisogna recitare, altrimenti piovono pomodori ----------
export function pomodoro(gm, x, vx = 0) { sfx('verso'); gm.wd.shots.push({ kind: 'pomodoro', chi: 'pomodoro', f: 'scena/pomodoro', noflip: true, spin: true, x: x - 5, y: gm.wd.h * 16 - 4, w: 11, h: 10, vx, vy: -6 - rnd(.6), g: .155, life: 170, from: 'e' }); }
class Faro {
  constructor(s) { this.s = s; this.deco = true; this.x = this.X = s.x; this.y = s.y; this.t = 0; this.k = 0; this.n = 0; this.pausa = 0; }
  step(gm) {
    const p = gm.p, wd = gm.wd; this.t++; this.X = this.s.x + Math.sin(this.t * .012 + this.s.x) * 72; if (this.pausa > 0) this.pausa--; if (!gm.control || p.dead) return; const in_ = Math.abs(p.cx - this.X) < 20 && p.feet < this.s.y + 6; this.on = in_;
    if (!in_) { this.k = Math.max(0, this.k - 2); this.n = 0; return; } this.k++; if (this.k === 6 && !this.pausa) gm.pop(p.cx, p.y - 14, 'FACCI RIDERE!', 'y'); if (hit.a || hit.b || hit.c || hit.d) this.n++;
    if (this.n >= 4 && !this.pausa) { this.pausa = 260; this.n = this.k = 0; sfx('trofeo'); gm.pop(p.cx, p.y - 14, 'BRAVO! BIS!', 'g'); for (let i = 0; i < 4; i++) butta(gm, '$', p.cx, p.y - 60, i - 1.5, -1); gm.applausi = (gm.applausi || 0) + 1; if (gm.applausi === 3) gm.trofeo('mattatore'); gm.ridono = 90; }
    else if (this.k > 110 && !this.pausa) { this.k = 40; gm.pop(p.cx, p.y - 14, ['BUUU!', 'NOIOSO!', 'RIDATECI I SOLDI!'][Math.floor(rnd(3))], 'r'); pomodoro(gm, p.cx - 24, .7); pomodoro(gm, p.cx + 24, -.7); gm.fischi = 50; }
  }
  draw(gm, cx, cy) { const X = this.X - cx, Y = this.s.y - cy; if (X < -60 || X > W + 60) return; g.globalAlpha = this.on ? .34 : .2; for (let y = 18; y < Y; y += 3) { const w = 5 + (y - 18) / (Y - 18) * 17; rect(X - w, y, w * 2, 3, this.pausa ? 'g' : this.k > 60 && (this.t >> 2) & 1 ? 'r' : '#f8e878'); } g.globalAlpha = 1; for (let i = 0; i < 9; i++) rect(X - 20 + i * 5, Y - 1, 3, 1, 'y'); spr('icone/lanterna', X - 7, 14); }
}
MAKE['Ъ'] = s => new Faro(s);

// ---------- passerelle a tempo con la batteria ----------
export function battuta(gm) { const u = tempo(), t = u.t || 7, n = audioRunning() && u.passo > 0 && currentSong() === gm.def.music ? u.passo : gm.wd.t; return { t, n, q: Math.floor(n / (t * 4)) }; }
class Tempo { constructor(s, k) { this.plat = true; this.s = s; this.k = k; this.x = s.x - 8; this.y = s.y - 16; this.w = 48; this.h = 8; this.dx = this.dy = 0; this.gone = false; this.r = 0; }
  // Quattro quarti: il gruppo rosso suona sull'uno e sul due, l'azzurro sul tre e sul quattro. Ognuno resta un quarto in più.
  step(gm) { const b = battuta(gm), u = (b.n / (b.t * 4) + 8 - this.k * 2) % 4, on = u < 2.75; this.r = u; if (on && this.gone && Math.abs(gm.p.cx - this.x) < 200) sfx(this.k ? 'verso' : 'atterra'); this.gone = !on; }
  draw(gm, cx, cy) { const X = this.x - cx, Y = this.y - cy, c = this.k ? ['u', 'c', 'n'] : ['r', 'p', 'R']; if (this.gone) { for (let i = 0; i < 48; i += 6) { rect(X + i, Y, 3, 1, c[0]); rect(X + i + 2, Y + 7, 3, 1, c[0]); } return; } const w = this.r > 2.1 && (gm.t >> 2) & 1; if (cosaS(this.k ? 'pedanablu' : 'pedana', X - 1, Y - 1, 50, 11, w ? .5 : 1)) return; rect(X, Y, 48, 8, 'k'); rect(X + 1, Y + 1, 46, 6, w ? 'w' : c[0]); rect(X + 1, Y + 1, 46, 1, c[1]); rect(X + 1, Y + 6, 46, 1, c[2]); for (let i = 6; i < 46; i += 12) rect(X + i, Y + 3, 2, 2, 'w'); }
}
MAKE['①'] = s => new Tempo(s, 0); MAKE['②'] = s => new Tempo(s, 1);

// ---------- porta del calendario ----------
export function festaOggi(d = new Date()) { const m = d.getMonth() + 1, q = d.getDate(); if (m === 3 && q === 25) return 'dantedi'; if ((m === 10 && q >= 30) || (m === 11 && q <= 2)) return 'halloween'; if ((m === 12 && q >= 24) || (m === 1 && q <= 6)) return 'natale'; return ''; }
export const FESTE = { dantedi: 'IL 25 MARZO, GIORNO DI DANTE', halloween: 'HALLOWEEN', natale: 'NATALE' };
export const laFesta = () => (save.trucchi && save.trucchi.festa) || festaOggi();
MAKE['Ю'] = s => new Tipo(s, { raggio: 26, alto: 58, guarda: false, fatto: () => false, fr: () => 'scena/portadata', sempre(gm) { if (laFesta() && this.t % 12 === 0) gm.wd.part(this.x + rnd(36) - 18, this.y - rnd(44), 0, -.5, 30, { f: 'scintilla' }); }, usa(gm) {
  gm.p.vx = 0; const f = laFesta(); if (!f) { sfx('no'); gm.say([['PORTA', 'portadata', 'MI APRO SOLO TRE VOLTE L\'ANNO: IL 25 MARZO, A HALLOWEEN E A NATALE.'], ['DANTE', 'dante2', 'È L\'UNICA PORTA CON PIÙ FERIE DI ME.']]); return; }
  const k9 = f + new Date().getFullYear(), P9 = save.porta9 = save.porta9 || {}; if ((P9[k9] | 0) >= 2) { sfx('no'); gm.say([['PORTA', 'portadata', 'DUE VISITE A FESTA. È SCRITTO IN PICCOLO, DIETRO DI ME.'], ['DANTE', 'dante2', 'DIETRO DI TE C\'È IL MURO.'], ['PORTA', 'portadata', 'APPUNTO. CI VEDIAMO ALLA PROSSIMA FESTA.']]); return; } P9[k9] = (P9[k9] | 0) + 1; storeSave(); sfx('leva'); gm.trofeo('calendario'); gm.entraFesta(f);
} });
MAKE['Щ'] = s => new Tipo(s, { raggio: 22, alto: 30, guarda: false, fr: () => 'scena/valigie', usa(gm) {
  this.s.fatto = true; const p = gm.p, k = laFesta() + new Date().getFullYear(), primo = !(save.feste = save.feste || {})[k]; save.feste[k] = 1; storeSave(); sfx('trofeo'); gm.wd.burst(this.x, this.y - 16, 10); for (let i = 0; i < (primo ? 12 : 5); i++) butta(gm, i % 6 === 5 ? 'o' : '$', this.x, this.y - 20, (i % 7 - 3) * .5, -3 - rnd(1)); p.shield = true; p.terz = 3; gm.pop(this.x, this.y - 40, primo ? 'REGALO DELL\'ANNO!' : 'AVEVI GIÀ SCARTATO QUELLO GROSSO', 'y'); } });

// ---------- stanza dello sviluppatore ----------
const SCARTI = [['scena/chitarrac', 'LA PRIMA CHITARRA. ERA CLASSICA. BEATRICE L\'HA GUARDATA E SI È OFFESA.'], ['nemici/pluto0', 'IL PRIMO PLUTO. BOCCIATO: SEMBRAVA PIÙ CONTENTO DI NOI.'], ['nemici/furia0', 'UNA FURIA IN PROVA. LE ALTRE DUE HANNO CHIESTO UN CORPO DI BALLO.'], ['boss/medusa0', 'MEDUSA. HA GUARDATO IL PROGRAMMATORE. LUI È ANCORA LÌ.'], ['moneta0', 'LA PRIMA MONETA. PIATTA. VALEVA COMUNQUE UN FIORINO.'], ['nemici/argenti0', 'FILIPPO ARGENTI SENZA FANGO. DICEVA CHE IL FANGO LO SMAGRIVA.']];
MAKE['Ы'] = s => new Tipo(s, { raggio: 20, alto: 62, guarda: false, fatto: () => false, sempre(gm, v) { if (v) gm.hint = SCARTI[(this.s.num - 1) % SCARTI.length][1]; }, usa() { }, draw(gm, cx, cy) { const X = this.x - cx, Y = this.y - cy; const q9 = cosaS('cornice', X - 30, Y - 67, 60, 66); if (!q9) { rect(X - 25, Y - 62, 50, 52, 'k'); rect(X - 24, Y - 61, 48, 50, 'o'); rect(X - 22, Y - 59, 44, 46, 'k'); rect(X - 21, Y - 58, 42, 44, '#304858'); } const f = SCARTI[(this.s.num - 1) % SCARTI.length][0]; g.save(); g.beginPath(); g.rect(X - 21, Y - 58, 42, 44); g.clip(); sprFeet(f, X, Y - 16); g.restore(); if (q9) return; rect(X - 14, Y - 8, 28, 6, 'k'); rect(X - 13, Y - 7, 26, 4, 'y'); } });
const LETTERA = ['CARO GIOCATORE,', '', 'SE LEGGI QUI HAI ATTRAVERSATO', 'TUTTO L\'INFERNO. A PIEDI.', '', 'QUESTO GIOCO È NATO PARLANDO', 'AD ALTA VOCE, UNA SERA, CON', 'TROPPE IDEE E ZERO PIXEL.', '', 'GRAZIE DI ESSERE CADUTO', 'COME CORPO MORTO INSIEME A ME.', '', 'ADESSO ESCI. FUORI CI SONO', 'LE STELLE.', '', '           ADONIS4U'];
class Lettera { constructor(gm) { this.gm = gm; this.t = 0; } tap() { return true; } step() { this.t++; if (this.t > 30 && (hit.a || hit.b || hit.start)) { sfx('pagina2'); this.gm.chiedi(null); this.gm.trofeo('sviluppatore'); } if (this.t < 190 && this.t % 6 === 0) sfx('voce3'); } draw() { rect(38, 6, 244, 170, 'k'); rect(39, 7, 242, 168, '#f0e0b8'); for (let y = 20; y < 170; y += 10) rect(42, y + 1, 236, 1, '#d8c090'); let n = this.t * 1.6; LETTERA.forEach((r, i) => { text(r.slice(0, Math.max(0, n)), 48, 12 + i * 10, i === LETTERA.length - 1 ? 'r' : 'k'); n -= r.length; }); } }
MAKE['Ь'] = s => new Tipo(s, { raggio: 28, alto: 44, guarda: false, fatto: () => false, fr: () => 'scena/scrivaniadev', usa(gm) { gm.p.vx = 0; sfx('pagina'); gm.chiedi(new Lettera(gm)); } });

// ---------- autogrill: banconi, pompa, casello ----------
const MENU = [['PANINO «MALEBOLGIA» (6)', 6, gm => { const p = gm.p; p.hp = p.maxHp; sfx('cura'); gm.pop(p.cx, p.y - 12, 'CORAGGIO AL MASSIMO', 'r'); }], ['CAFFÈ CORRETTO ALLO ZOLFO (4)', 4, gm => { const p = gm.p; p.terz = 3; sfx('terzina'); gm.pop(p.cx, p.y - 12, 'TRE TERZINE E GLI OCCHI APERTI', 'y'); }], ['GRATTA E PERDI (3)', 3, gm => { const p = gm.p; if (rnd() < .3) { save.florins += 12; sfx('trofeo'); gm.pop(p.cx, p.y - 12, 'HAI VINTO! C\'È UN ERRORE.', 'g'); } else { sfx('trombetta'); gm.pop(p.cx, p.y - 12, 'HAI PERSO. COME DA NOME.', 'l'); } }]];
MAKE['Б'] = s => new Tipo(s, { raggio: 30, alto: 46, guarda: false, fatto: () => false, fr: () => 'scena/bancone', usa(gm) {
  gm.p.vx = 0; gm.chiedi(new Domanda({ chi: 'BANCO DELL\'AUTOGRILL', f: 'ritratti/ciacco0', q: 'BENVENUTO NELL\'UNICA PAUSA DELL\'ETERNITÀ. COSA TI DO?', opz: [...MENU.map(m => m[0]), 'NIENTE, GUARDO.'], fine: k => { gm.chiedi(null); const m = MENU[k]; if (!m) return; if (save.florins < m[1]) { sfx('no'); gm.pop(gm.p.cx, gm.p.y - 12, 'NON BASTANO I FIORINI', 'r'); return; } save.florins -= m[1]; storeSave(); m[2](gm); gm.trofeo('autogrill'); } })); } });
MAKE['Й'] = s => new Tipo(s, { raggio: 24, alto: 50, guarda: false, fr: () => 'scena/pompa', usa(gm) { this.s.fatto = true; const p = gm.p; p.vx = 0; sfx('schiuma'); for (let i = 0; i < 10; i++) gm.wd.part(this.x + 10, this.y - 16, rnd(3) - .5, -rnd(2), 34, { c: 'ory'[i % 3], s: 3, g: .1 }); p.pen = 1200; gm.pop(p.cx, p.y - 12, 'PIENO DI VERSI SUPER: PENNA D\'ORO', 'o'); } });

Object.assign(DECO, { '░': 'scena/scaffale', '▒': 'scena/quinta', '▓': 'scena/riflettore', '╬': 'scena/orologio', '╦': 'scena/valigie', '╩': 'scena/tubo', '╠': 'scena/valvola', '╣': 'scena/tombino', '║': 'scena/casello', '╗': 'scena/scarasole', '╝': 'scena/scaracasa', '╔': 'scena/locomotiva' });

// ---------- regole di un livello intero ----------
export function stepLuogo(gm) {
  const wd = gm.wd, d = gm.def, p = gm.p; if (gm.ridono > 0) gm.ridono--; if (gm.fischi > 0) gm.fischi--;
  if (d.contrario && !p.dead) crolla(gm);
  if (d.treno) { wd.vento = gm.arena ? 0 : -.42; if (gm.control && !p.dead && !gm.arena) { const k = (gm.segnaT = (gm.segnaT || 0) + 1) % 560; if (k === 420) { sfx('telefono'); gm.pop(p.cx + 30, p.y - 20, 'GALLERIA! ABBASSATI!', 'r'); } if (k === 500 && p.x < (wd.w - 26) * 16) { const y = Math.floor((p.ground ? p.feet : 160) / 16) * 16; wd.shots.push({ kind: 'galleria', chi: 'galleria', hard: true, from: 'e', x: wd.cam.x + W + 20, y: y - 84, w: 26, h: 61, vx: -3.6, vy: 0, life: 120, art(s, X, Y) { rect(X, Y - 60, 26, 121, 'k'); rect(X + 1, Y - 60, 24, 120, 'd'); for (let i = 0; i < 12; i++) rect(X + 1 + (i & 1) * 12, Y - 58 + i * 10, 11, 8, i % 3 ? 'l' : '#686878'); rect(X, Y + 54, 26, 7, 'k'); for (let i = 0; i < 4; i++) rect(X + 1 + i * 6, Y + 55, 4, 5, i & 1 ? 'k' : 'y'); } }); } } }
  if (d.teatro && gm.control && !gm.arena && gm.t % 330 === 200) pomodoro(gm, p.cx + p.vx * 30);
}
function crolla(gm) {
  const wd = gm.wd, p = gm.p; if (wd.crollo === undefined) { wd.crollo = Math.min(wd.w * 16 + 60, gm.check.x + 210); wd.crolloN = Math.floor(wd.crollo / 16); for (const r of wd.grid) for (let x = wd.crolloN + 1; x < wd.w; x++) r[x] = '.'; }
  if (!gm.control || gm.talk) return; const lon = wd.crollo - p.cx; wd.crollo -= lon > 250 ? 2.6 : lon > 150 ? 1.25 : .92; const n = Math.max(0, Math.floor(wd.crollo / 16));
  if (gm.t % 24 === 0) { wd.shake = Math.max(wd.shake, 4); if (lon < 260) sfx('atterra'); }
  while (wd.crolloN > n) { const x = wd.crolloN--; for (let y = 0; y < wd.h; y++) if (wd.grid[y][x] !== undefined && wd.grid[y][x] !== '.') { wd.grid[y][x] = '.'; if (y % 2 === 0 || y < 9) for (let i = 0; i < 2; i++) wd.part(x * 16 + rnd(16), y * 16 + rnd(16), rnd(2) - 1, rnd(1), 50, { c: 'dlk'[i], s: 5, g: .16 }); } for (const e of wd.ents) if (!e.trig && e.x > wd.crollo && e.s) e.gone = true; for (const s of wd.spawns) if (s.x > wd.crollo && s.c !== 'E') s.dead = true; }
}
// Chi cade durante il crollo riparte da un pezzo rimesso in piedi.
export function dopoCaduta(gm) { const wd = gm.wd, p = gm.p; if (!gm.def.contrario || wd.crollo === undefined) return; const prima = wd.crolloN; wd.crollo = Math.max(wd.crollo, p.x + 150); wd.crolloN = Math.floor(wd.crollo / 16); for (let y = 0; y < wd.h; y++) for (let q = Math.max(0, prima); q <= wd.crolloN && q < wd.w; q++) { const c = gm.def.map[y][q]; if ('#=^v'.includes(c)) wd.grid[y][q] = c; } }

// ---------- quello che si vede dietro e davanti ----------
export function drawDietro(gm, cx, cy) {
  const d = gm.def, t = gm.wd.t; if (d.treno) for (let i = 0; i < 3; i++) { const X = 340 - (t * 5 + i * 150) % 460; rect(X, 40, 4, 110, 'k'); rect(X - 9, 46, 22, 3, 'k'); rect(X - 7, 54, 18, 2, 'k'); }
  if (d.teatro) { for (let x = -(cx >> 1) % 64 - 64; x < W + 64; x += 64) { rect(x, 0, 64, 18, 'R'); for (let i = 0; i < 64; i += 8) rect(x + i, 18, 8, 6 + (i & 8 ? 4 : 0), 'R'); rect(x, 17, 64, 1, 'y'); } }
}
export function drawSopra(gm, cx, cy) {
  const d = gm.def, t = gm.wd.t;
  if (d.teatro) { const su = gm.ridono > 0 ? 5 : gm.fischi > 0 ? 3 : 1; for (let i = 0; i < 15; i++) { const X = i * 23 - 6, b = Math.abs(Math.sin(t * (su > 1 ? .22 : .04) + i * 1.7)) * su, Y = 172 - b; rect(X - 1, Y + 6, 19, 8, 'k'); rect(X + 1, Y + 4, 15, 3, 'k'); rect(X + 4, Y - 5, 9, 11, 'k'); rect(X + 3, Y - 3, 11, 7, 'k'); if (i % 3 === 0) { rect(X + 2, Y - 8, 2, 5, 'k'); rect(X + 13, Y - 8, 2, 5, 'k'); } if (i % 4 === 1) { rect(X + 5, Y - 11, 7, 7, 'k'); rect(X + 1, Y - 5, 15, 2, 'k'); } if (su > 3) { rect(X - 2, Y - 4 - b, 3, 12, 'k'); rect(X + 16, Y - 4 - b, 3, 12, 'k'); } if ((t + i * 37) % 190 > 8) { rect(X + 5, Y - 1, 2, 2, 'r'); rect(X + 10, Y - 1, 2, 2, 'r'); } } }
  if (d.treno && !save.still) for (let i = 0; i < 8; i++) { const X = W - (t * (7 + i % 3) + i * 71) % (W + 60), Y = 24 + (i * 37) % 120; rect(X, Y, 14 + i * 2, 1, i & 1 ? 'w' : 'l'); }
  if (d.contrario && gm.wd.crollo !== undefined) { const X = gm.wd.crollo - cx; if (X < W + 20) for (let i = 0; i < 9; i++) { const y = 18 + i * 18; rect(X + ((i * 7 + t) % 9) - 3, y, 10, 14, 'k'); rect(X + ((i * 5 + t * 2) % 14), y + 6, 5, 5, i & 1 ? 'd' : 'l'); if (X < W) rect(X + 12, y, Math.max(0, W - X), 18, '#100818'); } else if ((t >> 3) & 1) { text('>', W - 12, 90, 'r', 'k'); } }
}
// Tetti dei vagoni al posto del terreno.
export function drawVagone(wd, tx, ty, X, Y) {
  const su = wd.at(tx, ty - 1) !== '#', l = wd.at(tx - 1, ty) !== '#', r = wd.at(tx + 1, ty) !== '#';
  if (ty >= 10) { if (su) { rect(X, Y, 16, 16, 'k'); rect(X, Y + 1, 16, 4, 'l'); rect(X, Y + 1, 16, 1, 'w'); rect(X, Y + 6, 16, 10, 'R'); rect(X, Y + 7, 16, 1, 'r'); if (tx % 4 === 0) rect(X + 6, Y + 3, 3, 2, 'd'); } else { rect(X, Y, 16, 16, 'R'); if (tx & 1) { rect(X + 1, Y + 1, 13, 10, 'k'); rect(X + 2, Y + 2, 11, 8, (tx * 7) % 5 ? 'y' : '#304050'); rect(X + 7, Y + 2, 1, 8, 'k'); if ((tx * 7) % 5 && tx % 3 === 0) { rect(X + 4, Y + 5, 5, 5, 'k'); rect(X + 5, Y + 3, 3, 3, 'k'); } } rect(X, Y + 13, 16, 3, 'k'); rect(X + 3 + (wd.t & 3), Y + 13, 7, 3, 'd'); } if (l) rect(X, Y, 2, 16, 'k'); if (r) { rect(X + 14, Y, 2, 16, 'k'); if (!su) rect(X + 16, Y + 8, 32, 3, 'k'); } return; }
  rect(X, Y, 16, 16, 'k'); rect(X + (l ? 1 : 0), Y + (su ? 1 : 0), 16 - (l ? 1 : 0) - (r ? 1 : 0), 15, 'b'); if (su) rect(X, Y + 1, 16, 2, 'B'); rect(X + 7, Y + 2, 2, 13, 'k'); rect(X, Y + 8, 16, 1, 'k');
}
// Terreno a pennarello.
export function drawPennarello(wd, c, tx, ty, X, Y) {
  const j = (wd.t >> 4) & 1, su = wd.at(tx, ty - 1) !== c;
  if (c === '#') { const v = ty & 1 ? '#78c858' : '#98d878'; if (su) { rect(X, Y + 2, 16, 14, '#98d878'); for (let i = 0; i < 16; i += 4) rect(X + i, Y - ((tx * 3 + i + j) % 3), 2, 5, '#309830'); rect(X, Y + 3 + ((tx + j) & 1), 16, 2, '#309830'); } else rect(X, Y, 16, 16, v); for (let i = 0; i < 16; i += 5) rect(X + ((i + ty * 3) & 15), Y + 5, 2, 9, '#50a840'); if (wd.at(tx - 1, ty) !== '#') rect(X + j, Y + 2, 2, 14, '#309830'); if (wd.at(tx + 1, ty) !== '#') rect(X + 14 - j, Y + 2, 2, 14, '#309830'); return true; }
  if (c === '=') { rect(X, Y + ((tx + j) & 1), 16, 7, '#f0a040'); rect(X, Y + ((tx + j) & 1), 16, 2, '#c05820'); rect(X, Y + 6, 16, 2, '#c05820'); for (let i = 1; i < 16; i += 5) rect(X + i, Y + 2, 1, 4, '#f8d080'); return true; }
  if (c === '^') { for (let i = 0; i < 3; i++) for (let k = 0; k < 10; k += 2) rect(X + i * 5 + 2 - (k >> 2), Y + 5 + k, 1 + (k >> 1), 2, k & 2 ? '#e03028' : '#f07048'); return true; } return false;
}
