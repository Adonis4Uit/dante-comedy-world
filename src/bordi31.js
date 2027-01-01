// I bordi del terreno nel 2.5D e nella Rubber hose (0.1.31): dove il terreno finisce lo spigolo è tondo e il fianco segue il materiale, a sbuffi per le nuvole, smussato per la roccia, appena mosso per muri e assi.
// Ogni pezzo di bordo si prepara una volta sola su una tela piccola, poi si timbra. È solo disegno: dove si cammina resta com'era.
import { g, save, svuota, fine9 } from './core.js';

const M31 = 7, PEZZI31 = new Map(); let Z31 = 5; svuota.push(() => PEZZI31.clear());
// Sul computer i pezzi si preparano fini quanto lo schermo.
const finezza31 = () => { const z = Math.max(5, fine9); if (z !== Z31) { Z31 = z; PEZZI31.clear(); } };
// raggio dello spigolo, ampiezza del fianco, tipo di onda
const MATERIA31 = { paradiso: [8, 2.6, 'nube'], cocito: [5, 1.1, 'onda'], pista: [5, 1, 'onda'], limbo: [4, .45, 'onda'], avarizia: [5, .9, 'onda'], posta: [4, .4, 'onda'], biblioteca: [4, .35, 'onda'], teatro: [4, .35, 'onda'], silenzio: [4, .45, 'onda'], tetti: [4, .5, 'onda'], cucina: [4, .4, 'onda'], autogrill: [4, .4, 'onda'], giostra: [5, .6, 'onda'], mercato: [5, .6, 'onda'], sabbia: [7, 1.3, 'onda'], lussuria: [7, 1.5, 'onda'], gola: [7, 1.7, 'onda'], amore: [7, 1.4, 'onda'] }, ROCCIA31 = [6, 1.35, 'onda'];
// Quanto sporge il fianco a una certa altezza. L'onda si ripete ogni tre mattonelle: così i pezzi si attaccano sempre.
const onda31 = (m, y, lato) => { const u = (((y % 48) + 48) % 48) / 48 * 6.28318, f = lato < 0 ? .9 : 2.6; return m[2] === 'nube' ? m[1] * (Math.abs(Math.sin(u * 2 + f)) * 1.5 - .25) : m[1] * (Math.sin(u * 2 + f) * .6 + Math.sin(u * 3 + f * 2.3) * .4); };
// Il contorno di una mattonella: punti del fianco da sopra a sotto. y0 = dove comincia (la cima dell'erba se è in alto), con gli spigoli tondi solo dove c'è aria.
function fianco31(m, lato, y0, y1, riga, su, giu) {
  const R = m[0], P = [], x = lato < 0 ? 0 : 16; for (let y = y0; ; y = Math.min(y1, y + 1)) {
    const a = su ? y - y0 : 99, b = giu ? y1 - y : 99, d = Math.min(a, b), tondo = d < R ? R - Math.sqrt(Math.max(0, R * R - (R - d) * (R - d))) : 0, k = Math.min(1, d / R); P.push([x + lato * (onda31(m, riga * 16 + y, lato) * k - tondo), y]); if (y >= y1) break;
  } return P;
}
// bordo31(biome, k, riga, lati, sopra, chiave, dipingi, rifinisci): lati = {s, d, su, giu}. Restituisce la tela pronta con il suo margine.
export function bordo31(bio, k, riga, L, sopra, n, dipingi, rifinisci) {
  finezza31();
  const r6 = ((riga % 6) + 6) % 6, ch = [bio, k, r6, L.s ? 1 : 0, L.d ? 1 : 0, L.su ? 1 : 0, L.giu ? 1 : 0, n].join(); let c = PEZZI31.get(ch); if (c) return c; if (PEZZI31.size > 700) PEZZI31.clear();
  const m = MATERIA31[bio] || ROCCIA31, y0 = L.su ? (sopra > 4 ? -4 : -3) : 0, su9 = L.su ? -sopra - M31 : y0, y1 = 16, larg = 16 + M31 * 2, alt = 16 + sopra + M31 * 2; c = document.createElement('canvas'); c.width = larg * Z31; c.height = alt * Z31; c.sopra31 = sopra; const q = c.getContext('2d'); q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.scale(Z31, Z31); q.translate(M31, sopra + M31);
  const S = L.s ? fianco31(m, -1, y0, y1, riga, L.su, L.giu) : [[-.1, y0 - 4], [-.1, y1 + (L.giu ? 0 : .1)]], D = L.d ? fianco31(m, 1, y0, y1, riga, L.su, L.giu) : [[16.1, y0 - 4], [16.1, y1 + (L.giu ? 0 : .1)]];
  const giro = (p, pieno) => { p.beginPath(); p.moveTo(S[0][0] - (L.s ? 1.2 : 0), su9); S.forEach(([x, y]) => p.lineTo(x, y)); if (L.giu) { const a = S[S.length - 1][0], b = D[D.length - 1][0]; for (let i = 1; i < 8; i++) { const x = a + (b - a) * i / 8, f = Math.min(1, Math.min(x - a + (L.s ? 0 : 9), b - x + (L.d ? 0 : 9)) / 4); p.lineTo(x, y1 + onda31(m, k * 16 + x, 1) * .55 * f); } } [...D].reverse().forEach(([x, y]) => p.lineTo(x, y)); p.lineTo(D[0][0] + (L.d ? 1.2 : 0), su9); if (pieno) p.closePath(); };
  q.save(); giro(q, 1); q.clip(); dipingi(q); q.restore(); if (rifinisci) rifinisci(q, { S: L.s ? S : null, D: L.d ? D : null, m, y0, y1, giu: () => { q.beginPath(); const a = S[S.length - 1][0], b = D[D.length - 1][0]; q.moveTo(a, y1); for (let i = 1; i < 8; i++) { const x = a + (b - a) * i / 8, f = Math.min(1, Math.min(x - a + (L.s ? 0 : 9), b - x + (L.d ? 0 : 9)) / 4); q.lineTo(x, y1 + onda31(m, k * 16 + x, 1) * .55 * f); } q.lineTo(b, y1); } });
  PEZZI31.set(ch, c); return c;
}
// Il timbro: la parte alta si stira quando il terreno balla, il resto sta fermo.
export function timbra31(c, X, Y, su9 = 0) {
  const s = c.sopra31, w = c.width / Z31, h = c.height / Z31; if (!su9) { g.drawImage(c, X - M31, Y - s - M31, w, h); return; }
  const t = s + M31 + 9; g.drawImage(c, 0, 0, c.width, t * Z31, X - M31, Y - s - M31 - su9, w, t + su9); g.drawImage(c, 0, t * Z31, c.width, c.height - t * Z31, X - M31, Y + 9, w, h - t);
}
export const tratto31 = (q, P) => { q.beginPath(); P.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); };
export const secchi31 = () => !!save.spigoli31;

// Chi conta come terreno quando si decide dove arrotondare: anche i blocchi pieni appoggiati di fianco.
export const pieno31 = (wd, x, y) => { const c = wd.at(x, y); return c === '#' || c !== '.' && c !== '=' && wd.isSolid(x, y); };
// Il buio dentro alla terra: cresce con la distanza dall'aria, sfumato, senza quadrati. Il conto si rifà una volta al secondo.
const VELI31 = new Map(); svuota.push(() => VELI31.clear());
const prof31 = (wd, x, y) => { if (x < 0 || x >= wd.w || y >= wd.h) return 5; if (wd.at(x, y) !== '#') return 0; let m = 6; for (let d = -3; d <= 3; d++) { const a = Math.abs(d); if (a >= m) continue; let n = 0; while (n + a < m && y - n >= 0 && (x + d < 0 || x + d >= wd.w || wd.at(x + d, y - n) === '#')) n++; if (n + a < m) m = n + a; } return m; };
function angolo31(wd, x, y) { const T = wd.t >> 6; let C = wd.buio31; if (!C || C.T !== T) C = wd.buio31 = { T, P: new Map(), A: new Map() }; const k = x * 4096 + y; let v = C.A.get(k); if (v !== undefined) return v; v = 0; for (const [a, b] of [[-1, -1], [0, -1], [-1, 0], [0, 0]]) { const q = (x + a) * 4096 + y + b; let p = C.P.get(q); if (p === undefined) { p = prof31(wd, x + a, y + b); C.P.set(q, p); } v += p; } v = Math.round(v) / 4; C.A.set(k, v); return v; }
export function buio31(wd, tx, ty, X, Y, col, forza, tetto) {
  const V = [angolo31(wd, tx, ty), angolo31(wd, tx + 1, ty), angolo31(wd, tx, ty + 1), angolo31(wd, tx + 1, ty + 1)].map(v => Math.max(0, Math.round((v - 1) * 4) / 4)); if (!(V[0] + V[1] + V[2] + V[3])) return; const k = col + forza + '|' + V.join(); let c = VELI31.get(k);
  if (!c) { if (VELI31.size > 900) VELI31.clear(); c = document.createElement('canvas'); c.width = c.height = 32; const q = c.getContext('2d'), I = q.createImageData(32, 32), [r, gg, b] = col; for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const u = (x + .5) / 32, w = (y + .5) / 32, v = (V[0] * (1 - u) + V[1] * u) * (1 - w) + (V[2] * (1 - u) + V[3] * u) * w, i = (y * 32 + x) * 4; I.data[i] = r; I.data[i + 1] = gg; I.data[i + 2] = b; I.data[i + 3] = Math.min(tetto, v * forza) * 255 + (x * 7 + y * 13 & 3) * .25; } q.putImageData(I, 0, 0); VELI31.set(k, c); }
  g.drawImage(c, X, Y, 16, 16);
}

// Dove un terreno più basso tocca il fianco di uno più alto: il suo manto sale sul muro con un lembo tondo, invece di finire tagliato. lato: -1 = il vicino basso è a sinistra, 1 = a destra.
export function lembo31(bio, kk, lato, sopra, n, X, Y, dipingi, ink) {
  finezza31();
  const ch = ['l', bio, kk, lato, n].join(); let c = PEZZI31.get(ch); if (!c) {
    c = document.createElement('canvas'); c.width = 12 * Z31; c.height = (16 + sopra + 4) * Z31; const q = c.getContext('2d'); q.imageSmoothingEnabled = true; q.scale(Z31, Z31); q.translate(lato < 0 ? 0 : 12, sopra + 2); if (lato > 0) q.scale(-1, 1);
    // Qui x = 0 è la riga di confine e si cresce dentro al muro.
    const w = 6.2 + (kk * 7 % 5) * .45, h = 10.5 + (kk * 3 % 4) * .8, giro = () => { q.beginPath(); q.moveTo(0, -sopra - 2); q.lineTo(w * .62, -sopra - 2); q.lineTo(w * .78, -2); q.bezierCurveTo(w * 1.12, 2, w * 1.02, h * .62, w * .52, h * .86); q.quadraticCurveTo(w * .2, h * 1.02, 0, h); };
    q.save(); giro(); q.closePath(); q.clip(); q.save(); if (lato > 0) q.scale(-1, 1); dipingi(q, lato > 0 ? -16 : 0); q.restore(); q.restore();
    q.globalCompositeOperation = 'source-atop'; q.lineJoin = q.lineCap = 'round'; if (ink) { q.strokeStyle = ink; q.lineWidth = 2.6; giro(); q.stroke(); } else for (const [l, a] of [[4.5, .1], [2.6, .16], [1.1, .3]]) { q.strokeStyle = `rgba(10,2,18,${a})`; q.lineWidth = l; giro(); q.stroke(); }
    c.sopra31 = sopra; PEZZI31.set(ch, c);
  }
  g.drawImage(c, lato < 0 ? X : X + 4, Y - sopra - 2, 12, 20 + sopra);
}
