// Luci e riquadri: con ogni barra, in ogni formato e con la fascia della fotocamera in alto, le luci stanno sul bordo dello schermo e della copertina. Si possono spegnere.
import { apri } from './comune.mjs';
const F = [['telefono', 393, 851, 34, 0], ['telefono senza fascia', 360, 780, 0, 0], ['telefono piccolo', 360, 640, 24, 0], ['telefono lungo', 412, 1000, 48, 24], ['pieghevole', 673, 841, 30, 0], ['tablet in piedi', 800, 1180, 24, 0], ['telefono sdraiato', 851, 393, 0, 0], ['tablet sdraiato', 1180, 800, 24, 0], ['computer', 1280, 720, 0, 0, 1], ['computer alto', 1000, 1000, 0, 0, 1]]; let ok = 0; const no = [];
for (const [nome, w, h, su, giu, pc] of F) {
  const { b, pg, err } = await apri({ width: w, height: h }, pc ? {} : { hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const r = await pg.evaluate(async ([su, giu]) => {
    const D = DCW, O = []; D.ferma = true; const st = document.createElement('style'); st.textContent = `#bordi{padding:${su}px 0 ${giu}px 0!important}`; document.head.appendChild(st); D.save.frame = true;
    for (const barra of ['', 'liscia', 'grande', 'sotto']) for (const skin of ['', 'fumetto', 'pirata']) for (const scena of ['Title', 'Play']) {
      D.save.barra = barra; D.save.skin = skin; D.app.scene = scena === 'Play' ? new D.Play(1, { tappa: 1 }) : new D.Title(); D.fit(); const Q = D.luceQ9(), s = document.getElementById('schermo').getBoundingClientRect(), i = document.getElementById('insegna').getBoundingClientRect(), l = document.getElementById('luci'), L = l.getBoundingClientRect(), n = [barra || 'stretta', skin || 'sala', scena].join(' ');
      if (!Q) continue; const [ox, oy, W9, H9, sx, sy, sw, sh, ins] = Q; const vic = (a, c) => Math.abs(a - c) <= 1.6;
      if (!vic(L.left, ox) || !vic(L.top, oy) || !vic(L.width, W9) || !vic(L.height, H9)) O.push([n, 'foglio', [L.left, L.top, L.width, L.height], Q]); if (!vic(s.left, sx) || !vic(s.top, sy) || !vic(s.width, sw) || !vic(s.height, sh)) O.push([n, 'schermo', [s.left, s.top, s.width, s.height], Q]);
      if (ins > 40 && (!vic(i.top, oy) || !vic(i.height, ins))) O.push([n, 'copertina', [i.top, i.height], Q]); const P = document.getElementById('pannello').getBoundingClientRect(), B = document.getElementById('barra').getBoundingClientRect(); if (P.width && P.top < s.bottom - 1) O.push([n, 'il pannello copre lo schermo']); if (B.width && B.height && (B.bottom > s.top + 1 || ins > 40 && B.top < i.bottom - 1)) O.push([n, 'la barra copre qualcosa']);
      // I puntini colorati: qualcuno sul bordo in basso dello schermo, nessuno dentro.
      for (const v of ['', 'sopra', 'sotto', 'no']) { D.save.luci = v; D.luci9(40); const q = l.getContext('2d'), k = l.width / W9, conta = (x, y, a, c) => { const d = q.getImageData(Math.round((x - ox) * k), Math.round((y - oy) * k), Math.max(1, Math.round(a * k)), Math.max(1, Math.round(c * k))).data; const H = new Map(); for (let z = 0; z < d.length; z += 4) { const c = (d[z] >> 4) << 8 | (d[z + 1] >> 4) << 4 | d[z + 2] >> 4; H.set(c, (H.get(c) || 0) + 1); } const t = [...H.values()].sort((a, b) => b - a), n9 = d.length / 4; return n9 - t[0] - (t[1] || 0) > 0 ? t.length : 0; };
        const dentro = (() => { const d = q.getImageData(Math.round((sx - ox + 12) * k), Math.round((sy - oy + 12) * k), Math.round((sw - 24) * k), Math.round((sh - 24) * k)).data; for (let z = 3; z < d.length; z += 4) if (d[z] > 40) return true; return false; })(); if (dentro) O.push([n, v, 'luci dentro lo schermo']); const m9 = Math.max(3, Math.min(sx - ox, 16) - 2), sotto = conta(sx + 10, sy + sh + 1, sw - 20, m9), acceso = v === '' || v === 'sotto'; if (acceso !== sotto > 3) O.push([n, v, 'bordo in basso', sotto]); }
      D.save.luci = '';
    }
    return O;
  }, [su, giu]);
  if (r.length || err.length) { no.push([nome, r.length, JSON.stringify(r.slice(0, 3)), err.slice(0, 2)]); } else ok++; await b.close();
}
console.log(ok + ' formati su ' + F.length + ' a posto'); for (const n of no) console.log('NO', ...n); process.exit(no.length ? 1 : 0);
