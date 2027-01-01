// Capire cosa fare (0.1.15): quattro difficoltà, consigli a fumetto al momento giusto, chi usare e quando, come si batte ogni boss, due battute all'inizio di ogni tappa.
import { sa9, vedeTesoro } from './abilita.js';
import { g, W, H, spr, sprFeet, sprBody, sprPart, rect, text, textC, hit, save, storeSave, clamp, sign, hasFrame, frameSize, wrap, fade } from './core.js';
import { sfx } from './audio.js';
import { app, go } from './scenes.js';
import { Faccia, tasto, tastoW } from './quadri.js';
import { consiglio, scheda, bollino, ALTO } from './messaggi.js';

// ---------- quattro difficoltà ----------
export const GRADI = [
  { v: 0, n: 'SUPER FACILE', d: 'NON SI PERDONO CUORI E TI DICONO TUTTO LORO. ANCHE TROPPO.', c: 'g', f: 'bea' }, { v: 1, n: 'FACILE', d: 'DUE CUORI IN PIÙ, NEMICI PIÙ LENTI, CONSIGLI SPESSO.', c: 'u', f: 'virgilio' },
  { v: 2, n: 'NORMALE', d: 'COME È STATO PENSATO. CONSIGLI SOLO QUANDO SERVONO.', c: 'o', f: 'dante' }, { v: 3, n: 'DIFFICILE', d: 'DUE CUORI, NEMICI SVEGLI E NESSUNO CHE TI AIUTA. AUGURI.', c: 'r', f: 'dante' }];
export const grado9 = () => save.grado === undefined ? (save.easy ? 0 : 2) : save.grado;
export function mettiGrado(v) { save.grado = v; save.easy = v === 0; storeSave(); }
export const cuori9 = () => [0, 2, 0, -1][grado9()];
export const passo9N = () => [.75, .88, 1, 1.14][grado9()];
export class SceltaGrado {
  get tasti() { return { a: 'GIOCA', b: 'INDIETRO' }; }
  constructor(poi, indietro) { this.poi = poi; this.indietro = indietro; this.t = 0; this.i = grado9(); app.ui = 'menu'; }
  tap(x, y) { const k = Math.floor((y - 26) / 32); if (k >= 0 && k < 4) { if (k === this.i) return true; this.i = k; sfx('menu'); } return y > 154; }
  step() { this.t++; if (this.t < 8) return; if (hit.down || hit.right) { this.i = (this.i + 1) % 4; sfx('menu'); } if (hit.up || hit.left) { this.i = (this.i + 3) % 4; sfx('menu'); } if (hit.b && this.indietro) { sfx('menu'); go(this.indietro); return; } if (hit.a || hit.start) { sfx('ok'); mettiGrado(GRADI[this.i].v); this.poi(); } }
  draw() {
    spr('sfondi/dite', 0, 0); fade(.6); rect(0, 0, W, 21, 'k'); textC('QUANTO DEV\'ESSERE INFERNALE?', 7, 'y'); GRADI.forEach((q, i) => { const y = 26 + i * 32, su = i === this.i, dx = su ? 0 : 6; rect(8 + dx, y - 1, W - 16 - dx * 2, 30, su ? 'y' : 'k'); rect(9 + dx, y, W - 18 - dx * 2, 28, su ? '#3c1438' : '#181028'); rect(9 + dx, y, 5, 28, q.c); for (let k = 0; k <= i; k++) { const X = 17 + dx + k * 9, o = su ? (this.t >> 3) + k & 1 : 0; rect(X, y + 7 - o, 7, 14 + o, 'r'); rect(X + 1, y + 11 - o, 5, 9 + o, 'o'); rect(X + 2, y + 15, 3, 5, 'y'); } text(q.n, 62, y + 3, su ? 'y' : 'w'); wrap(q.d, 38).slice(0, 2).forEach((s, j) => { g.save(); g.translate(62, y + 13 + j * 7); g.scale(.7, .7); text(s, 0, 0, su ? 'w' : 'l'); g.restore(); }); if (su) sprBody(['bea/chitarra', 'virgilio/fermo0', 'dante/fermo0', 'dante/colpito'][i], 288, y + 28); });
    rect(0, 157, W, 23, 'k'); textC('SI CAMBIA QUANDO VUOI NELLE OPZIONI', 160, 'l'); { const s = 'SI PARTE!', X = 160 - s.length * 4; tasto('a', X - tastoW('a') - 4, 169); text(s, X, 170, (this.t >> 4) & 1 ? 'y' : 'w'); }
  }
}

// ---------- chi parla: il compagno se c'è, altrimenti chi guida ----------
const parla9 = (gm, chi, e, s) => { if (gm.fac && gm.fac.prio && gm.fac.t < 80) return false; gm.fac = new Faccia(chi, e, s, 1); gm.facT = 420; return true; };
// Quante volte si ripete un consiglio in ogni difficoltà, e dopo quanto.
const VOLTE = [99, 5, 2, 0], PAUSA = [500, 1100, 2200, 9999];
// id: [chi serve (per il cartellino), frasi di chi lo dice]
const FRASI9c = {
  ponte: ['virgilio', [['virgilio', 0, 'QUI C\'È UN PONTE. LO VEDO SOLO IO. CAMBIAMO, PRIMA CHE CAMMINI NEL VUOTO.'], ['virgilio', 4, 'QUELLE LUCINE SONO UN PONTE. MI METTA ALLA GUIDA.'], ['virgilio', 1, 'IL PONTE C\'È. LEI NON LO VEDE. IO SÌ. DEDUCA.']]],
  buco: ['altro', [['dante', 6, 'LÌ SOTTO CI PASSO IO, MAESTRO. STRISCIARE È IL MIO TALENTO.'], ['dante', 1, 'CAMBIO! NEI BUCHI CI SI VA IN CAPPUCCIO, NON IN TOGA.'], ['virgilio', 4, 'IO LÀ DENTRO? CON QUESTA TOGA? VADA LEI.']]],
  buio: ['virgilio', [['virgilio', 1, 'È BUIO E HO UNA LANTERNA. DEVO DISEGNARGLIELO?'], ['dante', 5, 'NON VEDO NIENTE! MAESTRO, LA LANTERNA!']]],
  vuoto: ['virgilio', [['virgilio', 0, 'TRE CADUTE NELLO STESSO BUCO. IO TENGO PREMUTO SALTA E PLANO. PROVI ME.'], ['virgilio', 2, 'SALTO, TOGA APERTA, ATTERRAGGIO. LEI INVECE CADE E BASTA.']]],
  alto: [null, [['dante', 2, 'È SOPRA! TIENI SU E COLPISCI: LE PAROLE VOLANO ANCHE IN ALTO.'], ['virgilio', 1, 'GUARDI IN SU MENTRE COLPISCE. NON SERVE UN DOTTORATO.'], ['bea', 1, 'MIRA IN ALTO! SU E COLPO INSIEME. FACILE.']]],
  carica: [null, [['dante', 6, 'NON TOCCARE E BASTA: TIENI PREMUTO COLPO! QUANDO BRILLO, LASCIA.'], ['dante', 1, 'SE TIENI PREMUTO COLPO MI ESCE UNA PAROLA INTERA. FA IL TRIPLO!'], ['bea', 1, 'TIENI PREMUTO COLPO: L\'AUREOLA SI CARICA E FA MALE SUL SERIO.'], ['virgilio', 1, 'TENGA PREMUTO COLPO E POI LASCI. LA LANTERNA FA IL RESTO.'], ['virgilio', 0, 'CHI HA PAZIENZA COLPISCE PIÙ FORTE. TENGA PREMUTO, CONTI FINO A UNO, LASCI.']]],
  molla: [null, [['virgilio', 4, 'SU QUELLA SI RIMBALZA. TUTTI E DUE, ANCHE CHI HA UNA DIGNITÀ.'], ['dante', 6, 'SI RIMBALZA! TIENI PREMUTO SALTA E VOLI PIÙ IN ALTO.'], ['bea', 1, 'TRAMPOLINO! TIENI SALTA E SI VA IN CIELO. ANZI, NO.']]],
  tesoro: [null, [['dante', 6, 'LASSÙ C\'È ROBA! GIÙ, ASPETTO CHE IL NASO BRILLI, POI SALTO.'], ['virgilio', 1, 'IN ALTO, FIORINI. TENGA GIÙ, SI CARICHI, SALTI. IO GONFIO LA TOGA.'], ['bea', 1, 'BOTTINO IN ALTO! GIÙ, CARICA, E SI SALTA DAL PALCO.']]],
  grafica: [null, [['dante', 2, 'SAPEVI CHE CI SONO PIÙ GRAFICHE? OPZIONI, SCHERMO. IO A 8 BIT HO MENO NASO.'], ['virgilio', 0, 'SE I PIXEL LE SEMBRANO GROSSI: OPZIONI, SCHERMO, GRAFICA. PREGO.'], ['bea', 1, 'VUOI VEDERMI MEGLIO? OPZIONI, SCHERMO, GRAFICA. ANCHE I CAPELLI.']]],
};
function dillo(gm, id, forza) {
  const G = grado9(), M = save.consigli9 = save.consigli9 || {}, n = M[id] | 0, u = (gm.ultC9 = gm.ultC9 || {})[id]; if (!forza && n >= VOLTE[G]) return false; if (u !== undefined && gm.t - u < PAUSA[G] || gm.ultC && gm.t - gm.ultC < (G ? 420 : 240)) return false;
  const p = gm.p, L = FRASI9c[id][1].filter(q => q[0] === p.who || q[0] === p.partner); if (!L.length) return false; const q = L[n % L.length]; if (!parla9(gm, q[0], q[1], q[2])) return false; M[id] = n + 1; gm.ultC9[id] = gm.ultC = gm.t; return true;
}
// ---------- cosa c'è qui davanti ----------
function guarda9(gm) {
  const p = gm.p, wd = gm.wd, tx = Math.floor(p.cx / 16), ty = Math.floor((p.feet - 4) / 16), f = p.face, due = !!p.partner && !p.resta; let serve = null;
  // Ponte che vede solo Virgilio.
  if (due && p.who !== 'virgilio' && p.partner === 'virgilio') { for (let d = 1; d < 5 && !serve; d++) for (let y = -3; y <= 2; y++) if (wd.at(tx + d * f, ty + y) === '?') { serve = 'ponte'; break; } if (!serve && wd.inDark(p.cx) && !gm.def.buia) serve = 'buio'; if (!serve && gm.vuoto9 >= 3 && Math.abs(p.cx - gm.vuotoX) < 90) serve = 'vuoto'; }
  // Cunicolo basso: con la toga non si passa.
  if (due && p.who === 'virgilio') for (let d = 1; d < 4; d++) { const X = tx + d * f; if (!wd.isSolid(X, ty) && wd.isSolid(X, ty - 1) && wd.isSolid(X, ty + 1) && !wd.isSolid(X - f, ty - 1)) { serve = 'buco'; break; } if (wd.isSolid(X, ty)) break; }
  return serve;
}
const chiServe = (gm, id) => id === 'buco' ? gm.p.partner : FRASI9c[id][0];
// Schede che fermano il gioco, la prima volta che si incontra una cosa.
const disCamp = (x, y, t) => { rect(x, y, 64, 52, '#28407c'); const o = Math.sin(t * .4) * 2 * (t % 80 < 24 ? 1 : 0), A = (t % 160) < 80; { g.save(); g.translate(x + 15 + o, y + 46); g.scale(.62, .62); sprFeet('scena/campanone', 0, 0); g.restore(); } for (const [k, X, c] of [[A, 32, 'r'], [!A, 48, 'u']]) if (k) { rect(x + X, y + 26, 14, 6, 'k'); rect(x + X, y + 27, 14, 4, c); } else for (let i = 0; i < 14; i += 4) rect(x + X + i, y + 26, 2, 1, c); rect(x, y + 46, 64, 6, 'B'); };
const disSuon = (x, y, t) => { rect(x, y, 64, 52, '#202050'); const v = 1 - (t % 120) / 120; if (v > .12) for (let i = 0; i < 3; i++) { rect(x + 8 + i * 17, y + 32, 15, 6, 'k'); rect(x + 8 + i * 17, y + 33, 15, 4, 'yoc'[i]); } else for (let i = 0; i < 9; i++) rect(x + 8 + i * 6, y + 33, 2, 1, 'l'); sprBody('bea/' + (v > .8 ? 'chitarra' : 'fermo0'), x + 16, y + 33); rect(x + 6, y + 44, 52, 4, 'k'); rect(x + 7, y + 45, 50 * v, 2, v < .3 ? 'r' : 'y'); };
const disMuro = (x, y, t) => { rect(x, y, 64, 52, 'd'); for (let i = 0; i < 3; i++) { rect(x + 40, y + 2 + i * 15, 16, 14, 'l'); rect(x + 44, y + 5 + i * 15, 2, 8, 'k'); rect(x + 48, y + 8 + i * 15, 5, 2, 'k'); } sprBody('dante/lancia', x + 14, y + 46); if ((t >> 4) & 1) spr('icone/rima', x + 26, y + 6); };
const disPort = (x, y, t) => { rect(x, y, 64, 52, 'n'); rect(x + 46, y + 8, 12, 38, 'B'); rect(x + 48, y + 10, 8, 34, 'b'); rect(x + 50, y + 26, 2, 3, 'y'); const [a, b] = frameSize('scena/leva'); spr('scena/leva', x + 10 - (a >> 1), y + 46 - b, (t % 90) > 50); for (let i = 0; i < 4; i++) rect(x + 40 - i * 7 - ((t >> 3) & 3), y + 18, 4, 3, 'y'); };
const disMetr = (x, y, t) => { rect(x, y, 64, 52, 'm'); sprFeet('nemici/metronotte0', x + 52, y + 47); g.globalAlpha = .35; for (let i = 0; i < 34; i++) rect(x + 44 - i, y + 24 - i * .3, 1, 8 + i * .6, 'y'); g.globalAlpha = 1; sprBody('bea/abbassa', x + 16, y + 47); if ((t >> 4) & 1) tasto('giu', x + 8, y + 6); };
const SPIEGA = {
  campane: ['LE CAMPANE', disCamp, 'OGNI RINTOCCO SCAMBIA LE PASSERELLE COLORATE: LE ROSSE COMPAIONO, LE BLU SPARISCONO, E VICEVERSA. COLPISCILE CON {b} O CON UNA TESTATA DA SOTTO.'],
  silenzio: ['SENZA RUMORE SI CADE', disSuon, 'QUI LE PASSERELLE COLORATE ESISTONO SOLO FINCHÉ SI SENTE UN SUONO. COLPISCI CON {b} E CORRI. LA BARRA SULLA TESTA DICE QUANTO DURA.'],
  crepa: ['MURO CREPATO', disMuro, 'CON I COLPI NORMALI NON CADE. SERVE UNA BOTTA: LA SUPER {d} OPPURE IL MARTELLO O I PUNTINI. NIENTE PERGAMENE? CERCALE QUI ATTORNO.'],
  portone: ['PORTA CHIUSA', disPort, 'NON HA CHIAVE: HA UNA LEVA. SEGUI LA FRECCIA, ANCHE SE TORNA INDIETRO, E COLPISCILA CON {b} .'],
  metronotte: ['IL METRONOTTE', disMetr, 'SE FINISCI NELLA SUA LUCE CHIAMA SAN PIETRO. TIENI {giu} E NON TI VEDE. OPPURE PASSA QUANDO SI GIRA. SALTARGLI IN TESTA FUNZIONA.'],
};
// ---------- i boss: come si battono. Il secondo testo arriva dopo due sconfitte ----------
const bos = f => (x, y, t) => { rect(x, y, 64, 52, '#3c1020'); for (let i = 0; i < 8; i++) { const a = i * .785 + t * .02; for (let r = 14; r < 44; r += 6) { const X = 32 + Math.cos(a) * r, Y = 28 + Math.sin(a) * r; if (X > 0 && X < 62 && Y > 0 && Y < 50) rect(x + X, y + Y, 2, 2, '#782038'); } } if (hasFrame(f)) { const [a, b] = frameSize(f), z = Math.min(1, 50 / b, 58 / a); g.save(); g.translate(x + 32, y + 50); g.scale(z, z); sprFeet(f, 0, 0); g.restore(); } };
const COME = {
  'SAN PIETRO': ['boss/pietro0', 'I COLPI GLI RIMBALZANO ADDOSSO. FAI SUONARE TUTTE LE CAMPANE, UNA DOPO L\'ALTRA: SI TAPPA LE ORECCHIE, E ALLORA SÌ CHE LO SENTE.', 'LE CAMPANE RESTANO ACCESE PER DIECI SECONDI: FAI IL GIRO SENZA FERMARTI. SE UNA HA IL LUCCHETTO, COLPISCILA DUE VOLTE.'],
  'LA LONZA': ['boss/lonza0', 'SI ACCUCCIA E POI TI SALTA ADDOSSO. QUANDO SI ABBASSA SPOSTATI, E COLPISCILA APPENA ATTERRA.', 'OGNI TRE SALTI SI FERMA UN PO\' DI PIÙ: LÌ PUOI COLPIRLA ANCHE DUE VOLTE.'], 'IL LEONE': ['boss/leone0', 'QUANDO RUGGISCE MANDA DUE ONDE LUNGO IL TERRENO: SALTALE. INTANTO STA FERMO, E SI COLPISCE DA LONTANO.', 'DOPO IL RUGGITO CAMMINA PIANO. NON AVVICINARTI: LE LETTERE ARRIVANO DA SOLE.'], 'LA LUPA': ['boss/lupa0', 'CORRE DA UN MURO ALL\'ALTRO: SALTALA. POI SI FERMA A ULULARE, ED È IL TUO MOMENTO.', 'NON ASPETTARLA SULLE PASSERELLE BASSE: SALTA ANCHE LEI. E SE HAI UNA SUPER, USALA MENTRE ULULA.'],
  'CARONTE': ['boss/caronte0', 'QUANDO ALZA IL REMO, PREPARATI A SALTARE: L\'ONDA CORRE A TERRA. TRA UN COLPO E L\'ALTRO È FERMO: COLPISCILO.', 'QUANDO LA BARCA ATTRAVERSA NON FA DANNO: LASCIALA PASSARE E CONTINUA A COLPIRE.'], 'MINOSSE': ['boss/minosse0', 'I GIRI DELLA CODA SONO LE FRUSTATE IN ARRIVO. SE DICE ALTO ABBASSATI, SE DICE BASSO SALTA. QUANDO TIMBRA, COLPISCILO.', 'NON COLPIRE PRIMA DEL TIMBRO: NON SENTE NIENTE. DOPO L\'ULTIMA FRUSTATA HAI DUE SECONDI PIENI.'],
  'LA BUFERA': ['boss/amanti0', 'FINCHÉ LEGGONO IL VENTO LI PROTEGGE. ASPETTA CHE LITIGHINO: SCENDONO E SI POSSONO COLPIRE.', 'MIRA IN ALTO: {su} E COLPO INSIEME. E QUANDO PIOVONO CUORI, CAMMINA CONTRO IL VENTO.'], CERBERO: ['boss/cerbero0', 'SENTE I COLPI SOLO QUANDO HA LA BOCCA APERTA: MENTRE ABBAIA, SBAVA O HA PRESO UNA CAPOCCIATA.', 'FATTI CARICARE VICINO AL MURO E SALTA: CI SBATTE CONTRO E RESTA STORDITO.'],
  'IL DIRETTORE': ['boss/direttore0', 'VOLA SOPRA DI TE E TIMBRA. SCANSATI: DOPO IL TIMBRO RESTA A TERRA E SI PUÒ COLPIRE.', 'QUANDO TREMA STA PER CADERE. CORRI DI LATO, POI TORNA SUBITO.'], 'PLUTO': ['boss/pluto0', 'I COLPI GLI FANNO CADERE LE MONETE: RACCOGLILE TU, PRIMA CHE TORNINO DA LUI. A CONTO VUOTO HA PERSO.', 'COLPISCI UNA VOLTA E CORRI SUBITO SULLA MONETA. QUANDO GRIDA «COMMISSIONE», SALTA L\'ONDA.'],
  'LE FURIE': ['boss/furiaA0', 'FANNO UN BALLETTO: GUARDA LE FRECCE E RIPETILE. SE CI RIESCI RESTANO A BOCCA APERTA E LE COLPISCI.', 'NON AVERE FRETTA: PRIMA GUARDA TUTTA LA MOSSA, POI RIPETILA.'], 'IL MINOTAURO': ['boss/minotauro0', 'QUANDO GUARDA LA MAPPA È DISTRATTO: COLPISCILO. QUANDO CARICA, SALTA O METTI UN MURO IN MEZZO.', 'SE SBATTE CONTRO UN MURO RESTA STORDITO. TANTO IL LABIRINTO CAMBIA.'],
  GERIONE: ['boss/gerione0', 'SI VOLA SU TRE CORSIE: {su} E {giu} PER CAMBIARE. AL PEDAGGIO UNA SOLA È APERTA.', 'QUANDO DICE «CODA» NON RESTARE SULLA TUA CORSIA.'], 'ANTEO': ['boss/anteo0', 'NON VUOLE LITIGARE: GLI PRUDE LA SCHIENA. COLPISCI IL CERCHIO ROSSO E GIALLO, CHE OGNI VOLTA SI SPOSTA.', 'PER I CERCHI IN ALTO MIRA CON {su} . QUANDO RIDE CADONO SASSI: CORRI E BASTA.'],
  LUCIFERO: ['boss/lucifero0', 'TRE FACCE, UNA VOCE SOLA ALLA VOLTA. SI PUÒ COLPIRE SOLO DURANTE L\'ACUTO, QUANDO SI ILLUMINA.', 'NELLE ALTRE FASI PENSA SOLO A SCHIVARE. A METÀ ARRIVA BEATRICE: USA LA SUPER CON LEI.'], 'IL CORRETTORE': ['boss/correttore0', 'QUANDO SCENDE CON LA PENNA SI PIANTA PER TERRA: ALLORA COLPISCI. LE RIGHE ROSSE SI SALTANO.', 'NON FERMARTI MAI NELLO STESSO POSTO: CANCELLA IL PAVIMENTO SOTTO DI TE.'],
  GOLOSO: ['nemici/ciacco0', 'I COLPI SPINGONO E BASTA. BUTTALO FUORI DAL RING, E NON FARTI SPINGERE TU.', 'STAI AL CENTRO: SE SEI SUL BORDO, UNA PANCIATA E SEI FUORI.'],
  'MACCHINA DEL CAFFÈ': ['boss/caffe0', 'PREMI TUTTI E TRE I SUOI PULSANTI, COLPENDOLI: SI ROMPE, E ALLORA PICCHIA.', 'OGNI PULSANTE FA PARTIRE UN GETTO DIVERSO. PREMI, SPOSTATI, PREMI.'], 'IL LADRO DEI COLORI': ['boss/ladro4', 'STAPPA IL SECCHIO CHE CADE: COLPISCILO O SALTACI SOPRA. LUI LO INGOIA E SI STROZZA. ALLORA PICCHIA.', 'QUANDO ASPIRA TI TIRA: CORRI DALL\'ALTRA PARTE. QUANDO CORRE, SALTALO.'], 'IL GRAN MIMO': ['boss/mimo1', 'QUELLO CHE MIMA ESISTE. ROMPI IL MURO E TAGLIA LA CORDA A COLPI: RESTA DI SASSO, E ALLORA PICCHIA.', 'QUANDO RIDE O CASCA DALLA SCALA SENTE TUTTO. GUARDA LE OMBRE PER TERRA: LÌ ARRIVANO LE CASSE.'], CAPANEO: ['boss/capaneo0', 'SE LO COLPISCI MENTRE INSULTA CI GODE. VOLTAGLI LE SPALLE: SCOPPIA DI RABBIA.', 'IGNORALO DAVVERO: NIENTE COLPI, GIRATI E ASPETTA.'],
};
const chiave9 = b => Object.keys(COME).find(k => b.name === k || (b.name || '').includes(k)) || '';
function spiegaBoss(gm) {
  const b = gm.boss, G = grado9(), k = chiave9(b); if (!k || b.detto9 || save.schede === 0) return; b.detto9 = 1; const M = save.boss9 = save.boss9 || {}, q = M[k] = M[k] || { v: 0, p: 0 }, persi = gm.svenuto | 0, C = COME[k]; q.v++;
  if (G < 3 && (q.v === 1 || G === 0 && persi === 0)) scheda(gm, 'boss', ['COME SI BATTE', bos(C[0]), C[1]]); else if (persi >= (G === 3 ? 4 : 2) && q.p !== gm.i * 100 + persi) { q.p = gm.i * 100 + persi; scheda(gm, 'boss', ['UN CONSIGLIO, DA AMICI', bos(C[0]), C[2]]); } storeSave();
}
// ---------- controllo: ogni pochi passi ----------
export function passoConsigli(gm) {
  if (gm.def.viaggio) return;
  if (gm.t % 60 === 0) save.stat.tempo = (save.stat.tempo | 0) + 1; // secondi giocati, per l'elenco delle partite
  const p = gm.p, wd = gm.wd, G = grado9(); if (gm.win || p.dead || !gm.control || gm.talk || gm.domanda || gm.scheda || gm.rapida || gm.trans || gm.taglio || gm.finale) return;
  if (gm.boss) { if (gm.boss.t > 24 && !gm.volo || gm.boss.t > 90) spiegaBoss(gm); for (const b of gm.boss.parti || [gm.boss]) if (b && b.vuln === false) b.chiuso9 = 1; return; }
  if (gm.def.palestra || gm.def.stanza || gm.def.tavola) return; if (gm.tappa && !gm.t9ap && gm.t > 26 && p.ground && !gm.entrata) { apriTappa(gm); gm.t9ap = 1; if (gm.talk) return; }
  // Chi cade sempre nello stesso buco.
  if (gm.cadute !== gm.cad9) { if (gm.cad9 !== undefined && gm.cadute > gm.cad9) { if (Math.abs((gm.vuotoX || -999) - p.cx) < 110) gm.vuoto9 = (gm.vuoto9 | 0) + 1; else gm.vuoto9 = 1; gm.vuotoX = p.cx; } gm.cad9 = gm.cadute; }
  if (gm.t % 12 || !p.ground) return; const vicinoA = (f, d) => wd.ents.some(e => f(e) && !e.gone && Math.abs((e.x || 0) + (e.w || 0) / 2 - p.cx) < d);
  gm.serve9 = guarda9(gm); if (G < 3) {
    if (gm.def.muta && gm.t > 40 && consiglio(gm, 'c-silenzio', SPIEGA.silenzio)) return;
    if (vicinoA(e => e.k === '&', 96) && consiglio(gm, 'c-campane', SPIEGA.campane)) return;
    if (wd.spawns.some(s => s.c === 'n' && !s.dead && s.x - p.cx > -20 && s.x - p.cx < 190) && consiglio(gm, 'c-metronotte', SPIEGA.metronotte)) return;
    const tx = Math.floor(p.cx / 16), ty = Math.floor((p.feet - 6) / 16); for (let d = 1; d < 4; d++) for (const y of [0, -1]) { const c = wd.at(tx + d * p.face, ty + y); if (c === 'X' && consiglio(gm, 'c-crepa', SPIEGA.crepa)) return; if (c === 'D') { gm.porta9 = (tx + d * p.face) * 16 + 8; if (consiglio(gm, 'c-portone', SPIEGA.portone)) return; } }
  }
  if (gm.serve9 && (G < 3 || gm.serve9 === 'vuoto' && gm.vuoto9 > 4) && dillo(gm, gm.serve9, gm.serve9 === 'vuoto')) return; if (G > 2) return;
  if (vicinoA(e => e.k === 'h' || e.k === 'ñ' || e.molla9, 40) && dillo(gm, 'molla')) return;
  if (gm.t % 50 === 0 && gm.t > 620 && p.ground && !gm.boss && !save.noscatto && (gm.i > 0 || save.level > 0) && !(save.stat.scatti > 2) && consiglio(gm, 'scatto26')) return;
  if (gm.t % 50 === 0 && gm.t > 320 && p.ground) { if (sa9('supersalto') && !gm.boss) consiglio(gm, 'supersalto'); if (sa9('libroaperto') && p.who === 'dante' && !gm.boss) consiglio(gm, 'libroaperto'); if (sa9('supersalto') && (save.stat.supersalti | 0) < 12 && vedeTesoro(gm)) dillo(gm, 'tesoro'); }
  if (vicinoA(e => e.enemy && !e.ghost && e.y + e.h < p.y - 12 && e.y > p.y - 110, 44)) { gm.sopra9 = (gm.sopra9 | 0) + 1; if (gm.sopra9 > 10 && dillo(gm, 'alto')) gm.sopra9 = 0; } else gm.sopra9 = 0;
  if (p.colpiC !== gm.colpi) { p.colpiC = gm.colpi; p.tiriC = p.tiriC || {}; p.tiriC[p.who] = (p.tiriC[p.who] | 0) + 1; } if (((p.tiriC || {})[p.who] | 0) > 5 && !(save.lette || {})['carica_' + p.who] && gm.t > 420 && dillo(gm, 'carica', (save.consigli9 || {}).carica < 9 && gm.t - (gm.ultCar | 0) > 1500)) { gm.ultCar = gm.t; return; }
  if (gm.t > 2600 && gm.t % 1200 < 12 && (save.stat.livelli | 0) % 3 === 1 && !gm.graf9) { gm.graf9 = 1; dillo(gm, 'grafica', (save.consigli9 || {}).grafica < 6); }
}
// ---------- segni sullo schermo: chi serve qui, dov'è la leva, quanto dura il suono, quando colpire il boss ----------
export function drawConsigli(gm, cx, cy) {
  const p = gm.p, G = grado9(), X = p.cx - cx, Y = p.y - cy, t = gm.t; if (gm.win || p.dead || gm.talk || gm.trans || gm.taglio) return;
  if (gm.def.muta && gm.wd.suono > 0) { const v = gm.wd.suono / 190; rect(X - 17, Y - 14, 34, 6, 'k'); rect(X - 16, Y - 13, 32 * v, 4, v < .3 ? ((t >> 2) & 1 ? 'r' : 'w') : v < .6 ? 'o' : 'y'); spr('nota', X - 26, Y - 17); }
  if (gm.serve9 && G < 3 && p.partner && !gm.scheda) { const w = chiServe(gm, gm.serve9), o = Math.round(Math.sin(t * .12) * 1.5), x = Math.round(clamp(X - 21, 4, W - 46)), y = Math.round(Math.max(ALTO + 3, Y - 30 + o)); if (w && w !== p.who) { rect(x - 1, y - 1, 44, 20, 'k'); rect(x, y, 42, 18, 'y'); rect(x + 1, y + 1, 40, 16, '#181028'); bollino('c', x + 4, y + 4); for (let i = 0; i < 4; i++) rect(x + 17 + i, y + 5 + i, 1, 8 - i * 2, 'w'); rect(x + 23, y + 2, 16, 14, w === 'virgilio' ? 'c' : w === 'bea' ? 'p' : 'o'); g.save(); g.beginPath(); g.rect(x + 23, y + 2, 16, 14); g.clip(); g.translate(x + 31, y + 2); g.scale(.62, .62); sprPart('ritratti/' + w + '0', 2, w === 'bea' ? 6 : 3, 28, 24, -14, 0); g.restore(); for (let i = 0; i < 4; i++) rect(x + 18 + i, y + 19 + i, 8 - i * 2, 1, 'y'); } }
  // Leva da cercare: freccia che indica da che parte.
  if (gm.porta9 && G < 3) { const l = gm.wd.spawns.find(s => s.c === 'l'), e = gm.wd.ents.find(q => q.k === 'l'); if (!l || e && e.on || !gm.wd.grid.some(r => r.includes('D'))) gm.porta9 = 0; else if (Math.abs(l.x - p.cx) > 40) { const d = sign(l.x - p.cx), x = d > 0 ? W - 34 : 34, y = clamp(l.y - cy - 20, 48, H - 50), o = (t >> 3) & 3; rect(x - 22, y - 11, 44, 22, 'k'); rect(x - 21, y - 10, 42, 20, '#881400'); const [a, b] = frameSize('scena/leva'); g.save(); g.translate(x - d * 8, y + 8); g.scale(.8, .8); spr('scena/leva', -(a >> 1), -b); g.restore(); for (let i = 0; i < 6; i++) rect(x + d * (14 - i + o), y - i, d, 1 + i * 2, 'y'); } else { const o = (t >> 3) & 3; for (let i = 0; i < 5; i++) rect(l.x - cx - 4 + i, l.y - cy - 40 + i + o, 9 - i * 2, 1, 'y'); } }
  // Boss che si può colpire solo in certi momenti.
  if (gm.boss && G < 3) for (const b of gm.boss.parti || [gm.boss]) if (b && b.chiuso9 && b.vuln && !(b.fermo30 && !b.fermo30.includes(b.st)) && !b.dying && !b.gone) { const x = b.x + b.w / 2 - cx, y = Math.max(ALTO + 14, b.y - cy - 24 - ((t >> 3) & 1) * 2), s = 'COLPISCI ORA!', x9 = clamp(x - s.length * 4, 4, W - s.length * 8 - 4); gm.etich9 = [x9 - 3, y, s.length * 8 + 6, gm.t]; rect(x9 - 3, y - 2, s.length * 8 + 6, 11, 'k'); text(s, x9, y, (t >> 3) & 1 ? 'y' : 'w'); for (let i = 0; i < 4; i++) rect(x - 4 + i, y + 10 + i, 8 - i * 2, 1, 'y'); }
}

// ---------- due battute all'inizio di ogni tappa: dicono dove siamo e cosa aspettarsi ----------
const cB = 'bea', cV = 'virgilio', cD = 'dante';
export const APRE = {
  '0.2': [[cB, 1, 'IL PIANO DEL SILENZIO. QUI ANCHE LE PASSERELLE SI OFFENDONO.'], [cB, 6, 'BENE. FACCIAMO UN PO\' DI RUMORE.']], '0.3': [[cB, 3, 'LE PORTE D\'ORO! USCITA, FINALMENTE.'], [cB, 1, 'SAN PIETRO STA ALLA CASSA. PAGO CON UN ASSOLO.']],
  '1.2': [[cD, 6, 'FIRENZE! CASA MIA! DI NOTTE, DAI TETTI.'], [cV, 4, 'SCUSI, MA LEI NON ERA IN ESILIO?'], [cD, 5, 'INFATTI. PIANO CON LE TEGOLE.']], '1.3': [[cV, 0, 'IN FONDO CI SONO TRE FIERE. FAMELICHE.'], [cD, 2, 'FIERE NEL SENSO DI ORGOGLIOSE?'], [cV, 2, 'NO.']],
  '2.1': [[cD, 3, 'CHE FILA! SONO TUTTI PER IL TRAGHETTO?'], [cV, 0, 'SI PAGA IN OBOLI. E SI CADE IN ACQUA GRATIS: STIA IN ALTO.']], '2.2': [[cD, 6, 'UNA SPIAGGIA! E L\'OMBRELLONE!'], [cV, 1, 'IL MARE È LAVA. L\'OMBRELLONE È L\'UNICA COSA NORMALE.']], '2.3': [[cV, 0, 'IL TRAGHETTO DI CARONTE. NON GLI PARLI DEL MOTORE.'], [cD, 2, 'QUALE MOTORE?'], [cV, 2, 'APPUNTO.']],
  '3.1': [[cV, 6, 'CASA MIA. IL LIMBO. SI TOLGA LE SCARPE.'], [cD, 6, 'OMERO! OVIDIO! CHE PLATEA!']], '3.2': [[cD, 3, 'UN UFFICIO POSTALE? ALL\'INFERNO?'], [cV, 4, 'SECONDO LEI DOVE LI METTEVANO?'], [cV, 0, 'OCCHIO AI NASTRI: VANNO DOVE VOGLIONO LORO.']], '3.3': [[cV, 1, 'LO SPORTELLO DI MINOSSE. PRENDA IL NUMERO.'], [cD, 5, 'HO IL NOVEMILA. SERVONO IL TRE.']],
  '4.1': [[cV, 0, 'BUFERA PERENNE. CON LA TOGA VOLO LONTANO, SE IL VENTO È A FAVORE.'], [cD, 5, 'E SE È CONTRO?'], [cV, 2, 'CI SALUTIAMO QUI.']], '4.2': [[cD, 6, 'IL TUNNEL DELL\'AMORE! CON LA BARCHETTA!'], [cV, 2, 'NON DICA NIENTE. NON MI GUARDI. REMI.']], '4.3': [[cD, 3, 'QUEI DUE LEGGONO UN LIBRO IN MEZZO AL TORNADO.'], [cV, 4, 'E LITIGANO SUL FINALE. DA SETTE SECOLI.']],
  '5.1': [[cD, 7, 'CHE ODORE… È CENA?'], [cV, 0, 'È LA CENA DI TUTTI. DAL MILLEDUECENTO. NON TOCCHI NIENTE.']], '5.2': [[cD, 3, 'SIAMO DIVENTATI PICCOLI O LA CUCINA È GRANDE?'], [cV, 1, 'IN OGNI CASO LÌ C\'È UN CUOCO CON UN COLTELLO.']], '5.3': [[cD, 1, 'UNA CUCCIA GRANDE COME UNA CHIESA. CHE TENERO.'], [cV, 0, 'TRE TESTE. TRE STOMACI. ZERO GUINZAGLI.']],
  '6.1': [[cV, 4, 'LA BANCA DEGLI AVARI. SI ENTRA RICCHI E SI ESCE IN MUTANDE.'], [cD, 2, 'IO SONO UN POETA. PARTO GIÀ AVVANTAGGIATO.']], '6.2': [[cD, 6, 'UNA MINIERA D\'ORO! E UN CARRELLO!'], [cV, 2, 'I FRENI LI HANNO VENDUTI. SI REGGA.']], '6.3': [[cV, 0, 'IL CAVEAU DI PLUTO. VIVE DI SPICCIOLI.'], [cD, 1, 'ALLORA RACCOGLIAMOGLI LA VITA.']],
  '7.1': [[cD, 7, 'LE MURA SCOTTANO!'], [cV, 1, 'È UNA CITTÀ IN FIAMME, DANTE. COSA SI ASPETTAVA, IL PARQUET?']], '7.2': [[cD, 6, 'IL MERCATO! TRE TRIDENTI AL PREZZO DI DUE!'], [cV, 4, 'NON COMPRI NIENTE CHE SI MUOVA.']], '7.3': [[cV, 2, 'LE FURIE HANNO UN GRUPPO. FANNO IL TOUR.'], [cD, 3, 'E DEVO BALLARE ANCH\'IO?'], [cV, 6, 'PURTROPPO SÌ. IO GUARDO.']],
  '8.1': [[cV, 0, 'MALEBOLGE. DIECI FOSSI, DIECI TIPI DI IMBROGLIONI.'], [cD, 2, 'E IO IN QUALE FINIREI?'], [cV, 4, 'LE FACCIO UN ELENCO DOPO.']], '8.2': [[cD, 6, 'UN LUNA PARK! VOGLIO LO ZUCCHERO FILATO!'], [cV, 1, 'LA RUOTA NON HA BULLONI. BUON DIVERTIMENTO.']], '8.3': [[cV, 0, 'IL LABIRINTO CAMBIA FORMA.'], [cD, 5, 'E NOI COME USCIAMO?'], [cV, 1, 'COME IL MINOTAURO. A CASO.']],
  '9.1': [[cD, 7, 'CHE FREDDO! IL NASO! NON LO SENTO PIÙ!'], [cV, 4, 'LO VEDIAMO NOI PER LEI. ATTENTO: SI SCIVOLA.']], '9.2': [[cD, 6, 'UNA PISTA NERA! HO SEMPRE VOLUTO SCIARE!'], [cV, 2, 'SU UNA PORTA? NESSUNO HA MAI VOLUTO QUESTO.']], '9.3': [[cD, 1, 'È LASSÙ. BEATRICE È LASSÙ.'], [cV, 0, 'E IN MEZZO C\'È LUCIFERO. IN TRE VOCI.'], [cD, 6, 'ALLORA CANTIAMO PIÙ FORTE.']],
};
export function apriTappa(gm) { const k = gm.i + '.' + gm.tappa, L = APRE[k], M = save.aperte9 = save.aperte9 || {}; if (!L || gm.arena || save.nointro9) return; gm.t9ap = 1; if (M[k] && grado9() > 0 && (M[k]++ & 3)) return; M[k] = M[k] || 1; const NO = { bea: 'BEATRICE', virgilio: 'VIRGILIO', dante: 'DANTE' }; if (gm.p.who === 'bea' && gm.i > 0) return; gm.say(L.map(([w, e, s]) => [NO[w], w + (hasFrame('ritratti/' + w + e) ? e : 0), s])); storeSave(); }
