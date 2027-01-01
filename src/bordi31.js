// I bordi del terreno nel 2.5D e nella Rubber hose (0.1.31): dove il terreno finisce lo spigolo è tondo e il fianco segue il materiale, a sbuffi per le nuvole, smussato per la roccia, appena mosso per muri e assi.
// Ogni pezzo di bordo si prepara una volta sola su una tela piccola, poi si timbra. È solo disegno: dove si cammina resta com'era.
import { g, save, svuota } from './core.js';

const M31 = 6, Z31 = 5, PEZZI31 = new Map(); svuota.push(() => PEZZI31.clear());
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
  const r6 = ((riga % 6) + 6) % 6, ch = [bio, k, r6, L.s ? 1 : 0, L.d ? 1 : 0, L.su ? 1 : 0, L.giu ? 1 : 0, n].join(); let c = PEZZI31.get(ch); if (c) return c; if (PEZZI31.size > 700) PEZZI31.clear();
  const m = MATERIA31[bio] || ROCCIA31, y0 = L.su ? -sopra : 0, y1 = 16, larg = 16 + M31 * 2, alt = 16 + sopra + M31 * 2; c = document.createElement('canvas'); c.width = larg * Z31; c.height = alt * Z31; c.sopra31 = sopra; const q = c.getContext('2d'); q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.scale(Z31, Z31); q.translate(M31, sopra + M31);
  const S = L.s ? fianco31(m, -1, y0, y1, riga, L.su, L.giu) : [[-.1, y0 - 4], [-.1, y1 + (L.giu ? 0 : .1)]], D = L.d ? fianco31(m, 1, y0, y1, riga, L.su, L.giu) : [[16.1, y0 - 4], [16.1, y1 + (L.giu ? 0 : .1)]];
  const giro = (p, pieno) => { p.beginPath(); S.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); if (L.giu) { const a = S[S.length - 1][0], b = D[D.length - 1][0]; for (let i = 1; i < 8; i++) { const x = a + (b - a) * i / 8, f = Math.min(1, Math.min(x - a + (L.s ? 0 : 9), b - x + (L.d ? 0 : 9)) / 4); p.lineTo(x, y1 + onda31(m, k * 16 + x, 1) * .55 * f); } } [...D].reverse().forEach(([x, y]) => p.lineTo(x, y)); if (pieno) p.closePath(); };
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
