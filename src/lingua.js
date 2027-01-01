// Le lingue (0.1.27). Nel codice si scrive in italiano; quando si costruisce il gioco, tools/lingue/lingue.mjs mette al posto di ogni testo una chiamata a trM (menu) o trG (gioco), con il numero della riga inglese.
// Menu e gioco si scelgono a parte. La scelta vale da quando il gioco si apre: per cambiarla si ricarica la pagina, così anche le tabelle scritte all'inizio cambiano.
const EN9 = /*EN9*/[];
const scelte27 = (() => { const v = {}; try { const s = JSON.parse(localStorage.getItem('dcw1') || '{}'); v.m = s.linguaM; v.g = s.linguaG; } catch (e) { /* senza memoria: italiano */ } const q = /[?&]lang=(it|en)\b/.exec(location.search); if (q) { v.m = v.g = q[1]; v.chiesta = q[1]; } return v; })();
const menuEN = EN9.length && scelte27.m === 'en', giocoEN = EN9.length && scelte27.g === 'en';
export const LINGUE27 = [{ v: 'it', n: 'ITALIANO' }, { v: 'en', n: 'ENGLISH' }];
export const inglese = () => giocoEN, menuInglese = () => menuEN, chiestaDalSito = () => scelte27.chiesta;
const metti27 = (i, E) => EN9[i].replace(/\{(\d)\}/g, (m, n) => E[n]);
export const trM = (i, s) => menuEN ? EN9[i] : s, trG = (i, s) => giocoEN ? EN9[i] : s;
export const trMx = (i, s, e) => menuEN ? metti27(i, e()) : s(), trGx = (i, s, e) => giocoEN ? metti27(i, e()) : s();
// Per i testi minuscoli, che il costruttore non riconosce da solo: le due lingue si scrivono sul posto. dueM segue la lingua dei menu, dueG quella del gioco.
export const dueM = (it, en) => menuEN ? en : it, dueG = (it, en) => giocoEN ? en : it;
