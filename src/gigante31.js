// Il gigante (0.1.31): disegni fini e armi in proporzione. Quando l'eroe è gigante anche quello che lancia è gigante: più grosso, parte dalla mano giusta e prende più spazio.
import { g, nitidi, text, PAL, prontaS, save, SUP, superG, cartone, apparecchia } from './core.js';
import { gigante } from './portali.js';
import { hd31 } from './nitido31.js';
// I colpi che seguono l'eroe o nascono già enormi restano com'erano.
const NO31 = /^(riff|speciale)$/;
export function colpiGiganti31(gm) {
  const G = gigante(gm), p = gm.p; if (G < 1.2 || save.noarmi31) return;
  for (const s of gm.wd.shots) { if (s.from !== 'p' || s.gig31 || s.grande || NO31.test(s.kind || '')) continue; s.gig31 = G; if ((s.t | 0) > 1) { s.gig31 = 1; continue; } const fx = p.cx, fy = p.feet; s.x = fx + (s.x - fx) * G; s.y = fy + (s.y - fy) * G; s.w *= G; s.h *= G; s.dmg = Math.ceil((s.dmg || 1) * 1.5); if (s.vx) s.vx *= 1.15; }
}
// Il disegno del colpo cresce dal suo angolo in alto a sinistra: così resta uguale allo spazio che occupa.
export function conMisura31(s, X, Y, f) { const G = s.gig31; if (!G || G === 1) return f(); const w = s.w, h = s.h; s.w /= G; s.h /= G; g.save(); g.translate(X, Y); g.scale(G, G); g.translate(-X, -Y); nitidi(1); f(); nitidi(0); g.restore(); s.w = w; s.h = h; }
// Apre prima i disegni fini degli eroi, così quando si cresce sono già pronti.
export function prepara31() { if (!superG() || !SUP) return; apparecchia(['otto/dante/fermo0', 'virgilio/lancia']); const m = SUP.f[cartone() ? 'dante/fermo0' : 'otto/dante/fermo0']; if (m) hd31(m[0]); const v = cartone() && SUP.f['virgilio/lancia']; if (v) hd31(v[0]); }
const varia31 = cl => cl === 'wyo'; // le varianti della luce comprate in bottega (ghiaccio, neon, fantasma) restano una falce del loro colore
// La lettera lanciata da Dante in 2.5D e in Rubber hose: niente quadrato nero dietro, ma un bordo d'inchiostro tutto attorno. A 8 e 16 bit resta la tessera di sempre.
const GIRO31 = [[-1, 0], [1, 0], [0, -1], [0, 1], [-.75, -.75], [.75, -.75], [-.75, .75], [.75, .75], [0, 1.6]];
export function lettera31(s, X, Y, colore) { const x = X + 4, y = Y + 4, a = Math.sin((s.t || 0) * .35) * .22; g.save(); g.translate(x, y); g.rotate(a); g.scale(1.25, 1.25); for (const [i, j] of GIRO31) text(s.ch, i - 3.5, j - 3.5, 'k'); text(s.ch, -3.5, -3.5, colore); g.restore(); }
// Un disegno che c'è solo nei pacchetti moderni (2.5D o Rubber hose): si disegna per nome, centrato, girato e grande quanto serve. Torna false finché il foglio non è aperto.
export function figura31(k, cx, cy, w, h = 0, gira = 0, specchio = 1, perno = null) { const m = superG() && SUP.f[k]; if (!m || !prontaS(m)) return false; const z = h ? Math.min(w / m[3], h / m[4]) : w / m[3], a = perno || [m[3] / 2, m[4] / 2]; g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.translate(cx, cy); if (gira) g.rotate(gira); g.scale(z * specchio, z); g.drawImage(SUP.img[m[0]], m[1], m[2], m[3], m[4], -a[0], -a[1], m[3], m[4]); g.restore(); return true; }
// Nella Rubber hose la lanterna sputa una fiammella viva, con la faccia e i pugni chiusi: gira attorno a Virgilio e alla fine si scioglie in fumo.
function fiammella31(s, X, Y) {
  const t = s.t | 0, k = Math.min(1, t / 9), n = t < 3 ? 0 : t < 5 ? 1 : t < 8 ? 2 : 3, q = SUP.f['colpi/fiamma' + n]; if (!q || !prontaS(q)) return false; const m = s.m, v = s.face > 0 ? 1 : -1, c = m ? Math.atan2(m[1], m[0] * v) : 0, x = m ? X + 15 - m[0] * 8 : X + (v > 0 ? 17 : 13), y = m ? Y + 14 - m[1] * 10 : Y + 14, a = c - 2.5 + Math.sin(k * 1.57) * 1.65;
  return figura31('colpi/fiamma' + n, x, y, q[3] * 17.5 / q[10], 0, a * v, v, [q[8], q[9]]);
}
// La scia della lanterna di Virgilio in 2.5D e in Rubber hose: una falce di luce che si assottiglia, non una fila di quadratini (quelli restano a 8 e 16 bit).
function falce31(x, y, a0, a1, R, L, verso, colore) { g.beginPath(); const n = 14, w = u => L * Math.sin(Math.PI * Math.pow(u, 1.7)); for (let i = 0; i <= n; i++) { const u = i / n, a = a0 + (a1 - a0) * u, r = R + w(u) * .62; g.lineTo(x + Math.cos(a) * r * verso, y + Math.sin(a) * r); } for (let i = n; i >= 0; i--) { const u = i / n, a = a0 + (a1 - a0) * u, r = R - w(u) * .38; g.lineTo(x + Math.cos(a) * r * verso, y + Math.sin(a) * r); } g.closePath(); if (colore) { g.fillStyle = colore; g.fill(); } }
export function scia31(s, X, Y, cl) {
  if (cartone() && varia31(cl) && fiammella31(s, X, Y)) return;
  const k = s.t / 10, m = s.m, verso = m ? 1 : s.face, c = m ? Math.atan2(m[1], m[0]) : 0, x = m ? X + 17 - m[0] * 18 : X + (s.face > 0 ? 2 : 28), y = m ? Y + 16 - m[1] * 24 : Y + 17, R = m ? 26 : 24, a0 = m ? c + (-1 + k) * s.face : -1.7 + k * 1.6, a1 = m ? c + (.14 + k) * s.face : .02 + k * 1.6, d = a1 - a0, C = [...cl].map(z => PAL[z]);
  g.save(); if (cartone()) { falce31(x, y, a0, a1, R, 9, verso); g.lineJoin = 'round'; g.lineWidth = 2.6; g.strokeStyle = '#17090d'; g.stroke(); } else { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .2; falce31(x, y, a0 - .1, a1 + .08, R, 14, verso, C[2]); g.globalCompositeOperation = 'source-over'; g.globalAlpha = .95; }
  falce31(x, y, a0, a1, R, 9, verso, C[2]); falce31(x, y, a0 + d * .2, a1, R + .5, 6.4, verso, C[1]); falce31(x, y, a0 + d * .46, a1 - d * .03, R + 1, 3.6, verso, C[0]); g.restore();
}
