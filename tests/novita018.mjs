// Prove della 0.1.8: schede che fermano il gioco, borsa veloce, botteghe e oggetti, password, grafica a 8 e 16 bit, chi segue, nuvola a cuore, combo finale, comandi ai lati nei menu.
import { apri } from './comune.mjs';
const { b, pg, err } = await apri({ width: 844, height: 390 }, { hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
const R = await pg.evaluate(() => {
  const D = DCW, R = {}; D.ferma = true; const T = ['left', 'right', 'up', 'down', 'a', 'b', 'c', 'd', 'start', 'borsa'];
  const P = (k = [], q = 1) => { for (let i = 0; i < q; i++) { for (const z of T) k.includes(z) ? D.press(z) : D.release(z); D.stepInput(); D.stepApp(); } }, S = s => { D.app.out = 0; D.app.next = null; D.app.scene = s; P([], 2); return s; }, tocca = k => { P([k]); P([], 2); };
  const vai = (gm, c) => { const s = gm.wd.spawns.find(z => z.c === c); if (!s) return null; gm.p.place(s.x - 4, s.y - 2); gm.wd.updateCam(gm.p, true); gm.spawnNear(true); for (const e of gm.wd.ents) if (e.enemy) e.gone = true; P([], 20); return s; };
  // Schede: una volta sola, e il gioco aspetta.
  Object.assign(D.save, { schede: 1, lette: {}, florins: 60, borsa: {}, armi: {}, arma: {}, level: 5, trucchi: {} }); let gm = S(new D.Play(1)); gm.p.partner = 'virgilio'; for (let i = 0; i < 200 && !gm.scheda; i++) P(); const t0 = gm.t; R['la scheda si apre'] = !!gm.scheda; P([], 60); R['e il gioco aspetta'] = gm.t === t0; tocca('a'); R['si chiude con A'] = !gm.scheda; const id = Object.keys(D.save.lette)[0]; R['resta letta'] = !!D.save.lette[id];
  let n = 0; for (let i = 0; i < 900; i++) { P(); if (gm.scheda) { n++; P([], 20); tocca('a'); } } R['non arrivano a raffica'] = n <= 2; D.save.schede = 0;
  // Borsa veloce.
  tocca('borsa'); R['borsa veloce'] = !!gm.rapida; P([], 8); const t1 = gm.t; P([], 30); R['la borsa ferma il gioco'] = gm.t === t1; if (gm.rapida.riga) tocca('up'); R['si sale alla fila delle armi'] = gm.rapida.riga === 0; tocca('right'); tocca('a'); const arma = Object.keys(D.save.armi)[0]; R['si compra un\'arma'] = !!arma && D.save.arma.dante === arma; tocca('down'); tocca('a'); R['si compra un oggetto e va in tasca'] = !!D.save.tasca && D.save.borsa[D.save.tasca] === 1; tocca('c'); R['si passa a Virgilio'] = gm.rapida.w === 'virgilio'; tocca('borsa'); R['e si chiude'] = !gm.rapida;
  P([], 4); D.disegna(); R['tocco sulla barra'] = gm.tap(196, 10) === false && !!gm.rapida; P([], 8); tocca('borsa');
  // Bottega, sacco, panchina, fontana, distributore: presenti nei livelli e usabili.
  D.save.florins = 100; R['porta della bottega'] = !!vai(gm, '⌂'); P([], 5); tocca('up'); P([], 60); const bo = D.app.scene; R['si entra'] = bo instanceof D.Bottega; if (bo instanceof D.Bottega) { gm.p.hp = 1; const f = D.save.florins; bo.i = 0; tocca('a'); R['il panino cura'] = gm.p.hp === 2 && D.save.florins === f - 4; tocca('b'); P([], 60); R['si torna nel livello'] = D.app.scene === gm && !gm.sospeso; }
  const f1 = D.save.florins; vai(gm, '¤'); P([], 10); R['sacco di fiorini'] = D.save.florins >= f1 + 10; gm.p.hp = 1; vai(gm, '§'); tocca('up'); R['panchina'] = !!gm.talk; for (let i = 0; i < 400 && gm.talk; i++) P(i % 20 < 2 ? ['a'] : []); P([], 5); R['ci si riposa'] = gm.p.hp === 2;
  gm = S(new D.Play(2)); gm.p.partner = 'virgilio'; D.save.florins = 50; const m = vai(gm, '¥'); tocca('up'); R['distributore'] = !!m && m.st === 1; for (let i = 0; i < 300 && m && m.st < 4; i++) { gm.p.face = 1; gm.p.x = m.x - 26; gm.control = true; P(i % 24 < 2 ? ['b'] : []); } R['a pugni cade tutto'] = !!m && m.st === 4;
  gm = S(new D.Play(4)); gm.p.partner = 'virgilio'; const fo = vai(gm, '∩'); tocca('up'); R['fontana'] = !!fo && fo.volte === 1;
  // Nuvola a cuore: parte dopo il conto, sale e scende coi tasti.
  gm = S(new D.Play(4)); gm.p.partner = 'virgilio'; vai(gm, 'η'); const c = gm.wd.ents.find(e => e.nuvolaCuore); gm.p.place(c.x + 16, c.y - 1); P([], 12); const x0 = c.x; R['si sale sulla nuvola'] = gm.p.ride === c; R['aspetta'] = c.x === x0; P([], 60); R['poi parte'] = c.x > x0; const y0 = c.y; P(['up'], 16); R['sale'] = c.y < y0; const y1 = c.y; P(['down'], 16); R['scende'] = c.y > y1;
  // Chi segue sta sempre su qualcosa.
  const q = gm.p.scia.q; R['Virgilio è sulla nuvola'] = !!q && Math.abs(q.y - c.y) < 3 && q.x > c.x - 4 && q.x < c.x + c.w + 4; D.portaCiacco(gm, gm.p.x - 40, gm.p.feet); P([], 80); R['Ciacco pure'] = Math.abs(gm.ciacco.y + 26 - c.y) < 4;
  // Domande: prima di ripetersi escono tutte.
  R['tante domande, senza ripetizioni'] = D.QUIZ.length >= 30 && (() => { D.save.quizFatti = []; const V = new Set(); for (let i = 0; i < D.QUIZ.length; i++) V.add(D.nuovaDomanda()[0]); return V.size === D.QUIZ.length; })();
  // Grafica: da 16 a 8 bit e ritorno, senza perdere niente.
  const o = S(new D.Options()); o.i = o.r.findIndex(q => q.n === IN('GRAFICA')); D.disegna(); const img = () => { D.disegna(); const d = D.cv.getContext('2d').getImageData(0, 0, 64, 64).data; return d.length; }; tocca('a'); R['16 bit'] = D.save.grafica === 16; P([], 70); img(); tocca('a'); R['super 2.5D'] = D.save.grafica === 32 && !D.save.cart30; P([], 70); img(); tocca('a'); R['cartone'] = D.graficaOra() === 30; P([], 70); img(); tocca('a'); P([], 70); R['8 bit'] = D.save.grafica === 8; o.i = o.r.length; D.save.mus = 1; tocca('a'); R['torna al predefinito'] = D.save.mus === 4;
  // Combo finale con le sue illustrazioni.
  gm = S(new D.Play(1, { arena: true })); for (let i = 0; i < 500 && !gm.boss; i++) P(i % 12 < 3 ? ['a'] : []); gm.p.inv = 1e6; gm.finale = { B: gm.boss, t: 0, coppia: 'virgilio' }; for (let i = 0; i < 230 && gm.finale; i++) { P(); D.disegna(); } R['combo finale'] = !gm.finale && gm.boss && gm.boss.hp <= 0;
  // Guida e mappa di Beatrice.
  const g2 = S(new D.Manuale(() => new D.Title())); let ok = true; for (let i = 0; i < 29; i++) { tocca("right"); try { D.disegna(); } catch (e) { ok = false; } } R['guida in ventinove pagine'] = ok && g2.i === 0;
  return R;
});
// Password: quella sbagliata non apre, quella giusta sì (si passa da fuori: DCW_CHIAVE=… node tests/novita018.mjs).
await pg.evaluate(() => { const D = DCW; D.save.chiave = ''; const t = D.app.scene = new D.Title(); t.menu = true; D.app.out = 0; D.app.next = null; for (const k of window.PORTA) { D.press(k); D.stepInput(); D.segreto(); D.release(k); D.stepInput(); D.segreto(); } });
const prova = async s => { await pg.fill('#dcwpw', s); await pg.click('[role=dialog] button[type=submit]'); await pg.waitForTimeout(1500); return pg.evaluate(() => { const D = DCW; for (let i = 0; i < 60; i++) { D.stepInput(); D.stepApp(); } return D.app.scene instanceof D.Officina; }); };
if (process.env.DCW_PORTA) { R['password sbagliata: chiuso'] = !(await prova('sbagliata-di-proposito')); if (process.env.DCW_CHIAVE) { await pg.waitForTimeout(600); R['password giusta: aperto'] = await prova(process.env.DCW_CHIAVE); } } else console.log('(senza DCW_PORTA la porta dell\'Officina non si prova)');
// Nei menu, sul telefono in orizzontale, i comandi non coprono lo schermo di gioco.
R['comandi ai lati nei menu'] = await pg.evaluate(async () => { const D = DCW; document.querySelectorAll('[role=dialog]:not(#scelta)').forEach(e => e.remove()); D.app.scene = new D.Options(); D.fit(); const s = document.getElementById('schermo').getBoundingClientRect(); return ['croce', 'ta', 'tb', 'tc', 'td'].every(i => { const r = document.getElementById(i).getBoundingClientRect(); return r.right <= s.left + 3 || r.left >= s.right - 3; }); });
const no = Object.keys(R).filter(k => !R[k]); console.log(no.length ? 'NON VA: ' + no.join(' · ') : 'novità 0.1.8 a posto (' + Object.keys(R).length + ')', err.slice(0, 4)); await b.close(); process.exit(no.length || err.length ? 1 : 0);
