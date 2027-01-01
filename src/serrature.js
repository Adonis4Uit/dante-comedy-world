// Le combinazioni segrete (0.1.27). Nel codice c'è solo l'impronta: chi lo legge non trova le mosse. E non si scrivono nei documenti, nelle prove o nei commenti.
// Il dito non è preciso: se una freccia presa di lato ne fa scattare due, si provano tutte e due; se la seconda arriva mentre la prima è ancora giù, non conta come mossa nuova.
import { hit, pad } from './core.js';

const impronta27 = L => { let h = 2166136261; for (const c of L.join('.')) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }, FRECCE27 = ['up', 'down', 'left', 'right'], TASTI27 = [...FRECCE27, 'a', 'b', 'c', 'd', 'start'];
class Serratura27 {
  constructor(n, denti) { this.n = n; this.denti = denti; this.L = []; }
  da_capo() { this.L = []; }
  // Una mossa è l'elenco dei tasti scattati insieme. La mossa precedente accoglie una freccia che si aggiunge senza aver alzato il dito.
  passo() {
    const nuovi = TASTI27.filter(k => hit[k]); if (!nuovi.length) return false; const u = this.L[this.L.length - 1], tenuta = u && u.some(k => FRECCE27.includes(k) && pad[k] && !hit[k]);
    if (tenuta && nuovi.every(k => FRECCE27.includes(k))) { for (const k of nuovi) if (!u.includes(k)) u.push(k); } else this.L.push(nuovi); if (this.L.length > this.n) this.L.shift(); if (this.L.length < this.n) return false;
    const prova = (i, S) => i === this.n ? impronta27(S) === this.denti : this.L[i].some(k => prova(i + 1, [...S, k])); if (!prova(0, [])) return false; this.da_capo(); return true;
  }
}
export const mazzo27 = new Serratura27(6, 0xcda13ff2), porta27 = new Serratura27(9, 0x4796a9a9);
export const giusta27 = (S, L) => S.denti === impronta27(L);
