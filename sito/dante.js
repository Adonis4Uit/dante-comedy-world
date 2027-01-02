// Dante Comedy World dentro un sito Node.js: serve il gioco e tiene i salvataggi con un codice. Nessuna libreria.
// Uso nel server del sito:
//   let DANTE = null; try { DANTE = require('./dantecomedyworld/dante.js')({ dir: path.join(__dirname, 'dantecomedyworld') }); } catch (e) { console.log(e.message); }
// Gestore: gestore.html cambia gli asset sul dispositivo di chi lo apre. Per pubblicare pacchetti a tutti serve il file <dir>/password-gestore.txt
// (una riga, almeno 10 caratteri), che scrive solo il proprietario del sito. Senza quel file la pubblicazione resta spenta.
//   ...dentro createServer, prima delle altre pagine:   if (DANTE && DANTE(req, res, reqPath)) return;
// Cartelle: <dir>/gioco = i file del gioco (si sostituiscono a ogni aggiornamento) · <dir>/salvataggi = partite dei giocatori (non si toccano)
// · <dir>/pacchetti = mod e DLC pubblicati, con tutte le versioni (non si toccano).
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib'), crypto = require('crypto');
const TIPI = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.webmanifest': 'application/manifest+json; charset=utf-8', '.png': 'image/png', '.txt': 'text/plain; charset=utf-8', '.json': 'application/json; charset=utf-8', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp4': 'video/mp4', '.pdf': 'application/pdf', '.gif': 'image/gif', '.mp3': 'audio/mpeg' };
const FERMI = new Set(['.png', '.jpg', '.webp', '.mp4', '.pdf', '.gif', '.mp3']);
const ALFA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', FORMA = /^[A-HJ-NP-Z2-9]{8}$/, MAX_CORPO = 32 * 1024, MAX_PARTITE = 20000, MAX_PACCO = 12 * 1024 * 1024;
// Il gioco è un file solo: può usare soltanto sé stesso e l'indirizzo dei salvataggi.
const CSP = "default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self'; font-src data:; connect-src 'self'; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'";

// Indirizzo corto → file, e indirizzi di prima → quelli nuovi.
const CORTI = { game: 'index.html', manual: 'dcw-manual.html', en: 'home-en.html', 'manual-en': 'dcw-manual-en.html', oldhome1: 'home-prima.html', oldhome2: 'home-due.html', 'oldhome2-en': 'home-due-en.html', officina: 'gestore.html', presentation: 'presentazione-en.html', booklet: 'libretto-en.html', catalogo: 'presentazione.html', libretto: 'libretto.html', regia: 'regia.html' }, VECCHI = { 'index.html': 'game', gioca: 'game', gioco: 'game', 'home.html': '', home: '', 'home-en.html': 'en', 'dcw-manual.html': 'manual', 'dcw-manual': 'manual', manuale: 'manual' };
// Solo chi apre una pagina viene spostato: l'app installata che si fa la copia dei file riceve il file e basta.
const naviga = req => { const m = req.headers['sec-fetch-mode']; return !m || m === 'navigate'; };

module.exports = function ({ dir, percorso = '/dantecomedyworld', log = () => { } }) {
  const GIOCO = path.join(dir, 'gioco'), PARTITE = path.join(dir, 'salvataggi'), PACCHI = path.join(dir, 'pacchetti'), pronti = new Map(), conta = new Map(), chiavi = new Map();
  fs.mkdirSync(PARTITE, { recursive: true });
  let RE = null; // la Regia (regia.js) è facoltativa: se manca o si rompe, il sito va avanti da solo

  // Il conto degli svenimenti si scrive ogni mezzo minuto, e solo se è cambiato.
  const CONTO = path.join(dir, 'svenimenti.json'), conto = { n: 0, da: 0 }; try { conto.n = Math.max(0, Math.floor(JSON.parse(fs.readFileSync(CONTO, 'utf8')).n) || 0); } catch (e) { /* primo svenimento */ }
  setInterval(() => { if (!conto.da) return; conto.da = 0; try { fs.writeFileSync(CONTO + '.tmp', JSON.stringify({ n: conto.n })); fs.renameSync(CONTO + '.tmp', CONTO); } catch (e) { log('conto: ' + e.message); } }, 30000).unref();
  // «scarica/apk» e simili portano al file giusto dell'ultima versione: il nome si ricava dal numero scritto in versione.json.
  const FILE = { apk: v => `Dante-Comedy-World-${v}.apk`, android: v => `Dante-Comedy-World-${v}.apk`, windows: v => `Dante-Comedy-World-${v}-Windows-installa.exe`, portatile: v => `Dante-Comedy-World-${v}-Windows-portatile.zip`, linux: v => `Dante-Comedy-World-${v}-x86_64.AppImage`, deb: v => `dante-comedy-world_${v}_amd64.deb`, rpm: v => `dante-comedy-world-${v}-1.x86_64.rpm`, mac: v => `Dante-Comedy-World-${v}-Mac-AppleSilicon.zip`, 'mac-intel': v => `Dante-Comedy-World-${v}-Mac-Intel.zip`, web: v => `Dante-Comedy-World-${v}-web.zip` }, REL = 'https://github.com/Adonis4Uit/dante-comedy-world/releases/';
  const scarica = k => { let v = ''; try { v = JSON.parse(fs.readFileSync(path.join(GIOCO, 'versione.json'), 'utf8')).v; } catch (e) { /* assente */ } return FILE[k] && /^\d+\.\d+\.\d+$/.test(v) ? `${REL}download/v${v}/${FILE[k](v)}` : REL + 'latest'; };
  const testa = extra => ({ 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', ...extra });
  const json = (res, code, o) => { if (res.headersSent) return; res.writeHead(code, testa({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })); res.end(JSON.stringify(o)); };
  // Quante richieste può fare lo stesso indirizzo in un certo tempo.
  function troppe(req, cosa, max, ms) {
    const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim(), k = cosa + ' ' + ip, ora = Date.now(); let v = conta.get(k);
    if (!v || ora > v.fine) { v = { n: 0, fine: ora + ms }; conta.set(k, v); } if (conta.size > 5000) for (const [q, z] of conta) if (ora > z.fine) conta.delete(q); return ++v.n > max;
  }
  const file = c => path.join(PARTITE, c + '.json');
  function leggi(c) { try { return JSON.parse(fs.readFileSync(file(c), 'utf8')); } catch (e) { return null; } }
  // Prima si scrive accanto e poi si rinomina: una partita non resta mai a metà.
  function scrivi(c, o) { const t = file(c) + '.' + crypto.randomBytes(4).toString('hex') + '.tmp'; fs.writeFileSync(t, JSON.stringify(o)); fs.renameSync(t, file(c)); }
  function corpo(req, ok, no, max = MAX_CORPO) {
    const p = []; let n = 0, stop = false;
    req.on('data', b => { if (stop) return; n += b.length; if (n > max) { stop = true; no(413, 'troppo grande'); req.resume(); } else p.push(b); });
    req.on('end', () => { if (stop) return; let o; try { o = JSON.parse(Buffer.concat(p).toString('utf8')); } catch (e) { return no(400, 'dati non validi'); } if (!o || typeof o !== 'object' || Array.isArray(o)) return no(400, 'dati non validi'); try { ok(o); } catch (e) { log('errore: ' + e.message); no(500, 'errore del server'); } });
    req.on('error', () => { });
  }
  const buoni = d => d && typeof d === 'object' && !Array.isArray(d), tempo = t => Number.isFinite(t) ? Math.min(Math.max(0, Math.floor(t)), Date.now() + 60000) : Date.now();

  // ---------- pacchetti pubblicati per tutti ----------
  const ID = /^[a-z0-9-]{2,40}$/, indice = () => { try { const o = JSON.parse(fs.readFileSync(path.join(PACCHI, 'indice.json'), 'utf8')); return Array.isArray(o) ? o : []; } catch (e) { return []; } };
  const segna = L => { const t = path.join(PACCHI, 'indice.' + crypto.randomBytes(4).toString('hex') + '.tmp'); fs.writeFileSync(t, JSON.stringify(L)); fs.renameSync(t, path.join(PACCHI, 'indice.json')); };
  const parola = () => { try { const s = fs.readFileSync(path.join(dir, 'password-gestore.txt'), 'utf8').split(/\r?\n/)[0].trim(); return s.length >= 10 ? s : ''; } catch (e) { return ''; } };
  const uguali = (a, b) => { const h = s => crypto.createHash('sha256').update(String(s)).digest(); return crypto.timingSafeEqual(h(a), h(b)); };
  function gestore(req, res, cosa) {
    const no = (c, m) => json(res, c, { err: m }); if (cosa === 'stato' && req.method === 'GET') return json(res, 200, { acceso: !!parola() || !!(RE && RE.entrato(req)), dentro: !!(RE && RE.entrato(req)) });
    if (req.method !== 'POST') return no(405, 'metodo non valido'); if (req.headers['x-dante'] !== '1' || !stessaCasa(req)) return no(403, 'richiesta non permessa'); if (troppe(req, 'gestore', 60, 60000)) return no(429, 'troppe richieste');
    const pw = parola(), dentro = RE && RE.entrato(req); if (!pw && !dentro) return no(403, 'pubblicazione spenta');
    if (cosa === 'entra') return corpo(req, d => { if (troppe(req, 'entra', 6, 900000) || troppeInTutto()) return no(429, 'troppi tentativi, riprova fra un quarto d\'ora'); if (!uguali(d.password || '', pw)) return no(401, 'password sbagliata'); const k = crypto.randomBytes(24).toString('hex'); chiavi.set(k, Date.now() + 2 * 3600000); json(res, 200, { ok: true, chiave: k }); }, no);
    const k = String(req.headers['x-gestore'] || ''), f = RE && RE.entrato(req) ? Infinity : chiavi.get(k); if (!f || Date.now() > f) { chiavi.delete(k); return no(401, 'accesso scaduto, entra di nuovo'); }
    fs.mkdirSync(PACCHI, { recursive: true });
    if (cosa === 'elenco') return corpo(req, () => json(res, 200, { pacchetti: indice() }), no);
    if (cosa === 'pubblica') return corpo(req, d => {
      const p = d.pacchetto; if (!buoni(p) || p.formato !== 'dcw-pacchetto' || !ID.test(p.id || '')) return no(400, 'pacchetto non valido'); const s = JSON.stringify(p); if (/<\s*script/i.test(s)) return no(400, 'pacchetto non valido'); const t = Date.now(), L = indice(); if (L.length >= 60 && !L.some(q => q.id === p.id)) return no(507, 'troppi pacchetti');
      fs.writeFileSync(path.join(PACCHI, p.id + '.' + t + '.dcw'), s); let q = L.find(z => z.id === p.id); if (!q) L.push(q = { id: p.id, versioni: [] }); q.nome = String(p.nome || p.id).slice(0, 34); q.versioni.push(t); q.usa = t; q.acceso = true; segna(L); log('pacchetto pubblicato: ' + p.id); json(res, 200, { ok: true });
    }, no, MAX_PACCO);
    if (cosa === 'stato') return corpo(req, d => { const L = indice(), q = L.find(z => z.id === d.id); if (!q) return no(404, 'assente'); if (typeof d.acceso === 'boolean') q.acceso = d.acceso; if (q.versioni.includes(d.usa)) q.usa = d.usa; segna(L); json(res, 200, { ok: true }); }, no);
    no(404, 'assente');
  }
  let provati = { n: 0, fine: 0 }; const troppeInTutto = () => { const ora = Date.now(); if (ora > provati.fine) provati = { n: 0, fine: ora + 900000 }; return ++provati.n > 40; };
  // Le richieste arrivano solo dal gioco aperto da questo sito o dalle app.
  const APP = new Set(['https://appassets.androidplatform.net']);
  function stessaCasa(req) { const o = req.headers.origin; if (!o) return true; try { return new URL(o).host === String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim(); } catch (e) { return false; } }

  function api(req, res, cosa) {
    if (cosa.startsWith('gestore/')) return gestore(req, res, cosa.slice(8));
    if (cosa.startsWith('regia/')) return RE ? RE.api(req, res, cosa.slice(6)) : json(res, 404, { err: 'assente' });
    // Le app hanno un indirizzo loro: possono usare salvataggi, versione e pacchetti, non il gestore.
    const orig = req.headers.origin; if (orig && APP.has(orig)) { res.setHeader('Access-Control-Allow-Origin', orig); res.setHeader('Vary', 'Origin'); if (req.method === 'OPTIONS') { res.writeHead(204, testa({ 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Allow-Headers': 'content-type, x-dante', 'Access-Control-Max-Age': '86400' })); return res.end(); } }
    if (cosa === 'pacchetti' && req.method === 'GET') return json(res, 200, { pacchetti: indice().filter(q => q.acceso).map(q => ({ id: q.id, nome: q.nome, sito: q.usa })) });
    const mp = /^pacchetto\/([a-z0-9-]{2,40})\.(\d{10,16})$/.exec(cosa); if (mp && req.method === 'GET') { const q = indice().find(z => z.id === mp[1]); if (!q || !q.acceso || !q.versioni.includes(+mp[2])) return json(res, 404, { err: 'assente' }); return fs.readFile(path.join(PACCHI, mp[1] + '.' + mp[2] + '.dcw'), (e, b) => { if (e) return json(res, 404, { err: 'assente' }); res.writeHead(200, testa({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=604800, immutable' })); res.end(b); }); }
    if (cosa === 'versione' && req.method === 'GET') { let v = {}; try { v = JSON.parse(fs.readFileSync(path.join(GIOCO, 'versione.json'), 'utf8')); } catch (e) { /* assente */ } return json(res, 200, v); }
    if (cosa === 'stato' && req.method === 'GET') return json(res, 200, { ok: true });
    // Quante volte Dante è svenuto sulla home, in tutto il mondo: un numero solo, senza sapere chi è stato.
    if (cosa === 'svenimenti' && req.method === 'GET') return json(res, 200, { tot: conto.n });
    if (req.method !== 'POST') return json(res, 405, { err: 'metodo non valido' });
    // Solo il gioco aperto da questo sito può salvare.
    if (req.headers['x-dante'] !== '1' || !(stessaCasa(req) || APP.has(orig))) return json(res, 403, { err: 'richiesta non permessa' });
    if (troppe(req, 'tutto', 90, 60000)) return json(res, 429, { err: 'troppe richieste' });
    const no = (c, m) => json(res, c, { err: m });
    if (cosa === 'svenimenti') { if (troppe(req, 'svieni', 20, 60000)) return no(429, 'troppi svenimenti'); return corpo(req, d => { const n = Math.floor(+d.n); if (!(n > 0 && n <= 30)) return no(400, 'dati non validi'); conto.n += n; conto.da = 1; json(res, 200, { tot: conto.n }); }, no); }
    if (cosa === 'nuovo') return corpo(req, d => {
      if (!buoni(d.dati)) return no(400, 'dati non validi'); if (troppe(req, 'nuovo', 20, 3600000)) return no(429, 'troppe richieste');
      if (fs.readdirSync(PARTITE).length >= MAX_PARTITE) return no(507, 'spazio finito');
      let c; do { c = Array.from(crypto.randomBytes(8), b => ALFA[b & 31]).join(''); } while (fs.existsSync(file(c)));
      const t = tempo(d.t); scrivi(c, { t, nata: Date.now(), dati: d.dati }); json(res, 200, { ok: true, codice: c, t });
    }, no);
    if (cosa === 'salva') return corpo(req, d => {
      const c = String(d.codice || ''); if (!FORMA.test(c) || !buoni(d.dati)) return no(400, 'dati non validi'); const v = leggi(c); if (!v) { if (troppe(req, 'cerca', 15, 600000)) return no(429, 'troppe richieste'); return no(404, 'codice sconosciuto'); }
      const t = tempo(d.t); if (v.t > t && !d.forza) return json(res, 409, { err: 'c\'è una partita più nuova', t: v.t, dati: v.dati }); scrivi(c, { ...v, t, dati: d.dati }); json(res, 200, { ok: true, t });
    }, no);
    if (cosa === 'carica') return corpo(req, d => {
      const c = String(d.codice || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); const v = FORMA.test(c) ? leggi(c) : null; if (!v) { if (troppe(req, 'cerca', 15, 600000)) return no(429, 'troppi tentativi, riprova tra poco'); return no(404, 'codice sconosciuto'); }
      json(res, 200, { ok: true, codice: c, t: v.t, dati: v.dati });
    }, no);
    json(res, 404, { err: 'assente' });
  }

  // Chi si perde trova Dante nel bosco, non una riga di testo.
  function persa(req, res, testo = 'Pagina non trovata') { const f = naviga(req) && !/\.(webp|png|jpg|mp4|json|js|pdf)$/.test(req.url.split('?')[0]) ? (RE ? RE.trova('smarrita.html') : path.join(GIOCO, 'smarrita.html')) : ''; if (!f || !fs.existsSync(f)) { res.writeHead(404, testa({ 'Content-Type': 'text/plain; charset=utf-8' })); return res.end(testo); } const b = fs.readFileSync(f, 'utf8').replace(/(src="|url\()(home-)/g, `$1${percorso}/$2`); res.writeHead(404, testa({ 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': CSP, 'Cache-Control': 'no-store' })); res.end(req.method === 'HEAD' ? undefined : b); }
  function manda(req, res, nome) {
    const est = path.extname(nome); if (!/^[a-z0-9.-]+$/i.test(nome) || !TIPI[est]) return persa(req, res);
    const f = RE ? RE.trova(nome, req) : path.join(GIOCO, nome);
    fs.stat(f, (e, st) => {
      if (e || !st.isFile()) return persa(req, res, nome === 'index.html' ? 'Dante Comedy World non è ancora stato caricato.' : undefined);
      const ag = RE && est === '.html' ? RE.aggiunta(nome, req) : null, segno = `"${st.size.toString(36)}-${Math.floor(st.mtimeMs).toString(36)}${ag ? '-' + ag.segno : ''}"`, H = testa({ 'Content-Type': TIPI[est], ETag: segno, Vary: 'Accept-Encoding', 'Cache-Control': FERMI.has(est) ? 'public, max-age=86400' : 'no-cache' }); if (est === '.html') H['Content-Security-Policy'] = nome === 'regia.html' ? CSP.replace("media-src 'self'", "media-src 'self' blob:; frame-src 'self' blob:") : CSP; if (RE && RE.bozza(req)) H['Cache-Control'] = 'no-store';
      if (req.headers['if-none-match'] === segno) { res.writeHead(304, H); return res.end(); }
      // Il video si può chiedere a pezzi: senza, i telefoni Apple non lo fanno partire.
      if (est === '.mp4') { H['Accept-Ranges'] = 'bytes'; const r = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || ''); let a = 0, z = st.size - 1; if (r && (r[1] || r[2])) { if (r[1]) { a = +r[1]; if (r[2]) z = Math.min(z, +r[2]); } else a = Math.max(0, st.size - +r[2]); if (a > z) { res.writeHead(416, testa({ 'Content-Range': 'bytes */' + st.size })); return res.end(); } H['Content-Range'] = `bytes ${a}-${z}/${st.size}`; } H['Content-Length'] = z - a + 1; res.writeHead(H['Content-Range'] ? 206 : 200, H); if (req.method === 'HEAD') return res.end(); const q = fs.createReadStream(f, { start: a, end: z }); q.on('error', () => res.destroy()); res.on('close', () => q.destroy()); return q.pipe(res); }
      const ae = String(req.headers['accept-encoding'] || ''), mod = FERMI.has(est) ? '' : /\bbr\b/.test(ae) ? 'br' : /\bgzip\b/.test(ae) ? 'gzip' : '', k = nome + mod, v = pronti.get(k);
      const via = b => { if (mod) H['Content-Encoding'] = mod; H['Content-Length'] = b.length; res.writeHead(200, H); res.end(req.method === 'HEAD' ? undefined : b); };
      if (v && v.segno === segno) return via(v.b);
      fs.readFile(f, (e2, b) => {
        if (e2) { res.writeHead(500, testa({})); return res.end(); } if (ag) b = Buffer.from(ag.fai(b.toString('utf8'))); const fatto = (e3, z) => { if (e3) { res.writeHead(500, testa({})); return res.end(); } pronti.set(k, { segno, b: z }); via(z); };
        if (mod === 'br') zlib.brotliCompress(b, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9 } }, fatto); else if (mod === 'gzip') zlib.gzip(b, { level: 9 }, fatto); else fatto(null, b);
      });
    });
  }

  try { RE = require('./regia.js')({ dir, GIOCO, percorso, TIPI, CORTI, log, json, testa, troppe, troppeInTutto, stessaCasa, corpo, indice, segna, PACCHI, PARTITE, svenuti: () => conto.n, CSP }); } catch (e) { log('regia spenta: ' + e.message); }

  return function (req, res, reqPath) {
    const basso = reqPath.toLowerCase(); if (basso !== percorso && !basso.startsWith(percorso + '/')) return false;
    // /DanteComedyWorld e simili portano tutti allo stesso indirizzo.
    if (reqPath === percorso || !reqPath.startsWith(percorso + '/')) { res.writeHead(302, { Location: percorso + (basso === percorso ? '/' : basso.slice(percorso.length)) }); res.end(); return true; }
    const p = reqPath.slice(percorso.length + 1);
    if (p.startsWith('api/')) { api(req, res, p.slice(4)); return true; }
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, testa({})); res.end(); return true; }
    // Gli indirizzi corti: la porta è la home a fumetti, il gioco sta in /game e i libri in /manual. Le pagine restano tutte nella stessa cartella, quindi i file accanto si trovano da soli.
    const qs = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '', vai = d => { res.writeHead(302, testa({ Location: percorso + '/' + d + qs, 'Cache-Control': 'no-store' })); res.end(); return true; }, n = p.replace(/\/$/, '').toLowerCase();
    if (n.startsWith('scarica/')) { if (RE) RE.scaricato(n.slice(8), req); res.writeHead(302, testa({ Location: scarica(n.slice(8)), 'Cache-Control': 'no-store' })); res.end(); return true; }
    if (RE) { RE.conta(req, n, qs); const d = RE.prima(req, res, n, qs); if (d === true) return true; if (d) { vai(d); return true; } }
    if (!fs.existsSync(path.join(GIOCO, 'home.html'))) { manda(req, res, !p || n === 'game' ? 'index.html' : p); return true; }  // senza la home il gioco resta alla porta
    if (!p) { if (/[?&]demo\b/.test(qs)) return vai('game'); manda(req, res, 'home.html'); return true; }
    if (p !== n && CORTI[n]) return vai(n); if (VECCHI[n] !== undefined && VECCHI[n] !== p && (naviga(req) || !path.extname(n))) return vai(VECCHI[n]);
    manda(req, res, CORTI[p] || p); return true;
  };
};
