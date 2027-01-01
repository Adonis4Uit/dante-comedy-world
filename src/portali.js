// Portali magici, celebrità di passaggio e turisti del tempo che hanno sbagliato epoca.
import { g, W, H, PAL, spr, sprFeet, sprBody, rect, text, textC, bigText, save, storeSave, hit, clamp, sign, rnd, hasFrame, frameSize, overlap, app, apparecchia } from './core.js';
import { sfx, nota, play } from './audio.js';
import { MAKE } from './actors.js';
import { Tipo, butta, invito } from './compagni.js';
import { caricaE } from './energia.js';
import { go, trofeo, Shop, Play } from './scenes.js';
import { GIOCHI, apriGioco } from './giochi.js';
import { colpiGiganti31, prepara31 } from './gigante31.js';

const VISO = { dante: ['DANTE', 'dante1'], virgilio: ['VIRGILIO', 'virgilio1'], bea: ['BEATRICE', 'bea1'] };
// [nome, prima battuta, risposta di chi guida, chiusa, regalo, dopo, risposta di Beatrice (se diversa)]
export const CELEBRI = {
  leonardo: ['LEONARDO', 'HO DISEGNATO UNA MACCHINA PER VOLARE. MANCA SOLO LA PARTE CHE VOLA.', 'E QUELLA CHE ATTERRA?', 'QUELLA FUNZIONA BENISSIMO. ANCHE TROPPO.', 'ooo', 'SE TROVI UNA VITE, È MIA.'],
  michelangelo: ['MICHELANGELO', 'QUATTRO ANNI A GUARDARE UN SOFFITTO. IL COLLO NON È PIÙ TORNATO.', 'E IL PAPA COS\'HA DETTO?', '«BELLO. IL PAVIMENTO QUANDO LO FAI?»', '++', 'NON GUARDARE SU. NON GUARDARE MAI SU.'],
  galileo: ['GALILEO', 'EPPUR SI MUOVE!', 'LA TERRA?', 'NO, QUELLA PIATTAFORMA LÀ DAVANTI. SALTA AL MOMENTO GIUSTO.', '$$$$$', 'CADONO TUTTI ALLA STESSA VELOCITÀ. HO PROVATO CON TE.'],
  machiavelli: ['MACHIAVELLI', 'IL FINE GIUSTIFICA I MEZZI. PECCATO CHE I MEZZI PUBBLICI SIANO IN SCIOPERO.', 'E QUINDI?', 'QUINDI TI DO DEI SOLDI, E TU MI DEVI UN FAVORE. NON TI DICO QUALE.', '$$$$$$$', 'RICORDATI DEL FAVORE.'],
  boccaccio: ['BOCCACCIO', 'HO SCRITTO CENTO NOVELLE CHIUSO IN CASA DURANTE UN\'EPIDEMIA.', 'IO CENTO CANTI, IN ESILIO.', 'VINCI TU. MA LE MIE FANNO RIDERE. CIAO, MAESTRO!', 'ooo', 'LA CENTOUNESIMA È SU DI TE.', 'QUALCUNO PARLA BENE DELLE DONNE, LÌ DENTRO?'],
  petrarca: ['PETRARCA', 'LAURA NON RISPONDE DA VENTUN ANNI. SECONDO TE È UN NO?', 'BEATRICE MI HA SALUTATO DUE VOLTE. IN TUTTA LA VITA.', 'DUE?! CHE FORTUNA SFACCIATA.', 'oo+', 'CHIARE, FRESCHE E DOLCI… NO, QUI L\'ACQUA È SPORCA.', 'SÌ. È UN NO. FIDATI.'],
  lorenzo: ['LORENZO DE\' MEDICI', 'IO SONO IL MAGNIFICO. LO DICONO TUTTI. LI PAGO.', 'E FUNZIONA?', 'TIENI, E DIMMELO TU.', '$$$$$$$$', 'COME SONO? …ESATTO.'],
  savonarola: ['SAVONAROLA', 'VANITÀ! AL ROGO SPECCHI, PARRUCCHE E VIDEOGIOCHI!', 'COSA SONO I VIDEOGIOCHI?', 'NON LO SO. MA HO IL SOSPETTO CHE CI SIAMO DENTRO.', 'L', 'PENTITI! E SALVA LA PARTITA!'],
  cesare: ['GIULIO CESARE', 'VENNI, VIDI, PERSI LE CHIAVI.', 'E BRUTO?', 'È STATO UN MALINTESO. VENTITRÉ MALINTESI.', '$$$$', 'SE VEDI UN COLTELLO, NON È MIO. CIOÈ, SÌ.'],
  gioconda: ['LA GIOCONDA', 'TUTTI A CHIEDERMI PERCHÉ SORRIDO.', 'E PERCHÉ SORRIDE?', 'PERCHÉ LEONARDO È IN RITARDO DI SEDICI ANNI E NON SA COME DIRLO.', '+oo', 'TI SEGUO CON GLI OCCHI. SEMPRE.'],
  colombo: ['CRISTOFORO COLOMBO', 'SCUSI, PER LE INDIE?', 'SEMPRE DRITTO.', 'È QUELLO CHE HO FATTO. E GUARDI DOVE SONO.', '$$$$$', 'TERRA! …AH NO, È SOLO TERRA.'],
  meucci: ['ANTONIO MEUCCI', 'IL TELEFONO L\'HO INVENTATO IO! HO PROVATO A DIRLO A TUTTI!', 'E COSA HANNO RISPOSTO?', 'NIENTE. ERA SEMPRE OCCUPATO.', 'ooo', 'PRONTO? …PRONTO?'],
  vivaldi: ['ANTONIO VIVALDI', 'LE QUATTRO STAGIONI! LE HO FATTE IO!', 'COI FUNGHI O COI CARCIOFI?', 'COI VIOLINI! …PERÒ ORA MI È VENUTA FAME.', 'oooo', 'ALLEGRO MA NON TROPPO. SIAMO SEMPRE QUI.'],
  marcopolo: ['MARCO POLO', 'SONO ANDATO IN CINA A PIEDI E HO RIPORTATO GLI SPAGHETTI!', 'MA LI AVEVAMO GIÀ.', 'E ME LO DICI ADESSO?! VENTIQUATTRO ANNI, HO CAMMINATO!', '++', 'IL SEGRETO È SEDERSI. NON L\'HO MAI FATTO.'],
  giotto: ['GIOTTO', 'DANTE! GUARDA: UN CERCHIO PERFETTO, A MANO LIBERA!', 'MERAVIGLIA! E IL MIO RITRATTO?', 'QUASI FINITO. MI SERVE UN ALTRO MURO: IL NASO NON CI STA.', 'oo+', 'NON SO PIÙ DOVE COMINCIA, IL CERCHIO.', 'AL NASO DI DANTE HAI PENSATO?'],
  garibaldi: ['GIUSEPPE GARIBALDI', 'QUI SI FA L\'ITALIA O SI MUORE!', 'SIAMO ALL\'INFERNO: SONO GIÀ TUTTI MORTI.', 'ALLORA SI FA L\'ITALIA. REGGIMI QUESTO LATO.', 'L$$', 'IN MILLE ERAVAMO. ADESSO CERCO PARCHEGGIO.'],
  brunelleschi: ['BRUNELLESCHI', 'LA CUPOLA STA SU DA SOLA. NON CHIEDERMI COME.', 'COME?', 'ECCO. NON LO SO. NON SOFFIARE.', 'L', 'HO DETTO DI NON SOFFIARE.'],
  artusi: ['PELLEGRINO ARTUSI', 'LA RICETTA È SEMPLICE: BURRO.', 'E POI?', 'ALTRO BURRO. QUANDO TI SEMBRA TROPPO, SEI A METÀ.', '+++', 'ASSAGGIA. NO, NON QUELLO. QUELLO È LA LAVA.'],
};
export const VIAGGIATORI = {
  cavernicolo: ['UOMO DELLE CAVERNE', 'UGA?', 'NO, UGA È PIÙ INDIETRO. DIECIMILA ANNI, POI A SINISTRA.', 'UGA. (TRADUZIONE: HO SBAGLIATO EPOCA. DI NUOVO.)', '+'],
  robot: ['ROBOT IN VACANZA', 'BIP. ANNO 3021. VISITA GUIDATA: «L\'INFERNO PRIMA DEI LAVORI».', 'LAVORI? QUALI LAVORI?', 'BIP. ADESSO QUI C\'È UN PARCHEGGIO. A PAGAMENTO. FOTO!', '$$$$'],
  astronauta: ['ASTRONAUTA', 'BASE, CREDO DI AVER SBAGLIATO PIANETA. E SECOLO.', 'QUESTO È L\'INFERNO.', 'BASE, CONFERMO: FA CALDO. E C\'È UN TIZIO COL NASO.', 'oo'],
  disco: ['RE DELLA DISCOTECA', 'DOV\'È LA PISTA, FRATELLO?', 'QUALE PISTA?', 'MA CHE ANNO È? …TRECENTO?! ALLORA È PRESTO: APRO IO.', 'ooo'],
  centurione: ['CENTURIONE', 'SCUSATE, CARTAGINE È DA QUESTA PARTE?', 'L\'AVETE DISTRUTTA VOI. DA UN PEZZO.', 'AH. GIÀ FATTO? E IO CHE AVEVO PORTATO IL SALE.', '$$$'],
  alieno: ['TURISTA GALATTICO', 'SALUTI. PORTATEMI DAL VOSTRO CAPO.', 'QUELLO DI SOPRA O QUELLO DI SOTTO?', 'QUELLO CON LA PISCINA. HO PRENOTATO.', '+$$'],
};
function incontra(gm, x, y, id, L, poi) {
  const w = gm.p.who, V = VISO[w], q = L[id], r = w === 'bea' && q[6] ? q[6] : q[2]; gm.p.vx = 0; const f = id + '0'; gm.say([[q[0], f, q[1]], [V[0], V[1], r], [q[0], id + '1', q[3]]], () => {
    [...q[4]].forEach((c, i) => butta(gm, c, x, y - 22, (i - q[4].length / 2) * .6, -3 - (i & 1) * .5)); sfx('trofeo'); caricaE(gm, 30); save.incontri = save.incontri || {}; if (!save.incontri[id]) { save.incontri[id] = 1; annota('incontro', gm, id); gm.add(500); const n = Object.keys(save.incontri).length; gm.pop(x, y - 48, 'INCONTRO ' + n + ' DI 24', 'y'); if (n >= 6) trofeo('salotto'); if (n >= 24) trofeo('accademia'); storeSave(); } poi && poi(); });
}
// Celebrità sul percorso: prima quelle che non hai ancora incontrato.
MAKE['ო'] = (s, gm) => {
  if (!s.vip) { const V = gm.def.vip || [], gia = save.incontri || {}, L = Object.keys(CELEBRI).filter(k => hasFrame('celebri/' + k + '0')), nuovi = L.filter(k => !gia[k] && !V.includes(k)); s.vip = V[s.num - 1] || (nuovi.length ? nuovi : L)[Math.floor(rnd((nuovi.length || L.length)))]; }
  const id = s.vip; return new Tipo(s, { raggio: 26, alto: 58, fatto: () => false, guarda: true, fr() { return 'celebri/' + id + ((this.t >> 5) % 3 === 2 || this.ride > 0 ? 1 : 0); }, sempre() { if (this.ride > 0) this.ride--; }, usa(gm) { if (s.fatto) { const q = CELEBRI[id]; this.ride = 90; gm.p.vx = 0; gm.say([[q[0], id + '1', q[5]]]); return; } incontra(gm, this.x, this.y, id, CELEBRI, () => { s.fatto = true; this.ride = 120; }); } });
};

// ---------- portali ----------
export const PORTALI = { gioco: ['MINIGIOCO', 'p'], pioggia: ['PIOGGIA DI FIORINI', 'y'], gigante: ['DANTONE GIGANTE', 'r'], stanza: ['DENTRO UN LIBRO', 'e'], negozio: ['BOTTEGA', 'o'], epoca: ['MACCHINA DEL TEMPO', 'c'], energia: ['PRESA DI CORRENTE', 'u'], sotto: ['MONDO CAPOVOLTO', 'g'] };
const GIRO = ['gioco', 'pioggia', 'gigante', 'gioco', 'epoca', 'stanza', 'gioco', 'energia', 'negozio', 'sotto'];
class Portale9 {
  constructor(s) { this.s = s; this.x = s.x; this.y = s.y; this.w = this.h = 1; this.t = Math.floor(rnd(100)); if (!s.tipo) { save.stat.portaliVisti = (save.stat.portaliVisti | 0) + 1; s.tipo = GIRO[(save.stat.portaliVisti - 1) % GIRO.length]; s.cilecca = save.stat.portaliVisti > 1 && rnd() < .3; } if (s.tipo === 'gigante' && !s.fatto) prepara31(); }
  step(gm) {
    this.t++; const p = gm.p, d = Math.abs(p.cx - this.x), vic = d < 20 && Math.abs(p.feet - this.y) < 24 && !p.dead; this.pronto = vic && !this.s.fatto && !this.scena; if (!this.s.fatto && this.t % 6 === 0) { const a = rnd(6.28); gm.wd.part(this.x + Math.cos(a) * 20, this.y - 24 + Math.sin(a) * 24, -Math.cos(a) * .6, -Math.sin(a) * .7, 26, { c: PORTALI[this.s.tipo][1] }); } if (d < 90 && this.t % 100 === 0 && !this.s.fatto) sfx('plana');
    if (this.scena) { this.scena.t++; if (this.scena.t === 50) { incontra(gm, this.x - 18, this.y, this.scena.id, VIAGGIATORI, () => { this.scena.via = 1; }); } if (this.scena.via) { this.scena.via++; if (this.scena.via === 30) { sfx('svanisce'); gm.pop(this.x, this.y - 56, 'RIPROVA: ORA FUNZIONA', 'g'); this.scena = null; this.s.cilecca = false; } } return; }
    if (this.pronto && hit.up && p.ground && gm.control && !gm.talk) this.entra(gm);
  }
  entra(gm) {
    const p = gm.p, s = this.s; p.vx = 0; gm.stat('portali'); if (s.cilecca) { annota('cilecca', gm); sfx('boom'); gm.wd.shake = 14; gm.flash = 8; for (let i = 0; i < 12; i++) gm.wd.part(this.x + rnd(30) - 15, this.y - rnd(40), rnd(2) - 1, -rnd(1.5), 40, { f: 'fumo' }); gm.pop(this.x, this.y - 58, 'CILECCA!', 'r'); const L = Object.keys(VIAGGIATORI).filter(k => hasFrame('celebri/' + k + '0')), gia = save.incontri || {}, N = L.filter(k => !gia[k]); if (!L.length) { s.cilecca = false; return; } this.scena = { t: 0, id: (N.length ? N : L)[Math.floor(rnd((N.length || L.length)))] }; trofeo('cilecca'); return; }
    s.fatto = true; sfx('eroe'); gm.flash = 10; gm.pop(this.x, this.y - 58, PORTALI[s.tipo][0] + '!', PORTALI[s.tipo][1]); trofeo('portale'); const k = s.tipo;
    if (k === 'gioco') { const i = (save.stat.minigiochi | 0) % GIOCHI.length; save.stat.minigiochi = (save.stat.minigiochi | 0) + 1; gm.sospeso = true; go(() => apriGioco(GIOCHI[i].id, () => { app.ui = 'gioco'; gm.sospeso = false; play(''); play(gm.def.music); return gm; }, gm), 'pagina'); }
    else if (k === 'negozio') { gm.sospeso = true; go(() => new Shop(() => { app.ui = 'gioco'; gm.sospeso = false; play(''); play(gm.def.music); return gm; })); }
    else if (k === 'stanza') gm.entraLibro(Math.floor(rnd(9)));
    else if (k === 'pioggia') gm.magia = { k, t: 420 }; else if (k === 'energia') { caricaE(gm, 100); p.terz = 3; p.hp = p.maxHp; sfx('cura'); gm.pop(p.cx, p.y - 30, 'TUTTO CARICO!', 'g'); }
    else { gm.magia = { k, t: k === 'gigante' ? 720 : 1080 }; if (k === 'gigante') { prepara31(); sfx('ruggito'); gm.wd.shake = 10; } }
  }
  draw(gm, cx, cy) {
    const X = Math.round(this.x - cx), Y = Math.round(this.y - cy + 1), t = this.t; if (X < -60 || X > W + 60) return; const rotto = this.scena, spento = this.s.fatto, f = rotto || spento ? 'scena/portale1' : 'scena/portale0'; if (!spento && !rotto) { const c = PORTALI[this.s.tipo][1]; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + t * .04, r = 25 + Math.sin(t * .08 + i) * 3; rect(X + Math.cos(a) * r * .8 - 1, Y - 24 + Math.sin(a) * r - 1, 3, 3, i & 1 ? c : 'w'); } }
    g.save(); if (spento) g.globalAlpha = .55; sprFeet(f, X, Y); g.restore(); if (!spento && !rotto) { for (let i = 0; i < 9; i++) { const k = (t * .012 + i / 9) % 1, a = k * 12 + i * .7, r = (1 - k) * 13; rect(X + Math.cos(a) * r * .72 - 1, Y - 25 + Math.sin(a) * r - 1, 2, 2, i % 3 ? 'w' : PORTALI[this.s.tipo][1]); } }
    if (rotto) { const q = this.scena, k = Math.min(1, q.t / 40), x = X - 18 * k, v = q.via ? Math.min(1, q.via / 28) : 0; g.save(); if (v) g.globalAlpha = 1 - v; if (q.t > 6) sprFeet('celebri/' + q.id + (q.t < 50 || q.via ? 1 : 0), x + v * 18, Y - Math.sin(k * 3.14) * 16, false); g.restore(); } if (this.pronto) invito(this, X, Y - 62);
  }
}
MAKE['ნ'] = s => new Portale9(s);

// ---------- magie che durano qualche secondo ----------
export function stepMagia(gm) {
  colpiGiganti31(gm);
  const m = gm.magia, p = gm.p; if (!m) return; if (p.dead || gm.win) { gm.magia = null; return; } m.t--; if (m.k === 'pioggia') { if (m.t % 9 === 0) { const x = gm.wd.cam.x + 20 + rnd(W - 40); butta(gm, rnd() < .12 ? 'o' : rnd() < .04 ? '+' : '$', x, gm.wd.cam.y + 22, 0, 0); } }
  if (m.k === 'gigante') { p.inv = Math.max(p.inv, 3); for (const e of gm.wd.ents) if (e.enemy && !e.gone && !e.ghost && overlap(e, { x: p.x - 12, y: p.y - 24, w: p.w + 24, h: p.h + 24 })) { e.hurt(9, p.face, gm, 'onda'); gm.wd.shake = 6; } if (p.ground && Math.abs(p.vx) > .4 && m.t % 14 === 0) { gm.wd.shake = Math.max(gm.wd.shake, 3); sfx('atterra'); } }
  if (m.k === 'epoca' && m.t % 360 === 359) { m.e = ['bn', 'tascabile', 'neon'][Math.floor(m.t / 360) % 3]; gm.pop(p.cx, p.y - 20, { bn: 'CINEMA MUTO, 1920', tascabile: 'CONSOLE TASCABILE, 1989', neon: 'FUTURO, 2087' }[m.e], 'w'); sfx('pagina2'); } if (m.k === 'sotto') m.e = 'capovolto';
  if (m.t <= 0) { gm.magia = null; sfx('svanisce'); gm.pop(p.cx, p.y - 16, 'FINE DELLA MAGIA', 'l'); }
}
export const effettoMagia = () => { const s = app.scene; return s instanceof Play && s.magia && !s.pause ? s.magia.e || '' : ''; };
export function drawMagia(gm) { const m = gm.magia; if (!m || gm.talk || gm.win) return; const n = m.k === 'gigante' ? 720 : m.k === 'pioggia' ? 420 : 1080, w = Math.round(76 * m.t / n); rect(W / 2 - 40, 30, 80, 6, 'k'); rect(W / 2 - 38, 32, w, 2, m.t < 120 && (gm.t >> 2) & 1 ? 'w' : PORTALI[m.k][1]); }
export const gigante = gm => gm.magia && gm.magia.k === 'gigante' ? 1 + Math.min(1, (720 - gm.magia.t) / 24, gm.magia.t / 24) * (superG() ? .9 : 1) : 1; // a 8 e 16 bit è il doppio preciso: pixel tutti uguali
