// Nemici e personaggi nuovi: ognuno fa la sua cosa, dall'incontro alla fine.
import { apri } from './comune.mjs';
const { b, pg, err } = await apri(); await pg.evaluate(() => { DCW.ferma = true; });
const r = await pg.evaluate(() => {
  const D = DCW, R = {}, T = ['left', 'right', 'up', 'down', 'a', 'b', 'c', 'd', 'start'], passo = (k = []) => { for (const z of T) k.includes(z) ? D.press(z) : D.release(z); D.stepInput(); D.stepApp(); }, n = (q, k) => { for (let i = 0; i < q; i++) passo(typeof k === 'function' ? k(i) : k); }, tap = i => i % 10 < 3 ? ['a'] : [];
  const campo = (c, dist = 60, o = {}) => { D.save.florins = 60; D.save.arma = {}; D.save.borsa = {}; const g = new D.Play(1); D.app.scene = g; D.app.out = 0; D.app.next = null; const p = g.p; g.comment = () => { }; for (const row of g.wd.grid) for (let x = 0; x < row.length; x++) row[x] = '.'; for (let y = 10; y < 12; y++) g.wd.grid[y].fill('#'); g.wd.spawns = []; g.wd.ents = []; p.place(400, 160); p.face = 1; if (o.who) { p.partner = o.who; p.swap(); p.swapT = 0; p.cambiT = []; } g.wd.updateCam(p, true); const s = { c, x: 400 + dist, y: o.y || 160, live: true, temp: true }, e = D.MAKE[c](s, g); g.wd.ents.push(e); g.e = e; g.s = s; p.inv = 0; n(o.t === undefined ? 4 : o.t); return g; };
  const finche = (f, m = 600, k) => { let i = 0; while (!f() && i++ < m) passo(k ? k(i) : []); return f(); }, risposta = (g, k) => { finche(() => g.domanda, 60, i => i % 8 < 2 ? ['up'] : []); if (!g.domanda) return false; n(24); for (let i = 0; i < k; i++) { n(2, ['down']); n(3); } n(2, ['a']); n(3); finche(() => !g.talk && !g.domanda, 1500, tap); return true; };
  { const g = campo('ж', 30); R['venditore si attacca'] = finche(() => g.e.att, 200); for (let i = 0; i < 5; i++) { n(2, ['b']); n(12); } R['firmato, se ne va'] = g.e.gone && D.save.florins === 58; }
  { const g = campo('з', 80); finche(() => g.wd.ents.some(e => e.visto !== undefined && e !== g.e), 300); const m = g.wd.ents.find(e => e.h === 52); g.e.gone = true; n(80, ['right']); R['muro del mimo'] = !!m && g.p.x + g.p.w <= m.x + 1; }
  { const g = campo('и', 50); n(3, ['b']); n(30); R['fazioni litigano'] = g.e.lite > 0; n(230); R['e finiscono tutti e due'] = g.e.gone; }
  { const g = campo('й', 60, { y: 110 }); finche(() => D.save.florins < 60, 500); R['causa persa'] = D.save.florins < 60 && g.p.hp === g.p.maxHp; }
  { const g = campo('л', 90); n(60); const q = g.e.ira; n(2, ['b']); n(20); n(2, ['b']); n(4); R['monaco tranquillo'] = !q; R['monaco arrabbiato'] = g.e.ira > 0; }
  { const g = campo('п', 26); n(120); R['pianta morde chi sta bene'] = g.p.hp < g.p.maxHp; }
  { const g = campo('ф', 60); finche(() => g.e.giu > 0, 300); R['tirocinante cade da solo'] = g.e.giu > 0 && g.p.hp === g.p.maxHp; }
  { const g = campo('ц', 110); for (let i = 0; i < 3; i++) { n(2, ['b']); n(30); } R['armatura smontata'] = g.e.gone && g.wd.ents.filter(e => e.n !== undefined && !e.enemy).length + (D.save.stat.ferro | 0) > 0; }
  { const g = campo('ч', 50); n(200); R['timido salutato'] = g.e.gone && g.wd.ents.some(e => e.c === '*'); } { const g = campo('ч', 50); n(20); g.p.place(400 - 110, 160); g.p.face = -1; n(10); R['timido ignorato'] = g.e.ira > 0; }
  { const g = campo('ш', 120); n(40); const x = g.e.x; n(20); R['scarafaggio veloce'] = Math.abs(g.e.x - x) > 50 || g.e.gone; }
  { const g = campo('щ', 70); n(6); const x = g.e.x; n(20, ['left']); R['gemello al contrario'] = g.e.x > x; }
  { const g = campo('ъ', 40); n(3, ['b']); n(20); R['uovo aperto'] = g.e.nato && g.e.hp > 2; }
  { const g = campo('ы', 100); n(60, ['right']); R['multa'] = D.save.florins === 56; }
  { const g = campo('э', 30); n(60); R['coro di rane'] = g.wd.ents.filter(e => e.fr === 'nemici/rana').length === 4; }
  { const g = campo('б', 20); finche(() => g.talk, 40); finche(() => !g.talk, 900, tap); R.Omero = !!g.s.fatto; }
  { const g = campo('г', 20), h = g.p.maxHp; R['dalla parte del libro'] = risposta(g, 2) && g.p.maxHp === h + 1; } { const g = campo('д', 20); g.p.hp = 1; R['menu di Ugolino'] = risposta(g, 1) && g.p.hp === g.p.maxHp && D.save.florins === 52; } { const g = campo('ю', 20); R.crociera = risposta(g, 0) && D.save.florins === 54 && g.p.x > 400; }
  { const g = campo('я', 20); finche(() => g.talk, 60, i => i % 8 < 2 ? ['up'] : []); finche(() => !g.talk, 1200, tap); R.maglione = g.p.shield && g.p.lana === 1; } { const g = campo('Ж', 20); R.Gemma = risposta(g, 1) && g.p.terz === 3; }
  { const g = campo('Г', 14); let k = 0; while (!g.s.fatto && k++ < 5) { finche(() => g.domanda, 40); n(24); n(2, ['down']); n(3); n(2, ['a']); n(3); } finche(() => !g.talk, 900, tap); R['contratto letto tutto'] = !!g.s.fatto && g.wd.ents.filter(e => e.item).length > 3 || D.save.florins > 60; }
  { const g = campo('Д', 24); g.wd.spawns.push({ c: 'G', x: 900, y: 160 }); R.taxi = risposta(g, 0) && finche(() => !g.corsa && g.p.x > 800, 400) && D.save.florins === 50; }
  { const g = campo('З', 30, { t: 0 }); for (let x = 30; x < 35; x++) g.wd.grid[10][x] = g.wd.grid[11][x] = '.'; n(140); R.illustratore = g.wd.grid[10].slice(30, 35).filter(c => c === '=').length > 2; }
  { const g = campo('ф', 900); g.e.gone = true; n(200, ['right']); n(230, ['left']); R.narratore = !!g.voce; }
  return R;
}); await b.close(); const no = Object.keys(r).filter(k => !r[k]); console.log(no.length ? 'NON VA: ' + no.join(', ') : 'folla a posto (' + Object.keys(r).length + ')', err.slice(0, 3)); process.exit(no.length || err.length ? 1 : 0);
