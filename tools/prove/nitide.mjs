// nitide.mjs : le illustrazioni nitide della 0.1.22 (sigla, primi piani, speciali, combo finale, caricamento). Foto in /tmp/shots. Uso: node tools/prove/nitide.mjs
import { tel } from './tel.mjs'; import fs from 'fs'; fs.rmSync('/tmp/shots', { recursive: true, force: true }); const { b, pg, err, foto } = await tel({ width: 1280, height: 720 }, 1), S = '#schermo';
await pg.evaluate(async () => { const D = DCW; D.app.tocco = false; Object.assign(D.save, { grafica: 32, nointro9: true, schede: 0, graficaScelta: 1 }); await D.accendiSuper(); D.fit(); });
const attesa = () => pg.waitForTimeout(900);
await pg.evaluate(() => { vai(new DCW.Sigla(() => S)); passi(1); }); await attesa();
for (let i = 0; i < 9; i++) await foto('sigla' + i, `() => { S.t = 160 + ${i} * 80 + 40; passi(1); }`, S);
await pg.evaluate(() => { const gm = vai(new DCW.Play(1, { tappa: 1 })); gm.entrata = null; passi(30); });
for (const [w, L] of [['dante', ['commedia', 'svenimento', 'cerchi', 'duetto']], ['virgilio', ['cavallo', 'lezione', 'comitiva']], ['bea', ['concerto', 'arpe', 'tuffo2']]]) for (const id of L) {
  await pg.evaluate(([w, id]) => { const D = DCW, gm = S; gm.talk = null; gm.scenaSp = null; gm.spec = null; gm.p.who = w; const q = D.SPECIALI[w].find(z => z.id === id); D.save.visteSp = {}; gm.scenaSp = { q, w, t: 0, dur: 150, prima: true }; passi(18); }, [w, id]); await attesa(); await foto('sp_' + id, `() => { S.scenaSp && (S.scenaSp.t = 60); passi(1); }`, S);
}
for (const w of ['dante', 'virgilio', 'bea']) { await pg.evaluate(w => { const gm = S; gm.scenaSp = null; gm.spec = null; gm.p.who = w; DCW.save.superViste = {}; gm.pianoT = 0; gm.taglio = null; gm.primoPiano(w, 1); passi(3); }, w); await attesa(); await foto('tg_' + w, `() => { passi(16); }`, S); }
await pg.evaluate(() => { const l = vai(new DCW.Loading()); l.p = 99; passi(1); }); await attesa(); await foto('carica', `() => { passi(1); }`, S);
console.log(err.slice(0, 5)); await b.close();
