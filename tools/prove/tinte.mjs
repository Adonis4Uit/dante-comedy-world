// tinte.mjs : gli abiti del guardaroba e la chitarra colorata nella super grafica (e a 16 bit), tutti in fila
import { tel } from './tel.mjs'; import fs from 'fs'; fs.rmSync('/tmp/shots', { recursive: true, force: true }); const { b, pg, err, foto } = await tel({ width: 1280, height: 720 }, 1);
await pg.evaluate(async () => { const D = DCW; Object.assign(D.save, { grafica: 32, nointro9: true, schede: 0, graficaScelta: 1 }); D.app.tocco = false; await D.accendiSuper(); D.fit(); });
const dati = await pg.evaluate(async () => {
  const D = DCW, c = document.createElement('canvas'); c.width = 1500; c.height = 1500; const q = c.getContext('2d'); q.fillStyle = '#5a6478'; q.fillRect(0, 0, 1500, 1500); let y = 0; const no = [];
  for (const s of D.SKINS9) { D.save.wear = { [s.w]: s.id }; D.rifai(); let x = 0; for (const n of ['fermo0', 'corsa1', 'salto', s.w === 'bea' ? 'elettrica' : s.w === 'virgilio' ? 'lanterna' : 'vittoria', s.w === 'bea' ? 'chitarra' : 'balla0', 'colpito']) { const k = s.w + '/' + n; if (!D.FRAMES9[k]) continue; const f = D.fonte(k); if (!f[4]) no.push(s.id + ' ' + k); const m = f[4] || [0, f[1], f[2], D.FRAMES9[k][2] * f[3], D.FRAMES9[k][3] * f[3]]; q.drawImage(f[0], m[1], m[2], m[3], m[4], x, y, m[3], m[4]); x += m[3] + 6; } for (let i = 0; i < 5; i++) { const k = 'ritratti/' + s.w + i; if (!D.FRAMES9[k]) continue; const f = D.fonte(k), w = f[3] * 32; q.drawImage(f[0], f[1], f[2], w, w, x, y, 116, 116); x += 120; } q.fillStyle = '#fff'; q.fillText(s.n, 4, y + 10); y += 134; }
  return [c.toDataURL('image/png').slice(22), no];
});
fs.mkdirSync('/tmp/shots', { recursive: true }); fs.writeFileSync('/tmp/shots/tinte.png', Buffer.from(dati[0], 'base64')); console.log('senza super:', dati[1]); console.log(err.slice(0, 5)); await b.close();
