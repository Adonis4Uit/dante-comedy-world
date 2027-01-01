// Mondo: mappa, urti, telecamera, particelle, disegno dello sfondo.
import { velo30 } from './cartone.js';
import { pedana31, lastra31, tonda31 } from './pedane31.js';
import { terraS, ombreMuri, alone, volumeS, buioS, cosaS } from './supera.js';
import { drawAcqua9, drawAcquaS } from './cura.js';
import { g, W, H, TILE, PAL, spr, sprPart, sprFeet, sprBody, rect, text, hasFrame, frameSize, clamp, rnd, overlap, save, svuota, sedici, veri31, superG, pulviscolo, cartone } from './core.js';
import { DECO, MAKE } from './actors.js';
import { flusso9 } from './viaggi.js';
import { corrente, drawCorrente, drawVagone, drawPennarello } from './ambienti.js';

const SOLID = new Set(['#', 'X', 'D', 'v', '_', '⇒', '⇐', '▦']); // ▦ = blocco che esiste solo nella sua epoca (epoche.js)
// [ ] passerelle che le campane accendono e spengono, _ inchiostro che sparisce dietro ai passi, Δ portone tenuto aperto da una pedana.
const KEEP = new Set(['#', '=', '^', 'w', 'X', 'D', '?', 'v', '[', ']', '_', 'Δ', '«', '»', '˄', '˅', '♪', '⇒', '⇐', '▦']);

// Una nuvola lunga quanto serve, con le due punte tonde: prima si ripeteva un pezzo da due caselle e restava tagliata (0.1.15).
const NUV9 = {}; svuota.push(() => { for (const k in NUV9) delete NUV9[k]; });
function nuvolone(n) {
  const z = sedici() && !veri31() ? 2 : 1, k = n + '.' + z; if (NUV9[k]) return NUV9[k]; const w = n * 16 * z, h = 16 * z, c = document.createElement('canvas'); c.width = w; c.height = h; c.z = z; const q = c.getContext('2d'), I = q.createImageData(w, h), B = [];
  const N = Math.max(2, Math.round(n * 1.6)), passo = (n * 16 - 11) / (N - 1); for (let i = 0; i < N; i++) { const x = 5.5 + i * passo; B.push([x, 6.4 - (i % 3 === 1 ? 0 : .3), i === 0 || i === N - 1 ? 4.4 : i % 3 === 1 ? 5.6 : 5], [x + (i < N - 1 ? passo / 2 : 0), 8.4, 4]); }
  const dentro = (x, y) => B.some(([a, b, r]) => (x - a) ** 2 + (y - b) ** 2 < r * r), M = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) M[y * w + x] = dentro((x + .5) / z, (y + .5) / z) ? 1 : 0;
  const m = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : M[y * w + x]; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (!m(x, y)) continue; const o = (y * w + x) * 4, orlo = !m(x - 1, y) || !m(x + 1, y) || !m(x, y - 1) || !m(x, y + 1), sotto = !m(x, y + 2 * z) || !m(x + z, y + 2 * z), mezzo = z > 1 && (!m(x, y + 3 * z) || !m(x + z, y + 3 * z)), col = orlo ? [0, 0, 0] : sotto ? [164, 212, 252] : mezzo ? [214, 236, 252] : [252, 252, 252]; I.data[o] = col[0]; I.data[o + 1] = col[1]; I.data[o + 2] = col[2]; I.data[o + 3] = 255; }
  q.putImageData(I, 0, 0); return (NUV9[k] = c);
}
// Chi sta coi piedi per terra: si guarda che disegno usa. Restano fuori le cose appese e quelle che volano.
const APPESI9 = new Set(['5', '▓']), LARGO9 = { 'scena/panni': .47, 'scena/panca': .46, 'scena/panchina': .46, 'scena/letto': .46 }, PONTE9 = new Set(['რ', '4']), PIEDI9 = {};
export function piede9(c) {
  if (c in PIEDI9) return PIEDI9[c]; let f = null; if (APPESI9.has(c)) f = null; else if (DECO[c]) f = DECO[c]; else if (c === 'γ') f = 'comparse/gatto0'; else if (MAKE[c]) { const q = String(MAKE[c]), m = /new (?:Tipo|Molla9|Gatto|Fan|Distributore|Campana|Ciacco)\b/.test(q) && q.match(/'((?:scena|comparse|nemici)\/[a-zà-ù0-9]+)'/i); if (m) f = hasFrame(m[1]) ? m[1] : hasFrame(m[1] + '0') ? m[1] + '0' : null; }
  if (!f && 'iElhG'.includes(c)) f = 'scena/cartello'; return (PIEDI9[c] = f);
}
const VOLUME = { '⇒': 16, '⇐': 16, '♪': 7, '[': 8, ']': 8, 'v': 8 };
export class World {
  constructor(def) {
    this.def = def; this.w = def.map[0].length; this.h = def.map.length;
    this.grid = def.map.map(r => r.split(''));
    this.spawns = []; this.deco = []; this.dark = []; this.ents = []; this.parts = []; this.shots = []; this.bolts = [];
    this.cam = { x: 0, y: this.h * TILE - H, lock: null }; this.t = 0; this.shake = 0; this.reveal = 0; this.start = { x: 40, y: 160 };
    this.darkA = 0; this.fase = 0; this.faseT = 99; this.porta = false; this.inch = {}; this.fogli = []; this.vento = 0; this.ventoN = 0; this.suono = 0; this.muto = 0; let sign = 0, page = def.pagBase || 0, gui = 0, num = {};
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const c = this.grid[y][x]; if (KEEP.has(c) || c === '.') continue;
      this.grid[y][x] = '.'; if (c === '~' && def.map[y][x - 1] === '~') continue;
      this.spawns.push({ c, x: x * TILE + 8, y: (y + 1) * TILE, tx: x, ty: y, live: false, dead: false });
    }
    // Dove una lettera stava dentro l'acqua o dentro una passerella, la casella torna acqua o passerella: niente buchi.
    for (const s of this.spawns) { const { tx: x, ty: y } = s, a = this.at(x - 1, y), b = this.at(x + 1, y); if (this.grid[y][x] !== '.') continue; if (a === 'w' && b === 'w' || s.c === 'f' && (a === 'w' || b === 'w' || this.at(x, y + 1) === 'w' && this.at(x - 1, y + 1) !== '.')) { if (a === 'w' || b === 'w') this.grid[y][x] = 'w'; } else if (a === '=' && b === '=') this.grid[y][x] = '='; }
    // I cartelli si numerano da sinistra a destra.
    this.spawns.sort((a, b) => a.x - b.x);
    for (const s of this.spawns) { if (s.c === 'i') s.sign = sign++; if (s.c === 'P') s.idx = page++; if (s.c === 'A') s.gui = gui++; s.num = num[s.c] = (num[s.c] || 0) + 1; }
    const o = this.spawns.filter(s => s.c === '('), c = this.spawns.filter(s => s.c === ')');
    o.forEach((a, i) => this.dark.push([a.x, c[i] ? c[i].x : 1e9]));
    const fa = this.spawns.filter(s => s.c === '{'), fc = this.spawns.filter(s => s.c === '}'); fa.forEach((a, i) => this.fogli.push([a.x - 8, a.y - 16, fc[i] ? fc[i].x + 8 : a.x + 200]));
    this.spawns = this.spawns.filter(s => !'(){}'.includes(s.c)); for (const s of this.spawns) this.posa(s);
  }
  // Quello che sta per terra, sta per terra (0.1.15): scende fino al primo appoggio e si sposta se ha mezza base nel vuoto.
  regge(tx, ty) { const c = this.at(tx, ty); return SOLID.has(c) || c === '=' || c === 'Δ'; }
  // Vale per tutto quello che ha i piedi: arredi, persone ferme, panni stesi, botteghe. Se non trova posto si porta dietro una pedana (0.1.22).
  posa(s) {
    const f9 = piede9(s.c); if (!f9) return; const giu = tx => { let y = s.ty + 1; if (this.isSolid(tx, s.ty)) return -1; while (y < this.h && !this.regge(tx, y)) y++; return y < this.h ? y : -1; };
    const [w] = frameSize(f9), m = Math.min(w * (LARGO9[f9] || .42), 30), ok = (x, y) => { for (let q = x - m; ; q = Math.min(q + 8, x + m)) { const t = Math.floor(q / TILE); if (!this.regge(t, y) || this.isSolid(t, y - 1)) return false; if (q >= x + m) return true; } };
    // Prima il pavimento più vicino, poi un poco più in là; si preferisce restare alla stessa altezza.
    let best = null; for (let k = 0; k < 72; k += 2) for (const v of k ? [k, -k] : [0]) { const x = s.x + v, t = Math.floor(x / TILE), y = giu(t); if (y < 0 || !ok(x, y)) continue; const c = k + Math.abs(y - s.ty - 1) * 10; if (!best || c < best[2]) best = [x, y, c]; }
    if (best && (best[1] - s.ty - 1 < 5 || !PONTE9.has(s.c))) { s.x = best[0]; s.y = best[1] * TILE; s.tx = Math.floor(s.x / TILE); s.ty = best[1] - 1; return; }
    if (PONTE9.has(s.c) && s.ty + 1 < this.h) { for (let t = Math.floor((s.x - m) / TILE); t <= Math.floor((s.x + m) / TILE); t++) if (this.at(t, s.ty + 1) === '.') this.grid[s.ty + 1][t] = '='; s.y = (s.ty + 1) * TILE; return; }
    s.storto = true;
  }
  at(tx, ty) { if (tx < 0 || tx >= this.w) return '#'; if (ty < 0 || ty >= this.h) return '.'; return this.grid[ty][tx]; }
  isSolid(tx, ty) { const c = this.at(tx, ty); return SOLID.has(c) || (c === 'Δ' && !this.porta); }
  // Lastra bassa 'v': occupa solo la metà alta della casella, sotto ci si passa strisciando.
  low(tx, ty) { return this.at(tx, ty) === 'v'; }
  hitBox(tx, ty, y0, y1) { return this.isSolid(tx, ty) && (!this.low(tx, ty) || (y0 < ty * TILE + 8 && y1 > ty * TILE)); }
  // Un corpo largo w e alto h, coi piedi a feet, ci sta?
  fits(x, feet, w, h) { for (let ty = Math.floor((feet - h + .01) / TILE); ty <= Math.floor((feet - .01) / TILE); ty++) for (let tx = Math.floor((x + .01) / TILE); tx <= Math.floor((x + w - .01) / TILE); tx++) if (this.hitBox(tx, ty, feet - h, feet)) return false; return true; }
  isOneWay(tx, ty) { const c = this.at(tx, ty); return c === '=' || (c === '?' && this.reveal > 0) || (c === '[' && !this.fase) || (c === ']' && this.fase === 1) || (c === '♪' && this.suono > 0); }
  suona() { this.fase ^= 1; this.faseT = 0; }
  // Inchiostro: la casella calpestata si cancella poco dopo.
  calpesta(tx, ty) { const k = tx + ',' + ty; if (this.inch[k] === undefined) this.inch[k] = 26; }
  rifaiInchiostro() { for (const k in this.inch) { const [x, y] = k.split(',').map(Number); this.grid[y][x] = '_'; } this.inch = {}; }
  // Sposta un corpo {x,y,w,h,vx,vy}. x,y = angolo in alto a sinistra.
  move(e, dx, dy) {
    e.hitX = 0; const wasGround = e.ground; e.ground = false; e.head = false; e.ride = null;
    if (dx) {
      e.x += dx; const y0 = Math.floor((e.y + .01) / TILE), y1 = Math.floor((e.y + e.h - .01) / TILE);
      const tx = Math.floor((dx > 0 ? e.x + e.w - .001 : e.x) / TILE);
      for (let ty = y0; ty <= y1; ty++) if (this.hitBox(tx, ty, e.y + .01, e.y + e.h - .01)) { const sp = ty * TILE; if (e.nudge && !save.duri26 && !wasGround && e.vy > -1.6 && ty === y1 && !this.low(tx, ty) && e.y + e.h - sp <= 6 && this.fits(e.x, sp, e.w, e.h)) { e.y = sp - e.h; continue; } e.x = dx > 0 ? tx * TILE - e.w : (tx + 1) * TILE; e.hitX = Math.sign(dx); break; }
    }
    const oldB = e.y + e.h; e.y += dy;
    if (dy < 0) {
      const ty = Math.floor(e.y / TILE), a = Math.floor((e.x + .01) / TILE), b = Math.floor((e.x + e.w - .01) / TILE);
      let hits = [], bot = ty * TILE; for (let tx = a; tx <= b; tx++) if (this.hitBox(tx, ty, e.y, e.y + 1)) { hits.push(tx); bot = Math.max(bot, ty * TILE + (this.low(tx, ty) ? 8 : TILE)); }
      if (hits.length) {
        // Spigolo preso per pochi pixel: si scivola di lato invece di sbattere.
        const l = (hits[0]) * TILE, r = (hits[hits.length - 1] + 1) * TILE;
        if (e.nudge && e.x + e.w - l <= 5 && !this.isSolid(hits[0] - 1, ty)) e.x = l - e.w - .01;
        else if (e.nudge && r - e.x <= 5 && !this.isSolid(hits[hits.length - 1] + 1, ty)) e.x = r + .01;
        else { e.y = bot; e.head = true; }
      }
    } else {
      const gen = e.nudge && !save.duri26 && !e.drop ? 5.5 : 0, B = e.y + e.h, a = Math.floor((e.x + .01) / TILE), b = Math.floor((e.x + e.w - .01) / TILE), ty = Math.floor(B / TILE);
      for (let tx = a; tx <= b; tx++) {
        const s = this.isSolid(tx, ty), top = ty * TILE;
        if (s || (!e.drop && !e.noPlat && this.isOneWay(tx, ty) && oldB <= top + .5 + gen)) { if (B >= top) { e.y = top - e.h; e.ground = true; } }
      }
      if (!e.noPlat) for (const p of this.ents) {
        if (!p.plat || p.gone || e.drop || p === e) continue;
        if (e.x + e.w > p.x && e.x < p.x + p.w && oldB <= p.y + 3 + gen * .8 + Math.max(0, -(p.dy || 0)) && e.y + e.h >= p.y - (wasGround ? 2 : 0) && dy >= 0) { e.y = p.y - e.h; e.ground = true; e.ride = p; }
      }
    }
  }
  touching(e, ch) {
    for (let ty = Math.floor((e.y + 3) / TILE); ty <= Math.floor((e.y + e.h - .01) / TILE); ty++)
      for (let tx = Math.floor((e.x + 2) / TILE); tx <= Math.floor((e.x + e.w - 2) / TILE); tx++) if (this.at(tx, ty) === ch) return { tx, ty };
    return null;
  }
  breakAt(x, y, r) {
    let n = 0;
    for (let ty = Math.floor((y - r) / TILE); ty <= Math.floor((y + r) / TILE); ty++) for (let tx = Math.floor((x - r) / TILE); tx <= Math.floor((x + r) / TILE); tx++)
      if (this.at(tx, ty) === 'X' && tx >= 0) { this.grid[ty][tx] = '.'; n++; for (let i = 0; i < 5; i++) this.part(tx * 16 + rnd(16), ty * 16 + rnd(16), rnd(2) - 1, -1 - rnd(2), 30, { c: 'S', s: 4, g: .15 }); }
    return n;
  }
  openDoor() { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (this.grid[y][x] === 'D') { this.grid[y][x] = '.'; this.part(x * 16 + 8, y * 16 + 8, 0, 0, 18, { f: 'fumo' }); } }
  part(x, y, vx, vy, life, o = {}) { if (this.parts.length < 140) this.parts.push({ x, y, vx, vy, life, max: life, ...o }); }
  burst(x, y, n = 6, f = 'scintilla') { for (let i = 0; i < n; i++) { const a = i / n * 6.283; this.part(x, y, Math.cos(a) * 1.4, Math.sin(a) * 1.4, 16, { f }); } }
  inDark(x) { return this.dark.some(([a, b]) => x > a && x < b); }

  updateCam(p, instant) {
    const c = this.cam; let tx = p.x + p.w / 2 - W / 2 + (p.face || 1) * (p.corre26 > 1 ? 50 : 18);
    if (c.lock !== null) tx = c.lock;
    tx = clamp(tx, 0, this.w * TILE - W);
    // I livelli in verticale seguono anche in altezza.
    if (this.h > 12) { const ty = clamp(p.y + p.h / 2 - H * .56, 0, this.h * TILE - H); if (instant) c.y = ty; else { const d = ty - c.y; if (Math.abs(d) > 10 || p.ground || p.scala) c.y += clamp(d * .08, -4, 4.8); } }
    if (instant) c.x = tx; else { const d = tx - c.x; const lim = p.corre26 || p.sca26 > 0 ? 5.4 : 3.2; c.x += clamp(d * .09, -lim, lim); if (Math.abs(d) < .4) c.x = tx; }
    if (this.shake > 0) this.shake--;
  }
  view() {
    const s = this.shake > 0 && !save.still ? ((this.shake >> 1) & 1 ? 2 : -2) : 0;
    return { cx: Math.round(this.cam.x), cy: Math.round(this.cam.y) + s };
  }
  drawBack() {
    const { cx } = this.view(), d = this.def;
    if (d.penna) { rect(0, 0, W, H, 'e'); for (let y = 24; y < H; y += 9) rect(0, y, W, 1, '#c8d8e8'); rect(28 - cx % 640, 0, 1, H, 'p'); return; }
    // Lo sfondo scorre più piano e si ripete specchiato, così non si vede la giunta.
    const off = Math.floor(cx * .25 + (d.treno ? this.t * 1.1 : 0)), n = Math.floor(off / W);
    for (let i = n; i <= n + 1; i++) spr(d.bg, i * W - off, 0, (i & 1) === 1);
    velo30(); if (d.bg === 'sfondi/selva' && d.strato !== '' && !this.senzaLuna && hasFrame('scena/luna')) { const [a, b] = frameSize('scena/luna'); spr('scena/luna', 236 - (cx * .03) % 260, 28); }
    // Secondo strato, più vicino: si muove al doppio della velocità dello sfondo.
    const st = 'sfondi/strato_' + d.id, { cy } = this.view();
    if (d.id === 'acheronte' && d.strato !== '' && this.t % 640 < 9 && !save.still) drawBolt(60 + (Math.floor(this.t / 640) * 83) % 200, 104, this.t);
    if (hasFrame(st) && d.strato !== '' && !superG()) { const o2 = Math.floor(cx * .5), m = Math.floor(o2 / W), h = frameSize(st)[1]; for (let i = m; i <= m + 1; i++) spr(st, i * W - o2, 164 - h - (cy - 12), (i & 1) === 1); }
  }
  drawTiles() {
    const { cx, cy } = this.view(), d = this.def, x0 = Math.floor(cx / TILE), y0 = Math.floor(cy / TILE);
    if (d.penna) { this.drawPenna(cx, cy, x0, y0); return; }
    if (superG()) ombreMuri(this, x0, y0, cx, cy);
    // Fogli giganti dietro alle righe su cui si salta.
    for (const [a, y, b] of this.fogli) { const X = a - cx, Y = y - cy, w = b - a, h = this.h * TILE - 40 - y; if (X > W || X + w < 0) continue; rect(X + 3, Y + 3, w, h, '#100820'); rect(X, Y, w, h, 'k'); rect(X + 1, Y + 1, w - 2, h - 2, '#d8c898'); rect(X + 2, Y + 2, w - 5, h - 5, 'e'); for (let k = 12; k < h - 6; k += 8) rect(X + 14, Y + k, w - 24 - (k * 7) % 40, 1, '#c0b080'); rect(X + 9, Y + 2, 1, h - 5, 'p'); }
    const lus = superG() ? [] : null; let ac = false; for (let ty = y0; ty <= y0 + 12; ty++) for (let tx = x0; tx <= x0 + 21; tx++) {
      const c = tx < 0 || tx >= this.w ? '.' : this.at(tx, ty); if (c === '.') continue;
      const X = tx * TILE - cx, Y = ty * TILE - cy;
      if (corrente(c)) { if (d.viaggio) { flusso9(c, X, Y, this.t + tx * 3 + ty * 7, d.lava); continue; } drawCorrente(c, X, Y, this.t, !corrente(this.at(tx, ty - 1)) && c !== '˅'); continue; } if (d.pennarello && drawPennarello(this, c, tx, ty, X, Y)) continue; if (d.treno && c === '#') { drawVagone(this, tx, ty, X, Y); continue; }
      if (lus) { if (pedana31(this, c, tx, ty, X, Y, tx === x0) || c === 'v' && lastra31(this, tx, ty, X, Y, tx === x0)) continue; if (VOLUME[c] && (c !== '[' && c !== ']' || (c === ']') === (this.fase === 1))) lus.push([X, Y, 16, VOLUME[c]]); }
      if (c === '⇒' || c === '⇐') { const v = c === '⇒' ? 1 : -1, k = ((this.t * v >> 1) % 8 + 8) % 8; rect(X, Y, 16, 16, 'k'); rect(X, Y + 1, 16, 6, 'd'); for (let i = -8; i < 16; i += 8) { const x = X + i + k; if (x >= X && x < X + 14) { rect(x, Y + 2, 2, 4, 'y'); rect(x + (v > 0 ? 2 : -1), Y + 3, 1, 2, 'y'); } } rect(X, Y + 7, 16, 1, 'l'); sprPart(d.biome + '_fill', (tx & 1) * 16, 0, 16, 7, X, Y + 9); rect(X + 6, Y + 9, 5, 5, 'k'); rect(X + 7, Y + 10, 3, 3, 'l'); continue; }
      if (c === '♪') { const v = this.suono, su = v > 0, lamp = v < 46 && (this.t >> 2) & 1, y = Y + Math.round(Math.sin(this.t * .1 + tx * .8) * (su ? 1 : 0)); if (su && !lamp) { rect(X, y, 16, 7, 'k'); rect(X, y + 1, 16, 5, 'yocp'[tx & 3]); rect(X, y + 1, 16, 1, 'w'); rect(X + 7, y + 3, 2, 2, 'k'); } else for (let i = 0; i < 16; i += 5) rect(X + i, Y + 2, 2, 1, su ? 'y' : '#7c7cb0'); continue; }
      if (c === '#') {
        if (superG() && terraS(this, c, tx, ty, X, Y)) continue;
        const up = this.at(tx, ty - 1) !== '#' || ty === 0;
        sprPart(d.biome + (up && ty > 0 ? '_top' : '_fill'), (tx & 1) * 16, (ty & 1) * 16, 16, 16, X, Y);
        // Ogni tanto, dentro i muri, un dettaglio: finestra, fossile, teschio.
        if (!up && (tx * 7 + ty * 11) % 23 === 0 && ty < this.h - 2 && this.at(tx, ty + 1) === '#' && this.at(tx - 1, ty) === '#' && this.at(tx + 1, ty) === '#' && hasFrame('dettaglio_' + d.biome)) spr('dettaglio_' + d.biome, X, Y);
        const e = up ? 4 : 0;
        if (tx > 0 && this.at(tx - 1, ty) !== '#') rect(X, Y + e, 1, 16 - e, 'k');
        if (tx < this.w - 1 && this.at(tx + 1, ty) !== '#') rect(X + 15, Y + e, 1, 16 - e, 'k');
        if (ty < this.h - 1 && this.at(tx, ty + 1) !== '#' && this.at(tx, ty + 1) !== 'v') rect(X, Y + 15, 16, 1, 'k');
      } else if (c === 'v') {
        sprPart(d.biome + '_fill', (tx & 1) * 16, 0, 16, 8, X, Y); rect(X, Y + 7, 16, 1, 'k'); for (let k = 0; k < 16; k += 4) { rect(X + k, Y + 8, 3, 1, 'k'); rect(X + k + 1, Y + 9, 1, 1 + ((tx * 7 + k) & 3) % 2, 'k'); }
        if (tx > 0 && !this.isSolid(tx - 1, ty)) rect(X, Y, 1, 8, 'k'); if (!this.isSolid(tx + 1, ty)) rect(X + 15, Y, 1, 8, 'k');
      } else if (c === '_') {
        if (superG() && cosaS('crollo', X, Y + (this.inch[tx + ',' + ty] !== undefined ? ((this.t >> 1) & 1) : 0), 16, 16)) continue; const k = this.inch[tx + ',' + ty], j = k !== undefined ? 1 : 0; rect(X, Y + j, 16, 16, 'k'); rect(X, Y + 1 + j, 16, 14, 'n'); rect(X, Y + 1 + j, 16, 2, k !== undefined && (k >> 1) & 1 ? 'c' : 'u'); for (let i = 0; i < 3; i++) rect(X + 2 + i * 5, Y + 5 + ((tx * 5 + i * 3) % 7) + j, 3, 1, 'v'); if (this.at(tx, ty + 1) !== '_' && this.at(tx, ty + 1) !== '#') for (let i = 0; i < 4; i++) rect(X + 1 + i * 4, Y + 16, 2, 1 + ((tx * 3 + i * 5 + (this.t >> 4)) % 5), 'n');
      } else if (c === 'Δ') { if (!this.porta) spr('portone', X, Y); else { rect(X, Y, 2, 16, 'k'); rect(X + 14, Y, 2, 16, 'k'); if (!this.isSolid(tx, ty - 1) && this.at(tx, ty - 1) !== 'Δ' || this.at(tx, ty - 1) === '#') spr('portone', X, Y - 12); } }
      else if (c === '[' || c === ']') {
        const on = (c === ']') === (this.fase === 1), a = c === '[' ? ['r', 'R', 'p'] : ['u', 'n', 'c'], lampo = this.faseT < 14 && (this.t >> 1) & 1; if (on) { rect(X, Y, 16, 8, 'k'); rect(X, Y + 1, 16, 6, lampo ? 'w' : a[0]); rect(X, Y + 1, 16, 1, a[2]); rect(X, Y + 6, 16, 1, a[1]); rect(X + 7, Y + 3, 2, 2, 'w'); } else for (let i = 0; i < 16; i += 4) { rect(X + i, Y, 2, 1, a[0]); rect(X + i + 1, Y + 7, 2, 1, a[0]); }
      } else if (c === '=' || c === '?') {
        const vis = c === '=' || this.reveal > 40 || (this.reveal > 0 && (this.t >> 2) & 1);
        if (!vis) { if ((this.t + tx * 9) % 70 < 6) spr('scintilla0', X + 4, Y, false); continue; }
        if (c === '?') { rect(X, Y, 16, 1, 'w'); rect(X, Y + 1, 16, 4, (this.t >> 3) & 1 ? 'c' : 'y'); rect(X, Y + 5, 16, 1, 'k'); continue; }
        if (d.plat === 'nuvola') {
          let l = 0, n = 1; while (this.at(tx - l - 1, ty) === '=') l++; while (this.at(tx + n, ty) === '=') n++; n += l; const q = nuvolone(n); g.drawImage(q, l * 16 * q.z, 0, 16 * q.z, 16 * q.z, X, Y - 2, 16, 16);
        } else { const l = this.at(tx - 1, ty) === '=', r = this.at(tx + 1, ty) === '='; if (!l && lus) { let n = 1; while (this.at(tx + n, ty) === '=') n++; if (tonda31(d.plat, X, Y, n)) continue; } else if (lus && tx > x0 && tonda31(d.plat, X, Y, 0)) continue; else if (lus && tx === x0) { let l2 = 0, n = 1; while (this.at(tx - l2 - 1, ty) === '=') l2++; while (this.at(tx + n, ty) === '=') n++; if (tonda31(d.plat, X - l2 * 16, Y, n + l2)) continue; } sprPart(d.plat, l && r ? 16 : l ? 32 : 0, 0, 16, 8, X, Y); }
      } else if (c === '^') spr(d.spike || 'spine1', X, Y);
      else if (c === 'w') { if (superG()) ac = true; else drawAcqua9(this, tx, ty, X, Y); }
      else if (c === 'X') spr('crepa', X, Y);
      else if (c === 'D') { if (superG() && this.at(tx, ty - 1) !== 'D') { let n = 1; while (this.at(tx, ty + n) === 'D') n++; for (let i = 0; i < n; i += 2) cosaS('sbarre', X - 1, Y + i * 16, 18, Math.min(2, n - i) * 16); } if (superG()) continue; rect(X, Y, 16, 16, 'k'); rect(X + 2, Y, 3, 16, 'y'); rect(X + 10, Y, 3, 16, 'y'); rect(X + 5, Y, 1, 16, 'o'); rect(X + 13, Y, 1, 16, 'o'); if (ty & 1) rect(X, Y + 7, 16, 2, 'o'); }
    }
    if (lus && lus.length) volumeS(lus); if (ac) drawAcquaS(this, cx, cy, false);
  }
  // Stanza bonus: tutto tratteggiato a penna su un foglio a righe.
  drawPenna(cx, cy, x0, y0) {
    const j = (this.t >> 4) & 1; for (let ty = y0; ty <= y0 + 12; ty++) for (let tx = x0; tx <= x0 + 21; tx++) {
      const c = tx < 0 || tx >= this.w ? '.' : this.at(tx, ty), X = tx * TILE - cx, Y = ty * TILE - cy; if (c === '#') { for (let k = 0; k < 16; k += 4) for (let q = 0; q < 16; q += 2) rect(X + ((k + q) & 15), Y + q, 1, 1, 'u'); if (this.at(tx, ty - 1) !== '#') { rect(X, Y + j, 16, 2, 'n'); for (let k = 1; k < 16; k += 5) rect(X + k, Y - 2 + ((k + tx) & 1), 1, 3, 'n'); } if (this.at(tx - 1, ty) !== '#') rect(X + (ty + j & 1), Y, 2, 16, 'n'); if (this.at(tx + 1, ty) !== '#') rect(X + 14 - (ty + j & 1), Y, 2, 16, 'n'); }
      else if (c === '=') { rect(X, Y + (tx + j & 1), 16, 2, 'n'); rect(X, Y + 5, 16, 1, 'n'); for (let k = 0; k < 16; k += 3) rect(X + k, Y + 3, 1, 1, 'u'); }
    }
  }
  drawParts() { pulviscolo(true); this.drawParts9(); pulviscolo(false); }
  drawParts9() {
    const { cx, cy } = this.view();
    for (const b of this.bolts) drawBolt(b.x - cx, b.y - cy, b.t);
    for (const p of this.parts) {
      const X = p.x - cx, Y = p.y - cy;
      if (superG() && p.f === 'fumo') { const k = p.life / p.max; alone(X, Y, 5 + (1 - k) * 9, '#e8e4f4', k * .55, false); } else if (superG() && p.f === 'scintilla') { const k = p.life / p.max; alone(X, Y, 7 * k + 2, '#ffd860', .9); alone(X, Y, 3 * k + 1, '#ffffff', 1); }
      else if (p.f === 'fumo') { const k = Math.min(2, Math.floor((1 - p.life / p.max) * 3)); spr('fumo' + k, X - 10, Y - 10); }
      else if (p.f === 'scintilla') spr('scintilla' + ((p.life >> 2) & 1), X - 3, Y - 3);
      else if (p.ch) text(p.ch, X - 4, Y - 4, p.c || 'y', 'k');
      else if (p.f) { const [a, b] = frameSize(p.f); spr(p.f, X - (a >> 1), Y - (b >> 1)); }
      else rect(X, Y, p.s || 2, p.s || 2, p.c || 'w');
    }
  }
  step() {
    this.t++; if (this.reveal > 0) this.reveal--; this.faseT++;
    for (const k in this.inch) if (this.inch[k] > 0 && --this.inch[k] === 0) { const [x, y] = k.split(',').map(Number); this.grid[y][x] = '.'; for (let i = 0; i < 5; i++) this.part(x * 16 + rnd(16), y * 16 + rnd(12), rnd(1) - .5, rnd(1), 26, { c: i & 1 ? 'n' : 'u', s: 3, g: .12 }); }
    for (const p of this.parts) { p.x += p.vx; p.y += p.vy; if (p.g) p.vy += p.g; p.life--; }
    this.parts = this.parts.filter(p => p.life > 0);
    for (const b of this.bolts) b.t--; this.bolts = this.bolts.filter(b => b.t > 0);
  }
}

// ---------- buio con bordo a scacchi, alla maniera degli 8 bit ----------
const dk = document.createElement('canvas'); dk.width = W; dk.height = H; const dx = dk.getContext('2d');
export function darkness(list, alpha) {
  if (alpha <= 0) return;
  dx.globalCompositeOperation = 'source-over'; dx.clearRect(0, 0, W, H); dx.fillStyle = '#000'; dx.fillRect(0, 0, W, H);
  dx.globalCompositeOperation = 'destination-out';
  if (superG()) { for (const [x, y, r] of list) buioS(x, y, r, dx); g.save(); g.imageSmoothingEnabled = true; g.globalAlpha = Math.min(.94, alpha); g.drawImage(dk, 0, 0); g.restore(); return; }
  for (const [x, y, r] of list) {
    for (let j = -r; j < r; j += 2) {
      const h = Math.floor(Math.sqrt(r * r - j * j) / 2) * 2, i = Math.max(0, Math.floor(Math.sqrt(Math.max(0, (r - 7) * (r - 7) - j * j)) / 2) * 2);
      dx.fillRect(Math.round(x) - i, Math.round(y) + j, i * 2, 2);
      for (let k = i; k < h; k += 4) { const o = (j / 2) & 1 ? 2 : 0; dx.fillRect(Math.round(x) + k + o, Math.round(y) + j, 2, 2); dx.fillRect(Math.round(x) - k - 2 - o, Math.round(y) + j, 2, 2); }
    }
  }
  g.globalAlpha = Math.round(alpha * 4) / 4; g.drawImage(dk, 0, 0); g.globalAlpha = 1;
}

// Fulmine a zig-zag dal cielo fino al punto colpito.
export function drawBolt(x, y, t) {
  let px = x + 14; const n = Math.max(3, Math.ceil(y / 18));
  for (let i = 0; i < n; i++) {
    const y0 = y * i / n, y1 = y * (i + 1) / n, nx = i === n - 1 ? x : x + ((i * 7 + t) % 5 - 2) * 6;
    for (let k = y0; k < y1; k += 2) { const q = (k - y0) / (y1 - y0), X = px + (nx - px) * q; rect(X - 5, k, 11, 2, 'k'); rect(X - 4, k, 9, 2, 'y'); if (t & 2) rect(X - 2, k, 5, 2, 'w'); }
    px = nx;
  }
}
