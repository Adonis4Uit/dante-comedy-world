// Segreti (0.1.14): tre porte nascoste, dietro le quinte, il Purgatorio chiuso per ferie, la sala d'attesa, e Gemma che parte al posto di Dante.
// Lettere: Կ porta segreta  Հ angelo portiere (toglie una P)
import { g, W, H, AL9, FRAMES, spr, sprFeet, sprBody, rect, text, textC, bigText, scritta9, panel, wrap, fade, save, storeSave, hit, pad, clearInput, clamp, sign, rnd, hasFrame, frameSize, app } from './core.js';
import { sfx, play, nota } from './audio.js';
import { MAKE } from './actors.js';
import { Tipo, invito, butta } from './compagni.js';
import { Faccia, tasto, tastoW } from './quadri.js';
import { PLUS } from './cerchi.js';
import { join } from './levels.js';
import { annota } from './vignette.js';
import { go, trofeo, Title, Play } from './scenes.js';

// ---------- le tre porte ----------
const PORTE9 = { 4: 'sala', 6: 'quinte', 9: 'purgatorio' }, NOMIP = { sala: 'CERCHIO ZERO: SALA D\'ATTESA', quinte: 'DIETRO LE QUINTE', purgatorio: 'PURGATORIO (CHIUSO PER FERIE)' };
export const quantiSeg = () => Object.keys(save.segreti || {}).length;
const trovata = id => { save.segreti = save.segreti || {}; if (!save.segreti[id]) { save.segreti[id] = 1; storeSave(); trofeo('porta1'); if (quantiSeg() >= 3) trofeo('porte3'); } };
MAKE['Կ'] = s => new Tipo(s, { raggio: 13, alto: 40, guarda: false, fatto: () => !!s.fatto, sempre(gm) { this.v = clamp((this.v || 0) + (Math.abs(gm.p.cx - s.x) < 46 ? .06 : -.04), 0, 1); if (this.v > .05 && gm.t % 14 === 0) gm.wd.part(s.x + rnd(24) - 12, s.y - rnd(34), 0, -.3, 24, { f: 'scintilla' }); }, draw(gm, cx, cy) { const X = this.x - cx, Y = this.y - cy + 1; if (X < -40 || X > W + 40) return; if (!(this.v > 0)) { if ((gm.t >> 5) % 5 === 0) rect(X + 6, Y - 19, 1, 1, 'y'); return; } g.save(); g.globalAlpha = this.v * .95; g.translate(X, Y); g.scale(.62, .62); sprFeet('scena/porta', 0, 0); g.restore(); if (this.pronto && !gm.guida) invito(this, X, Y - 46); }, usa(gm) { const id = PORTE9[gm.i]; if (!id) return; s.fatto = true; gm.p.vx = 0; sfx('leva'); gm.wd.shake = 6; const nuova = !(save.segreti || {})[id]; trovata(id); annota('segreto9', gm); gm.say([['DANTE', 'dante5', nuova ? 'UNA PORTA! QUESTA NON È SULLA MAPPA!' : 'DI NUOVO QUESTA PORTA.'], ['VIRGILIO', 'virgilio2', id === 'sala' ? 'SPERAVO CHE NON LA TROVASSI. PRENDI IL NUMERO.' : id === 'quinte' ? 'NON TOCCARE NIENTE. È TUTTO DI CARTONE.' : 'QUELLO È IL PURGATORIO. MA A QUEST\'ORA…']], () => { gm.sospeso = true; go(() => id === 'sala' ? new SalaAttesa(() => { app.ui = 'gioco'; gm.sospeso = false; clearInput(); play(''); play(gm.def.music); return gm; }) : new Play(PLUS.find(q => q.id === id), { torna: gm }), 'pagina'); }); } });

// ---------- dietro le quinte: i nemici sono in pausa caffè ----------
const PAUSA9 = ['SONO IN PAUSA. TORNA ALLE TRE.', 'IL SINDACATO DICE NO.', 'HO GIÀ DATO AL SECONDO LIVELLO.', 'MI TIENI IL CAFFÈ? NO, ANZI.', 'OGGI FACCIO SOLO L\'ALBERO.', 'PROVO LA FACCIA CATTIVA. CREDIBILE?', 'IL COSTUME TIRA SULLA CODA.', 'MI PAGANO A SCHIACCIATE.', 'SEI QUELLO DEL NASO? BRAVO.', 'NON HO BATTUTE. SOLO «GRRR».'];
PLUS.push({ id: 'quinte', name: 'DIETRO LE QUINTE', sub: 'SILENZIO, SI PROVA', hero: 'dante', extra: true, segreta: true, pausa9: true, biome: 'teatro', bg: 'sfondi/quinte', music: 'dolce', plat: 'pass_legno', spike: 'spine1', signs: ['VIETATO L\'INGRESSO AI PROTAGONISTI.', 'LE FIAMME SONO DI CARTONE. QUELLE VERE SONO IN RIPARAZIONE.', 'USCITA ARTISTI. GLI ALTRI DALLA BOTOLA.'], guide: [], balla: ['boss/minosse', 'nemici/scagnozzo', 'comparse/narratore0'], serve: s => !!(s.segreti && s.segreti.quinte), come: 'TROVA LA PORTA SEGRETA NELL\'AVARIZIA', map: join([`
............................................................
............................................................
............................................................
............................................................
......................P.....................................
.....................====..................o..o..o..........
...........$.$.$..............$...$.......===========.......
..........=======...........====.====.......................
.......................d....................................
...S..i........d..............t......c..i........d.....d....
############################################################
############################################################`, `
............................................................
............................................................
............................................................
.................................P..........................
..............o.o.o.............====........................
.............=======......====...............$.$.$..........
..........................................===========.......
......====.........................====.....................
............................................................
....d......t.....G....c.......d.......t.......i.....d....E..
############################################################
############################################################`]) });
export function stepSegreti(gm) {
  const p = gm.p; if (gm.def.pausa9) { for (const e of gm.wd.ents) { if (!e.enemy || e.gone) continue; if (!e.pau9) { e.pau9 = 1; e.dmg = 0; e.k9 = Math.floor(rnd(PAUSA9.length)); e.touch = () => { }; e.para = null; e.hurt = () => { if (!(e.sg9 > gm.t)) { e.sg9 = gm.t + 80; gm.pop(e.x + e.w / 2, e.y - 10, ['EHI! SONO FUORI SERVIZIO!', 'QUESTO È MOBBING!', 'CHIAMO IL REGISTA!'][e.k9 % 3], 'r'); sfx('no'); } }; const st = e.step; e.step = function (z) { if (gm.t < 40) { st.call(this, z); this.vx = 0; return; } this.t = (this.t | 0) + (z.t % 3 ? 0 : 1); if (Math.abs(p.cx - this.x - this.w / 2) < 34 && Math.abs(p.feet - this.y - this.h) < 30 && !this.det9 && !gm.talk) { this.det9 = 1; gm.pop(this.x + this.w / 2, this.y - 12, PAUSA9[this.k9++ % PAUSA9.length], 'w'); sfx('voce' + (1 + this.k9 % 3)); if (!this.dato) { this.dato = 1; butta(gm, '$', this.x + this.w / 2, this.y, .4, -2.6); gm.cafe9 = (gm.cafe9 | 0) + 1; if (gm.cafe9 >= 8) trofeo('quinte'); } } if (Math.abs(p.cx - this.x) > 110) this.det9 = 0; }; } } if (gm.t % 700 === 350 && !gm.talk && !gm.win) { gm.voce = { r: ['QUI DENTRO NON DOVREI RACCONTARE NIENTE.', 'FATE FINTA DI NON AVER VISTO LA LUNA ARROTOLATA.'], t: 0 }; } }
  if (gm.def.sette) stepSette(gm);
}
export function drawSegreti(gm, cx, cy) { if (gm.def.pausa9) for (const e of gm.wd.ents) if (e.pau9 && !e.gone) { const X = Math.round(e.x - cx) - 6, Y = Math.round(e.y + e.h * .55 - cy); if (X < -20 || X > W + 20) continue; rect(X, Y, 7, 7, 'k'); rect(X + 1, Y + 1, 5, 5, 'w'); rect(X + 1, Y + 1, 5, 1, 'B'); rect(X - 2, Y + 2, 2, 3, 'k'); for (let i = 0; i < 2; i++) { const q = (gm.t + i * 20) % 40; g.save(); g.globalAlpha = .6 - q / 80; rect(X + 2 + i * 2 + Math.sin(q * .3), Y - 3 - q * .2, 1, 2, 'w'); g.restore(); } } if (gm.def.sette) drawSette(gm, cx, cy); }

// ---------- il Purgatorio: sette cornici, sette P sulla fronte. A ogni cornice una in meno, e si salta di più ----------
const VIZI9 = ['SUPERBIA', 'INVIDIA', 'IRA', 'ACCIDIA', 'AVARIZIA', 'GOLA', 'LUSSURIA'], DICEP = ['VIA LA PRIMA. NON VANTARTENE.', 'L\'ALTRO GIORNO NE HO TOLTE NOVE A UNO. INVIDIOSO?', 'STRAPPO SECCO. NON ARRABBIARTI.', 'ERA ORA. DOMANI NON LAVORO.', 'NIENTE MANCIA? CAPITO.', 'IL BAR È CHIUSO. PURE QUELLO.', 'ULTIMA! E NIENTE OCCHIOLINI.'];
const mappaP = () => { const n = 7, L = 15, w = n * L + 26, h = 28, R = Array.from({ length: h }, () => Array(w).fill('.')), Y = k => h - 2 - k * 2; for (let x = 0; x < w; x++) { const k = clamp(Math.floor((x - 8) / L), 0, n); for (let y = Y(k); y < h; y++) R[y][x] = '#'; } R[Y(0) - 1][3] = 'S'; R[Y(0) - 1][6] = 'i'; for (let k = 0; k < n; k++) { const a = 8 + k * L, y = Y(k); R[y - 1][a + 9] = 'Հ'; R[y - 1][a + 3] = '$'; R[y - 1][a + 5] = '$'; if (k % 2) { for (let i = 0; i < 4; i++) R[y - 4][a + 4 + i] = '='; R[y - 5][a + 5] = 'o'; R[y - 5][a + 6] = 'o'; } if (k === 3) { R[y - 1][a + 12] = 'G'; R[y - 6][a + 1] = 'P'; } } const e = 8 + n * L; R[Y(n) - 1][e + 5] = 'i'; R[Y(n) - 1][e + 12] = 'E'; return R.map(r => r.join('')); };
PLUS.push({ id: 'purgatorio', name: 'PURGATORIO (CHIUSO PER FERIE)', sub: 'RIAPRE NEL 2300', hero: 'dante', extra: true, segreta: true, sette: true, biome: 'sabbia', bg: 'sfondi/purgatorio', music: 'spiaggia', plat: 'pass_pietra', spike: 'spine1', signs: ['PURGATORIO CHIUSO PER FERIE. PER LE URGENZE: INFERNO, SEMPRE APERTO.', 'CIMA. IL PARADISO TERRESTRE È IN MANUTENZIONE. PORTARSI UN PANINO.'], guide: [], balla: ['comparse/stagista', 'comparse/coro'], map: mappaP(), serve: s => !!(s.segreti && s.segreti.purgatorio), come: 'TROVA LA PORTA SEGRETA NEL COCITO' });
MAKE['Հ'] = s => new Tipo(s, { raggio: 20, alto: 46, fatto: () => !!s.fatto, fr() { return 'comparse/stagista' + (s.fatto ? 1 : (this.t >> 5) & 1); }, usa(gm) { s.fatto = true; const k = 7 - (gm.pp9 === undefined ? 7 : gm.pp9); gm.pp9 = Math.max(0, (gm.pp9 === undefined ? 7 : gm.pp9) - 1); sfx('gomma'); nota(k, true); gm.wd.burst(gm.p.cx, gm.p.y - 8, 12); gm.pop(gm.p.cx, gm.p.y - 22, 'VIA ' + (k % 7 === 2 || k % 7 === 3 || k % 7 === 1 || k % 7 === 4 ? 'L\'' : 'LA ') + VIZI9[k % 7] + '!', 'y'); gm.voce = null; gm.pop(this.x, this.y - 58, DICEP[k % 7], 'w'); if (!gm.pp9) { gm.fac = new Faccia('dante', 8, 'VOLO! …QUASI.', 1); gm.facT = 200; } if (!gm.pp9) trofeo('setteP'); } });
function stepSette(gm) { const p = gm.p; if (gm.pp9 === undefined) gm.pp9 = 7; if (p.vy < -3 && !p.su9) { p.su9 = 1; p.vy *= 1 + (7 - gm.pp9) * .035; } if (p.ground) p.su9 = 0; }
function drawSette(gm, cx, cy) { const n = gm.pp9 === undefined ? 7 : gm.pp9, p = gm.p; if (p.dead) return; for (let i = 0; i < n; i++) { const a = gm.t * .04 + i * 6.283 / Math.max(1, n), X = p.cx - cx + Math.cos(a) * 15, Y = p.y - cy - 8 + Math.sin(a) * 4; scritta9('P', X - 3, Y - 4, Math.sin(a) > 0 ? 'r' : '#a02818'); } }

// ---------- cerchio zero: la sala d'attesa. Si avanza solo quando l'usciere non guarda ----------
const FILA9 = ['comparse/anima', 'nemici/turista', 'comparse/pecora', 'nemici/burocrate', 'nemici/dannato', 'comparse/anima', 'nemici/filosofo', 'nemici/ciacco'], RICH9 = ['EHI! IN FILA!', 'HO VISTO TUTTO!', 'IL NUMERO! MI FACCIA VEDERE IL NUMERO!', 'INDIETRO DI DUE!'];
export class SalaAttesa {
  constructor(back) { this.back = back || (() => new app.Plus()); this.t = 0; this.st = 'apre'; this.pos = 0; this.x = 34; this.err = 0; this.gu = 0; this.gt = 90; this.s = ''; this.sT = 0; app.ui = 'gioco'; play('posta'); clearInput(); this.num = 743; }
  get tasti() { return this.st === 'gioca' ? { a: 'AVANTI', b: 'ESCI' } : { a: 'AVANTI', b: 'ESCI' }; }
  tap() { return true; }
  step() {
    this.t++; if (this.sT > 0) this.sT--; if (hit.b || hit.start) { sfx('menu'); go(this.back, 'pagina'); return; } if (this.st === 'apre') { if (hit.a && this.t > 20) { this.st = 'gioca'; this.t = 0; sfx('timbro'); } return; } if (this.st === 'fine') { if (hit.a && this.t > 60) go(this.back, 'pagina'); return; }
    // gu: 0 legge, 1 sta per girarsi, 2 guarda
    if (--this.gt <= 0) { this.gu = this.gu === 0 ? 1 : this.gu === 1 ? 2 : 0; const F = Math.min(1, this.pos / 9); this.gt = this.gu === 0 ? 70 + Math.random() * (110 - F * 50) : this.gu === 1 ? 26 - F * 8 : 46 + Math.random() * 40; if (this.gu === 1) sfx('voce3'); if (this.gu === 2) sfx('botta'); }
    if (hit.a && !(this.mu > 0)) { this.mu = 18; sfx('atterra'); if (this.gu === 2) { this.err++; this.pos = Math.max(0, this.pos - 2); this.s = RICH9[this.err % 4]; this.sT = 90; sfx('trombetta'); this.via = 20; } else { this.pos++; this.num--; } } if (this.mu > 0) this.mu--; if (this.via > 0) this.via--; this.x += (34 + this.pos * 19 - this.x) * .2; if (this.pos >= 10) { this.st = 'fine'; this.t = 0; save.florins += this.err ? 8 : 20; trofeo('attesa'); if (!this.err) trofeo('saltafila'); storeSave(); sfx('trofeo'); }
  }
  draw() {
    const t = this.t; spr('sfondi/posta', 0, 0); fade(.18); rect(0, 150, W, 30, 'k'); rect(0, 150, W, 2, 'l'); for (let x = 0; x < W; x += 24) rect(x + ((x / 24) & 1) * 0, 153, 23, 26, (x / 24) & 1 ? '#483828' : '#584830'); for (let i = 0; i < 9; i++) { const fx = 62 + i * 19; if (i < this.pos && this.st !== 'apre') continue; sprFeet(FILA9[i % 8] + ((t >> 5) + i & 1), fx, 151); }
    sprFeet('nemici/segretaria' + (this.gu === 2 ? 1 : 0), 274, 141, this.gu === 0); g.save(); g.translate(274, 152); g.scale(1.25, 1.6); sprFeet('scena/scrivania0', 0, 0); g.restore(); if (this.gu === 1 && this.st === 'gioca') bigText('!', 266, 72, 'y', 'k'); if (this.gu === 2 && this.st === 'gioca') { bigText('!!', 258, 72, 'r', 'k'); g.save(); g.globalAlpha = .16; for (let i = 0; i < 40; i++) rect(258 - i * 6, 96 - i * .4, 6, 10 + i * 1.2, 'y'); g.restore(); }
    sprBody('dante/' + (this.via > 0 ? 'colpito' : this.mu > 0 ? 'corsa' + ((this.mu >> 2) & 3) : this.gu === 2 ? 'fermo1' : 'fermo0'), this.x, 152); rect(0, 0, W, 17, 'k'); text('CERCHIO ZERO: SALA D\'ATTESA', 6, 5, 'y'); { const w = tastoW('b'); tasto('b', W - 40 - w, 3); text('ESCI', W - 36, 5, 'l'); } rect(8, 24, 98, 34, 'k'); rect(9, 25, 96, 32, '#181818'); text('SI SERVE IL', 13, 28, 'l'); bigText(String(1 + this.pos * 74).padStart(3, '0'), 33, 39, 'r'); rect(112, 24, 68, 18, 'k'); rect(113, 25, 66, 16, 'e'); text('TU: 743', 118, 30, 'k');
    if (this.sT > 0) { const w = this.s.length * 8 + 10; rect(clamp(268 - w, 4, W - w - 4), 46, w, 15, 'k'); rect(clamp(268 - w, 4, W - w - 4) + 1, 47, w - 2, 13, 'w'); text(this.s, clamp(268 - w, 4, W - w - 4) + 5, 50, 'k'); }
    if (this.st === 'apre') { panel(24, 46, 272, 92, 'y', 'n'); textC('HAI IL 743. SI SERVE L\'1.', 54, 'y'); wrap('QUANDO LA SEGRETARIA LEGGE, FAI UN PASSO AVANTI. SE GUARDA, FERMO! CHI SI MUOVE TORNA INDIETRO.', 32).forEach((s, i) => text(s, 34, 70 + i * 11, 'w')); const w = tastoW('a'); tasto('a', 140 - w, 121); text('PASSO', 144, 123, (t >> 4) & 1 ? 'w' : 'y'); }
    if (this.st === 'fine') { panel(24, 44, 272, 84, this.err ? 'c' : 'y', 'n'); textC('SPORTELLO RAGGIUNTO!', 52, 'g'); wrap('«BENE. LE MANCA IL MODULO 33/C. SI RITIRA NELLA SALA D\'ATTESA. IN FONDO ALLA FILA.»', 32).forEach((s, i) => text(s, 34, 68 + i * 11, 'w')); textC(this.err ? 'RICHIAMI: ' + this.err + '. +8 FIORINI' : 'NESSUN RICHIAMO! +20 FIORINI', 112, 'y'); }
  }
}
PLUS.push({ id: 'sala', name: 'CERCHIO ZERO: SALA D\'ATTESA', sub: 'NUMERO 743', sala9: true, serve: s => !!(s.segreti && s.segreti.sala), come: 'TROVA LA PORTA SEGRETA NELLA LUSSURIA' });

// ---------- Gemma: la moglie di Dante. Lui è rimasto a letto ----------
const POSE_G = { corsa0: 'passo0', corsa1: 'passo1', corsa2: 'passo2', corsa3: 'passo1', passo0: 'passo0', passo1: 'passo1', passo2: 'passo2', passo3: 'passo1', striscia0: 'abbassa', striscia1: 'abbassa', scrive: 'predica', impreca: 'predica', orecchie: 'predica', strappa: 'predica', megafono: 'predica', occhi: 'colpito', balla0: 'vittoria', balla1: 'salto', affondo: 'lancia', martello0: 'vittoria', martello1: 'lancia', naso: 'vittoria', piantato: 'abbassa', aereo: 'salto' };
const VOCI_G9 = { resta: [[6, 'RESTO QUI. MA VI ASCOLTO.']], gatto: [[9, 'MICIO! HAI MANGIATO? SEI MAGRO.']], furto: [[2, 'RIDAMMELO O TIRO L\'ALTRA CIABATTA!']], spenta: [[2, 'E IO CHE L\'AVEVO APPENA PULITA!']], statua: [[3, 'QUELLA STATUA SI È MOSSA. E NON SI È SCUSATA.']], scoop: [[6, 'SCRIVA PURE: DANTE NON LAVA I PIATTI.']], nudo: [[3, 'LA CUFFIETTA! ERA DI MIA MADRE!']], fan: [[1, 'SONO LA MOGLIE. LUI È A LETTO.']], colpito: [[7, 'QUESTO TE LO RICORDI!'], [2, 'ALLA MIA ETÀ!'], [7, 'IL GREMBIULE NUOVO!'], [2, 'ASPETTA CHE MI RIMETTO LA CIABATTA.']], pocaVita: [[5, 'E A CASA CHI CUCINA?!'], [7, 'NON HO MICA FINITO.']], cade: [[3, 'CHI HA LASCIATO QUI UN BUCO?!'], [2, 'QUESTO PAVIMENTO È UNO SCANDALO.']], combo: [[2, 'UNO PER UNO, NON SPINGETE!'], [8, 'CIABATTA, CIABATTA E CIABATTA!'], [1, 'E ORA A LETTO SENZA CENA.']], vuoto: [[6, 'UN ATTIMO. RICARICO LA PAZIENZA.']], stretto: [[10, 'QUI NON PASSO NEMMENO DI PROFILO.']], fermo: [[11, 'STO PENSANDO A COSA HO LASCIATO SUL FUOCO.'], [6, 'VIRGILIO, NON SBUFFI. DICA.'], [0, 'E QUESTA BEATRICE, CHI SAREBBE?']], potere: [[2, 'LA PREDICA! TUTTA!'], [8, 'E NON HO ANCORA COMINCIATO!']], pagina: [[6, 'LASCIA FOGLI OVUNQUE. ANCHE ALL\'INFERNO.']], toppa: [[0, 'CUCITA MALE. LA RIFACCIO.']], segreto: [[6, 'ECCO DOVE NASCONDE LE COSE.']], salvo: [[6, 'QUESTA CALLIGRAFIA… BEATRICE. CERTO.']], cambio: [[1, 'SI SPOSTI, CI PENSO IO.']], cunicolo: [[10, 'QUI SOTTO NON SI SPOLVERA DAL MILLE.']], boss: [[2, 'TU! SIEDITI COMPOSTO!']], spia: [[2, 'E ALLORA? CI VADO DOVE MI PARE!']], bollo: [[6, 'LA FILA L\'HO GIÀ FATTA IO. PER TUTTI.']], foto: [[7, 'ALMENO MI FACCIA TOGLIERE IL GREMBIULE!']], stroncato: [[2, 'CRITICHI LUI, NON ME!']] };
const SVENI_G9 = ['MI SIEDO UN MINUTO. UNO.', 'NON SONO SVENUTA. RIPOSO GLI OCCHI.', 'E NESSUNO CHE PORTI UN BICCHIER D\'ACQUA.', 'SE NON RIENTRO, LA MINESTRA È IN DISPENSA.', 'DANTE! …AH GIÀ. DORME.'];
export const gemmaAperta = () => quantiSeg() >= 3 || !!save.trucchi.salti;
export const paccoGemma = () => save.gemma ? [{ id: 'gemma9', voci: { dante: VOCI_G9 }, svenimenti: SVENI_G9, vociDi: {}, cibo: {}, suoni: {}, brani: {} }] : [];
export function mettiGemma() { for (const k in AL9) delete AL9[k]; if (!save.gemma) return; for (const k in FRAMES) { if (k.startsWith('dante/')) { const q = k.slice(6), a = 'gemma/' + (POSE_G[q] || q); AL9[k] = FRAMES[a] ? a : 'gemma/fermo'; } else if (/^ritratti\/dante\d+$/.test(k)) { const a = 'ritratti/gemma' + k.slice(14); if (FRAMES[a]) AL9[k] = a; } } }
export const ciabatta = s => !!save.gemma && s.kind === 'verso' && s.from === 'p';
export function passoCiabatta(s, p) { if (!ciabatta(s)) return; if (s.g9 === undefined) { s.g9 = Math.sign(s.vx) || 1; s.life = 62; s.v0 = Math.abs(s.vx); } if (s.t > 16 && s.vx * s.g9 > -s.v0) s.vx -= s.g9 * .34; if (s.t > 26) { s.y += clamp(p.cy - 4 - s.y, -2, 2); if (Math.abs(s.x - p.cx) < 10) s.life = 0; } }
export function drawCiabatta(s, X, Y) { const k = (s.t >> 2) & 3; spr('scena/ciabatta9', X - 3, Y - 1, k === 1 || k === 2, s.gold && k & 1 ? '#f8d838' : null, k >= 2); }
export class Gemma9 {
  constructor(back) { this.back = back || (() => new Title('LABORATORIO')); this.t = 0; app.ui = 'menu'; play('firenze'); }
  get tasti() { return { a: !gemmaAperta() ? 'GUARDA' : save.gemma ? 'TORNA DANTE' : 'VAI, GEMMA!', b: 'ESCI' }; }
  tap(x, y) { if (y < 16) { if (x > 240) go(this.back); return false; } return y > 100; }
  step() { this.t++; if (hit.b || hit.start) { sfx('menu'); go(this.back); return; } if (hit.a) { if (!gemmaAperta()) { sfx('no'); return; } save.gemma = save.gemma ? 0 : 1; storeSave(); mettiGemma(); app.rifaiTesti && app.rifaiTesti(); sfx(save.gemma ? 'trofeo' : 'svanisce'); if (save.gemma) trofeo('gemmagioca'); this.t = 0; } }
  draw() {
    const t = this.t, ok = gemmaAperta(); spr('sfondi/firenze', 0, 0); fade(.35); rect(0, 0, W, 15, 'k'); text('PERSONAGGIO SEGRETO', 6, 4, 'y'); { const w = tastoW('b'); tasto('b', W - 40 - w, 2); text('ESCI', W - 36, 4, 'l'); } const f = !ok ? 'fermo' : save.gemma ? (t < 90 ? 'vittoria' : ['fermo', 'passo0', 'passo1', 'passo2', 'predica', 'lancia'][(t >> 5) % 6]) : 'fermo'; g.save(); g.translate(70, 134); g.scale(2.6, 2.6); sprBody('gemma/' + f, 0, 0, false, ok ? null : '#180818'); g.restore(); if (ok && !save.gemma) { sprBody('dante/svenuto', 70, 160); if ((t >> 5) & 1) text('Z', 92, 142, 'w', 'k'); }
    panel(136, 24, 176, 92, ok ? 'g' : 'l', 'k'); textC(ok ? 'GEMMA DONATI' : '? ? ?', 32, 'y', null, 224); wrap(ok ? 'MOGLIE DI DANTE. LUI È A LETTO CON LA FEBBRE, 36 E 9. A RIPRENDERE BEATRICE CI VA LEI. CON LA CIABATTA, CHE TORNA SEMPRE INDIETRO.' : 'DICONO CHE LANCI LE CIABATTE. SI SBLOCCA TROVANDO LE TRE PORTE SEGRETE: NELLA LUSSURIA, NELL\'AVARIZIA E NEL COCITO.', 20).forEach((s, i) => text(s, 144, 45 + i * 10, 'w')); const s = !ok ? 'PORTE TROVATE: ' + quantiSeg() + ' SU 3' : save.gemma ? 'ORA GIOCA LEI. RIMETTI DANTE' : 'VAI, GEMMA!'; rect(8, 164, W - 16, 14, 'k'); if (ok) { const w = tastoW('a'); tasto('a', 14, 165); text(s, 18 + w, 167, (t >> 4) & 1 ? 'w' : 'y'); } else textC(s, 167, 'c');
  }
}
