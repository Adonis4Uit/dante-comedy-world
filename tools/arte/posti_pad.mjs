// Posti dei tasti del pad (0.1.29): parte dai posti scritti a mano e li allontana finché nessun tasto e nessuna targhetta tocca un altro. node tools/arte/posti_pad.mjs [chiedi]
// Un tasto: disco di raggio .4415·s col centro in (x, y); sotto ha la targhetta, larga L·s, da .33·s a .60·s sotto al centro (quella di g ha due righe: da .27·s).
const L = { a: .84, b: .84, c: .9, d: .84, e: .84, f: .7, g: .98 }, R = .442;
const V = { // i posti di partenza: a salta (grande, sotto al pollice), b colpo accanto, c cambio sopra, g arma sul fianco, d super ed e mossa lontani, in alto
  classico: { a: [.62, .84, 1.1], b: [-.66, .94, 1], c: [.14, -.22, .86], g: [-.94, -.12, .76], e: [-.6, -1.2, .82], d: [.56, -1.24, .84] },
  facile: { a: [.46, .66, 1.45], b: [-.98, .86, 1.08], g: [-1.06, -.24, .7], c: [-.1, -.56, .76], e: [-.66, -1.34, .8], d: [.64, -1.36, .8] },
  avanzato: { a: [.64, .9, 1.06], b: [-.6, .98, .96], c: [.02, -.12, .84], g: [-1.02, -.02, .74], f: [1.04, -.16, .74], e: [-.62, -1.12, .8], d: [.5, -1.2, .82] },
  gigante: { a: [.56, .84, 1.24], b: [-.84, .92, 1.14], c: [.3, -.38, .88], g: [-.86, -.3, .74], e: [-.56, -1.36, .84], d: [.62, -1.4, .88] },
  cabinato: { b: [-.98, .42, .94], a: [.1, .9, 1.06], c: [.06, -.22, .86], f: [1.1, .1, .8], g: [-.98, -.62, .74], e: [-.34, -1.24, .8], d: [.72, -1.14, .82] },
  chitarra: { a: [-.9, 1.02, 1.06], b: [-.16, .12, 1], c: [.5, -.72, .88], d: [1.06, -1.56, .8], g: [-1.1, -.16, .74], e: [1, .62, .84], f: null },
  nuvola: { a: [.62, .86, 1.24], b: [-.74, 1, 1.04], g: [-1.16, .02, .72], c: [-.16, -.16, .86], e: [-.72, -.98, .82], d: [.5, -1.16, .84] },
  tasca: { a: [.72, .5, 1.24], b: [-.56, 1.04, 1.16], g: [-.94, .02, .74], c: [-.04, -.38, .84], e: [-.74, -1.04, .82], d: [.58, -1.16, .84] },
  timone: { a: [.56, .84, 1.18], b: [-.78, .8, 1.06], c: [.2, -.34, .86], g: [-.9, -.26, .74], e: [-.52, -1.26, .84], d: [.68, -1.36, .84] },
  astronave: { a: [.6, .9, 1.06], b: [-.64, .9, .98], c: [-.06, -.1, .84], g: [-1.06, -.08, .74], f: [.96, -.18, .74], e: [-.58, -1.16, .82], d: [.56, -1.2, .82] },
  unamano: { a: [.44, .66, 1.5], b: [-1.02, .9, 1.02], g: [-1.06, -.16, .7], c: [-.12, -.56, .76], e: [-.66, -1.32, .8], d: [.64, -1.34, .8] },
};
const cerchio = (n, q) => ({ x: q[0], y: q[1], r: R * q[2] }), targa = (n, q) => ({ x0: q[0] - L[n] * q[2] / 2, x1: q[0] + L[n] * q[2] / 2, y0: q[1] + (n === 'g' ? .27 : .33) * q[2], y1: q[1] + .6 * q[2] });
const cc = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) - a.r - b.r, ct = (c, t) => { const dx = Math.max(t.x0 - c.x, 0, c.x - t.x1), dy = Math.max(t.y0 - c.y, 0, c.y - t.y1); return Math.hypot(dx, dy) - c.r; }, tt = (a, b) => { const dx = Math.max(a.x0 - b.x1, b.x0 - a.x1), dy = Math.max(a.y0 - b.y1, b.y0 - a.y1); return dx > 0 && dy > 0 ? Math.hypot(dx, dy) : Math.max(dx, dy); };
const GAP = { dd: .17, dt: .07, tt: .07 }, XM = 1.32, Y0 = -1.9, Y1 = 1.56;
function guai(P) { const K = Object.keys(P).filter(k => P[k]), o = []; for (let i = 0; i < K.length; i++) for (let j = i + 1; j < K.length; j++) { const a = K[i], b = K[j], A = cerchio(a, P[a]), B = cerchio(b, P[b]), S = targa(a, P[a]), T = targa(b, P[b]); for (const [v, g] of [[cc(A, B), a === 'a' || b === 'a' ? GAP.dd + .05 : GAP.dd], [ct(A, T), GAP.dt], [ct(B, S), GAP.dt], [tt(S, T), GAP.tt]]) if (v < g) o.push([a, b, g - v]); } return o; }
const esce = P => Object.entries(P).filter(([, q]) => q).map(([k, q]) => [k, Math.max(0, -XM - (q[0] - Math.max(R, L[k] / 2) * q[2]), q[0] + Math.max(R, L[k] / 2) * q[2] - XM), Math.max(0, Y0 - (q[1] - .45 * q[2]), q[1] + .65 * q[2] - Y1)]);
function sistema(P0) {
  const P = {}, K = Object.keys(P0).filter(k => P0[k]); for (const k of K) P[k] = [...P0[k]]; const costo = P => guai(P).reduce((s, g) => s + g[2] * 60 + 1, 0) + esce(P).reduce((s, [, a, b]) => s + a * 60 + b * 60, 0) + K.reduce((s, k) => s + Math.hypot(P[k][0] - P0[k][0], P[k][1] - P0[k][1]) * .8 + (P0[k][2] - P[k][2]) * 3, 0);
  let best = costo(P), sd = 7; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647 - .5; for (let n = 0; n < 60000; n++) { const k = K[Math.floor((rnd() + .5) * K.length)], z = [...P[k]], T = .5 * (1 - n / 60000) + .01; P[k][0] += rnd() * T; P[k][1] += rnd() * T; if (n % 5 === 0) P[k][2] = Math.min(P0[k][2], Math.max(P0[k][2] * .86, P[k][2] + rnd() * .1 * T)); const c = costo(P); if (c < best) best = c; else P[k] = z; } return P;
}
for (const [n, P0] of Object.entries(V)) { const P = sistema(P0), t = {}; for (const k in P) t[k] = P[k].map(v => Math.round(v * 100) / 100); const G = guai(t).filter(g => g[2] > .012), y0 = Math.min(...Object.values(t).map(q => q[1] - q[2] * .45)), y1 = Math.max(...Object.values(t).map(q => q[1] + q[2] * .65)), x0 = Math.min(...Object.values(t).map(q => q[0] - q[2] / 2)), x1 = Math.max(...Object.values(t).map(q => q[0] + q[2] / 2)); console.log(`${n}: { ${Object.entries(t).map(([k, q]) => `${k}: [${q.map(v => String(v).replace(/^(-?)0\./, '$1.')).join(', ')}]`).join(', ')} }, // ${(x1 - x0).toFixed(2)} x ${(y1 - y0).toFixed(2)}${G.length ? ' GUAI ' + JSON.stringify(G) : ''}`); }
