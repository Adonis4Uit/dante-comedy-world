// Avvio: ciclo a passo fisso, adattamento a telefono, tablet e computer, tasti a sfioramento, schermo intero.
import { caricaCartone, graficaOra, segnaGrafica, accendi30, pezzo30, FILM30, battito30, vuole30, sincrono30 } from './cartone.js';
import { chiestaDalSito, menuInglese, inglese, dueM } from './lingua.js';
import { SceltaLingua27 } from './scelta_lingua.js';
import { Film26, FILM26, Sala26, conFilm26 } from './filmati.js';
import { conScelta, PrimaVolta, vuoleScelta } from './prima.js';
import { piede9 } from './world.js';
import { scheda } from './messaggi.js';
import { caricaFogli29 } from './palco.js';
import { sala9, piazza28, inSala, quanto9, interruttore9, tastiSala, puntatore9, capo9, cambiaMisura, nomeMisura } from './sala.js';
import { orbite9 } from './orbite.js';
import { hasFrame, mancanti, superG, leggera, mettiLeggera, fine9, mettiFine, mettiZ, setAtlas, atlas, Z, buf, g, W, H, clamp, loadAtlas, loadSave, save, storeSave, stepInput, setTouch, clearInput, press, release, pad, hit, dev, textC, text, rect, spr, sprBody, sprFeet, sprPart, cartone } from './core.js';
import { avvisi, TASTO } from './quadri.js';
import { initAudio, play, sfx, nota, fissaMusica, tempo, currentSong, SFX_NAMES, SONGS, setVol } from './audio.js';
import { Fumetto, app, go, stepApp, drawApp, Title, Play, Loading, Nero29, dopoCarico29, APERTURE29, applySkins, applyOpz, startLevel, cutGate, cutCage, cutSelva, cutPorta, cutBarca, cutBand, cutFall, Gallery, Options, FineDemo, big, bigText } from './scenes.js';
import { Gettone, Sigla } from './sigla.js';
import { volto24, Manichino, posa24, caricaPezzi, haPosa, suMisura, preparaPose, TESTE24, CAPPELLI24, VISI24, PELLI24, CAPELLI24, VESTI24, SCARPE24 } from './eroe.js';
import { vestiTutti, leggiArchivio, prepara, rifai, MODI, daSito, DI_CASA, installa, scegli, indietro, attivi, naso9 } from './pacchi.js';
import { segreto, effetti, Officina } from './officina.js';
import { Album, Plus, Jukebox, Giornale, leggiSfida, Sfidante, ALBUM, firma } from './premi.js';
import { Duello } from './duello.js';
import { corpo34, scaldaSenza34, senza34, MAKE, Item } from './actors.js';
import { Borsa, ARMI, FA } from './armi.js';
import { Oroscopo, Classifica, Intervista, Titoli } from './scenette.js';
import { PLUS, STANZE, PALESTRA } from './cerchi.js';
import { VIAGGI, passaViaggio } from './viaggi.js';
import { Cartoline } from './cartoline.js';
import { ascolta } from './audio.js';
import { SC26 } from './scatto.js';
import { SceltaIcona26, mettiIcona26, linguetta26 } from './icone.js';
import { serratura26, veglia26, Chiavi26, inProva26 } from './chiavi.js';
import { mazzo27, porta27, giusta27 } from './serrature.js';
import { Assemblea27, Posta27, Zen27 } from './nuove27.js';
import { nasceScala29, nasceZia29 } from './nuove29.js';
import { mettiDivo30 } from './divi30.js';
import { gagOra30 } from './gag30.js';
import { rulloOra33, strofina33 } from './rullo33.js';
import { VOCI33, rumore33 } from './mosse33.js';
import { schiaccia30, onde30, posa33 } from './cartone.js';
import { quanteEntrate29 } from './attori.js';
import { unTasto29 } from './untasto.js';
import { sognoNuovo } from './bonus.js';
import { preparaFoto } from './pacchi.js';
import { Talk, CIBI, VOCI_DI, SKINS } from './scenes.js';
import { Armadio29, indossa29 } from './armadio.js';
import { Laboratorio, Sartoria, TueVoci, Negozio, Museo, testina } from './laboratorio.js';
import { ganci, fonte, SUP } from './core.js';
import './battute.js';
import { portaCiacco, QUIZ, nuovaDomanda } from './compagni.js';
import { Manuale, Rapida } from './rapida.js';
import { Bottega } from './botteghe.js';
import { chiediPassword, impronta } from './blocco.js';
import { caricaPelle, vestiPelle, insegna, pannello, el, SKIN, skinOra, cambiaSkin, luci9, icone9, ganciSkin, tagli16, LUCI18, luciOra, cambiaLuci } from './pelle.js';
import { DISEGNI27, CORPI27, disegno27, corpo27, cambiaDisegno, cambiaCorpo, pezzo27, carica27, fondo27 } from './tasti.js';
import { PADS, padOra, postiOra, dirOra, DIRE29, direOra, cambiaDire, daPad29, cambiaDada, POSTIN29, postinOra, cambiaPosti, SICURA29, sicuraOra, cambiaSicura, cambiaPad, mettiPad, tastoPad, lettere27, LETTERE27, direzioni, etichette, fxPremi, fxPad, azioneRapida } from './pad.js';
import { SPECIALI, speciale, caricaE } from './energia.js';
import { LEVELS } from './levels.js';
import { GIOCHI, apriGioco, SalaGiochi } from './giochi.js';
import { INTER23, intermezzo23 } from './intermezzi.js';
import { METEO23, cancella23, mettiColori, cambiaColori, nomeColori, COLORI23 } from './trovate.js';
import { CELEBRI, VIAGGIATORI, PORTALI } from './portali.js';
import { DUE, COPIE } from './mondi.js';
import { tappa, CartaTappa, tappaMax } from './tappe.js';
import { avviaNube, nube, Salvataggio } from './nuvola.js';
import { cartello31 } from './lezioni31.js';
import { lezioneDi31 } from './regia.js';
import { BW, BH, barraFuori, disegnaBarra, toccaBarra, BARRE, barraOra, barraStretta, cambiaBarra, VESTIB, vesteBarra, cambiaVeste } from './barra.js';
import { accendiSuper, caricaSuper, statoS } from './supera.js';
import { lente, passata } from './lente.js';
import { premeTasto, legge, Reclamo, Scontrino, Bolletta } from './risate.js';
import { crepa, tartaruga, matita, boccetta, masso, specchio, restauratore, lamaEvento, mostroFuori, cambiaTutto, altraEpoca } from './epoche.js';
import { Partite, apriPosto, copiaPosto, cancellaPosto, elencoP, attivaP } from './partite.js';
import { SceltaGrado, mettiGrado, APRE } from './consigli.js';
import { quadretto24, CambioArma, SceltaGrafica, SceltaGrado, mettiGrado, APRE, Partite, apriPosto, copiaPosto, cancellaPosto, elencoP, attivaP, GRAFICHE, mettiGrafica } from './scelte.js';

const cv = el('schermo'), cx2 = cv.getContext('2d'), root = el('gioco');
// Nelle app (APK, Windows, Linux, Mac) il contenitore mette a disposizione DCWApp.
const NATIVO = window.DCWApp || null;
const isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
root.classList.toggle('tocco', isTouch); if (isTouch) dev.k = 'tocco';

// ---------- disposizione ----------
let ritto = false;
const metti = (id, x, y, w, h, on = true) => { if (/^t[a-g]$/.test(id)) { metti('i' + id[1], x, y, w, h, on); metti('j' + id[1], x, y, w, h, on); } const s = el(id).style; s.display = on ? id === 'tp' ? 'flex' : 'block' : 'none'; s.left = Math.round(x) + 'px'; s.top = Math.round(y) + 'px'; s.width = Math.round(w) + 'px'; s.height = Math.round(h) + 'px'; };
let misure = null, eraLettura = null, luceQ = null;
// Quando si legge (menu, borsa, guide, dialoghi) i comandi vanno ai lati e non coprono niente; quando si gioca tornano grandi.
const lettura = () => { const s = app.scene; return !(s instanceof Play) ? app.ui === 'gioco' && !(s instanceof Options) ? 0 : 2 : s.scheda || s.rapida || s.pause || s.talk || s.domanda || s.win > 190 || (s.p.dead > 60 && s.faintMsg) ? 1 : 0; };
// Mette croce e tasti ai loro posti, secondo il pad scelto. u = un tasto; cyS = altezza del gruppo di sinistra, se diversa.
const larga29 = () => ['frecce', 'verso'].includes(dirOra().tipo);
function disponi({ sx, dx, cy, cyS, u, w, on }) {
  const P = padOra(), T = postiOra(P), largo = larga29(), cw = u * dirOra().z, ch = largo ? cw * .667 : cw, orlo = Math.min(...Object.values(T).map(q => dx + q[0] * u - u * q[2] / 2)); sx = Math.max(cw / 2 + 3, Math.min(sx, orlo - 5 - cw / 2)); if (P.specchio) { sx = w - sx; dx = w - dx; } const yS = cyS || cy; metti('croce', clamp(sx - cw / 2, 3, w - cw - 3), yS - ch / 2, cw, ch, on);
  for (const k of ['a', 'b', 'c', 'd', 'e', 'f', 'g']) { const q = T[k]; if (!q) { metti('t' + k, 0, 0, 0, 0, false); continue; } const t = u * q[2]; metti('t' + k, clamp(dx + q[0] * u * (P.specchio ? -1 : 1) - t / 2, 2, w - t - 2), cy + q[1] * u - t * .45, t, t * 1.1, on); }
}
// Quanto spazio prende il gruppo di destra, in unità di tasto: [sopra, sotto, a sinistra, a destra] (il disegno di un tasto è alto 1.1 e il suo centro sta a 0.45).
const sporge = T => { const L = Object.values(T); return [Math.min(...L.map(q => q[1] - q[2] * .45)), Math.max(...L.map(q => q[1] + q[2] * .65)), Math.min(...L.map(q => q[0] - q[2] / 2)), Math.max(...L.map(q => q[0] + q[2] / 2))]; };
// Sul computer: i tasti di adesso, scritti dove non danno fastidio (sotto, oppure di lato).
let ultLeg = '';
const NT = { a: dueM('Spazio', 'Space'), b: 'X', c: 'C', d: 'V', e: 'E', f: 'G', g: 'R', borsa: 'Q', start: 'Esc' };
function legenda(w, h, gx, gy, gw, gh, m) { const q = el('legenda'); if (save.legenda === 0) { q.style.display = 'none'; return; } if (m) { const s0 = gy + gh + m, r = h - s0; q.classList.remove('colonna'); q.style.display = r > 34 ? 'block' : 'none'; Object.assign(q.style, { left: gx - m + 'px', width: gw + m * 2 - 60 + 'px', top: 'auto', bottom: '9px' }); ultLeg = ''; return; } q.classList.toggle('colonna', gx > 170); q.style.display = gx > 170 || gy > 26 ? 'block' : 'none'; if (gx > 170) Object.assign(q.style, { left: gx + gw + 18 + 'px', top: 'auto', bottom: '24px', width: gx - 36 + 'px' }); else Object.assign(q.style, { left: '0', top: gy + gh + Math.max(6, (h - gy - gh - (h - gy - gh > 60 ? 44 : 24)) / 2) + 'px', bottom: 'auto', width: '100%' }); ultLeg = ''; }
function scriviLegenda() { if (isTouch || el('legenda').style.display !== 'block') return; for (const q of el('legenda').querySelectorAll('b')) q.classList.toggle('giu', q.dataset.k === 'x' ? pad.left || pad.right || pad.up || pad.down : !!pad[q.dataset.k]); const E = etichette(), L = [[dueM('Frecce', 'Arrows'), E.gioco ? dueM('muovi, entra, striscia', 'move, enter, crawl') : dueM('scegli', 'choose'), 'x']]; for (const k of ['a', 'b', 'c', 'd', 'e', 'f', 'g']) if (E[k] && E[k].nome) L.push([k === 'a' && E.gioco ? dueM('Spazio o Z', 'Space or Z') : NT[k], E[k].nome.toLowerCase(), k]); if (E.gioco) L.push([NT.borsa, dueM('borsa', 'bag'), 'borsa'], [NT.start, dueM('pausa', 'pause'), 'start']); const s = L.map(([a, b, k]) => `<div style="display:${el('legenda').classList.contains('colonna') ? 'block' : 'inline-block;white-space:nowrap'}"><b data-k="${k}">${a}</b>${b}</div>`).join(''); if (s !== ultLeg) { ultLeg = s; el('legenda').innerHTML = s; } }
function fit() {
  const w = innerWidth, h = innerHeight, d = devicePixelRatio || 1, z = getComputedStyle(el('bordi')), S = k => parseFloat(z['padding' + k]) || 0, st = S('Top'), sb = S('Bottom'), sl = S('Left'), sr = S('Right');
  ritto = h > w * 1.05; const cab = ritto && isTouch; app.tocco = isTouch; app.ritto = ritto; root.classList.toggle('ritto', ritto); root.classList.toggle('cabinato', cab); let gw, gh, gx, gy;
  const larghi = ['tz', 'tar', 'tv', 'tn', 'ts']; let luce = null;
  if (cab) {
    // In verticale: insegna in alto, barra, schermo al centro con le luci attorno, pannello coi comandi sotto.
    const b = 8; gw = w - b * 2; gh = gw * H / W; let hb = Math.round((w - 4) * BH / BW); const resto = h - st - gh - b * 2 - 3; if (resto - hb < 214 + sb || barraStretta()) hb = 0; const libero = resto - hb, pan0 = Math.max(Math.min(Math.min(w > 600 ? 440 : 326, h * .398) + sb, libero), libero - w * 240 / 360), pan = Math.min(pan0, Math.max(262 + sb, libero - w * .4)), ins = libero - pan; gx = b; gy = st + ins + (hb ? hb + 3 : 0) + b; barraFuori(hb > 0); metti('barra', 2, st + ins + 2, w - 4, hb, hb > 0);
    metti('insegna', 0, st, w, ins, ins > 30); app.cartello = ins > 96 ? { w, h: ins } : null; metti('cartello', 0, st, w, ins, !!app.acceso31 && ins > 96); const py = gy + gh + b; metti('pannello', 0, py, w, h - py); metti('latoS', 0, 0, 0, 0, false); metti('latoD', 0, 0, 0, 0, false);
    const ph = h - py - sb, riga = clamp(ph * .2, 54, w > 600 ? 82 : 66), alt = ph - riga; misure = { ins, w, pan: h - py }; luce = [0, st, w, py - st, gx, gy, gw, gh, ins];
    // I tasti prendono tutto il posto che c'è, ma croce e tasti restano staccati; «Pad & Skin» sta sopra alla croce (0.1.29).
    const T9 = postiOra(), [y0, y1, a0, a1] = sporge(T9), prima9 = save.posti29 === 'prima', su = Math.min(prima9 ? 14 : 8, alt * .05), zc = dirOra().z, dd = clamp(alt * .17, 34, w > 600 ? 60 : 46), u = prima9 ? Math.min(w * .186, (alt - su - 4) / (y1 - y0), alt * .29, w > 600 ? 128 : 98) : Math.min((w - 14) / (zc + a1 - a0 + .16), (alt - su - 2) / (y1 - y0), (alt - dd - 12) / (zc * (larga29() ? .667 : 1)), w > 600 ? 132 : 100), dx9 = Math.min(w * .73, w - 5 - u * a1), dxN = prima9 ? dx9 : w - 5 - u * a1 - Math.max(0, (w - 10 - u * (zc + a1 - a0 + .16)) * .16), sin9 = dxN + u * a0, sxN = prima9 ? w * .275 : Math.max(5 + u * zc / 2, sin9 * .5), yN = prima9 ? py + alt * .545 : py + 5 + dd + 4 + (alt - dd - 9) / 2; disponi({ sx: sxN, dx: dxN, cy: py + su + (alt - su - 3 - (y1 - y0) * u) / 2 - y0 * u, cyS: yN, u, w, on: true });
    const pw = Math.min(w > 600 ? 118 : 76, (w - 14) / larghi.length - 5), x0 = (w - larghi.length * (pw + 5) + 5) / 2; metti('pieno', 0, 0, 0, 0, false); larghi.forEach((k, i) => metti(k, x0 + i * (pw + 5), py + ph - riga, pw, riga - 6)); { const d = prima9 ? clamp(u * .64, 38, w > 600 ? 64 : 50) : dd, L = d * (prima9 ? 1.72 : 2.1), q = prima9 ? w * .408 : sxN; metti('tp', clamp((padOra().specchio ? w - q : q) - L / 2, 4, w - L - 4), py + Math.max(5, prima9 ? alt * .02 : 0), L, d); }
  } else {
    const sal = !isTouch && inSala(w, h), leg = isTouch ? (eraLettura = lettura()) : 0, av9 = w - W * h / H, sedici9 = isTouch && !leg && !save.fill && av9 > -W * h / H * .05 && av9 < 116, m99 = clamp(w * .046, 46, 58), largo = leg === 2 ? w - 2 * clamp(h * .19, 58, 84) : sedici9 ? w - 2 * m99 : w, tutto = save.fill && !leg && !sal, k = sal ? quanto9(w, h, d) : Math.min(largo / W, h / H); gw = tutto ? w : W * k; gh = tutto ? h : H * k; gx = (w - gw) / 2; gy = (h - gh) / 2; const lato = gx, cor = save.frame && lato >= 40 && !sal; if (sal) { gw = Math.round(gw * d) / d; gh = Math.round(gh * d) / d; gx = Math.round((w - gw) / 2 * d) / d; gy = Math.round(clamp(h * .53 - gh / 2, 30, h - gh - 54) * d) / d; } const m9 = clamp(h * .017, 9, 18), P28 = sal && save.frame ? piazza28(w, h, m9) : null; if (P28) { gw = Math.round(P28.gw * d) / d; gh = Math.round(gw * H / W * d) / d; gx = Math.round(P28.gx * d) / d; gy = Math.round(P28.gy * d) / d; } sala9(sal, { w, h, gx, gy, gw, gh, m: m9, p: P28 });
    // Se avanza spazio sopra e sotto: sul tablet lo schermo sale e i comandi hanno la loro striscia in basso; al computer ci va la copertina, intera.
    const banda = !tutto && !sal && gy * 2 - st - sb > (isTouch ? 58 : 130) ? gy * 2 : 0; let insC = 0; if (banda && isTouch) gy = st; else if (banda && save.frame) { insC = Math.min(banda - 44, w * .68); gy = insC + (banda - insC - 40) / 2; }
    if (cor && !isTouch && lato > 60 && skinOra().id) { const m = Math.min(16, h * .02); gw -= m * 2 * W / H; gh -= m * 2; gx = (w - gw) / 2; gy = m; luce = [gx - m, 0, gw + m * 2, h, gx, m, gw, gh, 0]; }
    if (sal) luce = [gx - m9 - 6, gy - m9 - 6, gw + m9 * 2 + 12, gh + m9 * 2 + 12, gx, gy, gw, gh, 0];
    app.cartello = null; metti('cartello', 0, 0, 0, 0, false); barraFuori(false); metti('barra', 0, 0, 0, 0, false); metti('latoS', 0, 0, lato, h, cor); metti('latoD', w - lato, 0, lato, h, cor); metti('insegna', 0, 0, w, insC, insC > 60); metti('pannello', 0, 0, 0, 0, false); misure = insC > 60 ? { ins: insC, w, pan: 0 } : null; if (insC > 60) luce = [0, 0, w, gy + gh + 8, gx, gy, gw, gh, insC];
    const on = isTouch, by = Math.max(8, sb + 4); root.classList.toggle('leggo', !!leg);
    if (leg) { // Mentre si legge: comandi piccoli, nei margini.
      const m = Math.max(54, Math.min(gx - 4, 150)), dm = Math.min(m, h * .36), a = Math.min(m * .92, h * .2, 78), q = Math.min(m / 2 - 2, a * .62), xr = w - 2 - m / 2, y0 = h - by - 4, largo2 = larga29(); for (const k of ['te', 'tf', 'tg']) metti(k, 0, 0, 0, 0, false);
      metti('croce', 2 + (m - dm) / 2, y0 - dm * (largo2 ? .67 : 1), dm, dm * (largo2 ? .67 : 1), on); metti('ta', xr - a / 2, y0 - a, a, a * 1.1, on); metti('tb', xr - a / 2, y0 - a * 2.1 - 6, a, a * 1.1, on); metti('tc', xr - q - 2, y0 - a * 2.1 - q - 14, q, q * 1.1, on); metti('td', xr + 2, y0 - a * 2.1 - q - 14, q, q * 1.1, on);
    } else { const S9 = sporge(postiOra()), ph9 = clamp(h * .118, 40, 52), u = Math.min(banda ? 92 : 68, h * .176, w * .1, save.posti29 === 'prima' ? 999 : banda ? 284 / (S9[1] - S9[0]) : (h - by - Math.max(6, st + 4) - 3 * (ph9 + 5) - 2) / (S9[1] - S9[0])), cr = u * dirOra().z; disponi({ sx: Math.max(4, sl) + cr / 2, dx: w - Math.max(8, sr + 4) - u * S9[3], cy: h - by - u * S9[1], cyS: h - by - cr * (larga29() ? .34 : .5), u, w, on }); }
    // Menu ai due lati, in alto: a sinistra pausa, negozio e pad, a destra quello che si usa giocando.
    const yp = Math.max(6, st + 4), pw = clamp(gx - Math.max(sl, sr) - 6, sedici9 ? 42 : 56, 72), ph = clamp(h * .118, 40, 52), px = w - Math.max(4, sr + 2) - pw, qx = Math.max(4, sl + 2); const fila = banda && isTouch && !leg; if (fila) { const b0 = gy + gh, bh = Math.min(64, h - sb - b0 - 10), q = Math.min(104, (w - 2 * Math.min(300, w * .27) - (app.full ? bh + 12 : 0)) / 6 - 6), L = ['ts', 'tn', 'tz', 'tar', 'tv'], x0 = (w - (L.length + 1) * (q + 6) - (app.full ? bh + 12 : 0)) / 2, y0 = b0 + (h - sb - b0 - bh) / 2; L.forEach((k, i) => metti(k, x0 + i * (q + 6), y0, q, bh, on)); metti('tp', x0 + 5 * (q + 6), y0, q, bh, on); metti('pieno', x0 + 6 * (q + 6), y0, bh + 6, bh, on && !!app.full); } else { ['tz', 'tar', 'tv'].forEach((k, i) => metti(k, px, yp + i * (ph + 5), pw, ph, on)); ['ts', 'tn'].forEach((k, i) => metti(k, qx, yp + i * (ph + 5), pw, ph, on)); const sotto = true; metti('tp', qx, yp + 2 * (ph + 5), pw, ph, on); if (sotto) metti('pieno', qx + (pw - ph - 6) / 2, yp + 3 * (ph + 5), ph + 6, ph, on && !!app.full); else metti('pieno', qx + ph + 4, yp + 2 * (ph + 5), ph + 6, ph, on && !!app.full); } if (!isTouch) legenda(w, h, gx, gy, gw, gh, sal ? m9 : 0);
  }
  // Super grafica su un monitor grande: si disegna più fitto, se il computer ce la fa.
  { const largoV = gw * d, f = !isTouch && finePrima < 2 && superG() && !leggera ? largoV > 2000 && !finePrima ? 8 : largoV > 1000 ? 6 : 0 : 0; if (f !== fine9) { mettiFine(f); if (mettiZ()) setAtlas(atlas); } }
  metti('luci', ...(luce ? luce.slice(0, 4) : [0, 0, 0, 0]), !!luce); luceQ = luce; mettiScelta();
  // Multipli interi quando si può; altrimenti si disegna più grande e si riduce appena.
  const k = Z > 2 ? Z : Math.min(8, Math.max(1, Math.ceil(gw * d / (W * Z) - .02)) * Z); if (cv.width !== W * k) { cv.width = W * k; cv.height = H * k; } cx2.imageSmoothingEnabled = false; cv.style.imageRendering = Z > 2 ? 'auto' : ''; metti('schermo', gx, gy, gw, gh); metti('vetro', gx, gy, gw, gh); { const s = el('nero').style; s.left = gx + 'px'; s.top = gy + 'px'; s.width = gw + 'px'; s.height = gh + 'px'; }
  root.classList.toggle('linee', !!save.scan); vesti(true);
}
addEventListener('resize', fit); addEventListener('orientationchange', () => setTimeout(fit, 200)); document.addEventListener('fullscreenchange', () => setTimeout(fit, 60));

// ---------- schermo intero, vibrazione, uscita ----------
app.isFull = () => !!document.fullscreenElement;
if (NATIVO && NATIVO.schermo) { app.isFull = () => NATIVO.pieno(); app.full = () => NATIVO.schermo(); }
const puoPieno = !(NATIVO && NATIVO.schermo) && document.fullscreenEnabled && !(NATIVO && NATIVO.fisso);
if (puoPieno) app.full = async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } } catch (e) { /* non consentito qui */ } };
app.buzz = ms => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* senza vibrazione */ } };
if (NATIVO && NATIVO.esci) app.esci = () => { storeSave(); NATIVO.esci(); };
app.fit = fit; ganciSkin.fatto = fit; app.sigla = () => new Sigla(() => new Title());
el('pieno').addEventListener('click', () => { if (app.full) app.full(); });
addEventListener('keydown', e => { initAudio(); if (tastiSala(e)) { e.preventDefault(); e.stopImmediatePropagation(); return; } if ((e.code === 'KeyF' || e.code === 'F11') && !e.repeat && app.full) { e.preventDefault(); app.full(); } });
el('interruttore').addEventListener('click', interruttore9);

// ---------- tasti a sfioramento: contano la posizione del dito, anche se scivola ----------
const TASTI = ['a', 'b', 'c', 'd', 'e', 'f', 'g'], dita = new Map(); let leva = null;
const centro = id => { const r = el(id).getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2 } : null; };
function versi(x, y) {
  const c = centro('croce'), tipo = dirOra().tipo; if (!c) return []; const a = x - c.x, b = y - c.y, m = Math.hypot(a, b), K = [];
  if (tipo === 'frecce') { const r = el('croce').getBoundingClientRect(), fy = (y - r.top) / r.height; if (fy < .17) return ['up']; if (fy > .85 && Math.abs(a) < r.width * .3) return ['down']; return [a < 0 ? 'left' : 'right']; }
  if (tipo === 'verso') { const r = el('croce').getBoundingClientRect(), k = clamp(Math.floor((x - r.left) / r.width * 3), 0, 2) - 1; app.verso = k; return []; }
  if (tipo === 'leva' || tipo === 'pomello') { const z = Math.max(1, m / c.r); leva = [a / c.r / z, b / c.r / z]; if (m < c.r * .24) return K; } else if (m < c.r * .16) return K;
  if (Math.abs(a) > Math.abs(b) * .42) K.push(a < 0 ? 'left' : 'right'); if (Math.abs(b) > Math.abs(a) * .62) K.push(b < 0 ? 'up' : 'down'); return K;
}
// Il tasto sotto al dito. fra = quali si possono prendere, largo = quanto si può sbagliare. Super, mossa, cambio, arma e oggetto vogliono un tocco preciso (0.1.29): partono solo se il dito ci va sopra, mai scivolando.
const PRECISI29 = 'cdefg';
function qualeTasto(x, y, largo, fra = TASTI) { let best = null, bd = 1e9; const libera = save.sicura29 === 'libera', leggo = root.classList.contains('leggo'); for (const k of fra) { const c = centro('t' + k); if (!c) continue; const q = Math.hypot(x - c.x, y - c.y) - c.r * .9; if (q > (PRECISI29.includes(k) && !libera && !leggo ? 5 : largo)) continue; if (q < bd) { bd = q; best = k; } } return best; }
// Tocco lungo e doppio tocco, per chi vuole stare ancora più sicuro: valgono per super e mossa, e solo mentre si gioca.
let doppio29 = ['', 0]; const sicuro29 = k => (k === 'd' || k === 'e') && (save.sicura29 === 'lungo' || save.sicura29 === 'doppio') && !!etichette().gioco;
function tocco29(id, k) {
  if (!sicuro29(k)) { dita.set(id, { t: 'b', k: [k], n: k }); sync(); return; } const q = el('t' + k), segna = () => { q.classList.remove('attende29'); void q.offsetWidth; q.classList.add('attende29'); };
  if (save.sicura29 === 'doppio') { const ora = performance.now(), ok = doppio29[0] === k && ora - doppio29[1] < 480; doppio29 = ok ? ['', 0] : [k, ora]; if (ok) { dita.set(id, { t: 'b', k: [k], n: k }); sync(); } else { segna(); dita.set(id, { t: 'b', k: [], n: k, chiuso: 1 }); } return; }
  const f = { t: 'b', k: [], n: k, chiuso: 1 }; dita.set(id, f); segna(); setTimeout(() => { if (dita.get(id) !== f) return; f.k = [k]; f.chiuso = 0; if (save.vib) app.buzz(14); sync(); }, 260);
}
function sync() {
  const on = new Set(); for (const f of dita.values()) for (const k of f.k) on.add(k); if (![...dita.values()].some(f => f.t === 'c')) leva = null; if (dirOra().tipo === 'verso' && app.verso && etichette().gioco) on.add(app.verso < 0 ? 'left' : 'right');
  for (const k of TASTI) if (on.has(k) && !premuti.has(k)) { premeTasto(k); const q = centro('t' + k); if (q) fxPremi(k, q.x, q.y); }
  for (const k of ['left', 'right', 'up', 'down', ...TASTI, 'start', 'borsa', 'armi', 'negozio', 'zaino']) { if (k === 'armi' || k === 'negozio' || k === 'zaino' || (k === 'start' || k === 'borsa') && !pad[k] && !(app.scene instanceof Play) && puoRapido29()) { if (on.has(k) && !premuti.has(k)) apriRapido(k); continue; } if (on.has(k) && !pad[k] && save.vib && k.length === 1) app.buzz(8); setTouch(k, on.has(k)); }
  direzioni(['left', 'right', 'up', 'down'].filter(k => on.has(k)), leva); for (const [i, k] of [['ts', 'start'], ['tz', 'borsa'], ['tar', 'armi'], ['tn', 'negozio'], ['tv', 'zaino']]) el(i).classList.toggle('giu', on.has(k)); premuti = on; vesti(true);
}
let premuti = new Set();
// Scelta di pad e copertina: si vede subito il risultato, il gioco intanto aspetta.
let scelta9 = false;
function apriScelta(si) { if (si && !app.fermo) { clearInput(); dita.clear(); } scelta9 = si; app.fermo = si; sfx(si ? 'ok' : 'menu'); mettiScelta(); if (!si) storeSave(); }
const frase9 = s => s.toLowerCase().replace(/(^|[.!?…] )(\S)/g, (m, a, b) => a + b.toUpperCase()).replace(/dante|beatrice|virgilio|virgil|cocito|cocytus|cerberus|\bi\b/g, m => m === 'i' && !menuInglese() ? m : m[0].toUpperCase() + m.slice(1));
let scheda27 = 0;
function mettiScelta() {
  const q = el('scelta'); if (!q) return; q.classList.toggle('corta', !ritto); if (!scelta9) { q.style.display = 'none'; return; } const P = padOra(), K = skinOra(), r = el('schermo').getBoundingClientRect(), w = Math.min(innerWidth - 12, 440), h = ritto ? 0 : innerHeight - 12;
  const R27 = (k, t, L, o, im = '') => `<div class="r"><u data-s="${k}" data-d="-1">◀</u>${im}<div><small>${t} ${L ? L.indexOf(o) + 1 + ' ' + dueM('di', 'of') + ' ' + L.length : ''}</small><strong>${o.n}</strong><p>${frase9(o.d || '')}</p></div><u data-s="${k}" data-d="1">▶</u></div>`, S29 = scheda27, TT = S29 === 1, LL = LETTERE27.find(z => z[0] === lettere27());
  const L29 = [{ n: dueM('QUESTO PAD', 'THIS PAD'), d: '' }, ...PADS.filter(p => p.s[0] !== 'verso').map(p => ({ id: p.id, n: p.n, d: '' }))], D29 = daPad29() ? L29.find(z => z.id === daPad29().id) : L29[0];
  q.innerHTML = `<div class="s27">${[dueM('Pad', 'Pad'), dueM('Tasti', 'Buttons'), dueM('Cabinato', 'Cabinet')].map((n, i) => `<u data-s="tab" data-d="${i}" class="${i === S29 ? 'su' : ''}">${n}</u>`).join('')}</div>` + (S29 === 0 ? R27('pad', 'Pad', PADS, P) + R27('dire', dueM('Croce o levetta', 'Cross or stick'), DIRE29, direOra()) + R27('dada', dueM('Presa da', 'Taken from'), L29, D29) + R27('posti', dueM('Posto dei tasti', 'Button layout'), POSTIN29, postinOra()) + R27('sicura', dueM('Super e mossa', 'Super and special'), SICURA29, sicuraOra())
    : TT ? R27('dis', dueM('Disegni dei tasti', 'Button pictures'), DISEGNI27, disegno27()) + `<div class="prova27">${['salto_dante', 'penna', 'super_bea', 'commedia', 'v_virgilio'].map(() => '<canvas width="96" height="96"></canvas>').join('')}</div>` + R27('corpo', dueM('Skin dei tasti', 'Button skins'), CORPI27, corpo27()) + R27('lett', dueM('Lettere sui tasti', 'Letters on the buttons'), LETTERE27, Object.assign(LL, { n: LL[1], d: '' }))
    : R27('skin', dueM('Copertina', 'Cover'), SKIN, K) + (luceQ ? R27('luci', dueM('Luci attorno', 'Lights around'), null, luciOra()) : '') + (ritto ? R27('barra', dueM('Barra in alto', 'Top bar'), BARRE, barraOra()) : '') + R27('veste', dueM('Vestito della barra', 'Top bar outfit'), VESTIB, vesteBarra())) + `<u class="ok" data-s="fine">${dueM('Fatto', 'Done')}</u>`;
  if (TT) q.querySelectorAll('.prova27 canvas').forEach((c, i) => { const n = ['salto_dante', 'penna', 'super_bea', 'commedia', 'v_virgilio'][i], z = pezzo27(n), x = c.getContext('2d'); if (!z) return; const m = Math.min(92 / z[3], 92 / z[4]); x.imageSmoothingQuality = 'high'; x.drawImage(z[0], z[1], z[2], z[3], z[4], 48 - z[3] * m / 2, 48 - z[4] * m / 2, z[3] * m, z[4] * m); });
  Object.assign(q.style, { display: 'block', width: w + 'px', left: (innerWidth - w) / 2 + 'px' }); const hq = q.offsetHeight, y = ritto ? Math.max(4, scheda27 < 2 ? r.bottom + 4 - hq : r.top + r.height / 2 - hq / 2) : Math.max(6, (innerHeight - hq) / 2); q.style.top = y + 'px'; q.style.maxHeight = (h || innerHeight - 8) + 'px';
}
function toccaScelta(t) { const u = t.closest('[data-s]'); if (!u) return; const d = +u.dataset.d; if (u.dataset.s === 'fine') { apriScelta(false); return; } sfx('ok'); if (u.dataset.s === 'tab') { scheda27 = d; mettiScelta(); } else if (u.dataset.s === 'dis' || u.dataset.s === 'corpo') { (u.dataset.s === 'dis' ? cambiaDisegno : cambiaCorpo)(d); mettiScelta(); vesti(true); icone9(); carica27().then(() => { vesti(true); icone9(); if (scelta9) mettiScelta(); }); } else if (u.dataset.s === 'lett') { const i = LETTERE27.findIndex(z => z[0] === lettere27()); save.lettere27 = LETTERE27[(i + d + LETTERE27.length) % LETTERE27.length][0]; storeSave(); vesti(true); mettiScelta(); } else if (u.dataset.s === 'dire') cambiaDire(d); else if (u.dataset.s === 'dada') cambiaDada(d); else if (u.dataset.s === 'posti') cambiaPosti(d); else if (u.dataset.s === 'sicura') cambiaSicura(d); else if (u.dataset.s === 'pad') cambiaPad(d); else if (u.dataset.s === 'barra') cambiaBarra(d); else if (u.dataset.s === 'veste') { cambiaVeste(d); mettiScelta(); } else if (u.dataset.s === 'luci') { cambiaLuci(d); mettiScelta(); } else cambiaSkin(d); }
// Borsa, Armi, Zaino, Negozio e Pausa: in mezzo a un livello il gioco aspetta e poi si torna dove si era; dentro alla bottega, sulla mappa, nell'album e negli altri posti si aprono sopra, e uscendo si ritrova la stessa schermata con la sua musica (0.1.29).
const NIENTE29 = () => [Title, Loading, Gettone, Sigla, PrimaVolta, SceltaLingua27, SceltaGrado, SceltaGrafica, Film26];
const puoRapido29 = () => { const s = app.scene; return !!s && !(s instanceof Play) && !s.cinema && !app.next && !(app.out < -6) && !daCuiEsci() && !NIENTE29().some(c => s instanceof c); };
function sopra29(k) {
  const s = app.scene; if (s instanceof Borsa) { if (k === 'zaino') { sfx('menu'); go(s.torna); return; } if (k === 'armi' || k === 'borsa' || k === 'oggetti') { s.pg = k === 'armi' ? (s.pg + 1) % 3 : 3; s.i = 0; s.fai(); sfx('menu'); return; } }
  if (s instanceof Shop && k === 'negozio' || s instanceof Options && k === 'start') { sfx('menu'); go(s.back); return; }
  const ui = app.ui, br = currentSong(), da = s.rap29 || (() => { app.ui = ui; clearInput(); if (currentSong() !== br) { play(''); play(br); } return s; }); sfx('ok'); clearInput();
  go(() => { const q = k === 'negozio' ? new Shop(da) : k === 'start' ? new Options(da) : new Borsa(da); if (k === 'borsa' || k === 'oggetti') { q.pg = 3; q.fai(); } q.rap29 = da; return q; }, 'pagina');
}
function apriRapido(k) {
  const s = app.scene; if (s instanceof Play) {
    if (s.rapida && s.rapida instanceof CambioArma && k === 'armi') { s.rapida.gira(1); return; } if (s.win || s.p.dead || app.next) return; if (s.rapida) s.rapida = null; if (!etichette().gioco && !s.pause && !s.talk && !s.scheda && !s.domanda) return; s.pause = null; if (!s.talk && !s.scheda && !s.domanda) { if (k === 'armi') { s.apriArmi(pad.up ? 1 : 0); return; } if (k === 'oggetti') { s.apriArmi(1); return; } } if (s.boss || s.volo) { s.pop(s.p.cx, s.p.y - 14, 'ORA? COL BOSS?', 'r'); return; }
    const torna = () => { app.ui = 'gioco'; s.sospeso = false; clearInput(); play(''); play(s.def.music); return s; }; sfx('ok'); s.sospeso = true; go(() => { const q = k === 'negozio' ? new Shop(torna) : new Borsa(torna); q.rap29 = torna; return q; }, 'pagina');
  } else if (puoRapido29()) sopra29(k);
}
const puntoDi33 = (x, y) => { const r = cv.getBoundingClientRect(); return [(x - r.left) / r.width * W, (y - r.top) / r.height * H]; };
function toccaSchermo(x, y) {
  if (strofina33(...puntoDi33(x, y))) return;
  const r = cv.getBoundingClientRect(), s = app.scene; if (!s || (!s.cinema && (x < r.left || x > r.right || y < r.top || y > r.bottom))) return;
  const px = (x - r.left) / r.width * W, py = (y - r.top) / r.height * H; if (s instanceof Play && padOra().id === 'unamano' && etichette().gioco && !s.talk && !s.domanda && !s.pause) { press('a'); setTimeout(() => release('a'), 240); return; } if (!s.tap || s.tap(px, py)) { press('a'); setTimeout(() => release('a'), 60); }
}
root.addEventListener('pointerdown', e => {
  initAudio(); if (e.target.closest('#pieno')) return; e.preventDefault(); const x = e.clientX, y = e.clientY; if (scelta9) { if (e.target.closest('#scelta')) toccaScelta(e.target); else if (!e.target.closest('.t')) apriScelta(false); return; }
  if (isTouch && e.pointerType !== 'mouse') {
    if (e.target.closest('#tp')) { apriScelta(true); return; } for (const [i, k] of [['tar', 'armi'], ['tn', 'negozio'], ['tv', 'zaino']]) if (e.target.closest('#' + i)) { dita.set(e.pointerId, { t: 's', k: [k] }); sync(); return; }
    if (e.target.closest('#tz')) { dita.set(e.pointerId, { t: 's', k: ['borsa'] }); sync(); return; }
    if (e.target.closest('#ts')) { const v23 = daCuiEsci(); if (v23) { v23(); return; } dita.set(e.pointerId, { t: 's', k: ['start'] }); sync(); return; }
    if (app.fuori && e.target.closest('#barra')) { const r = el('barra').getBoundingClientRect(), k = toccaBarra((x - r.left) / r.width * BW, (y - r.top) / r.height * BH); if (k === 'cambio') { press('c'); setTimeout(() => release('c'), 60); } else if (k === 'borsa') { apriRapido('oggetti'); } else if (k === 'BORSA') { press('borsa'); setTimeout(() => release('borsa'), 60); } else if (k) apriRapido(k); return; }
    if (save.unsolo29 && (app.scene instanceof Play && !app.scene.pause || !e.target.closest('#schermo'))) { dita.set(e.pointerId, { t: 'b', k: ['a'], n: 'a', chiuso: 1 }); sync(); return; } // un tasto solo: va bene toccare dappertutto
    const c = centro('croce'), t = qualeTasto(x, y, root.classList.contains('leggo') ? 6 : 20); if (t && !visNascosti()) { tocco29(e.pointerId, t); return; }
    if (c && !visNascosti() && Math.hypot(x - c.x, y - c.y) < c.r * (root.classList.contains('leggo') ? 1.1 : 1.45)) { dita.set(e.pointerId, { t: 'c', k: versi(x, y) }); sync(); return; }
    if (ritto && y > centro('schermo').y + centro('schermo').r) return;
  }
  toccaSchermo(x, y);
});
const visNascosti = () => !ritto && root.classList.contains('cinema');
root.addEventListener('pointermove', e => { strofina33(...puntoDi33(e.clientX, e.clientY)); const f = dita.get(e.pointerId); if (!f || f.t === 's') return; if (f.t === 'c') f.k = versi(e.clientX, e.clientY); else if (f.chiuso) return; else { const lib = save.sicura29 === 'libera', t = qualeTasto(e.clientX, e.clientY, 34, lib ? TASTI : f.n === 'a' || f.n === 'b' ? ['a', 'b'] : []), c = lib || f.n === 'a' || f.n === 'b' ? null : centro('t' + f.n); f.k = t ? [t] : c && Math.hypot(e.clientX - c.x, e.clientY - c.y) < c.r + 24 ? [f.n] : []; } sync(); });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (dita.delete(e.pointerId)) sync(); });
root.addEventListener('contextmenu', e => e.preventDefault()); root.addEventListener('touchstart', e => { if (!e.target.closest('#pieno')) e.preventDefault(); }, { passive: false });
document.addEventListener('visibilitychange', () => { if (document.hidden) { clearInput(); dita.clear(); const s = app.scene; if (s instanceof Play && !s.pause && !s.talk && !s.win && !s.p.dead) s.pause = { i: 0 }; storeSave(); } });
// Il tasto «indietro» di Android vale come pausa.
window.DCWIndietro = () => { press('start'); setTimeout(() => release('start'), 60); };

// Disegni sui tasti: cambiano con chi guida.
// Nei minigiochi, al posto di «Pausa» c'è «Esci dal minigioco», grande uguale; le altre pillole lì non servono e si nascondono (0.1.24).
function daCuiEsci() { const s = app.scene; if (!isTouch || !s || s instanceof Play) return null; if (s.esci23) return s.st === 'fine' || s.talk ? null : () => s.esci23(); return s.st === 'gioca' && s.tasti && s.tasti.b === 'ESCI' ? () => { press('b'); setTimeout(() => release('b'), 60); } : null; }
let eraVia = false;
function pillolaEsci() { const v = !!daCuiEsci(); if (v === eraVia) return; eraVia = v; root.classList.toggle('esce9', v); const q = el('ts'); q.querySelector('b').textContent = v ? dueM('Esci', 'Exit') : dueM('Pausa', 'Pause'); q.querySelector('i').textContent = v ? dueM('minigioco', 'minigame') : dueM('opzioni', 'options'); q.setAttribute('aria-label', v ? dueM('Esci dal minigioco', 'Leave the minigame') : dueM('Pausa', 'Pause')); }
function vesti(subito) {
  const s = app.scene; if (!s) return; if (!subito) pillolaEsci(); root.classList.toggle('cinema', !!s.cinema); root.classList.toggle('cine9', !!(s.scenaSp || s.finale || s.taglio || s.apre33)); if (!isTouch) { if (misure && misure.ins > 30) insegna(misure.w, misure.ins); vestiPelle(); scriviLegenda(); return; }
  vestiPelle(); const E = etichette(); for (const k of TASTI) { const q = E[k] || {}; tastoPad(k, { ...q, lettera: lettere27() === 'no' ? '' : TASTO[k][0], icona: q.icona === 'icone/libro' ? 'icone/pagina' : q.icona, giu: premuti.has(k) }); }
  direzioni(['left', 'right', 'up', 'down'].filter(k => premuti.has(k)), leva); if (misure) { if (misure.ins > 30) insegna(misure.w, misure.ins); if (misure.pan) pannello(misure.w, misure.pan, padOra().t); }
}

let last = 0, acc = 0, giriL = 0; const STEP = 1000 / 60;
// Quanto fatica? Si guardano tre secondi di gioco in super grafica: sotto i 40 fotogrammi al secondo si passa a quella leggera, e lo si dice.
const passo16 = { n: 0, s: 0 };
let finePrima = 0;
function misura16(dt) {
  if (!superG() || leggera && !fine9 || save.leggera === 0 || !(app.scene instanceof Play) || dt > 200 || app.fermo || (app.scene.ep && (app.scene.ep.lama || app.scene.ep.filtro || app.scene.ep.mos > 0))) { passo16.n = passo16.s = 0; return; }
  passo16.s += dt; if (++passo16.n < 150) return; const m = passo16.s / passo16.n; passo16.n = passo16.s = 0; if (m < (fine9 ? 19.5 : 25)) return; if (fine9) { finePrima = fine9 > 6 ? 1 : 2; mettiFine(finePrima < 2 ? 6 : 0); mettiZ(); setAtlas(atlas); fit(); return; } // un gradino alla volta (0.1.31) mettiLeggera(1); if (mettiZ()) { setAtlas(atlas); fit(); } avvisi.push({ sopra: 'SUPER GRAFICA', n: 'VERSIONE LEGGERA', i: 'icone/ingranaggio', t: 0 });
}
function giro(t) {
  requestAnimationFrame(giro); if (window.DCW && DCW.ferma) return; if (luceQ && !(++giriL % 4)) luci9(luceQ, giriL >> 2, app.scene); if (app.fermo) { last = t; acc = 0; vesti(); return; } let dt = t - last; last = t; misura16(dt); if (dt > 120) dt = STEP; acc += dt * (app.scene instanceof Play ? MODI.velocita : 1); let n = 0;
  if (isTouch && !ritto && eraLettura !== lettura()) fit();
  while (acc >= STEP - .5 && n < 5) { stepInput(); segreto(); serratura26(); unTasto29(); stepApp(); veglia26(); acc -= STEP; n++; } if (n === 5) acc = 0;
  if (n) { if (app.fuori) disegnaBarra(); cartello31(lezioneDi31); drawApp(); effetti(); lente(); cx2.drawImage(buf, 0, 0, cv.width, cv.height); if (!(app.t % 6)) vesti(); if (isTouch) fxPad(); preparaPose(dt); }
}
// Le scritte che stanno nella pagina e non nel disegno.
function paginaInglese() {
  const P = { pieno: ['Full screen', 'Screen'], tp: ['Change pad and skin', 'Pad & Skin'], tz: ['Bag: use an item', 'Bag', 'items'], tar: ['Weapons: change weapon', 'Weapons', 'change'], tv: ['Backpack: everything you have', 'Pack', 'all'], tn: ['Shop', 'Shop', 'buy'], ts: ['Pause', 'Pause', 'options'] };
  for (const k in P) { const q = el(k); if (!q) continue; q.setAttribute('aria-label', P[k][0]); q.querySelector('b').textContent = P[k][1]; if (P[k][2]) q.querySelector('i').textContent = P[k][2]; }
  for (const [k, s] of [['insegna', 'Sign: Dante, Beatrice and Virgil'], ['schermo', 'Dante Comedy World, a platform game'], ['interruttore', 'Turn the screen on and off'], ['scelta', 'Choose the pad and the cover']]) { const q = el(k); if (q) { q.setAttribute('aria-label', s); if (q.title) q.title = s; } }
}
async function start() {
  loadSave(); // Due trofei avevano lo stesso nome di altri due: chi ne aveva uno li vedeva accesi tutti e due, e li tiene (0.1.23).
  if (chiestaDalSito()) { save.linguaM = save.linguaG = chiestaDalSito(); save.linguaScelta = 1; storeSave(); try { const u = location.search.replace(/[?&]lang=\w+/, '').replace(/^&/, '?'); history.replaceState(null, '', location.pathname + u + location.hash); } catch (e) { /* file locale */ } } document.documentElement.lang = menuInglese() ? 'en' : 'it'; if (menuInglese()) paginaInglese();
  if (!save.visti.trofei23) { save.visti.trofei23 = 1; if (save.trofei.lettore) save.trofei.spoiler = 1; if (save.trofei.maestro) save.trofei.ripetente = 1; } const AP = window.DCWApertura && DCWApertura.aperta() ? DCWApertura : null, passo29 = p => { if (AP) AP.passo(p); }; await loadAtlas(); passo29(.4); await caricaPelle(); passo29(.6); linguetta26(); app.tocco = isTouch; puntatore9(); ganci.aspetto = applySkins; await leggiArchivio(); await prepara(); passo29(.75); naso9(); applySkins(); applyOpz(); passo29(.85); if (AP) { await Promise.race([caricaFogli29(), new Promise(r => setTimeout(r, 4000))]); passo29(.92); if (save.grafica === 32) { accendiSuper(); await Promise.race([caricaSuper(), new Promise(r => setTimeout(r, 7000))]); } }
  const sf = leggiSfida(location.hash); if (sf) { try { history.replaceState(null, '', location.pathname); } catch (e) { /* file locale */ } } app.dopoSigla = sf ? () => new Sfidante(sf) : null;
  icone9(); if (save.disegni27 && save.disegni27 !== 'prima' || save.corpo27 || save.cart30) carica27().then(() => icone9()); app.scene = AP ? new Nero29() : NATIVO ? conScelta(() => new Sigla(() => new Loading())) : new Gettone(); if (NATIVO) initAudio(); fit();
  if (AP) AP.finito(() => { initAudio(); sfx('fiorino'); clearInput(); app.out = 0; app.next = null; app.scene = conScelta(() => new Sigla(dopoCarico29)); fit(); }, NATIVO ? 1100 : 0);
  setTimeout(caricaFogli29, 900); avviaNube(); if (save.grafica === 32) accendiSuper(() => { if (vuole30()) sincrono30(() => rifai()); });
  app.Guida = Manuale; app.Plus = Plus; app.Partite = Partite;
  if (location.hash === '#prova') window.DCW = { corpo34, scaldaSenza34, senza34, sprBody, contaHd31, scriviSu, setAtlas, hasFrame, spr, Fumetto, padOra, skinOra, mettiDivo30, gagOra30, rulloOra33, strofina33, VOCI33, rumore33, posa33, schiaccia30, onde30, get SUP() { return SUP; }, buf, frameSize, applySkins, caricaCartone, cartone, drawApp, graficaOra, segnaGrafica, accendi30, pezzo30, FILM30, battito30, nasceScala29, nasceZia29, quanteEntrate29, unTasto29, usaOggetto29: usaOggetto, APERTURE29, Nero29, dopoCarico29, Armadio29, indossa29, caricaFogli29, postiOra, dirOra, DIRE29, POSTIN29, SICURA29, cambiaDire, cambiaDada, cambiaPosti, cambiaSicura, DISEGNI27, CORPI27, LETTERE27, pezzo27, carica27, fondo27, Assemblea27, Posta27, Zen27, SceltaLingua27, inglese, menuInglese, Film26, FILM26, Sala26, conFilm26, SceltaIcona26, mettiIcona26, Chiavi26, veglia26, serratura26, inProva26, mazzo27, porta27, giusta27, SC26, sognoNuovo, SFX_NAMES, SONGS, setVol, quadretto24, volto24, mettiZ, fonte, atlasOra: () => atlas, Manichino, posa24, caricaPezzi, haPosa, suMisura, vestiTutti, TESTE24, CAPPELLI24, VISI24, PELLI24, CAPELLI24, VESTI24, SCARPE24, tempoMusica: tempo, brano: currentSong, FA23: FA, METEO23, INTER23, intermezzo23, cancella23, mettiColori, cambiaColori, nomeColori, COLORI23, piede9, naso9, capo9, interruttore9, cambiaMisura, nomeMisura, quanto9, scheda, orbite9, disegnaBarra, passata, legge, Reclamo, Scontrino, Bolletta, EP9: { crepa, tartaruga, matita, boccetta, masso, specchio, restauratore, lamaEvento, mostroFuori, cambiaTutto, altraEpoca }, LUCI18, cambiaLuci, luceQ9: () => luceQ, SKINS9: SKINS, fonte, passaViaggio, Cartoline, tagli16, VIAGGI, VESTIB, cambiaVeste, accendiSuper, PrimaVolta, vuoleScelta, BARRE, cambiaBarra, CambioArma, SceltaGrado, mettiGrado, APRE, Partite, apriPosto, copiaPosto, cancellaPosto, elencoP, attivaP, SceltaGrafica, SceltaGrado, mettiGrado, APRE, GRAFICHE, mettiGrafica, SKIN, cambiaSkin, mettiPad, luci9: (n) => luceQ && luci9(luceQ, n, app.scene), apriScelta, FRAMES9: FRAMES, SalaAttesa, Gemma9, mettiGemma, AL9, annota, Diario, Cinema9, PUNTATE, tavolaDi, SVENI9, Svenimenti, Liuteria, Registratore, Torneo, Sfondi9, remixOra, ARMI, Asta, Patentino, contratta, passaCella, Cella, Gabbia, Lettere, Copertina, Copertine, LibroBianco, cutSalva, Compagni, AMICI, BAND, tifosi, affi, SOGNO, sognoNuovo, SCALATA, Cielo, interessi, obiettivi, fatti9, Enciclopedia, Foto9, Segnala, Bacheca, Riassunto, Giro, FineVeloce, partiVeloce, TROFEI, mancanti, GIOCHI, apriGioco, SalaGiochi, CELEBRI, VIAGGIATORI, PORTALI, DUE, COPIE, tappa, CartaTappa, tappaMax, MapScene, startLevel, PADS, cambiaPad, SPECIALI, speciale, caricaE, Shop, g, portaCiacco, QUIZ, nuovaDomanda, Manuale, Rapida, Bottega, impronta, misura: frameSize, Talk, preparaFoto, ascolta, CIBI, VOCI_DI, salva: storeSave, Laboratorio, Sartoria, TueVoci, Negozio, Museo, testina, app, nube, Salvataggio, Officina, Album, Plus, Jukebox, Giornale, Duello, PLUS, STANZE, PALESTRA, DI_CASA, installa, scegli, indietro, attivi, ALBUM, Borsa, Oroscopo, Classifica, Intervista, Titoli, go, MODI, rifai, effetti, FineDemo, nota, disegni: { big, bigText, textC, text, rect, spr, sprBody, sprFeet, sprPart }, play, sfx, fissaMusica, initAudio, MAKE, Item, segreto, leggiSfida, firma, cut: { cutGate, cutCage, cutSelva, cutPorta, cutBarca, cutBand, cutFall, cutAvarizia, cutDite, cutMalebolge, cutCocito, cutStelle }, Gallery, Options, Title, Sigla, Loading, pad, hit, dev, startLevel, LEVELS, save, Play, stepInput, stepApp, drawApp, press, release, cv, fit, disegna() { if (app.fuori) disegnaBarra(); cartello31(lezioneDi31); drawApp(); effetti(); lente(); if (app.dopoLente) { const f9 = app.dopoLente; app.dopoLente = null; f9(); } cx2.drawImage(buf, 0, 0, cv.width, cv.height); vesti(true); } };
  el('attesa').remove(); requestAnimationFrame(t => { last = t; giro(t); });
}
start();
