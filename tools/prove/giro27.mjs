// Giro di foto in una lingua: node tools/prove/giro27.mjs CARTELLA it|en pc|piedi|sdraiato 8|16|32
import { apri } from '../../tests/comune.mjs'; import fs from 'fs';
const [, , dir = '/tmp/giro', lg = 'en', vp = 'pc', gr = '16'] = process.argv; fs.mkdirSync(dir, { recursive: true });
const V = { pc: [{ width: 1280, height: 720 }, {}], piedi: [{ width: 390, height: 844 }, { hasTouch: true, isMobile: true }], sdraiato: [{ width: 844, height: 390 }, { hasTouch: true, isMobile: true }] }[vp];
const { b, pg, err } = await apri(V[0], V[1], `try{const s=JSON.parse(localStorage.dcw1||'{}');s.linguaM=s.linguaG='${lg}';localStorage.dcw1=JSON.stringify(s)}catch(e){}`);
await pg.evaluate(async g => { if (g === 32) await DCW.accendiSuper(); DCW.mettiGrafica(g); DCW.fit(); DCW.save.level = 9; DCW.save.florins = 90; window.VAI = s => { DCW.app.out = 0; DCW.app.next = null; DCW.app.scene = s; }; }, +gr);
let n = 0; const S = async (nome, f, t = 800) => { await pg.evaluate(f); await pg.waitForTimeout(t); await pg.screenshot({ path: `${dir}/${String(n++).padStart(2, '0')}_${nome}.png` }); };
await S('titolo', () => VAI(new DCW.Title()), 1500); await S('opzioni', () => VAI(new DCW.Options())); await S('lingua', () => VAI(new DCW.SceltaLingua27(() => new DCW.Title()))); await S('mappa', () => VAI(new DCW.MapScene()));
await S('carta', () => VAI(new DCW.CartaTappa(1, 1, () => new DCW.Title())), 1600); await S('tappa', () => VAI(new DCW.Play(1, { tappa: 1 })), 2600); await S('pausa', () => { DCW.press('start'); setTimeout(() => DCW.release('start'), 90); });
await S('boss', () => VAI(new DCW.Play(2, { arena: true })), 2600); await S('guida', () => VAI(new DCW.Manuale(() => new DCW.Title()))); await S('negozio', () => VAI(new DCW.Negozio(() => new DCW.Title())));
await S('giochi', () => VAI(new DCW.SalaGiochi(() => new DCW.Title()))); await S('giornale', () => VAI(new DCW.Giornale({ id: 'selva', nome: 'X', who: 'dante', punti: 1200, colpi: 14, nemici: 9, cadute: 1, poteri: 2, svenuti: 3, i: 1, cr: { nido: 1, presa: 1 } }, () => new DCW.Title())), 2500);
console.log(err); await b.close();
