import { createRequire } from 'module'; import path from 'path'; import { execSync } from 'child_process';
const req = createRequire(import.meta.url); let pw; try { pw = req('playwright'); } catch { pw = req(execSync('npm root -g').toString().trim() + '/playwright'); }
export async function apri(vp = { width: 960, height: 540 }, extra = {}, prima = null) {
  const file = 'file://' + path.resolve(import.meta.dirname, '../index.html') + '#prova';
  const b = await pw.chromium.launch(); const c = await b.newContext({ viewport: vp, ...extra }); const pg = await c.newPage(); const err = []; if (prima) await pg.addInitScript(prima);
  pg.on('pageerror', e => err.push(e.stack.slice(0, 500))); pg.on('console', m => m.type() === 'error' && !/ERR_FILE_NOT_FOUND/.test(m.text()) && err.push(m.text())); // i pacchetti di disegni si cercano prima accanto alla pagina, poi in museo/
  await pg.goto(file); await pg.waitForFunction(() => window.DCW); await pg.evaluate(() => { DCW.save.schede = 0; DCW.save.graficaScelta = 1; DCW.save.nointro9 = true; DCW.save.nospot = true; DCW.save.nofilm26 = true; }); return { b, pg, err };
}
