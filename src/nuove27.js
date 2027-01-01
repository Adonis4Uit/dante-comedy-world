// Risate e sorprese della 0.1.27: la scommessa di Virgilio, le sue barzellette, l'assemblea dei nemici, il traduttore dei mostri, i compleanni, le pozzanghere, la posta dei boss e la passeggiata zen.
import { g, W, H, save, storeSave, rect, spr, sprFeet, sprBody, text, textC, bigText, scritta9, wrap, tondaS, panel, clamp, rnd, hit, hasFrame } from './core.js';
import { dueM } from './lingua.js';
import { sfx, play, orchestra } from './audio.js';
import { TROFEI } from './voci.js';
import { LEVELS } from './levels.js';
import { app, go, trofeo, Title, Play } from './scenes.js';
import { ENEMY_CHARS } from './actors.js';
import { Faccia, tasto, tastoW } from './quadri.js';
import { Domanda } from './compagni.js';
import { CartaTappa, tappaMax } from './tappe.js';

TROFEI.push(['scom27', 'BANCO SBANCATO', 'VINCI TRE SCOMMESSE CON VIRGILIO', 'icone/fiorino'], ['barz27', 'HA RISO', 'ASCOLTA TUTTE LE BARZELLETTE DI VIRGILIO', 'icone/m_guida'], ['assem27', 'PAROLA ALLA DIFESA', 'CONVINCI L\'ASSEMBLEA DEI NEMICI A SCIOPERARE', 'icone/m_guida'], ['festa27', 'TANTI AUGURI', 'LASCIA FESTEGGIARE UN NEMICO', 'icone/fiorino'], ['zen27', 'IL SASSO HA CAPITO', 'FINISCI UNA PASSEGGIATA ZEN', 'icone/m_guida'], ['posta27', 'POSTA IN ARRIVO', 'LEGGI NOVE LETTERE DEI BOSS', 'icone/pagina']);
export const vera27 = gm => gm.i > 0 && gm.tappa && !gm.arena && !gm.sfida && !gm.zen27 && !gm.def.viaggio && !gm.def.stanza && !gm.def.veloce, quieto27 = gm => gm.control && !gm.talk && !gm.win && !gm.p.dead && !gm.taglio && !gm.finale && !gm.domanda && !gm.boss && !gm.scheda && !gm.entrata;
const conVirgilio27 = gm => gm.p.partner === 'virgilio' || gm.p.who === 'virgilio', parla27 = (gm, w, n, s) => { gm.fac = new Faccia(w, n, s, 1); gm.facT = 240; }, uno27 = L => L[Math.floor(rnd(L.length))];
const fotogramma27 = (e, gm) => { let f = null; try { f = typeof e.fr === 'function' ? e.fr(gm) : e.fr; } catch (x) { /* senza disegno fisso */ } return typeof f === 'string' ? hasFrame(f) ? f : hasFrame(f + '0') ? f + '0' : null : null; };

// ---------- 89. la scommessa di Virgilio ----------
const SCOMMESSE = [
  ['SCOMMETTO CINQUE FIORINI CHE SVIENI PRIMA DELLA FINE.', gm => !gm.svenuto],
  ['SCOMMETTO CINQUE FIORINI CHE PRENDI ALMENO TRE BOTTE.', gm => (gm.hits | 0) < 3],
  ['SCOMMETTO CINQUE FIORINI CHE CI METTI PIÙ DI TRE MINUTI.', gm => gm.t < 10800],
  ['SCOMMETTO CINQUE FIORINI CHE NON BATTI NEMMENO CINQUE NEMICI.', gm => (gm.kills | 0) >= 5],
];
function passoScommessa(gm) {
  if (gm.scom27 === undefined) { if (!conVirgilio27(gm) || !gm.control) return; gm.scom27 = !save.noscom27 && vera27(gm) && (save.florins | 0) >= 5 && rnd() < .22 ? { st: 'chiede', k: 0 } : null; } const S = gm.scom27; if (!S) return;
  if (S.st === 'chiede') { if (!quieto27(gm) || !gm.p.ground) return; if (++S.k < 70) return; S.Q = uno27(SCOMMESSE); S.st = 'aspetta'; gm.p.vx = 0; gm.chiedi(new Domanda({ chi: 'VIRGILIO', f: 'ritratti/virgilio6', q: S.Q[0], opz: ['CI STO.', 'NO, GRAZIE. TI CONOSCO.'], fine: k => { gm.chiedi(null); if (k) { gm.scom27 = null; parla27(gm, 'virgilio', 1, 'FIFONE. ANZI: FIFONE PRUDENTE.'); } else { S.st = 'gioca'; sfx('fiorino'); parla27(gm, 'virgilio', 6, 'I FIORINI LI TENGO IO. PER SICUREZZA.'); } } })); return; }
  if (S.st === 'gioca' && gm.win === 20) { S.st = 'fine'; const ok = S.Q[1](gm); save.florins = Math.max(0, (save.florins | 0) + (ok ? 5 : -5)); if (ok) { save.stat.scom27 = (save.stat.scom27 | 0) + 1; if (save.stat.scom27 >= 3) trofeo('scom27'); } storeSave(); sfx(ok ? 'moneta' : 'no'); gm.pop(gm.p.cx, gm.p.y - 32, ok ? 'SCOMMESSA VINTA: +5 FIORINI' : 'SCOMMESSA PERSA: -5 FIORINI', ok ? 'y' : 'r'); parla27(gm, 'virgilio', ok ? 2 : 6, ok ? 'PAGO. MA SENZA SORRIDERE.' : 'GRAZIE. MI MANCAVA GIUSTO LA MERENDA.'); }
}

// ---------- 172. Virgilio impara a scherzare: una barzelletta per tappa, l'ultima fa ridere davvero ----------
const BARZE = [
  ['CHE ORE SONO ALL\'INFERNO?', 'TARDI.'], ['UN\'OMBRA ENTRA IN UN BAR.', 'IL BARISTA NON LA VEDE. FINE.'], ['CHE COSA FA UN CENTAURO IN UFFICIO?', 'MEZZA GIORNATA.'], ['CERBERO VA DAL DENTISTA.', 'PAGA TRE VOLTE. IL DENTISTA PIANGE UNA.'], ['PERCHÉ I DIAVOLI HANNO IL FORCONE?', 'LA FORCHETTA ERA NEL LAVELLO.'],
  ['SISIFO HA FINITO IL LAVORO.', 'SCHERZAVO.'], ['QUANTI DANNATI SERVONO PER CAMBIARE UNA LANTERNA?', 'NESSUNO. QUI LA LUCE È UN PREMIO.'], ['PERCHÉ MINOSSE HA LA CODA?', 'PERCHÉ TUTTI GLI ALTRI LA FANNO.'], ['UN FANTASMA COMPRA CASA.', 'L\'AGENTE GLI DICE: È GIÀ INFESTATA. DA LEI.'], ['CHE COSA CANTA IL GHIACCIO DI COCITO?', 'NIENTE. È RAFFREDDATO.'],
  ['UNA FIAMMA INCONTRA UN\'ALTRA FIAMMA.', 'STASERA ESCI? NO, MI SPENGO PRESTO.'], ['QUAL È IL COLMO PER UN POETA?', 'PERDERE LA RIMA E TROVARE IL CONTO.'], ['PERCHÉ CARONTE NON FA MAI LO SCONTO?', 'PERCHÉ CON I PREZZI BASSI AFFONDA.'], ['IL MINOTAURO CHIEDE LA STRADA.', 'A SE STESSO. PER QUESTO È ANCORA LÌ.'], ['SAI PERCHÉ TI ACCOMPAGNO DA TREDICI SECOLI?', 'PERCHÉ DA SOLO RIDEREI MENO.'],
], GELO27 = ['…', 'MAESTRO. NO.', 'HO RISO DENTRO. MOLTO DENTRO.', 'LA SAPEVO GIÀ. ERA BRUTTA ANCHE NEL 1300.', 'SI SENTE IL GHIACCIO DI COCITO DA QUI.', 'NE HA ALTRE? NON È UNA RICHIESTA.'];
function passoBarza(gm) {
  const B = gm.barz27, n = save.stat.barz27 | 0; if (!B) { if (save.nobarz27 || !vera27(gm) || n >= BARZE.length) { gm.barz27 = { st: 'no' }; return; } gm.barz27 = { st: 'attende', x: gm.check ? gm.check.x : 0, k: 0 }; return; }
  if (B.st === 'attende') { if (gm.check && gm.check.x !== B.x && conVirgilio27(gm)) { B.st = 'pronta'; B.k = 0; } return; } if (B.st !== 'pronta' && B.st !== 'va') return;
  if (B.st === 'pronta') { if (quieto27(gm) && !(gm.facT > 0) && ++B.k > 110) { B.st = 'va'; B.k = 0; } return; } if (!quieto27(gm)) { if (gm.talk || gm.boss) B.st = 'no'; return; }
  const k = B.k++, [d, r] = BARZE[n], ult = n === BARZE.length - 1; if (k === 0) { parla27(gm, 'virgilio', 6, d); sfx('voce2'); } else if (k === 190) { parla27(gm, 'virgilio', ult ? 6 : 0, r); sfx('voce2'); } else if (k === 330) { if (ult) { sfx('applauso9'); parla27(gm, 'dante', 6, 'MAESTRO… QUESTA FA RIDERE DAVVERO!'); trofeo('barz27'); } else { sfx(n % 3 === 2 ? 'grillo' : 'tonfo'); if (gm.p.who === 'dante' || gm.p.partner === 'dante') parla27(gm, 'dante', [5, 7, 4][n % 3], GELO27[n % GELO27.length]); } save.stat.barz27 = n + 1; storeSave(); B.st = 'no'; }
}

// ---------- 177. il traduttore dei mostri ----------
const RUGGITI = ['GRRR!', 'RAAAH!', 'GNAAAR!', 'UUURGH!', 'SKREEE!', 'BLEARGH!'], TRADOTTI27 = ['DOMANI FACCIO IL DOPPIO TURNO', 'QUESTO ERA IL MIO GIORNO LIBERO', 'HO LASCIATO IL FORNO ACCESO', 'MIA MADRE MI VOLEVA NOTAIO', 'ASPETTO LE FERIE DAL 1204', 'IL CAPO NON SA COME MI CHIAMO', 'AVEVO CHIESTO L\'UFFICIO CON FINESTRA', 'MI PAGANO IN BUONI ZOLFO', 'SCUSI, SA CHE ORE SONO?', 'NON È NIENTE DI PERSONALE', 'IO FACCIO SOLO QUESTO CORRIDOIO', 'QUALCUNO HA VISTO IL MIO PANINO?', 'IO VOLEVO FARE IL BALLERINO', 'PIOVE CENERE. DI NUOVO', 'HO IL CORSO DI CERAMICA ALLE SEI', 'MI TIRANO LE SCARPE', 'SE MI BATTE, NON LO DICA IN GIRO', 'TREDICI SECOLI E NEMMENO UN AUMENTO'];
function passoTraduci(gm) {
  if (save.notrad27 || !quieto27(gm) || gm.legge || gm.zen27) return; const T = gm.trad27 = gm.trad27 || { k: 500 + Math.floor(rnd(500)) }; if (T.e) { if (T.e.gone) { T.e = null; return; } if (++T.q === 52) { gm.pop(T.e.x + T.e.w / 2, T.e.y - 8, '«' + uno27(TRADOTTI27) + '»', 'c'); T.e = null; } return; }
  if (--T.k > 0) return; const wd = gm.wd, L = wd.ents.filter(e => e.enemy && !e.gone && !e.festa27 && e.x > wd.cam.x + 30 && e.x < wd.cam.x + W - 40 && e.y > wd.cam.y + 40); if (!L.length) { T.k = 60; return; } T.k = 1100 + Math.floor(rnd(700)); T.e = uno27(L); T.q = 0; gm.pop(T.e.x + T.e.w / 2, T.e.y - 6, uno27(RUGGITI), 'r'); sfx('verso');
}

// ---------- 182. è il suo compleanno ----------
function passoFesta(gm) {
  if (gm.festa27 === undefined) gm.festa27 = !save.nofesta27 && vera27(gm) && rnd() < .1 ? { k: 400 + Math.floor(rnd(900)) } : null; const F = gm.festa27; if (!F) return; const p = gm.p, wd = gm.wd;
  if (!F.e) { if (!quieto27(gm) || --F.k > 0) return; const L = wd.ents.filter(e => e.enemy && !e.gone && fotogramma27(e, gm) && Math.abs(e.x - p.x) > 40 && Math.abs(e.x - p.x) < 130 && Math.abs(e.y - p.y) < 50); if (!L.length) { F.k = 30; return; } F.e = L[0]; F.e.festa27 = 1; F.t = 0; gm.pop(F.e.x + F.e.w / 2, F.e.y - 20, 'OGGI È IL MIO COMPLEANNO!', 'y'); sfx('applauso9'); return; }
  const e = F.e, X = e.x + e.w / 2, t = ++F.t; if (e.gone && !F.st) { F.st = 'male'; F.q = 0; gm.pop(X, e.y - 20, 'PROPRIO OGGI?!', 'r'); sfx('no'); } if (F.st) { if (++F.q > 200) gm.festa27 = null; return; }
  if (Math.abs(p.cx - X) < 34) p.inv = Math.max(p.inv | 0, 4); if (t % 14 === 0) wd.part(X + rnd(60) - 30, e.y - 24, rnd(1) - .5, .3, 60, { c: 'yrcpg'[t / 14 % 5 | 0], s: 2 }); for (const [k, s] of [[60, 'TANTI AUGURI A ME…'], [150, 'TANTI AUGURI A ME…'], [240, 'TANTI AUGURI, CARO ME…']]) if (t === k) { gm.pop(X, e.y - 20, s, 'w'); sfx('voce3'); }
  if (t > 330 && Math.abs(p.cx - X) < 150) { F.st = 'bene'; F.q = 0; gm.pop(X, e.y - 20, 'GRAZIE. NESSUNO SE LO RICORDA MAI.', 'y'); save.florins = (save.florins | 0) + 8; p.hp = Math.min(p.maxHp, p.hp + 1); gm.pop(p.cx, p.y - 34, 'TORTA: UN CUORE E OTTO FIORINI', 'g'); sfx('cura'); trofeo('festa27'); storeSave(); } else if (t > 1500) gm.festa27 = null;
}
// Cappellini per tutti, torta per il festeggiato.
export function drawFesta27(gm, cx, cy) {
  const F = gm.festa27; if (!F || !F.e || F.st === 'male') return; for (const e of gm.wd.ents) if (e.enemy && !e.gone && Math.abs(e.x - F.e.x) < 170) { const x = Math.round(e.x + e.w / 2 - cx), y = Math.round(e.y - cy) - 1, c = e === F.e ? 'y' : 'rcpg'[(e.x0 | 0) & 3] || 'r'; for (let i = 0; i < 9; i++) { const w = 1 + i; rect(x - w / 2 - 1, y - 9 + i, w + 2, 1, 'k'); rect(x - w / 2, y - 9 + i, w, 1, i % 4 === 2 ? 'w' : c); } rect(x - 1, y - 11, 3, 3, 'w'); }
  const e = F.e, x = Math.round(e.x + e.w / 2 - cx) + 22, y = Math.round(e.y + e.h - cy); rect(x - 10, y - 9, 20, 9, 'k'); rect(x - 9, y - 8, 18, 4, '#f8b0c8'); rect(x - 9, y - 4, 18, 3, '#a05828'); for (const d of [-5, 0, 5]) { rect(x + d, y - 13, 1, 5, 'w'); if ((gm.t >> 2) + d & 1) rect(x + d, y - 15, 1, 2, 'y'); else rect(x + d - 1, y - 15, 2, 2, 'o'); }
}

// ---------- 173. l'assemblea dei nemici, fra due tappe ----------
const PARLANO27 = ['IO HO GIÀ DATO. GUARDI CHE BERNOCCOLO.', 'MIA MOGLIE NON MI RICONOSCE PIÙ.', 'SE PAGANO GLI STRAORDINARI, CI STO.', 'PROPONGO DI FARE UNA COMMISSIONE.', 'IO SONO UN TRONCO. MI ASTENGO.', 'POSSIAMO VOTARE DOPO PRANZO?', 'QUELLO COL NASO MI HA CALPESTATO.', 'IO NEMMENO SAPEVO CHE C\'ERA UNA RIUNIONE.'];
const RISPOSTE27 = ['SIAMO SOLO TURISTI. CON LA GUIDA.', 'ECCO I PASTICCINI. (3 FIORINI)', 'VENITE, SE AVETE CORAGGIO!'];
export class Assemblea27 {
  constructor(poi) { this.poi = poi; this.t = 0; this.st = 'parla'; this.k = 0; this.i = 0; app.ui = 'menu'; orchestra(0); play('mappa'); sfx('campana'); this.L = ['tronco', 'valigia', 'burocrate', 'cuoco', 'medusina', 'scagnozzo', 'pinguino', 'rana', 'talpa', 'ladro', 'clown'].sort(() => rnd() - .5).slice(0, 7).map(n => 'nemici/' + n + '0').filter(hasFrame); const a = Math.floor(rnd(PARLANO27.length)); this.D = ['SILENZIO! ORDINE DEL GIORNO: LI ATTACCHIAMO ANCORA?', PARLANO27[a], PARLANO27[(a + 3) % PARLANO27.length], 'LA PAROLA ALL\'ACCUSATO. SIA BREVE.']; this.j = 0; }
  get tasti() { return { a: this.st === 'scegli' ? 'SCEGLI' : 'AVANTI', b: dueM('SALTA', 'SKIP') }; }
  tap(x, y) { if (this.st === 'scegli' && y > 120) this.i = clamp(Math.floor((y - 124) / 15), 0, 2); return true; }
  esci() { if (this.via) return; this.via = 1; go(this.poi); }
  vota() { const q = this.i, soldi = (save.florins | 0) >= 3; if (q === 1 && soldi) { save.florins -= 3; sfx('moneta'); } const no = q === 2 ? 0 : q === 1 && soldi ? 6 : 3 + Math.floor(rnd(3)); this.no = Math.min(no, this.L.length); this.scio = this.no > this.L.length / 2; this.V = this.L.map((_, i) => i < this.no); for (let i = this.V.length - 1; i > 0; i--) { const j = Math.floor(rnd(i + 1)); [this.V[i], this.V[j]] = [this.V[j], this.V[i]]; } this.q = q; this.st = 'voto'; this.k = 0; save.voto27 = this.scio ? 'sciopero' : q === 2 ? 'rabbia' : ''; if (this.scio) trofeo('assem27'); storeSave(); }
  step() {
    this.t++; this.k++; if (this.via) return; if (hit.b) { this.esci(); return; } const a = hit.a || hit.start;
    if (this.st === 'parla') { if (this.k === 2) sfx('voce' + (1 + this.j % 3)); if (this.k > 190 || a && this.k > 12) { this.k = 0; if (++this.j >= this.D.length) { this.st = 'scegli'; this.j = this.D.length - 1; } else sfx('menu'); } }
    else if (this.st === 'scegli') { if (hit.down) { this.i = (this.i + 1) % 3; sfx('menu'); } if (hit.up) { this.i = (this.i + 2) % 3; sfx('menu'); } if (a && this.k > 14) { sfx('ok'); this.vota(); } }
    else if (this.st === 'voto') { if (this.k % 16 === 8 && this.k < 16 * this.L.length) sfx('plin'); if (this.k === 16 * this.L.length + 24) { sfx(this.scio ? 'applauso9' : 'timbro'); } if (this.k > 16 * this.L.length + 250 || a && this.k > 16 * this.L.length + 30) this.esci(); }
  }
  draw() {
    const t = this.t, n = this.L.length; rect(0, 0, W, H, '#281418'); for (let y = 0; y < 100; y += 12) for (let x = (y / 12 & 1) * 12; x < W; x += 24) { rect(x, y, 23, 11, '#341c20'); } rect(0, 0, W, 18, 'k'); textC('ASSEMBLEA DEI NEMICI', 5, 'y'); rect(0, 100, W, 80, '#180c10');
    // Le panche e chi vota.
    for (let i = 0; i < n; i++) { const x = 26 + i * (268 / Math.max(1, n - 1)), su = this.st === 'parla' && this.j > 0 && this.j < 3 && i === (this.j * 3 + 1) % n, y = 98 - (su ? Math.abs(Math.sin(t * .2)) * 5 : (t >> 4) + i & 3 ? 0 : 1); sprFeet(this.L[i], x, y); if (this.st === 'voto' && this.k > i * 16 + 8) { const v = this.V[i], Y = y - 46 - Math.min(6, this.k - i * 16 - 8); rect(x - 1, Y + 10, 3, 12, '#905828'); tondaS(x - 12, Y - 5, 24, 16, 4, '#000'); tondaS(x - 11, Y - 4, 22, 14, 3, v ? '#a8e0a0' : '#f0a090'); textC(v ? 'NO' : 'SÌ', Y - 1, 'k', null, x); } }
    for (const y of [100, 110]) { rect(0, y, W, 7, '#704020'); rect(0, y, W, 1, '#a06838'); }
    if (this.st === 'scegli') { panel(6, 118, W - 12, 58, 'y', 'n'); RISPOSTE27.forEach((s, i) => { const y = 126 + i * 15; if (i === this.i) { rect(10, y - 3, W - 20, 13, '#50287c'); spr('cursore', 14, y); } text(s, 26, y, i === this.i ? 'w' : i === 1 && (save.florins | 0) < 3 ? 'd' : 'l'); }); return; }
    const fin = this.st === 'voto' && this.k > 16 * n + 24, s = this.st === 'parla' ? this.D[this.j] : fin ? this.scio ? 'VINCE IL NO: ' + this.no + ' A ' + (n - this.no) + '. SCIOPERO! NELLA PROSSIMA TAPPA METÀ DI LORO INCROCIA LE BRACCIA.' : this.q === 2 ? 'ALL\'UNANIMITÀ! SI ATTACCA. MA OGNI NEMICO BATTUTO LASCIA UN FIORINO IN PIÙ.' : 'VINCE IL SÌ: ' + (n - this.no) + ' A ' + this.no + '. CI DISPIACE. È LA DEMOCRAZIA.' : 'SI VOTA…';
    panel(6, 122, W - 12, 52, fin ? this.scio ? 'g' : 'r' : 'l', 'n'); const q = this.st === 'parla' ? this.k * 1.1 : 999; let c = q; wrap(s, 35).slice(0, 4).forEach((r, i) => { text(r.slice(0, Math.max(0, c | 0)), 16, 129 + i * 10, 'w'); c -= r.length; }); if ((t >> 4) & 1) { const w = tastoW('a'); tasto('a', W - 16 - w, 163); }
  }
}
// Chi sciopera sta fermo col cartello. Non fa male e non si picchia: il diritto di sciopero è sacro.
const CARTELLI27 = ['SCIOPERO!', 'BASTA!', 'PIÙ FERIE', 'NO AL NASO'];
class Picchetto27 { constructor(e, f, n) { this.s = e.s; this.x = e.x; this.y = e.y; this.w = e.w; this.h = e.h; this.f = f; this.c = CARTELLI27[n % CARTELLI27.length]; this.t = n * 17; } step() { this.t++; } draw(gm, cx, cy) { const x = Math.round(this.x + this.w / 2 - cx), y = Math.round(this.y + this.h - cy), b = Math.sin(this.t * .06) * 2; sprFeet(this.f, x, y); rect(x + 9, y - 34 + b, 2, 26, '#905828'); const w = this.c.length * 8 + 6; rect(x + 10 - w / 2 - 1, y - 47 + b, w + 2, 15, 'k'); rect(x + 10 - w / 2, y - 46 + b, w, 13, 'e'); textC(this.c, Math.round(y - 43 + b), 'R', null, x + 10); } }
function sciopero27(gm) { if (gm.voto27 !== 'sciopero') return; const L = gm.wd.ents; for (let i = 0; i < L.length; i++) { const e = L[i]; if (!e.enemy || e.gone || e.v27) continue; e.v27 = 1; const f = fotogramma27(e, gm); if (!f || e.ghost || !e.s || e.s.temp) continue; gm.nScio27 = (gm.nScio27 | 0) + 1; if (gm.nScio27 & 1) L[i] = new Picchetto27(e, f, gm.nScio27 >> 1); } }
export const assemblea27 = poi => !save.noassem27 && (save.stat.finiti9 | 0) > 2 && rnd() < .2 ? new Assemblea27(poi) : null;

// ---------- 97. le pozzanghere, e il riflesso che ogni tanto fa di testa sua ----------
const ACQUE27 = { selva: ['#101c38', '#304878'], acheronte: ['#0c2428', '#28606c'], limbo: ['#141c40', '#3c50a0'], gola: ['#40200c', '#a05818'], malebolge: ['#18101c', '#483058'], dite: ['#300c08', '#a02810'] }, ALTRO27 = { dante: ['vittoria', 'balla0', 'orecchie', 'naso'], virgilio: ['vergogna', 'sbadiglia', 'boh', 'picnic'], bea: ['elettrica', 'occhi', 'guarda', 'classica'] };
function trovaPozze(gm) {
  const wd = gm.wd, id = gm.def.cerchio || gm.def.id, L = []; if (!ACQUE27[id] || gm.def.viaggio || save.nopozze27) return L; let u = 14;
  for (let x = 14; x < wd.w - 14; x++) { if (x < u) continue; if (((x * 7919 + wd.w * 31) >> 3) % 5) continue; let y = 3; while (y < wd.h && !wd.isSolid(x, y)) y++; if (y >= wd.h - 1 || y < 4) continue; let ok = true; for (let k = -2; k <= 2 && ok; k++) ok = wd.at(x + k, y) === '#' && !wd.isSolid(x + k, y - 1) && !wd.isSolid(x + k, y - 2); if (!ok || wd.spawns.some(s => Math.abs(s.x - x * 16 - 8) < 34 && Math.abs(s.y - y * 16) < 30)) continue; L.push({ x: x * 16 + 8, y: y * 16, c: ACQUE27[id] }); u = x + 22 + (x * 13) % 16; }
  return L;
}
export function drawPozze27(gm, cx, cy) {
  if (gm.pozze27 === undefined || gm.pozzeW !== gm.wd) { gm.pozzeW = gm.wd; gm.pozze27 = trovaPozze(gm); } const p = gm.p, t = gm.t; for (const q of gm.pozze27) {
    const x = Math.round(q.x - cx), y = Math.round(q.y - cy); if (x < -30 || x > W + 30 || y < -4 || y > H + 20) continue; g.save(); g.beginPath(); g.ellipse(x, y + 1, 25, 11, 0, 0, Math.PI); g.ellipse(x, y + 1, 25, 2, 0, Math.PI, Math.PI * 2); g.fillStyle = q.c[0]; g.fill(); g.clip(); rect(x - 25, y - 1, 50, 3, q.c[1]); for (let i = 0; i < 3; i++) { const k = (t * .4 + i * 23 + q.x) % 60; rect(x - 28 + k, y + 3 + i * 3, 9 - i * 2, 1, q.c[1]); }
    // Il riflesso è schiacciato: nella pozza ci sta tutto intero.
    const d = Math.abs(p.cx - q.x), vic = d < 34 && p.feet <= q.y + 3 && p.feet > q.y - 70 && !p.dead; if (vic) { q.k = (q.k || 0) + 1; if (q.k === 50 && !q.visto && rnd() < .45) { q.scherzo = 110; q.visto = 1; q.f = uno27(ALTRO27[p.who] || ALTRO27.dante); } } else if (d > 60) { q.k = 0; q.visto = 0; }
    if (vic || q.scherzo > 0 && d < 46) { let f = p.frame(), gir = p.face < 0; if (q.scherzo > 0) { q.scherzo--; if (q.scherzo > 12 && hasFrame(p.who + '/' + q.f)) { f = p.who + '/' + q.f; gir = !gir; } if (q.scherzo === 13) { q.beccato = 40; sfx('bolla9'); } } g.globalAlpha = .62; g.translate(0, (y + 1) * 1.3); g.scale(1, -.3); sprBody(f, Math.round(p.cx - cx), Math.round(p.feet - cy + 1), gir); }
    g.restore(); rect(x - 20, y, 12, 1, 'rgba(255,255,255,.35)'); if (q.beccato > 0) { if (q.beccato === 39 && quieto27(gm)) gm.pop(p.cx, p.y - 14, 'EH? CHI È QUELLO?', 'c'); q.beccato--; }
  }
}

// ---------- 76. la posta dei boss ----------
const POSTA27 = [
  { b: 'fiere', i: 1, f: 'LE TRE FIERE', d: 'SCUSA PER IL MORSO. ERA IL TURNO DELLA LUPA. LA LONZA DICE CHE NON C\'ERA. IL LEONE C\'ERA, MA DORMIVA. LA SCARPA TE LA RIDIAMO APPENA LA TROVIAMO.' },
  { b: 'caronte', i: 2, f: 'CARONTE', d: 'GENTILE CLIENTE, IL REMO IN TESTA ERA COMPRESO NEL BIGLIETTO. LE ALLEGO IL RESTO: MEZZO OBOLO. L\'ALTRO MEZZO È CADUTO IN ACQUA.' },
  { b: 'minosse', i: 3, f: 'MINOSSE', r: 1, d: 'HO RIVISTO IL SUO CASO. LA CODA AVEVA CONTATO MALE. LE OFFRO UN NUOVO GIUDIZIO: PIÙ GIUSTO, E PIÙ FORTE.' },
  { b: 'amanti', i: 4, f: 'PAOLO E FRANCESCA', d: 'SCUSACI PER IL VENTO. PAOLO DICE CHE HO COMINCIATO IO. NON È VERO. (È VERO. P.) SMETTILA. (SMETTI TU. P.)' },
  { b: 'cerbero', i: 5, f: 'CERBERO', r: 1, d: 'BAU. (SCUSA.) BAU. (IO NON MI SCUSO PER NIENTE.) BAU? (MI TIRI ANCORA LA PALLA?)' },
  { b: 'pluto', i: 6, f: 'PLUTO', d: 'LE CHIEDO SCUSA. SONO 4 FIORINI. SCUSE CON INCHINO: 12. SCUSE SINCERE: NON DISPONIBILI.' },
  { b: 'furie', i: 7, f: 'LE FURIE', r: 1, d: 'TESORO, CHE SERATA! PUBBLICO DI SASSO. CI DISPIACE PER LE TUE OSSA. FACCIAMO IL BIS? PORTA LE SCARPE COMODE.' },
  { b: 'gerione', i: 8, f: 'GERIONE', d: 'CI SCUSIAMO PER LE TURBOLENZE: ERO IO. IL SUO BAGAGLIO È ARRIVATO A MALEBOLGE. FORSE. IN PARTE.' },
  { b: 'lucifero', i: 9, f: 'LUCIFERO', r: 1, d: 'SCUSA. SCUSA. SCUSA. (UNA PER TESTA.) HO TENUTO IL PLETTRO DI BEATRICE. SE LO RIVUOLE, VENITE A PRENDERLO. IL MICROFONO LO PORTO IO.' },
];
// La prima riga gira attorno al francobollo.
const aCapo27 = d => { const a = wrap(d, 24)[0]; return [a, ...wrap(d.slice(a.length).trim(), 29)]; };
export class Posta27 {
  constructor(back) { this.back = back || (() => new Title()); this.t = 0; app.ui = 'menu'; play('dolce'); this.i = Math.max(0, POSTA27.findIndex(q => this.c9(q) && !((save.stat.posta27 | 0) >> q.i & 1))); this.leggi(); }
  c9(q) { return (save.battuti || {})[q.b] || save.level > q.i; }
  get q() { return POSTA27[this.i]; }
  get puo() { return this.q.r && this.c9(this.q) && this.t > 30; }
  get tasti() { return { a: 'AVANTI', b: 'ESCI', c: this.q.r && this.c9(this.q) ? 'RIVINCITA' : undefined }; }
  leggi() { this.t = 0; if (!this.c9(this.q)) return; save.stat.posta27 = (save.stat.posta27 | 0) | 1 << this.q.i; let n = 0; for (const q of POSTA27) n += save.stat.posta27 >> q.i & 1; if (n === POSTA27.length) trofeo('posta27'); storeSave(); }
  gira(d) { this.i = (this.i + d + POSTA27.length) % POSTA27.length; sfx('pagina2'); this.leggi(); }
  sfida() { const i = this.q.i; sfx('tuono'); go(() => new Play(i, { arena: true })); }
  tap(x, y) { if (y < 16) { if (x > 250) go(this.back); return false; } if (this.puo && y > 150 && x > 90 && x < 230) { this.sfida(); return false; } this.gira(x < 100 ? -1 : 1); return false; }
  step() { this.t++; if (hit.c && this.puo) { this.sfida(); return; } if (hit.right || hit.a || hit.down) this.gira(1); if (hit.left || hit.up) this.gira(-1); if (hit.b || hit.start) { sfx('menu'); go(this.back); } }
  draw() {
    const t = this.t, q = this.q, ok = this.c9(q); rect(0, 0, W, H, '#203040'); for (let i = 0; i < 40; i++) rect((i * 53) % W, (i * 31) % H, 40, 1, '#283c50'); rect(0, 0, W, 15, 'k'); text('LA POSTA DEI BOSS', 6, 4, 'y'); text((this.i + 1) + '/' + POSTA27.length, 176, 4, 'c'); { const w = tasto('b', W - 48, 2); text('ESCI', W - 45 + w, 4, 'l'); }
    const e = Math.max(0, 14 - t); g.save(); g.translate(160, 92 + e * 9); g.rotate(.015); g.translate(-160, -92); rect(30, 24, 260, 124, 'k'); rect(32, 26, 256, 120, 'e'); rect(32, 26, 256, 3, 'r'); rect(32, 143, 256, 3, 'r'); rect(250, 32, 32, 26, 'k'); rect(251, 33, 30, 24, ok ? '#c03020' : 'd'); textC('1300', 41, 'w', null, 266);
    if (!ok) { textC('NESSUNA LETTERA, PER ORA.', 80, 'b'); textC('PRIMA BATTI IL BOSS DEL LIVELLO ' + q.i + '.', 94, 'b'); g.restore(); return; } let n = Math.floor(t * 1.1); text('CARO DANTE,', 42, 36, 'k'); let y = 50; for (const s of aCapo27(q.d)) { if (n > 0) text(s.slice(0, n), 42, y, 'k'); n -= s.length; y += 10; } if (n > 6) { text(q.f, 278 - q.f.length * 8, 130, 'R'); rect(278 - q.f.length * 8, 139, q.f.length * 8, 1, 'R'); } g.restore();
    if (this.puo) { rect(92, 154, 136, 18, 'k'); rect(93, 155, 134, 16, (t >> 4) & 1 ? 'R' : '#801008'); const w = tastoW('c'); tasto('c', 100, 158); text('RIVINCITA!', 106 + w, 160, 'y'); }
  }
}

// ---------- 86. la passeggiata zen: nessun nemico, e un maestro che parla poco ----------
const ZEN27 = ['IL SENTIERO NON HA FRETTA. INFATTI È ANCORA LÌ.', 'IL SASSO È FERMO. IL SASSO HA CAPITO TUTTO.', 'UNA FOGLIA CADE. NON DARE SEMPRE LA COLPA A DANTE.', 'ASCOLTA IL SILENZIO. TRANNE QUELLO DI VIRGILIO: SI OFFENDE.', 'RESPIRA. QUI SOTTO SEI QUASI L\'UNICO.', 'CHI NON HA NEMICI HA TEMPO PER I FUNGHI.', 'NON PENSARE A CERBERO. ECCO, CI HAI PENSATO.', 'ANCHE IL FUOCO ETERNO, DA LONTANO, È UN TRAMONTO.', 'HAI PERSO LA STRADA? LEI NON HA PERSO TE.', 'OGNI SALTO È UN ABBRACCIO COL PAVIMENTO, RIMANDATO.', 'LA NUVOLA PASSA. IL NASO RESTA.', 'CHI CORRE ARRIVA PRIMA. CHI CAMMINA C\'ERA GIÀ.', 'IL MAESTRO NON RISPONDE. IL MAESTRO SI È ADDORMENTATO.', 'SE INCONTRI TE STESSO, SALUTA. NON SI SA MAI.'];
export class Zen27 {
  constructor(back, fatta) { this.back = back || (() => new Title('GIOCHI')); this.t = 0; this.fatta = fatta; this.i = clamp(save.stat.zenI27 | 0, 0, this.max); this.f = uno27(ZEN27); app.ui = 'menu'; play('dolce'); if (fatta) trofeo('zen27'); }
  get max() { return clamp(save.level | 0, 0, 9); }
  get tasti() { return { a: dueM('CAMMINA', 'WALK'), b: 'ESCI' }; }
  tap(x, y) { if (y < 18) { if (x > 240) go(this.back); return false; } if (y > 60 && y < 130 && (x < 70 || x > 250)) { this.gira(x < 70 ? -1 : 1); return false; } return true; }
  gira(d) { this.i = (this.i + d + this.max + 1) % (this.max + 1); sfx('pagina2'); this.f = uno27(ZEN27); }
  step() { this.t++; if (hit.left || hit.up) this.gira(-1); if (hit.right || hit.down) this.gira(1); if (hit.b || hit.start) { sfx('menu'); go(this.back); return; } if (hit.a && this.t > 14) { sfx('campana'); save.stat.zenI27 = this.i; const i = this.i, n = i ? 1 + (this.t & 1) : 1; go(() => new CartaTappa(i, n, () => { const gm = new Play(i, { tappa: n }); gm.zen27 = 1; gm.build(); play(''); play('dolce'); return gm; })); } }
  draw() {
    const t = this.t, d = LEVELS[this.i]; rect(0, 0, W, H, '#e8e0c8'); g.save(); g.globalAlpha = .3; spr(d.bg, 0, 0); g.restore(); rect(0, 0, W, 16, 'k'); text('PASSEGGIATA ZEN', 6, 4, 'y'); { const w = tasto('b', W - 48, 2); text('ESCI', W - 45 + w, 4, 'l'); }
    for (let i = 0; i < 3; i++) { g.strokeStyle = 'rgba(80,60,40,.35)'; g.lineWidth = 2; g.beginPath(); g.ellipse(160, 120, 46 + i * 18, 14 + i * 6, 0, 0, 6.3); g.stroke(); } tondaS(138, 100, 44, 24, 11, '#000'); tondaS(139, 101, 42, 22, 10, '#8c8478'); tondaS(144, 103, 20, 6, 3, '#b0a89c'); sprBody('virgilio/' + (t % 300 > 250 ? 'sbadiglia' : 'fermo0'), 160, 102);
    const n = d.name; bigText(n.length > 17 ? n.slice(0, 17) : n, 160 - Math.min(17, n.length) * 8, 26, 'w', 'k'); if ((t >> 4) & 1) { scritta9('<', 20, 92, 'y'); scritta9('>', 292, 92, 'y'); } rect(0, 142, W, 38, 'k'); if (this.fatta && t < 220) textC('IL MAESTRO ANNUISCE. O DORME.', 148, 'g'); else wrap(this.f, 38).forEach((s, i) => textC(s, 148 + i * 11, 'w')); { const w = tastoW('a'); tasto('a', 108, 168); text(dueM('CAMMINA', 'WALK'), 112 + w, 170, 'y'); }
  }
}
function passoZen(gm) { const Z = gm.zen27; if (!Z) return; gm.p.inv = Math.max(gm.p.inv | 0, 3); gm.minT = -1; if (gm.win === 2) { gm.zenF = 1; save.stat.zenN27 = (save.stat.zenN27 | 0) + 1; storeSave(); go(() => new Zen27(null, 1)); } if (gm.t % 720 === 160) { gm.fraseZ = { s: wrap(uno27(ZEN27), 34), t: 0 }; sfx('campana'); } if (gm.fraseZ && ++gm.fraseZ.t > 420) gm.fraseZ = null; }
function disegnaZen(gm) { const F = gm.fraseZ; if (!F || gm.talk || gm.pause) return; const a = Math.min(1, F.t / 30, (420 - F.t) / 30), h = F.s.length * 11 + 9, w = Math.max(...F.s.map(s => s.length)) * 8 + 18; g.save(); g.globalAlpha = .9 * a; rect(160 - w / 2, 166 - h, w, h, '#181410'); rect(160 - w / 2, 166 - h, w, 1, '#c8b080'); rect(160 - w / 2, 165, w, 1, '#c8b080'); g.globalAlpha = a; F.s.forEach((s, i) => textC(s, 171 - h + i * 11, '#f0e0c0')); g.restore(); }

// ---------- agganci ----------
{
  const passo = Play.prototype.step, disegna = Play.prototype.draw, monta = Play.prototype.build, nasce = Play.prototype.spawnNear;
  Play.prototype.build = function (c) { monta.call(this, c); if (this.voto27 === undefined) { this.voto27 = ''; if (vera27(this) && save.voto27) { this.voto27 = save.voto27; save.voto27 = ''; } } if (this.zen27) this.wd.spawns = this.wd.spawns.filter(s => !ENEMY_CHARS.includes(s.c)); };
  Play.prototype.spawnNear = function (a) { nasce.call(this, a); if (this.voto27) sciopero27(this); };
  Play.prototype.step = function () {
    passo.call(this); if (this.zen27) { passoZen(this); return; } if (!this.p) return; passoScommessa(this); if (!this.control && !this.win && !this.p.dead) return; passoBarza(this); passoTraduci(this); passoFesta(this);
    if (this.voto27 && !this.dettoV && quieto27(this) && this.t > 90) { this.dettoV = 1; parla27(this, 'dante', this.voto27 === 'sciopero' ? 6 : 5, this.voto27 === 'sciopero' ? 'GUARDI, MAESTRO: SCIOPERANO. GENTE SERIA.' : 'FORSE «SE AVETE CORAGGIO» NON ERA LA FRASE GIUSTA.'); } if (this.voto27 === 'rabbia' && this.kills > (this.kR27 | 0)) { save.florins = (save.florins | 0) + this.kills - (this.kR27 | 0); this.kR27 = this.kills; }
  };
  Play.prototype.draw = function () { disegna.call(this); if (this.zen27 && !this.taglio && !this.finale) disegnaZen(this); };
}
