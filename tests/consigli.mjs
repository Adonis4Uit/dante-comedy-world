// Difficoltà, consigli, boss spiegati, partite, mira, colpo caricato, copertine, cambio arma (0.1.15). Uso: node tests/consigli.mjs
import { tel } from '../tools/prove/tel.mjs';
const { b, pg, err } = await tel({ width: 640, height: 360 }, 1);
const R = await pg.evaluate(() => {
  const D = DCW, R = {}, zitto = () => { window.S.talk = null; window.S.scheda = null; }, play = (i, o) => { const g = vai(new D.Play(i, o)); g.entrata = null; g.control = true; return g; };
  // Difficoltà: cuori e nemici.
  D.save.schede = 0; const cuori = [0, 1, 2, 3].map(v => { D.mettiGrado(v); return play(2, { tappa: 1 }).p.maxHp; }); R['cuori per difficoltà'] = cuori.join() === '3,5,3,2' && D.save.easy === false; D.mettiGrado(0); R['super facile non toglie cuori'] = D.save.easy === true; D.mettiGrado(2);
  { const s = vai(new D.SceltaGrado(() => { R['si sceglie e si parte'] = D.save.grado === 3; vai(new D.Title()); }, () => new D.Title())); passi(20); passi(4, k => k === 1 ? ['down'] : []); passi(4, k => k === 1 ? ['a'] : []); D.mettiGrado(2); }
  // Schede la prima volta.
  D.save.schede = 1; D.save.lette = {}; D.save.boss9 = {}; let g = play(0, { tappa: 2 }); let visto = ''; for (let i = 0; i < 200 && !visto; i++) { passi(1); if (window.S.scheda) visto = window.S.scheda.titolo || window.S.scheda.id || 'x'; } R['scheda del silenzio'] = !!visto;
  // Boss: la spiegazione arriva, poi «colpisci ora».
  g = play(0, { arena: true }); let sch = 0; for (let i = 0; i < 1600 && !sch; i++) { passi(1, () => window.S.talk && i % 12 === 0 ? ['a'] : []); if (window.S.scheda && window.S.boss) sch = 1; } R['come si batte San Pietro'] = !!sch && !!D.save.boss9[IN('SAN PIETRO')];
  // Battute di inizio tappa: tutte leggibili, con facce che esistono.
  R['battute per ventisei tappe'] = Object.keys(D.APRE).length >= 26 && Object.values(D.APRE).every(L => L.every(q => q[2].length < 95));
  // Partite: copia, apri, cancella; le impostazioni restano.
  D.save.schede = 0; D.save.grafica = 16; D.save.level = 4; D.save.florins = 77; R['copia'] = D.copiaPosto(D.attivaP(), 3) && D.elencoP()[3].florins === 77; const da = D.attivaP(); D.apriPosto(1, { level: 1, florins: 5 }); R['altra partita, stessa grafica'] = D.save.level === 1 && D.save.florins === 5 && D.save.grafica === 16; D.apriPosto(da); R['si torna alla prima'] = D.save.level === 4 && D.save.florins === 77; D.cancellaPosto(3); R['si cancella'] = !D.elencoP()[3]; for (const k of [0, 1]) { const P = vai(new D.Partite(k ? 'nuova' : '')); passi(30); passi(20, k => k === 5 ? ['down'] : k === 10 ? ['a'] : []); } R['schermata partite'] = true;
  // Mira e colpo caricato.
  g = play(2, { tappa: 1 }); g.p.who = 'dante'; passi(30, () => { zitto(); return []; }); const n = window.S.wd.shots.length; passi(6, k => k < 2 ? ['up', 'b'] : ['up']); R['tiro in alto'] = window.S.wd.shots.some(s => s.from === 'p' && s.vy < -1); window.S.wd.shots = []; passi(90, k => k < 80 ? ['b'] : []); R['colpo caricato'] = window.S.wd.shots.some(s => s.from === 'p' && (s.kind === 'parola' || s.w > 12));
  // Cambio arma: il gioco aspetta.
  g.apriArmi(); const t = g.t; passi(5); R['cambio arma: tutto fermo'] = g.t === t && !!g.rapida; passi(4, k => k === 1 ? ['b'] : []);
  // Copertine, pad e intervista: disegnano senza errori.
  const sk = new Set(); for (let i = 0; i < 9; i++) { D.cambiaSkin(1); D.fit(); D.disegna(); sk.add(D.save.skin || ''); } R['nove copertine'] = sk.size === 9; for (const c of ['nemici/tronco0', 'nemici/cuoco0', 'nemici/rana0', '']) { vai(new D.Intervista(() => new D.Title(), c)); passi(120); } R['intervista'] = true;
  return R;
});
const no = Object.keys(R).filter(k => !R[k]); console.log(no.length ? 'NON VA: ' + no.join(' · ') : 'consigli a posto (' + Object.keys(R).length + ')', err.slice(0, 4)); await b.close(); process.exit(no.length || err.length ? 1 : 0);
