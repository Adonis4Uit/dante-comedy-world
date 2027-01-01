// Le lezioni della palestra non coprono più il gioco (0.1.31). Telefono in piedi: un cartello sopra, al posto della copertina. Altrove: una striscia bassa sulla terra, che dopo un po' si stringe ai soli tasti e poi si riapre.
import { g, Z, W, H, buf, rect, text, panel, app, save, clamp } from './core.js';
import { ricco, tasto, tastoW } from './quadri.js';
import { Play } from './scenes.js';
import { el } from './pelle.js';
import { icona9 } from './barra.js';

const APERTA31 = 480, PAG31 = 220, DIRE31 = ['COMINCIAMO.', 'CORAGGIO.', 'PIANO COL COLLO.', 'È UN LIBRO, NON MORDE.', 'CON EDUCAZIONE.', 'RESPIRA.', 'TRE. CONTA BENE.', 'TOCCA A ME. SPERO.', 'OGNI COSA AL SUO POSTO.', 'IO NON C\'ENTRO.'];
// La lezione di adesso: testo, numero, quante sono.
export function adesso31(gm, L) { const k = gm.lez, q = k && L[k.i]; return q ? { s: q[0], i: k.i, n: L.length, ok: k.ok > 0, k } : null; }
const fuori31 = () => !!app.cartello && !save.lezioni31;
// Quanto è grande il testo perché ci stia tutto.
function misura31(s, w, h, prove) { for (const z of prove) if (ricco(s, 0, 0, w / z, 'w', true) * z <= h) return z; return prove[prove.length - 1]; }

// Una lezione lunga si divide in pagine da due righe, così la striscia non sale mai sopra ai piedi.
function pagine31(s, w) { const P = []; let q = ''; for (const p of s.split(' ')) { const n = q ? q + ' ' + p : p; if (q && ricco(n, 0, 0, w, 'w', true) > 22) { P.push(q); q = p; } else q = n; } P.push(q); return P; }

// ---------- dentro allo schermo: la striscia in basso, sulla terra; sul telefono sdraiato sta fra la croce e i tasti ----------
export function striscia31(gm, q) {
  if (fuori31()) { gm.les31 = null; return; } const k = q.k, tra = app.tocco && !app.ritto, X = tra ? 50 : 5, L = tra ? 224 : W - 10, z = .8, w = (L - 20) / z; if (k.visto31 !== k.i) { k.visto31 = k.i; k.t31 = 0; } k.t31++;
  const P = pagine31(q.s, w), aperta = Math.max(APERTA31, P.length * PAG31 * 2), giro = k.t31 % (aperta + 780), piccola = !q.ok && save.lezioni31 !== 'ferma' && giro > aperta, tasti = [...new Set((q.s.match(/\{\w+\}/g) || []).map(t => t.slice(1, -1)))]; k.aperta31 = aperta;
  if (piccola) { const w = Math.max(30, tasti.reduce((a, t) => a + tastoW(t) + 4, 0) + 22), x = X, y = H - 20; panel(x, y, w, 18, 'y', 'n'); let u = x + 6; for (const t of tasti) { tasto(t, u, y + 3); u += tastoW(t) + 4; } text('?', x + w - 13, y + 5, (k.t31 >> 4) & 1 ? 'y' : 'w'); gm.les31 = [x, y, w, 18]; return; }
  const n = Math.floor(giro / PAG31) % P.length, h = 28, y = H - 1 - h * (q.ok ? 1 : Math.min(1, giro / 10)), alto = ricco(P[n], 0, 0, w, 'w', true) * z; g.save(); g.globalAlpha = .96; panel(X, y, L, h, 'y', 'n'); g.globalAlpha = 1; g.translate(X + 10, y + (h - alto) / 2 + .5); g.scale(z, z); ricco(P[n], 0, 0, w, q.ok ? 'g' : 'w'); g.restore();
  for (let i = 0; i < q.n; i++) rect(X + L / 2 - q.n * 4 + i * 8, y, 5, 2, i < q.i || (i === q.i && q.ok) ? 'g' : i === q.i ? 'y' : 'd'); if (P.length > 1) for (let i = 0; i < P.length; i++) rect(X + L - 8, y + 8 + i * 6, 3, 4, i === n ? 'y' : 'd'); gm.les31 = [X, y, L, h];
}
// Un tocco sulla striscia piccola la riapre.
export function tocca31(gm, x, y) { const r = gm.les31, k = gm.lez; if (!r || !k || x < r[0] - 6 || x > r[0] + r[2] + 6 || y < r[1] - 8) return false; { const a = k.aperta31 || APERTA31; k.t31 = k.t31 % (a + 780) > a ? 0 : a + 1; } return true; }

// ---------- fuori dallo schermo: il cartello sopra, telefono in piedi ----------
const LARGO31 = 240;
export function cartello31(trova) {
  const c = el('cartello'), s = app.scene, q = fuori31() && s instanceof Play && s.def.palestra && !s.win ? trova(s) : null; if (!q) { if (app.acceso31) { c.style.display = 'none'; app.acceso31 = false; } return; }
  const { w, h } = app.cartello, alto = clamp(Math.round(h * LARGO31 / w), 50, 170), zz = 4; if (c.width !== LARGO31 * zz || c.height !== alto * zz) { c.width = LARGO31 * zz; c.height = alto * zz; } if (!app.acceso31) { c.style.display = 'block'; app.acceso31 = true; }
  const t = s.t, k = q.k; if (k.visto31 !== k.i) { k.visto31 = k.i; k.t31 = 0; } k.t31++; const d = c.getContext('2d'); g.save(); g.setTransform(Z, 0, 0, Z, 0, 0); g.globalAlpha = 1; rect(0, 0, LARGO31, alto, '#140c18'); panel(3, 3, LARGO31 - 7, alto - 8, q.ok ? 'g' : 'y', 'n');
  text('LEZIONE ' + (q.i + 1) + ' DI ' + q.n, 12, 12, q.ok ? 'g' : 'y'); for (let i = 0; i < q.n; i++) rect(LARGO31 - 14 - (q.n - i) * 9, 13, 6, 5, i < q.i || (i === q.i && q.ok) ? 'g' : i === q.i ? ((t >> 4) & 1 ? 'w' : 'y') : 'd');
  const viso = alto > 84 ? 44 : 30, tx = 12 + viso + 10, tw = LARGO31 - tx - 12, th = alto - 42, z = misura31(q.s, tw, th, [1.5, 1.35, 1.2, 1.08, 1, .9, .8, .7]); icona9({ f: 'ritratti/virgilio' + (q.ok ? 4 : 0), col: 'u' }, 12, 27, viso, viso * .86); g.save(); g.translate(tx, 29 + Math.max(0, (th - ricco(q.s, 0, 0, tw / z, 'w', true) * z) / 2)); g.scale(z, z); ricco(q.s, 0, 0, tw / z, q.ok ? 'g' : 'w'); g.restore();
  if (alto > 92) { const f = q.ok ? 'BRAVO!' : DIRE31[q.i] || ''; text(f, 12, alto - 18, 'c'); }
  g.restore(); d.imageSmoothingEnabled = true; d.imageSmoothingQuality = 'high'; d.drawImage(buf, 0, 0, LARGO31 * Z, alto * Z, 0, 0, c.width, c.height);
}
