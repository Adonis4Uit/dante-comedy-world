// Fotografa momenti di gioco: potenza della chitarra, buio, boss, mappa, bottega, galleria.
import { apri } from './comune.mjs';
const out = process.argv[2] || '/tmp/shots'; const { b, pg, err } = await apri(); await pg.evaluate(() => { DCW.ferma = true; });
let n = 0; const shot = async t => { await pg.evaluate(() => DCW.disegna()); await pg.locator('#schermo').screenshot({ path: `${out}/${String(n++).padStart(2, '0')}_${t}.png` }); };
const js = (f, a) => pg.evaluate(f, a); const adv = k => js(k => { for (let i = 0; i < k; i++) { DCW.stepInput(); DCW.stepApp(); } }, k);
const livello = (i, x, o = {}) => js(([i, x, o]) => { const gm = new DCW.Play(i, o); DCW.app.scene = gm; DCW.app.out = 0; DCW.gm = gm; if (x) { let y = 160; const tx = x; for (let t = 1; t < 12; t++) if (gm.wd.at(tx, t) === '#' && gm.wd.at(tx, t - 1) !== '#') { y = t * 16; break; } gm.p.place(tx * 16 + 8, y); gm.wd.updateCam(gm.p, true); gm.spawnNear(true); } }, [i, x, o]);
await livello(0, 30); await adv(30); await shot('paradiso'); await js(() => { DCW.gm.p.terz = 3; DCW.gm.p.hp = 2; });
await js(() => DCW.press('b')); await adv(40); await shot('carica1'); await adv(34); await shot('carica2'); await adv(34); await shot('carica3'); await js(() => DCW.release('b')); await adv(16); await shot('tr1'); await adv(40); await shot('tr2'); await adv(20); await shot('tr3'); await adv(35); await shot('tr4'); await adv(26); await js(() => { DCW.press('right'); DCW.press('a'); }); await adv(36); await shot('volo'); await js(() => { DCW.press('b'); }); await adv(8); await shot('volo2'); await js(() => { for (const k of ['right', 'a', 'b']) DCW.release(k); });
await livello(0, 30); await js(() => { DCW.gm.p.terz = 2; DCW.press('b'); }); await adv(72); await js(() => DCW.release('b')); await adv(16); await shot('infernale');
await livello(0, 186); await adv(5); await js(() => { DCW.press('right'); }); await adv(100); await shot('inseguimento'); await js(() => DCW.release('right'));
await livello(1, 12); await adv(20); await shot('selva'); await livello(1, 134); await js(() => { DCW.gm.p.hasVirgil = true; }); await adv(90); await shot('buio'); await js(() => DCW.press('c')); await adv(60); await js(() => DCW.release('c')); await shot('lanterna');
for (const k of [0, 1, 2]) { await livello(1, 0, { arena: true }); await js(k => { const g = DCW.gm; g.talk = null; g.bossI = k; g.nextBoss(); if (g.talk) { const d = g.talk.done; d(); } }, k); await adv(70 + k * 8); await shot('fiera' + k); }
await livello(2, 58); await adv(40); await shot('acheronte'); await livello(2, 0, { arena: true }); await adv(3); await shot('dialogo'); await js(() => { DCW.gm.talk = null; DCW.gm.nextBoss(); }); await adv(92); await shot('caronte'); await js(() => { DCW.gm.boss.hp = 7; }); await adv(30); await shot('sciopero');
await js(() => { DCW.gm.p.hp = 1; DCW.gm.p.inv = 0; DCW.gm.p.hurt(1, 1); }); await adv(80); await shot('svenuto');
console.log(err.slice(0, 6)); await b.close();
