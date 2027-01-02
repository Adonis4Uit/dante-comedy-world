// Gli eroi non si tagliano mai sul bordo del loro riquadro (0.1.33): in ogni grafica, in ogni posa, con i vestiti rovinati, senza alloro, con la testona, quando si fanno male. node tests/tagli.mjs [cartella delle foto]
// Il difetto era questo: chi ritoccava il disegno copiava solo il riquadro degli 8 bit, e in 2.5D e Rubber hose nasi, code e cappucci che sporgono sparivano di netto.
import { apri } from './comune.mjs'; import fs from 'fs'; const FOTO = process.argv[2] || ''; if (FOTO) fs.mkdirSync(FOTO, { recursive: true });
const { b, pg, err } = await apri({ width: 1280, height: 720 }), R = {}; await pg.evaluate(() => { DCW.ferma = true; });
for (const G of [8, 16, 32, 30]) {
  await pg.evaluate(async G => { const D = DCW; if (G === 30) { D.segnaGrafica(30); await D.accendiSuper(); await D.caricaCartone(); } else { D.segnaGrafica(G); if (G === 32) await D.accendiSuper(); } D.rifai(); D.mettiZ(); D.save.vestitirotti = true; for (const w of ['dante', 'bea', 'virgilio']) await D.caricaPezzi(w); D.scaldaSenza34(); await new Promise(r => setTimeout(r, 900)); }, G);
  const r = await pg.evaluate(async G => {
    const D = DCW, g = D.g, L = [], F = [], X = 150, Y = 110, gm = new D.Play(1, { tappa: 1 }); D.app.scene = gm; const p = gm.p, pulisci = () => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, g.canvas.width, g.canvas.height); g.restore(); }, Z = g.canvas.width / 320;
    const conta = (f, flip) => { const q = D.FRAMES9[f], ax = q[4] === undefined ? q[2] >> 1 : q[4], x0 = X - (flip ? q[2] - 1 - ax : ax), y0 = Y - q[3], d = g.getImageData(0, 0, g.canvas.width, g.canvas.height).data, W = g.canvas.width, a = (x, y) => d[(y * W + x) * 4 + 3] > 120, bordo = []; for (const [bx, v] of [[x0, -1], [x0 + q[2], 1]]) { const in9 = Math.round(bx * Z) + (v < 0 ? 0 : -1), fu = in9 + v; let n = 0; for (let y = Math.round((y0 - 4) * Z); y < Math.round(Y * Z); y++) if (a(in9, y) && !a(fu, y)) n++; bordo.push(n / Z); } { const yy = Math.round(y0 * Z); let n = 0; for (let x = Math.round((x0 - 10) * Z); x < Math.round((x0 + q[2] + 10) * Z); x++) if (a(x, yy) && !a(x, yy - 1)) n++; bordo.push(n / Z); } return bordo; };
    for (const w of ['dante', 'bea', 'virgilio']) for (const n of ['fermo0', 'fermo1', 'corsa0', 'corsa1', 'corsa2', 'corsa3', 'passo0', 'passo1', 'passo2', 'passo3', 'salto', 'lancia', 'colpito', 'abbassa', 'striscia0', 'guarda', 'cade', 'spinge', 'vola0']) {
      const f = w + '/' + n; if (!D.hasFrame(f)) continue; for (const flip of [false, true]) {
        pulisci(); D.sprBody(f, X, Y, flip); const base = conta(f, flip); // com'è il disegno vero
        for (const s of ['rov1', 'rov2', 'rov3', 'nudo']) { if (s === 'nudo' && w !== 'dante') continue;
          p.who = w; p.rov = s[0] === 'r' ? +s[3] : 0; p.nudo = s === 'nudo'; p.frame = () => f; p.face = flip ? -1 : 1; p.x = 1000; p.place ? p.place(1000, 200) : 0; p.inv = 0; p.hurtT = 0; p.dead = 0; p.invis = 0; p.lite = 0; p.swapT = 0; p.charge = 0; p.scala = null; p.frena = 0; pulisci(); const c = [p.cx - X, p.feet - Y + 1]; try { D.corpo34(p, f, X, Y, flip); } catch (e) { L.push(f + ' ' + s + ' ' + e.message); continue; }
          const q = conta(f, flip); q.forEach((v, i) => { if (v > 4.5 && v > base[i] + 3) L.push(`${f} ${flip ? '←' : '→'} ${s} bordo ${'sinistro destro alto'.split(' ')[i]} ${v.toFixed(0)}`); });
          if (!flip && ['fermo1', 'passo1', 'corsa0', 'salto'].includes(n) && (s === 'nudo' || s === 'rov2')) { const c9 = document.createElement('canvas'); c9.width = 300; c9.height = 260; c9.getContext('2d').drawImage(g.canvas, (X - 36) * Z, (Y - 56) * Z, 75 * Z, 65 * Z, 0, 0, 300, 260); F.push([f + ' ' + s, c9.toDataURL()]); } } } }
    return { L, F };
  }, G);
  R[G === 30 ? 'Rubber hose' : G === 32 ? '2.5D' : G + ' bit'] = r.L.length ? r.L.slice(0, 12) : true; if (FOTO) r.F.forEach(([n, u]) => fs.writeFileSync(`${FOTO}/${G}_${n.replace(/[/ ]/g, '_')}.png`, Buffer.from(u.split(',')[1], 'base64')));
}
console.log(JSON.stringify(R, null, 1)); if (err.length) console.log('errori', err.slice(0, 3)); if (Object.values(R).some(v => v !== true) || err.length) process.exitCode = 1; await b.close();
