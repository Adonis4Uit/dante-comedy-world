// Cinque partite (0.1.15): si sceglie, si copia, si ricomincia, si cancella. Volumi, comandi e grafica restano gli stessi per tutte.
import { g, W, spr, sprPart, rect, text, textC, hit, save, SALVA0, storeSave, clamp, hasFrame, clearInput, fade, panel } from './core.js';
import { sfx, play } from './audio.js';
import { app, go, Title } from './scenes.js';
import { tasto, tastoW } from './quadri.js';
import { LEVELS } from './levels.js';
import { nomeTappa } from './tappe.js';
import { nube } from './nuvola.js';

const POSTI9 = 5, DOVE9 = 'dcw_partite', CODICE9 = 'dcw1_codice';
// Quello che appartiene a una partita. Tutto il resto (volumi, pad, grafica, pacchetti) è del dispositivo.
const MIE9 = 'trofei score stat seen level faints florins pages patches best storia poi dischi gatti album visti arma armi borsa tasca svieni affi banca band battuti compagno copie coperte costellazioni diario energia eroe feste fughe gemma giochi giochiOk giro hero incontri liuto nem ob own pegno pezzi plus puntata quizFatti riff sconto segreti stelle tappa tavole ultima veloce visteSp wear sp aperte9 boss9 adesivo colLiuto grado easy lette consigli9 superViste prima'.split(' ');
const leggiP = () => { try { const o = JSON.parse(localStorage.getItem(DOVE9) || 'null'); if (o && o.v) return o; } catch (e) { /* senza memoria */ } return { att: 0, v: {} }; };
const scriviP = o => { try { localStorage.setItem(DOVE9, JSON.stringify(o)); return true; } catch (e) { return false; } };
const fotoP = () => { const d = {}; for (const k of MIE9) if (save[k] !== undefined) d[k] = save[k]; return JSON.parse(JSON.stringify(d)); };
const codiceP = () => { try { return localStorage.getItem(CODICE9); } catch (e) { return null; } };
export const iniziata = d => !!d && ((d.level | 0) > 0 || Object.values(d.tappa || {}).some(v => v > 1) || Object.keys(d.trofei || {}).length > 0 || (d.florins | 0) > 0);
export const attivaP = () => clamp(leggiP().att | 0, 0, POSTI9 - 1);
export function elencoP() { const o = leggiP(); return Array.from({ length: POSTI9 }, (_, i) => i === (o.att | 0) ? fotoP() : (o.v[i] || {}).d || null); }
// Mette da parte la partita di adesso e apre quella del posto k (o una nuova, se è vuoto).
export function apriPosto(k, dati) {
  const o = leggiP(), da = o.att | 0; o.v[da] = { d: fotoP(), c: codiceP(), t: Date.now() }; const q = dati ? { d: dati } : o.v[k] || {}; const base = JSON.parse(SALVA0);
  for (const c of MIE9) delete save[c]; for (const c of MIE9) if (base[c] !== undefined) save[c] = base[c]; Object.assign(save, JSON.parse(JSON.stringify(q.d || {}))); o.att = k; if (!scriviP(o)) return false;
  try { if (q.c) localStorage.setItem(CODICE9, q.c); else localStorage.removeItem(CODICE9); const c = q.c ? JSON.parse(q.c) : null; nube.codice = c && c.c || ''; nube.t = c && c.t || 0; } catch (e) { nube.codice = ''; } nube.stato = ''; storeSave(); return true;
}
export function copiaPosto(da, a) { const o = leggiP(), d = da === (o.att | 0) ? fotoP() : (o.v[da] || {}).d; if (!d || da === a) return false; if (a === (o.att | 0)) return apriPosto(a, JSON.parse(JSON.stringify(d))); o.v[a] = { d: JSON.parse(JSON.stringify(d)), c: null, t: Date.now() }; return scriviP(o); }
export function cancellaPosto(k) { const o = leggiP(); if (k === (o.att | 0)) { const base = JSON.parse(SALVA0); for (const c of MIE9) delete save[c]; for (const c of MIE9) if (base[c] !== undefined) save[c] = base[c]; try { localStorage.removeItem(CODICE9); } catch (e) { /* niente */ } nube.codice = ''; storeSave(); } delete o.v[k]; return scriviP(o); }

const oreP = s => s >= 3600 ? Math.floor(s / 3600) + 'H ' + String(Math.floor(s / 60) % 60).padStart(2, '0') + 'M' : Math.max(1, Math.floor(s / 60)) + ' MIN';
export class Partite {
  get tasti() { return { a: this.men ? 'SCEGLI' : this.copia !== undefined ? 'COPIA QUI' : 'APRI', b: 'INDIETRO' }; }
  // modo «nuova»: si arriva da NUOVA PARTITA, il cursore va sul primo posto libero.
  constructor(modo) { this.modo = modo || ''; this.t = 0; app.ui = 'menu'; play('mappa'); this.carica(); this.i = modo === 'nuova' ? Math.max(0, this.L.findIndex(d => !iniziata(d))) : attivaP(); if (modo === 'nuova' && this.L.every(iniziata)) this.i = attivaP(); this.avviso = ''; }
  carica() { this.L = elencoP(); }
  voci() { const d = this.L[this.i], att = this.i === attivaP(); if (!iniziata(d)) return ['NUOVA PARTITA']; const v = this.modo === 'nuova' ? ['RICOMINCIA QUI', 'CONTINUA QUESTA'] : [att ? 'CONTINUA' : 'GIOCA QUESTA', 'RICOMINCIA QUI']; v.push('COPIA…', 'CANCELLA'); return v; }
  tap(x, y) {
    if (this.men) { const n = this.voci().length, y0 = 84 - n * 9, k = Math.floor((y - y0 - 6) / 18); if (x > 84 && x < 236 && k >= 0 && k < n) { if (k !== this.men.i) this.men.sure = 0; this.men.i = k; return true; } if (x < 78 || x > 242 || y < y0 - 8 || y > y0 + n * 18 + 16) { this.men = null; sfx('menu'); } return false; }
    const k = Math.floor((y - 23) / 27); if (k >= 0 && k < POSTI9) { this.i = k; return true; } if (y < 21 && x > 230) hit.b = true; return false;
  }
  esci() { if (this.copia !== undefined) { this.copia = undefined; this.avviso = ''; sfx('menu'); return; } sfx('menu'); go(() => { const T = new Title(); T.menu = true; return T; }); }
  nuova(k) { if (k !== attivaP()) apriPosto(k, {}); else if (iniziata(this.L[k])) { cancellaPosto(k); } go(() => { const T = new Title(); T.menu = true; T.t = 60; T.apre('DAVVERO?'); return T; }); }
  fai(v) {
    const k = this.i, M = this.men; if (v === 'NUOVA PARTITA') { sfx('ok'); this.nuova(k); return; }
    if (v === 'RICOMINCIA QUI' || v === 'CANCELLA') { if (!M.sure) { M.sure = 1; sfx('menu'); return; } if (v === 'CANCELLA') { cancellaPosto(k); sfx('svanisce'); this.men = null; this.avviso = 'PARTITA ' + (k + 1) + ' CANCELLATA'; this.avT = 150; this.carica(); clearInput(); return; } sfx('ok'); this.nuova(k); return; }
    if (v === 'COPIA…') { this.copia = k; this.men = null; this.i = (k + 1) % POSTI9; const l = this.L.findIndex(d => !iniziata(d)); if (l >= 0) this.i = l; sfx('menu'); return; }
    sfx('ok'); if (k !== attivaP()) apriPosto(k); go(() => { const T = new Title(); T.menu = true; T.t = 60; T.apre('CONTINUA'); return T; });
  }
  step() {
    this.t++; if (this.avT > 0 && !--this.avT) this.avviso = ''; const M = this.men;
    if (M) { const V = this.voci(); if (hit.down) { M.i = (M.i + 1) % V.length; M.sure = 0; sfx('menu'); } if (hit.up) { M.i = (M.i + V.length - 1) % V.length; M.sure = 0; sfx('menu'); } if (hit.b) { this.men = null; sfx('menu'); return; } if (hit.a || hit.start) this.fai(V[M.i]); return; }
    if (hit.down || hit.right) { this.i = (this.i + 1) % POSTI9; sfx('menu'); } if (hit.up || hit.left) { this.i = (this.i + POSTI9 - 1) % POSTI9; sfx('menu'); } if (hit.b) { this.esci(); return; }
    if ((hit.a || hit.start) && this.t > 8) { if (this.copia !== undefined) { if (this.i === this.copia) { sfx('no'); return; } if (iniziata(this.L[this.i]) && this.sicuro !== this.i) { this.sicuro = this.i; this.avviso = 'QUI C\'È GIÀ UNA PARTITA. ANCORA PER SOSTITUIRLA'; this.avT = 0; sfx('no'); return; } copiaPosto(this.copia, this.i); sfx('timbro'); this.avviso = 'COPIATA: ORA SONO DUE'; this.avT = 150; this.copia = undefined; this.sicuro = undefined; this.carica(); return; } sfx('ok'); this.men = { i: 0, sure: 0 }; if (this.modo === 'nuova' && !iniziata(this.L[this.i])) this.fai('NUOVA PARTITA'); }
  }
  draw() {
    const t = this.t, att = attivaP(); spr(hasFrame('sfondi/selva') ? 'sfondi/selva' : 'sfondi/dite', 0, 0); fade(.6); rect(0, 0, W, 20, 'k'); textC(this.copia !== undefined ? 'DOVE LA COPIO?' : this.modo === 'nuova' ? 'DOVE LA SALVO?' : 'LE TUE PARTITE', 6, 'y');
    this.L.forEach((d, i) => {
      const y = 23 + i * 27, su = i === this.i, X = su ? 6 : 12, w = W - X * 2, c = this.copia === i ? 'o' : su ? 'y' : 'k'; rect(X, y, w, 25, c); rect(X + 1, y + 1, w - 2, 23, su ? '#4c1420' : '#181028'); rect(X + 1, y + 1, 18, 23, su ? '#881400' : '#30204c'); text(String(i + 1), X + 6, y + 9, su ? 'y' : 'w');
      if (!iniziata(d)) { text('VUOTA', X + 54, y + 5, su ? 'w' : 'l'); g.save(); g.translate(X + 54, y + 15); g.scale(.7, .7); text('NESSUNO SI È ANCORA PERSO QUI.', 0, 0, 'l'); g.restore(); for (let k = 0; k < 3; k++) rect(X + 29 + k * 6, y + 11, 3, 3, 'd'); return; }
      const lv = Math.min(d.level | 0, LEVELS.length - 1), n = lv < (d.level | 0) ? 3 : clamp((d.tappa || {})[LEVELS[lv].id] | 0 || 1, 1, 3), chi = lv === 0 ? 'bea' : d.hero === 'virgilio' ? 'virgilio' : 'dante'; rect(X + 20, y + 1, 30, 23, chi === 'bea' ? 'p' : chi === 'virgilio' ? 'c' : 'o'); g.save(); g.beginPath(); g.rect(X + 20, y + 1, 30, 23); g.clip(); sprPart('ritratti/' + chi + '0', 0, chi === 'bea' ? 6 : 3, 30, 23, X + 20, y + 1); g.restore();
      text((lv ? 'CERCHIO ' : 'CIELO ') + (lv || '') + (lv ? ', ' : '') + 'TAPPA ' + n, X + 54, y + 3, su ? 'y' : 'w'); g.save(); g.translate(X + 54, y + 14); g.scale(.75, .75); text(nomeTappa(lv, n).slice(0, 24), 0, 0, 'l'); g.restore();
      const dx = X + w - 6, tr = Object.keys(d.trofei || {}).length, a = String(d.florins | 0), T = oreP((d.stat || {}).tempo | 0); text(a, dx - a.length * 8, y + 3, 'y'); { g.save(); g.translate(dx - a.length * 8 - 13, y + 2); g.scale(.7, .7); spr('icone/fiorino', 0, 0); g.restore(); } g.save(); g.translate(dx, y + 14); g.scale(.75, .75); const r = tr + ' TROFEI  ' + T; text(r, -r.length * 8, 0, 'w'); g.restore();
      if (i === att) { const x = dx - a.length * 8 - 44; rect(x, y + 2, 28, 10, 'k'); rect(x + 1, y + 3, 26, 8, 'g'); text('ORA', x + 2, y + 3, 'k'); }
    });
    rect(0, 159, W, 21, 'k'); if (this.avviso) textC(this.avviso.length > 38 ? this.avviso.slice(0, 38) : this.avviso, 166, (t >> 3) & 1 ? 'y' : 'w'); else { const s = this.copia !== undefined ? 'COPIA QUI' : 'APRI', S = 'INDIETRO', w = tastoW('a') + tastoW('b') + (s.length + S.length) * 8 + 26, x = 160 - w / 2; tasto('a', x, 164); text(s, x + tastoW('a') + 4, 166, 'w'); const x2 = x + tastoW('a') + s.length * 8 + 20; tasto('b', x2, 164); text(S, x2 + tastoW('b') + 4, 166, 'w'); }
    if (this.men) { const V = this.voci(), n = V.length, y0 = 84 - n * 9; fade(.5); panel(78, y0 - 8, 164, n * 18 + 24, 'y', 'n'); textC('PARTITA ' + (this.i + 1), y0 - 2, 'y'); V.forEach((v, i) => { const y = y0 + 10 + i * 18, su = i === this.men.i, s = su && this.men.sure ? 'SICURO?' : v; rect(86, y, 148, 16, su ? (this.men.sure ? 'r' : 'y') : '#303060'); textC(s, y + 4, su ? (this.men.sure ? 'w' : 'k') : 'w'); }); }
  }
}
