// Scene: titolo, filmati, gioco, mappa, bottega, galleria.
import { tocca31 } from './lezioni31.js';
import { capiDi, scegliBoss30, DETTI30, passoColpi30 } from './luna30.js';
import { pellicola30, sincrono30, graficaOra, segnaGrafica, FILM30, film30, suono30, iride30, iride30su } from './cartone.js';
import { conFilm26, Sala26 } from './filmati.js';
import { inglese, menuInglese, dueM } from './lingua.js';
import { SceltaLingua27 } from './scelta_lingua.js';
import { stringi31, aCapoNudo, DEMO, VERSIONE, mettiLeggera, g, W, H, PAL, spr, sprFeet, sprBody, sprPart, rect, text, scritta9, textC, wrap, panel, fade, pad, hit, save, storeSave, clamp, sign, rnd, hasFrame, frameSize, clearInput, fontCanvas, FONT_ORDER, scalda, ganci } from './core.js';
import { FRAMES } from './atlas.js';
import { play, sfx, setMute, initAudio, setVol, stile, nuovoBrano, togliBrani, orchestra } from './audio.js';
import { VOCI, COMBO, TROFEI, DOPPIAGGIO } from './voci.js';
import { aria, drawPuntini } from './gente.js';
import { tasto, tastoW, ricco, drawGuida, Faccia, avvisi, stepAvvisi, drawAvvisi, volto } from './quadri.js';
import { LEVELS, PLAN } from './levels.js';
import { World, darkness, drawBolt } from './world.js';
import { Player, capoNudo34, stepShots, drawShots, makeEntity, ENEMY_CHARS } from './actors.js';
import { Pietro, BOSSES } from './bosses.js';
import { componi, ricolora, monta, MODI, varia, attivi, naso9, rifai } from './pacchi.js';
import { Domanda, portaCiacco } from './compagni.js';
import { STANZE, PALESTRA } from './cerchi.js';
import { Alloro, neve, recensione, BATTUTE } from './regia.js';
import { INTERVALLO } from './basso.js';
import { stepLuogo, drawDietro, drawSopra } from './ambienti.js';
import { stepVolo, drawCorsie } from './capi2.js';
import { conOspiti, ono, drawOno } from './ospiti.js';
import { arreda } from './botteghe.js';
import { drawStriscia } from './messaggi.js';
import { drawSpeciale, speciale, cambiaSpeciale } from './energia.js';
import { padOra, cambiaPad, azioneRapida, LETTERE27, lettere27, direOra, cambiaDire, daPad29, cambiaDada, postinOra, cambiaPosti, sicuraOra, cambiaSicura } from './pad.js';
import { barraOra, cambiaBarra, vesteBarra, cambiaVeste } from './barra.js';
import { ALTO } from './messaggi.js';
import { acquaSopra } from './cura.js';
const ariaS = (id, t, cx, cy) => { pulviscolo(true); aria(id, t, cx, cy, true); pulviscolo(false); };
import { ombreS, luceS, primoPianoS, veloS, accendiSuper } from './supera.js';
import { tesoriAlti } from './abilita.js';
import { drawBinari, drawVelo, hudViaggio } from './viaggi.js';
import { GRADI, grado9, mettiGrado, SceltaGrado, passoConsigli, drawConsigli, cuori9 } from './consigli.js';
import { GRAFICHE, SceltaGrafica } from './scelte.js';
import { skinOra, cambiaSkin, luciOra, cambiaLuci } from './pelle.js';
import { passoRisate, drawLegge } from './risate.js';
import { drawPozze27, drawFesta27, Zen27, Posta27 } from './nuove27.js';
import { passoSorprese29, sottoSorprese29, sopraSorprese29 } from './nuove29.js';
import { preparaEpoche, passoEpoche, disegnaEpoche, disegnaE, conEpoca, drawCelle, drawNascosti, veloFiltro, lenteScena, drawSezione } from './epoche.js';
import { drawRegni, drawDiscesa, drawVoce, drawVerso, doveSei, Incontri } from './menu.js';
import { SalaGiochi } from './giochi.js';
import { Museo } from './laboratorio.js';
import { tappa, tappaMax, nomeTappa, CartaTappa, traguardo } from './tappe.js';
import { stepMagia, drawMagia, gigante } from './portali.js';
import { dietro26 } from './scatto.js';
import { passoGag26 } from './scatto_gag.js';
import { vaiAlSogno, sognoNuovo, passoSogno, stepAscensore, drawAscensore, hudAscensore, stepScalata, drawGelo, drawPelo9 } from './bonus.js';
import { passoIncontri, drawIncontri } from './incontri.js';
import { fatti9, preparaOb, chiudiOb, drawOb, scegliTaglia, drawTaglia, segnaNemico, drawPercorso, drawFreccia, lavagna, Foto9, Segnala, Enciclopedia, Bacheca, Riassunto, manca9 } from './aiuti.js';
import { stepLista, drawLista } from './affari.js';
import { drawFantasma, cancella23, cambiaColori, nomeColori, mettiColori } from './trovate.js';
import { annota, stepPuntata, stepTavola, drawTavola, drawTavolaSopra, passaTavola, Diario, Cinema9 } from './vignette.js';
import { stepCarattere, reagisci, umore9, drawFinestre, ombreLunghe, dettiFinestre, frenaSveni, drawSvieni, Svenimenti } from './carattere.js';
import { coro9, stepNatura, scegliRemix, coloreChitarra } from './liuteria.js';
import { Torneo, stepRuoli, Sfondi9 } from './torneo.js';
import { stepSegreti, drawSegreti, mettiGemma, paccoGemma } from './segreti.js';
import { stepStrade, drawStrade, hudStrade, drawTerzineSopra, drawCarriola } from './strade.js';
import { stepMaestro, drawMaestro, stepPenna, stepAmico, drawAmico, luceAmico, stepAffi, drawTribuna, Compagni } from './amici.js';
import { Lettere, Copertine, Copertina, LibroBianco } from './cella.js';
import { passoFinezze, drawMucchi, drawOrme, drawPelo, zoomPelo, drawTocchi, drawVeloce, Giro, partiVeloce } from './finezze.js';
import { passoMondo, primaMezzo, drawMezzo, mezzo } from './mondi.js';
import { nomeEroe } from './pacchi.js';
import { nomeMisura, cambiaMisura } from './sala.js';
import { VOCI33, gira33 } from './mosse33.js';
import { bossEpoca33, sfondo33, sotto33, sopra33, pellicola33, cade33 } from './rullo33.js';
import { montaSuoni } from './audio.js';
import { Laboratorio } from './laboratorio.js';
import { Album, Plus, Jukebox, leggiSfida, Sfidante } from './premi.js';
import { Officina, riquadri, entraOfficina } from './officina.js';
import { Chiavi26 } from './chiavi.js';
import { Armadio29, vestiti29, indossa29, addosso29, spoglia29 } from './armadio.js';
import { SceltaIcona26, iconaOra26 } from './icone.js';
import { FAINT_LINES } from './levels.js';
import { nube, scaricaNuova } from './nuvola.js';
import { stepCorsa, drawCorsa, narratore, drawNarratore } from './folla.js';
import { Borsa, hudArmi } from './armi.js';
import { battuta27, aspetta27, drawBattuta27, PASSAGGI27, passaggio27 } from './passaggi.js';
import { vivoBuffo, nasoLungo, drawFoglio, drawStrappo, fotoStrappo, Classifica, Oroscopo, oroscopo, stelle, Titoli } from './scenette.js';

export const app = { scene: null, next: null, t: 0, out: 0, ui: 'menu' };
// Ogni passaggio ha il suo sipario: piume in Paradiso, fiamme all'Inferno, pagina che si gira fuori dai livelli.
function sipario() { const s = app.scene, d = s && s.def; if (!d) return s && s.cinema ? 'buio' : 'pagina'; return d.biome === 'paradiso' ? 'piume' : d.penna || d.biome === 'limbo' ? 'pagina' : d.biome === 'lussuria' ? 'cuori' : 'fiamme'; }
export function go(make, tipo) { if (app.next) return; app.next = make; app.out = 1; app.tipo = tipo || sipario(); app.dice27 = battuta27(app.tipo); if (app.tipo === 'pagina') sfx('pagina2'); if (app.tipo === 'strappo') { fotoStrappo(); sfx('struscia'); } }
function drawSipario(q, t) {
  // q va da 0 (aperto) a 1 (chiuso).
  if (app.tipo === 'strappo') { drawStrappo(q, !!app.next); return; } if (iride30su()) { iride30(q, !!app.next); return; }
  if (app.tipo === 'pagina') { const x = W - q * (W + 26); rect(x, 0, W + 40, H, 'k'); rect(x + 1, 0, W + 40, H, 'e'); for (let y = 14; y < H; y += 10) rect(x + 22, y, Math.max(0, W - x - 40), 1, '#c0b080'); for (let i = 0; i < 12; i++) rect(x + i, 0, 1, H, i < 3 ? 'w' : i < 7 ? 'B' : 'S'); drawBattuta27(app.dice27, q, x); return; }
  if (app.tipo === 'fiamme') { const h = q * (H + 40); for (let x = 0; x < W; x += 8) { const a = h + Math.sin(x * .13 + t * .4) * 13 + Math.sin(x * .31 - t * .3) * 7; if (a <= 0) continue; rect(x, H - a, 8, a + 2, 'r'); rect(x + 1, H - a + 9, 6, a, 'o'); rect(x + 2, H - a + 18, 4, a, 'y'); rect(x, H - a + 30, 8, a, 'k'); } return; }
  if (app.tipo === 'piume' || app.tipo === 'cuori') { fade(q * q); const c = app.tipo === 'cuori'; for (let i = 0; i < 46; i++) { const x = (i * 71) % W, y = ((i * 47) % 90) + q * 210 - 100 + Math.sin(t * .1 + i) * 6; if (c) spr('cuore1', x, y); else { rect(x, y, 9, 3, 'w'); rect(x + 2, y + 3, 6, 2, 'c'); rect(x + 7, y - 1, 3, 2, 'w'); } } return; }
  fade(q);
}
export function stepApp() {
  app.t++;
  if (app.next) { app.out++; if (app.out > 18 && aspetta27(app.dice27)) { app.out = 18; return; } if (app.out > 18) { const m = app.next; app.next = null; app.out = -18; clearInput(); app.scene = m(); if (app.scene instanceof Play) app.ui = 'gioco'; } return; }
  if (app.out < 0) app.out++;
  { const S9 = app.scene; stepAvvisi(S9.scenaSp || S9.finale || S9.taglio); } app.scene.step();
}
export function drawApp() {
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H); stringi31(!(app.scene instanceof Play)); app.scene.draw(); stringi31(true); aCapoNudo(false); drawAvvisi(app.scene.boss, app.scene.avvisoY);
  if (app.out) { const q = app.next ? app.out / 18 : -app.out / 18; drawSipario(q, app.t); if (app.tipo !== 'pagina' || iride30su()) drawBattuta27(app.dice27, q); } pellicola30();
}

// Trofei: valgono per sempre e si vedono nella loro pagina.
export const barando = () => Object.keys(save.trucchi).some(k => save.trucchi[k] && k !== 'effetto' && k !== 'fps') || attivi().some(p => Object.keys(p.valori).some(k => !['neve', 'buio', 'testa'].includes(k) && !(k === 'velocita' && p.valori[k] >= 1)));
export function trofeo(id) { if (ganci.muto) return; if (save.trofei[id] || barando()) return; const q = TROFEI.find(z => z[0] === id); if (!q) return; save.trofei[id] = 1; storeSave(); avvisi.push({ n: q[1], i: q[3], t: 0 }); }
const nPagine = k => { const v = save.pages[k] || 0; return (v & 1) + (v >> 1 & 1) + (v >> 2 & 1); };
export function sbloccato(id) { const L = LEVELS.slice(0, 3); return id === 'edizione' ? L.every(l => nPagine(l.id) === 3) : id === 'toppe' ? L.every(l => save.patches[l.id]) : id === 'edizione2' ? LEVELS.slice(0, 6).every(l => nPagine(l.id) === 3) : id === 'toppe6' ? LEVELS.slice(0, 6).every(l => save.patches[l.id]) : id === 'duello' ? !!save.trofei.duello : !!(save.plus && save.plus[id]); }

// ---------- dialoghi ----------
const VOICE = { matelda: 'voce2', bibliotecaria: 'voce2', amanti: 'voce2', chitarrista: 'voce3', direttore: 'voce3', minosse: 'voce3', cerbero: 'voce3', bea: 'voce2', dante: 'voce1', virgilio: 'voce3', caronte: 'voce3', lucifero: 'voce3', pietro: 'voce3' };
export class Talk {
  constructor(lines, done, top) { this.lines = lines; this.done = done; this.i = 0; this.n = 0; this.top = top; this.t = 0; this.set(); }
  set() { const [name, face, s] = this.lines[this.i]; this.name = nomeEroe(name); this.face = 'ritratti/' + face; this.voice = VOICE[face.replace(/\d$/, '')] || 'voce1'; this.txt = wrap(s, 32); this.len = this.txt.join('').length; this.n = 0; }
  step() {
    this.t++; if (this.n < this.len) { this.n += pad.a || pad.b ? 1.6 : .6; if (this.t % 6 === 0) sfx(this.voice); }
    if (this.t > 8 && (hit.a || hit.b || hit.start)) { if (this.n < this.len) this.n = this.len; else { this.i++; this.t = 0; if (this.i >= this.lines.length) { this.over = true; this.done && this.done(); } else { this.set(); sfx('menu'); } } }
  }
  draw() {
    if (this.over) return; const y = this.top ? 6 : H - 58; panel(6, y, W - 12, 52);
    panel(10, y + 6, 40, 40, 'l'); volto(this.face, 14, y + 10);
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
    if (this.t < 170 && this.t > 30) { const y = this.talk && this.o.top ? H - 13 : 3, w = tastoW('start'); rect(W - w - 52, y - 1, w + 50, 13, 'k'); text(dueM('SALTA', 'SKIP'), W - w - 48, y + 2, 'l'); tasto('start', W - w - 4, y); }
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

export const cutLimbo = then => new Cut({
  bg: 'sfondi/limbo', music: 'limbo', then, top: true, under: () => { for (let x = 0; x < W; x += 32) { sprPart('limbo_top', 0, 0, 32, 16, x, 144); sprPart('limbo_fill', 0, 0, 32, 32, x, 160); } sprFeet('scena/libreria', 278, 145); sprFeet('scena/candelabro', 30, 145); },
  steps: [['metti', 'd', 'dante/svenuto', 110, 145, false, false], ['metti', 'v', 'virgilio/fermo0', 150, 145, true], ['aspetta', 40], ['dice', ['VIRGILIO', 'virgilio2', 'SVEGLIA. SIAMO AL LIMBO. CI ABITO IO.'], ['DANTE', 'dante3', 'CASA VOSTRA?! E NON AVETE NEMMENO UN PANINO?']],
    ['posa', 'd', 'dante/fermo0'], ['metti', 'a', ['nemici/filosofo0', 'nemici/filosofo1'], 340, 145], ['muovi', 'a', 196, 145, 60], ['metti', 'b', ['nemici/filosofo0', 'nemici/filosofo1'], 366, 145], ['muovi', 'b', 224, 145, 64], ['metti', 'c', ['nemici/filosofo0', 'nemici/filosofo1'], 392, 145], ['muovi', 'c', 252, 145, 68], ['aspetta', 70],
    ['dice', ['OMERO', 'filosofo0', 'BENTORNATO, VIRGILIO! CHI È IL RAGAZZO COL NASO?'], ['VIRGILIO', 'virgilio1', 'UN COLLEGA. PIÙ O MENO.'], ['DANTE', 'dante2', 'SONO IL SESTO TRA COTANTO SENNO!'], ['OMERO', 'filosofo0', 'SESTO? SIAMO IN QUATTRO. CONTA ANCHE MALE.']], ['posa', 'd', 'dante/balla0'], ['aspetta', 30]],
});
export const cutLussuria = then => new Cut({
  bg: 'sfondi/lussuria', music: 'lussuria', then, top: true, under: c => { for (let x = 0; x < W; x += 32) { sprPart('lussuria_top', 0, 0, 32, 16, x, 144); sprPart('lussuria_fill', 0, 0, 32, 32, x, 160); } sprFeet('scena/insegnavento', 262, 145); for (let i = 0; i < 16; i++) rect((i * 61 + c.t * 6) % 360 - 20, 20 + (i * 37) % 120, 10, 1, i & 1 ? 'p' : 'w'); },
  steps: [['metti', 'v', ['virgilio/corsa0', 'virgilio/corsa1'], -40, 145], ['metti', 'd', run('dante'), -14, 145], ['muovi', 'd', 140, 145, 90], ['muovi', 'v', 108, 145, 90], ['aspetta', 92], ['posa', 'd', 'dante/fermo0'], ['posa', 'v', 'virgilio/fermo0'], ['suono', 'vento'],
    ['dice', ['DANTE', 'dante5', 'MAESTRO! MI VOLA VIA IL CAPPUCCIO!'], ['VIRGILIO', 'virgilio2', 'È IL GIRONE DEI LUSSURIOSI. IL VENTO CAMBIA IDEA SPESSO. COME LORO.']], ['suono', 'vento'], ['posa', 'd', 'dante/colpito'], ['muovi', 'd', 200, 118, 30, 20], ['aspetta', 34], ['muovi', 'd', 180, 145, 16], ['aspetta', 18], ['posa', 'd', 'dante/impreca'], ['suono', 'trombetta'], ['aspetta', 50],
    ['dice', ['DANTE', 'dante4', '#@&%! …SCUSI, MAESTRO.'], ['VIRGILIO', 'virgilio1', 'ABBASSATI, QUANDO SOFFIA. E CHIUDI LA BOCCA.']]],
});
export const cutGola = then => new Cut({
  bg: 'sfondi/gola', music: 'gola', then, top: true, under: () => { for (let x = 0; x < W; x += 32) { sprPart('gola_top', 0, 0, 32, 16, x, 144); sprPart('gola_fill', 0, 0, 32, 32, x, 160); } sprFeet('scena/piatti', 44, 145); sprFeet('scena/spaghetti', 96, 145); },
  steps: [['metti', 'c', ['nemici/ciacco0', 'nemici/ciacco1'], 250, 145, false, false], ['metti', 'd', run('dante'), -20, 145], ['muovi', 'd', 160, 145, 100], ['metti', 'v', ['virgilio/corsa0', 'virgilio/corsa1'], -46, 145], ['muovi', 'v', 128, 145, 100], ['aspetta', 102], ['posa', 'd', 'dante/fermo0'], ['posa', 'v', 'virgilio/fermo0'],
    ['dice', ['CIACCO', 'ciacco0', 'BENVENUTI ALLA GOLA! QUI SI MANGIA MALE MA TANTO.'], ['DANTE', 'dante6', 'FINALMENTE UN POSTO CIVILE.'], ['VIRGILIO', 'virgilio4', 'SONO GLI AVANZI DI MILLE ANNI.'], ['DANTE', 'dante1', 'APPUNTO. STAGIONATI.'], ['CIACCO', 'ciacco0', 'ATTENTI AL CANE. HA TRE BOCCHE E NESSUN BISCOTTO.']]],
});

// ---------- cartello di livello ----------
export class Card { constructor(d, then) { this.cinema = true; this.d = d; this.then = then; this.t = 0; orchestra(d.solaArena ? 0 : 'preludio'); play(d.solaArena ? 'capitolo' : d.music || 'capitolo'); } step() { this.t++; if (this.t > 130 || (this.t > 20 && (hit.a || hit.start))) go(this.then); } draw() { textC(this.d.sub, 62, 'y'); textC(this.d.name, 78, 'w'); const w = this.d.hero; sprBody(w + '/corsa' + ((this.t >> 3) & 3), 160, 134, false); textC('SVENIMENTI: ' + save.faints, 146, 'l'); } }

// ---------- gioco ----------
const dette = {}; // battute già sentite, per non ripeterle
export class Play {
  // i = numero del cerchio, oppure la descrizione di un livello in più (PLUS, pacchetti, stanze dei libri).
  constructor(i, o = {}) {
    this.tappa = o.tappa || 0; let D = this.tappa ? tappa(i, this.tappa) : typeof i === 'number' ? LEVELS[i] : i; if (D.scegli) D = D.scegli(); if (!this.tappa) D = arreda(conOspiti(D)); this.i = typeof i === 'number' ? i : -1; this.sfida = o.sfida || null; this.torna = o.torna || null; if (D.solaArena) o.arena = true; this.def = o.arena ? { ...D, map: D.arena, arenaRun: true, bg: D.bgArena || D.bg, biome: D.biomeArena || D.biome } : D; if (o.arena && typeof i === 'number' && !save.interi && hasFrame('sfondi/' + D.id + '3')) this.def = { ...this.def, bg: 'sfondi/' + D.id + '3', strato: '' }; this.base = D; if (!D.solo && !D.stanza && !D.palestra && D.hero !== 'bea' && save.level >= 3 && save.hero === 'bea') this.def = { ...this.def, hero: 'bea', alt: true };
    this.colpi = 0; this.poteri = 0; this.cadute = 0; this.foto = null; this.chi = ''; this.dannoT = 0; this.ritmo = 1; this.aiuti = 0; this.svenuto = 0; this.noia = 0; this.taglio = null; this.domanda = null; this.ciacco = null; this.tempoS = this.tempoM = D.stanza ? (D.sogno ? 2700 : 1500) : 0; this.t0 = save.faints;
    this.arena = !!o.arena; this.carry = o.carry; this.t = 0; this.hits = 0; this.kills = 0; this.stop = 0; this.flash = 0; this.pops = []; this.control = true; this.pause = null; this.talk = null;
    this.obol = false; this.over = false; this.boss = null; this.score = (o.carry && o.carry.score) || 0; this.combo = 0; this.comboT = 0; this.fac = null; this.guida = null; this.guidaT = 0; this.ult = {}; this.facT = 0; this.build(null); app.ui = 'gioco'; if (o.carry) { this.hits = o.carry.hits || 0; for (const k of ['kills', 'cadute', 'poteri', 'foto', 'aiuti', 't0', 'svenuto']) if (o.carry[k] !== undefined) this[k] = o.carry[k]; } this.dopo9 = o.dopo; preparaOb(this); scegliTaglia(this);
  }
  build(check) {
    this.sca = null; this.v9 = null; this.carr9 = null; this.H9 = []; this.strisce9 = null; this.orme9 = null; this.ormU = null; this.pelo = null; this.freccia = 0; this.perso = 0; this.piuInLa = 0;
    const old = this.wd; this.wd = new World(this.def); const wd = this.wd; this.alti9 = []; tesoriAlti(this);
    // Dopo uno svenimento restano presi gli oggetti già raccolti.
    if (old) for (const s of old.spawns) if (s.dead && !ENEMY_CHARS.includes(s.c)) { const q = wd.spawns.find(z => z.tx === s.tx && z.ty === s.ty); if (q) q.dead = true; }
    if (old) for (const s of old.spawns) if (s.used || s.letta) { const q = wd.spawns.find(z => z.tx === s.tx && z.ty === s.ty); if (q) { q.used = s.used; q.letta = s.letta; } }
    const pr = this.prev || this.carry, p = this.p = new Player(this, this.torna ? this.torna.p.who : pr && pr.partner ? pr.who : this.def.hero); if (pr) { p.terz = pr.terz; p.rime = pr.rime; p.maxHp = Math.max(pr.maxHp, 3 + (MODI.vite | 0) + cuori9()); p.hp = p.maxHp; p.partner = pr.partner; }
    if (!p.partner && !this.def.solo && !this.def.stanza && (this.i >= 2 || (this.tappa > 1 && this.i === 1) || (this.arena && this.i >= 1) || this.def.alt || (this.i < 0 && this.def.hero !== 'bea'))) p.partner = p.who === 'virgilio' ? 'dante' : 'virgilio';
    const s = wd.spawns.find(z => z.c === 'S'); this.check = check || { x: s.x, y: s.y }; p.place(this.check.x, this.check.y); if (this.obolSaved) this.obol = true;
    if (old && check) for (const q of wd.spawns) if (q.c === 'G' && q.x === check.x) q.on = true;
    this.chase = null; this.over = false; this.control = true; this.pops = []; this.boss = null; this.bossI = 0; wd.updateCam(p, true); this.hint = ''; this.hintT = 0; this.spawnNear(true);
    this.faintMsg = null; this.fac = null; this.combo = 0; this.coda = null; this.domanda = null; this.taglio = null; this.ciacco = null; this.noia = 0; this.fanT = 0; if (old) this.aiutino(); if (pr && pr.ciacco) portaCiacco(this, this.check.x - 24, this.check.y);
    if (this.ob9) scegliTaglia(this); if (this.arena) { wd.cam.lock = 0; this.control = false; this.bossStart(); } else play(this.def.music); preparaEpoche(this);
  }
  tap(x, y) { if (this.domanda) return this.domanda.tap(x, y); if (this.def.palestra && !this.pause && !this.talk && tocca31(this, x, y)) return false; if (this.pause) { const k = this.vociPausa().findIndex((_, i) => { const [a, b, w, h] = this.casellaP(i); return x >= a && x < a + w && y >= b && y < b + h + 1; }); if (k < 0) return false; if (k !== this.pause.i) this.pause.si = 0; this.pause.i = k; return true; } return !!(this.talk || (this.p.dead && this.p.dead > 60) || this.win > 60); }
  // ---------- punti, combo, trofei, commenti ----------
  add(n) { this.score = Math.min(999999, this.score + n); }
  stat(k) { const v = save.stat[k] = (save.stat[k] || 0) + 1; if (k === 'libri' && v >= 10) trofeo('testata'); if (k === 'fiorini' && v >= 100) trofeo('banchiere'); if (k === 'nascosti') trofeo('proibita'); if (k === 'guide' && v >= 10) trofeo('studente'); if (k === 'cunicoli') trofeo('verme'); if (k === 'campane' && v >= 20) trofeo('campanaro'); if (k === 'rimbalzi' && v >= 25) trofeo('gomma'); }
  trofeo(id) { trofeo(id); }
  buzz(ms) { if (save.vib && app.buzz) app.buzz(ms); }
  seenPower() { if (!save.seen.potere) { save.seen.potere = 1; } }
  checkPages() { if (nPagine(this.def.id) === 3) trofeo('topo'); if (sbloccato('edizione')) trofeo('edizione'); if (sbloccato('toppe')) trofeo('toppe'); if (sbloccato('edizione2')) trofeo('edizione2'); storeSave(); }
  kill(e, c) {
    segnaNemico(e, c);
    if (c === 'r') trofeo('critico'); if (e.fr) this.ultimo = hasFrame(e.fr + '0') ? e.fr + '0' : e.fr;
    ono(this, e.x + e.w / 2, e.y, 'fine'); this.kills++; this.combo = this.comboT > 0 ? this.combo + 1 : 1; this.comboT = 110; const n = 100 * this.combo, x = e.x + e.w / 2, y = e.y - 4; this.add(n); this.stat('nemici'); coro9(this, x, y);
    if (this.combo > 1) { this.pop(x, y, COMBO[Math.min(this.combo, 8)] + ' ' + n, 'yorp'[Math.min(3, this.combo - 2)]); sfx('moneta'); } else this.pop(x, y, '100', 'w');
    if (this.combo === 3) this.comment('combo'); if (this.combo === 4) trofeo('quartina');
  }
  // Chi guida commenta quello che succede. prio 1 passa davanti; le battute non si ripetono di fila.
  comment(k, prio = 0) {
    reagisci(this, k);
    const Z = VOCI_DI[this.def.id], L = (Z && Z[this.p.who] && Z[this.p.who][k]) || VOCI[this.p.who][k]; if (!L || this.talk || this.p.dead || this.win) return; if (this.fac && (this.fac.prio >= prio || this.fac.t < 50)) return; if (!prio && this.facT > 0) return;
    if (this.ult[k + 'T'] && this.t - this.ult[k + 'T'] < (prio ? 200 : 420)) return; this.ult[k + 'T'] = this.t;
    const vk = this.p.who + k, gia = dette[vk] = dette[vk] || []; let libere = L.map((_, j) => j).filter(j => !gia.includes(j)); if (!libere.length) { const u = gia[gia.length - 1]; gia.length = 0; libere = L.map((_, j) => j).filter(j => L.length < 2 || j !== u); } const i = libere[Math.floor(rnd(libere.length))]; gia.push(i); this.fac = new Faccia(this.p.who, L[i][0], L[i][1], prio); this.facT = 540;
    // Ogni tanto arrivano i sottotitoli di un altro film.
    if (!prio && rnd() < .08) { const w = this.p.who; this.fac = new Faccia(w, L[i][0], DOPPIAGGIO[Math.floor(rnd(DOPPIAGGIO.length))], 0); this.coda = [[w, w === 'virgilio' ? 6 : 3, 'SCUSATE, SOTTOTITOLI SBAGLIATI.', 0]]; }
  }
  // ---------- domande, primi piani, imprecazioni, pezzi persi ----------
  chiedi(d) { this.domanda = d; clearInput(); }
  primoPiano(w) { if (save.nopiani || (this.pianoT && this.t - this.pianoT < 420) || !hasFrame('tagli/' + w)) return; this.pianoT = this.t; this.taglio = { w, t: 0 }; }
  drawTaglio() {
    const q = this.taglio, t = q.t, [, h] = frameSize('tagli/' + q.w), k = t < 7 ? (7 - t) / 7 : t > 34 ? (t - 34) / 8 : 0, dir = q.w === 'bea' ? 1 : -1, x0 = Math.round(k * k * W * dir * (t > 34 ? -1 : 1)); fade(.5);
    // La striscia taglia lo schermo in diagonale, a gradini come nei cartoni.
    g.save(); for (let i = 0; i < W; i += 8) { const y = Math.round(62 + (i - 160) * .11 * dir) + 8; g.save(); g.beginPath(); g.rect(i, y - 3, 8, h + 6); g.clip(); rect(i, y - 3, 8, h + 6, 'k'); rect(i, y - 2, 8, 1, 'w'); rect(i, y + h + 1, 8, 1, 'w'); spr('tagli/' + q.w, x0, y); g.restore(); } g.restore(); if (t < 3) { g.fillStyle = '#fcfcfc'; g.fillRect(0, 0, W, H); }
  }
  impreca() { if (this.t - (this.impT || -999) < 500 || rnd() > .34) return false; this.impT = this.t; this.imp = 90; sfx('trombetta'); return true; }
  drawImpreca(cx, cy) { const p = this.p, k = 90 - this.imp, X = p.cx - cx, Y = p.y - cy, S = '#@&%!*+'; const n = 5, x0 = clamp(X - 28, 4, W - 60); rect(x0, Y - 24, 56, 14, 'k'); rect(x0 + 1, Y - 25, 54, 16, 'k'); rect(x0 + 1, Y - 23, 54, 12, 'w'); for (let i = 0; i < n; i++) text(S[(i * 3 + (k >> 3)) % S.length], x0 + 8 + i * 9, Y - 21, 'rRmno'[i]); rect(X - 2, Y - 10, 5, 3, 'k'); rect(X - 1, Y - 11, 3, 3, 'w'); const ax = X + 34 - Math.max(0, 14 - k) * 3, ay = Y - 40 + Math.sin(k * .2) * 2; spr('nemici/cherubo' + ((k >> 3) & 1), ax, ay); if (k > 12) { rect(ax - 9, ay + 7, 10, 3, 'y'); rect(ax - 12, ay + 5, 3, 7, 'o'); if ((k >> 2) & 1) spr('nota', ax - 20, ay - 2); } }
  perdePezzi() { const p = this.p; p.nudo = true; sfx('svanisce'); this.pop(p.cx, p.y - 16, 'IL MIO ALLORO!', 'g'); this.wd.ents.push(new Alloro(p.cx, p.y, -p.face)); this.comment('nudo', 1); }
  scudoAmico(p) { return !!(this.ciacco && this.ciacco.scudo(this, p)); }
  // Difficoltà che si adatta: chi sviene spesso riceve un aiuto, chi va fortissimo trova nemici più svegli.
  aiutino() { if (save.fissa || this.def.stanza) return; const p = this.p, n = this.svenuto; if (n >= 2) { p.shield = true; this.pop(p.cx, p.y - 14, 'PRENDI QUESTO ALLORO', 'g'); this.aiuti++; } if (n >= 3) p.terz = Math.max(p.terz, 1); if (n >= 4) p.maxHp = p.hp = Math.max(p.maxHp, 4 + (MODI.vite | 0)); this.ritmo = n >= 5 ? .75 : n >= 3 ? .88 : 1; }
  entraLibro(n) { const q = STANZE[((this.i < 0 ? 0 : this.i) + n) % STANZE.length]; this.sospeso = true; go(() => new Play(q, { torna: this }), 'pagina'); }
  esceLibro() { const t = this.torna, S9 = this.def.sogno, n = this.presi || 0; if (!t) { this.esceFesta(); return; } go(() => { app.ui = 'gioco'; t.sospeso = false; t.score = Math.min(999999, t.score + this.score); t.p.terz = Math.max(t.p.terz, this.p.terz); play(''); play(t.def.music); t.pop(t.p.cx, t.p.y - 12, S9 ? 'CHE BEL SOGNO…' : this.def.festa ? 'BUONE FESTE!' : n ? n + ' FIORINI DAL LIBRO' : 'BEL LIBRO', 'y'); if (!this.def.festa && !S9) trofeo('segnalibro'); if (this.tutto) trofeo('divoratore'); return t; }, 'pagina'); }
  say(l, cb) { this.talk = new Talk(l, () => { this.talk = null; clearInput(); cb && cb(); }, true); }
  // Le scritte non si sovrappongono mai: la nuova sale finché trova posto, e non finisce sotto la barra in alto.
  // Le scritte volanti: la nuova sta dov'è successo il fatto, quelle di prima si spostano più su (0.1.22: prima si accavallavano).
  pop(x, y, s, c) { s = String(s); const u = this.pops[this.pops.length - 1]; if (u && u.s === s && u.t < 12 && Math.abs(u.x - x) < 40) return; this.pops.push({ x, y, fy: y, s, c, t: 0 }); if (this.pops.length > 6) this.pops.shift(); }
  stepPops() { const P = this.pops, L = q => { const n = q.s.length * 8, a = clamp(q.x - this.wd.cx - n / 2, 4, Math.max(4, W - n - 4)); return [a - 3, a + n + 3]; }; for (const q of P) { q.t++; q.y -= q.t < 24 ? .5 : 0; } for (let i = P.length - 1; i > 0; i--) { const n = P[i], A = L(n); for (let j = i - 1; j >= 0; j--) { const o = P[j], B = L(o); if (B[0] < A[1] && B[1] > A[0] && o.y > n.y - 11 && o.y < n.y + 11) o.y = n.y - 11; } } if (P.length && P[0].t >= 80) this.pops = P.filter(q => q.t < 80); }
  bossStart() {
    scegliBoss30(this);
    if ((this.def.alt && this.i !== 0) || this.rifatto) { play(''); this.nextBoss(); return; } play('attesa'); this.rifatto = true;
    const B = this.boss30 ? DETTI30[this.boss30] : BATTUTE[this.def.boss]; if (B) { this.say(B, () => this.nextBoss()); return; }
    if (this.def.boss === 'fiere') this.say([['DANTE', 'dante3', 'UNA LONZA, UN LEONE E UNA LUPA. IN FILA.'], ['VIRGILIO', 'virgilio0', 'SONO ALLEGORIE. MORDONO LO STESSO.']], () => this.nextBoss());
    else this.say([['CARONTE', 'caronte0', 'SENZA OBOLO NON REMO. E LA DOMENICA È DOPPIO.'], ['DANTE', 'dante1', 'ECCO L\'OBOLO!'], ['CARONTE', 'caronte0', 'E GLI ARRETRATI? SETTECENTO ANNI DI ARRETRATI!'], ['VIRGILIO', 'virgilio2', 'CI RISIAMO.']], () => this.nextBoss());
  }
  nextBoss() {
    const L = capiDi(this), n = this.bossI++;
    const spawn = () => { this.boss = new L[n](this); this.control = true; play(this.def.boss === 'lucifero' && n === 1 ? 'finale' : 'boss'); this.p.haloOut = false; if (n === 0) { this.comment('boss', 1); this.p.occhi = 70; sfx('faccia'); } };
    this.boss = null; this.wd.ents = this.wd.ents.filter(e => !e.enemy);
    if (n < L.length) {
      if (n === 0 || (this.def.alt && this.def.boss === 'fiere')) spawn(); else if (INTERVALLO[this.def.boss]) { this.control = false; this.say(INTERVALLO[this.def.boss], () => { this.p.hp = Math.min(this.p.maxHp, this.p.hp + 1); sfx('cura'); spawn(); }); }
      else { this.control = false; this.say(n === 1 ? [['DANTE', 'dante1', 'NON MORDE! VUOLE SOLO… LE COCCOLE.'], ['VIRGILIO', 'virgilio2', 'NEL LIBRO SCRIVI CHE ERA FEROCE. ORA IL LEONE.']] : [['VIRGILIO', 'virgilio1', 'DUE SU TRE. LA LUPA È LA PEGGIORE.'], ['DANTE', 'dante3', 'LO DICI TU O LO DICO IO?'], ['VIRGILIO', 'virgilio0', 'LO DICI TU. NEL PRIMO CANTO.']], () => { this.p.hp = Math.min(this.p.maxHp, this.p.hp + 1); sfx('cura'); spawn(); }); }
      return;
    }
    this.over = true; this.control = false; this.p.vx = 0; play('vittoria'); this.win = 1; this.add(3000); trofeo(this.def.boss); save.battuti = save.battuti || {}; save.battuti[this.def.boss] = 1; annota('boss', this, this.def.boss);
  }
  onFaint(msg) { annota('svengo', this); this.faintMsg = msg; this.control = false; this.svenuto++; this.trombe = 0; if (this.svenuto === 10) this.cappello = true; this.voto = recensione(this.chi); }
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
  drawExit(s, cx, cy) { const X = s.x - cx, Y = s.y - cy + 1; if (this.tappa && this.tappa < 3) { traguardo(this, s, cx, cy); return; } if (this.def.uscita) { sprFeet(this.def.uscita, X + 24, Y); if ((this.t >> 4) & 1) spr('cursore', X - 8, Y - 40); return; } if (this.i > 2 || this.i < 0) { if (this.def.biome === 'paradiso') sprFeet('scena/cancello', X + 20, Y); else { sprFeet('scena/porta', X + 18, Y); if ((this.t >> 4) & 1) spr('cursore', X - 8, Y - 52); } return; } if (this.i === 0) sprFeet('scena/cancello', X + 20, Y); else if (this.i === 1) { sprFeet('scena/cartello', X, Y); if ((this.t >> 4) & 1) spr('cursore', X + 12, Y - 22); } else { const b = Math.sin(this.t * .05) > 0 ? 1 : 0; spr('boss/caronte0', X + 24, Y - 34 + b, true); } }
  trigger(e) {
    const p = this.p;
    if (e.trig === '!') { e.gone2 = true; this.chase = new Pietro(this); play('punk'); this.comment('inseguimento', 1); this.pop(p.cx, p.y - 14, 'SIGNORINA!!', 'w'); sfx('telefono'); }
    if (e.trig === 'V' && !p.partner && (!p.ground || p.ride)) { this.attV = e; return; } if (e.trig === 'V' && !p.partner) { e.gone2 = true; p.vx = 0; const ty = Math.floor((p.feet + 2) / 16), va = d => { for (let k = 0; k <= Math.abs(d) + 10; k += 8) { const X = p.cx + Math.sign(d) * k; if (!this.wd.isSolid(Math.floor(X / 16), ty) || this.wd.isSolid(Math.floor(X / 16), ty - 1)) return false; } return true; }, dv = [40, -40, 26, -26].find(va) || 18; this.vis = { x: p.cx + dv, y: p.feet }; this.wd.burst(p.cx + dv, p.feet - 16, 8); sfx('luce'); this.say([['DANTE', 'dante3', 'MAESTRO! SIETE VOI? VIRGILIO?'], ['VIRGILIO', 'virgilio0', 'PURTROPPO. FACCIO QUESTO TOUR DA TREDICI SECOLI.'], ['VIRGILIO', 'virgilio1', 'CI DIAMO IL CAMBIO: IO FACCIO LUCE, PLANO E VEDO I PONTI NASCOSTI.'], ['VIRGILIO', 'virgilio4', 'TU STRISCI NEI BUCHI. QUELLO È LAVORO DA POETI GIOVANI.'], ['DANTE', 'dante6', 'SARÒ LA VOSTRA OMBRA!'], ['VIRGILIO', 'virgilio6', 'QUI L\'OMBRA SONO IO.']], () => { p.partner = 'virgilio'; p.trail = [{ x: this.vis.x, y: this.vis.y }]; this.vis = null; sfx('cinque'); this.pop(p.cx, p.y - 12, 'SQUADRA!', 'y'); }); }
    if (e.trig === 'E' && (p.ground || this.def.viaggio) && !this.over) {
      if (this.def.needObol && !this.obol) { if (!this.nag || this.t - this.nag > 200) { this.nag = this.t; this.say([['CARONTE', 'caronte0', 'SENZA OBOLO NON SI REMA. L\'HANNO LASCIATO IN ALTO, INDIETRO.']]); p.x -= 20; } return; }
      if (this.def.stanza || (this.def.segreta && this.torna)) { if (!this.uscito) { this.uscito = true; this.esceLibro(); } return; }
      this.over = true; this.control = false; this.chase = null; p.vx = 0; if (p.resta) p.riunisci(); this.win = 1; this.wd.shots = []; p.haloOut = false; play('vittoria');
    }
  }
  step() {
    if (this.pause) { this.stepPause(); return; } if (this.entrata) { this.t++; this.wd.step(); this.stepEntrata(); return; } if (this.finale) { this.stepFinale(); return; } if (this.sguardi) { this.stepSguardi(); return; } if (this.corsa) { this.t++; stepCorsa(this); this.wd.step(); this.stepPops(); return; } if (this.domanda) { this.wd.t++; this.t++; this.domanda.step(); return; } if (this.sospeso) return;
    if (this.taglio) { if (++this.taglio.t > (this.taglio.dur || 54) || (this.taglio.t > 26 && (hit.a || hit.b))) this.taglio = null; return; }
    if (frenaSveni(this)) return;
    if (hit.start && !this.talk && !this.win && !this.p.dead && !this.def.tavola) { this.pause = { i: 0 }; sfx('ok'); return; }
    if (this.buio9 > 0) this.buio9--; if (this.moviola9 > 0 && --this.moviola9 & 1) return; // dopo una super si vede tutto al rallentatore
    this.t++; if (this.flash > 0) this.flash--; if (this.comboT > 0) this.comboT--; if (this.facT > 0) this.facT--; if (this.imp > 0) this.imp--; if (this.fac && !this.fac.step()) { this.fac = null; if (this.coda) { const c = this.coda.shift(); if (!this.coda.length) this.coda = null; if (!this.p.dead) this.fac = new Faccia(...c); } }
    this.stepPops();
    if (this.talk) { this.talk.step(); this.wd.t++; return; }
    if (this.trans) { this.trans.stepTrans(); this.wd.step(); if (this.wd.shake > 0) this.wd.shake--; return; }
    if (this.stop > 0) { this.stop--; return; }
    const wd = this.wd, p = this.p; wd.step(); this.hint = ''; this.guida = null; stile(p.who === 'bea' && !save.nopunk); this.soffio(); this.vivo(); vivoBuffo(this); narratore(this); stepLuogo(this); if (this.def.palestra) this.lezione();
    if (this.def.stanza && !this.uscito) { this.tempoS--; const resto = wd.spawns.some(s => '$oPζ'.includes(s.c) && !s.dead); if (!resto) this.tutto = true; if (this.tempoS === 180) sfx('telefono'); if (this.tempoS <= 0 || !resto) { this.uscito = true; this.pop(p.cx, p.y - 14, resto ? 'TEMPO!' : 'TUTTO PRESO!', 'y'); sfx('trofeo'); this.esceLibro(); } }
    if (this.control && !p.dead && !this.win) { if (hit.g) azioneRapida('g'); if (hit.f && !this.volo) { hit.f = false; if (tasca()) usaOggetto(p, this); else { sfx('no'); this.pop(p.cx, p.y - 14, 'BORSA VUOTA', 'l'); } } }
    if (this.obol) this.obolSaved = true;
    // Cancello del traghetto: si apre toccandolo con l'obolo in tasca.
    if (this.def.needObol && this.control && !p.dead) {
      const tx = Math.floor((p.x + (p.face > 0 ? p.w + 3 : -3)) / 16), ty = Math.floor(p.cy / 16);
      if (wd.at(tx, ty) === 'D') { if (this.obol) { wd.openDoor(); wd.shake = 10; sfx('leva'); this.pop(p.cx, p.y - 12, 'OBOLO ACCETTATO', 'y'); } else if (!this.nag || this.t - this.nag > 240) { this.nag = this.t; p.vx = 0; this.say([['CARONTE', 'caronte0', 'CANCELLO A PEDAGGIO. SERVE L\'OBOLO: È IN ALTO, POCO DOPO LE PRIME ZATTERE.']]); } }
    }
    for (const e of wd.ents) if (e.plat) e.step(this);
    primaMezzo(this); p.step(); passoEpoche(this); passoRisate(this); passoMondo(this); stepMagia(this); passoSogno(this); passoGag26(this); passoSorprese29(this); stepAscensore(this); stepScalata(this); passoIncontri(this); passoFinezze(this); stepMaestro(this); stepPenna(this); stepAmico(this); stepAffi(this); stepLista(this); stepStrade(this); stepCarattere(this); stepNatura(this); stepPuntata(this); stepTavola(this); stepRuoli(this); stepSegreti(this); if (this.t % 30 === 1) scegliRemix(this); stepVolo(p, this);
    for (const e of wd.ents) if (!e.plat && !e.trig && !e.gone) e.step(this);
    for (const e of wd.ents) if (e.trig && !e.gone2 && Math.abs(p.cx - e.sx) < 10 && Math.abs(p.feet - e.sy) < (this.def.viaggio ? 400 : 70)) this.trigger(e); if (this.attV && p.ground && !p.ride && this.control && !this.talk && !p.dead) { const e = this.attV; this.attV = null; if (!e.gone2) this.trigger(e); }
    if (this.boss && !p.dead && !(this.sonno > 0)) this.boss.step(); if (this.chase) this.chase.step();
    stepShots(this); this.spawnNear(); wd.updateCam(p); passoConsigli(this);
    this.hintT = this.hint ? Math.min(20, this.hintT + 1) : 0; this.guidaT = this.guida ? this.guidaT + 1 : 0; if (this.guida && this.fac && !this.fac.prio) this.fac = null;
    wd.darkA += ((wd.inDark(p.cx) || MODI.buio ? 1 : this.def.muta ? (wd.suono > 0 ? 0 : .5) : this.def.buia ? 1 : 0) - wd.darkA) * .06;
    if (p.dead && p.dead > 150) { if (hit.a || hit.b || hit.start || p.dead > 330) { this.prev = p; if (this.ciacco) p.ciacco = 1; storeSave(); if (vaiAlSogno(this)) { this.sospeso = true; go(() => new Play(sognoNuovo(), { torna: this }), 'strappo'); } else go(() => { this.build(this.arena ? null : this.check); return this; }, 'strappo'); p.dead = 20000; } }
    if (this.win) { this.win++; p.pose = this.win > 14 && p.ground ? (nasoLungo(this) ? 'naso' : this.posaFesta()) : null; if (this.win === 90 && nasoLungo(this)) this.pop(p.cx, p.y - 18, 'HO FATTO TUTTO DA SOLO!', 'w'); if (this.win === 40) { chiudiOb(this); if (this.tappa && !this.arena && !this.def.extra) annota('tappa', this); const id = this.def.id, v = save.score[id] || 0; this.record = this.score > v; if (barando()) this.record = false; if (this.record) save.score[id] = this.score; if (!this.hits) this.add(2000); } if (this.win > 60 && this.win < CONTO9 && (hit.a || hit.start)) this.win = CONTO9; else if (this.win === CONTO9 + 480 || (this.win > CONTO9 + 24 && this.win < CONTO9 + 480 && (hit.a || hit.start) && (this.win = CONTO9 + 480))) this.finish(); }
  }
  // La pausa: otto voci su due colonne e, sotto, le uscite larghe: schermata iniziale e, nell'app, chiusura (0.1.24).
  vociPausa() { const p = this.def.palestra, o = [['RIPRENDI', () => { this.pause = null; }], ['BORSA VELOCE', () => { this.pause = null; this.apriBorsa(); }], ['GUIDA', () => go(() => new app.Guida(() => this))], ['OPZIONI', () => go(() => new Options(() => this))], [this.arena ? 'RICOMINCIA' : 'DAL GRAFFITO', () => { this.pause = null; this.prev = this.p; go(() => { this.build(this.arena ? null : this.check); return this; }); }], ['FOTOGRAFIA', () => { this.pause = null; go(() => new Foto9(this)); }], [p ? 'SALTA LA PROVA' : 'VAI ALLA MAPPA', () => { this.pause = null; if (p) { this.finish(); return; } storeSave(); go(() => new MapScene()); }], ['SEGNALA UN BUG', () => go(() => new Segnala(this))], ['TORNA ALLA SCHERMATA INIZIALE', () => { this.pause = null; storeSave(); go(() => new Title()); }, 1]]; if (app.esci) o.push(['ESCI DAL GIOCO', () => app.esci(), 1]); return o; }
  casellaP(i) { return i < 8 ? [14 + (i & 1) * 148, 30 + (i >> 1) * 17, 144, 16] : [14, 98 + (i - 8) * 18, 292, 17]; }
  stepPause() {
    const q = this.pause, o = this.vociPausa(), n = o.length; if (hit.start || hit.b) { this.pause = null; sfx('menu'); return; } const i0 = q.i;
    if (hit.right || hit.left) q.i = q.i < 8 ? q.i ^ 1 : (q.i + 1 < n ? q.i + 1 : 8); if (hit.down) q.i = q.i < 6 ? q.i + 2 : q.i < 8 ? 8 : q.i + 1 < n ? q.i + 1 : 0; if (hit.up) q.i = q.i > 8 ? q.i - 1 : q.i === 8 ? 6 : q.i > 1 ? q.i - 2 : n - 1; if (q.i !== i0) { q.si = 0; sfx('menu'); }
    if (hit.a) { const v = o[q.i]; if (v[2] && !q.si) { q.si = 1; sfx('menu'); return; } sfx('ok'); v[1](); }
  }
  draw() { aCapoNudo(capoNudo34(this.p)); if (!disegnaEpoche(this)) this.draw9(); }
  draw9() {
    stringi31(false);
    const wd = this.wd, p = this.p, { cx, cy } = wd.view();
    const zP = zoomPelo(this); if (zP > 1) { const X = p.cx - cx, Y = p.cy - cy; g.save(); g.translate(clamp(W / 2, W - zP * (W - X), zP * X), clamp(H * .56, H - zP * (H - Y), zP * (Y - 17) + 17)); g.scale(zP, zP); g.translate(-X, -Y); } if (this.def.ascensore) drawAscensore(this); else if (this.def.sale9) drawPelo9(cy); else sfondo33(this, () => wd.drawBack()); pulviscolo(true); aria(this.def.id, wd.t, cx, cy, false); pulviscolo(false); veloFiltro(this); this.fumo = null; drawFinestre(this, cx, cy); drawTavola(this, cx, cy); drawDietro(this, cx, cy); drawTribuna(this, cx, cy); if (this.volo) drawCorsie(this); if (this.chase) this.chase.draw(cx, cy);
    if (this.buio9 > 0 && !this.taglio) fade(Math.min(.55, this.buio9 / 60)); // dietro si abbassano le luci: la super si vede bene
    if (!superG()) this.ombre(cx, cy); if (this.boss && this.boss.pass) this.boss.draw(cx, cy);
    pulviscolo(true); for (const e of wd.ents) if (e.deco || e.k || e.trig) disegnaE(this, e, cx, cy); pulviscolo(false);
    drawBinari(this, cx, cy); wd.drawTiles(); drawPozze27(this, cx, cy); this.sottoGag30(cx, cy); sotto33(this, cx, cy); if (this.divi30) this.drawDivi30(cx, cy); sottoSorprese29(this, cx, cy); drawCelle(this, cx, cy); if (superG()) ombreS(this, cx, cy); pulviscolo(true); drawOrme(this, cx, cy); drawMucchi(this, cx, cy); pulviscolo(false); drawTavolaSopra(this, cx, cy); if (!superG()) ombreLunghe(this, cx, cy);
    pulviscolo(true); for (const e of wd.ents) if (!(e.deco || e.k || e.trig) && !e.gone) disegnaE(this, e, cx, cy); pulviscolo(false);
    drawFesta27(this, cx, cy); if (this.boss && !this.boss.pass) { const v33 = bossEpoca33(this); if (v33) conEpoca(v33, () => this.boss.draw(cx, cy)); else this.boss.draw(cx, cy); }
    if (this.vis) sprBody('virgilio/lanterna', this.vis.x - cx, this.vis.y - cy + 1, true);
    drawFantasma(this, cx, cy); dietro26(this, cx, cy); if (this.trans) this.drawTrans(cx, cy); else if (this.entrata) this.drawEntrata(cx, cy); else if (this.corsa) drawCorsa(this, cx, cy); else { const G = gigante(this), sella = mezzo(this) ? mezzo(this).su || 0 : 0; if (sella) { g.save(); g.translate(0, -sella); } if (G > 1) { nitidi(1); g.save(); const X = p.cx - cx, Y = p.feet - cy; g.translate(X, Y); g.scale(G, G); g.translate(-X, -Y); } if (!(p.nasc9 > 0)) cade33(this, cx, cy, () => p.draw(cx, cy)); if (G > 1) { g.restore(); nitidi(0); } if (sella) g.restore(); drawMezzo(this, cx, cy); }
    sopraSorprese29(this, cx, cy); this.sopraGag30(cx, cy); sopra33(this, cx, cy); drawNascosti(this, cx, cy); acquaSopra(this, cx, cy); drawVelo(this, cx, cy); drawAmico(this, cx, cy); drawCarriola(this, cx, cy); drawStrade(this, cx, cy); drawTerzineSopra(this, cx, cy); drawMaestro(this, cx, cy); if (!(this.win > 14)) dettiFinestre(this); drawTocchi(this, cx, cy); drawSegreti(this, cx, cy); drawTaglia(this, cx, cy); if (this.soloFoto) { drawSopra(this, cx, cy); pulviscolo(true); drawShots(this, cx, cy); pulviscolo(false); wd.drawParts(); ariaS(this.def.id, wd.t, cx, cy); return; } drawGelo(this, cx, cy); drawSpeciale(this, cx, cy); drawSopra(this, cx, cy); pulviscolo(true); drawShots(this, cx, cy); pulviscolo(false); wd.drawParts(); ariaS(this.def.id, wd.t, cx, cy);
    if (superG()) { luceS(this, cx, cy); primoPianoS(this, cx); veloS(); }
    if (wd.darkA > .1) { const V = p.who === 'virgilio', L = [[p.cx - cx, p.cy - cy, V ? 104 : 44]]; if (p.partner === 'virgilio' && p.trail[0]) L.push([p.trail[0].x - cx, p.trail[0].y - 20 - cy, 40]); { const l = luceAmico(this); if (l) L.push([l[0] - cx, l[1] - cy, 62]); } for (const s of wd.shots) L.push([s.x + 5 - cx, s.y + 5 - cy, 14]); darkness(L, wd.darkA); }
    if (!this.taglio && !this.finale) { const R9 = [], E9 = this.etich9 && this.t - this.etich9[3] < 3 ? this.etich9 : null; for (let i = this.pops.length - 1; i >= 0; i--) { const q = this.pops[i], n = q.s.length * 8, x = clamp(q.x - cx - n / 2, 4, Math.max(4, W - n - 4)), y9 = q.y - cy, y = Math.max(32, E9 && x < E9[0] + E9[2] && x + n > E9[0] && Math.abs(y9 - E9[1]) < 11 ? E9[1] - 12 : y9); if (q.x - cx <= -24 || q.x - cx >= W + 24 || R9.some(r => x < r[0] + r[2] + 2 && x + n + 2 > r[0] && Math.abs(y - r[1]) < 9)) continue; R9.push([x, y, n]); if (q.t < 60 || (q.t >> 2) & 1) scritta9(q.s, x, y, q.c); } }
    if (this.imp > 0 && !p.dead) this.drawImpreca(cx, cy); if (this.flash > 0) fade(Math.min(.35, this.flash / 24)); if (MODI.neve || this.def.nevica) { pulviscolo(true); neve(this.t, cx); pulviscolo(false); } if (this.win > 14) this.festa();
    if (this.fumo2) { const f = this.fumo2; if (--f.t < 0 || f.e.gone) this.fumo2 = null; else { f.n += 1; this.fumo = { x: f.e.x + 8 - cx, y: f.e.y - 6 - cy, s: f.s, n: f.n, f: f.f }; } }
    if (this.fumo && !this.scheda && save.testi === 'striscia') drawPuntini(this.fumo, this.t);
    if (!this.taglio && !this.finale) drawOno(this, cx, cy); drawPelo(this, cx, cy); drawFreccia(this, cx, cy); if (zP > 1) g.restore(); if (p.dead && p.dead < 400) drawSvieni(save.svenimento, p.dead - 26 > 0 && p.ground ? p.dead - 26 : save.svenimento === 'lento' ? p.dead : 0, p.cx - cx, p.feet - cy + 1, this.t, W, H, p.who + (p.who === 'bea' ? '/colpito' : '/svenuto')); lenteScena(this); pellicola33(this); if (this.boss && this.boss.drawBuio) this.boss.drawBuio(cx, cy); drawConsigli(this, cx, cy); stringi31(true); this.hud(); drawSezione(this); drawLegge(this); drawMagia(this); hudAscensore(this); hudStrade(this); hudViaggio(this); drawLista(this); drawVeloce(this); drawIncontri(this); if (!this.boss) drawPercorso(this); if (this.finale) { this.drawFinale(cx, cy); return; } if (this.sguardi) { this.drawSguardi(); return; } if (this.taglio) { this.drawTaglio(); return; } if (!this.talk && !this.win && !p.dead) { drawStriscia(this); } drawFoglio(this);
    if (!this.talk && !this.trans && !p.dead && !this.win) {
      if (this.def.palestra && !this.guida) this.drawLezione();
    }
    if (save.trucchi.hitbox) riquadri(this, cx, cy);
    if (this.talk) this.talk.draw(); if (this.domanda) this.domanda.draw();
    const r9 = save.svenimento ? 66 : 0; if (this.faintMsg && p.dead > 60 + r9) { const l = wrap('«' + this.faintMsg + '»', 34); panel(16, 58, W - 32, 34 + l.length * 10, 'r'); l.forEach((s, i) => textC(s, 66 + i * 10, 'w')); textC('SVENIMENTO N. ' + save.faints, 72 + l.length * 10, 'y'); if (this.voto && p.dead > 90 + r9) { const v = this.voto; panel(16, 104, W - 32, 48, 'y', 'n'); text(v.nome.slice(0, 26), 26, 111, 'c'); for (let i = 0; i < 5; i++) text('*', 26 + i * 9, 121, i < v.stelle ? 'y' : 'd'); v.righe.forEach((s, i) => text(s, 26, 131 + i * 9, 'w')); } }
    if (this.win > CONTO9) { this.drawConto(); drawOb(this, CONTO9); }
    if (this.pause) this.drawPause();
  }
  // Resoconto a fine livello: prima si balla, poi si contano i punti.
  drawConto() {
    // Compatto e in alto: chi festeggia si vede sempre. Le righe arrivano una alla volta.
    const t = this.win - CONTO9, oO = this.ob9 && this.ob9.r, h = oO ? 84 : 46, y = ALTO + 3 - Math.max(0, 12 - t) * 10, R = [['PUNTI', String(this.score)], ['COLPI', this.hits ? String(this.hits) : 'NESSUNO!'], ['PAGINE', nPagine(this.def.id) + ' DI 3'], ['TOPPA', save.patches[this.def.id] ? 'PRESA' : 'NO']];
    panel(8, y, 304, h, 'y', 'n'); textC(this.tappa && this.tappa < 3 ? 'TAPPA ' + this.tappa + ' DI 3 FATTA!' : this.arena || !this.def.arena ? 'LIVELLO SUPERATO!' : 'ARRIVA IL BOSS…', y + 7, 'y'); R.forEach(([a, b], i) => { if (t > 16 + i * 16) { const x = i & 1 ? 166 : 18, Y = y + 20 + (i >> 1) * 11; text(a, x, Y, 'l'); text(b, x + 136 - b.length * 8, Y, 'w'); } }); if (this.record && t > 84 && (t >> 4) & 1) { const s = 'RECORD!'; text(s, 302 - s.length * 8, y + 7, 'p'); }
    if (t > 90) { const s = 'AVANTI', X = W - 12 - s.length * 8, o = (t >> 4) & 1, w = tastoW('a'); rect(X - w - 7, H - 17, s.length * 8 + w + 15, 14, 'k'); tasto('a', X - w - 4, H - 15); text(s, X + 2, H - 13, o ? 'y' : 'w'); }
  }
  hud() {
    const p = this.p, B = this.def.id; rect(0, 0, W, 17, 'k'); rect(0, 16, W, 1, B === 'paradiso' ? 'y' : B === 'selva' ? 'g' : 'r');
    // Chi guida, cuori, tacche di rima e terzine pronte.
    const e = p.dead ? (p.who === 'dante' ? 4 : p.who === 'bea' ? 7 : 5) : p.hurtT > 0 ? (p.who === 'dante' ? 7 : p.who === 'bea' ? 2 : 4) : p.angel > 0 ? 5 : p.hp === 1 && p.maxHp > 1 && (this.t >> 5) & 1 ? (p.who === 'dante' ? 5 : 3) : umore9(p, this);
    rect(1, 0, 26, 24, 'k'); rect(2, 1, 24, 22, 'w'); rect(3, 2, 22, 20, p.who === 'bea' ? 'p' : p.who === 'dante' ? 'o' : 'c'); sprPart('ritratti/' + p.who + e, p.who === 'bea' ? 5 : 4, p.who === 'bea' ? 10 : 7, 22, 20, 3, 2);
    for (let i = 0; i < p.maxHp; i++) { const q = p.hp === 1 && i === 0 && (this.t >> 3) & 1; spr('cuore' + (i < p.hp ? 1 : 0), 30 + i * 9, 4 - (q ? 1 : 0)); }
    const x = 34 + p.maxHp * 9; for (let i = 0; i < 3; i++) { rect(x + i * 6, 4, 5, 8, 'l'); rect(x + i * 6 + 1, 5, 3, 6, i < p.rime % 3 ? 'y' : 'k'); }
    for (let i = 0; i < 3; i++) if (i < p.terz) spr('onda0', x + 21 + i * 11, 4 + ((this.t >> 3) % 6 === i ? -1 : 0)); else rect(x + 25 + i * 11, 7, 2, 2, 'd');
    // Noia di Virgilio, vento in arrivo, sfida, tempo della stanza, trucchi.
    if (this.boss && p.partner === 'virgilio') { rect(156, 16, 18, 4, 'k'); rect(157, 17, 16, 2, 'd'); rect(157, 17, Math.round(16 * this.noia), 2, this.noia > .8 && (this.t >> 3) & 1 ? 'w' : 'c'); }
    const vn = this.def.treno ? 0 : this.avvento || Math.sign(this.wd.vento); if (vn && ((this.t >> 3) & 1 || !this.avvento)) { const f = vn > 0 ? '>' : '<'; rect(132, 20, 56, 11, 'k'); text('VENTO', vn > 0 ? 136 : 146, 22, this.avvento ? 'y' : 'p'); for (let i = 0; i < 4; i++) { const X = vn > 0 ? 178 + i : 142 - i; rect(X, 22 + i, 1, 8 - i * 2, 'w'); } }
    if (this.sfida) { const s = 'DA BATTERE ' + this.sfida.p; rect(W - s.length * 8 - 4, 18, s.length * 8 + 4, 10, 'k'); text(s, W - s.length * 8 - 2, 19, this.score > this.sfida.p ? 'g' : 'p'); }
    if (this.def.stanza) { const q = Math.max(0, this.tempoS / (this.tempoM || 1200)); rect(60, H - 13, 200, 10, 'k'); rect(61, H - 12, 198, 8, 'w'); rect(62, H - 11, Math.round(196 * q), 6, q < .25 && (this.t >> 2) & 1 ? 'r' : 'u'); }
    if (barando()) { rect(0, H - 9, 58, 9, 'k'); text('TRUCCHI', 1, H - 8, 'p'); }
    if (this.obol) { rect(x + 56, 3, 9, 10, 'o'); rect(x + 57, 4, 7, 8, 'y'); }
    // Compagno di squadra.
    if (p.partner) { rect(156, 1, 18, 14, 'l'); rect(157, 2, 16, 12, 'n'); sprPart('ritratti/' + p.partner + 0, 8, 8, 16, 12, 157, 2); }
    // Pagine, fiorini, punti.
    const n = save.pages[B] || 0; for (let k = 0; k < 3; k++) { rect(180 + k * 8, 4, 7, 9, 'd'); rect(181 + k * 8, 5, 5, 7, n >> k & 1 ? 'e' : 'k'); }
    spr('soldo', 208, 3); text(String(save.florins), 217, 4, 'w');
    const pt = String(this.score).padStart(6, '0'); text(pt, W - 50, 4, this.comboT > 60 && (this.t >> 2) & 1 ? 'y' : 'w');
    if (this.combo > 1 && this.comboT > 0) { rect(W - 50, 13, 48 * this.comboT / 110, 2, 'yorp'[Math.min(3, this.combo - 2)]); }
    if (this.boss) { const b = this.boss, X = 60 + b.name.length * 8 + 6, n = b.max * 6; rect(54, H - 18, X + n + 6 - 54, 15, 'k'); text(b.name, 60, H - 14, 'w'); rect(X - 1, H - 15, n + 1, 9, 'd'); for (let i = 0; i < b.max; i++) rect(X + i * 6, H - 14, 5, 7, i < b.hp ? 'r' : 'k'); }
  }
  // La trasformazione di Beatrice: buio, raggi, chitarra al cielo, fulmine.
  drawTrans(cx, cy) {
    const p = this.p, t = p.trans, X = p.cx - cx, Y = p.feet - cy, gx = X + p.face * 15, gy = Y - 46;
    fade(Math.min(.75, t / 24));
    if (t > 22) for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + t * .02, l = Math.min(150, (t - 22) * 4); for (let d = 18; d < l; d += 6) rect(gx + Math.cos(a) * d, gy + Math.sin(a) * d, 3, 3, i & 1 ? 'y' : t > 70 ? 'w' : 'o'); }
    if (t > 70 && t < 104) { if (t < 78) { g.globalAlpha = (78 - t) / 20; rect(0, 0, W, H, 'w'); g.globalAlpha = 1; } drawBolt(gx, gy - 6, t); drawBolt(gx + 3, gy - 6, t + 3); }
    if (t < 104) p.draw(cx, cy); else { const f = 'bea/vola' + ((t >> 3) & 1); sprBody(f, X, Y - Math.min(10, (t - 104) / 2), p.face < 0, t < 112 ? PAL.w : null); }
    if (t > 30 && t < 124) { const l = ['PER LE CORDE', 'DEL CIELO!']; const n = (t - 30) >> 1; l.forEach((s, i) => { const k = s.slice(0, Math.max(0, n - i * 12)); bigText(k, W / 2 - s.length * 8, 24 + i * 18, t > 70 && t & 2 ? 'w' : 'y'); }); }
  }
  drawPause() { fade(.5); const o = this.vociPausa(); panel(6, 11, 308, o.length > 9 ? 126 : 110); textC('PAUSA', 18, 'y'); lavagna(this); o.forEach(([s, , via], i) => { const [x, y, w, h] = this.casellaP(i), on = i === this.pause.i; rect(x, y, w, h, 'k'); rect(x + 1, y + 1, w - 2, h - 2, on ? via ? '#701008' : '#50287c' : via ? '#2c1018' : '#1c1430'); if (on) { rect(x + 1, y + 1, w - 2, 1, via ? 'r' : 'p'); spr('cursore', x + 4, y + (h >> 1) - 4); } if (on && via && this.pause.si) s = 'SICURO? PREMI ANCORA'; if (via) textC(s, y + (h >> 1) - 4, on ? (this.pause.si ? 'y' : 'w') : 'l'); else text(s, x + 18, y + (h >> 1) - 4, on ? 'w' : 'l'); }); }
}

export const CONTO9 = 190; // quando compare il resoconto: prima c'è la festa
export function startLevel(i, n) { if (!save.interi) { const k = n || 1; const via = () => new CartaTappa(i, k, () => { const g2 = new Play(i, { tappa: k }); g2.entra(); if (stelle('terzina')) g2.p.terz = Math.max(1, g2.p.terz); if (stelle('alloro')) g2.p.shield = true; return g2; }); return k === 1 ? new Copertina(i, () => passaTavola(i, via)) : via(); } const d = LEVELS[i]; return new Card(d, () => { const g2 = new Play(i); g2.entra(); if (stelle('terzina')) g2.p.terz = Math.max(1, g2.p.terz); if (stelle('alloro')) g2.p.shield = true; return g2; }); }

// ---------- caricamento ----------
export const CREDITO = '© 2026-2027 ADONIS4U';
const TIPS = ['ACCORDO LA CHITARRA…', 'SVEGLIO VIRGILIO…', 'SCALDO L\'INFERNO…', 'SMARRISCO LA DIRITTA VIA…', 'LUCIDO L\'AUREOLA…', 'PAGO CARONTE…', 'PRONTI!'];
// Dopo la sigla: la sfida ricevuta per link, oppure il fumetto che racconta l'inizio.
export function dopoCarico29() { const f = app.dopoSigla; app.dopoSigla = null; return f ? f() : new Fumetto(); }
// Lo schermo nero sotto all'apertura a tutta pagina (0.1.29): aspetta e basta.
export class Nero29 { constructor() { this.cinema = true; app.ui = 'menu'; } tap() { return false; } step() { if (window.DCWApertura && DCWApertura.aperta() && (hit.a || hit.start)) DCWApertura.entra(); } draw() { rect(0, 0, W, H, 'k'); } }
export class Loading {
  constructor() { this.cinema = true; this.t = 0; this.p = 0; app.ui = 'menu'; }
  tap() { return true; }
  step() {
    this.t++; if (this.p < 100) { if (this.t % 30 > 6) this.p = Math.min(100, this.p + .75); return; }
    this.w = (this.w || 0) + 1; if (hit.a || hit.b || hit.start || this.w > 240) { initAudio(); sfx('riff'); go(this.poi29 || dopoCarico29); }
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
export const scaldaStoria31 = () => scalda(PANELS.map(p => 'sfondi/' + p.img));
const PANELS = [
  { img: 'fumetto1', cap: 'FIRENZE, TANTO TEMPO FA…', dur: 330, say: [[24, 'parla', 'BLA BLA BLA ♥', 22, 28, 'd', 'bla'], [84, 'parla', 'BLA BLA… E BLA!', 14, 28, 'd', 'bla'], [140, 'grida', 'BLAAA! ♥♥♥', 26, 26, 'd', 'bla'], [196, 'boato', 'DRAAANG!', 96, 60, '', 'riff'], [250, 'pensa', 'UFFA…', 150, 44, 'r', 'bla2']] },
  { img: 'fumetto2', cap: 'POI, IN PARADISO…', dur: 330, say: [[20, 'parla', 'PLIN', 6, 36, 'd', 'plin'], [40, 'parla', 'PLIN', 250, 36, 'g', 'plin'], [76, 'grida', 'GRRR! #@&%!', 26, 26, 'g', 'bla2'], [136, 'grida', 'GNNNN! #%@!', 150, 26, 'g', 'bla'], [200, 'boato', 'STRAP!', 112, 30, '', 'botta'], [256, 'parla', 'PLIN', 6, 36, 'd', 'plin']] },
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
  constructor() { this.cinema = true; this.i = 0; this.t = 0; app.ui = 'menu'; play('fumetto'); this.shake = 0; scaldaStoria31(); }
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
    if (t < 240 || (t >> 5) & 1) { const w = tastoW('start'); rect(W - 52 - w, H - 17, 48 + w, 14, 'k'); text(dueM('SALTA', 'SKIP'), W - 48 - w, H - 13, 'w'); tasto('start', W - 5 - w, H - 15); }
  }
}

// ---------- titolo ----------
// In basso, nella schermata nuova: il pulsante che respira e il credito.
function fine22(t) { const s = app.tocco ? 'TOCCA PER INIZIARE' : 'PREMI PER INIZIARE', w = s.length * 8 + 16, x = (W - w) >> 1, y = 155 + Math.round(Math.sin(t * .08)); if (t > 60) { rect(x - 1, y - 1, w + 2, 15, 'k'); rect(x, y, w, 13, (t >> 5) & 1 ? '#a01c08' : '#701008'); rect(x, y, w, 1, 'y'); rect(x, y + 12, w, 1, 'o'); textC(s, y + 3, (t >> 4) & 1 ? 'w' : 'y'); } g.globalAlpha = .72; rect(0, 170, W, 10, 'k'); g.globalAlpha = 1; textC(CREDITO, 171, 'l'); }
export class Title {
  get tasti() { return this.menu ? { a: 'APRI', b: this.pag ? 'INDIETRO' : 'TITOLO' } : { a: 'INIZIA' }; }
  constructor(pag) { this.t = 0; this.i = 0; this.zl = .72; this.menu = !!pag; this.pag = pag || ''; app.ui = 'menu'; play('titolo'); this.stars = Array.from({ length: 40 }, () => [rnd(W), rnd(110), rnd(3) | 0]); }
  // Una voce grande in cima (il viaggio) e sotto due colonne: si legge e si tocca bene anche sul telefono.
  casella(i) { if (!this.pag && i === 0) return [8, 61, 304, 24]; const n = this.opts().length - (this.pag ? 0 : 1), k = this.pag ? i : i - 1, righe = Math.ceil(n / 2), y0 = this.pag ? 66 : 88, h = Math.min(24, Math.floor((178 - y0) / Math.max(righe, 1))); return [8 + (k & 1) * 154, y0 + (k >> 1) * h, 150, h - 3]; }
  tap(x, y) { if (this.menu) { const k = this.opts().findIndex((_, i) => { const [a, b, w, h] = this.casella(i); return x >= a && x < a + w && y >= b - 1 && y <= b + h + 1; }); if (k < 0) { if (y < 58) { if (this.pag) this.torna(); return false; } return false; } if (k !== this.i) this.sure = false; this.i = k; } return true; }
  torna() { this.pag = ''; this.i = 0; sfx('menu'); }
  opts() {
    if (this.pag === 'RICORDI') return ['TROFEI', 'ALBUM', 'INCONTRI', 'ENCICLOPEDIA', 'OROSCOPO', 'MUSICA', 'MUSEO', 'BACHECA', 'LETTERE', 'POSTA DEI BOSS', 'COPERTINE', 'DIARIO', 'CINEMA', 'SVENIMENTI', 'SFONDI']; if (this.pag === 'GIOCHI') return ['SALA GIOCHI', 'TRE MINUTI', 'LIVELLI PLUS', 'GIRO D\'ONORE', 'COMPAGNI', 'TORNEO', 'PASSEGGIATA ZEN']; if (this.pag === 'ALTRO') return this.altro();
    const o = save.level > 0 || tappaMax(0) > 1 ? ['CONTINUA', 'NUOVA PARTITA', 'PARTITE', 'GIOCHI', ...(DEMO ? [] : ['IN 3D']), 'BOTTEGA'] : ['GIOCA', 'GUIDA', 'GIOCHI', ...(DEMO ? [] : ['IN 3D'])]; o.push('RICORDI', 'LABORATORIO'); if (vestiti29() || SKINS.some(s => (save.own || {})[s.id])) o.push('ARMADIO'); if (o[0] === 'CONTINUA') o.push('GUIDA'); o.push('OPZIONI'); if (this.altro().length) o.push(this.altro().length === 1 ? this.altro()[0] : 'ALTRO'); return o;
  }
  altro() { const o = []; if (save.chiavi26) o.push('CHIAVI'); if (save.officina) o.push('OFFICINA'); if (app.nube) o.push('SALVATAGGIO'); if (nube.nuova) o.push('NOVITÀ ' + nube.nuova); if (app.esci) o.push('ESCI'); return o; }
  step() {
    this.t++; this.zl += ((this.menu ? .42 : .72) - this.zl) * .18; if (!this.menu && this.t > 1300) { this.t = 0; go(() => app.sigla ? app.sigla() : new Fumetto()); return; }
    if (!this.menu) { if (hit.a || hit.start || hit.b) { initAudio(); this.menu = true; sfx('riff'); } return; }
    if (hit.b && !hit.a) { if (this.pag) this.torna(); else { this.menu = false; this.t = 61; sfx('menu'); } return; }
    if (hit.down || hit.right || hit.up || hit.left) this.sure = false; const o = this.opts(), n = o.length, z = this.pag ? 0 : 1, k = this.i - z; if (k < 0) { if (hit.down) { this.i = z; sfx('menu'); } else if (hit.right) { this.i = z + 1; sfx('menu'); } else if (hit.up) { this.i = n - 1; sfx('menu'); } else if (hit.left) { this.i = z; sfx('menu'); } } else { const m = n - z; if (hit.right || hit.left) { this.i = z + Math.min(m - 1, k ^ 1); sfx('menu'); } if (hit.down) { this.i = k + 2 < m ? this.i + 2 : (k >> 1) < ((m - 1) >> 1) ? n - 1 : z ? 0 : k & 1; sfx('menu'); } if (hit.up) { this.i = k > 1 ? this.i - 2 : z ? 0 : n - 1; sfx('menu'); } } this.i = clamp(this.i, 0, n - 1);
    if (hit.a || hit.start) { sfx('ok'); this.apre(o[this.i]); }
  }
  apre(s) {
    const T = () => new Title(this.pag || 'RICORDI');
    if ((s === 'CONTINUA' && !save.graficaScelta) || s === 'GIOCA' || s === 'DAVVERO?') { const via = () => { save.graficaScelta = 1; this.graf9 = 1; this.apre(s); }; if (!this.graf9) { go(() => new SceltaGrafica(s === 'CONTINUA' ? via : () => go(() => new SceltaGrado(via, () => new Title())), () => new Title())); return; } } if (s === 'CONTINUA') go(() => manca9() ? new Riassunto(() => new MapScene()) : new MapScene()); else if (s === 'TRE MINUTI') go(() => partiVeloce()); else if (s === 'LIVELLI PLUS') go(() => new app.Plus()); else if (s === 'GIRO D\'ONORE') go(() => new Giro(T)); else if (s === 'ENCICLOPEDIA') go(() => new Enciclopedia(T)); else if (s === 'BACHECA') go(() => new Bacheca(T)); else if (s === 'LETTERE') go(() => new Lettere(T)); else if (s === 'COPERTINE') go(() => new Copertine(T)); else if (s === 'COMPAGNI') go(() => new Compagni(T)); else if (s === 'DIARIO') go(() => new Diario(T)); else if (s === 'CINEMA') go(() => new Sala26(T)); else if (s === 'SVENIMENTI') go(() => new Svenimenti(T)); else if (s === 'SFONDI') go(() => new Sfondi9(T)); else if (s === 'TORNEO') go(() => new Torneo(T)); else if (s === 'PASSEGGIATA ZEN') go(() => new Zen27()); else if (s === 'POSTA DEI BOSS') go(() => new Posta27(T)); else if (s === 'RICORDI' || s === 'ALTRO' || s === 'GIOCHI') { this.pag = s; this.i = 0; } else if (s === 'SALA GIOCHI') go(() => new SalaGiochi()); else if (s === 'BOTTEGA') go(() => new Shop(() => new Title())); else if (s === 'INCONTRI') go(() => new Incontri(T)); else if (s === 'MUSICA') go(() => new Jukebox(T)); else if (s === 'MUSEO') go(() => new Museo(T));
    else if (s === 'IN 3D') { storeSave(); try { location.href = 'tre.html'; } catch (e) { sfx('no'); } } else if (s === 'CHIAVI') go(() => new Chiavi26()); else if (s === 'LABORATORIO') go(() => new Laboratorio()); else if (s === 'ARMADIO') go(() => new Armadio29()); else if (s === 'OPZIONI') go(() => new Options()); else if (s === 'GUIDA') go(() => new app.Guida()); else if (s === 'TROFEI') go(() => new Trofei()); else if (s === 'ALBUM') go(() => new Album()); else if (s === 'OROSCOPO') go(() => new Oroscopo()); else if (s === 'OFFICINA') entraOfficina(() => new Title()); else if (s === 'SALVATAGGIO') go(() => app.nube()); else if (s === 'ESCI') app.esci(); else if (s.startsWith('NOVITÀ')) scaricaNuova(); else if (s === 'NUOVA PARTITA') go(() => new app.Partite('nuova')); else if (s === 'PARTITE') go(() => new app.Partite());
    else { Object.assign(save, { level: 0, faints: 0, florins: 0, pages: {}, patches: {}, score: {}, dischi: {}, gatti: {}, pezzi: 0, plus: {}, battuti: {}, tappa: {}, copie: {}, ob: {}, giro: 0, banca: null, fughe: 0, band: 0, coperte: {}, liuto: 0, puntata: 0, tavole: {}, segreti: {}, gemma: 0, diario: [], pegno: null, sconto: 0, hero: 'dante' }); storeSave(); go(() => new Scelta()); }
  }
  // Lo sfondo: il quadro dei tre regni. Nel Laboratorio si rimettono quelli di prima, anche quello che segue i progressi.
  sfondo() { const v = varia('titolo'); return v === 'cammino' ? ['selva', 'selva', 'acheronte', 'limbo', 'lussuria', 'gola'][save.level] || 'palco' : v || (hasFrame('sfondi/discesa') ? 'discesa' : 'regni'); }
  drawPrima(sf) {
    const pl = sf === 'palco'; if (sf !== 'voragine') { spr('sfondi/' + sf, 0, 0); if (hasFrame('sfondi/strato_' + sf)) { const [, h] = frameSize('sfondi/strato_' + sf); spr('sfondi/strato_' + sf, 0, 168 - h); } if (!pl) aria(sf, this.t, this.t * .4, 0, true); rect(0, 166, W, 14, 'k'); } else for (const [x, y, c] of this.stars) if ((this.t + x * 7) % 90 > 12) rect(x, y, 1, 1, ['w', 'c', 'y'][c]);
    // La voragine: anelli di pietra che scendono, con fiamme.
    if (sf === 'voragine') for (let r = 0; r < 6; r++) { const w = 150 - r * 22, y = 92 + r * 11; for (let a = 0; a < 6.28; a += .06) { const X = 160 + Math.cos(a) * w, Y = y + Math.sin(a) * w * .16; rect(X, Y, 5, 4, Math.sin(a) > 0 ? 'l' : 'd'); rect(X, Y + 3, 5, 1, 'k'); } if (r < 5) for (const s of [-1, 1]) { const X = 160 + s * w * .86, Y = y - 4, f = ((this.t >> 3) + r) & 1; rect(X - 2, Y - 6 - f, 5, 8 + f, 'r'); rect(X - 1, Y - 4 - f, 3, 6 + f, 'o'); rect(X, Y - 2, 1, 4, 'y'); } }
    if (this.menu) return; if (pl) { const b = (this.t >> 4) & 1; ['boss/diavolo', 'comparse/gufo', 'nemici/scagnozzo', 'comparse/pecora'].forEach((f, i) => sprFeet(f + ((b + i) & 1), 22 + i * 26 + (i > 1 ? 172 : 0), 167 - (((this.t >> 3) + i) & 1) * 2, i < 2)); sprBody('dante/balla' + b, 92, 166); sprBody('virgilio/balla' + (b ^ 1), 226, 166, true); } else sprFeet('dante/svenuto', 66, 166); sprBody('bea/' + (this.t % 260 > 200 ? 'scuote' + ((this.t >> 3) & 1) : 'elettrica'), 160, 156 + ((this.t >> 4) & 1), false); if (!pl) sprBody('virgilio/' + (this.t % 300 > 240 ? 'vergogna' : 'fermo0'), 248, 166, true);
  }
  draw() {
    const t = this.t, sf = this.sfondo(), disc = sf === 'discesa', nuovo = sf === 'regni' || disc, b = t < 60 ? Math.round(Math.max(0, 40 - t) * -3.5) : 0; if (disc) drawDiscesa(t, this.menu); else if (nuovo) drawRegni(t); else this.drawPrima(sf); if (this.menu) fade(.28);
    const q = (this.zl - .42) / .3; if (disc && !this.menu) logoLargo(160, 2 + b, 60 + (t > 44 && t < 52 ? (52 - t) * 1.1 : 0)); else logo(nuovo || this.menu ? 52 + q * 38 : 160, 2 + b, this.zl);
    if (!this.menu) {
      if (nuovo && !disc) { rect(0, 168, W, 12, 'k'); sprBody('dante/' + (t % 340 > 280 ? 'fermo1' : 'fermo0'), 26, 168); sprBody('virgilio/' + (t % 300 > 240 ? 'vergogna' : 'fermo0'), 58, 168); }
      if (disc) { fine22(t); const v = 'V' + VERSIONE + (DEMO ? ' DEMO' : ''); text(v, W - 3 - v.length * 8, 2, DEMO ? 'y' : 'l', 'k'); return; }
      rect(0, 169, W, 11, 'k'); textC(CREDITO, 171, 'l'); if ((t >> 5) & 1 || nuovo) { const y = nuovo ? 144 : 112, k = nuovo ? Math.round(Math.sin(t * .08) * 1.5) : 0; rect(82, y - 4 + k, 156, 16, 'k'); if (nuovo) { rect(83, y - 3 + k, 154, 14, (t >> 5) & 1 ? '#a01c08' : '#601008'); rect(83, y - 3 + k, 154, 1, 'y'); rect(83, y + 10 + k, 154, 1, 'y'); } textC(app.tocco ? 'TOCCA PER INIZIARE' : 'PREMI PER INIZIARE', y + k, 'y'); }
      const v = 'V' + VERSIONE + (DEMO ? ' DEMO' : ''); text(v, W - 4 - v.length * 8, 158, DEMO ? 'y' : 'l', 'k'); return;
    }
    const o = this.opts(), s = o[clamp(this.i, 0, o.length - 1)]; drawVerso(s, 104, 25, 208); text(this.pag || 'IL VIAGGIO', 104, 14, 'w', 'k'); { const v = 'V' + VERSIONE; text(v, W - 6 - v.length * 8, 2, 'l', 'k'); } if (this.pag) { const k = tasto('b', 232, 11); text('INDIETRO', 235 + k, 13, 'l', 'k'); }
    o.forEach((z, i) => { const [x, y, w, h] = this.casella(i); drawVoce(z, x, y, w, h, i === this.i, i === 0 && !this.pag, t); if (i === 0 && z === 'CONTINUA') { const d = doveSei(); text(d, x + w - 10 - d.length * 8, y + (h >> 1) - 3, i === this.i ? 'y' : 'o'); } });
  }
}
// Scritta doppia con bordo, per le grida.
export function bigText(s, x, y, c = 'y', b = 'k') {
  if (!s) return; const key = s + c + b; let im = bigText.c[key];
  if (!im) {
    const zb = superG() ? Math.max(4, fine9) : 1; im = document.createElement('canvas'); im.width = (s.length * 16 + 6) * zb; im.height = 22 * zb; im.z = zb; const z = im.getContext('2d'); z.scale(zb, zb); z.imageSmoothingEnabled = false;
    const put = (col, ox, oy) => { const fc = fontCanvas(PAL[col]); for (let i = 0; i < s.length; i++) { const k = FONT_ORDER.indexOf(s[i]); if (k > 0) z.drawImage(fc, (k % 16) * fc.z * 8, (k >> 4) * fc.z * 8, fc.z * 8, fc.z * 8, i * 16 + ox, oy, 16, 16); } };
    for (const [ox, oy] of [[0, 2], [4, 2], [2, 0], [2, 4], [0, 0], [4, 4], [0, 4], [4, 0], [2, 6], [4, 6]]) put(b, ox, oy);
    put(c, 2, 2); bigText.c[key] = im;
  }
  g.drawImage(im, Math.round(x), Math.round(y), im.width / im.z, 22);
}
bigText.c = {};
// Lettere giganti 4x, ricavate dal font 8x8 con bordo e spessore.
const bigC = {};
// Il logo: quello nuovo dipinto oppure quello delle prime versioni (Opzioni › Schermo › Logo).
export function logo(cx, y, z = 1, k = 9) {
  if (save.logo === 'primo' || !hasFrame('scena/logo')) { const q = z * 1.3; g.save(); g.translate(cx, y); g.scale(q, q); [['DANTE', 80], ['COMEDY', 96], ['WORLD', 80]].forEach(([s, w], i) => { if (k > i * 3) big(s, -w, 2 + i * 23); }); g.restore(); return; }
  if (cartone()) { const m = fonte('titolo/logo')[4]; if (m && m.c30) { logoLargo(cx, y - 1, 70 * z); return; } } // nella Rubber hose c'è il logo vivo
  const f = fonte('scena/logo'), [w, h] = frameSize('scena/logo'); g.save(); g.imageSmoothingEnabled = z !== 1; g.imageSmoothingQuality = 'high'; g.drawImage(f[0], f[1], f[2], w * f[3], h * f[3], Math.round(cx - w * z / 2), Math.round(y), Math.round(w * z), Math.round(h * z)); g.restore(); g.imageSmoothingEnabled = false;
}
// Il logo largo, su due righe, alto h punti.
export function logoLargo(cx, y, h) {
  if (save.logo === 'primo' || !hasFrame('titolo/logo')) { logo(cx, y, h / 120); return; } const f = fonte('titolo/logo'), m = f[4], [a, b] = m && m.c30 ? [m[3], m[4]] : frameSize('titolo/logo'); if (m && m.c30) { const s = Math.sin(app.t * .1); h *= 1.14; y += Math.abs(s) * -1.2; } const w = a * h / b; /* il logo vivo della Rubber hose balla (0.1.31) */ g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(f[0], m ? m[1] : f[1], m ? m[2] : f[2], m ? m[3] : a * f[3], m ? m[4] : b * f[3], cx - w / 2, y, w, h); g.restore(); g.imageSmoothingEnabled = save.grafica === 32;
}
export function big(s, x, y) { const l9 = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.drawImage(bigCanvas(s), Math.round(x), Math.round(y)); g.imageSmoothingEnabled = l9; }
export function bigCanvas(s) {
  if (!bigC[s]) { const c = document.createElement('canvas'); c.width = s.length * 27 + 6; c.height = 30; const q = c.getContext('2d'), t = document.createElement('canvas'); t.width = s.length * 8; t.height = 8; const z = t.getContext('2d'); const f = FRAMES.font; const O = " !\"'(),-./0123456789:;?ABCDEFGHIJKLMNOPQRSTUVWXYZ"; q.imageSmoothingEnabled = false;
    const im = document.createElement('canvas'); im.width = f[2]; im.height = f[3]; im.getContext('2d').drawImage(atlasRef(), f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]);
    for (let i = 0; i < s.length; i++) { const k = O.indexOf(s[i]); z.drawImage(im, (k % 16) * 8, (k >> 4) * 8, 8, 8, i * 8, 0, 8, 8); }
    const d = z.getImageData(0, 0, t.width, 8).data; const px = (col, ox, oy, g2) => { q.fillStyle = col; for (let j = 0; j < 8; j++) for (let i = 0; i < t.width; i++) if (d[(j * t.width + i) * 4 + 3]) q.fillRect(((i >> 3) * 27) + (i & 7) * 3 + ox + 2 - (g2 || 0), j * 3 + oy + 2 - (g2 || 0), 3 + 2 * (g2 || 0), 3 + 2 * (g2 || 0)); };
    px(PAL.k, 0, 3, 2); px(PAL.k, 0, 0, 2); px(PAL.r, 0, 3); px(PAL.y, 0, 0); q.globalCompositeOperation = 'source-atop'; bigC[s] = c; }
  return bigC[s];
}
import { atlas, svuota, nitidi, fine9 } from './core.js';
function atlasRef() { return atlas; }
svuota.push(() => { for (const k in bigC) delete bigC[k]; bigText.c = {}; });

// ---------- mappa ----------
const STOP = [[158, 20], [160, 34], [166, 52], [160, 68], [150, 82], [168, 98], [156, 115], [160, 131], [164, 150], [160, 168]];
export class MapScene {
  get tasti() { return { a: 'GIOCA', b: 'NEGOZIO', c: save.level >= 3 ? 'EROE' : '', d: 'PLUS' }; }
  constructor() { this.t = 0; this.i = Math.min(save.level, LEVELS.length - 1); this.n = tappaMax(this.i) < 3 || this.i < save.level ? tappaMax(this.i) : 3; if (this.i < save.level) this.n = 1; app.ui = 'menu'; play('mappa'); }
  muovi(d) { const j = clamp(this.i + d, 0, 9); if (j === this.i) return; this.i = j; this.n = j < save.level ? 1 : tappaMax(j); sfx('menu'); }
  parte() { if (DEMO && this.i > 1) { sfx('ok'); go(() => new FineDemo()); } else if (this.i < LEVELS.length && this.i <= save.level && (save.interi || this.n <= tappaMax(this.i))) { sfx('ok'); const i = this.i, n = this.n; scalda(['copertine/' + LEVELS[i].id, LEVELS[i].bg]); const via = () => startLevel(i, n), IN = [cutIntro, cutSelva, cutPorta, cutLimbo, cutLussuria, cutGola, cutAvarizia, cutDite, cutMalebolge, cutCocito][i]; go(() => n === 1 && IN && (i === 0 || !save.nointro9) ? IN(via) : via()); } else sfx('no'); }
  swap() { if (save.level < 3) return; save.hero = save.hero === 'bea' ? 'dante' : 'bea'; if (save.hero === 'bea' && !(save.lette || {}).beaMappa) { save.lette = { ...save.lette, beaMappa: 1 }; this.carta = 1; } storeSave(); sfx('ok'); }
  tap(x, y) { if (this.carta) return true; if (x > 214 && y > 18 && y < 38) { go(() => new Plus()); return false; } if (x < 130 && y < 20) { this.swap(); return false; } if (x > 200 && y < 19) { go(() => new Shop()); return false; } if (x < 168 && y > 122) { if (!save.interi && y > 152) { const k = clamp(Math.floor((x - 8) / 52), 0, 2) + 1; if (k !== this.n) { this.n = k; sfx('menu'); return false; } } return true; } let b = 0; STOP.forEach((s, k) => { if (Math.abs(s[1] - y) < Math.abs(STOP[b][1] - y)) b = k; }); if (b === this.i) return true; this.muovi(b - this.i); return false; }
  step() {
    this.t++; if (this.carta) { if (++this.carta > 16 && (hit.a || hit.b || hit.c || hit.start)) { this.carta = 0; sfx('ok'); } return; } if (hit.down) this.muovi(1); if (hit.up) this.muovi(-1); if (save.interi) { if (hit.right) this.muovi(1); if (hit.left) this.muovi(-1); } else { if (hit.right) { if (this.n < 3) { this.n++; sfx('menu'); } else { this.muovi(1); this.n = 1; } } if (hit.left) { if (this.n > 1) { this.n--; sfx('menu'); } else if (this.i > 0) { this.muovi(-1); this.n = 3; } } }
    if (hit.start) { go(() => new Title()); return; } if (hit.c) this.swap();
    if (hit.d) { sfx('ok'); go(() => new Plus()); return; }
    if (hit.b) { sfx('ok'); go(() => new Shop()); return; }
    if (hit.a) this.parte();
  }
  draw() {
    spr('sfondi/mappa', 0, 0); const [x, y] = STOP[this.i];
    STOP.forEach(([a, b], k) => { if (k <= save.level && k < LEVELS.length) { rect(a - 2, b - 2, 5, 5, 'k'); rect(a - 1, b - 1, 3, 3, k < save.level ? 'g' : 'y'); } });
    if ((this.t >> 3) & 1) { rect(x - 5, y - 5, 11, 11, 'k'); rect(x - 4, y - 4, 9, 9, 'w'); rect(x - 3, y - 3, 7, 7, 'r'); }
    const chiuso = DEMO && this.i > 1, open = this.i < LEVELS.length && this.i <= save.level && !chiuso, d = PLAN[this.i], id = this.i < LEVELS.length ? LEVELS[this.i].id : '';
    if (save.interi || !open) { panel(4, 140, 112, 36, open ? 'y' : 'd'); text(String(this.i), 12, 147, 'y'); wrap(d[0], 11).forEach((s, k) => text(s, 24, 147 + k * 9, open ? 'w' : 'l')); if (d[0].length < 12 && open) { const k = tasto('a', 12, 158); text('GIOCA', 14 + k, 160, 'c'); if (save.score[id]) text(String(save.score[id]), 24, 160 - 11, 'y'); } if (d[0].length < 12 && !open) text(chiuso ? 'NON IN DEMO' : this.i < LEVELS.length ? 'CHIUSO' : 'IN ARRIVO', 24, 160, 'd'); }
    else { // Le tre tappe del cerchio, una accanto all'altra.
      panel(4, 122, 164, 55, 'y', 'n'); text(this.i + '. ' + d[0], 11, 127, 'y'); text(nomeTappa(this.i, this.n).slice(0, 19), 11, 139, 'w'); const mx = tappaMax(this.i);
      for (let k = 1; k <= 3; k++) { const X = 10 + (k - 1) * 52, on = k === this.n, ok = k <= mx, fatta = this.i < save.level || k < mx; rect(X, 152, 48, 21, on ? ((this.t >> 3) & 1 ? 'w' : 'y') : 'k'); rect(X + 1, 153, 46, 19, 'k'); rect(X + 2, 154, 44, 17, ok ? (k === 2 ? 'm' : k === 3 ? 'R' : 'n') : 'd'); if (!ok) { rect(X + 20, 161, 9, 7, 'k'); rect(X + 21, 162, 7, 5, 'l'); rect(X + 22, 157, 5, 5, 'k'); rect(X + 23, 158, 3, 4, 'd'); continue; } if (k < 3) bigText(String(k), X + 16, 155, on ? 'y' : 'l'); else { rect(X + 16, 155, 16, 10, 'k'); rect(X + 17, 155, 14, 10, on ? 'w' : 'l'); rect(X + 19, 159, 4, 4, 'k'); rect(X + 25, 159, 4, 4, 'k'); rect(X + 19, 165, 10, 4, on ? 'w' : 'l'); for (let z = 0; z < 3; z++) rect(X + 21 + z * 3, 166, 1, 3, 'k'); } { const ob = fatti9(this.i, k); for (let z = 0; z < 3; z++) { rect(X + 4, 156 + z * 5, 5, 4, 'k'); rect(X + 5, 156 + z * 5, 3, 3, ob >> z & 1 ? 'y' : 'l'); } } if (fatta) { rect(X + 42, 151, 6, 6, 'k'); rect(X + 43, 152, 4, 4, 'g'); } }
      if (save.score[id]) text(String(save.score[id]), 164 - String(save.score[id]).length * 8, 139, 'o', 'k');
    }
    if (id) { const n = save.pages[id] || 0; for (let k = 0; k < 3; k++) { rect(228 + k * 12, 146, 9, 11, 'k'); rect(229 + k * 12, 147, 7, 9, n >> k & 1 ? 'e' : 'd'); } if (save.patches[id]) spr('icone/toppa', 268, 143); if (save.gatti[id]) spr('icone/zampa', 286, 144); if (save.dischi[id]) spr('icone/disco', 302, 144); text('PAGINE', 228, 162, 'l', 'k'); }
    { const w = tastoW('b'); rect(W - 66 - w, 1, 65 + w, 17, 'k'); tasto('b', W - 62 - w, 4); text('BOTTEGA', W - 58, 6, 'w'); } { const w = tastoW('d'); rect(W - 66 - w, 19, 65 + w, 17, 'k'); tasto('d', W - 62 - w, 22); text('PLUS', W - 58, 24, 'p'); } if (save.level >= 3) { const w = save.hero === 'bea' ? 'bea' : 'dante'; { rect(1, 1, tastoW('c') + 74, 17, 'k'); const k = tasto('c', 4, 4); text(w === 'bea' ? 'BEATRICE' : 'DANTE', 7 + k, 6, 'y'); if (w === 'bea') { rect(1, 18, 130, 11, 'k'); text('LA SUA VERSIONE', 5, 20, 'p'); } } if (this.i > 0 && open) sprBody(w + '/corsa' + ((this.t >> 3) & 3), 24, 72, false); }
    if (this.carta) { fade(.6); panel(14, 30, W - 28, 122, 'p', 'n'); rect(17, 33, W - 34, 15, 'k'); textC('LA VERSIONE DI BEATRICE', 37, 'y'); rect(22, 54, 76, 74, 'm'); for (let i = 0; i < 6; i++) rect(26 + i * 13, 54, 3, 74, i % 5 ? 'l' : 'k'); sprBody('bea/elettrica', 60, 126); wrap('NELLA STORIA È PRIGIONIERA. QUI LA RACCONTA LEI: STESSI LUOGHI, MA CON LA CHITARRA. È UN EXTRA, NON CAMBIA LA STORIA DI DANTE.', 23).forEach((s, i) => text(s, 106, 55 + i * 11, 'w')); const k = tastoW('a'); tasto('a', W - 106 - k, 136); text('HO CAPITO', W - 102, 138, (this.t >> 4) & 1 ? 'w' : 'y'); }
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
  { id: 'maestro', n: 'DANTE IN BIANCO', c: 0, w: 'dante', lock: 'edizione2', come: 'TROVA TUTTE LE 18 PAGINE.', map: [['#d82800', '#fcfcfc'], ['#881400', '#a0a0a8']] },
  { id: 'plettro', n: 'BEATRICE D\'ORO', c: 0, w: 'bea', lock: 'duello', come: 'VINCI IL DUELLO COL PLETTRO D\'ORO.', map: [['#3c3c50', '#e48418'], ['#fcfcfc', '#f8d838']] },
  { id: 'gatto', n: 'TOGA TIGRATA', c: 0, w: 'virgilio', lock: 'gatti', come: 'FINISCI IL TETTO DEI GATTI.', map: [['#fcfcfc', '#e48418']] },
  { id: 'rockstar', n: 'ROCKSTAR ROSSA', c: 0, w: 'bea', lock: 'toppe', come: 'TROVA TUTTE E TRE LE TOPPE PUNK.', map: [['#3c3c50', '#d82800'], ['#fcfcfc', '#181868']] },
];
export class Shop {
  constructor(back) { this.back = back || (() => new MapScene()); this.t = 0; this.i = 0; save.own = save.own || {}; save.wear = save.wear || {}; play('dolce'); app.ui = 'menu'; this.msg = 'MERCE USATA POCHISSIMO. DA GENTE MOLTO MORTA.'; }
  get tasti() { return { a: 'COMPRA', b: 'ESCI', c: 'DISCHI', d: 'ARMI' }; }
  tap(x, y) { if (x < 60 && y > 60 && y < 126) { go(() => new Jukebox(this.back)); return false; } if (x < 140 && y > 16 && y < 44) { go(() => new Borsa(() => new Shop(this.back))); return false; } const k = Math.floor((y - 17) / 10); if (x > 146 && k >= 0 && k < SKINS.length) { if (this.i === k) return true; this.i = k; sfx('menu'); return false; } if (y > 154 && x > 200) go(this.back); return false; }
  step() {
    this.t++; if (hit.b || hit.start) { sfx('menu'); go(this.back); return; } if (hit.c) { sfx('ok'); go(() => new Jukebox(this.back)); return; } if (hit.d) { sfx('ok'); go(() => new Borsa(() => new Shop(this.back))); return; }
    if (hit.down || hit.right) { this.i = (this.i + 1) % SKINS.length; sfx('menu'); } if (hit.up || hit.left) { this.i = (this.i + SKINS.length - 1) % SKINS.length; sfx('menu'); }
    if (hit.a) { const s = SKINS[this.i]; if (s.lock && !sbloccato(s.lock)) { this.msg = 'NON È IN VENDITA. ' + s.come; sfx('no'); } else if (s.id === 'base') { save.wear = {}; applySkins(); this.msg = 'TORNATO NORMALE. CHE NOIA.'; sfx('ok'); } else if (save.own[s.id]) { indossa29(s.w, save.wear[s.w] === s.id ? null : s.id); this.msg = save.wear[s.w] ? 'TI STA A PENNELLO. CIOÈ A PIXEL.' : 'TOLTO. NIENTE RIMBORSO.'; sfx('ok'); } else if (save.florins >= s.c) { save.florins -= s.c; indossa29(s.w, s.id); this.msg = 'VENDUTO! LO TOGLI QUI, O DALL\'ARMADIO NEL MENU.'; sfx('fiorino'); } else { this.msg = 'MANCANO I FIORINI. IO NON FACCIO CREDITO AI VIVI.'; sfx('no'); } storeSave(); }
  }
  draw() {
    spr('sfondi/acheronte', 0, 0); for (let x = 0; x < W; x += 32) { sprPart('acheronte_top', 0, 0, 32, 16, x, 120); sprPart('acheronte_fill', 0, 0, 32, 32, x, 136); sprPart('acheronte_fill', 0, 0, 32, 32, x, 168); }
    sprFeet('scena/bottega', 74, 121); spr('boss/caronte0', 100, 76); sprFeet('scena/jukebox', 22, 121 - ((this.t >> 4) & 1)); { const k = tasto('c', 4, 60); text('MUSICA', 6 + k, 62, 'y', 'k'); } { const k = tasto('d', 4, 24); text('ARMI E OGGETTI', 6 + k, 26, 'c', 'k'); } const s = SKINS[this.i]; const w = s.id === 'base' ? 'dante' : s.w; sprBody(w + '/' + (w === 'virgilio' ? 'corsa' + ((this.t >> 4) & 1) : 'corsa' + ((this.t >> 3) & 3)), 24, 158, false);
    panel(146, 8, 168, 118, 'y'); SKINS.forEach((q, i) => { const no = q.lock && !sbloccato(q.lock), own = !no && (q.c === 0 || save.own[q.id]), on = save.wear[q.w] === q.id; text(no ? '???' : q.n.slice(0, 15), 162, 15 + i * 10, i === this.i ? 'w' : own ? 'c' : 'l'); if (no) text('-', 290, 15 + i * 10, 'r'); else if (!own) text(String(q.c), 290, 15 + i * 10, 'y'); else if (on) text('*', 290, 15 + i * 10, 'g'); if (i === this.i) spr('cursore', 151, 15 + i * 10); });
    panel(50, 128, 264, 46); wrap(this.msg, 30).forEach((l, i) => text(l, 60, 136 + i * 10, 'w')); text('FIORINI: ' + save.florins, 60, 160, 'y'); { const w = tastoW('b'); text('ESCI', 306 - 32, 160, 'l'); tasto('b', 306 - 36 - w, 158); }
  }
}
// Gli abiti cambiano i colori direttamente nel foglio degli sprite, come un cambio di tavolozza. Prima si montano varianti e pacchetti.
export function applySkins() { sincrono30(() => rifai()); mettiZ(); if (save.grafica === 32 && !SUP) accendiSuper(); const [c, q] = componi(); for (const s of SKINS) if (s.map.length && save.wear && save.wear[s.w] === s.id) { ricolora(q, s.w + '/', s.map); ricolora(q, 'ritratti/' + s.w, s.map); } coloreChitarra(ricolora, q); mettiGemma(); monta(c); applicaTesti(); }
// Battute, frasi da svenimento e musiche dei pacchetti accesi. Quelle del gioco restano da parte e tornano appena si spegne il pacchetto.
export const VOCI_DI = {}, CIBI = {}; // battute e cibo di un solo cerchio, dai pacchetti
const TESTI_VERI = {}, SVENI_VERI = FAINT_LINES.slice();
app.rifaiTesti = () => applicaTesti();
function applicaTesti() {
  for (const k in TESTI_VERI) { const [w, m] = k.split('.'); if (TESTI_VERI[k]) VOCI[w][m] = TESTI_VERI[k]; else delete VOCI[w][m]; delete TESTI_VERI[k]; }
  FAINT_LINES.length = 0; togliBrani(); const S = [], U = {}; for (const k in VOCI_DI) delete VOCI_DI[k]; for (const k in CIBI) delete CIBI[k]; for (const p of [...attivi(), ...paccoGemma()]) { for (const w in p.voci) for (const m in p.voci[w]) { const k = w + '.' + m; if (!(k in TESTI_VERI)) TESTI_VERI[k] = VOCI[w][m] || null; VOCI[w][m] = [...(TESTI_VERI[k] === VOCI[w][m] ? [] : VOCI[w][m]), ...p.voci[w][m]]; } S.push(...p.svenimenti); for (const l in p.vociDi) { const Z = VOCI_DI[l] = VOCI_DI[l] || {}; for (const w in p.vociDi[l]) Z[w] = { ...(Z[w] || {}), ...p.vociDi[l][w] }; } Object.assign(CIBI, p.cibo); Object.assign(U, p.suoni); for (const n in p.brani) nuovoBrano(n, p.brani[n]); }
  FAINT_LINES.push(...(S.length ? S : SVENI_VERI)); montaSuoni(U);
}
// ---------- opzioni ----------
const OPZ_BASE = { no33: null, modo16: '', testo31: '', nohd31: false, noarmi31: false, corpo31: 0, spigoli31: 0, lezioni31: '', nogag30: false, nosuoni30: false, pad30: 0, skin30: 0, tasti30: 0, nodivi30: false, cart30: 0, film30: '', nograffi30: false, fermo30: false, nogrammo30: false, font30: false, noiride30: false, unsolo29: false, noscala29: false, nociamb29: false, nozia29: false, noattori29: false, apertura29: '', foglio29: '', festa29: '', dire29: '', dada29: '', posti29: '', sicura29: '', passi27: '', disegni27: '', corpo27: '', lettere27: '', suD27: false, noscom27: false, nobarz27: false, noassem27: false, notrad27: false, nofesta27: false, nopozze27: false, nofilm26: false, nosotto26: false, noscatto: false, duri26: false, secco26: false, codaferma: false, nometeo: false, norisate: false, nofantasma: false, nospot: false, noorme: false, colori23: '', nasov: '', misura: '', misuraP: '', noepoche: false, nominuto: false, noscontrino: false, nobolletta: false, noreclami: false, nofigo: false, consumo: false, novibterra: false, luci: '', nodavanti: false, leggera: 1, nointro9: false, barra: '', vestebar: '', skin: '', pad: 'classico', nopassi: false, nofacce: false, vestitirotti: false, nofinestre: false, nolunghe: false, nostorie: false, notavole: false, nonatura: false, nocoro: false, noremix: false, svenimento: '',  nofreccia: false, contorni: 1, percorso: 1, nozoom: false, nosogni: false, interi: 0, pad: '', padfx: 1, testi: '', legenda: 1, sp: {}, nonovita: false, fissa: false, nopiani: false, noombre: false, nopunk: false, mus: 4, fx: 4, mute: false, fill: false, frame: true, scan: false, still: false, vib: true, easy: false, grado: 2, grafica: 8, logo: '', schede: 1 };
export function applyOpz() { setVol(save.mus, save.fx); setMute(save.mute); mettiColori(); if (app.fit) app.fit(); }
// Opzioni in quattro pagine con righe alte, comode anche col dito.
// Le aperture (src/apertura.html): a caso, una fissa, o quella di una volta.
export const APERTURE29 = [['', 'A CASO FRA TUTTE'], ['mie', 'SOLO LA MIA GRAFICA'], ['tuffo', 'FUMETTO: IL TUFFO'], ['barca', 'FUMETTO: LA BARCA'], ['concerto', 'FUMETTO: IL CONCERTO'], ['porta', 'FUMETTO: LA PORTA'], ['libro', 'FUMETTO: IL LIBRO'], ['stelle', 'FUMETTO: LE STELLE'], ['otto-porta', '8 BIT: LA PORTA'], ['otto-volo', '8 BIT: IL VOLO'], ['otto-masso', '8 BIT: IL MASSO'], ['otto-gigante', '8 BIT: IL GIGANTE'], ['sedici-ponte', '16 BIT: IL PONTE'], ['sedici-temporale', '16 BIT: PIOVONO PANINI'], ['sedici-traghetto', '16 BIT: IL TRAGHETTO'], ['sedici-fuga', '16 BIT: LA FUGA'], ['super-giostra', '2.5D: LA GIOSTRA'], ['super-guinzaglio', '2.5D: LA PASSEGGIATA'], ['super-ascensore', '2.5D: L\'ASCENSORE'], ['super-ghiaccio', '2.5D: SUL GHIACCIO'], ['cartone', 'RUBBER HOSE: LA MARCIA'], ['cartone-barca', 'RUBBER HOSE: LA BARCA'], ['cartone-concerto', 'RUBBER HOSE: IL CONCERTO'], ['cartone-caduta', 'RUBBER HOSE: LA CADUTA'], ['prima', 'COME PRIMA']];
const PAG_OPZ = ['SCHERMO', 'SUONO', 'GIOCO', 'PAD', 'TASTI'];
export class Options {
  get tasti() { return { a: 'CAMBIA', b: 'ESCI', c: 'PAGINA' }; }
  constructor(back) { this.i = 0; this.t = 0; this.pg = 0; this.back = back || (() => new Title()); this.make(); }
  make() {
    const sn = (n, k, inv) => ({ n, v: () => (save[k] ? !inv : inv) ? 'SÌ' : 'NO', f: () => { save[k] = !save[k]; } }), vol = (n, k) => ({ n, vol: k, f: (d = 1) => { save[k] = d > 0 && save[k] >= 5 ? (this.giro ? 0 : 5) : clamp(save[k] + d, 0, 5); } });
    this.P = [[
      { n: 'LINGUA (LANGUAGE)', forte: 1, v: () => !menuInglese() === !inglese() ? (menuInglese() ? 'ENGLISH' : 'ITALIANO') : 'ITALIANO + ENGLISH', f: () => { const me = this; go(() => new SceltaLingua27(() => me)); } }, { n: 'GRAFICA', forte: 1, v: () => (GRAFICHE.find(q => q.v === graficaOra()) || GRAFICHE[1]).n, f: () => this.trasforma() }, ...(graficaOra() === 16 ? [{ n: 'TIPO DI 16 BIT', v: () => ({ '': '16 BIT', filtro: '16 BIT (FILTRO 2X)', cartuccia: '16 BIT DA CARTUCCIA' })[save.modo16 || ''], f: d => { const L = ['', 'filtro', 'cartuccia']; save.modo16 = L[(L.indexOf(save.modo16 || '') + (d || 1) + 3) % 3]; rifai(); } }] : []), ...(graficaOra() < 30 ? [{ n: 'LETTERE', v: () => ({ '': 'A DUE TONI', netti: 'PIXEL NETTI', tondi: 'TONDE (FILTRO 2X)' })[save.testo31 || ''], f: d => { const L = ['', 'netti', 'tondi']; save.testo31 = L[(L.indexOf(save.testo31 || '') + (d || 1) + 3) % 3]; rifai(); } }] : []), { n: 'PELLICOLA DEL CARTONE', v: () => film30()[1], f: d => { const i = FILM30.indexOf(film30()); save.film30 = FILM30[(i + (d || 1) + FILM30.length) % FILM30.length][0]; } }, { n: 'GRAFFI SULLA PELLICOLA', v: () => save.nograffi30 ? 'NO' : 'SÌ', f: () => { save.nograffi30 = !save.nograffi30; } }, { n: 'ORCHESTRINA E GRAMMOFONO', v: () => save.nogrammo30 ? 'NO' : 'SÌ', f: () => { save.nogrammo30 = !save.nogrammo30; suono30(); } }, { n: 'SCRITTE A MANO', v: () => save.font30 ? 'NO' : 'SÌ', f: () => { save.font30 = !save.font30; rifai(); } }, { n: 'IRIDE E CARTELLI MUTI', v: () => save.noiride30 ? 'NO' : 'SÌ', f: () => { save.noiride30 = !save.noiride30; } }, { n: 'TUTTO BALLA A TEMPO', v: () => save.fermo30 ? 'NO' : 'SÌ', f: () => { save.fermo30 = !save.fermo30; } }, { n: 'COPERTINA', v: () => skinOra().n, f: d => cambiaSkin(d || 1) }, { n: 'LUCI ATTORNO', v: () => luciOra().n, f: d => cambiaLuci(d || 1) }, { n: 'NASO DI VIRGILIO', v: () => ({ '': 'NUOVO', nasone: 'GIGANTE', prima: 'DI PRIMA' })[save.nasov || ''], f: d => { const L = ['', 'nasone', 'prima']; save.nasov = L[(L.indexOf(save.nasov || '') + (d || 1) + 3) % 3]; naso9(); rifai(); } }, { n: 'APERTURA DEL GIOCO', v: () => (APERTURE29.find(q => q[0] === (save.apertura29 || '')) || APERTURE29[0])[1], f: d => { const i = APERTURE29.findIndex(q => q[0] === (save.apertura29 || '')); save.apertura29 = APERTURE29[(i + (d || 1) + APERTURE29.length) % APERTURE29.length][0]; } }, { n: 'GUARDA L\'APERTURA', f: () => { if (save.apertura29 === 'prima') { const me = this; go(() => { const q = new Loading(); q.poi29 = () => me; return q; }); } else if (window.DCWApertura) DCWApertura.mostra(save.apertura29 || ''); } }, { n: 'LOGO', v: () => save.logo === 'primo' ? 'IL PRIMO' : 'NUOVO', f: () => { save.logo = save.logo === 'primo' ? '' : 'primo'; } }, { n: 'ARMADIO: VESTITI E COLORI', v: () => vestiti29() ? 'CAMBIATI' : 'DI SERIE', f: () => { const me = this; go(() => new Armadio29(() => me)); } }, { n: 'ICONA DELL\'APP', v: () => iconaOra26()[1], f: () => { const me = this; go(() => new SceltaIcona26(() => me)); } },
      ...(app.full ? [{ n: 'SCHERMO INTERO', v: () => app.isFull() ? 'SÌ' : 'NO', f: () => app.full() }] : []), { n: 'IMMAGINE', v: () => save.fill ? 'ALLARGATA' : 'INTERA', f: () => { save.fill = !save.fill; } }, { n: 'COLORI PIÙ CHIARI', v: () => nomeColori(), f: d => cambiaColori(d || 1) }, ...(app.tocco ? [] : [{ n: 'MISURA DELLO SCHERMO', v: () => nomeMisura(), f: d => cambiaMisura(d || 1) }]), sn('CORNICE DA SALA GIOCHI', 'frame'), sn('LINEE DA TV', 'scan'), sn('SCOSSE DELLO SCHERMO', 'still', true), sn('PRIMI PIANI NELLE SUPER', 'nopiani', true)],
    [vol('MUSICA', 'mus'), vol('EFFETTI', 'fx'), sn('SENZA AUDIO', 'mute'), sn('MUSICA PUNK CON BEATRICE', 'nopunk', true)],
    [{ n: 'DIFFICOLTÀ', forte: 1, v: () => GRADI[grado9()].n, f: d => mettiGrado((grado9() + (d || 1) + 4) % 4) }, { n: 'PASSAGGI FRA LE SCHERMATE', v: () => passaggio27()[1], f: d => { const i = PASSAGGI27.indexOf(passaggio27()); save.passi27 = PASSAGGI27[(i + (d || 1) + 3) % 3][0]; } }, { n: 'FOGLIO DEI PASSAGGI', v: () => save.foglio29 ? 'COME PRIMA' : 'DIPINTO', f: () => { save.foglio29 = save.foglio29 ? '' : 'prima'; } }, { n: 'INTRODUZIONI DEI LIVELLI', v: () => save.nointro9 ? 'NO' : 'SÌ', f: () => { save.nointro9 = !save.nointro9; } }, sn('DIFFICOLTÀ CHE SI ADATTA', 'fissa', true), { n: 'SCHEDE CHE SPIEGANO', v: () => save.schede === 0 ? 'NO' : 'SÌ', f: () => { save.schede = save.schede === 0 ? 1 : 0; } }, { n: 'RIVEDI TUTTE LE SCHEDE', f: () => { save.lette = {}; save.superViste = {}; save.schede = 1; this.dico('RICOMINCIANO'); } }, { n: 'ALTRI AIUTI…', f: () => { this.P[2] = this.aiuti9(); this.i = 0; } }, { n: 'SCENE E CARATTERE…', f: () => { this.P[2] = this.scene9(); this.i = 0; } }, { n: 'RISATE E SORPRESE…', f: () => { this.P[2] = this.risate9(); this.i = 0; } }, sn('VIBRAZIONE', 'vib'), sn('AVVISI DALLA RETE', 'nonovita', true), { n: 'LIVELLI', v: () => save.interi ? 'INTERI' : 'IN TRE TAPPE', f: () => { save.interi = save.interi ? 0 : 1; } }],
    [{ n: 'COMANDI SUL TELEFONO', v: () => padOra().n, f: d => cambiaPad(d || 1) }, { n: 'CROCE O LEVETTA', v: () => direOra().v ? direOra().n : 'DEL PAD', f: d => cambiaDire(d || 1) }, { n: 'PRESA DA', v: () => (daPad29() || { n: 'QUESTO PAD' }).n, f: d => cambiaDada(d || 1) }, { n: 'POSTO DEI TASTI', v: () => postinOra().n, f: d => cambiaPosti(d || 1) }, { n: 'SUPER E MOSSA', v: () => sicuraOra().n, f: d => cambiaSicura(d || 1) }, { n: 'BARRA IN ALTO', v: () => ({ '': 'STRETTA + META', liscia: 'STRETTA', grande: 'GRANDE', sotto: 'GRANDE + META' })[barraOra().v], f: d => cambiaBarra(d || 1) }, { n: 'VESTITO DELLA BARRA', v: () => vesteBarra().n, f: d => cambiaVeste(d || 1) }, { n: 'LETTERE SUI TASTI', v: () => LETTERE27.find(q => q[0] === lettere27())[1], f: d => { const i = LETTERE27.findIndex(q => q[0] === lettere27()); save.lettere27 = LETTERE27[(i + (d || 1) + LETTERE27.length) % LETTERE27.length][0]; } }, { n: 'OGGETTO ANCHE CON SU E SUPER', v: () => save.suD27 ? 'SÌ' : 'NO', f: () => { save.suD27 = !save.suD27; } }, { n: 'EFFETTI DEL PAD', v: () => save.padfx === 0 ? 'NO' : 'SÌ', f: () => { save.padfx = save.padfx === 0 ? 1 : 0; } }, { n: 'TESTI IN GIOCO', v: () => save.testi === 'striscia' ? 'STRISCIA' : 'FUMETTI', f: () => { save.testi = save.testi === 'striscia' ? '' : 'striscia'; } }, { n: 'LEGENDA DEI TASTI (PC)', v: () => save.legenda === 0 ? 'NO' : 'SÌ', f: () => { save.legenda = save.legenda === 0 ? 1 : 0; } }, ...['dante', 'virgilio', 'bea'].map(w => ({ n: 'SPECIALE ' + (w === 'bea' ? 'BEATRICE' : w.toUpperCase()), v: () => { const n = speciale(w).n; return n.length > 16 ? n.split(' ')[0] : n; }, f: d => cambiaSpeciale(w, d || 1) }))],
    [{ n: '', tasti: 1 }]];
  }
  scene9() { const si = (n, k) => ({ n, v: () => save[k] ? 'NO' : 'SÌ', f: () => { save[k] = !save[k]; } }); return [{ n: 'TORNA INDIETRO', forte: 1, f: () => { this.make(); this.i = 0; } }, si('CAMMINATE COL CARATTERE', 'nopassi'), si('FACCE CHE REAGISCONO', 'nofacce'), si('CODA DI BEATRICE AL VENTO', 'codaferma'), { n: 'VESTITI CHE SI ROVINANO', v: () => save.vestitirotti ? 'SÌ' : 'NO', f: () => { save.vestitirotti = !save.vestitirotti; } }, si('FINESTRE ABITATE', 'nofinestre'), si('COSE DAVANTI (SUPER 2.5D)', 'nodavanti'), si('ARMI GIGANTI COL GIGANTE', 'noarmi31'), ...(fine9 || save.nohd31 ? [si('DISEGNI FINI SUL COMPUTER', 'nohd31')] : []), { n: 'SPIGOLI DEL TERRENO', v: () => save.spigoli31 ? 'DRITTI, COME PRIMA' : 'TONDI', f: () => { save.spigoli31 = save.spigoli31 ? 0 : 1; rifai(); } }, { n: 'SUPER PIÙ LEGGERA SE FATICA', v: () => save.leggera === 0 ? 'NO' : 'SÌ', f: () => { save.leggera = save.leggera === 0 ? 1 : 0; mettiLeggera(0); } }, si('OMBRE LUNGHE', 'nolunghe'), si('IMPRONTE CHE RESTANO', 'noorme'), si('STORIA A PUNTATE', 'nostorie'), si('TAVOLE A FUMETTI', 'notavole'), si('SUONI DELLA NATURA', 'nonatura'), si('CORO DEI NEMICI', 'nocoro'), { n: 'FESTA DI FINE LIVELLO', v: () => ({ '': 'PALCHETTO', prima: 'COME PRIMA', no: 'NO' })[save.festa29 || ''], f: d => { const L = ['', 'prima', 'no']; save.festa29 = L[(L.indexOf(save.festa29 || '') + (d || 1) + 3) % 3]; } }, si('REMIX DEI LIVELLI', 'noremix')]; }
  gag33() { return [{ n: 'TORNA INDIETRO', forte: 1, f: () => { this.P[2] = this.risate9(); this.i = 0; } }, { n: 'TUTTE ACCESE', f: () => { save.no33 = null; this.dico('ACCESE!'); } }, { n: 'TUTTE SPENTE', f: () => { save.no33 = Object.fromEntries(VOCI33.map(v => [v[0], 1])); this.dico('SPENTE!'); } }, ...VOCI33.map(([k, n]) => ({ n, v: () => save.no33 && save.no33[k] ? 'NO' : 'SÌ', f: () => gira33(k) }))]; }
  risate9() { const si = (n, k) => ({ n, v: () => save[k] ? 'NO' : 'SÌ', f: () => { save[k] = !save[k]; } }); return [{ n: 'TORNA INDIETRO', forte: 1, f: () => { this.make(); this.i = 0; } }, si('LA GRAFICA IMPAZZISCE', 'noepoche'), si('REGOLA DEL MINUTO', 'nominuto'), si('SCONTRINO DEI DANNI', 'noscontrino'), si('BOLLETTA DELLA LANTERNA', 'nobolletta'), si('UFFICIO RECLAMI', 'noreclami'), si('PREVISIONI DEL TEMPO', 'nometeo'), si('RISATE REGISTRATE', 'norisate'), si('IL TUO FANTASMA', 'nofantasma'), { n: 'CANCELLA I FANTASMI', f: () => { cancella23(); this.dico('SVANITI!'); } }, si('INTERMEZZI FRA LE TAPPE', 'nospot'), si('DANTE FA IL FIGO', 'nofigo'), si('VIRGILIO SCOMMETTE', 'noscom27'), si('BARZELLETTE DI VIRGILIO', 'nobarz27'), si('ASSEMBLEA DEI NEMICI', 'noassem27'), si('TRADUTTORE DEI MOSTRI', 'notrad27'), si('COMPLEANNI DEI NEMICI', 'nofesta27'), si('POZZANGHERE', 'nopozze27'), si('SCALA MOBILE VIVA', 'noscala29'), si('CIAMBELLA DI SALVATAGGIO', 'nociamb29'), si('LA ZIA DI DANTE', 'nozia29'), si('GAG DEL CARTONE', 'nogag30'), { n: 'ALTRE GAG DEL CARTONE…', f: () => { this.P[2] = this.gag33(); this.i = 0; } }, si('SUONI DEL CARTONE', 'nosuoni30'), si('GENTE DELL\'EPOCA (CARTONE)', 'nodivi30'), si('ARRIVI DA VERO ATTORE', 'noattori29'), si('IL TERRENO VIBRA', 'novibterra'), { n: 'TASTI CHE SI CONSUMANO', v: () => save.consumo ? 'SÌ' : 'NO', f: () => { save.consumo = !save.consumo; } }, { n: 'RIFAI I TASTI NUOVI', f: () => { save.usura = {}; this.dico('COME NUOVI!'); } }]; }
  aiuti9() { const s0 = (n, k) => ({ n, v: () => save[k] === 0 ? 'NO' : 'SÌ', f: () => { save[k] = save[k] === 0 ? 1 : 0; } }), si = (n, k) => ({ n, v: () => save[k] ? 'NO' : 'SÌ', f: () => { save[k] = !save[k]; } }); return [{ n: 'TORNA INDIETRO', forte: 1, f: () => { this.make(); this.i = 0; } }, { n: 'LEZIONI IN PALESTRA', v: () => ({ '': 'FUORI DAL GIOCO', striscia: 'STRISCIA IN BASSO', ferma: 'STRISCIA FERMA', prima: 'COME PRIMA' })[save.lezioni31 || ''], f: () => { const L = ['', 'striscia', 'ferma', 'prima']; save.lezioni31 = L[(L.indexOf(save.lezioni31 || '') + 1) % 4]; } }, { n: 'APRI LA GUIDA', f: () => { const me = this; go(() => new app.Guida(() => me)); } }, { n: 'TUTTO CON UN TASTO SOLO', v: () => save.unsolo29 ? 'SÌ' : 'NO', f: () => { save.unsolo29 = !save.unsolo29; this.dico(save.unsolo29 ? 'UN TASTO!' : 'COME PRIMA'); } }, si('SCATTO E SUPER VELOCITÀ', 'noscatto'), si('FILM ANIMATI', 'nofilm26'), si('SOTTOTITOLI NEI FILM', 'nosotto26'), si('BORDI GENTILI NEI SALTI', 'duri26'), si('SALTO PIENO COL COLPETTO', 'secco26'), si('FRECCIA SE TI PERDI', 'nofreccia'), s0('CONTORNO D\'ORO', 'contorni'), s0('STRISCIA DEL PERCORSO', 'percorso'), si('ZOOM «PER UN PELO»', 'nozoom'), si('SOGNI QUANDO SVIENI', 'nosogni')]; }
  get r() { return this.P[this.pg]; }
  get su9() { const n = this.r.length; return n <= 9 ? 0 : clamp(Math.min(this.i, n - 1) - 5, 0, n - 9); }
  dico(s) { this.ok = { s, t: 90 }; }
  // Il passaggio da 8 a 16 bit: una lama di luce attraversa lo schermo e dietro di lei tutto è già cambiato.
  trasforma(v) { const c = document.createElement('canvas'); c.width = buf.width; c.height = buf.height; c.getContext('2d').drawImage(buf, 0, 0); this.lama = { c, t: 0 }; const L9 = GRAFICHE.map(q => q.v), i9 = Math.max(0, L9.indexOf(graficaOra())); segnaGrafica(v || L9[(i9 + 1) % L9.length]); storeSave(); rifai(); sfx('riff'); if (app.fit) app.fit(); }
  pagina(d) { if (this.pg === 2) this.make(); this.pg = (this.pg + d + PAG_OPZ.length) % PAG_OPZ.length; this.i = 0; sfx('menu'); }
  tap(x, y) {
    if (y < 22) { if (x > 250) { sfx('menu'); go(this.back); } return false; } if (y < 42) { const k = clamp(Math.floor((x - 5) / 62), 0, 4); if (k !== this.pg) this.pagina(k - this.pg); return false; } if (y > 160) { if (x < 200) { this.i = this.r.length; return true; } return false; }
    if (this.r[0].tasti) return false; const k = Math.floor((y - 45) / 13) + this.su9; if (y < 162 && k >= 0 && k < this.r.length) { if (this.i !== k) sfx('menu'); this.i = k; this.giro = true; return true; } return false;
  }
  step() {
    this.t++; if (this.ok && --this.ok.t < 0) this.ok = null; if (this.lama && ++this.lama.t > 64) this.lama = null;
    const n = this.r.length + 1, q = this.r[this.i]; if (hit.down) { this.i = (this.i + 1) % n; sfx('menu'); } if (hit.up) { this.i = (this.i + n - 1) % n; sfx('menu'); } if (hit.c) this.pagina(1); if (hit.d) this.pagina(-1);
    if (!q) { if (hit.a) { const g0 = save.grafica; Object.assign(save, OPZ_BASE); naso9(); rifai(); if (g0 !== 8) this.trasforma(8); applyOpz(); storeSave(); sfx('ok'); this.dico('FATTO!'); } else if (hit.left || hit.right) this.pagina(hit.left ? -1 : 1); }
    else if (q.tasti || !(q.vol || q.v)) { if (hit.left || hit.right) this.pagina(hit.left ? -1 : 1); else if (hit.a && q.f) { q.f(); storeSave(); sfx('ok'); } }
    else if (hit.a || hit.left || hit.right) { q.f(hit.left ? -1 : 1); applyOpz(); storeSave(); if (!this.lama || this.lama.t > 2) sfx('ok'); } this.giro = false; if (hit.b || hit.start) { sfx('menu'); go(this.back); }
  }
  draw() {
    rect(0, 0, W, H, '#181848'); for (let y = 42; y < H; y += 12) for (let x = (y / 12 & 1) * 12; x < W; x += 24) rect(x, y, 11, 11, '#1c1c50'); rect(0, 0, W, 20, 'k'); text('OPZIONI', 8, 6, 'y'); { const k = tastoW('b'); tasto('b', W - 40 - k, 4); text('ESCI', W - 36, 6, 'w'); } { const k = tastoW('c'); tasto('c', 170 - k, 4); text('PAGINA', 174, 6, 'l'); }
    PAG_OPZ.forEach((s, i) => { const x = 5 + i * 62, su = i === this.pg; rect(x, 22, 60, su ? 20 : 17, su ? 'y' : 'k'); rect(x + 1, 23, 58, su ? 19 : 15, su ? '#881400' : '#28284c'); textC(s, 27, su ? 'w' : 'l', null, x + 30); }); rect(0, 41, W, 1, 'y');
    if (this.r[0].tasti) [['sx', 'dx', 'CAMMINI'], ['su', '', 'PARLI, ENTRI, LEGGI'], ['giu', '', 'TI ABBASSI. CON {sx} {dx} STRISCI'], ['salto', '', 'SALTI (TIENI: PIÙ ALTO)'], ['b', '', 'ATTACCHI (TIENI: COLPO CARICO)'], ['c', '', 'CAMBI PERSONAGGIO'], ['d', '', 'SUPER MOSSA'], ['borsa', '', 'BORSA VELOCE'], ['start', '', 'PAUSA']].forEach(([a, b, s], i) => { const y = 47 + i * 12.6; let x = 14; x += tasto(a, x, y - 2); if (b) tasto(b, x + 1, y - 2); ricco(s, 72, y, 240, i === 7 ? 'y' : 'w'); });
    else this.r.forEach((q, i9) => { const i = i9, y = 45 + (i - this.su9) * 13, su = i === this.i; if (i < this.su9 || i >= this.su9 + 9) return; if (su) rect(6, y, W - 12, 12, '#3c1c50'); const c = su ? 'w' : 'l'; text(q.n, 24, y + 3, q.forte ? (su ? 'w' : 'y') : c); if (su) spr('cursore', 11, y + 3); if (q.vol) for (let k = 0; k < 5; k++) { rect(230 + k * 15, y + 1, 13, 11, 'k'); rect(231 + k * 15, y + 2, 11, 9, k < save[q.vol] ? (su ? 'y' : 'o') : 'd'); } else if (q.v) { const s = q.v(); if (su) { text('<', W - 26 - s.length * 8, y + 3, 'y'); text('>', W - 14, y + 3, 'y'); } text(s, W - 17 - s.length * 8, y + 3, su ? 'y' : 'c'); } });
    if (!this.r[0].tasti && this.r.length > 9) { if (this.su9 > 0) for (let i = 0; i < 4; i++) rect(312 - i, 45 + i, 1 + i * 2, 1, 'y'); if (this.su9 + 9 < this.r.length) for (let i = 0; i < 4; i++) rect(312 - i, 159 - i, 1 + i * 2, 1, 'y'); } const su = this.i === this.r.length; rect(6, 162, 200, 14, su ? '#3c1c50' : 'k'); text('TORNA AL PREDEFINITO', 24, 165, su ? 'w' : 'l'); if (su) spr('cursore', 11, 165); if (this.ok) text(this.ok.s, W - 10 - this.ok.s.length * 8, 165, 'g'); else if (this.r.length < 8) ['dante', 'virgilio', 'bea'].forEach((w, i) => sprBody(w + '/corsa' + ((this.t >> 3) & (w === 'virgilio' ? 1 : 3)), 232 + i * 32, 178));
    if (this.lama) { const q = this.lama, k = q.t / 64, x = Math.round(k * k * (3 - 2 * k) * (W + 30)) - 15; if (x < W) { const X = Math.max(0, x); g.drawImage(q.c, X * 2, 0, q.c.width - X * 2, q.c.height, X, 0, W - X, H); } for (let i = 0; i < 9; i++) { g.globalAlpha = 1 - i / 9; rect(x - i * 2, 0, 2, H, i < 2 ? 'w' : i < 5 ? 'y' : 'o'); } g.globalAlpha = 1; for (let i = 0; i < 14; i++) rect(x - (i * 13 + q.t * 3) % 40, (i * 47 + q.t * 5) % H, 3, 3, i & 1 ? 'y' : 'w'); }
  }
}
// ---------- trofei ----------
export class Trofei {
  get tasti() { return { b: 'ESCI' }; }
  constructor() { this.t = 0; this.i = 0; play('dolce'); }
  get pg() { return Math.floor(this.i / 20); }
  tap(x, y) { if (y < 18) { go(() => new Title()); return false; } if (y > 154) { this.i = ((this.pg + (x < W / 2 ? -1 : 1) + Math.ceil(TROFEI.length / 20)) % Math.ceil(TROFEI.length / 20)) * 20; sfx('menu'); return false; } const k = this.pg * 20 + Math.floor((x - 5) / 31) + Math.floor((y - 24) / 34) * 10; if (y < 94 && k >= 0 && k < TROFEI.length) { this.i = k; sfx('menu'); } return false; }
  step() { this.t++; const n = TROFEI.length, d = (hit.right ? 1 : 0) - (hit.left ? 1 : 0) + (hit.down ? 10 : 0) - (hit.up ? 10 : 0); if (d) { this.i = (this.i + d + n) % n; sfx('menu'); } if (hit.c) { sfx('ok'); go(() => new Classifica(() => new Trofei())); return; } if (hit.b || hit.start || hit.a) { sfx('menu'); go(() => new Title()); } }
  draw() {
    const N = Math.ceil(TROFEI.length / 20), p0 = this.pg * 20; rect(0, 0, W, H, 'n'); const c = TROFEI.filter(q => save.trofei[q[0]]).length; text('TROFEI ' + c + '/' + TROFEI.length + '  PAGINA ' + (this.pg + 1) + '/' + N, 8, 5, 'y'); { const w = tastoW('b'); tasto('b', W - 38 - w, 2); text('ESCI', W - 34, 5, 'l'); }
    { const w = tastoW('c'); tasto('c', 62, 158); text('SVENIMENTI PIÙ STUPIDI', 66 + w, 161, 'c'); }
    TROFEI.slice(p0, p0 + 20).forEach((q, k) => { const i = p0 + k, x = 6 + (k % 10) * 31, y = 26 + Math.floor(k / 10) * 34, ok = save.trofei[q[0]], sel = i === this.i; rect(x, y, 30, 30, sel ? 'w' : 'k'); rect(x + 1, y + 1, 28, 28, sel ? 'y' : ok ? 'o' : 'd'); rect(x + 3, y + 3, 24, 24, ok ? 'e' : 'k'); spr(q[3], x + 7, y + 7, false, ok ? null : PAL.d); });
    const q = TROFEI[this.i], ok = save.trofei[q[0]]; panel(8, 100, W - 16, 50, ok ? 'y' : 'l'); textC(ok ? q[1] : '? ? ?', 110, ok ? 'y' : 'l'); textC(q[2], 124, 'w'); textC(ok ? 'CONQUISTATO' : 'DA CONQUISTARE', 137, ok ? 'g' : 'l'); const s = save.stat; textC('NEMICI ' + (s.nemici || 0) + '  LIBRI ' + (s.libri || 0) + '  PANINI ' + (s.panini || 0), 160, 'l');
  }
}
// ---------- galleria: tutti gli sprite, anche dei livelli futuri ----------
const GAL = [['EROI', ['dante/', 'bea/', 'virgilio/']], ['BOSS', ['boss/']], ['NEMICI', ['nemici/', 'cattivo']], ['COMPARSE', ['comparse/']], ['OGGETTI', ['icone/']], ['SCENE', ['scena/']], ['RITRATTI', ['ritratti/']], ['CERCHI', []]];
const BIO = [['paradiso', 'paradiso'], ['selva', 'selva'], ['acheronte', 'acheronte'], ['limbo', 'limbo'], ['lussuria', 'lussuria'], ['gola', 'gola'], ['avarizia', 'avarizia'], ['dite', 'dite'], ['malebolge', 'malebolge'], ['cocito', 'ghiaccio']];
export class Gallery {
  tap(x, y) { if (y < 18 && x > 200) go(() => new Laboratorio(4)); return y >= 18; }
  constructor() { this.c = 0; this.p = 0; this.t = 0; this.make(); play('dolce'); }
  make() { const [n, pre] = GAL[this.c]; let L = [];
    if (!pre.length) { this.pages = BIO.map(b => ({ bio: b })); return; }
    const k = Object.keys(FRAMES).filter(f => pre.some(x => f.startsWith(x))).sort(); const seen = {};
    for (const f of k) { const m = /^(.*?)(\d)$/.exec(f); const key = m ? m[1] : f; if (seen[key]) seen[key].push(f); else { seen[key] = [f]; L.push(seen[key]); } }
    const pages = []; let pg = [], x = 8, y = 0, h = 0; for (const s of L) { const w = Math.max(...s.map(f => FRAMES[f][2])), hh = Math.max(...s.map(f => FRAMES[f][3])); if (x + w > W - 6) { x = 8; y += h + 4; h = 0; } if (y + hh > 138) { pages.push(pg); pg = []; x = 8; y = 0; h = 0; } pg.push({ s, x, y, w, h: hh }); x += w + 8; h = Math.max(h, hh); } pages.push(pg); this.pages = pages; }
  step() { this.t++; if (hit.start || hit.b) { go(() => new Laboratorio(4)); return; } if (hit.right || hit.a || hit.down) { this.p++; sfx('menu'); if (this.p >= this.pages.length) { this.p = 0; this.c = (this.c + 1) % GAL.length; this.make(); } } if (hit.left || hit.up) { this.p--; sfx('menu'); if (this.p < 0) { this.c = (this.c + GAL.length - 1) % GAL.length; this.make(); this.p = this.pages.length - 1; } } }
  draw() { const pg = this.pages[this.p];
    if (pg.bio) { const [b, bg] = pg.bio; spr('sfondi/' + bg, 0, 0); for (let x = 0; x < W; x += 32) { sprPart(b + '_top', 0, 0, 32, 16, x, 132); sprPart(b + '_fill', 0, 16, 32, 16, x, 148); sprPart(b + '_fill', 0, 0, 32, 32, x, 164); } const i = this.p; textC(PLAN[i][0], 24, 'w', 'k'); textC(PLAN[i][1], 36, 'y', 'k'); }
    else { rect(0, 0, W, H, '#28503c'); for (const e of pg) { const f = e.s[(this.t >> 4) % e.s.length], q = FRAMES[f]; spr(f, e.x + ((e.w - q[2]) >> 1), 24 + e.y + e.h - q[3]); } }
    rect(0, 0, W, 16, 'k'); text(GAL[this.c][0] + ' ' + (this.p + 1) + '/' + this.pages.length, 6, 4, 'y'); { const w = tastoW('b'); tasto('b', W - 38 - w, 2); text('ESCI', W - 34, 4, 'l'); } }
}
// ---------- fine seconda parte ----------
export class Fine {
  constructor() { this.t = 0; play('stelle'); app.ui = 'menu'; }
  step() { this.t++; if (this.t > 90 && (hit.a || hit.start)) go(() => new LibroBianco(() => new Titoli(() => new MapScene()))); }
  draw() { spr('sfondi/stelle', 0, 0); sprFeet('dante/svenuto', 100, 168); sprBody('virgilio/' + (this.t % 240 > 170 ? 'sbadiglia' : 'picnic'), 176, 168, true); sprFeet('nemici/ciacco' + ((this.t >> 5) & 1), 250, 168); sprFeet('comparse/gatto0', 46, 168); sprBody('bea/' + (this.t % 300 > 220 ? 'classica' : 'fermo' + ((this.t >> 5) & 1)), 134, 168, true); textC('E QUINDI USCIMMO A RIVEDER LE STELLE', 24, 'y', 'k'); const n = Object.values(save.pages).reduce((a, b) => a + (b & 1) + (b >> 1 & 1) + (b >> 2 & 1), 0); if (this.t > 40) textC('SVENIMENTI: ' + save.faints, 44, 'w', 'k'); if (this.t > 60) textC('PAGINE PERDUTE: ' + n + ' SU ' + LEVELS.length * 3, 56, 'w', 'k'); if (this.t > 80) textC('TOPPE ' + Object.keys(save.patches).length + ' SU ' + LEVELS.length + ', GATTI ' + Object.keys(save.gatti).length + ' SU ' + LEVELS.length, 68, 'w', 'k'); if (this.t > 110) textC('PROSSIMA FERMATA: IL PURGATORIO. FORSE.', 86, 'c', 'k'); if (this.t > 140) textC('SULLA MAPPA CI SONO I LIVELLI PLUS', 100, 'p', 'k'); textC(CREDITO, 172, 'l', 'k'); }
}
// Fine della dimostrazione: si vede cosa c'è dopo, e la partita continua nel gioco completo.
export class FineDemo {
  constructor() { this.t = 0; this.i = 0; play('stelle'); app.ui = 'menu'; this.o = ['GIOCO COMPLETO', 'RIGIOCA LA DEMO']; }
  tap(x, y) { if (y < 148) return false; this.i = x < W / 2 ? 0 : 1; return true; }
  step() { this.t++; if (hit.left || hit.right) { this.i ^= 1; sfx('menu'); } if (this.t < 60) return; if (hit.b) go(() => new Title()); if (hit.a || hit.start) { sfx('ok'); if (this.i) go(() => new MapScene()); else scaricaNuova(); } }
  draw() {
    rect(0, 0, W, H, 'k'); const S = ['acheronte', 'limbo', 'lussuria', 'gola'], B = ['boss/caronte0', 'boss/minosse1', 'boss/amanti1', 'boss/cerbero0'], N = ['CARONTE', 'MINOSSE', 'AMANTI', 'CERBERO'];
    S.forEach((s, i) => { const x = 6 + i * 78, y = 40 + Math.max(0, 40 + i * 14 - this.t) * 4; rect(x, y, 74, 84, 'y'); g.save(); g.beginPath(); g.rect(x + 1, y + 1, 72, 82); g.clip(); sprPart('sfondi/' + s, 90, 60, 72, 82, x + 1, y + 1); sprFeet(B[i], x + 37, y + 76 - ((this.t >> 4) + i & 1)); g.restore(); textC(N[i].slice(0, 9), y + 88, 'l', null, x + 37); });
    textC('FINE DELLA DEMO. L\'INFERNO CONTINUA!', 12, 'y'); textC('ALTRI OTTO CERCHI, I PLUS E TREDICI BOSS', 24, 'w'); this.o.forEach((s, i) => { const x = i ? 236 : 84; textC(s, 152, i === this.i ? 'w' : 'l', null, x); if (i === this.i) spr('cursore', x - s.length * 4 - 12, 152); }); textC('LA TUA PARTITA RIPRENDE DA QUI', 168, 'c');
  }
}
// Prima partita: chi vuole prova i comandi in palestra, chi non vuole salta.
class Scelta {
  constructor() { this.t = 0; this.i = 0; play('mappa'); this.o = ['SÌ, DUE MINUTI DI PALESTRA', 'NO, PARTO SUBITO']; }
  tap(x, y) { const k = Math.floor((y - 96) / 18); if (k >= 0 && k < 2) { this.i = k; return true; } return false; }
  step() { this.t++; if (hit.down || hit.up || hit.left || hit.right) { this.i ^= 1; sfx('menu'); } if (hit.b) { go(() => new Title()); return; } if (this.t > 16 && (hit.a || hit.start)) { sfx('ok'); if (this.i || hit.start) go(() => conFilm26('fuga', () => cutIntro(() => startLevel(0)))); else go(() => new Play(PALESTRA)); } }
  draw() { spr('sfondi/selva', 0, 0); for (let x = 0; x < W; x += 32) sprPart('selva_top', 0, 0, 32, 16, x, 166); sprBody('dante/balla' + ((this.t >> 4) & 1), 44, 167); sprBody('virgilio/' + (this.t % 200 > 140 ? 'sbadiglia' : 'fermo0'), 278, 167, true); panel(20, 28, 280, 112, 'y', 'n'); textC('PRIMA VOLTA?', 40, 'y'); textC('IN PALESTRA PROVI OGNI TASTO.', 58, 'w'); textC('NESSUNO GUARDA. TRANNE VIRGILIO.', 70, 'l'); this.o.forEach((s, i) => { text(s, 60, 98 + i * 18, i === this.i ? 'w' : 'l'); if (i === this.i) spr('cursore', 48, 98 + i * 18); }); }
}
