// prima.mjs : la scelta della grafica alla prima apertura, sul telefono e al computer
import { tel } from './tel.mjs'; import fs from 'fs'; fs.rmSync('/tmp/shots', { recursive: true, force: true });
const { b, pg, err, foto } = await tel({ width: 1280, height: 720 }, 1), S = '#schermo';
await foto('a', `() => { DCW.save.grafica = 8; vai(new DCW.PrimaVolta(() => new DCW.Title(), 'nuovo')); passi(24); }`, S); await pg.waitForTimeout(1500);
await foto('b', `() => { passi(70); }`, S); await foto('c', `() => { DCW.press('right'); DCW.stepInput(); DCW.stepApp(); DCW.release('right'); passi(90); }`, S); await foto('d', `() => { DCW.press('right'); DCW.stepInput(); DCW.stepApp(); DCW.release('right'); passi(8); }`, S); await foto('e', `() => { passi(110); }`, S); await foto('f', `() => { DCW.press('a'); DCW.stepInput(); DCW.stepApp(); DCW.release('a'); passi(40); }`, S); await foto('g', `() => { passi(70); }`, S);
await foto('h', `() => { DCW.save.grafica = 16; DCW.save.level = 3; vai(new DCW.PrimaVolta(() => new DCW.Title(), 'aggiornato')); }`, S); await pg.waitForTimeout(300); await foto('i', `() => { passi(130); }`, S);
console.log(err.slice(0, 4)); await b.close();
