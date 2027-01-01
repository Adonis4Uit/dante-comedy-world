// Il titolo: i tre in cima al mondo, le stelle, e la camera che ci gira intorno.
import { M, PI, TAU, sin, cos, caso, semina, rnd, hyp } from './base.js';
import { D, sbuffo } from './resa.js';
import { LIVELLI } from './gioco.js';
import { posaFigura, beatrice, chitarra } from './figure.js';

LIVELLI.titolo = { prima9: 1, nome: 'TITOLO', cielo: ['stelle'], musica: 'titolo', due: false, pagine: 0, terra: { su: 'muschio', giu: 'roccia', colSu: '#d0e0c0', colGiu: '#a8a0c0' }, muro: {}, ombraR: 14,
  luce: () => ({ sole: { d: [-.45, .6, .66], c: [1.2, 1.02, 1.15] }, su: [.3, .32, .6], giu: [.16, .12, .18], bordo: [.42, .3, .6], neb: { c: [.05, .04, .13], da: 22, den: .02, y: -2.5, dy: .3 }, cielo: { k: 'stelle', su: [.01, .008, .05], giu: [.05, .04, .13], volte: 4 }, bagliore: .8, espo: 1.14, sat: 1.18, terra: .2 }),
  costruisci(L, G) {
    semina(77); const z = L.zolla(0, 0, 0, 5.4, 4.6, 5, { tondo: 2.6 }); L.fondo = -40; L.parte = [-.55, 0, .3, 0]; L.via = [[0, 0, -5], [0, 0, 5]]; L.semina('erba', z, 90, { lontano: .9, giu: .02 }); L.semina('fungo', z, 9, { lontano: 1.6, s0: .7, s1: 1.4 }); L.pianta('alberaccio', -3.2, 0, -2.6, 1.1, 1); L.pianta('albero', 3.6, 0, -2.2, .9, 2); L.pianta('lapide', 2.6, 0, .9, .9, -.5); L.pianta('lampione', -2.6, 0, 1.2, .95, .6); L.luce(-2.2, 2, 1.4, 6, [2, 1.2, .5], { trema: 1 }); L.pianta('teschio', 1.6, 0, 2.2, .7, -.3);
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .3, r = caso(17, 34), q = L.zolla(sin(a) * r, caso(-7, 3), cos(a) * r, caso(1.6, 3.6), caso(1.6, 3.4), caso(3, 6), { tondo: 2.6 }); L.semina('erba', q, 16, { giu: .02 }); if (i % 2) L.pianta(i % 3 ? 'alberaccio' : 'albero', q.x, q.y, q.z, caso(.7, 1)); }
    L.bea = { a: { t: 3, fase: .4 } };
    L.metti({ passo(dt) { const e = G.eroi[0], c = e.compagno; e.bloccato = true; if (c) { c.x = -1.75; c.z = .15; c.y = 0; c.ry = .12; c.v = 0; } if (rnd() < .25) sbuffo(rnd(-9, 9), rnd(-1, 6), rnd(-9, 9), { c: '#c0d8ff', s: .07, s2: .02, d: 2.2, vy: .2 }); }, disegna() { const a = L.bea.a; a.t += G.dtv; a.dt = G.dtv; a.suona = 1; a.v = 0; const F = beatrice(), r = posaFigura(F, 'bea', M.trs(.75, 0, .75, 0, .15), a); a.gia = 0; D(F.chitarra || chitarra(), r.chitarra || M.per(r.corpo, M.trs(-.02, .13, .25, .12, 0, -1.05 + sin(a.t * 12) * .03))); if (rnd() < .03) sbuffo(.75, 1.4, 1, { k: 1, c: '#ff80d0', vx: rnd(-1, 1), vy: 1.4, s: .14, vr: 4, d: 1.2 }); } });
  },
  camera9(cam, t, w, h) { const a = sin(t * .13) * .55, l = w / h > 1.2; const r = l ? 6.4 : 8.4; cam.a = l ? [-cos(a) * 1.9, 1.35, sin(a) * 1.9] : [0, 2.5, 0]; cam.o = [cam.a[0] + sin(a) * r, 1.75 + sin(t * .21) * .25, cam.a[2] + cos(a) * r]; cam.fov = .85; cam.fuoco = [0, 0, 0]; cam.nebD = 0; },
};
