// I film veri (0.1.26): «La fuga di Beatrice» all'inizio della storia e «Il finale» dopo Lucifero. I video stanno accanto alla pagina (film-fuga.mp4, film-finale.mp4);
// sottotitoli e tasto «Salta» li mette il gioco sopra, così si possono cambiare, spegnere e tradurre. Se il video non si apre si va avanti senza dire niente.
import { g, W, H, rect, text, textC, save, hit, storeSave, sprFeet, sprBody, clamp } from './core.js';
import { immagini } from './pelle.js';
import { tasto, tastoW } from './quadri.js';
import { sfx, play, initAudio } from './audio.js';
import { app, go, Title, trofeo } from './scenes.js';
import { Cinema9 } from './vignette.js';

// Sottotitoli: [da, a, testo]. Una voce che racconta, poche parole, niente effetti: il video e i suoi suoni bastano.
const FILM26 = {
  fuga: { n: 'LA FUGA DI BEATRICE', s: 'PERCHÉ UNA VA VIA DAL PARADISO.', F: [[.6, 3.9, 'In Paradiso si suonava l’arpa. Tutti i giorni. Da sempre.'], [4.9, 6.8, 'Beatrice si annoiava a morte.'], [7.2, 9.4, 'Così decise di cambiare musica.'], [12.3, 14.6, 'Fu un successo.'], [17, 19.6, 'Il direttore non era d’accordo.'], [23.3, 25.7, 'E lei se ne andò.'], [27.3, 29.5, 'Ma qualcuno, di sotto, l’aveva sentita suonare.']] },
  finale: { n: 'IL FINALE', s: 'E QUINDI USCIMMO. DA UN TOMBINO.', dopo: 1, F: [[.9, 3.3, 'Lucifero cadde per un accordo.'], [3.7, 6, 'Le sue tre teste non ne trovarono uno.'], [7.6, 9.9, 'Dante aveva attraversato tutto l’Inferno per lei.'], [10.2, 12.3, 'Lei lo aspettava da nove cerchi.'], [12.6, 14.1, 'Mancava solo l’abbraccio.'], [14.9, 16, 'Manca ancora.'], [16.5, 18.9, 'Virgilio lo aveva previsto.'], [22.2, 24, 'E quindi uscimmo'], [24.3, 26.4, 'a riveder le stelle.'], [28.3, 29.9, 'E le stelle rividero lui.']] },
};
const dove26 = k => { const f = 'film-' + k + '.mp4'; return location.protocol === 'file:' && !window.DCWApp && /index\.html$/.test(location.pathname) ? [f, 'museo/' + f] : [f, 'museo/' + f]; };
// Nell'app Android il video si legge tutto e poi si guarda: il telefono non sa chiederne un pezzo alla volta.
async function sorgente26(u) { if (!window.DCWApp) return u; const r = await fetch(u); if (!r.ok) throw new Error('assente'); return URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: 'video/mp4' })); }
const STILE26 = `#film26{position:fixed;inset:0;z-index:9000;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden;touch-action:manipulation;user-select:none;-webkit-user-select:none}
#film26 .q{position:relative;width:min(100vw,177.78vh);aspect-ratio:16/9;container-type:inline-size}#film26 video{width:100%;height:100%;display:block;object-fit:contain}
#film26 p{position:absolute;left:8%;right:8%;bottom:6.5%;margin:0;font:600 max(15px,3.3cqw)/1.25 Baloo26,"Segoe UI",Roboto,sans-serif;text-align:center;text-wrap:balance;color:#fff;text-shadow:0 0 .09em rgba(0,0,0,.95),0 .05em .16em rgba(0,0,0,.9),0 0 .6em rgba(0,0,0,.55);opacity:0;transition:opacity .22s;pointer-events:none}#film26 p.su{opacity:1}
@media(max-aspect-ratio:11/10){#film26 p{top:calc(100% + 18px);bottom:auto;left:6%;right:6%;font-size:20px}}
#film26 button{position:absolute;right:max(14px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));font:600 16px Baloo26,"Segoe UI",Roboto,sans-serif;min-height:44px;padding:0 20px;border:1px solid rgba(255,255,255,.55);border-radius:22px;background:rgba(0,0,0,.6);color:#fff;opacity:0;transition:opacity .2s;cursor:pointer}#film26.t button{opacity:1}
#film26 .s{position:absolute;left:0;bottom:0;height:2px;background:rgba(255,255,255,.75);width:0;opacity:0;transition:opacity .2s}#film26.t .s{opacity:1}`;
export class Film26 {
  constructor(k, poi) { Object.assign(this, { k, poi, t: 0, cinema: true, D: FILM26[k] }); app.ui = 'menu'; play(''); this.apri(); }
  get tasti() { return { a: 'SALTA', b: 'SALTA' }; }
  apri() {
    if (!document.getElementById('stile26')) { const s = document.createElement('style'); s.id = 'stile26'; s.textContent = '/*BALOO*/' + STILE26; document.head.append(s); } const old = document.getElementById('film26'); if (old) old.remove();
    const d = this.d = document.createElement('div'); d.id = 'film26'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', this.D.n); d.innerHTML = '<div class="q"><video playsinline webkit-playsinline preload="auto"></video><div class="s"></div><p aria-live="polite"></p></div><button type="button">SALTA</button>'; document.body.append(d); this.v = d.querySelector('video'); this.q = d.querySelector('.q'); this.b = d.querySelector('button'); const v = this.v;
    const ferma = e => { e.stopPropagation(); }; for (const n of ['touchstart', 'touchend', 'touchmove', 'mousedown', 'mouseup', 'pointerdown', 'pointerup']) d.addEventListener(n, ferma, { passive: true }); d.addEventListener('click', e => { e.stopPropagation(); if (e.target === this.b) this.fine(); else this.mostra(); if (v.paused && !this.chiuso && this.pronto) v.play().catch(() => {}); });
    const vol = Math.max(save.mus === undefined ? 4 : save.mus, save.fx === undefined ? 4 : save.fx) / 4; v.volume = clamp(vol, 0, 1); v.muted = !!save.mute || vol <= 0; v.addEventListener('ended', () => this.fine()); v.addEventListener('playing', () => { this.pronto = true; });
    const L = dove26(this.k); let i = 0; const prova = async () => { if (this.chiuso) return; if (i >= L.length) { this.fine(true); return; } try { v.src = await sorgente26(L[i++]); v.onerror = () => prova(); const p = v.play(); if (p) p.catch(e => { if (e && e.name === 'NotAllowedError') { v.muted = true; v.play().catch(() => this.fine(true)); } }); } catch (e) { prova(); } }; prova();
  }
  mostra() { this.d.classList.add('t'); clearTimeout(this.ti); this.ti = setTimeout(() => this.d && this.d.classList.remove('t'), 3200); }
  righe() { const t = this.v.currentTime, p = this.d.querySelector('p'); this.d.querySelector('.s').style.width = (this.v.duration ? t / this.v.duration * 100 : 0) + '%'; const f = save.nosotto26 ? null : this.D.F.find(q => t >= q[0] && t < q[1]); if (f && p.textContent !== f[2]) p.textContent = f[2]; p.classList.toggle('su', !!f); }
  fine(male) { if (this.chiuso) return; this.chiuso = 1; clearTimeout(this.ti); const v = this.v, u = v.src; v.onerror = null; try { v.pause(); } catch (e) { /* già fermo */ } if (!male) { save.film26 = { ...(save.film26 || {}), [this.k]: 1 }; storeSave(); } go(this.poi); setTimeout(() => { if (/^blob:/.test(u)) URL.revokeObjectURL(u); v.removeAttribute('src'); this.d.remove(); this.d = null; }, 260); }
  step() { this.t++; if (this.chiuso) return; if (!this.pronto && this.t > 60 * (window.DCWApp ? 14 : 9)) { this.fine(true); return; } this.righe(); if (this.t > 20 && (hit.start || hit.b || hit.a)) { if (this.d.classList.contains('t') || hit.start) this.fine(); else this.mostra(); } }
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
