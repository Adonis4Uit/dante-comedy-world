// Partita completa automatica: caricamento, fumetto, titolo, filmati, tre livelli, boss, finale.
import { apri } from './comune.mjs';
const { b, pg, err } = await apri(); await pg.evaluate(() => { DCW.ferma = true; });
const r = await pg.evaluate(() => {
  const log = []; const D = DCW; let f = 0; const nome = () => D.app.scene.constructor.name;
  const passo = (k = []) => { for (const z of ['left', 'right', 'a', 'b', 'c']) k.includes(z) ? D.press(z) : D.release(z); D.stepInput(); D.stepApp(); if (f++ % 7 === 0) D.drawApp(); };
  const finche = (cond, max, ks) => { let n = 0; while (!cond() && n < max) { passo(ks ? ks(n) : []); n++; } if (n >= max) throw new Error('bloccato in ' + nome() + ' dopo ' + log.slice(-3).join(' > ') + ' ' + (D.app.scene.boss ? D.app.scene.boss.name + ' vita ' + D.app.scene.boss.hp + ' x ' + D.app.scene.boss.x + ' stato ' + D.app.scene.boss.st + ' p ' + D.app.scene.p.x : '')); return n; };
  const tap = n => n % 14 < 3 ? ['a'] : [];
  finche(() => nome() === 'Fumetto', 900, tap); log.push('fumetto'); finche(() => nome() === 'Title', 3000); log.push('titolo dopo ' + f + ' fotogrammi');
  finche(() => D.app.scene.menu, 200, tap); finche(() => nome() === 'Cut', 200, tap); log.push('prologo'); const cut = () => { let c = 0; while (nome() === 'Cut' || nome() === 'Card') { passo(tap(f)); if (++c > 9000) throw new Error('filmato infinito'); } };
  const vai = c => { const g = D.app.scene, s = g.wd.spawns.find(q => q.c === c); let y = s.y; g.p.place(s.x - 40, y - 2); g.p.vx = 0; g.wd.updateCam(g.p, true); g.spawnNear(true); };
  for (let i = 0; i < 3; i++) {
    cut(); let g = D.app.scene; log.push('livello ' + i + ' ' + nome()); if (!g.wd) throw new Error('manca il livello'); g.p.inv = 1e6; D.save.easy = false;
    for (let k = 0; k < 60; k++) passo(['right']);
    // Svenimento e ripartenza dal graffito.
    vai('G'); for (let k = 0; k < 70; k++) passo(['right']); const ck = g.check.x; g.p.inv = 0; g.p.hp = 1; g.p.hurt(1, 1); if (!g.p.dead) throw new Error('non sviene'); finche(() => !g.p.dead, 800, tap); if (Math.abs(g.p.cx - ck) > 30) throw new Error('ripartenza sbagliata'); log.push('sviene e riparte'); g.p.inv = 1e6;
    if (i === 0) { vai('l'); for (let k = 0; k < 90; k++) passo(k % 30 < 3 ? ['b'] : k < 25 ? ['right'] : []); if (g.wd.grid.some(q => q.includes('D'))) { g.p.x = g.wd.spawns.find(q => q.c === 'l').x - 50; for (let k = 0; k < 90; k++) passo(k % 30 < 3 ? ['b', 'right'] : []); } log.push('cancello aperto: ' + !g.wd.grid.some(q => q.includes('D'))); vai('!'); for (let k = 0; k < 120; k++) passo(['right']); if (!g.chase) throw new Error('niente inseguimento'); log.push('inseguimento'); g.p.inv = 1e6; }
    if (i === 1) { vai('V'); for (let k = 0; k < 60; k++) passo(['right']); finche(() => !g.talk, 2500, tap); if (!g.p.hasVirgil) throw new Error('Virgilio assente'); log.push('Virgilio'); }
    if (i === 2) { vai('E'); for (let k = 0; k < 80; k++) passo(['right']); if (!g.talk) throw new Error('Caronte non chiede obolo'); finche(() => !g.talk, 900, tap); vai('O'); { const s = g.wd.spawns.find(q => q.c === 'O'); g.p.place(s.x, s.y); } for (let k = 0; k < 60 && !g.obol; k++) passo([]); log.push('obolo ' + g.obol); { const y = g.wd.grid.findIndex(r => r.includes('D')), x = g.wd.grid[y].indexOf('D'); g.p.place(x * 16 - 30, 160); g.wd.updateCam(g.p, true); g.spawnNear(true); for (let k = 0; k < 60; k++) passo(['right']); if (g.wd.grid.some(r => r.includes('D'))) throw new Error('il cancello non si apre'); log.push('cancello a pedaggio aperto'); } }
    vai('E'); finche(() => D.app.scene !== g || g.win > 100, 900, () => ['right']); finche(() => D.app.scene !== g, 600);
    if (i > 0) { g = D.app.scene; log.push('arena ' + g.arena); let hits = 0, t0 = f; const n = finche(() => D.app.scene !== g, 26000, n => { if (g.talk) return tap(n); const p = g.p, q = g.boss; p.inv = 1e6; if (!q) return []; const d = q.x + q.w / 2 - p.cx, k = []; if (n % 10 < 2) k.push('b'); if (Math.abs(d) > 90 || Math.sign(d) !== p.face) k.push(d > 0 ? 'right' : 'left'); if (n % 90 < 18) k.push('a'); return k; }); log.push('boss battuto in ' + Math.round(n / 60) + ' s'); }
  }
  cut(); log.push('arrivo: ' + nome()); for (let k = 0; k < 200; k++) passo(); finche(() => nome() === 'MapScene', 600, tap); log.push('mappa, livello salvato ' + D.save.level);
  return log;
}).catch(e => ['ERRORE ' + e.message.slice(0, 400)]);
console.log(r.join('\n')); console.log('errori console:', err.slice(0, 5)); await b.close(); process.exit(r.some(x => x.startsWith('ERRORE')) || err.length ? 1 : 0);
