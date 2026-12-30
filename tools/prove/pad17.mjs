// pad17.mjs : i pad con la levetta nuovi e i vestiti della barra, a 393x851 (uso: node tools/prove/pad17.mjs [pad…])
import { tel } from './tel.mjs'; import fs from 'fs'; fs.rmSync('/tmp/shots', { recursive: true, force: true }); const L = process.argv.slice(2).length ? process.argv.slice(2) : ['timone', 'astronave', 'drago', 'gironi', 'bronzo'], V = ['gironi', 'bronzo', 'codice', 'fiamme', 'cocito', 'marmo'];
const { b, pg, err, foto } = await tel({ width: 393, height: 851 }, 2);
await foto('g', `() => { DCW.save.borsa = { specchio: 2 }; vai(new DCW.Play(1, { tappa: 1 })); passi(20, () => { libero(); return []; }); S.p.partner = 'virgilio'; S.p.terz = 2; S.energia = { dante: 62 }; S.fac = null; passi(1); }`);
const S9 = ['pirata', 'spazio', 'drago', 'cerchi', 'porta', 'miniatura', 'pizzeria', 'castello'];
for (let i = 0; i < L.length; i++) await foto(L[i], `() => { DCW.save.vestebar = '${V[i % 6]}'; DCW.save.skin = '${S9[i]}'; DCW.mettiPad('${L[i]}'); DCW.fit(); S.energia = { dante: ${i & 1 ? 100 : 62} }; DCW.disegna(); for (let k = 0; k < 40; k++) DCW.luci9(k + 80); }`);
console.log(err.slice(0, 3)); await b.close();
