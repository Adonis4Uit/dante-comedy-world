import { passoColpi30 } from './luna30.js';
import { asse31, tonda31, nomeAsse31 } from './pedane31.js';
import { colpiGiganti31, conMisura31, lettera31, scia31 } from './gigante31.js';
import { TESTE } from './atlas.js';
// Protagonisti, nemici, oggetti e proiettili.
import { suMisura } from './eroe.js';
import { danteCambiato34 } from './pacchi.js';
import { viaggio9, drawViaggiatori } from './viaggi.js';
import { superSalto, salita9, planaLibro, drawAbilita } from './abilita.js';
import { cosaS, alone, colpoS } from './supera.js';
import { figura34, rimetti34, SUP, prontaS, codaViva25, AL9, g, W, H, PAL, atlas, fonte, svuota, spr, sprBody, sprFeet, rect, text, textC, pad, hit, rel, save, clamp, sign, rnd, overlap, frameSize, superG, tondaS, lustroS, colpettoSu, ganci } from './core.js';
import { FRAMES } from './atlas.js';
import { Orme, Seguace } from './seguito.js';
import { sfx, play, nota } from './audio.js';
import { VERSE, FAINT_LINES, FAINT_BEA } from './levels.js';
import { drawBollo } from './gente.js';
import { MODI, quanti, varia } from './pacchi.js';
import { nPezzi } from './compagni.js';
import { passo9, passoC9, visino9, rovinato } from './carattere.js';
import { notaRiff, tuttoRiff } from './liuteria.js';
import { cuori9, passo9N } from './consigli.js';
import { PESCE9, pelo9, spruzzo9 } from './cura.js';
import { epocaDi, conEpoca, drawPixel } from './epoche.js';
import { posaFigo } from './risate.js';
import { orbite9 } from './orbite.js';
import { mira, bocca, gira9, carica9, segnoCarica, posaMira } from './mira.js';
import { ciabatta, passoCiabatta, drawCiabatta } from './segreti.js';
import { inMano, dopoPasso, primaDiAttacco, amplifica, pesoBorsa, sottoEroe, sopraEroe, regalo, quantaRoba } from './armi.js';
import { primaDelPasso, caduta, inAria, frenata, potereVuoto, litigio, posaBuffa, capelli, drawLite, festaNemici, bugiardino, sinistro, segnaSvenimento, cartello, stelle } from './scenette.js';

import { ono } from './ospiti.js';
import { rosa33 } from './mosse33.js';
import { scatto26, intoccabile26, inclina26, fiato26, urla26 } from './scatto.js';
import { disegnaFrenata26 } from './scatto_fx.js';
import { bandiera26, disegnaTaxi26 } from './scatto_gag.js';
import { CIBI } from './scenes.js';
import { ambiente, scivola, suScala, dopoCaduta } from './ambienti.js';

const HERO = {
  dante: { w: 10, h: 27, max: 1.5, acc: .1, fric: .14, jump: -4.55, up: .19, down: .3, cut: .5, dbl: 0 },
  bea: { w: 10, h: 28, max: 1.85, acc: .14, fric: .16, jump: -4.4, up: .19, down: .3, cut: .5, dbl: -3.9 },
  virgilio: { w: 10, h: 27, max: 1.35, acc: .09, fric: .13, jump: -4.4, up: .19, down: .28, cut: .5, dbl: 0 },
};
// Cosa fa ogni arma quando si preme B: le riempie armi.js.
export const USA = {};
export const LOW = 19; // altezza di chi striscia: passa sotto una lastra bassa (24 pixel)
export class Player {
  constructor(gm, who) {
    this.orme = new Orme(); this.scia = new Seguace(this.orme, 17); Object.assign(this, HERO[who]); this.gm = gm; this.who = who; this.partner = null; this.x = 0; this.y = 0; this.vx = 0; this.vy = 0; this.face = 1; this.nudge = true;
    this.maxHp = 3 + (MODI.vite | 0) + cuori9(); this.hp = this.maxHp; this.resta = null; this.sopra = null; this.nudo = false; this.inv = 0; this.hurtT = 0; this.coyote = 0; this.buf = 0; this.anim = 0; this.throwT = 0; this.charge = 0;
    this.shield = false; this.pen = 0; this.rime = 0; this.terz = 0; this.dead = 0; this.jumps = 0; this.spin = 0; this.idle = 0; this.letter = 0; this.safe = null; this.auto = null; this.pose = null;
    this.haloOut = false; this.ground = false; this.riffT = 0; this.angel = 0; this.trans = 0; this.riffPose = 'elettrica';
    this.low = false; this.drop = 0; this.look = false; this.guard = 0; this.guardT = 0; this.trail = []; this.swapT = 0; this.waitB = 0; this.gliding = false; this.bollo = 0;
  }
  place(x, y) { this.x = x - this.w / 2; this.y = y - this.h; this.vx = this.vy = 0; this.safe = { x: this.x, y: this.y }; this.trail = []; }
  get cx() { return this.x + this.w / 2; } get cy() { return this.y + this.h / 2; } get feet() { return this.y + this.h; }
  // La posizione di chi segue sta nelle orme; assegnare «trail» le fa ripartire (vuoto = un passo dietro, oppure da un punto).
  get trail() { return this.scia.q && this.orme.O.length ? [this.scia.q] : []; }
  set trail(v) { this.orme.azzera(v.length ? v[0] : null); }
  get hasVirgil() { return !!this.partner; }
  setLow(on) { const h = on ? LOW : HERO[this.who].h; this.y += this.h - h; this.h = h; this.low = on; }
  canStand() { return this.gm.wd.fits(this.x, this.feet, this.w, HERO[this.who].h); }

  step() {
    const gm = this.gm, wd = gm.wd, T = save.trucchi; this.anim++; if (T.terzine) this.terz = 3; if (T.inviolabile) this.inv = Math.max(this.inv, 2);
    for (const k of ['inv', 'throwT', 'riffT', 'pen', 'drop', 'swapT', 'waitB']) if (this[k] > 0) this[k]--;
    if (this.guardT > 0 && --this.guardT === 0) this.guard = 0; this.giuC = this.low && !this.volo ? Math.min(20, (this.giuC | 0) + 1) : Math.max(0, (this.giuC | 0) - 2);
    if (this.angel > 0) this.stepAngel();
    if (!this.dead && primaDelPasso(this, gm)) { this.vy = Math.min(this.vy + .3, 4.6); wd.move(this, 0, this.vy); if (this.ground) this.vy = 0; dopoPasso(this, gm); return; }
    if (this.dead) { this.dead++; dopoPasso(this, gm); this.vy = Math.min(this.vy + .3, 5); if (this.y < wd.h * 16 + 60) wd.move(this, 0, this.vy); return; }
    if (suScala(this, gm)) { dopoPasso(this, gm); return; } if (viaggio9(this, gm)) { dopoPasso(this, gm); return; }
    const free = gm.control && !this.auto, L = free ? pad.left : this.auto === 'left', R = free ? pad.right : this.auto === 'right';
    const A = free && hit.a, AH = free && pad.a, D = free && pad.down;
    this.look = false;
    if (this.bollo > 0) {
      // Timbrato o abbagliato: ogni tasto premuto accorcia l'attesa.
      if (hit.a || hit.b || hit.c || hit.d || hit.left || hit.right) { this.bollo -= 9; if (this.bolloF === 'modulo') sfx('bla2'); } if (--this.bollo <= 0) { this.bollo = 0; this.inv = Math.max(this.inv, 50); if (this.bolloF === 'modulo') { gm.trofeo('bollo'); sfx('ok'); } } this.vx = 0; this.idle = 0; this.charge = 0;
    } else if (this.hurtT > 0) { this.hurtT--; } else {
      if (free) superSalto(this, gm, D);
      // Accovacciarsi e rialzarsi, solo se c'è spazio sopra la testa.
      if (D && this.ground && !this.low && !this.angel) { this.setLow(true); this.idle = 0; }
      else if (this.low && (!D || !this.ground) && this.canStand()) this.setLow(false);
      let dir = (R ? 1 : 0) - (L ? 1 : 0), m = this.max * (this.auto ? .8 : 1) * MODI.corsa * (this.gallina > 0 ? 1.15 : 1);
      if (this.low) { m = .72; if (this.who === 'virgilio' && dir) { this.face = dir; dir = 0; gm.comment('striscia'); } else if (dir) { if (this.anim % 16 === 0) sfx('struscia'); if (!gm.tunnel && wd.low(Math.floor(this.cx / 16), Math.floor((this.feet - 20) / 16))) { gm.tunnel = true; gm.stat('cunicoli'); gm.comment('cunicolo'); } } }
      m = scatto26(this, gm, dir, m, free);
      if (dir) { frenata(this, gm, dir); this.face = dir; this.vx += dir * this.acc * (this.vx * dir < 0 ? 2 : 1) * (scivola(this, gm) ? .5 : 1); this.vx = clamp(this.vx, -m, m); this.idle = 0; }
      else { this.vx = Math.abs(this.vx) < this.fric * (scivola(this, gm) ? .16 : 1) ? 0 : this.vx - sign(this.vx) * this.fric * (scivola(this, gm) ? .16 : this.ground ? 1 : .5); this.idle++; }
      if (free && pad.up && this.ground && !dir && !this.low) { this.look = true; this.idle = 0; }
      if (A && !this.alto9) this.buf = 7; else if (this.buf > 0) this.buf--;
      if (this.ground) { this.coyote = 7; this.jumps = 0; this.spin = 0; } else if (this.coyote > 0) this.coyote--;
      if (this.angel > 0 || (T.volo && AH)) { this.buf = 0; if (AH) this.vy = Math.max(this.vy - .42, -2.3); this.jumps = 0; this.bounced = true; }
      else if (this.buf > 0) {
        if (this.coyote > 0) {
          // Giù + salto: si scende dalla passerella. Sotto un soffitto basso non si salta.
          if (this.low && this.onThin()) { this.drop = 10; this.buf = 0; this.coyote = 0; this.y += 2; sfx('verso'); }
          else if (!this.low || this.canStand()) { if (this.low) this.setLow(false); this.vy = this.jump * MODI.salto * (1 - pesoBorsa()) * (stelle('salto') ? 1.05 : 1); this.coyote = 0; this.buf = 0; this.idle = 0; sfx('salto'); if (this.anim % 3 === 0) ono(gm, this.cx, this.feet, 'salto'); wd.part(this.cx, this.feet, 0, 0, 12, { f: 'fumo' }); }
          else this.buf = 0;
        } else if ((this.dbl && this.jumps < 1) || T.salti) { this.vy = (this.dbl || -3.9) * MODI.salto; this.jumps++; this.buf = 0; this.spin = 24; sfx('doppio'); for (let i = 0; i < 5; i++) wd.part(this.cx + rnd(10) - 5, this.feet, rnd(1) - .5, .6 + rnd(1), 18, { f: 'piuma' }); }
      }
      if (this.vy < -1 && !AH && !this.bounced && free) this.vy *= save.secco26 ? this.cut : .86;
      if (free) { const t18 = this.throwT; this.attack(); if (this.throwT > t18) this.m18 = mira(this); if (hit.c) this.swap(); }
    }
    if (this.vy >= 0) this.bounced = false;
    if (this.spin > 0) this.spin--;
    // Virgilio apre la toga e scende piano.
    const wasG = this.gliding; this.gliding = (this.who === 'virgilio' || this.gallina > 0 || planaLibro(this)) && AH && this.vy > .3 && !this.ground && !this.hurtT; if (this.gliding && !wasG) sfx('plana');
    this.vy = this.angel > 0 ? Math.min(this.vy + .12, 1.1) : Math.min(this.vy + (this.vy < 0 ? this.up : this.down) * MODI.gravita, this.gliding ? this.who === 'dante' && !(this.gallina > 0) ? 1.05 : .85 : 4.6); salita9(this);
    if (this.angel > 0 && this.y < 26) { this.y = 26; this.vy = Math.max(0, this.vy); }
    ambiente(this, gm); if (this.ride) this.x += this.ride.dx || 0; if (this.ride && this.ride.spinge && !this.dead) this.ride.spinge(this, gm);
    const aria = wd.vento && !this.dead ? wd.vento * (this.low ? 0 : this.ground ? .3 : this.gliding ? 1.05 : .72) : 0;
    const was = this.ground, vy = this.vy;
    wd.move(this, this.vx + aria, this.vy);
    if (this.hitX) this.vx = 0;
    if (this.vy < 0) for (const e of wd.ents) if (e.libro && !e.gone && this.x + this.w > e.x + 1 && this.x < e.x + e.w - 1 && this.y < e.y + e.h + 1 && this.y > e.y + e.h - 8) { this.vy = .5; this.y = e.y + e.h + 1; e.bump(gm); break; }
    if (this.head && this.vy < 0) this.vy = 0;
    if (this.ground) {
      if (!was) caduta(this, gm, vy); if (!was && vy > 2.5) { sfx('atterra'); wd.part(this.cx - 5, this.feet, -.4, 0, 12, { f: 'fumo' }); wd.part(this.cx + 5, this.feet, .4, 0, 12, { f: 'fumo' }); }
      this.vy = 0;
      if (this.ride && this.ride.onRide) this.ride.onRide();
      const tx = Math.floor(this.cx / 16), ty = Math.floor((this.feet + 2) / 16); if (wd.at(tx, ty) === '_') { wd.calpesta(tx, ty); if (!(this.anim % 12)) sfx('inchiostro'); }
      if (!this.ride && !this.low && wd.at(tx, ty) === '#' && wd.at(tx - 1, ty) === '#' && wd.at(tx + 1, ty) === '#' && wd.at(tx, ty - 1) === '.' && wd.at(tx - 1, ty - 1) !== '^' && wd.at(tx + 1, ty - 1) !== '^') this.safe = { x: this.x, y: this.y };
    }
    inAria(this); dopoPasso(this, gm); this.zaino = quantaRoba() > 8;
    this.x = clamp(this.x, wd.cam.lock !== null ? wd.cam.lock + 2 : 2, (wd.cam.lock !== null ? wd.cam.lock + W : wd.w * 16) - this.w - 2);
    if (wd.touching(this, '^')) this.hurt(1, 0, true);
    if (wd.touching(this, 'w') || this.y > wd.h * 16 + 8) this.fall();
    if (this.idle === 420) gm.comment('fermo');
    // Il compagno segue sulle orme. Quando Beatrice vola, aspetta a terra e la raggiunge all'atterraggio.
    if (this.angel > 0) this.inVolo = true; else if (this.inVolo) { if (this.ground) { this.inVolo = false; this.trail = []; wd.part(this.cx - this.face * 16, this.cy, 0, 0, 20, { f: 'fumo' }); } } else this.orme.segna(this, wd);
    if (this.partner && !this.resta) this.scia.passo(this, wd);
    if (this.resta) this.stepResta(); this.sopra = this.ride && this.ride.cesta ? this.ride : null;
    if (this.partner && !this.resta) {
      wd.reveal = this.who === 'virgilio' ? 99 : Math.min(wd.reveal, 40);
    }
  }
  onThin() { const wd = this.gm.wd, ty = Math.floor((this.feet + 2) / 16); if (this.ride) return true; let thin = false; for (let tx = Math.floor((this.x + .01) / 16); tx <= Math.floor((this.x + this.w - .01) / 16); tx++) { if (wd.isSolid(tx, ty)) return false; if (wd.isOneWay(tx, ty)) thin = true; } return thin; }

  // ---------- cambio di protagonista ----------
  swap() {
    if (this.partner && !this.angel && !this.trans && (this.resta || this.sopra)) { this.dividi(); return; }
    if (this.partner && bronci(this.gm)) { sfx('no'); this.gm.pop(this.cx, this.y - 14, 'VIRGILIO TIENE IL BRONCIO', 'l'); return; }
    if (!this.partner || this.angel || this.trans) { if (!this.partner) sfx('no'); return; }
    if (this.low && !this.canStand()) { sfx('no'); this.gm.comment('stretto'); return; }
    if (this.low) this.setLow(false); if (this.gallina > 0 || this.gancio || this.aereo > 0 || this.martello) return; if (litigio(this, this.gm)) return;
    const old = this.who, f = this.feet; this.who = this.partner; this.partner = old; Object.assign(this, HERO[this.who]); this.y = f - this.h; this.swapT = 22; this.haloOut = false; this.charge = 0;
    this.inv = Math.max(this.inv, 24); this.gm.wd.shots = this.gm.wd.shots.filter(s => s.kind !== 'aureola'); sfx('cinque'); this.gm.wd.burst(this.cx, this.cy, 6); save.stat.cambi = (save.stat.cambi || 0) + 1;
    if (this.who === 'virgilio') this.gm.wd.reveal = 99; if (save.stat.cambi === 1) this.gm.trofeo('squadra'); if (save.stat.cambi % 4 === 1) this.gm.comment('cambio');
  }

  // Sulle pedane e nei cesti ci si divide: chi guidava resta lì, l'altro va avanti. C passa il comando da uno all'altro.
  dividi() {
    if (this.low && !this.canStand()) { sfx('no'); return; } if (this.low) this.setLow(false);
    const old = this.who, qui = { who: old, x: this.cx, y: this.feet, face: this.face, on: this.sopra }, la = this.resta, primo = !la; this.who = this.partner; this.partner = old; Object.assign(this, HERO[this.who]);
    if (la) { this.x = la.x - this.w / 2; this.y = la.y - this.h; this.face = la.face; this.vx = this.vy = 0; } else this.y = qui.y - this.h; this.trail = []; this.resta = qui; this.swapT = primo ? 22 : 0; this.charge = 0; this.haloOut = false; this.inv = Math.max(this.inv, 24); this.gm.wd.shots = this.gm.wd.shots.filter(s => s.kind !== 'aureola');
    sfx('cinque'); this.gm.wd.burst(this.cx, this.cy, 6); if (primo) this.gm.pop(qui.x, qui.y - 40, (old === 'bea' ? 'BEATRICE' : old.toUpperCase()) + ' RESTA QUI', 'c'); if (!qui.on) this.riunisci(); else { this.gm.comment('resta'); this.gm.trofeo('divisi'); }
  }
  stepResta() { const r = this.resta; if (r.on && !r.on.gone) { if (r.on.plat) { r.y = r.on.y; r.x += r.on.dx || 0; } } else { this.riunisci(); return; } if (Math.abs(r.x - this.cx) > 300 || r.on.fatto) this.riunisci(); }
  riunisci() { const r = this.resta; if (!r) return; this.resta = null; this.gm.wd.part(r.x, r.y - 14, 0, 0, 20, { f: 'fumo' }); this.gm.wd.part(this.cx, this.cy, 0, 0, 20, { f: 'fumo' }); this.trail = [{ x: this.cx, y: this.feet, face: this.face, g: true, vx: 0, vy: 0, low: false, i: 0 }]; sfx('svanisce'); }

  // ---------- attacchi ----------
  attack() {
    const wd = this.gm.wd, sy = this.low ? 4 : 9; if (primaDiAttacco(this, this.gm)) return; const n0 = wd.shots.length, arma = this.angel > 0 ? '' : inMano(this.who);
    const m9 = mira(this); if (hit.b) this.suT = m9[1] < 0 ? 12 : 0; carica9(this, this.gm, arma); if (arma && USA[arma]) { USA[arma](this, this.gm); gira9(this, wd, n0); }
    else if (hit.b && this.throwT <= 4) {
      this.idle = 0;
      if (this.who === 'dante') {
        if (wd.shots.filter(s => s.kind === 'verso').length < 3) {
          const ch = VERSE[this.letter++ % VERSE.length]; this.throwT = 14; sfx('verso'); this.gm.colpi++;
          wd.shots.push({ kind: 'verso', ch, ...(bocca(this, m9, 8, 8, 8) || { x: this.cx + this.face * 10 - 4, y: this.y + sy }), w: 8, h: 8, vx: m9[0] * 3.6 + this.vx * .3, vy: m9[1] * 3.8, life: 42, dmg: 1, pierce: this.pen > 0, gold: this.pen > 0, from: 'p' });
        }
      } else if (this.who === 'virgilio') {
        this.throwT = 18; sfx('remo');
        wd.shots.push({ kind: 'lume', m: m9[1] ? m9 : null, x: this.cx + (this.face > 0 ? 4 : -34), y: this.y - 2, w: 30, h: 28, vx: 0, vy: 0, life: 10, dmg: 2, pierce: true, from: 'p', face: this.face, hits: new Map() });
      } else if (this.angel > 0) {
        this.throwT = 8; notaRiff(this.letter++); for (const v of [-.7, 0, .7]) wd.shots.push({ kind: 'corda', f: 'plettro', noflip: true, x: this.cx + this.face * 14 - 4, y: this.y + 12, w: 8, h: 8, vx: this.face * 4.6, vy: v, life: 60, dmg: 2, pierce: false, from: 'p' });
      } else if (!this.haloOut) {
        this.haloOut = true; this.throwT = 14; notaRiff(this.letter++); this.gm.colpi++;
        wd.shots.push({ kind: 'aureola', ...(bocca(this, m9, 9, 14, 9) || { x: this.cx + this.face * 8 - 7, y: this.y + sy - 1 }), w: 14, h: 9, vx: m9[0] * 4.4, vy: m9[1] * 4.4, life: 200, back: 0, dmg: 1, pierce: true, from: 'p', hits: new Map() });
      }
    }
    amplifica(this, this.gm, n0);
    // Tasto potere: un tocco usa una terzina. Beatrice, tenendo premuto, ne usa due o tre.
    if (pad.d && !this.angel) {
      if (hit.d && !this.terz) { sfx('vuoto'); this.gm.comment('vuoto', 1); potereVuoto(this, this.gm); }
      if (this.terz > 0) { const top = this.who === 'bea' ? this.terz * 30 : 30; if (this.charge < top) { this.charge++; if (this.charge % 30 === 0) sfx('luce'); } }
    } else { if (this.charge > 0 && this.terz > 0) this.unleash(this.level()); this.charge = 0; }
  }
  // Livello di chitarra raggiunto con la carica attuale.
  level() { return this.who === 'bea' ? clamp(1 + Math.floor((this.charge - 1) / 30), 1, this.terz) : 1; }
  unleash(lv = 1) {
    const wd = this.gm.wd, gm = this.gm; this.terz -= lv; this.throwT = this.who === 'dante' ? 40 : 0; gm.stat('poteri'); gm.poteri++; if (lv < 3) gm.primoPiano(this.who, lv); bugiardino(gm);
    const ring = d => wd.shots.push({ kind: 'riff', x: this.cx, y: this.cy, w: 0, h: 0, vx: 0, vy: 0, r: 6, life: 44 + (this.who === 'bea' ? nPezzi() * 5 : 0), dmg: d, pierce: true, from: 'p', hits: new Map() });
    if (this.who === 'dante') {
      sfx('boom'); wd.shake = 14; gm.pop(this.cx, this.y - 14, 'TERZINA!', 'y');
      for (const a of [-.5, 0, .5]) wd.shots.push({ kind: 'onda', x: this.cx + this.face * 10 - 5, y: this.y + 6, w: 10, h: 10, vx: this.face * 3, vy: a * .75, life: 88, dmg: 3, pierce: true, from: 'p', hits: new Map() });
      for (let i = 0; i < 14; i++) wd.part(this.cx, this.cy, rnd(4) - 2, -rnd(3), 70, { ch: VERSE[i], c: 'yrwp'[i & 3], g: .12 });
    } else if (this.who === 'virgilio') {
      sfx('scudo'); this.riffT = 56; this.guard = 3; this.guardT = 720; gm.pop(this.cx, this.y - 14, 'FIAT LUX!', 'c'); ring(2); gm.flash = 6;
    } else if (lv === 1) {
      if (!tuttoRiff()) nota(3, true); wd.shake = 16; this.riffT = 56; this.riffPose = 'elettrica'; gm.pop(this.cx, this.y - 14, 'DRAAANG!', 'r'); ring(3);
    } else if (lv === 2) {
      sfx('boom'); wd.shake = 26; this.riffT = 84; this.riffPose = 'infernale'; gm.pop(this.cx, this.y - 14, 'SKREEEOOOW!', 'o'); ring(3);
      for (let i = 0; i < 6; i++) wd.shots.push({ kind: 'fuoco', x: this.cx + this.face * (26 + i * 30) - 9, y: this.feet - 46, w: 18, h: 48, vx: 0, vy: 0, wait: i * 9, life: 70 + i * 9, dmg: 4, pierce: true, from: 'p', hits: new Map() });
    } else this.transform();
    if (lv < 3) gm.comment('potere');
  }
  // Angelica: chitarra al cielo, fulmine, ali. Durante la trasformazione il mondo resta fermo.
  transform() { if (this.low) { if (!this.canStand()) { this.terz += 3; sfx('no'); return; } this.setLow(false); } this.trans = 1; this.gm.trans = this; this.vx = 0; sfx('menu'); this.gm.trofeo('angelo'); }
  stepTrans() {
    const t = ++this.trans, wd = this.gm.wd;
    if (t === 22) sfx('eroe');
    if (t === 70) { sfx('tuono'); wd.shake = 30; this.gm.buzz(120); }
    if (t > 70 && t < 110 && t % 4 === 0) wd.burst(this.cx + 12 * this.face + rnd(20) - 10, this.y - 10 + rnd(30), 5);
    if (t === 132) { this.trans = 0; this.gm.trans = null; this.angel = 660; this.angelSong = this.gm.chase ? 'punk' : this.gm.boss ? 'boss' : this.gm.def.music; play('angelica'); for (const e of wd.ents) if (e.enemy && !e.gone && e.x > wd.cam.x - 20 && e.x < wd.cam.x + W + 20) { this.bolt(e.x + e.w / 2, e.y + e.h); e.hurt(9, 1, this.gm); } if (this.gm.boss) for (const B of this.gm.boss.parti || [this.gm.boss]) if (B.vuln && !B.gone) { this.bolt(B.x + B.w / 2, B.y + B.h); B.hurt(4, this.gm); } wd.breakAt(this.cx, this.cy, 90); }
  }
  bolt(x, y) { this.gm.wd.bolts.push({ x, y, t: 12 }); }
  stepAngel() {
    const gm = this.gm, wd = gm.wd; this.angel--; this.inv = Math.max(this.inv, 2); this.haloOut = false;
    if (this.angel % 6 === 0) wd.part(this.cx - this.face * 10 + rnd(8) - 4, this.y + 14, -this.face * .4, .5, 30, { f: 'piuma' });
    if (this.angel % 46 === 0) { let b = null, bd = 170; for (const e of wd.ents) if (e.enemy && !e.gone && !e.ghost && e.x > wd.cam.x && e.x < wd.cam.x + W) { const d = Math.abs(e.x - this.cx); if (d < bd) { bd = d; b = e; } } if (b) { this.bolt(b.x + b.w / 2, b.y + b.h); sfx('tuono'); b.hurt(5, this.face, gm); } else if (gm.boss) for (const B of gm.boss.parti || [gm.boss]) if (B.vuln && !B.gone) { this.bolt(B.x + B.w / 2, B.y + B.h); sfx('tuono'); B.hurt(2, gm); break; } }
    for (const e of wd.ents) if (e.enemy && !e.gone && !e.ghost && overlap(e, { x: this.x - 8, y: this.y - 6, w: this.w + 16, h: this.h + 8 })) e.hurt(5, this.face, gm);
    if (this.angel === 0) { this.inv = 90; wd.burst(this.cx, this.cy, 10, 'piuma'); sfx('svanisce'); play(this.angelSong); }
  }
  addRima() { this.rime++; this.gm.add(50); if (this.rime % 3 === 0) { if (this.terz < 3) this.terz++; sfx('terzina'); this.gm.pop(this.cx, this.y - 6, 'TERZINA!', 'y'); this.gm.seenPower(); } else sfx('rima'); }

  // ---------- danni ----------
  hurt(n, dir, spike) {
    if (this.inv > 0 || this.dead || this.gm.over || save.trucchi.eterno || intoccabile26(this, spike)) return; if (spike) this.gm.chi = 'spine'; if (this.gm.scudoAmico && this.gm.scudoAmico(this)) return;
    if (this.shield) { this.shield = false; this.inv = 70; sfx('svanisce'); this.gm.wd.burst(this.cx, this.cy, 8, 'foglia'); return; }
    if (this.guard > 0) { this.guard--; if (!this.guard) this.guardT = 0; this.inv = 60; sfx('luce'); this.gm.wd.burst(this.cx, this.cy, 8); return; }
    this.gm.hits++; this.gm.dannoT = this.gm.t; if (!save.easy && !save.trucchi.cuori) this.hp -= n;
    this.inv = 90; this.hurtT = 20; this.vy = -2.8; this.vx = (dir || -this.face) * 1.6; this.charge = 0; this.gm.wd.shake = 8; this.gm.stop = 5; this.gm.buzz(60); sfx('ahi'); ono(this.gm, this.cx, this.y, 'ahi'); this.gancio = null; this.aereo = 0; this.vort = 0; this.martello = 0; sinistro(this.gm);
    if (this.low && this.canStand()) this.setLow(false); if (this.low) this.vy = 0;
    if (this.hp <= 0) this.faint(); else { if (this.who === 'dante' && this.hp === 2) scaldaSenza34(); if (this.who === 'dante' && this.hp === 1 && !this.nudo) this.gm.perdePezzi(); if (this.who === 'dante' && this.gm.impreca()) return; this.gm.comment(this.hp === 1 ? 'pocaVita' : 'colpito', 1); }
  }
  fall() {
    if (this.dead) return; const wd = this.gm.wd; if (this.angel > 0) { this.y = wd.h * 16 - 70; this.vy = -2.3; return; }
    sfx('splash'); { const q = pelo9(wd, this.cx, this.feet - 8); if (q !== null) spruzzo9(wd, this.cx, q, 15, 1.4); } this.gm.hits++; this.gm.buzz(60); this.gm.chi = 'buco'; this.gm.cadute++; wd.rifaiInchiostro(); if (this.resta) this.riunisci();
    if (!save.easy && !save.trucchi.cuori && !save.trucchi.eterno) this.hp--;
    if (this.low) this.setLow(false);
    if (this.hp <= 0) { this.faint(); return; }
    this.x = this.safe.x; this.y = this.safe.y; this.vx = this.vy = 0; this.inv = 110; this.gm.flash = 10; sfx('ahi'); this.trail = []; this.gm.comment('cade', 1); dopoCaduta(this.gm); cadutaMaestra(this.gm);
    if (this.haloOut) { this.haloOut = false; wd.shots = wd.shots.filter(s => s.kind !== 'aureola'); }
    if (this.gm.chase) this.gm.chase.x = Math.min(this.gm.chase.x, this.x - 120);
  }
  faint() {
    if (this.dead) return; if (this.low) this.setLow(false); this.dead = 1; this.hp = 0; save.faints++; segnaSvenimento(this.gm.chi); this.vx = 0; play('svenuto'); if (save.faints >= 10) this.gm.trofeo('corpomorto');
    const L = this.who === 'bea' ? FAINT_BEA : FAINT_LINES; this.gm.onFaint(L[save.faints % L.length]);
  }

  // ---------- disegno ----------
  frame() {
    const w = this.who + '/', V = this.who === 'virgilio', B = this.who === 'bea';
    if (this.lite > 0 || this.piantato > 0) return w + (this.piantato > 0 ? 'piantato' : 'fermo0'); if (!this.dead && !this.pose && this.hurtT <= 0) { const q = posaBuffa(this, this.gm); if (q) return q; }
    if (this.figo && !this.dead && this.hurtT <= 0) { const q = posaFigo(this); if (q) return q; }
    if (this.pose) return w + (V && this.pose === 'vittoria' ? 'boh' : this.pose);
    if (this.dead) return this.dead < 26 || !this.ground ? w + 'colpito' : w + (B ? 'colpito' : 'svenuto');
    if (this.trans) return w + (this.trans < 22 ? 'piega' : 'alza');
    if (this.hurtT > 0) return w + 'colpito';
    if (this.angel > 0) return w + (this.angel < 90 && (this.angel >> 2) & 1 ? 'salto' : this.throwT > 0 ? 'strimpella' : Math.abs(this.vx) > 1.2 && !this.ground ? 'sfreccia' : 'vola' + ((this.anim >> 3) & 1));
    if (this.riffT > 0) return w + (V ? 'lanterna' : this.riffPose);
    if (this.low) return w + (Math.abs(this.vx) > .1 ? 'striscia' + ((this.anim >> 3) & 1) : 'abbassa');
    { const q = posaMira(this); if (q) return q; } if (this.throwT > 4) return w + 'lancia';
    if (this.spin > 0) return w + 'gira';
    if (this.scala) return w + 'guarda'; if (this.volo) return w + (V ? 'plana' : B ? 'sfreccia' : 'cade');
    if (!this.ground) return w + (V ? (this.gliding ? 'plana' : 'salto') : this.vy < .4 ? 'salto' : B ? 'salto' : 'cade');
    if (this.charge > 4 && B) return w + 'piega';
    if (V && this.corre26 > 1 && !(this.prova26 > 0) && Math.abs(this.vx) > .25) return w + 'passo' + (Math.floor(this.x / 10) & 3); // corre impettito, con le mani dietro che reggono la toga
    if (Math.abs(this.vx) > .25) { const z = passo9(this, this.gm); if (z) return z; }
    if (Math.abs(this.vx) > .25) return w + 'corsa' + (V ? Math.floor(this.x / 11) & 1 : Math.floor(this.x / (B ? 11 : 9)) & 3);
    if (!V && !B && this.gm.imp > 40) return w + 'impreca'; if (!V && !B && this.orec > 0) return w + 'orecchie';
    if (this.look || this.scala) return w + 'guarda';
    const i = this.idle, vz = visino9(this, this.gm); if (vz) return vz;
    if (B) return w + (i > 420 ? 'scuote' + ((i >> 3) & 1) : i > 240 ? 'aspetta' : i > 120 ? 'fermo1' : 'fermo0');
    if (V) return w + (i > 420 ? 'svenuto' : i > 150 && i % 200 > 120 ? 'clessidra' : 'fermo0');
    return w + 'fermo' + (i > 110 && i % 220 > 150 ? 1 : 0);
  }
  // Compagno di squadra che segue.
  drawPartner(cx, cy) {
    if (this.gm.carr9 || bandiera26(this, cx, cy)) return;
    if (this.partner && this.gm.win > 14 && this.ground) { const b = (this.gm.win >> 4) & 1; sprBody(this.partner + '/balla' + b, this.cx - cx - 24, this.feet - cy + 1 - b, false); return; }
    if (this.lite > 0) return; if (this.partner && this.piantato > 0) { const k = this.piantato; sprBody(this.partner + '/' + (this.partner === 'virgilio' ? (k < 50 ? 'tira' : 'vergogna') : 'spinge'), this.cx - cx - 22 - (k < 50 ? (k >> 2 & 1) : 0), this.feet - cy + 1); return; } if (this.partner && this.occhi > 0 && this.trail.length) { sprBody(this.partner + '/occhi', this.trail[0].x - cx, this.trail[0].y - cy + 1, this.face < 0); return; } if (this.partner === 'virgilio' && this.aglio > 0 && this.trail.length && !this.resta) { const q = this.trail[0]; sprBody('virgilio/' + (q.vx > .25 || !q.g ? 'corsa' + (Math.floor(q.x / 11) & 1) : 'schifo'), q.x - cx, q.y - cy + 1, q.face < 0); return; }
    if (this.partner && this.gm.scenaV && this.partner === 'virgilio' && !this.resta && this.trail.length) { sprBody(this.gm.scenaV.f, this.trail[0].x - cx - 16, this.trail[0].y - cy + 1, this.face < 0); return; }
    if (this.resta) { const r = this.resta, f = this.partner + '/' + (this.partner === 'virgilio' && this.anim % 400 > 260 ? 'clessidra' : 'fermo0'); sprBody(f, r.x - cx, r.y - cy + 1, r.face < 0); if ((this.anim >> 5) & 1) spr('cursore', r.x - cx - 3, r.y - cy - 44, false); return; }
    if (!this.partner || this.dead || !this.trail.length) return; const q = this.trail[0], w = this.partner + '/', V = this.partner === 'virgilio';
    if (this.swapT > 12) { spr('scena/cinque', this.cx - cx - 22, this.feet - cy - 32); return; }
    // Se chi guida si abbassa all'aperto, si abbassa anche il compagno (0.1.22). Solo nei cunicoli l'ombra passa dentro la pietra, in piedi e con dignità.
    const stretto = !this.gm.wd.fits(q.x - 5, q.y, 10, 26);
    if (!stretto && q.g && q.vx < .25 && this.giuC > 7) { sprBody(w + 'abbassa', q.x - cx, q.y - cy + 1, q.face < 0); return; }
    if (stretto && q.low && V) { g.globalAlpha = .42; sprBody(w + (q.vx > .25 ? 'corsa' + (Math.floor(q.x / 11) & 1) : 'fermo0'), q.x - cx, q.y - cy + 1, q.face < 0); g.globalAlpha = 1; return; }
    let f; const x = q.x, still = q.vx < .25 && q.g;
    if (q.low && !V) f = still ? 'abbassa' : 'striscia' + ((this.anim >> 3) & 1); else if (!q.g) f = V ? (q.vy > .6 ? 'plana' : 'salto') : q.vy < .4 || w === 'bea/' ? 'salto' : 'cade'; else if (!still && passoC9(this, this.gm, w, q.x)) f = passoC9(this, this.gm, w, q.x).slice(w.length); else if (!still) f = 'corsa' + (V ? Math.floor(q.x / 11) & 1 : Math.floor(q.x / 9) & 3); else f = V && this.idle > 300 ? 'clessidra' : 'fermo0';
    sprBody(w + f, x - cx, q.y - cy + 1, q.face < 0);
  }
  draw(cx, cy) {
    if (drawViaggiatori(this, cx, cy)) return; const B9 = this.partner === 'bea' && !this.dead && this.trail.length && !this.resta; if (B9) { const q = this.trail[0], c = this.codaP || (this.codaP = { who: 'bea' }); c.cx = q.x; c.feet = q.y; c.anim = this.anim; capelli(c, this.gm, 0, 0, q.face < 0); } if (MODI.testa > 1) ganci.testona = testona; conEpoca(epocaDi(this.gm, this.partner), () => this.drawPartner(cx, cy)); ganci.testona = null; codaViva25(null); if (this.swapT <= 12 && drawPixel(this, cx, cy)) return; conEpoca(epocaDi(this.gm, this.who), () => this.drawEroe(cx, cy));
  }
  drawEroe(cx, cy) {
    if (this.swapT > 12) return; orbite9(this, this.cx - cx, this.feet - cy - 15, this.anim, 0);
    const f = this.frame(), flip = (this.scala ? ((this.appeso >> 3) & 1 ? 1 : -1) : this.frena > 0 && this.ground ? this.frenaF : this.face) < 0, X = this.cx - cx, Y = this.feet - cy + 1, B = this.who === 'bea';
    if (this.lite > 0) { drawLite(this, X - 8, Y); return; } if (this.invis > 0 && !this.dead) { if (this.invis < 90 && (this.invis >> 2) & 1) { /* sta per finire */ } else g.globalAlpha = .38; } if (this.inv > 0 && !this.dead && !this.angel && this.swapT === 0 && !this.hurtT && (this.inv >> 3) & 1) g.globalAlpha = .5; sottoEroe(this, X, Y); capelli(this, this.gm, X, Y, flip);
    const lv = this.charge > 0 ? this.level() : 0, tint = lv && (this.anim >> 2) & 1 ? (B ? [PAL.y, PAL.o, PAL.w][lv - 1] : this.charge >= 30 ? PAL.y : null) : this.hurtT > 16 && !this.dead ? PAL.w : null;
    if (this.taxi26 > 0) disegnaTaxi26(this, X, Y, flip); else if (disegnaFrenata26(this, X, Y, flip)) codaViva25(null); else if (f.endsWith('/gira')) { const k = (this.spin >> 2) & 3; const [a] = frameSize(f); spr(f, X - (a >> 1), Y - 30, k === 1 || k === 2 ? !flip : flip, tint, k >= 2); }
    else if (this.nudo && this.who === 'dante' && (!tint || senza34(f)) && !suMisura('dante')) spoglio(f, X, Y, flip, tint); else { const in26 = inclina26(this); if (in26) { g.save(); g.transform(1, 0, -in26, 1, in26 * Y, 0); } if (tint || !urla26(this, f, X, Y, flip) && !rovinato(this, f, X, Y, flip)) sprBody(f, X, Y, flip, tint); if (in26) g.restore(); } codaViva25(null);
    if (MODI.testa > 1) testona(f, X, Y, flip, tint, this.nudo && this.who === 'dante' && !suMisura('dante')); drawBollo(this, X, Y); g.globalAlpha = 1; if (this.gm.cappello && !this.low && !this.dead) spr('icone/giullare', X - 10, Y - (B ? 42 : 38) + ((this.anim >> 3) & 1 && Math.abs(this.vx) > .3 ? 1 : 0), flip); sopraEroe(this, X, Y);
    orbite9(this, X, Y - 16, this.anim, 1);
    segnoCarica(this, X, Y); drawAbilita(this, X, Y); if (this.suT > 0) this.suT--;
    if (this.charge > 3) {
      const n = B ? this.terz : 1, wT = n * 16; rect(X - wT / 2 - 1, Y - 48, wT + 1, 5, 'k');
      for (let i = 0; i < n; i++) rect(X - wT / 2 + i * 16, Y - 47, clamp((this.charge - i * 30) / 30, 0, 1) * 15, 3, 'yow'[i]);
      if (B) { const ic = 'scena/chitarra' + ['r', 'f', 'a'][lv - 1], [q, h] = frameSize(ic); spr(ic, X - (q >> 1), Y - 52 - h + ((this.anim >> 3) & 1)); }
    }
    fiato26(this, X, Y); if (this.angel > 0) { rect(X - 17, Y - 52, 34, 4, 'k'); rect(X - 16, Y - 51, 32 * this.angel / 660, 2, (this.anim >> 2) & 1 ? 'y' : 'w'); }
  }
}

// ---------- proiettili ----------
export function stepShots(gm) {
  const wd = gm.wd, p = gm.p;
  for (const s of wd.shots) {
    s.life--; s.t = (s.t || 0) + 1; s.x += s.vx; s.y += s.vy; if (s.g) s.vy += s.g;
    if (s.kind === 'verso') s.y += Math.sin(s.t * .5) * .5; passoCiabatta(s, p);
    if (s.kind === 'lume') { if (s.m) { s.x = p.cx - 15 + s.m[0] * 18; s.y = p.cy - 14 + s.m[1] * 24; } else { s.x = p.cx + (s.face > 0 ? 4 : -34); s.y = p.y - 2; } if (s.gig31 > 1) { s.x = p.cx + (s.x - p.cx) * s.gig31; s.y = p.feet + (s.y - p.feet) * s.gig31; } }
    if (s.passo) s.passo(s, gm); if (s.wait > 0) { s.wait--; if (s.wait === 0) { sfx('colpo'); if (wd.breakAt(s.x + 9, s.y + 24, 20)) sfx('botta'); } continue; }
    if (s.kind === 'aureola') {
      if (s.t > (s.grande ? 26 : 13) || !s.grande && ((Math.sign(s.vx) !== 0 && wd.isSolid(Math.floor((s.x + (s.vx > 0 ? s.w : 0)) / 16), Math.floor((s.y + 4) / 16))) || Math.abs(s.vy) > 1 && !s.back && wd.isSolid(Math.floor((s.x + 7) / 16), Math.floor((s.y + (s.vy > 0 ? s.h : 0)) / 16)))) s.back = 1; if (s.grande && wd.breakAt(s.x + 13, s.y + 9, 14)) sfx('botta');
      if (s.back) { const ax = p.cx - s.x - 7, ay = p.y + 4 - s.y, d = Math.hypot(ax, ay) || 1, v = Math.min(5.2, 1 + (s.t - 10) * .3); s.vx = ax / d * v; s.vy = ay / d * v; if (d < 12) { s.life = 0; p.haloOut = false; } if (s.life <= 1) p.haloOut = false; }
      if (!(s.t % 14)) s.hits.clear();
      for (const e of wd.ents) if (e.item && !(e.ph && e.t < 16) && overlap(s, e)) e.take(gm);
    }
    if (s.kind === 'riff') { s.r += 2.2; s.x = p.cx - s.r; s.y = p.cy - s.r; s.w = s.h = s.r * 2; wd.breakAt(p.cx, p.cy, s.r * .8) && sfx('botta'); }
    if (s.kind === 'onda') { if (wd.breakAt(s.x + 5, s.y + 5, 10)) sfx('botta'); }
    else if (s.from === 'p' && s.kind === 'verso' && wd.isSolid(Math.floor((s.x + 4) / 16), Math.floor((s.y + 4) / 16))) { s.life = 0; wd.part(s.x + 4, s.y + 4, 0, 0, 8, { f: 'scintilla' }); if (wd.at(Math.floor((s.x + 4) / 16), Math.floor((s.y + 4) / 16)) === 'X') sfx('no'); }
    if (s.from === 'e' && s.solid && wd.isSolid(Math.floor((s.x + s.w / 2) / 16), Math.floor((s.y + s.h) / 16))) { if (s.bounce) { s.y = Math.floor((s.y + s.h) / 16) * 16 - s.h; s.vy = -s.bounce; } else { s.life = 0; wd.part(s.x + 4, s.y + 4, 0, 0, 10, { f: 'fumo' }); } }
    if (s.from === 'p') {
      for (const e of wd.ents) if (e.colpo && !e.gone && overlap(s, e.zona || e) && !(s.hits && s.hits.has(e))) { if (s.hits) s.hits.set(e, 1); e.colpo(gm, s); if (!s.pierce) { s.life = 0; break; } }
      for (const e of wd.ents) if (e.libro && !e.open && !e.nasc && e.wait <= 0 && overlap(s, e) && !(s.hits && s.hits.has(e))) { if (s.hits) s.hits.set(e, 1); e.bump(gm); if (!s.pierce) { s.life = 0; break; } }
      for (const e of wd.ents) if (e.enemy && !e.gone && !e.ghost && overlap(s, e) && !(s.hits && s.hits.has(e))) { if (s.hits) s.hits.set(e, 1); e.hurt(s.dmg * (s.gold ? 2 : 1), sign(s.vx) || sign(e.x - p.x), gm, s.kind); if (!s.pierce) { s.life = 0; break; } }
      if (gm.boss) for (const B of gm.boss.parti || [gm.boss]) if (!B.gone && B.vuln && overlap(s, B) && !(s.hits && s.hits.has(B)) && s.life > 0) { if (s.hits) s.hits.set(B, 1); if (gm.vuoleFinale(B, s.dmg)) { s.life = 0; continue; } B.hurt(save.trucchi.uncolpo ? 99 : s.dmg, gm, s); if (!s.pierce) s.life = 0; }
      if (s.kind !== 'riff') for (const q of wd.shots) if (q.from === 'e' && !q.hard && overlap(s, q)) { q.life = 0; gm.add(20); if (!s.pierce) s.life = 0; wd.part(q.x + 4, q.y + 4, 0, 0, 10, { f: 'scintilla' }); sfx('colpo'); }
    } else if (overlap(s, { x: p.x + 1, y: p.y + 3, w: p.w - 2, h: p.h - 4 })) { if (s.tocca) { s.tocca(gm, p, s); continue; } if (p.inv <= 0) gm.chi = s.chi || s.kind; p.hurt(1, sign(s.vx)); if (!s.hard) s.life = 0; }
  }
  if (gm.boss30) passoColpi30(gm);
  wd.shots = wd.shots.filter(s => s.life > 0 && s.x > wd.cam.x - 90 && s.x < wd.cam.x + W + 90 && s.y < wd.h * 16 + 40);
  if (p.haloOut && !wd.shots.some(s => s.kind === 'aureola')) p.haloOut = false;
}
const LUME = { ghiaccio: 'wcu', neon: 'wpm', fantasma: 'wgG' };
export function drawShots(gm, cx, cy) {
  colpiGiganti31(gm); const nCol = quanti('colpod');
  for (const s of gm.wd.shots) { if (s.wait > 0) continue; const X = s.x - cx, Y = s.y - cy; if (s.rosa33) rosa33(s, X, Y, gm.t); conMisura31(s, X, Y, () => disegnaColpo31(gm, s, X, Y, ((s.t || 0) >> 2) & 1, nCol)); }
}
function disegnaColpo31(gm, s, X, Y, f, nCol) {
  if (s.kind === 'lume' && superG()) { scia31(s, X, Y, LUME[varia('lume')] || 'wyo'); return; }
  if (s.kind === 'lume' && s.m) { const k = s.t / 10, cl = LUME[varia('lume')] || 'wyo', c = Math.atan2(s.m[1], s.m[0]); for (let i = 0; i < 9; i++) { const a = c + (-.9 + k * 1 + i * .12) * s.face, R = 26; rect(X + 15 - s.m[0] * 18 + Math.cos(a) * R, Y + 14 - s.m[1] * 24 + Math.sin(a) * R, 4, 4, cl[i > 6 ? 0 : i > 3 ? 1 : 2]); } return; }
  if (s.kind === 'lume') { const k = s.t / 10, cl = LUME[varia('lume')] || 'wyo'; for (let i = 0; i < 9; i++) { const a = -1.5 + k * 1.6 + i * .16, R = 24; rect(X + (s.face > 0 ? 0 : 30) + Math.cos(a) * R * s.face, Y + 15 + Math.sin(a) * R, 4, 4, cl[i > 6 ? 0 : i > 3 ? 1 : 2]); } return; }
  if (s.kind === 'fuoco') { const [q, h] = frameSize('scena/fuoco'); spr('scena/fuoco', X + 9 - q / 2, Y + 50 - h, f); return; }
  if (ciabatta(s)) { drawCiabatta(s, X, Y); return; }
  if (s.kind === 'verso' && nCol) { const q = 'colpod' + ((s.t >> 2) % nCol), [a, b] = frameSize(q); spr(q, X + 4 - (a >> 1), Y + 4 - (b >> 1), s.vx < 0, s.gold && f ? PAL.y : null); }
  else if (s.kind === 'verso' && superG()) lettera31(s, X, Y, s.gold ? (f ? 'w' : 'y') : f ? 'y' : 'w');
  else if (s.kind === 'verso') { rect(X - 1, Y - 1, 10, 9, 'k'); text(s.ch, X + .5, Y, s.gold ? (f ? 'w' : 'y') : f ? 'y' : 'w'); }
  else if (s.grande) { g.save(); g.translate(X + 13, Y + 9); g.scale(2, 2); spr('aureola0', -7, -4 + f); g.restore(); for (let i = 0; i < 4; i++) { const a = s.t * .5 + i * 1.57; rect(X + 13 + Math.cos(a) * 17, Y + 9 + Math.sin(a) * 10, 2, 2, 'yw'[i & 1]); } }
  else if (s.kind === 'aureola') { if (f) spr('aureola0', X, Y); else spr('aureola1', X + 4, Y - 1); }
  else if (s.kind === 'onda') spr('onda0', X, Y, f);
  else if (s.kind === 'riff') { for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283; rect(X + s.r + Math.cos(a) * s.r, Y + s.r + Math.sin(a) * s.r, 3, 3, (i + f) & 1 ? 'y' : 'r'); } }
  else if (s.art) { if (!superG() || !colpoS(s, X, Y, s.t || 0)) s.art(s, X, Y, s.t || 0); }
  else if (s.f) { const [a, b] = frameSize(s.f); spr(s.f, X + s.w / 2 - a / 2, Y + s.h / 2 - b / 2, s.vx > 0 && !s.noflip, null, s.spin && (s.t >> 3) & 1); }
  else rect(X, Y, s.w, s.h, s.c || 'w');
}

// Dante senza cappuccio né alloro: in ogni grafica c'è lo stesso disegno, posa per posa, coi capelli in disordine (cartella senza/, 0.1.33). Con un vestito cambiato da un pacchetto si ripiega su quello di prima: il disegno intero, e a 8 bit la testa che cambia colore.
const nudi = {}; svuota.push(() => { for (const k in nudi) delete nudi[k]; });
export const senza34 = f => { f = AL9[f] || f; const s = f.startsWith('dante/') ? 'senza/' + f.slice(6) : ''; if (!s || !FRAMES[s] || danteCambiato34(f)) return ''; if (superG()) { const m = SUP && SUP.f[s]; if (!m || !prontaS(m)) return ''; } return s; };
function spoglio(f, X, Y, flip, tint) {
  f = AL9[f] || f; const se = senza34(f); if (se) { sprBody(se, X, Y, flip, tint); return; }
  let c = nudi[f]; const q = FRAMES[f]; if (!q) return; if (!c) { c = nudi[f] = figura34(f); const x = c.c.getContext('2d', { willReadFrequently: true }), h = Math.min(c.c.height, Math.round((12 + c.t) * c.z)), d = x.getImageData(0, 0, c.c.width, h), a = d.data, W9 = c.c.width, fin = q[2] > q[3] * 1.5 ? (14 + c.l) * c.z : 1e9; for (let i = 0; i < a.length; i += 4) if (a[i + 3] && (i >> 2) % W9 < fin) { const r = a[i], v = a[i + 1], b = a[i + 2]; if ((r === 216 && v === 40) || (r === 136 && v === 20)) { a[i] = 84; a[i + 1] = 52; a[i + 2] = 28; } else if (r === 0 && v > 80 && b === 0) { a[i] = 124; a[i + 1] = 64; a[i + 2] = 0; } } x.putImageData(d, 0, 0); }
  rimetti34(c, f, X, Y, flip);
}
// Il foglio si apre prima che serva: così, quando l'alloro scappa, il disegno nuovo c'è già.
export const scaldaSenza34 = () => { if (!superG()) return; senza34('dante/fermo0'); const m = SUP && SUP.f['senza/volto0']; if (m) prontaS(m); };
// Anche il ritratto: stessa regola del corpo, quindi niente se l'eroe è vestito su misura o ricolorato.
export const capoNudo34 = p => !!p && p.who === 'dante' && !!p.nudo && !suMisura('dante') && !danteCambiato34('ritratti/dante0');
// Il corpo di un eroe com'è adesso, e basta: senza alloro, coi vestiti rovinati o intero (serve alle prove, tests/tagli.mjs).
export function corpo34(p, f, X, Y, flip) { if (p.nudo && p.who === 'dante' && !suMisura('dante')) spoglio(f, X, Y, flip); else if (!rovinato(p, f, X, Y, flip)) sprBody(f, X, Y, flip); }
// Modalità testona: la testa si ridisegna più grande sopra a quella vera. Di ogni posa degli eroi si sa dove sta la testa (TESTE), così non si taglia mai a metà; quando si striscia cresce poco, se no non passa sotto ai muri.
export function testona(f, X, Y, flip, tint, nudo) {
  f = AL9[f] || f; const q = FRAMES[f]; if (!q) return; const z = fonte(nudo && senza34(f) || f), T = TESTE[f], ax = q[4] === undefined ? q[2] >> 1 : q[4], basso = /\/(striscia|abbassa|svenuto)/.test(f), k = basso ? 1 + (MODI.testa - 1) * .4 : MODI.testa; let x0 = 0, x1 = q[2], y0 = 0, y1 = Math.min(14, q[3] >> 1), cx = ax;
  if (T) { cx = T[0]; x0 = Math.max(0, cx - (basso ? 9 : 12)); x1 = Math.min(q[2], cx + 16); y0 = Math.max(0, T[1] - 2); y1 = Math.min(q[3], T[2]); } const m = z[4]; if (m && T) { const Z9 = m[7] || 4, l = m[5] / Z9, su = m[6] / Z9, de = m[3] / Z9 - l - q[2]; x0 = Math.max(-l, cx - (basso ? 13 : 20)); x1 = Math.min(q[2] + de, cx + 26); y0 = Math.max(-su, T[1] - 12); } // in 2.5D e Rubber hose cappuccio, coda e naso sporgono dal riquadro (0.1.33)
  g.save(); g.translate(Math.round(X) - (flip ? q[2] - 1 - ax : ax) + (flip ? q[2] - cx : cx), Math.round(Y) - q[3] + y1); g.scale(flip ? -k : k, k); g.drawImage(z[0], z[1] + x0 * z[3], z[2] + y0 * z[3], (x1 - x0) * z[3], (y1 - y0) * z[3], x0 - cx, y0 - y1, x1 - x0, y1 - y0); g.restore();
}

// ---------- oggetti ----------
export const ITEM = { o: 'icone/rima', $: 'moneta', P: 'icone/pagina', T: 'icone/toppa', '+': 'icone/schiacciata', L: 'icone/alloro', N: 'icone/penna', H: 'icone/cuore', O: 'icone/fiorino' };
export const PRESI = {}; // oggetti nuovi: cosa succede quando si prendono
export class Item {
  constructor(s, f, ph) { this.ph = ph; if (ph) { this.vx = ph[0]; this.vy = ph[1]; this.noPlat = false; } this.item = true; this.s = s; this.c = s.c; this.f = f; this.x = s.x - 7; this.y = s.y - 15; this.w = 14; this.h = 14; this.t = ph ? 0 : Math.floor(s.x / 7); this.by = this.y; }
  step(gm) {
    this.t++;
    if (this.ph) { this.vy = Math.min(this.vy + .2, 4); gm.wd.move(this, this.vx, this.vy); if (this.ground) { this.vy = this.vy > 1.5 ? -this.vy * .45 : 0; this.vx *= .7; if (this.vy === 0) this.vx = 0; } if (this.hitX) this.vx *= -1; this.by = this.y; if (this.y > gm.wd.h * 16) this.gone = true; if (this.t < 16) return; }
    if (overlap(this, gm.p) && !gm.p.dead) this.take(gm);
  }
  take(gm) {
    if (this.gone) return; this.gone = true; this.s.dead = true; const p = gm.p, wd = gm.wd; wd.part(this.x + 7, this.y + 7, 0, 0, 14, { f: 'scintilla' });
    switch (this.c) {
      case 'o': p.addRima(); break;
      case '$': save.florins += stelle('soldi') && rnd() < .3 ? 2 : 1; gm.add(10); gm.stat('fiorini'); sfx('fiorino'); break;
      case 'P': { const k = gm.def.id; save.pages[k] = (save.pages[k] || 0) | (1 << this.s.idx); sfx('pagina'); gm.add(500); gm.pop(p.cx, p.y - 8, 'PAGINA PERDUTA!', 'e'); gm.comment('pagina', 1); gm.checkPages(); break; }
      case 'T': save.patches[gm.def.id] = 1; sfx('pagina'); gm.add(500); gm.pop(p.cx, p.y - 8, 'TOPPA PUNK!', 'p'); gm.comment('toppa', 1); gm.checkPages(); break;
      case '+': p.hp = Math.min(p.maxHp, p.hp + 1); sfx('cura'); gm.pop(p.cx, p.y - 8, '+ ' + (CIBI[gm.def.id] || 'CORAGGIO'), 'r'); break;
      case 'L': p.shield = true; sfx('cura'); gm.pop(p.cx, p.y - 8, 'ALLORO: UN COLPO GRATIS', 'g'); break;
      case 'N': p.pen = 1200; sfx('cura'); gm.pop(p.cx, p.y - 8, 'PENNA D\'ORO!', 'y'); break;
      case 'H': p.maxHp++; p.hp = p.maxHp; sfx('cura'); gm.pop(p.cx, p.y - 8, 'CUORE ARDENTE!', 'r'); break;
      default: if (PRESI[this.c]) PRESI[this.c](gm, this); break;
      case 'O': gm.obol = true; sfx('pagina'); gm.pop(p.cx, p.y - 8, 'L\'OBOLO!', 'y'); break;
    }
  }
  draw(gm, cx, cy) {
    const y = this.y + (this.ph ? 0 : Math.round(Math.sin(this.t * .07) * 2)) - cy, x = this.x - 1 - cx;
    if (this.c === '$' || this.c === 'O') { spr('moneta' + (this.t >> 3) % (quanti('moneta') || 1), x, y); if (this.c === 'O' ? this.t % 30 < 8 : (this.t + this.s.x) % 110 < 7) spr('scintilla0', x + 9, y - 2); return; }
    spr(this.f, x, y); if (this.t % 90 < 8) spr('scintilla' + ((this.t >> 2) & 1), x + 9, y);
  }
}
// ---------- libri volanti: si aprono con una testata o con un attacco ----------
class Libro {
  constructor(s) { this.libro = true; this.plat = true; this.s = s; this.c = s.c; this.w = 20; this.h = 13; this.x = s.x - 10; this.y0 = this.y = s.y - 14; this.dx = this.dy = 0; this.t = Math.floor(rnd(60)); this.open = !!s.used; this.nasc = s.c === 'J' && !s.used; this.gone = this.nasc; this.urto = 0; this.n = 0; this.left = 0; this.wait = 0; }
  step(gm) { this.t++; if (this.wait > 0) this.wait--; if (this.urto > 0) this.urto--; const oy = this.y; this.y = this.y0 - (this.urto > 6 ? 12 - this.urto : this.urto) + (this.open ? 0 : Math.round(Math.sin(this.t * .06) * 1.4)); this.dy = this.y - oy; if (this.left > 0 && --this.left === 0) this.shut(); if (this.nasc) { const p = gm.p; if (p.vy < 0 && p.x + p.w > this.x + 2 && p.x < this.x + this.w - 2 && Math.abs(p.y - this.y - this.h) < 6) { this.nasc = this.gone = false; p.vy = .5; this.bump(gm); gm.comment('segreto', 1); gm.stat('nascosti'); } } }
  shut() { this.open = true; this.s.used = true; }
  bump(gm) {
    if (this.open || this.wait > 0) return; const p = gm.p; this.urto = 12; this.wait = 9; const wd = gm.wd, x = this.x + 10, y = this.y - 2; sfx('libro'); gm.stat('libri');
    for (let i = 0; i < 4; i++) wd.part(x + rnd(16) - 8, y + 8, rnd(2) - 1, -1 - rnd(1), 30, { ch: VERSE[Math.floor(rnd(50))], c: 'e', g: .06 });
    const out = (c, vx, vy) => { const it = new Item({ c, x, y, temp: true }, ITEM[c], [vx, vy]); wd.ents.push(it); };
    if (this.c === 'M') { if (!this.left) this.left = 230; this.n++; out('$', rnd(2) - 1, -3.2 - rnd(1)); if (this.n >= 8) this.shut(); }
    else if (this.c === 'Q') { for (const v of [-1, 0, 1]) out(v ? '$' : 'o', v, -3.4); this.shut(); }
    else if (p.hp === p.maxHp && rnd() < (stelle('libri') ? .8 : .45)) { regalo(gm, x, y); this.shut(); } else { out(p.hp < p.maxHp ? '+' : !p.shield ? 'L' : p.who === 'dante' && !p.pen ? 'N' : 'o', p.face * .7, -3.6); this.shut(); }
    // Chi sta sopra il libro prende un colpo.
    for (const e of wd.ents) if (e.enemy && !e.gone && Math.abs(e.x + e.w / 2 - x) < 16 && Math.abs(e.y + e.h - this.y0) < 8) e.hurt(9, 1, gm);
  }
  draw(gm, cx, cy) { if (this.nasc) return; const X = this.x - cx, Y = this.y - cy; if (this.open) { spr('libro2', X, Y + 2); return; } spr('libro' + ((this.t >> 3) & 1), X - 2, Y - 2); if (this.t % 80 < 10) spr('scintilla0', X + 12, Y - 3); }
}
// ---------- piattaforme mobili ----------
class Plat {
  constructor(s, gm, vert) { this.plat = true; this.s = s; this.vert = vert; const raft = (gm.def.id === 'acheronte' || gm.def.zattere) && !vert; this.mob = gm.def.mobile; this.f = this.mob ? this.mob + '0' : raft ? 'scena/zattera' : gm.def.plat; const [a] = frameSize(this.f); this.fw = a; this.w = raft ? a - 4 : 48; this.h = 8; this.x0 = s.x - this.w / 2; this.y0 = s.y - 14; this.x = this.x0; this.y = this.y0; this.raft = raft; this.dx = this.dy = 0; }
  step(gm) {
    const t = gm.wd.t * .017, a = Math.sin(t + this.x0 * .01); const ox = this.x, oy = this.y;
    if (this.vert) this.y = Math.round(this.y0 + a * 26); else this.x = Math.round(this.x0 + a * 40);
    if (this.raft) this.y = this.y0 + (Math.sin(gm.wd.t * .06) > 0 ? 1 : 0);
    this.dx = this.x - ox; this.dy = this.y - oy;
  }
  draw(gm, cx, cy) { if (this.mob) spr(this.mob + (hasFrame(this.mob + '1') ? (gm.wd.t >> 3) & 1 : 0), this.x - 2 - cx, this.y - 4 - cy); else if (this.raft) spr(this.f, this.x - 2 - cx, this.y - 4 - cy); else if (superG() && (asse31(nomeAsse31(this.f), this.x - cx, this.y - cy, this.w) || tonda31(this.f, this.x - cx, this.y - cy, 3))) return; else spr(this.f, this.x - cx, this.y - cy); }
}
class Vanish {
  constructor(s) { this.plat = true; this.s = s; this.x = s.x - 8; this.y = s.y - 14; this.w = 32; this.h = 8; this.dx = this.dy = 0; this.t = -1; this.gone = false; }
  onRide() { if (this.t < 0) { this.t = 0; sfx('svanisce'); } }
  step(gm) { if (this.t >= 0) { this.t++; if (this.t === (save.duri26 ? 46 : 84)) { this.gone = true; gm.wd.part(this.x + 16, this.y + 5, 0, 0, 14, { f: 'fumo' }); } if (this.t > 180) { this.t = -1; this.gone = false; } } }
  draw(gm, cx, cy) { if (this.gone) return; const j = this.t > 30 && this.t < 84 ? (this.t >> 1) & 1 : 0; spr(this.t > 50 && (this.t >> 2) & 1 ? 'nuvola2' : 'nuvola', this.x - cx + j, this.y - 2 - cy); }
}
// ---------- arredi con funzione ----------
class Prop {
  constructor(s, k) { this.s = s; this.k = k; this.x = s.x; this.y = s.y; this.w = 1; this.h = 1; this.on = false; this.t = 0; }
  step(gm) {
    const p = gm.p, d = Math.abs(p.cx - this.x), near = d < 14 && Math.abs(p.feet - this.y) < 26; this.t++;
    if (this.k === 'i') { const s = cartello(this, gm, near && !p.dead); if (near && !p.dead) gm.hint = s; }
    else if (this.k === 'G') { if (near && !this.on && !p.dead) { for (const e of gm.wd.ents) if (e.k === 'G') e.on = false; this.on = true; this.t = 0; gm.check = { x: this.x, y: this.y }; p.hp = p.maxHp; sfx('spray'); gm.comment('salvo'); gm.pop(this.x, this.y - 40, 'SALVATO', 'p'); } }
    else if (this.k === 'h') { if (d < 15 && p.vy > .05 && p.feet > this.y - 18 && p.feet < this.y) { p.vy = -6.6; p.bounced = true; p.jumps = 0; p.ground = false; this.t = 0; this.on = true; sfx('molla'); for (let i = 0; i < 3; i++) gm.wd.part(this.x, this.y - 16, rnd(2) - 1, -1, 30, { f: 'nota' }); } if (this.on && this.t > 16) this.on = false; }
    else if (this.k === 'l') { if (!this.on) for (const s of gm.wd.shots) if (s.from === 'p' && overlap(s, { x: this.x - 8, y: this.y - 20, w: 16, h: 20 })) { this.on = true; sfx('leva'); gm.wd.openDoor(); gm.wd.shake = 10; gm.pop(this.x, this.y - 26, 'CLANG!', 'y'); break; } }
  }
  draw(gm, cx, cy) {
    const X = this.x - cx, Y = this.y - cy + 1; if (X < -80 || X > W + 80) return;
    if (this.k === 'i') sprFeet('scena/cartello', X, Y);
    else if (this.k === 'h') { sprFeet('scena/arpa', X + (this.on ? ((this.t >> 1) & 1 ? 1 : -1) : 0), Y); }
    else if (this.k === 'l') { const [a, b] = frameSize('scena/leva'); spr('scena/leva', X - (a >> 1), Y - b, this.on); }
    else if (this.k === 'G') {
      // Graffito di Beatrice: un'aureola con la A di anarchia, spruzzata in rosa.
      const c = this.on ? 'p' : 'd', n = this.on ? Math.min(20, this.t) : 20; if (cosaS('graffito0', X - 15, Y - 27, 30, 28)) { if (this.on) { alone(X, Y - 14, 30, '#ff40c0', .3 * n / 20); cosaS('graffito1', X - 15, Y - 27, 30, 28, n / 20); } return; } rect(X - 13, Y - 27, 26, 24, 'k'); rect(X - 12, Y - 26, 24, 22, this.on ? 'n' : 'l'); rect(X - 2, Y - 4, 4, 4, 'k');
      const px = [[-6, -23, 12, 2], [-8, -21, 2, 2], [6, -21, 2, 2], [-6, -19, 12, 2], [-1, -17, 3, 3], [-3, -14, 3, 4], [2, -14, 3, 4], [-6, -11, 13, 2], [-5, -9, 3, 3], [4, -9, 3, 3]];
      px.slice(0, Math.ceil(n / 2)).forEach(([a, b, w, h]) => rect(X + a, Y + b, w, h, c));
    }
  }
}
export const DECO = { C: 'scena/colonna', k: 'scena/cespuglio', a: 'scena/albero', R: 'scena/braciere', Y: 'scena/lampione', q: 'scena/lapide' };
// ---------- guide: chi spiega i comandi ----------
class Guida {
  constructor(s, gm) { this.k = 'A'; this.s = s; this.x = s.x; this.y = s.y; this.w = 1; this.h = 1; this.t = Math.floor(s.x); this.info = (gm.def.guide || [])[s.gui] || null; }
  step(gm) { this.t++; const p = gm.p, d = Math.abs(p.cx - this.x); this.near = d < 30 && !p.dead && p.feet > this.y - 60; if (this.near && this.info) { if (!this.s.letta) { this.s.letta = true; gm.stat('guide'); } if (!gm.apriGuida(this.info, 'g' + gm.def.id + this.s.gui) && colpettoSu() && p.ground && gm.control && !gm.scheda) gm.mostraGuida(this.info); } }
  draw(gm, cx, cy) {
    const b = Math.round(Math.sin(this.t * .06) * 3), X = this.x - cx, Y = this.y - cy - 30 + b; if (X < -40 || X > W + 40) return;
    spr('nuvola', X - 16, Y + 1); sprFeet(gm.def.guidaSpr + ((this.t >> 4) & 1), X, Y + 5, gm.p.cx > this.x);
    if (!this.s.letta && superG()) { const y = Y - 35 + Math.sin(this.t * .1); tondaS(X - 6, y, 12, 13, 4, 'k'); tondaS(X - 5, y + 1, 10, 11, 3.2, 'y'); tondaS(X - 5, y + 1, 10, 11, 3.2); lustroS(X, y, 10, 12, 1.2); g.fill(); text('?', X - 4, y + 3, 'k'); } else if (!this.s.letta) { rect(X - 5, Y - 34 + ((this.t >> 3) & 1), 10, 11, 'k'); rect(X - 4, Y - 33 + ((this.t >> 3) & 1), 8, 9, 'y'); text('?', X - 4, Y - 32 + ((this.t >> 3) & 1), 'k'); } else if (this.near) tasto('su', X - 5, Y - 36);
  }
}
class Deco { constructor(s) { this.s = s; this.x = s.x; this.y = s.y; this.w = 1; this.h = 1; this.f = DECO[s.c]; this.deco = true; } step() { } draw(gm, cx, cy) { sprFeet(this.f, this.x - cx, this.y - cy + 1); if (this.s.c === 'R' && !(gm.wd.t % 9)) gm.wd.part(this.x + rnd(8) - 4, this.y - 20, 0, -.6, 20, { c: 'y', s: 1 }); } }

// ---------- nemici ----------
// Quasi tutti i disegni guardano a sinistra; questi guardano a destra (0.1.22: il meteorologo ti dava sempre le spalle).
export const DESTRI9 = new Set(['nemici/meteo0', 'nemici/meteo1', 'nemici/meteo']);
export class Enemy {
  constructor(s, o) { Object.assign(this, { enemy: true, s, vx: 0, vy: 0, t: Math.floor(rnd(60)), face: -1, hp: 1, flash: 0, dmg: 1, stomp: true }, o); this.x = s.x - this.w / 2; this.y = s.y - this.h; this.x0 = this.x; this.y0 = this.y; }
  hurt(n, dir, gm, chi) {
    if (save.trucchi.uncolpo) n = 99; if (this.para && this.para(n, dir, chi)) { if (this.muto) return; if (!this.no) { this.no = 40; sfx('no'); gm.pop(this.x + this.w / 2, this.y - 6, this.parola || 'STRONCATO!', 'l'); if (!this.parola) gm.comment('stroncato'); } return; }
    this.hp -= n; this.flash = 6; gm.stop = 3;
    if (this.hp <= 0) { this.gone = true; this.s.dead = true; sfx('colpo'); if (chi === 'verso' || chi === 'onda') sciogli(this, gm, dir); else gm.wd.part(this.x + this.w / 2, this.y + this.h / 2, 0, 0, 20, { f: 'fumo' }); gm.wd.burst(this.x + this.w / 2, this.y + this.h / 2, 5); if (rnd() < .3) gm.wd.ents.push(new Item({ c: rnd() < .22 ? '+' : '$', x: this.x + this.w / 2, y: this.y + this.h }, 0)); const it = gm.wd.ents[gm.wd.ents.length - 1]; if (it.item && !it.f) { it.f = ITEM[it.c]; it.s.temp = true; } if (this.dopo) this.dopo(gm); gm.kill(this, this.s.c); }
    else { sfx('colpo'); this.x += dir * 3; ono(gm, this.x + this.w / 2, this.y, 'colpo'); }
  }
  touch(gm) {
    const p = gm.p; if (p.dead || this.gone) return;
    if (!overlap(this, { x: p.x + 1, y: p.y + 2, w: p.w - 2, h: p.h - 2 })) return;
    if (this.stomp && p.vy > .6 && p.feet - this.y < 11) { p.vy = pad.a ? -4.4 : -3; p.bounced = true; p.jumps = 0; p.y = this.y - p.h; this.hurt(1, 0, gm); return; }
    if (p.inv <= 0) gm.chi = this.s.c; p.hurt(this.dmg, sign(p.cx - this.x - this.w / 2) || 1);
  }
  // La velocità dei nemici segue i pacchetti e la difficoltà che si adatta.
  step(gm) {
    this.t++; if (this.flash > 0) this.flash--; if (festaNemici(this, gm)) return; this.festaY = 0; if (this.guardato && gm.sguardi) return;
    if (this.tappo > 0) { if (++this.tappo % 12 === 0) this.gonfia = (this.gonfia || 0) + 1; if (this.tappo > 130) { this.stomp = true; this.para = null; this.hurt(99, 0, gm); sfx('boom'); gm.pop(this.x + this.w / 2, this.y - 6, 'POP!', 'y'); return; } this.touch(gm); return; }
    if (this.fermo > 0) { this.fermo--; if (overlap(this, gm.p) && gm.p.vy > .6) this.touch(gm); return; }
    if (this.segue && this.segue.t > 0) { this.segue.t--; const d = this.segue.x - this.x - this.w / 2; if (Math.abs(d) > 3) { this.face = sign(d); gm.wd.move(this, sign(d) * .9, this.vy ? 1 : 0); } else this.face = -1; return; }
    const vero = gm.p; if (vero.invis > 0) gm.p = Object.create(vero, { x: { value: -9000, writable: true }, y: { value: 0, writable: true } }); this.giri = (this.giri || 0) + MODI.nemici * gm.ritmo * passo9N() * (stelle('lenti') ? .85 : 1); while (this.giri >= 1 && !this.gone) { this.giri--; this.ai(gm); } gm.p = vero; if (!(vero.invis > 0) || (vero.vy > .6 && overlap(this, vero))) this.touch(gm);
  }
  draw(gm, cx, cy) { if (this.sotto) this.sotto(gm, cx, cy); if (MODI.testa > 1) { const f = this.fr + (this.fi ? this.fi() : (this.t >> 3) & 1); sprFeet(f, this.x + this.w / 2 - cx, this.y + this.h - cy + 1, this.face > 0); testona(f, this.x + this.w / 2 - cx, this.y + this.h - cy + 1, this.face > 0); return; } const X = this.x + this.w / 2 - cx, Y = this.y + this.h - cy + 1 - (this.festaY || 0), f = this.fr + (this.fi ? this.fi() : (this.fermo > 0 ? 0 : this.t >> 3) & 1); if (this.tappo > 0) { const k = 1 + Math.min(.6, this.tappo / 200) + (this.tappo > 90 ? (this.t & 2) * .03 : 0); g.save(); g.translate(Math.round(X), Math.round(Y)); g.scale(k, k); sprFeet(f, 0, 0, this.face > 0, this.t & 4 ? PAL.r : null); g.restore(); spr('icone/tappo', X + this.face * 8 - 5, Y - this.h * .7 - 5); return; } sprFeet(f, X, Y, this.face > 0 !== DESTRI9.has(this.fr + (this.fi ? this.fi() : '')), this.flash & 2 ? PAL.w : null); if (this.fermo > 0 && (this.t >> 4) & 1) text(this.sbad ? 'Z' : '…', X - 4, Y - this.h - 10, 'w', 'k'); }
}
// Battuto a colpi di versi, il nemico si scioglie nelle sue lettere, coi suoi colori.
function sciogli(e, gm, dir) {
  const f = FRAMES[e.fr + (e.fi ? e.fi() : 0)] || FRAMES[e.fr]; if (!f) return; const c = document.createElement('canvas'); c.width = f[2]; c.height = f[3]; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(atlas, f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]); const d = x.getImageData(0, 0, f[2], f[3]).data; let n = Math.floor(rnd(40));
  for (let j = 4; j < f[3]; j += 7) for (let i = 4; i < f[2]; i += 7) { const k = (j * f[2] + i) * 4; if (!d[k + 3]) continue; const q = d[k] + d[k + 1] + d[k + 2] < 90 ? '#fcfcfc' : `rgb(${d[k]},${d[k + 1]},${d[k + 2]})`; gm.wd.part(e.x + e.w / 2 - f[2] / 2 + i, e.y + e.h - f[3] + j, dir * (.4 + rnd(1.2)) + rnd(.8) - .4, -1.4 - rnd(1.8), 44 + rnd(20), { ch: VERSE[n++ % VERSE.length], c: q, g: .11 }); }
}
export function walker(e, gm, sp) {
  const wd = gm.wd; e.vy = Math.min((e.vy || 0) + .3, 4); wd.move(e, e.face * sp, e.vy); if (e.ground) e.vy = 0;
  if (e.hitX) e.face *= -1;
  else if (e.ground) { const ax = Math.floor((e.face > 0 ? e.x + e.w + 2 : e.x - 2) / 16), ay = Math.floor((e.y + e.h + 4) / 16); if (!wd.isSolid(ax, ay) && wd.at(ax, ay) !== '=' || wd.at(ax, ay - 1) === '^') e.face *= -1; }
}
export const MAKE = {
  c: s => new Enemy(s, { fr: 'nemici/cherubo', w: 16, h: 16, ai(gm) { const p = gm.p; this.x = this.x0 + Math.sin(this.t * .02) * 34; this.y = this.y0 + Math.sin(this.t * .05) * 8; this.face = sign(p.cx - this.x) || -1; this.sh = this.t % 130; if (this.sh === 0 && Math.abs(p.cx - this.x) < 130 && gm.wd.t > 60) { const d = Math.hypot(p.cx - this.x, p.cy - this.y) || 1; sfx('telefono'); gm.wd.shots.push({ kind: 'nota', f: 'nota', noflip: true, x: this.x, y: this.y + 4, w: 7, h: 7, vx: (p.cx - this.x) / d * 1.3, vy: (p.cy - this.y) / d * 1.3, life: 160, from: 'e' }); } }, fi() { return this.sh < 24 ? 1 : 0; } }),
  t: s => new Enemy(s, { fr: 'nemici/tronco', w: 16, h: 17, hp: 2, ai(gm) { walker(this, gm, .45); } }),
  b: s => new Enemy(s, { fr: 'nemici/pipistrello', w: 14, h: 12, st: 0, ai(gm) { const p = gm.p; if (!this.st) { if (Math.abs(p.cx - this.x) < 92) { this.st = 1; this.face = sign(p.cx - this.x) || -1; this.k = 0; sfx('verso'); } } else { this.k++; this.x += this.face * 1.35; this.y = this.y0 + Math.min(this.k * 1.1, clamp(p.cy - 6 - this.y0, 10, 90)) + Math.sin(this.k * .12) * 12; if (this.k > 260) this.gone = true; } }, fi() { return this.st ? (this.t >> 2) & 1 : 1; } }),
  m: s => new Enemy(s, { fr: 'nemici/mosca', w: 16, h: 13, ai(gm) { const p = gm.p, k = this.t % 120; this.face = sign(p.cx - this.x) || -1; if (k === 0) { this.tx = clamp(p.cx - 8, this.x0 - 70, this.x0 + 70); this.ty = clamp(p.y - 4, this.y0 - 10, this.y0 + 60); sfx('voce3'); } if (this.tx !== undefined && k < 50) { this.x += (this.tx - this.x) * .06; this.y += (this.ty - this.y) * .06; } else { this.x += Math.sin(this.t * .3) * .6; this.y += Math.cos(this.t * .2) * .6 + (this.y0 - this.y) * .015; } }, fi() { return (this.t >> 1) & 1; } }),
  f: s => new Enemy(s, { ...PESCE9 }),
  d: s => new Enemy(s, { fr: 'boss/diavolo', w: 16, h: 26, hp: 3, stomp: true, ai(gm) { const p = gm.p, d = Math.abs(p.cx - this.x); this.k = (this.k || 0) + 1; if (this.k > 110 && d < 130 && Math.abs(p.feet - this.y - this.h) < 50) { this.face = sign(p.cx - this.x) || -1; if (this.k === 130) { sfx('aureola'); gm.wd.shots.push({ kind: 'forca', c: 'l', f: 'forca', x: this.x, y: this.y + 8, w: 10, h: 6, vx: this.face * 2, vy: 0, life: 120, from: 'e' }); } if (this.k > 146) this.k = 0; } else { if (this.k > 146) this.k = 0; walker(this, gm, .55); } }, fi() { return this.k > 110 ? 1 : (this.t >> 4) & 1 ? 0 : 0; } }),
};
MAKE['~'] = s => new Vanish(s);
export function makeEntity(s, gm) {
  if (ITEM[s.c]) return new Item(s, ITEM[s.c]);
  if (MAKE[s.c]) return MAKE[s.c](s, gm);
  if (s.c === 'Z') return new Plat(s, gm, false);
  if (s.c === 'z') return new Plat(s, gm, true);
  if ('iGhl'.includes(s.c)) return new Prop(s, s.c);
  if (s.c === 'A') return new Guida(s, gm);
  if ('QUMJ'.includes(s.c)) return new Libro(s);
  if (DECO[s.c]) return new Deco(s);
  return null;
}
// I nemici nuovi aggiungono qui la loro lettera.
export const ENEMY_CHARS = { s: 'ctbmfdnrsux', includes(c) { return this.s.includes(c); } };
