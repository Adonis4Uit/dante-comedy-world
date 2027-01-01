// Il cabinato del computer a tante misure di finestra e con tante copertine: node tools/prove/pc28.mjs CARTELLA [copertine,...] [larghezza x altezza,...] [misura]
import { apri } from '../../tests/comune.mjs';
const [dir, cop = '', mis = '1678x906', quanto = ''] = process.argv.slice(2);
for (const m of mis.split(',')) {
  const [width, height] = m.split('x').map(Number), { b, pg, err } = await apri({ width, height });
  for (const c of cop.split(',')) {
    await pg.evaluate(([c, q]) => { const D = DCW; D.save.skin = c; D.save.misura = q; D.app.fit && D.app.fit(); }, [c, quanto]); await pg.waitForTimeout(900);
    const r = await pg.evaluate(() => { const q = id => { const r = document.getElementById(id).getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); }; return { gioco: q('schermo'), disegno: q('quadro9') }; }); console.log(m, c || '(di serie)', JSON.stringify(r), 'alto', (r.gioco[3] / height).toFixed(2));
    await pg.screenshot({ path: `${dir}/pc-${m}-${c || 'serie'}${quanto}.jpg`, type: 'jpeg', quality: 78 });
  }
  if (err.length) console.log(err); await b.close();
}
