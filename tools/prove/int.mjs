import { tel } from './tel.mjs'; import fs from 'fs'; fs.rmSync('/tmp/shots', { recursive: true, force: true }); const { b, pg, err, foto } = await tel({ width: 640, height: 360 }, 1);
await pg.evaluate(() => { DCW.save.grafica = 16; DCW.app.tocco = false; }); const S = '#schermo';
await foto('i1', `() => { vai(new DCW.Intervista(() => {}, 'nemici/cuoco0')); passi(120); }`, S);
await foto('i2', `() => { passi(200, k => k === 5 ? ['a'] : k === 40 ? ['a'] : []); }`, S);
await foto('i3', `() => { passi(200, k => k === 5 ? ['a'] : k === 40 ? ['a'] : []); passi(200, k => k === 5 ? ['a'] : k === 40 ? ['a'] : []); }`, S);
await foto('grado', `() => { vai(new DCW.SceltaGrado(() => {}, () => {})); passi(40); }`, S);
console.log(err.slice(0, 3)); await b.close();
