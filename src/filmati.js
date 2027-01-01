// I film veri (0.1.26): «La fuga di Beatrice» all'inizio della storia e «Il finale» dopo Lucifero. I video stanno accanto alla pagina (film-fuga.mp4, film-finale.mp4);
// sottotitoli e tasto «Salta» li mette il gioco sopra, così si possono cambiare, spegnere e tradurre. Se il video non si apre si va avanti senza dire niente.
// Dalla 0.1.27 il film sta dentro lo schermo del gioco: sipario chiuso, letterone (PROLOGO, GRAN FINALE), si apre, film, si chiude, e si torna a giocare.
import { g, W, H, rect, text, textC, scritta9, fade, save, hit, storeSave, sprFeet, sprBody, clamp, rnd, superG, sedici, veri31 } from './core.js';
import { inglese, dueG, dueM } from './lingua.js';
import { immagini, el } from './pelle.js';
import { tasto, tastoW } from './quadri.js';
import { sfx, play, initAudio, orchestra } from './audio.js';
import { app, go, Title, trofeo } from './scenes.js';
import { Cinema9 } from './vignette.js';

// Sottotitoli: [da, a, testo]. Una voce che racconta, poche parole, niente effetti: il video e i suoi suoni bastano.
const FILM26 = {
  fuga: { n: 'LA FUGA DI BEATRICE', s: 'PERCHÉ UNA VA VIA DAL PARADISO.', R: ['FINE DEL PROLOGO', 'ADESSO TOCCA A TE.'], F: [[.6, 3.9, 'In Paradiso si suonava l’arpa. Tutti i giorni. Da sempre.'], [4.9, 6.8, 'Beatrice si annoiava a morte.'], [7.2, 9.4, 'Così decise di cambiare musica.'], [12.3, 14.6, dueG('Fu un successo.', 'It was a success.')], [17, 19.6, 'Il direttore non era d’accordo.'], [23.3, 25.7, 'E lei se ne andò.'], [27.3, 29.5, 'Ma qualcuno, di sotto, l’aveva sentita suonare.']] },
  finale: { n: 'IL FINALE', c: 'FINALMENTE LE STELLE', s: 'E QUINDI USCIMMO. DA UN TOMBINO.', dopo: 1, R: ['FINE', 'DEL FILM. NON DEL GIOCO.'], F: [[.9, 3.3, 'Lucifero cadde per un accordo.'], [3.7, 6, 'Le sue tre teste non ne trovarono uno.'], [7.6, 9.9, 'Dante aveva attraversato tutto l’Inferno per lei.'], [10.2, 12.3, 'Lei lo aspettava da nove cerchi.'], [12.6, 14.1, 'Mancava solo l’abbraccio.'], [14.9, 16, 'Manca ancora.'], [16.5, 18.9, 'Virgilio lo aveva previsto.'], [22.2, 24, 'E quindi uscimmo'], [24.3, 26.4, 'a riveder le stelle.'], [28.3, 29.9, 'E le stelle rividero lui.']] },
};
const dove26 = k => { const f = 'film-' + k + '.mp4'; return location.protocol === 'file:' && !window.DCWApp && /index\.html$/.test(location.pathname) ? [f, 'museo/' + f] : [f, 'museo/' + f]; };
// Nell'app Android il video si legge tutto e poi si guarda: il telefono non sa chiederne un pezzo alla volta.
async function sorgente26(u) { if (!window.DCWApp) return u; const r = await fetch(u); if (!r.ok) throw new Error('assente'); return URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: 'video/mp4' })); }
const STILE26 = `#film26{position:fixed;background:#000;overflow:hidden;touch-action:manipulation;user-select:none;-webkit-user-select:none;container-type:size;clip-path:inset(0 50%)}
#film26 video{width:100%;height:100%;display:block;object-fit:contain}
#film26 p{position:absolute;left:5%;right:5%;bottom:5.5%;margin:0;font:600 max(14px,min(3.4cqw,44px))/1.22 Baloo26,"Segoe UI",Roboto,sans-serif;text-align:center;text-wrap:balance;color:#fff;text-shadow:0 0 .09em rgba(0,0,0,.95),0 .05em .16em rgba(0,0,0,.9),0 0 .6em rgba(0,0,0,.55);opacity:0;transition:opacity .22s;pointer-events:none}#film26 p.su{opacity:1}
#film26 button{position:absolute;right:10px;top:10px;font:600 16px Baloo26,"Segoe UI",Roboto,sans-serif;min-height:44px;padding:0 20px;border:1px solid rgba(255,255,255,.55);border-radius:22px;background:rgba(0,0,0,.6);color:#fff;opacity:0;transition:opacity .2s;cursor:pointer}#film26.t button{opacity:1}
#film26 .s{position:absolute;left:0;bottom:0;height:2px;background:rgba(255,255,255,.75);width:0;opacity:0;transition:opacity .2s}#film26.t .s{opacity:1}`;

// ---------- il teatro (0.1.27): il film si vede dentro lo schermo del gioco, fra un sipario che si apre e uno che si chiude ----------
// Le letterone dipinte stanno in assets/pelle/let27_it|en.webp (tools/arte/lettere27.py): [x, y, larghezza, altezza nel foglio, x, y nella parola].
const LET27 = {"it":{"PROLOGO":[[0,0,202,263,104,177],[204,0,212,259,275,175],[418,0,199,257,467,175],[619,0,165,253,647,177],[786,0,200,258,791,175],[988,0,201,263,973,174],[1191,0,239,375,1146,65]],"GRANFINALE":[[0,377,179,238,20,61],[181,377,167,230,181,63],[350,377,174,267,325,26],[526,377,166,229,480,63],[694,377,191,274,673,19],[887,377,88,228,829,65],[977,377,166,230,895,63],[1145,377,174,228,1039,65],[1321,377,129,228,1195,64],[0,653,158,231,1302,62]]},"en":{"PROLOGUE":[[0,0,164,235,98,183],[166,0,160,231,251,185],[328,0,235,354,375,63],[565,0,139,230,595,187],[706,0,180,235,727,183],[888,0,168,237,903,183],[1058,0,173,234,1070,185],[1233,0,153,237,1246,182]],"GRANDFINALE":[[0,356,149,209,23,74],[151,356,129,203,166,76],[282,356,151,247,281,33],[435,356,135,204,431,76],[572,356,139,209,564,74],[713,356,168,253,730,27],[883,356,68,202,882,78],[953,356,137,206,950,75],[1092,356,149,203,1080,77],[1243,356,115,203,1226,77],[1360,356,127,208,1331,74]]}};
let velo27 = null, velZ27 = 0;
// Una metà di sipario, dipinta una volta: velluto a pieghe, frangia d'oro. Aprendosi si stringe, come quelli veri.
function velluto27() {
  const z = superG() ? 4 : sedici() && !veri31() ? 2 : 1; if (velo27 && velZ27 === z) return velo27; velZ27 = z; const c = velo27 = document.createElement('canvas'); c.width = 164 * z; c.height = H * z; const q = c.getContext('2d'); q.scale(z, z); const liscio = z > 1;
  for (let i = 0; i < 12; i++) { const x = i * 14 - 2, w = 14; if (liscio) { const G = q.createLinearGradient(x, 0, x + w, 0); [[0, '#3c0408'], [.16, '#7c0c14'], [.42, '#c8202c'], [.55, '#e0404a'], [.68, '#b01824'], [.9, '#5c0810'], [1, '#3c0408']].forEach(([a, b]) => G.addColorStop(a, b)); q.fillStyle = G; q.fillRect(x, 0, w + .5, H); } else { q.fillStyle = '#b01c10'; q.fillRect(x, 0, w, H); q.fillStyle = '#d83020'; q.fillRect(x + 5, 0, 4, H); q.fillStyle = '#701008'; q.fillRect(x + 12, 0, 2, H); } }
  if (liscio) { const G = q.createLinearGradient(0, 0, 0, H); G.addColorStop(0, 'rgba(10,0,4,.62)'); G.addColorStop(.3, 'rgba(10,0,4,.06)'); G.addColorStop(.8, 'rgba(10,0,4,0)'); G.addColorStop(1, 'rgba(10,0,4,.5)'); q.fillStyle = G; q.fillRect(0, 0, 164, H); }
  for (let x = 0; x < 164; x += 4) { q.fillStyle = (x >> 2) & 1 ? '#f8d838' : '#d89a20'; q.fillRect(x, H - 15, 4, 3); q.fillRect(x + .5, H - 12, 3, 5 + ((x >> 2) % 3)); } return c;
}
// q: 0 = aperto, 1 = chiuso. u: quanto è su la mantovana (0 = al suo posto).
function teatro27(t, q, u = 0) {
  const v = velluto27(), L = g.imageSmoothingEnabled; g.imageSmoothingEnabled = velZ27 > 1; if (q > .002) for (const s of [0, 1]) { g.save(); if (s) { g.translate(W, 0); g.scale(-1, 1); } const w = 162 * q; g.transform(1, 0, Math.sin(t * .03 + s * 2) * .012 * (1.2 - q), 1, 0, 0); g.drawImage(v, -2, 0, w + 2, H); g.restore(); }
  if (u < 1) { g.save(); g.translate(0, -30 * u); rect(0, 0, W, 10, '#7c0c14'); rect(0, 9, W, 2, '#3c0408'); for (let x = 0; x < W; x += 20) { const o = Math.sin(t * .05 + x) * .5; g.fillStyle = '#3c0408'; g.beginPath(); g.ellipse(x + 10, 10, 11, 10 + o, 0, 0, Math.PI); g.fill(); g.fillStyle = '#b01824'; g.beginPath(); g.ellipse(x + 10, 10, 10, 8.6 + o, 0, 0, Math.PI); g.fill(); g.fillStyle = '#e0404a'; g.beginPath(); g.ellipse(x + 7, 10, 3, 6.4 + o, 0, 0, Math.PI); g.fill(); rect(x + 8.5, 19 + o, 3, 3, 'y'); } rect(0, 0, W, 2, 'y'); g.restore(); } g.imageSmoothingEnabled = L;
}
// Il riflettore: un cerchio di luce che cerca, poi si ferma.
function faro27(x, y, r, a = .5) { g.save(); const G = g.createRadialGradient(x, y, r * .2, x, y, r); G.addColorStop(0, `rgba(255,236,170,${a})`); G.addColorStop(.7, `rgba(255,220,120,${a * .55})`); G.addColorStop(1, 'rgba(255,220,120,0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = G; g.beginPath(); g.ellipse(x, y, r, r * .8, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
const rimbalzo27 = u => { const n = 7.56, d = 2.75; if (u >= 1) return 1; if (u < 1 / d) return n * u * u; if (u < 2 / d) return n * (u -= 1.5 / d) * u + .75; if (u < 2.5 / d) return n * (u -= 2.25 / d) * u + .9375; return n * (u -= 2.625 / d) * u + .984375; };
let gros27 = {};
function lettera27(im, L, k, x, y, rot = 0, px = .5, py = 1, sx = 1, sy = 1) {
  const [a, b, w, h] = L, lw = w * k, lh = h * k; g.save(); g.translate(x + lw * px, y + lh * py); g.rotate(rot); g.scale(sx, sy); const o = g.imageSmoothingEnabled;
  if (sedici()) { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, a, b, w, h, -lw * px, -lh * py, lw, lh); } else { const q = a + '.' + b + im.src.length; let c = gros27[q]; if (!c) { c = gros27[q] = document.createElement('canvas'); c.width = Math.round(lw); c.height = Math.round(lh); const z = c.getContext('2d'); z.imageSmoothingQuality = 'high'; z.drawImage(im, a, b, w, h, 0, 0, c.width, c.height); } g.imageSmoothingEnabled = false; g.drawImage(c, -lw * px, -lh * py, lw, lh); }
  g.imageSmoothingEnabled = o; g.restore();
}
export class Film26 {
  constructor(k, poi) { Object.assign(this, { k, poi, t: 0, cinema: true, D: FILM26[k], st: 'annuncio', P: [] }); app.ui = 'menu'; orchestra(0); play('sipario'); this.prepara(); this.apri(); }
  get tasti() { return { a: dueM('SALTA', 'SKIP'), b: dueM('SALTA', 'SKIP') }; }
  prepara() {
    const en = inglese(), N = this.k === 'fuga' ? en ? 'PROLOGUE' : 'PROLOGO' : en ? 'GRANDFINALE' : 'GRANFINALE', L = this.L = LET27[en ? 'en' : 'it'][N]; this.im = immagini['let27_' + (en ? 'en' : 'it')]; this.N = N; const x0 = Math.min(...L.map(q => q[4])), x1 = Math.max(...L.map(q => q[4] + q[2])), base = Math.max(...L.map(q => q[5] + q[3])); this.z = Math.min(.2, 272 / (x1 - x0));
    this.X = L.map(q => (W - (x1 - x0) * this.z) / 2 + (q[4] - x0) * this.z); this.Y = L.map(q => 104 - (base - q[5]) * this.z); const fuga = this.k === 'fuga'; this.au = fuga ? L.reduce((m, q, i) => q[3] > L[m][3] ? i : m, 0) : -1; this.fD = fuga ? -1 : N.indexOf('F'); this.corna = fuga ? -1 : N.indexOf('A'); let c = 0; this.via = L.map((q, i) => i === this.au ? 0 : 24 + c++ * (fuga ? 8 : 6)); if (fuga) this.via[this.au] = 24 + c * 8 + 20; this.fineL = 24 + c * (fuga ? 8 : 6);
    this.tA = fuga ? 318 : 322;
  }
  apri() {
    if (!document.getElementById('stile26')) { const s = document.createElement('style'); s.id = 'stile26'; s.textContent = '/*BALOO*/' + STILE26; document.head.append(s); } const old = document.getElementById('film26'); if (old) old.remove();
    const d = this.d = document.createElement('div'); d.id = 'film26'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', this.D.n); d.innerHTML = '<video playsinline webkit-playsinline preload="auto"></video><div class="s"></div><p aria-live="polite"></p><button type="button"></button>'; el('schermo').after(d); this.v = d.querySelector('video'); this.b = d.querySelector('button'); this.b.textContent = dueM('SALTA', 'SKIP'); this.posa(); const v = this.v;
    const ferma = e => { e.stopPropagation(); }; for (const n of ['touchstart', 'touchend', 'touchmove', 'mousedown', 'mouseup', 'pointerdown', 'pointerup']) d.addEventListener(n, ferma, { passive: true }); d.addEventListener('click', e => { e.stopPropagation(); if (this.st === 'annuncio') { this.salta(); return; } if (e.target === this.b) this.fine(0, 1); else this.mostra(); if (v.paused && this.st === 'film') v.play().catch(() => {}); });
    const vol = Math.max(save.mus === undefined ? 4 : save.mus, save.fx === undefined ? 4 : save.fx) / 4; this.vol = clamp(vol, 0, 1); this.zitto = !!save.mute || vol <= 0; v.volume = this.vol; v.muted = true; v.addEventListener('ended', () => this.fine()); v.addEventListener('playing', () => { this.pronto = true; if (this.st === 'annuncio') { try { v.pause(); v.currentTime = 0; } catch (e) { /* ancora niente */ } } });
    // Il video si prepara dietro al sipario: muto, così può partire senza aspettare un altro tocco, e poi si ferma.
    const L = dove26(this.k); let i = 0; const prova = async () => { if (this.chiuso) return; if (i >= L.length) { this.male = 1; return; } try { v.src = await sorgente26(L[i++]); v.onerror = () => prova(); const p = v.play(); if (p) p.catch(() => {}); } catch (e) { prova(); } }; prova();
  }
  // Sempre sopra allo schermo del gioco: dentro al cabinato, sul telefono, e a tutto schermo solo se il gioco è a tutto schermo.
  posa() { const r = el('schermo').getBoundingClientRect(), k = [r.left, r.top, r.width, r.height].map(n => Math.round(n * 10) / 10 + 'px').join(' '); if (k === this.qui || !this.d) return; this.qui = k; [this.d.style.left, this.d.style.top, this.d.style.width, this.d.style.height] = k.split(' '); }
  scopri(q, u) { if (this.d) this.d.style.clipPath = q <= 0 ? 'none' : `inset(${(1 - u) * 12}% ${q * 50}% 0)`; }
  salta() { if (this.st !== 'annuncio' || this.t < 14) return; this.t = Math.max(this.t, this.tA); }
  mostra() { this.d.classList.add('t'); clearTimeout(this.ti); this.ti = setTimeout(() => this.d && this.d.classList.remove('t'), 3200); }
  righe() { const t = this.v.currentTime, p = this.d.querySelector('p'); this.d.querySelector('.s').style.width = (this.v.duration ? t / this.v.duration * 100 : 0) + '%'; const f = save.nosotto26 || this.st !== 'film' ? null : this.D.F.find(q => t >= q[0] && t < q[1]); if (f && p.textContent !== f[2]) p.textContent = f[2]; p.classList.toggle('su', !!f); }
  // male = il video non c'è; corta = l'ha saltato chi gioca: si torna subito.
  fine(male, corta) {
    if (this.chiuso) return; this.chiuso = 1; clearTimeout(this.ti); const v = this.v; v.onerror = null; try { v.pause(); } catch (e) { /* già fermo */ } if (!male) { save.film26 = { ...(save.film26 || {}), [this.k]: 1 }; storeSave(); }
    this.st = 'chiude'; this.t0 = this.t; this.corta = male || corta; this.d.classList.remove('t'); const p = this.d.querySelector('p'); p.classList.remove('su'); sfx('struscia');
  }
  togli() { const v = this.v, u = v.src; if (!this.d) return; if (/^blob:/.test(u)) URL.revokeObjectURL(u); v.removeAttribute('src'); this.d.remove(); this.d = null; }
  esci() { if (this.uscito) return; this.uscito = 1; this.togli(); go(this.poi); }
  polvere(x, y, n = 6) { for (let i = 0; i < n; i++) this.P.push({ x: x + rnd(16) - 8, y, vx: rnd(2) - 1, vy: -rnd(1.1), l: 26, c: i & 1 ? '#f8e0a0' : '#c89050' }); }
  step() {
    const t = ++this.t, premo = hit.a || hit.b || hit.start; this.posa(); for (const p of this.P) { p.x += p.vx; p.y += p.vy; p.vy += .05; p.l--; } this.P = this.P.filter(p => p.l > 0);
    if (this.st === 'annuncio') {
      if (premo) { this.salta(); } const fuga = this.k === 'fuga', dur = 26; if (t === 6) sfx('applauso9');
      this.via.forEach((v, i) => { if (i === this.au) { if (t === v) sfx('luce'); if (t === v + 54) { sfx('plin'); } } else if (t === v + 10) { sfx(i & 1 ? 'tonfo' : 'atterra'); this.polvere(this.X[i] + this.L[i][2] * this.z / 2, 104, 5); } });
      if (fuga) { if (t === 236) sfx('verso'); if (t > 250 && t < 300 && (t - 250) % 12 === 0) sfx('salto'); } else { if (t === 190) sfx('starnuto'); const D = this.L.length - 1 - this.fD; for (let i = 0; i <= D; i++) if (t === 214 + i * 7) { sfx(i ? 'botta' : 'tonfo'); this.polvere(this.X[this.fD + i] + 14, 104, 6); } if (t === 214 + D * 7 + 20) sfx('risata9'); }
      if (t >= this.tA) { this.st = 'apre'; this.t0 = t; play(''); sfx('struscia'); }
    } else if (this.st === 'apre') {
      const u = t - this.t0; if (!this.partito && (this.pronto || this.male || u > 60 * (window.DCWApp ? 14 : 9))) { if (this.male || !this.pronto) { this.male = 1; this.fine(1); return; } this.partito = t; const v = this.v; v.muted = this.zitto; try { v.currentTime = 0; } catch (e) { /* riparte da dov'è */ } const p = v.play(); if (p) p.catch(() => { v.muted = true; v.play().catch(() => this.fine(1)); }); }
      if (this.partito) { const q = clamp((t - this.partito) / 54, 0, 1), d = 1 - q * q * (3 - 2 * q); this.q = d; this.scopri(d, 1 - d); if (q >= 1) this.st = 'film'; } if (this.d) this.righe();
    } else if (this.st === 'film') { this.righe(); if (premo) { if (this.d.classList.contains('t') || hit.start) this.fine(0, 1); else this.mostra(); } }
    else if (this.st === 'chiude') { const q = clamp((t - this.t0) / (this.corta ? 24 : 44), 0, 1), d = q * q * (3 - 2 * q); this.q = Math.max(this.q === undefined ? 1 : 0, d); this.scopri(this.q, 1 - this.q); if (q >= 1) { this.togli(); if (this.corta) { this.esci(); return; } sfx('atterra'); sfx('applauso9'); this.st = 'ritorno'; this.t0 = t; } }
    else if (this.st === 'ritorno') { const u = t - this.t0; if (u === 46) sfx('plin'); if (u > 170 || premo && u > 12) this.esci(); }
  }
  // Dove sta una lettera a questo punto: cade, rimbalza, e poi qualcuna fa di testa sua.
  disegna(i) {
    const t = this.t, L = this.L[i], im = this.im, k = this.z, v = this.via[i], X = this.X[i], Y = this.Y[i]; if (t < v || !im || !im.width) return; const fuga = this.k === 'fuga';
    if (i === this.au) { // l'aureola scende piano, si guarda attorno e scappa
      const u = clamp((t - v) / 54, 0, 1), y = Y - (1 - u) * (1 - u) * 110, x = X + Math.sin(u * 9) * 9 * (1 - u); if (t < 250) { const spia = t > 196 && t < 246 ? Math.sin((t - 196) * .25) : 0; if (u < 1) faro27(x + L[2] * k / 2, y + 30, 44, .4); lettera27(im, L, k, x + spia * 3, y, Math.sin(u * 8) * .12 * (1 - u) + spia * .1, .5, 1, 1, t > 240 ? .86 : 1); return; }
      const s = t - 250, h = Math.abs(Math.sin(s / 12 * Math.PI)) * 24; lettera27(im, L, k, X + s * 3.6, Y - h + Math.min(40, s * .9), .18, .5, 1, 1 - h * .004, .9 + h * .008); return;
    }
    let y = Y, rot = 0, px = .5, sy = 1, x = X; const u = (t - v) / 26; y = Y - (1 - rimbalzo27(clamp(u, 0, 1))) * 130; if (u < 1) rot = (1 - u) * (i & 1 ? .35 : -.35) * (1 - u); else if (u < 1.35) sy = 1 - Math.sin((u - 1) / .35 * Math.PI) * .1;
    if (!fuga && i === this.corna && t > 268) { y -= Math.abs(Math.sin((t - 268) * .35)) * 4; rot = Math.sin((t - 268) * .35) * .06; }
    if (this.fD >= 0 && i >= this.fD && t > 160) { const n = i - this.fD, c = 208 + n * 7; if (!n && t < c) rot = Math.sin((t - 160) * .2) * .16 * clamp((t - 160) / 30, 0, 1); if (t >= c) { const w = clamp((t - c) / 12, 0, 1); px = .92; rot = w * w * .62; x += w * 2; } }
    lettera27(im, L, k, x, y, rot, px, 1, 1, sy);
  }
  draw() {
    const t = this.t, st = this.st, fuga = this.k === 'fuga'; rect(0, 0, W, H, 'k'); if (st === 'film') return; const q = st === 'annuncio' || st === 'ritorno' ? 1 : this.q === undefined ? 1 : this.q; teatro27(t, q, st === 'apre' || st === 'chiude' ? 1 - q : 0);
    if (st === 'annuncio' || st === 'apre') {
      const u = clamp(t / 40, 0, 1), su = st === 'apre' && this.partito ? clamp((t - this.partito) / 30, 0, 1) : 0; fade(.52 * (1 - su)); if (!su) { const cerca = t < 60 ? 1 - u : 0; faro27(160 + Math.sin(t * .09) * 90 * cerca, 74, 120, .34); if (!fuga || t < 246) faro27(160 + Math.sin(t * .021) * 110, 92, 54, .2); else faro27(Math.min(360, this.X[this.au] + 14 + (t - 250) * 3.2), 92, 46, .42); }
      g.save(); g.translate(0, -su * su * 150); for (let i = 0; i < this.L.length; i++) if (i !== this.au) this.disegna(i); if (this.au >= 0) this.disegna(this.au); for (const p of this.P) rect(p.x, p.y, 2, 2, p.c);
      const S = this.D.c || this.D.n, n = clamp(t - this.fineL - 52, 0, S.length); if (n > 0) { const w = S.length * 8; scritta9(S.slice(0, n), 160 - w / 2, 120, 'y'); if (n >= S.length) { const a = Math.min(1, (t - this.fineL - 52 - S.length) / 20) * (w / 2 + 6); rect(160 - a, 132, a * 2, 1, 'o'); } } if (t > this.fineL + 90) scritta9(this.D.s, 160 - this.D.s.length * 4, 139, 'w'); g.restore();
      if (st === 'apre' && !this.partito && t - this.t0 > 40) textC('SI ABBASSANO LE LUCI…', 166, (t >> 4) & 1 ? 'y' : 'l');
    }
    if (st === 'ritorno') { const u = t - this.t0, R = this.D.R; faro27(160, 84, 110 + Math.sin(t * .08) * 4, .36); const a = clamp(u / 10, 0, 1); if (u > 3) { const z = 1 + (1 - a) * 1.4; g.save(); g.translate(160, 74); g.scale(2 * z, 2 * z); scritta9(R[0], -R[0].length * 4, -4, 'y'); g.restore(); } if (u > 46) { const w = Math.min(1, (u - 46) / 8); g.save(); g.translate(160, 108 + (1 - w) * 12); scritta9(R[1], -R[1].length * 4, -4, (u >> 4) & 1 ? 'w' : 'e'); g.restore(); } }
  }
}
// Il film, e poi la scena che c'è sempre stata. Chi non li vuole li spegne nelle opzioni.
export const conFilm26 = (k, poi) => save.nofilm26 || app.senzaFilm26 ? poi() : new Film26(k, poi);

// La sala: si rivedono quando si vuole. Il finale resta coperto finché non ci si arriva.
export class Sala26 {
  constructor(back) { this.back = back || (() => new Title('RICORDI')); this.i = 0; this.t = 0; app.ui = 'menu'; play('cinema'); this.L = [['fuga', 'LA FUGA DI BEATRICE', FILM26.fuga.s], ['finale', 'IL FINALE', FILM26.finale.s], ['sandalo', 'IL SANDALO DI VIRGILIO', 'IL RACCONTO A PUNTATE. INFINITO.']]; }
  get tasti() { return { a: 'GUARDA', b: 'ESCI' }; }
  aperto(i) { return this.L[i][0] !== 'finale' || (save.film26 && save.film26.finale) || save.level >= 10 || save.fughe > 0; }
  posto(i) { return [10 + i * 102, 36]; }
  tap(x, y) { if (y < 17 && x > 230) { go(this.back); return false; } for (let i = 0; i < 3; i++) { const [a, b] = this.posto(i); if (x >= a && x < a + 96 && y >= b && y < b + 108) { const giusto = this.i === i; this.i = i; if (!giusto) sfx('menu'); return true; } } return false; }
  step() { this.t++; if (hit.b) { sfx('menu'); go(this.back); return; } if (hit.right || hit.down) { this.i = (this.i + 1) % 3; sfx('menu'); } if (hit.left || hit.up) { this.i = (this.i + 2) % 3; sfx('menu'); } if ((hit.a || hit.start) && this.t > 8) { const k = this.L[this.i][0], io = this.back; if (!this.aperto(this.i)) { sfx('no'); this.no = 120; return; } initAudio(); sfx('ok'); if (k === 'sandalo') go(() => new Cinema9(() => new Sala26(io))); else go(() => new Film26(k, () => new Sala26(io))); } if (this.no) this.no--; }
  draw() {
    const t = this.t; rect(0, 0, W, H, '#1a0710'); for (let x = 0; x < W; x += 10) { const s = Math.sin(x * .7) * 3; rect(x, 16, 5, 26 + s, '#7a1020'); rect(x + 5, 16, 5, 24 - s, '#4a0814'); } rect(0, 0, W, 16, 'k'); text('CINEMA INFERNO', 6, 4, 'y'); { const w = tastoW('b'); tasto('b', W - 40 - w, 2); text('ESCI', W - 36, 4, 'l'); }
    this.L.forEach(([k, n], i) => { const [x, y] = this.posto(i), su = i === this.i, ok = this.aperto(i), im = immagini['film_' + k], b = su ? 2 : 0; rect(x - 2 - b, y - 2 - b, 100 + b * 2, 74 + b * 2, su ? ((t >> 3) & 1 ? 'y' : 'o') : 'd'); rect(x, y, 96, 70, 'k'); if (ok && im && im.width) { const q = g, liscia = g.imageSmoothingEnabled; q.save(); q.imageSmoothingEnabled = true; const z = Math.max(96 / im.width, 70 / im.height), w = 96 / z, h = 70 / z; q.drawImage(im, (im.width - w) / 2, (im.height - h) / 2, w, h, x, y, 96, 70); q.restore(); q.imageSmoothingEnabled = liscia; } else if (k === 'sandalo') { rect(x, y, 96, 70, '#2c1a0c'); rect(x + 8, y + 54, 80, 2, 'e'); sprBody('virgilio/' + (su && (t >> 5) & 1 ? 'megafono' : 'fermo0'), x + 34, y + 54); text('1', x + 74, y + 10, 'e'); text('20', x + 70, y + 30, 'e'); rect(x + 70, y + 21, 18, 1, 'e'); } else if (!ok) { sprFeet('scena/proiettore9', x + 48, y + 60); text('?', x + 44, y + 12, 'l'); } const P = n.split(' '), R = ['']; for (const p of P) { if ((R[R.length - 1] + ' ' + p).trim().length > 12) R.push(p); else R[R.length - 1] = (R[R.length - 1] + ' ' + p).trim(); } R.slice(0, 3).forEach((r, j) => text(ok ? r : j ? '' : 'PIÙ AVANTI', x + 48 - (ok ? r : 'PIÙ AVANTI').length * 4, y + 77 + j * 9, su ? 'w' : 'l')); });
    rect(0, 158, W, 22, 'k'); textC(this.no ? 'PRIMA BISOGNA ARRIVARCI. IN FONDO.' : this.aperto(this.i) ? this.L[this.i][2] : 'SI VEDE DOPO LUCIFERO.', 165, this.no ? 'r' : 'y');
  }
}
