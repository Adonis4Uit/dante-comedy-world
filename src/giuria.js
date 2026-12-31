// Gara di svenimenti (0.1.23), undicesimo gioco della sala: cinque cadute, tre mosse a tempo per ognuna, tre giudici con la paletta, il replay e la classifica.
import { g, W, H, save, spr, sprFeet, sprBody, rect, text, textC, bigText, panel, wrap, fade, tondaS, hit, clamp, rnd } from './core.js';
import { sfx, nota } from './audio.js';
import { app, trofeo } from './scenes.js';
import { Gioco, GIOCHI } from './giochi.js';
import { drawSvieni } from './carattere.js';

const PROVE23 = [['', 'CLASSICO'], ['opera', 'OPERA LIRICA'], ['lento', 'RALLENTATORE'], ['diva', 'DIVA'], ['quadro', 'NATURA SVENUTA']];
const MOSSE23 = [['SOSPIRO', 'dante/guardasu', 'AAAH…'], ['MANO SULLA FRONTE', 'dante/guarda', 'OHIMÈ…'], ['CADUTA', 'dante/colpito', 'TONF!']];
// Ogni giudice guarda una cosa sua: peso di sospiro, mano e caduta, e quanto è buono o cattivo.
const GIURIA23 = [
  { n: 'CONTESSA', x: 28, c: 'p', p: [.5, .2, .3], b: .8, si: ['HO PIANTO. NEL BINOCOLO.', 'MI RICORDA IL MIO TERZO MARITO.', 'CHE ABBANDONO! CHE POLSO!'], ni: ['CARINO. MANCA IL DOLORE.', 'L\'HO VISTO MEGLIO A TEATRO. NEL 1100.'], no: ['È INCIAMPATO. NON È SVENUTO.', 'IL MIO BARBONCINO CADE MEGLIO.'] },
  { n: 'DIAVOLO', x: 80, c: 'r', p: [.15, .2, .65], b: -.7, si: ['DIECI NO. IL DIECI È SOLO MIO.', 'NON MALE. MI SONO QUASI SVEGLIATO.', 'IL PAVIMENTO SI È CREPATO. BRAVO.'], ni: ['HO VISTO CADERE SACCHI PIÙ CONVINTI.', 'UN TONFO COSÌ LO FA ANCHE UNA MELA.'], no: ['BOCCIATO. MA DA NOI C\'È POSTO.', 'QUESTO ERA UN INCHINO.'] },
  { n: 'GUFO', x: 131, c: 'c', p: [.2, .55, .25], b: 0, si: ['QUARANTUNO GRADI. ANGOLO PERFETTO.', 'DOMANI PRIMA PAGINA.', 'LA MANO! AVETE VISTO LA MANO?'], ni: ['LA MANO ERA IN RITARDO DI UN SECOLO.', 'PAGINA SETTE, IN BASSO.'], no: ['SI RIALZI. CON CALMA. E VADA.', 'NON LO SCRIVO NEANCHE.'] },
];
const RIVALI23 = [['PAOLO E FRANCESCA', 99, 'CADONO IN COPPIA'], ['CIACCO', 82, 'CADE, MA RIMBALZA'], ['FARINATA', 7, 'NON SI PIEGA']];
const pesca23 = L => L[Math.floor(rnd(L.length))];

class GaraSveni extends Gioco {
  // Basta un tasto: i comandi del telefono restano piccoli ai lati e non coprono la giuria.
  fai() { app.ui = 'menu'; this.vite = 0; this.n = 0; this.tot = 0; this.V = []; this.nuova(); }
  tocco() { return true; }
  nuova() { this.fase = 'entra'; this.k = 0; this.m = 0; this.P3 = [0, 0, 0]; this.detto = ''; this.info = (this.n + 1) + '/5'; }
  bersaglio() { this.k = 0; this.fase = 'tempo'; this.z = .24 + rnd(.52); this.largo = 15 - this.n * 1.7; this.vel = .0085 + this.n * .0016 + this.m * .001; this.sf = rnd(1); }
  get dove() { const q = (this.k * this.vel + this.sf) % 2; return q > 1 ? 2 - q : q; }
  gioca() {
    this.k++; const via = hit.a || hit.b;
    if (this.fase === 'entra') { if (this.k === 6) sfx('trombetta'); if (this.k > 74 || (this.k > 14 && via)) this.bersaglio(); }
    else if (this.fase === 'tempo') { if (this.k % 22 === 0) nota(this.m * 2 + ((this.k / 22) & 1)); if (via || this.k > 420) this.ferma23(via); }
    else if (this.fase === 'mossa') { if (this.k > 34) { this.m++; if (this.m < 3) this.bersaglio(); else { this.fase = 'cade'; this.k = 0; } } }
    else if (this.fase === 'cade') { if (this.k === 14) { sfx('tonfo'); this.scossa = this.P3[2] > 8 ? 10 : 4; } if (this.k === 34 && this.n === 1) sfx('eroe'); if (this.k > 116) this.vota(); }
    else if (this.fase === 'voti') { for (let i = 0; i < 3; i++) if (this.k === 16 + i * 26) { sfx(this.v[i] >= 9 ? 'cinque' : this.v[i] >= 5 ? 'leva' : 'no'); } if (this.k === 84) { sfx(this.som >= 21 ? 'applauso9' : this.som >= 13 ? 'plin' : 'risata9'); } if (this.k > 236 || (this.k > 96 && via)) { if (this.som >= 24 || this.som <= 9) { this.fase = 'replay'; this.k = 0; sfx('scatto'); } else this.avanti(); } }
    else if (this.fase === 'replay') { if (this.k === 74) sfx('tonfo'); if (this.k > 190 || (this.k > 20 && via)) this.avanti(); }
    else if (this.fase === 'podio') { if (this.k === 150) sfx(this.primo ? 'trofeo' : 'trombetta'); if (this.k > 340 || (this.k > 160 && via)) { if (this.primo) trofeo('svenuto23'); this.finisci(this.primo); } }
  }
  ferma23(si) {
    const d = si ? Math.abs(this.dove - this.z) * 132 : 99, v = !si ? 0 : d < 3 ? 10 : d < this.largo ? 10 - Math.ceil((d - 3) / (this.largo - 3) * 3) : Math.max(0, Math.round(6 - (d - this.largo) / 9)); this.P3[this.m] = v; this.fermo = this.dove; this.fase = 'mossa'; this.k = 0; this.detto = !si ? 'SI È DISTRATTO' : v === 10 ? 'PERFETTO!' : v > 6 ? 'BELLO!' : v > 3 ? 'MAH…' : 'NO, NO, NO'; sfx(v === 10 ? 'terzina' : v > 6 ? 'rima' : v > 3 ? 'corda' : 'no'); if (v === 10) this.scoppio(16 + this.fermo * 132, 46, '#f8d838', 12);
  }
  vota() {
    this.fase = 'voti'; this.k = 0; this.v = GIURIA23.map(G => clamp(Math.round(G.p.reduce((a, p, i) => a + p * this.P3[i], 0) + G.b), 0, 10)); this.som = this.v[0] + this.v[1] + this.v[2]; this.tot += this.som; this.sc = this.tot * 4; this.V.push(this.som);
    const best = this.v.indexOf(this.som >= 15 ? Math.max(...this.v) : Math.min(...this.v)), G = GIURIA23[best]; this.chi = best; this.frase = pesca23(this.v[best] >= 8 ? G.si : this.v[best] >= 5 ? G.ni : G.no);
  }
  avanti() { this.n++; if (this.n < 5) { this.nuova(); return; } this.fase = 'podio'; this.k = 0; this.info = ''; this.C = [['DANTE', this.tot, this.tot >= 130 ? 'NATO PER QUESTO' : this.tot >= 99 ? 'CADE DA PROFESSIONISTA' : 'CADE. E BASTA.'], ...RIVALI23].sort((a, b) => b[1] - a[1] || (b[0] === 'DANTE' ? 1 : -1)); this.primo = this.C[0][0] === 'DANTE'; }
  // Il palcoscenico è una finestra: gli effetti degli svenimenti sono gli stessi della partita.
  palco(q, lento) {
    const f = this.fase, st = PROVE23[Math.min(4, this.n)][0], X = 77, Y = 90, j = (this.t >> 5) & 1; g.save(); g.beginPath(); g.rect(160, 22, 154, 104); g.clip(); g.translate(160, 22); spr('sfondi/quinte', -92, -62); rect(0, 90, 154, 14, 'k'); rect(0, 90, 154, 2, 'o'); for (let x = 6; x < 154; x += 14) rect(x, 95, 7, 2, 'b');
    g.save(); g.globalAlpha = .16; for (let i = 0; i < 88; i += 2) rect(X - 8 - i * .28, i, 16 + i * .56, 2, 'y'); g.restore();
    let p = 'dante/fermo' + j, d = 0; if (f === 'mossa' || (f === 'tempo' && this.m)) p = MOSSE23[f === 'mossa' ? this.m : this.m - 1][1]; if (f === 'mossa' && this.m === 2) p = 'dante/colpito'; if (q !== undefined) { p = q < 6 ? 'dante/occhi' : q < 14 ? 'dante/colpito' : 'dante/svenuto'; d = Math.max(0, q - 14); } if (f === 'voti') { p = 'dante/svenuto'; d = 100 + this.k; }
    const inc = q !== undefined && q >= 6 && q < 14 ? (q - 6) * .16 : 0; g.save(); if (inc) { g.translate(X, Y); g.rotate(-inc); g.translate(-X, -Y); } sprBody(p, X, Y); g.restore(); if (d && st) drawSvieni(st, d, X, Y, lento ? this.t >> 1 : this.t, 154, 104); if (d && d < 20) for (let i = 0; i < 6; i++) rect(X - 26 + i * 10 + (i - 3) * d * .4, Y - 2 - (i % 3) * 2 - d * .2, 3, 2, 'l');
    if (f === 'mossa' && this.k < 30) { const s = MOSSE23[this.m][2]; text(s, X - s.length * 4, Y - 58 - this.k * .2, 'w', 'k'); } g.restore(); for (const [a, b, w, h] of [[158, 20, 158, 2], [158, 126, 158, 2], [158, 20, 2, 108], [314, 20, 2, 108]]) rect(a, b, w, h, 'o');
  }
  giudici() {
    GIURIA23.forEach((G, i) => { const su = this.fase === 'voti' ? clamp((this.k - 10 - i * 26) / 8, 0, 1) : 0, parla = this.fase === 'voti' && this.k > 84 && this.chi === i, y = 178 - (parla ? Math.abs(Math.sin(this.k * .22)) * 2 : 0); if (su > 0) { const px = G.x + 6, py = 121 - su * 22; sprFeet('scena/paletta', px, py + 20); const s = String(this.v[i]), z = s.length > 1 ? 1 : 1.5; g.save(); g.translate(px, py - 3); g.scale(z, z); text(s, -s.length * 4 + (s.length > 1 ? 0 : .5), -4, this.v[i] >= 8 ? 'G' : this.v[i] >= 5 ? 'b' : 'R'); g.restore(); } sprFeet('gente/giudice' + i, G.x, y); });
  }
  scena() {
    spr('sfondi/teatro', 0, 0); fade(.62); const f = this.fase, k = this.k; if (f === 'podio') { this.podio(); return; } this.palco(f === 'cade' ? k : f === 'replay' ? k * .42 : undefined, f === 'replay'); this.giudici();
    if (f === 'entra') { panel(6, 24, 148, 44, 'y', 'n'); textC('SVENIMENTO ' + (this.n + 1), 32, 'l', null, 80); textC(PROVE23[this.n][1], 48, (k >> 3) & 1 ? 'w' : 'y', null, 80); }
    if (f === 'tempo' || f === 'mossa') {
      panel(6, 22, 148, 46, 'y', 'n'); textC(MOSSE23[this.m][0], 28, 'y', null, 80); rect(13, 40, 138, 13, 'k'); for (let i = 0; i < 132; i++) { const d = Math.abs(i - this.z * 132); rect(16 + i, 42, 1, 9, d < 3 ? 'w' : d < this.largo ? 'g' : d < this.largo + 26 ? 'o' : 'R'); } const x = 16 + (f === 'mossa' ? this.fermo : this.dove) * 132; rect(x - 2, 38, 4, 17, 'k'); rect(x - 1, 39, 2, 15, 'w'); if (f === 'tempo') textC('ORA!', 57, Math.abs(this.dove - this.z) * 132 < this.largo ? 'w' : 'd', null, 80); else textC(this.detto, 57, this.P3[this.m] > 6 ? 'g' : this.P3[this.m] > 3 ? 'o' : 'r', null, 80);
      for (let i = 0; i < 3; i++) { rect(52 + i * 20, 73, 15, 11, 'k'); rect(53 + i * 20, 74, 13, 9, i === this.m ? 'y' : i < this.m ? 'g' : 'd'); if (i < this.m) { const s = String(this.P3[i]); text(s, 60 + i * 20 - s.length * 4, 75, 'k'); } }
    }
    panel(160, 131, 154, 46, 'l', 'k'); if (f === 'voti' && k > 84) { const G = GIURIA23[this.chi]; text(G.n + ':', 166, 135, G.c); wrap(this.frase, 18).slice(0, 3).forEach((s, i) => text(s, 166, 145 + i * 10, 'w')); textC('VOTO ' + this.som + ' SU 30', 28, this.som >= 21 ? 'y' : 'w', 'k', 80); if (k > 96 && (k >> 4) & 1) textC('AVANTI', 40, 'l', 'k', 80); }
    else if (f === 'replay') { text('RIVEDIAMOLO', 166, 135, 'c'); wrap(this.som >= 24 ? 'AL RALLENTATORE È ANCORA PIÙ BELLO.' : 'AL RALLENTATORE È ANCORA PEGGIO.', 18).forEach((s, i) => text(s, 166, 145 + i * 10, 'w')); } else { text('PUNTI ' + this.tot, 166, 136, 'y'); text('DA BATTERE: 99', 166, 148, 'l'); text('PROVA ' + (this.n + 1) + ' DI 5', 166, 160, 'c'); }
    if (f === 'replay') { const q = k * .42; for (let y = 24; y < 126; y += 3) { g.save(); g.globalAlpha = .13; rect(160, y, 154, 1, 'k'); g.restore(); } if ((k >> 4) & 1) { rect(166, 28, 60, 12, 'k'); rect(169, 31, 6, 6, 'r'); text('REPLAY', 178, 30, 'w'); } if (q > 34) { g.save(); g.strokeStyle = '#f8d838'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(218, 105, 15 * Math.min(1, (q - 34) / 8), 9, 0, 0, 6.3); g.stroke(); g.restore(); const s = this.som >= 24 ? 'NASO ILLESO' : 'NASO A TERRA'; text(s, 237 - s.length * 4, 82, 'y', 'k'); } }
  }
  podio() {
    const k = this.k; bigText('CLASSIFICA', 80, 24, 'y'); this.C.forEach((r, i) => { const u = clamp((k - 24 - (3 - i) * 30) / 12, 0, 1); if (u <= 0) return; const y = 50 + i * 24, io = r[0] === 'DANTE', x = 24 + (1 - u) * W; rect(x, y, 272, 21, 'k'); rect(x + 1, y + 1, 270, 19, io ? '#6c2038' : '#282050'); text((i + 1) + '.', x + 7, y + 3, 'y'); text(r[0], x + 28, y + 3, io ? 'w' : 'c'); text(r[2], x + 28, y + 12, 'l'); const s = String(r[1]); text(s, x + 262 - s.length * 8, y + 7, 'y'); });
    if (k > 150) { if (this.primo) for (const x of [34, W - 34]) sprBody('dante/vittoria', x, 178, x > 160); else sprBody('dante/svenuto', 160, 176); if (this.primo) for (let i = 0; i < 10; i++) rect((i * 37 + k * 2) % W, 40 + (i * 29 + k * 1.4) % 130, 3, 3, 'yrcgpo'[i % 6]); textC(this.primo ? 'SVENUTO D\'ORO!' : 'IL PUBBLICO HA APPLAUDITO IL PAVIMENTO', this.primo ? 158 : 150, this.primo ? 'y' : 'w', 'k'); }
  }
}
GIOCHI.push({ id: 'sveni', n: 'GARA DI SVENIMENTI', C: GaraSveni, c: 'p', unita: 50, tasti: { a: 'ORA!', b: 'ORA!' }, d: 'SOSPIRO, MANO SULLA FRONTE, CADUTA: PREMI QUANDO LA RIGA È NEL VERDE. TRE GIUDICI, CINQUE PROVE. PAOLO E FRANCESCA NE HANNO 99.' });
