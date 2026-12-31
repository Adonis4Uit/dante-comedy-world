// Si parte da qui: caricamento, titolo, opzioni, giro del tempo.
import { M, PI, TAU, sin, cos, min, max, clamp, rnd, norma, semina } from './base.js';
import { apriScheda, caricaTerre, qual, gl, lista, conta, polvere, sbuffo, AV9 } from './resa.js';
import { mettiAlfabeto } from './forme.js';
import { Gioco3, LIVELLI, memo, salva3, opz3, OPZ3 } from './gioco.js';
import { apriComandi, leggiComandi, svuotaComandi, G1, G2, mettiInDue, indue, usaDito, ultimoMezzo } from './comandi.js';
import { Schermo, conTasti } from './ui.js';
import { dante, virgilio, beatrice } from './figure.js';

mettiAlfabeto(ALFABETO8); const cvs = document.getElementById('scena'), dito9 = matchMedia('(pointer: coarse)').matches; let G = null, scala9 = 1, prima9 = 0, acc9 = 0, lente9 = { n: 0, s: 0 }; const PROVA = location.hash === '#prova';
const sveglia = () => { Suono.initAudio(); const o = opz3(); Suono.setVol(o.musica, o.effetti); };
const immagine9 = u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = u; }), respiro = () => new Promise(r => setTimeout(r, 0));
function misura9() { const o = opz3(), q = [.7, 1, 1.5][qual] || 1, d = min(devicePixelRatio || 1, dito9 ? 1.25 : 2), k = PROVA ? 1 : clamp(d * (qual > 1 ? 1 : q), .5, 2) * scala9, w = max(320, Math.round(innerWidth * k)), h = max(180, Math.round(innerHeight * k)); if (cvs.width !== w || cvs.height !== h) { cvs.width = w; cvs.height = h; } }
addEventListener('resize', misura9);
async function avvia() {
  const c = document.createElement('div'); c.className = 'carica'; const FR = ['SI SCOLPISCE IL NASO DI DANTE. SERVE PIÙ MARMO.', 'SI PETTINA BEATRICE. CI VUOLE UN ATTIMO.', 'SI DÀ UNA TERZA DIMENSIONE A VIRGILIO. LUI NON VOLEVA.', 'SI GONFIANO GLI ALBERI.']; c.innerHTML = '<b></b><div><i></i></div>'; document.getElementById('ui').appendChild(c); const dai = (k, s) => { c.querySelector('i').style.width = k * 100 + '%'; if (s) c.querySelector('b').textContent = s; };
  dai(.05, FR[0]); const o = opz3(); let q = o.qualita; if (q < 0) q = dito9 ? ((navigator.hardwareConcurrency || 4) >= 8 ? 1 : 0) : 2; if (!window.DCW3 || !apriScheda(cvs, q)) { c.innerHTML = 'QUESTO TELEFONO O COMPUTER NON HA IL 3D (WEBGL 2).<br>IL GIOCO NORMALE PERÒ FUNZIONA.<br><br><a href="index.html" style="color:#f8d060">TORNA AL GIOCO</a>'; document.title = 'errore webgl'; return; }
  cvs.addEventListener('webglcontextlost', e => { e.preventDefault(); location.reload(); }); await respiro(); const T = {}; await Promise.all(Object.keys(DCW3.t).map(async k => { T[k] = await immagine9(DCW3.t[k]); })); caricaTerre(T); if (AV9.carica) await AV9.carica(); dai(.3, FR[0]); await respiro(); await respiro(); dante(); dai(.5, FR[2]); await respiro(); await respiro(); virgilio(); dai(.72, FR[1]); await respiro(); await respiro(); beatrice(); dai(.92, FR[3]); await respiro();
  G = new Gioco3(); misura9(); apriComandi(cvs, sveglia); if (PROVA) window.T3 = { get G() { return G; }, LIVELLI, memo, Schermo, G1, G2, conta, passo: tic9, disegna: () => G.disegna(cvs.width, cvs.height), mettiInDue, lista, titolo, pausa, get indue() { return indue; }, polvere };
  c.remove(); if (PROVA) { document.title = 'pronto'; return; } await cancello9(); requestAnimationFrame(giro9); titolo();
}
// Senza un tocco il browser tiene muto l'audio: allora si aspetta il primo, così l'apertura parte con la musica.
async function cancello9() { let muto = false; try { const C = window.AudioContext || window.webkitAudioContext, a = new C(); await new Promise(r => setTimeout(r, 60)); muto = a.state === 'suspended'; a.close(); } catch (e) { /* niente audio */ } if (!muto) { sveglia(); return; } const n = document.createElement('div'); n.className = 'cancello'; n.innerHTML = '<b>' + (dito9 ? 'TOCCA' : 'PREMI UN TASTO') + '</b><i>LASCIATE OGNI SILENZIO, VOI CH\'INTRATE</i>'; document.getElementById('ui').appendChild(n); await new Promise(r => { const f = () => { removeEventListener('pointerdown', f); removeEventListener('keydown', f); r(); }; addEventListener('pointerdown', f); addEventListener('keydown', f); }); sveglia(); svuotaComandi(); n.remove(); }
// ---------- titolo e menu ----------
export async function titolo() {
  mettiInDue(false); const prima = opz3().titolo === 1, id9 = prima ? 'titoloprima' : 'titolo'; await G.apri(id9, { zitto: 1 }); Schermo.chiudiGioco(); Suono.play(prima ? 'titolo' : 'apertura'); G.fermo = true; const ini = Object.keys(memo.liv).length, A = G.liv.ape; if (A) { G.velo = 0; if (!PROVA) { await new Promise(r => { const giro = () => { if (G.liv.ape !== A) return r(); if (A.pronta) return r(); setTimeout(giro, 60); }; giro(); }); if (G.liv.ape !== A) return; } else A.salta(); }
  const vai = id => { Schermo.chiudiMenu(); G.via9(id); }, P = LIVELLI.piazza ? 'piazza' : 'selva';
  Schermo.menu({ cl: 'titolo' + (prima ? '' : ' nuovo'), sopra: prima ? '<div class="logo"><b>DANTE<br>COMEDY<br>WORLD</b><i>IN TRE DIMENSIONI</i></div>' : '', piede: usaDito ? '' : '{muovi} SCEGLI  {a} OK', voci: () => [{ n: ini ? 'CONTINUA' : 'COMINCIA', f: () => vai(ini ? P : 'selva') }, ...(usaDito ? [] : [{ n: 'IN DUE, SCHERMO DIVISO', f: () => { mettiInDue(true); vai(ini ? P : 'selva'); } }]), ...(AV9.vetrina ? [{ n: 'GLI EROI DA VICINO', f: () => AV9.vetrina(G, titolo) }] : []), { n: 'OPZIONI', f: () => opzioni(titolo) }, ...(AV9.vetrina ? [] : [{ n: 'TORNA AL GIOCO CLASSICO', f: () => { location.href = 'index.html'; } }])] });
}
const PASSI9 = ['LEGGERA', 'NORMALE', 'BELLISSIMA'];
export function opzioni(torna) {
  const o = opz3(), m = (k, v) => { memo.opz = { ...memo.opz, [k]: v }; salva3(); G.opz = opz3(); Suono.setVol(G.opz.musica, G.opz.effetti); }, gira9 = (v, d, n) => (v + d + n) % n, vol = v => '■'.repeat(v) + '□'.repeat(5 - v); let q0 = o.qualita;
  Schermo.menu({ titolo: 'OPZIONI', indietro: torna, voci: () => { const o = opz3(); return [{ n: 'GRAFICA', v: o.qualita < 0 ? 'SCEGLI TU' : PASSI9[o.qualita], f: d => m('qualita', ((o.qualita + 1 + d + 4) % 4) - 1), d: o.qualita !== q0 ? 'VALE DALLA PROSSIMA APERTURA' : '' }, { n: 'OCCHIALINI ROSSI E BLU', v: o.occhiali ? 'SÌ' : 'NO', f: () => m('occhiali', o.occhiali ? 0 : 1) }, { n: 'MUSICA', v: o.musica + ' DI 5', f: d => m('musica', gira9(o.musica, d, 6)) }, { n: 'EFFETTI', v: o.effetti + ' DI 5', f: d => m('effetti', gira9(o.effetti, d, 6)) }, { n: 'PIÙ CUORI (PIÙ FACILE)', v: o.facile ? 'SÌ' : 'NO', f: () => m('facile', o.facile ? 0 : 1) }, { n: 'CAMERA: DESTRA E SINISTRA', v: o.girax > 0 ? 'NORMALE' : 'AL CONTRARIO', f: () => m('girax', -o.girax) }, { n: 'CAMERA: SU E GIÙ', v: o.giray > 0 ? 'NORMALE' : 'AL CONTRARIO', f: () => m('giray', -o.giray) }, { n: 'SCHERMATA INIZIALE', v: o.titolo ? 'QUELLA DI PRIMA' : 'NUOVA', f: () => m('titolo', o.titolo ? 0 : 1) }, { n: 'TORNA AL PREDEFINITO', f: () => { memo.opz = {}; salva3(); G.opz = opz3(); opzioni(torna); } }, { n: 'INDIETRO', f: torna }]; } });
}
export function pausa() {
  if (G.finito || Schermo.dia) return; G.fermo = true; const via = () => { Schermo.chiudiMenu(); G.fermo = false; };
  Schermo.menu({ titolo: LIVELLI[G.id].nome || 'PAUSA', indietro: via, voci: () => [{ n: 'RIPRENDI', f: via }, ...(G.apriFoto ? [{ n: 'FOTOGRAFO DELL\'INFERNO', f: () => { Schermo.chiudiMenu(); G.apriFoto(); } }] : []), { n: 'OPZIONI', f: () => opzioni(pausa) }, { n: 'RICOMINCIA IL LIVELLO', f: () => G.via9(G.id) }, ...(G.id !== 'piazza' && LIVELLI.piazza ? [{ n: 'ALLA PIAZZA DEI NOVE CERCHI', f: () => G.via9('piazza') }] : []), { n: 'AL TITOLO', f: () => { Schermo.chiudiMenu(); G.buio(titolo); } }], piede: usaDito ? '' : '{muovi} {a} SALTO  {b} COLPO  {c} CAMBIO  {d} SUPER  {gira} CAMERA  {occhi} OCCHI DI DANTE' });
}
// ---------- il tempo ----------
function tic9(dt) { leggiComandi(); { const A = G.liv && G.liv.ape; if (A && !A.pronta && (G1.giu.a || G1.giu.b || G1.giu.start)) { A.salta(); G1.giu = {}; } } if (Schermo.men) { Schermo.men.comandi(G1); G1.giu = {}; G1.x = G1.y = 0; } else if ((G1.giu.start || G2.giu.start) && !G.fermo) { pausa(); G1.giu = {}; } else if (G1.giu.foto && !G.fermo && G.apriFoto) { G.apriFoto(); G1.giu = {}; } G.dtv += dt; G.passo(dt); }
function giro9(t) {
  requestAnimationFrame(giro9); let dt = (t - prima9) / 1000; prima9 = t; if (dt > .25) dt = 1 / 60; acc9 += dt; let n = 0; while (acc9 >= 1 / 60 && n < 4) { tic9(1 / 60); acc9 -= 1 / 60; n++; } if (n === 4) acc9 = 0; if (n) G.disegna(cvs.width, cvs.height);
  // Se fatica si abbassa un poco la nitidezza, senza chiedere niente a nessuno.
  lente9.s += dt; if (++lente9.n >= 90) { const m = lente9.s / lente9.n; lente9 = { n: 0, s: 0 }; if (m > 1 / 38 && scala9 > .5) { scala9 = max(.5, scala9 - .12); misura9(); } else if (m < 1 / 57 && scala9 < 1) { scala9 = min(1, scala9 + .04); misura9(); } }
}
document.addEventListener('visibilitychange', () => { if (document.hidden && G && !G.fermo && !Schermo.men && !PROVA) pausa(); }); window.DCWIndietro = () => { if (Schermo.men && Schermo.men.o.indietro) Schermo.men.o.indietro(); else if (Schermo.men && /^titolo/.test(G.id)) location.href = 'index.html'; else if (G && !G.fermo) pausa(); };
avvia().catch(e => { document.title = 'errore ' + e.message; console.error(e); });
