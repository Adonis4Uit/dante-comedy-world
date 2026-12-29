// Esplora tutti i movimenti possibili del personaggio (senza nemici) e controlla che uscita e oggetti si possano raggiungere.
import { apri } from './comune.mjs';
// Livelli: 0-5 i cerchi, p0… i PLUS. Vento spento, campane già suonate, portoni aperti: quei meccanismi hanno la loro prova in meccaniche.mjs.
const { b, pg, err } = await apri(); let ok = true; const QUALI = process.argv.length > 2 ? process.argv.slice(2) : ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'p0', 'p1', 'p4', 'p5', 'p6', 'p7', 'p8', 'p9', 'p10', 'p11', 'p12', 'p14', 'd0'];
for (const id of QUALI) { const i = id;
  const r = await pg.evaluate(async i => {
    const { Play, app, pad, hit } = DCW; const extra = /^[pd]/.test(i); const gm = new Play(i[0] === 'd' ? DCW.DI_CASA.flatMap(p => p.livelli)[+i.slice(1)] : extra ? DCW.PLUS[+i.slice(1)] : +i); i = extra ? 9 : +i; app.scene = { step() { }, draw() { } };
    const wd = gm.wd, p = gm.p; p.partner = null; gm.control = true; gm.comment = gm.trofeo = gm.stat = () => { };
    // Tutto aperto: cancelli, muri crepati e passaggi di Virgilio si provano a parte.
    for (const row of wd.grid) for (let x = 0; x < row.length; x++) if (row[x] === 'X') row[x] = '.'; else if (row[x] === '[' || row[x] === ']') row[x] = '='; else if (row[x] === '_') row[x] = '#';
    wd.porta = true; gm.entraLibro = gm.chiedi = gm.say = () => { };
    wd.part = wd.burst = () => { }; gm.pop = () => { };
    const items = wd.spawns.filter(s => 'PTO+LNH$oElGV!AQUMζγ&λ'.includes(s.c)).map(s => ({ c: s.c, x: s.x, y: s.y - 8, got: false }));
    const tutte = []; for (const s of wd.spawns) if ('Zz~hQUMηñ╫¶①②'.includes(s.c)) { gm.wd.cam.x = s.x - 160; const save = wd.spawns; s.live = s.done = false; wd.spawns = [s]; wd.ents = []; gm.spawnNear(true); for (const e of wd.ents) if (e.stendi) e.stendi(); tutte.push(...wd.ents); wd.spawns = save; } wd.ents = tutte;
    for (const e of wd.ents) if (e.libro) { const it = items.find(z => z.x === e.s.x && z.y === e.s.y - 8); it.libro = true; e.bump = () => { it.got = true; }; }
    const plats = wd.ents.filter(e => e.plat), harps = wd.ents.filter(e => e.k === 'h' || e.k === 'ñ'), nuvole = plats.filter(e => e.spinta === undefined && e.x0 !== undefined && e.st !== undefined); const NF = ['st', 'x', 'y', 't', 'sopra', 'solo', 'gone', 'dx', 'dy'];
    let bad = false; p.hurt = () => { bad = true; }; p.fall = () => { bad = true; };
    const F = ['x', 'y', 'vx', 'vy', 'face', 'coyote', 'buf', 'jumps', 'spin', 'ground', 'bounced', 'hitX', 'head', 'ride', 'low', 'h', 'who', 'partner', 'drop', 'scala', 'appeso', 'acqua']; const vert = !!gm.def.verticale, al = !!gm.def.contrario, met = s => vert ? -s.p[1] : al ? -s.p[0] : s.p[0];
    const snap = () => ({ p: F.map(f => p[f]), t: wd.t, v: plats.map(q => q.t === undefined ? 0 : q.t), c: nuvole.map(q => NF.map(f => q[f])) });
    const load = s => { F.forEach((f, k) => { p[f] = s.p[k]; }); p.trail = []; p.swapT = p.inv = 0; p.alto = undefined; p.piantato = p.gallina = p.lite = p.frena = p.occhi = 0; p.cambiT = []; wd.reveal = p.who === 'virgilio' ? 99 : 0; { const H = { dante: [1.5, .1, .14, .3], virgilio: [1.35, .09, .13, .28], bea: [1.85, .14, .16, .3] }[p.who]; [p.max, p.acc, p.fric, p.down] = H; } wd.t = s.t; nuvole.forEach((q, k) => NF.forEach((f, z) => { q[f] = s.c[k][z]; })); plats.forEach((q, k) => { if (nuvole.includes(q)) return; if (q.constructor.name === 'Vanish' || q.onRide) { q.t = s.v[k]; q.gone = q.t >= 46; } else { q.step(gm); q.step(gm); } }); };
    const ACT = [...(nuvole.length || plats.some(e => e.scala) ? [['up', 0], ['down', 0]] : []), ['right', 0], ['right', 1], ['left', 0], ['left', 1], ['', 0], ['', 1], ['right', 0, 1], ['left', 0, 1], ['', 1, 1], ['', 0, 0, 1]];
    const cols = []; let seen = new Set(), q = [snap()]; let n = 0, sorts = 0, maxX = 0; 
    const temp = plats.some(e => e.r !== undefined && e.k !== undefined), period = temp ? 96 : Math.round(2 * Math.PI / (vert ? .011 : .017)), fetta = temp ? 8 : 30;
    const cerca = (limite, meta) => {
    while (q.length && n < limite && !(meta && meta.got)) {
      const s = q.pop(); 
      for (const [d, a, giu, cam] of ACT) {
        load(s); if (cam && (!p.partner || !p.ground)) continue; if (giu && !p.ground) continue; bad = false; const wasA = s.a;
        for (let k = 0; k < 7 && !bad; k++) {
          for (const z in pad) { pad[z] = hit[z] = false; } if (d) pad[d] = true; if (giu) pad.down = true; if (cam && k === 0) hit.c = true; if (a) { pad.a = true; if (k === 0 && !wasA) hit.a = true; }
          wd.t++; for (const e of plats) e.step(gm); p.step(); for (const h of harps) h.step(gm);
          for (const it of items) if (!it.got && !it.libro && Math.abs(p.cx - it.x) < 12 && p.y < it.y + 8 && p.feet > it.y - 8) it.got = true;
        }
        if (bad || (meta && !meta.libera && Math.abs(p.x - meta.x) > 340)) continue; n++; maxX = Math.max(maxX, p.x);
        if (p.ground && !cols[p.cx >> 4]) cols[p.cx >> 4] = snap(); const near = plats.some(e => Math.abs(e.x + 24 - p.cx) < 110);
        const key = [p.low ? (p.x >> 2) + 9000 : p.x >> 3, p.y >> 3, Math.round(p.vx * .9), Math.round(p.vy * .45), p.jumps, p.scala ? 1 : 0, a, p.ground ? 1 : 0, p.low ? 1 : 0, p.who[0], near ? Math.floor((wd.t % period) / fetta) : 0, plats.filter(e => e.onRide && !nuvole.includes(e) && Math.abs(e.x + 16 - p.cx) < 60).map(e => (e.t < 0 ? -1 : e.t >> 4)).join('/'), nuvole.filter(e => e.st === 1 && Math.abs(e.x + 16 - p.cx) < 60).map(e => (e.x >> 4) + ',' + (e.y >> 3)).join('/')].join();
        if (seen.has(key)) continue; seen.add(key); const z = snap(); z.a = a; q.push(z);
      }
      if (!(++sorts % (meta && !meta.libera ? 700 : 4000))) q.sort(meta && !meta.libera ? (u, v) => Math.abs(v.p[0] - meta.x) + Math.abs(v.p[1] + 14 - meta.y) - Math.abs(u.p[0] - meta.x) - Math.abs(u.p[1] + 14 - meta.y) : (u, v) => met(u) - met(v));
    }
    };
    // In Selva, Dante arriva da solo fino a Virgilio; da lì in poi sono in due.
    if (i === 1) { const v = items.find(z => z.c === 'V'); cerca(2500000, { get got() { return v.got; }, x: 0, y: 0, libera: true }); if (!v.got) return { id: gm.def.id, aperto: false, n, maxX: Math.round(maxX / 16), w: wd.w, manca: ['V non raggiunto'], tot: items.length }; for (let c = 0; c < cols.length; c++) if (cols[c]) cols[c].p[F.indexOf('partner')] = 'virgilio'; q = cols.filter(Boolean).slice(-6); seen = new Set(); n = 0; }
    maxX = al ? wd.w * 16 : 0; if (i >= 2 && gm.def.hero !== 'bea') { p.partner = 'virgilio'; q = [snap()]; }
    cerca(i === 4 || temp ? 6000000 : 2500000);
    // I cancelli restano chiusi finché non si arriva alla leva (a tiro) o all'obolo.
    const chiave = items.find(z => z.c === (gm.def.needObol ? 'O' : 'l')), chiusi = wd.grid.some(r => r.includes('D')); let aperto = !chiusi;
    if (chiusi && chiave) { for (const back of [3, 7, 12, 5, -4]) if (!chiave.got) { const c = cols[(chiave.x >> 4) - back]; if (c) { seen = new Set(); q = [c]; n = 0; cerca(900000, chiave); } } }
    if (chiusi && chiave && (chiave.got || (chiave.c === 'l' && cols[(chiave.x >> 4) - 2]))) { aperto = true; for (const r of wd.grid) for (let x = 0; x < r.length; x++) if (r[x] === 'D') r[x] = '.'; q = cols.filter(Boolean).slice(-6); seen = new Set(); n = 0; cerca(2500000); }
    // Per ciò che manca si riparte da più punti vicini, cercando in quella direzione.
    for (const it of items) for (const back of [3, 7, 12, 17, -4]) if (!it.got) { const c = cols[(it.x >> 4) - back]; if (!c) continue; seen = new Set(); q = [c]; n = 0; cerca(900000, it); }
    return { id: gm.def.id, aperto, n, maxX: Math.round(maxX / 16), w: wd.w, manca: items.filter(z => !z.got).map(z => z.c + '@' + Math.floor(z.x / 16) + ',' + Math.floor(z.y / 16)), tot: items.length };
  }, i);
  if (!r.aperto) ok = false; console.log(r.id, 'cancello', r.aperto ? 'apribile' : 'BLOCCATO', '| stati', r.n, '| più lontano', r.maxX, 'di', r.w, '| presi', r.tot - r.manca.length, 'di', r.tot, '| mancano:', r.manca.join(' ') || 'nessuno'); if (r.manca.length) ok = false;
}
console.log(err.slice(0, 3)); await b.close(); process.exit(ok ? 0 : 1);
