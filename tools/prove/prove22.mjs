// prove22.mjs : cose della 0.1.22 una per una (gargoyle, scudo, alloro, colpo carico, compagno, minigiochi). Foto in /tmp/shots. Uso: node tools/prove/prove22.mjs [8|16|32]
import { tel } from './tel.mjs'; import fs from 'fs'; fs.rmSync('/tmp/shots', { recursive: true, force: true }); const gr = +(process.argv[2] || 32), { b, pg, err, foto } = await tel({ width: 1280, height: 720 }, 1), S = '#schermo';
await pg.evaluate(async gr => { const D = DCW; D.app.tocco = false; Object.assign(D.save, { grafica: gr, nointro9: true, schede: 0, graficaScelta: 1 }); if (gr === 32) await D.accendiSuper(); D.fit(); window.gioca = (i, n = 1) => { const gm = vai(new D.Play(i, { tappa: n })); gm.entrata = null; gm.p.place(250, 150); gm.wd.updateCam(gm.p, true); for (let k = 0; k < 20; k++) { passi(1); gm.talk = null; } const via = () => { for (const q of gm.wd.spawns) if (gm.wd.ents.some(e => e.enemy && e.s === q) || D.MAKE[q.c] && /new Enemy|walker/.test(String(D.MAKE[q.c]))) q.dead = true; gm.wd.ents = gm.wd.ents.filter(e => !e.enemy); gm.p.inv = 0; }; via(); return gm; }; }, gr);
await foto('scudo', `() => { const gm = gioca(1); gm.p.who = 'virgilio'; gm.p.partner = 'dante'; gm.p.guard = 3; gm.p.guardT = 600; passi(30); }`, S);
await foto('alloro', `() => { const gm = gioca(1); gm.p.shield = true; passi(30); }`, S);
await foto('giu', `() => { const gm = gioca(1); gm.p.partner = 'virgilio'; passi(40, () => ['right']); passi(30, () => ['down']); gm.talk = null; DCW.disegna(); }`, S);
await foto('giubea', `() => { const gm = gioca(1); gm.p.who = 'virgilio'; gm.p.partner = 'dante'; passi(40, () => ['right']); passi(30, () => ['down']); gm.talk = null; DCW.disegna(); }`, S);
await foto('carica', `() => { const gm = gioca(1); passi(60, k => ['b']); }`, S);
await foto('scheda', `() => { const gm = gioca(1); DCW.scheda(gm, 'sch_carica'); passi(40); }`, S);
for (const [k, v] of [['gdestra', 1], ['gsinistra', -1]]) await foto(k, `() => { const D = DCW, gm = gioca(1), p = gm.p; const e = D.MAKE['ლ']({ c: 'ლ', x: p.cx + ${v} * -50, y: 150, tx: 0, ty: 0 }); gm.wd.ents.push(e); p.face = ${v}; p.inv = 999; passi(24); window.garg = e; }`, S);
for (let i = 0; i < 4; i++) await foto('posa' + i, `() => { const p = S.p, e = window.garg; p.inv = 999; p.face = Math.sign(p.cx - e.x) || 1; passi(24); p.face = -p.face; e.k = 30; passi(3); }`, S);
await foto('sala', `() => { vai(DCW.apriGioco('muro', () => S)); passi(20); passi(1, () => ['a']); passi(20); }`, S);
await foto('salap', `() => { S.ferma = true; passi(4); }`, S);
console.log(err.slice(0, 5)); await b.close();
