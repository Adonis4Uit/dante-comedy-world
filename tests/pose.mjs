// Prove della 0.1.18: chi mira in alto guarda in alto (e torna com'era), gli abiti del guardaroba ci sono anche in 2.5D, niente facce vecchie.
import { apri } from './comune.mjs';
const { b, pg, err } = await apri({ width: 640, height: 360 }); const r = await pg.evaluate(async () => {
  const D = DCW, O = [], dice = (n, v) => O.push([n, !!v]); D.ferma = true; Object.assign(D.save, { grafica: 32, nointro9: true, schede: 0, graficaScelta: 1, level: 9 }); await D.accendiSuper(); D.fit();
  const passi = (n, t = () => []) => { for (let k = 0; k < n; k++) { const q = t(k); for (const z of ['left', 'right', 'up', 'down', 'a', 'b', 'c', 'd', 'e', 'start']) q.includes(z) ? D.press(z) : D.release(z); D.stepInput(); D.stepApp(); } };
  for (const s of D.SKINS9) { D.save.wear = { [s.w]: s.id }; D.rifai(); const no = Object.keys(D.FRAMES9).filter(k => (k.startsWith(s.w + '/') || new RegExp('^ritratti/' + s.w + '\\d').test(k)) && !D.fonte(k)[4]); dice('abito in 2.5D: ' + s.n + (no.length ? ' ' + no.slice(0, 4) : ''), !no.length); }
  D.save.wear = {}; D.save.colLiuto = ''; D.rifai();
  for (const w of ['dante', 'virgilio', 'bea']) for (const gr of [8, 32]) {
    D.save.grafica = gr; D.rifai(); const gm = new D.Play(w === 'bea' ? 0 : 1, { tappa: 1 }); D.app.scene = gm; gm.entrata = null; const p = gm.p; p.who = w; passi(40, () => { gm.talk = null; return []; }); gm.wd.ents = gm.wd.ents.filter(e => !e.foe); const f = () => p.frame().split('/')[1], n = w + ' ' + gr + ' ';
    passi(4, () => ['up']); dice(n + 'guarda in su senza sparare', f() === 'guarda'); passi(3, k => k ? ['up'] : ['up', 'b']); dice(n + 'spara in su', /^mirasu/.test(f())); passi(60); dice(n + 'poi torna normale', !/^mira/.test(f()));
    passi(8, () => ['up', 'right']); passi(2, k => k ? ['up', 'right'] : ['up', 'right', 'b']); dice(n + 'di corsa in diagonale', /^miradiag/.test(f())); passi(60); passi(8, k => k < 6 ? ['a'] : ['a', 'down']); passi(2, k => k ? ['down'] : ['down', 'b']); dice(n + 'in salto verso il basso', f() === 'miragiu'); passi(80);
    passi(40, () => ['up', 'b']); dice(n + 'mentre carica in su', /^mirasu/.test(f())); passi(60); passi(3, k => k ? [] : ['b']); dice(n + 'dritto resta dritto', f() === 'lancia');
  }
  D.save.eroe = { nome: '', corpo: 'dante', testa: '', cappello: 'cowboy', viso: '', veste: 0, pelle: 0, capelli: 0, on: 1 }; D.rifai(); { const gm = new D.Play(1, { tappa: 1 }); D.app.scene = gm; gm.entrata = null; gm.p.who = 'dante'; passi(40, () => { gm.talk = null; return []; }); passi(3, k => k ? ['up'] : ['up', 'b']); dice('col cappello restano le pose di prima', gm.p.frame() === 'dante/guarda'); } delete D.save.eroe; D.rifai();
  return O;
});
let no = 0; for (const [n, v] of r) if (!v) { no++; console.log('NO', n); } console.log(r.length - no + ' su ' + r.length); if (err.length) { console.log(err.slice(0, 3)); no++; } await b.close(); process.exit(no ? 1 : 0);
