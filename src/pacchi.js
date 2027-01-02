// Officina degli asset: varianti, pacchetti (mod e DLC) e cronologia. Niente si cancella: ogni cosa sostituita resta e si può rimettere.
// Un pacchetto è solo dati (immagini, colori, testi, valori, livelli, brani): non contiene mai codice.
import { inglese, menuInglese } from './lingua.js';
import { FRAMES, CASA, TESTE } from './atlas.js';
import { TESTE24, CAPPELLI24, VISI24, VESTI24, PELLI24, CAPELLI24, SCARPE24, indossa, suMisura } from './eroe.js';
import { prontaS, base, setAtlas, save, storeSave, ganci, clamp, SUP, mettiVestiS, scambiaV, svuota } from './core.js';

const BASE = {}; for (const k in FRAMES) BASE[k] = FRAMES[k];
export const originali = BASE;
// Il naso di Virgilio: nuovo, nasone (solo 2.5D) o quello di prima. Dopo si rifà l'aspetto (rifai).
let nuovoV = null;
export function naso9() {
  scambiaV(save.nasov === 'prima', BASE); if (!SUP) return; if (!nuovoV) { nuovoV = {}; for (const k in SUP.f) if (k.startsWith('vprima/')) nuovoV[k.slice(7)] = SUP.f['virgilio/' + k.slice(7)]; }
  const pre = save.nasov === 'prima' ? 'vprima/' : save.nasov === 'nasone' ? 'vnasone/' : ''; for (const k in nuovoV) SUP.f['virgilio/' + k] = pre && SUP.f[pre + k] || nuovoV[k]; for (const f of svuota) f();
}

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
  { id: 'titolo', n: 'SFONDO DEL TITOLO', orig: 'LA GRANDE DISCESA', var: [['regni', 'I TRE REGNI'], ['cammino', 'COI PROGRESSI, COME PRIMA'], ['voragine', 'LA VORAGINE DI PRIMA'], ['selva', 'SELVA'], ['acheronte', 'ACHERONTE'], ['limbo', 'LIMBO'], ['lussuria', 'LUSSURIA'], ['gola', 'GOLA'], ['stelle', 'STELLE'], ['palco', 'PALCO DI BEATRICE']], scelta: true },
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

// ---------- abiti: testa, cappello, viso e colori sopra al corpo di un eroe ----------
const EROI3 = ['dante', 'bea', 'virgilio'];
// Dalla 0.1.24 il personaggio si monta coi pezzi di eroe.js. Queste misure servono solo se il pacchetto dei pezzi manca (pagina aperta da sola): allora si fa come prima.
const CAPPELLI = [['cowboy', 4], ['cilindro', 3], ['corona', 2], ['mago', 4], ['pirata', 5], ['elica', 4], ['cuffie', 9], ['astronauta', 17], ['cuoco', 3], ['cresta', 4], ['fiocco', 4, -4]].map(q => [q[0], '', q[1], q[2]]);
const VISI = [['sole', 1, 9], ['visore', 3, 9], ['baffi', 4, 4], ['barba', 2, 4], ['benda', 1, 10], ['monocolo', 4, 10], ['naso', 6, 7], ['bandana', 1, 2], ['maschera', 3, 9]].map(q => [q[0], '', q[1], q[2]]);
const VESTI = VESTI24, PELLI = PELLI24, CAPELLI = CAPELLI24;
const tra = (L, v) => L.some(q => q[0] === v) ? v : '', num2 = (L, v) => clamp(v | 0, 0, L.length - 1);
export function pulisciAbito(a) { return { testa: a.testa === 'foto' ? 'foto' : tra(TESTE24, a.testa || ''), cappello: tra(CAPPELLI24, a.cappello || ''), viso: tra(VISI24, a.viso || ''), veste: num2(VESTI, a.veste), scarpe: num2(SCARPE24, a.scarpe), pelle: num2(PELLI, a.pelle), capelli: num2(CAPELLI, a.capelli), olo: a.olo ? 1 : 0 }; }
// L'abito di adesso: prima i pacchetti accesi, poi il personaggio creato da chi gioca.
export function abito(w) { let a = null; const somma = b => { a = a || {}; for (const k in b) if (b[k]) a[k] = b[k]; }; for (const p of attivi()) if (p.abiti[w]) somma(p.abiti[w]); const e = save.eroe; if (e && e.on && e.corpo === w) somma(pulisciAbito(e)); return a; }
const esa = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), chiaveC = c => c[0] << 16 | c[1] << 8 | c[2];
const VESTE_DI = { dante: ['#d82800', '#881400'], bea: ['#3c3c50', ''], virgilio: ['#fcfcfc', '#a0a0a8'] };

// ---------- controllo dei pacchetti: solo dati, misure e formati ammessi ----------
export const EFFETTI_OK = ['bn', 'seppia', 'tascabile', 'notte', 'viola', 'negativo', 'mosaico', 'specchio', 'capovolto', 'fumetto', 'tramonto', 'neon'];
const TERRE = ['paradiso', 'selva', 'acheronte', 'limbo', 'lussuria', 'gola', 'avarizia', 'dite', 'malebolge', 'cocito'];
const PNG = /^data:image\/png;base64,[A-Za-z0-9+/=]+$/, NOME = /^[\w/-]{1,60}$/, COLORE = /^#[0-9a-f]{6}$/i, MAPPA = /^[^\n\r<>\s]{20,400}$/;
const testo = (v, n) => typeof v === 'string' ? v.replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, n) : '';
export function controlla(o) {
  const no = e => ({ e }); if (!o || typeof o !== 'object' || o.formato !== 'dcw-pacchetto') return no('NON È UN PACCHETTO DEL GIOCO');
  if (!(o.v >= 1 && o.v < 2)) return no('PACCHETTO DI UNA VERSIONE PIÙ NUOVA'); const id = testo(o.id, 40).toLowerCase().replace(/[^a-z0-9-]/g, '-'); if (id.length < 2) return no('MANCA IL CODICE DEL PACCHETTO');
  const p = { formato: 'dcw-pacchetto', v: 1, id, nome: testo(o.nome, 34) || id, autore: testo(o.autore, 34), dice: testo(o.dice, 160), tipo: ['mod', 'dlc'].includes(o.tipo) ? o.tipo : 'mod', t: Number.isFinite(o.t) ? o.t : Date.now(), img: {}, ancore: {}, colori: [], voci: {}, svenimenti: [], valori: {}, varia: {}, livelli: [], brani: {}, abiti: {}, ospiti: [], vociDi: {}, cibo: {}, cartelliDi: {}, suoni: {}, serie: !!o.serie };
  let peso = 0; for (const k of Object.keys(o.img || {}).slice(0, 900)) { const u = o.img[k]; if (!NOME.test(k) || typeof u !== 'string' || !PNG.test(u)) return no('IMMAGINE NON VALIDA: ' + testo(k, 14)); peso += u.length; if (peso > 24e6) return no('PACCHETTO TROPPO PESANTE'); p.img[k] = u; }
  for (const k in o.ancore || {}) if (p.img[k] && Number.isFinite(o.ancore[k])) p.ancore[k] = clamp(o.ancore[k] | 0, 0, 512);
  for (const c of (Array.isArray(o.colori) ? o.colori : []).slice(0, 200)) if (Array.isArray(c) && NOME.test(c[0]) && COLORE.test(c[1]) && COLORE.test(c[2])) p.colori.push([c[0], c[1].toLowerCase(), c[2].toLowerCase()]);
  for (const k in LIMITI) if (o.valori && Number.isFinite(o.valori[k])) p.valori[k] = clamp(o.valori[k], ...LIMITI[k]);
  for (const w of ['dante', 'bea', 'virgilio']) if (o.voci && o.voci[w]) for (const k of Object.keys(o.voci[w]).slice(0, 60)) if (/^\w{2,20}$/.test(k) && Array.isArray(o.voci[w][k])) { (p.voci[w] = p.voci[w] || {})[k] = o.voci[w][k].slice(0, 20).filter(Array.isArray).map(q => [clamp(q[0] | 0, 0, 7), testo(q[1], 90).toUpperCase()]).filter(q => q[1]); }
  for (const w of EROI3) if (o.abiti && o.abiti[w]) p.abiti[w] = pulisciAbito(o.abiti[w]);
  // Personaggi ospiti: parlano nei livelli del pacchetto (lettere Ａ, Ｂ, Ｃ…) e, se c'è «dove», anche nei cerchi della storia.
  for (const q of (Array.isArray(o.ospiti) ? o.ospiti : []).slice(0, 12)) if (q && NOME.test(q.f) && Array.isArray(q.dice)) p.ospiti.push({ f: q.f, chi: testo(q.chi, 24).toUpperCase() || 'OSPITE', dice: q.dice.slice(0, 5).map(s => Array.isArray(s) ? [['dante', 'virgilio', 'bea'].includes(s[0]) ? s[0] : 'dante', testo(s[1], 120).toUpperCase()] : testo(s, 120).toUpperCase()).filter(Boolean), dopo: testo(q.dopo, 120).toUpperCase(), dono: testo(q.dono, 8).replace(/[^$o+LN]/g, ''), prezzo: clamp(q.prezzo | 0, 0, 50), dove: (Array.isArray(q.dove) ? q.dove : []).filter(z => TERRE.includes(z)).slice(0, 10) });
  for (const l of TERRE) { if (o.vociDi && o.vociDi[l]) for (const w of EROI3) if (o.vociDi[l][w]) for (const k of Object.keys(o.vociDi[l][w]).slice(0, 40)) if (/^\w{2,20}$/.test(k) && Array.isArray(o.vociDi[l][w][k])) { const r = p.vociDi[l] = p.vociDi[l] || {}; (r[w] = r[w] || {})[k] = o.vociDi[l][w][k].slice(0, 10).filter(Array.isArray).map(q => [clamp(q[0] | 0, 0, 7), testo(q[1], 90).toUpperCase()]).filter(q => q[1]); } if (o.cibo && o.cibo[l]) p.cibo[l] = testo(o.cibo[l], 24).toUpperCase(); if (o.cartelliDi && Array.isArray(o.cartelliDi[l])) p.cartelliDi[l] = o.cartelliDi[l].slice(0, 6).map(z => testo(z, 120).toUpperCase()); }
  for (const k of Object.keys(o.suoni || {}).slice(0, 16)) if (/^[a-z]{2,12}\d?$/.test(k) && typeof o.suoni[k] === 'string' && o.suoni[k].length < 24000 && /^[A-Za-z0-9+/=]+$/.test(o.suoni[k])) p.suoni[k] = o.suoni[k];
  p.svenimenti = (Array.isArray(o.svenimenti) ? o.svenimenti : []).slice(0, 40).map(s => testo(s, 90).toUpperCase()).filter(Boolean);
  for (const k in o.varia || {}) if (cosaDi(k) && /^[\w-]{1,30}$/.test(o.varia[k])) p.varia[k] = o.varia[k];
  for (const k of Object.keys(o.brani || {}).slice(0, 12)) { const b = o.brani[k]; if (!/^\w{2,20}$/.test(k) || !b) continue; const q = { t: clamp(b.t | 0, 3, 14), d1: [.125, .25, .5].includes(b.d1) ? b.d1 : .25, d2: [.125, .25, .5].includes(b.d2) ? b.d2 : .125 }; let ok = true; for (const c of ['p1', 'p2', 'tr']) { const s = testo(b[c], 4000); if (!/^(([A-G][#b]?[1-7]|\.)(\/\d{1,2})?[ |]*)+$/.test(s)) ok = false; q[c] = s; } q.no = testo(b.no, 2000); if (!/^[khs.]+$/.test(q.no)) ok = false; if (ok) p.brani[k] = q; }
  for (const l of (Array.isArray(o.livelli) ? o.livelli : []).slice(0, 12)) { const q = livello(l, p); if (q.e) return no('LIVELLO: ' + q.e); q.l.ospiti = p.ospiti; p.livelli.push(q.l); }
  if (EFFETTI_OK.includes(o.effetto)) p.effetto = o.effetto;
  // Un pacchetto può portarsi l'inglese: «en» è un elenco «testo italiano: testo inglese».
  if (o.en && typeof o.en === 'object') { p.en = {}; for (const k of Object.keys(o.en).slice(0, 900)) { const v = testo(o.en[k], 160); if (v) p.en[testo(k, 160)] = v; } }
  return { p };
}
// Il pacchetto come si legge nella lingua scelta. Quello in archivio resta com'è: si traduce solo una copia.
const tradotti = new WeakMap();
function inLingua(p) {
  if (!p.en || !inglese() && !menuInglese()) return p; let q = tradotti.get(p); if (q) return q; const M = {}; for (const k in p.en) M[k.toUpperCase()] = p.en[k];
  const T = s => M[s.toUpperCase()] || s, giro = (o, k) => typeof o === 'string' ? T(o) : Array.isArray(o) ? k === 'map' ? o : o.map(z => giro(z)) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([a, b]) => [a, giro(b, a)])) : o;
  q = { ...p }; if (menuInglese()) { q.nome = T(p.nome); q.dice = T(p.dice); } if (inglese()) { for (const k of ['voci', 'svenimenti', 'vociDi', 'cibo', 'cartelliDi', 'ospiti']) q[k] = giro(p[k]); q.livelli = p.livelli.map(l => ({ ...l, name: T(l.name), sub: T(l.sub), signs: l.signs.map(T), ospiti: q.ospiti })); } tradotti.set(p, q); return q;
}
function livello(l, p) {
  // Va bene sia il formato scritto a mano sia quello già controllato, che si rilegge dall'archivio.
  if (!l || typeof l !== 'object') return { e: 'VUOTO' }; l = { id: l.id, nome: l.nome || l.name, sotto: l.sotto || l.sub, eroe: l.eroe || l.hero, terra: l.terra || l.biome, brano: l.brano || l.music, cartelli: Array.isArray(l.cartelli) ? l.cartelli : Array.isArray(l.signs) ? l.signs : [], mappa: l.mappa || l.map, solo: l.solo, sfondo: l.sfondo || (/^sfondi\//.test(l.bg || '') ? l.bg.slice(7) : ''), mobile: l.mobile, pista: l.pista || (l.plat || '').replace('pass_', '') };
  const c_e = n => !!BASE[n] || !!(p.img && p.img[n]);
  const m = Array.isArray(l.mappa) ? l.mappa : null; if (!m || m.length !== 12) return { e: 'SERVONO 12 RIGHE' }; const w = String(m[0]).length; if (w < 20 || w > 400 || m.some(r => typeof r !== 'string' || r.length !== w || !MAPPA.test(r))) return { e: 'RIGHE DIVERSE O TROPPO LUNGHE' };
  const s = m.join(''); if (s.split('S').length !== 2) return { e: 'SERVE UNA SOLA PARTENZA (S)' }; if (!s.includes('E')) return { e: 'MANCA L\'USCITA (E)' };
  const b = TERRE.includes(l.terra) ? l.terra : 'selva';
  return { l: { id: testo(l.id, 24).toLowerCase().replace(/[^a-z0-9]/g, '') || 'extra', name: testo(l.nome, 24).toUpperCase() || 'EXTRA', sub: testo(l.sotto, 30).toUpperCase() || 'PACCHETTO', hero: l.eroe === 'bea' ? 'bea' : 'dante', biome: b, bg: 'sfondi/' + (/^[\w-]{2,30}$/.test(l.sfondo) && c_e('sfondi/' + l.sfondo) ? l.sfondo : b === 'cocito' ? 'ghiaccio' : b), ...(typeof l.mobile === 'string' && NOME.test(l.mobile) && c_e(l.mobile + '0') ? { mobile: l.mobile } : {}), music: testo(l.brano, 20) || b, plat: /^\w{2,14}$/.test(l.pista) && BASE['pass_' + l.pista] ? 'pass_' + l.pista : b === 'paradiso' ? 'nuvola' : b === 'selva' ? 'pass_legno' : 'pass_pietra', spike: b === 'selva' ? 'spine0' : 'spine1', map: m, signs: l.cartelli.slice(0, 12).map(z => testo(z, 120).toUpperCase()), guide: [], guidaSpr: 'nemici/filosofo', guidaChi: 'GUIDA', extra: true, solo: !!l.solo } };
}

// ---------- pacchetti: carica, accendi, spegni ----------
export const DI_CASA = CASA.map(o => controlla({ ...o, serie: true }).p).filter(Boolean); // pacchetti che arrivano già col gioco: i file in dlc/
export const tuttiPacchi = () => [...DI_CASA, ...archivio.pacchi.filter(p => !DI_CASA.some(q => q.id === p.id))].map(inLingua);
export const acceso = id => !!save.pacchi[id];
export const attivi = () => tuttiPacchi().filter(p => acceso(p.id));
export async function installa(dati) {
  let o = dati; if (typeof dati === 'string') { if (dati.length > 30e6) return { e: 'FILE TROPPO GRANDE' }; try { o = JSON.parse(dati); } catch (e) { return { e: 'FILE ILLEGGIBILE' }; } }
  const r = controlla(o); if (r.e) return r; if (DI_CASA.some(q => q.id === r.p.id)) return { e: 'QUESTO È GIÀ NEL GIOCO' }; r.p.t = Date.now(); r.p.serie = false;
  // La versione di prima dello stesso pacchetto non si perde: resta in archivio con la data nel codice.
  const v = archivio.pacchi.find(q => q.id === r.p.id); if (v) { const id2 = (v.id + '-prima-' + new Date(v.t).toISOString().slice(5, 16).replace(/[^0-9]/g, '')).slice(0, 40); await riponi('pacchi', id2, { ...v, id: id2, nome: (v.nome + ' (PRIMA)').slice(0, 34) }); }
  await riponi('pacchi', r.p.id, r.p); await leggiArchivio(); return r;
}
// Le voci registrate sono un pacchetto come gli altri: si accende, si spegne e si può mandare a un amico.
export async function salvaVoci(S) { const c = Object.keys(S).length, r = controlla({ formato: 'dcw-pacchetto', v: 1, id: 'mie-voci', nome: 'Le mie voci', dice: 'Le voci registrate nel laboratorio.', tipo: 'mod', suoni: S, t: Date.now() }); if (!r.p) return; await riponi('pacchi', 'mie-voci', r.p); if (c) save.pacchi['mie-voci'] = 1; else save.pacchi['mie-voci'] = 0; storeSave(); await leggiArchivio(); rifai(); }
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

// Costruisce un fotogramma vestito. Serve al gioco e all'anteprima della sartoria.
// Ha una testa, un cappello o un viso dell'officina?
export const capoNuovo = w => { if (suMisura(w)) return false; const a = abito(w); return !!a && !!(a.testa && a.testa !== w || a.cappello || a.viso); };
export function vestito(w, k, a) {
  const f = BASE[k], T = TESTE[k], gira = k === 'bea/gira'; if (!f) return null; const foto = a.testa === 'foto' && save.eroe && viste[save.eroe.foto], tf = !a.testa || a.testa === w ? null : foto ? [0, 0, foto.width, foto.height] : BASE['abiti/t_' + a.testa], ts = foto && a.testa === 'foto' ? foto : base, C = a.cappello && BASE['abiti/c_' + a.cappello], V = a.viso && BASE['abiti/v_' + a.viso], agg = T && !gira && (tf || C || V), dx = agg ? 10 : 0, dy = agg ? 18 : 0;
  const c = document.createElement('canvas'); c.width = f[2] + dx * 2; c.height = f[3] + dy; const q = c.getContext('2d', { willReadFrequently: true }); q.imageSmoothingEnabled = false; q.drawImage(base, f[0], f[1], f[2], f[3], dx, dy, f[2], f[3]);
  const mento = T ? dy + T[2] : 0, corpo = new Map(), capo = new Map(), metti = (M, da, x) => { if (da && x) M.set(chiaveC(esa(da)), esa(x)); };
  if (a.veste) { const v = VESTI[a.veste], d = VESTE_DI[w]; for (const M of w === 'virgilio' ? [corpo] : [corpo, capo]) { metti(M, d[0], v[1]); metti(M, d[1], v[2]); } }
  if (a.pelle) for (const M of [corpo, capo]) { metti(M, '#f8b888', PELLI[a.pelle][1]); metti(M, '#c87048', PELLI[a.pelle][2]); }
  if (a.capelli) { if (w === 'bea') for (const M of [corpo, capo]) metti(M, '#f8d838', CAPELLI[a.capelli][1]); else if (w === 'virgilio') metti(capo, '#a0a0a8', CAPELLI[a.capelli][1]); }
  if (tf && agg) { const cx = dx + T[0]; q.clearRect(w === 'bea' ? 0 : cx - 11, 0, w === 'bea' ? cx + 10 : 21, mento + 1); }
  if (corpo.size || capo.size || a.olo) { const d = q.getImageData(0, 0, c.width, c.height), z = d.data; for (let i = 0; i < z.length; i += 4) { if (!z[i + 3]) continue; const y = (i >> 2) / c.width | 0, b = (y > mento ? corpo : capo).get(z[i] << 16 | z[i + 1] << 8 | z[i + 2]); if (b) [z[i], z[i + 1], z[i + 2]] = b; } q.putImageData(d, 0, 0); }
  if (agg) {
    const cx = dx + T[0]; let cima = dy + T[1]; if (tf) { const y = mento + 1 - tf[3]; q.drawImage(ts, tf[0], tf[1], tf[2], tf[3], cx - (tf[2] >> 1) + 1, y, tf[2], tf[3]); cima = y; }
    if (V) { const m = VISI.find(z => z[0] === a.viso); q.drawImage(base, V[0], V[1], V[2], V[3], cx + m[2] - (V[2] >> 1) + (tf ? 0 : 1), mento - m[3], V[2], V[3]); }
    if (C) { const m = CAPPELLI.find(z => z[0] === a.cappello), y = a.cappello === 'astronauta' ? mento + 3 - C[3] : a.cappello === 'cuffie' ? mento - 1 - C[3] : cima + m[2] - C[3]; q.drawImage(base, C[0], C[1], C[2], C[3], cx - (C[2] >> 1) + (m[3] || 0), Math.max(0, y), C[2], C[3]); }
  }
  // Ologramma: azzurro, a righe, un po' trasparente.
  if (a.olo) { const d = q.getImageData(0, 0, c.width, c.height), z = d.data; for (let i = 0; i < z.length; i += 4) if (z[i + 3]) { const y = (i >> 2) / c.width | 0, l = (z[i] * 2 + z[i + 1] * 4 + z[i + 2]) / 7; z[i] = l * .35; z[i + 1] = 70 + l * .7; z[i + 2] = 130 + l * .5; z[i + 3] = y & 1 ? 110 : 205; } q.putImageData(d, 0, 0); }
  return { c, ax: (f[4] === undefined ? f[2] >> 1 : f[4]) + dx, testa: agg ? [dx + T[0], mento] : null };
}
// ---------- gli stessi vestiti per la super grafica: tinte cambiate sui colori vicini, cappelli e teste a quattro punti per punto ----------
const TINTE4 = {
  dante: (r, v, b) => r > 70 && v < r * .5 && b < r * .5, bea: (r, v, b) => Math.max(r, v, b) < 92 && Math.max(r, v, b) - Math.min(r, v, b) < 26 && r + v + b > 48, virgilio: (r, v, b) => r > 84 && r - b < r * .48 && r >= b - 4 && v > r * .77,
  pelle: (r, v, b) => r > 105 && v > r * .5 && v < r * .84 && b > r * .3 && b < v * .93, biondo: (r, v, b) => r > 90 && v > r * .52 && b < v * .62, grigio: (r, v, b) => r > 60 && Math.abs(r - v) < 20 && Math.abs(v - b) < 24
};
// Un colore cambiato (guardaroba, mod, chitarra) vale anche qui (0.1.18): si trova la zona dipinta che gli somiglia e la si tinge, lasciando luci e ombre.
const tinteS = [], sale4 = (x, a, b) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// Ogni zona: come riconoscerla dal colore di partenza, quanto le somiglia un punto dipinto (da 0 a 1), la sua luce media.
const ZONE4 = [
  [(r, v, b) => r > v * 1.7 && r > b * 1.7, 'rosso', (r, v, b) => sale4(r / (Math.max(v, b) + 6), 1.75, 2.35) * sale4(r, 34, 70), 88], [(r, v, b) => v > r * 1.25 && v > b * 1.15, 'verde', (r, v, b) => sale4(v / (r + 1), .96, 1.1) * sale4(v / (b + 4), 1.15, 1.5) * sale4(v, 14, 40), 84],
  [(r, v, b) => r > 150 && v > r * .6 && b < v * .6, 'giallo', (r, v, b) => sale4(r, 70, 110) * sale4(v / r, .5, .6) * sale4(b / (v + 1), .72, .52), 175], [(r, v, b) => r > 200 && v > 200 && b > 200, 'bianco', (r, v, b) => sale4(r, 90, 130) * sale4((r - b) / r, .5, .38) * sale4(v / r, .77, .83), 205], [(r, v, b) => r < 90 && v < 90 && b < 110, 'nero', (r, v, b) => { const M = Math.max(r, v, b); return sale4(M, 104, 74) * sale4(M - Math.min(r, v, b), 34, 20) * sale4(M, 14, 34); }, 62]];
function tingi(k, c, l, t) {
  const R = [], w = k.split('/')[0], volto = w === 'ritratti', T = TESTE[k]; for (const [pre, coppie] of tinteS) if (pre === '*' || k.startsWith(pre)) for (const [a, b] of coppie) { const x = esa(a), z = ZONE4.find(q => q[0](...x)); if (z && !R.some(q => q[0] === z[2])) R.push([z[2], esa(b), z[3], z[1]]); } if (!R.length) return c;
  const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; const q = o.getContext('2d', { willReadFrequently: true }); q.drawImage(c, 0, 0); const d = q.getImageData(0, 0, o.width, o.height), z = d.data, virg = /virgilio/.test(k), mento = volto ? o.height * .72 : T ? T[2] * 4 + t : o.height * .42;
  for (let i = 0; i < z.length; i += 4) {
    if (z[i + 3] < 8) continue; const r = z[i], v = z[i + 1], b = z[i + 2], y = (i >> 2) / o.width | 0; let p = 0, S = null; for (const s of R) { if (s[3] === 'bianco' && (y < mento || !virg && r < 150)) continue; const n = s[0](r, v, b); if (n > p) { p = n; S = s; } } if (p < .02) continue;
    // Le luci sbiadiscono verso il bianco invece di bruciarsi, le ombre restano scure.
    const u = (r * .5 + v * .4 + b * .1 + (S[3] === 'verde' ? v * .25 : 0)) / S[2], alto = Math.max(0, Math.min(.55, (u - 1) * .55)), m = Math.min(1, u * .92 + .04); for (let j = 0; j < 3; j++) { const x = S[1][j] * m; z[i + j] += ((x + (255 - x) * alto) - z[i + j]) * p; }
  }
  q.putImageData(d, 0, 0); return o;
}
export function vestitoS(w, k, a) {
  const E = SUP && SUP.f[k], f = BASE[k], T = TESTE[k]; if (!E || !f || E[7]) return null; const foto = a.testa === 'foto' && save.eroe && viste[save.eroe.foto], tf = a.testa && a.testa !== w ? foto ? null : SUP.f['abiti/t_' + a.testa] : null, nt = foto ? [0, 0, foto.width, foto.height] : tf && BASE['abiti/t_' + a.testa], C = a.cappello && SUP.f['abiti/c_' + a.cappello], V = a.viso && SUP.f['abiti/v_' + a.viso], agg = T && k !== 'bea/gira' && (nt || C || V), dx = agg ? 10 : 0, dy = agg ? 18 : 0, l = E[5], t = E[6];
  const c = document.createElement('canvas'); c.width = E[3] + dx * 8; c.height = E[4] + dy * 4; const q = c.getContext('2d', { willReadFrequently: true }), ox = l, oy = t; q.imageSmoothingEnabled = true; q.drawImage(SUP.img[E[0]], E[1], E[2], E[3], E[4], dx * 4, dy * 4, E[3], E[4]);
  const mento = T ? (dy + T[2]) * 4 + oy : 0, cx = agg ? (dx + T[0]) * 4 + ox : 0;
  if (a.veste || a.pelle || a.capelli) {
    const d = q.getImageData(0, 0, c.width, c.height), z = d.data, R = [], capo0 = T ? mento - 60 : 0, tinta = (s, h, lum, dove) => { const x = esa(h); R.push([TINTE4[s], x[0] / lum, x[1] / lum, x[2] / lum, dove]); };
    if (a.capelli && w === 'bea') tinta('biondo', CAPELLI[a.capelli][1], 175, 0); if (a.capelli && w === 'virgilio') tinta('grigio', CAPELLI[a.capelli][1], 150, -1);
    if (a.veste) tinta(w, VESTI[a.veste][1], w === 'dante' ? 88 : w === 'bea' ? 62 : 215, w === 'virgilio' ? 1 : 0); if (a.pelle) tinta('pelle', PELLI[a.pelle][1], 190, 0);
    for (let i = 0; i < z.length; i += 4) { if (z[i + 3] < 8) continue; const r = z[i], v = z[i + 1], b = z[i + 2], y = (i >> 2) / c.width | 0; for (const [s, x0, x1, x2, dove] of R) { if (dove > 0 && y < mento || dove < 0 && (y > mento || y < capo0) || !s(r, v, b)) continue; const lu = r * .5 + v * .4 + b * .1; z[i] = lu * x0; z[i + 1] = lu * x1; z[i + 2] = lu * x2; break; } }
    q.putImageData(d, 0, 0);
  }
  const posa = (e, n, x, y) => { q.drawImage(SUP.img[e[0]], e[1], e[2], e[3], e[4], x * 4 + ox - e[5], y * 4 + oy - e[6], e[3], e[4]); };
  if (agg) {
    const X = dx + T[0], M = dy + T[2]; let cima = dy + T[1];
    if (nt && w === 'bea') { const d = q.getImageData(0, 0, c.width, c.height), z = d.data; for (let i = 0; i < z.length; i += 4) if (((i >> 2) % c.width) < cx - 6 && TINTE4.biondo(z[i], z[i + 1], z[i + 2])) z[i + 3] = 0; q.putImageData(d, 0, 0); }
    if (nt) { q.clearRect(w === 'bea' ? 0 : cx - 52, 0, w === 'bea' ? cx + 52 : w === 'virgilio' ? 172 : 112, mento + 4); const y = M + 1 - nt[3], x = X - (nt[2] >> 1) + 1; if (foto) { q.imageSmoothingEnabled = false; q.drawImage(foto, x * 4 + ox, y * 4 + oy, nt[2] * 4, nt[3] * 4); q.imageSmoothingEnabled = true; } else posa(tf, nt, x, y); cima = y; }
    if (V) { const n = BASE['abiti/v_' + a.viso], m = VISI.find(z => z[0] === a.viso); posa(V, n, X + m[2] - (n[2] >> 1) + (nt ? 0 : 1), M - m[3]); }
    if (C) { const n = BASE['abiti/c_' + a.cappello], m = CAPPELLI.find(z => z[0] === a.cappello), y = a.cappello === 'astronauta' ? M + 3 - n[3] : a.cappello === 'cuffie' ? M - 1 - n[3] : cima + m[2] - n[3]; posa(C, n, X - (n[2] >> 1) + (m[3] || 0), Math.max(0, y)); }
  }
  if (a.olo) { const d = q.getImageData(0, 0, c.width, c.height), z = d.data; for (let i = 0; i < z.length; i += 4) if (z[i + 3]) { const y = (i >> 2) / c.width | 0, u = (z[i] * 2 + z[i + 1] * 4 + z[i + 2]) / 7; z[i] = u * .35; z[i + 1] = 70 + u * .7; z[i + 2] = 130 + u * .5; z[i + 3] = z[i + 3] * ((y >> 2) & 1 ? .45 : .82); } q.putImageData(d, 0, 0); }
  return { c, m: [0, 0, 0, c.width, c.height, l, t], ax: (f[4] === undefined ? f[2] >> 1 : f[4]) + dx, testa: agg ? [cx, mento] : null };
}
const copieS = {}, vestitiS = new Set();
// Prima i vestiti dell'officina, poi le tinte del guardaroba. I fogli pigri si toccano solo quando sono pronti (prontaS): prima la partita si bloccava (0.1.23).
mettiVestiS(k => {
  let v = vestiS0(k); if (!tinteS.length) return v; if (!v && !vestitiS.has(k) && SUP.f[k] && FRAMES[k] && BASE[k] && FRAMES[k][0] === BASE[k][0] && FRAMES[k][1] === BASE[k][1]) { const e = SUP.f[k]; if (!prontaS(e)) return null; const c = document.createElement('canvas'); c.width = e[3]; c.height = e[4]; c.getContext('2d').drawImage(SUP.img[e[0]], e[1], e[2], e[3], e[4], 0, 0, e[3], e[4]); v = [c, e[5], e[6], 4, [0, 0, 0, e[3], e[4], e[5], e[6]]]; }
  if (!v || !v[4] || v[4][3] !== v[0].width) return v; const c = tingi(k, v[0], v[4][5], v[4][6]); return c === v[0] ? v : [c, ...v.slice(1)];
});
const vestiS0 = k => {
  const d = copieS[k]; if (d) { const e = SUP.f[d[0]]; if (!e || !prontaS(e)) return null; if (!d[1]) return [SUP.img[e[0]], e[1] + e[5], e[2] + e[6], 4, e]; const f = BASE[d[0]], c = document.createElement('canvas'); c.width = e[3]; c.height = e[4]; const q = c.getContext('2d'); q.translate(e[3], 0); q.scale(-1, 1); q.drawImage(SUP.img[e[0]], e[1], e[2], e[3], e[4], 0, 0, e[3], e[4]); const l = e[3] - f[2] * 4 - e[5]; return [c, l, e[6], 4, [0, 0, 0, e[3], e[4], l, e[6]]]; }
  const r = /^ritratti\/(dante|bea|virgilio)(\d)$/.exec(k), w = r ? r[1] : k.split('/')[0]; if (!vestitiS.has(k)) return null; const a = abito(w); if (!a) return null;
  if (r) { const v = vestitoS(w, w + '/fermo0', a); if (!v || !v.testa) return null; const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'); q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(v.c, v.testa[0] - 40, v.testa[1] - 66, 80, 80, 0, (r[2] & 1) * 4, 128, 128); return [c, 0, 0, 4]; }
  const v = vestitoS(w, k, a); return v && [v.c, v.m[5], v.m[6], 4, v.m];
};
function vestiEroe(extra, w) {
  const a = abito(w); if (!a || !Object.values(a).some(Boolean)) return;
  for (const k in BASE) if (k.startsWith(w + '/') && !extra[k]) { const v = vestito(w, k, a); if (v) { extra[k] = { src: v.c, x: 0, y: 0, w: v.c.width, h: v.c.height, ax: v.ax }; vestitiS.add(k); } }
  // Con una testa nuova cambia anche il ritratto: la stessa testa, grande il doppio.
  const v = a.testa && a.testa !== w && vestito(w, w + '/fermo0', a); if (v && v.testa) for (let i = 0; i < 8; i++) { const c = document.createElement('canvas'); c.width = c.height = 32; const q = c.getContext('2d', { willReadFrequently: true }); q.imageSmoothingEnabled = false; q.drawImage(v.c, v.testa[0] - 8, v.testa[1] - 13, 16, 16, 0, i & 1, 32, 32); extra['ritratti/' + w + i] = { src: c, x: 0, y: 0, w: 32, h: 32 }; vestitiS.add('ritratti/' + w + i); }
}

// Gli eroi vestiti: non toccano il foglio dei disegni, quindi cambiare un cappello non ferma più il gioco (0.1.24).
let senzaPezzi = false;
export async function vestiTutti() { if (senzaPezzi) return; const L = {}; for (const w of EROI3) { const a = abito(w); if (a && Object.values(a).some(Boolean)) L[w] = { ...a, foto: a.testa === 'foto' && save.eroe ? save.eroe.foto24 || save.eroe.foto : '' }; } if (!Object.keys(L).length && !EROI3.some(suMisura)) return; if (!await indossa(L)) { senzaPezzi = true; rifai(); } }
// ---------- composizione del foglio: base + pacchetti + varianti ----------
const viste = {}; // immagini già decodificate
const carica = u => viste[u] ? Promise.resolve(viste[u]) : new Promise(r => { const i = new Image(); i.onload = () => r(viste[u] = i.width <= 1024 && i.height <= 1024 ? i : null); i.onerror = () => r(null); i.src = u; });
export async function prepara() { const U = new Set(); for (const p of tuttiPacchi()) for (const k in p.img) U.add(p.img[k]); for (const v of archivio.varianti) for (const k in v.img) U.add(v.img[k]); if (save.eroe && save.eroe.foto) U.add(save.eroe.foto); await Promise.all([...U].map(carica)); }
export function componi() {
  const extra = {}; vestitiS.clear(); tinteS.length = 0; for (const k in copieS) delete copieS[k]; for (const k in FRAMES) delete FRAMES[k]; for (const k in BASE) FRAMES[k] = BASE[k];
  const via = b => { for (let i = 0; FRAMES[b + i]; i++) delete FRAMES[b + i]; }, copia = (k, da, flip) => { const f = BASE[da]; if (f) copieS[k] = [da, !!flip]; if (f) extra[k] = { src: base, x: f[0], y: f[1], w: f[2], h: f[3], flip, ax: f[4] === undefined ? undefined : flip ? f[2] - 1 - f[4] : f[4] }; };
  const daImg = (img, anc) => { const visti = {}; for (const k in img) { const i = viste[img[k]]; if (!i) continue; const b = gruppo(k); if (k !== b && !visti[b]) { visti[b] = 1; if (img[b + 0]) { for (let j = 0; extra[b + j]; j++) delete extra[b + j]; via(b); } } const o = BASE[k]; delete copieS[k]; extra[k] = { src: i, x: 0, y: 0, w: i.width, h: i.height, ax: anc && anc[k] !== undefined ? anc[k] : o && o[4] !== undefined ? Math.round(o[4] / o[2] * i.width) : undefined }; } };
  const scelta = (cosa, v) => {
    if (!v) return; if (v.startsWith('mia-')) { const q = archivio.varianti.find(z => z.cosa === cosa && 'mia-' + z.id === v); if (q) daImg(q.img, q.ancore); return; }
    const c = cosaDi(cosa); if (!c || c.scelta) return;
    if (c.masc) { const m = MASCHERE[v]; if (!m) return; for (const k in BASE) if (k.startsWith(cosa + '/')) { const n = /(\d)$/.exec(k); copia(k, m + (n ? n[1] & 1 : /salto|vola|lancia|vittoria/.test(k) ? 1 : 0), true); } return; }
    const pre = `var/${cosa}/${v}/`; if (!BASE[pre + 0]) return; for (let j = 0; extra[cosa + j]; j++) delete extra[cosa + j]; via(cosa); for (let i = 0; BASE[pre + i]; i++) copia(cosa + i, pre + i);
    if (cosa === 'moneta') copia('icone/fiorino', pre + 0);
  };
  const P = attivi(); for (const p of P) { daImg(p.img, p.ancore); for (const k in p.varia) if (!varia(k)) scelta(k, p.varia[k]); } for (const s in save.varia) scelta(s, save.varia[s]);
  if (senzaPezzi) for (const w of EROI3) vestiEroe(extra, w);
  // Le aggiunte vanno in fondo al foglio, a scaffali.
  const W = base.width, L = Object.keys(extra).sort((a, b) => extra[b].h - extra[a].h); let x = 0, y = base.height + 1, h = 0; for (const k of L) { const e = extra[k]; if (x + e.w > W) { x = 0; y += h + 1; h = 0; } e.X = x; e.Y = y; x += e.w + 1; h = Math.max(h, e.h); }
  const c = document.createElement('canvas'); c.width = W; c.height = L.length ? y + h : base.height; const q = c.getContext('2d', { willReadFrequently: true }); q.imageSmoothingEnabled = false; q.drawImage(base, 0, 0);
  for (const k of L) { const e = extra[k]; q.save(); q.translate(e.X + (e.flip ? e.w : 0), e.Y); if (e.flip) q.scale(-1, 1); q.drawImage(e.src, e.x, e.y, e.w, e.h, 0, 0, e.w, e.h); q.restore(); FRAMES[k] = e.ax === undefined ? [e.X, e.Y, e.w, e.h] : [e.X, e.Y, e.w, e.h, e.ax]; }
  for (const p of P) { const per = {}; for (const [k, a, b] of p.colori) (per[k] = per[k] || []).push([a, b]); for (const k in per) ricolora(q, k, per[k]); }
  modi(); vestiTutti(); return [c, q];
}
// Dante ha addosso qualcosa di diverso dal solito (bottega, pacchetti, varianti)? Allora la testa spettinata del manichino, con la tunica di serie, non andrebbe bene (0.1.33).
export const danteCambiato34 = k => !!copieS[k] || tinteS.some(([pre]) => pre === '*' || pre.startsWith('dante')) || !!(FRAMES[k] && BASE[k] && (FRAMES[k][0] !== BASE[k][0] || FRAMES[k][1] !== BASE[k][1]));
// Valori del gioco: di serie, poi quelli dei pacchetti accesi, poi i trucchi.
export function modi() {
  Object.assign(MODI, DI_SERIE); MODI.effetto = ''; for (const p of attivi()) if (p.effetto) MODI.effetto = p.effetto; for (const p of attivi()) for (const k in p.valori) MODI[k] = k === 'vite' || k === 'neve' || k === 'buio' ? Math.max(MODI[k], p.valori[k]) : clamp(MODI[k] * p.valori[k], ...LIMITI[k]);
  const T = save.trucchi; for (const k in LIMITI) if (T[k] !== undefined) MODI[k] = clamp(MODI[k] * T[k] || T[k], ...LIMITI[k]);
}
// Cambia dei colori nei fotogrammi che iniziano con un certo nome ('*' = tutti).
export function ricolora(q, pre, coppie) {
  tinteS.push([pre, coppie]);
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), M = new Map(coppie.map(([a, b]) => { const c = hex(a); return [c[0] << 16 | c[1] << 8 | c[2], hex(b)]; }));
  for (const k in FRAMES) { if (pre !== '*' && !k.startsWith(pre)) continue; const f = FRAMES[k], d = q.getImageData(f[0], f[1], f[2], f[3]), a = d.data; let v = false; for (let i = 0; i < a.length; i += 4) if (a[i + 3]) { const b = M.get(a[i] << 16 | a[i + 1] << 8 | a[i + 2]); if (b) { [a[i], a[i + 1], a[i + 2]] = b; v = true; } } if (v) q.putImageData(d, f[0], f[1]); }
}
export function monta(c) { setAtlas(c); }
export const preparaFoto = u => carica(u);
// Il nome scelto per il proprio eroe, al posto di quello vero.
export const nomeEroe = n => { if (save.gemma && n === 'DANTE') return 'GEMMA'; const e = save.eroe; return e && e.on && e.nome && n === { dante: 'DANTE', bea: 'BEATRICE', virgilio: 'VIRGILIO' }[e.corpo] ? e.nome : n; };
