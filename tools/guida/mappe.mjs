// Fotografa le mappe intere di tutte le tappe (e dei livelli in più) in super grafica, senza sfondo, e scrive dove sta ogni cosa.
// uso: node tools/guida/mappe.mjs [cartella] [id…]   →  <cartella>/m_<id>.png (2 punti per ogni punto del gioco) e mappe.json
import { apri } from '../../tests/comune.mjs'; import fs from 'fs'; import { execFileSync } from 'child_process';
const OUT = process.argv[2] || '/tmp/guida', SOLO = process.argv.slice(3); fs.mkdirSync(OUT + '/f', { recursive: true });
const { b, pg, err } = await apri({ width: 1280, height: 720 }, { deviceScaleFactor: 1 });
console.log('super', await pg.evaluate(async () => { const D = DCW; D.save.grafica = 32; const ok = await D.accendiSuper(); D.fit(); D.save.nointro9 = true; D.save.schede = 0; D.save.noepoche = true; D.save.contorni = 0; D.save.still = true; D.ferma = true; D.save.level = 10; D.save.nofinestre = true; return ok; }));
const L = []; for (let i = 0; i < 10; i++) for (let n = 1; n <= 3; n++) L.push([i + '-' + n, `new DCW.Play(${i}, { tappa: ${n} })`]);
for (const p of await pg.evaluate(() => DCW.PLUS.filter(p => p.map && !p.scegli).map(p => p.id))) L.push(['p-' + p, `new DCW.Play(DCW.PLUS.find(q => q.id === '${p}'))`]);
for (const k of await pg.evaluate(() => Object.keys(DCW.VIAGGI || {}))) L.push(['v-' + k, `new DCW.Play(DCW.VIAGGI['${k}'])`]);
const J = fs.existsSync(OUT + '/mappe.json') ? JSON.parse(fs.readFileSync(OUT + '/mappe.json')) : {};
for (const [id, fa] of L) {
  if (SOLO.length && !SOLO.some(q => id === q || q.endsWith('*') && id.startsWith(q.slice(0, -1)))) continue;
  try {
    const m = await pg.evaluate(([fa]) => {
      const D = DCW, gm = window.gm9 = eval(fa); D.app.scene = gm; D.app.next = null; D.app.out = 0; for (let k = 0; k < 3; k++) { D.stepInput(); gm.step(); } gm.talk = null; gm.scheda = null; gm.domanda = null; gm.entrata = null; gm.fac = null; gm.soloFoto = true; gm.buio9 = 0; const wd = gm.wd; wd.darkA = 0; wd.parts.length = 0; wd.shake = 0; wd.drawBack = () => { const g = D.g; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, g.canvas.width, g.canvas.height); g.restore(); };
      gm.p.nasc9 = 1; gm.p.trail = []; if (gm.p.partner) gm.p.partner = null; const N = {}; for (const s of wd.spawns) (N[s.c] = N[s.c] || []).push([Math.round(s.x), Math.round(s.y)]);
      return { w: wd.w * 16, h: wd.h * 16, cose: N, segni: gm.def.signs || [], nome: gm.def.name, titolo: gm.def.titolo || '', sub: gm.def.sub || '', bg: gm.def.bg, biome: gm.def.biome, musica: gm.def.music, buio: wd.dark, vip: gm.def.vip || null, start: wd.start };
    }, [fa]);
    const nx = Math.ceil(m.w / 320), ny = Math.ceil(m.h / 180), F = [];
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
      const u = await pg.evaluate(([x, y]) => { const gm = gm9, wd = gm.wd, D = DCW; wd.cam.x = x * 320; wd.cam.y = y * 180; wd.reveal = 60; gm.p.x = x * 320 + 160; gm.p.y = y * 180 + 60; gm.spawnNear && gm.spawnNear(true); gm.p.nasc9 = 1; wd.cam.x = x * 320; wd.cam.y = y * 180; try { gm.draw(); } catch (e) { return 'ERR ' + e.message; } return D.g.canvas.toDataURL('image/png'); }, [x, y]);
      if (u.startsWith('ERR')) { console.log(id, x, y, u); continue; } const f = `${OUT}/f/${y}_${x}.png`; fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64')); F.push([x, y, f]);
    }
    fs.writeFileSync(OUT + '/f/l.json', JSON.stringify({ w: m.w, h: m.h, F })); execFileSync('python3', ['-c', `
import json,sys
from PIL import Image
q=json.load(open(sys.argv[1])); o=Image.new('RGBA',(q['w']*2,q['h']*2))
for x,y,f in q['F']:
    i=Image.open(f).convert('RGBA').resize((640,360),Image.LANCZOS); o.paste(i,(x*640,y*360))
o.save(sys.argv[2])`, OUT + '/f/l.json', `${OUT}/m_${id}.png`]); J[id] = m; process.stdout.write(id + ' ');
  } catch (e) { console.log('NO', id, e.message.slice(0, 200)); }
  fs.writeFileSync(OUT + '/mappe.json', JSON.stringify(J));
}
console.log('fatte', err.slice(0, 3)); await b.close(); process.exit(0);
