import { tel } from './tel.mjs'; import fs from 'fs'; fs.rmSync('/tmp/shots', { recursive: true, force: true }); const { b, pg, err, foto } = await tel({ width: 640, height: 360 }, 1);
await pg.evaluate(() => { DCW.save.schede = 0; DCW.save.grafica = 16; DCW.app.tocco = false; DCW.save.nointro9 = true; DCW.save.grado = 3; }); const S = '#schermo';
const via = (w, lv, n) => `() => { vai(new DCW.Play(${w === 'bea' ? 0 : 2}, { tappa: 1 })); window.S.t9ap = 1; const p = window.S.p; p.who = '${w}'; p.terz = 3; p.inv = 999; passi(30); p.unleash(${lv}); passi(${n}); }`;
await foto('d1', via('dante', 1, 170), S); await foto('d2', `() => passi(20)`, S); await foto('v1', via('virgilio', 1, 180), S); await foto('b1', via('bea', 1, 165), S); await foto('b2', via('bea', 2, 185), S); await foto('b3', `() => passi(40)`, S);
console.log(err.slice(0, 3)); await b.close();
