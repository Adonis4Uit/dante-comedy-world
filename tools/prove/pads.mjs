import { tel } from './tel.mjs'; const [w, h, da, a, pre] = process.argv.slice(2); import fs from 'fs'; fs.rmSync('/tmp/shots', { recursive: true, force: true });
const { b, pg, err, foto } = await tel({ width: +w || 360, height: +h || 780 }, 2);
await foto('gioco', `() => { DCW.save.borsa = { specchio: 2 }; DCW.save.armi = { fioretto: 1, esclamativo: 1 }; vai(new DCW.Play(1, { tappa: 1 })); passi(20, () => { libero(); return []; }); S.p.partner = 'virgilio'; S.p.terz = 2; S.energia = { dante: 62 }; S.fac = null; passi(1); }`);
const P = await pg.evaluate(() => DCW.PADS.map(p => p.id));
for (let i = +da || 0; i < Math.min(P.length, +a || 15); i++) await foto(P[i], `() => { DCW.mettiPad('${P[i]}'); S.energia = { dante: ${i % 3 === 1 ? 100 : 62} }; DCW.fit(); DCW.disegna(); DCW.luci9(${i * 5}); }`);
console.log(err.slice(0, 3)); await b.close();
