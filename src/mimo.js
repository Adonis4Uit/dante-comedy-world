// Il Gran Mimo: un boss che non dice una parola. Muri, corde, scale e casse che non si vedono, cartelli da film muto e, alla fine, la voce.
import { W, H, PAL, g, spr, sprFeet, rect, text, textC, wrap, save, clamp, sign, rnd, overlap, pulviscolo } from './core.js';
import { sfx } from './audio.js';
import { Boss, BOSSES } from './bosses.js';
import { PLUS } from './cerchi.js';
import { join } from './levels.js';
import { BATTUTE } from './regia.js';
import { TROFEI } from './voci.js';
import { Play, trofeo } from './scenes.js';

const PAV23 = 160;
class Mimo extends Boss {
  constructor(gm) { super(gm, { name: 'IL GRAN MIMO', hp: 14, w: 30, h: 50, x: 236, y: PAV23 - 50, face: -1, st: 'posa', vuln: false }); this.n = 0; this.muto23 = 1; this.cart = null; if (gm.ep) gm.ep.rubati = [0, 0, 0, 0]; }
  get c23() { return this.x + this.w / 2; }
  va(st) { this.st = st; this.k = 0; this.vuln = st === 'ride' || st === 'stordito'; }
  dida(s, t = 120) { this.cart = { s, t, t0: t }; sfx('foglio'); }
  hurt(n, gm) { if (this.dying) return; if (!this.vuln) { if (!(this.t % 6)) sfx('no'); if (!this.avv || this.t - this.avv > 300) { this.avv = this.t; this.dida('«NON HO SENTITO NIENTE.» (È UN MIMO.)'); } return; } super.hurt(Math.min(n, 3), gm); if (this.hp > 0 && this.hp <= 4 && !this.pieta) { this.pieta = 1; this.va('supplica'); this.dida('«VI PREGO: NIENTE RUMORE!»', 150); } }
  ai() {
    const gm = this.gm, p = gm.p, d = p.cx - this.c23, F = this.hp <= 7; this.k++; if (this.cart && --this.cart.t <= 0) this.cart = null; const E = gm.ep; if (E && E.rubati) for (let i = 0; i < 4; i++) E.rubati[i] = Math.min(.86, E.rubati[i] + .012);
    if (this.st !== 'scala' && this.st !== 'cade' && this.y < PAV23 - this.h) this.y = Math.min(PAV23 - this.h, this.y + 4);
    if (this.st === 'posa') { this.face = sign(d) || -1; if (this.k > (F ? 34 : 56)) { const L = F ? ['muro', 'cassa', 'corda', 'scala'] : ['muro', 'corda', 'scala']; this.va(L[this.n++ % L.length]); } }
    else if (this.st === 'muro') { this.muroPasso(gm, p, F); }
    else if (this.st === 'corda') { this.cordaPasso(gm, p, d, F); }
    else if (this.st === 'scala') { this.scalaPasso(gm, p, F); }
    else if (this.st === 'cassa') { this.face = sign(d) || -1; if (this.k === 4) this.dida('UNA CASSA. PESANTISSIMA.'); if (this.k % 44 === 40 && this.k < 150) { const v = clamp(d / 52, -3.4, 3.4); sfx('voce3'); this.cassa23(gm, this.c23 + this.face * 10, this.y - 18, v, -3.6); } if (this.k > 176) this.va('ride'); }
    else if (this.st === 'cade') { this.vy += .3; this.y += this.vy; if (this.y >= PAV23 - this.h) { this.y = PAV23 - this.h; sfx('botta'); gm.wd.shake = 16; for (let i = 0; i < 8; i++) gm.wd.part(this.c23, PAV23, rnd(4) - 2, -rnd(1), 26, { f: 'fumo' }); this.va('stordito'); } }
    else if (this.st === 'ride') { if (this.k === 2) this.dida('RIDE. IN SILENZIO. DÀGLIELE!'); if (this.k > (F ? 100 : 124)) this.va('posa'); }
    else if (this.st === 'stordito') { if (this.k > (F ? 130 : 160)) this.va('posa'); }
    else if (this.st === 'supplica') { if (this.k > 120) this.va('posa'); }
  }
  // Il muro: si sposta verso di te e ti spinge. Si salta, o si rompe a colpi.
  muroPasso(gm, p, F) {
    if (this.k === 1) { this.dida('UN MURO! PROPRIO QUI!'); this.muro = null; } if (this.k === 34) { this.muro = { x: this.c23 + this.face * 24, v: this.face * (F ? 1.35 : 1.05), hp: F ? 4 : 3, m: [] }; sfx('botta'); }
    const m = this.muro; if (!m) { if (this.k > 40) this.va('ride'); return; } m.x += m.v; if (this.k % 10 === 0) { m.m.push([rnd(8) - 4, 8 + rnd(36)]); if (m.m.length > 8) m.m.shift(); gm.wd.part(m.x + sign(m.v) * 6, PAV23, sign(m.v) * .6, -.3, 14, { f: 'fumo' }); }
    const R = { x: m.x - 5, y: PAV23 - 46, w: 10, h: 46 }; for (const s of gm.wd.shots) if (s.from === 'p' && !(s.toc23 > 0) && overlap(s, R)) { s.toc23 = 1; if (!s.pierce) s.life = 0; m.hp--; sfx('timbro'); m.toc = 10; gm.pop(m.x, PAV23 - 56, 'TOC!', 'w'); } if (m.toc > 0) m.toc--;
    if (m.hp <= 0) { for (let i = 0; i < 18; i++) gm.wd.part(m.x, PAV23 - rnd(46), rnd(4) - 2, -rnd(3), 44, { c: i & 1 ? 'w' : 'c', s: 2, g: .12 }); sfx('ghiaccio9'); sfx('colpaccio'); gm.wd.shake = 8; this.muro = null; this.dida('L\'HA ROTTO?! MA NON C\'ERA!'); if (!save.trofei.muro23) trofeo('muro23'); this.va('stordito'); return; }
    if (!p.dead && p.feet > PAV23 - 44 && Math.abs(p.cx - m.x) < 12) { const s = sign(m.v), x = m.x + s * 13 - p.w / 2; if (x > 4 && x < W - p.w - 4 && gm.wd.fits(x, p.feet, p.w, p.h)) p.x = x; else { gm.chi = 'boss'; if (p.inv <= 0) gm.pop(p.cx, p.y - 12, 'SPIACCICATO!', 'r'); p.hurt(1, -s); this.muro = null; this.va('ride'); return; } }
    if (m.x < 4 || m.x > W - 4) { this.muro = null; this.va('ride'); }
  }
  // La corda: ti tira a sé. Ogni colpo ne taglia un filo.
  cordaPasso(gm, p, d, F) {
    this.face = sign(d) || -1; if (this.k === 1) { this.dida('UNA CORDA. E TU SEI IN FONDO.'); this.fili = F ? 4 : 3; this.taglio = 0; } if (this.k < 40) return; if (this.taglio > 0) this.taglio--;
    const tira = this.k % 40 < 22 ? 1.5 + (F ? .35 : 0) : .3; if (!p.dead && Math.abs(d) > 20) { const x = p.x - sign(d) * tira * (p.ground ? 1 : .55); if (gm.wd.fits(x, p.feet, p.w, p.h)) p.x = x; } if (this.k % 40 === 0) sfx('corda');
    if (this.taglio <= 0) { const s = gm.wd.shots.find(q => q.from === 'p' && !q.toc23); if (s) { s.toc23 = 1; this.taglio = 16; this.fili--; sfx('scatto2'); gm.pop((p.cx + this.c23) / 2, p.y - 6, this.fili > 0 ? 'ZAC!' : 'STRAP!', 'y'); } }
    if (this.fili <= 0) { this.dida('SENZA CORDA SI CADE. È FISICA.'); sfx('tonfo'); this.x = clamp(this.x - this.face * 14, 10, W - 40); this.va('stordito'); return; } if (Math.abs(d) < 24 && !p.dead) { gm.chi = 'boss'; gm.pop(p.cx, p.y - 12, 'SCHIAFFO MUTO!', 'r'); p.hurt(1, sign(d) || 1); p.vx = (sign(d) || 1) * 3.4; this.va('ride'); return; } if (this.k > 260) this.va('posa');
  }
  // La scala: sale dove non c'è niente, lascia cadere casse, poi guarda giù.
  scalaPasso(gm, p, F) {
    const su = 30, N = F ? 5 : 4; if (this.k === 1) this.dida('SALE UNA SCALA. QUALE SCALA?'); if (this.k <= 60) { this.y = PAV23 - this.h - (PAV23 - this.h - su) * (this.k / 60); if (this.k % 12 === 0) sfx('leva'); return; }
    const t = this.k - 60, passo = F ? 44 : 54; if (t < passo * N) { const v = clamp((p.cx - this.c23) * .05, -1.7, 1.7); this.x = clamp(this.x + v, 8, W - 38); this.face = sign(v) || this.face; if (t % passo === passo - 8) { this.cassa23(gm, this.c23, this.y + this.h, 0, 0); } return; }
    if (t === passo * N + 1) { this.dida('GUARDA GIÙ. NON DOVEVA.'); sfx('fischio'); } if (t > passo * N + 46) { this.vy = 0; this.va('cade'); }
  }
  cassa23(gm, x, y, vx, vy) { gm.wd.shots.push({ from: 'e', chi: 'boss', kind: 'cassa23', hard: true, noflip: true, x: x - 10, y, w: 20, h: 18, vx, vy, g: .13, life: 240, passo(s, G) { if (s.y + s.h >= PAV23) { s.life = 0; sfx('tonfo'); G.wd.shake = 6; for (let i = 0; i < 6; i++) G.wd.part(s.x + 10, PAV23, rnd(4) - 2, -rnd(1.2), 22, { f: 'fumo' }); G.pop(s.x + 10, PAV23 - 20, 'TONF', 'l'); } }, art(s, X, Y, t) {
    // Si vede solo il contorno tratteggiato, e l'ombra per terra dice dove arriva.
    const q = (t >> 2) % 6; pulviscolo(false); g.save(); g.globalAlpha = .75; for (let i = -q; i < 20; i += 6) { const a = Math.max(0, i), w = Math.min(20, i + 4) - a; if (w > 0) { rect(X + a, Y, w, 1, 'w'); rect(X + 20 - a - w, Y + 17, w, 1, 'w'); } } for (let i = -q; i < 18; i += 6) { const a = Math.max(0, i), w = Math.min(18, i + 4) - a; if (w > 0) { rect(X + 19, Y + a, 1, w, 'w'); rect(X, Y + 18 - a - w, 1, w, 'w'); } } text('?', X + 7, Y + 5, 'w'); const h = clamp((s.y + 30) / PAV23, .2, 1); g.globalAlpha = .5 * h; rect(X + 10 - 14 * h, PAV23 - 2 + (Y - s.y), 28 * h, 3, 'k'); g.restore(); pulviscolo(true); } }); }
  touch() { if (this.st === 'posa' || this.st === 'corda' || this.st === 'muro') super.touch(); }
  end() {
    const gm = this.gm, E = gm.ep, t = this.dying; this.muro = null; this.y = Math.min(PAV23 - this.h, this.y + 5); this.cart = null; if (E && E.rubati) for (let i = 0; i < 4; i++) E.rubati[i] = Math.max(0, E.rubati[i] - (t > 60 ? .03 : 0));
    const P = [[70, 'AHIA.', 'w'], [104, '…HO PARLATO?', 'y'], [146, 'HO PARLATO! DOPO SETTECENTO ANNI!', 'y'], [196, 'ALLORA: ERA IL MILLETRECENTO…', 'o'], [246, '…POI MIA ZIA, CHE AVEVA UN CANE…', 'o'], [290, '…E IL CANE AVEVA UN CUGINO…', 'o']]; for (const [k, s, c] of P) if (t === k) { gm.pop(clamp(this.c23, 110, 210), this.y - 8, s, c); sfx(k < 140 ? 'faccia' : 'bla2'); } if (t > 196 && t % 14 === 0) sfx('bla');
    if (t === 262) gm.pop(gm.p.cx, gm.p.y - 14, 'ERA MEGLIO PRIMA.', 'c'); if (t > 336) { this.gone = true; if (E) E.rubati = null; gm.nextBoss(); }
  }
  posa23() { const k = this.k; if (this.dying) return this.dying < 62 ? 6 : this.dying < 140 ? 0 : (this.t >> 4) & 1 ? 5 : 0; return { posa: 0, muro: 1, corda: 2, scala: k <= 60 ? 3 : 4, cassa: k % 44 < 34 ? 4 : 0, cade: 6, ride: 5, stordito: 6, supplica: 7 }[this.st]; }
  draw(cx, cy) {
    const gm = this.gm, p = gm.p, X = this.c23 - cx, Y = this.y + this.h - cy + 1, m = this.muro, j = this.st === 'ride' ? Math.round(Math.abs(Math.sin(this.k * .28)) * 2) : this.st === 'muro' ? (this.k >> 3) & 1 : 0;
    if (this.st === 'scala' && this.k > 60) { const x = X - 16; g.save(); g.globalAlpha = .55; for (let i = 0; i < 34; i += 6) rect(x + i, Y, 4, 1, 'w'); g.restore(); } if (this.st === 'scala' && this.k <= 60) { g.save(); g.globalAlpha = .4; for (let y = Y + 4; y < PAV23 - cy; y += 8) { rect(X - 7, y, 4, 1, 'w'); rect(X + 3, y, 4, 1, 'w'); } g.restore(); }
    if (this.st === 'corda' && this.k >= 40) { const px = p.cx - cx, py = p.y + p.h * .55 - cy, y0 = Y - 30, n = 16, tesa = this.k % 40 < 22; g.save(); g.globalAlpha = .8; for (let i = 0; i < n; i += 1) { const u = i / n, x = X + this.face * 12 + (px - X - this.face * 12) * u, y = y0 + (py - y0) * u + (tesa ? Math.sin(this.t * 2 + i) : Math.sin(u * 3.14) * 8); if ((i + (this.t >> 2)) % 3) rect(x, y, 4, 1, 'w'); } g.restore(); for (let i = 0; i < this.fili; i++) rect(px - this.fili * 3 + i * 6, py - 30, 4, 4, 'y'); }
    if (m) { const x = m.x - cx, y = PAV23 - 46 - cy; g.save(); g.globalAlpha = m.toc > 0 ? .5 : .16; rect(x - 5, y, 10, 46, 'w'); g.globalAlpha = .8; const s = (this.t * 1.3) % 60; rect(x - 5, y + clamp(s, 0, 44), 10, 1, 'w'); for (const [a, b] of m.m) { rect(x + a - 1, y + b, 4, 4, 'w'); rect(x + a - 2, y + b - 2, 1, 2, 'w'); rect(x + a, y + b - 3, 1, 3, 'w'); rect(x + a + 2, y + b - 2, 1, 2, 'w'); } g.restore(); for (let i = 0; i < m.hp; i++) rect(x - m.hp * 3 + i * 6, y - 8, 4, 4, 'c'); }
    sprFeet('boss/mimo' + this.posa23(), X, Y - j, this.face < 0, this.flash & 2 ? PAL.w : null); if (this.st === 'stordito') for (let i = 0; i < 4; i++) { const a = this.t * .1 + i * 1.57; rect(X + Math.cos(a) * 20 - 1, Y - 56 + Math.sin(a) * 5, 3, 3, 'y'); }
  }
}
Object.assign(BOSSES, { mimo: [Mimo] });
Object.assign(BATTUTE, { mimo: [['IL GRAN MIMO', 'mimo0', '…'], ['DANTE', 'dante1', 'BUONASERA. LEI È IL BOSS?'], ['IL GRAN MIMO', 'mimo1', '…!'], ['VIRGILIO', 'virgilio1', 'HA FATTO VOTO DI SILENZIO. QUELLO CHE MIMA, QUI, ESISTE DAVVERO.'], ['DANTE', 'dante3', 'QUINDI SE FINGE UN MURO…'], ['VIRGILIO', 'virgilio2', 'TI ROMPI IL NASO. DI NUOVO.']] });
const ARENA23 = join([`
....................
....................
....................
....................
....................
....................
...===........===...
....................
....................
...S................
####################
####################`]);
PLUS.push({ id: 'mimo', hero: 'dante', extra: true, solaArena: true, arena: ARENA23, map: ARENA23, boss: 'mimo', signs: [], guide: [], music: 'cinema', name: 'IL GRAN MIMO', sub: 'BOSS: QUELLO CHE MIMA, ESISTE', biome: 'mercato', bg: 'sfondi/quinte', plat: 'pass_legno', spike: 'spine0', balla: ['boss/mimo5', 'comparse/gufo'], serve: s => s.level >= 4, come: 'FINISCI IL LIMBO' });
TROFEI.push(['mimo', 'SENZA PAROLE', 'BATTI IL GRAN MIMO', 'icone/m_inferno'], ['muro23', 'ERA APERTO', 'ROMPI UN MURO CHE NON C\'È', 'icone/specchio'], ['nido', 'ORNITOLOGO', 'RIPRENDI LA TUA ROBA DAL NIDO', 'icone/fiorino'], ['fantasma9', 'MEGLIO DI ME', 'BATTI IL TUO FANTASMA', 'icone/clessidra'], ['svenuto23', 'SVENUTO D\'ORO', 'VINCI LA GARA DI SVENIMENTI', 'icone/alloro']);

// I cartelli e la pellicola graffiata.
{
  const prima = Play.prototype.draw; Play.prototype.draw = function () {
    prima.call(this); const B = this.boss; if (!B || !B.muto23 || this.pause || this.scheda || this.rapida) return; const t = this.t, forte = B.dying ? Math.max(0, 1 - B.dying / 90) : 1; if (forte > 0) { g.save(); g.globalAlpha = .28 * forte; for (let i = 0; i < 3; i++) { const x = ((t * 37 >> 3) * (i + 3) * 53) % W; if ((t >> 3) + i & 1) rect(x, 17, 1, H, i ? 'w' : 'k'); } g.globalAlpha = .5 * forte; for (let i = 0; i < 4; i++) rect(((t >> 2) * 71 + i * 97) % W, 20 + ((t >> 2) * 43 + i * 61) % 150, 2, 2, 'k'); g.globalAlpha = (.04 + (t & 3 ? 0 : .05)) * forte; rect(0, 17, W, H, 'w'); g.restore(); }
    const C = B.cart; if (!C || this.talk) return; const L = wrap(C.s, 26), h = 18 + L.length * 11, k = Math.min(1, (C.t0 - C.t) / 6, C.t / 6), w = 232, y = 24; g.save(); g.globalAlpha = k; rect(160 - w / 2, y, w, h, 'k'); for (const q of [2, 4]) { rect(160 - w / 2 + q, y + q, w - q * 2, 1, 'e'); rect(160 - w / 2 + q, y + h - q - 1, w - q * 2, 1, 'e'); rect(160 - w / 2 + q, y + q, 1, h - q * 2, 'e'); rect(160 + w / 2 - q - 1, y + q, 1, h - q * 2, 'e'); } L.forEach((s, i) => textC(s, y + 10 + i * 11, 'e')); g.restore();
  };
}
