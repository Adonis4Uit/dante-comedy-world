// Il cabinato dipinto attorno allo schermo del computer: mai stirato, sempre attorno al gioco, in ogni finestra e con ogni copertina. node tests/cabina.mjs
import { apri } from './comune.mjs';
let male = 0, n = 0; const dico = (s, ok) => { n++; if (!ok) { male++; console.log('NON VA', s); } };
for (const [width, height] of [[1678, 906], [1920, 1080], [1366, 657], [1280, 720], [1024, 700], [1100, 900], [2560, 1080], [2560, 1440]]) {
  const { b, pg, err } = await apri({ width, height });
  const L = await pg.evaluate(async () => {
    const D = DCW, o = [], q = id => { const r = document.getElementById(id).getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; }; D.save.frame = true;
    for (const k of D.SKIN.map(s => s.id)) for (const m of ['', '.5', '.62', '.75', '.88']) { D.save.skin = k; D.save.misura = m; D.app.fit(); o.push({ k, m, g: q('schermo'), d: q('quadro9'), l: q('legenda'), c: document.getElementById('quadro9').style.display }); }
    return o;
  });
  for (const { k, m, g, d, l } of L) {
    const s = `${width}x${height} ${k} ${m || 'ottimale'}`, r = d.w / d.h / (2400 / 1357); if (!d.w) continue;
    dico(`${s}: disegno stirato (${r.toFixed(3)})`, r > .96 && r < 1.04); dico(`${s}: gioco fuori dal disegno`, g.x > d.x && g.y > d.y && g.x + g.w < d.x + d.w && g.y + g.h < d.y + d.h); dico(`${s}: gioco fuori dalla finestra`, g.x >= 0 && g.y >= 0 && g.x + g.w <= width && g.y + g.h <= height - 30);
    dico(`${s}: gioco piccolo (${(g.h / height).toFixed(2)})`, g.h / height > .42 || g.w / width > .8); dico(`${s}: gioco non 16:9`, Math.abs(g.w / g.h - 16 / 9) < .01); if (width / height < 2.05 && width / height > 1.3) dico(`${s}: si vede dietro al disegno`, d.x <= 1 && d.y <= 1 && d.x + d.w >= width - 1 && d.y + d.h >= height - 1); if (!m) dico(`${s}: i tasti coprono il gioco`, !l.h || l.y >= g.y + g.h);
  }
  dico('errori ' + err.join(' '), !err.length); await b.close();
}
console.log(male ? `${male} cose non vanno su ${n}` : `cabinato a posto (${n})`); process.exit(male ? 1 : 0);
