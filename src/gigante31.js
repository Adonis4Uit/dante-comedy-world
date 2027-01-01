// Il gigante (0.1.31): disegni fini e armi in proporzione. Quando l'eroe è gigante anche quello che lancia è gigante: più grosso, parte dalla mano giusta e prende più spazio.
import { g, save, SUP, superG, cartone, apparecchia } from './core.js';
import { gigante } from './portali.js';
import { hd31 } from './nitido31.js';
// I colpi che seguono l'eroe o nascono già enormi restano com'erano.
const NO31 = /^(riff|speciale)$/;
export function colpiGiganti31(gm) {
  const G = gigante(gm), p = gm.p; if (G < 1.2 || save.noarmi31) return;
  for (const s of gm.wd.shots) { if (s.from !== 'p' || s.gig31 || s.grande || NO31.test(s.kind || '')) continue; s.gig31 = G; if ((s.t | 0) > 1) { s.gig31 = 1; continue; } const fx = p.cx, fy = p.feet; s.x = fx + (s.x - fx) * G; s.y = fy + (s.y - fy) * G; s.w *= G; s.h *= G; s.dmg = Math.ceil((s.dmg || 1) * 1.5); if (s.vx) s.vx *= 1.15; }
}
// Il disegno del colpo cresce dal suo angolo in alto a sinistra: così resta uguale allo spazio che occupa.
export function conMisura31(s, X, Y, f) { const G = s.gig31; if (!G || G === 1) return f(); const w = s.w, h = s.h; s.w /= G; s.h /= G; g.save(); g.translate(X, Y); g.scale(G, G); g.translate(-X, -Y); f(); g.restore(); s.w = w; s.h = h; }
// Apre prima i disegni fini degli eroi, così quando si cresce sono già pronti.
export function prepara31() { if (!superG() || !SUP) return; apparecchia(['otto/dante/fermo0']); const m = SUP.f[cartone() ? 'dante/fermo0' : 'otto/dante/fermo0']; if (m) hd31(m[0]); }
