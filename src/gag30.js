// Le gag del cartone (0.1.30): il terreno fa l'onda, la bocca nel prato ti sputa in alto, dal cielo cadono incudini e pianoforti, la mano del disegnatore aggiunge monete o cancella un nemico,
// il gancio da teatro porta via chi recita male, e chi salta sulla battuta salta più in alto. Solo nella grafica Rubber hose; si spengono dalle opzioni.
import { g, W, save, clamp, sign, rnd, cartone, apparecchia, SUP, prontaS } from './core.js';
import { Play } from './scenes.js';
import { ITEM, Item } from './actors.js';
import { sfx } from './audio.js';
import { battito30, INK30, onde30, schiaccia30 } from './cartone.js';
import { figura30 } from './luna30.js';
import { vera27, quieto27 } from './nuove27.js';
import { piano29 } from './nuove29.js';
import { dice30 } from './divi30.js';

const uno30 = L => L[Math.floor(rnd(L.length))];
const libero30 = (wd, tx, ty, n) => { for (let i = 1; i <= n; i++) if (ty - i >= 0 && wd.at(tx, ty - i) !== '.') return false; return true; };
// Dove comincia il terreno sotto a un punto.
const suolo30 = (wd, x, y) => { const tx = Math.floor(x / 16); for (let ty = Math.max(0, Math.floor(y / 16)); ty < wd.h; ty++) if (wd.at(tx, ty) === '#') return ty * 16; return null; };
const moneta30 = (gm, x, y, vx = 0, vy = 0) => gm.wd.ents.push(new Item({ c: '$', x, y, temp: true }, ITEM.$, vx || vy ? [vx, vy] : undefined));
const nemico30 = gm => gm.wd.ents.filter(e => e.enemy && !e.boss && !e.gone && !e.hero && e.hp < 5 && Math.abs(e.x - gm.p.cx) < 130 && e.x > gm.wd.cam.x + 10 && e.x < gm.wd.cam.x + W - 30).sort((a, b) => Math.abs(a.x - gm.p.cx) - Math.abs(b.x - gm.p.cx))[0];
function via30(gm, e) { e.gone = true; e.s.dead = true; gm.add(100); }

const GAG30 = {
  // L'ombra segue chi gioca, poi si ferma: da lì si scappa. Chi resta sotto diventa una fisarmonica, ma non perde cuori.
  incudine: {
    va: gm => { const ty = suolo30(gm.wd, gm.p.cx, gm.p.feet - 2); return ty !== null && libero30(gm.wd, Math.floor(gm.p.cx / 16), Math.floor(ty / 16), 6) ? { x: gm.p.cx, suolo: ty, y: gm.p.feet - 240, vy: 0, piano: rnd() < .4 } : null; },
    passo(gm, G) {
      const p = gm.p, k = G.k; if (k < 58) { const ty = suolo30(gm.wd, p.cx, p.feet - 2); if (ty !== null && Math.abs(ty - G.suolo) < 4 && libero30(gm.wd, Math.floor(p.cx / 16), Math.floor(ty / 16), 6)) G.x += clamp(p.cx - G.x, -2.1, 2.1); if (k === 6) { sfx('fionda'); dice30(gm, G.x, G.suolo - 70, G.piano ? 'OCCHIO AL PIANO!' : 'OCCHIO IN ALTO!', 'y'); } return true; }
      if (!G.giu) { G.vy += .55; G.y += G.vy; if (G.y >= G.suolo) { G.y = G.suolo; G.giu = k; gm.wd.shake = 14; sfx(G.piano ? 'riff' : 'boom'); onde30.push({ x: G.x, t: 0, f: 1.6 }); for (const d of [-1, 1]) gm.wd.part(G.x + d * 20, G.suolo, d * 1.2, -.2, 22, { f: 'fumo' }); const l = G.piano ? 27 : 20; if (Math.abs(p.cx - G.x) < l && Math.abs(p.feet - G.suolo) < 26 && !p.dead) { schiaccia30.chi = p.who; schiaccia30.n = 104; p.vx = 0; sfx('gomma'); dice30(gm, p.cx, p.y - 20, { dante: 'SONO DIVENTATO UN SONETTO. CORTO.', bea: 'AHIA! E NON HO FIRMATO NIENTE!', virgilio: 'SONO PIATTO. COME LA TUA METRICA.' }[p.who] || 'AHIA!', 'w'); } else { dice30(gm, G.x, G.suolo - 50, uno30(['MANCATO!', 'PER UN PELO. DI NASO.', 'CI RIPROVO DOMANI.']), 'y'); for (let i = 0; i < (G.piano ? 4 : 2); i++) moneta30(gm, G.x + rnd(20) - 10, G.suolo - 20, rnd(3) - 1.5, -3 - rnd(1.5)); } } return true; }
      return k - G.giu < 62;
    },
    disegna(gm, G, cx, cy) {
      const X = G.x - cx, Y = G.suolo - cy, q = G.giu ? 1 : Math.min(1, G.k / 58), f = G.piano ? [6, 7] : [4, 5]; if (!G.giu) { g.save(); g.globalAlpha = .25 + q * .45; g.fillStyle = INK30; g.beginPath(); g.ellipse(X, Y, (G.piano ? 26 : 20) * (.3 + q * .7), 3.4 * (.4 + q * .6), 0, 0, 7); g.fill(); g.restore(); }
      const a = G.giu ? G.k - G.giu : 0, s = a < 12 && G.giu ? Math.sin(a * .8) * .16 * (1 - a / 12) : 0; if (G.k > 50) figura30('gag' + f[G.giu ? 1 : 0], X, G.y - cy + 1, false, 1 + s, 1 - s, 0, false, a > 48 ? Math.max(0, 1 - (a - 48) / 14) : 1);
    },
  },
  // La mano con la matita disegna cinque monete in fila.
  matita: {
    va: gm => { const x = gm.p.cx + gm.p.face * 46, ty = suolo30(gm.wd, x, gm.p.feet - 20); return ty !== null && Math.abs(ty - gm.p.feet) < 20 && libero30(gm.wd, Math.floor(x / 16), Math.floor(ty / 16), 5) ? { x, d: gm.p.face, y: ty - 46, m: 0 } : null; },
    passo(gm, G) { const k = G.k; if (k === 20) dice30(gm, G.x, G.y - 40, 'UN MOMENTO. QUI MANCA QUALCOSA.', 'w'); if (k > 34 && k < 110) { const u = (k - 34) / 76; G.px = G.x + G.d * u * 76; G.py = G.y - Math.sin(u * Math.PI) * 20; if (k % 15 === 5 && G.m < 5) { G.m++; moneta30(gm, G.px, G.py + 6); sfx('plin'); gm.wd.burst(G.px, G.py, 4); } } if (k === 112) dice30(gm, G.px, G.y - 40, 'ECCO. NON DITELO AL REGISTA.', 'y'); return k < 150; },
    disegna(gm, G, cx, cy) { const k = G.k, e = k < 34 ? (34 - k) * 5 : k > 112 ? (k - 112) * 5 : 0; figura30('gag0', (G.px || G.x) - cx + 14, (G.py || G.y) - cy + 4 - e, false, 1, 1, Math.sin(k * .5) * .05); },
  },
  // La gomma: sbaglia e cancella un nemico.
  gomma: {
    va: gm => { const e = nemico30(gm); return e ? { e, x: e.x + e.w / 2, y: e.y + e.h } : null; },
    passo(gm, G) { const k = G.k, e = G.e; if (e.gone && !G.via) return false; if (!G.via) { e.fermo = 4; G.x = e.x + e.w / 2; G.y = e.y + e.h; } if (k > 30 && k < 74) { if (k % 8 === 0) { sfx('struscia'); gm.wd.part(G.x + rnd(16) - 8, G.y - rnd(20), rnd(2) - 1, -.4, 20, { c: 'p', s: 2, g: .1 }); } } if (k === 74) { G.via = 1; via30(gm, e); sfx('svanisce'); dice30(gm, G.x, G.y - 44, uno30(['ERRORE DI DISEGNO.', 'QUESTO ERA STORTO.', 'OPS. ERA IMPORTANTE?']), 'w'); } return k < 110; },
    disegna(gm, G, cx, cy) { const k = G.k, e = k < 30 ? (30 - k) * 6 : k > 76 ? (k - 76) * 6 : 0; figura30('gag1', G.x - cx + 10 + (k > 30 && k < 74 ? Math.sin(k * .9) * 7 : 0), G.y - cy - 4 - e, false); },
  },
  // Il gancio da teatro: «fuori!».
  gancio: {
    va: gm => { const e = nemico30(gm); if (!e) return null; const d = e.x > gm.p.cx ? 1 : -1; return { e, d, x: d > 0 ? gm.wd.cam.x + W + 50 : gm.wd.cam.x - 50 }; },
    passo(gm, G) { const e = G.e, ex = e.x + e.w / 2; if (!G.preso) { if (e.gone) return false; e.fermo = 4; G.x += (ex - G.x) * .14; if (Math.abs(ex - G.x) < 5) { G.preso = G.k; sfx('trombetta'); dice30(gm, ex, e.y - 20, uno30(['FUORI!', 'IL PROSSIMO!', 'GRAZIE, LE FAREMO SAPERE.']), 'y'); } return G.k < 200; } G.x += G.d * 5; e.fermo = 4; e.x = G.x - e.w / 2; if (G.x < gm.wd.cam.x - 60 || G.x > gm.wd.cam.x + W + 60) { via30(gm, e); return false; } return true; },
    disegna(gm, G, cx, cy) { const Y = G.e.y + G.e.h * .7 - cy + 8; figura30('gag12', G.x - cx + G.d * 24, Y, G.d > 0); },
  },
};
// La bocca del prato: una o due per tappa, su un pezzo piatto col cielo libero sopra.
function metti30(gm) {
  const wd = gm.wd, L = piano29(gm, 12, wd.w - 12, 3).filter(([a, ty]) => [0, 1, 2].every(i => libero30(wd, a + i, ty, 8)) && !(gm.divi30 || []).some(v => Math.abs(v.x - a * 16 - 24) < 90) && ![gm.scala29, gm.zia29].some(q => q && Math.abs(q.x + (q.w || 0) / 2 - a * 16) < 140)), B = [];
  for (let i = 0; i < 2; i++) { const Z = L.filter(([a]) => a >= wd.w * i / 2 && a < wd.w * (i + 1) / 2 && !B.some(b => Math.abs(b.x - a * 16) < 200)); if (Z.length && rnd() < .8) { const [a, ty] = uno30(Z); B.push({ x: a * 16 + 24, y: ty * 16, f: 8, k: 0 }); } } return B;
}
const SPUTA30 = ['PTU!', 'BURP! SCUSI.', 'SAPEVI DI TERZINA.', 'TROPPO NASO.'];
function passoGag30(gm) {
  const wd = gm.wd, p = gm.p; for (let i = onde30.length - 1; i >= 0; i--) if (++onde30[i].t > 46) onde30.splice(i, 1); if (schiaccia30.n > 0) { schiaccia30.n--; if (gm.control && schiaccia30.n > 24) p.vx *= .5; }
  // Atterrare pesante fa l'onda, in tutti i livelli del cartone.
  if (p.ground && !gm.terra30 && gm.caduta30 > 3.2) { onde30.push({ x: p.cx, t: 0, f: Math.min(1.5, gm.caduta30 / 4) }); if (gm.caduta30 > 4.4 && vera27(gm) && quieto27(gm) && rnd() < .14) { gm.pop(p.cx, p.feet + 14, uno30(['EHI! QUI SI DORME!', 'PIANO, PIANO…', 'RONF… CHI È?']), 'l'); sfx('voce3'); } }
  // Il salto a tempo: chi stacca sulla battuta va più in alto.
  if (gm.terra30 && !p.ground && p.vy < -3.4 && !p.bounced && gm.control && !save.nogag30) { const u = battito30().u; if (u < .17 || u > .83) { p.vy *= 1.07; gm.ritmo30 = (gm.ritmo30 | 0) + 1; for (const d of [-1, 1]) wd.part(p.cx + d * 6, p.feet, d * .9, -.6, 20, { c: 'y', s: 2, g: .08 }); if (gm.ritmo30 % 4 === 0) { gm.pop(p.cx, p.y - 16, uno30(['CHE RITMO!', 'A TEMPO!', 'ORCHESTRA, SEGUITELO!']), 'y'); moneta30(gm, p.cx, p.y - 20, p.face, -3); sfx('terzina'); } } else gm.ritmo30 = 0; }
  gm.terra30 = p.ground; gm.caduta30 = p.ground ? 0 : Math.max(gm.caduta30 || 0, p.vy); if (save.nogag30 || !vera27(gm)) return;
  if (!gm.bocche30) { apparecchia(['cart/gag0']); gm.bocche30 = metti30(gm); gm.gagT30 = 520 + rnd(400); }
  for (const b of gm.bocche30) {
    b.k++; const d = Math.abs(p.cx - b.x), su = !p.dead && p.feet > b.y - 13 && p.feet < b.y + 4; if (b.f === 10) { if (b.k > 40) { b.f = 8; b.k = 0; } continue; } b.f = d < 62 && Math.abs(p.feet - b.y) < 90 ? 9 : 8;
    if (d < 15 && su && p.vy >= 0 && gm.control && !p.ride) { b.f = 10; b.k = 0; p.vy = -6.9; p.ground = false; p.bounced = true; p.jumps = 0; onde30.push({ x: b.x, t: 0, f: 1.4 }); sfx('molla'); for (const s of [-1, 1]) wd.part(b.x + s * 8, b.y - 14, s * .8, -1.4, 24, { f: 'fumo' }); if (rnd() < .5) gm.pop(b.x, b.y - 46, uno30(SPUTA30), 'w'); }
  }
  const G = gm.gag30; if (G) { G.k++; if (!GAG30[G.n].passo(gm, G)) { gm.gag30 = null; gm.gagT30 = 900 + rnd(800); } return; }
  // Il tempo passa sempre, poi si aspetta il momento buono (0.1.33: prima, con qualcuno che parlava, non partivano quasi mai).
  if (gm.rul33 || !quieto27(gm)) return; if (gm.gagT30 > 0) { gm.gagT30--; gm.gagA30 = 0; return; } gm.gagA30 = (gm.gagA30 | 0) + 1;
  if (p.ground && !p.ride && !(p.angel > 0) && (!(gm.facT > 0) || gm.gagA30 > 260)) { const n = uno30(Object.keys(GAG30).filter(k => k !== gm.ultGag30)), q = GAG30[n].va(gm); if (q) { gm.ultGag30 = n; gm.gag30 = Object.assign(q, { n, k: 0 }); } else gm.gagT30 = 40; }
}
// Le bocche stanno dietro alle persone, le cose che cadono davanti.
function sottoGag30(gm, cx, cy) { if (!gm.bocche30 || save.nogag30) return; const B = battito30(), s = Math.sin(B.u * 6.283) * .05; for (const b of gm.bocche30) { const X = b.x - cx; if (X < -50 || X > W + 50) continue; const k = b.f === 10 ? Math.sin(b.k * .5) * .2 * Math.max(0, 1 - b.k / 30) : s; figura30('gag' + b.f, X, b.y - cy + 3, false, .92 * (1 - k), .92 * (1 + k)); } }
function sopraGag30(gm, cx, cy) { if (gm.gag30) GAG30[gm.gag30.n].disegna(gm, gm.gag30, cx, cy); }
// Per le prove: la gag che serve, subito.
export function gagOra30(gm, n) { const q = GAG30[n].va(gm); if (q) gm.gag30 = Object.assign(q, { n, k: 0 }); return !!q; }
{ const passo = Play.prototype.step; Play.prototype.step = function (...a) { const r = passo.apply(this, a); if (cartone() && !this.pausa) passoGag30(this); return r; }; Play.prototype.sottoGag30 = function (cx, cy) { if (cartone()) sottoGag30(this, cx, cy); }; Play.prototype.sopraGag30 = function (cx, cy) { if (cartone()) sopraGag30(this, cx, cy); }; }
