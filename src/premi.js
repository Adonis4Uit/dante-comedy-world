// Quello che si vede e si sblocca fuori dai livelli: giornale del gufo, album segreto, livelli PLUS, juke-box, cartolina, sfida a un amico.
import { Cartoline } from './cartoline.js';
import { dueM } from './lingua.js';
import { DEMO, VERSIONE, g, W, H, PAL, buf, spr, sprFeet, sprBody, sprPart, rect, text, textC, wrap, panel, fade, hit, pad, save, storeSave, clamp, rnd, hasFrame, frameSize, scalda } from './core.js';
import { play, sfx, SONGS } from './audio.js';
import { tasto, tastoW, avvisi } from './quadri.js';
import { LEVELS } from './levels.js';
import { PLUS } from './cerchi.js';
import { TROFEI } from './voci.js';
import { attivi } from './pacchi.js';
import { Negozio } from './laboratorio.js';
import { app, go, Play, Title, MapScene, Shop, startLevel, bigText, trofeo, SKINS, Card } from './scenes.js';
import { Duello } from './duello.js';
import { Cielo } from './bonus.js';
import { Gabbia } from './cella.js';
import { Patentino } from './strade.js';
import { SalaAttesa } from './segreti.js';
import { Officina } from './officina.js';
import { Intervista } from './scenette.js';

const Q = (L, k) => L[Math.abs(k | 0) % L.length];
const CHI = { dante: 'DANTE', bea: 'BEATRICE', virgilio: 'VIRGILIO' };
// ---------- il giornale del gufo ----------
const DI_ID = { paradiso: ['EVASIONE DAL PARADISO', 'SAN PIETRO: «E CHI RISPONDE AL TELEFONO?»'], selva: ['TRE FIERE CERCANO CASA', 'IL POETA: «ERANO ALLEGORIE»'], acheronte: ['CARONTE: SCIOPERO SOSPESO', 'PENDOLARI IN FESTA SULLA RIVA'], limbo: ['MINOSSE SENZA CODA AGLI SPORTELLI', 'ATTESA RECORD: DUE SECOLI SOLTANTO'], lussuria: ['BUFERA IN CALO, CUORI IN RIALZO', 'I DUE AMANTI: «ORA LEGGIAMO IN SILENZIO»'], gola: ['CERBERO MANGIA TUTTO. ANCHE I VERSI', 'CIACCO: «IO ERO A CENA»'], ufficio: ['ACCOLTO UN RECLAMO. È IL PRIMO', 'IL DIRETTORE VOLA VIA CON LA SCRIVANIA'], rivincita: ['LE FIERE CHIEDONO LA RIVINCITA. ANCORA', 'IL POETA HA GLI STIVALI MORSICATI'], prove: ['IL CORO CANTA INTONATO. PANICO', 'IL VICINATO: «NON SUCCEDEVA DAL 312»'], gatti: ['I GATTI APRONO IL TETTO AL PUBBLICO', 'INGRESSO: UN CROCCHINO'],
  avarizia: ['PLUTO IN ROSSO. È IL SUO COLORE', 'I RISPARMIATORI: «ERANO TUTTI SUOI»'], dite: ['LE FURIE SCIOLGONO IL GRUPPO', 'IL TOUR CONTINUA SENZA DI LORO. MEGLIO'], malebolge: ['IL MINOTAURO SI È PERSO. IN CASA SUA', 'CONSEGNATA UNA MAPPA. AL CONTRARIO'], cocito: ['LUCIFERO PIANGE: «SONO SENSIBILE»', 'IL LAGO GELATO SALE DI DUE DITA'],
  mimo: ['IL MIMO HA PARLATO. NON SMETTE PIÙ', 'I VICINI CHIEDONO INDIETRO IL SILENZIO'], epoche: ['VISTO UN POETA NEL FUTURO', 'E NEL PASSATO. E DI NUOVO AL BAR'], teatro: ['SVENTATA UNA PRIMA A TEATRO', 'IL PUBBLICO È RIMASTO PER IL BUFFET'], biblioteca: ['LIBRO RESTITUITO DOPO SEI SECOLI', 'LA MULTA SUPERA IL BILANCIO DI FIRENZE'], autogrill: ['CODA ALL\'AUTOGRILL DELL\'ALDILÀ', 'FINITO IL PANINO. INIZIATA LA RIVOLTA'], fogne: ['ODORE SOSPETTO NELLE FOGNE', 'GLI ESPERTI: «È IL SOLITO»'], treno: ['TRENO DELLE ANIME IN ORARIO', 'LE FERROVIE SI SCUSANO PER IL DISAGIO'], ruoli: ['SCAMBIO DI PERSONA: NESSUNO SE NE ACCORGE', 'TRANNE IL NASO'], purgatorio: ['PURGATORIO: SI SALE, MA C\'È CODA', 'UN PASSO AVANTI E DUE SCUSE'] };
// Quello che hai combinato davvero (0.1.23): fra i fatti di oggi se ne sceglie uno, mai lo stesso di ieri.
const FATTI23 = [
  [r => r.cr.nido, ['ARRESTATO GABBIANO CON LA MASCHERINA', 'NEL NIDO TROVATI ANCHE DUE CALZINI'], ['POETA RUBA IN CASA DI UN LADRO', 'IL GABBIANO SPORGE DENUNCIA']], [r => r.cr.furto && !r.cr.nido, ['FURTO CON SCASSO E CON ALI', 'IL LADRO È BIANCO, HA IL BECCO E RIDE'], ['«GNEC GNEC»: LE ULTIME PAROLE DEL LADRO', 'RUBATI FIORINI E DIGNITÀ']],
  [r => r.cr.presa, ['AGGREDITO DA UNA STATUA', 'LEI: «ERO GIÀ LÌ. DAL 1300»'], ['STATUA SI MUOVE. IL MUSEO NEGA', 'IL PIEDISTALLO È STATO VISTO IN FUGA']], [r => r.cr.fantasma, ['BATTE SE STESSO E SI FA I COMPLIMENTI', 'IL FANTASMA: «ERO DISTRATTO»'], ['FANTASMA SUPERATO A DESTRA', 'MULTA PER TUTTI E DUE']],
  [r => r.cr.meteo === 'fiorini', ['PIOVONO SOLDI. IL METEO DICEVA SERENO', 'ESAURITI GLI OMBRELLI. ROVESCIATI']], [r => r.cr.meteo && r.cr.meteo !== 'fiorini', ['IL METEO SBAGLIA ANCORA', 'IL METEOROLOGO: «HO VISTO GIUSTO, MA IERI»']], [r => r.tempo > 0 && r.tempo < 3600 && r.i >= 0, ['POETA VISTO PASSARE. FORSE', 'NESSUNO HA FATTO IN TEMPO A SALUTARE']],
  [r => r.svenuti === 1, ['CADE UNA VOLTA SOLA. GRANDI PROGRESSI', 'LA MAMMA: «STA MANGIANDO MEGLIO»'], ['UN SOLO SVENIMENTO. DELUSI I TIFOSI', 'AVEVANO PORTATO I CUSCINI']], [r => r.svenuti >= 2 && r.svenuti < 5, ['SVIENE, SI ALZA, SVIENE', 'IL PAVIMENTO: «ORMAI CI CONOSCIAMO»']], [r => r.svenuti >= 9, ['IL PAVIMENTO CHIEDE LE FERIE', r => r.svenuti + ' CADUTE: È RECORD REGIONALE']],
  [r => r.colpi >= 12, ['HA PRESO TUTTO. ANCHE GLI SCHIAFFI', 'IL MEDICO: «È PIÙ LIVIDO CHE POETA»'], ['NEMICI STANCHI DI PICCHIARE', 'SCIOPERO DEI FORCONI DALLE NOVE ALLE DODICI']], [r => !r.nemici && r.i > 0, ['ATTRAVERSA L\'INFERNO SENZA TOCCARE NESSUNO', 'I MOSTRI: «NEANCHE UN CIAO»']], [r => r.nemici >= 45, ['CHIUSO UN CERCHIO PER MANCANZA DI MOSTRI', 'SI ASSUME: BASTANO CORNA PROPRIE']],
  [r => r.poteri >= 5, ['TROPPE TERZINE: ESPLODE LA METRICA', r => r.poteri + ' SUPER MOSSE, IL VICINATO PROTESTA']], [r => r.pagine === 7, ['RITROVATE TUTTE LE PAGINE PERDUTE', 'L\'AUTORE: «ERANO MEGLIO PERDUTE»']], [r => r.who === 'virgilio', ['GUIDA TURISTICA FA TUTTO DA SOLA', 'IL CLIENTE ERA DIETRO A FARSI L\'ALLORO']], [r => r.who === 'bea', ['CHITARRA A TUTTO VOLUME NEI GIRONI', 'I DANNATI: «FINALMENTE UNA PENA NUOVA»']],
  [r => r.cadute === 1, ['INCIAMPA IN UN BUCO. IL BUCO STA BENE', 'APERTA UNA RACCOLTA PER IL BUCO']], [r => r.chi === 'boss', ['QUASI VINCEVA IL BOSS', 'POI SI È RICORDATO CHE È UNA COMMEDIA']],
];
const voce23 = (v, r) => typeof v === 'function' ? v(r) : v;
function fatto23(r) {
  if (!r.cr) r.cr = {}; const L = []; FATTI23.forEach(([c, ...T], i) => { let ok; try { ok = c(r); } catch (e) { ok = 0; } if (ok) T.forEach((t, k) => L.push([i * 10 + k, voce23(t[0], r), voce23(t[1], r)])); }); if (!L.length) return null; const D = L.filter(q => q[0] !== save.stat.titolo23), q = (D.length ? D : L)[Math.floor(rnd((D.length ? D : L).length))]; save.stat.titolo23 = q[0]; return [q[1], q[2]];
}
// Il titolo si decide una volta sola: giornale e cartolina dicono la stessa cosa. La foto dello scandalo vince su tutto; le altre volte metà fatti di oggi, metà notizie del cerchio.
function titolo(r) {
  if (r.tit23) return r.tit23; const f = !r.foto && rnd() < .6 ? fatto23(r) : null; return (r.tit23 = f || titoloCerchio(r));
}
function titoloCerchio(r) {
  if (r.foto) return [(r.foto.who === 'virgilio' ? 'IL CLASSICO CHE STRISCIA' : r.foto.who === 'bea' ? 'BEATRICE STRISCIA. MA CON STILE' : 'SCANDALO: IL POETA STRISCIA!'), 'IN ESCLUSIVA LA FOTO CHE LUI NON VOLEVA']; if (r.svenuti >= 5) return ['«È CADUTO ANCORA», DICONO I VICINI', r.svenuti + ' SVENIMENTI IN UN POMERIGGIO']; if (!r.colpi) return ['NEANCHE UN GRAFFIO. SOSPETTI', 'APERTA UN\'INCHIESTA SULLA FORTUNA']; if (r.cadute >= 3) return ['LA GRAVITÀ VINCE ' + r.cadute + ' A ZERO', 'NEWTON NON È ANCORA NATO E GIÀ SE LA RIDE']; if (r.nemici >= 30) return ['INFERNO: MANCA PERSONALE', r.nemici + ' DIPENDENTI IN MALATTIA IN UN GIORNO']; return DI_ID[r.id] || ['IL VIAGGIO CONTINUA', 'E NESSUNO HA ANCORA CAPITO PERCHÉ'];
}
const BREVI = ['CERCASI STAGISTA PER GIRONE. MAX 700 ANNI.', 'VENDESI AUREOLA USATA, POCHI MIRACOLI.', 'OROSCOPO: GIORNATA INFERNALE. ANCHE DOMANI.', 'METEO: FUOCO, CON SCHIARITE DI FUOCO.', 'SMARRITA DIRITTA VIA. LAUTA RICOMPENSA.', 'AFFITTASI TOMBA LUMINOSA, VICINO TRANQUILLO.', 'CORSO DI SBANDIERATORI PER ANIME PIGRE.', 'IL PESCE DELL\'ACHERONTE: NON FRESCO.', 'RICETTA: ZUPPA DI NIENTE, PER QUATTRO.', 'SI CERCA CAPPUCCIO ROSSO, TAGLIA POETA.', 'VENDO SCALA, UN PIOLO. QUASI NUOVA.', 'PERSO GATTO ROSSO. LUI NON LO SA.', 'LEZIONI DI SVENIMENTO. PAVIMENTO COMPRESO.', 'CEDESI NIDO VISTA STIGE, PIENO DI ROBA NON MIA.', 'GRAN MIMO CERCA LOGOPEDISTA. HA MOLTO DA DIRE.', 'STATUA OFFRESI COME CUSTODE. NON SI MUOVE. GIURO.', 'CORSO DI METEO PER CORRISPONDENZA. PIOVERÀ.', 'SI AFFITTA OMBRA, POCO USATA, ZONA LIMBO.', 'ERRATA CORRIGE: IERI ABBIAMO SCRITTO TUTTO GIUSTO.', 'TEATRO: SERATA RINVIATA. IL SIPARIO HA MAL DI PIEGHE.'];
export class Giornale {
  constructor(r, poi) { if (r.i >= 0 && LEVELS[r.i + 1]) scalda(['copertine/' + LEVELS[r.i + 1].id]); this.cinema = true; this.r = r; this.poi = poi; this.t = 0; this.i = 0; this.titolo = titolo(r); this.n = save.stat.giornali = (save.stat.giornali || 0) + 1; storeSave(); play('fumetto'); app.ui = 'menu'; this.br = [Q(BREVI, this.n * 3), Q(BREVI, this.n * 3 + 1)]; this.voci = ['AVANTI', 'CARTOLINA']; if (r.i >= 0 && !r.bara) this.voci.push('SFIDA'); this.voci.push('INTERVISTA'); }
  tap(x, y) { if (y > 158) { let a = (W - this.voci.reduce((z, q) => z + q.length * 8 + 26, -26)) >> 1; this.voci.forEach((q, i) => { if (x > a - 14) this.i = i; a += q.length * 8 + 26; }); return true; } return this.t < 40; }
  step() {
    this.t++; if (this.t === 8) sfx('pagina2'); if (this.t < 30) return; if (hit.right) { this.i = (this.i + 1) % this.voci.length; sfx('menu'); } if (hit.left) { this.i = (this.i + this.voci.length - 1) % this.voci.length; sfx('menu'); }
    if (hit.start) { go(this.poi); return; } if (hit.a) { sfx('ok'); if (!this.i) go(this.poi); else if (this.i === 1) go(() => new Cartoline(this.r, this)); else if (this.voci[this.i] === 'SFIDA') sfida(this.r); else go(() => new Intervista(() => { play('fumetto'); app.ui = 'menu'; return this; }, this.r.chi)); }
  }
  draw() {
    const r = this.r, t = this.t, s = t < 26 ? 26 - t : 0; rect(0, 0, W, H, 'n'); for (let i = 0; i < 40; i++) rect((i * 53) % W, (i * 37 + (t >> 1)) % H, 1, 1, 'u'); g.save(); if (s) { g.translate(W / 2, H / 2); g.rotate(s * .5); g.scale(1 - s / 27, 1 - s / 27); g.translate(-W / 2, -H / 2); }
    rect(14, 3, 294, 156, 'k'); rect(12, 1, 294, 156, 'k'); rect(13, 2, 292, 154, 'e'); bigText('GAZZETTA DEL GUFO', 159 - 138, 2, 'k', 'e'); rect(18, 24, 282, 1, 'k'); rect(18, 26, 282, 1, 'k'); text('ANNO 1300, N. ' + this.n, 20, 30, 'b'); text('UN OBOLO', 236, 30, 'b'); rect(18, 40, 282, 1, 'k');
    const L = wrap(this.titolo[0], 34); L.forEach((q, i) => textC(q, 45 + i * 10, 'R', null, 159)); const y = 47 + L.length * 10; wrap(this.titolo[1], 34).forEach((q, i) => textC(q, y + i * 9, 'k', null, 159));
    // Foto in bianco e nero di quello che è successo.
    const fy = 76; rect(20, fy, 104, 62, 'k'); g.save(); g.beginPath(); g.rect(21, fy + 1, 102, 60); g.clip(); const d = LEVELS.find(q => q.id === r.id) || PLUS.find(q => q.id === r.id) || {}, bg = d.bg || 'sfondi/selva'; sprPart(bg, 100, 70, 102, 60, 21, fy + 1); sprPart((d.biome || 'selva') + '_top', 0, 0, 32, 12, 21, fy + 50); for (let x = 0; x < 102; x += 32) sprPart((d.biome || 'selva') + '_top', 0, 0, 32, 12, 21 + x, fy + 50);
    const w = r.who; if (r.foto) { sprBody(r.foto.f, 74, fy + 51); spr('nemici/paparazzo1', 96, fy + 8, false); } else { const b = r.boss; sprBody(w + '/' + (r.colpi > 8 ? 'colpito' : w === 'virgilio' ? 'balla0' : 'vittoria'), 52, fy + 51); const f = { fiere: 'boss/lupa0', caronte: 'boss/caronte0', pietro: 'boss/pietro4', minosse: 'boss/minosse1', amanti: 'boss/amanti1', cerbero: 'boss/cerbero0', direttore: 'boss/direttore2', trio: 'boss/leone1', pluto: 'boss/pluto0', furie: 'boss/furiaA0', gerione: 'boss/gerione0', correttore: 'boss/correttore0', caffe: 'boss/caffe0', mimo: 'boss/mimo0' }[b]; if (f) sprFeet(f, 94, fy + 51); else sprFeet('comparse/gufo0', 98, fy + 51); }
    g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(21, fy + 1, 102, 60); g.globalCompositeOperation = 'source-over'; g.restore();
    const X = 130; let Y = fy; const riga = (a, b, c = 'k') => { text(a, X, Y, 'b'); text(b, 300 - b.length * 8, Y, c); Y += 10; }; riga('PUNTI', String(r.punti), 'R'); riga('NEMICI', String(r.nemici)); riga('CADUTE', String(r.cadute)); rect(X, Y, 170, 1, 'B'); Y += 3;
    if (r.sfida) { const ok = r.punti > r.sfida.p; wrap(ok ? 'SFIDA VINTA! ' + r.sfida.n + ' ERA A ' + r.sfida.p + '.' : r.sfida.n + ' RESTA DAVANTI CON ' + r.sfida.p + '.', 21).forEach(q => { text(q, X, Y, ok ? 'G' : 'R'); Y += 9; }); } else for (const q of wrap(this.br[(t >> 8) & 1], 21)) { text(q, X, Y, 'd'); Y += 9; }
    spr('ritratti/gufo0', 270, 124); text(r.record ? 'NUOVO RECORD!' : r.bara ? 'TRUCCHI ACCESI' : 'A CURA DEL GUFO', 20, 143, r.record ? 'R' : 'b'); g.restore();
    if (t > 30) { let x = (W - this.voci.reduce((a, q) => a + q.length * 8 + 26, -26)) >> 1; this.voci.forEach((q, i) => { text(q, x, 166, i === this.i ? 'w' : 'l'); if (i === this.i) spr('cursore', x - 11, 166); x += q.length * 8 + 26; }); }
  }
}

// ---------- cartolina e sfida ----------
const SITO = 'https://adonisgagliardi.com/dantecomedyworld/';
const nota2 = (a, b, i = 'icone/cartolina') => avvisi.push({ n: b, sopra: a, i, t: 0 });
export function classica(r) {
  const d = LEVELS.find(z => z.id === r.id) || PLUS.find(z => z.id === r.id) || {}; spr(d.bg || 'sfondi/selva', 0, 0); for (let x = 0; x < W; x += 32) { sprPart((d.biome || 'selva') + '_top', 0, 0, 32, 16, x, 146); sprPart((d.biome || 'selva') + '_fill', 0, 0, 32, 32, x, 162); }
  rect(0, 0, W, 34, 'k'); bigText('DANTE COMEDY WORLD', 13, 3, 'y'); textC(r.nome, 24, 'w'); const T = Object.keys(save.trofei).length; panel(12, 42, 150, 62, 'y', 'n'); text('PUNTI ' + r.punti, 22, 50, 'w'); text('NEMICI ' + r.nemici, 22, 61, 'c'); text('TROFEI ' + T + '/' + TROFEI.length, 22, 72, 'y'); text('SVENIMENTI ' + save.faints, 22, 83, 'p');
  const b = titolo(r); panel(170, 42, 140, 62, 'l', 'e'); wrap(/[«»]/.test(b[0]) ? b[0] : '«' + b[0] + '»', 15).slice(0, 4).forEach((s, i) => text(s, 180, 49 + i * 11, 'R')); sprBody('dante/balla0', 96, 147); sprBody('bea/vittoria', 160, 147); sprBody('virgilio/balla1', 222, 147, true); (r.balla || []).slice(0, 2).forEach((n, i) => { const f = hasFrame(n + '0') ? n + '0' : n; sprFeet(f, i ? 284 : 34, 147, !i); }); rect(0, 168, W, 12, 'k'); textC('ADONISGAGLIARDI.COM/DANTECOMEDYWORLD', 170, 'y');
}
// Disegna la cartolina scelta nel foglio di gioco, la copia in grande e rimette tutto com'era.
export function spedisci9(r, f) {
  const c = document.createElement('canvas'); c.width = 1280; c.height = 720; const q = c.getContext('2d'); q.imageSmoothingEnabled = false; const tieni = document.createElement('canvas'); tieni.width = buf.width; tieni.height = buf.height; tieni.getContext('2d').drawImage(buf, 0, 0); f(r);
  q.drawImage(buf, 0, 0, 1280, 720); g.drawImage(tieni, 0, 0, W, H); const nome = 'dante-comedy-world-' + r.id + '.png'; trofeo('postino'); consegna(c, nome, dueM('Il mio viaggio in Dante Comedy World: ', 'My journey in Dante Comedy World: ') + r.punti + dueM(' punti in «', ' points in «') + r.nome + '». ' + SITO);
}
// Condivisione: menu del telefono dove c'è, altrimenti si salva il file.
async function consegna(c, nome, frase) {
  const N = window.DCWApp; if (N && N.condividi) { const r = N.condividi(c.toDataURL('image/png').split(',')[1], nome, frase); nota2('CARTOLINA', r === false ? 'NON SALVATA' : 'PRONTA DA MANDARE'); return; }
  const blob = await new Promise(r => c.toBlob(r, 'image/png')); try { const f = new File([blob], nome, { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], text: frase }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); nota2('CARTOLINA', 'SALVATA'); } catch (e) { nota2('CARTOLINA', 'NON RIESCO A SALVARLA'); }
}
export const firma = (i, p, n) => { let h = 7; for (const c of i + '.' + p + '.' + n) h = (h * 31 + c.charCodeAt(0)) >>> 0; return (h % 1296).toString(36).padStart(2, '0'); };
export async function sfida(r) {
  const n = (save.nome || 'UN AMICO').replace(/[^A-Z0-9 ]/g, '').slice(0, 10), l = SITO + 'game#s=' + r.i + '.' + r.punti + '.' + encodeURIComponent(n) + '.' + firma(r.i, r.punti, n), frase = dueM('Ti sfido a Dante Comedy World! ', 'I challenge you at Dante Comedy World! ') + r.punti + dueM(' punti in «', ' points in «') + r.nome + dueM('». Fai di meglio: ', '». Beat that: ') + l; trofeo('duellante');
  const N = window.DCWApp; if (N && N.testo) { N.testo(frase); return; } try { if (navigator.share) { await navigator.share({ text: frase }); return; } } catch (e) { if (e && e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(frase); nota2('SFIDA', 'LINK COPIATO'); } catch (e) { nota2('SFIDA', 'COPIA NON PERMESSA QUI'); }
}
export function leggiSfida(h) { const m = /^#s=(\d)\.(\d{1,6})\.([^.]{1,40})\.(\w{2})$/.exec(h || ''); if (!m) return null; let n = 'UN AMICO'; try { n = decodeURIComponent(m[3]).toUpperCase().replace(/[^A-Z0-9 ]/g, '').slice(0, 10) || n; } catch (e) { return null; } const i = +m[1], p = +m[2]; return i < LEVELS.length && firma(i, p, n) === m[4] ? { i, p, n } : null; }
export class Sfidante {
  constructor(s) { this.s = s; this.t = 0; this.cinema = true; play('boss'); }
  tap() { return true; }
  step() { this.t++; if (this.t > 20 && (hit.a || hit.start)) { sfx('ok'); const s = this.s; go(() => new Card(LEVELS[s.i], () => new Play(s.i, { sfida: s }))); } if (this.t > 20 && hit.b) go(() => new Title()); }
  draw() { rect(0, 0, W, H, 'R'); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283 + this.t * .01; for (let r = 30; r < 220; r += 6) rect(160 + Math.cos(a) * r, 90 + Math.sin(a) * r, 2 + r / 16, 2 + r / 16, i & 1 ? 'r' : 'o'); } bigText('SFIDA!', 112, 18, 'y'); panel(30, 46, 260, 84, 'y', 'n'); textC(this.s.n + ' HA FATTO', 58, 'w'); bigText(String(this.s.p), 160 - String(this.s.p).length * 8, 70, 'y'); textC('IN ' + LEVELS[this.s.i].name, 94, 'c'); textC('SAPRESTI FARE DI MEGLIO?', 112, 'w'); sprBody('dante/impreca', 60, 170); sprBody('bea/duello1', 262, 170, true); if ((this.t >> 4) & 1) textC('TOCCA O PREMI PER GIOCARE', 150, 'w', 'k'); }
}

// ---------- livelli PLUS e livelli dei pacchetti ----------
export class Plus {
  constructor() { this.t = 0; this.i = 0; play('mappa'); app.ui = 'menu'; this.L = [...PLUS.map(d => ({ d, ok: d.serve(save) && !(DEMO && d.id !== 'prove'), come: DEMO && d.id !== 'prove' ? 'GIOCO COMPLETO' : d.come, n: d.name })), ...attivi().flatMap(p => p.livelli.map(d => ({ d, ok: true, n: d.name, da: p.nome }))), { d: { id: '', sub: 'CONTENUTI EXTRA' }, ok: true, n: 'NEGOZIO DELLE MOD', pac: 1 }]; }
  tap(x, y) { if (y < 18 && x > 220) { go(() => new MapScene()); return false; } const k = Math.floor((y - 26) / 12) + Math.max(0, this.i - 8); if (y >= 26 && k >= 0 && k < this.L.length && y < 134) { if (this.i === k) return true; this.i = k; sfx('menu'); } return false; }
  step() { this.t++; const n = this.L.length; if (hit.down) { this.i = (this.i + 1) % n; sfx('menu'); } if (hit.up) { this.i = (this.i + n - 1) % n; sfx('menu'); } if (hit.b || hit.start) { sfx('menu'); go(() => new MapScene()); return; } if (hit.a) { const q = this.L[this.i]; if (!q.ok) { sfx('no'); this.no = 40; return; } sfx('ok'); if (q.pac) go(() => new Negozio(() => new Plus())); else apri(q.d); } }
  draw() {
    rect(0, 0, W, H, 'n'); for (let i = 0; i < 50; i++) rect((i * 53 + (this.t >> 2)) % W, (i * 37) % H, 1, 1, 'v'); text('LIVELLI PLUS', 10, 6, 'y'); { const w = tastoW('b'); tasto('b', W - 38 - w, 3); text('ESCI', W - 34, 6, 'l'); }
    const a = Math.max(0, this.i - 8); this.L.slice(a, a + 9).forEach((q, j) => { const i = a + j, y = 28 + j * 12, fatto = save.plus && save.plus[q.d.id]; text(q.ok ? q.n.slice(0, 30) : '? ? ?', 30, y, i === this.i ? 'w' : q.ok ? 'c' : 'd'); if (i === this.i) spr('cursore', 18, y); if (fatto) spr('scintilla0', W - 22, y); }); const q = this.L[this.i], j = this.no > 0 ? ((this.no-- >> 2) & 1 ? 2 : -2) : 0; panel(8 + j, 136, W - 16, 38, q.ok ? 'y' : 'r', 'k'); textC(q.ok ? q.d.sub : 'PER APRIRLO:', 144, q.ok ? 'y' : 'l'); wrap(q.ok ? (q.da ? 'DAL PACCHETTO ' + q.da.toUpperCase() : q.pac ? 'ACCENDI, SPEGNI O CARICA CONTENUTI NUOVI' : 'PREMI PER GIOCARE') : q.come, 36).slice(0, 2).forEach((s, i) => textC(s, 155 + i * 9, 'w'));
  }
}
export function apri(d) { if (d.patentino) go(() => new Patentino(() => new Plus())); else if (d.sala9) go(() => new SalaAttesa(() => new Plus())); else if (d.cella) go(() => new Gabbia(() => new Plus())); else if (d.cielo) go(() => new Cielo(() => new Plus())); else if (d.duello) go(() => new Duello()); else go(() => new Card(d, () => new Play(d))); }

// ---------- juke-box di Caronte ----------
export const DISCHI = [['titolo', 'TEMA DEL TITOLO'], ['sigla', 'SIGLA DI TESTA'], ['paradiso', 'ARPE FINO ALLE 17', 'paradiso'], ['punk', 'FUGA PUNK', 'paradiso'], ['selva', 'MI RITROVAI', 'selva'], ['acheronte', 'REMI E RIMORSI', 'acheronte'], ['boss', 'TRE FIERE IN FILA', 'acheronte'], ['limbo', 'MINUETTO DEI POETI', 'limbo'], ['lussuria', 'TANGO NELLA BUFERA', 'lussuria'], ['gola', 'POLCA DELLA DIGESTIONE', 'gola'], ['penna', 'RAGTIME A MARGINE', 'limbo'], ['coro', 'ALLELUIA (QUASI)', 'prove'], ['duello', 'PLETTRO D\'ORO', 'duello'], ['angelica', 'PER LE CORDE DEL CIELO', 'lussuria'], ['tarantella', 'TARANTELLA DEI GATTI', 'gatti'], ['stelle', 'A RIVEDER LE STELLE', 'gola'], ['avarizia', 'SWING DEL CONTO ROSSO', 'avarizia'], ['dite', 'MARCIA DI DITE', 'dite'], ['malebolge', 'TARANTELLA STORTA', 'malebolge'], ['cocito', 'CARILLON GELATO', 'cocito'], ['finale', 'TRIO SENZA INTONAZIONE', 'cocito'], ['teatro', 'OPERA BUFFA', 'teatro'], ['treno', 'BOOGIE DELLE ROTAIE', 'treno'], ['bimbo', 'XILOFONO A DUE DITA', 'pennarello'], ['battito', 'FUNK SUL DUE', 'battito'], ['natale', 'PASTORALE DEL GHIACCIO', 'cocito'], ['capitolo', 'APERTURA DI CAPITOLO'], ['sipario', 'VALZER DEL VELLUTO'], ['attesa', 'PRIMA DELLA BOTTA']];
export const discoAperto = q => !q[2] || !!save.dischi[q[2]] || !!(save.plus && save.plus[q[2]]);
export class Jukebox {
  get tasti() { return { a: 'SUONA', b: 'ESCI', c: 'REMIX' }; }
  constructor(back) { this.back = back; this.t = 0; this.i = 0; this.on = -1; this.rm = LEVELS.some((_, i) => remixAperto(i)) || !!save.trucchi.salti; play(''); app.ui = 'menu'; for (const p of attivi()) for (const k in p.brani) if (SONGS[k]) (this.mod = this.mod || []).push([k, (p.nome + ': ' + k).toUpperCase()]); this.L = [...DISCHI, ...(this.mod || [])]; }
  tap(x, y) { if (y > 160 || y < 16) { go(() => new Shop(this.back)); return false; } const k = Math.floor((y - 28) / 11) + this.a; if (k >= 0 && k < this.L.length) { if (this.i === k) return true; this.i = k; sfx('menu'); } return false; }
  get a() { return clamp(this.i - 5, 0, Math.max(0, this.L.length - 12)); }
  step() { this.t++; const n = this.L.length; if (hit.down || hit.right) { this.i = (this.i + 1) % n; sfx('menu'); } if (hit.up || hit.left) { this.i = (this.i + n - 1) % n; sfx('menu'); } if (hit.b || hit.start) { sfx('menu'); go(() => new Shop(this.back)); return; } if (hit.a) { const q = this.L[this.i]; if (!discoAperto(q)) { sfx('no'); return; } if (this.on === this.i) { this.on = -1; play(''); } else { this.on = this.i; play(''); play(q[0]); } } if (hit.c && this.on >= 0) { if (!this.rm) { sfx('no'); this.no9 = 120; } else { remixa(!remixOra()); if (remixOra()) trofeo('remix'); sfx('ok'); } } if (this.no9 > 0) this.no9--; }
  draw() {
    rect(0, 0, W, H, '#180828'); for (let i = 0; i < 9; i++) { const c = 'ryucpgmov'[(i + (this.on >= 0 ? this.t >> 3 : 0)) % 9]; g.globalAlpha = this.on >= 0 ? .5 : .16; rect(i * 36, 150 + Math.sin(this.t * .2 + i) * (this.on >= 0 ? 10 : 0), 34, 40, c); } g.globalAlpha = 1; text('JUKE-BOX DI CARONTE', 10, 6, 'y'); { const w = tastoW('b'); tasto('b', W - 38 - w, 3); text('ESCI', W - 34, 6, 'l'); }
    const b = this.on >= 0 && (this.t >> 3) & 1 ? 2 : 0; g.save(); g.translate(44, 128 - b); g.scale(2, 2); sprFeet('scena/jukebox', 0, 0); g.restore(); if (this.on >= 0) { for (let i = 0; i < 3; i++) { const k = (this.t + i * 30) % 90; spr('nota', 30 + i * 14 + Math.sin(k * .1) * 6, 40 - k * .3 + 6); } } sprBody((this.on >= 0 ? 'bea/balla' + ((this.t >> 4) & 1) : 'bea/fermo0'), 44, 168);
    panel(88, 20, 226, 140, 'y', 'k'); this.L.slice(this.a, this.a + 12).forEach((q, j) => { const i = this.a + j, y = 27 + j * 11, ok = discoAperto(q); text(ok ? q[1].slice(0, 23) : '? ? ?', 112, y, i === this.on ? 'y' : i === this.i ? 'w' : ok ? 'c' : 'd'); if (i === this.i) spr('cursore', 98, y); if (i === this.on) spr('icone/disco', 292, y - 4); }); if (this.no9 > 0) textC('REMIX: TROVA TUTTE LE PAGINE DI UN CERCHIO', 167, 'y'); else if (this.on >= 0) { const w = tastoW('c'), s = remixOra() ? 'REMIX ACCESO' : 'ACCENDI IL REMIX'; let x = 160 - (w + s.length * 8 + 3) / 2; x += tasto('c', x, 165) + 3; text(s, x, 167, remixOra() ? 'g' : this.rm ? 'w' : 'd'); } else textC('I DISCHI SI TROVANO NEI LIVELLI', 167, 'l');
  }
}

// ---------- album: figurine e curiosità che si aprono giocando ----------
const V = id => s => !!s.trofei[id], LV = n => s => s.level >= n, st = (k, n) => s => (s.stat[k] || 0) >= n;
// [titolo, testo, condizione, come si apre, scena: [sprite, x, y, rovescio]…]
export const ALBUM = [
  ['DANTE DA PICCOLO', 'A NOVE ANNI VIDE BEATRICE E SVENNE. L\'ALLENAMENTO È COMINCIATO PRESTO.', LV(1), 'FINISCI IL PARADISO', ['dante/svenuto', 110, 0], ['bea/fermo0', 180, 0, 1]],
  ['IL NASO', 'IL NASO DI DANTE HA UN SUO CAMERINO, UN SUO AGENTE E UNA SUA OMBRA.', st('cambi', 10), 'CAMBIA PROTAGONISTA 10 VOLTE', ['ritratti/dante2', 160, 0]],
  ['LA PRIMA CHITARRA', 'BEATRICE LA COSTRUÌ CON UN\'ARPA ROTTA. L\'ARPA NON ERA ROTTA PRIMA.', V('liutaia'), 'INCONTRA MATELDA', ['bea/duello0', 130, 0], ['scena/arpa', 200, 0]],
  ['VIRGILIO IN FERIE', 'IN MILLETRECENTO ANNI HA CHIESTO UN SOLO GIORNO LIBERO. PIOVEVA.', V('noia'), 'FAI STUFARE VIRGILIO', ['virgilio/picnic', 160, 0]],
  ['SAN PIETRO AL TELEFONO', 'RISPONDE SEMPRE AL PRIMO SQUILLO. SONO SEMPRE OFFERTE LUCE.', V('pietro'), 'BATTI SAN PIETRO', ['boss/pietro4', 160, 0]],
  ['LE FIERE A RIPOSO', 'LA LONZA FA LE FUSA, IL LEONE RUSSA, LA LUPA È A DIETA DA IERI.', V('fiere'), 'BATTI LE TRE FIERE', ['boss/lonza0', 90, 0], ['boss/leone0', 160, 0], ['boss/lupa0', 230, 0]],
  ['CARONTE MARINAIO', 'NON SA NUOTARE. PER QUESTO SI ARRABBIA TANTO QUANDO SCHIZZATE.', V('caronte'), 'BATTI CARONTE', ['boss/caronte1', 160, 0]],
  ['IL MODULO 33/B', 'SERVE PER CHIEDERE IL MODULO 33/A, CHE SERVE PER NON AVERNE PIÙ BISOGNO.', V('bollo'), 'FINISCI UN MODULO', ['nemici/burocrate2', 130, 0], ['scena/numeri', 200, 0]],
  ['IL GATTO', 'NESSUNO SA COME ENTRI. LUI NON SA COME MAI VOI USCIATE.', s => Object.keys(s.gatti).length >= 1, 'TROVA UN GATTO', ['comparse/gatto0', 160, 0]],
  ['I SEI GATTI', 'È SEMPRE LO STESSO GATTO. OPPURE NO. LUI NON COMMENTA.', V('gattaro'), 'TROVA TUTTI I GATTI', ['comparse/gatto1', 80, 0], ['comparse/gatto0', 130, 0], ['comparse/gatto1', 190, 0, 1], ['comparse/gatto0', 240, 0]],
  ['IL FAN NUMERO UNO', 'HA LA MAGLIETTA DEL TOUR 1300. LE DATE SONO TUTTE ALL\'INFERNO.', V('autografo'), 'FIRMA UN AUTOGRAFO', ['comparse/fan1', 130, 0], ['dante/lancia', 190, 0, 1]],
  ['BRUNETTO INTERROGA', 'NEL 1280 MISE UN TRE A DANTE. MOTIVO: «TROPPE STELLE NEL FINALE».', V('secchione'), 'RISPONDI GIUSTO A BRUNETTO', ['comparse/brunetto1', 200, 0], ['dante/colpito', 120, 0]],
  ['CIACCO, SOCIO', 'IL SUO PANINO PREFERITO È QUELLO DEGLI ALTRI.', st('panini', 3), 'COMPRA 3 PANINI', ['nemici/ciacco0', 160, 0]],
  ['CIACCO, AMICO VERO', 'HA PARATO UN COLPO PER TE. ERA CONVINTO FOSSE UNA POLPETTA.', st('panini', 12), 'COMPRA 12 PANINI', ['nemici/ciacco1', 130, 0], ['scena/spaghetti', 210, 0]],
  ['FARINATA E I VICINI', 'ABITA IN UNA TOMBA MOLTO LUMINOSA. FORSE TROPPO.', V('pettegolo'), 'PARLA MALE DEI GHIBELLINI', ['nemici/farinata1', 160, 0]],
  ['IL CORO INTONATO', 'È SUCCESSO UNA VOLTA SOLA. IL PUBBLICO HA CHIESTO IL RIMBORSO.', V('maestro'), 'ACCORDA IL CORO', ['comparse/voceA0', 110, 0], ['comparse/voceC0', 160, 0], ['comparse/voceB0', 210, 0]],
  ['MINOSSE IN BORGHESE', 'LA DOMENICA GIOCA A CARTE. LA CODA TIENE IL PUNTEGGIO.', V('minosse'), 'BATTI MINOSSE', ['boss/minosse2', 160, 0]],
  ['GLI AMANTI E IL LIBRO', 'SONO ANCORA A PAGINA DUE. IL SEGNALIBRO È DISPERSO.', V('amanti'), 'BATTI LA BUFERA', ['boss/amanti0', 160, 0]],
  ['CERBERO CUCCIOLO', 'TRE CUCCE, TRE CIOTOLE, UN SOLO GUINZAGLIO. MOLTO INGARBUGLIATO.', V('cerbero'), 'BATTI CERBERO', ['boss/cerbero0', 160, 0]],
  ['LA STATUA', 'QUANDO LA GUARDI È ARTE. QUANDO TI GIRI È UN PROBLEMA.', V('marmista'), 'ROMPI UNA STATUA', ['nemici/statua0', 130, 0], ['nemici/statua1', 200, 0]],
  ['PRIMA PAGINA', 'IL GUFO LEGGE SOLO IL SUO GIORNALE. LO TROVA MOLTO OBIETTIVO.', st('giornali', 5), 'LEGGI 5 GIORNALI', ['comparse/gufo0', 130, 0], ['icone/giornale', 190, 0]],
  ['CORPO MORTO', 'DANTE È SVENUTO COSÌ TANTE VOLTE CHE IL PAVIMENTO GLI DÀ DEL TU.', s => s.faints >= 25, 'SVIENI 25 VOLTE', ['dante/svenuto', 160, 0]],
  ['IL CAPPUCCIO', 'SOTTO CI SONO CAPELLI CASTANI. ERA UN SEGRETO DI STATO.', V('alloro'), 'RINCORRI L\'ALLORO', ['dante/corsa1', 130, 0], ['icone/alloro', 210, 0]],
  ['LUCIFERO ALLO SPECCHIO', 'TRE FACCE, UN SOLO SPAZZOLINO. LITIGANO TUTTE LE MATTINE.', LV(3), 'FINISCI L\'ACHERONTE', ['boss/lucifero0', 160, 0]],
  ['LA BAND', 'BEATRICE ALLA CHITARRA, UN DIAVOLO ALLA BATTERIA, LUCIFERO CHE STONA.', LV(6), 'FINISCI LA GOLA', ['bea/elettrica', 110, 0], ['boss/diavolo1', 170, 0], ['boss/lucifero1', 240, 0]],
  ['IL DUELLANTE', 'HA PERSO SOLO UNA VOLTA. ORA RACCONTA CHE ERA CONTROVENTO.', V('duello'), 'VINCI IL DUELLO', ['boss/chitarrista2', 200, 0], ['bea/vittoria', 120, 0]],
  ['L\'UFFICIO ANIME', 'ORARIO: DALLE 9 ALLE 9:04. CHIUSO PER PAUSA DALLE 9:01.', V('direttore'), 'BATTI IL DIRETTORE', ['boss/direttore0', 160, 0]],
  ['OPERA OMNIA', 'TUTTE LE PAGINE PERDUTE. C\'ERA SCRITTO: «COMPRARE IL LATTE».', V('edizione2'), 'LE 18 PAGINE DEI PRIMI SEI', ['icone/pagina', 130, 0], ['dante/vittoria', 170, 0]],
  ['GRAZIE', 'DISEGNATO, SCRITTO E SUONATO PER RIDERE. FIRMATO: ADONIS4U.', s => ALBUM.filter((q, i) => i < 28 && q[2](s)).length >= 20, 'APRI 20 FIGURINE', ['dante/balla0', 100, 0], ['bea/balla0', 160, 0], ['virgilio/balla0', 220, 0]],
];
export const aperte = () => ALBUM.filter(q => q[2](save)).length;
export class Album {
  constructor() { this.t = 0; this.i = 0; play('dolce'); app.ui = 'menu'; for (let i = 0; i < ALBUM.length; i++) if (ALBUM[i][2](save) && !save.album[i]) { this.i = i; break; } this.vista(); }
  vista() { if (ALBUM[this.i][2](save) && !save.album[this.i]) { save.album[this.i] = 1; storeSave(); this.nuova = 60; sfx('trofeo'); } }
  tap(x, y) { if (y < 18 && x > 200) { go(() => new Title()); return false; } this.muovi(x < W / 2 ? -1 : 1); return false; }
  muovi(d) { this.i = (this.i + d + ALBUM.length) % ALBUM.length; this.t = 0; sfx('menu'); this.vista(); }
  step() { this.t++; if (this.nuova > 0) this.nuova--; if (hit.b || hit.start) { sfx('menu'); go(() => new Title()); return; } if (hit.right || hit.a || hit.down) this.muovi(1); if (hit.left || hit.up) this.muovi(-1); }
  draw() {
    const [n, s, , come, ...L] = ALBUM[this.i], ok = ALBUM[this.i][2](save); rect(0, 0, W, H, '#40240c'); for (let y = 0; y < H; y += 6) rect(0, y, W, 1, '#54341c'); text('ALBUM SEGRETO ' + aperte() + '/' + ALBUM.length, 8, 5, 'y'); { const w = tastoW('b'); tasto('b', W - 38 - w, 2); text('ESCI', W - 34, 5, 'l'); }
    rect(38, 20, 246, 154, 'k'); rect(36, 18, 246, 154, 'k'); rect(37, 19, 244, 152, 'e'); rect(43, 25, 232, 82, 'k');
    // La scena sta solo dentro alla cornice.
    g.save(); g.beginPath(); g.rect(44, 26, 230, 80); g.clip(); if (ok) { sprPart('sfondi/' + ['paradiso', 'selva', 'acheronte', 'limbo', 'lussuria', 'gola', 'stelle'][this.i % 7], 44, 60, 230, 80, 44, 26); rect(44, 98, 230, 8, '#201020'); for (const [f, x, , r] of L) sprFeet(f, x, 99 - ((this.t + x) % 60 < 30 ? 0 : 1), r); } else { rect(44, 26, 230, 80, 'd'); for (const [f, x, , r] of L) sprFeet(f, x, 99, r, '#181824'); bigText('?', 152, 52, 'l'); } g.restore();
    textC(ok ? n : '? ? ?', 114, ok ? 'R' : 'b', null, 159); wrap(ok ? s : 'PER APRIRLA: ' + come, 28).forEach((q, i) => textC(q, 128 + i * 10, ok ? 'k' : 'b', null, 159)); if (this.nuova > 0 && (this.nuova >> 2) & 1) bigText('NUOVA!', 112, 88, 'y'); text('<', 16, 90, 'y'); text('>', 296, 90, 'y'); if (!((this.t >> 4) & 1)) { spr('cursore', 296, 90); } spr('cursore', 18, 90, true);
  }
}
