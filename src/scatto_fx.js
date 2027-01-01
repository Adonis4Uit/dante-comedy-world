// Quello che ci si lascia dietro correndo a super velocità (0.1.26): parole per Dante, fiamme e note per Beatrice, dignità per Virgilio.
import { rnd } from './core.js';
import { sfx } from './audio.js';

const LETTERE26 = 'AAAAHPERMESSO', rosa = ['p', 'y', 'w'];
export function spruzzi26(p, gm, t) {
  const wd = gm.wd, d = p.face, X = p.cx - d * 8; if (p.ground && t % 5 === 0) wd.part(X, p.feet, -d * .6, -.3 - rnd(.3), 16, { f: 'fumo' }); if (p.ground && t % 11 === 0) sfx('passo26');
  if (p.who === 'dante') { if (t % 9 === 0) wd.part(X, p.y + 4 + rnd(8), -d * (1 + rnd(.6)), -.5 - rnd(.5), 30, { ch: LETTERE26[(t / 9 | 0) % LETTERE26.length], c: 'y' }); }
  else if (p.who === 'bea') { if (t % 2 === 0) wd.part(X, p.feet - 2 - rnd(4), -d * (.4 + rnd(.8)), -.5 - rnd(.7), 18, { c: rosa[(t >> 1) % 3], s: 3 }); if (t % 14 === 0) wd.part(X, p.y + 6, -d * .9, -.9, 32, { f: 'nota' }); }
  else if (t % 20 === 0) wd.part(X, p.y + 2, -d * .8, -.5, 30, { ch: (t / 20 | 0) % 2 ? '…' : '!', c: 'w' });
}
