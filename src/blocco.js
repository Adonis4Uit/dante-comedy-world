// Porta chiusa a chiave: l'officina dello sviluppatore e il gestore chiedono la password.
// Nel codice c'è solo un'impronta lenta da calcolare, mai la password. È una serratura per i curiosi, non una cassaforte: il gioco gira tutto sul dispositivo.
import { save, storeSave } from './core.js';

function sha256(msg) {
  const K = [], Hh = []; let n = 2, i = 0; const fr = x => (x - Math.floor(x)) * 4294967296 | 0; while (i < 64) { let p = true; for (let f = 2; f * f <= n; f++) if (n % f === 0) { p = false; break; } if (p) { if (i < 8) Hh[i] = fr(Math.pow(n, 1 / 2)); K[i++] = fr(Math.pow(n, 1 / 3)); } n++; }
  const L = msg.length, N = ((L + 9 + 63) >> 6) << 6, m = new Uint8Array(N); m.set(msg); m[L] = 128; const dv = new DataView(m.buffer); dv.setUint32(N - 4, L * 8); const w = new Int32Array(64);
  for (let o = 0; o < N; o += 64) { for (let j = 0; j < 16; j++) w[j] = dv.getInt32(o + j * 4); for (let j = 16; j < 64; j++) { const a = w[j - 15], b = w[j - 2]; w[j] = w[j - 16] + ((a >>> 7 | a << 25) ^ (a >>> 18 | a << 14) ^ a >>> 3) + w[j - 7] + ((b >>> 17 | b << 15) ^ (b >>> 19 | b << 13) ^ b >>> 10) | 0; }
    let [a, b, c, d, e, f, q, h] = Hh; for (let j = 0; j < 64; j++) { const t1 = h + ((e >>> 6 | e << 26) ^ (e >>> 11 | e << 21) ^ (e >>> 25 | e << 7)) + (e & f ^ ~e & q) + K[j] + w[j] | 0, t2 = ((a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10)) + (a & b ^ a & c ^ b & c) | 0; h = q; q = f; f = e; e = d + t1 | 0; d = c; c = b; b = a; a = t1 + t2 | 0; }
    [a, b, c, d, e, f, q, h].forEach((v, j) => { Hh[j] = Hh[j] + v | 0; }); }
  const r = new Uint8Array(32), dr = new DataView(r.buffer); Hh.forEach((v, j) => dr.setInt32(j * 4, v)); return r;
}
export function impronta(s, sale = 'dcw-officina', giri = 60000) { const T = new TextEncoder(); let h = sha256(T.encode(sale + '|' + s)); const b = new Uint8Array(32 + 12); b.set(T.encode(sale), 32); for (let i = 0; i < giri; i++) { b.set(h); h = sha256(b); } return [...h].map(v => v.toString(16).padStart(2, '0')).join(''); }
const GIUSTA = '8c5f7700efae1f84241043ea434abc5833a5d5c07ee07fca461a7b7b19384908';
export const chiaveOk = () => save.chiave === GIUSTA;
// Finestra della password, uguale nel gioco e nel gestore.
export function chiediPassword(fatto, annulla) {
  if (chiaveOk()) { fatto(); return; } const d = document.createElement('div'); d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Password'); d.style.cssText = 'position:fixed;inset:0;z-index:99;display:grid;place-items:center;background:rgba(8,4,16,.86);font-family:ui-monospace,Menlo,Consolas,monospace;padding:16px'; const f = document.createElement('form'); f.style.cssText = 'background:#181848;border:3px solid #f8d838;outline:3px solid #000;padding:20px;width:min(340px,100%);box-sizing:border-box;color:#fcfcfc;display:grid;gap:12px';
  const E = (t, css, s) => { const e = document.createElement(t); e.style.cssText = css; if (s) e.textContent = s; f.append(e); return e; }; E('strong', 'color:#f8d838;font-size:17px', 'Solo per lo sviluppatore'); E('label', 'font-size:14px;line-height:1.4', 'Scrivi la password per entrare.').htmlFor = 'dcwpw'; const i = E('input', 'font:inherit;font-size:18px;padding:10px;border:2px solid #000;background:#fcfcfc;color:#000;width:100%;box-sizing:border-box'); i.type = 'password'; i.id = 'dcwpw'; i.autocomplete = 'off'; i.autocapitalize = 'none'; i.spellcheck = false; const e = E('div', 'min-height:20px;font-size:13px;color:#ff9c80', ''); e.setAttribute('role', 'alert');
  const r = E('div', 'display:flex;gap:10px'); for (const [s, c, tp] of [['Entra', '#d82800', 'submit'], ['Annulla', '#3c3c50', 'button']]) { const b = document.createElement('button'); b.type = tp; b.textContent = s; b.style.cssText = `flex:1;font:inherit;font-size:16px;padding:11px;border:2px solid #000;background:${c};color:#fcfcfc;cursor:pointer`; if (tp === 'button') b.onclick = () => { d.remove(); if (annulla) annulla(); }; r.append(b); }
  for (const n of ['keydown', 'keyup', 'pointerdown', 'touchstart']) d.addEventListener(n, v => v.stopPropagation()); let errori = 0;
  f.onsubmit = v => { v.preventDefault(); if (!i.value || i.disabled) return; e.textContent = 'Controllo…'; i.disabled = true; setTimeout(() => { if (impronta(i.value) === GIUSTA) { save.chiave = GIUSTA; storeSave(); d.remove(); fatto(); return; } errori++; e.textContent = 'Non è questa.'; setTimeout(() => { i.disabled = false; i.value = ''; i.focus(); }, Math.min(8000, 400 * errori * errori)); }, 40); };
  d.append(f); document.body.append(d); setTimeout(() => i.focus(), 50);
}
