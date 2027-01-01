// I film veri (0.1.26): «La fuga di Beatrice» all'inizio della storia e «Il finale» dopo Lucifero. I video stanno accanto alla pagina (film-fuga.mp4, film-finale.mp4);
// fumetti, rumori scritti e tasto «Salta» li mette il gioco sopra, così si possono cambiare e tradurre. Se il video non si apre si va avanti senza dire niente.
import { g, W, H, rect, text, textC, save, hit, storeSave, sprFeet, sprBody, clamp } from './core.js';
import { immagini } from './pelle.js';
import { tasto, tastoW } from './quadri.js';
import { sfx, play, initAudio } from './audio.js';
import { app, go, Title, trofeo } from './scenes.js';
import { Cinema9 } from './vignette.js';

// Fumetti: [da, a, dove x%, dove y% (il centro), testo, tipo, coda]. Tipi: d dice, g grida, b botto, p pensa. Coda: verso chi parla (gradi, 90 = in giù).
const FILM26 = {
  fuga: { n: 'LA FUGA DI BEATRICE', s: 'PERCHÉ UNA VA VIA DAL PARADISO.', F: [
    [.5, 2.6, 26, 15, 'PIANO… PIANISSIMO…', 'd', 130], [2.5, 3.6, 62, 30, 'CHE NOIA.', 'p', 60], [4.38, 5.2, 66, 24, 'POP!', 'b'], [5.3, 6.2, 30, 20, 'CHI È STATO?!', 'd', 110], [7.05, 8.5, 32, 22, 'BASTA ARPE.', 'd', 40],
    [9.92, 11.1, 44, 26, 'SBRAAANG!', 'b'], [11.5, 13, 50, 56, 'STRIKE!', 'b'], [13.5, 14.8, 30, 20, 'DLIN… DLIN… DLIN…', 'p', 90], [15.95, 16.48, 24, 20, 'BEATRICEEE!', 'g', 30], [17, 19.2, 30, 62, 'SCUSATE, HO UN CONCERTO!', 'd', -20], [19.7, 21, 62, 20, 'FERMAAA! E LA BARBA!', 'g', 170], [21.5, 22.2, 60, 30, 'SDENG!', 'b'],
    [23.6, 25.4, 24, 24, 'BELLO, EH. MA CI SI ANNOIA.', 'd', 20], [25.5, 26.4, 50, 50, 'CIAO CIAAAO…', 'p', 90], [27.9, 29.7, 50, 18, 'FINALMENTE UNA CHE SUONA!', 'g', 90]] },
  finale: { n: 'IL FINALE', s: 'E QUINDI USCIMMO. DA UN TOMBINO.', dopo: 1, F: [
    [.45, 1.5, 44, 62, 'SGRAAANG!', 'b'], [1.7, 3.1, 25, 13, 'L\'HA FATTO PER ME!', 'd', 110], [3.55, 4.5, 20, 17, 'STONAVI TU!', 'g', 30], [4.5, 5.4, 82, 17, 'NO! TU!', 'g', 150], [5.4, 6.02, 72, 84, 'CHE FIGURA.', 'd', -110], [6.15, 7.3, 50, 26, 'SBA-DA-BUMMM!', 'b'],
    [7.7, 9.9, 73, 20, 'BEATRIIICEEE…', 'd', 150], [10.3, 12.3, 24, 20, 'CE NE HAI MESSO, DI TEMPO.', 'd', 20], [12.55, 14, 21, 14, 'TRE… DUE… UNO…', 'd', 170], [14.75, 15.9, 42, 26, 'STONK!', 'b'], [16.2, 17.5, 22, 18, 'SETTECENTO ANNI…', 'd', 15], [17.7, 18.9, 82, 18, '…PER QUESTO.', 'd', 165],
    [19.1, 20, 48, 11, 'MA FA SEMPRE COSÌ?', 'd', 30], [20.05, 20.95, 45, 22, 'OGGI BENE.', 'd', 165], [21.1, 22.2, 46, 40, 'GRAT… GRAT…', 'p', 90], [22.7, 24.2, 28, 20, 'E QUINDI USCIMMO…', 'd', 60], [24.6, 26, 74, 10, '…A RIVEDER LE STELLE.', 'd', 100], [26.1, 26.9, 46, 9, 'CHE BELL…', 'd', 90], [27.15, 27.9, 50, 78, 'TONF.', 'b'], [28.6, 29.8, 74, 76, 'ANCHE LASSÙ, IL NASO.', 'd', 120]] },
};
const dove26 = k => { const f = 'film-' + k + '.mp4'; return location.protocol === 'file:' && !window.DCWApp && /index\.html$/.test(location.pathname) ? [f, 'museo/' + f] : [f, 'museo/' + f]; };
// Nell'app Android il video si legge tutto e poi si guarda: il telefono non sa chiederne un pezzo alla volta.
async function sorgente26(u) { if (!window.DCWApp) return u; const r = await fetch(u); if (!r.ok) throw new Error('assente'); return URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: 'video/mp4' })); }
const STILE26 = `#film26{position:fixed;inset:0;z-index:9000;background:#000;display:flex;align-items:center;justify-content:center;overflow:hidden;touch-action:manipulation;user-select:none;-webkit-user-select:none}
#film26 .q{position:relative;width:min(100vw,177.78vh);aspect-ratio:16/9;container-type:inline-size}#film26 video{width:100%;height:100%;display:block;object-fit:contain}
#film26 .f{position:absolute;transform:translate(-50%,-50%);font-family:Lilita26,Impact,"Arial Black",sans-serif;font-size:max(13px,3.5cqw);line-height:1.08;text-align:center;color:#17121f;letter-spacing:.01em;animation:f26 .22s cubic-bezier(.3,1.8,.5,1) both;max-width:44%;pointer-events:none}
#film26 .f span{position:relative;display:block;padding:.5em .85em .55em}#film26 .f svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
#film26 .g{color:#b3120c;font-size:max(15px,4.3cqw)}#film26 .b{font-size:max(24px,8.6cqw);color:#ffd21f;-webkit-text-stroke:.055em #17121f;paint-order:stroke fill;text-shadow:.05em .07em 0 #17121f,.09em .12em 0 #d01222;max-width:none;white-space:nowrap}#film26 .b span{padding:.35em .6em;transform:rotate(-7deg)}
#film26 .p{color:#2b2440;font-size:max(12px,3cqw)}#film26 .via{animation:v26 .16s ease-in both}@keyframes f26{from{opacity:0;transform:translate(-50%,-50%) scale(.3) rotate(-8deg)}}@keyframes v26{to{opacity:0;transform:translate(-50%,-50%) scale(.8)}}
#film26 button{position:absolute;right:max(14px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));font-family:Lilita26,Impact,sans-serif;font-size:18px;min-height:46px;padding:0 20px;border:3px solid #17121f;border-radius:14px;background:#ffd21f;color:#17121f;box-shadow:0 4px 0 #17121f;opacity:0;transform:translateY(20px);transition:.2s;cursor:pointer}#film26.t button{opacity:1;transform:none}
#film26 .s{position:absolute;left:0;bottom:0;height:3px;background:#ffd21f;width:0}@media(prefers-reduced-motion:reduce){#film26 .f,#film26 .via{animation-duration:.01s}}`;
// La nuvoletta: ovale che respira, a punte quando grida, nuvola quando pensa, stella quando è un botto.
function nuvola26(tipo, coda) {
  const P = [], giro = (n, f) => { for (let i = 0; i < n; i++) { const a = i / n * 6.2832, r = f(i); P.push([50 + Math.cos(a) * r * 50, 50 + Math.sin(a) * r * 50]); } }, linea = () => 'M' + P.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L') + 'Z', S = (d, x = '') => `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${x}<path d="${d}" fill="${tipo === 'b' ? '#d01222' : '#fff'}" stroke="#17121f" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
  if (tipo === 'b') { giro(26, i => i & 1 ? .84 + (i * 7 % 5) * .02 : 1.16 + (i * 5 % 7) * .035); return S(linea()); } if (tipo === 'g') { giro(36, i => i & 1 ? .97 : 1.1 + (i * 5 % 7) * .02); return S(linea(), coda26(coda, 14)); }
  if (tipo === 'p') { let d = ''; const n = 11; for (let i = 0; i <= n; i++) { const a = i / n * 6.2832, x = 50 + Math.cos(a) * 49, y = 50 + Math.sin(a) * 47; d += i ? `A13 17 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}` : `M${x.toFixed(1)} ${y.toFixed(1)}`; } const c = coda === undefined ? 90 : coda, r = c / 57.3, b = (k, q) => `<ellipse cx="${(50 + Math.cos(r) * k).toFixed(1)}" cy="${(50 + Math.sin(r) * k * 1.25).toFixed(1)}" rx="${q}" ry="${q * 2}" fill="#fff" stroke="#17121f" stroke-width="2.5" vector-effect="non-scaling-stroke"/>`; return S(d, b(66, 4) + b(76, 2.4)); }
  giro(48, () => 1.02); return S(linea(), coda26(coda, 9));
}
const coda26 = (c = 90, w) => { const r = c / 57.3, x = Math.cos(r), y = Math.sin(r), p = (a, b) => `${(50 + a).toFixed(1)} ${(50 + b).toFixed(1)}`; return `<path d="M${p(x * 34 - y * w, y * 34 + x * w)}L${p(x * 72, y * 84)}L${p(x * 34 + y * w, y * 34 - x * w)}" fill="#fff" stroke="#17121f" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>`; };
export class Film26 {
  constructor(k, poi) { Object.assign(this, { k, poi, t: 0, cinema: true, D: FILM26[k], su: [] }); app.ui = 'menu'; play(''); this.apri(); }
  get tasti() { return { a: 'SALTA', b: 'SALTA' }; }
  apri() {
    if (!document.getElementById('stile26')) { const s = document.createElement('style'); s.id = 'stile26'; s.textContent = '/*LILITA*/' + STILE26; document.head.append(s); } const old = document.getElementById('film26'); if (old) old.remove();
    const d = this.d = document.createElement('div'); d.id = 'film26'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', this.D.n); d.innerHTML = '<div class="q"><video playsinline webkit-playsinline preload="auto"></video><div class="s"></div></div><button type="button">SALTA</button>'; document.body.append(d); this.v = d.querySelector('video'); this.q = d.querySelector('.q'); this.b = d.querySelector('button'); const v = this.v;
    const ferma = e => { e.stopPropagation(); }; for (const n of ['touchstart', 'touchend', 'touchmove', 'mousedown', 'mouseup', 'pointerdown', 'pointerup']) d.addEventListener(n, ferma, { passive: true }); d.addEventListener('click', e => { e.stopPropagation(); if (e.target === this.b) this.fine(); else this.mostra(); if (v.paused && !this.chiuso && this.pronto) v.play().catch(() => {}); });
    const vol = Math.max(save.mus === undefined ? 4 : save.mus, save.fx === undefined ? 4 : save.fx) / 4; v.volume = clamp(vol, 0, 1); v.muted = !!save.mute || vol <= 0; v.addEventListener('ended', () => this.fine()); v.addEventListener('playing', () => { this.pronto = true; });
    const L = dove26(this.k); let i = 0; const prova = async () => { if (this.chiuso) return; if (i >= L.length) { this.fine(true); return; } try { v.src = await sorgente26(L[i++]); v.onerror = () => prova(); const p = v.play(); if (p) p.catch(e => { if (e && e.name === 'NotAllowedError') { v.muted = true; v.play().catch(() => this.fine(true)); } }); } catch (e) { prova(); } }; prova();
  }
  mostra() { this.d.classList.add('t'); clearTimeout(this.ti); this.ti = setTimeout(() => this.d && this.d.classList.remove('t'), 3200); }
  fumetti() { const t = this.v.currentTime; this.d.querySelector('.s').style.width = (this.v.duration ? t / this.v.duration * 100 : 0) + '%'; this.D.F.forEach((f, i) => { const vivo = t >= f[0] && t < f[1], n = this.su[i]; if (vivo && !n) { const e = document.createElement('div'); e.className = 'f ' + f[5]; e.style.left = f[2] + '%'; e.style.top = f[3] + '%'; e.innerHTML = nuvola26(f[5], f[6]) + '<span></span>'; e.lastChild.textContent = f[4]; this.q.append(e); this.su[i] = e; } else if (!vivo && n) { n.classList.add('via'); setTimeout(() => n.remove(), 180); this.su[i] = null; } }); }
  fine(male) { if (this.chiuso) return; this.chiuso = 1; clearTimeout(this.ti); const v = this.v, u = v.src; v.onerror = null; try { v.pause(); } catch (e) { /* già fermo */ } if (!male) { save.film26 = { ...(save.film26 || {}), [this.k]: 1 }; storeSave(); } go(this.poi); setTimeout(() => { if (/^blob:/.test(u)) URL.revokeObjectURL(u); v.removeAttribute('src'); this.d.remove(); this.d = null; }, 260); }
  step() { this.t++; if (this.chiuso) return; if (!this.pronto && this.t > 60 * (window.DCWApp ? 14 : 9)) { this.fine(true); return; } this.fumetti(); if (this.t > 20 && (hit.start || hit.b || hit.a)) { if (this.d.classList.contains('t') || hit.start) this.fine(); else this.mostra(); } }
  draw() { rect(0, 0, W, H, 'k'); if (!this.pronto && this.t > 30) textC('SI ABBASSANO LE LUCI…', 84, (this.t >> 4) & 1 ? 'y' : 'l'); }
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
