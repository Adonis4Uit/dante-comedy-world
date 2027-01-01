// Una battuta fra una schermata e l'altra (0.1.27): sul foglio che si gira, sulle fiamme, sulle piume. Il foglio aspetta un soffio, giusto il tempo di leggerla.
// Chi corre non aspetta: se si passa di schermata in schermata di fretta la battuta non c'è, e un tasto la salta. Opzioni, Gioco: CON BATTUTA, CON CALMA, VELOCI.
import { g, W, hit, save, spr, rect, text, wrap, panel, clamp, hasFrame, frameSize } from './core.js';
import { sfx } from './audio.js';
import { app } from './scenes.js';
import { drawFoglio29 } from './palco.js';
import { iride30su, cartello30 } from './cartone.js';

const DICE27 = {
  dante: ['VOLTO PAGINA. È CARTA DA 80 GRAMMI.', 'HO PERSO IL SEGNO. ANCHE OGGI.', 'QUESTA PARTE L\'HO SCRITTA DI NOTTE. SI SENTE.', 'ERA UNA SELVA OSCURA, MA LA LUCE L\'AVEVA SPENTA LUI.', 'SE SVENGO, VOLTATE VOI.', 'MI SONO TAGLIATO COL FOGLIO. ADDIO.', 'QUI CI ANDAVA UNA TERZINA. L\'HO FINITA.', 'IL MIO NASO ARRIVA SEMPRE PRIMA DI ME.', 'BEATRICE! …AH, NO. ERA UN ATTACCAPANNI.', 'LASCIATE OGNI SPERANZA. E ANCHE LE SCARPE.', 'NON STO TREMANDO. È IL PAVIMENTO CHE HA FREDDO.', 'CHI HA SCRITTO QUESTA ROBA? AH. IO.', 'UN ATTIMO. STO CERCANDO UNA RIMA CON «AIUTO».', 'NEL 1300 LE PAGINE LE GIRAVA UN SERVO.', 'DICONO CHE DI LÀ SIA PEGGIO. OTTIMO.', 'HO FAME. NELL\'INFERNO NON C\'È UN BAR. HO CONTROLLATO.', 'PIANO COL DITO: MI FA IL SOLLETICO.', 'NON GUARDATE IL PROFILO. È IL MIO LATO LUNGO.', 'FINISCE BENE? LO CHIEDO PER UN AMICO.', 'TRE PASSI E SVENGO. DUE. UNO…'],
  virgilio: ['AVANTI. CON CALMA. MA AVANTI.', 'TREDICI SECOLI E ANCORA SI GIRA A MANO.', 'IO L\'ENEIDE L\'HO SCRITTA SENZA FIGURE.', 'SULLA DESTRA, NIENTE. SULLA SINISTRA, PEGGIO.', 'NON TOCCATE LE ANIME. NON SONO IN VENDITA.', 'LA GUIDA È GRATIS. I SOSPIRI SI PAGANO.', 'LUI SVIENE, IO FIRMO. È LAVORO DI SQUADRA.', 'SE VI PERDETE, NON GRIDATE. HO MAL DI TESTA.', 'AI MIEI TEMPI SI LEGGEVA PER INTERO.', 'HO UNA LANTERNA E NESSUNA PAZIENZA.', 'TUTTI MI CHIEDONO DEL BAGNO. NESSUNO DI ENEA.', 'NON SONO SCONTROSO. SONO LATINO.', 'RESTATE UNITI. TRANNE IL POETA.', 'IL GRUPPO DOPO È PIÙ EDUCATO. SPERO.', 'SÌ, È TUTTO IN DISCESA. NO, NON È UN VANTAGGIO.', 'MI PAGANO A CERCHIO. SONO NOVE. FATE VOI.', 'QUESTA VISTA È STATA RECENSITA: «CALDA».', 'UN PASSO ALLA VOLTA. SONO UN CLASSICO, IO.', 'LE DOMANDE ALLA FINE. LA FINE È FRA DIECI LIVELLI.', 'NON È UN SORRISO. È UN CRAMPO.'],
  bea: ['GIRA, GIRA, CHE MI ANNOIO!', 'QUESTA PAGINA SUONA MEGLIO A TUTTO VOLUME.', 'DRAAANG! SCUSATE. MI È PARTITA LA MANO.', 'IN PARADISO LE PAGINE SONO TUTTE BIANCHE. CHE NOIA.', 'IO NON SONO PRIGIONIERA. SONO IN TOUR.', 'L\'AUREOLA NON SI LAVA IN LAVATRICE. ORA LO SO.', 'CHI HA TOCCATO IL MIO AMPLIFICATORE?', 'SAN PIETRO MI CERCA. DITE CHE SONO UNA TENDA.', 'LA CODA NON È LUNGA. SIETE VOI CHE SIETE CORTI.', 'UNO, DUE, TRE… SALTATE LA BATTUTA!', 'ROMPERE UNA CORDA PORTA FORTUNA. NE HO ROTTE SEI.', 'DANTE ARRIVA. SENTO IL NASO.', 'LUCIFERO STECCA. IN TUTTE E TRE LE VOCI.', 'SETTE SECOLI DI ARPA. POI UNO SI RIBELLA.', 'NIENTE PANICO. SOLO ROCK.', 'LE LENTIGGINI? LE HO TUTTE CONTATE. A RITMO.', 'SE FA CALDO, È PER COLPA DEL MIO ASSOLO.', 'VIRGILIO HA SORRISO! NO. ERA LA LUCE.', 'PLETTRO PERSO. SE LO TROVATE, È IL MIO.', 'PROSSIMA CANZONE: «CHI HA SPENTO IL SOLE?»'],
};
const FACCE27 = { dante: [0, 2, 5, 6], virgilio: [0, 1, 6], bea: [0, 1, 2, 6] }, NOMI27 = { dante: 'DANTE', virgilio: 'VIRGILIO', bea: 'BEATRICE' }, sacchi27 = {};
export const PASSAGGI27 = [['', 'CON BATTUTA'], ['calma', 'CON CALMA'], ['veloci', 'VELOCI']];
export const passaggio27 = () => PASSAGGI27.find(q => q[0] === (save.passi27 || '')) || PASSAGGI27[0];
let ultimo27 = -999, chi27 = Math.floor(Math.random() * 3);
// Si sceglie chi parla, a turno, e una frase che non ha detto da poco. Torna null quando il passaggio resta svelto.
export function battuta27(tipo) {
  const fretta = app.t - ultimo27 < 130; ultimo27 = app.t; if (save.passi27 === 'veloci' || fretta || tipo === 'buio' || tipo === 'strappo') return null;
  const w = ['dante', 'virgilio', 'bea'][chi27 = (chi27 + 1) % 3]; if (!sacchi27[w] || !sacchi27[w].length) sacchi27[w] = DICE27[w].map((_, i) => i).sort(() => Math.random() - .5); const s = DICE27[w][sacchi27[w].pop()], F = FACCE27[w], f = 'ritratti/' + w + F[Math.floor(Math.random() * F.length)];
  return { w, s, f: hasFrame(f) ? f : 'ritratti/' + w + '0', k: 0, n: Math.round(clamp(26 + s.length * .85, 40, 74) * (save.passi27 === 'calma' ? 2 : 1)) };
}
// A foglio chiuso: aspetta finché la battuta è stata letta, o finché si preme qualcosa. Torna vero se bisogna ancora aspettare.
export function aspetta27(B) { if (!B) return false; if (!B.k++) { sfx('voce' + { dante: 1, virgilio: 2, bea: 3 }[B.w]); return true; } if (hit.a || hit.b || hit.start || hit.c || hit.d) B.n = 0; return B.k < B.n; }
function volto27(f, x, y, z) { const [w, h] = frameSize(f); g.save(); g.translate(x, y); g.scale(z, z); g.imageSmoothingEnabled = true; spr(f, -w / 2, -h / 2); g.restore(); }
// x = dov'è il bordo del foglio (passaggio «pagina»); senza x la battuta sta in un cartiglio in mezzo, che compare a schermo chiuso.
export function drawBattuta27(B, q, x) {
  if (!B) return; if (x !== undefined) {
    // Il foglio dipinto di chi parla (0.1.29); se non c'è, o se si preferisce quello di prima, il quaderno a righe.
    const Q = drawFoglio29(B.w, B.f, x + 26, app.t); if (Q) { const R = wrap(B.s, 18), Y = 92 - (R.length * 11 + 16) / 2; text(NOMI27[B.w], Q[0], Y, 'R'); rect(Q[0], Y + 10, NOMI27[B.w].length * 8 - 1, 1, 'R'); R.forEach((r, i) => text(r, Q[0], Y + 16 + i * 11, 'k')); return; }
    // Il testo poggia sulle righe del quaderno.
    const R = wrap(B.s, 23), X = x + 52, Y = 76 - Math.floor(R.length / 2) * 10; g.save(); rect(X, 52, 72, 72, 'k'); rect(X + 1, 53, 70, 70, 'n'); g.beginPath(); g.rect(X + 1, 53, 70, 70); g.clip(); volto27(B.f, X + 36, 91, 2.05); g.restore(); text(NOMI27[B.w], X + 84, Y, 'R'); R.forEach((r, i) => text(r, X + 84, Y + 10 + i * 10, 'k')); return;
  }
  if (iride30su()) { cartello30(B, q, NOMI27[B.w]); return; } const a = clamp((q - .72) / .28, 0, 1); if (a <= 0) return; const R = wrap(B.s, 24), h = Math.max(52, R.length * 11 + 26), Y = Math.round(90 - h / 2 + (1 - a) * 8); g.save(); g.globalAlpha = a; panel(26, Y, W - 52, h, 'y', 'n'); volto27(B.f, 54, Y + h / 2, 1.2); text(NOMI27[B.w], 80, Y + 9, 'y'); R.forEach((r, i) => text(r, 80, Y + 21 + i * 11, 'w')); g.restore();
}
