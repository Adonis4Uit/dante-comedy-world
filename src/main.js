// Avvio: ciclo a passo fisso, adattamento a telefono, tablet e computer, tasti a sfioramento, schermo intero.
import { mancanti, Z, buf, g, W, H, clamp, loadAtlas, loadSave, save, storeSave, stepInput, setTouch, clearInput, press, release, pad, hit, dev, textC, text, rect, spr, sprBody, sprFeet, sprPart } from './core.js';
import { initAudio, play, sfx, nota, fissaMusica } from './audio.js';
import { app, go, stepApp, drawApp, Title, Play, Loading, applySkins, applyOpz, startLevel, cutGate, cutCage, cutSelva, cutPorta, cutBarca, cutBand, cutFall, Gallery, Options, FineDemo, big, bigText } from './scenes.js';
import { Gettone, Sigla } from './sigla.js';
import { leggiArchivio, prepara, rifai, MODI, daSito, DI_CASA, installa, scegli, indietro, attivi } from './pacchi.js';
import { segreto, effetti, Officina } from './officina.js';
import { Album, Plus, Jukebox, Giornale, leggiSfida, Sfidante, ALBUM, firma } from './premi.js';
import { Duello } from './duello.js';
import { MAKE, Item } from './actors.js';
import { Borsa, ARMI } from './armi.js';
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
import { caricaPelle, vestiPelle, insegna, pannello, el } from './pelle.js';
import { PADS, padOra, cambiaPad, tastoPad, direzioni, etichette, fxPremi, fxPad, azioneRapida } from './pad.js';
import { SPECIALI, speciale, caricaE } from './energia.js';
import { LEVELS } from './levels.js';
import { GIOCHI, apriGioco, SalaGiochi } from './giochi.js';
import { CELEBRI, VIAGGIATORI, PORTALI } from './portali.js';
import { DUE, COPIE } from './mondi.js';
import { tappa, CartaTappa, tappaMax } from './tappe.js';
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
// Mette croce e tasti ai loro posti, secondo il pad scelto. u = un tasto; cyS = altezza del gruppo di sinistra, se diversa.
function disponi({ sx, dx, cy, cyS, u, w, on }) {
  const P = padOra(), [tipo, z] = P.s, largo = tipo === 'frecce' || tipo === 'verso', cw = u * z, ch = largo ? cw * .667 : cw; if (P.specchio) { sx = w - sx; dx = w - dx; } const yS = cyS || cy; metti('croce', clamp(sx - cw / 2, 3, w - cw - 3), yS - ch / 2, cw, ch, on);
  for (const k of ['a', 'b', 'c', 'd', 'e', 'f', 'g']) { const q = P.p[k]; if (!q) { metti('t' + k, 0, 0, 0, 0, false); continue; } const t = u * q[2]; metti('t' + k, clamp(dx + q[0] * u * (P.specchio ? -1 : 1) - t / 2, 2, w - t - 2), cy + q[1] * u - t * .52, t, t * 1.05, on); }
}
// Sul computer: i tasti di adesso, scritti dove non danno fastidio (sotto, oppure di lato).
let ultLeg = '';
const NT = { a: 'Spazio', b: 'X', c: 'C', d: 'V', e: 'E', f: 'G', g: 'R', borsa: 'Q', start: 'Esc' };
function legenda(w, h, gx, gy, gw, gh) { const q = el('legenda'); if (save.legenda === 0) { q.style.display = 'none'; return; } q.classList.toggle('colonna', gx > 170); q.style.display = gx > 170 || gy > 26 ? 'block' : 'none'; if (gx > 170) Object.assign(q.style, { left: gx + gw + 18 + 'px', top: 'auto', bottom: '24px', width: gx - 36 + 'px' }); else Object.assign(q.style, { left: '0', top: gy + gh + Math.max(2, (gy - 24) / 2) + 'px', bottom: 'auto', width: '100%' }); ultLeg = ''; }
function scriviLegenda() { if (isTouch || el('legenda').style.display !== 'block') return; const E = etichette(), L = [['Frecce', E.gioco ? 'muovi, entra, striscia' : 'scegli']]; for (const k of ['a', 'b', 'c', 'd', 'e', 'f', 'g']) if (E[k] && E[k].nome) L.push([NT[k], E[k].nome.toLowerCase()]); if (E.gioco) L.push([NT.borsa, 'borsa'], [NT.start, 'pausa']); const s = L.map(([a, b]) => `<div style="display:${el('legenda').classList.contains('colonna') ? 'block' : 'inline'}"><b>${a}</b>${b}</div>`).join(''); if (s !== ultLeg) { ultLeg = s; el('legenda').innerHTML = s; } }
function fit() {
  const w = innerWidth, h = innerHeight, d = devicePixelRatio || 1, z = getComputedStyle(el('bordi')), S = k => parseFloat(z['padding' + k]) || 0, st = S('Top'), sb = S('Bottom'), sl = S('Left'), sr = S('Right');
  ritto = h > w * 1.05; const cab = ritto && isTouch; app.tocco = isTouch; app.ritto = ritto; root.classList.toggle('ritto', ritto); root.classList.toggle('cabinato', cab); let gw, gh, gx, gy;
  if (cab) {
    // In verticale: insegna in alto, schermo al centro, pannello coi comandi sotto.
    const b = 6; gw = w - b * 2; gh = gw * H / W; const libero = h - st - gh - b * 2, pan = Math.max(Math.min(230 + sb, libero), libero - w * 240 / 360), ins = libero - pan; gx = b; gy = st + ins + b;
    metti('insegna', 0, st, w, ins, ins > 30); metti('pannello', 0, gy + gh + b, w, h - gy - gh - b); metti('latoS', 0, 0, 0, 0, false); metti('latoD', 0, 0, 0, 0, false);
    const py = gy + gh + b, ph = h - py - sb, riga = 44; misure = { ins, w, pan: h - py };
    disponi({ sx: w * .275, dx: w * .73, cy: py + (ph - riga) * .52, u: Math.min(w * .18, (ph - riga) * .27, 98), w, on: true });
    const L = ['pieno', 'tp', 'tz', 'tar', 'tn', 'ts'].filter(k => k !== 'pieno' || app.full), pw = Math.min(62, (w - 16) / L.length - 5), x0 = (w - L.length * (pw + 5) + 5) / 2; metti('pieno', 0, 0, 0, 0, false); L.forEach((k, i) => metti(k, x0 + i * (pw + 5), py + ph - riga + 2, pw, 36));
  } else {
    const leg = isTouch ? (eraLettura = lettura()) : 0, largo = leg === 2 ? w - 2 * clamp(h * .19, 58, 84) : w, tutto = save.fill && !leg, k = Math.min(largo / W, h / H); gw = tutto ? w : W * k; gh = tutto ? h : H * k; gx = (w - gw) / 2; gy = (h - gh) / 2; const lato = gx, cor = save.frame && lato >= 40;
    metti('latoS', 0, 0, lato, h, cor); metti('latoD', w - lato, 0, lato, h, cor); metti('insegna', 0, 0, 0, 0, false); metti('pannello', 0, 0, 0, 0, false); misure = null;
    const on = isTouch, by = Math.max(8, sb + 4); root.classList.toggle('leggo', !!leg);
    if (leg) { // Mentre si legge: comandi piccoli, nei margini.
      const m = Math.max(54, Math.min(gx - 4, 150)), dm = Math.min(m, h * .36), a = Math.min(m * .92, h * .2, 78), q = Math.min(m / 2 - 2, a * .62), xr = w - 2 - m / 2, y0 = h - by - 4, largo2 = ['frecce', 'verso'].includes(padOra().s[0]); for (const k of ['te', 'tf', 'tg']) metti(k, 0, 0, 0, 0, false);
      metti('croce', 2 + (m - dm) / 2, y0 - dm * (largo2 ? .67 : 1), dm, dm * (largo2 ? .67 : 1), on); metti('ta', xr - a / 2, y0 - a, a, a * 1.05, on); metti('tb', xr - a / 2, y0 - a * 2 - 6, a, a * 1.05, on); metti('tc', xr - q - 2, y0 - a * 2 - q - 14, q, q * 1.05, on); metti('td', xr + 2, y0 - a * 2 - q - 14, q, q * 1.05, on);
    } else { const u = Math.min(68, h * .176, w * .1), P = padOra(), cr = u * P.s[1]; disponi({ sx: Math.max(4, sl) + cr / 2, dx: w - Math.max(8, sr + 4) - u * 1.36, cy: h - by - u * 1.36, cyS: h - by - cr * (P.s[0] === 'frecce' || P.s[0] === 'verso' ? .34 : .5), u, w, on }); }
    { const yp = Math.max(8, st + 4), px = w - Math.max(6, sr + 3) - 54, qx = Math.max(6, sl + 3); ['ts', 'tz', 'tar', 'tn'].forEach((k, i) => metti(k, px, yp + i * 37, 54, 33, on)); metti('pieno', qx, yp, 54, 33, on && !!app.full); metti('tp', qx, yp + (app.full ? 37 : 0), 54, 33, on); } if (!isTouch) legenda(w, h, gx, gy, gw, gh);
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
const TASTI = ['a', 'b', 'c', 'd', 'e', 'f', 'g'], dita = new Map(); let leva = null;
const centro = id => { const r = el(id).getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2 } : null; };
function versi(x, y) {
  const c = centro('croce'), tipo = padOra().s[0]; if (!c) return []; const a = x - c.x, b = y - c.y, m = Math.hypot(a, b), K = [];
  if (tipo === 'frecce') { const r = el('croce').getBoundingClientRect(), fy = (y - r.top) / r.height; if (fy < .17) return ['up']; if (fy > .85 && Math.abs(a) < r.width * .3) return ['down']; return [a < 0 ? 'left' : 'right']; }
  if (tipo === 'verso') { const r = el('croce').getBoundingClientRect(), k = clamp(Math.floor((x - r.left) / r.width * 3), 0, 2) - 1; app.verso = k; return []; }
  if (tipo === 'leva' || tipo === 'pomello') { const z = Math.max(1, m / c.r); leva = [a / c.r / z, b / c.r / z]; if (m < c.r * .24) return K; } else if (m < c.r * .16) return K;
  if (Math.abs(a) > Math.abs(b) * .42) K.push(a < 0 ? 'left' : 'right'); if (Math.abs(b) > Math.abs(a) * .62) K.push(b < 0 ? 'up' : 'down'); return K;
}
function qualeTasto(x, y, largo) { let best = null, bd = 1e9; for (const k of TASTI) { const c = centro('t' + k); if (!c) continue; const q = Math.hypot(x - c.x, y - c.y) - c.r; if (q < bd) { bd = q; best = k; } } return bd < largo ? best : null; }
function sync() {
  const on = new Set(); for (const f of dita.values()) for (const k of f.k) on.add(k); if (![...dita.values()].some(f => f.t === 'c')) leva = null; if (padOra().s[0] === 'verso' && app.verso && etichette().gioco) on.add(app.verso < 0 ? 'left' : 'right');
  for (const k of TASTI) if (on.has(k) && !premuti.has(k)) { const q = centro('t' + k); if (q) fxPremi(k, q.x, q.y); }
  for (const k of ['left', 'right', 'up', 'down', ...TASTI, 'start', 'borsa', 'armi', 'negozio']) { if (k === 'armi' || k === 'negozio') { if (on.has(k) && !premuti.has(k)) apriRapido(k); continue; } if (on.has(k) && !pad[k] && save.vib && k.length === 1) app.buzz(8); setTouch(k, on.has(k)); }
  direzioni(['left', 'right', 'up', 'down'].filter(k => on.has(k)), leva); for (const [i, k] of [['ts', 'start'], ['tz', 'borsa'], ['tar', 'armi'], ['tn', 'negozio']]) el(i).classList.toggle('giu', on.has(k)); premuti = on; vesti(true);
}
let premuti = new Set();
// Negozio e armi anche in mezzo a un livello: il gioco aspetta e poi si torna dove si era.
function apriRapido(k) { const s = app.scene; if (s instanceof Play) { if (!etichette().gioco && !s.pause) return; s.pause = null; if (k === 'armi') { s.apriBorsa(0); return; } if (s.boss || s.volo) { s.pop(s.p.cx, s.p.y - 14, 'ORA? COL BOSS?', 'r'); return; } sfx('ok'); s.sospeso = true; go(() => new Shop(() => { app.ui = 'gioco'; s.sospeso = false; clearInput(); play(''); play(s.def.music); return s; }), 'pagina'); } else if (s instanceof MapScene) { sfx('ok'); go(() => k === 'armi' ? new Borsa(() => new MapScene()) : new Shop()); } }
function toccaSchermo(x, y) {
  const r = cv.getBoundingClientRect(), s = app.scene; if (!s || (!s.cinema && (x < r.left || x > r.right || y < r.top || y > r.bottom))) return;
  const px = (x - r.left) / r.width * W, py = (y - r.top) / r.height * H; if (s instanceof Play && padOra().id === 'unamano' && etichette().gioco && !s.talk && !s.domanda && !s.pause) { press('a'); setTimeout(() => release('a'), 240); return; } if (!s.tap || s.tap(px, py)) { press('a'); setTimeout(() => release('a'), 60); }
}
root.addEventListener('pointerdown', e => {
  initAudio(); if (e.target.closest('#pieno')) return; e.preventDefault(); const x = e.clientX, y = e.clientY;
  if (isTouch && e.pointerType !== 'mouse') {
    if (e.target.closest('#tp')) { cambiaPad(1); sfx('ok'); mostraPad(); return; } for (const [i, k] of [['tar', 'armi'], ['tn', 'negozio']]) if (e.target.closest('#' + i)) { dita.set(e.pointerId, { t: 's', k: [k] }); sync(); return; }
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
// Nome del pad appena scelto, per un attimo.
let tPad = 0; function mostraPad() { const P = padOra(), q = el('legenda'); clearTimeout(tPad); q.className = ''; q.innerHTML = `<div style="display:inline-block;background:#000;border:2px solid #f8d838;color:#f8d838;padding:7px 12px;font-weight:700">Pad ${PADS.indexOf(P) + 1} di ${PADS.length}: ${P.n.toLowerCase()}</div>`; const r = el('croce').getBoundingClientRect(); Object.assign(q.style, { display: 'block', left: '0', width: '100%', bottom: 'auto', top: Math.max(8, r.top - 46) + 'px' }); tPad = setTimeout(() => { q.style.display = 'none'; }, 1500); }
root.addEventListener('contextmenu', e => e.preventDefault()); root.addEventListener('touchstart', e => { if (!e.target.closest('#pieno')) e.preventDefault(); }, { passive: false });
document.addEventListener('visibilitychange', () => { if (document.hidden) { clearInput(); dita.clear(); const s = app.scene; if (s instanceof Play && !s.pause && !s.talk && !s.win && !s.p.dead) s.pause = { i: 0 }; storeSave(); } });
// Il tasto «indietro» di Android vale come pausa.
window.DCWIndietro = () => { press('start'); setTimeout(() => release('start'), 60); };

// Disegni sui tasti: cambiano con chi guida.
function vesti(subito) {
  const s = app.scene; if (!s) return; root.classList.toggle('cinema', !!s.cinema); if (!isTouch) { scriviLegenda(); return; }
  vestiPelle(); const E = etichette(); for (const k of TASTI) { const q = E[k] || {}; tastoPad(k, { ...q, icona: q.icona === 'icone/libro' ? 'icone/pagina' : q.icona, giu: premuti.has(k) }); }
  direzioni(['left', 'right', 'up', 'down'].filter(k => premuti.has(k)), leva); if (misure) { if (misure.ins > 30) insegna(misure.w, misure.ins, luci); pannello(misure.w, misure.pan, padOra().t); }
}

let last = 0, acc = 0; const STEP = 1000 / 60;
function giro(t) {
  requestAnimationFrame(giro); if (window.DCW && DCW.ferma) return; let dt = t - last; last = t; if (dt > 120) dt = STEP; acc += dt * (app.scene instanceof Play ? MODI.velocita : 1); let n = 0;
  if (isTouch && !ritto && eraLettura !== lettura()) fit();
  while (acc >= STEP - .5 && n < 5) { stepInput(); segreto(); stepApp(); acc -= STEP; n++; } if (n === 5) acc = 0;
  if (n) { drawApp(); effetti(); cx2.drawImage(buf, 0, 0, cv.width, cv.height); if (!(app.t % 6)) { luci = Math.floor(app.t / 18) % 3; vesti(); } if (isTouch) fxPad(); }
}
async function start() {
  loadSave(); await loadAtlas(); await caricaPelle(); ganci.aspetto = applySkins; await leggiArchivio(); await prepara(); applySkins(); applyOpz();
  const sf = leggiSfida(location.hash); if (sf) { try { history.replaceState(null, '', location.pathname); } catch (e) { /* file locale */ } } app.dopoSigla = sf ? () => new Sfidante(sf) : null;
  app.scene = NATIVO ? new Sigla(() => new Loading()) : new Gettone(); if (NATIVO) initAudio(); fit();
  avviaNube();
  app.Guida = Manuale; app.Plus = Plus;
  if (location.hash === '#prova') window.DCW = { FRAMES9: FRAMES, SalaAttesa, Gemma9, mettiGemma, AL9, annota, Diario, Cinema9, PUNTATE, tavolaDi, SVENI9, Svenimenti, Liuteria, Registratore, Torneo, Sfondi9, remixOra, ARMI, Asta, Patentino, contratta, passaCella, Cella, Gabbia, Lettere, Copertina, Copertine, LibroBianco, cutSalva, Compagni, AMICI, BAND, tifosi, affi, SOGNO, sognoNuovo, SCALATA, Cielo, interessi, obiettivi, fatti9, Enciclopedia, Foto9, Segnala, Bacheca, Riassunto, Giro, FineVeloce, partiVeloce, TROFEI, mancanti, GIOCHI, apriGioco, SalaGiochi, CELEBRI, VIAGGIATORI, PORTALI, DUE, COPIE, tappa, CartaTappa, tappaMax, MapScene, startLevel, PADS, cambiaPad, SPECIALI, speciale, caricaE, Shop, g, portaCiacco, QUIZ, nuovaDomanda, Manuale, Rapida, Bottega, impronta, misura: frameSize, Talk, preparaFoto, ascolta, CIBI, VOCI_DI, salva: storeSave, Laboratorio, Sartoria, TueVoci, Negozio, Museo, testina, app, nube, Salvataggio, Officina, Album, Plus, Jukebox, Giornale, Duello, PLUS, STANZE, PALESTRA, DI_CASA, installa, scegli, indietro, attivi, ALBUM, Borsa, Oroscopo, Classifica, Intervista, Titoli, go, MODI, rifai, effetti, FineDemo, nota, disegni: { big, bigText, textC, text, rect, spr, sprBody, sprFeet, sprPart }, play, sfx, fissaMusica, initAudio, MAKE, Item, segreto, leggiSfida, firma, cut: { cutGate, cutCage, cutSelva, cutPorta, cutBarca, cutBand, cutFall, cutAvarizia, cutDite, cutMalebolge, cutCocito, cutStelle }, Gallery, Options, Title, Sigla, Loading, pad, hit, dev, startLevel, LEVELS, save, Play, stepInput, stepApp, drawApp, press, release, cv, fit, disegna() { drawApp(); effetti(); cx2.drawImage(buf, 0, 0, cv.width, cv.height); vesti(true); } };
  el('attesa').remove(); requestAnimationFrame(t => { last = t; giro(t); });
}
start();
