// Schermate con comandi touch, in orizzontale e in verticale, e prova dei tasti veri col dito.
import { apri } from './comune.mjs';
const out = process.argv[2] || '/tmp/shots';
for (const [nome, vp] of [['oriz', { width: 873, height: 393 }], ['vert', { width: 393, height: 780 }]]) {
  const { b, pg, err } = await apri(vp, { hasTouch: true, isMobile: true, deviceScaleFactor: 2.75 });
  await pg.waitForTimeout(3600); await pg.screenshot({ path: `${out}/${nome}_1.png` }); await pg.touchscreen.tap(vp.width / 2, nome === 'vert' ? 150 : 190); await pg.waitForTimeout(1700); await pg.screenshot({ path: `${out}/${nome}_2.png` });
  await pg.evaluate(() => { DCW.save.level = 3; DCW.app.scene = new DCW.Play(1); DCW.app.out = 0; DCW.app.next = null; DCW.app.scene.p.hasVirgil = true; }); await pg.waitForTimeout(400);
  const x0 = await pg.evaluate(() => DCW.app.scene.p.x); const box = await pg.locator('#tr').boundingBox(); const ja = await pg.locator('#ta').boundingBox();
  const cdp = await pg.context().newCDPSession(pg); const P = (bx, id) => ({ x: bx.x + bx.width / 2, y: bx.y + bx.height / 2, id });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [P(box, 1)] }); await pg.waitForTimeout(350); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [P(box, 1), P(ja, 2)] }); await pg.waitForTimeout(250); await pg.screenshot({ path: `${out}/${nome}_3.png` });
  const st = await pg.evaluate(() => ({ x: DCW.app.scene.p.x, y: DCW.app.scene.p.y, g: DCW.app.scene.p.ground })); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await pg.waitForTimeout(300); const vx = await pg.evaluate(() => DCW.pad.right);
  console.log(nome, 'camminata', Math.round(st.x - x0), 'px, in aria', !st.g, ', tasto rilasciato', !vx, err.slice(0, 3)); await b.close();
}
