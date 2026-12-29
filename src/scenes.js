// Scene: titolo, filmati, gioco, mappa, bottega, galleria.
import { VERSIONE, g, W, H, PAL, spr, sprFeet, sprBody, sprPart, rect, text, textC, wrap, panel, fade, pad, hit, save, storeSave, clamp, sign, rnd, hasFrame, frameSize, clearInput, fontCanvas, FONT_ORDER } from './core.js';
import { FRAMES } from './atlas.js';
import { play, sfx, setMute, initAudio, setVol } from './audio.js';
import { VOCI, COMBO, TROFEI } from './voci.js';
import { aria, drawFumo } from './gente.js';
import { tasto, tastoW, ricco, drawGuida, Faccia, avvisi, stepAvvisi, drawAvvisi } from './quadri.js';
import { LEVELS, PLAN } from './levels.js';
import { World, darkness, drawBolt } from './world.js';
import { Player, stepShots, drawShots, makeEntity, ENEMY_CHARS } from './actors.js';
import { Pietro, BOSSES } from './bosses.js';

export const app = { scene: null, next: null, t: 0, out: 0, ui: 'menu' };
export function go(make, slow = 1) { if (app.next) return; app.next = make; app.out = 1; app.slow = slow; }
export function stepApp() {
  app.t++;
  if (app.next) { app.out++; if (app.out > 18) { const m = app.next; app.next = null; app.out = -18; clearInput(); app.scene = m(); app.scene.step && 0; } return; }
  if (app.out < 0) app.out++;
  stepAvvisi(); app.scene.step();
}
export function drawApp() {
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H); app.scene.draw(); drawAvvisi(app.scene.boss);
  if (app.out) fade(app.next ? app.out / 18 : -app.out / 18);
}

// Trofei: valgono per sempre e si vedono nella loro pagina.
export function trofeo(id) { if (save.trofei[id]) return; const q = TROFEI.find(z => z[0] === id); if (!q) return; save.trofei[id] = 1; storeSave(); avvisi.push({ n: q[1], i: q[3], t: 0 }); }
const nPagine = k => { const v = save.pages[k] || 0; return (v & 1) + (v >> 1 & 1) + (v >> 2 & 1); };
export function sbloccato(id) { return id === 'edizione' ? LEVELS.every(l => nPagine(l.id) === 3) : LEVELS.every(l => save.patches[l.id]); }

// ---------- dialoghi ----------
const VOICE = { bea: 'voce2', dante: 'voce1', virgilio: 'voce3', caronte: 'voce3', lucifero: 'voce3', pietro: 'voce3' };
export class Talk {
  constructor(lines, done, top) { this.lines = lines; this.done = done; this.i = 0; this.n = 0; this.top = top; this.t = 0; this.set(); }
  set() { const [name, face, s] = this.lines[this.i]; this.name = name; this.face = 'ritratti/' + face; this.voice = VOICE[face.replace(/\d$/, '')] || 'voce1'; this.txt = wrap(s, 32); this.len = this.txt.join('').length; this.n = 0; }
  step() {
    this.t++; if (this.n < this.len) { this.n += pad.a || pad.b ? 1.6 : .6; if (this.t % 6 === 0) sfx(this.voice); }
    if (this.t > 8 && (hit.a || hit.b || hit.start)) { if (this.n < this.len) this.n = this.len; else { this.i++; this.t = 0; if (this.i >= this.lines.length) { this.over = true; this.done && this.done(); } else { this.set(); sfx('menu'); } } }
  }
  draw() {
    if (this.over) return; const y = this.top ? 6 : H - 58; panel(6, y, W - 12, 52);
    panel(10, y + 6, 40, 40, 'l'); if (hasFrame(this.face)) spr(this.face, 14, y + 10);
    text(this.name, 56, y + 6, 'y'); let k = Math.floor(this.n);
    this.txt.forEach((l, i) => { text(l.slice(0, Math.max(0, k)), 56, y + 17 + i * 10, 'w'); k -= l.length; });
    if (this.n >= this.len && (this.t >> 4) & 1) spr('avanti', W - 20, y + 42);
  }
}

// ---------- filmati ----------
// Ogni passo è [comando, ...argomenti]. "dice" e "aspetta" fermano la scena, gli altri no.
export class Cut {
  constructor(o) { this.cinema = true; this.o = o; this.i = 0; this.acts = {}; this.t = 0; this.wait = 0; this.talk = null; this.shake = 0; this.parts = []; this.bg = o.bg; this.vars = {}; if (o.music) play(o.music); }
  end() { if (this.done) return; this.done = true; go(this.o.then); }
  step() {
    this.t++; if (this.shake) this.shake--;
    if (hit.start && !this.done) { this.end(); return; }
    for (const k in this.acts) { const a = this.acts[k]; a.t++; if (a.mv) { const m = a.mv; m.k++; const q = Math.min(1, m.k / m.n); a.x = m.x0 + (m.x1 - m.x0) * q; a.y = m.y0 + (m.y1 - m.y0) * q - (m.arc || 0) * 4 * q * (1 - q); if (q >= 1) a.mv = null; } }
    for (const p of this.parts) { p.x += p.vx; p.y += p.vy; p.life--; } this.parts = this.parts.filter(p => p.life > 0);
    if (this.talk) { this.talk.step(); if (this.talk && this.talk.over) this.talk = null; else return; }
    if (this.wait > 0) { this.wait--; return; }
    while (!this.done && !this.talk && this.wait <= 0) {
      const s = this.o.steps[this.i++]; if (!s) { this.end(); return; }
      const [c, ...a] = s;
      if (c === 'dice') this.talk = new Talk(a, null, this.o.top);
      else if (c === 'aspetta') this.wait = a[0];
      else if (c === 'metti') { const [id, f, x, y, flip, body] = a; this.acts[id] = { f, x, y, flip, t: 0, body: body !== false }; }
      else if (c === 'posa') { this.acts[a[0]].f = a[1]; if (a[2] !== undefined) this.acts[a[0]].flip = a[2]; }
      else if (c === 'muovi') { const o = this.acts[a[0]]; o.mv = { x0: o.x, y0: o.y, x1: a[1], y1: a[2], n: a[3], k: 0, arc: a[4] || 0 }; }
      else if (c === 'togli') delete this.acts[a[0]];
      else if (c === 'suono') sfx(a[0]); else if (c === 'musica') play(a[0]); else if (c === 'scossa') this.shake = a[0]; else if (c === 'sfondo') this.bg = a[0]; else if (c === 'var') this.vars[a[0]] = a[1];
    }
  }
  draw() {
    const s = this.shake ? ((this.shake >> 1) & 1 ? 2 : -2) : 0; g.save(); g.translate(0, s);
    if (typeof this.bg === 'function') this.bg(this); else if (this.bg) spr(this.bg, 0, 0);
    if (this.o.under) this.o.under(this);
    for (const k in this.acts) { const a = this.acts[k], f = Array.isArray(a.f) ? a.f[(a.t >> (a.f.length > 2 ? 3 : 4)) % a.f.length] : a.f; (a.body ? sprBody : sprFeet)(f, a.x, a.y, a.flip); }
    if (this.o.over) this.o.over(this);
    for (const p of this.parts) spr(p.f, p.x, p.y);
    g.restore(); if (this.talk) this.talk.draw();
    if (this.t < 170 && this.t > 30) { const y = this.talk && this.o.top ? H - 13 : 3, w = tastoW('start'); rect(W - w - 52, y - 1, w + 50, 13, 'k'); text('SALTA', W - w - 48, y + 2, 'l'); tasto('start', W - w - 4, y); }
  }
}
const clouds = y => { for (let x = 0; x < W; x += 32) { sprPart('paradiso_top', 0, 0, 32, 16, x, y); sprPart('paradiso_fill', 0, 0, 32, 32, x, y + 16); } };
const run = w => [0, 1, 2, 3].map(i => `${w}/corsa${i}`);

export const cutIntro = then => new Cut({
  bg: 'sfondi/paradiso', music: 'paradiso', then, under: () => clouds(112),
  over: c => { if (c.t % 34 === 0) for (const x of [40, 88, 136]) c.parts.push({ f: 'nota', x: x + rnd(10), y: 70, vx: .2, vy: -.5, life: 60 }); },
  steps: [
    ['metti', 'a', ['nemici/cherubo0', 'nemici/cherubo1'], 44, 92, true], ['metti', 'b', ['nemici/cherubo0', 'nemici/cherubo1'], 92, 92, true], ['metti', 'c', ['nemici/cherubo0', 'nemici/cherubo1'], 140, 92, true],
    ['metti', 'h1', 'scena/arpa', 30, 113], ['metti', 'h2', 'scena/arpa', 78, 113], ['metti', 'h3', 'scena/arpa', 126, 113],
    ['metti', 'bea', 'bea/fermo0', 236, 113, true], ['aspetta', 50],
    ['dice', ['CHERUBINO', 'cherubo0', 'E ORA, PER LA SETTECENTESIMA VOLTA… L\'INNO DELLE ARPE!'], ['BEATRICE', 'bea3', 'ANCORA? NE AVETE ALMENO UN\'ALTRA?'], ['CHERUBINO', 'cherubo0', 'CERTO. È UGUALE, MA PIÙ LENTA.']],
    ['posa', 'bea', 'bea/fermo1'], ['metti', 's', ['nemici/segretaria0', 'nemici/segretaria1'], 330, 84], ['muovi', 's', 284, 84, 40], ['aspetta', 46],
    ['dice', ['SEGRETERIA CELESTE', 'segretaria0', 'BEATRICE, LE RICORDO: SORRIDERE FINO ALLE 17. DELL\'ETERNITÀ.'], ['BEATRICE', 'bea2', 'BASTA. IO EVADO.']],
    ['musica', 'punk'], ['suono', 'riff'], ['posa', 'bea', 'bea/vittoria', false], ['scossa', 16], ['aspetta', 40],
    ['dice', ['BEATRICE', 'bea1', 'L\'INFERNO SARÀ BRUTTO, MA ALMENO LÌ SI SUONA!']],
    ['posa', 'bea', run('bea'), false], ['muovi', 'bea', 350, 113, 50], ['aspetta', 20], ['suono', 'telefono'], ['aspetta', 40]],
});
export const cutGate = then => new Cut({
  bg: 'sfondi/paradiso', music: 'dolce', then, top: true, under: () => { clouds(140); sprFeet('scena/cancello', 206, 141); },
  over: c => { if (c.vars.spray) { const n = Math.min(12, Math.floor((c.t - c.vars.t0) / 4)); bigText('TORNO SUBITO'.slice(0, n), 112, 153, 'p'); } },
  steps: [
    ['metti', 'bea', run('bea'), -20, 141], ['muovi', 'bea', 140, 141, 70], ['aspetta', 72], ['posa', 'bea', 'bea/lancia'], ['suono', 'spray'], ['var', 'spray', 1], ['var', 't0', 0], ['aspetta', 60], ['posa', 'bea', 'bea/fermo0'],
    ['metti', 'p', 'boss/pietro0', -30, 141, true], ['muovi', 'p', 60, 141, 50], ['aspetta', 54],
    ['dice', ['SAN PIETRO', 'pietro0', 'SIGNORINA! QUI NESSUNO ESCE!'], ['BEATRICE', 'bea0', 'APPUNTO. È QUESTO IL PROBLEMA.'], ['SAN PIETRO', 'pietro0', 'E CHI RISPONDE AL TELEFONO?'], ['BEATRICE', 'bea1', 'LEI. CIAO CIAO!']],
    ['posa', 'bea', 'bea/salto', false], ['suono', 'doppio'], ['muovi', 'bea', 290, 230, 60, 70], ['aspetta', 24], ['posa', 'bea', 'bea/gira'], ['aspetta', 40], ['posa', 'p', 'boss/pietro1'],
    ['dice', ['SAN PIETRO', 'pietro0', 'IL TELEFONO… STA GIÀ SQUILLANDO.']], ['suono', 'telefono'], ['aspetta', 40]],
});
export const cutFall = then => new Cut({
  bg: c => { const y = (c.t * 5) % 180; for (let i = -1; i < 2; i++) spr('sfondi/malebolge', 0, i * 180 - y); for (let i = 0; i < 14; i++) rect((i * 53) % W, (i * 71 - c.t * 7) % 180 + (((i * 71 - c.t * 7) % 180) < 0 ? 180 : 0), 1, 18, i & 1 ? 'c' : 'w'); },
  music: 'mappa', then, steps: [['metti', 'bea', ['bea/gira', 'bea/gira'], 160, -10], ['muovi', 'bea', 160, 105, 60], ['aspetta', 60], ['dice', ['BEATRICE', 'bea1', 'IUHUUU! NIENTE ARPE!'], ['BEATRICE', 'bea3', '…NON HO PENSATO ALL\'ATTERRAGGIO.']], ['muovi', 'bea', 160, 230, 30], ['aspetta', 34]],
});
export const cutCage = then => new Cut({
  bg: 'sfondi/ghiaccio', music: 'boss', then, top: true, steps: [
    ['metti', 'l', 'boss/lucifero0', 262, 162, false], ['metti', 'bea', 'bea/gira', 90, -20], ['muovi', 'bea', 90, 160, 24], ['aspetta', 25], ['scossa', 18], ['suono', 'botta'], ['posa', 'bea', 'bea/colpito'], ['aspetta', 40], ['posa', 'bea', 'bea/fermo0'],
    ['dice', ['BEATRICE', 'bea1', 'CHE POSTACCIO. MI PIACE.'], ['LUCIFERO, IL DRAMMATICO', 'lucifero0', 'UN\'AUREOLA! IL MIO BIGLIETTO PER TORNARE LASSÙ!'], ['LUCIFERO, IL CONTABILE', 'lucifero0', 'CON LE SPESE DI VIAGGIO FANNO SEI ETERNITÀ.'], ['LUCIFERO, IL PIAGNONE', 'lucifero0', 'POSSIAMO TENERE ANCHE LEI? MI SENTO SOLO.']],
    ['posa', 'l', 'boss/lucifero1'], ['suono', 'ruggito'], ['scossa', 26], ['aspetta', 30], ['togli', 'bea'], ['metti', 'g', 'scena/gabbia', 90, -10, false, false], ['muovi', 'g', 90, 162, 16], ['aspetta', 17], ['suono', 'botta'], ['scossa', 14], ['posa', 'l', 'boss/lucifero0'], ['aspetta', 40],
    ['dice', ['BEATRICE', 'bea2', 'OK. QUESTO NON ERA NEL PIANO.'], ['BEATRICE', 'bea0', 'MI SERVE UN EROE. O ALMENO DANTE.']],
    ['metti', 'a', 'icone/aeroplanino', 96, 130, true, false], ['suono', 'verso'], ['muovi', 'a', 350, 10, 90, 20], ['aspetta', 90]],
});
export const cutSelva = then => new Cut({
  bg: 'sfondi/selva', music: 'selva', then, under: () => { for (let x = 0; x < W; x += 32) { sprPart('selva_top', 0, 0, 32, 16, x, 112); sprPart('selva_fill', 0, 16, 32, 16, x, 128); sprPart('selva_fill', 0, 0, 32, 32, x, 144); } sprFeet('scena/albero', 60, 113); sprFeet('scena/albero', 268, 113); },
  steps: [['metti', 'd', run('dante'), -20, 113], ['muovi', 'd', 120, 113, 100], ['aspetta', 102], ['posa', 'd', 'dante/fermo0'],
    ['dice', ['DANTE', 'dante0', 'NEL MEZZO DEL CAMMIN DI NOSTRA VITA… MI SONO PERSO.'], ['DANTE', 'dante2', 'E NON È UNA METAFORA. HO PROPRIO SBAGLIATO SENTIERO.']],
    ['metti', 'a', 'icone/aeroplanino', 330, 20, false, false], ['muovi', 'a', 130, 92, 50], ['aspetta', 50], ['togli', 'a'], ['suono', 'colpo'], ['posa', 'd', 'dante/colpito'], ['aspetta', 40], ['posa', 'd', 'dante/fermo0'],
    ['dice', ['BIGLIETTO', 'bea0', '«MI HANNO PRESA. INFERNO, ULTIMO PIANO. MUOVITI. B.»'], ['DANTE', 'dante3', 'IO? ALL\'INFERNO? MI VIENE L\'ANSIA ANCHE A FIESOLE!'], ['DANTE', 'dante2', 'MA PER BEATRICE… QUESTO LO METTO NEL LIBRO.']],
    ['posa', 'd', run('dante')], ['muovi', 'd', 350, 113, 90], ['aspetta', 80]],
});
export const cutPorta = then => new Cut({
  bg: 'sfondi/acheronte', music: 'acheronte', then, top: true, under: () => { for (let x = 0; x < W; x += 32) { sprPart('acheronte_top', 0, 0, 32, 16, x, 144); sprPart('acheronte_fill', 0, 0, 32, 32, x, 160); } sprFeet('scena/porta', 228, 145); },
  over: c => { if (c.vars.scritta) { panel(20, 66, 150, 50, 'l'); textC('LASCIATE OGNE', 74, 'r', null, 95); textC('SPERANZA, VOI', 84, 'r', null, 95); textC('CH\'INTRATE', 94, 'r', null, 95); textC('(E IL WI-FI)', 105, 'y', null, 95); } },
  steps: [['metti', 'v', ['virgilio/corsa0', 'virgilio/corsa1'], -46, 145], ['metti', 'd', run('dante'), -20, 145], ['muovi', 'd', 150, 145, 110], ['muovi', 'v', 118, 145, 110], ['aspetta', 112], ['posa', 'd', 'dante/fermo0'], ['posa', 'v', 'virgilio/fermo0'], ['var', 'scritta', 1], ['suono', 'botta'], ['aspetta', 70],
    ['dice', ['DANTE', 'dante3', 'C\'È SCRITTO DI LASCIARE OGNI SPERANZA!'], ['VIRGILIO', 'virgilio2', 'TU NON NE AVEVI. ENTRA.'], ['DANTE', 'dante0', 'MA IL WI-FI…'], ['VIRGILIO', 'virgilio0', 'ENTRA.']],
    ['var', 'scritta', 0], ['posa', 'v', ['virgilio/corsa0', 'virgilio/corsa1']], ['muovi', 'v', 228, 145, 60], ['posa', 'd', run('dante')], ['muovi', 'd', 228, 145, 60], ['aspetta', 60]],
});
const waves = (y, t) => { for (let x = -16; x < W; x += 16) { spr('acqua' + ((t >> 4) & 1), x, y); for (let k = y + 16; k < H; k += 16) spr('acquaf', x, k); } };
export const cutBarca = then => new Cut({
  bg: 'sfondi/acheronte', music: 'acheronte', then, top: true,
  over: c => { const x = 150 + Math.sin(c.t * .02) * 8, y = 146 + (Math.sin(c.t * .06) > 0 ? 1 : 0); sprBody('virgilio/' + (c.vars.sv ? 'vergogna' : 'fermo0'), x + 22, y - 10); if (!c.vars.sv) sprBody('dante/' + (c.vars.p || 'fermo0'), x - 8, y - 10); else sprFeet('dante/svenuto', x - 8, y - 10); sprFeet('scena/barca', x, y); if (c.vars.p) { spr('boss/caronte0', x - 78, y - 44); } else spr('boss/caronte0', x - 78, y - 44); waves(146, c.t); },
  steps: [['aspetta', 60], ['dice', ['CARONTE', 'caronte0', 'VA BENE, VA BENE, VI PORTO. MA SCRIVETE CHE SONO IN REGOLA.'], ['DANTE', 'dante1', 'QUESTO LO METTO NEL LIBRO!'], ['CARONTE', 'caronte0', 'CON IL NOME GIUSTO. DUE «R»? NO, UNA.']],
    ['suono', 'boom'], ['scossa', 60], ['var', 'p', 'colpito'], ['aspetta', 60], ['dice', ['DANTE', 'dante3', 'TERREMOTO! VENTO! LUCE ROSSA!'], ['VIRGILIO', 'virgilio0', 'TRE… DUE… UNO…']], ['var', 'sv', 1], ['musica', 'svenuto'], ['suono', 'botta'], ['aspetta', 70],
    ['dice', ['DANTE', 'dante3', '«E CADDI COME L\'UOM CHE \'L SONNO PIGLIA.»'], ['VIRGILIO', 'virgilio2', 'ALMENO CADE CITANDO.']]],
});
export const cutBand = then => new Cut({
  bg: 'sfondi/ghiaccio', music: 'mappa', then, top: true, steps: [
    ['metti', 'g', 'scena/gabbia', 84, 162, false, false], ['metti', 'd1', 'boss/diavolo0', 150, 162, false, false], ['metti', 'd2', ['nemici/scagnozzo0', 'nemici/scagnozzo1'], 184, 162, false, false], ['aspetta', 50],
    ['dice', ['BEATRICE', 'bea0', 'ALLORA, DANNATI. CHI DI VOI SA TENERE IL TEMPO?'], ['DIAVOLETTO', 'diavolo0', 'IO SUONAVO IL TAMBURO. PER TORTURA.'], ['BEATRICE', 'bea1', 'PERFETTO. SEI IL BATTERISTA.']],
    ['musica', 'punk'], ['posa', 'd1', ['boss/diavolo0', 'boss/diavolo1']], ['scossa', 40], ['aspetta', 90], ['metti', 'l', 'boss/lucifero1', 360, 162, false], ['muovi', 'l', 270, 162, 30], ['aspetta', 36],
    ['dice', ['LUCIFERO', 'lucifero0', 'CHE COS\'È QUESTO RUMORE?!'], ['BEATRICE', 'bea1', 'LE PROVE. A DOPO, DANTE. FAI CON COMODO.']], ['aspetta', 30]],
});

// ---------- cartello di livello ----------
class Card { constructor(d, then) { this.cinema = true; this.d = d; this.then = then; this.t = 0; play(''); } step() { this.t++; if (this.t > 130 || (this.t > 20 && (hit.a || hit.start))) go(this.then); } draw() { textC(this.d.sub, 62, 'y'); textC(this.d.name, 78, 'w'); const w = this.d.hero; sprBody(w + '/corsa' + ((this.t >> 3) & 3), 160, 134, false); textC('SVENIMENTI: ' + save.faints, 146, 'l'); } }

// ---------- gioco ----------
export class Play {
  constructor(i, o = {}) {
    this.i = i; this.def = o.arena ? { ...LEVELS[i], map: LEVELS[i].arena, arenaRun: true } : LEVELS[i]; if (i > 0 && save.level >= 3 && save.hero === 'bea') this.def = { ...this.def, hero: 'bea', alt: true };
    this.arena = !!o.arena; this.carry = o.carry; this.t = 0; this.hits = 0; this.kills = 0; this.stop = 0; this.flash = 0; this.pops = []; this.control = true; this.pause = null; this.talk = null;
    this.obol = false; this.over = false; this.boss = null; this.score = (o.carry && o.carry.score) || 0; this.combo = 0; this.comboT = 0; this.fac = null; this.guida = null; this.guidaT = 0; this.ult = {}; this.facT = 0; this.build(null); app.ui = 'gioco'; if (o.carry) this.hits = o.carry.hits || 0;
  }
  build(check) {
    const old = this.wd; this.wd = new World(this.def); const wd = this.wd;
    // Dopo uno svenimento restano presi gli oggetti già raccolti.
    if (old) for (const s of old.spawns) if (s.dead && !ENEMY_CHARS.includes(s.c)) { const q = wd.spawns.find(z => z.tx === s.tx && z.ty === s.ty); if (q) q.dead = true; }
    if (old) for (const s of old.spawns) if (s.used || s.letta) { const q = wd.spawns.find(z => z.tx === s.tx && z.ty === s.ty); if (q) { q.used = s.used; q.letta = s.letta; } }
    const pr = this.prev || this.carry, p = this.p = new Player(this, pr && pr.partner ? pr.who : this.def.hero); if (pr) { p.terz = pr.terz; p.rime = pr.rime; p.maxHp = pr.maxHp; p.hp = p.maxHp; p.partner = pr.partner; }
    if (!p.partner && (this.i >= 2 || (this.arena && this.i >= 1) || this.def.alt)) p.partner = 'virgilio';
    const s = wd.spawns.find(z => z.c === 'S'); this.check = check || { x: s.x, y: s.y }; p.place(this.check.x, this.check.y); if (this.obolSaved) this.obol = true;
    if (old && check) for (const q of wd.spawns) if (q.c === 'G' && q.x === check.x) q.on = true;
    this.chase = null; this.over = false; this.control = true; this.pops = []; this.boss = null; this.bossI = 0; wd.updateCam(p, true); this.hint = ''; this.hintT = 0; this.spawnNear(true);
    this.faintMsg = null; this.fac = null; this.combo = 0;
    if (this.arena) { wd.cam.lock = 0; this.control = false; this.bossStart(); } else play(this.def.music);
  }
  tap(x, y) { if (this.pause) { const k = Math.floor((y - 66) / 14); if (k >= 0 && k < 4 && x > 74 && x < 246) { this.pause.i = k; return true; } return false; } return !!(this.talk || (this.p.dead && this.p.dead > 60) || this.win > 60); }
  // ---------- punti, combo, trofei, commenti ----------
  add(n) { this.score = Math.min(999999, this.score + n); }
  stat(k) { const v = save.stat[k] = (save.stat[k] || 0) + 1; if (k === 'libri' && v >= 10) trofeo('testata'); if (k === 'fiorini' && v >= 100) trofeo('banchiere'); if (k === 'nascosti') trofeo('proibita'); if (k === 'guide' && v >= 10) trofeo('studente'); if (k === 'cunicoli') trofeo('verme'); }
  trofeo(id) { trofeo(id); }
  buzz(ms) { if (save.vib && app.buzz) app.buzz(ms); }
  seenPower() { if (!save.seen.potere) { save.seen.potere = 1; } }
  checkPages() { if (nPagine(this.def.id) === 3) trofeo('topo'); if (sbloccato('edizione')) trofeo('edizione'); if (sbloccato('toppe')) trofeo('toppe'); storeSave(); }
  kill(e, c) {
    if (c === 'r') trofeo('critico');
    this.kills++; this.combo = this.comboT > 0 ? this.combo + 1 : 1; this.comboT = 110; const n = 100 * this.combo, x = e.x + e.w / 2, y = e.y - 4; this.add(n); this.stat('nemici');
    if (this.combo > 1) { this.pop(x, y, COMBO[Math.min(this.combo, 8)] + ' ' + n, 'yorp'[Math.min(3, this.combo - 2)]); sfx('moneta'); } else this.pop(x, y, '100', 'w');
    if (this.combo === 3) this.comment('combo'); if (this.combo === 4) trofeo('quartina');
  }
  // Chi guida commenta quello che succede. prio 1 passa davanti; le battute non si ripetono di fila.
  comment(k, prio = 0) {
    const L = VOCI[this.p.who][k]; if (!L || this.talk || this.p.dead || this.win) return; if (this.fac && (this.fac.prio >= prio || this.fac.t < 50)) return; if (!prio && this.facT > 0) return;
    if (this.ult[k + 'T'] && this.t - this.ult[k + 'T'] < (prio ? 200 : 420)) return; this.ult[k + 'T'] = this.t;
    let i = Math.floor(rnd(L.length)); if (L.length > 1 && i === this.ult[k]) i = (i + 1) % L.length; this.ult[k] = i; this.fac = new Faccia(this.p.who, L[i][0], L[i][1], prio); this.facT = 420;
  }
  say(l, cb) { this.talk = new Talk(l, () => { this.talk = null; clearInput(); cb && cb(); }, true); }
  pop(x, y, s, c) { this.pops.push({ x, y, s, c, t: 0 }); if (this.pops.length > 4) this.pops.shift(); }
  bossStart() {
    play(''); if (this.def.alt || this.rifatto) { this.nextBoss(); return; } this.rifatto = true;
    if (this.def.boss === 'fiere') this.say([['DANTE', 'dante3', 'UNA LONZA, UN LEONE E UNA LUPA. IN FILA.'], ['VIRGILIO', 'virgilio0', 'SONO ALLEGORIE. MORDONO LO STESSO.']], () => this.nextBoss());
    else this.say([['CARONTE', 'caronte0', 'SENZA OBOLO NON REMO. E LA DOMENICA È DOPPIO.'], ['DANTE', 'dante1', 'ECCO L\'OBOLO!'], ['CARONTE', 'caronte0', 'E GLI ARRETRATI? SETTECENTO ANNI DI ARRETRATI!'], ['VIRGILIO', 'virgilio2', 'CI RISIAMO.']], () => this.nextBoss());
  }
  nextBoss() {
    const L = BOSSES[this.def.boss], n = this.bossI++;
    const spawn = () => { this.boss = new L[n](this); this.control = true; play('boss'); this.p.haloOut = false; if (n === 0) this.comment('boss', 1); };
    this.boss = null; this.wd.ents = this.wd.ents.filter(e => !e.enemy);
    if (n < L.length) {
      if (n === 0 || this.def.alt) spawn();
      else { this.control = false; this.say(n === 1 ? [['DANTE', 'dante1', 'NON MORDE! VUOLE SOLO… LE COCCOLE.'], ['VIRGILIO', 'virgilio2', 'NEL LIBRO SCRIVI CHE ERA FEROCE. ORA IL LEONE.']] : [['VIRGILIO', 'virgilio1', 'DUE SU TRE. LA LUPA È LA PEGGIORE.'], ['DANTE', 'dante3', 'LO DICI TU O LO DICO IO?'], ['VIRGILIO', 'virgilio0', 'LO DICI TU. NEL PRIMO CANTO.']], () => { this.p.hp = Math.min(this.p.maxHp, this.p.hp + 1); sfx('cura'); spawn(); }); }
      return;
    }
    this.over = true; this.control = false; this.p.vx = 0; play('vittoria'); this.win = 1; this.add(3000); trofeo(this.def.boss);
  }
  onFaint(msg) { this.faintMsg = msg; this.control = false; }
  spawnNear(all) {
    const wd = this.wd, a = wd.cam.x - 48, b = wd.cam.x + W + 48;
    for (const s of wd.spawns) {
      if (s.live || s.dead || s.done) continue; if (s.x < a || s.x > b) continue;
      if (ENEMY_CHARS.includes(s.c) && !all && s.x > wd.cam.x + 4 && s.x < wd.cam.x + W - 4) continue;
      if ('SVE!'.includes(s.c)) { s.done = true; s.trig = s.c; if (s.c !== 'S') wd.ents.push({ trig: s.c, x: s.x - 6, y: 0, w: 12, h: 999, sx: s.x, sy: s.y, step() { }, draw: s.c === 'E' ? (gm, cx, cy) => gm.drawExit(s, cx, cy) : () => { } }); continue; }
      const e = makeEntity(s, this); if (!e) { s.done = true; continue; } if (s.on) { e.on = true; e.t = 99; }
      s.live = true; if (e.deco || 'iGhlA'.includes(s.c)) wd.ents.unshift(e); else wd.ents.push(e);
    }
    wd.ents = wd.ents.filter(e => {
      if (e.gone && !e.plat) { if (e.s) e.s.live = false; return false; }
      if (e.trig || !e.s || e.s.temp) return true;
      const far = e.x + e.w < wd.cam.x - 130 || e.x > wd.cam.x + W + 130; if (far) { e.s.live = false; if (e.k === 'l' && e.on) e.s.on = true; if (e.k === 'G' && e.on) e.s.on = true; return false; } return true;
    });
  }
  drawExit(s, cx, cy) { const X = s.x - cx, Y = s.y - cy + 1; if (this.i === 0) sprFeet('scena/cancello', X + 20, Y); else if (this.i === 1) { sprFeet('scena/cartello', X, Y); if ((this.t >> 4) & 1) spr('cursore', X + 12, Y - 22); } else { const b = Math.sin(this.t * .05) > 0 ? 1 : 0; spr('boss/caronte0', X + 24, Y - 34 + b, true); } }
  trigger(e) {
    const p = this.p;
    if (e.trig === '!') { e.gone2 = true; this.chase = new Pietro(this); play('punk'); this.comment('inseguimento', 1); this.pop(p.cx, p.y - 14, 'SIGNORINA!!', 'w'); sfx('telefono'); }
    if (e.trig === 'V' && !p.partner) { e.gone2 = true; p.vx = 0; this.vis = { x: p.cx + 40, y: p.feet }; this.wd.burst(p.cx + 40, p.feet - 16, 8); sfx('luce'); this.say([['DANTE', 'dante3', 'MAESTRO! SIETE VOI? VIRGILIO?'], ['VIRGILIO', 'virgilio0', 'PURTROPPO. FACCIO QUESTO TOUR DA TREDICI SECOLI.'], ['VIRGILIO', 'virgilio1', 'CI DIAMO IL CAMBIO: IO FACCIO LUCE, PLANO E VEDO I PONTI NASCOSTI.'], ['VIRGILIO', 'virgilio4', 'TU STRISCI NEI BUCHI. QUELLO È LAVORO DA POETI GIOVANI.'], ['DANTE', 'dante6', 'SARÒ LA VOSTRA OMBRA!'], ['VIRGILIO', 'virgilio6', 'QUI L\'OMBRA SONO IO.']], () => { p.partner = 'virgilio'; p.trail = [{ x: this.vis.x, y: this.vis.y, face: -1, g: true, vx: 0, vy: 0, low: false, i: 0 }]; this.vis = null; sfx('cinque'); this.pop(p.cx, p.y - 12, 'SQUADRA!', 'y'); }); }
    if (e.trig === 'E' && p.ground && !this.over) {
      if (this.def.needObol && !this.obol) { if (!this.nag || this.t - this.nag > 200) { this.nag = this.t; this.say([['CARONTE', 'caronte0', 'SENZA OBOLO NON SI REMA. L\'HANNO LASCIATO IN ALTO, INDIETRO.']]); p.x -= 20; } return; }
      this.over = true; this.control = false; this.chase = null; p.vx = 0; this.win = 1; this.wd.shots = []; p.haloOut = false; play('vittoria');
    }
  }
  step() {
    if (this.pause) { this.stepPause(); return; }
    if (hit.start && !this.talk && !this.win && !this.p.dead) { this.pause = { i: 0 }; sfx('ok'); return; }
    this.t++; if (this.flash > 0) this.flash--; if (this.comboT > 0) this.comboT--; if (this.facT > 0) this.facT--; if (this.fac && !this.fac.step()) this.fac = null;
    for (const q of this.pops) { q.t++; q.y -= q.t < 24 ? .5 : 0; } this.pops = this.pops.filter(q => q.t < 80);
    if (this.talk) { this.talk.step(); this.wd.t++; return; }
    if (this.trans) { this.trans.stepTrans(); this.wd.step(); if (this.wd.shake > 0) this.wd.shake--; return; }
    if (this.stop > 0) { this.stop--; return; }
    const wd = this.wd, p = this.p; wd.step(); this.hint = ''; this.guida = null;
    if (this.obol) this.obolSaved = true;
    // Cancello del traghetto: si apre toccandolo con l'obolo in tasca.
    if (this.def.needObol && this.control && !p.dead) {
      const tx = Math.floor((p.x + (p.face > 0 ? p.w + 3 : -3)) / 16), ty = Math.floor(p.cy / 16);
      if (wd.at(tx, ty) === 'D') { if (this.obol) { wd.openDoor(); wd.shake = 10; sfx('leva'); this.pop(p.cx, p.y - 12, 'OBOLO ACCETTATO', 'y'); } else if (!this.nag || this.t - this.nag > 240) { this.nag = this.t; p.vx = 0; this.say([['CARONTE', 'caronte0', 'CANCELLO A PEDAGGIO. SERVE L\'OBOLO: È IN ALTO, POCO DOPO LE PRIME ZATTERE.']]); } }
    }
    for (const e of wd.ents) if (e.plat) e.step(this);
    p.step();
    for (const e of wd.ents) if (!e.plat && !e.trig && !e.gone) e.step(this);
    for (const e of wd.ents) if (e.trig && !e.gone2 && Math.abs(p.cx - e.sx) < 10 && Math.abs(p.feet - e.sy) < 70) this.trigger(e);
    if (this.boss && !p.dead) this.boss.step(); if (this.chase) this.chase.step();
    stepShots(this); this.spawnNear(); wd.updateCam(p);
    this.hintT = this.hint ? Math.min(20, this.hintT + 1) : 0; this.guidaT = this.guida ? this.guidaT + 1 : 0; if (this.guida && this.fac && !this.fac.prio) this.fac = null;
    wd.darkA += ((wd.inDark(p.cx) ? 1 : 0) - wd.darkA) * .06;
    if (p.dead && p.dead > 150) { if (hit.a || hit.b || hit.start || p.dead > 330) { this.prev = p; storeSave(); go(() => { this.build(this.arena ? null : this.check); return this; }); p.dead = 20000; } }
    if (this.win) { this.win++; p.pose = this.win > 14 && p.ground ? 'vittoria' : null; if (this.win === 40) { const id = this.def.id, v = save.score[id] || 0; this.record = this.score > v; if (this.record) save.score[id] = this.score; if (!this.hits) this.add(2000); } if (this.win === 330 || (this.win > 70 && this.win < 330 && (hit.a || hit.start) && (this.win = 330))) this.finish(); }
  }
  finish() {
    const p = this.p; if (this.i === 0) trofeo('evasa'); if (!this.hits && (this.arena || !this.def.arena)) trofeo('illeso'); save.level = Math.max(save.level, this.arena || !this.def.arena ? this.i + 1 : save.level); storeSave();
    if (this.i === 0) go(() => cutGate(() => cutFall(() => cutCage(() => cutSelva(() => startLevel(1))))));
    else if (!this.arena) { const c = { terz: p.terz, rime: p.rime, maxHp: p.maxHp, partner: p.partner || 'virgilio', who: p.who, score: this.score, hits: this.hits }; go(() => new Play(this.i, { arena: true, carry: c })); }
    else if (this.def.alt) go(() => new MapScene());
    else if (this.i === 1) go(() => cutPorta(() => startLevel(2)));
    else go(() => cutBarca(() => cutBand(() => new Fine())));
  }
  stepPause() {
    const q = this.pause, n = 4; if (hit.start || hit.b) { this.pause = null; sfx('menu'); return; }
    if (hit.down || hit.right) { q.i = (q.i + 1) % n; sfx('menu'); } if (hit.up || hit.left) { q.i = (q.i + n - 1) % n; sfx('menu'); }
    if (hit.a) { sfx('ok'); if (q.i === 0) this.pause = null; else if (q.i === 1) go(() => new Options(() => this)); else if (q.i === 2) { this.pause = null; this.prev = this.p; go(() => { this.build(this.arena ? null : this.check); return this; }); } else { this.pause = null; storeSave(); go(() => new MapScene()); } }
  }
  draw() {
    const wd = this.wd, p = this.p, { cx, cy } = wd.view();
    wd.drawBack(); aria(this.def.id, wd.t, cx, cy, false); this.fumo = null; if (this.chase) this.chase.draw(cx, cy);
    if (this.boss && this.boss.pass) this.boss.draw(cx, cy);
    for (const e of wd.ents) if (e.deco || e.k || e.trig) e.draw(this, cx, cy);
    wd.drawTiles();
    for (const e of wd.ents) if (!(e.deco || e.k || e.trig) && !e.gone) e.draw(this, cx, cy);
    if (this.boss && !this.boss.pass) this.boss.draw(cx, cy);
    if (this.vis) sprBody('virgilio/lanterna', this.vis.x - cx, this.vis.y - cy + 1, true);
    if (this.trans) this.drawTrans(cx, cy); else p.draw(cx, cy);
    drawShots(this, cx, cy); wd.drawParts(); aria(this.def.id, wd.t, cx, cy, true);
    if (wd.darkA > .1) { const V = p.who === 'virgilio', L = [[p.cx - cx, p.cy - cy, V ? 104 : 44]]; if (p.partner === 'virgilio' && p.trail[0]) L.push([p.trail[0].x - cx, p.trail[0].y - 20 - cy, 40]); for (const s of wd.shots) L.push([s.x + 5 - cx, s.y + 5 - cy, 14]); darkness(L, wd.darkA); }
    for (const q of this.pops) if (q.t < 60 || (q.t >> 2) & 1) text(q.s, clamp(q.x - cx - q.s.length * 4, 4, W - q.s.length * 8 - 4), q.y - cy, q.c, 'k');
    if (this.flash > 0) fade(this.flash / 10);
    this.hud();
    if (!this.talk && !this.trans && !p.dead && !this.win) {
      if (this.guida && this.guidaT > 2) drawGuida(this.guida, this.guidaT, this, p.y - cy < 92);
      else if (this.hintT > 3) { const l = wrap(this.hint, 34); panel(16, 22, W - 32, 12 + l.length * 10, 'B'); l.forEach((s, i) => textC(s, 28 + i * 10, 'e')); }
      else if (this.fac) this.fac.draw();
      if (!this.guida) drawFumo(this);
    }
    if (this.talk) this.talk.draw();
    if (this.faintMsg && p.dead > 60) { const l = wrap('«' + this.faintMsg + '»', 34); panel(16, 58, W - 32, 34 + l.length * 10, 'r'); l.forEach((s, i) => textC(s, 66 + i * 10, 'w')); textC('SVENIMENTO N. ' + save.faints, 72 + l.length * 10, 'y'); }
    if (this.win > 60) this.drawConto();
    if (this.pause) this.drawPause();
  }
  // Resoconto a fine livello.
  drawConto() {
    const t = this.win - 60, y = 40 + Math.max(0, 10 - t) * 8, R = [['PUNTI', String(this.score)], ['PAGINE', nPagine(this.def.id) + '/3'], ['TOPPA', save.patches[this.def.id] ? 'SÌ' : 'NO'], ['COLPI PRESI', this.hits ? String(this.hits) : 'NESSUNO!']];
    panel(60, y, 200, 92, 'y', 'n'); textC(this.arena || !this.def.arena ? 'LIVELLO SUPERATO!' : 'ARRIVA IL BOSS…', y + 9, 'y'); R.forEach(([a, b], i) => { if (t > 10 + i * 12) { text(a, 74, y + 26 + i * 13, 'l'); text(b, 246 - b.length * 8, y + 26 + i * 13, 'w'); } }); if (this.record && t > 62 && (t >> 4) & 1) textC('NUOVO RECORD!', y + 79, 'p');
  }
  hud() {
    const p = this.p, B = this.def.id; rect(0, 0, W, 17, 'k'); rect(0, 16, W, 1, B === 'paradiso' ? 'y' : B === 'selva' ? 'g' : 'r');
    // Chi guida, cuori, tacche di rima e terzine pronte.
    const e = p.dead ? (p.who === 'dante' ? 4 : p.who === 'bea' ? 7 : 5) : p.hurtT > 0 ? (p.who === 'dante' ? 7 : p.who === 'bea' ? 2 : 4) : p.angel > 0 ? 5 : p.hp === 1 && p.maxHp > 1 && (this.t >> 5) & 1 ? (p.who === 'dante' ? 5 : 3) : 0;
    rect(1, 0, 26, 24, 'k'); rect(2, 1, 24, 22, 'w'); rect(3, 2, 22, 20, p.who === 'bea' ? 'p' : p.who === 'dante' ? 'o' : 'c'); sprPart('ritratti/' + p.who + e, p.who === 'bea' ? 5 : 4, p.who === 'bea' ? 10 : 7, 22, 20, 3, 2);
    for (let i = 0; i < p.maxHp; i++) { const q = p.hp === 1 && i === 0 && (this.t >> 3) & 1; spr('cuore' + (i < p.hp ? 1 : 0), 30 + i * 9, 4 - (q ? 1 : 0)); }
    const x = 34 + p.maxHp * 9; for (let i = 0; i < 3; i++) { rect(x + i * 6, 4, 5, 8, 'l'); rect(x + i * 6 + 1, 5, 3, 6, i < p.rime % 3 ? 'y' : 'k'); }
    for (let i = 0; i < 3; i++) if (i < p.terz) spr('onda0', x + 21 + i * 11, 4 + ((this.t >> 3) % 6 === i ? -1 : 0)); else rect(x + 25 + i * 11, 7, 2, 2, 'd');
    if (this.obol) { rect(x + 56, 3, 9, 10, 'o'); rect(x + 57, 4, 7, 8, 'y'); }
    // Compagno di squadra.
    if (p.partner) { rect(156, 1, 18, 14, 'l'); rect(157, 2, 16, 12, 'n'); sprPart('ritratti/' + p.partner + 0, 8, 8, 16, 12, 157, 2); }
    // Pagine, fiorini, punti.
    const n = save.pages[B] || 0; for (let k = 0; k < 3; k++) { rect(180 + k * 8, 4, 7, 9, 'd'); rect(181 + k * 8, 5, 5, 7, n >> k & 1 ? 'e' : 'k'); }
    rect(208, 4, 7, 8, 'o'); rect(209, 5, 5, 6, 'y'); text(String(save.florins), 217, 4, 'w');
    const pt = String(this.score).padStart(6, '0'); text(pt, W - 50, 4, this.comboT > 60 && (this.t >> 2) & 1 ? 'y' : 'w');
    if (this.combo > 1 && this.comboT > 0) { rect(W - 50, 13, 48 * this.comboT / 110, 2, 'yorp'[Math.min(3, this.combo - 2)]); }
    if (this.boss) { const b = this.boss, X = 60 + b.name.length * 8 + 6, n = b.max * 6; rect(54, H - 18, X + n + 6 - 54, 15, 'k'); text(b.name, 60, H - 14, 'w'); rect(X - 1, H - 15, n + 1, 9, 'd'); for (let i = 0; i < b.max; i++) rect(X + i * 6, H - 14, 5, 7, i < b.hp ? 'r' : 'k'); }
  }
  // La trasformazione di Beatrice: buio, raggi, chitarra al cielo, fulmine.
  drawTrans(cx, cy) {
    const p = this.p, t = p.trans, X = p.cx - cx, Y = p.feet - cy, gx = X + p.face * 15, gy = Y - 46;
    fade(Math.min(.75, t / 24));
    if (t > 22) for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + t * .02, l = Math.min(150, (t - 22) * 4); for (let d = 18; d < l; d += 6) rect(gx + Math.cos(a) * d, gy + Math.sin(a) * d, 3, 3, i & 1 ? 'y' : t > 70 ? 'w' : 'o'); }
    if (t > 70 && t < 104) { if (t < 76 && t & 1) { g.fillStyle = '#fcfcfc'; g.fillRect(0, 0, W, H); } drawBolt(gx, gy - 6, t); drawBolt(gx + 3, gy - 6, t + 3); }
    if (t < 104) p.draw(cx, cy); else { const f = 'bea/vola' + ((t >> 3) & 1); sprBody(f, X, Y - Math.min(10, (t - 104) / 2), p.face < 0, t < 112 ? PAL.w : null); }
    if (t > 30 && t < 124) { const l = ['PER LE CORDE', 'DEL CIELO!']; const n = (t - 30) >> 1; l.forEach((s, i) => { const k = s.slice(0, Math.max(0, n - i * 12)); bigText(k, W / 2 - s.length * 8, 24 + i * 18, t > 70 && t & 2 ? 'w' : 'y'); }); }
  }
  drawPause() { fade(.5); panel(74, 44, 172, 92); textC('PAUSA', 54, 'y'); const o = ['RIPRENDI', 'OPZIONI', 'DAL GRAFFITO', 'VAI ALLA MAPPA']; if (this.arena) o[2] = 'RICOMINCIA'; o.forEach((s, i) => { text(s, 100, 70 + i * 14, i === this.pause.i ? 'w' : 'l'); if (i === this.pause.i) spr('cursore', 88, 70 + i * 14); }); }
}
export function startLevel(i) { const d = LEVELS[i]; return new Card(d, () => new Play(i)); }

// ---------- caricamento ----------
export const CREDITO = '© 2026 ADONIS4U (ADONIS GAGLIARDI)';
const TIPS = ['ACCORDO LA CHITARRA…', 'SVEGLIO VIRGILIO…', 'SCALDO L\'INFERNO…', 'SMARRISCO LA DIRITTA VIA…', 'LUCIDO L\'AUREOLA…', 'PAGO CARONTE…', 'PRONTI!'];
export class Loading {
  constructor() { this.cinema = true; this.t = 0; this.p = 0; app.ui = 'menu'; }
  tap() { return true; }
  step() {
    this.t++; if (this.p < 100) { if (this.t % 30 > 6) this.p = Math.min(100, this.p + .75); return; }
    this.w = (this.w || 0) + 1; if (hit.a || hit.b || hit.start || this.w > 240) { initAudio(); sfx('riff'); go(() => new Fumetto()); }
  }
  draw() {
    // L'immagine compare a strisce, come dalle vecchie cassette.
    const rows = Math.min(20, Math.floor(this.p / 2.6)); g.save(); g.beginPath(); for (let i = 0; i < rows; i++) g.rect(0, ((i * 7) % 20) * 8, W, 8); g.clip(); spr('sfondi/carica', 0, 0); g.restore(); rect(0, 158, W, 22, 'k');
    if (this.p < 100) {
      rect(39, 169, 242, 8, 'w'); rect(40, 170, 240, 6, 'k'); const w = Math.floor(this.p * 2.4 / 4) * 4;
      for (let x = 0; x < w; x += 4) rect(40 + x, 170, 3, 6, x > w - 12 ? 'y' : x > w - 28 ? 'o' : 'r');
      const f = 'bea/corsa' + ((this.t >> 2) & 3); if (w > 4) spr('icone/aureola', 34 + w, 153 + ((this.t >> 2) & 1)); textC(TIPS[Math.min(5, Math.floor(this.p / 17))], 159, 'y', 'k');
    } else if ((this.t >> 5) & 1) textC('PRONTI. TOCCA O PREMI!', 161, 'w', 'k');
    if (this.p >= 100) textC(CREDITO, 171, 'y', 'k');
  }
}

// ---------- introduzione a fumetti ----------
// Ogni vignetta: immagine, didascalia e battute [momento, tipo, testo, x, y, verso della coda, suono].
// Ultima vignetta: Beatrice arriva all'orlo del buco e si tuffa.
function orlo(t) {
  sprBody('nemici/cherubo' + (t > 130 ? (t >> 3) & 1 : 0), 40, 118 + Math.round(Math.sin(t * .08) * 3), true);
  let x = 168, y = 150, f = 'bea/fermo0', fl = false;
  if (t < 70) { x = -20 + (t - 10) * 3.14; f = 'bea/corsa' + ((t >> 3) & 3); } else if (t < 130) f = (t >> 4) & 1 ? 'bea/fermo1' : 'bea/fermo0'; else if (t < 200) fl = true; else if (t < 246) f = 'bea/vittoria';
  else { const k = (t - 246) / 34; x = 168 + 66 * k; y = 150 - 230 * k * (1 - k) + 22 * k; f = k < .35 ? 'bea/salto' : 'bea/gira'; if (k > .96) { if (t < 300) for (let i = 0; i < 8; i++) rect(234 + Math.cos(i) * (t - 278) * 2, 140 - (t - 278) * (1 + (i % 3)), 2, 2, i & 1 ? 'y' : 'o'); return; } }
  sprBody(f, x, y, fl);
}
const PANELS = [
  { img: 'fumetto1', cap: 'FIRENZE, TANTO TEMPO FA…', dur: 330, say: [[24, 'parla', 'BLA BLA BLA ♥', 22, 28, 'd', 'bla'], [84, 'parla', 'BLA BLA… E BLA!', 14, 28, 'd', 'bla'], [140, 'grida', 'BLAAA! ♥♥♥', 26, 26, 'd', 'bla'], [196, 'boato', 'DRAAANG!', 96, 60, '', 'riff'], [250, 'pensa', 'UFFA…', 150, 44, 'r', 'bla2']] },
  { img: 'fumetto2', cap: 'POI, IN PARADISO…', dur: 330, say: [[20, 'parla', 'PLIN', 6, 36, 'd', 'plin'], [40, 'parla', 'PLIN', 250, 36, 'g', 'plin'], [76, 'grida', 'GRRR! #@&%!', 26, 26, 'g', 'bla2'], [136, 'grida', 'GNNNN! #%@!', 150, 26, 'g', 'bla'], [200, 'boato', 'STRAP!', 112, 60, '', 'botta'], [256, 'parla', 'PLIN', 6, 36, 'd', 'plin']] },
  { img: 'fumetto3', cap: 'MA UNA NOTTE DI TEMPESTA…', dur: 320, bolt: 60, bea: true, say: [[60, 'boato', 'KRAKOOOM!', 12, 30, '', 'tuono'], [140, 'parla', 'OOOOH…', 34, 86, 'g', 'bla'], [210, 'grida', 'È MIA!', 38, 84, 'g', 'eroe']] },
  { img: 'fumetto4', cap: 'INTANTO, MOLTO PIÙ IN BASSO…', dur: 330, say: [[24, 'parla', 'YAAAWN…', 52, 58, 'd', 'bla2'], [90, 'parla', 'HMM. HMMMM!', 92, 26, 'g', 'bla2'], [160, 'parla', 'SOB! SIGH!', 220, 88, 's', 'bla'], [230, 'grida', 'UN\'AUREOLA!', 88, 26, 'g', 'ruggito']] },
  { img: 'fumetto5', cap: 'E IL POETA?', dur: 330, say: [[24, 'pensa', 'AMORE… CUORE…', 40, 24, 'd', 'bla'], [96, 'pensa', 'DOLORE… TORTORE?', 34, 24, 'd', 'bla'], [170, 'grida', 'BLEAH!', 70, 24, 'd', 'bla2'], [230, 'boato', 'STUMP!', 180, 60, '', 'tonfo']] },
  { img: 'fumetto6', cap: 'E QUALCUNO FECE UNA SCIOCCHEZZA…', dur: 350, act: orlo, say: [[70, 'pensa', 'MMM…', 126, 80, 'g', 'bla'], [120, 'grida', 'EHI! PSST!', 20, 62, 'd', 'bla2'], [185, 'parla', 'CIAO CIAO!', 110, 82, 'g', 'bla'], [240, 'boato', 'YUHUUUU!', 90, 56, '', 'doppio']] },
];
function balloon(kind, s, x, y, tail, k, t) {
  const w = s.length * 8 + 14, h = 18; x = clamp(x, 4, W - w - 4); const grow = Math.min(1, k / 6);
  if (kind === 'boato') { const j = k < 20 ? ((k >> 1) & 1 ? 2 : -2) : 0; bigText(s, clamp(x, 2, W - s.length * 16 - 4) + j, y + j, (t >> 2) & 1 ? 'y' : 'r', 'k'); return; }
  const cx = x + w / 2, W2 = Math.floor(w * grow / 2) * 2, X = Math.round(cx - W2 / 2);
  if (kind === 'grida') { for (let i = 0; i < W2; i += 8) { rect(X + i, y - 4, 8, 4, 'k'); rect(X + i + 2, y - 3, 4, 4, 'w'); rect(X + i, y + h, 8, 4, 'k'); rect(X + i + 2, y + h - 1, 4, 4, 'w'); } rect(X - 4, y + 4, 4, 8, 'k'); rect(X + W2, y + 4, 4, 8, 'k'); rect(X - 3, y + 5, 4, 6, 'w'); rect(X + W2 - 1, y + 5, 4, 6, 'w'); }
  rect(X + 2, y - 1, W2 - 4, h + 2, 'k'); rect(X, y + 1, W2, h - 2, 'k'); rect(X + 1, y + 1, W2 - 2, h - 2, 'w'); rect(X + 3, y, W2 - 6, h, 'w');
  if (grow < 1) return;
  if (kind === 'pensa' && tail === 'r') { rect(x + w + 3, y + 4, 8, 6, 'k'); rect(x + w + 4, y + 5, 6, 4, 'w'); rect(x + w + 14, y - 1, 5, 4, 'k'); rect(x + w + 15, y, 3, 2, 'w'); }
  else if (kind === 'pensa') { const a = tail === 'g' ? 1 : -1; rect(cx + a * 8 - 4, y + h + 2, 8, 6, 'k'); rect(cx + a * 8 - 3, y + h + 3, 6, 4, 'w'); rect(cx + a * 14 - 2, y + h + 10, 5, 4, 'k'); rect(cx + a * 14 - 1, y + h + 11, 3, 2, 'w'); }
  else if (tail === 's') for (let i = 0; i < 9; i++) { rect(x - 9 + i, y + 9 - (i >> 1), 2, 2 + i, 'k'); if (i > 1) rect(x - 8 + i, y + 10 - (i >> 1), 2, i, 'w'); }
  else { const a = tail === 'g' ? 1 : -1, b = cx + a * 6; for (let i = 0; i < 9; i++) { rect(b + a * i * .5 - (9 - i) / 2 - 1, y + h - 1 + i, 11 - i, 1, 'k'); if (i < 8) rect(b + a * i * .5 - (9 - i) / 2, y + h - 1 + i, 9 - i, 1, 'w'); } }
  text(s.slice(0, Math.floor((k - 6) / 2)), x + 7, y + 5, kind === 'grida' ? 'r' : 'k');
}
export class Fumetto {
  constructor() { this.cinema = true; this.i = 0; this.t = 0; app.ui = 'menu'; play('fumetto'); this.shake = 0; }
  tap(x, y) { if (y > 162 && x > 220) { this.end(); return false; } return true; }
  end() { if (!this.done) { this.done = true; go(() => new Title()); } }
  step() {
    if (this.done) return; const P = PANELS[this.i]; this.t++; if (this.shake) this.shake--;
    for (const s of P.say) if (this.t === s[0] + 14) { sfx(s[6]); if (s[1] === 'boato') this.shake = 18; }
    if (hit.start) { this.end(); return; }
    if ((hit.a || hit.b) && this.t > 16) { const nx = P.say.find(s => s[0] + 14 > this.t + 2); if (nx && this.t < P.dur - 60) this.t = nx[0] + 13; else this.next(); return; }
    if (this.t > P.dur) this.next();
  }
  next() { this.i++; this.t = 0; if (this.i >= PANELS.length) { this.i--; this.t = PANELS[this.i].dur; this.end(); } }
  draw() {
    const P = PANELS[this.i], t = this.t, j = this.shake ? ((this.shake >> 1) & 1 ? 2 : -2) : 0;
    // La vignetta entra di lato, come girando pagina, sopra quella di prima.
    const inX = t < 14 ? Math.round((14 - t) * (14 - t) * 1.64) * (this.i & 1 ? -1 : 1) : 0;
    if (inX && this.i) { spr('sfondi/' + PANELS[this.i - 1].img, 0, 0); }
    g.save(); g.translate(inX + (inX ? 0 : 0), j); rect(-6, -6, W + 12, H + 12, 'w'); spr('sfondi/' + P.img, 0, 0);
    if (P.act) P.act(t);
    if (P.bea) { sprBody('bea/' + (t > 224 ? 'vittoria' : 'colpito'), 62, 150, false); if (t > P.bolt + 14 && t < P.bolt + 40 && t & 2) { g.fillStyle = 'rgba(252,252,252,.75)'; g.fillRect(0, 0, W, H); } }
    rect(0, 0, W, 3, 'w'); rect(0, H - 3, W, 3, 'w'); rect(0, 0, 3, H, 'w'); rect(W - 3, 0, 3, H, 'w');
    if (t > 14) { const n = Math.min(P.cap.length, (t - 14) * .8); const w = P.cap.length * 8 + 10; rect(6, 6, w, 14, 'k'); rect(7, 7, w - 2, 12, 'y'); text(P.cap.slice(0, n), 11, 9, 'k'); }
    let last = null; for (const s of P.say) if (t > s[0] + 14) last = s; if (last) { const k = t - last[0] - 14; balloon(last[1], last[2], last[3], last[4], last[5], k, t); }
    g.restore();
    if (t < 240 || (t >> 5) & 1) { const w = tastoW('start'); rect(W - 52 - w, H - 17, 48 + w, 14, 'k'); text('SALTA', W - 48 - w, H - 13, 'w'); tasto('start', W - 5 - w, H - 15); }
  }
}

// ---------- titolo ----------
export class Title {
  constructor() { this.t = 0; this.i = 0; this.menu = false; app.ui = 'menu'; play('titolo'); this.stars = Array.from({ length: 40 }, () => [rnd(W), rnd(110), rnd(3) | 0]); }
  tap(x, y) { if (this.menu) { const k = Math.floor((y - 85) / 12); if (x > 92 && x < 228 && k >= 0 && k < this.opts().length) this.i = k; else return false; } return true; }
  opts() { const o = save.level > 0 ? ['CONTINUA', this.sure ? 'DAVVERO?' : 'NUOVA PARTITA'] : ['GIOCA']; o.push('TROFEI', 'GALLERIA', 'OPZIONI'); if (app.nube) o.push('SALVATAGGIO'); if (app.esci) o.push('ESCI'); return o; }
  step() {
    this.t++; if (!this.menu && this.t > 1300) { this.t = 0; go(() => app.sigla ? app.sigla() : new Fumetto()); return; }
    if (!this.menu) { if (hit.a || hit.start || hit.b) { initAudio(); this.menu = true; sfx('riff'); } return; }
    if (hit.down || hit.right || hit.up || hit.left) this.sure = false; const o = this.opts(); if (hit.down || hit.right) { this.i = (this.i + 1) % o.length; sfx('menu'); } if (hit.up || hit.left) { this.i = (this.i + o.length - 1) % o.length; sfx('menu'); }
    if (hit.a || hit.start) { sfx('ok'); const s = o[this.i];
      if (s === 'CONTINUA') go(() => new MapScene()); else if (s === 'GALLERIA') go(() => new Gallery()); else if (s === 'OPZIONI') go(() => new Options()); else if (s === 'TROFEI') go(() => new Trofei()); else if (s === 'SALVATAGGIO') go(() => app.nube()); else if (s === 'ESCI') app.esci(); else if (s === 'NUOVA PARTITA') this.sure = true;
      else { save.level = 0; save.faints = 0; save.florins = 0; save.pages = {}; save.patches = {}; save.score = {}; storeSave(); go(() => cutIntro(() => startLevel(0))); } }
  }
  draw() {
    for (const [x, y, c] of this.stars) if ((this.t + x * 7) % 90 > 12) rect(x, y, 1, 1, ['w', 'c', 'y'][c]);
    // La voragine: anelli di pietra che scendono, con fiamme.
    for (let r = 0; r < 6; r++) { const w = 150 - r * 22, y = 92 + r * 11; for (let a = 0; a < 6.28; a += .06) { const X = 160 + Math.cos(a) * w, Y = y + Math.sin(a) * w * .16; rect(X, Y, 5, 4, Math.sin(a) > 0 ? 'l' : 'd'); rect(X, Y + 3, 5, 1, 'k'); } if (r < 5) for (const s of [-1, 1]) { const X = 160 + s * w * .86, Y = y - 4, f = ((this.t >> 3) + r) & 1; rect(X - 2, Y - 6 - f, 5, 8 + f, 'r'); rect(X - 1, Y - 4 - f, 3, 6 + f, 'o'); rect(X, Y - 2, 1, 4, 'y'); } }
    const L = [['DANTE', 80, 8], ['COMEDY', 64, 30], ['WORLD', 80, 52]]; const b = this.t < 60 ? Math.round(Math.max(0, 40 - this.t) * -2.5) : 0;
    for (const [s, x, y] of L) big(s, x, y + b);
    sprFeet('dante/svenuto', 66, 166); sprBody('bea/' + (this.t % 260 > 200 ? 'scuote' + ((this.t >> 3) & 1) : 'elettrica'), 160, 156 + ((this.t >> 4) & 1), false); sprBody('virgilio/' + (this.t % 300 > 240 ? 'vergogna' : 'fermo0'), 248, 166, true);
    if ((this.t & 31) === 0 && this.t > 60) this.n = { x: 176, y: 118, t: 0 }; if (this.n) { this.n.t++; spr('nota', this.n.x + this.n.t * .5, this.n.y - this.n.t * .7); }
    rect(0, 170, W, 10, 'k'); textC(CREDITO, 171, 'l'); text('V' + VERSIONE, 4, 4, 'd');
    if (!this.menu) { if ((this.t >> 5) & 1) textC('PREMI PER INIZIARE', 100, 'w', 'k'); }
    else { const o = this.opts(); panel(92, 82, 136, 12 + o.length * 12, 'y'); o.forEach((s, i) => { text(s, 114, 89 + i * 12, i === this.i ? 'w' : 'l'); if (i === this.i) spr('cursore', 102, 89 + i * 12); }); }
  }
}
// Scritta doppia con bordo, per le grida.
export function bigText(s, x, y, c = 'y', b = 'k') {
  if (!s) return; const key = s + c + b; let im = bigText.c[key];
  if (!im) {
    im = document.createElement('canvas'); im.width = s.length * 16 + 6; im.height = 22; const z = im.getContext('2d'); z.imageSmoothingEnabled = false;
    const put = (col, ox, oy) => { const fc = fontCanvas(PAL[col]); for (let i = 0; i < s.length; i++) { const k = FONT_ORDER.indexOf(s[i]); if (k > 0) z.drawImage(fc, (k % 16) * 8, (k >> 4) * 8, 8, 8, i * 16 + ox, oy, 16, 16); } };
    for (const [ox, oy] of [[0, 2], [4, 2], [2, 0], [2, 4], [0, 0], [4, 4], [0, 4], [4, 0], [2, 6], [4, 6]]) put(b, ox, oy);
    put(c, 2, 2); bigText.c[key] = im;
  }
  g.drawImage(im, Math.round(x), Math.round(y));
}
bigText.c = {};
// Lettere giganti 4x, ricavate dal font 8x8 con bordo e spessore.
const bigC = {};
export function big(s, x, y) { g.drawImage(bigCanvas(s), Math.round(x), Math.round(y)); }
export function bigCanvas(s) {
  if (!bigC[s]) { const c = document.createElement('canvas'); c.width = s.length * 27 + 6; c.height = 30; const q = c.getContext('2d'), t = document.createElement('canvas'); t.width = s.length * 8; t.height = 8; const z = t.getContext('2d'); const f = FRAMES.font; const O = " !\"'(),-./0123456789:;?ABCDEFGHIJKLMNOPQRSTUVWXYZ"; q.imageSmoothingEnabled = false;
    const im = document.createElement('canvas'); im.width = f[2]; im.height = f[3]; im.getContext('2d').drawImage(atlasRef(), f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]);
    for (let i = 0; i < s.length; i++) { const k = O.indexOf(s[i]); z.drawImage(im, (k % 16) * 8, (k >> 4) * 8, 8, 8, i * 8, 0, 8, 8); }
    const d = z.getImageData(0, 0, t.width, 8).data; const px = (col, ox, oy, g2) => { q.fillStyle = col; for (let j = 0; j < 8; j++) for (let i = 0; i < t.width; i++) if (d[(j * t.width + i) * 4 + 3]) q.fillRect(((i >> 3) * 27) + (i & 7) * 3 + ox + 2 - (g2 || 0), j * 3 + oy + 2 - (g2 || 0), 3 + 2 * (g2 || 0), 3 + 2 * (g2 || 0)); };
    px(PAL.k, 0, 3, 2); px(PAL.k, 0, 0, 2); px(PAL.r, 0, 3); px(PAL.y, 0, 0); q.globalCompositeOperation = 'source-atop'; bigC[s] = c; }
  return bigC[s];
}
import { atlas } from './core.js';
function atlasRef() { return atlas; }

// ---------- mappa ----------
const STOP = [[158, 20], [160, 34], [166, 52], [160, 68], [150, 82], [168, 98], [156, 115], [160, 131], [164, 150], [160, 168]];
export class MapScene {
  constructor() { this.t = 0; this.i = Math.min(save.level, LEVELS.length - 1); app.ui = 'menu'; play('mappa'); }
  swap() { if (save.level < 3) return; save.hero = save.hero === 'bea' ? 'dante' : 'bea'; storeSave(); sfx('ok'); }
  tap(x, y) { if (x < 130 && y < 18) { this.swap(); return false; } if (x > 200 && y < 16) { go(() => new Shop()); return false; } if (x < 116 && y > 138) return true; let b = 0; STOP.forEach((s, k) => { if (Math.abs(s[1] - y) < Math.abs(STOP[b][1] - y)) b = k; }); if (b === this.i) return true; this.i = b; sfx('menu'); return false; }
  step() {
    this.t++; if (hit.down || hit.right) { if (this.i < 9) { this.i++; sfx('menu'); } } if (hit.up || hit.left) { if (this.i > 0) { this.i--; sfx('menu'); } }
    if (hit.start) { go(() => new Title()); return; } if (hit.c) this.swap();
    if (hit.b) { sfx('ok'); go(() => new Shop()); return; }
    if (hit.a) { if (this.i < LEVELS.length && this.i <= save.level) { sfx('ok'); const i = this.i; go(() => i === 0 ? cutIntro(() => startLevel(0)) : startLevel(i)); } else sfx('no'); }
  }
  draw() {
    spr('sfondi/mappa', 0, 0); const [x, y] = STOP[this.i];
    STOP.forEach(([a, b], k) => { if (k <= save.level && k < LEVELS.length) { rect(a - 2, b - 2, 5, 5, 'k'); rect(a - 1, b - 1, 3, 3, k < save.level ? 'g' : 'y'); } });
    if ((this.t >> 3) & 1) { rect(x - 5, y - 5, 11, 11, 'k'); rect(x - 4, y - 4, 9, 9, 'w'); rect(x - 3, y - 3, 7, 7, 'r'); }
    const open = this.i < LEVELS.length && this.i <= save.level, d = PLAN[this.i], id = this.i < LEVELS.length ? LEVELS[this.i].id : '';
    panel(4, 140, 112, 36, open ? 'y' : 'd'); text(String(this.i), 12, 147, 'y'); wrap(d[0], 11).forEach((s, k) => text(s, 24, 147 + k * 9, open ? 'w' : 'l')); if (d[0].length < 12 && open) { const k = tasto('a', 12, 158); text('GIOCA', 14 + k, 160, 'c'); if (save.score[id]) text(String(save.score[id]), 24, 160 - 11, 'y'); } if (d[0].length < 12 && !open) text(open ? '' : this.i < LEVELS.length ? 'CHIUSO' : 'IN ARRIVO', 24, 160, open ? 'c' : 'd');
    if (id) { const n = save.pages[id] || 0; for (let k = 0; k < 3; k++) { rect(228 + k * 12, 146, 9, 11, 'k'); rect(229 + k * 12, 147, 7, 9, n >> k & 1 ? 'e' : 'd'); } if (save.patches[id]) spr('icone/toppa', 268, 143); text('PAGINE', 228, 162, 'l', 'k'); }
    { const w = tastoW('b'); rect(W - 64 - w, 1, 63 + w, 13, 'k'); tasto('b', W - 62 - w, 2); text('BOTTEGA', W - 58, 4, 'w'); } if (save.level >= 3) { const w = save.hero === 'bea' ? 'bea' : 'dante'; { rect(2, 1, tastoW('c') + 70, 13, 'k'); const k = tasto('c', 3, 2); text(w === 'bea' ? 'BEATRICE' : 'DANTE', 5 + k, 4, 'y'); } if (this.i > 0 && open) sprBody(w + '/corsa' + ((this.t >> 3) & 3), 24, 60, false); }
  }
}
// ---------- bottega ----------
export const SKINS = [
  { id: 'base', n: 'ABITI DI SERIE', c: 0, w: 'dante', map: [] },
  { id: 'nero', n: 'VESTE BORCHIATA', c: 25, w: 'dante', map: [['#d82800', '#3c3c50']] },
  { id: 'neon', n: 'ALLORO AL NEON', c: 40, w: 'dante', map: [['#00a800', '#f878c8'], ['#005800', '#a80070']] },
  { id: 'oro', n: 'TOGA D\'ORO', c: 30, w: 'virgilio', map: [['#fcfcfc', '#f8d838']] },
  { id: 'rosa', n: 'TINTA ROSA', c: 40, w: 'bea', map: [['#f8d838', '#f878c8']] },
  { id: 'verde', n: 'TINTA ACQUA', c: 40, w: 'bea', map: [['#f8d838', '#a4e4fc']] },
  { id: 'leggenda', n: 'DANTE D\'ORO', c: 0, w: 'dante', lock: 'edizione', come: 'TROVA TUTTE LE 9 PAGINE PERDUTE.', map: [['#d82800', '#f8d838'], ['#881400', '#e48418']] },
  { id: 'rockstar', n: 'ROCKSTAR ROSSA', c: 0, w: 'bea', lock: 'toppe', come: 'TROVA TUTTE E TRE LE TOPPE PUNK.', map: [['#3c3c50', '#d82800'], ['#fcfcfc', '#181868']] },
];
export class Shop {
  constructor() { this.t = 0; this.i = 0; save.own = save.own || {}; save.wear = save.wear || {}; play('dolce'); app.ui = 'menu'; this.msg = 'MERCE USATA POCHISSIMO. DA GENTE MOLTO MORTA.'; }
  tap(x, y) { const k = Math.floor((y - 17) / 11); if (x > 146 && k >= 0 && k < SKINS.length) { if (this.i === k) return true; this.i = k; sfx('menu'); return false; } if (y > 154 && x > 200) go(() => new MapScene()); return false; }
  step() {
    this.t++; if (hit.b || hit.start) { sfx('menu'); go(() => new MapScene()); return; }
    if (hit.down || hit.right) { this.i = (this.i + 1) % SKINS.length; sfx('menu'); } if (hit.up || hit.left) { this.i = (this.i + SKINS.length - 1) % SKINS.length; sfx('menu'); }
    if (hit.a) { const s = SKINS[this.i]; if (s.lock && !sbloccato(s.lock)) { this.msg = 'NON È IN VENDITA. ' + s.come; sfx('no'); } else if (s.id === 'base') { save.wear = {}; this.msg = 'TORNATO NORMALE. CHE NOIA.'; sfx('ok'); } else if (save.own[s.id]) { save.wear[s.w] = save.wear[s.w] === s.id ? null : s.id; this.msg = save.wear[s.w] ? 'TI STA A PENNELLO. CIOÈ A PIXEL.' : 'TOLTO. NIENTE RIMBORSO.'; sfx('ok'); } else if (save.florins >= s.c) { save.florins -= s.c; save.own[s.id] = 1; save.wear[s.w] = s.id; this.msg = 'VENDUTO! LO SCONTRINO NON LO FACCIO.'; sfx('fiorino'); } else { this.msg = 'MANCANO I FIORINI. IO NON FACCIO CREDITO AI VIVI.'; sfx('no'); } storeSave(); applySkins(); }
  }
  draw() {
    spr('sfondi/acheronte', 0, 0); for (let x = 0; x < W; x += 32) { sprPart('acheronte_top', 0, 0, 32, 16, x, 120); sprPart('acheronte_fill', 0, 0, 32, 32, x, 136); sprPart('acheronte_fill', 0, 0, 32, 32, x, 168); }
    sprFeet('scena/bottega', 52, 121); spr('boss/caronte0', 78, 76); const s = SKINS[this.i]; const w = s.id === 'base' ? 'dante' : s.w; sprBody(w + '/' + (w === 'virgilio' ? 'corsa' + ((this.t >> 4) & 1) : 'corsa' + ((this.t >> 3) & 3)), 24, 158, false);
    panel(146, 12, 168, 100, 'y'); SKINS.forEach((q, i) => { const no = q.lock && !sbloccato(q.lock), own = !no && (q.c === 0 || save.own[q.id]), on = save.wear[q.w] === q.id; text(no ? '???' : q.n.slice(0, 15), 162, 20 + i * 11, i === this.i ? 'w' : own ? 'c' : 'l'); if (no) text('-', 290, 20 + i * 11, 'r'); else if (!own) text(String(q.c), 290, 20 + i * 11, 'y'); else if (on) text('*', 290, 20 + i * 11, 'g'); if (i === this.i) spr('cursore', 151, 20 + i * 11); });
    panel(50, 128, 264, 46); wrap(this.msg, 30).forEach((l, i) => text(l, 60, 136 + i * 10, 'w')); text('FIORINI: ' + save.florins, 60, 160, 'y'); { const w = tastoW('b'); text('ESCI', 306 - 32, 160, 'l'); tasto('b', 306 - 36 - w, 158); }
  }
}
// Gli abiti cambiano i colori direttamente nel foglio degli sprite, come un cambio di tavolozza.
let pristine = null;
export function applySkins() {
  const a = atlas; if (!pristine) { pristine = document.createElement('canvas'); pristine.width = a.width; pristine.height = a.height; pristine.getContext('2d').drawImage(a, 0, 0); }
  const c = document.createElement('canvas'); c.width = pristine.width; c.height = pristine.height; const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(pristine, 0, 0);
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  let any = false; for (const s of SKINS) { if (!s.map.length || !(save.wear && save.wear[s.w] === s.id)) continue; any = true;
    for (const k in FRAMES) { if (!k.startsWith(s.w + '/') && !k.startsWith('ritratti/' + s.w)) continue; const f = FRAMES[k], d = q.getImageData(f[0], f[1], f[2], f[3]); for (let i = 0; i < d.data.length; i += 4) for (const [from, to] of s.map) { const A = hex(from), B = hex(to); if (d.data[i] === A[0] && d.data[i + 1] === A[1] && d.data[i + 2] === A[2] && d.data[i + 3]) { [d.data[i], d.data[i + 1], d.data[i + 2]] = B; break; } } q.putImageData(d, f[0], f[1]); } }
  if (any || applySkins.on) { applySkins.on = any; const src = c.toDataURL(); return new Promise(r => { a.onload = () => r(); a.src = src; }); }
}
// ---------- opzioni ----------
const BASE = { mus: 4, fx: 4, mute: false, fill: false, frame: true, scan: false, still: false, vib: true, easy: false };
export function applyOpz() { setVol(save.mus, save.fx); setMute(save.mute); if (app.fit) app.fit(); }
export class Options {
  constructor(back) { this.i = 0; this.t = 0; this.back = back || (() => new Title()); this.make(); }
  make() {
    const sn = (n, k, inv) => ({ n, v: () => (save[k] ? !inv : inv) ? 'SÌ' : 'NO', f: () => { save[k] = !save[k]; } }), vol = (n, k) => ({ n, vol: k, f: (d = 1) => { save[k] = d > 0 && save[k] >= 5 ? (this.giro ? 0 : 5) : clamp(save[k] + d, 0, 5); } });
    this.r = [vol('MUSICA', 'mus'), vol('EFFETTI', 'fx'), sn('SENZA AUDIO', 'mute')];
    if (app.full) this.r.push({ n: 'SCHERMO INTERO', v: () => app.isFull() ? 'SÌ' : 'NO', f: () => app.full() });
    this.r.push({ n: 'IMMAGINE', v: () => save.fill ? 'ALLARGATA' : 'INTERA', f: () => { save.fill = !save.fill; } }, sn('CORNICE DA SALA GIOCHI', 'frame'), sn('LINEE DA TV', 'scan'), sn('SCOSSE DELLO SCHERMO', 'still', true), sn('VIBRAZIONE', 'vib'), sn('MODALITÀ FACILE', 'easy'),
      { n: 'COMANDI', f: () => { this.tasti = true; } }, { n: 'TORNA AL PREDEFINITO', f: () => { Object.assign(save, BASE); this.ok = 90; } }, { n: 'INDIETRO', f: () => go(this.back) });
  }
  tap(x, y) { if (this.tasti) { this.tasti = false; sfx('menu'); return false; } const k = Math.floor((y - 19) / 12); if (k >= 0 && k < this.r.length) { if (this.i !== k) { this.i = k; sfx('menu'); } this.giro = true; return true; } return false; }
  step() {
    this.t++; if (this.ok > 0) this.ok--; if (this.tasti) { if (hit.a || hit.b || hit.start) { this.tasti = false; sfx('menu'); } return; }
    const n = this.r.length, q = this.r[this.i]; if (hit.down) { this.i = (this.i + 1) % n; sfx('menu'); } if (hit.up) { this.i = (this.i + n - 1) % n; sfx('menu'); }
    if (hit.a || ((hit.left || hit.right) && (q.vol || q.v))) { q.f(hit.left ? -1 : 1); applyOpz(); storeSave(); sfx('ok'); } this.giro = false; if (hit.b || hit.start) { sfx('menu'); go(this.back); }
  }
  draw() {
    rect(0, 0, W, H, 'n'); for (let i = 0; i < 60; i++) rect((i * 53 + (this.t >> 2)) % W, (i * 37) % H, 1, 1, 'u');
    if (this.tasti) { panel(6, 4, W - 12, H - 8, 'y'); textC('COMANDI', 12, 'y'); [['sx', 'dx', 'CAMMINA'], ['su', '', 'GUARDA IN ALTO'], ['giu', '', 'ABBASSATI. CON {sx} {dx} STRISCI'], ['a', '', 'SALTA'], ['b', '', 'ATTACCA'], ['c', '', 'CAMBIA DANTE E VIRGILIO'], ['d', '', 'POTERE (TIENI PREMUTO)'], ['start', '', 'PAUSA']].reduce((y, [a, b, s]) => { let x = 16; x += tasto(a, x, y - 2); if (b) x += tasto(b, x + 1, y - 2); x = 84; return y + Math.max(17, ricco(s, x, y, 222) + 7); }, 28); return; }
    textC('OPZIONI', 6, 'y'); this.r.forEach((q, i) => { const y = 21 + i * 12, c = i === this.i ? 'w' : 'l'; text(q.n, 26, y, c); if (i === this.i) spr('cursore', 14, y); if (q.vol) for (let k = 0; k < 5; k++) { rect(224 + k * 14, y, 12, 8, 'k'); rect(225 + k * 14, y + 1, 10, 6, k < save[q.vol] ? (i === this.i ? 'y' : 'o') : 'd'); } else if (q.v) text(q.v(), 224, y, i === this.i ? 'y' : 'c'); });
    if (this.ok > 0) text('FATTO', 224, 21 + 11 * 12, 'g');
  }
}
// ---------- trofei ----------
class Trofei {
  constructor() { this.t = 0; this.i = 0; play('dolce'); }
  tap(x, y) { if (y > 154 || y < 18) { go(() => new Title()); return false; } const k = Math.floor((x - 5) / 31) + Math.floor((y - 24) / 34) * 10; if (k >= 0 && k < TROFEI.length) { this.i = k; sfx('menu'); } return false; }
  step() { this.t++; const n = TROFEI.length, d = (hit.right ? 1 : 0) - (hit.left ? 1 : 0) + (hit.down ? 10 : 0) - (hit.up ? 10 : 0); if (d) { this.i = (this.i + d + n) % n; sfx('menu'); } if (hit.b || hit.start || hit.a) { sfx('menu'); go(() => new Title()); } }
  draw() {
    rect(0, 0, W, H, 'n'); const c = TROFEI.filter(q => save.trofei[q[0]]).length; text('TROFEI ' + c + '/' + TROFEI.length, 8, 5, 'y'); { const w = tastoW('b'); tasto('b', W - 38 - w, 2); text('ESCI', W - 34, 5, 'l'); }
    TROFEI.forEach((q, i) => { const x = 6 + (i % 10) * 31, y = 26 + Math.floor(i / 10) * 34, ok = save.trofei[q[0]], sel = i === this.i; rect(x, y, 30, 30, sel ? 'w' : 'k'); rect(x + 1, y + 1, 28, 28, sel ? 'y' : ok ? 'o' : 'd'); rect(x + 3, y + 3, 24, 24, ok ? 'e' : 'k'); spr(q[3], x + 7, y + 7, false, ok ? null : PAL.d); });
    const q = TROFEI[this.i], ok = save.trofei[q[0]]; panel(8, 100, W - 16, 50, ok ? 'y' : 'l'); textC(ok ? q[1] : '? ? ?', 110, ok ? 'y' : 'l'); textC(q[2], 124, 'w'); textC(ok ? 'CONQUISTATO' : 'DA CONQUISTARE', 137, ok ? 'g' : 'l'); const s = save.stat; textC('NEMICI ' + (s.nemici || 0) + '  LIBRI ' + (s.libri || 0) + '  CAMBI ' + (s.cambi || 0), 160, 'l');
  }
}
// ---------- galleria: tutti gli sprite, anche dei livelli futuri ----------
const GAL = [['EROI', ['dante/', 'bea/', 'virgilio/']], ['BOSS', ['boss/']], ['NEMICI', ['nemici/', 'cattivo']], ['COMPARSE', ['comparse/']], ['OGGETTI', ['icone/']], ['SCENE', ['scena/']], ['RITRATTI', ['ritratti/']], ['CERCHI', []]];
const BIO = [['paradiso', 'paradiso'], ['selva', 'selva'], ['acheronte', 'acheronte'], ['limbo', 'limbo'], ['lussuria', 'lussuria'], ['gola', 'gola'], ['avarizia', 'avarizia'], ['dite', 'dite'], ['malebolge', 'malebolge'], ['cocito', 'ghiaccio']];
export class Gallery {
  tap(x, y) { if (y < 18 && x > 200) go(() => new Title()); return y >= 18; }
  constructor() { this.c = 0; this.p = 0; this.t = 0; this.make(); play('dolce'); }
  make() { const [n, pre] = GAL[this.c]; let L = [];
    if (!pre.length) { this.pages = BIO.map(b => ({ bio: b })); return; }
    const k = Object.keys(FRAMES).filter(f => pre.some(x => f.startsWith(x))).sort(); const seen = {};
    for (const f of k) { const m = /^(.*?)(\d)$/.exec(f); const key = m ? m[1] : f; if (seen[key]) seen[key].push(f); else { seen[key] = [f]; L.push(seen[key]); } }
    const pages = []; let pg = [], x = 8, y = 0, h = 0; for (const s of L) { const w = Math.max(...s.map(f => FRAMES[f][2])), hh = Math.max(...s.map(f => FRAMES[f][3])); if (x + w > W - 6) { x = 8; y += h + 4; h = 0; } if (y + hh > 138) { pages.push(pg); pg = []; x = 8; y = 0; h = 0; } pg.push({ s, x, y, w, h: hh }); x += w + 8; h = Math.max(h, hh); } pages.push(pg); this.pages = pages; }
  step() { this.t++; if (hit.start || hit.b) { go(() => new Title()); return; } if (hit.right || hit.a || hit.down) { this.p++; sfx('menu'); if (this.p >= this.pages.length) { this.p = 0; this.c = (this.c + 1) % GAL.length; this.make(); } } if (hit.left || hit.up) { this.p--; sfx('menu'); if (this.p < 0) { this.c = (this.c + GAL.length - 1) % GAL.length; this.make(); this.p = this.pages.length - 1; } } }
  draw() { const pg = this.pages[this.p];
    if (pg.bio) { const [b, bg] = pg.bio; spr('sfondi/' + bg, 0, 0); for (let x = 0; x < W; x += 32) { sprPart(b + '_top', 0, 0, 32, 16, x, 132); sprPart(b + '_fill', 0, 16, 32, 16, x, 148); sprPart(b + '_fill', 0, 0, 32, 32, x, 164); } const i = this.p; textC(PLAN[i][0], 24, 'w', 'k'); textC(PLAN[i][1], 36, 'y', 'k'); }
    else { rect(0, 0, W, H, '#28503c'); for (const e of pg) { const f = e.s[(this.t >> 4) % e.s.length], q = FRAMES[f]; spr(f, e.x + ((e.w - q[2]) >> 1), 24 + e.y + e.h - q[3]); } }
    rect(0, 0, W, 16, 'k'); text(GAL[this.c][0] + ' ' + (this.p + 1) + '/' + this.pages.length, 6, 4, 'y'); { const w = tastoW('b'); tasto('b', W - 38 - w, 2); text('ESCI', W - 34, 4, 'l'); } }
}
// ---------- fine prima parte ----------
class Fine {
  constructor() { this.t = 0; play('stelle'); app.ui = 'menu'; }
  step() { this.t++; if (this.t > 90 && (hit.a || hit.start)) go(() => new MapScene()); }
  draw() { spr('sfondi/stelle', 0, 0); sprFeet('dante/svenuto', 120, 168); sprBody('virgilio/' + (this.t % 240 > 170 ? 'clessidra' : 'fermo0'), 176, 168, true); textC('FINE DELLA PRIMA PARTE', 26, 'y', 'k'); const n = Object.values(save.pages).reduce((a, b) => a + (b & 1) + (b >> 1 & 1) + (b >> 2 & 1), 0); if (this.t > 40) textC('SVENIMENTI: ' + save.faints, 50, 'w', 'k'); if (this.t > 60) textC('PAGINE PERDUTE: ' + n + ' SU 9', 62, 'w', 'k'); if (this.t > 80) textC('TOPPE PUNK: ' + Object.keys(save.patches).length + ' SU 3', 74, 'w', 'k'); if (this.t > 110) textC('PROSSIMA FERMATA: IL LIMBO', 90, 'c', 'k'); textC(CREDITO, 172, 'l', 'k'); }
}
