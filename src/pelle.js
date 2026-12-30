// La cornice da sala giochi: insegna, pannello di pietra, fiancate e tasti disegnati a pixel.
import { FRAMES, PELLE } from './atlas.js';
import { fonte } from './core.js';
import { bigCanvas } from './scenes.js';
import { raddoppia, sedici, superG, save, storeSave } from './core.js';

export const el = id => document.getElementById(id);
export const immagini = {}; let ultInsegna = '';
export async function caricaPelle() { await Promise.all(Object.keys(PELLE).map(k => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = PELLE[k]; immagini[k] = i; }))); vestiPelle(); }
// Colonne e insegna seguono la grafica scelta: 8 o 16 bit.
const doppie = {}; let ultBit = null;
export function vestiPelle() {
  if (superG()) { if (!tagli16.lato_dante_s) { if (el('latoS').style.display === 'block') caricaTagli(); } else { if (ultBit === 's') return; ultBit = 's'; ultInsegna = ''; for (const [id, k] of [['latoS', 'lato_dante_s'], ['latoD', 'lato_virgilio_s']]) Object.assign(el(id).style, { backgroundImage: `url(${tagli16[k].src})`, imageRendering: 'auto', backgroundSize: 'cover', backgroundPosition: 'center bottom' }); return; } }
  const b = sedici(); if (b === ultBit) return; ultBit = b; ultInsegna = ''; for (const id of ['latoS', 'latoD']) Object.assign(el(id).style, { imageRendering: '', backgroundSize: '', backgroundPosition: '' }); for (const [id, k] of [['latoS', 'lato_dante'], ['latoD', 'lato_virgilio']]) el(id).style.backgroundImage = `url(${b ? (doppie[k] = doppie[k] || raddoppia(immagini[k]).toDataURL()) : PELLE[k]})`; }

// ---------- le copertine del cabinato: ognuna col suo titolo, le sue luci e la sua cornice attorno allo schermo (0.1.15) ----------
// luci: [disegno, colori]; aria = quello che si muove sopra la copertina.
export const SKIN = [
  { id: '', n: 'SALA GIOCHI', d: 'QUELLA DI SEMPRE, CON LE LAMPADINE.', luci: ['lampadine', '#ffd840', '#7c4000', '#fff8d0'], fondo: '#0c0814', aria: '' },
  { id: 'paradiso', n: 'ROCK IN PARADISO', d: 'NUVOLE ROSA, TITOLO D\'ORO E CHERUBINI CON L\'ACCENDINO.', luci: ['stelle', '#ffe060', '#ff9ccc', '#ffffff'], fondo: '#b8508c', aria: 'note' },
  { id: 'metallo', n: 'METALLO FUSO', d: 'LAVA, SCINTILLE E VIRGILIO CHE ARROSTISCE UNA SALSICCIA.', luci: ['fuoco', '#ff6a10', '#ffd040', '#fff0a0'], fondo: '#1c0a04', aria: 'braci' },
  { id: 'libro', n: 'MANOSCRITTO', d: 'MINIATURE, FOGLIA D\'ORO E LUMACHE CAVALIERE.', luci: ['perle', '#d8a020', '#a81c1c', '#fff0b0'], fondo: '#3c1c08', aria: 'oro' },
  { id: 'neon', n: 'NEON 1321', d: 'IL TRECENTO COME LO RICORDANO NEGLI ANNI OTTANTA.', luci: ['neon', '#ff3cc8', '#30d8ff', '#ffffff'], fondo: '#0c0424', aria: 'righe' },
  { id: 'fumetto', n: 'ALBO A FUMETTI', d: 'RETINO, INCHIOSTRO E UN PUGNO IN FACCIA AL LETTORE.', luci: ['nastro', '#ffd820', '#181010', '#ffffff'], fondo: '#d02018', aria: 'lampi' },
  { id: 'ghiaccio', n: 'GHIACCIO DI COCITO', d: 'STALATTITI, NEVE E UN NASO CONGELATO.', luci: ['cristalli', '#a8ecff', '#3888d8', '#ffffff'], fondo: '#0c2c50', aria: 'neve' },
  { id: 'vetrata', n: 'CATTEDRALE', d: 'VETRI COLORATI E LUCE CHE CAMBIA.', luci: ['vetri', '#e84040', '#3080f0', '#f8c820'], fondo: '#10142c', aria: 'raggi' },
  { id: 'cinema', n: 'PRIMA VISIONE', d: 'SIPARIO ROSSO, RIFLETTORI E PELLICOLA CHE CORRE.', luci: ['pellicola', '#f8f0e0', '#181414', '#ffd860'], fondo: '#181010', aria: 'fari' },
].filter(q => !q.id || PELLE['sk_' + q.id]);
export const skinOra = () => SKIN.find(q => q.id === save.skin) || SKIN[0];
export function cambiaSkin(d) { const i = SKIN.indexOf(skinOra()); save.skin = SKIN[(i + d + SKIN.length) % SKIN.length].id; ultInsegna = ''; storeSave(); if (ganciSkin.fatto) ganciSkin.fatto(); }
export const ganciSkin = { fatto: null };
// Copertina in alto: ferma. Le luci e le cose che si muovono stanno su un foglio sopra (luci9).
// Ogni copertina ha tre tagli: normale (16:9, sempre qui), larga (21:9, quando la barra grande lascia poco spazio) e alta (3:2, con la barra stretta). I due in più arrivano da copertine.js, appena servono.
export const tagli16 = {}; let attesaC = null;
export function caricaTagli() {
  if (attesaC) return attesaC; const s1 = u => new Promise((ok, no) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  return (attesaC = (async () => { if (!window.DCW_COP) { try { await s1('copertine.js'); } catch (e) { await s1('museo/copertine.js'); } } await Promise.all(Object.keys(window.DCW_COP).map(k => new Promise(r => { const i = new Image(); i.onload = () => { tagli16[k] = i; r(); }; i.onerror = r; i.src = window.DCW_COP[k]; }))); window.DCW_COP = {}; ultInsegna = ''; if (ganciSkin.fatto) ganciSkin.fatto(); })().catch(() => { /* senza rete resta il taglio normale */ }));
}
// Intera, sempre: si prende il taglio che riempie meglio e, se avanza spazio, dietro c'è la stessa immagine sfocata e scura.
function intera(q, L, w, h) {
  const F = L.filter(im => im && im.width).map(im => { const r = Math.min(w / im.width, h / im.height); return [im, r, im.width * r * im.height * r]; }).sort((a, b) => b[2] - a[2])[0]; if (!F) return false; const [im, r] = F, iw = im.width * r, ih = im.height * r; q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high';
  if (iw / w > .93 && ih / h > .93) { q.drawImage(im, 0, 0, w, h); return true; } // manca un soffio: si stira appena
  const p = document.createElement('canvas'); p.width = 24; p.height = Math.max(4, Math.round(24 * h / w)); const x = p.getContext('2d'), R = Math.max(p.width / im.width, p.height / im.height); x.imageSmoothingEnabled = true; x.drawImage(im, (p.width - im.width * R) / 2, (p.height - im.height * R) / 2, im.width * R, im.height * R); q.drawImage(p, 0, 0, w, h); q.fillStyle = 'rgba(4,0,14,.5)'; q.fillRect(0, 0, w, h);
  const X = (w - iw) / 2, Y = (h - ih) / 2; q.fillStyle = 'rgba(0,0,0,.55)'; q.fillRect(X - 3, Y - 3, iw + 6, ih + 6); q.drawImage(im, X, Y, iw, ih); return true;
}
export function insegna(cw, ch) {
  caricaTagli(); const c = el('insegna'), h = Math.min(300, Math.round(ch / (cw / 360))), K = skinOra(), key = h + '/' + K.id + (save.logo || '') + sedici() + Object.keys(tagli16).length; if (key === ultInsegna || h < 20) return; ultInsegna = key;
  c.width = 1440; c.height = h * 4; const q = c.getContext('2d'); q.scale(4, 4); const n = K.id || 'sala'; if (K.id || (save.logo !== 'primo' && tagli16.sala_t)) { if (intera(q, [K.id ? immagini['sk_' + n] : null, tagli16[n + '_w'], tagli16[n + '_t']], 360, h)) return; }
  q.imageSmoothingEnabled = false; const eroi = sedici() ? (doppie.insegna = doppie.insegna || raddoppia(immagini.insegna)) : immagini.insegna, e2 = eroi.width / 360, primo = save.logo === 'primo', alto = h < 203 ? Math.max(36, h - 122) : h - 141; q.fillStyle = '#181028'; q.fillRect(0, 0, 360, h);
  for (let i = 0; i < 40; i++) { q.fillStyle = i & 1 ? '#881400' : '#5a0c30'; q.beginPath(); const a = i / 40 * Math.PI - Math.PI, b = a + Math.PI / 40; q.moveTo(180, alto + 24); q.lineTo(180 + Math.cos(a) * 300, alto + 24 + Math.sin(a) * 300); q.lineTo(180 + Math.cos(b) * 300, alto + 24 + Math.sin(b) * 300); q.fill(); }
  q.drawImage(eroi, 0, 62 * e2, 360 * e2, 141 * e2, 0, alto, 360, 141);
  if (primo) { const y = (alto - 62) >> 1; q.drawImage(bigCanvas('DANTE COMEDY'), 19, 5 + y); q.drawImage(bigCanvas('WORLD'), 113, 33 + y); } else { const lh = Math.min(h < 203 ? alto + 32 : alto + 14, h - 8, 116), lw = lh * 680 / 251; q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(immagini.logo, 180 - lw / 2, 7, lw, lh); }
}
// Luci attorno alla copertina e allo schermo. Q = [x, y, larghezza, altezza del foglio, schermo x, y, w, h, altezza della copertina]; t cresce di 15 al secondo.
const POLV = [];
export function luci9(Q, t, scena) {
  const [ox, oy, W9, H9, sx, sy, sw, sh, ins] = Q, c = el('luci'), d = Math.min(2, devicePixelRatio || 1), K = skinOra(), [tipo, A, B, C] = K.luci; const w = Math.round(W9 * d), h = Math.round(H9 * d); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const q = c.getContext('2d'); q.setTransform(d, 0, 0, d, 0, 0); q.clearRect(0, 0, W9, H9);
  const X = sx - ox, Y = sy - oy, m = Math.max(5, Math.min(X, 16)), punto = (x, y, r, col) => { q.fillStyle = col; q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); };
  // La fascia tra lo schermo e il bordo.
  q.fillStyle = K.fondo; q.fillRect(X - m, Y - m, sw + m * 2, m); q.fillRect(X - m, Y + sh, sw + m * 2, m); q.fillRect(X - m, Y, m, sh); q.fillRect(X + sw, Y, m, sh); q.strokeStyle = '#000'; q.lineWidth = 1.5; q.strokeRect(X - .75, Y - .75, sw + 1.5, sh + 1.5);
  // Il giro: p(s) dà il punto a distanza s lungo il bordo.
  const giro = (x, y, a, b) => { const L = 2 * (a + b); return [L, s => { s = (s % L + L) % L; return s < a ? [x + s, y, 0] : s < a + b ? [x + a, y + s - a, 1] : s < 2 * a + b ? [x + a - (s - a - b), y + b, 2] : [x, y + b - (s - 2 * a - b), 3]; }]; };
  const RT = [giro(X - m / 2, Y - m / 2, sw + m, sh + m)]; if (ins > 40) RT.push(giro(5, 5, W9 - 10, ins - 9)); const forte = scena && scena.p && (scena.p.inv > 0 || scena.boss) ? 2 : 1, tt = t * forte;
  RT.forEach(([L, p], g) => {
    const passo = m > 9 ? 17 : 13, n = Math.round(L / passo), z = L / n, r = g ? 2.6 : Math.min(3.4, m * .3);
    if (tipo === 'lampadine') for (let i = 0; i < n; i++) { const [x, y] = p(i * z), on = (i + (tt >> 2)) % 3 !== 0; punto(x, y, r + 1.3, '#000'); punto(x, y, r, on ? A : B); if (on) { q.globalAlpha = .28; punto(x, y, r + 3, A); q.globalAlpha = 1; punto(x - r * .3, y - r * .3, r * .4, C); } }
    else if (tipo === 'stelle') for (let i = 0; i < n; i++) { const [x, y] = p(i * z + tt * .25), v = .55 + .45 * Math.sin(tt * .22 + i * 1.7), R = r * (1 + v * .7); q.fillStyle = i % 3 ? A : B; q.globalAlpha = .4 + v * .6; q.beginPath(); for (let k = 0; k < 8; k++) { const a = k * .7854 + tt * .02, o = k & 1 ? R * .4 : R * 1.25; q.lineTo(x + Math.cos(a) * o, y + Math.sin(a) * o); } q.fill(); q.globalAlpha = 1; if (v > .9) punto(x, y, r * .5, C); }
    else if (tipo === 'fuoco') { for (let i = 0; i < n * 2; i++) { const [x, y] = p(i * z / 2), v = Math.sin(i * .55 - tt * .35) * .5 + .5, u = Math.sin(i * 2.3 + tt * .7) * .5 + .5; q.globalAlpha = .35 + v * .5; punto(x, y - u * 1.6, r * (.9 + v * .7), v > .6 ? B : A); } q.globalAlpha = 1; for (let i = 0; i < 5; i++) { const [x, y] = p(tt * 3 + i * L / 5); punto(x, y, r * .8, C); } }
    else if (tipo === 'perle') for (let i = 0; i < n; i++) { const [x, y, l] = p(i * z), on = (i - (tt >> 2) % 12 + 1200) % 12 === 0; if (i % 4 === 0) { q.save(); q.translate(x, y); q.rotate(.7854); q.fillStyle = '#000'; q.fillRect(-r - 1, -r - 1, r * 2 + 2, r * 2 + 2); q.fillStyle = B; q.fillRect(-r, -r, r * 2, r * 2); q.restore(); } else { punto(x, y, r * .85 + .8, '#000'); punto(x, y, r * .85, A); } punto(x - r * .25, y - r * .3, r * (on ? .8 : .3), C); void l; }
    else if (tipo === 'neon') { q.lineCap = 'round'; for (const [col, off, lar] of [[A, 0, 1], [B, L / 2, 1]]) { for (let i = 0; i < 26; i++) { const [x, y] = p(off + tt * 4 + i * L / 60); q.globalAlpha = .12 + i / 26 * .88; punto(x, y, r * (.5 + i / 60) * lar, col); } } q.globalAlpha = .35; q.lineWidth = 1; for (let i = 0; i < n; i++) { const [x, y] = p(i * z); punto(x, y, .9, i & 1 ? A : B); } q.globalAlpha = 1; const [x, y] = p(tt * 4 + 25 * L / 60), [x2, y2] = p(L / 2 + tt * 4 + 25 * L / 60); punto(x, y, r * .6, C); punto(x2, y2, r * .6, C); }
    else if (tipo === 'nastro') { const k = Math.round(L / 14), v = L / k; q.lineWidth = Math.min(6, m * .62); for (let i = 0; i < k; i++) { const s0 = i * v + (tt * .8) % (v * 2), a = p(s0), b = p(s0 + v); if (a[2] !== b[2]) continue; q.strokeStyle = i & 1 ? A : B; q.beginPath(); q.moveTo(a[0], a[1]); q.lineTo(b[0], b[1]); q.stroke(); } }
    else if (tipo === 'cristalli') for (let i = 0; i < n; i++) { const [x, y, l] = p(i * z), v = Math.max(0, Math.sin(tt * .16 - i * .5)), hh = r * (1 + (i * 7 % 5) * .28); q.fillStyle = i % 2 ? A : B; q.beginPath(); if (l === 1 || l === 3) { q.moveTo(x, y - hh); q.lineTo(x + r * .8, y); q.lineTo(x, y + hh); q.lineTo(x - r * .8, y); } else { q.moveTo(x - r, y - r * .8); q.lineTo(x + r, y - r * .8); q.lineTo(x, y + hh * 1.1); } q.fill(); if (v > .8) { q.globalAlpha = v; punto(x, y - 1, r * .55, C); q.globalAlpha = 1; } }
    else if (tipo === 'vetri') { const col = [A, B, C, '#30b060', '#a848e0']; for (let i = 0; i < n; i++) { const [x, y, l] = p(i * z), v = .5 + .5 * Math.sin(tt * .14 + i * .9); q.save(); q.translate(x, y); if (l === 1 || l === 3) q.rotate(1.5708); q.fillStyle = '#0a0c18'; q.fillRect(-z / 2, -r - 1.2, z, r * 2 + 2.4); q.globalAlpha = .45 + v * .55; q.fillStyle = col[i % 5]; q.fillRect(-z / 2 + 1, -r, z - 2, r * 2); q.globalAlpha = v * .5; q.fillStyle = '#fff'; q.fillRect(-z / 2 + 2, -r + .6, z - 6, 1.2); q.restore(); } q.globalAlpha = 1; }
    else if (tipo === 'pellicola') for (let i = 0; i < n; i++) { const [x, y, l] = p(i * z + (tt * .7) % z); q.save(); q.translate(x, y); if (l === 1 || l === 3) q.rotate(1.5708); q.fillStyle = A; q.fillRect(-r * .95, -r * .8, r * 1.9, r * 1.6); q.restore(); }
  });
  // Sopra la copertina: poche cose leggere, mai davanti al titolo a lungo.
  if (ins > 40 && K.aria) {
    q.save(); q.beginPath(); q.rect(0, 0, W9, ins); q.clip(); if (K.aria === 'fari' || K.aria === 'raggi') { for (let i = 0; i < 3; i++) { const a = Math.sin(tt * .03 + i * 2.1) * .5, x = W9 * (.2 + i * .3); q.globalAlpha = K.aria === 'fari' ? .13 : .1; q.fillStyle = K.aria === 'fari' ? '#fff4c0' : [A, C, B][i]; q.beginPath(); q.moveTo(x - 4, -4); q.lineTo(x + 4, -4); q.lineTo(x + Math.sin(a) * ins + 46, ins); q.lineTo(x + Math.sin(a) * ins - 46, ins); q.fill(); } }
    else { while (POLV.length < 16) POLV.push({ x: Math.random(), y: Math.random(), v: .4 + Math.random() * .8, k: Math.random() * 7 }); for (const f of POLV) { const su = K.aria === 'neve' ? 1 : -1; f.y += su * f.v * .008; if (f.y < -.05 || f.y > 1.05) { f.y = su > 0 ? -.04 : 1.04; f.x = Math.random(); } const x = (f.x + Math.sin(tt * .05 + f.k) * .02) * W9, y = f.y * ins, a = Math.min(1, Math.min(f.y, 1 - f.y) * 5); q.globalAlpha = Math.max(0, a) * .85; if (K.aria === 'note') { q.fillStyle = f.k > 3 ? '#fff' : A; q.beginPath(); q.ellipse(x, y, 3, 2.3, -.4, 0, 7); q.fill(); q.fillRect(x + 2, y - 9, 1.2, 9); q.fillRect(x + 2, y - 9, 4, 1.8); } else if (K.aria === 'neve') punto(x, y, 1 + f.v, '#fff'); else if (K.aria === 'braci') { punto(x, y, 1 + f.v * .9, f.k > 3 ? A : B); } else if (K.aria === 'oro') { q.fillStyle = f.k > 3 ? '#ffe890' : '#d8a020'; q.save(); q.translate(x, y); q.rotate(tt * .1 + f.k); q.fillRect(-2, -.8, 4, 1.6); q.restore(); } else if (K.aria === 'lampi') { q.fillStyle = f.k > 3 ? '#fff' : A; q.beginPath(); for (let k = 0; k < 8; k++) { const an = k * .7854, o = k & 1 ? 1.4 : 4.4 * f.v + 1; q.lineTo(x + Math.cos(an) * o, y + Math.sin(an) * o); } q.fill(); } } if (K.aria === 'righe') { q.globalAlpha = .22; q.fillStyle = B; q.fillRect(0, (tt * 1.6) % (ins + 30) - 15, W9, 2); q.fillStyle = A; q.fillRect(0, (tt * 1.1 + 60) % (ins + 30) - 15, W9, 1.4); } }
    q.globalAlpha = 1; const f = tt % 110; if (f < 22) { const x = f / 22 * (W9 + 120) - 60, l = q.createLinearGradient(x - 26, 0, x + 26, 0); l.addColorStop(0, 'rgba(255,255,255,0)'); l.addColorStop(.5, 'rgba(255,255,255,.5)'); l.addColorStop(1, 'rgba(255,255,255,0)'); q.globalCompositeOperation = 'overlay'; q.fillStyle = l; q.transform(1, 0, -.35, 1, 20, 0); q.fillRect(x - 40, 0, 80, ins * .46); } q.restore();
  }
}
// Disegnini del menu dei comandi: uno per pulsante.
const VECCHI = { borsa: 'icone/sacco', armi: 'icone/fioretto', zaino: 'icone/m_album', negozio: 'icone/schiacciata', pausa: '' };
export function icone9() { for (const c of document.querySelectorAll('.pillola canvas')) { const k = c.dataset.ic, q = c.getContext('2d'), im = immagini['ic_' + k]; q.clearRect(0, 0, 96, 96); if (im && im.width) { q.imageSmoothingQuality = 'high'; const z = Math.min(96 / im.width, 96 / im.height); q.drawImage(im, 48 - im.width * z / 2, 48 - im.height * z / 2, im.width * z, im.height * z); } else if (VECCHI[k] && FRAMES[VECCHI[k]]) { const f = FRAMES[VECCHI[k]], u = fonte(VECCHI[k]), z = Math.min(92 / f[2], 92 / f[3]); q.imageSmoothingEnabled = false; q.drawImage(u[0], u[1], u[2], f[2] * u[3], f[3] * u[3], 48 - f[2] * z / 2, 48 - f[3] * z / 2, f[2] * z, f[3] * z); } else { q.fillStyle = '#f8d838'; q.fillRect(22, 14, 20, 68); q.fillRect(54, 14, 20, 68); } } }
// Pannello: angoli interi in alto e in basso, il centro si adatta all'altezza del telefono.
let ultPan = '';
const BORDI = { oro: '#f8d860', lava: '#ff7818', nuvola: '#f0b8d0', libro: '#c89860', vetrata: '#c8b068', chitarra: '#ffdc60', neon: '#48b8ff', ghiaccio: '#b8ecff', gomma: '#f8d8b0', cabina: '#d0d0e0', tasca: '#a8a498', aria: '#c0c0c0' };
// Ogni tema del pad ha il suo pannello dipinto: si adatta allungando la parte di mezzo.
export function pannello(cw, ch, tema = 'pietra') {
  const im = immagini['pan_' + tema] || immagini.pan_pietra || immagini.pannello, bello = im !== immagini.pannello, z = bello ? 3 : 1, h = Math.max(60, Math.round(ch / (cw / 300))), key = h + tema; if (key === ultPan) return; ultPan = key; const c = el('pannello'); el('gioco').style.setProperty('--bordo', BORDI[tema] || '#8878b0'); c.width = 300 * z; c.height = h * z; const q = c.getContext('2d'); q.scale(z, z); q.imageSmoothingEnabled = bello; q.imageSmoothingQuality = 'high';
  if (bello) { const iw = im.width, ih = im.height, r = Math.min(ih, iw * h / 300), sy = (ih - r) / 2; if (r >= ih) q.drawImage(im, 0, 0, 300, h); else { const m = h / 2, k = iw / 300; q.drawImage(im, 0, 0, iw, m * k, 0, 0, 300, m); q.drawImage(im, 0, ih - m * k, iw, m * k, 0, m, 300, m); } return; }
  const a = Math.min(150, h >> 1), b = Math.min(170, h - a); for (let y = a; y < h - b; y += 40) q.drawImage(im, 0, 110, 300, 40, 0, y, 300, 40); q.drawImage(im, 0, 0, 300, a, 0, 0, 300, a); q.drawImage(im, 0, 400 - b, 300, b, 0, h - b, 300, b);
}
