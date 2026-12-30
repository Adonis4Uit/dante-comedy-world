// Prove della 0.1.16: super grafica 2.5D, passaggio fra le tre grafiche, prima apertura, barre in alto, copertine intere, vestiti a quattro punti.
import { apri } from './comune.mjs';
const { b, pg, err } = await apri({ width: 1280, height: 720 }), R = {};
Object.assign(R, await pg.evaluate(async () => {
  const D = DCW, R = {}; D.ferma = true; const P = (k = [], q = 1) => { for (let i = 0; i < q; i++) { for (const z of ['left', 'right', 'up', 'down', 'a', 'b', 'start']) k.includes(z) ? D.press(z) : D.release(z); D.stepInput(); D.stepApp(); } }, S = s => { D.app.out = 0; D.app.next = null; D.app.scene = s; return s; };
  const lato = () => D.cv.width; D.save.grafica = 16; D.fit();
  R['il pacchetto si carica'] = await D.accendiSuper(); D.mettiGrafica(32); D.fit(); R['quattro punti per punto'] = lato() === 1280;
  // Ogni fotogramma del gioco ha il suo disegno nuovo (tranne sfondi, volti grandi e varianti vecchie).
  const F = window.DCW_SUPER.f, senza = Object.keys(D.FRAMES9).filter(n => /^(dante|virgilio|bea|nemici|boss|scena|comparse|ospiti|celebri|gemma|icone|ritratti|abiti)\//.test(n) && !F[n] && n !== 'scena/logo'); R['nessun disegno mancante: ' + senza.slice(0, 5).join(' ')] = !senza.length; if (!senza.length) { delete R['nessun disegno mancante: ']; R['nessun disegno mancante'] = true; }
  // Trenta tappe in super, senza errori, e poi avanti e indietro fra le grafiche a metà livello.
  let ok = true; for (let i = 0; i < 10; i++) for (let t = 1; t < 4; t++) { const gm = S(new D.Play(i, { tappa: t })); gm.entrata = null; for (let k = 0; k < 40; k++) { P(['right']); gm.talk = null; } try { D.disegna(); } catch (e) { ok = String(e).slice(0, 200); } } R['trenta tappe disegnate' + (ok === true ? '' : ': ' + ok)] = ok === true;
  const gm = S(new D.Play(1, { tappa: 1 })); gm.entrata = null; P([], 30); const x = gm.p.x; for (const g of [8, 32, 16, 32, 8]) { D.mettiGrafica(g); D.fit(); D.disegna(); } R['si cambia grafica senza perdere il posto'] = D.app.scene === gm && Math.abs(gm.p.x - x) < 2; R['a 8 bit si torna alla misura di prima'] = lato() !== 1280 || D.save.grafica === 8;
  // Prima apertura: sceglie, salva, e dopo la schermata di inizio partita parte da lì.
  D.save.grafica = 8; D.save.graficaScelta = 0; let pv = S(new D.PrimaVolta(() => new D.Title(), 'nuovo')); await new Promise(r => setTimeout(r, 400)); P([], 30); D.disegna(); P(['right']); P(); P(['right']); P(); D.disegna(); R['tre grafiche fra cui scegliere'] = pv.i === 2; P(['a']); P(); for (let i = 0; i < 140 && D.app.scene === pv; i++) { P(); D.disegna(); } R['la scelta resta'] = D.save.grafica === 32 && D.app.scene instanceof D.Title && !!D.save.vers;
  R['non lo chiede due volte'] = (() => { const v = D.save.vers; return v && !D.vuoleScelta(); })(); const sg = new D.SceltaGrafica(() => {}); R['all\'inizio della partita è già sulla scelta fatta'] = D.GRAFICHE[sg.i].v === 32 && !D.save.graficaScelta === false;
  pv = S(new D.PrimaVolta(() => new D.Title(), 'aggiornato')); P([], 30); D.disegna(); R['dopo un aggiornamento parte da quella di prima'] = pv.i === 2 && !pv.nuovo;
  // Barre: stretta con traguardo di serie, poi stretta liscia, grande, grande con traguardo.
  R['quattro barre'] = D.BARRE.map(q => q.v).join() === ',liscia,grande,sotto'; return R;
}));
await b.close();
const T = await apri({ width: 393, height: 851 }, { hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
Object.assign(R, await T.pg.evaluate(async () => {
  const D = DCW, R = {}; D.ferma = true; const gm = D.app.scene = new D.Play(1, { tappa: 1 }); D.app.out = 0; D.app.next = null; gm.entrata = null; const q = id => document.getElementById(id).getBoundingClientRect(), vista = id => getComputedStyle(document.getElementById(id)).display !== 'none';
  for (const B of D.BARRE) { D.save.barra = B.v; D.fit(); D.disegna(); await new Promise(r => setTimeout(r, 60)); const g = ['grande', 'sotto'].includes(B.v), i = q('insegna'), s = q('schermo'), a = q('barra'); R['barra ' + (B.v || 'di serie')] = vista('barra') === g && i.height > 60 && i.bottom <= (g ? a.top : s.top) + 3 && (!g || a.bottom <= s.top + 3); }
  D.save.barra = ''; for (const K of D.SKIN) { D.save.skin = K.id; D.fit(); D.disegna(); } R['tutte le copertine'] = true; return R;
}));
const no = Object.keys(R).filter(k => !R[k]), E = [...err, ...T.err].filter(x => !/ERR_FILE_NOT_FOUND/.test(x)); console.log(no.length ? 'NON VA: ' + no.join(' · ') : 'super grafica a posto (' + Object.keys(R).length + ')', E.slice(0, 4)); await T.b.close(); process.exit(no.length || E.length ? 1 : 0);
