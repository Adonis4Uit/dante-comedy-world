// Vignette (0.1.13): diario di Dante, storia a puntate di Virgilio (con la vecchia pellicola), tavole a fumetti giocabili.
import { g, W, H, spr, sprFeet, sprBody, rect, text, textC, bigText, panel, wrap, fade, save, storeSave, pad, hit, clearInput, clamp, sign, rnd, hasFrame, frameSize, app } from './core.js';
import { sfx, play, tono } from './audio.js';
import { Faccia, tasto, tastoW } from './quadri.js';
import { LEVELS } from './levels.js';
import { PLUS } from './cerchi.js';
import { go, trofeo, Title, Play } from './scenes.js';

// ---------- 34. il diario: ogni figuraccia diventa una vignetta ----------
export const cerchio9 = gm => { if (gm.i >= 0 && gm.i < 10) return gm.i; const k = LEVELS.findIndex(l => l.id === (gm.def.cerchio || gm.def.biome)); return k < 0 ? 1 : k; };
export function annota(k, i, x) { if (i && i.def) i = cerchio9(i); const L = save.diario = save.diario || [], u = L[L.length - 1]; if (u && u.k === k && u.i === i && u.x === x) u.n = (u.n | 0 || 1) + 1; else L.push(x === undefined ? { k, i } : { k, i, x }); if (L.length > 60) L.splice(0, L.length - 60); }
const fondo9 = i => { const l = LEVELS[clamp(i | 0, 0, 9)]; return hasFrame(l.bg) ? l.bg : 'sfondi/selva'; };
// k: [attori(q) → [fotogramma, x, rovescio, su]…, didascalie]
const VIG9 = {
  svengo: [q => [['dante/svenuto', 60], ['virgilio/vergogna', 104, 1]], ['{L}. SONO SVENUTO CON GRANDE STILE.', 'IL PAVIMENTO DI {L}: FREDDO MA ONESTO.', 'VIRGILIO DICE CHE HO RUSSATO.', 'HO CHIUSO GLI OCCHI UN ATTIMO. DUE ORE.', 'SVENUTO. PERÒ IN ENDECASILLABI.']],
  boss: [q => [['dante/vittoria', 44], [hasFrame('boss/' + q.x + '0') ? 'boss/' + q.x + '0' : 'boss/diavolo0', 104]], ['HO VINTO IO. ERA GIÀ STANCO, DICONO.', '{L}: GRANDE VITTORIA. NESSUN TESTIMONE.', 'HA PIANTO. IO QUASI.', 'BATTUTO! ORA CHI PULISCE?']],
  incontro: [q => [['dante/fermo1', 44], ['celebri/' + q.x + '0', 100]], ['HO CONOSCIUTO UNO FAMOSO. PIÙ DI ME? MAH.', 'AUTOGRAFO SCAMBIATO. IL MIO È PIÙ BELLO.', 'MI HA CHIESTO CHI SONO. CHE MALEDUCATO.']],
  cilecca: [q => [['dante/occhi', 50], ['scena/portale0', 104]], ['PORTALE GUASTO. SONO USCITO SENZA SCARPE.', 'HO SBAGLIATO SECOLO. BELLO, PERÒ.']],
  asta: [q => [['dante/vittoria', 44], ['comparse/banditore1', 104]], ['ALL\'ASTA. HO VINTO. COSA, NON SO.', 'HO GRATTATO IL NASO E HO COMPRATO.']],
  pegno: [q => [['dante/fermo0', 40], ['comparse/pegni0', 100]], ['HO LASCIATO UN\'ARMA. E LA DIGNITÀ.']],
  bottega: [q => [['dante/zaino', 44], ['comparse/bottegaia0', 102]], ['SPESE FOLLI. VIRGILIO TIENE LO SCONTRINO.', 'MI SERVIVA. NON SO ANCORA A COSA.']],
  sogno: [q => [['dante/cade', 70, 0, 4]], ['HO SOGNATO DI VOLARE. ERO UN BUDINO.', 'SOGNO STRANO: BEATRICE RIDEVA. CON ME!']],
  gita: [q => [['virgilio/fermo0', 40], ['comparse/comitivaA0', 80], ['comparse/comitivaB0', 112]], ['GITA CON TURISTI. NE SONO TORNATI {X} SU 6.']],
  patente: [q => [['scena/barca', 74], ['comparse/nipote0', 60, 1, 14]], ['HA GUIDATO IL NIPOTE. HO PREGATO.']],
  fuga: [q => [['bea/fermo0', 50], ['comparse/carceriere0', 108]], ['BEATRICE HA PROVATO A SCAPPARE. SENZA DI ME.']],
  segreto9: [q => [['dante/occhi', 48], ['scena/porta', 104]], ['UNA PORTA SEGRETA. VIRGILIO LO SAPEVA.', 'PASSAGGIO NASCOSTO. NASCOSTO MALE.']],
  ladro: [q => [['dante/impreca', 44], ['nemici/ladro0', 104]], ['MI HANNO DERUBATO. CON PROFESSIONALITÀ.']],
  tappa: [q => [['dante/corsa1', 50], ['virgilio/corsa0', 96]], ['{L}: FATTA. LE GAMBE SONO RIMASTE LÌ.', 'ALTRA STRADA. LE STESSE SCARPE.', 'ABBIAMO CAMMINATO TANTO. IO DI PIÙ.', '{L}. PANORAMA BRUTTO, SERVIZIO PESSIMO.']],
  capitolo: [q => [['dante/scrive', 60]], ['HO SCRITTO TRE VERSI. DUE SONO BELLI.', 'NUOVO CAPITOLO. LA PENNA MACCHIA.']],
};
const NOTE_V = ['(L\'HO LETTO. V.)', '(SCRITTO MALE. V.)', '(NON È ANDATA COSÌ. V.)', '(IO ERO PIÙ ALTO. V.)', '(CHI MI PAGA? V.)', '(CORREGGERE «NASO». V.)'];
export class Diario {
  constructor(back) { this.back = back || (() => new Title('RICORDI')); this.t = 0; this.L = (save.diario || []).filter(q => VIG9[q.k]); this.n = 1 + Math.max(1, Math.ceil(this.L.length / 4)); this.p = Math.min(1, this.L.length); app.ui = 'menu'; play('dolce'); if (this.L.length >= 12) trofeo('diario'); this.p = this.L.length ? this.n - 1 : 0; }
  get tasti() { return { a: 'GIRA', b: 'ESCI' }; }
  tap(x, y) { if (y < 17) { go(this.back); return false; } this.gira(x < W / 2 ? -1 : 1); return false; }
  gira(d) { const p = clamp(this.p + d, 0, this.n - 1); if (p !== this.p) { this.p = p; this.t = 0; sfx('pagina'); } else sfx('no'); }
  step() { this.t++; if (hit.b || hit.start) { sfx('menu'); go(this.back); return; } if (hit.left || hit.up) this.gira(-1); if (hit.right || hit.down || hit.a) this.gira(1); }
  vignetta(q, x, y, w, h, k, j) {
    if (this.t < j * 9) return; const e = Math.max(0, 8 - (this.t - j * 9)); y += e; const V = VIG9[q.k], n = q.n | 0 || 1; rect(x - 1, y - 1, w + 2, h + 2, 'k'); g.save(); g.beginPath(); g.rect(x + 1, y + 1, w - 2, h - 2); g.clip(); g.save(); g.translate(x - (k * 37) % 90, y - 30); g.scale(.72, .72); spr(fondo9(q.i), 0, 0); g.restore(); g.globalAlpha = .22; rect(x, y, w, h, 'e'); g.globalAlpha = 1; for (let i = 0; i < 7; i++) for (let z = 0; z < 7 - i; z++) rect(x + w - 6 - i * 5, y + h - 6 - z * 5, 2, 2, '#00000055');
    for (const [f, a, r, su] of V[0](q)) if (hasFrame(f)) { const X = x + a * w / 150, Y = y + h - 3 - (su | 0); if (/^(dante|virgilio|bea)\//.test(f)) sprBody(f, X, Y, !!r); else sprFeet(f, X, Y, !!r); } g.restore();
    const s = V[1][(k * 7 + n) % V[1].length].replace('{L}', LEVELS[clamp(q.i | 0, 0, 9)].name).replace('{X}', q.x) + (n > 1 && q.k === 'svengo' ? ' (' + n + ' VOLTE)' : ''), L = wrap(s, Math.floor((w - 8) / 8)).slice(0, 4); rect(x, y, w, L.length * 9 + 5, 'k'); rect(x + 1, y + 1, w - 2, L.length * 9 + 3, k & 1 ? 'e' : 'y'); L.forEach((r, i) => text(r, x + 4, y + 3 + i * 9, 'k'));
  }
  draw() {
    rect(0, 0, W, H, '#5c3018'); rect(4, 17, W - 8, H - 20, 'k'); rect(5, 18, W - 10, H - 22, '#f0e0b8'); for (let y = 26; y < H - 6; y += 9) rect(6, y, W - 12, 1, '#dcc898'); rect(0, 0, W, 16, 'k'); text('DIARIO DI DANTE', 6, 4, 'y'); { const w = tastoW('b'); tasto('b', W - 40 - w, 2); text('ESCI', W - 36, 4, 'l'); }
    if (this.p === 0) { sprBody('dante/scrive', 70, 150); bigText('DIARIO', 126, 40, 'r', 'k'); wrap('DI DANTE ALIGHIERI. SEGRETISSIMO. VIRGILIO, SE STAI LEGGENDO: METTILO GIÙ.', 22).forEach((s, i) => text(s, 126, 66 + i * 11, 'k')); text(this.L.length ? 'VIGNETTE: ' + this.L.length : 'ANCORA BIANCO. VIVI UN PO\'.', 98, 128, '#885c20'); if (this.L.length && (this.t >> 4) & 1) text('GIRA >', 246, 156, 'r'); return; }
    const A = (this.p - 1) * 4, P = this.L.slice(A, A + 4), a = this.p & 1 ? 140 : 164, R = [[8, 22, a, 68], [12 + a, 22, 300 - a, 68], [8, 95, 300 - a, 68], [312 - a, 95, a, 68]]; P.forEach((q, j) => this.vignetta(q, R[j][0], R[j][1], R[j][2], R[j][3], A + j, j)); text(NOTE_V[this.p % 6], 12, 167, '#a83020'); const s = this.p + '/' + (this.n - 1); text(s, W - 14 - s.length * 8, 167, 'k');
  }
}

// ---------- 80. la vecchia pellicola ----------
export function pellicola(t, forte = 1) {
  g.save(); g.globalCompositeOperation = 'color'; g.globalAlpha = .92 * forte; rect(0, 0, W, H, '#8c6c3c'); g.restore(); g.save(); g.globalAlpha = .1 + (((t >> 2) * 37) % 9) * .012; rect(0, 0, W, H, (t >> 3) % 7 ? 'k' : 'w'); const z = t >> 2; g.globalAlpha = .45; for (let i = 0; i < 3; i++) { const x = (z * (53 + i * 31) + i * 97) % W; if ((z + i) % 3) rect(x, 0, 1, H, i ? '#f8ecc8' : 'k'); } for (let i = 0; i < 7; i++) rect((z * 71 + i * 131) % W, (z * 43 + i * 59) % H, 1 + (i & 1), 1 + (i % 3), i & 1 ? '#f8ecc8' : 'k'); g.restore();
  for (let i = 0; i < 4; i++) { g.globalAlpha = .16; rect(0, 0, 6 + i * 5, H, 'k'); rect(W - 6 - i * 5, 0, 6 + i * 5, H, 'k'); rect(0, 0, W, 4 + i * 4, 'k'); rect(0, H - 4 - i * 4, W, 4 + i * 4, 'k'); } g.globalAlpha = 1;
}
// ---------- 33. la storia a puntate: finisce sempre sul più bello ----------
// [testo, sfondo, attori: fotogramma (con # al posto del numero che si anima), x, rovescio, moto]
export const PUNTATE = [
  ['ERA IL 19 AVANTI CRISTO. IO, UN CAPOLAVORO E DUE SANDALI. QUELLA MATTINA I SANDALI ERANO UNO.', 'limbo', [['virgilio/occhi', 160]]],
  ['INTERROGO IL GATTO. IL GATTO MENTE: SI CAPISCE DAI BAFFI. ALLORA GLI DICO…', 'tetti', [['virgilio/fermo0', 120], ['comparse/gatto#', 190]]],
  ['NON CONTA COSA DISSI AL GATTO. CONTA CHI BUSSÒ ALLA PORTA. ERA…', 'limbo', [['virgilio/boh', 110], ['scena/armadio0', 210]]],
  ['ERA AUGUSTO. L\'IMPERATORE. VOLEVA L\'ENEIDE PER LUNEDÌ. ERA DOMENICA SERA. IO AVEVO SCRITTO SOLO…', 'teatro', [['virgilio/vergogna', 110], ['celebri/cesare0', 200]]],
  ['SOLO IL TITOLO. A MATITA. COSÌ INVENTAI UNA SCUSA: UN CAVALLO. DI LEGNO. ENORME. E DENTRO…', 'selva', [['virgilio/megafono', 110], ['scena/cavallo', 210]]],
  ['DENTRO CI STAVANO IN TRENTA, SENZA FINESTRINI. ULISSE AVEVA MANGIATO LEGUMI. IL PORTELLO ERA CHIUSO DA…', 'selva', [['comparse/anima0', 90], ['comparse/anima1', 130], ['virgilio/schifo', 190]]],
  ['DA FUORI. MA TORNIAMO AL SANDALO: LO VIDI AL PIEDE DI ORAZIO. GLI DISSI «ORAZIO…» E LUI…', 'limbo', [['virgilio/fermo0', 110], ['comparse/omero0', 200]]],
  ['LUI SCRISSE UN\'ODE. LUNGHISSIMA. QUANDO FINÌ ERA ESTATE. IL SANDALO INTANTO AVEVA…', 'limbo', [['virgilio/clessidra', 120], ['comparse/omero0', 200]]],
  ['AVEVA PRESO UNA NAVE PER LA GRECIA. PRESI QUELLA DOPO. A METÀ MARE IL CAPITANO GRIDÒ…', 'acheronte', [['scena/barca', 160, 0, 'onda'], ['virgilio/fermo0', 160, 0, 'onda']]],
  ['GRIDÒ «PRANZO!». OTTIMO POLPO. POI LA TEMPESTA, E SULL\'ONDA PIÙ ALTA C\'ERA…', 'acheronte', [['scena/barca', 150, 0, 'onda'], ['virgilio/colpito', 150, 0, 'onda']]],
  ['UN GABBIANO. ANTIPATICO. MA SOTTO IL GABBIANO… IL SANDALO! ALLUNGO LA MANO E…', 'acheronte', [['virgilio/lancia', 120], ['nemici/pipistrello#', 200, 0, 'vola']]],
  ['E MI VIENE UN CRAMPO. SVENGO. SÌ, ANCH\'IO. UNA VOLTA SOLA! MI SVEGLIO E DAVANTI A ME C\'È…', 'acheronte', [['virgilio/svenuto', 160]]],
  ['BRINDISI. LA CITTÀ. MI FANNO UNA STATUA, MA CON DUE SANDALI. MENZOGNERI! E IN MANO ALLA STATUA…', 'tetti', [['virgilio/guarda', 110], ['nemici/statua0', 200]]],
  ['UN BIGLIETTO: «SE VUOI RIVEDERE IL SANDALO VIENI ALL\'INFERNO. DA SOLO». FIRMATO…', 'dite', [['virgilio/occhi', 130], ['icone/pagina', 190, 0, 'vola']]],
  ['FIRMATO CON UNO ZOCCOLO. COSÌ MI SONO FATTO ASSUMERE COME GUIDA. MILLETRECENTO ANNI. E IERI HO VISTO…', 'dite', [['virgilio/bandiera', 120], ['boss/diavolo#', 210]]],
  ['HO VISTO CARONTE. PORTAVA UN SANDALO SOLO. DEL MIO NUMERO. ALLORA HO PRESO IL COLTELLO DEL PANE E…', 'acheronte', [['virgilio/fermo0', 100], ['boss/caronte0', 210]]],
  ['E MI SONO FATTO UN PANINO. LA VENDETTA A STOMACO VUOTO È VOLGARE. POI GLI HO DETTO «CARONTE, QUEL SANDALO…»', 'acheronte', [['virgilio/picnic', 110], ['boss/caronte1', 210]]],
  ['E LUI: «L\'HO TROVATO NEL CAVALLO DI TROIA». IL CAVALLO ERA VERO! QUINDI IO NON AVEVO INVENTATO…', 'acheronte', [['virgilio/colpito', 110], ['boss/caronte0', 210]]],
  ['NIENTE! AVEVO COPIATO DALLA REALTÀ! CHE SCANDALO. CHE SANDALO. HO GUARDATO SOTTO LA SUOLA: C\'ERA SCRITTO…', 'malebolge', [['virgilio/abbassa', 160]]],
  ['«PROPRIETÀ DI DANTE ALIGHIERI». TU?! MA ALL\'EPOCA NON ERI NEANCHE NATO! FINE. O FORSE…', 'malebolge', [['virgilio/megafono', 110], ['dante/occhi', 200, 1]]],
];
const EPOI = ['E POI?!', 'E ALLORA?!', 'NON PUOI FERMARTI QUI!', 'MAESTRO! LA FINE!', 'IO NON DORMO PIÙ.'], ALLAPR = ['ALLA PROSSIMA TAPPA.', 'HO LA GOLA SECCA. DOPO.', 'IL RESTO COSTA DUE FIORINI.', 'CAMMINA. TI RACCONTO DOPO.'];
export function stepPuntata(gm) {
  if (save.nostorie || !gm.tappa || gm.arena || gm.def.extra || gm.pun9 || gm.t < 1400 || gm.t % 60 || !(gm.p.partner === 'virgilio') || gm.p.who !== 'dante' || gm.fac || gm.coda || gm.talk || gm.guida || gm.chase || gm.win || gm.p.dead || gm.p.hurtT > 0) return; if (gm.wd.ents.some(e => e.enemy && !e.gone && Math.abs(e.x - gm.p.x) < 110)) return; gm.pun9 = 1; const n = save.puntata | 0; if (n >= PUNTATE.length) return; const L = wrap(PUNTATE[n][0], 24), B = []; for (let i = 0; i < L.length; i += 3) B.push(L.slice(i, i + 3).join(' ')); gm.coda = [...B.slice(1).map(s => ['virgilio', 0, s, 1]), ['dante', 5, EPOI[n % 5], 1], ['virgilio', 11 - 3, ALLAPR[n % 4], 1]]; gm.fac = new Faccia('virgilio', 0, (n ? 'PUNTATA ' + (n + 1) + '. ' : 'TI HO MAI DETTO DEL SANDALO? ') + B[0], 1); save.puntata = n + 1; if (n === PUNTATE.length - 1) trofeo('puntate'); storeSave();
}
export class Cinema9 {
  constructor(back) { this.back = back || (() => new Title('RICORDI')); this.n = save.puntata | 0; this.i = Math.max(0, this.n - 1); this.t = 0; app.ui = 'menu'; play('cinema'); }
  get tasti() { return { a: 'AVANTI', b: 'ESCI' }; }
  tap(x, y) { if (y < 17 && x > 230) { go(this.back); return false; } this.vai(x < 110 ? -1 : 1); return false; }
  vai(d) { if (!this.n) return; this.i = (this.i + d + this.n) % this.n; this.t = 0; sfx('pagina2'); }
  step() { this.t++; if (hit.b || hit.start) { sfx('menu'); go(this.back); return; } if (hit.right || hit.down || hit.a) this.vai(1); if (hit.left || hit.up) this.vai(-1); const L = this.n ? PUNTATE[this.i][0].length : 0; if (this.n && this.t > 90 + L * 1.4 + 200) this.vai(1); }
  draw() {
    const t = this.t; if (!this.n) { rect(0, 0, W, H, 'k'); sprFeet('scena/proiettore9', 80, 150); wrap('LA SALA È VUOTA. VIRGILIO RACCONTA UNA PUNTATA PER TAPPA, QUANDO NESSUNO VI INSEGUE.', 22).forEach((s, i) => text(s, 130, 60 + i * 12, 'w')); pellicola(t); }
    else if (t < 90) { rect(0, 0, W, H, 'k'); for (const k of [0, 4]) { const c = 'e'; rect(24 + k, 24 + k, 272 - k * 2, 1, c); rect(24 + k, 155 - k, 272 - k * 2, 1, c); rect(24 + k, 24 + k, 1, 132 - k * 2, c); rect(295 - k, 24 + k, 1, 132 - k * 2, c); } for (const [x, y] of [[30, 30], [282, 30], [30, 142], [282, 142]]) { rect(x, y, 8, 8, 'e'); rect(x + 2, y + 2, 4, 4, 'k'); } textC('IL SANDALO DI VIRGILIO', 52, 'e'); const s = 'PUNTATA ' + (this.i + 1); bigText(s, 160 - s.length * 8, 76, 'w', 'k'); textC(this.i === PUNTATE.length - 1 ? 'L\'ULTIMA. DAVVERO.' : 'OGNI RIFERIMENTO È VOLUTO', 114, 'e'); pellicola(t); }
    else { const [s, bg, A] = PUNTATE[this.i], b = 'sfondi/' + bg, z = Math.sin(t * .4) * .5; g.save(); g.translate(0, Math.round(z)); spr(hasFrame(b) ? b : 'sfondi/selva', 0, 0); for (const [f0, x, r, m] of A) { let f = f0.replace('#', (t >> 4) & 1); if (!hasFrame(f)) f = f.replace(/\d$/, '0'); if (!hasFrame(f)) continue; const dy = m === 'onda' ? Math.sin(t * .06) * 4 : m === 'vola' ? 40 + Math.sin(t * .08) * 6 : 0, Y = 126 - dy; g.save(); g.translate(x, Y); g.scale(1.5, 1.5); if (/^(dante|virgilio|bea)\//.test(f)) sprBody(f, 0, 0, !!r); else sprFeet(f, 0, 0, !!r); g.restore(); } g.restore(); rect(0, 128, W, 52, 'k'); let k = Math.floor((t - 90) * .7); wrap(s, 38).forEach((q, i) => { text(q.slice(0, Math.max(0, k)), 10, 134 + i * 11, 'e'); k -= q.length; }); pellicola(t); if (t > 100 + s.length * 1.4 && (t >> 4) & 1) textC('CONTINUA…', 28, 'w', 'k'); }
    rect(0, 0, W, 15, 'k'); text('CINEMA DEI RICORDI', 6, 4, 'y'); if (this.n) text((this.i + 1) + '/' + PUNTATE.length, 170, 4, 'l'); { const w = tastoW('b'); tasto('b', W - 40 - w, 2); text('ESCI', W - 36, 4, 'l'); }
  }
}

// ---------- 74. la tavola a fumetti: si entra nel capitolo saltando da una vignetta all'altra ----------
const TAV9 = {
  paradiso: [['IN PARADISO…', 'comparse/coro0'], ['…TUTTI CANTAVANO.', 'comparse/coro1'], ['TUTTI TRANNE UNA.', 'bea/scuote0'], ['«IO ME NE VADO.»', 'bea/elettrica'], ['E SE NE ANDÒ.', 'boss/pietro1']],
  selva: [['NEL MEZZO DEL CAMMIN…', 'dante/fermo1'], ['…PERSE LA VIA.', 'nemici/tronco0'], ['E ANCHE LA MAPPA.', 'comparse/gufo0'], ['E UN CALZINO.', 'dante/occhi'], ['MA TROVÒ GUAI.', 'boss/leone0']],
  acheronte: [['IL FIUME. LA RIVA.', 'comparse/anima0'], ['«UN OBOLO A TESTA.»', 'boss/caronte0'], ['«E LA RICEVUTA?»', 'virgilio/megafono'], ['REMATA SUL NASO.', 'dante/colpito'], ['NIENTE RICEVUTA.', 'boss/caronte1']],
  limbo: [['LIMBO. TUTTI SAGGI.', 'comparse/omero0'], ['TUTTI ANNOIATI.', 'virgilio/clessidra'], ['«SILENZIO, PREGO!»', 'nemici/bibliotecaria0'], ['LE STATUE ASCOLTANO.', 'nemici/statua0'], ['MINOSSE GIUDICA.', 'boss/minosse0']],
  lussuria: [['VENTO FORTISSIMO.', 'nemici/cuore0'], ['CAPELLI OVUNQUE.', 'bea/salto'], ['«TI AMO!» «EH?»', 'boss/amanti0'], ['«TI AMO!!» «LE OTTO.»', 'dante/orecchie'], ['VOLÒ VIA ANCHE LUI.', 'dante/cade']],
  gola: [['PIOVEVA BRODO.', 'nemici/cuoco0'], ['SENZA SALE.', 'virgilio/schifo'], ['TRE TESTE A TAVOLA.', 'boss/cerbero0'], ['UNA A DIETA.', 'boss/cerbero1'], ['NON QUELLA GIUSTA.', 'nemici/ciacco0']],
  avarizia: [['CHI SPENDE, CHI TIENE.', 'nemici/spendaccione0'], ['MASSI DA SPINGERE.', 'dante/piantato'], ['FANGO PER TUTTI.', 'virgilio/schifo'], ['«PAPE SATÀN!»', 'boss/pluto0'], ['«SCONTRINO?»', 'boss/pluto1']],
  dite: [['LA CITTÀ DI DITE.', 'nemici/centauro0'], ['AFFITTI ALLE STELLE.', 'nemici/farinata0'], ['SFRATTO IMMEDIATO.', 'boss/diavolo0'], ['LE FURIE IN TOURNÉE.', 'nemici/furia0'], ['BIGLIETTI ESAURITI.', 'dante/occhi']],
  malebolge: [['DIECI BOLGE.', 'nemici/scagnozzo0'], ['UN PONTE ROTTO.', 'virgilio/vergogna'], ['«C\'È LA NAVETTA?»', 'dante/fermo1'], ['C\'ERA GERIONE.', 'boss/gerione0'], ['SENZA CINTURE.', 'dante/svenuto']],
  cocito: [['IN FONDO. GHIACCIO.', 'nemici/pinguino0'], ['CALZINI: ZERO.', 'dante/occhi'], ['UN GIGANTE PRUDE.', 'boss/anteo0'], ['IN MEZZO, LUI.', 'boss/lucifero0'], ['E UNA GABBIA.', 'scena/gabbia']],
};
const PIANI9 = [10, 8, 6, 8, 10], VX9 = i => 3 + i * 13, mappaTav = () => { const w = 5 * 13 + 8, R = Array.from({ length: 12 }, () => Array(w).fill('.')); PIANI9.forEach((y, i) => { for (let x = 0; x < 11; x++) R[y][VX9(i) + x] = '='; for (const d of [3, 7]) R[y - 1][VX9(i) + d] = '$'; if (i === 2) R[y - 1][VX9(i) + 5] = 'o'; }); R[9][VX9(0) + 1] = 'S'; return R.map(r => r.join('')); };
export function tavolaDi(i, poi) { const L = LEVELS[i]; return { id: 'tavola', name: 'TAVOLA ' + (i + 1), sub: L.name, hero: L.hero || 'dante', extra: true, tavola: { i, poi }, biome: 'biblioteca', bg: 'sfondi/tavola', music: L.music, plat: 'pass_riga', spike: 'spine1', signs: [], guide: [], map: mappaTav() }; }
export function passaTavola(i, poi) { save.tavole = save.tavole || {}; const k = LEVELS[i].id; if (save.notavole || save.tavole[k]) return poi(); save.tavole[k] = 1; annota('capitolo', i); storeSave(); return new Play(tavolaDi(i, poi)); }
export function stepTavola(gm) {
  const T = gm.def.tavola; if (!T) return; const p = gm.p, R = T.r = T.r || { v: 0, via: 0, t: 0 }; R.t++; if (R.via) return; const k = clamp(Math.floor((p.cx / 16 - 2) / 13), 0, 4); if (p.ground && k > R.v) { R.v = k; sfx('pagina2'); gm.add(100); } if (p.feet > 188 && !p.dead) { p.place((VX9(R.v) + 5) * 16, PIANI9[R.v] * 16); p.vx = p.vy = 0; p.inv = 40; sfx('strappo'); gm.pop(p.cx, p.y - 14, ['FUORI DALLA VIGNETTA!', 'RIENTRA NEI MARGINI!', 'IL DISEGNATORE SOSPIRA'][gm.t % 3], 'r'); }
  if (hit.start || p.cx > (VX9(4) + 10.4) * 16) { R.via = 1; if (R.v >= 4) trofeo('tavola'); clearInput(); sfx('pagina'); gm.sospeso = true; go(() => T.poi ? T.poi() : new app.Plus(), 'pagina'); }
}
export function drawTavola(gm, cx, cy) {
  const T = gm.def.tavola; if (!T) return; const L = LEVELS[T.i], C = TAV9[L.id], R = T.r || { v: 0, t: 0 }; for (let i = 0; i < 5; i++) { const x = VX9(i) * 16 - cx - 4, y = PIANI9[i] * 16 - cy - 88, w = 11 * 16 + 8, h = 92; if (x > W + 10 || x + w < -10) continue; rect(x - 4, y - 4, w + 8, h + 8, '#00000060'); rect(x - 5, y - 6, w + 8, h + 8, 'w'); rect(x - 3, y - 4, w + 4, h + 4, 'k'); g.save(); g.beginPath(); g.rect(x, y, w - 2, h - 2); g.clip(); spr(L.bg, x - (i * 61) % 130, y - 58, i & 1); if (i > R.v) { g.globalAlpha = .55; rect(x, y, w, h, '#f0e0b8'); g.globalAlpha = 1; for (let a = 0; a < w; a += 6) for (let b = (a / 6 & 1) * 3; b < h; b += 6) rect(x + a, y + b, 2, 2, '#a8884c'); } const f = C[i][1].replace(/([01])$/, m => (gm.t >> 4) & 1 && hasFrame(C[i][1].replace(/\d$/, '1')) && hasFrame(C[i][1].replace(/\d$/, '0')) ? String((+m + 1) & 1) : m); if (hasFrame(f)) { const X = x + w - 44, Y = y + h - 3; if (/^(dante|virgilio|bea)\//.test(f)) sprBody(f, X, Y, true); else sprFeet(f, X, Y); } g.restore(); }
}
export function drawTavolaSopra(gm, cx, cy) {
  const T = gm.def.tavola; if (!T) return; const L = LEVELS[T.i], C = TAV9[L.id], R = T.r || { v: 0, t: 0 }; for (let i = 0; i < 5; i++) { const x = VX9(i) * 16 - cx - 4, y = PIANI9[i] * 16 - cy - 88; if (x > W + 10 || x + 190 < 0 || i > R.v) continue; const S = wrap(C[i][0], 20), w = Math.max(...S.map(s => s.length)) * 8 + 8, Y = Math.max(y + 3, 32); rect(x + 3, Y, w, S.length * 10 + 5, 'k'); rect(x + 4, Y + 1, w - 2, S.length * 10 + 3, i & 1 ? 'e' : 'y'); S.forEach((s, j) => text(s, x + 7, Y + 4 + j * 10, 'k')); } const fx = (VX9(4) + 10) * 16 - cx; if (fx < W + 20 && (gm.t >> 4) & 1) { text('GIRA', fx - 36, 118 - cy + 12, 'r', 'w'); text('PAGINA >', fx - 52, 130 - cy + 12, 'r', 'w'); } if (R.t < 260) { const k = tastoW('start'), s = 'SALTA LA TAVOLA'; rect(W - s.length * 8 - k - 12, H - 16, s.length * 8 + k + 10, 14, 'k'); tasto('start', W - s.length * 8 - k - 9, H - 15); text(s, W - s.length * 8 - 7, H - 13, 'l'); }
}
PLUS.push({ id: 'tavola', name: 'LA TAVOLA A FUMETTI', sub: 'DIECI PAGINE DA SALTARE', hero: 'dante', extra: true, serve: s => Object.keys(s.tavole || {}).length > 0, come: 'COMINCIA UN CAPITOLO', scegli() { const n = Math.min(9, save.level), i = (save.stat.tavola | 0) % (n + 1); save.stat.tavola = (save.stat.tavola | 0) + 1; return tavolaDi(i); } });
