// Avvio: ciclo a passo fisso, adattamento a telefono, tablet e computer, tasti a sfioramento, schermo intero.
import { Z, buf, g, W, H, clamp, loadAtlas, loadSave, save, storeSave, stepInput, setTouch, clearInput, press, release, pad, hit, dev, textC, text, rect, spr, sprBody, sprFeet, sprPart } from './core.js';
import { initAudio, play, sfx, nota, fissaMusica } from './audio.js';
import { app, go, stepApp, drawApp, Title, Play, Loading, applySkins, applyOpz, startLevel, cutGate, cutCage, cutSelva, cutPorta, cutBarca, cutBand, cutFall, Gallery, Options, FineDemo, big, bigText } from './scenes.js';
import { Gettone, Sigla } from './sigla.js';
import { leggiArchivio, prepara, rifai, MODI, daSito, DI_CASA, installa, scegli, indietro, attivi } from './pacchi.js';
import { segreto, effetti, Officina } from './officina.js';
import { Album, Plus, Jukebox, Giornale, leggiSfida, Sfidante, ALBUM, firma } from './premi.js';
import { Duello } from './duello.js';
import { MAKE, Item } from './actors.js';
import { Borsa } from './armi.js';
import { Oroscopo, Classifica, Intervista, Titoli } from './scenette.js';
import { PLUS, STANZE, PALESTRA } from './cerchi.js';
import { ascolta } from './audio.js';
import { preparaFoto } from './pacchi.js';
import { Talk, CIBI, VOCI_DI } from './scenes.js';
import { Laboratorio, Sartoria, TueVoci, Negozio, Museo, testina } from './laboratorio.js';
import { ganci } from './core.js';
import './battute.js';
import { portaCiacco, QUIZ, nuovaDomanda } from './compagni.js';
import { Manuale, Rapida } from './rapida.js';
import { Bottega } from './botteghe.js';
import { chiediPassword, impronta } from './blocco.js';
import { caricaPelle, vestiPelle, insegna, pannello, bottone, croce, el } from './pelle.js';
import { LEVELS } from './levels.js';
import { avviaNube, nube, Salvataggio } from './nuvola.js';

const cv = el('schermo'), cx2 = cv.getContext('2d'), root = el('gioco');
// Nelle app (APK, Windows, Linux, Mac) il contenitore mette a disposizione DCWApp.
const NATIVO = window.DCWApp || null;
const isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
root.classList.toggle('tocco', isTouch); if (isTouch) dev.k = 'tocco';

// ---------- disposizione ----------
let ritto = false, luci = 0;
const metti = (id, x, y, w, h, on = true) => { const s = el(id).style; s.display = on ? 'block' : 'none'; s.left = Math.round(x) + 'px'; s.top = Math.round(y) + 'px'; s.width = Math.round(w) + 'px'; s.height = Math.round(h) + 'px'; };
let misure = null, eraLettura = null;
// Quando si legge (menu, borsa, guide, dialoghi) i comandi vanno ai lati e non coprono niente; quando si gioca tornano grandi.
const lettura = () => { const s = app.scene; return !(s instanceof Play) ? app.ui === 'gioco' ? 0 : 2 : s.scheda || s.rapida || s.pause || s.talk || s.domanda || s.win > 60 || (s.p.dead > 60 && s.faintMsg) ? 1 : 0; };
function fit() {
  const w = innerWidth, h = innerHeight, d = devicePixelRatio || 1, z = getComputedStyle(el('bordi')), S = k => parseFloat(z['padding' + k]) || 0, st = S('Top'), sb = S('Bottom'), sl = S('Left'), sr = S('Right');
  ritto = h > w * 1.05; const cab = ritto && isTouch; app.tocco = isTouch; app.ritto = ritto; root.classList.toggle('ritto', ritto); root.classList.toggle('cabinato', cab); let gw, gh, gx, gy;
  if (cab) {
    // In verticale: insegna in alto, schermo al centro, pannello coi comandi sotto.
    const b = 6; gw = w - b * 2; gh = gw * H / W; const libero = h - st - gh - b * 2, pan = Math.max(Math.min(230 + sb, libero), libero - w * 240 / 360), ins = libero - pan; gx = b; gy = st + ins + b;
    metti('insegna', 0, st, w, ins, ins > 30); metti('pannello', 0, gy + gh + b, w, h - gy - gh - b); metti('latoS', 0, 0, 0, 0, false); metti('latoD', 0, 0, 0, 0, false);
    const py = gy + gh + b, ph = h - py - sb, cy = py + ph * .45, dim = Math.min(w * .42, ph * .66, 250), tb = Math.min(w * .185, ph * .3, 104), of = tb * .8; misure = { ins, w, pan: h - py };
    metti('croce', w * .275 - dim / 2, cy - dim / 2, dim, dim); const X = w * .735 - tb / 2, Y = cy - tb / 2; metti('ta', X, Y + of, tb, tb); metti('tb', X - of, Y, tb, tb); metti('tc', X, Y - of, tb, tb); metti('td', X + of, Y, tb, tb);
    const pw = 58, yy = py + ph * .93 - 22; { const n = app.full ? 3 : 2, pw2 = Math.min(pw, (w - 40) / n), tot = n * pw2 + (n - 1) * 10, x0 = (w - tot) / 2; metti('pieno', x0, yy, pw2, 26, !!app.full); metti('tz', x0 + (n - 2) * (pw2 + 10), yy, pw2, 26); metti('ts', x0 + (n - 1) * (pw2 + 10), yy, pw2, 26); }
  } else {
    const leg = isTouch ? (eraLettura = lettura()) : 0, largo = leg === 2 ? w - 2 * clamp(h * .19, 58, 84) : w, tutto = save.fill && !leg, k = Math.min(largo / W, h / H); gw = tutto ? w : W * k; gh = tutto ? h : H * k; gx = (w - gw) / 2; gy = (h - gh) / 2; const lato = gx, cor = save.frame && lato >= 40;
    metti('latoS', 0, 0, lato, h, cor); metti('latoD', w - lato, 0, lato, h, cor); metti('insegna', 0, 0, 0, 0, false); metti('pannello', 0, 0, 0, 0, false); misure = null;
    const on = isTouch, dim = Math.min(156, h * .4, w * .24), tb = Math.min(70, h * .185, w * .11), of = tb * .84, bx = Math.max(4, sl), by = Math.max(8, sb + 4);
    root.classList.toggle('leggo', !!leg);
    if (leg) { // Comandi piccoli, nei margini.
      const m = Math.max(54, Math.min(gx - 4, 150)), dm = Math.min(m, h * .36), a = Math.min(m * .92, h * .2, 78), q = Math.min(m / 2 - 2, a * .62), xr = w - 2 - m / 2, y0 = h - by - 4;
      metti('croce', 2 + (m - dm) / 2, y0 - dm, dm, dm, on); metti('ta', xr - a / 2, y0 - a, a, a, on); metti('tb', xr - a / 2, y0 - a * 2 - 6, a, a, on); metti('tc', xr - q - 2, y0 - a * 2 - q - 14, q, q, on); metti('td', xr + 2, y0 - a * 2 - q - 14, q, q, on);
    } else { metti('croce', bx, h - by - dim, dim, dim, on); const X = w - Math.max(10, sr + 4) - of - tb, Y = h - by - of - tb; metti('ta', X, Y + of, tb, tb, on); metti('tb', X - of, Y, tb, tb, on); metti('tc', X, Y - of, tb, tb, on); metti('td', X + of, Y, tb, tb, on); }
    metti('ts', w - Math.max(8, sr + 4) - 46, Math.max(8, st + 4), 46, 26, on); metti('tz', w - Math.max(8, sr + 4) - 46, Math.max(8, st + 4) + 34, 46, 26, on); metti('pieno', Math.max(8, sl + 4), Math.max(8, st + 4), 46, 26, on && !!app.full);
  }
  // Multipli interi quando si può; altrimenti si disegna più grande e si riduce appena.
  const k = Math.min(8, Math.max(1, Math.ceil(gw * d / (W * Z) - .02)) * Z); cv.width = W * k; cv.height = H * k; cx2.imageSmoothingEnabled = false; metti('schermo', gx, gy, gw, gh); metti('vetro', gx, gy, gw, gh);
  root.classList.toggle('linee', !!save.scan); vesti(true);
}
addEventListener('resize', fit); addEventListener('orientationchange', () => setTimeout(fit, 200)); document.addEventListener('fullscreenchange', () => setTimeout(fit, 60));

// ---------- schermo intero, vibrazione, uscita ----------
app.isFull = () => !!document.fullscreenElement;
if (NATIVO && NATIVO.schermo) { app.isFull = () => NATIVO.pieno(); app.full = () => NATIVO.schermo(); }
const puoPieno = !(NATIVO && NATIVO.schermo) && document.fullscreenEnabled && !(NATIVO && NATIVO.fisso);
if (puoPieno) app.full = async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } } catch (e) { /* non consentito qui */ } };
app.buzz = ms => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* senza vibrazione */ } };
if (NATIVO && NATIVO.esci) app.esci = () => { storeSave(); NATIVO.esci(); };
app.fit = fit; app.sigla = () => new Sigla(() => new Title());
el('pieno').addEventListener('click', () => { if (app.full) app.full(); });
addEventListener('keydown', e => { initAudio(); if ((e.code === 'KeyF' || e.code === 'F11') && !e.repeat && app.full) { e.preventDefault(); app.full(); } });

// ---------- tasti a sfioramento: contano la posizione del dito, anche se scivola ----------
const TASTI = ['a', 'b', 'c', 'd'], dita = new Map();
const centro = id => { const r = el(id).getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2 } : null; };
function versi(x, y) { const c = centro('croce'); if (!c) return []; const a = x - c.x, b = y - c.y, m = Math.hypot(a, b), K = []; if (m < c.r * .16) return K; if (Math.abs(a) > Math.abs(b) * .42) K.push(a < 0 ? 'left' : 'right'); if (Math.abs(b) > Math.abs(a) * .62) K.push(b < 0 ? 'up' : 'down'); return K; }
function qualeTasto(x, y, largo) { let best = null, bd = 1e9; for (const k of TASTI) { const c = centro('t' + k); if (!c) continue; const q = Math.hypot(x - c.x, y - c.y) - c.r; if (q < bd) { bd = q; best = k; } } return bd < largo ? best : null; }
function sync() {
  const on = new Set(); for (const f of dita.values()) for (const k of f.k) on.add(k);
  for (const k of ['left', 'right', 'up', 'down', ...TASTI, 'start', 'borsa']) { if (on.has(k) && !pad[k] && save.vib && k.length === 1) app.buzz(8); setTouch(k, on.has(k)); }
  croce(['left', 'right', 'up', 'down'].filter(k => on.has(k))); el('ts').classList.toggle('giu', on.has('start')); el('tz').classList.toggle('giu', on.has('borsa')); premuti = on; vesti(true);
}
let premuti = new Set();
function toccaSchermo(x, y) {
  const r = cv.getBoundingClientRect(), s = app.scene; if (!s || (!s.cinema && (x < r.left || x > r.right || y < r.top || y > r.bottom))) return;
  const px = (x - r.left) / r.width * W, py = (y - r.top) / r.height * H; if (!s.tap || s.tap(px, py)) { press('a'); setTimeout(() => release('a'), 60); }
}
root.addEventListener('pointerdown', e => {
  initAudio(); if (e.target.closest('#pieno')) return; e.preventDefault(); const x = e.clientX, y = e.clientY;
  if (isTouch && e.pointerType !== 'mouse') {
    if (e.target.closest('#tz')) { dita.set(e.pointerId, { t: 's', k: ['borsa'] }); sync(); return; }
    if (e.target.closest('#ts')) { dita.set(e.pointerId, { t: 's', k: ['start'] }); sync(); return; }
    const c = centro('croce'), t = qualeTasto(x, y, root.classList.contains('leggo') ? 6 : 20); if (t && !visNascosti()) { dita.set(e.pointerId, { t: 'b', k: [t] }); sync(); return; }
    if (c && !visNascosti() && Math.hypot(x - c.x, y - c.y) < c.r * (root.classList.contains('leggo') ? 1.1 : 1.45)) { dita.set(e.pointerId, { t: 'c', k: versi(x, y) }); sync(); return; }
    if (ritto && y > centro('schermo').y + centro('schermo').r) return;
  }
  toccaSchermo(x, y);
});
const visNascosti = () => !ritto && root.classList.contains('cinema');
root.addEventListener('pointermove', e => { const f = dita.get(e.pointerId); if (!f || f.t === 's') return; if (f.t === 'c') f.k = versi(e.clientX, e.clientY); else { const t = qualeTasto(e.clientX, e.clientY, 34); f.k = t ? [t] : []; } sync(); });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (dita.delete(e.pointerId)) sync(); });
root.addEventListener('contextmenu', e => e.preventDefault()); root.addEventListener('touchstart', e => { if (!e.target.closest('#pieno')) e.preventDefault(); }, { passive: false });
document.addEventListener('visibilitychange', () => { if (document.hidden) { clearInput(); dita.clear(); const s = app.scene; if (s instanceof Play && !s.pause && !s.talk && !s.win && !s.p.dead) s.pause = { i: 0 }; storeSave(); } });
// Il tasto «indietro» di Android vale come pausa.
window.DCWIndietro = () => { press('start'); setTimeout(() => release('start'), 60); };

// Disegni sui tasti: cambiano con chi guida.
function vesti(subito) {
  const s = app.scene; if (!s) return; const gioco = s instanceof Play, p = gioco ? s.p : null, w = p ? p.who : 'dante'; root.classList.toggle('cinema', !!s.cinema); if (!isTouch) return;
  vestiPelle(); bottone('a', premuti.has('a'), false, 'freccia'); bottone('b', premuti.has('b'), false, w === 'bea' ? 'icone/aureola' : w === 'dante' ? 'icone/penna' : 'icone/lanterna');
  bottone('c', premuti.has('c'), gioco && !p.partner, 'ritratti/' + (p && p.partner ? p.partner : w === 'dante' ? 'virgilio' : 'dante') + '0', [7, 6, 18, 15]); bottone('d', premuti.has('d'), gioco && !p.terz, w === 'bea' ? 'icone/chitarra' : w === 'dante' ? 'icone/rima' : 'icone/cristallo');
  if (subito) croce(['left', 'right', 'up', 'down'].filter(k => premuti.has(k))); if (misure) { if (misure.ins > 30) insegna(misure.w, misure.ins, luci); pannello(misure.w, misure.pan); }
}

let last = 0, acc = 0; const STEP = 1000 / 60;
function giro(t) {
  requestAnimationFrame(giro); if (window.DCW && DCW.ferma) return; let dt = t - last; last = t; if (dt > 120) dt = STEP; acc += dt * (app.scene instanceof Play ? MODI.velocita : 1); let n = 0;
  if (isTouch && !ritto && eraLettura !== lettura()) fit();
  while (acc >= STEP - .5 && n < 5) { stepInput(); segreto(); stepApp(); acc -= STEP; n++; } if (n === 5) acc = 0;
  if (n) { drawApp(); effetti(); cx2.drawImage(buf, 0, 0, cv.width, cv.height); if (!(app.t % 6)) { luci = Math.floor(app.t / 18) % 3; vesti(); } }
}
async function start() {
  loadSave(); await loadAtlas(); await caricaPelle(); ganci.aspetto = applySkins; await leggiArchivio(); await prepara(); applySkins(); applyOpz();
  const sf = leggiSfida(location.hash); if (sf) { try { history.replaceState(null, '', location.pathname); } catch (e) { /* file locale */ } } app.dopoSigla = sf ? () => new Sfidante(sf) : null;
  app.scene = NATIVO ? new Sigla(() => new Loading()) : new Gettone(); if (NATIVO) initAudio(); fit();
  avviaNube();
  app.Guida = Manuale;
  if (location.hash === '#prova') window.DCW = { g, portaCiacco, QUIZ, nuovaDomanda, Manuale, Rapida, Bottega, impronta, misura: frameSize, Talk, preparaFoto, ascolta, CIBI, VOCI_DI, salva: storeSave, Laboratorio, Sartoria, TueVoci, Negozio, Museo, testina, app, nube, Salvataggio, Officina, Album, Plus, Jukebox, Giornale, Duello, PLUS, STANZE, PALESTRA, DI_CASA, installa, scegli, indietro, attivi, ALBUM, Borsa, Oroscopo, Classifica, Intervista, Titoli, go, MODI, rifai, effetti, FineDemo, nota, disegni: { big, bigText, textC, text, rect, spr, sprBody, sprFeet, sprPart }, play, sfx, fissaMusica, initAudio, MAKE, Item, segreto, leggiSfida, firma, cut: { cutGate, cutCage, cutSelva, cutPorta, cutBarca, cutBand, cutFall, cutAvarizia, cutDite, cutMalebolge, cutCocito, cutStelle }, Gallery, Options, Title, Sigla, Loading, pad, hit, dev, startLevel, LEVELS, save, Play, stepInput, stepApp, drawApp, press, release, cv, fit, disegna() { drawApp(); effetti(); cx2.drawImage(buf, 0, 0, cv.width, cv.height); vesti(true); } };
  el('attesa').remove(); requestAnimationFrame(t => { last = t; giro(t); });
}
start();
