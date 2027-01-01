// I disegni grandi per il computer (0.1.31): gli stessi fogli, rifatti al doppio dei punti. Stanno in file a parte (hd-*.js) che si aprono da soli solo quando serve:
// schermo grande, disegni moderni, e quel foglio davvero in scena. Finché non arrivano si vede il disegno normale. Sul telefono non esistono.
import { save, SUP, fine9, mettiHd31 } from './core.js';
const FOGLI31 = {}, CODA31 = []; let inCorso31 = 0;
export const spento31 = () => !!save.nohd31 || (navigator.deviceMemory || 8) < 4;
// Nome del file: s<n> per un foglio del 2.5D, c-<nome> per uno della Rubber hose, b-<nome> per uno sfondo o una copertina (lì la chiave è il nome del disegno).
const nome31 = i => SUP.hd && SUP.hd[i] || '';
const carica31 = (n, dir = '') => new Promise((ok, no) => { const s = document.createElement('script'); s.src = dir + (n.startsWith('gi-') ? n : 'hd-' + n) + '.js'; s.onload = () => { s.remove(); ok(); }; s.onerror = () => { s.remove(); no(); }; document.head.appendChild(s); });
async function prossimo31() {
  if (inCorso31 || !CODA31.length) return; inCorso31 = 1; const i = CODA31.shift(), n = nome31(i);
  try { const H = window.DCW_HD = window.DCW_HD || {}; if (!H[n]) { try { await carica31(n); } catch (e) { await carica31(n, 'museo/'); } } const im = new Image(); im.src = H[n][1]; await im.decode(); const b = window.createImageBitmap ? await createImageBitmap(im).catch(() => im) : im; FOGLI31[i] = [b, H[n][0]]; delete H[n]; } catch (e) { FOGLI31[i] = 0; }
  inCorso31 = 0; setTimeout(prossimo31, 60);
}
// Dà [immagine, quante volte più grande] del foglio i, oppure null.
// Sul telefono esiste solo il foglio degli eroi per il gigante (gi-*.js); tutto il resto è per gli schermi grandi.
export function hd31(i) { if (spento31() || !fine9 && !nome31(i).startsWith('gi-')) return null; const v = FOGLI31[i]; if (v) return v; if (v === undefined) { FOGLI31[i] = 0; if (nome31(i)) { CODA31.push(i); prossimo31(); } } return null; }
mettiHd31((m, k) => !m ? hd31(k) : m[0] < 0 || SUP.f['otto/' + k] ? null : hd31(m[0]));
export const contaHd31 = () => Object.values(FOGLI31).filter(Boolean).length;
