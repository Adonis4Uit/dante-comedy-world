// Niente deve stare per aria: costruisce tutte le tappe e controlla che arredi, persone e panni stesi abbiano terra sotto per tutta la larghezza.
import { apri } from './comune.mjs';
const { b, pg, err } = await apri();
const R = await pg.evaluate(() => {
  const D = DCW, out = [], L = []; for (let i = 0; i < 10; i++) for (let n = 1; n <= 3; n++) L.push([i + '-' + n, () => new D.Play(i, { tappa: n })]);
  for (const p of D.PLUS.filter(p => p.map && !p.scegli)) L.push(['p-' + p.id, () => new D.Play(p)]); for (const k of Object.keys(D.VIAGGI || {})) L.push(['v-' + k, () => new D.Play(D.VIAGGI[k])]);
  let tot = 0; for (const [id, fa] of L) { let gm; try { gm = fa(); } catch (e) { out.push(id + ' ERRORE ' + e.message); continue; } const wd = gm.wd; for (const s of wd.spawns) { const q = D.piede9 && D.piede9(s.c); if (!q) continue; tot++; if (s.storto && !gm.def.viaggio) out.push(`${id} ${s.c} ${q} x${Math.round(s.x / 16)} y${s.ty}`); } }
  return { out, tot };
});
console.log(R.tot, 'cose controllate'); for (const o of R.out) console.log('NO', o); console.log(err.slice(0, 2)); await b.close(); process.exit(R.out.length || err.length ? 1 : 0);
