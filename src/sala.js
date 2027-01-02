// La sala del computer (0.1.22): sugli schermi grandi il gioco sta al centro, nitido, dentro a un cabinato dipinto che segue la copertina scelta.
// Una illustrazione per copertina (pc-<id>.webp, accanto alla pagina). Con F si gioca a tutto schermo, con + e - si cambia misura. Più qualche scherzo da scrivania.
import { W, H, save, storeSave, superG, clamp } from './core.js';
import { app } from './scenes.js';
import { skinOra, immagini, el } from './pelle.js';
import { sfx, setMute } from './audio.js';
import { dueM, menuInglese } from './lingua.js';

const NATV9 = () => window.DCWApp && window.DCWApp.schermo;
// Misure: la frazione dello schermo intero. Vuota = la decide il gioco. Finestra e schermo intero hanno ognuno la sua memoria.
export const MISURE = [['', 'OTTIMALE'], ['.5', 'PICCOLA'], ['.62', 'MEDIA'], ['.75', 'GRANDE'], ['.88', 'MOLTO GRANDE'], ['tutto', 'TUTTO LO SCHERMO']];
const chiaveM = () => app.isFull && app.isFull() ? 'misuraP' : 'misura';
export const misuraOra = () => { const v = save[chiaveM()] || ''; return v || (chiaveM() === 'misuraP' && !NATV9() ? 'tutto' : ''); };
export const nomeMisura = () => { const v = misuraOra(), q = MISURE.find(z => z[0] === v); return q ? q[1] : Math.round(+v * 100) + '%'; };
// Punti della pagina per punto del gioco. Ottimale: in 2.5D i suoi 1280x720 punti veri, a 8 e 16 bit un multiplo intero, senza mai diventare un francobollo.
export function quanto9(w, h, d) {
  const pieno = Math.min(w / W, h / H), v = misuraOra(); if (v === 'tutto') return pieno; if (v) return pieno * +v; const alto = h * d, max = Math.min(alto * .8, w * d * .66 * H / W); let t;
  if (superG()) t = Math.min(max, Math.max(alto * .64, Math.min(620, max))); else { t = Math.floor(max / 360) * 360; if (t < alto * .56) t = max * .94; } return Math.min(pieno, t / H / d);
}
export const inSala = (w, h) => !app.tocco && w >= 820 && h >= 500 && misuraOra() !== 'tutto';
export function cambiaMisura(d) { const v = misuraOra(), i = MISURE.findIndex(q => q[0] === v), n = MISURE[((i < 0 ? 0 : i) + d + MISURE.length) % MISURE.length][0]; save[chiaveM()] = n || (chiaveM() === 'misuraP' && !NATV9() ? 'auto' : ''); if (save[chiaveM()] === 'auto') save[chiaveM()] = '.75'; storeSave(); if (app.fit) app.fit(); }
function ritocca9(d) { const w = innerWidth, h = innerHeight, p = (parseFloat(el('schermo').style.width) / W || quanto9(w, h, devicePixelRatio || 1)) / Math.min(w / W, h / H), v = clamp(Math.round((p + d * .05) * 20) / 20, .4, 1); save[chiaveM()] = v >= 1 ? 'tutto' : String(v); storeSave(); app.fit(); cartelloM(dueM('Schermo ', 'Screen ') + (v >= 1 ? dueM('intero', 'full') : Math.round(v * 100) + '%')); }
let ultCa = 0; function cartelloM(s) { const q = el('misuraT'); if (!q) return; q.textContent = s; q.style.opacity = 1; clearTimeout(ultCa); ultCa = setTimeout(() => { q.style.opacity = 0; }, 1100); }

// ---------- l'illustrazione attorno ----------
const pagine9 = {}; let ultSa = '';
const carica9s = id => pagine9[id] || (pagine9[id] = new Promise(ok => { const prova = L => { if (!L.length) { ok(null); return; } const i = new Image(); i.onload = () => ok([L[0], i.naturalWidth, i.naturalHeight]); i.onerror = () => prova(L.slice(1)); i.src = L[0]; }; prova(['pc-' + id + '.webp', 'museo/pc-' + id + '.webp']); }));
// Dove sta il riquadro scuro in ogni illustrazione (sinistra, alto, destra, basso), misurato da tools/arte/sale.py.
const PC9 = /*PC9*/{"drago":[0.1967,0.2167,0.7583,0.7937],"metallo":[0.2238,0.1798,0.7729,0.7561],"paradiso":[0.2238,0.1746,0.7754,0.787],"cerchi":[0.2275,0.1901,0.7721,0.6957],"cinema":[0.2175,0.1489,0.78,0.6735],"fumetto":[0.2175,0.2307,0.7817,0.832],"ghiaccio":[0.205,0.1444,0.795,0.6242],"libro":[0.2008,0.2056,0.7942,0.7856],"neon":[0.2067,0.2483,0.7921,0.8423],"porta":[0.2367,0.2336,0.7612,0.832],"vetrata":[0.2213,0.3029,0.7767,0.8165],"miniatura":[0.2083,0.2793,0.7913,0.7996],"pirata":[0.1929,0.1761,0.8017,0.7878],"pizzeria":[0.2162,0.2108,0.7837,0.7465],"spazio":[0.2162,0.1857,0.7833,0.7576],"castello":[0.2121,0.227,0.7858,0.8084],"sala":[0.1888,0.1975,0.7708,0.7509],"cartone":[0.2075,0.1836,0.7929,0.7761]}/*FINE*/;
// Dal 0.1.28 l'illustrazione non si stira mai: resta con le sue proporzioni, riempie la finestra e al massimo si taglia ai bordi. Il gioco va a sedersi nel suo riquadro scuro.
// Quando la misura la decide il gioco il cabinato si avvicina un poco (da 1.03 a 1.15 volte il disegno intero), così lo schermo arriva quasi al 60% dell'altezza e ai bordi si perde solo un dito di disegno.
const IW28 = 2400, IH28 = 1357;
// Quanto del taglio tocca alla parte alta (0 = niente, 1 = tutto): dipende da dove sta Beatrice nel disegno.
const SU28 = { ghiaccio: .85, cinema: .85, cerchi: .9, drago: .3, metallo: .35, paradiso: .5, pizzeria: .45 };
export function piazza28(w, h, m) {
  const K = skinOra(), Q = PC9[K.pc || K.id || 'sala'] || PC9.sala, b = m + 6, qh = (Q[3] - Q[1]) * IH28, fx = clamp(W / H / ((Q[2] - Q[0]) * IW28 / qh), .965, 1.035), iw = IW28 * fx, qw = (Q[2] - Q[0]) * iw;
  const largo = Math.min(w, h * 2.05), copre = Math.max(largo / iw, h / IH28), nelBuco = s => Math.min(s * qw - 2 * b, (s * qh - 2 * b) * W / H), v = misuraOra();
  const gw = Math.min(Math.max(nelBuco(copre), v && v !== 'tutto' ? Math.min(w, h * W / H) * +v : nelBuco(copre * clamp(h * .58 * W / H / nelBuco(copre), 1.03, 1.15))), w * .88, (h - 76) * W / H), gh = gw * H / W, s = Math.max((gw + 2 * b) / qw, (gh + 2 * b) / qh);
  // Prima si mette a posto il disegno (il taglio è uguale dalle due parti, il gioco più al centro che si può), poi il gioco dentro.
  const dw = iw * s, dh = IH28 * s, cx = (Q[0] + Q[2]) / 2 * dw, cy = (Q[1] + Q[3]) / 2 * dh, x = dw >= w - 1 ? clamp(w / 2 - cx, Math.min(0, w - dw), 0) : w / 2 - cx, y = dh >= h - 1 ? clamp(clamp((h - dh) * (SU28[K.pc || K.id || 'sala'] ?? .1), 30 + gh / 2 - cy, h - 50 - gh / 2 - cy), Math.min(0, h - dh), 0) : clamp(h / 2 - cy, 30 + gh / 2 - cy, h - 50 - gh / 2 - cy);
  return { gw, gh, gx: x + cx - gw / 2, gy: y + cy - gh / 2, dw, dh, x, y };
}
// La stanza segue l'ora vera: alba, giorno, sera, notte.
const ORA9 = () => { const h = new Date().getHours() + new Date().getMinutes() / 60; return h < 5.5 || h >= 22 ? 'rgba(8,2,40,.42)' : h < 8 ? 'rgba(255,150,90,.16)' : h < 17 ? 'rgba(255,240,210,.05)' : h < 20 ? 'rgba(255,110,40,.18)' : 'rgba(60,10,70,.26)'; };
export function sala9(on, q) {
  const S = el('sala'); if (!S) return; el('gioco').classList.toggle('sala', on); if (!on) { S.style.display = 'none'; el('logoP').style.display = 'none'; return; }
  const K = skinOra(), id = K.pc || K.id || 'sala', { w, h, gx, gy, gw, gh, m } = q; S.style.display = 'block'; S.style.backgroundColor = K.fondo; el('ora').style.background = save.frame ? ORA9() : 'none';
  const C = el('quadro9'), P = q.p; C.style.display = save.frame && P ? 'block' : 'none';
  if (save.frame && P) {
    const vuoto = P.x > 1 || P.y > 1 || P.x + P.dw < w - 1 || P.y + P.dh < h - 1; Object.assign(C.style, { left: P.x + 'px', top: P.y + 'px', width: P.dw + 'px', height: P.dh + 'px' });
    // Se la finestra è molto larga o molto alta, dietro c'è lo stesso disegno, scuro e sfocato, e i bordi sfumano.
    const sf = 'linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent)', sg = 'linear-gradient(transparent,#000 8%,#000 92%,transparent)'; C.style.webkitMaskImage = C.style.maskImage = P.x > 1 || P.x + P.dw < w - 1 ? sf : P.y > 1 || P.y + P.dh < h - 1 ? sg : 'none';
    const chi = id + (vuoto ? '+' : ''); if (ultSa !== chi) { ultSa = chi; carica9s(id).then(r => { if (ultSa !== chi || !r) return; C.style.backgroundImage = `url("${r[0]}")`; S.style.setProperty('--dietro', vuoto ? `url("${r[0]}")` : 'none'); }); }
  }
  const L = el('logoP'), su = gy - m, viv = id === 'cartone' && immagini.logo_cartone ? immagini.logo_cartone : immagini.logo, lh = Math.min(su * .9, h * .2, 230), lw = lh * (viv === immagini.logo ? 680 / 251 : viv.naturalWidth / viv.naturalHeight || 2); if (su > 62 && immagini.logo && !save.frame) { if (!L.src || L.dataset.k !== id) { L.src = viv.src; L.dataset.k = id; } Object.assign(L.style, { display: 'block', left: (w - lw) / 2 + 'px', top: Math.max(2, (su - lh) / 2) + 'px', width: lw + 'px', height: lh + 'px' }); } else L.style.display = 'none';
  const I = el('interruttore'); Object.assign(I.style, { left: gx + gw - 40 + 'px', top: gy + gh + m + 7 + 'px' });
}

// ---------- scherzi da scrivania ----------
// L'interruttore: si spegne lo schermo come un vecchio televisore. Si riaccende toccandolo di nuovo o con un tasto.
let spento9 = false;
export function interruttore9() {
  spento9 = !spento9; const v = el('nero'), I = el('interruttore'); I.classList.toggle('giu', spento9); I.setAttribute('aria-pressed', spento9); sfx('scatto'); v.className = spento9 ? 'spegne' : 'accende'; app.fermo = spento9 || boss9; setMute(spento9 || boss9 || save.mute); if (!spento9) setTimeout(() => { if (!spento9) v.className = ''; }, 420);
}
// Arriva il capo: un foglio di calcolo finto, serissimo a prima vista.
let boss9 = false; const RIG9 = menuInglese() ? [['Expense item', 'Jan', 'Feb', 'Mar', 'Total'], ['Iambic pentameters', '1,204', '1,311', '1,422', '3,937'], ['Faintings (refunds)', '48', '51', '66', '165'], ['Lantern oil', '12.40', '12.40', '89.00', '113.80'], ['Flatbreads', '31', '44', '102', '177'], ['Guitar strings', '6', '6', '60', '72'], ['Ruined robes', '3', '4', '9', '16'], ['Charon consulting', '1 obol', '1 obol', '2 obols', '4 obols'], ['Third-party damage (Lucifer)', '-', '-', 'n/a', '#RHYME!'], ['Total tercets', '1,301', '1,413', '1,640', '4,354']] : [['Voce di spesa', 'Gen', 'Feb', 'Mar', 'Totale'], ['Endecasillabi', '1.204', '1.311', '1.422', '3.937'], ['Svenimenti (rimborsi)', '48', '51', '66', '165'], ['Olio per lanterna', '12,40', '12,40', '89,00', '113,80'], ['Schiacciate', '31', '44', '102', '177'], ['Corde di chitarra', '6', '6', '60', '72'], ['Tonache rovinate', '3', '4', '9', '16'], ['Consulenza Caronte', '1 obolo', '1 obolo', '2 oboli', '4 oboli'], ['Danni a terzi (Lucifero)', '-', '-', 'n.d.', '#RIMA!'], ['Totale terzine', '1.301', '1.413', '1.640', '4.354']];
export function capo9() {
  boss9 = !boss9; let q = el('foglio'); if (boss9 && !q) { q = document.createElement('div'); q.id = 'foglio'; q.innerHTML = '<header>Bilancio_trimestrale_definitivo_v7 (2).xls</header><nav><span>File</span><span>Modifica</span><span>Inserisci</span><span>Formato</span><span>Dati</span><span>Sospira</span></nav><p><i>fx</i>=SOMMA(NEL.MEZZO; DEL.CAMMIN; DI.NOSTRA.VITA)</p><table><tr><th></th>' + 'ABCDE'.split('').map(c => `<th>${c}</th>`).join('') + '</tr>' + Array.from({ length: 24 }, (_, i) => `<tr><th>${i + 1}</th>${Array.from({ length: 5 }, (_, k) => `<td>${(RIG9[i] || [])[k] || ''}</td>`).join('')}</tr>`).join('') + '</table><footer>' + dueM('Foglio 1 · Foglio 2 · Foglio che nessuno apre <em>Premi F9 quando il capo se n\'è andato</em>', 'Sheet 1 · Sheet 2 · Sheet nobody opens <em>Press F9 when the boss has gone</em>') + '</footer>'; q.addEventListener('click', capo9); document.body.append(q); }
  if (q) q.style.display = boss9 ? 'flex' : 'none'; document.title = boss9 ? dueM('Bilancio trimestrale', 'Quarterly report') : 'Dante Comedy World'; app.fermo = boss9 || spento9; setMute(boss9 || spento9 || save.mute); if (!boss9) sfx('ok');
}
export function tastiSala(e) {
  if (app.tocco || e.repeat && !['+', '-'].includes(e.key)) return false; if (e.code === 'F9') { capo9(); return true; } if (boss9) { if (e.code === 'Escape') capo9(); return true; } if (spento9) { interruttore9(); return true; }
  if (e.ctrlKey || e.metaKey || e.altKey) return false; if (e.key === '+' || e.code === 'NumpadAdd') { ritocca9(1); return true; } if (e.key === '-' || e.code === 'NumpadSubtract') { ritocca9(-1); return true; }
  if (e.code === 'KeyF' && NATV9()) { save.misuraP = misuraOra() === 'tutto' ? '' : 'tutto'; storeSave(); app.fit(); cartelloM(misuraOra() === 'tutto' ? dueM('Tutto schermo', 'Full screen') : dueM('Cabinato', 'Cabinet')); return true; } return false;
}
// Il puntatore del mouse è la lanterna di Virgilio.
export function puntatore9() {
  if (app.tocco) return; try { const im = immagini.ic_lanterna; if (!im || !im.width) return; const c = document.createElement('canvas'); c.width = c.height = 40; const q = c.getContext('2d'), z = Math.min(34 / im.width, 34 / im.height); q.imageSmoothingQuality = 'high'; q.drawImage(im, 3, 3, im.width * z, im.height * z); q.fillStyle = '#000'; q.beginPath(); q.moveTo(0, 0); q.lineTo(11, 4); q.lineTo(4, 11); q.fill(); q.fillStyle = '#ffe070'; q.beginPath(); q.moveTo(2, 2); q.lineTo(8, 4.500); q.lineTo(4.500, 8); q.fill(); el('gioco').style.cursor = `url(${c.toDataURL()}) 1 1, auto`; } catch (e) { /* resta la freccia */ }
}
