// Salvataggi sul sito: solo nella versione web messa su un server che li tiene (sito/dante.js). Un codice di 8 caratteri, niente account.
// Nelle app la rete serve solo a questo: codice di salvataggio (se lo crei), avviso di versione nuova e pacchetti messi sul sito.
import { save, storeSave, ganci, hit, W, H, spr, rect, text, textC, panel, clamp } from './core.js';
import { sfx, play } from './audio.js';
import { tasto, tastoW, avvisi, ricco } from './quadri.js';
import { app, go, bigText, Title } from './scenes.js';
import { VERSIONE } from './core.js';
import { daSito, prepara, rifai, archivio } from './pacchi.js';

const SITO_API = 'https://adonisgagliardi.com/dantecomedyworld/', APP = window.DCWApp || null;
export const nube = { on: false, codice: '', stato: '', t: 0 };
const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', CHIAVE = 'dcw1_codice', NUMERI = ['level', 'faints', 'florins', 'pezzi', 'veloce', 'giro', 'fughe', 'band', 'liuto', 'puntata', 'affi', 'ultima'], GRUPPI = ['trofei', 'score', 'stat', 'seen', 'pages', 'patches', 'best', 'own', 'dischi', 'gatti', 'plus', 'battuti', 'album', 'tappa', 'copie', 'giochi', 'incontri', 'ob', 'nem', 'coperte', 'tavole', 'segreti', 'costellazioni', 'armi', 'visti'];
const numero = v => Number.isFinite(v) ? clamp(Math.floor(v), 0, 9999999) : 0;
// Quello che viaggia: i progressi. Volumi e grafica restano di ogni dispositivo.
function estrai() { const o = { hero: save.hero === 'bea' ? 'bea' : 'dante', wear: { ...save.wear } }; for (const k of NUMERI) o[k] = save[k]; for (const k of GRUPPI) o[k] = { ...save[k] }; return o; }
// Unisce due partite senza perdere niente: vale sempre il progresso più alto.
function unisci(d) {
  if (!d || typeof d !== 'object') return; const pezziPrima = save.pezzi | 0, bit = { fughe: save.fughe | 0, band: save.band | 0, liuto: save.liuto | 0 }; for (const k of NUMERI) save[k] = Math.max(save[k] || 0, numero(d[k]));
  if (d.pezzi) save.pezzi = (pezziPrima | numero(d.pezzi)) & 7; save.fughe = (bit.fughe | numero(d.fughe)) & 31; save.band = (bit.band | numero(d.band)) & 7; save.liuto = (bit.liuto | numero(d.liuto)) & 15; for (const k of GRUPPI) { const o = d[k]; if (!o || typeof o !== 'object') continue; save[k] = save[k] || {}; for (const q of Object.keys(o).slice(0, 200)) { if (!/^([\w-]{1,30}|.)$/u.test(q) || q.startsWith('__')) continue; const v = numero(Number(o[q])); save[k][q] = k === 'pages' || k === 'ob' ? (save[k][q] | v) & 7 : Math.max(Number(save[k][q]) || 0, v); } }
  if (d.wear && typeof d.wear === 'object') for (const w of ['dante', 'bea']) if (typeof d.wear[w] === 'string' && /^\w{1,20}$/.test(d.wear[w]) && !save.wear[w]) save.wear[w] = d.wear[w]; if (d.hero === 'bea' && !save.hero) save.hero = 'bea';
}
// Nel browser si parla col sito che ospita il gioco; nelle app con adonisgagliardi.com, e solo con quell'indirizzo.
async function rete(cosa, opz = {}) {
  if (APP && APP.chiedi) { const r = await APP.chiedi(cosa, opz.method || 'GET', opz.body || ''); if (!r || !r.s) throw new Error('rete'); return { status: r.s, ok: r.s === 200, json: async () => JSON.parse(r.t) }; }
  return fetch((APP ? SITO_API : '') + 'api/' + cosa, { cache: 'no-store', ...opz, ...(APP ? { credentials: 'omit' } : {}) });
}
async function posta(cosa, o, vivo) { const r = await rete(cosa, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Dante': '1' }, body: JSON.stringify(o), keepalive: !!vivo }); let d = {}; try { d = await r.json(); } catch (e) { /* risposta vuota */ } return { s: r.status, d }; }
function ricorda() { try { localStorage.setItem(CHIAVE, JSON.stringify({ c: nube.codice, t: nube.t })); } catch (e) { /* senza memoria */ } }
let attesa = 0, incorso = false, ancora = false;
export async function manda(vivo) {
  if (!nube.on) return; if (incorso) { ancora = true; return; } incorso = true; nube.stato = 'SALVO…'; clearTimeout(attesa);
  try {
    const t = Date.now(); let r = nube.codice ? await posta('salva', { codice: nube.codice, t, dati: estrai() }, vivo) : await posta('nuovo', { t, dati: estrai() }, vivo);
    if (r.s === 409) { unisci(r.d.dati); r = await posta('salva', { codice: nube.codice, t, forza: true, dati: estrai() }, vivo); }
    if (r.s === 404 && nube.codice) { nube.codice = ''; r = await posta('nuovo', { t, dati: estrai() }, vivo); }
    if (r.s === 200) { if (r.d.codice) nube.codice = r.d.codice; nube.t = r.d.t || t; nube.stato = 'SALVATO'; ricorda(); } else throw new Error(r.d.err || r.s);
  } catch (e) { nube.stato = 'SENZA RETE: RIPROVO'; attesa = setTimeout(() => manda(), 30000); }
  incorso = false; if (ancora) { ancora = false; attesa = setTimeout(() => manda(), 1500); }
}
function programma() { if (!nube.on || (!nube.codice && (APP || (!save.level && !save.florins)))) return; if (save.prima) return; if (document.hidden) { manda(true); return; } clearTimeout(attesa); attesa = setTimeout(() => manda(), 2500); }
export async function riprendi(c) {
  c = String(c).toUpperCase().replace(/[^A-Z0-9]/g, ''); try { const r = await posta('carica', { codice: c }); if (r.s !== 200) return r.s === 404 ? 'CODICE SCONOSCIUTO' : r.s === 429 ? 'TROPPI TENTATIVI: ASPETTA UN PO\'' : 'NON RIESCO ORA'; nube.codice = r.d.codice; nube.t = r.d.t; unisci(r.d.dati); ricorda(); storeSave(); return ''; } catch (e) { return 'SENZA RETE'; }
}
export async function avviaNube() {
  if (APP ? !APP.rete || !APP.rete() : !window.DCWNuvola || !/^https?:$/.test(location.protocol)) return;
  if (!APP) { try { const r = await rete('stato'), d = await r.json(); if (!d.ok) return; } catch (e) { return; } } novita();
  nube.on = true; ganci.salvato = programma; app.nube = () => new Salvataggio(); let v = null; try { v = JSON.parse(localStorage.getItem(CHIAVE) || 'null'); } catch (e) { /* niente */ }
  // Un link con #c=CODICE apre direttamente quella partita.
  const m = /^#c=([A-Za-z0-9-]{8,9})$/.exec(location.hash); if (m) history.replaceState(null, '', location.pathname); if (v && v.c) nube.codice = v.c;
  const c = m ? m[1] : nube.codice; if (c) { const e = await riprendi(c); if (!e && m) avvisi.push({ n: 'PARTITA RIPRESA', i: 'icone/clessidra', t: 0, sopra: 'BENTORNATO!' }); if (e && m) avvisi.push({ n: e, i: 'icone/clessidra', t: 0, sopra: 'CODICE' }); } else programma();
}

// ---------- versione nuova e pacchetti messi sul sito ----------
const piuNuova = (a, b) => { const x = String(a).split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
async function novita() {
  if (APP && !save.nonovita) try { const r = await rete('versione'), d = await r.json(); if (/^\d+\.\d+\.\d+$/.test(d.v) && piuNuova(d.v, VERSIONE)) { nube.nuova = d.v; avvisi.push({ sopra: 'VERSIONE NUOVA', n: d.v + ', SI SCARICA DAL MENU', i: 'icone/cartolina', t: 0 }); } } catch (e) { /* senza rete */ }
  if (!save.nonovita) try { const r = await rete('pacchetti'), d = await r.json(), L = []; for (const q of (d.pacchetti || []).slice(0, 20)) { if (!/^[a-z0-9-]{2,40}$/.test(q.id) || !Number.isFinite(q.sito)) continue; const v = archivio.pacchi.find(z => z.id === q.id); if (v && v.sito === q.sito) continue; const p = await rete('pacchetto/' + q.id + '.' + q.sito); if (p.ok) L.push({ ...await p.json(), sito: q.sito }); } if (L.length) { const n = await daSito(L); await prepara(); rifai(); if (n) avvisi.push({ sopra: 'CONTENUTO NUOVO', n: L[0].nome.toUpperCase().slice(0, 26), i: 'icone/mod', t: 0 }); } } catch (e) { /* senza rete */ }
}
export function scaricaNuova() { const l = SITO_API + 'presentazione.html#scarica'; if (APP && APP.apri) APP.apri(l); else open(l, '_blank', 'noopener'); }

// ---------- pagina del codice ----------
const bello = c => c ? c.slice(0, 4) + '-' + c.slice(4) : '';
export class Salvataggio {
  constructor() { this.t = 0; this.i = 0; this.scrive = null; this.msg = ''; this.p = 0; play('dolce'); }
  voci() { return nube.codice ? ['COPIA IL LINK', 'HO GIÀ UN CODICE', 'INDIETRO'] : ['CREA IL CODICE', 'HO GIÀ UN CODICE', 'INDIETRO']; }
  apri() {
    this.scrive = ''; this.p = 0; this.msg = ''; this.h = e => { if (e.key === 'Enter' || e.key === 'Escape' || e.key.startsWith('Arrow')) return; e.stopPropagation(); e.preventDefault(); if (e.key === 'Backspace') this.via(); else this.metti(e.key.toUpperCase()); }; addEventListener('keydown', this.h, true);
  }
  chiudi() { this.scrive = null; removeEventListener('keydown', this.h, true); }
  metti(c) { if (c.length === 1 && ALFABETO.includes(c) && this.scrive.length < 8) { this.scrive += c; sfx('bla2'); } }
  via() { this.scrive = this.scrive.slice(0, -1); sfx('menu'); }
  async conferma() { if (this.scrive.length < 8) { this.msg = 'SERVONO 8 LETTERE'; sfx('no'); return; } if (this.att) return; this.att = true; this.msg = 'CERCO…'; const e = await riprendi(this.scrive); this.att = false; if (e) { this.msg = e; sfx('no'); } else { this.chiudi(); this.msg = 'PARTITA RIPRESA!'; sfx('trofeo'); } }
  async copia() { const l = (APP ? SITO_API + 'game' : location.origin + location.pathname) + '#c=' + nube.codice; try { await navigator.clipboard.writeText(l); this.msg = 'LINK COPIATO'; sfx('ok'); } catch (e) { this.msg = 'COPIA NON PERMESSA: SEGNA IL CODICE'; sfx('no'); } }
  fuori() { sfx('menu'); go(() => new Title()); }
  tap(x, y) {
    if (this.scrive === null) { const k = Math.floor((y - 116) / 14); if (k >= 0 && k < 3 && x > 70 && x < 250) { this.i = k; return true; } return false; }
    const c = Math.floor((x - 48) / 28), r = Math.floor((y - 64) / 18); if (r >= 0 && r < 4 && c >= 0 && c < 8) { this.p = r * 8 + c; return true; } if (y > 138 && y < 158) { this.p = x < 122 ? 32 : x < 200 ? 33 : 34; return true; } return false;
  }
  step() {
    this.t++;
    if (this.scrive === null) { const n = 3; if (hit.down) { this.i = (this.i + 1) % n; sfx('menu'); } if (hit.up) { this.i = (this.i + n - 1) % n; sfx('menu'); } if (hit.b || hit.start) { this.fuori(); return; } if (hit.a) { sfx('ok'); if (this.i === 2) this.fuori(); else if (this.i === 1) this.apri(); else if (nube.codice) this.copia(); else { this.msg = ''; manda(); } } return; }
    const q = this.p; if (q < 32) { if (hit.right) this.p = (q & ~7) | ((q + 1) & 7); if (hit.left) this.p = (q & ~7) | ((q + 7) & 7); if (hit.down) this.p = q + 8 < 32 ? q + 8 : 32 + Math.min(2, (q & 7) / 3 | 0); if (hit.up) this.p = q >= 8 ? q - 8 : 32 + Math.min(2, (q & 7) / 3 | 0); } else { if (hit.right) this.p = 32 + (q - 31) % 3; if (hit.left) this.p = 32 + (q - 30) % 3; if (hit.up) this.p = 24 + (q - 32) * 3; if (hit.down) this.p = (q - 32) * 3; } if (this.p !== q) sfx('menu');
    if (hit.b) { if (this.scrive) this.via(); else this.chiudi(); } if (hit.start) this.conferma(); if (hit.a) { if (this.p < 32) this.metti(ALFABETO[this.p]); else if (this.p === 32) this.via(); else if (this.p === 33) this.conferma(); else { this.chiudi(); sfx('menu'); } }
  }
  draw() {
    rect(0, 0, W, H, 'n'); for (let i = 0; i < 60; i++) rect((i * 53 + (this.t >> 2)) % W, (i * 37) % H, 1, 1, 'u'); textC('SALVATAGGIO', 8, 'y');
    if (this.scrive === null) {
      panel(24, 22, W - 48, 86, 'y'); textC(nube.codice ? 'IL TUO CODICE' : 'NESSUN CODICE, PER ORA', 31, 'l'); if (nube.codice) { const s = bello(nube.codice); bigText(s, 160 - s.length * 8, 43, 'w'); } textC(nube.stato || (nube.codice ? 'SALVATO SUL SITO' : ''), 69, nube.stato.startsWith('SENZA') ? 'r' : 'g'); textC('CON IL CODICE RIPRENDI DA QUI SU', 84, 'c'); textC('UN ALTRO TELEFONO O COMPUTER.', 95, 'c');
      this.voci().forEach((s, i) => { text(s, 92, 120 + i * 14, i === this.i ? 'w' : 'l'); if (i === this.i) spr('cursore', 80, 120 + i * 14); }); if (this.msg) textC(this.msg, 166, 'y'); return;
    }
    textC('SCRIVI IL CODICE', 24, 'l'); for (let i = 0; i < 8; i++) { const x = 72 + i * 21 + (i > 3 ? 8 : 0); rect(x, 36, 18, 20, 'k'); rect(x + 1, 37, 16, 18, i === this.scrive.length ? 'u' : 'd'); if (this.scrive[i]) bigText(this.scrive[i], x + 1, 37, 'w'); else if (i === this.scrive.length && (this.t >> 4) & 1) rect(x + 4, 50, 10, 2, 'w'); } rect(155, 45, 6, 2, 'l');
    for (let i = 0; i < 32; i++) { const x = 48 + (i & 7) * 28, y = 64 + (i >> 3) * 18, s = i === this.p; rect(x, y, 26, 16, 'k'); rect(x + 1, y + 1, 24, 14, s ? 'y' : 'd'); text(ALFABETO[i], x + 9, y + 4, s ? 'k' : 'w'); }
    [['CANCELLA', 48, 74], ['CERCA', 126, 70], ['INDIETRO', 200, 72]].forEach(([s, x, w], i) => { const on = this.p === 32 + i; rect(x, 139, w, 17, 'k'); rect(x + 1, 140, w - 2, 15, on ? 'y' : 'G'); text(s, x + (w - s.length * 8 >> 1), 144, on ? 'k' : 'w'); }); if (this.msg) textC(this.msg, 165, 'y');
  }
}
