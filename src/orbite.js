// Quello che gira attorno a chi è protetto: alloro (un colpo gratis) e aureole di luce (0.1.22). Prima erano puntini: sul telefono non si vedevano.
import { g, rect, superG, sedici } from './core.js';
import { alone } from './supera.js';

// Un'aureola inclinata, disegnata metà dietro (davanti = 0) e metà davanti (davanti = 1) a chi la porta.
function aureola9(X, Y, rx, ry, giro, davanti, forte) {
  const da = davanti ? 0 : Math.PI, n = 22;
  if (superG()) {
    g.save(); g.translate(X, Y); g.rotate(giro); g.lineCap = 'round'; for (const [w, c, a] of [[6.5, '#f8a020', .28], [3.6, '#ffd84a', 1], [1.3, '#fffbe0', 1]]) { g.globalAlpha = a * forte; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, da, da + Math.PI); g.stroke(); } g.restore(); return;
  }
  const C = Math.cos(giro), S = Math.sin(giro), P = []; for (let i = 0; i <= n; i++) { const a = da + i / n * Math.PI, x = Math.cos(a) * rx, y = Math.sin(a) * ry; P.push([X + x * C - y * S, Y + x * S + y * C, i]); }
  g.save(); g.globalAlpha = forte; for (const [x, y] of P) rect(x - 2, y - 2, 5, 5, 'k'); for (const [x, y] of P) rect(x - 1, y - 1, 3, 3, 'o'); for (const [x, y, i] of P) rect(x - 1, y - 1, 3, sedici() ? 1 : 2, i % 5 === 0 ? 'w' : 'y'); g.restore();
}
// Una foglia d'alloro: liscia in 2.5D, a quadretti nelle altre grafiche.
const FOGLIA9 = ['...kk..', '..kGgk.', '.kGggk.', 'kGgggk.', 'kgggk..', 'kkkk...'];
function foglia9(x, y, giro, q) {
  g.save(); g.translate(x, y);
  if (superG()) { g.rotate(giro); g.scale(q, q); g.beginPath(); g.moveTo(-5, 0); g.quadraticCurveTo(-1, -4.2, 6, 0); g.quadraticCurveTo(-1, 4.2, -5, 0); g.fillStyle = '#5fc23a'; g.strokeStyle = '#123a0c'; g.lineWidth = 1.1; g.fill(); g.stroke(); g.beginPath(); g.moveTo(-4, -.6); g.quadraticCurveTo(0, -2.8, 5, -.3); g.strokeStyle = '#c8f08a'; g.lineWidth = .8; g.stroke(); g.beginPath(); g.moveTo(-4.4, 0); g.lineTo(4.8, 0); g.strokeStyle = '#2c7a1c'; g.lineWidth = .6; g.stroke(); }
  else { const v = Math.cos(giro) < 0 ? -1 : 1; FOGLIA9.forEach((r, j) => { for (let i = 0; i < 7; i++) if (r[i] !== '.') rect(v > 0 ? i - 3 : 3 - i, j - 3, 1, 1, r[i]); }); }
  g.restore();
}
export function orbite9(p, X, Y, t, davanti, k = 1) {
  if (p.dead) return; const basso = p.low ? .62 : 1; if (p.low) Y += 6;
  if (p.shield) {
    if (!davanti && superG()) alone(X, Y, 30 * k, '#50e060', .5); const n = 6;
    for (let i = 0; i < n; i++) { const a = t * .07 + i / n * 6.283, z = Math.sin(a); if (z > 0 !== !!davanti) continue; const x = X + Math.cos(a) * 21 * k, y = Y + 2 + z * 8 * basso + Math.sin(t * .05 + i * 2.1) * 4, q = (1.05 + z * .25) * k; foglia9(x, y, Math.cos(a) * .7 + (z > 0 ? 0 : 3.14), q); }
  }
  if (p.guard > 0) {
    const fine = p.guardT < 120, f = fine && (p.guardT >> 2) & 1 ? .35 : 1; if (!davanti && superG()) alone(X, Y, 34 * k, '#ffe070', .55 * f);
    for (let i = 0; i < p.guard; i++) { const a = t * (.035 + i * .012) * (i & 1 ? -1 : 1) + i * 2.1; aureola9(X, Y + (i - (p.guard - 1) / 2) * 11 * basso, (23 - Math.abs(i - 1) * 2) * k, 6.5 * k, Math.sin(a) * .34, davanti, f); }
    if (davanti) for (let i = 0; i < 4; i++) { const a = t * .08 + i * 1.57, x = X + Math.cos(a) * 25 * k, y = Y + Math.sin(a * 1.3) * 18 * basso, z = (t + i * 9) % 24 < 12 ? 1 : 0; rect(x - z, y, 1 + z * 2, 1, 'w'); rect(x, y - z, 1, 1 + z * 2, 'w'); }
  }
}
