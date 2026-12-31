// Amici, comparse che contano e meccaniche dei livelli: Ciacco, Matelda, Brunetto, Farinata, il fan, il gatto, dischi, campane, budini, nuvole a cuore, cesti, pedane, libri in cui entrare.
import { cosaS } from './supera.js';
import { g, W, H, PAL, spr, sprFeet, sprBody, rect, text, panel, wrap, pad, hit, save, storeSave, clamp, sign, rnd, overlap, frameSize, hasFrame } from './core.js';
import { Seguace } from './seguito.js';
import { sfx, tono } from './audio.js';
import { MAKE, ITEM, Item, PRESI } from './actors.js';
import { tasto, volto } from './quadri.js';

export const vicino = (gm, e, dx = 22, dy = 34) => Math.abs(gm.p.cx - e.x) < dx && Math.abs(gm.p.feet - e.y) < dy && !gm.p.dead;
export const nPezzi = () => { let n = 0; for (let v = save.pezzi | 0; v; v >>= 1) n += v & 1; return n; };
export const butta = (gm, c, x, y, vx, vy) => gm.wd.ents.push(new Item({ c, x, y, temp: true }, ITEM[c], [vx, vy]));
// Tastino «su» sopra a chi ha qualcosa da dire.
export const invito = (e, X, Y) => { if ((e.t >> 4) % 4) tasto('su', X - 6, Y); };

// ---------- domande a scelta: una faccia, una frase, due o tre risposte ----------
export class Domanda {
  constructor(o) { Object.assign(this, o); this.i = 0; this.t = 0; this.l = wrap(this.q, 31); this.r = this.opz.map(s => wrap(s, 32)); this.hh = Math.max(50, 24 + this.l.length * 10) + this.r.reduce((a, b) => a + b.length * 10 + 3, 0) + 8; }
  tap(x, y) { let Y = 22 + Math.max(46, 20 + this.l.length * 10); for (let k = 0; k < this.r.length; k++) { const h = this.r[k].length * 10 + 3; if (y >= Y - 2 && y < Y + h - 2) { this.i = k; return this.t > 20; } Y += h; } return false; }
  step() { this.t++; if (hit.down) { this.i = (this.i + 1) % this.r.length; sfx('menu'); } if (hit.up) { this.i = (this.i + this.r.length - 1) % this.r.length; sfx('menu'); } if (this.t > 20 && (hit.a || hit.start)) { sfx('ok'); this.fine(this.i); } }
  draw() {
    panel(6, 20, W - 12, this.hh, 'y', 'n'); panel(10, 25, 40, 40, 'l'); g.save(); g.beginPath(); g.rect(12, 27, 36, 36); g.clip(); volto(this.f, 14, 29); g.restore(); text(this.chi, 56, 25, 'y'); let k = this.t * .9; this.l.forEach((s, i) => { text(s.slice(0, Math.max(0, k | 0)), 56, 37 + i * 10, 'w'); k -= s.length; });
    let Y = 22 + Math.max(46, 20 + this.l.length * 10); this.r.forEach((r, i) => { r.forEach((s, j) => text(s, 30, Y + j * 10, i === this.i ? 'y' : 'l')); if (i === this.i) spr('cursore', 16, Y); Y += r.length * 10 + 3; });
  }
}

// ---------- Ciacco: ti segue, vende panini e più mangia più aiuta ----------
class Ciacco {
  constructor(s) { this.s = s; this.amico = true; this.x = s.x; this.y = s.y; this.w = 16; this.h = 26; this.x -= 8; this.y -= 26; this.vx = this.vy = 0; this.t = 0; this.k = 200; this.face = -1; this.bravo = 0; this.cura = 0; this.segue = !!s.segue; }
  get lv() { const n = save.stat.panini || 0; return n >= 12 ? 3 : n >= 5 ? 2 : n ? 1 : 0; }
  dice(gm, s) { gm.fumo2 = { e: this, s, n: 1, t: 150 }; }
  step(gm) {
    const p = gm.p, wd = gm.wd, X = this.x + 8, d = p.cx - X, vic = Math.abs(d) < 26 && Math.abs(p.feet - this.y - 26) < 30 && !p.dead; this.t++; if (this.cura > 0) this.cura--;
    this.pronto = vic && (!this.segue || (save.florins >= 5 && !p.ride && p.hp < p.maxHp)); if (vic && !this.ciao) { this.ciao = 1; this.dice(gm, this.segue ? 'ALTRO PANINO? OFFRI TU.' : 'IO SONO CIACCO. PANINO? 5 FIORINI.'); sfx('voce3'); }
    if (vic && hit.up && p.ground && !p.ride && (!this.segue || p.hp < p.maxHp || save.florins >= 5)) {
      if (save.florins < 5) { this.dice(gm, 'SENZA SOLDI NON SI MANGIA. LEGGE DEL GIRONE.'); sfx('no'); }
      else { save.florins -= 5; gm.stat('panini'); p.hp = Math.min(p.maxHp, p.hp + 1); sfx('cura'); gm.pop(p.cx, p.y - 10, '+ PANINO', 'y'); gm.trofeo('panino'); const n = save.stat.panini; this.dice(gm, !this.segue ? 'METÀ A TE, METÀ A ME. ORA SIAMO SOCI.' : n === 5 ? 'BURP. ORA TIRO ANCHE LE POLPETTE GROSSE.' : n === 12 ? 'SEI IL MIO MIGLIORE CLIENTE. TI PARO IO.' : 'GNAM. NE VALE LA PENA. L\'ETERNA.'); this.segue = true; this.s.temp = true; gm.ciacco = this; }
    }
    if (!this.segue) { this.face = sign(d) || -1; return; } gm.ciacco = this;
    // Segue ciondolando sulle orme di chi guida, dietro al compagno. Non resta mai indietro e non compare dal nulla.
    if (!this.scia) { this.scia = new Seguace(p.orme, 38); this.scia.giro = p.orme.giro; this.scia.k = p.orme.fine; this.da = { x: X, y: this.y + 26, t: 0 }; }
    this.scia.passo(p, wd); const u = this.scia.q; if (u) { let x = u.x, y = u.y; if (this.da) { const v = Math.min(1, ++this.da.t / 26); x = this.da.x + (x - this.da.x) * v; y = this.da.y + (y - this.da.y) * v; if (v === 1) this.da = null; } const mosso = Math.hypot(x - X, y - this.y - 26); if (mosso > 70) wd.part(x, y - 14, 0, 0, 20, { f: 'fumo' }); this.vx = mosso > 70 ? 0 : x - X; this.x = x - 8; this.y = y - 26; this.basso = u.low || p.low && Math.abs(this.vx) < .2; this.aria = !u.g; this.face = Math.abs(this.vx) > .2 ? sign(this.vx) : sign(d) || 1; }
    if (this.k > 0) this.k--; else { let b = null, bd = 120; for (const e of wd.ents) if (e.enemy && !e.gone && !e.ghost) { const z = Math.abs(e.x + e.w / 2 - X); if (z < bd && Math.abs(e.y - this.y) < 70) { bd = z; b = e; } } if (b || (gm.boss && gm.boss.vuln)) { b = b || gm.boss; const dx = b.x + b.w / 2 - X, T = Math.max(18, Math.abs(dx) / 3); this.k = 330 - this.lv * 70; this.tira = 24; this.face = sign(dx); sfx('ghianda'); wd.shots.push({ kind: 'polpetta', x: X - 4, y: this.y, w: 9, h: 9, vx: dx / T, vy: (b.y + b.h / 2 - this.y) / T - .11 * T / 2, g: .11, life: 90, dmg: this.lv > 1 ? 2 : 1, from: 'p', art: (s, x, y, t) => { rect(x + 1, y, 7, 9, 'k'); rect(x, y + 1, 9, 7, 'k'); rect(x + 1, y + 1, 7, 7, 'b'); rect(x + 2, y + 1, 4, 3, 'B'); rect(x + 2 + ((t >> 2) & 3), y + 5, 2, 2, 'r'); } }); } else this.k = 30; }
    if (this.tira > 0) this.tira--; if (this.lv > 1 && p.hp === 1 && !this.cura && !p.dead) { this.cura = 1500; butta(gm, '+', X, this.y + 10, sign(d) * 1.2, -3.4); this.dice(gm, 'TIENI. ERA LA MIA MERENDA.'); }
    if (this.para > 0) this.para--;
  }
  // Al terzo livello di pancia para un colpo ogni tanto.
  scudo(gm, p) { if (this.lv < 3 || this.para > 0 || !this.segue || Math.abs(p.cx - this.x - 8) > 60) return false; this.para = 1500; p.inv = 60; sfx('gomma'); gm.pop(this.x + 8, this.y - 8, 'PANZATA!', 'y'); gm.wd.burst(p.cx, p.cy, 6); return true; }
  draw(gm, cx, cy) { const X = this.x + 8 - cx, Y = this.y + 26 - cy + 1 - (this.segue && Math.abs(this.vx) > .3 && (this.t >> 3) & 1 ? 2 : 0); const f = 'nemici/ciacco' + (this.tira > 0 || this.aria || (!this.segue && (this.t >> 5) & 1) ? 1 : 0); if (this.basso) { g.save(); g.translate(Math.round(X), Math.round(Y)); g.scale(1.18, .7); sprFeet(f, 0, 0, this.face > 0); g.restore(); } else sprFeet(f, X, Y, this.face > 0); if (this.pronto && !gm.guida) invito(this, X, Y - 42); }
}
MAKE['κ'] = s => new Ciacco(s);
export const portaCiacco = (gm, x, y) => { const c = new Ciacco({ c: 'κ', x, y, temp: true, segue: true }); c.ciao = 1; gm.wd.ents.push(c); gm.ciacco = c; };

// ---------- personaggi fermi che parlano una volta ----------
export class Tipo {
  constructor(s, o) { this.s = s; this.x = s.x; this.y = s.y; this.w = this.h = 1; this.t = Math.floor(rnd(80)); Object.assign(this, o); }
  step(gm) { this.t++; const v = vicino(gm, this, this.raggio || 24); this.pronto = v && !this.fatto(gm); if (this.sempre) this.sempre(gm, v); if (this.pronto && (this.subito || hit.up) && gm.control && gm.p.ground && !gm.talk) this.usa(gm); }
  fatto() { return !!this.s.fatto; }
  draw(gm, cx, cy) { const X = this.x - cx, Y = this.y - cy + 1; if (X < -60 || X > W + 60 || this.nasc) return; const f9 = this.fr(gm), gir = this.guarda !== false && gm.p.cx > this.x; bordoOro(gm, this, f9, X, Y, gir); sprFeet(f9, X, Y, gir); if (this.pronto && !this.subito && !gm.guida) invito(this, X, Y - (this.alto || 46)); }
}
// Matelda: la giardiniera del Paradiso passa a Beatrice i pezzi di ricambio della chitarra.
const PEZZI = [['UNA CORDA NUOVA', 'L\'HO NASCOSTA FRA LE ROSE. NON DIRE NIENTE A PIETRO.'], ['UN PICK-UP', 'CRESCEVA NELL\'ORTO. GIURO. ACCANTO AI POMODORI.'], ['UNA LEVA PER IL VIBRATO', 'L\'HO SCAMBIATA CON UN CHERUBINO PER TRE ZUCCHINE.']];
MAKE['μ'] = s => new Tipo(s, { fr() { return 'comparse/matelda' + ((this.s.fatto && (this.t >> 4) & 1) ? 1 : 0); }, sempre() { if (this.t % 90 === 0) this.g = 1; }, usa(gm) {
  const k = Math.min(2, (this.s.num || 1) - 1 + (gm.def.pezzo || 0)), gia = (save.pezzi | 0) >> k & 1; this.s.fatto = true; gm.say([['MATELDA', 'matelda0', gia ? 'ANCORA TU! ALLORA PRENDI UN FIORE. E QUALCHE RIMA.' : 'PSST! BEATRICE! HO ' + PEZZI[k][0] + ' PER LA TUA CHITARRA.'], ...(gia ? [] : [['MATELDA', 'matelda0', PEZZI[k][1]], ['BEATRICE', 'bea1', 'MATELDA, SEI L\'UNICA PERSONA NORMALE QUASSÙ.']])], () => { save.pezzi = (save.pezzi | 0) | (1 << k); storeSave(); gm.p.terz = Math.min(3, gm.p.terz + 1); sfx('trofeo'); gm.pop(gm.p.cx, gm.p.y - 10, gia ? 'UNA TERZINA IN REGALO' : PEZZI[k][0] + '!', 'p'); gm.trofeo('liutaia'); });
} });
// Brunetto Latini: sbuca dal nulla e interroga. [domanda, risposta giusta, sbagliata, sbagliata, commento]
export const QUIZ = [
  ['QUANTI CANTI HA LA COMMEDIA?', 'CENTO', 'TRENTATRÉ', 'DIPENDE DALL\'EDITORE'], ['DI CHE COLORE È LA SELVA?', 'OSCURA', 'VERDE BOTTIGLIA', 'BEIGE'], ['CHI GUIDA DANTE ALL\'INFERNO?', 'VIRGILIO', 'IL NAVIGATORE', 'SUO CUGINO GEMMO'],
  ['QUANTI VERSI HA UNA TERZINA?', 'TRE', 'QUATTRO, PER SICUREZZA', 'DIPENDE DALLA MARCA'], ['CHE FIERA SPAVENTA DANTE PER PRIMA?', 'LA LONZA', 'LA FIERA DEL MOBILE', 'IL TACCHINO'], ['DOVE NACQUE DANTE?', 'A FIRENZE', 'A BORDO DI UNA GONDOLA', 'IN COPERTINA'],
  ['CHI TRAGHETTA LE ANIME?', 'CARONTE', 'UN BATTELLO TURISTICO', 'NESSUNO, C\'È SCIOPERO'], ['COM\'È SCRITTO IL GIUSTO MOTTO DELLA PORTA?', 'LASCIATE OGNE SPERANZA', 'SPINGERE, NON TIRARE', 'TORNO FRA CINQUE MINUTI'], ['QUANTI CERCHI HA L\'INFERNO?', 'NOVE', 'SETTE PIÙ IL GARAGE', 'TROPPI'],
  ['CHI STA IN FONDO ALL\'INFERNO?', 'LUCIFERO', 'IL MINISTERO', 'LO STAGISTA'], ['CON COSA FINISCONO LE TRE CANTICHE?', 'CON LA PAROLA «STELLE»', 'CON I RINGRAZIAMENTI', 'CON UN CLIFFHANGER'], ['CHE COSA ASCOLTA MINOSSE?', 'I PECCATI DELLE ANIME', 'LA RADIO', 'SOLO CHI HA IL NUMERO'],
];
// Le domande escono tutte, in ordine sparso, prima di ricominciare.
export function nuovaDomanda() { save.quizFatti = save.quizFatti || []; let L = QUIZ.map((_, i) => i).filter(i => !save.quizFatti.includes(i)); if (!L.length) { save.quizFatti = []; L = QUIZ.map((_, i) => i); } const i = L[Math.floor(rnd(L.length))]; save.quizFatti.push(i); return QUIZ[i]; }
MAKE['β'] = s => new Tipo(s, { subito: true, raggio: 40, nasc: !s.fatto, fr() { return 'comparse/brunetto' + (this.t < 60 ? 1 : 0); }, usa(gm) {
  this.s.fatto = true; this.nasc = false; this.t = 0; gm.p.vx = 0; gm.wd.burst(this.x, this.y - 16, 8); gm.wd.part(this.x, this.y - 14, 0, 0, 20, { f: 'fumo' }); sfx('campana'); const n = (save.stat.quiz = (save.stat.quiz || 0) + 1) - 1, q = nuovaDomanda(), g = Math.floor(rnd(3)), o = [q[2], q[3]]; o.splice(g, 0, q[1]);
  gm.chiedi(new Domanda({ chi: 'BRUNETTO LATINI', f: 'ritratti/brunetto0', q: 'ALIGHIERI! INTERROGATO! ' + q[0], opz: o, fine: k => { gm.chiedi(null); if (k === g) { sfx('trofeo'); gm.trofeo('secchione'); gm.say([['BRUNETTO LATINI', 'brunetto0', 'ESATTO. SETTE PIÙ. IL PIÙ È PER LA FACCIA TOSTA.']], () => { for (let i = 0; i < 6; i++) butta(gm, i === 2 ? 'o' : '$', this.x, this.y - 20, (i - 2.5) * .5, -3 - (i & 1)); this.via(gm); }); } else { sfx('no'); gm.say([['BRUNETTO LATINI', 'brunetto0', 'ASINO! LA RISPOSTA ERA: ' + q[1] + '. TORNI A SETTEMBRE!'], [gm.p.who === 'bea' ? 'BEATRICE' : 'DANTE', gm.p.who === 'bea' ? 'bea3' : 'dante5', 'MA SIAMO MORTI! CIOÈ, LUI È MORTO!']], () => { gm.p.bollo = 60; gm.p.bolloF = 'foto'; this.via(gm); }); } } }));
}, via() { this.viaT = 1; }, sempre(gm) { if (this.viaT && ++this.viaT === 90) { gm.wd.part(this.x, this.y - 14, 0, 0, 20, { f: 'fumo' }); sfx('svanisce'); this.nasc = true; } } });
// Farinata: dà indizi solo se gli parli male dei Ghibellini.
MAKE['φ'] = s => new Tipo(s, { alto: 44, guarda: false, fr() { return 'nemici/farinata' + (this.s.fatto ? 0 : (this.t >> 5) & 1); }, usa(gm) {
  gm.chiedi(new Domanda({ chi: 'FARINATA', f: 'ritratti/farinata0', q: 'CHI OSA BUSSARE ALLA MIA TOMBA? E COSA PENSI DEI GHIBELLINI?', opz: ['GENTE SPLENDIDA. ELEGANTE.', 'PUZZANO. E CANTANO MALE.', 'CHI SONO I GHIBELLINI?'], fine: k => { gm.chiedi(null); if (k === 1) { this.s.fatto = true; sfx('trofeo'); gm.trofeo('pettegolo'); gm.say([['FARINATA', 'farinata0', 'COME OSI?! …PERÒ È VERO. CANTANO MALISSIMO.'], ['FARINATA', 'farinata0', gm.def.indizio || 'GUARDA IN ALTO, DOVE NON GUARDA NESSUNO.']]); } else { sfx('no'); gm.say([['FARINATA', 'farinata0', k ? 'IGNORANTE! TORNA QUANDO HAI STUDIATO.' : 'RUFFIANO. COSÌ NON TI DICO PROPRIO NIENTE.']]); } } }));
} });
// Il fan: maglietta «Commedia Tour 1300», chiede l'autografo quando non è il momento.
class Fan {
  constructor(s) { this.s = s; this.x = s.x - 7; this.y = s.y - 28; this.w = 14; this.h = 28; this.vx = this.vy = 0; this.t = 0; this.st = s.fatto ? 9 : 0; this.face = -1; }
  step(gm) {
    const p = gm.p, d = p.cx - this.x - 7; this.t++; if (this.st === 9) return; this.vy = Math.min(this.vy + .28, 4);
    if (!this.st) { if (Math.abs(d) < 130 && gm.control && !p.dead) { this.st = 1; sfx('telefono'); gm.pop(this.x + 7, this.y - 6, 'OH! È LUI!!', 'y'); } this.vx = 0; }
    else if (this.st === 1) { this.face = sign(d) || 1; this.vx = this.face * 1.7; if (this.ground && this.hitX) this.vy = -4.6; if (Math.abs(d) < 14 && Math.abs(p.feet - this.y - 28) < 20 && !p.bollo && !p.angel) { this.st = 2; this.vx = 0; p.bollo = 80; p.bolloF = 'autografo'; sfx('bla'); gm.pop(p.cx, p.y - 14, 'UN AUTOGRAFO! QUI!', 'y'); gm.comment('fan', 1); } if (this.t > 1500) this.st = 3; }
    else if (this.st === 2) { this.vx = 0; if (!p.bollo) { this.st = 3; this.t = 0; this.s.fatto = true; sfx('trofeo'); gm.trofeo('autografo'); gm.pop(this.x + 7, this.y - 6, 'NON MI LAVO PIÙ!', 'p'); for (let i = 0; i < 4; i++) butta(gm, '$', this.x + 7, this.y, (i - 1.5) * .7, -3.4); } }
    else { this.face = -p.face; this.vx = this.face * 1.6; if (this.ground && this.t % 26 === 0) this.vy = -3.2; if (this.t > 260) { this.gone = true; this.s.dead = true; } }
    gm.wd.move(this, this.vx, this.vy); if (this.ground) this.vy = 0;
  }
  draw(gm, cx, cy) { if (this.st === 9) return; sprFeet('comparse/fan' + (this.st === 3 || (this.st === 1 && (this.t >> 3) & 1) ? 1 : 0), this.x + 7 - cx, this.y + 28 - cy + 1, this.face > 0); if (this.st === 1 && (this.t >> 3) & 1) text('♥', this.x + 3 - cx, this.y - 10 - cy, 'p', 'k'); }
}
MAKE['ψ'] = s => new Fan(s);
// Il gatto della panchina: uno per livello, sempre addormentato in un posto assurdo.
class Gatto {
  constructor(s) { this.s = s; this.x = s.x; this.y = s.y; this.w = this.h = 1; this.t = Math.floor(rnd(90)); this.sv = 0; }
  step(gm) { this.t++; if (this.sv > 0) this.sv--; if (vicino(gm, this, 16, 24) && !this.sv && !this.gia) { this.gia = 1; this.sv = 170; sfx('miao'); const id = gm.def.id, nuovo = !save.gatti[id]; if (nuovo) { save.gatti[id] = 1; gm.add(300); storeSave(); } const n = Object.keys(save.gatti).length; gm.pop(this.x, this.y - 26, nuovo ? 'GATTO ' + n + '!' : 'MIAO. ANCORA TU.', 'o'); if (nuovo) gm.comment('gatto', 1); if (n >= 6) gm.trofeo('gattaro'); } if (!vicino(gm, this, 40, 60)) this.gia = 0; }
  draw(gm, cx, cy) { const X = this.x - cx, Y = this.y - cy + 1; if (this.sv > 0) { sprFeet('comparse/gatto1', X, Y, gm.p.cx > this.x); return; } sprFeet('comparse/gatto0', X, Y + ((this.t >> 5) & 1 ? 0 : 0)); const k = this.t % 120; if (k < 80) text('Z', X + 8 + k * .12, Y - 16 - k * .2, k < 40 ? 'w' : 'c', 'k'); }
}
MAKE['γ'] = s => new Gatto(s);

// ---------- dischi per il juke-box ----------
ITEM['ζ'] = 'icone/disco';
PRESI['ζ'] = gm => { const id = gm.def.id; if (!save.dischi[id]) { save.dischi[id] = 1; storeSave(); gm.add(400); gm.pop(gm.p.cx, gm.p.y - 10, 'DISCO PER IL JUKE-BOX!', 'c'); gm.trofeo('dj'); } else gm.pop(gm.p.cx, gm.p.y - 10, 'DOPPIONE', 'l'); sfx('disco'); };
// ---------- campana: accende e spegne le passerelle colorate ----------
class Campana {
  constructor(s) { this.s = s; this.x = s.x; this.y = s.y; this.w = this.h = 1; this.t = 99; this.luce = 0; this.lucchetto = 0; this.k = '&'; }
  get zona() { return { x: this.x - 15, y: this.y - 36, w: 30, h: 34 }; }
  step(gm) { this.t++; if (this.luce > 0) this.luce--; const p = gm.p; if (p.vy < -1 && overlap(this.zona, { x: p.x, y: p.y, w: p.w, h: 8 })) this.colpo(gm); }
  // Lo stesso colpo conta una volta sola: l'aureola che torna indietro non la risuona.
  colpo(gm, s) { if (s) { if (s.camp === this) return; s.camp = this; } if (this.t < 16) return; this.t = 0; if (this.lucchetto > 0) { this.lucchetto--; sfx('no'); gm.pop(this.x, this.y - 40, this.lucchetto ? 'LUCCHETTO!' : 'APERTO!', 'l'); return; } sfx('campana'); gm.stat('campane'); for (let i = 0; i < 3; i++) gm.wd.part(this.x + rnd(16) - 8, this.y - 26, rnd(2) - 1, -.8, 30, { f: 'nota' }); if (gm.boss && gm.boss.suona) gm.boss.suona(this); else { gm.wd.suona(); gm.wd.shake = 5; } }
  draw(gm, cx, cy) { const X = this.x - cx, Y = this.y - cy + 1, o = this.t < 26 ? Math.round(Math.sin(this.t * .7) * 2) : 0; if (this.luce > 0) for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + gm.t * .04; rect(X + Math.cos(a) * 21, Y - 20 + Math.sin(a) * 21, 2, 2, this.luce < 150 && (gm.t >> 2) & 1 ? 'k' : 'y'); } sprFeet('scena/campanone', X + o, Y); if (this.lucchetto) { rect(X - 7, Y - 24, 14, 12, 'k'); rect(X - 6, Y - 23, 12, 10, 'l'); rect(X - 4, Y - 29, 2, 6, 'l'); rect(X + 2, Y - 29, 2, 6, 'l'); rect(X - 4, Y - 30, 8, 2, 'l'); rect(X - 1, Y - 20, 2, 4, 'k'); } }
}
MAKE['&'] = s => new Campana(s);
// ---------- budino: ci si rimbalza sopra, sempre più in alto se tieni premuto il salto ----------
class Budino {
  constructor(s) { this.s = s; this.x = s.x; this.y = s.y; this.w = this.h = 1; this.t = 99; this.k = 'ñ'; }
  step(gm) { this.t++; const p = gm.p; if (p.vy > .4 && !p.dead && Math.abs(p.cx - this.x) < 15 && p.feet > this.y - 17 && p.feet < this.y + 2) { p.y = this.y - 17 - p.h; p.vy = pad.a ? -7.1 : -5.6; p.bounced = true; p.jumps = 0; p.ground = false; p.buf = 0; this.t = 0; sfx('gomma'); if (p.low && p.canStand()) p.setLow(false); gm.stat('rimbalzi'); for (let i = 0; i < 4; i++) gm.wd.part(this.x + rnd(16) - 8, this.y - 12, rnd(2) - 1, -1 - rnd(1), 24, { c: i & 1 ? 'v' : 'e', g: .1 }); } }
  draw(gm, cx, cy) { sprFeet('nemici/budino' + (this.t < 14 ? 1 : (gm.wd.t >> 5) & 1 ? 0 : 0), this.x - cx, this.y - cy + 1); }
}
MAKE['ñ'] = s => new Budino(s);
// ---------- nuvola a cuore: la cavalchi e la guidi con su e giù ----------
class NuvolaCuore {
  constructor(s) { this.nuvolaCuore = true; this.plat = true; this.s = s; this.w = 32; this.h = 8; this.x0 = this.x = s.x - 16; this.y0 = this.y = s.y - 16; this.dx = this.dy = 0; this.t = 0; this.st = 0; }
  onRide() { if (!this.st) { this.st = 1; this.via = 50; this.fermata = 0; sfx('plana'); } this.sopra = 3; }
  step(gm) {
    this.t++; const ox = this.x, oy = this.y, p = gm.p, wd = gm.wd; if (this.sopra > 0) this.sopra--;
    if (this.st === 1 && this.via > 0) { this.via--; this.y = this.y0 + (this.via >> 2 & 1); if (!this.sopra && this.via < 30) { this.st = 0; } } else if (this.st === 1) { const v = wd.vento, passo = 1.25 + (v > 0 ? .4 : v < 0 ? -.3 : 0), muro = (X, Y) => wd.isSolid(Math.floor((X + this.w) / 16), Math.floor((Y + 4) / 16)) || wd.isSolid(Math.floor((X + 16) / 16), Math.floor((Y + 14) / 16)) || (this.sopra && [2, 14, p.h - 3].some(z => wd.isSolid(Math.floor((p.x + p.w + 1 + X - this.x) / 16), Math.floor((p.y + z + Y - this.y) / 16)) || wd.isSolid(Math.floor((p.x + X - this.x) / 16), Math.floor((p.y + z + Y - this.y) / 16)))); if (!muro(this.x + passo, this.y)) { this.x += passo; this.fermata = 0; } if (this.sopra) p.vx *= .8; if (this.sopra) { if (pad.up) { if (!muro(this.x, this.y - 1.3)) this.y -= 1.3; } else if (pad.down && !muro(this.x, this.y + 1.3)) this.y += 1.3; } this.y = clamp(this.y, 34, wd.h * 16 - 34); if (!this.sopra) { if (++this.solo > 100) this.st = 2; } else this.solo = 0; if (this.t % 12 === 0) wd.part(this.x + 4, this.y + 12, -.6, .3, 26, { ch: '♥', c: 'p' }); }
    else if (this.st === 2) { this.gone = true; wd.part(this.x + 16, this.y + 8, 0, 0, 16, { f: 'fumo' }); sfx('svanisce'); this.st = 3; this.t = 0; }
    else if (this.st === 3) { if (this.t > 70) { this.st = 0; this.gone = false; this.x = this.x0; this.y = this.y0; wd.part(this.x + 16, this.y + 8, 0, 0, 16, { f: 'fumo' }); } this.dx = this.dy = 0; return; }
    else this.y = this.y0 + Math.round(Math.sin(this.t * .05) * 2); this.dx = this.x - ox; this.dy = this.y - oy;
  }
  draw(gm, cx, cy) { if (this.gone) return; const X = this.x - cx, Y = this.y - cy; spr('scena/nuvolacuore', X - 4, Y - 4); if (this.st === 1 && this.sopra) { const k = (this.t >> 3) & 1; if (this.via > 0) text(String(Math.ceil(this.via / 17)), X + 12, Y - 50, 'w', 'k'); else { tasto('su', X + 38, Y - 26 - k); tasto('giu', X + 38, Y - 10 + k); } } else if (!this.st && Math.abs(gm.p.cx - this.x - 16) < 90 && (this.t >> 4) & 1) spr('cursore', X + 12, Y - 16); }
}
MAKE['η'] = s => new NuvolaCuore(s);
// ---------- ascensore di Virgilio: due cesti, uno sale e l'altro scende. Virgilio è un'ombra: pesa zero ----------
class Cesta {
  constructor(s, gm) { this.plat = this.cesta = true; this.s = s; this.w = 30; this.h = 8; this.x = s.x - 15; this.y0 = this.y = s.y - 12; this.dx = this.dy = 0; const B = gm.wd.bil = gm.wd.bil || {}, k = (s.num - 1) >> 1; this.sin = (s.num & 1) === 1; this.b = B[k] = B[k] || { q: 0, peso: [0, 0] }; }
  step(gm) {
    const p = gm.p, r = p.resta, oy = this.y; this.b.peso[this.sin ? 0 : 1] = (p.ride === this && p.who !== 'virgilio' ? 1 : 0) + (r && r.on === this && r.who !== 'virgilio' ? 1 : 0); if (this.sin) { const v = this.b.peso[0] - this.b.peso[1]; this.b.q += clamp(v - this.b.q, -.011, .011); }
    this.y = Math.round(this.y0 + this.b.q * 46 * (this.sin ? 1 : -1)); this.dy = this.y - oy; if (this.dy && gm.t % 14 === 0) sfx('struscia'); if (p.ride === this && p.who === 'virgilio' && !this.detto) { this.detto = 1; gm.comment('ombra', 1); }
  }
  draw(gm, cx, cy) { const X = this.x + 15 - cx, Y = this.y - cy; rect(X - 1, 17, 1, Y - 17, 'k'); rect(X, 17, 2, Y - 17, 'B'); for (let y = 20 + (this.y & 3); y < Y - 8; y += 4) rect(X, y, 2, 1, 'b'); if (cosaS('cesta', X - 17, Y - 3, 35, 15)) { for (const d of [-1, 1]) for (let i = 0; i < 13; i++) rect(X + d * (13 - i), Y - 1 - i * 1.4, 2, 2, 'S'); return; } rect(X - 15, Y - 1, 31, 11, 'k'); rect(X - 14, Y, 29, 9, 'B'); for (let i = 0; i < 7; i++) { rect(X - 14 + i * 4 + 1, Y + 2, 2, 2, 'b'); rect(X - 12 + i * 4, Y + 5, 2, 2, 'b'); } rect(X - 14, Y, 29, 1, 'e'); for (const d of [-1, 1]) for (let i = 0; i < 13; i++) rect(X + d * (13 - i), Y - 1 - i * 1.4, 2, 2, 'S'); }
}
MAKE['ε'] = (s, gm) => new Cesta(s, gm);
// ---------- pedana: chi resta sopra tiene aperto il portone; la seconda lo blocca aperto ----------
class Pedana {
  constructor(s, gm) { this.s = s; this.x = s.x; this.y = s.y; this.w = this.h = 1; this.k = 'θ'; this.fatto = gm.wd.bloccata; this.t = 0; }
  step(gm) {
    const p = gm.p, wd = gm.wd, r = p.resta, su = p.ground && Math.abs(p.cx - this.x) < 14 && Math.abs(p.feet - this.y) < 4; this.t++; if (this.fatto) { this.giu = true; return; }
    if (su) p.sopra = this; const peso = (su && p.who !== 'virgilio') || (r && r.on === this && r.who !== 'virgilio'); if (su && p.who === 'virgilio' && !this.detto) { this.detto = 1; gm.comment('ombra', 1); } if (this.giu !== !!peso) { this.giu = !!peso; sfx('leva'); wd.porta = this.giu; gm.wd.shake = 5; } this.s.temp = !!(r && r.on === this);
    if (this.s.num % 2 === 0 && su && !this.fatto) { wd.bloccata = wd.porta = true; for (const e of wd.ents) if (e.k === 'θ') e.fatto = e.giu = true; sfx('leva'); sfx('trofeo'); gm.pop(this.x, this.y - 30, 'BLOCCATO. PASSATE TUTTI!', 'y'); }
  }
  draw(gm, cx, cy) { sprFeet('scena/pedana' + (this.giu ? 1 : 0), this.x - cx, this.y - cy + 1); }
}
MAKE['θ'] = (s, gm) => new Pedana(s, gm);
// ---------- librone: si entra in una stanza bonus disegnata a penna ----------
MAKE['λ'] = s => new Tipo(s, { k: 'λ', alto: 60, guarda: false, fr: () => 'scena/librone', sempre(gm, v) { if (!this.s.fatto && this.t % 14 === 0) gm.wd.part(this.x + rnd(36) - 18, this.y - 26, 0, -.7, 40, { ch: 'ABCD'[Math.floor(rnd(4))], c: 'n' }); }, usa(gm) { this.s.fatto = true; sfx('pagina2'); gm.entraLibro(this.s.num - 1); } });

// ---------- il Coro stonato: ascolta e rimetti i tre angeli in accordo, nell'ordine giusto ----------
const VOCINE = [['voceA0', 60, 'r'], ['voceC0', 67, 'y'], ['voceB0', 72, 'c']];
class Coro {
  constructor(s) { this.s = s; this.x = s.x; this.y = s.y; this.w = this.h = 1; this.t = 0; this.st = s.fatto ? 'bravo' : 'attesa'; this.seq = []; this.giro = 0; this.boc = [0, 0, 0]; }
  get zona() { return { x: this.x - 56, y: this.y - 36, w: 112, h: 36 }; }
  canta(i, n = 22) { this.boc[i] = n; tono(VOCINE[i][1] + 5, n - 4, .5); }
  step(gm) {
    this.t++; for (let i = 0; i < 3; i++) if (this.boc[i] > 0) this.boc[i]--; const v = vicino(gm, this, 120, 90);
    if (this.st === 'attesa') { if (v) { this.st = 'canta'; this.t = 0; const n = 3 + this.giro; while (this.seq.length < n) { let q = Math.floor(rnd(3)); if (q === this.seq[this.seq.length - 1]) q = (q + 1) % 3; this.seq.push(q); } if (!this.giro && !this.detto) { this.detto = 1; gm.pop(this.x, this.y - 60, 'ASCOLTA L\'ORDINE…', 'w'); } } }
    else if (this.st === 'canta') { const k = this.t - 40; if (k >= 0 && k % 34 === 0) { const i = k / 34; if (i < this.seq.length) this.canta(this.seq[i]); else { this.st = 'tu'; this.t = 0; this.n = 0; gm.pop(this.x, this.y - 60, 'ORA COLPISCILI UGUALE!', 'y'); } } }
    else if (this.st === 'tu' && this.t > 900) { this.st = 'attesa'; }
    if (this.st === 'bravo' && this.t % 60 === 0 && v) this.boc[(this.t / 60) % 3 | 0] = 26;
  }
  colpo(gm, s) {
    if (this.st !== 'tu' || s.coro) return; s.coro = true; const x = s.x + s.w / 2 - this.x, i = x < -19 ? 0 : x < 19 ? 1 : 2; this.canta(i);
    if (i !== this.seq[this.n]) { sfx('no'); gm.pop(this.x, this.y - 52, 'STONATO! DA CAPO.', 'r'); this.st = 'attesa'; this.t = 0; this.seq = []; return; }
    if (++this.n < this.seq.length) return; this.giro++; this.seq = []; this.t = 0;
    if (this.giro < 2) { this.st = 'attesa'; gm.pop(this.x, this.y - 52, 'BENE! UN\'ALTRA.', 'g'); } else { this.st = 'bravo'; this.s.fatto = true; sfx('trofeo'); gm.trofeo('maestro'); gm.pop(this.x, this.y - 52, 'ALLELUIA! PER DAVVERO!', 'y'); for (const [c, vx] of [['H', 0], ['o', -.8], ['o', .8], ['o', -1.5], ['$', 1.5]]) butta(gm, c, this.x, this.y - 30, vx, -4); }
  }
  draw(gm, cx, cy) { for (let i = 0; i < 3; i++) { const X = this.x + (i - 1) * 38 - cx, Y = this.y - cy + 1, b = this.boc[i] > 0; rect(X - 13, Y - 3, 26, 3, VOCINE[i][2]); sprFeet('comparse/' + VOCINE[i][0], X, Y - 3 - (b ? (this.boc[i] >> 2) & 1 ? 3 : 1 : 0)); if (b) spr('nota', X + 12, Y - 40 - (22 - this.boc[i])); if (b) { rect(X - 12, Y - 44, 9, 9, 'k'); rect(X - 11, Y - 43, 7, 7, VOCINE[i][2]); } } if (this.st === 'tu') for (let i = 0; i < this.seq.length; i++) { rect(this.x - cx - this.seq.length * 6 + i * 12, this.y - cy - 56, 9, 9, 'k'); rect(this.x - cx - this.seq.length * 6 + i * 12 + 1, this.y - cy - 55, 7, 7, i < this.n ? VOCINE[this.seq[i]][2] : 'd'); } }
}
MAKE['χ'] = s => new Coro(s);
