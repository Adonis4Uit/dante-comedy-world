// cop17.mjs : le otto copertine nuove sul telefono, con la barra stretta e con quella grande
import { tel } from './tel.mjs'; import fs from 'fs'; fs.rmSync('/tmp/shots', { recursive: true, force: true });
const { b, pg, err, foto } = await tel({ width: 393, height: 851 }, 2);
await foto('g', `async () => { DCW.save.borsa = { specchio: 2 }; vai(new DCW.Play(1, { tappa: 1 })); passi(20, () => { libero(); return []; }); S.p.partner = 'virgilio'; S.p.terz = 2; S.energia = { dante: 62 }; S.fac = null; passi(1); await new Promise(r => setTimeout(r, 1800)); }`);
for (const [i, s] of ['cerchi', 'porta', 'miniatura', 'pirata', 'spazio', 'drago', 'pizzeria', 'castello'].entries()) await foto(s, `() => { DCW.save.barra = '${i & 1 ? 'grande' : ''}'; DCW.save.skin = '${s}'; DCW.mettiPad(['timone', 'astronave', 'drago', 'gironi', 'bronzo'][${i % 5}]); DCW.fit(); DCW.disegna(); for (let k = 0; k < 40; k++) DCW.luci9(k + 80); }`);
console.log(err.slice(0, 3)); await b.close();
