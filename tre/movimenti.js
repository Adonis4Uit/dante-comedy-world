// Come si muovono i tre (0.1.26). Ogni posa è un elenco di numeri (bacino, schiena, testa, braccia, piedi, mani che tengono qualcosa);
// quando la posa cambia non si salta: la differenza si scioglie come una molla (`scioglie26`). I piedi sono appoggiati davvero: si decide dove sta il piede, la gamba si piega di conseguenza.
// Quelli di prima restano: `AV9.posaPrima`, opzione «Movimenti».
import { M, PI, TAU, sin, cos, min, max, abs, clamp, lerp, liscio, molle, croce, dot, norma, meno, hyp } from './base.js';
import { AV9 } from './resa.js';
import { mod9, viso9, chioma9, G9, G9m } from './avanti.js';
import { opz3 } from './gioco.js';

AV9.posaPrima = AV9.posa;
// x: verso la sua sinistra, y: su, z: avanti. Angoli: rx positivo = si piega in avanti; per un braccio che pende, rx negativo = lo alza in avanti; az = lo apre di lato; go = gomito; fp positivo = punta del piede in giù.
const TR26 = 'hx hy hz hrx hry hrz s1x s1y s1z s2x s2y s2z s3x s3y s3z nx ny nz tx ty tz gui'.split(' '), BR26 = 'sz ax ay az go tw mx my mz di w ix iy iz px py pz fx fy fz fp fr kx'.split(' ');
const CH26 = [...TR26, ...['L', 'R'].flatMap(l => BR26.map(k => l + k))], LATI26 = [['L', 1, 'Left'], ['R', -1, 'Right']];
const CAR26 = { dante: { pende: 1, rimb: 1.15, largo: 1.1, gomiti: .14, punte: .22, mento: -.05, alza: 1 }, virgilio: { pende: .3, rimb: .55, largo: .85, gomiti: 0, punte: .3, mento: -.09, alza: .62 }, bea: { pende: 1.05, rimb: .95, largo: .62, gomiti: .05, punte: .1, mento: -.02, alza: 1.05 } };
const di26 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const misure26 = X => X.m26 || (X.m26 = (() => { const q = n => X.ossa[X.O[n]][2], m = { H: q('Hips'), S2: q('Spine02'), S1: q('Spine01'), S: q('Spine'), co: q('neck'), te: q('Head') }; for (const [l, d, n] of LATI26) { const a = q(n + 'UpLeg'), g = q(n + 'Leg'), c = q(n + 'Foot'), p = q(n + 'ToeBase'), b = q(n + 'Arm'), e = q(n + 'ForeArm'), w = q(n + 'Hand'); m[l] = { n, d, anca: a, gin: g, cav: c, punta: p, spalla: b, gom: e, polso: w, cla: q(n + 'Shoulder'), L1: di26(a, g), L2: di26(g, c), B1: di26(b, e), B2: di26(e, w), al: Math.atan2(abs(e[0] - b[0]), b[1] - e[1]), al2: Math.atan2(abs(w[0] - e[0]), e[1] - w[1]), lp: max(.07, p[2] - c[2]) }; } m.gamba = (m.L.L1 + m.L.L2 + m.R.L1 + m.R.L2) / 2; m.k = m.gamba / .58; return m; })());
// Quanto gira il ciclo dei passi per ogni metro: piano passi corti, di corsa passi lunghi. Così il piede a terra non scivola.
const lungo26 = v => .55 + .36 * v;
export const giroPassi26 = v => TAU / lungo26(max(.4, v));

// ---------- il passo ----------
// f: a che punto è la gamba (0 = tocca terra davanti). Dà dove sta il piede: z avanti, y su, p punta in giù.
function gamba26(f, vr, k, alza) {
  const co = liscio(1.6, 5.2, vr), L = lungo26(max(.4, vr)), S = min(lerp(.5, .68, co) * k, L * .6), D = S / L; f = ((f % 1) + 1) % 1;
  if (f < D) { const p = f / D, su = liscio(.5, 1, p); return { z: S / 2 - S * p - .05 * co, y: 0, p: lerp(-.34, .02, liscio(0, .22, p)) * lerp(1, .25, co) + su * lerp(.62, .95, co), a: 1, D }; }
  const q = (f - D) / (1 - D), e = q * q * (3 - 2 * q), h = lerp(.085, .33, co) * k * alza; return { z: -S / 2 + S * (e + .09 * sin(q * PI)) - .05 * co, y: h * sin(PI * Math.pow(q, .78)), p: q < .28 ? lerp(lerp(.64, .97, co), lerp(.8, 1.35, co), q / .28) : lerp(lerp(.8, 1.35, co), lerp(-.34, -.08, co), liscio(.28, .96, q)), a: 0, D };
}

// ---------- che posa vuole ----------
function voglia26(chi, s, m, t) {
  const P = {}; for (const k of CH26) P[k] = 0; const C = CAR26[chi] || CAR26.dante, v = clamp(s.v || 0, 0, 1.25), vr = v * 5.6, k = m.k, aria = !!s.aria, fase = (s.passo || 0) / TAU, va = aria ? 0 : liscio(.02, .22, v), co = liscio(1.6, 5.2, vr), fermo = 1 - va, resp = sin(t * 2.1), pende = s.pende || 0, storto = s.storto || 0, colpo = s.colpo > 0 ? s.colpo : 0, mo = s.mossa || 0;
  const passi = { L: gamba26(fase, vr, k, C.alza), R: gamba26(fase + .5, vr, k, C.alza) }, cL = cos(TAU * fase), cM = cos(TAU * (fase - passi.L.D / 2)), c2 = cos(2 * TAU * (fase - passi.L.D / 2));
  const H = m.H[1], piede = (l, x, y, z, p = 0, r) => { P[l + 'fx'] = x; P[l + 'fy'] = y; P[l + 'fz'] = z; P[l + 'fp'] = p; if (r !== undefined) P[l + 'fr'] = r; }, daAnca = (l, x, y, z, p = 0) => piede(l, x, m[l].anca[1] + y * k - m[l].cav[1], z * k, p), braccio = (l, ax, az, go, ay = 0) => { const d = m[l].d; P[l + 'ax'] = ax; P[l + 'az'] = d * az; P[l + 'go'] = go; P[l + 'ay'] = d * ay; }, mano = (l, x, y, z, px, py, pz, w = 1) => { P[l + 'w'] = w; P[l + 'ix'] = x; P[l + 'iy'] = y; P[l + 'iz'] = z; P[l + 'px'] = px; P[l + 'py'] = py; P[l + 'pz'] = pz; };
  // --- bacino, schiena, testa: fermo, cammina, corre ---
  const dondola = sin(t * .62 + (chi === 'bea' ? 1 : 0)), bea = chi === 'bea' ? 1 : 0, vir = chi === 'virgilio' ? 1 : 0;
  P.hy = -.022 * k - va * (.02 + .05 * co) * k + va * lerp(.016, -.055, co) * c2 * C.rimb * k + fermo * resp * .003; P.hx = fermo * dondola * (.018 + .02 * bea) + va * (1 - co * .6) * cM * (.022 + .012 * bea); P.hz = va * .02 * co;
  P.hrx = va * (.04 + .17 * co) * C.pende + pende * .75; P.hry = -va * (.13 + .05 * bea) * cL; P.hrz = va * cM * (.05 + .05 * bea) + storto * .75 + fermo * dondola * (.02 + .045 * bea);
  const giro = va * lerp(.2, .34, co) * cL; P.s1x = P.hrx * .18; P.s1y = giro * .34; P.s1z = -P.hrz * .5 + storto * .2; P.s2x = .02 * co * va + resp * .006; P.s2y = giro * .34; P.s2z = -P.hrz * .35 + storto * .2; P.s3x = resp * .014 - .02 * vir; P.s3y = giro * .32 + fermo * sin(t * .5) * .03; P.s3z = -P.hrz * .15;
  const gg = clamp(s.gira || 0, -1.25, 1.25), sg = clamp(s.su || 0, -.9, .9), tronco = P.hry + P.s1y + P.s2y + P.s3y, curva = P.hrx + P.s1x + P.s2x + P.s3x;
  P.ny = -tronco * .45 + gg * .4; P.ty = -tronco * .45 + gg * .6 + fermo * sin(t * .7) * .05; P.nx = -curva * .35 + sg * .4; P.tx = -curva * .42 + sg * .6 + C.mento + sin(t * 1.3) * .018 + va * co * -.03 * c2; P.nz = (s.incl || 0) * .4; P.tz = (s.incl || 0) * .6 + sin(t * .83) * .02 * fermo - storto * .5;
  // --- piedi ---
  for (const [l, d] of LATI26) { const g = passi[l], x0 = m[l].cav[0], xf = d * abs(x0) * lerp(1, .55 * C.largo + .12, va) + d * fermo * .012, zf = fermo * d * (bea ? .035 : .018); piede(l, xf, g.y * va, lerp(zf, g.z, va), g.p * va, d * lerp(C.punte + (bea && d < 0 ? .25 : 0), .06, va)); P[l + 'a'] = g.a; }
  // --- braccia che pendono o pompano ---
  for (const [l, d] of LATI26) { const c = cos(TAU * (fase + (d > 0 ? 0 : .5))), A = lerp(.44, .82, co) * va; braccio(l, A * c - .12 * co * va + resp * .015 + fermo * .03, .13 + C.gomiti * (.5 + va * .7) + .05 * co * va + fermo * resp * .01, lerp(.2, lerp(.34, 1.42, co), va) - c * lerp(.12, .32, co) * va); P[l + 'tw'] = d * -.25 * co * va; P[l + 'di'] = lerp(.28, .95, co * va); P[l + 'mx'] = -.05; }
  if (vir && !s.tiene && !aria && va > .3) { braccio('L', -.35 + .2 * cL, .2, .9); }
  // --- in aria ---
  if (aria) {
    const u = clamp((s.vy || 0) / 8.5, -1.1, 1), su = max(0, u), giu = max(0, -u), ap = 1 - abs(u), mix = (a, b, c) => a * su + b * ap + c * giu, fl = sin(t * 17), fl2 = sin(t * 21);
    P.hy = 0; P.hx = 0; P.hrz = storto * .5; P.hry = 0; P.s1y = P.s2y = P.s3y = 0; P.s1z = P.s2z = P.s3z = 0; P.ny = gg * .4; P.ty = gg * .6;
    if (bea) { P.hrx = mix(.02, .12, -.05); P.s1x = mix(-.08, -.12, .08); P.s3x = mix(-.08, -.1, .06); P.tx = mix(-.25, -.1, .28); daAnca('L', .09, mix(-.3, -.38, -.55), mix(.2, -.12, .15), mix(-.1, .9, -.1)); daAnca('R', -.09, mix(-.56, -.42, -.54), mix(-.16, -.16, -.05), mix(1, 1.1, .2)); braccio('R', mix(-2.95, -2.2, -.5), mix(.1, .5, 1.15), mix(.15, .5, .35)); braccio('L', mix(-.7, -.5, -.45), mix(.35, .8, 1.15), mix(1.3, .8, .35)); }
    else if (vir) { P.hrx = mix(-.02, .03, .02); P.tx = mix(-.2, -.1, .25) + C.mento; daAnca('L', .075, mix(-.52, -.45, -.53), mix(.03, .08, .08), mix(.7, .45, -.05)); daAnca('R', -.075, mix(-.54, -.47, -.53), mix(-.06, .0, .02), mix(.8, .55, .05)); braccio('R', mix(-.1, -.3, -.3), mix(.2, .45, .75), mix(.5, .6, .4)); braccio('L', mix(-.5, -.7, -.5), mix(.25, .45, .75), .5); }
    else { P.hrx = mix(.08, .05, -.08); P.s1x = mix(-.1, .05, .1); P.tx = mix(-.3, -.05, .3); daAnca('L', .12, mix(-.33, -.4, -.5) + fl * .03, mix(.2, .12, .14) + ap * fl * .07, mix(-.05, .3, -.12)); daAnca('R', -.12, mix(-.53, -.38, -.47) - fl * .03, mix(-.2, -.14, .0) - ap * fl * .07, mix(1, .8, .05)); braccio('L', mix(-2.5, -1.8, -1.7) + fl * .3 * (1 - su), mix(.35, .9, 1.25), mix(.45, .6, .4) + fl2 * .15); braccio('R', mix(-2.3, -1.7, -1.6) - fl * .3 * (1 - su), mix(.45, .95, 1.3), mix(.6, .6, .4) - fl2 * .15); }
    P.Ldi = P.Rdi = bea ? .7 : .1; P.La = P.Ra = 0;
  }
  if (s.plana) { const o = sin(t * 5) * .05; braccio('L', -.25, 1.42 + sin(t * 9) * .05, .12); braccio('R', -.25, 1.42 - sin(t * 9) * .05, .12); P.Ldi = P.Rdi = .9; P.hrx = .16; P.tx = -.3; daAnca('L', .07, -.53, -.07 + o, .9); daAnca('R', -.07, -.54, -.12 - o, 1); }
  if (s.vola) { P.hrx = .85; P.s1x = -.16; P.s2x = -.1; P.s3x = -.18; P.nx = -.22; P.tx = -.36; daAnca('L', .08, -.3 + sin(t * 7) * .03, -.46, 1.35); daAnca('R', -.08, -.42 - sin(t * 7) * .03, -.36, 1.4); }
  // --- capriola: ginocchia al petto ---
  if (s.palla > 0) { const w = sin(clamp(s.palla, 0, 1) * PI); P.hrx = .3 * w; P.s1x = .34 * w; P.s2x = .3 * w; P.s3x = .25 * w; P.nx = .25 * w; P.tx = .25 * w; daAnca('L', .09, lerp(-.5, -.27, w), lerp(.04, .17, w), .7); daAnca('R', -.09, lerp(-.5, -.25, w), lerp(-.02, .14, w), .7); braccio('L', -1.15 * w - .3, .1, 1.25 * w + .2); braccio('R', -1.15 * w - .3, .1, 1.25 * w + .2); P.Ldi = P.Rdi = 1; }
  // --- accovacciato, seduto, al volante, in parete ---
  if (s.giu) { P.hy = -.25 * k; P.hz = -.05; P.hrx = .42; P.s1x = .14; P.s2x = .1; P.s3x = .08; P.nx = -.3; P.tx = -.32; piede('L', .11 * k, 0, .07, 0, .3); piede('R', -.11 * k, 0, -.07, .35, -.3); braccio('L', -.55, .3, .95); braccio('R', -.55, .3, .95); }
  if (s.siede) { P.hx = 0; P.hy = 0; P.hrx = pende * .5; P.hrz = 0; P.hry = 0; daAnca('L', .11, -.26, .32, -.1); daAnca('R', -.11, -.26, .32, -.1); if (!s.guida) { braccio('L', -.35, .15, .6); braccio('R', -.35, .15, .6); } }
  if (s.guida) { const st = clamp(-gg * .9, -1, 1), y = m.S2[1] + .08, z = .33; for (const [l, d] of LATI26) { const a = d > 0 ? st : PI + st; mano(l, cos(a) * .13, y + sin(a) * .1, z, d * .8, -.7, -.2); P[l + 'di'] = 1.1; } P.hrz = -st * .1; }
  if (s.arrampica !== undefined) { const a = s.arrampica, q = sin(a); P.hx = -q * .035; P.hrz = q * .09; P.hry = -q * .08; P.s1z = -q * .05; P.s2z = -q * .05; P.hrx = -.05; P.tx = -.2 + sg * .5; P.nx = -.1; daAnca('L', .13, -.36 + sin(a) * .13, .17, .25); daAnca('R', -.13, -.36 - sin(a) * .13, .17, .25); braccio('L', -2.55 - sin(a) * .35, .22, .55 + sin(a) * .35); braccio('R', -2.55 + sin(a) * .35, .22, .55 - sin(a) * .35); P.Ldi = P.Rdi = 1; P.Lsz = .22 - sin(a) * .1; P.Rsz = .22 + sin(a) * .1; }
  // --- le mani occupate ---
  const petto = m.S1[1], gioia = sin(t * 2);
  if (s.tiene && !s.plana) { const b = va * .02 * c2; mano('L', .2 + .02 * vir, petto + .02 + b + resp * .006, .27 + va * .03 * cos(TAU * fase), .9, -.75, -.5); P.Ldi = 1.25; P.Lmx = -.5; P.Ls9 = 1; if (!aria && va > .2) { mano('R', -.11, m.S2[1] - .09, .2, -1, -.1, -.3, .85 * va); P.Rdi = 1.2; } }
  if (s.riposo > 1.2 && !aria && !colpo && !s.suona && !s.pensa && !s.saluto && !s.panico && !s.mani && chi === 'dante') { mano('L', .035, m.S2[1] + .05 + sin(t * 3.1) * .008, .215, 1, -.4, -.2); mano('R', -.03, m.S2[1] + .045 + sin(t * 3.1 + .6) * .01, .225, -1, -.4, -.2); P.Ldi = P.Rdi = .9; P.s3x += .05; P.hrx += .02; }
  if (s.mani === 'fianchi') { const q = .175 * k; if (!(s.tiene && vir)) { mano('L', q + .035, m.H[1] + .05, .0, 1, .05, -.55); P.Lmz = .5; P.Ldi = .5; } mano('R', -q - .035, m.H[1] + .05, .0, -1, .05, -.55); P.Rmz = -.5; P.Rdi = .5; if (bea && !aria) { P.hx = .045; P.hrz = .1; P.s1z = -.07; P.s2z = -.05; P.Rfr = -.5; P.Rfx *= 1.25; P.tz += -.06; } }
  if (s.saluto) { braccio('L', -.35, 2.3 + sin(t * 9) * .1, .5 + sin(t * 9) * .32); P.Lw = 0; P.Ldi = 0; P.Lsz = .25; P.hrz -= .03; P.tz -= .08; if (vir) braccio('L', -.3, .9, 1.3); }
  if (s.pensa) { mano('L', .045, m.te[1] - .005, .2, .75, -1, .2); P.Ldi = .9; P.Lmx = -.4; mano('R', .06, petto - .03, .185, -.9, -.6, -.1); P.Rdi = .6; P.tz = .12; P.tx -= .12; P.hrz = .03; }
  if (s.panico) { braccio('L', -.45 + sin(t * 24) * .35, 2.25 + sin(t * 21) * .2, .7 + sin(t * 26) * .35); braccio('R', -.45 + sin(t * 24 + 2) * .35, 2.25 + sin(t * 21 + 2) * .2, .7 + sin(t * 26 + 2) * .35); P.Lw = P.Rw = 0; P.Ldi = P.Rdi = 0; P.tz = sin(t * 19) * .08; if (!va && !aria) { P.hy += abs(sin(t * 12)) * .03; P.Lfy = max(0, sin(t * 12)) * .07; P.Rfy = max(0, -sin(t * 12)) * .07; } }
  // --- la chitarra ---
  if (s.suona) { const V = AV9.chitDavanti(m), tempo = s.vola ? 30 : 13, pl = sin(t * tempo), su = min(1, abs(pl) * 1.3), L9 = M.punto(V, [-.0, .4 + gioia * .07, .005]), R9 = M.punto(V, [.0, -.045 - pl * .012, .06]); P.gui = 1; mano('L', L9[0] + .02, L9[1] - .055, L9[2] - .02, .55, -1, -.25); P.Ldi = 1.35; P.Lmx = -.9; mano('R', R9[0] - .055 - pl * .012, R9[1] + .03 - pl * .035, R9[2] + .01, -1, .15, -.35); P.Rdi = 1.1; P.Rmx = -.35 - pl * .2; if (!aria && va < .4) { const b = sin(t * 6.5); P.Lfx = .17 * k; P.Rfx = -.17 * k; P.Lfz = .06; P.Rfz = -.05; P.Lfr = .3; P.Rfr = -.45; P.hy = -.055 * k - abs(b) * .018; P.hx = b * .02; P.hrz = b * .05; P.hrx = -.04; P.s1z = -b * .05; P.s2x = -.03; P.tx = -.05 + abs(b) * .16; P.ty += .12; P.tz = b * .06; } }
  // --- i colpi: subito dentro, poi si torna piano ---
  if (colpo) {
    const e = 1 - Math.pow(1 - clamp(colpo / .42, 0, 1), 3), r = liscio(.5, 1, colpo), w = 1 - r, l = mo === 1 ? 'R' : 'L', d = m[l].d; if (!aria && va < .6) { const a = mo === 1 ? 'L' : 'R', b = a === 'L' ? 'R' : 'L'; P[a + 'fz'] = lerp(P[a + 'fz'], .2 * k, w); P[b + 'fz'] = lerp(P[b + 'fz'], -.16 * k, w); P[b + 'fp'] = lerp(P[b + 'fp'], .55, w * e); P.hz += .07 * w * e; P.hy -= .05 * k * w; }
    const tors = (a, b) => { const q = lerp(a, b, e) * w; P.hry += q * .3; P.s1y += q * .3; P.s2y += q * .3; P.s3y += q * .25; P.ny -= q * .5; P.ty -= q * .5; }, su = (L, ax0, ax1, az0, az1, g0, g1) => { P[L + 'w'] *= 1 - w; P[L + 'ax'] = lerp(P[L + 'ax'], lerp(ax0, ax1, e), w); P[L + 'az'] = lerp(P[L + 'az'], m[L].d * lerp(az0, az1, e), w); P[L + 'go'] = lerp(P[L + 'go'], lerp(g0, g1, e), w); };
    if (chi === 'dante') { if (mo === 2) { su('L', -3, -.55, .3, .1, 1, .1); su('R', -3, -.55, .3, .1, 1, .1); P.s1x += lerp(-.25, .3, e) * w; P.s3x += lerp(-.2, .22, e) * w; P.tx += lerp(.1, -.25, e) * w; } else { su(l, -2.9, -.75, .45, -.15, 1.3, .08); su(l === 'L' ? 'R' : 'L', -.7, .5, .35, .3, 1, .7); tors(d * .5, -d * .55); P.hrx += .1 * e * w; } P[l + 'di'] = lerp(1.2, 0, e); }
    else if (vir) { if (mo === 2) { su('L', -3, -.5, .15, .1, .2, .1); P.s1x += lerp(-.2, .3, e) * w; } else if (mo === 1) { su('L', -1.45, -1.45, -.85, 1.25, .2, .1); tors(-.6, .55); } else { su('L', -1.45, -1.45, 1.35, -.75, .1, .2); tors(.6, -.6); } P.Ldi = 1.25; }
    else if (bea) { P.gui = 1; P.Rw = e > .55 ? P.Rw : 0; su('R', -3.1, -.55, .35, .05, .2, .95); if (e > .6) P.Rw = liscio(.6, 1, e); P.hrx -= .1 * w; P.s1x -= .08 * w; P.tx += .3 * e * w; P.hrz += .06 * w; if (!aria) { P.Lfx = .2 * k; P.Rfx = -.2 * k; } }
  }
  // --- colpito, svenuto ---
  if (s.ferito > 0) { const w = min(1, s.ferito); P.hrx -= .35 * w; P.s1x -= .1 * w; P.nx += .22 * w; P.tx += .25 * w; for (const [l] of LATI26) { P[l + 'ax'] = lerp(P[l + 'ax'], -1.35, w); P[l + 'az'] = lerp(P[l + 'az'], m[l].d * .55, w); P[l + 'go'] = lerp(P[l + 'go'], .3, w); P[l + 'w'] *= 1 - w; P[l + 'di'] = 0; } }
  if (s.svenuto) { const q = sin(t * 1.9); for (const k9 of TR26) P[k9] = 0; P.nx = -.06; P.tz = .22; P.ty = .25; P.s3x = resp * .03; P.hy = 0; P.Lw = P.Rw = 0; braccio('L', -.12, 1.35, .25); braccio('R', -.1, 1.75, .5); piede('L', .12, .2 * k, -.04, .1, .25); piede('R', -.13, .01, .01, .35 + max(0, sin(t * 5)) * .1 * max(0, q), -.5); P.Ldi = P.Rdi = .15; P.Lkx = .25; if (bea) P.gui = 0; }
  P.La = undefined; P.Ra = undefined; P.Ls9 = undefined; return P;
}

// ---------- da una posa all'altra ----------
// Si tiene la differenza fra dove si era e dove si vuole essere, e la si fa sparire come una molla che non rimbalza.
function scioglie26(st, P, chiave, dt) {
  const o = st.o || (st.o = {}), v = st.v || (st.v = {}), u = st.u || (st.u = {}), nuova = st.chiave !== chiave; if (!st.v0 || !(dt < .2)) { for (const k of CH26) { o[k] = 0; v[k] = 0; u[k] = P[k]; } st.v0 = 1; st.chiave = chiave; st.pu = { ...u }; return u; }
  if (nuova) { const A = chiave.split('|'), B = st.chiave.split('|'); st.w = A[1] !== B[1] && A[1] !== '0' ? 44 : A[0] !== B[0] ? 26 : 15; for (const k of CH26) { o[k] = u[k] - P[k]; v[k] = clamp((u[k] - st.pu[k]) / max(dt, .008), -9, 9) * .6; } st.chiave = chiave; }
  const w = st.w || 15, e = Math.exp(-w * dt); for (const k of CH26) { const j = v[k] + o[k] * w; st.pu[k] = u[k]; o[k] = e * (o[k] + j * dt); v[k] = e * (v[k] - j * w * dt); u[k] = P[k] + o[k]; } return u;
}

// ---------- ossa ----------
// Una terna di assi da una direzione (lungo l'osso) e da dove guarda il gomito o il ginocchio.
const terna26 = (d, p) => { const n = norma(croce(d, p)), b = croce(n, d); return [n, d, b]; };
// Porta l'osso dalla posizione di partenza (giuntura c, direzione d0, polo p0) a quella nuova (giuntura q, direzione d1, polo p1).
const osso26 = (c, d0, p0, q, d1, p1) => { const A = terna26(d0, p0), B = terna26(d1, p1), m = new Float32Array(16); for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) m[k * 4 + r] = B[0][r] * A[0][k] + B[1][r] * A[1][k] + B[2][r] * A[2][k]; for (let r = 0; r < 3; r++) m[12 + r] = q[r] - (m[r] * c[0] + m[4 + r] * c[1] + m[8 + r] * c[2]); m[15] = 1; return m; };
// Due ossa che devono arrivare in un punto: dove sta la giuntura in mezzo. Verso la fine della corsa frena, così non scatta mai teso.
function piega26(a, t, L1, L2, polo) {
  const d = meno(t, a), l0 = Math.hypot(...d) || 1e-4, mx = (L1 + L2) * .995, s0 = mx * .955; let l = l0; if (l > s0) l = s0 + (mx - s0) * (1 - Math.exp(-(l - s0) / (mx - s0))); l = max(l, abs(L1 - L2) + .02); const n = [d[0] / l0, d[1] / l0, d[2] / l0], k = dot(polo, n); let p = [polo[0] - n[0] * k, polo[1] - n[1] * k, polo[2] - n[2] * k]; p = norma(p); const c = clamp((L1 * L1 + l * l - L2 * L2) / (2 * L1 * l), -1, 1), s = Math.sqrt(1 - c * c); const g = [0, 1, 2].map(i => a[i] + n[i] * L1 * c + p[i] * L1 * s), f = [0, 1, 2].map(i => a[i] + n[i] * l); return { g, f, p, d1: norma(meno(g, a)), d2: norma(meno(f, g)) };
}
const gradi26 = (M4, x, y, z) => norma([M4[0] * x + M4[4] * y + M4[8] * z, M4[1] * x + M4[5] * y + M4[9] * z, M4[2] * x + M4[6] * y + M4[10] * z]);
// Dove sta la chitarra: davanti quando suona, sulla schiena quando no; passando gira attorno al fianco.
AV9.chitDavanti = m => M.trs(-.035, m.S2[1] + .045, .215, -.1, .06, -1.12);
const chitPosto26 = (m, g) => { if (g > .999) return AV9.chitDavanti(m); const a = PI * (1 - g), R = lerp(.15, .215, g) + sin(g * PI) * .1; return M.trs(lerp(.02, -.035, g) - sin(a) * R * 1.15, lerp(m.S1[1] + .1, m.S2[1] + .045, g), cos(a) * R, lerp(-.04, -.1, g), lerp(PI, .06, g), lerp(2.55 - TAU, -1.12, g)); };

AV9.posa = (F, chi, T0, s, lista) => {
  const X = mod9[chi]; if (opz3().mosse25 || !X.O.LeftToeBase || !AV9.posaPrima) return AV9.posaPrima(F, chi, T0, s, lista);
  const J = M.per, m = misure26(X), t = s.t || 0, dt = s.dt === undefined ? 1 / 60 : s.dt, st = s.m26 || (s.m26 = {}), sch = clamp(s.sch || 0, -.35, .4);
  if (!(s.gia && st.u) || st.chi !== chi) {
    if (st.chi !== chi) { st.v0 = 0; st.chi = chi; st.su = null; } const B = (q) => q ? 1 : 0, a = s.arrampica !== undefined, P = voglia26(chi, s, m, t);
    st.P = scioglie26(st, P, [s.palla > 0 ? 3 : s.aria ? s.vola ? 2 : s.plana ? 4 : 1 : 0, s.colpo > 0 ? 1 + (s.mossa || 0) + (s.colpo < (st.co || 0) - .2 ? .5 : 0) : 0, B(s.giu), B(s.siede), B(s.guida), B(a), B(s.suona), B(s.saluto), B(s.tiene), B(s.panico), B(s.pensa), s.mani || 0, B(s.svenuto), B(s.ferito > 0), B(s.riposo > 1.2), B((s.v || 0) > .05)].join('|'), dt); st.co = s.colpo || 0;
    // Il terreno sotto ogni piede: scale, sassi e pendenze.
    const su = st.su || (st.su = { L: 0, R: 0 }); for (const [l] of LATI26) { let h = 0; if (s.suolo && !s.aria && !s.svenuto && !s.siede && !a) { const W = M.punto(T0, [st.P[l + 'fx'], 0, st.P[l + 'fz']]), g = s.suolo(W[0], W[2], W[1] + .3); if (g !== null && abs(g - W[1]) < .3) h = g - W[1]; } su[l] = molle(su[l], h, 16, dt); }
  }
  const P = st.P, su = st.su, y9 = min(su.L, su.R, 0) * .9 + max(0, min(su.L, su.R)) * .5, base = J(T0, M.trs(0, 0, 0, 0, 0, 0, 1 - sch * .22, 1 + sch * .42, 1 - sch * .22)), B = {};
  B.Hips = J(M.trs(P.hx, P.hy + y9 + min(0, sch) * .62 * m.k, P.hz), G9(m.H, P.hrx, P.hry, P.hrz)); B.Spine02 = J(B.Hips, G9(m.S2, P.s1x, P.s1y, P.s1z)); B.Spine01 = J(B.Spine02, G9(m.S1, P.s2x, P.s2y, P.s2z)); B.Spine = J(B.Spine01, G9(m.S, P.s3x, P.s3y, P.s3z)); B.neck = J(B.Spine, G9(m.co, P.nx, P.ny, P.nz)); B.Head = J(B.neck, G9(m.te, P.tx, P.ty, P.tz));
  for (const [l, d, n] of LATI26) {
    const q = m[l];
    // gamba: il piede ruota sulla punta o sul tallone, la caviglia va dove serve, il ginocchio guarda avanti
    { const th = P[l + 'fp'], yw = P[l + 'fr'] + P.hry * .3, h = q.cav[1], c = cos(th), z9 = sin(th), R = M.trs(0, 0, 0, 0, yw, 0), v = th > 0 ? [0, h * c + q.lp * z9, q.lp + h * z9 - q.lp * c] : [0, h * c - .045 * z9, -.045 + h * z9 + .045 * c], o = M.punto(R, v), t9 = [P[l + 'fx'] + o[0], P[l + 'fy'] + su[l] + o[1], P[l + 'fz'] + o[2]], a = M.punto(B.Hips, q.anca), polo = gradi26(M.trs(0, 0, 0, 0, P.hry * .6 + yw * .5, 0), d * (.1 + P[l + 'kx']), .12, 1), g = piega26(a, t9, q.L1, q.L2, polo), avanti = [0, 0, 1];
      B[n + 'UpLeg'] = osso26(q.anca, norma(meno(q.gin, q.anca)), avanti, a, g.d1, g.p); B[n + 'Leg'] = osso26(q.gin, norma(meno(q.cav, q.gin)), avanti, g.g, g.d2, g.p); const fm = J(R, M.trs(0, 0, 0, th)), e = M.punto(fm, q.cav); fm[12] = g.f[0] - e[0]; fm[13] = g.f[1] - e[1]; fm[14] = g.f[2] - e[2]; B[n + 'Foot'] = fm; const pi = th > .05 ? -min(.75, th) * (1 - clamp(P[l + 'fy'] * 9, 0, 1)) : 0; B[n + 'ToeBase'] = J(fm, G9(q.punta, pi, 0, 0)); }
    // braccio: prima come pende, poi, se deve tenere qualcosa, la mano va al suo posto
    const AP = M.trs(0, 0, 0, 0, 0, -d * q.al), AI = M.trs(0, 0, 0, 0, 0, d * q.al), alza = clamp(-P[l + 'ax'] - 1.4, 0, 1) * .28 + clamp(abs(P[l + 'az']) - 1.2, 0, 1) * .2; B[n + 'Shoulder'] = J(B.Spine, G9(q.cla, 0, 0, d * (alza + P[l + 'sz']))); let A = J(B[n + 'Shoulder'], G9m(q.spalla, J(M.trs(0, 0, 0, P[l + 'ax'], P[l + 'ay'], P[l + 'az']), AP))), E = J(A, G9m(q.gom, J(AI, J(M.trs(0, 0, 0, -max(0, P[l + 'go']), P[l + 'tw'], -d * .05), AP)))); const w = clamp(P[l + 'w'], 0, 1);
    if (w > .002) { const a = M.punto(A, q.spalla), g0 = M.punto(A, q.gom), f0 = M.punto(E, q.polso), T = M.punto(B.Spine01, [P[l + 'ix'], P[l + 'iy'], P[l + 'iz']]), t9 = [0, 1, 2].map(i => lerp(f0[i], T[i], w)), me = [0, 1, 2].map(i => g0[i] - (a[i] + f0[i]) / 2), p0 = norma(Math.hypot(...me) > .01 ? me : [0, 0, -1]), p1 = gradi26(B.Spine01, P[l + 'px'], P[l + 'py'], P[l + 'pz']), polo = norma([0, 1, 2].map(i => lerp(p0[i], p1[i], w))), g = piega26(a, t9, q.B1, q.B2, polo), die = [0, 0, -1]; A = osso26(q.spalla, norma(meno(q.gom, q.spalla)), die, a, g.d1, g.p); E = osso26(q.gom, norma(meno(q.polso, q.gom)), die, g.g, g.d2, g.p); }
    B[n + 'Arm'] = A; B[n + 'ForeArm'] = E; const AP2 = M.trs(0, 0, 0, 0, 0, -d * q.al2), AI2 = M.trs(0, 0, 0, 0, 0, d * q.al2); B[n + 'Hand'] = J(E, G9m(q.polso, J(AI2, J(M.trs(0, 0, 0, P[l + 'mx'], P[l + 'my'], P[l + 'mz']), AP2)))); if (X.O[n + 'Dita']) { const c = X.ossa[X.O[n + 'Dita']][2], k = P[l + 'di']; B[n + 'Dita'] = J(B[n + 'Hand'], G9m(c, J(AI2, J(M.trs(0, 0, 0, 0, 0, -d * k), AP2)))); }
  }
  const o = X.ossa, O = X.O, G = new Array(o.length), out = new Float32Array(40 * 16); for (let i = 0; i < o.length; i++) { if (o[i][0] === 'Coda0') { chioma9(X, o, O, G, s, i, out, base); break; } G[i] = B[o[i][0]] ? J(base, B[o[i][0]]) : o[i][1] < 0 ? base : G[o[i][1]]; out.set(G[i], i * 16); }
  const cc = M.punto(T0, [0, .85, 0]), vi = viso9(chi, s), sg = s.occhi9 || [0, 0]; lista.push({ m: X, T: M.trs(0, 0, 0), o: { ...(s.o || {}), ossa: out, c9: cc, viso9: vi, occhi9: sg } });
  if (F.aureola) lista.push({ m: F.aureola, T: J(G[O.Head], M.trs(m.te[0], m.te[1] + (X.alt26 || .56) + sin(t * 2.4) * .02, m.te[2] - .04, -.16, t * .6, 0)), o: s.o });
  const mano = (l, n) => { const q = m[l], d = q.d, al = Math.atan2(abs(q.polso[0] - q.gom[0]), q.gom[1] - q.polso[1]); return J(G[O[n + 'Hand']], J(M.trs(q.polso[0] + d * .05, q.polso[1] - .06, q.polso[2] + .02, 0, 0, d * al), M.trs(0, .375, -.03))); };
  // La lanterna pende dalla mano come una lanterna vera: resta indietro quando si parte, va avanti quando ci si ferma, e durante il colpo segue il braccio.
  const R = { av: 1, corpo: J(G[O.Spine01], M.trs(0, m.H[1], 0)), testa: J(G[O.Head], M.trs(m.te[0], m.te[1] - .02, m.te[2])), dx: mano('L', 'Left'), sx: mano('R', 'Right') };
  if (chi === 'virgilio') { const q = m.L, p = M.punto(G[O.LeftHand], [q.polso[0] + .055, q.polso[1] - .062, q.polso[2] + .025]), L = st.la || (st.la = { p, v: [0, 0, 0], n: [0, -1, 0], w: [0, 0, 0] }); if (!s.gia && dt > 0) { if (di26(p, L.p) > 1) { L.p = p; L.v = [0, 0, 0]; } const v = [0, 1, 2].map(i => clamp((p[i] - L.p[i]) / dt, -14, 14)), ac = [0, 1, 2].map(i => clamp((v[i] - L.v[i]) / dt, -60, 60)), br = norma(meno(p, M.punto(G[O.LeftForeArm], q.gom))), k = s.colpo > 0 && s.colpo < .7 ? 1 : 0, vo = norma(k ? br : [-ac[0] * .035 - v[0] * .05, -1, -ac[2] * .035 - v[2] * .05]), h = dt / 2; for (let g = 0; g < 2; g++) { for (let i = 0; i < 3; i++) { L.w[i] += ((vo[i] - L.n[i]) * (k ? 900 : 95) - L.w[i] * (k ? 40 : 5.5)) * h; L.n[i] += L.w[i] * h; } L.n = norma(L.n); } L.p = p; L.v = v; } const gi = terna26([-L.n[0], -L.n[1], -L.n[2]], gradi26(T0, 0, 0, 1)); R.lanterna = new Float32Array([...gi[0], 0, ...gi[1], 0, ...gi[2], 0, ...p, 1]); }
  if (chi === 'bea') R.chitarra = J(G[O.Spine01], chitPosto26(m, clamp(P.gui, 0, 1)));
  return R;
};
