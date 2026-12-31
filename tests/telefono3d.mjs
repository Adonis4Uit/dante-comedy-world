// Finge i numeri corti dei telefoni: dove uno shader non chiede la precisione alta per una sampler2D, i telefoni leggono e fanno i conti con 16 bit.
// Il computer di prova usa sempre 32 bit e non se ne accorge: era il cielo nero con gli aloni bianchi del 31/12.
// uso: node tests/telefono3d.mjs [pagina.html] [foto.png]
// GUASTO=1: la luce da cinema dà numeri impossibili: il gioco deve accorgersene e spegnerla.
// DURA=1: finge i numeri corti ovunque, anche dove la precisione alta è stata chiesta (telefoni che non la rispettano).
import { createRequire } from 'module'; import { execSync } from 'child_process'; import path from 'path'; import { fileURLToPath } from 'url'; const { chromium } = createRequire(import.meta.url)(execSync('npm root -g').toString().trim() + '/playwright');
const QUI = path.dirname(fileURLToPath(import.meta.url)), PAG = path.resolve(process.argv[2] || path.join(QUI, '../museo/tre.html')), FOTO = process.argv[3];
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), pg = await b.newPage({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true }), err = []; pg.on('pageerror', e => err.push(e.message));
await pg.addInitScript(() => {
  window.DURA = location.search === '?dura'; Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 }); window.DCW_FOTO = 1; window.corti = 0; const P = WebGL2RenderingContext.prototype, S0 = P.shaderSource;
  P.shaderSource = function (q, s) {
    if (/uniform sampler2D /.test(s) && !/precision highp sampler2D;/.test(s) && !/gl_Position/.test(s) || (window.DURA && /uniform sampler2D /.test(s) && !/gl_Position/.test(s))) {
      window.corti++; const H = 'float H_(float x){return unpackHalf2x16(packHalf2x16(vec2(x,0.))).x;}vec4 H_(vec4 x){return vec4(H_(x.x),H_(x.y),H_(x.z),H_(x.w));}vec4 T_(sampler2D s,vec2 p){return H_(texture(s,p));}\n', nomi = [...s.matchAll(/uniform sampler2D ([\w,]+);/g)].flatMap(m => m[1].split(','));
      s = s.replace(/^(#version[^\n]*\n(?:precision[^\n]*\n)(?:#define[^\n]*\n)*)/, (_, t) => t + '//QUI\n'); for (const n of nomi) s = s.replaceAll('texture(' + n + ',', 'T_(' + n + ',');
      s = s.replace(/(\d*\.\d+)-T_\(((?:[^()]|\([^()]*\))*)\)\.r/g, 'H_(H_($1)-T_($2).r)').replace('//QUI\n', H);
    }
    if (location.search === '?guasto' && /float lon\(/.test(s)) s = s.replace(/if\(!\(o\.r\+o\.g\+o\.b\+o\.a<20\.\)\)o=vec4\(0\.,0\.,0\.,1\.\);\}\s*$/, 'o.r=uK.z/uK.w;}');
    return S0.call(this, q, s);
  };
});
await pg.goto('file://' + PAG + (process.env.DURA ? '?dura' : process.env.GUASTO ? '?guasto' : '') + '#prova'); for (let i = 0; i < 300; i++) { const t = await pg.title(); if (t === 'pronto' || t.startsWith('errore')) break; await pg.waitForTimeout(200); }
const guarda = nome => pg.evaluate(nome => { for (let i = 0; i < 4; i++) T3.disegna(); const c = document.getElementById('scena'), k = document.createElement('canvas'); k.width = 60; k.height = 120; const x = k.getContext('2d'); x.drawImage(c, 0, 0, 60, 120); const d = x.getImageData(0, 0, 60, 120).data; let neri = 0, bianchi = 0; for (let i = 0; i < d.length; i += 4) { const m = Math.max(d[i], d[i + 1], d[i + 2]), n = Math.min(d[i], d[i + 1], d[i + 2]); if (m < 6) neri++; if (n > 215) bianchi++; } return { nome, neri: +(neri / 72).toFixed(1), bianchi: +(bianchi / 72).toFixed(1) }; }, nome);
let male = 0; const R = []; await pg.evaluate(async () => { await T3.titolo(); await new Promise(r => setTimeout(r, 400)); for (let i = 0; i < 40; i++) T3.passo(1 / 60); }); R.push(await guarda('titolo')); if (FOTO) await pg.screenshot({ path: FOTO });
for (const l of ['selva', 'acheronte', 'vento', 'corsa', 'piazza']) { await pg.evaluate(async l => { T3.Schermo.chiudiMenu && T3.Schermo.chiudiMenu(); await T3.G.apri(l, { zitto: 1 }); T3.G.fermo = false; for (let i = 0; i < 30; i++) T3.passo(1 / 60); }, l); R.push(await guarda(l)); if (FOTO) await pg.screenshot({ path: FOTO.replace('.png', '-' + l + '.png') }); }
for (const r of R) { const no = r.neri > 12 || r.bianchi > 12; if (no) male++; console.log(no ? 'NO' : 'ok', r.nome, 'neri ' + r.neri + '%', 'bianchi ' + r.bianchi + '%'); }
console.log('shader con numeri corti:', await pg.evaluate(() => corti), err.slice(0, 3)); await b.close(); console.log(male || err.length ? 'DA SISTEMARE' : 'telefoni a posto'); process.exit(male || err.length ? 1 : 0);
