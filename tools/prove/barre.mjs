import { tel } from './tel.mjs'; import fs from 'fs'; fs.rmSync('/tmp/shots', { recursive: true, force: true }); const { b, pg, err, foto } = await tel({ width: 393, height: 851 }, 2);
const G = `vai(new DCW.Play(1, { tappa: 1 })); passi(20, () => { libero(); return []; }); S.p.partner = 'virgilio'; S.p.terz = 2; S.energia = { dante: 62 }; S.fac = null; vaiA(900); passi(3);`;
await foto('sotto', `() => { DCW.save.barra = 'sotto'; DCW.fit(); ${G} }`); await foto('stretta', `() => { DCW.save.barra = 'stretta'; DCW.fit(); ${G} }`); await foto('scelta', `() => { DCW.save.barra = ''; DCW.apriScelta(true); }`);
await foto('conto', `() => { DCW.apriScelta(false); ${G} const e = S.wd.spawns.find(s => s.c === 'E'); vaiA(e.x - 40, e.y); passi(40, () => ['right']); passi(230, () => []); }`);
console.log(err); await b.close();
