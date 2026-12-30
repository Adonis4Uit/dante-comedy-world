// prima18.mjs : la scelta della grafica dopo un aggiornamento e alla prima apertura, sul telefono (con la fascia in alto), sdraiato e al computer
import { tel } from './tel.mjs'; import fs from 'fs'; fs.rmSync('/tmp/shots', { recursive: true, force: true });
for (const [n, vp, dsf] of [['tel', { width: 393, height: 851 }, 2], ['pc', { width: 1280, height: 720 }, 1]]) {
  const { b, pg, err, foto } = await tel(vp, dsf); await pg.addStyleTag({ content: '#bordi{padding:' + (n === 'tel' ? 34 : 0) + 'px 0 0 0!important}' });
  await pg.evaluate(async () => { const D = DCW; Object.assign(D.save, { grafica: 8, vers: '0.1.17' }); D.app.tocco = innerWidth < 900; await D.accendiSuper(); D.fit(); });
  for (const [k, i, nuovo] of (n === 'tel' ? [['a', 0, 0], ['b', 1, 0], ['c', 2, 0], ['d', 2, 1]] : [['a', 0, 0], ['b', 1, 0], ['c', 2, 0]])) await foto(n + k, `async () => { const D = DCW; const s = vai(new D.PrimaVolta(() => new D.Title(), ${nuovo ? "'nuovo'" : "'agg'"})); for (let j = 0; j < 30 && !s.pronta; j++) await new Promise(r => setTimeout(r, 100)); passi(150); s.scegli(${i}); passi(${n === 'tel' ? 130 : 110}); D.luci9(30); }`);
  console.log(n, err.slice(0, 3)); await b.close();
}
