// Sorprese della 0.1.29: la scala mobile viva, la ciambella che vuole i ringraziamenti, la zia di Dante col maglione che protegge davvero, l'ombra staccabile, le scarpe scambiate e gli arrivi da vero attore.
import { g, W, H, PAL, save, storeSave, pad, hit, rel, rect, spr, sprFeet, sprBody, tondaS, clamp, sign, rnd, fade, frameSize, fonte, superG, ganci } from './core.js';
import { FRAMES, TESTE } from './atlas.js';
import { sfx } from './audio.js';
import { TROFEI } from './voci.js';
import { Play, trofeo } from './scenes.js';
import { Player, DECO, ENEMY_CHARS } from './actors.js';
import { invito } from './compagni.js';
import { Faccia } from './quadri.js';
import { OGGETTI, FA } from './armi.js';
import { pelo9, spruzzo9 } from './cura.js';
import { intoccabile26 } from './scatto.js';
import { vera27, quieto27 } from './nuove27.js';
import { epoca29 } from './tinte.js';

TROFEI.push(['scala29', 'BUONGIORNO, SCALA', 'SALUTA LA SCALA MOBILE', 'icone/m_guida'], ['ciamb29', 'LA PAROLINA MAGICA', 'RINGRAZIA LA CIAMBELLA CHE TI HA SALVATO', 'icone/schiacciata'], ['zia29', 'PURA LANA DI CERBERO', 'FATTI PIZZICARE LE GUANCE DALLA ZIA', 'icone/alloro'], ['ombra29', 'PRIMA L\'OMBRA', 'MANDA L\'OMBRA AVANTI E POI RICHIAMALA', 'icone/ombra29'], ['scarpe29', 'DESTRA È SINISTRA', 'ARRIVA IN FONDO ALL\'EFFETTO DELLE SCARPE SCAMBIATE SENZA FARTI MALE', 'icone/scarpe29']);
OGGETTI.push(['ombra', 'OMBRA STACCABILE', 'ombra29', 10, 'LA MANDI AVANTI: APRE PORTE E LIBRI E SPAVENTA I NEMICI. POI LA RICHIAMI CON {su}.'], ['scarpe', 'SCARPE SCAMBIATE', 'scarpe29', 8, 'PER DIECI SECONDI DESTRA È SINISTRA. MA SI CORRE IL DOPPIO.']);
const uno29 = L => L[Math.floor(rnd(L.length))], dice29 = (gm, w, n, s) => { gm.fac = new Faccia(w, n, s, 1); gm.facT = 240; }, colore29 = { dante: 'o', bea: 'p', virgilio: 'c' };
// Un tratto di terreno piatto e libero, lungo n mattonelle, fra le colonne x0 e x1. Le persone e i meccanismi del livello non si coprono mai.
export function piano29(gm, x0, x1, n) {
  const wd = gm.wd, L = []; for (let ty = 5; ty < wd.h; ty++) { let k = 0; for (let tx = Math.max(3, x0); tx < Math.min(wd.w - 3, x1); tx++) { k = wd.at(tx, ty) === '#' && [1, 2, 3].every(j => wd.at(tx, ty - j) === '.') ? k + 1 : 0; if (k >= n) L.push([tx - n + 1, ty]); } }
  return L.filter(([a, ty]) => !wd.spawns.some(s => !'$o'.includes(s.c) && !DECO[s.c] && !ENEMY_CHARS.includes(s.c) && s.x > a * 16 - 14 && s.x < (a + n) * 16 + 14 && Math.abs(s.y - ty * 16) < 60));
}

// ---------- 13. la scala mobile viva: va sempre dalla parte sbagliata, ma se la saluti cambia idea ----------
const SBUFFA29 = ['SI VA DI LÀ.', 'IO VADO DALL\'ALTRA PARTE.', 'NEMMENO UN BUONGIORNO.', 'SETTECENTO ANNI CHE MI CALPESTANO.', 'SONO UNA SCALA MONTATA SDRAIATA.', 'PREGO, FACCIA PURE RESISTENZA.'];
function passoScala29(gm) {
  const wd = gm.wd, p = gm.p; if (gm.scala29 === undefined) { gm.scala29 = null; if (!save.noscala29 && vera27(gm) && rnd() < .34) { const m = 2 + Math.floor(rnd(3)), n = Math.ceil((74 + m * 32) / 16), L = piano29(gm, 22, wd.w - 14, n); if (L.length) { const [tx, ty] = uno29(L); nasceScala29(gm, tx * 16 + (n * 16 - 74 - m * 32 >> 1), ty * 16, m); } } }
  const S = gm.scala29; if (!S) return; S.t++; if (S.q > 0 && --S.q === 0) S.st = 'bene';
  const vicino = Math.abs(p.feet - S.y) < 4 && p.cx > S.x - 14 && p.cx < S.x + S.w + 14, su = p.ground && !p.ride && !p.dead && vicino && p.cx > S.x + 6 && p.cx < S.x + S.w - 6; S.vic = vicino && S.st === 'male' && !p.dead;
  if (S.vic && hit.up && gm.control && p.ground) { S.st = 'sorpresa'; S.q = 46; sfx('campana'); gm.pop(p.cx, p.y - 18, { dante: 'BUONGIORNO, SIGNORA SCALA!', bea: 'EHI! CIAO, SCALA!', virgilio: 'SALVE. CON RISPETTO.' }[p.who], colore29[p.who]); return; }
  if (S.q === 1) { dice29(gm, 'virgilio', 2, uno29(['NON L\'AVEVO MAI VISTA SORRIDERE.', 'TREDICI SECOLI CHE PASSO. BASTAVA SALUTARE.'])); gm.pop(S.x + S.w - 18, S.y - 34, 'MI HA SALUTATA! SALGA, SALGA!', 'y'); sfx('applauso9'); trofeo('scala29'); save.stat.scala29 = (save.stat.scala29 | 0) + 1; }
  const dir = (pad.right ? 1 : 0) - (pad.left ? 1 : 0); if (su && !S.su) { S.dir = S.st === 'bene' ? dir || p.face : -(dir || sign(p.vx) || p.face); S.k = 0; if (S.st === 'male') { gm.pop(S.dir > 0 ? S.x + 20 : S.x + S.w - 20, S.y - 34, SBUFFA29[S.n++ % SBUFFA29.length], 'l'); sfx('leva'); } }
  if (su && S.st === 'male' && dir && dir === S.dir && ++S.k > 16) { S.dir = -S.dir; S.k = 0; sfx('leva'); } if (su && S.st === 'bene' && dir) S.dir = dir;
  S.su = su; const v = S.st === 'sorpresa' ? 0 : S.st === 'bene' ? su ? 2.1 : .8 : su ? 1.05 : .7; S.v += (v * S.dir - S.v) * .12; S.off = (S.off + S.v + 3200) % 32;
  if (su && Math.abs(S.v) > .1) { const x = p.x + S.v; if (wd.fits(x, p.feet - .5, p.w, p.h - 1)) p.x = x; if (gm.t % 24 === 0) sfx('struscia'); }
}
export function nasceScala29(gm, x, y, m) { return (gm.scala29 = { x, y, m, w: 74 + m * 32, t: 0, dir: -1, v: 0, off: 0, st: 'male', q: 0, k: 0, n: Math.floor(rnd(6)), su: false }); }
function drawScala29(gm, cx, cy) {
  const S = gm.scala29; if (!S) return; const X = Math.round(S.x - cx), Y = Math.round(S.y - cy); if (X > W + 20 || X + S.w < -20) return; const f = 'cosa29/scala' + (S.st === 'bene' ? 1 : S.st === 'sorpresa' ? 2 : 0), trema = S.su && S.st === 'male' ? (S.t >> 2) & 1 : 0, [pw, ph] = frameSize('cosa29/scala0'), mh = frameSize('cosa29/scalam')[1];
  spr(f, X + 37 - pw, Y - ph + 1 - trema, true); spr(f, X + S.w - 37, Y - ph + 1 - trema); for (let i = 0; i < S.m; i++) spr('cosa29/scalam', X + 36 + i * 32, Y - mh + 1); spr('cosa29/scalam', X + 6 + S.m * 32, Y - mh + 1); // i pezzi di mezzo coprono i bordi neri dei due capi
  // Il nastro coi denti gialli, che scorre a filo del terreno.
  g.save(); g.beginPath(); g.rect(X + 6, Y - 1, S.w - 12, 6); g.clip(); const nh = frameSize('cosa29/scalan')[1]; for (let x = -32 + S.off; x < S.w; x += 32) spr('cosa29/scalan', X + Math.round(x), Y - 1); g.restore(); rect(X + 6, Y - 1 + Math.min(5, nh), S.w - 12, 1, 'k');
}

// ---------- 17. la ciambella di salvataggio: ti salva dal fiume e poi pretende i ringraziamenti ----------
function salva29(p) {
  const gm = p.gm, wd = gm.wd; if (gm.ciamb29 !== undefined || save.nociamb29 || !vera27(gm) || p.dead || p.angel > 0 || !p.safe || wd.def.lava) return false; const q = pelo9(wd, p.cx, p.feet - 8); if (q === null) return false; if (rnd() > .6 && !gm.sicura29) { gm.ciamb29 = null; return false; }
  if (p.low) p.setLow(false); gm.ciamb29 = { st: 'porta', t: 0, x0: p.cx, y0: q + 6, x: p.cx, y: q + 6, f: 0 }; p.vx = p.vy = 0; gm.control = false; p.inv = 120; sfx('splash'); spruzzo9(wd, p.cx, q, 15, 1.4); gm.pop(p.cx, q - 34, 'PRESO!', 'r'); if (p.haloOut) { p.haloOut = false; wd.shots = wd.shots.filter(s => s.kind !== 'aureola'); } return true;
}
const PRETENDE29 = ['PREGO.', 'DICEVO: PREGO.', 'SI DICE GRAZIE, DI SOLITO.', 'SONO GONFIA. ANCHE DI ORGOGLIO.', 'NIENTE? NEMMENO UN CENNO?', 'CONTO FINO A DIECI. SETTE, OTTO…'];
function passoCiambella29(gm) {
  const C = gm.ciamb29, p = gm.p; if (!C) return; C.t++;
  if (C.st === 'porta') return; // la muove il passo dell'eroe
  if (C.st === 'grazie') {
    const X = p.cx + (p.face > 0 ? -30 : 30), Y = p.feet - 34 + Math.sin(C.t * .07) * 4; C.x += (X - C.x) * .06; C.y += (Y - C.y) * .06; if (p.dead) { C.st = 'via'; C.t = 0; return; }
    if (C.t % 130 === 20) { gm.pop(C.x, C.y - 20, PRETENDE29[Math.min(5, C.t / 130 | 0)], 'r'); sfx('gomma'); C.f = C.t > 390 ? 1 : 0; }
    if (hit.up && gm.control && p.ground && C.t > 12) { C.st = 'felice'; C.t = 0; C.f = 0; gm.pop(p.cx, p.y - 18, { dante: 'GRAZIE, CIAMBELLA. SINCERAMENTE.', bea: 'GRANDE! TI DEDICO UNA CANZONE!', virgilio: 'LA RINGRAZIO. IN LATINO: GRATIAS.' }[p.who], colore29[p.who]); sfx('cura'); save.florins = (save.florins | 0) + 3; trofeo('ciamb29'); storeSave(); }
    else if (C.t > 820) { C.st = 'offesa'; C.t = 0; C.f = 1; const n = Math.min(3, save.florins | 0); save.florins = (save.florins | 0) - n; gm.pop(C.x, C.y - 20, n ? 'MALEDUCATI! MI TENGO ' + n + ' FIORINI.' : 'MALEDUCATI! E PURE SENZA UN FIORINO!', 'r'); sfx('no'); storeSave(); }
    return;
  }
  if (C.st === 'felice' && C.t === 40) { gm.pop(C.x, C.y - 20, 'COSÌ MI PIACE. TENGA: TRE FIORINI.', 'y'); sfx('moneta'); }
  if (C.t > 90) { C.x += (C.t - 90) * .05 * (C.st === 'offesa' ? -1 : 1); C.y -= (C.t - 90) * .06; } if (C.t > 200) gm.ciamb29 = null;
}
// Il viaggio dal fiume alla riva: dura meno di un secondo, con la ciambella intorno alla vita.
function portata29(p) {
  const gm = p.gm, C = gm.ciamb29, k = Math.min(1, C.t / 54), q = k * k * (3 - 2 * k), x1 = p.safe.x + p.w / 2, y1 = p.safe.y + p.h; p.anim++; C.x = C.x0 + (x1 - C.x0) * q; C.y = C.y0 + (y1 - 8 - C.y0) * q - Math.sin(k * 3.14) * 34; p.x = C.x - p.w / 2; p.y = C.y + 10 - p.h; p.vx = p.vy = 0; p.ground = false; p.face = sign(x1 - C.x0) || p.face; p.hurtT = 0; if (C.t % 4 === 0) gm.wd.part(C.x + rnd(16) - 8, C.y + 8, 0, .6, 24, { f: 'goccia', g: .12 });
  if (k >= 1) { p.x = p.safe.x; p.y = p.safe.y; p.ground = true; C.st = 'grazie'; C.t = 0; gm.control = true; p.inv = 90; p.trail = []; sfx('atterra'); }
}
function drawCiambella29(gm, cx, cy) { const C = gm.ciamb29; if (!C || C.st === 'via') return; const f = 'cosa29/ciambella' + C.f, [w, h] = frameSize(f); spr(f, Math.round(C.x - cx - w / 2), Math.round(C.y - cy - h / 2)); if (C.st === 'grazie' && C.t > 12 && gm.p.ground && gm.control) invito(C, gm.p.cx - cx, gm.p.y - cy - 20); }

// ---------- 49. la zia di Dante: pizzica le guance e regala maglioni che proteggono davvero ----------
const SFILA29 = ['ADDIO, MAGLIONE. PIZZICAVI.', 'È RIMASTO SOLO IL COLLO!', 'SI È SFILATA UNA MANICA!'];
function passoZia29(gm) {
  const wd = gm.wd, p = gm.p; if (gm.zia29 === undefined) { gm.zia29 = null; const c = gm.maglia29 > 0; if (!save.nozia29 && vera27(gm) && !c && (p.who === 'dante' || p.partner === 'dante') && rnd() < .2) { const L = piano29(gm, 18, wd.w - 16, 7).filter(([a]) => !gm.scala29 || a * 16 > gm.scala29.x + gm.scala29.w + 20 || a * 16 + 112 < gm.scala29.x - 20); if (L.length) { const [tx, ty] = uno29(L); nasceZia29(gm, tx * 16 + 56, ty * 16); } } }
  const Z = gm.zia29; if (!Z) return; Z.t++; const d = p.cx - Z.x, alto = Math.abs(p.feet - Z.y) < 6;
  if (Z.st === 'maglia') {
    Z.f = 2; Z.face = d < 0 ? -1 : 1; if (Math.abs(d) < 120 && Math.abs(p.feet - Z.y) < 70 && p.who !== 'dante' && !Z.detto && quieto27(gm)) { Z.detto = 1; gm.pop(Z.x, Z.y - 42, 'E MIO NIPOTE? LO FACCIA VENIRE!', 'g'); sfx('voce2'); }
    if (p.who === 'dante' && Math.abs(d) < 50 && alto && p.ground && quieto27(gm) && !p.low && !(p.angel > 0)) { Z.st = 'corre'; Z.t = 0; gm.control = false; p.vx = 0; p.pose = null; gm.pop(Z.x, Z.y - 42, 'CHI SI VEDE! IL MIO NIPOTINO!', 'g'); sfx('voce2'); } return;
  }
  if (Z.st === 'dopo') { Z.f = Z.t < 260 ? 0 : 2; Z.face = d < 0 ? -1 : 1; if (Z.t === 30) { gm.pop(Z.x, Z.y - 42, 'E COPRITI! GIÙ C\'È IL GHIACCIO!', 'g'); sfx('voce2'); } return; }
  p.vx = 0; p.inv = Math.max(p.inv, 4); p.face = Z.x < p.cx ? -1 : 1; p.idle = 0; if (Z.st === 'corre') { Z.f = 0; Z.face = sign(d) || 1; if (Math.abs(d) > 27) Z.x += Z.face * 1.6; else if (Z.t > 30) { Z.st = 'pizzica'; Z.t = 0; } return; }
  if (Z.st === 'pizzica') { Z.f = 1; p.pose = 'colpito'; if (Z.t % 16 === 2 && Z.t < 90) sfx('gomma'); if (Z.t === 8) gm.pop(Z.x, Z.y - 42, 'MA QUANTO SEI SCIUPATO!', 'g'); if (Z.t === 62) gm.pop(p.cx, p.y - 16, 'ZIA… DAVANTI A TUTTI…', 'o'); if (Z.t > 120) { Z.st = 'regala'; Z.t = 0; p.pose = null; } return; }
  Z.f = Z.t < 120 ? 3 : 0; if (Z.t === 6) { gm.pop(Z.x, Z.y - 42, 'TIENI: L\'HO FATTO IO. LANA DI CERBERO.', 'g'); sfx('applauso9'); } if (Z.t === 120) { gm.maglia29 = 3; sfx('trofeo'); wd.burst(p.cx, p.cy, 10); gm.pop(p.cx, p.y - 16, 'MAGLIONE: PARA TRE COLPI', 'y'); trofeo('zia29'); } if (Z.t > 150) { Z.st = 'dopo'; Z.t = 0; gm.control = true; p.pose = null; }
}
export function nasceZia29(gm, x, y) { return (gm.zia29 = { x, y, t: 0, st: 'maglia', f: 2, face: -1 }); }
function drawZia29(gm, cx, cy) {
  const Z = gm.zia29; if (!Z) return; const X = Math.round(Z.x - cx), Y = Math.round(Z.y - cy) + 1; if (X < -60 || X > W + 60) return; const salta = Z.st === 'corre' ? Math.abs(Math.sin(Z.t * .3)) * 4 : Z.st === 'dopo' && Z.t < 90 ? Math.abs(Math.sin(Z.t * .16)) * 3 : 0; sprFeet('comparse/zia' + Z.f, X, Y - salta, Z.face < 0);
  if (Z.st === 'pizzica') { const p = gm.p, x = p.cx - cx, y = p.y - cy + 9, j = (Z.t >> 2) & 1; for (const s of [-1, 1]) { rect(x + s * 5 - 2 + j * s, y, 4, 3, '#f04838'); rect(x + s * 5 - 1 + j * s, y + 1, 2, 1, '#f8a088'); } }
}
// Il maglione si vede addosso in ogni grafica: le righe di lana prendono luci e ombre del vestito vero che c'è sotto.
const lana29 = {}, RIGHE29 = [[228, 120, 30], [70, 140, 48]];
function tesse29(k) {
  const T = TESTE[k], f = FRAMES[k]; if (!T || !f || f[2] > f[3] * 1.5) return null; const s = fonte(k); if (!s) return null; const id = epoca29() + k, v = lana29[id]; if (v && v.s === s[0] && v.a === s[1] && v.b === s[2]) return v;
  const m = s[4], z = m ? m[7] || 4 : s[3], l = m ? m[5] : 0, t = m ? m[6] : 0, w = m ? m[3] : f[2] * z, h = m ? m[4] : f[3] * z, c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(s[0], s[1] - l, s[2] - t, w, h, 0, 0, w, h); const D = q.getImageData(0, 0, w, h), d = D.data, y0 = Math.round((T[2] - .5) * z + t), y1 = Math.round((T[2] + 10.5) * z + t); let L = 0, n = 0;
  const lum = i => d[i] * .3 + d[i + 1] * .55 + d[i + 2] * .15, pelle = i => d[i] > 150 && d[i + 1] > d[i] * .5 && d[i + 1] < d[i] * .86 && d[i + 2] < d[i + 1] * .97 && d[i] - d[i + 2] > 44; for (let y = y0; y < y1; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (y >= 0 && y < h && d[i + 3] > 127 && lum(i) > 26 && !pelle(i)) { L += lum(i); n++; } } L = n ? L / n : 90;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, e = lum(i); if (y < y0 || y >= y1 || d[i + 3] < 100 || e < 24 || pelle(i)) { d[i + 3] = 0; continue; } const Y = (y - t) / z - T[2], X = (x - l) / z - T[0] - .5, cuore = Y > 2 && Y < 7 && Math.abs(X) < (Y < 4 ? 2.6 : (7 - Y) * .9) && !(Y < 3 && Math.abs(X) < .6), C = cuore ? [248, 232, 200] : RIGHE29[((Y + 9) / 2.4 | 0) & 1], r = clamp(e / L, .45, 1.35), punto = z > 1 && ((x / z * 2 | 0) + (y / z * 2 | 0) & 1) ? .9 : 1; for (let j = 0; j < 3; j++) d[i + j] = Math.min(255, C[j] * r * punto); }
  q.putImageData(D, 0, 0); return (lana29[id] = { s: s[0], a: s[1], b: s[2], c, l, t, z, w, h });
}
function copre29(nome, x, y, flip) { if (!nome.startsWith('dante/')) return; const v = tesse29(nome); if (!v) return; const f = FRAMES[nome]; g.save(); g.translate(x + (flip ? f[2] : 0), y); if (flip) g.scale(-1, 1); g.drawImage(v.c, -v.l / v.z, -v.t / v.z, v.w / v.z, v.h / v.z); g.restore(); }

// ---------- 63. l'ombra staccabile: va avanti da sola, apre, spaventa, e poi si richiama ----------
FA.ombra = (p, gm) => { if (gm.ombra29 || !p.ground || p.ride && p.ride.scala) { gm.pop(p.cx, p.y - 12, gm.ombra29 ? 'È GIÀ IN GIRO!' : 'NON QUI', 'l'); return false; } gm.ombra29 = { x: p.cx, y: p.feet, d: p.face, w: p.who, st: 'va', t: 0, n: 0, cad: 0, bu: new Set(), fatto: 0 }; sfx('strappo'); gm.pop(p.cx, p.y - 12, 'STRAPP! VAI AVANTI TU.', 'c'); return true; };
function passoOmbra29(gm) {
  const O = gm.ombra29; if (!O) return; const wd = gm.wd, p = gm.p; O.t++; if (p.dead) { gm.ombra29 = null; return; }
  const pieno = (x, y) => wd.isSolid(Math.floor(x / 16), Math.floor(y / 16)), appoggio = (x, y) => pieno(x, y) || wd.isOneWay(Math.floor(x / 16), Math.floor(y / 16)) || wd.at(Math.floor(x / 16), Math.floor(y / 16)) === '^', ferma = s => { O.st = 'ferma'; O.t = 0; if (s) gm.pop(O.x, O.y - 40, s, 'c'); };
  const apre = () => { if (wd.porta) return; wd.bloccata = wd.porta = true; for (const e of wd.ents) if (e.k === 'θ') e.fatto = e.giu = true; wd.shake = 8; sfx('leva'); O.fatto = 1; gm.pop(O.x, O.y - 40, 'PERMESSO. APERTO!', 'y'); };
  for (const e of wd.ents) { if (e.gone) continue; const dx = Math.abs((e.x + e.w / 2) - O.x), dy = O.y - e.y; if (e.libro && !e.open && !e.nasc && dx < 16 && dy > 0 && dy < 76) { e.bump(gm); O.fatto = 1; } else if (e.item && dx < 16 && dy > -6 && dy < 60 && !(e.ph && e.t < 16)) e.take(gm); else if (e.enemy && !e.boss && dx < 24 && Math.abs(dy - e.h) < 34 && !O.bu.has(e)) { O.bu.add(e); e.fermo = 170; gm.pop(e.x + e.w / 2, e.y - 8, 'BU!', 'c'); sfx('verso'); O.fatto = 1; } else if (e.k === 'θ' && dx < 14 && Math.abs(dy) < 10) apre(); }
  if (O.st === 'va') {
    const nx = O.x + O.d * 2.5; if (wd.at(Math.floor((nx + O.d * 6) / 16), Math.floor((O.y - 10) / 16)) === 'Δ') apre();
    if (pieno(nx + O.d * 5, O.y - 3)) { let su = 0; while (su < 84 && pieno(nx + O.d * 5, O.y - 3 - su)) su += 4; if (su >= 84 || pieno(O.x, O.y - 30)) { ferma('FIN QUI CI ARRIVO.'); return; } O.y -= 3; O.n = 1; } else if (O.n && pieno(nx + O.d * 5, O.y)) { O.x = nx; O.y = Math.ceil(O.y / 16) * 16; O.n = 0; } else O.x = nx;
    if (!O.n) { if (!appoggio(O.x, O.y + 1)) { const giu = Math.floor((O.y + 1) / 16); let y = giu; while (y < wd.h && !appoggio(O.x, y * 16 + 2) && wd.at(Math.floor(O.x / 16), y) !== 'w') y++; if (y >= wd.h || wd.at(Math.floor(O.x / 16), y) === 'w') { O.x -= O.d * 5; if (!O.cad++) { ferma('NON SO NUOTARE. TI ASPETTO QUI.'); return; } } else O.y = Math.min(y * 16, O.y + 4); } else O.y = Math.floor((O.y + 1) / 16) * 16; }
    if (O.t > 260 || Math.abs(O.x - p.cx) > 420 || O.x < 12 || O.x > wd.w * 16 - 12) ferma('IO MI FERMO QUI. MI RICHIAMI TU?');
  } else if (O.st === 'ferma') { if (O.t > 20 && hit.up && gm.control && p.ground) { O.st = 'torna'; O.t = 0; O.ch = 1; gm.pop(p.cx, p.y - 18, 'OMBRA! A CASA!', colore29[p.who]); sfx('fischio'); } else if (O.t > 1100) { O.st = 'torna'; O.t = 0; gm.pop(p.cx, p.y - 18, 'È TORNATA DA SOLA. OFFESA.', 'c'); } }
  else { const k = Math.min(1, O.t / 46); O.x += (p.cx - O.x) * (.04 + k * .2); O.y += (p.feet - O.y) * (.04 + k * .2); O.d = sign(p.cx - O.x) || O.d; if (O.t > 46 || Math.hypot(p.cx - O.x, p.feet - O.y) < 5) { if (O.ch && O.fatto) trofeo('ombra29'); sfx('scatto2'); gm.pop(p.cx, p.y - 16, O.ch ? 'CLAC! RIATTACCATA.' : 'CLAC.', 'c'); gm.ombra29 = null; } }
}
function drawOmbra29(gm, cx, cy) {
  const O = gm.ombra29; if (!O) return; const X = O.x - cx, Y = O.y - cy + 1; if (X < -30 || X > W + 30) return; const w = O.w, n = w === 'virgilio' ? 1 : 3, f = w + '/' + (O.st === 'ferma' ? (w === 'bea' ? 'aspetta' : w === 'virgilio' ? 'clessidra' : 'fermo1') : O.n ? 'guarda' : 'corsa' + ((O.t >> 2) & n)), a = g.globalAlpha; g.globalAlpha = a * .5; for (const [i, j] of [[-1, 0], [1, 0], [0, -1]]) sprBody(f, X + i, Y + j, O.d < 0, '#a8b8f8'); g.globalAlpha = a * (O.st === 'torna' ? .7 : .94); sprBody(f, X, Y, O.d < 0, '#141c38'); g.globalAlpha = a;
  const yo = Y - { dante: 22, bea: 25, virgilio: 22 }[w], xo = X + O.d * 3; if (O.t % 130 > 5) for (const k of [0, 4]) { const x = xo + O.d * k - 1; if (superG()) { tondaS(x, yo - 1, 3, 4, 1.5, '#fff'); tondaS(x + (O.d > 0 ? 1.4 : .2), yo + .4, 1.4, 1.8, .7, '#141c38'); } else { rect(x, yo - 1, 3, 3, 'w'); rect(x + (O.d > 0 ? 2 : 0), yo, 1, 1, 'k'); } } if (O.st === 'ferma' && O.t > 20 && gm.control && gm.p.ground && !(gm.scala29 && gm.scala29.vic)) invito(O, gm.p.cx - cx, gm.p.y - cy - 20);
}

// ---------- 64. le scarpe scambiate: destra è sinistra, ma si corre il doppio ----------
FA.scarpe = (p, gm) => { if (p.scarpe29 > 0) return false; p.scarpe29 = 600; p.botte29 = gm.hits; sfx('riff'); gm.pop(p.cx, p.y - 12, 'LA DESTRA A SINISTRA… VIA!', 'o'); return true; };
const specchia29 = q => { const v = q.left; q.left = q.right; q.right = v; };

// ---------- agganci all'eroe ----------
{
  const passo = Player.prototype.step, cade = Player.prototype.fall, male = Player.prototype.hurt;
  Player.prototype.step = function () {
    const gm = this.gm; if (gm.ciamb29 && gm.ciamb29.st === 'porta' && gm.p === this) { portata29(this); return; } if (!(this.scarpe29 > 0) || this.dead) { passo.call(this); return; }
    const m = this.max, a = this.acc; if (!this.auto) { specchia29(pad); specchia29(hit); specchia29(rel); } this.max = m * 1.95; this.acc = a * 1.9; try { passo.call(this); } finally { this.max = m; this.acc = a; if (!this.auto) { specchia29(pad); specchia29(hit); specchia29(rel); } } if (this.ground && Math.abs(this.vx) > 1.6 && this.anim % 7 === 0) gm.wd.part(this.cx - this.face * 7, this.feet, -this.face * .7, -.2, 14, { f: 'fumo' });
    if (--this.scarpe29 === 0) { sfx('tonfo'); gm.pop(this.cx, this.y - 14, 'RIMESSE DRITTE. CHE SOLLIEVO.', 'o'); if (gm.hits === this.botte29) trofeo('scarpe29'); }
  };
  Player.prototype.fall = function () { if (!salva29(this)) cade.call(this); };
  Player.prototype.hurt = function (n, dir, spina) {
    const gm = this.gm; if (!(gm.maglia29 > 0) || this.who !== 'dante' || this.inv > 0 || this.dead || gm.over || save.trucchi.eterno || intoccabile26(this, spina)) { male.call(this, n, dir, spina); return; }
    gm.maglia29--; this.inv = 80; this.vy = -2; sfx('strappo'); gm.wd.shake = 4; gm.pop(this.cx, this.y - 14, SFILA29[gm.maglia29], 'g'); for (let i = 0; i < 12; i++) gm.wd.part(this.cx, this.cy, rnd(3) - 1.5, -1 - rnd(1.6), 34, { c: 'og'[i & 1], s: 2, g: .09 });
  };
}
export function passoSorprese29(gm) { if (!gm.p) return; passoScala29(gm); passoCiambella29(gm); passoZia29(gm); passoOmbra29(gm); }
export function sottoSorprese29(gm, cx, cy) { ganci.maglia29 = gm.maglia29 > 0 ? copre29 : null; drawScala29(gm, cx, cy); drawOmbra29(gm, cx, cy); drawZia29(gm, cx, cy); }
export function sopraSorprese29(gm, cx, cy) {
  ganci.maglia29 = null; drawCiambella29(gm, cx, cy); const p = gm.p; if (gm.scala29 && gm.scala29.vic && gm.control && p.ground && !(gm.scala29.q > 0)) invito(gm.scala29, p.cx - cx, p.y - cy - 20);
  if (p.scarpe29 > 0 && !p.dead) { const x = p.cx - cx, y = p.y - cy - 24; if (p.scarpe29 > 120 || (p.scarpe29 >> 3) & 1) spr('icone/scarpe29', x - 8, y); rect(x - 11, y + 15, 22, 4, 'k'); rect(x - 10, y + 16, 20 * p.scarpe29 / 600, 2, 'y'); }
}
