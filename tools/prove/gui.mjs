import { tel } from './tel.mjs'; import fs from 'fs'; fs.rmSync('/tmp/shots', { recursive: true, force: true }); const { b, pg, err, foto } = await tel({ width: 640, height: 360 }, 1);
await pg.evaluate(() => { DCW.save.grafica = 16; DCW.app.tocco = false; }); const S = '#schermo'; const n = await pg.evaluate(() => { const m = new DCW.Manuale(() => {}); return DCW.PAGINE ? DCW.PAGINE.length : 0; }); console.log(n);
for (const [k, t] of [[6, 40], [7, 100], [12, 40], [23, 90]]) await foto('g' + k, `() => { vai(new DCW.Manuale(() => {}, ${k})); passi(${t}); }`, S);
await foto('mus', `() => { const M = new DCW.Museo(() => {}); M.i = 15; vai(M); passi(20); }`, S); await foto('lon', `() => { vai(new DCW.Play(1, { arena: true })); for (let i = 0; i < 60; i++) { passi(20, k => window.S.talk && k === 10 ? ['a'] : []); if (window.S.scheda) break; } passi(20); }`, S);
console.log(err.slice(0, 3)); await b.close();
