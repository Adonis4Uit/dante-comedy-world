// Avvio: ciclo a passo fisso, adattamento allo schermo, tasti a sfioramento.
import { buf, g, W, H, atlas, loadAtlas, loadSave, save, storeSave, stepInput, setTouch, clearInput, spr, rect, PAL, press, release, pad, hit } from './core.js';
import { initAudio, setMute, audioRunning } from './audio.js';
import { app, stepApp, drawApp, Title, Play, Loading, applySkins, startLevel, cutGate, cutCage, cutSelva, cutPorta, cutBarca, cutBand, cutFall, Gallery } from './scenes.js';
import { LEVELS } from './levels.js';

const cv = document.getElementById('schermo'), cx2 = cv.getContext('2d'), root = document.getElementById('gioco');
const isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
if (isTouch) root.classList.add('tocco');

function fit() {
  const w = innerWidth, h = innerHeight, d = devicePixelRatio || 1, port = h > w * 1.05; root.classList.toggle('ritto', port);
  const aw = w, ah = port && isTouch ? h * .58 : h; const raw = Math.min(aw * d / W, ah * d / H);
  // Multipli interi quando si può; altrimenti si disegna più grande e si riduce appena.
  let k = Math.max(1, Math.floor(raw)), css = k / d; if (k / raw < .9) { k = Math.ceil(raw); css = raw / d; }
  cv.width = W * k; cv.height = H * k; cv.style.width = W * css + 'px'; cv.style.height = H * css + 'px'; cx2.imageSmoothingEnabled = false;
  const lato = (w - W * css) / 2; root.style.setProperty('--lato', Math.max(0, lato) + 'px');
}
addEventListener('resize', fit); addEventListener('orientationchange', () => setTimeout(fit, 200));

// ---------- tasti a sfioramento: contano la posizione del dito, anche se scivola ----------
const BT = {}; for (const el of document.querySelectorAll('[data-t]')) BT[el.dataset.t] = el;
const fingers = new Map();
function keyAt(x, y) {
  let best = null, bd = 1e9;
  for (const k in BT) { const r = BT[k].getBoundingClientRect(); if (!r.width) continue; const dx = Math.max(r.left - x, 0, x - r.right), dy = Math.max(r.top - y, 0, y - r.bottom), d = Math.hypot(dx, dy); if (d < bd) { bd = d; best = k; } }
  return bd < (best === 'start' ? 6 : 26) ? best : null;
}
function sync() { const on = new Set([...fingers.values()].filter(Boolean)); for (const k in BT) { setTouch(k, on.has(k)); BT[k].classList.toggle('giu', on.has(k)); } }
function tapScreen(x, y) {
  const r = cv.getBoundingClientRect(); if (!app.scene || (!app.scene.cinema && (x < r.left || x > r.right || y < r.top || y > r.bottom))) return;
  const px = (x - r.left) / r.width * W, py = (y - r.top) / r.height * H; const s = app.scene;
  if (!s.tap || s.tap(px, py)) { press('a'); setTimeout(() => release('a'), 60); }
}
root.addEventListener('pointerdown', e => {
  initAudio(); if (e.target.closest('#pieno')) return; const k = e.pointerType === 'mouse' && !root.classList.contains('tocco') ? null : keyAt(e.clientX, e.clientY);
  if (k) { fingers.set(e.pointerId, k); sync(); } else tapScreen(e.clientX, e.clientY); e.preventDefault();
});
root.addEventListener('pointermove', e => { if (fingers.has(e.pointerId)) { fingers.set(e.pointerId, keyAt(e.clientX, e.clientY)); sync(); } });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (fingers.delete(e.pointerId)) sync(); });
root.addEventListener('contextmenu', e => e.preventDefault()); root.addEventListener('touchstart', e => { if (!e.target.closest('#pieno')) e.preventDefault(); }, { passive: false });
addEventListener('keydown', () => initAudio());
document.getElementById('pieno').addEventListener('click', async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else { await document.documentElement.requestFullscreen(); if (screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape'); } } catch (e) { /* non consentito qui */ } });
document.addEventListener('visibilitychange', () => { if (document.hidden) { clearInput(); const s = app.scene; if (s instanceof Play && !s.pause && !s.talk && !s.win && !s.p.dead) s.pause = { i: 0 }; storeSave(); } });

// Disegni sui tasti, presi dallo stesso foglio di sprite.
function icon(k, name) { const c = BT[k] && BT[k].querySelector('canvas'); if (!c) return; const q = c.getContext('2d'); q.imageSmoothingEnabled = false; q.clearRect(0, 0, 32, 32); g.clearRect(0, 0, 40, 40); spr(name, 0, 0); q.drawImage(buf, 0, 0, c.width, c.height, 0, 0, c.width, c.height); g.clearRect(0, 0, 40, 40); }
let lastHero = '';
function dressButtons() {
  const s = app.scene, inPlay = s instanceof Play; root.classList.toggle('cinema', !!s.cinema); const hero = inPlay ? s.def.hero : 'menu'; if (hero !== lastHero) { lastHero = hero; icon('b', hero === 'bea' ? 'icone/aureola' : 'icone/penna'); }
  const v = BT.c, q = inPlay ? app.virgil : -1; v.style.visibility = q === undefined || q < 0 ? 'hidden' : 'visible'; if (q >= 0) { v.style.setProperty('--q', Math.round(q * 100) + '%'); v.classList.toggle('pronto', q >= 1); }
}

let last = 0, acc = 0; const STEP = 1000 / 60;
function tick2(t) {
  requestAnimationFrame(tick2); if (window.DCW && DCW.ferma) return; let dt = t - last; last = t; if (dt > 120) dt = STEP; acc += dt; let n = 0;
  while (acc >= STEP - .5 && n < 5) { stepInput(); stepApp(); acc -= STEP; n++; } if (n === 5) acc = 0;
  if (n) { drawApp(); cx2.drawImage(buf, 0, 0, cv.width, cv.height); root.classList.toggle('linee', !!save.scan); if (!(app.t % 6)) dressButtons(); }
}
async function start() {
  loadSave(); await loadAtlas(); setMute(save.mute); await applySkins(); fit(); icon('c', 'ritratti/virgilio0'); app.scene = new Loading();
  if (location.hash === '#prova') window.DCW = { app, cut: { cutGate, cutCage, cutSelva, cutPorta, cutBarca, cutBand, cutFall }, Gallery, pad, hit, startLevel, LEVELS, save, Play, stepInput, stepApp, drawApp, press, release, cv, disegna() { drawApp(); cx2.drawImage(buf, 0, 0, cv.width, cv.height); } };
  document.getElementById('attesa').remove(); requestAnimationFrame(t => { last = t; tick2(t); });
}
start();
