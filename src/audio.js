// Suono a quattro canali come una console 8 bit: due onde quadre, una triangolare, un rumore.
// Il sequencer lavora a 60 scatti al secondo, in anticipo sull'orologio audio.
let ac = null, master, musicBus, fxBus, volM = 4, volF = 4, ch = {}, sfxCh = {}, muted = false;
let song = null, songName = '', nextT = 0, timer = null, duckUntil = 0, punk = false, passo = 0;

const SEMI = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
const midi = n => { const m = /^([A-G][#b]?)(\d)$/.exec(n); return SEMI[m[1]] + 12 * (+m[2] + 1); };
const freq = m => 440 * Math.pow(2, (m - 69) / 12);

function pulseWave(duty) {
  const N = 24, re = new Float32Array(N), im = new Float32Array(N);
  for (let i = 1; i < N; i++) { re[i] = Math.sin(2 * Math.PI * i * duty) / (i * Math.PI) * 2; im[i] = (1 - Math.cos(2 * Math.PI * i * duty)) / (i * Math.PI) * 2; }
  return ac.createPeriodicWave(re, im);
}
function voice(kind, bus) {
  const gain = ac.createGain(); gain.gain.value = 0; gain.connect(bus);
  let src;
  if (kind === 'noise') {
    const len = 32767, b = ac.createBuffer(1, len, 44100), d = b.getChannelData(0); let r = 1;
    for (let i = 0; i < len; i++) { const bit = (r ^ (r >> 1)) & 1; r = (r >> 1) | (bit << 14); d[i] = (r & 1) ? .6 : -.6; }
    src = ac.createBufferSource(); src.buffer = b; src.loop = true;
  } else { src = ac.createOscillator(); if (kind === 'tri') src.type = 'triangle'; }
  src.connect(gain); src.start();
  return { src, gain: gain.gain, kind };
}
let duties = {};
export function initAudio() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  try { ac = new C(); } catch (e) { ac = null; return; }
  master = ac.createGain(); master.gain.value = muted ? 0 : .5;
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 9000;
  master.connect(lp); lp.connect(ac.destination);
  musicBus = ac.createGain(); fxBus = ac.createGain(); musicBus.connect(master); fxBus.connect(master); setVol(volM, volF);
  for (const d of [.125, .25, .5]) duties[d] = pulseWave(d);
  ch = { p1: voice('pulse', musicBus), p2: voice('pulse', musicBus), tr: voice('tri', musicBus), no: voice('noise', musicBus) };
  sfxCh = { p: voice('pulse', fxBus), n: voice('noise', fxBus) };
  ac.resume(); nextT = ac.currentTime + .06; if (rag30) grammofono30(true);
  timer = setInterval(pump, 25);
}
export function setMute(m) { muted = m; if (master) master.gain.value = m ? 0 : .5; }
// Volumi da 0 a 5.
export function setVol(m, f) { volM = m; volF = f; if (musicBus) { musicBus.gain.value = m / 4; fxBus.gain.value = f / 4; } }
export function audioRunning() { return !!ac && ac.state === 'running'; }
document.addEventListener('visibilitychange', () => { if (ac) { document.hidden ? ac.suspend() : ac.resume(); } });

// ---------- scrittura dei brani ----------
// "D4/4" = nota per quattro sedicesimi, "./2" = pausa.
function line(s, tr = 0) {
  const out = [];
  for (const t of s.replace(/\|/g, ' ').trim().split(/\s+/)) {
    const [n, l] = t.split('/'); const len = +(l || 2);
    out.push({ n: n === '.' ? null : midi(n) + tr, len });
  }
  return out;
}
const CH = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 10], 5: [0, 7, 12], dim: [0, 3, 6] };
function chord(c) { const m = /^([A-G][#b]?)(.*)$/.exec(c); return { root: SEMI[m[1]], iv: CH[m[2]] }; }
// Figure d'accompagnamento: pat contiene l'indice della nota dell'accordo per ogni sedicesimo.
function arp(chords, bar, pat, oct) {
  const out = []; out.ac = { c: chords.split(' ').map(chord), bar, s: chords };
  for (const c of chords.split(' ')) {
    const { root, iv } = chord(c);
    for (let i = 0; i < bar;) {
      const p = pat[i % pat.length]; let l = 1;
      while (i + l < bar && pat[(i + l) % pat.length] === '-') l++;
      out.push({ n: p === '.' || p === '-' ? null : 12 * (oct + 1) + root + iv[(+p) % 3] + 12 * Math.floor(+p / 3), len: l });
      i += l;
    }
  }
  return out;
}
function drums(pat, bars) { return pat.repeat(bars).split('').map(c => ({ n: c === '.' ? null : c, len: 1 })); }
const S = {};
{
  const cT = 'Dm Dm Bb A Dm Dm A Dm';
  S.titolo = {
    t: 7, d1: .25, d2: .125,
    p1: line('D4/4 A4/4 G4/2 F4/2 E4/4 | F4/4 D5/6 C5/2 A4/4 | A#4/4 D5/4 C5/2 A#4/2 A4/4 | G4/6 F4/2 E4/8 | D4/4 A4/4 G4/2 F4/2 E4/4 | F4/4 D5/6 E5/2 F5/4 | E5/4 D5/2 C#5/2 D5/2 E5/2 C#5/4 | D5/12 ./4'),
    p2: arp(cT, 16, '0121', 4), tr: arp(cT, 16, '0-0-2-0-', 2), no: drums('k..hs..hk.khs.hh', 8),
  };
  // L'apertura del gioco in 3D: timpani e salita, poi il tema, poi la chitarra si arrabbia.
  const cW = 'Dm Dm F A Dm Bb C A Dm Bb C Dm Dm C Bb A';
  S.apertura = {
    t: 6, d1: .5, d2: .25,
    p1: line('D4/8 ./4 D4/2 E4/2 | F4/8 ./4 F4/2 G4/2 | A4/8 ./2 A4/2 A#4/2 C5/2 | C#5/4 E5/4 A5/4 A4/2 C5/2 | D5/6 A4/2 D5/4 F5/4 | A#5/6 A5/2 G5/4 F5/4 | G5/6 F5/2 E5/4 G5/4 | A5/6 G5/2 F5/2 E5/2 C#5/4 | D5/6 A4/2 D5/4 F5/4 | A#5/4 D6/4 C6/4 A#5/4 | A5/4 G5/4 E5/4 G5/4 | F5/4 E5/2 F5/2 D5/8 | D5/2 D5/2 F5/2 D5/2 G5/2 D5/2 G#5/2 G5/2 | E5/2 C5/2 E5/2 G5/2 A#5/2 A5/2 G5/2 E5/2 | F5/2 D5/2 A#4/2 D5/2 F5/2 A#5/2 A5/2 F5/2 | E5/2 C#5/2 A4/2 C#5/2 E5/2 G5/2 A5/4'),
    p2: arp(cW, 16, '0121012101210123', 4), tr: arp(cW, 16, '0-0-0-0-0-0-2-3-', 2), no: drums('k.......k...k.k.', 3).concat(drums('k.k.k.kkskskssss', 1), drums('k..hs..hk.khs.hh', 7), drums('k.hks.hkk.hksshs', 1), drums('k.h.s.h.kkh.s.hs', 4)),
  };
  const cP = 'C F C G C F G C';
  S.paradiso = {
    t: 6, d1: .5, d2: .25, soft: 1,
    p1: line('E5/4 G5/4 E5/4 | F5/4 A5/4 F5/4 | E5/4 G5/4 E5/4 | D5/4 B4/4 G4/4 | E5/4 G5/4 E5/4 | F5/4 A5/4 F5/4 | D5/4 G5/4 B4/4 | C5/12'),
    p2: arp(cP, 12, '012345432101', 4), tr: arp(cP, 12, '0---2---2---', 3), no: [{ n: null, len: 12 }],
  };
  const cK = 'E5 E5 G5 A5 E5 E5 C5 D5';
  S.punk = {
    t: 5, d1: .5, d2: .5,
    p1: line('E4/2 E4/2 G4/2 E4/2 A4/2 E4/2 B4/4 | E4/2 E4/2 G4/2 E4/2 D5/2 B4/2 A4/4 | G4/2 G4/2 B4/2 G4/2 D5/4 B4/4 | A4/2 A4/2 C5/2 A4/2 E5/4 C5/4 | E5/2 E5/2 D5/2 E5/2 G5/2 E5/2 D5/4 | E5/2 D5/2 B4/2 D5/2 B4/2 A4/2 G4/4 | C5/2 C5/2 E5/2 C5/2 G5/4 E5/4 | D5/2 D5/2 F#5/2 D5/2 A5/4 F#5/4'),
    p2: arp(cK, 16, '1-1-1-1-1-1-1-1-', 3), tr: arp(cK, 16, '0-0-0-0-0-0-0-0-', 2), no: drums('k.h.s.h.kkh.s.hh', 8),
  };
  const cS = 'Am F E Am Am F E Am Am G F E Am Dm E Am';
  S.selva = {
    t: 8, d1: .25, d2: .125,
    p1: line('A4/2 ./2 C5/2 B4/2 A4/2 ./2 E4/4 | F4/2 ./2 A4/2 G4/2 F4/2 ./2 D4/4 | E4/2 ./2 G#4/2 B4/2 D5/2 ./2 C5/2 B4/2 | A4/8 ./8 | A4/2 ./2 C5/2 B4/2 A4/2 ./2 E5/4 | F5/2 ./2 E5/2 D5/2 C5/2 ./2 A4/4 | G#4/2 B4/2 E5/2 D5/2 B4/2 ./2 G#4/4 | A4/8 ./8 | E5/4 D5/2 C5/2 D5/4 E5/4 | D5/4 C5/2 B4/2 C5/4 D5/4 | C5/4 B4/2 A4/2 C5/4 A4/4 | B4/8 E5/8 | A4/2 C5/2 E5/2 A5/2 G5/2 E5/2 C5/4 | F5/2 D5/2 A4/2 D5/2 F5/4 E5/2 D5/2 | E5/2 D5/2 B4/2 G#4/2 E4/2 G#4/2 B4/4 | A4/12 ./4'),
    p2: arp(cS, 16, '..1...2...1...3.', 3), tr: arp(cS, 16, '0---..0-2---..2-', 2), no: drums('k..h..h.s..h..h.', 16),
  };
  const cA = 'Gm Gm D Gm Gm Cm D Gm Bb F Gm D Eb Cm D Gm';
  S.acheronte = {
    t: 7, d1: .125, d2: .25,
    p1: line('D5/6 D#5/2 D5/4 | A#4/6 C5/2 A#4/4 | A4/6 A#4/2 C5/4 | A#4/12 | G4/6 A4/2 A#4/4 | C5/6 D5/2 D#5/4 | D5/6 C5/2 A4/4 | G4/12 | F5/6 D5/2 A#4/4 | C5/6 A4/2 F4/4 | A#4/6 C5/2 D5/4 | A4/12 | G5/6 F5/2 D#5/4 | D#5/6 D5/2 C5/4 | A4/4 C5/4 F#5/4 | G5/10 ./2'),
    p2: arp(cA, 12, '0.1.2.3.2.1.', 3), tr: arp(cA, 12, '0-----2-----', 2), no: drums('h.....s..h..', 16),
  };
  const cB = 'Dm Dm Am Dm Dm Gm A Dm';
  S.boss = {
    t: 5, d1: .5, d2: .125,
    p1: line('F4/4 E4/4 F4/4 D4/4 | E4/4 C4/4 D4/8 | A4/4 G4/4 A4/4 E4/4 | F4/4 E4/4 D4/8 | F5/2 E5/2 F5/2 D5/2 E5/2 C5/2 D5/4 | A#4/2 A4/2 A#4/2 G4/2 A4/2 F4/2 G4/4 | A4/2 C#5/2 E5/2 A5/2 G5/2 E5/2 C#5/4 | D5/4 A4/4 D5/8'),
    p2: arp(cB, 16, '0123321001233210', 4), tr: arp(cB, 16, '0-000-000-000-00', 2), no: drums('k.hks.h.kkh.s.hs', 8),
  };
  const cD = 'F Dm Bb C';
  S.dolce = {
    t: 9, d1: .5, d2: .25, soft: 1,
    p1: line('A4/6 C5/2 F5/8 | E5/4 D5/4 A4/8 | A#4/6 D5/2 F5/4 D5/4 | C5/8 G4/8'),
    p2: arp(cD, 16, '0-1-2-1-0-1-2-1-', 4), tr: arp(cD, 16, '0---------------', 3), no: [{ n: null, len: 16 }],
  };
  const cM = 'Gm Eb Cm D';
  S.mappa = {
    t: 7, d1: .25, d2: .125,
    p1: line('G4/2 A#4/2 D5/4 ./4 D5/2 C5/2 | A#4/2 G4/2 D#4/4 ./8 | C5/2 D#5/2 G5/4 ./4 F5/2 D#5/2 | D5/6 C5/2 F#4/8'),
    p2: arp(cM, 16, '..1...2...1.2.1.', 4), tr: arp(cM, 16, '0-0-..2-0-..2-1-', 2), no: drums('k..hs..hk..hs.kh', 4),
  };
  const cE = 'A E F#m D A E D A';
  S.stelle = {
    t: 9, d1: .5, d2: .25, soft: 1,
    p1: line('E5/8 C#5/4 E5/4 | G#5/8 E5/8 | A5/6 G#5/2 F#5/8 | F#5/4 E5/4 D5/8 | C#5/4 E5/4 A5/8 | B5/6 A5/2 G#5/8 | F#5/4 A5/4 D5/4 F#5/4 | E5/16'),
    p2: arp(cE, 16, '0123454321234321', 4), tr: arp(cE, 16, '0-------2-------', 2), no: drums('h...............', 8),
  };
  // Beatrice trasformata: il tema punk, ma in maggiore e di corsa.
  const cG = 'D A Bm G D A G A'.replace('Bm', 'Bm');
  S.angelica = {
    t: 4, d1: .25, d2: .5,
    p1: line('D5/2 F#5/2 A5/4 F#5/2 A5/2 D6/4 | C#6/4 A5/4 E5/2 A5/2 C#6/4 | B5/2 D6/2 F#6/4 D6/2 B5/2 F#5/4 | G5/4 B5/4 D6/8 | D6/2 D6/2 A5/2 D6/2 F#6/4 D6/4 | E6/4 C#6/4 A5/2 C#6/2 E6/4 | D6/2 B5/2 G5/2 B5/2 D6/4 G6/4 | A6/4 E6/4 C#6/4 A5/4'),
    p2: arp(cG, 16, '0-2-1-2-0-2-1-2-', 4), tr: arp(cG, 16, '0-0-3-0-0-0-3-0-', 2), no: drums('k.hhs.hhkkhhs.hh', 8),
  };
  // Introduzione a fumetti: marcetta da sigla del sabato mattina.
  const cF = 'Am Dm E Am F C E Am';
  S.fumetto = {
    t: 6, d1: .125, d2: .25,
    p1: line('A4/2 E5/2 A4/2 E5/2 C5/2 B4/2 A4/4 | D5/2 F5/2 A5/2 F5/2 D5/4 ./4 | E5/2 G#5/2 B5/2 G#5/2 E5/2 D5/2 B4/4 | C5/4 A4/4 ./8 | F5/4 A5/2 F5/2 C5/4 F5/4 | E5/4 G5/2 E5/2 C5/4 E5/4 | D5/2 E5/2 G#5/2 E5/2 B5/4 G#5/4 | A5/8 ./8'),
    p2: arp(cF, 16, '..1...1...1...12', 4), tr: arp(cF, 16, '0---2---0---2-0-', 2), no: drums('k...s..hk..ks.s.', 8),
  };
  // Sigla d'apertura: corsa eroica con stacchi, un accento a ogni personaggio.
  const cI = 'Am Am F G Am C D E Am Am F G Dm E Am Am';
  S.sigla = {
    t: 5, d1: .25, d2: .125,
    p1: line('A4/2 A4/2 C5/2 E5/4 D5/2 C5/4 | E5/2 E5/2 G5/2 A5/4 G5/2 E5/4 | F5/4 C5/2 F5/4 A5/2 G5/2 F5/2 | G5/4 D5/2 G5/4 B5/2 A5/2 G5/2 | A5/6 E5/2 C5/4 E5/4 | G5/6 E5/2 C5/4 G4/4 | F#5/4 A5/4 D6/4 A5/4 | G#5/4 B5/4 E6/8 | A4/2 A4/2 C5/2 E5/4 D5/2 C5/4 | E5/2 E5/2 G5/2 A5/4 C6/2 B5/4 | A5/4 F5/2 A5/4 C6/2 A5/4 | B5/4 G5/2 B5/4 D6/2 B5/4 | D6/4 C6/2 A5/2 F5/4 D5/4 | E5/2 G#5/2 B5/2 D6/2 C6/2 B5/2 G#5/4 | A5/4 E5/4 C5/4 E5/4 | A5/12 ./4'),
    p2: arp(cI, 16, '0120121301201213', 4), tr: arp(cI, 16, '0-000-0-0-002-1-', 2), no: drums('k.h.s.hhk.k.s.hs', 16),
  };
  // Limbo: minuetto da castello, con un clavicembalo un po' scordato.
  const cL = 'Dm A Dm Gm Dm A Bb A Dm Gm C F Bb Gm A Dm';
  S.limbo = {
    t: 7, d1: .125, d2: .125,
    p1: line('D5/4 A4/2 D5/2 F5/2 E5/2 | E5/4 C#5/2 E5/2 A4/4 | F5/4 D5/2 F5/2 A5/4 | G5/2 F5/2 D5/2 A#4/2 G4/4 | A4/4 D5/4 F5/4 | E5/2 F5/2 E5/2 D5/2 C#5/4 | D5/4 F5/4 A#5/4 | A5/8 ./4 | A5/2 G5/2 F5/2 E5/2 D5/4 | A#5/4 G5/4 D5/4 | G5/2 F5/2 E5/2 D5/2 C5/4 | A5/4 F5/4 C5/4 | D5/2 C5/2 A#4/2 D5/2 F5/4 | G5/4 F5/2 E5/2 D5/4 | C#5/2 D5/2 E5/2 C#5/2 A4/4 | D5/10 ./2'),
    p2: arp(cL, 12, '0.1.2.1.0.1.', 4), tr: arp(cL, 12, '0---..2---..', 2), no: drums('h...h...h.h.', 16),
  };
  // Lussuria: tango nella tempesta.
  const cU = 'Am Am Dm Dm E E Am Am F G C F Dm E Am E';
  S.lussuria = {
    t: 7, d1: .25, d2: .125,
    p1: line('E5/6 D#5/2 E5/4 C5/4 | A4/12 ./4 | F5/6 E5/2 F5/4 D5/4 | A4/12 ./4 | G#4/4 B4/4 D5/4 F5/4 | E5/6 D5/2 B4/8 | C5/4 E5/4 A5/4 G#5/4 | A5/12 ./4 | A5/6 G5/2 F5/4 C5/4 | B5/6 A5/2 G5/4 D5/4 | C6/4 G5/4 E5/4 G5/4 | A5/6 G5/2 F5/8 | D5/4 F5/4 A5/4 F5/4 | E5/4 G#5/4 B5/4 D6/4 | C6/4 B5/2 A5/2 E5/8 | E5/4 F5/2 E5/2 D#5/4 E5/4'),
    p2: arp(cU, 16, '..1...2.1...2...', 4), tr: arp(cU, 16, '0-----2-0---2---', 2), no: drums('k.....h.s...h.h.', 16),
  };
  // Gola: polca della digestione.
  const cGo = 'F F C7 F F Bb C F Dm Gm C7 F Bb F C7 F';
  S.gola = {
    t: 6, d1: .5, d2: .25,
    p1: line('C5/2 F5/2 A5/2 F5/2 C5/4 A4/4 | C5/2 F5/2 A5/2 C6/2 A5/8 | A#5/2 G5/2 E5/2 C5/2 G5/4 E5/4 | F5/4 A5/4 F5/8 | C5/2 F5/2 A5/2 F5/2 C5/4 A4/4 | D5/2 F5/2 A#5/2 F5/2 D5/8 | E5/2 G5/2 C6/2 G5/2 E5/4 G5/4 | F5/8 ./8 | D5/4 ./2 D5/2 F5/4 A5/4 | G5/4 ./2 G5/2 A#5/4 D6/4 | C6/2 A#5/2 G5/2 E5/2 C5/4 E5/4 | A5/4 F5/4 C5/8 | A#5/2 A5/2 G5/2 F5/2 D5/4 F5/4 | A5/2 G5/2 F5/2 E5/2 C5/4 F5/4 | E5/2 F5/2 G5/2 A5/2 A#5/4 C6/4 | F5/4 C5/4 F5/8'),
    p2: arp(cGo, 16, '..1...2...1...2.', 4), tr: arp(cGo, 16, '0---2---0---2---', 2), no: drums('k..hs..hk..hs.hh', 16),
  };
  // Stanza a penna: ragtime di corsa.
  const cR = 'C A7 D7 G7 C A7 D7 G7';
  S.penna = {
    t: 4, d1: .25, d2: .125,
    p1: line('E5/2 C5/2 E5/2 G5/4 E5/2 C5/4 | C#5/2 E5/2 G5/2 A5/4 G5/2 E5/4 | F#5/2 A5/2 D6/2 C6/4 A5/2 F#5/4 | G5/2 B5/2 D6/2 F5/4 D5/2 B4/4 | E5/2 G5/2 C6/2 E6/4 C6/2 G5/4 | A5/2 G5/2 E5/2 C#5/4 E5/2 G5/4 | F#5/2 D5/2 F#5/2 A5/4 C6/2 A5/4 | G5/4 B5/4 G5/8'),
    p2: arp(cR, 16, '..1...2...1...2.', 4), tr: arp(cR, 16, '0---2---0---2---', 2), no: drums('h.h.s.h.h.h.s.hh', 8),
  };
  // Duello col plettro d'oro: metallo a otto bit.
  const cX = 'E5 E5 F5 E5 G5 F#5 B5 E5';
  S.duello = {
    t: 4, d1: .5, d2: .5, noPunk: 1,
    p1: line('E4/2 E4/1 E4/1 E4/2 G4/2 E4/2 A4/2 E4/2 A#4/2 | E4/2 E4/1 E4/1 E4/2 B4/2 A4/2 G4/2 F4/4 | F4/2 F4/1 F4/1 F4/2 A4/2 F4/2 C5/2 B4/4 | E5/4 D5/2 B4/2 G4/4 E4/4 | G4/2 B4/2 D5/2 G5/4 F#5/2 D5/4 | F#4/2 A#4/2 C#5/2 F#5/4 E5/2 C#5/4 | B4/2 D#5/2 F#5/2 B5/4 A5/2 F#5/4 | E5/8 ./8'),
    p2: arp(cX, 16, '1-1-1-1-1-1-1-1-', 3), tr: arp(cX, 16, '0-000-000-000-00', 2), no: drums('k.hhs.hkk.hhs.hh', 8),
  };
  const cO = 'C G Am F C G C C';
  S.coro = {
    t: 8, d1: .5, d2: .5, soft: 1,
    p1: line('E5/8 G5/8 | D5/8 B4/8 | C5/8 E5/8 | A5/8 F5/8 | G5/4 E5/4 C5/8 | D5/8 G5/4 F5/4 | E5/16 | C5/12 ./4'),
    p2: arp(cO, 16, '0-------1-------', 4), tr: arp(cO, 16, '0---------------', 3), no: [{ n: null, len: 16 }],
  };
  // Tarantella dell'ombra: il disco segreto.
  const cTa = 'Am Am E Am Dm Am E Am';
  S.tarantella = {
    t: 5, d1: .25, d2: .125,
    p1: line('A4/2 C5/2 E5/2 A5/2 E5/2 C5/2 | A5/2 G#5/2 A5/2 B5/2 A5/2 E5/2 | G#5/2 E5/2 B4/2 E5/2 G#5/2 B5/2 | A5/6 E5/6 | F5/2 D5/2 F5/2 A5/2 F5/2 D5/2 | E5/2 C5/2 E5/2 A5/2 E5/2 C5/2 | B4/2 E5/2 G#5/2 D6/2 B5/2 G#5/2 | A5/10 ./2'),
    p2: arp(cTa, 12, '..1..2..1..2', 4), tr: arp(cTa, 12, '0--...2--...', 2), no: drums('k.hs.hk.hs.h', 8),
  };
  const once = o => Object.assign(o, { once: 1 });
  // Avarizia: swing da cassaforte. Dite: marcia pesante. Malebolge: tarantella storta. Cocito: carillon gelato.
  const cAv = 'Dm Dm Gm Gm A A Dm Dm F F Gm Gm Bb A Dm Dm';
  S.avarizia = { t: 6, d1: .25, d2: .125,
    p1: line('D4/2 F4/2 A4/2 D5/4 C5/2 A4/4 | F4/2 A4/2 D5/2 F5/4 E5/2 D5/4 | G4/2 A#4/2 D5/2 G5/4 F5/2 D5/4 | A#4/4 ./2 A4/2 G4/8 | E4/2 G4/2 A4/2 C#5/4 E5/2 C#5/4 | A4/4 ./2 G4/2 E4/8 | D4/2 F4/2 A4/2 D5/4 F5/2 A5/4 | D5/8 ./8 | C5/2 A4/2 C5/2 F5/4 E5/2 C5/4 | A4/4 ./2 C5/2 F5/8 | D5/2 A#4/2 D5/2 G5/4 F5/2 D5/4 | A#4/4 ./2 D5/2 G5/8 | F5/4 D5/4 A#4/4 F5/4 | E5/4 C#5/4 A4/4 G4/4 | F4/2 A4/2 D5/2 F5/4 E5/2 C#5/4 | D5/10 ./6'),
    p2: arp(cAv, 16, '..1..1....1..12.', 3), tr: arp(cAv, 16, '0---2-0---3-2-1-', 2), no: drums('k..hs.hhk..hs.h.', 16) };
  const cDi = 'Em F Em D# Em F G F# Em C B7 Em Am F B7 Em'.replace('D#', 'Em');
  S.dite = { t: 6, d1: .5, d2: .5,
    p1: line('E4/2 E4/1 E4/1 G4/2 E4/2 A#4/4 A4/4 | F4/2 F4/1 F4/1 A4/2 F4/2 C5/4 A4/4 | E4/2 E4/1 E4/1 G4/2 E4/2 B4/4 D5/4 | E5/6 D5/2 B4/8 | E4/2 E4/1 E4/1 G4/2 E4/2 A#4/4 A4/4 | F4/2 A4/2 C5/2 F5/2 E5/4 C5/4 | D5/4 B4/4 G4/4 D5/4 | C#5/4 A#4/4 F#4/8 | E5/4 G5/2 E5/2 B4/4 E5/4 | C5/4 E5/2 C5/2 G4/4 C5/4 | B4/4 D#5/4 F#5/4 A5/4 | G5/6 F#5/2 E5/8 | A4/4 C5/2 E5/2 A5/4 E5/4 | F5/4 C5/2 A4/2 F5/4 E5/4 | D#5/4 B4/4 F#4/4 A4/4 | E4/12 ./4'),
    p2: arp(cDi, 16, '0-0-0-0-0-0-0-0-', 3), tr: arp(cDi, 16, '0-0000-00-0000-0', 2), no: drums('k.k.s.h.kkh.s.hh', 16) };
  const cMa = 'Am Am E E Am Dm E Am C G Dm Am F Dm E Am';
  S.malebolge = { t: 5, d1: .25, d2: .125,
    p1: line('A4/2 C5/2 E5/2 A5/2 E5/2 C5/2 | A4/2 C5/2 E5/2 F5/2 E5/2 D5/2 | E5/2 B4/2 G#4/2 B4/2 D5/2 F5/2 | E5/6 ./2 E5/2 D5/2 | C5/2 E5/2 A5/2 C6/2 B5/2 A5/2 | F5/2 A5/2 F5/2 D5/2 F5/2 A5/2 | G#5/2 B5/2 G#5/2 E5/2 D5/2 B4/2 | A4/8 ./4 | G5/2 E5/2 C5/2 G5/2 A5/2 G5/2 | D5/2 B4/2 G4/2 D5/2 F5/2 D5/2 | F5/2 D5/2 A4/2 F5/2 G5/2 F5/2 | E5/2 C5/2 A4/2 E5/2 C5/2 A4/2 | A5/2 F5/2 C5/2 A5/2 G5/2 F5/2 | F5/2 E5/2 D5/2 C5/2 B4/2 A4/2 | G#4/2 B4/2 E5/2 G#5/2 B5/2 E5/2 | A5/8 ./4'),
    p2: arp(cMa, 12, '..1.1...1.1.', 4), tr: arp(cMa, 12, '0---2-0---2-', 2), no: drums('k.hs.hk.hs.h', 16) };
  const cCo = 'Bm G Em F# Bm D Em F# G D Em Bm G Em F# Bm';
  S.cocito = { t: 8, d1: .125, d2: .125, soft: 1,
    p1: line('F#5/4 ./2 D5/2 B4/4 ./4 | G5/4 ./2 D5/2 B4/8 | E5/4 ./2 G5/2 B5/4 ./4 | A#5/6 F#5/2 C#5/8 | D5/4 ./2 F#5/2 B5/4 ./4 | A5/6 F#5/2 D5/8 | G5/4 E5/2 B4/2 E5/4 G5/4 | F#5/12 ./4 | B5/4 ./2 G5/2 D5/4 G5/4 | A5/4 ./2 F#5/2 D5/8 | G5/4 F#5/2 E5/2 B4/8 | D5/6 C#5/2 B4/8 | D5/4 G5/4 B5/4 D6/4 | B5/6 G5/2 E5/8 | C#5/4 F#5/4 A#5/4 C#6/4 | B5/12 ./4'),
    p2: arp(cCo, 16, '0.2.4.2.0.2.4.2.', 5), tr: arp(cCo, 16, '0-------2-------', 2), no: drums('h.......h...h...', 16) };
  // Lucifero: coro stonato e chitarra.
  const cFi = 'Dm Dm Bb Bb Gm Gm A A Dm F C Gm Bb Gm A Dm';
  S.finale = { t: 5, d1: .5, d2: .25,
    p1: line('D4/2 D4/2 D5/2 D4/2 C5/2 D4/2 A4/4 | D4/2 D4/2 F4/2 G4/2 G#4/4 A4/4 | A#4/2 A#4/2 D5/2 F5/2 E5/2 D5/2 C5/4 | A#4/8 ./8 | G4/2 G4/2 A#4/2 D5/2 G5/2 D5/2 A#4/4 | G5/2 F5/2 D#5/2 D5/2 C5/4 A#4/4 | A4/2 C#5/2 E5/2 G5/2 A5/4 E5/4 | C#5/8 A4/8 | D5/4 F5/2 A5/2 D6/4 A5/4 | C6/4 A5/2 F5/2 C5/4 F5/4 | E5/4 G5/2 C6/2 G5/4 E5/4 | D5/4 G5/2 A#5/2 A5/4 G5/4 | F5/2 D5/2 A#4/2 D5/2 F5/4 A#5/4 | A5/2 G5/2 D5/2 A#4/2 G4/4 A#4/4 | A4/2 A4/2 C#5/2 E5/2 A5/4 G5/4 | D5/4 A4/4 D4/8'),
    p2: arp(cFi, 16, '1-1-1-1-1-1-1-1-', 3), tr: arp(cFi, 16, '0-0-0-0-0-0-0-0-', 2), no: drums('k.hks.hkk.hks.ss', 16) };
  // Teatro: opera buffa. Treno: boogie delle rotaie. Bimbo: xilofono a due dita. Battito: funk. Natale: pastorale originale.
  const cTe = 'F C7 F Bb F C7 F F Dm Gm C7 F Bb F C7 F';
  S.teatro = { t: 6, d1: .25, d2: .25,
    p1: line('F5/2 F5/2 E5/2 F5/2 A5/4 F5/4 | G5/2 G5/2 F#5/2 G5/2 A#5/4 G5/4 | A5/2 F5/2 C5/2 F5/2 A5/2 C6/2 A5/4 | A#5/4 F5/4 D5/8 | C5/1 D5/1 C5/1 A#4/1 A4/4 F5/4 A5/4 | G5/2 E5/2 C5/2 E5/2 G5/4 A#5/4 | A5/2 G5/2 F5/2 E5/2 F5/8 | F5/4 ./4 F5/2 ./2 F5/2 ./2 | D5/2 F5/2 A5/4 D5/2 F5/2 A5/4 | D5/2 G5/2 A#5/4 A5/2 G5/2 F5/4 | E5/2 G5/2 C6/4 A#5/2 G5/2 E5/4 | F5/2 A5/2 C6/2 A5/2 F5/8 | D5/2 F5/2 A#5/4 F5/2 D5/2 A#4/4 | C5/2 F5/2 A5/4 F5/2 C5/2 A4/4 | G4/2 C5/2 E5/2 G5/2 A#5/4 E5/4 | F5/4 ./4 F5/4 ./4'),
    p2: arp(cTe, 16, '..1...2...1...2.', 4), tr: arp(cTe, 16, '0---2---0---2---', 2), no: drums('k...s...k...s.ss', 16) };
  const cTr = 'E E E E A A E E B A E B';
  S.treno = { t: 5, d1: .25, d2: .5,
    p1: line('E5/2 G5/2 G#5/2 B5/4 G#5/2 E5/4 | E5/2 G5/2 G#5/2 B5/4 D6/2 B5/4 | E5/2 G5/2 G#5/2 B5/2 C#6/2 B5/2 G#5/4 | E5/8 ./8 | A5/2 C6/2 C#6/2 E6/4 C#6/2 A5/4 | A5/2 G5/2 E5/2 C#5/4 E5/2 A4/4 | E5/2 G5/2 G#5/2 B5/4 G#5/2 E5/4 | B4/2 D5/2 E5/12 | F#5/2 A5/2 B5/2 D#6/4 B5/2 F#5/4 | E5/2 G5/2 A5/2 C#6/4 A5/2 E5/4 | E5/2 G5/2 G#5/2 B5/2 D6/2 B5/2 G#5/4 | E5/4 D#5/4 F#5/4 B4/4'),
    p2: arp(cTr, 16, '1-1-1-1-1-1-1-1-', 3), tr: arp(cTr, 16, '0-1-2-1-0-1-2-1-', 2), no: drums('k.hhs.hhk.hhs.hh', 12) };
  const cBi = 'C G C F C G F C'.replace('F C', 'F C');
  S.bimbo = { t: 7, d1: .5, d2: .125, soft: 1,
    p1: line('C5/2 E5/2 G5/4 C5/2 E5/2 G5/4 | B4/2 D5/2 G5/4 F5/2 D5/2 B4/4 | C5/2 C5/2 E5/2 G5/2 A5/4 G5/4 | F5/2 A5/2 C6/4 A5/8 | G5/2 E5/2 C5/4 G5/2 E5/2 C5/4 | D5/2 G5/2 B5/4 A5/2 G5/2 F5/4 | A5/2 F5/2 C5/2 F5/2 A5/4 G5/4 | E5/4 G5/4 C6/4 ./4'),
    p2: arp(cBi, 16, '0...1...2...1...', 4), tr: arp(cBi, 16, '0-------2-------', 3), no: drums('h...h...h...h.h.', 8) };
  const cBt = 'Em Em Am Am Em Em C D';
  S.battito = { t: 7, d1: .25, d2: .125,
    p1: line('./4 E5/2 ./2 G5/2 E5/2 ./4 | ./4 B4/2 D5/2 E5/4 ./4 | ./4 A5/2 ./2 C6/2 A5/2 ./4 | ./4 E5/2 G5/2 A5/4 ./4 | ./4 E5/2 ./2 G5/2 B5/2 ./4 | ./4 D6/2 B5/2 G5/4 E5/4 | ./4 G5/2 ./2 E5/2 C5/2 ./4 | F#5/4 A5/4 D6/4 A5/4'),
    p2: arp(cBt, 16, '1.1...1.1.1...1.', 4), tr: arp(cBt, 16, '0-..0-..2-..0-1-', 2), no: drums('k.h.s.h.k.k.s.hh', 8) };
  const cNa = 'G D G C G C D G';
  S.natale = { t: 9, d1: .25, d2: .125, soft: 1,
    p1: line('D5/4 G5/2 A5/2 B5/4 | A5/4 F#5/2 D5/2 A5/4 | B5/4 D6/2 B5/2 G5/4 | E5/6 G5/2 C6/4 | B5/4 G5/2 B5/2 D6/4 | C6/4 A5/2 G5/2 E5/4 | F#5/4 A5/4 C6/4 | G5/12'),
    p2: arp(cNa, 12, '0.1.2.1.2.1.', 5), tr: arp(cNa, 12, '0-----2-----', 3), no: drums('h.h.h.h.h.h.', 8) };
  // Le dieci tappe di mezzo: ognuna la sua aria.
  const pat9 = (k, t, c, bar, p1, a, ao, b, bo, d, o = {}) => { S[k] = { t, d1: .25, d2: .125, ...o, p1: line(p1), p2: arp(c, bar, a, ao), tr: arp(c, bar, b, bo), no: drums(d, c.split(' ').length) }; };
  pat9('bagliori', 9, 'Am F C G Dm Am E Am', 16, 'E5/8 A5/8 | C6/6 B5/2 A5/8 | G5/8 E5/8 | D5/12 ./4 | F5/6 E5/2 D5/8 | C5/8 E5/8 | B4/6 C5/2 D5/8 | A4/12 ./4', '0...2...4...2...', 5, '0---------------', 3, 'h...............', { d1: .125, soft: 1 });
  pat9('firenze', 6, 'G C G D Em C D G G Em Am D C G D G', 12, 'D5/2 G5/2 B5/2 D6/4 B5/2 | C6/2 B5/2 A5/2 G5/6 | D5/2 G5/2 B5/2 A5/4 G5/2 | F#5/6 A5/6 | G5/2 F#5/2 E5/2 B5/6 | C6/2 A5/2 E5/2 G5/6 | F#5/2 G5/2 A5/2 C6/4 A5/2 | G5/6 ./6 | B5/4 D6/2 B5/4 G5/2 | G5/4 E5/2 B4/6 | C5/2 E5/2 A5/2 C6/4 A5/2 | A5/4 F#5/2 D5/6 | E5/2 G5/2 C6/2 E6/4 C6/2 | D6/4 B5/2 G5/6 | A5/2 C6/2 B5/2 A5/2 G5/2 F#5/2 | G5/6 ./6', '0.1.2.1.2.1.', 4, '0-----2-----', 3, 'k.h.h.s.h.h.');
  pat9('spiaggia', 7, 'D A Bm G D A G D Em A D Bm Em A D A', 16, 'F#5/3 F#5/3 A5/2 F#5/4 D5/4 | E5/3 E5/3 A5/2 E5/8 | D5/3 F#5/3 B5/2 A5/4 F#5/4 | G5/3 F#5/3 E5/2 D5/8 | A5/3 A5/3 D6/2 A5/4 F#5/4 | C#6/3 A5/3 E5/2 C#5/8 | B5/3 A5/3 G5/2 E5/4 G5/4 | F#5/12 ./4 | G5/3 B5/3 E6/2 B5/4 G5/4 | A5/3 G5/3 E5/2 C#5/8 | D5/3 F#5/3 A5/2 D6/4 A5/4 | B5/3 A5/3 F#5/2 D5/8 | E5/2 G5/2 B5/2 G5/2 E5/4 G5/4 | A5/3 B5/3 C#6/2 A5/8 | D6/3 A5/3 F#5/2 D5/8 | E5/4 C#5/4 A4/8', '..1.2.1...1.2.1.', 4, '0--0--2-0--0--2-', 2, 'k..hs.h.k..hs.hh', { d1: .5 });
  pat9('posta', 5, 'Cm Cm G7 G7 Fm Cm G7 Cm Ab Eb Fm G7 Cm Fm G7 Cm'.replace('Ab', 'Fm').replace('Eb', 'Cm'), 16, 'C5/2 D#5/2 G5/2 D#5/2 C5/2 G4/2 C5/4 | D#5/2 G5/2 C6/2 G5/2 D#5/2 C5/2 D#5/4 | D5/2 F5/2 G5/2 F5/2 D5/2 B4/2 D5/4 | G5/2 ./2 G5/2 ./2 G5/2 F5/2 D5/4 | F5/2 G#5/2 C6/2 G#5/2 F5/2 C5/2 F5/4 | D#5/2 G5/2 C6/2 G5/2 D#5/2 C5/2 G4/4 | B4/2 D5/2 F5/2 G#5/2 G5/2 F5/2 D5/4 | C5/4 ./4 C6/2 ./2 C5/2 ./2 | G#5/4 F5/2 C5/2 G#5/4 G5/4 | G5/4 D#5/2 C5/2 G5/4 F5/4 | F5/2 F5/2 G5/2 G#5/2 C6/4 G#5/4 | G5/2 F5/2 D5/2 B4/2 G4/8 | C5/1 C5/1 D#5/2 G5/2 C6/2 A#5/2 G5/2 D#5/4 | F5/1 F5/1 G#5/2 C6/2 D#6/2 C6/2 G#5/2 F5/4 | G5/2 B5/2 D6/2 B5/2 G5/2 F5/2 D5/2 B4/2 | C5/4 G5/4 C5/8', '1.1.1.1.1.1.1.1.', 4, '0---2---0---2---', 2, 'k.h.s.h.k.h.s.ss');
  pat9('cigno', 8, 'F Dm Bb C7 F Dm Gm C7 Bb F Gm C7 F Bb C7 F', 12, 'A5/6 C6/4 A5/2 | F5/6 A5/6 | D6/6 A#5/4 F5/2 | G5/12 | A5/6 F5/4 C5/2 | D5/6 F5/6 | A#5/6 G5/4 D5/2 | E5/8 G5/4 | D6/4 A#5/4 F5/4 | C6/4 A5/4 F5/4 | A#5/4 G5/4 D5/4 | C5/4 E5/4 G5/4 | A5/6 C6/4 F6/2 | D6/6 A#5/6 | G5/4 A#5/4 E5/4 | F5/8 ./4', '0...1...2...', 5, '0-------2---', 3, 'k...h...h...', { d1: .125, soft: 1 });
  pat9('cucina', 5, 'F Bb F C7 F Bb C7 F Dm Gm C7 F Bb F C7 F', 12, 'C5/2 F5/2 A5/2 C6/2 A5/2 F5/2 | D5/2 F5/2 A#5/2 D6/2 A#5/2 F5/2 | C5/2 F5/2 A5/2 G5/2 F5/2 E5/2 | G5/6 C5/6 | A5/2 A5/2 G5/2 F5/2 G5/2 A5/2 | A#5/2 A#5/2 A5/2 G5/2 A5/2 A#5/2 | C6/2 A#5/2 A5/2 G5/2 F5/2 E5/2 | F5/6 ./6 | D5/2 F5/2 A5/2 D6/4 A5/2 | D5/2 G5/2 A#5/2 D6/4 A#5/2 | C6/2 G5/2 E5/2 C5/4 E5/2 | F5/2 A5/2 C6/2 F6/4 C6/2 | D6/2 C6/2 A#5/2 F5/4 D5/2 | C6/2 A5/2 F5/2 C5/4 F5/2 | E5/2 G5/2 A#5/2 C6/4 E5/2 | F5/6 ./6', '..1.1...1.1.', 4, '0-----2-----', 3, 'k.hsh.k.hshh', { d1: .5 });
  pat9('miniera', 4, 'Em Em Am Em C D B7 Em G D Am Em C Am B7 Em', 16, 'E5/2 B4/1 E5/1 G5/2 E5/2 B5/4 G5/4 | E5/2 B4/1 E5/1 G5/2 A5/2 B5/8 | A5/2 E5/1 A5/1 C6/2 A5/2 E6/4 C6/4 | B5/2 G5/2 E5/2 G5/2 B4/8 | C6/2 G5/1 C6/1 E6/2 C6/2 G5/4 E5/4 | D6/2 A5/1 D6/1 F#6/2 D6/2 A5/4 F#5/4 | D#5/2 F#5/2 A5/2 C6/2 B5/4 F#5/4 | E5/8 ./8 | B5/2 D6/2 G6/2 D6/2 B5/4 G5/4 | A5/2 D6/2 F#6/2 D6/2 A5/4 F#5/4 | C6/2 A5/2 E5/2 A5/2 C6/4 E6/4 | B5/2 G5/2 E5/2 G5/2 B5/8 | E6/2 C6/2 G5/2 E5/2 C5/4 G5/4 | E6/2 C6/2 A5/2 E5/2 C5/4 A5/4 | B5/2 A5/2 F#5/2 D#5/2 B4/2 D#5/2 F#5/2 A5/2 | E5/4 B5/4 E6/8', '1.111.111.111.11', 3, '0-00-00-2-00-00-', 2, 'k.hhs.hhkkhhs.hs');
  pat9('mercato', 6, 'Dm Dm A A Dm Gm A Dm F C Gm A Dm Gm A Dm', 16, 'D5/2 E5/1 F5/1 E5/2 D5/2 A5/4 F5/4 | D5/2 E5/1 F5/1 G5/2 F5/2 E5/4 D5/4 | C#5/2 E5/1 G5/1 F5/2 E5/2 A#5/4 A5/4 | G5/2 F5/2 E5/2 C#5/2 A4/8 | D5/2 F5/2 A5/2 D6/2 C#6/2 A#5/2 A5/4 | A#5/2 A5/1 G5/1 D5/2 G5/2 A#5/4 G5/4 | A5/2 G5/2 F5/2 E5/2 C#5/2 E5/2 A4/4 | D5/8 ./8 | F5/4 A5/2 C6/2 A5/4 F5/4 | E5/4 G5/2 C6/2 G5/4 E5/4 | D5/4 G5/2 A#5/2 G5/4 D5/4 | C#5/2 E5/2 A5/2 G5/2 F5/2 E5/2 C#5/4 | D6/2 C#6/1 D6/1 A5/2 F5/2 D5/4 F5/4 | G5/2 A5/1 A#5/1 D6/2 A#5/2 G5/4 D5/4 | E5/2 F5/1 G5/1 A5/2 G5/2 F5/2 E5/2 C#5/4 | D5/8 ./8', '0..1..2.1..2..1.', 4, '0--0--2-0--0-22-', 2, 'k..hs..hk.khs.hh');
  pat9('lunapark', 5, 'C F G C Am D G G7 C C7 F Fm C G C C', 12, 'G5/2 E5/2 C5/2 G5/2 E5/2 C5/2 | A5/4 F5/2 C6/6 | B5/2 G5/2 D5/2 F5/2 D5/2 B4/2 | C5/6 E5/6 | A5/2 G#5/2 A5/2 C6/4 A5/2 | F#5/2 F5/2 F#5/2 A5/4 F#5/2 | G5/2 A5/2 B5/2 D6/4 B5/2 | G5/6 F5/6 | E5/4 G5/2 C6/4 G5/2 | A#5/4 G5/2 E5/6 | A5/2 G5/2 F5/2 C6/4 A5/2 | G#5/2 G5/2 F5/2 C6/4 G#5/2 | G5/2 C6/2 E6/2 D6/2 C6/2 A5/2 | B5/2 A5/2 G5/2 F5/2 E5/2 D5/2 | C5/4 G5/2 E5/4 G5/2 | C6/6 ./6', '..1.2...1.2.', 4, '0-----2-----', 3, 'k.h.h.s.h.h.', { d1: .5, d2: .25 });
  pat9('pista', 4, 'Bm G D A Bm G Em F# Bm D G A Em G F# Bm', 16, 'B4/2 F#5/2 B5/2 F#5/2 D6/4 B5/4 | G5/2 B5/2 D6/2 B5/2 G5/8 | F#5/2 A5/2 D6/2 A5/2 F#6/4 D6/4 | E6/2 C#6/2 A5/2 C#6/2 E5/8 | B5/2 C#6/2 D6/2 F#6/2 D6/4 B5/4 | B5/2 G5/2 D5/2 G5/2 B5/4 D6/4 | E6/2 D6/2 B5/2 G5/2 E5/4 G5/4 | F#5/2 A#5/2 C#6/2 F#6/2 E6/4 C#6/4 | D6/6 B5/2 F#5/8 | A5/6 F#5/2 D5/8 | B5/2 D6/2 G6/4 D6/4 B5/4 | C#6/2 E6/2 A6/4 E6/4 C#6/4 | B5/2 E5/2 G5/2 B5/2 E6/8 | D6/2 B5/2 G5/2 D5/2 G5/8 | A#5/2 C#6/2 F#6/2 E6/2 D6/2 C#6/2 A#5/2 F#5/2 | B5/8 ./8', '0.1.2.4.2.1.0.1.', 4, '0-0-0-0-2-2-0-0-', 2, 'k.h.k.s.k.h.k.ss');
  pat9('giochi', 5, 'C C F F G G C C Am Am F F Dm G C C', 8, 'C5/1 E5/1 G5/1 C6/1 G5/2 E5/2 | C5/1 E5/1 G5/1 E6/1 C6/4 | F5/1 A5/1 C6/1 F6/1 C6/2 A5/2 | A5/1 G5/1 F5/1 A5/1 C6/4 | G5/1 B5/1 D6/1 G6/1 D6/2 B5/2 | F6/1 D6/1 B5/1 G5/1 F5/4 | E5/1 G5/1 C6/1 E6/1 D6/2 B5/2 | C6/4 ./4 | A5/1 C6/1 E6/1 A6/1 E6/2 C6/2 | A5/1 E5/1 C5/1 E5/1 A5/4 | F5/1 A5/1 C6/1 F6/1 E6/2 D6/2 | C6/1 A5/1 F5/1 A5/1 C6/4 | D5/1 F5/1 A5/1 D6/1 C6/2 A5/2 | B5/1 D6/1 G6/1 F6/1 D6/4 | C6/2 G5/2 E5/2 G5/2 | C6/4 ./4', '0.2.1.2.', 4, '0-0-2-0-', 2, 'k.h.s.hh', { d1: .5, d2: .25 });
  pat9('cinema', 5, 'C C G G C C7 F F# C G C C Am Am D7 D7 G G C G'.replace('F#', 'F').split(' ').slice(0, 16).join(' '), 8, 'E5/1 G5/1 C6/2 G5/1 E5/1 G5/2 | C5/1 E5/1 G5/2 E5/4 | D5/1 F5/1 B5/2 F5/1 D5/1 F5/2 | G5/1 F5/1 D5/2 B4/4 | E5/1 G5/1 C6/2 E6/2 C6/2 | A#5/2 G5/2 E5/4 | F5/1 A5/1 C6/2 A5/1 F5/1 A5/2 | G#5/2 F5/2 D5/4 | G5/2 E5/1 G5/1 C6/2 E6/2 | D6/2 B5/2 G5/2 F5/2 | E5/1 D#5/1 E5/1 G5/1 C6/4 | C6/4 ./4 | E5/1 A5/1 C6/2 A5/1 E5/1 A5/2 | C6/2 B5/2 A5/4 | F#5/1 A5/1 D6/2 A5/1 F#5/1 A5/2 | G5/2 A5/2 B5/2 ./2', '.1.2.1.2', 4, '0---2---', 3, '........', { d1: .5, d2: .25 });
  pat9('epoche', 6, 'Dm C Bb A Dm F Gm A', 16, 'D5/2 A5/2 D6/4 C6/4 A5/4 | G5/2 C6/2 E6/4 D6/4 C6/4 | A#5/2 D6/2 F6/4 D6/4 A#5/4 | A5/4 C#6/4 E6/4 A5/4 | F5/2 A5/2 D6/4 F6/4 D6/4 | C6/2 A5/2 F5/4 A5/4 C6/4 | A#5/2 G5/2 D5/4 G5/4 A#5/4 | A5/8 ./8', '0.2.1.2.0.2.1.2.', 5, '0---0---2---0---', 2, 'h.h.s.h.h.h.s.hh');
  // I passaggi (0.1.23): le copertine dei capitoli, il sipario fra le tappe, l'attesa prima del boss. Prima erano muti.
  pat9('capitolo', 7, 'Dm A Dm Gm Dm Bb A Dm', 16, 'D5/6 E5/2 F5/4 A5/4 | G5/6 F5/2 E5/8 | F5/6 G5/2 A5/4 D6/4 | A#5/8 A5/4 G5/4 | A5/4 F5/4 D5/4 F5/4 | A#5/4 A5/4 G5/4 F5/4 | E5/6 F5/2 E5/4 C#5/4 | D5/8 A4/2 D5/2 D5/4', '0...1...2...1...', 4, '0-------2-------', 3, 'k.......h...s...', { d1: .5, d2: .125 });
  pat9('sipario', 6, 'C G7 C F C G7 C C', 12, 'E5/4 G5/4 C6/4 | B5/4 D6/4 F5/4 | E5/4 G5/4 E5/4 | A5/4 C6/4 F5/4 | G5/4 E5/4 C5/4 | D5/4 F5/4 B4/4 | C5/2 C5/2 E5/4 G5/4 | C5/4 ./8', '....1...2...', 4, '0---........', 3, 'k...h...h...');
  pat9('attesa', 8, 'Dm Dm Bb A', 16, 'D4/2 ./6 D#4/2 ./6 | D4/2 ./6 F4/2 ./6 | D4/2 ./6 A#4/4 A4/4 | G#4/8 A4/8', '0...............', 3, '0-0-........0-0-', 2, 'k.k.........h...', { d1: .125, soft: 1 });
  S.vittoria = once({ t: 5, d1: .25, d2: .25, p1: line('D5/2 D5/2 D5/2 F#5/4 A5/2 F#5/2 A5/2 D5/1 F#5/1 A5/12 ./4'), p2: line('A4/2 A4/2 A4/2 D5/4 F#5/2 D5/2 F#5/2 A4/1 D5/1 F#5/12 ./4'), tr: line('D3/6 D3/4 A2/6 D3/2 D3/12 ./4'), no: drums('k.k.k.s...k.s.kks...........', 1) });
  S.svenuto = once({ t: 7, d1: .125, d2: .125, p1: line('A4/3 G#4/3 G4/3 F#4/3 F4/2 E4/2 D#4/2 D4/10'), p2: line('F4/3 E4/3 D#4/3 D4/3 C#4/2 C4/2 B3/2 A3/10'), tr: line('D3/6 C#3/6 C3/4 A2/10'), no: drums('............s..k........', 1) });
}
export const SONGS = S;
// Un brano scritto in un pacchetto, con la stessa notazione di questi.
export function nuovoBrano(nome, o) { try { S[nome] = { t: o.t, d1: o.d1, d2: o.d2, p1: line(o.p1), p2: line(o.p2), tr: line(o.tr), no: drums(o.no, 1), daPacco: 1 }; return true; } catch (e) { return false; } }
export function togliBrani() { for (const k in S) if (S[k].daPacco) delete S[k]; }

// ---------- riproduzione ----------
// Musica fissa: resta quella anche cambiando scena (serve al filmato di presentazione).
let fissata = false;
export function fissaMusica(n) { fissata = false; if (n) { play(n); fissata = true; } }
export function play(name) {
  if (fissata || songName === name) return;
  songName = name; const s = S[name]; song = null; passo = 0; silence();
  if (!s) return;
  song = { s, st: {} };
  for (const c of ['p1', 'p2', 'tr', 'no']) song.st[c] = { i: -1, left: 0, age: 0, n: null, end: false };
}
// Versione punk: stessa melodia, più svelta, con chitarra ritmica e batteria. Si accende quando guida Beatrice.
const PUNK_NO = { 16: drums('k.h.s.h.kkh.s.hh', 1), 12: drums('k.h.s.k.h.s.', 1) }, giaPunk = new Set(['punk', 'angelica', 'boss', 'sigla', 'fumetto', 'titolo']);
// Cartone anni '30 (0.1.30): la stessa melodia suonata dall'orchestrina del cinema muto: basso che fa «um-pa», banjo in levare, spazzole, ottavi zoppicanti e un grammofono che gracchia.
let rag30 = false, tromba30 = null; const RAG_NO = { 16: drums('k.h.s.h.k.h.s.hh', 1), 12: drums('k.h.s.h.s.h.', 1), 8: drums('k.h.s.hh', 1) };
const inRag = () => rag30 && song && !song.s.once && song.s.p2.ac;
const fuori = () => punk && !inRag() && song && !song.s.once && !song.s.noPunk && !giaPunk.has(songName);
function traccia(s, c) { const a = s.p2.ac; if (inRag() && !inMix()) { if (c === 'no') return RAG_NO[a.bar] || s.no; if (c === 'tr') return s.tr30 || (s.tr30 = arp(a.s, a.bar, '0-......2-......'.slice(0, a.bar === 12 ? 12 : 16), 2)); if (c === 'p2') return s.p230 || (s.p230 = arp(a.s, a.bar, a.bar === 12 ? '....0.1.2.1.' : '....0.1.....1.2.', 4)); return s[c]; } if (inMix()) { if (c === 'no') return DISCO9[a.bar] || s.no; if (c === 'p2') return s.p2m || (s.p2m = arp(a.s, a.bar, '01213121', 5)); if (c === 'tr') return s.trm || (s.trm = arp(a.s, a.bar, '0.3.0.3.', 2)); return s[c]; } if (!fuori() || !a) return s[c]; if (c === 'no') return PUNK_NO[a.bar] || s.no; if (c === 'p2') return s.p2k || (s.p2k = arp(a.s, a.bar, '0-0-1-0-0-0-1-0-', 3)); return s[c]; }
// Il remix (0.1.13): stessa melodia, batteria da discoteca, arpeggio fitto e basso che rimbalza.
let mixS = null; const DISCO9 = { 16: drums('k.h.s.hhk.hks.hh', 1), 12: drums('k.hhs.k.hhs.', 1), 8: drums('k.hhs.hh', 1) };
export function remixa(on) { const v = on ? songName : null; if (v !== mixS) mixS = v; }
const inMix = () => mixS && mixS === songName && song && !song.s.once && song.s.p2.ac;
export const remixOra = () => !!inMix();
export function stile(on) {
  if (on === punk) return; punk = on; riallinea30();
}
// Cambia l'arrangiamento senza perdere il punto della melodia.
function riallinea30() {
  if (!song || song.s.once) return;
  for (const c of ['p1', 'p2', 'tr', 'no']) { const L = traccia(song.s, c), q = song.st[c]; let tot = 0; for (const n of L) tot += n.len; let r = passo % (tot * song.s.t), i = 0; while (r >= L[i].len * song.s.t) { r -= L[i].len * song.s.t; i++; } q.i = i - 1; q.left = 0; if (r > 0) { q.i = i; q.left = L[i].len * song.s.t - r; q.n = null; q.len = q.left; q.age = 0; } }
}
export function grammofono30(on) {
  on = !!on; if (on !== rag30) { rag30 = on; riallinea30(); } if (!ac || !musicBus) return; if (on && !tromba30) {
    const a = ac.createBiquadFilter(), b = ac.createBiquadFilter(), m = ac.createBiquadFilter(), k = ac.createGain(), n = ac.sampleRate * 3, B = ac.createBuffer(1, n, ac.sampleRate), d = B.getChannelData(0), f = ac.createBufferSource(); a.type = 'highpass'; a.frequency.value = 230; b.type = 'lowpass'; b.frequency.value = 3600; m.type = 'peaking'; m.frequency.value = 1500; m.gain.value = 5;
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * .05; for (let i = 0; i < 46; i++) { const p = Math.floor(Math.random() * (n - 90)), v = .2 + Math.random() * .8; for (let j = 0; j < 60; j++) d[p + j] += (Math.random() * 2 - 1) * v * (1 - j / 60); } f.buffer = B; f.loop = true; k.gain.value = .05; f.connect(k); k.connect(a); a.connect(m); m.connect(b); b.connect(master); f.start(); tromba30 = { a, k, f };
  }
  try { musicBus.disconnect(); } catch (e) { } if (on) { musicBus.connect(tromba30.a); tromba30.k.disconnect(); tromba30.k.connect(musicBus); } else { musicBus.connect(master); if (tromba30) tromba30.k.disconnect(); }
}
// Una nota di chitarra intonata con l'accordo che sta suonando: k sale lungo l'accordo.
export function nota(k, lunga) {
  let root = 9, iv = [0, 3, 7]; if (song && song.s.p2.ac) { const a = song.s.p2.ac, c = a.c[Math.floor(passo / song.s.t / a.bar) % a.c.length]; root = c.root; iv = c.iv; }
  const m = 48 + root + iv[k % 3] + 12 * (Math.floor(k / 3) % 2) + (root < 4 ? 12 : 0), n = lunga ? 26 : 11; return suona({ d: .5, p: Array.from({ length: n }, (_, i) => [freq(m + (i < 2 ? -.6 + i * .3 : i > 8 ? .25 * Math.sin(i * .9) : 0)), Math.max(2, 13 - i * (lunga ? .42 : .95))]) });
}
// Una nota precisa (per il duello e il coro).
export function tono(m, n = 14, d = .25) { suona({ d, p: Array.from({ length: n }, (_, i) => [freq(m), Math.max(2, 12 - i * .6)]) }); }
// «passo» corre avanti con la coda: qui si torna al decimo di secondo di anticipo di sempre.
export const tempo = () => song ? { passo: ac ? Math.max(0, passo - Math.max(0, Math.round((nextT - ac.currentTime - .1) * 60))) : passo, t: song.s.t } : { passo: 0, t: 6 };
export function currentSong() { return songName; }
// Le note si mettono in coda un quarto di secondo prima: se il gioco si ferma ad aprire un'immagine, la musica va avanti lo stesso.
// «coda23» è il punto dove finisce la coda: lì tutto tace da solo. Prima l'ultima nota restava tenuta finché non ripartiva un brano (0.1.23).
// Il disco può rallentare (0.1.33): 1 = giusto, 1.2 = stanco.
let giri33 = 1;
export function lento33(k) { giri33 = k > .4 && k < 3 ? k : 1; }
const ANTICIPO23 = .25; let coda23 = 0;
function silence() { if (!ac) return; const T = ac.currentTime; for (const c in ch) { const v = ch[c]; for (const q of [v.gain, v.src.frequency, v.src.playbackRate, v.src.detune]) if (q) q.cancelScheduledValues(T); v.gain.setValueAtTime(0, T); } coda23 = 0; nextT = T + .03; }
function pump() {
  if (!ac || ac.state !== 'running') return;
  const T = ac.currentTime; if (nextT < T + .004) nextT = T + .03; if (!song || nextT >= T + ANTICIPO23) return;
  if (coda23 > T) for (const c in ch) ch[c].gain.cancelScheduledValues(coda23 - .001);
  while (nextT < T + ANTICIPO23) { frame(nextT); nextT += (fuori() ? .0143 : inRag() ? (passo % (4 * song.s.t) < 2 * song.s.t ? 1.2 : .8) / 60 : 1 / 60) * giri33; }
  coda23 = nextT; for (const c in ch) ch[c].gain.setValueAtTime(0, coda23);
}
// Con un cuore solo l'orchestra si spaventa e stona un poco.
let stonato = 0;
// Ogni epoca ha la sua orchestra (0.1.19): quali voci suonano, quanto forte e con che onda. Le note sono sempre le nostre.
const ORCH = { preludio: { p1: .85, p2: 0, tr: .7, no: 0, d: .125 }, vettori: { p2: 0, tr: 0, no: .7, d: .125 }, lettere: { p1: 1.15, p2: 0, tr: 0, no: 0, d: .5 }, quattro: { p2: .8, tr: 0, no: 0, d: .5 }, verde: { p2: .9, tr: .7, no: .5, d: .25 }, matita: { p1: .5, p2: 0, tr: .5, no: 0, d: .125 }, 16: { p2: 1.5, tr: 1.15 }, 32: { p2: 1.7, tr: 1.3 } }; let orch = null;
export function orchestra(k) { orch = !k ? null : typeof k === 'object' ? k : ORCH[k] || null; }
export function stonatura(k) { stonato = k; }
const stona = (v, T) => { if (v.src.detune) v.src.detune.setValueAtTime(stonato && Math.random() < .45 ? Math.round(Math.random() * 90 - 45) : 0, T); };
function frame(T) {
  if (!song) return;
  const { s, st } = song, P = fuori(); passo++;
  for (const c of ['p1', 'p2', 'tr', 'no']) {
    const q = st[c], v = ch[c], L = traccia(s, c);
    if (q.end) continue;
    if (q.left <= 0) {
      q.i++;
      if (q.i >= L.length) {
        if (s.once) { q.end = true; v.gain.setValueAtTime(0, T); continue; }
        q.i = 0;
      }
      q.n = L[q.i].n; q.left = L[q.i].len * s.t; q.len = q.left; q.age = 0;
      if (q.n === null) v.gain.setValueAtTime(0, T);
      else if (c === 'no') v.src.playbackRate.setValueAtTime(q.n === 'k' ? .09 : q.n === 's' ? .42 : 1.5, T);
      else if (c === 'tr') { stona(v, T); v.src.frequency.setValueAtTime(freq(q.n), T); }
      else { v.src.setPeriodicWave(duties[P ? .5 : orch && orch.d ? orch.d : c === 'p1' ? s.d1 : s.d2]); stona(v, T); v.src.frequency.setValueAtTime(freq(q.n), T); }
    }
    if (q.n !== null) {
      // Volume a sedici gradini, aggiornato a ogni scatto.
      let vol;
      if (c === 'no') vol = q.n === 'h' ? 5 - q.age * 2 : q.n === 's' ? 11 - q.age * 1.2 : 13 - q.age * 2.2;
      else if (c === 'tr') vol = q.left <= 2 ? 0 : 15;
      else if (s.soft && !P) vol = 11 - q.age * .22;
      else vol = q.left <= 1 ? 0 : Math.max(4, 13 - q.age * .5);
      if (c === 'p2') vol *= .55;
      if (c === 'p2' && T < duckUntil) vol = 0;
      vol = Math.max(0, Math.round(vol)) / 15; if (orch && orch[c] !== undefined) vol *= orch[c];
      v.gain.setValueAtTime(vol * (c === 'tr' ? .5 : c === 'no' ? .32 : .26), T);
      if (c === 'p1' && q.age > 12 && q.len > 20) v.src.frequency.setValueAtTime(freq(q.n + .18 * Math.sin(q.age * .7)), T);
    }
    q.left--; q.age++;
  }
}

// ---------- effetti ----------
// Ogni effetto è una lista di scatti: [frequenza o velocità del rumore, volume].
function sweep(a, b, n, v0 = 12, v1 = 2) { return Array.from({ length: n }, (_, i) => [a + (b - a) * i / n, v0 + (v1 - v0) * i / n]); }
const seq = (ns, l, v = 11) => ns.split(' ').flatMap(n => Array.from({ length: l }, (_, i) => [freq(midi(n)), Math.max(3, v - i)]));
const FX = {
  // Risate e applausi registrati (0.1.23): tante bocche insieme, con la nastroteca che gracchia.
  risata9: { d: .25, p: Array.from({ length: 96 }, (_, i) => { const k = i % 12, e = i < 10 ? i / 10 : Math.max(0, 1 - (i - 10) / 90); return k < 7 ? [(330 - k * 13 - i * .7) * (i % 24 < 12 ? 1 : 1.19), (8 - k) * e] : [0, 0]; }), n: Array.from({ length: 96 }, (_, i) => { const e = i < 8 ? i / 8 : Math.max(0, 1 - (i - 8) / 90); return [.55 + ((i * 7) % 5) * .07, (((i + 4) % 9 < 5 ? 8 : 3) + (i * 5) % 3) * e]; }) },
  applauso9: { n: Array.from({ length: 110 }, (_, i) => { const e = i < 16 ? i / 16 : Math.max(0, 1 - (i - 16) / 96); return [1.05 + ((i * 11) % 7) * .09, (i * 13 % 4 < 2 ? 10 : 4) * e]; }) },
  gufo9: { d: .5, p: [...sweep(330, 300, 9, 5, 4), [0, 0], [0, 0], [0, 0], ...sweep(300, 262, 22, 5, 1)] }, grillo9: { d: .125, p: Array.from({ length: 36 }, (_, i) => [i % 12 < 7 && i & 1 ? 3100 : 0, i % 12 < 7 && i & 1 ? 2 : 0]) }, fronda9: { n: [...sweep(.9, 1.6, 14, 1, 4), ...sweep(1.5, .8, 20, 4, 1)] }, onda9: { n: [...sweep(.3, .6, 22, 1, 5), ...sweep(.6, .25, 30, 5, 1)] }, corvo9: { d: .125, p: [...sweep(520, 380, 9, 5, 3), [0, 0], [0, 0], [0, 0], [0, 0], ...sweep(500, 340, 12, 5, 2)] }, campana9: { d: .25, p: Array.from({ length: 60 }, (_, i) => [i & 1 ? 392 : 588, Math.max(0, 5 - i * .085)]) },
  pancia9: { d: .5, p: Array.from({ length: 40 }, (_, i) => [70 + 26 * Math.sin(i * .7) + i * .6, 7 - Math.abs(i - 20) * .25]) }, bolla9: { d: .25, p: [...sweep(180, 520, 6, 5, 3), [0, 0], [0, 0], [0, 0], ...sweep(240, 700, 5, 5, 2)] }, moneta9: { d: .125, p: [[1568, 4], [1568, 3], [2093, 4], [2093, 3], [2093, 2], [2093, 1]] }, lava9: { d: .5, p: sweep(90, 48, 26, 6, 2), n: sweep(.12, .06, 26, 6, 1) }, ghiaccio9: { d: .125, p: [[2400, 4], [1900, 3], [0, 0], [2900, 3], [2300, 2], [0, 0], [0, 0], [1700, 3], [1500, 1]] }, goccia9: { d: .125, p: [...sweep(900, 1500, 4, 5, 2), ...Array(14).fill([0, 0]), ...sweep(700, 1200, 4, 3, 1)] }, uccelli9: { d: .125, p: Array.from({ length: 34 }, (_, i) => [i % 11 < 6 ? 1900 + (i % 6) * 190 : 0, i % 11 < 6 ? 3 : 0]) },
  salto: { d: .25, p: sweep(230, 560, 11, 10, 3) }, doppio: { d: .125, p: sweep(400, 980, 12, 10, 3) },
  atterra: { n: sweep(.16, .08, 4, 6, 1) }, verso: { d: .125, p: sweep(900, 480, 7, 9, 2) },
  aureola: { d: .5, p: [...sweep(700, 1100, 5, 8, 6), ...sweep(1100, 700, 5, 6, 2)] },
  colpo: { d: .5, p: sweep(300, 90, 8, 12, 3), n: sweep(.5, .2, 6, 9, 2) },
  botta: { d: .5, p: sweep(170, 60, 14, 13, 3), n: sweep(.3, .06, 14, 12, 2) },
  ahi: { d: .125, p: [...sweep(620, 300, 8, 13, 9), ...sweep(420, 180, 10, 11, 2)] },
  rima: { d: .25, p: seq('B5 E6', 5) }, terzina: { d: .25, p: seq('C5 E5 G5 C6 E6', 4) },
  fiorino: { d: .125, p: seq('G5 C6', 4) }, pagina: { d: .5, p: seq('D5 G5 A5 D6', 6) },
  cura: { d: .5, p: seq('C5 F5 A5 C6', 4) }, spray: { n: sweep(1.4, 1.1, 26, 6, 5) },
  leva: { d: .5, p: seq('E4 A4', 4), n: sweep(.2, .1, 5, 8, 2) }, molla: { d: .5, p: [...seq('C5 E5 G5 B5', 2), ...sweep(1000, 1300, 6, 9, 2)] },
  svanisce: { n: sweep(.6, 1.2, 12, 5, 1) }, voce1: { d: .25, p: [[330, 6], [330, 4]] }, voce2: { d: .5, p: [[523, 6], [523, 4]] },
  voce3: { d: .125, p: [[196, 8], [196, 5]] }, menu: { d: .25, p: seq('A5', 3) }, ok: { d: .25, p: seq('A5 D6', 4) }, no: { d: .5, p: seq('D4 C4', 5) },
  ruggito: { d: .5, p: sweep(120, 60, 34, 13, 4), n: sweep(.14, .05, 34, 13, 4) }, ululato: { d: .5, p: [...sweep(300, 700, 20, 6, 10), ...sweep(700, 420, 26, 10, 2)] },
  splash: { n: sweep(.9, .2, 18, 11, 1) }, remo: { d: .125, p: sweep(500, 140, 9, 9, 2), n: sweep(.8, .3, 9, 8, 2) },
  boom: { n: sweep(.35, .03, 30, 15, 1), d: .5, p: sweep(140, 40, 20, 13, 2) }, luce: { d: .25, p: seq('E5 G#5 B5 E6 G#6', 3) },
  foglio: { d: .12, n: [...sweep(.5, 1.4, 4, 9, 4), ...sweep(1.2, .5, 5, 8, 1)] }, segreto: { d: .125, p: seq('G4 B4 D5 G5 B5', 4, 11) }, sparo: { d: .2, p: sweep(700, 180, 8, 9, 3) }, scatto26: { d: .25, p: sweep(260, 1100, 9, 9, 2), n: sweep(1.7, .5, 13, 10, 2) }, corsa26: { d: .25, p: [...sweep(200, 700, 8, 11, 8), ...sweep(300, 1400, 16, 10, 2)], n: sweep(.6, 1.9, 24, 12, 3) }, frena26: { d: .125, p: sweep(900, 420, 16, 5, 2), n: sweep(.5, .9, 22, 11, 2) }, tonfo26: { d: .5, p: sweep(190, 50, 10, 14, 2), n: sweep(1.5, .3, 12, 15, 3) }, splat26: { d: .25, p: sweep(420, 70, 9, 13, 3), n: [...sweep(1.8, .9, 5, 15, 12), ...sweep(.8, .2, 14, 10, 2)] }, foto26: { d: .125, p: [[2400, 10], [1800, 6], [0, 0], [0, 0], [2600, 9], [1500, 5]], n: sweep(1.8, 1.2, 8, 10, 4) }, passo26: { d: .125, n: sweep(1.3, .7, 3, 4, 2) }, fischio: { d: .5, p: sweep(2400, 500, 24, 7, 1) }, starnuto: { d: .4, p: sweep(300, 90, 8, 9, 5), n: sweep(1.4, .4, 14, 13, 2) }, tappo: { d: .12, p: sweep(300, 1200, 5, 12, 3) }, gloglo: { d: .5, p: [...sweep(220, 420, 5, 11, 2), ...sweep(200, 460, 5, 11, 2), ...sweep(180, 520, 6, 11, 2)] }, risucchio: { d: .5, p: sweep(180, 900, 20, 9, 5), n: sweep(.3, 1.3, 22, 11, 9) },
  classica: { d: .125, p: seq('E4 A4 C5 E5 A5 C6 E6', 4, 12) }, tuono: { d: .5, p: sweep(1400, 40, 26, 15, 3), n: [...sweep(1.6, .5, 8, 15, 14), ...sweep(.4, .04, 46, 14, 1)] },
  eroe: { d: .25, p: seq('A4 A4 D5 F#5 A5 D6 F#6 A6', 6, 14) }, corda: { d: .25, p: sweep(1300, 1700, 6, 9, 2) }, bla: { d: .125, p: [[240, 8], [310, 8], [210, 6]] }, bla2: { d: .5, p: [[150, 10], [120, 10], [170, 7]] }, plin: { d: .5, p: seq('E6 G6', 4, 8) }, tonfo: { d: .5, p: sweep(130, 50, 10, 13, 2), n: sweep(.2, .05, 10, 12, 1) },
  moneta: { d: .5, p: seq('B5 E6 E6 E6', 4, 12) }, colpaccio: { d: .5, p: sweep(260, 70, 12, 14, 2), n: sweep(.7, .1, 14, 14, 1) }, libro: { d: .125, p: seq('C5 E5 G5 E5 C6', 3, 11), n: sweep(1.2, .8, 6, 6, 1) }, vuoto: { n: sweep(.12, .08, 6, 9, 1) },
  cinque: { d: .25, p: seq('E5 B5', 3, 12), n: sweep(1.1, .5, 5, 12, 2) }, plana: { n: sweep(1.5, 1.2, 10, 4, 1) }, faccia: { d: .25, p: [[700, 9], [900, 9], [1200, 6]] }, trofeo: { d: .25, p: seq('G4 C5 E5 G5 C6 G5 C6', 5, 12) }, struscia: { n: sweep(.5, .4, 4, 4, 1) }, scudo: { d: .5, p: [...sweep(300, 900, 14, 6, 11), ...sweep(900, 880, 10, 10, 2)] },
  riff: { d: .5, p: seq('E3 E4 G4 A4 E4 B4', 5, 13) }, campana: { d: .5, p: [...seq('A5', 10, 13), ...seq('E5', 16, 8)] }, trombetta: { d: .25, p: seq('C5 C5 G5 E5 G5', 5, 12) }, timbro: { d: .5, p: sweep(90, 50, 6, 14, 4), n: sweep(.6, .1, 9, 13, 1) },
  schiuma: { n: sweep(1.5, .7, 22, 8, 2) }, miao: { d: .25, p: [...sweep(520, 860, 10, 6, 11), ...sweep(860, 480, 14, 10, 2)] }, scatto2: { d: .125, p: [[900, 5], [600, 3]], n: [[1.5, 9], [.9, 4]] }, scatto: { n: [[1.6, 12], [1.6, 8], [0, 0], [0, 0], [.9, 12], [.7, 6]] }, disco: { d: .25, p: seq('E5 A5 C#6 E6 A6', 4, 12) },
  vento: { n: [...sweep(.25, .7, 24, 2, 9), ...sweep(.7, .3, 26, 9, 1)] }, inchiostro: { n: sweep(.3, .12, 8, 7, 1) }, gomma: { d: .5, p: sweep(160, 620, 12, 12, 3) }, pagina2: { n: [...sweep(1.4, .9, 7, 8, 3), ...sweep(.8, 1.3, 7, 7, 1)] }, sbadiglio: { d: .125, p: [...sweep(180, 320, 18, 5, 10), ...sweep(320, 110, 26, 9, 2)] }, ghianda: { d: .5, p: sweep(260, 120, 6, 13, 3), n: sweep(.5, .1, 8, 12, 1) }, telefono: { d: .125, p: [...seq('A5 C#6 A5 C#6 A5 C#6', 2), ...Array(8).fill([20, 0]), ...seq('A5 C#6 A5 C#6 A5 C#6', 2)] },
};
export const SFX_NAMES = Object.keys(FX);
// ---------- i suoni del cartone (0.1.30): fischietto a coulisse, xilofono, trombetta con la sordina, molle e legnetti ----------
// Ogni voce: [onda, inizio, durata, volume, [frequenze], opzioni]. Le frequenze si percorrono in fila, scivolando (fischietto) o a scatti (x = xilofono).
const xilo30 = (ns, passo = .07, v = .3) => ns.split(' ').map((n, i) => ['x', i * passo, .22, v, [freq(midi(n))]]);
let vuoleBuffi30 = () => false; // chi decide sta in cartone.js: questo file serve anche al 3D
export function mettiBuffi30(f) { vuoleBuffi30 = f; }
const BUFFI30 = {
  salto: [['sine', 0, .2, .3, [380, 1180], { vib: 9 }]], doppio: [['sine', 0, .1, .26, [620, 1250]], ['sine', .1, .14, .28, [820, 1700], { vib: 14 }]], atterra: [['legno', 0, .05, .3, [210]], ['legno', .05, .04, .2, [160]]],
  colpo: [['legno', 0, .07, .5, [820]], ['legno', .03, .09, .4, [430]]], colpaccio: [['legno', 0, .1, .6, [520]], ['triangle', .02, .25, .4, [210, 60]], ['soffio', 0, .12, .25, [1800]]], ahi: [['ottone', 0, .13, .3, [330, 300]], ['ottone', .15, .22, .3, [420, 210]]],
  fiorino: xilo30('G6 C7', .06, .26), moneta: xilo30('E6 G6 C7', .05, .28), moneta9: xilo30('G6 C7', .05, .2), plin: xilo30('E7', .05, .22), rima: xilo30('E6 B6', .07), terzina: xilo30('C6 E6 G6 C7', .06), cura: xilo30('C6 E6 G6 B6 D7 G7', .045, .24), luce: xilo30('E6 G6 B6 E7', .05, .2), pagina: xilo30('D6 G6 A6 D7', .08), disco: xilo30('E6 A6 C7 E7 A7', .05),
  menu: [['legno', 0, .03, .26, [1150]]], ok: xilo30('C6 G6', .07), no: [['ottone', 0, .17, .24, [233, 220]], ['ottone', .2, .3, .24, [185, 160]]],
  molla: [['triangle', 0, .55, .42, [110, 300], { boing: 1 }]], gomma: [['sine', 0, .1, .22, [520, 1350]], ['sine', .1, .13, .22, [1350, 760], { vib: 30 }]], botta: [['triangle', 0, .35, .6, [150, 48]], ['soffio', 0, .16, .3, [900]]], tonfo: [['triangle', 0, .3, .6, [120, 44]]], boom: [['triangle', 0, .5, .7, [130, 36]], ['soffio', 0, .5, .4, [700]], ...xilo30('C4 G3', .1, .2)],
  fionda: [['sine', 0, .75, .26, [1900, 420], { vib: 6 }]], verso: [['sine', 0, .12, .24, [1250, 640]]], scatto2: [['sine', 0, .14, .26, [700, 1900]]], campana: [0, .07, .14, .21, .28].map(t => ['x', t, .2, .2, [2350]]), telefono: [0, .06, .12, .18, .24, .3].map(t => ['x', t, .1, .18, [t * 100 % 12 ? 1760 : 2093]]),
  svanisce: [['sine', 0, .09, .34, [420, 1500]], ['soffio', .06, .08, .2, [2600]]], bolla9: [['sine', 0, .07, .3, [300, 820]], ['sine', .11, .07, .26, [420, 1100]]], voce2: [['ottone', 0, .1, .16, [392, 440]]], voce3: [['ottone', 0, .13, .2, [196, 174]]], voce1: [['ottone', 0, .09, .15, [294, 330]]], faccia: [['ottone', 0, .12, .24, [300, 620]], ['legno', .13, .04, .3, [900]]],
  fisa33: [['ottone', 0, .16, .2, [330, 250]], ['ottone', .17, .14, .2, [262, 392]], ['ottone', .33, .16, .18, [349, 220]], ['ottone', .5, .2, .14, [294, 440]]], fischio33: [['sine', 0, .95, .24, [1750, 300], { vib: 12 }]], oca33: [['ottone', 0, .11, .3, [620, 380]], ['ottone', .13, .12, .26, [560, 330]]], clacson33: [['ottone', 0, .2, .34, [311, 305]], ['ottone', .24, .24, .34, [233, 228]]], abbaio33: [['ottone', 0, .08, .26, [420, 260]], ['ottone', .14, .09, .26, [440, 240]]], bip33: [['sine', 0, .09, .2, [1000]]], rullo33: Array.from({ length: 14 }, (_, i) => ['legno', i * .045, .03, .2, [900 + (i & 1) * 260]]),
  trombetta: [['ottone', 0, .1, .25, [523]], ['ottone', .11, .1, .25, [523]], ['ottone', .22, .28, .28, [784, 780]]], struscia: [['soffio', 0, .07, .16, [1500]]], sbadiglio: [['ottone', 0, .7, .2, [200, 420]], ['ottone', .68, .5, .16, [420, 130]]],
};
function buffo30(L) {
  if (!ac || ac.state !== 'running') return; const T0 = ac.currentTime + .004;
  for (const [o, da, d, v, F, O = {}] of L) {
    const T = T0 + da, G = ac.createGain(); G.connect(fxBus); G.gain.setValueAtTime(.0001, T); G.gain.linearRampToValueAtTime(v, T + (o === 'ottone' ? .025 : .006)); G.gain.exponentialRampToValueAtTime(.0008, T + d);
    if (o === 'soffio') { const n = Math.floor(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), q = b.getChannelData(0); for (let i = 0; i < n; i++) q[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(), f = ac.createBiquadFilter(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = F[0]; f.Q.value = .8; s.connect(f); f.connect(G); s.start(T); continue; }
    const voci = o === 'x' ? [['sine', 1, 1], ['sine', 3.93, .28], ['triangle', 1, .22]] : o === 'legno' ? [['sine', 1, 1], ['square', 2.41, .18]] : o === 'ottone' ? [['sawtooth', 1, .5]] : [[o, 1, 1]];
    for (const [w, m, a] of voci) {
      const s = ac.createOscillator(), h = ac.createGain(); s.type = w; h.gain.value = a; s.frequency.setValueAtTime(F[0] * m, T); F.slice(1).forEach((f, i) => s.frequency.exponentialRampToValueAtTime(f * m, T + d * (i + 1) / (F.length - 1)));
      if (O.vib || O.boing) { const l = ac.createOscillator(), k = ac.createGain(); l.frequency.setValueAtTime(O.boing ? 17 : 26, T); k.gain.setValueAtTime(O.boing ? 75 : O.vib, T); if (O.boing) k.gain.linearRampToValueAtTime(4, T + d); l.connect(k); k.connect(s.frequency); l.start(T); l.stop(T + d); }
      if (o === 'ottone') { const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 2.2; f.frequency.setValueAtTime(420, T); f.frequency.linearRampToValueAtTime(1500, T + d * .45); f.frequency.linearRampToValueAtTime(500, T + d); s.connect(f); f.connect(h); } else s.connect(h);
      h.connect(G); s.start(T); s.stop(T + d + .02);
    }
  }
}
// Un suono rotto non deve mai fermare il gioco: era così che si bloccava il Gran Premio (0.1.25).
// Il rumorista (mosse33.js) può scambiare un suono con un altro. I suoni nati col cartone, nelle altre grafiche, non ci sono.
let sbaglio33 = null;
export function mettiSbaglio33(f) { sbaglio33 = f; }
const PENTA33 = ['C6', 'D6', 'E6', 'G6', 'A6', 'C7', 'A6', 'G6', 'E6', 'D6'];
export const xilo33 = k => { try { buffo30([['x', 0, .16, .1, [freq(midi(PENTA33[k % 10]))]]]); } catch (e) { } };
export function sfx(name) { try { if (sbaglio33) name = sbaglio33(name); if (CAMP[name] && campione(name)) return; if (BUFFI30[name] && vuoleBuffi30()) { buffo30(BUFFI30[name]); return; } if (!FX[name] && BUFFI30[name]) { buffo30(BUFFI30[name]); return; } suona(FX[name]); } catch (e) { console.error('suono ' + name + ': ' + e.message); } }
// ---------- voci registrate: otto kilohertz, sedici livelli, come una scheda sonora di una volta ----------
const CAMP = {}, dove = {};
const apri4 = b => { const s = atob(b), o = new Float32Array(s.length * 2); for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); o[i * 2] = ((c >> 4) - 7.5) / 7.5; o[i * 2 + 1] = ((c & 15) - 7.5) / 7.5; } return o; };
export function montaSuoni(S) { for (const k in CAMP) delete CAMP[k]; for (const k in S) try { CAMP[k] = { b64: S[k], d: null }; } catch (e) { /* voce rovinata: resta quella di serie */ } }
function tampone(q) { if (!q.d) { const f = apri4(q.b64); q.d = ac.createBuffer(1, f.length, 8000); q.d.getChannelData(0).set(f); } return q.d; }
function campione(name, intero) {
  if (!ac || ac.state !== 'running') return false; const d = tampone(CAMP[name]), s = ac.createBufferSource(), v = ac.createGain(); s.buffer = d; v.gain.value = .75; s.connect(v); v.connect(fxBus);
  // Chi parla usa la voce a pezzetti, uno dopo l'altro: viene fuori il borbottio dei vecchi giochi.
  if (/^voce/.test(name) && !intero) { const L = d.duration, da = (dove[name] || 0) % Math.max(.1, L); s.playbackRate.value = .94 + Math.random() * .14; s.start(0, da, .1); dove[name] = da + .1; } else s.start(); return true;
}
export function provaSuono(k, b) { if (!ac) initAudio(); if (!ac) return; const prima = CAMP[k]; CAMP[k] = { b64: b, d: null }; const via = () => { campione(k, 1); if (prima) CAMP[k] = prima; }; if (ac.state === 'running') via(); else ac.resume().then(via).catch(() => { }); }
// Da un audio qualsiasi a quattro bit: mono, silenzi tolti, volume al massimo.
function riduci4(buf) {
  const c = buf.getChannelData(0), c2 = buf.numberOfChannels > 1 ? buf.getChannelData(1) : c, r = buf.sampleRate / 8000, n = Math.floor(c.length / r), o = new Float32Array(n); for (let i = 0; i < n; i++) { let s = 0, m = 0; for (let j = Math.floor(i * r); j < Math.min(c.length, Math.floor((i + 1) * r) || 1); j++) { s += (c[j] + c2[j]) / 2; m++; } o[i] = m ? s / m : 0; }
  let mx = 0; for (const v of o) mx = Math.max(mx, Math.abs(v)); if (mx < .015) return null; const so = mx * .12; let a = 0, z = n - 1; while (a < n && Math.abs(o[a]) < so) a++; while (z > a && Math.abs(o[z]) < so) z--; a = Math.max(0, a - 160); z = Math.min(n, z + 400, a + 13600); if (z - a < 400) return null;
  let s = ''; const q = v => Math.max(0, Math.min(15, Math.round(v / mx * 7.5 + 7.5))); for (let i = a; i < z; i += 2) s += String.fromCharCode(q(o[i]) << 4 | q(o[i + 1] || 0)); return btoa(s);
}
export async function daAudio(f) { try { if (!ac) initAudio(); const b = await ac.decodeAudioData(await f.arrayBuffer()), r = riduci4(b); return r ? { b: r } : null; } catch (e) { return { e: 'AUDIO ILLEGGIBILE' }; } }
export async function ascolta(ms) {
  let st = null; try { if (!navigator.mediaDevices || !window.MediaRecorder) throw 0; st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false } }); } catch (e) { return { e: 'IL MICROFONO QUI NON SI APRE. USA UN FILE AUDIO.' }; }
  try { const L = [], m = new MediaRecorder(st); m.ondataavailable = e => e.data.size && L.push(e.data); const fatto = new Promise(r => { m.onstop = r; }); m.start(); await new Promise(r => setTimeout(r, ms)); m.stop(); await fatto; return await daAudio(new Blob(L, { type: m.mimeType })); } catch (e) { return { e: 'REGISTRAZIONE NON RIUSCITA' }; } finally { st.getTracks().forEach(t => t.stop()); }
}
function suona(f) {
  if (!ac || ac.state !== 'running' || !f) return;
  const T = ac.currentTime + .005;
  if (f.p) {
    const v = sfxCh.p; v.gain.cancelScheduledValues(T); v.src.frequency.cancelScheduledValues(T); v.src.setPeriodicWave(duties[f.d] || duties[f.d < .19 ? .125 : f.d < .38 ? .25 : .5]);
    f.p.forEach(([a, b], i) => { v.src.frequency.setValueAtTime(a, T + i / 60); v.gain.setValueAtTime(Math.round(b) / 15 * .3, T + i / 60); });
    v.gain.setValueAtTime(0, T + f.p.length / 60); duckUntil = T + f.p.length / 60;
  }
  if (f.n) {
    const v = sfxCh.n; v.gain.cancelScheduledValues(T); v.src.playbackRate.cancelScheduledValues(T);
    f.n.forEach(([a, b], i) => { v.src.playbackRate.setValueAtTime(a, T + i / 60); v.gain.setValueAtTime(Math.round(b) / 15 * .36, T + i / 60); });
    v.gain.setValueAtTime(0, T + f.n.length / 60);
  }
}
