// Salva una serie di schermate per controllo visivo. Uso: node tests/foto.mjs <cartella>
import { apri } from './comune.mjs';
const out = process.argv[2] || '/tmp/shots'; const { b, pg, err } = await apri();
const adv = n => pg.evaluate(n => { for (let i = 0; i < n; i++) { DCW.stepInput(); DCW.stepApp(); } }, n);
const key = k => pg.evaluate(k => { DCW.press(k); DCW.stepInput(); DCW.stepApp(); DCW.release(k); }, k);
await pg.evaluate(() => { DCW.ferma = true; });
const shot = async n => { await pg.evaluate(() => DCW.disegna()); await pg.locator('#schermo').screenshot({ path: `${out}/${n}.png` }); };
await adv(90); await shot('c1'); await adv(200); await shot('c2'); await key('a'); await adv(24);
const T = [[70, 60, 50, 60], [60, 70, 60, 70], [84, 80, 80], [70, 70, 70, 60], [70, 80, 60, 50], [100, 50, 60, 36, 20]]; let i = 0;
for (const p of T) { let s = 0; for (const d of p) { await adv(d); s += d; await shot('f' + String(i++).padStart(2, '0')); } const left = await pg.evaluate(() => { const c = DCW.app.scene, k = c.i; let n = 0; while (DCW.app.scene === c && c.i === k && !c.done && n < 500) { DCW.stepInput(); DCW.stepApp(); n++; } return n; }); }
console.log(err.slice(0, 5)); await b.close();
