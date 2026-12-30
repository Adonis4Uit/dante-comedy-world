// luci18.mjs : le luci attorno ai riquadri col telefono che ha la fascia in alto, con le quattro barre, e spente
import { tel } from './tel.mjs'; import fs from 'fs'; fs.rmSync('/tmp/shots', { recursive: true, force: true });
const { b, pg, err, foto } = await tel({ width: 393, height: 851 }, 2); await pg.addStyleTag({ content: '#bordi{padding:34px 0 0 0!important}' });
await pg.evaluate(async () => { const D = DCW; Object.assign(D.save, { grafica: 32, nointro9: true, schede: 0, graficaScelta: 1, wear: { dante: 'neon', virgilio: 'oro' } }); D.app.tocco = true; await D.accendiSuper(); D.rifai(); D.fit(); });
for (const [n, barra, skin, luci, l] of [['a', '', '', '', 3], ['b', 'grande', 'fumetto', '', 3], ['c', 'sotto', 'pirata', 'sopra', 1], ['d', 'liscia', 'drago', 'sotto', 5], ['e', 'grande', 'castello', 'no', 7]]) await foto(n, `async () => { const D = DCW; Object.assign(D.save, { barra: '${barra}', skin: '${skin}', luci: '${luci}' }); D.cambiaSkin(0); for (let j = 0; j < 40 && !D.tagli16.sala_t; j++) await new Promise(r => setTimeout(r, 100)); const gm = vai(new D.Play(${l}, { tappa: 1 })); gm.entrata = null; passi(90, () => { gm.talk = null; return []; }); D.fit(); D.disegna(); D.luci9(30); }`);
await foto('f', `async () => { DCW.apriScelta(true); DCW.luci9(30); }`);
console.log(err.slice(0, 3)); await b.close();
