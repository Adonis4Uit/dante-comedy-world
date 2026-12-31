// sala.mjs : il cabinato del computer. node tools/prove/sala.mjs 1920x1080 skin[,skin…] [grafica] [misura] — foto in /tmp/shots
import { apri } from '../../tests/comune.mjs'; import fs from 'fs';
const [W, H] = (process.argv[2] || '1920x1080').split('x').map(Number), L = (process.argv[3] || 'drago').split(','), gr = +(process.argv[4] || 32), mis = process.argv[5] || ''; fs.rmSync('/tmp/shots', { recursive: true, force: true }); fs.mkdirSync('/tmp/shots');
const { b, pg, err } = await apri({ width: W, height: H }, { deviceScaleFactor: 1 });
await pg.evaluate(async ([gr, mis]) => { const D = DCW; D.save.grafica = gr; D.save.misura = mis; D.save.schede = 0; if (gr === 32) await D.accendiSuper(); D.fit(); const gm = D.app.scene = new D.Play(1, { tappa: 1 }); D.app.next = null; for (let i = 0; i < 200; i++) { D.stepInput(); gm.step(); } gm.scheda = null; gm.talk = null; }, [gr, mis]);
for (const [i, k] of L.entries()) { await pg.evaluate(k => { DCW.save.skin = k === 'sala' ? '' : k; DCW.fit(); }, k); await pg.waitForTimeout(900); await pg.screenshot({ path: `/tmp/shots/${String(i).padStart(2, '0')}_${k}.png` }); }
console.log(err.slice(0, 3)); await b.close(); process.exit(0);
