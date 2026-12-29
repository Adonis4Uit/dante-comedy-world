// Dante Comedy World dentro un sito Node.js: serve il gioco e tiene i salvataggi con un codice. Nessuna libreria.
// Uso nel server del sito:
//   let DANTE = null; try { DANTE = require('./dantecomedyworld/dante.js')({ dir: path.join(__dirname, 'dantecomedyworld') }); } catch (e) { console.log(e.message); }
//   ...dentro createServer, prima delle altre pagine:   if (DANTE && DANTE(req, res, reqPath)) return;
// Cartelle: <dir>/gioco = i file del gioco (si sostituiscono a ogni aggiornamento) · <dir>/salvataggi = partite dei giocatori (non si toccano).
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib'), crypto = require('crypto');
const TIPI = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.webmanifest': 'application/manifest+json; charset=utf-8', '.png': 'image/png', '.txt': 'text/plain; charset=utf-8' };
const ALFA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', FORMA = /^[A-HJ-NP-Z2-9]{8}$/, MAX_CORPO = 32 * 1024, MAX_PARTITE = 20000;
// Il gioco è un file solo: può usare soltanto sé stesso e l'indirizzo dei salvataggi.
const CSP = "default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'";

module.exports = function ({ dir, percorso = '/dantecomedyworld', log = () => { } }) {
  const GIOCO = path.join(dir, 'gioco'), PARTITE = path.join(dir, 'salvataggi'), pronti = new Map(), conta = new Map();
  fs.mkdirSync(PARTITE, { recursive: true });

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
  function corpo(req, ok, no) {
    const p = []; let n = 0, stop = false;
    req.on('data', b => { if (stop) return; n += b.length; if (n > MAX_CORPO) { stop = true; no(413, 'troppo grande'); req.resume(); } else p.push(b); });
    req.on('end', () => { if (stop) return; let o; try { o = JSON.parse(Buffer.concat(p).toString('utf8')); } catch (e) { return no(400, 'dati non validi'); } if (!o || typeof o !== 'object' || Array.isArray(o)) return no(400, 'dati non validi'); try { ok(o); } catch (e) { log('errore: ' + e.message); no(500, 'errore del server'); } });
    req.on('error', () => { });
  }
  const buoni = d => d && typeof d === 'object' && !Array.isArray(d), tempo = t => Number.isFinite(t) ? Math.min(Math.max(0, Math.floor(t)), Date.now() + 60000) : Date.now();

  function api(req, res, cosa) {
    if (cosa === 'stato' && req.method === 'GET') return json(res, 200, { ok: true });
    if (req.method !== 'POST') return json(res, 405, { err: 'metodo non valido' });
    // Solo il gioco aperto da questo sito può salvare.
    const o = req.headers.origin; let stessa = true; if (o) try { stessa = new URL(o).host === String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim(); } catch (e) { stessa = false; }
    if (req.headers['x-dante'] !== '1' || !stessa) return json(res, 403, { err: 'richiesta non permessa' });
    if (troppe(req, 'tutto', 90, 60000)) return json(res, 429, { err: 'troppe richieste' });
    const no = (c, m) => json(res, c, { err: m });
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

  function manda(req, res, nome) {
    const est = path.extname(nome); if (!/^[a-z0-9.-]+$/i.test(nome) || !TIPI[est]) { res.writeHead(404, testa({ 'Content-Type': 'text/plain; charset=utf-8' })); return res.end('Pagina non trovata'); }
    const f = path.join(GIOCO, nome);
    fs.stat(f, (e, st) => {
      if (e || !st.isFile()) { res.writeHead(404, testa({ 'Content-Type': 'text/plain; charset=utf-8' })); return res.end(nome === 'index.html' ? 'Dante Comedy World non è ancora stato caricato.' : 'Pagina non trovata'); }
      const segno = `"${st.size.toString(36)}-${Math.floor(st.mtimeMs).toString(36)}"`, H = testa({ 'Content-Type': TIPI[est], ETag: segno, Vary: 'Accept-Encoding', 'Cache-Control': est === '.png' ? 'public, max-age=86400' : 'no-cache' }); if (est === '.html') H['Content-Security-Policy'] = CSP;
      if (req.headers['if-none-match'] === segno) { res.writeHead(304, H); return res.end(); }
      const ae = String(req.headers['accept-encoding'] || ''), mod = est === '.png' ? '' : /\bbr\b/.test(ae) ? 'br' : /\bgzip\b/.test(ae) ? 'gzip' : '', k = nome + mod, v = pronti.get(k);
      const via = b => { if (mod) H['Content-Encoding'] = mod; H['Content-Length'] = b.length; res.writeHead(200, H); res.end(req.method === 'HEAD' ? undefined : b); };
      if (v && v.segno === segno) return via(v.b);
      fs.readFile(f, (e2, b) => {
        if (e2) { res.writeHead(500, testa({})); return res.end(); } const fatto = (e3, z) => { if (e3) { res.writeHead(500, testa({})); return res.end(); } pronti.set(k, { segno, b: z }); via(z); };
        if (mod === 'br') zlib.brotliCompress(b, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9 } }, fatto); else if (mod === 'gzip') zlib.gzip(b, { level: 9 }, fatto); else fatto(null, b);
      });
    });
  }

  return function (req, res, reqPath) {
    const basso = reqPath.toLowerCase(); if (basso !== percorso && !basso.startsWith(percorso + '/')) return false;
    // /DanteComedyWorld e simili portano tutti allo stesso indirizzo.
    if (reqPath === percorso || !reqPath.startsWith(percorso + '/')) { res.writeHead(302, { Location: percorso + (basso === percorso ? '/' : basso.slice(percorso.length)) }); res.end(); return true; }
    const p = reqPath.slice(percorso.length + 1);
    if (p.startsWith('api/')) { api(req, res, p.slice(4)); return true; }
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, testa({})); res.end(); return true; }
    manda(req, res, p || 'index.html'); return true;
  };
};
