// ep19.mjs : gli eventi della 0.1.19 (la grafica impazzisce). node tools/prove/ep19.mjs [32|16|8] [nome...]
import { tel } from './tel.mjs'; import fs from 'fs'; const gr = +(process.argv[2] || 32), solo = process.argv.slice(3); fs.mkdirSync('/tmp/shots', { recursive: true }); const { b, pg, err } = await tel({ width: 640, height: 360 }, 2);
await pg.evaluate(async gr => { const D = DCW; Object.assign(D.save, { grafica: gr, nointro9: true, schede: 0, graficaScelta: 1, noepoche: true }); D.app.tocco = false; await D.accendiSuper(); D.rifai(); D.fit(); window.scena = (i, tp, dx = 0) => { const gm = vai(new D.Play(i, { tappa: tp })); gm.entrata = null; gm.wd.ents = gm.wd.ents.filter(e => !e.foe); passi(40, () => { gm.talk = null; return []; }); gm.p.x += dx; passi(10, () => { gm.talk = null; return []; }); return gm; }; window.scatta = () => { D.disegna(); const c = document.createElement('canvas'); c.width = 1280; c.height = 720; const q = c.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(D.cv, 0, 0, 1280, 720); return c.toDataURL('image/jpeg', .85); }; }, gr);
const S = {
  crepa: gm => `D.EP9.crepa(gm, p.cx + 60, p.feet); passi(20); out.push(scatta()); passi(60, () => ['right']); passi(12, () => { gm.talk = null; return []; }); out.push(scatta());`,
  verde: () => `D.EP9.tartaruga(gm, p.cx + 40, p.feet); passi(8); out.push(scatta()); passi(70, () => ['right']); passi(30); out.push(scatta());`,
  matita: () => `D.EP9.matita(gm, p.cx + 40, p.feet); passi(8); passi(60, () => ['right']); passi(40); out.push(scatta());`,
  pixel: () => `D.EP9.boccetta(gm, p.cx + 40, p.feet); D.EP9.masso(gm, p.cx + 130, p.feet); passi(8); out.push(scatta()); passi(38, () => ['right']); passi(20); out.push(scatta());`,
  specchio: () => `D.EP9.specchio(gm, p.cx + 40, p.feet); passi(30); out.push(scatta());`,
  restauro: () => `D.EP9.restauratore(gm, p.cx + 50, p.feet, p.cx + 230); passi(30); out.push(scatta());`,
  lama: () => `gm.ep.lama = { t: 200, x: 0, a: D.EP9.altraEpoca(), b: D.save.grafica, dur: 960 }; passi(20); out.push(scatta());`,
};
for (const k of Object.keys(S)) { if (solo.length && !solo.includes(k)) continue; const r = await pg.evaluate(`(() => { try { const D = DCW, gm = scena(3, 1, 60), p = gm.p, out = []; ${S[k]()} return out; } catch (e) { return e.stack; } })()`); if (typeof r === 'string') console.log(k, r.slice(0, 500)); else r.forEach((u, i) => fs.writeFileSync(`/tmp/shots/ep_${gr}_${k}${i}.jpg`, Buffer.from(u.split(',')[1], 'base64'))); }
console.log(err.slice(0, 5)); await b.close();
