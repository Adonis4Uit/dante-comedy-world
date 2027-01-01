// Regia del livello: vento, noia di Virgilio, spoiler, doppiaggio sbagliato, ombre delle torce, ballo finale, recensioni, lezione in palestra.
import { adesso31, striscia31 } from './lezioni31.js';
import { conFilm26 } from './filmati.js';
import { DEMO, g, W, H, PAL, spr, sprFeet, sprBody, rect, text, textC, panel, pad, hit, save, clamp, sign, rnd, hasFrame, frameSize, overlap, scalda } from './core.js';
import { sfx, tempo } from './audio.js';
import { Faccia, ricco } from './quadri.js';
import { ITEM, Item, DECO } from './actors.js';
import { NOMI_NEMICI } from './mostri.js';
import { MAKE } from './actors.js';
import { LEVELS } from './levels.js';
import { SCALATA, Cielo } from './bonus.js';
import { fineTappaVeloce } from './finezze.js';
import { passaCella } from './cella.js';
import { passaViaggio } from './viaggi.js';
import { carte9 } from './risate.js';
import { suonatori } from './amici.js';
import { palco29 } from './palco.js';
import { Play, Card, go, trofeo, startLevel, MapScene, cutGate, cutFall, cutCage, cutSelva, cutPorta, cutBarca, cutBand, cutLimbo, cutLussuria, cutGola, cutIntro, Fine, FineDemo, barando } from './scenes.js';
import { cutAvarizia, cutDite, cutMalebolge, cutCocito, cutStelle, cutSalva } from './basso.js';
import { Giornale, Plus } from './premi.js';
import { storeSave } from './core.js';
import { CartaTappa, fattaTappa, tappa } from './tappe.js';
import { intermezzo23 } from './intermezzi.js';
import { assemblea27 } from './nuove27.js';
import { cronaca23 } from './trovate.js';
import { SPOILER, DOPPIAGGIO, RECENSIONI } from './voci.js';

// Arredi dei livelli nuovi.
Object.assign(DECO, { à: 'scena/libreria', è: 'scena/candelabro', ì: 'scena/poltrona', ò: 'scena/mappamondo', ù: 'scena/pila', á: 'scena/lampionecuore', é: 'scena/tenda', í: 'scena/amantistatua', ó: 'scena/letto', ú: 'scena/insegnavento', â: 'scena/osso', ê: 'scena/piatti', î: 'scena/bidone', ô: 'scena/forchettone', û: 'scena/spaghetti', ä: 'scena/jukebox' });

export const BATTUTE = {
  pietro: [['SAN PIETRO', 'pietro0', 'SIGNORINA! LE USCITE SONO CHIUSE. TUTTE. FINO A MERCOLEDÌ.'], ['BEATRICE', 'bea1', 'E SE SUONO LE CAMPANE? TUTTE INSIEME?'], ['SAN PIETRO', 'pietro0', 'NON OSEREBBE. HO LE ORECCHIE DELICATE!']],
  minosse: [['MINOSSE', 'minosse0', 'AVANTI IL PROSSIMO! LA CODA GIRA, GLI AVVOCATI NO.'], ['DANTE', 'dante3', 'MAESTRO, CONTA I GIRI! OGNI GIRO È UNA FRUSTATA!'], ['VIRGILIO', 'virgilio2', 'E QUANDO TIMBRA, COLPISCILO. FUNZIONA CON TUTTI GLI UFFICI.']],
  amanti: [['LEI', 'amanti0', 'LEGGEVAMO UN GIORNO PER DILETTO…'], ['LUI', 'amanti0', '…E TU HAI PERSO IL SEGNO.'], ['VIRGILIO', 'virgilio2', 'ASPETTA CHE LITIGHINO. DI SOLITO CI VOGLIONO SEI SECONDI.']],
  cerbero: [['CERBERO', 'cerbero0', 'BAU. GRRR. …SLURP?'], ['DANTE', 'dante5', 'TRE BOCCHE! E NEMMENO UN BISCOTTO!'], ['VIRGILIO', 'virgilio0', 'COLPISCI QUANDO LE APRE. SÌ, ANCHE SE FA GLI OCCHI DOLCI.']],
  direttore: [['IL DIRETTORE', 'direttore0', 'SENZA APPUNTAMENTO?! VI TIMBRO DI PERSONA!'], ['DANTE', 'dante3', 'MAESTRO, LA SCRIVANIA VOLA.'], ['VIRGILIO', 'virgilio2', 'È L\'UNICA COSA CHE SI MUOVE, IN QUESTO UFFICIO.']],
  trio: [['DANTE', 'dante5', 'TUTTE E TRE?! MA ERANO IN FILA, L\'ALTRA VOLTA!'], ['VIRGILIO', 'virgilio0', 'HANNO FATTO SQUADRA. CAPITA AI MIGLIORI.']],
};
// Recensione lasciata da chi ti ha battuto.
export function recensione(chi) { const L = RECENSIONI[chi] || RECENSIONI.tutti, q = L[Math.floor(rnd(L.length))], righe = []; let r = ''; for (const w of q[1].split(' ')) { if ((r + ' ' + w).trim().length > 33) { righe.push(r); r = w; } else r = (r + ' ' + w).trim(); } righe.push(r); return { nome: 'RECENSIONE DI ' + (NOMI_NEMICI[chi] || 'ANONIMO'), stelle: q[0], righe: righe.slice(0, 2) }; }

// L'alloro e il cappuccio di Dante scappano via: riprenderli ridà mezzo coraggio e molta dignità.
export class Alloro {
  constructor(x, y, d) { this.x = x - 7; this.y = y - 10; this.w = 14; this.h = 12; this.vx = d * 1.6; this.vy = -3.6; this.t = 0; }
  step(gm) { this.t++; const p = gm.p; this.vy = Math.min(this.vy + .2, 4); const via = sign(this.x + 7 - p.cx) || 1; if (this.t > 30 && this.ground) { this.vx = via * 1.15; this.vy = -2.6; } gm.wd.move(this, this.vx, this.vy); if (this.ground) this.vy = 0; if (this.hitX) this.vx *= -1; if (this.t > 24 && overlap(this, p) && !p.dead && p.who === 'dante') { this.gone = true; p.nudo = false; p.hp = Math.min(p.maxHp, p.hp + 1); sfx('cura'); gm.pop(p.cx, p.y - 12, 'ALLORO RIPRESO!', 'g'); trofeo('alloro'); } if (this.t > 660 || this.y > gm.wd.h * 16) { this.gone = true; if (p.hp > 1) p.nudo = false; } }
  draw(gm, cx, cy) { if (this.t > 540 && (this.t >> 2) & 1) return; const X = this.x - cx, Y = this.y - cy; spr('icone/alloro', X - 1, Y - 2); rect(X + 2, Y + 11, 4, 3, 'r'); rect(X + 8, Y + 11 - ((this.t >> 2) & 1), 4, 3, 'r'); }
}
export function neve(t, cx) { for (let i = 0; i < 46; i++) { const x = ((i * 73 - cx * (.6 + (i % 3) * .3) + Math.sin(t * .02 + i) * 16) % W + W) % W, y = (i * 41 + t * (.5 + (i % 4) * .18)) % 176; rect(x, y, i % 5 ? 1 : 2, i % 5 ? 1 : 2, 'w'); } }

let ultEvento = -1;
// Dopo Lucifero non è finita: ci si arrampica sul suo pelo, si esce e si ridisegna il cielo.
const usciamo = () => new Card(SCALATA, () => new Play(SCALATA, { dopo: () => conFilm26('finale', () => (save.fughe === 31 ? cutSalva : cutStelle)(() => new Cielo(() => new Fine()))) }));
Object.assign(Play.prototype, {
  // ---------- vento della Lussuria ----------
  soffio() {
    const wd = this.wd; if (!this.def.soffia || this.arena) return; const k = this.t % 1240, fine = (a, b) => k > a && k < b ? Math.min(1, (k - a) / 40, (b - k) / 40) : 0; wd.vento = (fine(320, 620) - fine(940, 1240)) * .95; this.avvento = k > 260 && k < 320 ? 1 : k > 880 && k < 940 ? -1 : 0;
    if (k === 262 || k === 882) sfx('vento'); if (wd.vento && !(this.t % 90)) sfx('vento'); if (wd.vento) for (let i = 0; i < 2; i++) if (rnd() < .5) wd.part(wd.cam.x + (wd.vento > 0 ? -6 : W + 6), 20 + rnd(150), wd.vento * (3 + rnd(3)), rnd(.6) - .3, 90, rnd() < .25 ? { ch: '♥', c: 'p' } : { c: i ? 'p' : 'w', s: 3 });
  },
  // ---------- cose che capitano da sole ----------
  vivo() {
    const p = this.p, t = this.t; if (this.sonno > 0) this.sonno--; if (p.orec > 0) p.orec--; if (this.scenaV && --this.scenaV.t < 0) this.scenaV = null; if (p.dead || this.win || !this.control) return;
    // Barra della noia: nelle sfide lunghe Virgilio si stufa.
    if (this.boss && p.partner === 'virgilio' && !p.resta) { this.noia += 1 / 2100; if (this.noia >= 1) { this.noia = 0; this.stufo(); } }
    if (!this.boss && !this.def.stanza && !this.def.palestra && (p.who === 'virgilio' || p.partner === 'virgilio') && t % 3300 === 2400 && !this.fac) { this.fac = new Faccia('virgilio', ...SPOILER[Math.floor(rnd(SPOILER.length))], 1); this.facT = 420; const d = p.who === 'bea' || p.partner === 'bea' ? 'bea' : 'dante'; this.coda = [d === 'dante' ? ['dante', 5, 'LA LA LA! NON SENTO! LA LA LA!', 1] : ['bea', 6, 'NIENTE SPOILER, NONNO.', 1]]; if (d === 'dante') p.orec = 260; trofeo('spoiler'); }
    // Chi va forte senza un graffio trova nemici più svegli.
    if (!save.fissa && this.ritmo === 1 && !this.svenuto && this.kills >= 14 && t - this.dannoT > 3000) { this.ritmo = 1.18; this.pop(p.cx, p.y - 16, 'I NEMICI SI SONO SVEGLIATI', 'r'); sfx('voce3'); } if (this.ritmo > 1 && this.dannoT > t - 5) this.ritmo = 1;
    if (this.boss && this.i > 0 && !this.fanT && this.boss.hp < this.boss.max * .6) { this.fanT = 1; if (rnd() < .45) this.wd.ents.push(MAKE['ψ']({ c: 'ψ', x: this.wd.cam.x + 14, y: 150, temp: true })); }
  },
  stufo() {
    const p = this.p, b = this.boss; let k = Math.floor(rnd(5)); if (k === ultEvento) k = (k + 1) % 5; ultEvento = k; const di = (s, c = 'c') => this.pop(p.cx, p.y - 20, s, c); trofeo('noia');
    if (k === 0) { di('VIRGILIO LANCIA L\'ENEIDE'); sfx('verso'); this.wd.shots.push({ kind: 'eneide', from: 'p', dmg: 3, x: b.x + b.w / 2 - 8, y: -10, w: 16, h: 18, vx: 0, vy: 2, g: .1, life: 120, art: (s, X, Y) => { spr('cattivo0', X - 2, Y); } }); }
    else if (k === 1) { di('VIRGILIO FA MERENDA'); this.scenaV = { f: 'virgilio/picnic', t: 200 }; p.hp = Math.min(p.maxHp, p.hp + 1); sfx('cura'); }
    else if (k === 2) { di('SBADIGLIO CONTAGIOSO'); this.scenaV = { f: 'virgilio/sbadiglia', t: 120 }; this.sonno = 130; sfx('sbadiglio'); }
    else if (k === 3) { di('«ARMA VIRUMQUE CANO…»'); this.scenaV = { f: 'virgilio/balla0', t: 120 }; this.sonno = 80; sfx('classica'); }
    else { di('VIRGILIO VA A PRENDERE UN CAFFÈ', 'l'); this.scenaV = { f: 'virgilio/clessidra', t: 150 }; sfx('bla2'); }
  },
  // ---------- ombre che si allungano quando passa la lanterna ----------
  ombre(cx, cy) {
    const p = this.p, wd = this.wd; if (save.noombre || this.def.biome === 'paradiso' || this.def.penna || this.def.pennarello || (p.who !== 'virgilio' && p.partner !== 'virgilio')) return;
    const q = p.who === 'virgilio' ? { x: p.cx + p.face * 7, y: p.feet - 14 } : p.resta ? { x: p.resta.x, y: p.resta.y - 14 } : p.trail.length ? { x: p.trail[0].x, y: p.trail[0].y - 14 } : null; if (!q) return; const f = Math.sin(this.t * .23) * 2 + Math.sin(this.t * .11) * 2, R = 46 + f, LX = q.x - cx, LY = q.y - cy;
    g.save(); g.fillStyle = '#f8b848'; for (const [r, a] of [[R, .08], [R * .72, .09], [R * .44, .1]]) { g.globalAlpha = a; for (let j = -r; j < r; j += 3) { const w = Math.floor(Math.sqrt(r * r - j * j) / 3) * 3; g.fillRect(Math.round(LX - w), Math.round(LY + j), w * 2, 3); } } g.globalAlpha = .3;
    const L = []; for (const e of wd.ents) { const n = e.deco && e.f ? e.f : e.enemy && e.fr && !e.ghost ? e.fr + (hasFrame(e.fr) ? '' : 0) : null; if (n) L.push([n, e.enemy ? e.x + e.w / 2 : e.x, e.enemy ? e.y + e.h : e.y]); } if (p.who !== 'virgilio' && !p.dead) L.push([p.frame(), p.cx, p.feet]);
    for (const [n, x, y] of L) { const dx = x - q.x, d = Math.abs(dx); if (d > 104 || d < 5 || Math.abs(y - q.y) > 70 || !hasFrame(n)) continue; const [w, h] = frameSize(n), k = 1.2 + d * .006 + f * .02; g.globalAlpha = .34 * (1 - d / 112); g.save(); g.translate(Math.round(x - cx + dx * .42), Math.round(y - cy)); g.transform(k, 0, -dx * .006, k * 1.12, 0, 0); spr(n, -(w >> 1), -h, dx > 0, '#000008'); g.restore(); }
    g.restore();
  },
  // ---------- ballo di gruppo a fine livello ----------
  festa() {
    if (save.festa29 === 'no') return; if (save.festa29 !== 'prima') { palco29(this); return; } // quella di prima: le barre colorate (Opzioni, Gioco, Scene e carattere)
    const { cx, cy } = this.wd.view(), p = this.p, t = this.win - 14, X = p.cx - cx, Y = p.feet - cy + 1, L = [...(this.def.balla || ['comparse/pecora', 'comparse/gufo']).slice(0, 4), ...suonatori()], b = Math.floor(t / 13); if (!p.ground) return;
    for (let i = 0; i < 6; i++) { const w = 26 + ((b + i) % 3) * 4, x = X - 92 + i * 34; rect(x, Y + 1, w, 2, 'ryucpg'[(i + b) % 6]); }
    L.forEach((n, i) => { const lato = i & 1 ? 1 : -1, meta = X + lato * (42 + (i >> 1) * 30), da = lato > 0 ? W + 40 : -40, k = Math.min(1, Math.max(0, (t - i * 6) / 34)), x = da + (meta - da) * k, salta = k >= 1 ? Math.abs(Math.sin((t + i * 4) * .24)) * 9 : (t >> 2) & 1 ? 2 : 0, f = hasFrame(n + ((b + i) & 1)) ? n + ((b + i) & 1) : hasFrame(n) ? n : n + '0'; sprFeet(f, x, Y - salta, k < 1 ? lato < 0 : ((b >> 1) + i) & 1); });
    if (this.ciacco && !this.ciacco.gone) return; if (t % 10 === 0) this.wd.part(p.cx + rnd(180) - 90, p.y - 40, rnd(1) - .5, -.4, 50, { f: 'nota' });
  },
  posaFesta() { const b = Math.floor((this.win - 14) / 13) % 8; return b < 2 ? 'vittoria' : b & 1 ? 'balla0' : 'balla1'; },
  // ---------- quello che finisce sul giornale ----------
  resoconto() { const p = this.p; return { id: this.def.id, nome: this.def.name, who: p.who, punti: this.score, colpi: this.hits, nemici: this.kills, cadute: this.cadute, poteri: this.poteri, svenuti: save.faints - this.t0, multe26: this.multe26 | 0, foto: this.foto, boss: this.def.boss, balla: this.def.balla, record: this.record, sfida: this.sfida, i: this.i, voto: this.voto, bara: barando(), chi: this.ultimo, cr: { ...cronaca23 }, tempo: this.tappa || this.arena ? 0 : this.t, pagine: save.pages[this.def.id] | 0 }; },
  finish() {
    const p = this.p, D = this.base, fine = this.arena || !D.arena, gia = save.level > this.i + 1, i = this.i; if (this.finito) return; this.finito = true; save.ultima = Date.now(); if (D.veloce) { fineTappaVeloce(this); return; }
    if (this.tappa && this.tappa < 3) { const n = this.tappa + 1; fattaTappa(i, this.tappa); trofeo('tappa'); const c = { terz: p.terz, rime: p.rime, maxHp: p.maxHp, partner: p.partner || (D.hero === 'bea' ? null : 'virgilio'), who: p.who, score: this.score, hits: this.hits, ciacco: !!this.ciacco, kills: this.kills, cadute: this.cadute, poteri: this.poteri, foto: this.foto, aiuti: this.aiuti, t0: this.t0, svenuto: 0 }; scalda([tappa(i, n).bg]); const poi27 = () => new CartaTappa(i, n, () => new Play(i, { tappa: n, carry: c })); go(() => assemblea27(poi27) || intermezzo23(poi27)); return; }
    if (D.palestra) { save.visti.palestra = 1; trofeo('ginnasta'); storeSave(); go(() => conFilm26('fuga', () => cutIntro(() => startLevel(0)))); return; }
    if (i === 0 && fine) trofeo('evasa'); if (!this.hits && fine) trofeo('illeso'); if (i >= 0 && fine) { save.level = Math.max(save.level, i + 1); fattaTappa(i, 3); } if (i < 0 && fine) { save.plus = save.plus || {}; save.plus[D.id] = 1; trofeo('plus'); } storeSave();
    if (!fine) { const c = { terz: p.terz, rime: p.rime, maxHp: p.maxHp, partner: p.partner || (D.hero === 'bea' ? null : 'virgilio'), who: p.who, score: this.score, hits: this.hits, ciacco: !!this.ciacco, kills: this.kills, cadute: this.cadute, poteri: this.poteri, foto: this.foto, aiuti: this.aiuti, t0: this.t0, svenuto: 0 }; go(() => new Play(i < 0 ? D : i, { arena: true, carry: c, sfida: this.sfida, dopo: this.dopo9 })); return; }
    if (i < 0 && this.dopo9) { go(this.dopo9); return; }
    const poi = i < 0 ? () => new Plus() : gia || this.def.alt && i > 0 || this.sfida ? () => new MapScene() : DEMO && i === 1 ? () => new FineDemo() : [() => cutGate(() => cutFall(() => cutCage(() => cutSelva(() => startLevel(1))))), () => cutPorta(() => startLevel(2)), () => cutBarca(() => cutBand(() => cutLimbo(() => startLevel(3)))), () => cutLussuria(() => startLevel(4)), () => cutGola(() => startLevel(5)), () => cutAvarizia(() => startLevel(6)), () => cutDite(() => startLevel(7)), () => cutMalebolge(() => startLevel(8)), () => cutCocito(() => startLevel(9)), () => save.interi ? conFilm26('finale', () => cutStelle(() => new Fine())) : usciamo()][i], r = this.resoconto(), dopo = i >= 0 && !gia && !this.sfida && !(this.def.alt && i > 0) && !DEMO ? () => passaCella(i, () => passaViaggio(i, poi)) : poi; go(carte9(this, r, () => new Giornale(r, dopo)), 'pagina');
  },
  // ---------- palestra ----------
  lezione() {
    const p = this.p, L = LEZIONI, k = this.lez = this.lez || { i: 0, x: p.cx, n: 0, t: 0, cambi: save.stat.cambi | 0, libri: save.stat.libri | 0 }; if (k.ok > 0) { if (--k.ok === 0) { k.i++; k.n = 0; k.x = p.cx; k.cambi = save.stat.cambi | 0; k.libri = save.stat.libri | 0; } return; } const q = L[k.i]; if (!q) return; if (q[1](this, p, k)) { k.ok = 50; sfx('terzina'); this.pop(p.cx, p.y - 12, ['BRAVO!', 'PERFETTO!', 'COSÌ!', 'OTTIMO!'][k.i & 3], 'y'); }
  },
  drawLezione() { if (save.lezioni31 !== 'prima') { const q31 = adesso31(this, LEZIONI); if (q31) striscia31(this, q31); return; } const k = this.lez, q = k && LEZIONI[k.i]; if (!q) return; const h = ricco(q[0], 0, 0, 276, 'w', true) + 24; panel(8, 26, W - 16, h, 'y', 'n'); ricco(q[0], 22, 34, 276, k.ok ? 'g' : 'w'); for (let i = 0; i < LEZIONI.length; i++) rect(W / 2 - LEZIONI.length * 5 + i * 10, 26 + h - 9, 6, 4, i < k.i || (i === k.i && k.ok) ? 'g' : i === k.i ? 'y' : 'd'); },
});
export const lezioneDi31 = gm => adesso31(gm, LEZIONI);
const LEZIONI = [
  ['BENVENUTO IN PALESTRA. {sx} {dx} CAMMINI. FAI DUE PASSI.', (gm, p, k) => Math.abs(p.cx - k.x) > 50],
  ['{salto} SALTI. TIENI PREMUTO E SALTI PIÙ IN ALTO. SUPERA I GRADINI.', (gm, p) => p.cx > 47 * 16],
  ['{giu} TI ABBASSI. TIENI {giu} E CAMMINA: STRISCI SOTTO IL MURO.', (gm, p) => p.cx > 75 * 16],
  ['UN LIBRO VOLANTE! DAGLI UNA TESTATA DA SOTTO: SALTA.', (gm, p, k) => (save.stat.libri | 0) > k.libri],
  ['{b} ATTACCHI. QUEL TRONCO TI GUARDA MALE.', gm => gm.kills > 0 || !gm.wd.spawns.some(s => s.c === 't' && !s.dead)],
  ['ORA TIENI PREMUTO {b} FINCHÉ BRILLI, POI LASCIA: COLPO CARICATO, FA IL TRIPLO!', (gm, p, k) => (save.stat.caricati | 0) > (k.caricati === undefined ? (k.caricati = save.stat.caricati | 0) : k.caricati)],
  ['TRE RIME FANNO UNA TERZINA. PRENDILE E PREMI {d} DAVANTI AL MURO CREPATO.', gm => gm.poteri > 0],
  ['{c} CAMBI: GUIDA VIRGILIO, DANTE SEGUE. PROVA.', (gm, p, k) => (save.stat.cambi | 0) > k.cambi],
  ['{borsa} APRE LA BORSA VELOCE: IL GIOCO ASPETTA, TU SCEGLI ARMI E OGGETTI. APRILA E RICHIUDILA.', gm => gm.borsaVista && !gm.rapida],
  ['TUTTO QUI. ESCI DALLA PORTA: L\'INFERNO TI ASPETTA.', () => false],
];
