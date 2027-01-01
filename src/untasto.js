// Tutto con un tasto (0.1.29): si gioca con un pulsante solo, qualunque sia, o toccando dove capita. L'eroe cammina e attacca da solo; chi gioca decide quando saltare e quando fermarsi. Nei menu la scelta scorre da sola.
import { pad, hit, rel, KEYS, save, sign } from './core.js';
import { sfx } from './audio.js';
import { app, Play, MapScene, Title } from './scenes.js';
import { LOW } from './actors.js';

export const GIRO29 = 54; // ogni quanto scorre la scelta nei menu: quasi un secondo
const U29 = { giu: false, t: 0, da: 0, s: null }, TUTTI29 = KEYS.filter(k => k !== 'start' && k !== 'borsa');
const premi29 = (k, colpo) => { pad[k] = true; if (colpo) hit[k] = true; };
export function unTasto29() {
  if (!save.unsolo29) return; const s = app.scene; if (app.fermo || app.next || !s) { U29.giu = true; return; } const giu = TUTTI29.some(k => pad[k]), colpo = giu && !U29.giu, su = !giu && U29.giu; U29.giu = giu; if (s !== U29.s) { U29.s = s; U29.t = 0; U29.da = 0; U29.muto = giu; }
  U29.da = giu ? U29.da + 1 : U29.da; const tenuto = U29.da; if (!giu) U29.da = 0; for (const k of TUTTI29) pad[k] = hit[k] = rel[k] = false; if (U29.muto) { if (!giu) U29.muto = false; return; }
  if (s instanceof Play && !s.pause && !s.domanda && !s.rapida && !s.scheda) { if (s.control && !s.talk && !s.win && !s.entrata && !s.taglio && !s.finale && !s.sguardi && !s.corsa && !s.p.dead && !s.volo) gioca29(s, giu, colpo); else { const G = s.uno29; if (G) G.salta = 0; if (colpo) premi29('a', true); } return; }
  // Nei menu: si aspetta la voce giusta e si preme. Tenendo premuto si torna indietro.
  const g9 = s instanceof Play; U29.t++; if (giu) { U29.t = 0; if (tenuto === 46) { premi29('b', true); U29.muto = true; } return; } if (su && tenuto < 46) { premi29('a', true); U29.t = 0; return; }
  if (U29.t % GIRO29 || s instanceof MapScene) return; if (g9 && s.pause) { s.pause.i = (s.pause.i + 1) % s.vociPausa().length; s.pause.si = 0; sfx('menu'); } else if (s instanceof Title && s.menu) { s.i = (s.i + 1) % s.opts().length; s.sure = false; sfx('menu'); } else if (s instanceof Title) return; else if (!g9 || s.domanda) hit.down = true;
}
// In partita.
function gioca29(gm, giu, colpo) {
  const p = gm.p, wd = gm.wd, G = gm.uno29 = gm.uno29 || { dir: 1, x: p.x, fermo: 0, prove: 0, giro: 0, sparo: 0, tieni: 0, salta: 0, auto: 0 }; if (!gm.detto29) { gm.detto29 = 1; gm.guidaV = { t: 420, r: ['unsolo29', 'UN TASTO SOLO: PREMI E SALTI, TIENI PREMUTO A TERRA E TI FERMI. IL RESTO LO FA DA SOLO.'] }; }
  const T = 16, at = (x, y) => wd.at(Math.floor(x / T), Math.floor(y / T)), vuoto = x => { for (let k = 0; k < 7; k++) { const tx = Math.floor(x / T), ty = Math.floor((p.feet + 2) / T) + k; if (wd.at(tx, ty) === 'w' || wd.at(tx, ty) === '^') return true; if (wd.regge(tx, ty)) return false; } return true; };
  // Salto: dura quanto si tiene premuto.
  if (colpo) { premi29('a', true); G.salta = 1; G.tieni = 0; G.via = 26; } if (!giu) { if (p.ground) G.salta = 0; G.tieni = 0; } else if (G.salta) { if (p.ground && !colpo) G.tieni++; else if (!p.ground) G.tieni = 0; if (G.tieni < 3) pad.a = true; }
  if (G.via > 0) G.via--; if (G.tieni === 190) { hit.start = true; G.tieni = 0; G.salta = 0; return; } const sta = G.tieni > 8;
  if (G.auto > 0) { G.auto--; pad.a = true; }
  // Dove si va: avanti, oppure attorno al capo del cerchio.
  let dir = G.dir, mira = null, md = 1e9; const B = gm.boss && !gm.boss.pass ? (gm.boss.parti || [gm.boss]).filter(q => !q.gone) : []; for (const q of B) { const d = q.x + q.w / 2 - p.cx; if (Math.abs(d) < md) { md = Math.abs(d); mira = q; } }
  if (mira) { const d = mira.x + mira.w / 2 - p.cx; dir = md > 118 ? sign(d) : md < 52 ? -sign(d) || 1 : 0; if (!dir && p.face !== sign(d)) dir = sign(d); } else { for (const e of wd.ents) { if (!e.enemy || e.gone || e.ghost || e.morto || e.innocuo) continue; const d = e.x + e.w / 2 - p.cx; if (sign(d) === (dir || p.face) && Math.abs(d) < 104 && Math.abs(e.y + e.h - p.feet) < 46 && Math.abs(d) < md) { md = Math.abs(d); mira = e; } } }
  if (mira && md < 150 && --G.sparo <= 0) { premi29('b', true); G.sparo = 24; } if (sta) dir = 0;
  // Sul ciglio aspetta chi gioca. Nelle strettoie si abbassa da solo.
  if (dir && p.ground && !p.ride && !(G.via > 0) && !p.low && vuoto(p.cx + dir * 11) && !gm.boss) { G.ciglio = (G.ciglio | 0) + 1; dir = 0; G.fermo = 0; } else G.ciglio = 0;
  if (p.low && !p.canStand()) pad.down = true; else if (dir && p.ground && !wd.fits(p.x + dir * 7, p.feet, p.w, p.h) && wd.fits(p.x + dir * 7, p.feet, p.w, LOW)) pad.down = true;
  if (dir && p.ground) { if (Math.abs(p.x - G.x) < .25) G.fermo++; else { if (Math.abs(p.x - G.x) > .6) G.prove = Math.max(0, G.prove - .02); G.fermo = 0; } } G.x = p.x;
  if (G.fermo > 16 && p.ground) {
    G.fermo = 0; const c = [at(p.cx + dir * 14, p.feet - 6), at(p.cx + dir * 14, p.feet - 20)];
    if (c.includes('Δ') && !wd.porta) { wd.porta = wd.bloccata = true; sfx('leva'); gm.pop(p.cx, p.y - 16, 'LA PORTA HA CAPITO. SI APRE DA SOLA.', 'y'); } else if (c.includes('D') && gm.def.needObol && !gm.obol) { gm.obol = true; gm.pop(p.cx, p.y - 16, 'L\'OBOLO LO ANTICIPA VIRGILIO.', 'c'); }
    else if (++G.prove > 7) { G.prove = 0; G.dir = -G.dir; G.giro = 200; } else if (!p.low) { hit.a = pad.a = true; G.auto = 22; G.via = 26; }
  }
  if (G.giro > 0 && --G.giro === 0) G.dir = 1; if (dir) pad[dir > 0 ? 'right' : 'left'] = true;
}
