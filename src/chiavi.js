// Il mazzo di San Pietro (0.1.26): il super menu di Adonis. Apre qualunque cosa del gioco senza averla guadagnata, e si prova senza toccare i progressi:
// mentre si prova la partita vera è messa da parte e i salvataggi sono fermi; quando si esce torna tutto com'era.
import { g, W, H, rect, text, textC, wrap, panel, spr, sprBody, hit, save, storeSave, ganci, clamp, clearInput, hasFrame } from './core.js';
import { play, sfx, SONGS } from './audio.js';
import { tasto, tastoW } from './quadri.js';
import { LEVELS } from './levels.js';
import { PLUS, STANZE, PALESTRA } from './cerchi.js';
import { tuttiPacchi, modi } from './pacchi.js';
import { app, go, Title, Play, Card, MapScene, cutIntro, cutGate, cutFall, cutCage, cutSelva, cutPorta, cutBarca, cutBand, cutLimbo, cutLussuria, cutGola } from './scenes.js';
import { cutAvarizia, cutDite, cutMalebolge, cutCocito, cutStelle, cutSalva } from './basso.js';
import { CartaTappa } from './tappe.js';
import { Officina, EFFETTI } from './officina.js';
import { GIOCHI, apriGioco } from './giochi.js';
import { INTER23 } from './intermezzi.js';
import { Sigla } from './sigla.js';
import { Titoli, Oroscopo, Classifica } from './scenette.js';
import { Duello } from './duello.js';
import { Cielo, sognoNuovo } from './bonus.js';
import { SalaAttesa, Gemma9 } from './segreti.js';
import { Patentino } from './strade.js';
import { Gabbia, Copertine, LibroBianco, Lettere } from './cella.js';
import { Torneo, Sfondi9 } from './torneo.js';
import { Liuteria, Registratore } from './liuteria.js';
import { Svenimenti } from './carattere.js';
import { Cinema9, Diario } from './vignette.js';
import { Compagni } from './amici.js';
import { Giro } from './finezze.js';
import { Museo, Sartoria } from './laboratorio.js';

// La serratura: sei mosse nel titolo. Qui c'è solo l'impronta, chi la cerca nel codice non la legge.
const DENTI = 0xcda13ff2; let giro26 = [];
const impronta26 = L => { let h = 2166136261; for (const c of L.join('.')) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
export const chiave26 = L => impronta26(L) === DENTI;
export function serratura26() { if (!(app.scene instanceof Title)) { giro26 = []; return; } for (const k of ['up', 'down', 'left', 'right', 'a', 'b', 'c', 'd', 'start']) if (hit[k]) giro26.push(k); if (giro26.length > 6) giro26 = giro26.slice(-6); if (giro26.length === 6 && chiave26(giro26)) { giro26 = []; clearInput(); save.chiavi26 = 1; storeSave(); sfx('tuono'); go(() => new Chiavi26()); } }

// ---------- provare senza toccare niente ----------
let copia26 = null, qui26 = null;
export const inProva26 = () => !!copia26;
function rimetti26() { if (!copia26) return; const c = JSON.parse(copia26); copia26 = null; for (const k in save) if (!(k in c)) delete save[k]; Object.assign(save, c); ganci.muto = false; modi(); storeSave(); }
// Chiude la prova appena si torna alla mappa o al titolo, e riporta al punto del menu da cui si era partiti.
export function veglia26() { if (!copia26) return; const s = app.scene; if (s instanceof MapScene || s instanceof Title) { rimetti26(); clearInput(); app.scene = new Chiavi26(qui26); } }
const TUTTE26 = () => { save.level = LEVELS.length; for (const d of LEVELS) for (const [k, v] of [['pages', 7], ['patches', 1], ['dischi', 1], ['gatti', 1]]) (save[k] = save[k] || {})[d.id] = v; save.trofei = { ...save.trofei, bollo: 1, fiere: 1 }; save.florins = Math.max(save.florins | 0, 500); };

const TAPPE26 = [['1', 'TAPPA 1'], ['2', 'TAPPA 2'], ['3', 'TAPPA 3'], ['B', 'IL BOSS'], ['', 'TUTTO INTERO'], ['F', 'POCO PRIMA DELLA FINE']];
const fine26 = gm => { const L = gm.wd.spawns.filter(z => z.c === 'E'), s = L[0]; if (s) { gm.p.place(s.x - 120, s.y); gm.check = { x: s.x - 120, y: s.y }; if (!gm.p.partner && gm.i > 0) gm.p.partner = 'virgilio'; gm.wd.updateCam(gm.p, true); gm.spawnNear(true); } return gm; };
export class Chiavi26 {
  get tasti() { return { a: 'APRI', b: this.pg === 'casa' ? 'TITOLO' : 'INDIETRO' }; }
  constructor(q) { this.t = 0; this.mem = {}; this.dove = {}; this.pg = 'casa'; this.i = 0; app.ui = 'menu'; play('mappa'); if (q) { this.mem = q.mem; this.dove = q.dove; this.pg = q.pg; this.i = q.i; } this.fai(); }
  // Tutto quello che si apre da qui è una prova: la partita vera aspetta.
  prova(f) { qui26 = { mem: this.mem, dove: this.dove, pg: this.pg, i: this.i }; if (!copia26) { delete save.prima26; copia26 = JSON.stringify(save); } ganci.muto = true; TUTTE26(); save.nospot = true; sfx('ok'); go(f); }
  vai(pg) { this.mem[this.pg] = this.i; this.pg = pg; this.i = this.mem[pg] || 0; this.fai(); sfx('ok'); }
  fai() {
    const V = (n, pg, d, cop) => ({ n, f: () => this.vai(pg), d, freccia: true, cop }), me = () => new Title(), P = this.pg, S = (n, F, d, cop) => ({ n, d, cop, f: () => this.prova(F) }), T = save.trucchi;
    const SI = (n, k, d) => ({ n, d, v: () => T[k] ? 'SÌ' : 'NO', on: () => !!T[k], f: () => { if (T[k]) delete T[k]; else T[k] = 1; modi(); } });
    if (P === 'casa') { this.tit = 'IL MAZZO DI SAN PIETRO'; this.r = [V('LA STORIA', 'storia', 'DIECI CERCHI, TRE TAPPE L\'UNO, E OGNI BOSS DA SOLO. SINISTRA E DESTRA SCELGONO DA DOVE.', 'copertine/paradiso'), V('LIVELLI PLUS E SEGRETI', 'plus', 'TUTTI APERTI, ANCHE QUELLI CHE NON HAI MAI VISTO.', 'copertine/limbo'), V('SALA GIOCHI E SFIDE', 'giochi', 'I MINIGIOCHI, IL TORNEO, IL DUELLO, LA GARA DI SVENIMENTI.', 'copertine/dite'), V('FILMATI E SCENETTE', 'film', 'SIGLA, FILMATI, PUBBLICITÀ FINTE, FINALE, TITOLI DI CODA.', 'copertine/acheronte'), V('STANZE E SORPRESE', 'stanze', 'LIUTERIA, SARTORIA, MUSEO, COPERTINE, CINEMA, LETTERE.', 'copertine/gola'),
      { n: 'APRI TUTTO IL 3D', v: () => this.tre() ? 'SÌ' : 'NO', on: () => this.tre(), d: 'APRE TUTTE LE PORTE DELLA PIAZZA E BEATRICE. PREMI ANCORA PER RIMETTERE COM\'ERA.', cop: 'copertine/malebolge', f: () => this.apriTre() }, { n: 'ENTRA NEL 3D', d: 'SI VA ALLA PAGINA DEL GIOCO IN TRE DIMENSIONI.', cop: 'copertine/malebolge', f: () => { storeSave(); try { location.href = 'tre.html'; } catch (e) { sfx('no'); } } },
      V('TRUCCHI PER LA PROVA', 'trucchi', 'CUORI INFINITI, INVULNERABILE, VOLO. CON I TRUCCHI ACCESI RECORD E TROFEI NON VALGONO.', 'copertine/avarizia'), { n: save.prima ? 'RIMETTI I PROGRESSI' : 'SBLOCCA LA PARTITA', d: save.prima ? 'TORNA A COM\'ERI PRIMA DI SBLOCCARE.' : 'APRE TUTTO ANCHE NELLA PARTITA NORMALE. SI PUÒ ANNULLARE DA QUI, QUANDO VUOI.', cop: 'copertine/cocito', f: () => { Officina.prototype.sblocca.call(this); } }, { n: 'NASCONDI QUESTO MENU', d: 'SPARISCE DAL TITOLO. LA COMBINAZIONE LO RIAPRE.', f: () => { delete save.chiavi26; storeSave(); go(me); } }]; }
    else if (P === 'storia') { this.tit = 'LA STORIA'; this.r = [...LEVELS.map((d, i) => ({ n: d.name, cop: 'copertine/' + d.id, v: () => TAPPE26[this.dove[i] | 0][1], d: 'SINISTRA E DESTRA SCELGONO DA DOVE PARTIRE. I TUOI PROGRESSI NON SI TOCCANO.', f: v => { if (v) { this.dove[i] = ((this.dove[i] | 0) + v + TAPPE26.length) % TAPPE26.length; return; } const c = TAPPE26[this.dove[i] | 0][0]; this.prova(() => c === 'B' ? new Play(i, { arena: true }) : +c ? new CartaTappa(i, +c, () => new Play(i, { tappa: +c })) : c === 'F' ? fine26(new Play(i)) : new Card(d, () => new Play(i))); } })), S('LA PALESTRA', () => new Play(PALESTRA), 'LA PROVA GUIDATA DEI COMANDI.')]; }
    else if (P === 'plus') { this.tit = 'LIVELLI PLUS E SEGRETI'; const X = d => d.patentino ? () => new Patentino(me) : d.sala9 ? () => new SalaAttesa(me) : d.cella ? () => new Gabbia(me) : d.cielo ? () => new Cielo(me) : d.duello ? () => new Duello() : d.sogno ? () => new Play(sognoNuovo()) : () => new Card(d, () => new Play(d)); this.r = [...PLUS.map(d => S(d.name, X(d), d.sub, hasFrame('copertine/' + d.id) ? 'copertine/' + d.id : d.bg)), ...tuttiPacchi().flatMap(p => p.livelli.map(d => S(d.name, X(d), 'DAL PACCHETTO ' + p.nome.toUpperCase(), d.bg))), ...STANZE.map(d => S(d.name, () => { const a = new Play(0); return new Play(d, { torna: a }); }, 'UNA STANZA DENTRO A UN LIBRO.', d.bg))]; }
    else if (P === 'giochi') { this.tit = 'SALA GIOCHI E SFIDE'; this.r = [...GIOCHI.map(q => S(q.n, () => apriGioco(q.id, me), q.d)), S('TORNEO', () => new Torneo(me), 'DA DUE A OTTO GIOCATORI, UNO ALLA VOLTA.'), S('IL DUELLO', () => new Duello(), 'PLETTRO CONTRO FORCONE.'), S('IL PATENTINO', () => new Patentino(me), 'L\'ESAME PER GUIDARE LA BARCA.'), S('LA SALA D\'ATTESA', () => new SalaAttesa(me), 'SI AVANZA QUANDO L\'USCIERE NON GUARDA.'), S('LA GABBIA DI BEATRICE', () => new Gabbia(me), 'LE PROVE PER SCAPPARE.'), S('IL CIELO DA DISEGNARE', () => new Cielo(me), 'SI UNISCONO LE STELLE.'), S('SEI MINUTI: IL GIRO D\'ONORE', () => new Giro(me), 'TUTTI I CERCHI, DI CORSA.')]; }
    else if (P === 'film') { this.tit = 'FILMATI E SCENETTE'; const C = [['IL PROLOGO', cutIntro, 'paradiso'], ['IL CANCELLO', cutGate, 'paradiso'], ['LA CADUTA', cutFall, 'paradiso'], ['LA GABBIA', cutCage, 'selva'], ['LA SELVA', cutSelva, 'selva'], ['LA PORTA', cutPorta, 'acheronte'], ['LA BARCA', cutBarca, 'acheronte'], ['LA BAND', cutBand, 'limbo'], ['IL LIMBO', cutLimbo, 'limbo'], ['LA LUSSURIA', cutLussuria, 'lussuria'], ['LA GOLA', cutGola, 'gola'], ['L\'AVARIZIA', cutAvarizia, 'avarizia'], ['DITE', cutDite, 'dite'], ['MALEBOLGE', cutMalebolge, 'malebolge'], ['COCITO', cutCocito, 'cocito'], ['IL SALVATAGGIO', cutSalva, 'cocito'], ['LE STELLE', cutStelle, 'cocito']]; this.r = [S('LA SIGLA', () => new Sigla(me), 'LA SIGLA DI TESTA.'), ...C.map(([n, f, k]) => S(n, () => f(me), 'FILMATO DELLA STORIA.', 'copertine/' + k)), ...Array.from({ length: INTER23.nSpot }, (_, i) => S('PUBBLICITÀ ' + (i + 1), () => INTER23.spot(i, me), 'PRODOTTI CHE NON ESISTONO.')), ...Array.from({ length: INTER23.nSipario }, (_, i) => S('SIPARIO ' + (i + 1), () => INTER23.sipario(i, me), 'DIETRO LE QUINTE, FRA UNA TAPPA E L\'ALTRA.')), S('IL LIBRO BIANCO', () => new LibroBianco(me), 'IL FINALE DEL FINALE.'), S('TITOLI DI CODA', () => new Titoli(me), 'SI GIOCA ANCHE COI TITOLI.')]; }
    else if (P === 'stanze') { this.tit = 'STANZE E SORPRESE'; this.r = [S('LIUTERIA', () => new Liuteria(me), 'LA CHITARRA SU MISURA.'), S('REGISTRATORE DI RIFF', () => new Registratore(me), 'SI SCRIVE UN RIFF.'), S('SARTORIA', () => new Sartoria(me), 'IL TUO EROE, CAPELLI E CAPPELLI. IN PROVA NON RESTA SALVATO.'), S('PERSONAGGIO SEGRETO', () => new Gemma9(me), 'CHI PARTE AL POSTO DI DANTE?'), S('MUSEO DELLE VERSIONI', () => new Museo(me), 'IL GIOCO DI IERI E DELL\'ALTRO IERI.'), S('COPERTINE', () => new Copertine(me), 'TUTTE LE COPERTINE.'), S('CINEMA', () => new Cinema9(me), 'LE PUNTATE A FUMETTI.'), S('DIARIO DI DANTE', () => new Diario(me), 'QUELLO CHE HA VISSUTO.'), S('LETTERE', () => new Lettere(me), 'LA POSTA DEI NEMICI.'), S('ALBUM DEGLI SVENIMENTI', () => new Svenimenti(me), 'TUTTI I MODI DI CADERE.'), S('COMPAGNI', () => new Compagni(me), 'CHI SI È UNITO ALLA COMITIVA.'), S('SFONDI', () => new Sfondi9(me), 'DA SCARICARE PER IL TELEFONO.'), S('OROSCOPO', () => new Oroscopo(me), 'COSA DICONO LE STELLE, OGGI.'), S('CLASSIFICA', () => new Classifica(me), 'CHI TI HA FATTO SVENIRE DI PIÙ.')]; }
    else if (P === 'trucchi') { this.tit = 'TRUCCHI PER LA PROVA'; this.r = [SI('CUORI INFINITI', 'cuori'), SI('INVULNERABILE', 'eterno'), SI('TERZINE INFINITE', 'terzine'), SI('SALTI INFINITI', 'salti'), SI('VOLO', 'volo', 'TIENI PREMUTO IL SALTO.'), SI('UN COLPO E VIA', 'uncolpo'), { n: 'EFFETTO SULLO SCHERMO', v: () => (EFFETTI.find(q => q[0] === (T.effetto || '')) || EFFETTI[0])[1], on: () => !!T.effetto, f: v => { const i = EFFETTI.findIndex(q => q[0] === (T.effetto || '')); const k = EFFETTI[(i + (v || 1) + EFFETTI.length) % EFFETTI.length][0]; if (k) T.effetto = k; else delete T.effetto; } }, { n: 'SPEGNI TUTTI I TRUCCHI', d: 'TORNA AL GIOCO NORMALE.', f: () => { save.trucchi = {}; modi(); this.fai(); this.msg('TRUCCHI SPENTI'); } }]; }
    if (P !== 'casa') this.r.push({ n: 'INDIETRO', f: () => this.b() }); this.i = clamp(this.i, 0, this.r.length - 1);
  }
  msg(s) { this.ms = { s, t: 110 }; sfx('trofeo'); }
  memo3() { try { return JSON.parse(localStorage.getItem('dcw3') || '{}'); } catch (e) { return {}; } }
  tre() { return !!this.memo3().tutto; }
  apriTre() { const m = this.memo3(); if (m.tutto) { delete m.tutto; if (m.bea26) { delete m.bea26; delete m.bea; } } else { m.tutto = 1; if (!m.bea) { m.bea = 1; m.bea26 = 1; } } try { localStorage.setItem('dcw3', JSON.stringify(m)); } catch (e) { sfx('no'); return; } this.msg(m.tutto ? '3D TUTTO APERTO' : '3D COM\'ERA'); }
  get a() { return clamp(this.i - 5, 0, Math.max(0, this.r.length - 10)); }
  tap(x, y) { if (y < 18) { if (x > 200) this.b(); return false; } const k = Math.floor((y - 24) / 11) + this.a; if (k >= this.a && k < Math.min(this.r.length, this.a + 10)) { if (this.i === k) return true; this.i = k; sfx('menu'); return !!this.r[k].freccia; } return false; }
  b() { sfx('menu'); if (this.pg === 'casa') go(() => new Title()); else this.vai('casa'); }
  step() {
    this.t++; if (this.ms && --this.ms.t < 0) this.ms = null; const n = this.r.length; if (hit.down) { this.i = (this.i + 1) % n; sfx('menu'); } if (hit.up) { this.i = (this.i + n - 1) % n; sfx('menu'); } if (hit.b || hit.start) { this.b(); return; } const q = this.r[this.i];
    if (hit.a) { q.f(0); if (!copia26) storeSave(); } else if (q.v && (hit.left || hit.right)) { sfx('menu'); q.f(hit.left ? -1 : 1); } else if (hit.right || hit.left) { this.i = clamp(this.i + (hit.right ? 10 : -10), 0, n - 1); sfx('menu'); }
  }
  draw() {
    const t = this.t, q = this.r[this.i], a = this.a; rect(0, 0, W, H, '#1c0c34'); for (let i = 0; i < 9; i++) { g.globalAlpha = .1; rect(0, 18 + i * 18 + Math.sin(t * .02 + i) * 4, W, 7, i & 1 ? '#f0b030' : '#8040d0'); } g.globalAlpha = 1;
    // La copertina di quello che si sta per aprire, che scivola da destra.
    if (q.cop && hasFrame(q.cop)) { if (this.ult !== q.cop) { this.ult = q.cop; this.sc = 14; } const k = (this.sc = Math.max(0, (this.sc || 0) - 1)) / 14, x = 202 + k * k * 120; g.save(); rect(x - 2, 22, 116, 66, 'y'); rect(x - 1, 23, 114, 64, 'k'); g.beginPath(); g.rect(x, 24, 112, 62); g.clip(); g.translate(x, 24); g.scale(.35, .35); spr(q.cop, 0, 0); g.restore(); } else { sprBody('boss/pietro' + ((t >> 4) & 1), 258, 92); }
    for (let i = 0; i < 5; i++) { const s = Math.sin(t * .05 + i * .7) * 3, x = 218 + i * 16; rect(x + s, 96, 3, 3, 'y'); rect(x + s, 99, 1, 2, 'o'); rect(x + 2 + s, 99, 1, 2, 'o'); rect(x + s, 101, 3, 3, 'y'); rect(x + 1 + s, 104, 1, 11, i === (t >> 5) % 5 ? 'w' : 'y'); rect(x + 2 + s, 110, 3, 1, 'y'); rect(x + 2 + s, 113, 2, 1, 'y'); } rect(210, 95, 94, 1, 'o');
    rect(0, 0, W, 17, 'k'); rect(0, 16, W, 1, 'y'); text(this.tit, 8, 5, 'y'); { const s = this.pg === 'casa' ? 'ESCI' : 'INDIETRO', w = tastoW('b'); tasto('b', W - 10 - s.length * 8 - w, 2); text(s, W - 6 - s.length * 8, 5, 'l'); }
    this.r.slice(a, a + 10).forEach((z, j) => { const i = a + j, y = 25 + j * 11, sel = i === this.i, on = z.on && z.on(); if (sel) rect(4, y - 2, 192, 11, '#50208c'); text(z.n.slice(0, 22), 18, y, sel ? 'w' : on ? 'y' : 'l'); if (sel) spr('cursore', 7, y); }); if (a > 0) text('…', 186, 18, 'l'); if (a + 10 < this.r.length) text('…', 186, 128, 'l');
    panel(4, 137, W - 8, 40, 'y', 'k'); const testa = q.n.length > 22 || q.v ? (q.n.length > 22 ? q.n : '') : ''; if (q.v) { textC('< ' + q.v() + ' >', 142, q.on && q.on() ? 'y' : 'c'); } const D = wrap((testa ? testa + (q.d ? '. ' : '') : '') + (q.d || (q.v ? '' : 'PREMI PER APRIRE.')), 37).slice(0, q.v ? 2 : 3); D.forEach((s, i) => text(s, 12, (q.v ? 153 : 143) + i * 10, 'w'));
    if (this.ms) { const w = this.ms.s.length * 8 + 20, x = (W - w) >> 1; panel(x, 74, w, 24, 'g', 'k'); textC(this.ms.s, 82, 'g'); }
  }
}
// Sopra al gioco, mentre si prova: una targhetta che lo ricorda e dice come si torna.
export function targa26(t) { if (!copia26 || t % 360 > 200) return; text('PROVA', W - 44, H - 10, 'y', 'k'); }
