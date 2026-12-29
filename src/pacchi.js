// Officina degli asset: varianti, pacchetti (mod e DLC) e cronologia. Niente si cancella: ogni cosa sostituita resta e si può rimettere.
// Un pacchetto è solo dati (immagini, colori, testi, valori, livelli, brani): non contiene mai codice.
import { FRAMES, CASA } from './atlas.js';
import { base, setAtlas, save, storeSave, ganci, clamp } from './core.js';

const BASE = {}; for (const k in FRAMES) BASE[k] = FRAMES[k];
export const originali = BASE;

// ---------- valori che trucchi e pacchetti possono cambiare ----------
const DI_SERIE = { corsa: 1, salto: 1, gravita: 1, velocita: 1, nemici: 1, vite: 0, testa: 1, neve: 0, buio: 0 };
const LIMITI = { corsa: [.4, 3], salto: [.5, 2], gravita: [.2, 2], velocita: [.4, 2], nemici: [.3, 3], vite: [0, 6], testa: [1, 2.5], neve: [0, 1], buio: [0, 1] };
export const MODI = { ...DI_SERIE };

// ---------- varianti già dentro il gioco ----------
// cosa → nome mostrato, fotogrammi toccati e varianti di serie. Quelle caricate dal gestore si aggiungono da sole.
export const COSE = [
  { id: 'moneta', n: 'MONETA', di: 'ui', var: [['classico', 'QUELLA DI PRIMA'], ['plettro', 'PLETTRO D\'ORO'], ['cantuccio', 'CANTUCCIO'], ['aureolina', 'AUREOLINA'], ['gettone', 'GETTONE DA BAR'], ['vinile', 'DISCO']] },
  { id: 'colpod', n: 'ARMA DI DANTE', di: 'fx', orig: 'LETTERE', var: [['penne', 'PENNE D\'OCA'], ['libretti', 'LIBRETTI'], ['inchiostro', 'GOCCE D\'INCHIOSTRO']] },
  { id: 'aureola', n: 'ARMA DI BEATRICE', di: 'fx', orig: 'AUREOLA', var: [['vinile', 'DISCO IN VINILE'], ['piatto', 'PIATTO DA BATTERIA'], ['stella', 'STELLA']] },
  { id: 'titolo', n: 'SFONDO DEL TITOLO', orig: 'COI PROGRESSI', var: [['voragine', 'LA VORAGINE DI PRIMA'], ['selva', 'SELVA'], ['acheronte', 'ACHERONTE'], ['limbo', 'LIMBO'], ['lussuria', 'LUSSURIA'], ['gola', 'GOLA'], ['stelle', 'STELLE'], ['palco', 'PALCO DI BEATRICE']], scelta: true },
  { id: 'lume', n: 'LUCE DI VIRGILIO', orig: 'FUOCO', var: [['ghiaccio', 'GHIACCIO'], ['neon', 'NEON'], ['fantasma', 'FANTASMA']], scelta: true },
  ...[['dante', 'DANTE'], ['bea', 'BEATRICE'], ['virgilio', 'VIRGILIO']].map(([id, n]) => ({ id, n, di: id, orig: 'ORIGINALE', masc: true, var: [['pecora', 'PECORA'], ['gufo', 'GUFO'], ['tronco', 'TRONCO'], ['pinguino', 'PINGUINO'], ['diavolo', 'DIAVOLETTO'], ['rana', 'RANA'], ['turista', 'TURISTA'], ['budino', 'BUDINO']] })),
];
const MASCHERE = { pecora: 'comparse/pecora', gufo: 'comparse/gufo', tronco: 'nemici/tronco', pinguino: 'nemici/pinguino', diavolo: 'nemici/scagnozzo', rana: 'nemici/rana', turista: 'nemici/turista', budino: 'nemici/budino' };
export const gruppo = k => k.replace(/\d+$/, '');
const cosaDi = id => COSE.find(c => c.id === id);
// Quanti fotogrammi numerati ha una cosa in questo momento (0, 1, 2…).
export function quanti(b) { let n = 0; while (FRAMES[b + n]) n++; return n; }
export const varia = id => save.varia[id] || '';

// ---------- archivio sul dispositivo: immagini e pacchetti caricati ----------
let db = null; const mem = { pacchi: {}, varianti: {} };
export const archivio = { pacchi: [], varianti: [] };
function apriDb() { return new Promise(r => { try { const q = indexedDB.open('dcw-officina', 1); q.onupgradeneeded = () => { q.result.createObjectStore('pacchi'); q.result.createObjectStore('varianti'); }; q.onsuccess = () => r(q.result); q.onerror = q.onblocked = () => r(null); } catch (e) { r(null); } }); }
const chiedi = (nome, modo, fa) => new Promise(r => { if (!db) { r(null); return; } try { const t = db.transaction(nome, modo), q = fa(t.objectStore(nome)); t.oncomplete = () => r(q.result === undefined ? true : q.result); t.onerror = t.onabort = () => r(null); } catch (e) { r(null); } });
export async function leggiArchivio() {
  db = db || await apriDb(); for (const k of ['pacchi', 'varianti']) { const v = await chiedi(k, 'readonly', s => s.getAll()); archivio[k] = (v && v !== true ? v : Object.values(mem[k])).filter(Boolean); }
  archivio.pacchi = archivio.pacchi.map(p => controlla(p).p).filter(Boolean).sort((a, b) => (a.t || 0) - (b.t || 0));
  archivio.varianti = archivio.varianti.filter(v => v && typeof v.cosa === 'string' && v.img).sort((a, b) => (a.t || 0) - (b.t || 0));
}
async function riponi(k, id, v) { mem[k][id] = v; await chiedi(k, 'readwrite', s => s.put(v, id)); }

// ---------- controllo dei pacchetti: solo dati, misure e formati ammessi ----------
export const EFFETTI_OK = ['bn', 'seppia', 'tascabile', 'notte', 'viola', 'negativo', 'mosaico', 'specchio', 'capovolto'];
const PNG = /^data:image\/png;base64,[A-Za-z0-9+/=]+$/, NOME = /^[\w/-]{1,60}$/, COLORE = /^#[0-9a-f]{6}$/i, MAPPA = /^[^\n\r<>\s]{20,400}$/;
const testo = (v, n) => typeof v === 'string' ? v.replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, n) : '';
export function controlla(o) {
  const no = e => ({ e }); if (!o || typeof o !== 'object' || o.formato !== 'dcw-pacchetto') return no('NON È UN PACCHETTO DEL GIOCO');
  if (!(o.v >= 1 && o.v < 2)) return no('PACCHETTO DI UNA VERSIONE PIÙ NUOVA'); const id = testo(o.id, 40).toLowerCase().replace(/[^a-z0-9-]/g, '-'); if (id.length < 2) return no('MANCA IL CODICE DEL PACCHETTO');
  const p = { formato: 'dcw-pacchetto', v: 1, id, nome: testo(o.nome, 34) || id, autore: testo(o.autore, 34), dice: testo(o.dice, 160), tipo: ['mod', 'dlc'].includes(o.tipo) ? o.tipo : 'mod', t: Number.isFinite(o.t) ? o.t : Date.now(), img: {}, ancore: {}, colori: [], voci: {}, svenimenti: [], valori: {}, varia: {}, livelli: [], brani: {}, serie: !!o.serie };
  let peso = 0; for (const k of Object.keys(o.img || {}).slice(0, 900)) { const u = o.img[k]; if (!NOME.test(k) || typeof u !== 'string' || !PNG.test(u)) return no('IMMAGINE NON VALIDA: ' + testo(k, 14)); peso += u.length; if (peso > 24e6) return no('PACCHETTO TROPPO PESANTE'); p.img[k] = u; }
  for (const k in o.ancore || {}) if (p.img[k] && Number.isFinite(o.ancore[k])) p.ancore[k] = clamp(o.ancore[k] | 0, 0, 512);
  for (const c of (Array.isArray(o.colori) ? o.colori : []).slice(0, 200)) if (Array.isArray(c) && NOME.test(c[0]) && COLORE.test(c[1]) && COLORE.test(c[2])) p.colori.push([c[0], c[1].toLowerCase(), c[2].toLowerCase()]);
  for (const k in LIMITI) if (o.valori && Number.isFinite(o.valori[k])) p.valori[k] = clamp(o.valori[k], ...LIMITI[k]);
  for (const w of ['dante', 'bea', 'virgilio']) if (o.voci && o.voci[w]) for (const k of Object.keys(o.voci[w]).slice(0, 60)) if (/^\w{2,20}$/.test(k) && Array.isArray(o.voci[w][k])) { (p.voci[w] = p.voci[w] || {})[k] = o.voci[w][k].slice(0, 20).filter(Array.isArray).map(q => [clamp(q[0] | 0, 0, 7), testo(q[1], 90).toUpperCase()]).filter(q => q[1]); }
  p.svenimenti = (Array.isArray(o.svenimenti) ? o.svenimenti : []).slice(0, 40).map(s => testo(s, 90).toUpperCase()).filter(Boolean);
  for (const k in o.varia || {}) if (cosaDi(k) && /^[\w-]{1,30}$/.test(o.varia[k])) p.varia[k] = o.varia[k];
  for (const k of Object.keys(o.brani || {}).slice(0, 12)) { const b = o.brani[k]; if (!/^\w{2,20}$/.test(k) || !b) continue; const q = { t: clamp(b.t | 0, 3, 14), d1: [.125, .25, .5].includes(b.d1) ? b.d1 : .25, d2: [.125, .25, .5].includes(b.d2) ? b.d2 : .125 }; let ok = true; for (const c of ['p1', 'p2', 'tr']) { const s = testo(b[c], 4000); if (!/^(([A-G][#b]?[1-7]|\.)(\/\d{1,2})?[ |]*)+$/.test(s)) ok = false; q[c] = s; } q.no = testo(b.no, 2000); if (!/^[khs.]+$/.test(q.no)) ok = false; if (ok) p.brani[k] = q; }
  for (const l of (Array.isArray(o.livelli) ? o.livelli : []).slice(0, 12)) { const q = livello(l); if (q.e) return no('LIVELLO: ' + q.e); p.livelli.push(q.l); }
  if (EFFETTI_OK.includes(o.effetto)) p.effetto = o.effetto;
  return { p };
}
const TERRE = ['paradiso', 'selva', 'acheronte', 'limbo', 'lussuria', 'gola', 'avarizia', 'dite', 'malebolge', 'cocito'];
function livello(l) {
  // Va bene sia il formato scritto a mano sia quello già controllato, che si rilegge dall'archivio.
  if (!l || typeof l !== 'object') return { e: 'VUOTO' }; l = { id: l.id, nome: l.nome || l.name, sotto: l.sotto || l.sub, eroe: l.eroe || l.hero, terra: l.terra || l.biome, brano: l.brano || l.music, cartelli: Array.isArray(l.cartelli) ? l.cartelli : Array.isArray(l.signs) ? l.signs : [], mappa: l.mappa || l.map, solo: l.solo };
  const m = Array.isArray(l.mappa) ? l.mappa : null; if (!m || m.length !== 12) return { e: 'SERVONO 12 RIGHE' }; const w = String(m[0]).length; if (w < 20 || w > 400 || m.some(r => typeof r !== 'string' || r.length !== w || !MAPPA.test(r))) return { e: 'RIGHE DIVERSE O TROPPO LUNGHE' };
  const s = m.join(''); if (s.split('S').length !== 2) return { e: 'SERVE UNA SOLA PARTENZA (S)' }; if (!s.includes('E')) return { e: 'MANCA L\'USCITA (E)' };
  const b = TERRE.includes(l.terra) ? l.terra : 'selva';
  return { l: { id: testo(l.id, 24).toLowerCase().replace(/[^a-z0-9]/g, '') || 'extra', name: testo(l.nome, 24).toUpperCase() || 'EXTRA', sub: testo(l.sotto, 30).toUpperCase() || 'PACCHETTO', hero: l.eroe === 'bea' ? 'bea' : 'dante', biome: b, bg: 'sfondi/' + (b === 'cocito' ? 'ghiaccio' : b), music: testo(l.brano, 20) || b, plat: b === 'paradiso' ? 'nuvola' : b === 'selva' ? 'pass_legno' : 'pass_pietra', spike: b === 'selva' ? 'spine0' : 'spine1', map: m, signs: l.cartelli.slice(0, 12).map(z => testo(z, 120).toUpperCase()), guide: [], guidaSpr: 'nemici/filosofo', guidaChi: 'GUIDA', extra: true, solo: !!l.solo } };
}

// ---------- pacchetti: carica, accendi, spegni ----------
export const DI_CASA = CASA.map(o => controlla({ ...o, serie: true }).p).filter(Boolean); // pacchetti che arrivano già col gioco: i file in dlc/
export const tuttiPacchi = () => [...DI_CASA, ...archivio.pacchi.filter(p => !DI_CASA.some(q => q.id === p.id))];
export const acceso = id => !!save.pacchi[id];
export const attivi = () => tuttiPacchi().filter(p => acceso(p.id));
export async function installa(dati) {
  let o = dati; if (typeof dati === 'string') { if (dati.length > 30e6) return { e: 'FILE TROPPO GRANDE' }; try { o = JSON.parse(dati); } catch (e) { return { e: 'FILE ILLEGGIBILE' }; } }
  const r = controlla(o); if (r.e) return r; if (DI_CASA.some(q => q.id === r.p.id)) return { e: 'QUESTO È GIÀ NEL GIOCO' }; r.p.t = Date.now(); r.p.serie = false;
  // La versione di prima dello stesso pacchetto non si perde: resta in archivio con la data nel codice.
  const v = archivio.pacchi.find(q => q.id === r.p.id); if (v) { const id2 = (v.id + '-prima-' + new Date(v.t).toISOString().slice(5, 16).replace(/[^0-9]/g, '')).slice(0, 40); await riponi('pacchi', id2, { ...v, id: id2, nome: (v.nome + ' (PRIMA)').slice(0, 34) }); }
  await riponi('pacchi', r.p.id, r.p); await leggiArchivio(); return r;
}
export async function salvaVariante(v) { v.t = v.t || Date.now(); await riponi('varianti', v.cosa + '|' + v.id, v); await leggiArchivio(); }
// Pacchetti messi sul sito per tutti da chi lo gestisce: si accendono da soli, ma solo la prima volta.
export async function daSito(L) { let n = 0; for (const o of L) { const r = controlla(o); if (!r.p) continue; const v = archivio.pacchi.find(q => q.id === r.p.id); if (v && v.sito === o.sito) continue; r.p.sito = o.sito; r.p.t = Date.now(); await riponi('pacchi', r.p.id, r.p); if (!(r.p.id in save.pacchi)) { save.pacchi[r.p.id] = 1; n++; } } if (n) storeSave(); await leggiArchivio(); return n; }

// ---------- elenco delle varianti di una cosa: originale, di serie, caricate ----------
export function varianti(cosa) { const c = cosaDi(cosa); return [['', (c && c.orig) || 'ORIGINALE'], ...((c && c.var) || []), ...archivio.varianti.filter(v => v.cosa === cosa).map(v => ['mia-' + v.id, v.nome])]; }
export function nomeCosa(id) { if (id[0] === '#') { const p = tuttiPacchi().find(q => q.id === id.slice(1)); return p ? p.nome.toUpperCase() : id.slice(1).toUpperCase(); } const c = cosaDi(id); return c ? c.n : id.split('/').pop().toUpperCase().replace(/[^A-Z0-9 ]/g, ' '); }
// Tutto ciò che ha almeno una scelta, più le cose cambiate dal gestore.
export function cose() { const L = COSE.map(c => c.id); for (const v of archivio.varianti) if (!L.includes(v.cosa)) L.push(v.cosa); return L; }

// ---------- cronologia: ogni cambio si può annullare, uno alla volta o tutti ----------
const poni = (s, v) => { if (s[0] === '#') { if (v) save.pacchi[s.slice(1)] = 1; else save.pacchi[s.slice(1)] = 0; } else if (v) save.varia[s] = v; else delete save.varia[s]; };
const ora = s => s[0] === '#' ? (acceso(s.slice(1)) ? '1' : '') : varia(s);
export function scegli(s, v, muto) { const da = ora(s); if (da === v) return false; poni(s, v); save.storia.push({ t: Date.now(), s, da, a: v }); if (save.storia.length > 300) save.storia.shift(); save.poi = []; storeSave(); if (!muto) rifai(); return true; }
export function indietro() { const q = save.storia.pop(); if (!q) return null; poni(q.s, q.da); save.poi.push(q); storeSave(); rifai(); return q; }
export function avanti() { const q = save.poi.pop(); if (!q) return null; poni(q.s, q.a); save.storia.push(q); storeSave(); rifai(); return q; }
export function originale() { let n = 0; for (const s of Object.keys(save.varia)) if (scegli(s, '', true)) n++; for (const p of tuttiPacchi()) if (acceso(p.id) && scegli('#' + p.id, '', true)) n++; rifai(); return n; }
export const rifai = () => { if (ganci.aspetto) ganci.aspetto(); };

// ---------- composizione del foglio: base + pacchetti + varianti ----------
const viste = {}; // immagini già decodificate
const carica = u => viste[u] ? Promise.resolve(viste[u]) : new Promise(r => { const i = new Image(); i.onload = () => r(viste[u] = i.width <= 1024 && i.height <= 1024 ? i : null); i.onerror = () => r(null); i.src = u; });
export async function prepara() { const U = new Set(); for (const p of tuttiPacchi()) for (const k in p.img) U.add(p.img[k]); for (const v of archivio.varianti) for (const k in v.img) U.add(v.img[k]); await Promise.all([...U].map(carica)); }
export function componi() {
  const extra = {}; for (const k in FRAMES) delete FRAMES[k]; for (const k in BASE) FRAMES[k] = BASE[k];
  const via = b => { for (let i = 0; FRAMES[b + i]; i++) delete FRAMES[b + i]; }, copia = (k, da, flip) => { const f = BASE[da]; if (f) extra[k] = { src: base, x: f[0], y: f[1], w: f[2], h: f[3], flip, ax: f[4] === undefined ? undefined : flip ? f[2] - 1 - f[4] : f[4] }; };
  const daImg = (img, anc) => { const visti = {}; for (const k in img) { const i = viste[img[k]]; if (!i) continue; const b = gruppo(k); if (k !== b && !visti[b]) { visti[b] = 1; if (img[b + 0]) { for (let j = 0; extra[b + j]; j++) delete extra[b + j]; via(b); } } const o = BASE[k]; extra[k] = { src: i, x: 0, y: 0, w: i.width, h: i.height, ax: anc && anc[k] !== undefined ? anc[k] : o && o[4] !== undefined ? Math.round(o[4] / o[2] * i.width) : undefined }; } };
  const scelta = (cosa, v) => {
    if (!v) return; if (v.startsWith('mia-')) { const q = archivio.varianti.find(z => z.cosa === cosa && 'mia-' + z.id === v); if (q) daImg(q.img, q.ancore); return; }
    const c = cosaDi(cosa); if (!c || c.scelta) return;
    if (c.masc) { const m = MASCHERE[v]; if (!m) return; for (const k in BASE) if (k.startsWith(cosa + '/')) { const n = /(\d)$/.exec(k); copia(k, m + (n ? n[1] & 1 : /salto|vola|lancia|vittoria/.test(k) ? 1 : 0), true); } return; }
    const pre = `var/${cosa}/${v}/`; if (!BASE[pre + 0]) return; for (let j = 0; extra[cosa + j]; j++) delete extra[cosa + j]; via(cosa); for (let i = 0; BASE[pre + i]; i++) copia(cosa + i, pre + i);
    if (cosa === 'moneta') copia('icone/fiorino', pre + 0);
  };
  const P = attivi(); for (const p of P) { daImg(p.img, p.ancore); for (const k in p.varia) if (!varia(k)) scelta(k, p.varia[k]); } for (const s in save.varia) scelta(s, save.varia[s]);
  // Le aggiunte vanno in fondo al foglio, a scaffali.
  const W = base.width, L = Object.keys(extra).sort((a, b) => extra[b].h - extra[a].h); let x = 0, y = base.height + 1, h = 0; for (const k of L) { const e = extra[k]; if (x + e.w > W) { x = 0; y += h + 1; h = 0; } e.X = x; e.Y = y; x += e.w + 1; h = Math.max(h, e.h); }
  const c = document.createElement('canvas'); c.width = W; c.height = L.length ? y + h : base.height; const q = c.getContext('2d', { willReadFrequently: true }); q.imageSmoothingEnabled = false; q.drawImage(base, 0, 0);
  for (const k of L) { const e = extra[k]; q.save(); q.translate(e.X + (e.flip ? e.w : 0), e.Y); if (e.flip) q.scale(-1, 1); q.drawImage(e.src, e.x, e.y, e.w, e.h, 0, 0, e.w, e.h); q.restore(); FRAMES[k] = e.ax === undefined ? [e.X, e.Y, e.w, e.h] : [e.X, e.Y, e.w, e.h, e.ax]; }
  for (const p of P) { const per = {}; for (const [k, a, b] of p.colori) (per[k] = per[k] || []).push([a, b]); for (const k in per) ricolora(q, k, per[k]); }
  modi(); return [c, q];
}
// Valori del gioco: di serie, poi quelli dei pacchetti accesi, poi i trucchi.
export function modi() {
  Object.assign(MODI, DI_SERIE); MODI.effetto = ''; for (const p of attivi()) if (p.effetto) MODI.effetto = p.effetto; for (const p of attivi()) for (const k in p.valori) MODI[k] = k === 'vite' || k === 'neve' || k === 'buio' ? Math.max(MODI[k], p.valori[k]) : clamp(MODI[k] * p.valori[k], ...LIMITI[k]);
  const T = save.trucchi; for (const k in LIMITI) if (T[k] !== undefined) MODI[k] = clamp(MODI[k] * T[k] || T[k], ...LIMITI[k]);
}
// Cambia dei colori nei fotogrammi che iniziano con un certo nome ('*' = tutti).
export function ricolora(q, pre, coppie) {
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), M = new Map(coppie.map(([a, b]) => { const c = hex(a); return [c[0] << 16 | c[1] << 8 | c[2], hex(b)]; }));
  for (const k in FRAMES) { if (pre !== '*' && !k.startsWith(pre)) continue; const f = FRAMES[k], d = q.getImageData(f[0], f[1], f[2], f[3]), a = d.data; let v = false; for (let i = 0; i < a.length; i += 4) if (a[i + 3]) { const b = M.get(a[i] << 16 | a[i + 1] << 8 | a[i + 2]); if (b) { [a[i], a[i + 1], a[i + 2]] = b; v = true; } } if (v) q.putImageData(d, f[0], f[1]); }
}
export function monta(c) { setAtlas(c); }
