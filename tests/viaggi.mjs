// Il pilota gira al largo dalle correnti contrarie («): con certi numeri casuali ci restava in equilibrio (0.1.23).
// Prove della 0.1.17: un pilota automatico fa i quattro viaggi (due a nuoto, uno in volo, uno sui binari); poi copertine, pad, vestiti della barra e cartoline.
import { apri } from './comune.mjs';
const { b, pg, err } = await apri({ width: 640, height: 360 }), R = {};
for (const n of ['stige', 'lava', 'volo', 'binari']) {
  await pg.evaluate(n => {
    const D = DCW; D.ferma = true; Object.assign(D.save, { schede: 0, nointro9: true, nopiani: true, level: 10, grado: 1, faints: 0 }); const gm = window.GM = new D.Play(D.VIAGGI[n]); D.app.scene = gm; D.app.next = null; D.app.out = 0; window.L9 = { passi: 0, svieni: 0 }; const wd = gm.wd;
    if (gm.def.viaggio === 'nuoto') { const E = wd.spawns.find(s => s.c === 'E'), W = wd.w, H = wd.h, lib = (x, y) => y >= 1 && ![0, 1].some(j => wd.isSolid(x, y + j) || wd.at(x, y + j) === '^' || wd.at(x, y + j) === '«'), M = new Int32Array(W * H).fill(-1), Q = [[E.tx, E.ty - 1]]; M[(E.ty - 1) * W + E.tx] = 0; for (let i = 0; i < Q.length; i++) { const [x, y] = Q[i]; for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + c; if (X < 0 || Y < 0 || X >= W || Y >= H || M[Y * W + X] >= 0 || !lib(X, Y) && wd.at(X, Y) !== 'X' && wd.at(X, Y + 1) !== 'X') continue; M[Y * W + X] = M[y * W + x] + 1; Q.push([X, Y]); } } window.MAPPA = M; }
  }, n);
  let r = null; for (let k = 0; k < 40 && !r; k++) r = await pg.evaluate(() => {
    const D = DCW, gm = window.GM, K = new Set(), L = window.L9; D.app.scene = gm;
    for (let i = 0; i < 500; i++) {
      K.clear(); L.passi++; gm.talk = gm.domanda = gm.scheda = null; const wd = gm.wd, v = gm.v9, P = gm.p, vai = (gx, gy) => { if (gx - P.cx > 3) K.add('right'); if (P.cx - gx > 3) K.add('left'); if (gy - P.cy > 3) K.add('down'); if (P.cy - gy > 3) K.add('up'); };
      if (P.dead) { if (P.dead === 160) L.svieni++; if (P.dead > 170 && P.dead < 400) K.add('a'); } else if (gm.win) { if (gm.win > 60) return { ok: 1, ...L, colpi: gm.hits, anelli: gm.anelli9 | 0 }; }
      else if (gm.def.viaggio === 'nuoto') { const W = wd.w, tx = Math.floor(P.cx / 16), ty = Math.floor((P.cy - 8) / 16); let q = [0, 0], d = 1e9; for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0, 0]]) { const z = MAPPA[(ty + c) * W + tx + a]; if (z >= 0 && z < d) { d = z; q = [a, c]; } } vai((tx + q[0]) * 16 + 8, (ty + q[1]) * 16 + 16); if (L.passi % 40 === 0) K.add('a'); if (wd.at(tx + 1, ty + 1) === 'X' || wd.at(tx + 1, ty) === 'X') { P.terz = 3; if (L.passi % 60 < 3) K.add('d'); } if (L.passi % 34 < 3) K.add('b'); }
      else if (gm.def.viaggio === 'volo') { let y = P.cy, bd = 1e9; const col = Math.floor((P.x + 90) / 16), C = wd.ents.find(e => e.k === 'Ⓡ' && !e.fatto && e.x > P.cx && e.x < P.cx + 130); for (let q = 48; q < 160; q += 4) { let ok = true; for (let c = col - 4; c < col + 1; c++) for (const z of [-14, 0, 14]) if (wd.isSolid(c, Math.floor((q + z) / 16))) ok = false; const d = Math.abs(q - (C ? C.y : 100)) + Math.abs(q - P.cy) * .3; if (ok && d < bd) { bd = d; y = q; } } vai(P.cx, y); if (L.passi % 30 < 3) K.add('b'); }
      else { const T = gm.def.rotaie, s = v && v.seg, x = P.cx; K.add('right'); if (s) { let salta = !T.some(z => Math.abs(z[0] - s[2]) < 2 && Math.abs(z[1] - s[3]) < 3) && s[2] - x < 14 && s[2] < T[T.length - 1][2] - 5; for (const e of wd.ents) { const X = e.s && e.s.x, qui = Math.abs((e.ry || 0) - P.feet) < 40; if (e.tipo9 === 'respinge' && qui && X - x > 0 && X - x < 52 || e.fr === 'nemici/schedario' && e.x - x > 0 && e.x - x < 50 && Math.abs(e.y + 30 - P.feet) < 30) salta = true; if (e.tipo9 === 'trave' && qui && Math.abs(X - x) < 40) { K.add('down'); salta = false; } } if (salta && !L.giu) K.add('a'); L.giu = salta; } else { K.add('a'); L.giu = 1; } if (L.passi % 40 < 3) K.add('b'); }
      for (const z of ['left', 'right', 'up', 'down', 'a', 'b', 'd']) K.has(z) ? D.press(z) : D.release(z); D.stepInput(); D.app.t++; gm.step(); if (L.passi % 97 === 0) D.disegna(); if (D.app.next) { const q = D.app.next; D.app.next = null; D.app.out = 0; if (gm.p.dead) { const z = q(); if (z !== gm) { gm.sospeso = false; gm.build(gm.check); } } }
    } return null;
  });
  R[n + ' si finisce'] = !!(r && r.ok); console.log(n, JSON.stringify(r)); if (r) R[n + ' senza disperarsi'] = r.svieni <= 4;
}
Object.assign(R, await pg.evaluate(async () => {
  const D = DCW, R = {}; const gm = new D.Play(1, { tappa: 1 }); D.app.scene = gm; D.app.next = null; gm.entrata = null;
  R['i viaggi partono una volta sola'] = (() => { D.save.visti.viaggi = {}; D.save.plus = {}; const a = D.passaViaggio(6, () => 'poi'), b2 = D.passaViaggio(6, () => 'poi'), c = D.passaViaggio(1, () => 'poi'); return a !== 'poi' && b2 === 'poi' && c === 'poi'; })();
  R['venti controller'] = new Set(D.PADS.map(p => p.id)).size === 20; for (const p of D.PADS) { D.mettiPad(p.id); D.fit(); D.disegna(); } R['diciassette copertine'] = D.SKIN.length === 18;
  for (const v of D.VESTIB) { D.save.vestebar = v.v; for (const q of ['', 'grande']) { D.save.barra = q; D.disegna(); } } D.save.vestebar = D.save.barra = ''; R['sette vestiti della barra'] = D.VESTIB.length === 7;
  const r = { id: 'selva', nome: 'LA SELVA OSCURA', punti: 12340, nemici: 7, balla: [], i: 1 }, C = new D.Cartoline(r, gm); D.app.scene = C; for (let i = 0; i < 5; i++) { D.disegna(); C.gira(1); } R['cinque cartoline'] = C.i === 0; await new Promise(r => setTimeout(r, 1500)); const T = Object.keys(D.tagli16); R['copertine e cartoline caricate'] = ['cerchi_n', 'porta_w', 'spazio_t', 'car_codice', 'car_posta', 'car_inferno', 'car_bronzo'].every(k => T.includes(k)); return R;
}));
const no = Object.keys(R).filter(k => !R[k]), E = err.filter(x => !/ERR_FILE_NOT_FOUND/.test(x)); console.log(no.length ? 'NON VA: ' + no.join(' · ') : 'viaggi a posto (' + Object.keys(R).length + ')', E.slice(0, 4)); await b.close(); process.exit(no.length || E.length ? 1 : 0);
