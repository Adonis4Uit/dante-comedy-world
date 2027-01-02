"""Il catalogo del gioco (presentazione.html, 0.1.31): tutto quello che c'è dentro, nelle quattro grafiche. Un selettore cambia epoca a tutta la pagina: figurine, foto, caratteri, colori.
Prima: node tools/guida/dati.mjs, figurine.mjs, figu30.py, foto_catalogo.mjs. Poi: [DCW_LINGUA=en] DATI=… python3 tools/guida/catalogo.py CARTELLA [FIGURINE] [FOTOCAT]   → presentazione.html (o presentazione-en.html) e cat-*.webp"""
import sys, os, re, json, glob, base64; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base import *
from battute import BESTIE, STRADE
U = sys.argv[1]; FG = sys.argv[2] if len(sys.argv) > 2 else '/tmp/figurine'; FC = sys.argv[3] if len(sys.argv) > 3 else '/tmp/fotocat' + ('_en' if os.environ.get('DCW_LINGUA') == 'en' else ''); os.makedirs(U, exist_ok=True); EN = os.environ.get('DCW_LINGUA') == 'en'; V = re.search(r"VERSIONE = '([0-9.]+)'", open(R + '/src/core.js').read())[1]; L_ = Image.LANCZOS
T = lambda it, en: en if EN else it
def tit(s): s = frase(s); return s[:-1] if s.endswith('.') else s
FJ = json.load(open(FG + '/figurine.json')); usate = []; EP = ('8', '16', '32', '30')
def fi(n, box=(96, 96), due=False, cls=''):  # una figurina: il posto lo riempie la pagina, con il foglio dell'epoca scelta
    if n not in FJ: print('manca la figurina', n); return ''
    usate.append(n); d = n[:-1] + '1' if due and n.endswith('0') and n[:-1] + '1' in FJ else ''
    if d: usate.append(d)
    if cls == 'corre': usate.extend(n[:-1] + str(i) for i in (1, 2, 3) if n[:-1] + str(i) in FJ)
    return f'<i class="sp {cls}" data-n="{n}"{f" data-d={chr(34)}{d}{chr(34)}" if d else ""} data-b="{box[0]},{box[1]}" aria-hidden="true"><b></b></i>'
FO = T('cat-', 'caten-')  # le foto in inglese hanno il loro nome
foto_ = lambda n, alt: f'<img data-f="{FO}{n}" alt="{E(alt)}" width="800" height="450" loading="lazy">'
cerca = lambda k: next((a for a in glob.glob(FC + f'/{k}-16.png')), None)
# ---------- i fogli ----------
def fogli():
    out = {}; N = sorted(set(usate))
    for e in EP:
        z = {'8': 1, '16': 2, '32': 3, '30': 3}[e]; P = []
        for n in N:
            g = FJ[n]['g'].get(e)
            if not g: continue
            im = Image.open(f'{FG}/{e}/{n.replace("/", "-")}.png').convert('RGBA'); w, h = (im.width, im.height) if z < 3 else (max(1, round(g[0] * z)), max(1, round(g[1] * z))); P.append((n, im if z < 3 else im.resize((w, h), L_), g))
        P.sort(key=lambda p: -p[1].height); LA = {1: 512, 2: 1024, 3: 2048}[z]; x = y = h = 0; M = {}
        for n, im, g in P:
            if x + im.width > LA: x = 0; y += h + 1; h = 0
            M[n] = [x, y, im.width, im.height, *g]; x += im.width + 1; h = max(h, im.height)
        F = Image.new('RGBA', (LA, y + h))
        for n, im, g in P: F.paste(im, tuple(M[n][:2]))
        F.save(f'{U}/cat-{e}.webp', lossless=z < 3, quality=90 if z < 3 else 86, method=6, alpha_quality=90); print('foglio', e, F.size, os.path.getsize(f'{U}/cat-{e}.webp') // 1024, 'KB')
        for n, m in M.items(): out.setdefault(n, {'m': FJ[n]['m']})[e] = m
        out['_' + e] = [F.width, F.height, z]
    return out
def foto():
    for f in glob.glob(FC + '/*.png'):
        n = os.path.basename(f)[:-4]; e = n.rsplit('-', 1)[1]; im = Image.open(f).convert('RGB'); im.save(f'{U}/{FO}{n}.webp', **(dict(quality=80, method=6) if e in ('32', '30') else dict(quality=88, method=6)))
def immagini():  # copertine, cabinati
    CJ = json.load(open(R + '/assets/cartone/cartone.json'))
    for k in 'paradiso selva acheronte limbo lussuria gola avarizia dite malebolge cocito'.split():
        cr = lambda i: i.crop((0, 0, i.width, round(i.width * 290 / 640)))
        cr(Image.open(f'{R}/assets/copertine/{k}.png').convert('RGB')).save(f'{U}/cat-c-{k}-8.webp', lossless=True, method=6); cr(Image.open(f'{R}/assets/hd/copertine/{k}.webp').convert('RGB')).save(f'{U}/cat-c-{k}-16.webp', quality=88, method=6)
        h = f'{R}/assets/superhd/b_copertine__{k}.webp'; cr(Image.open(h if os.path.exists(h) else f'{R}/assets/hd/copertine/{k}.webp').convert('RGB')).resize((1120, 508), L_).save(f'{U}/cat-c-{k}-32.webp', quality=82, method=6)
        m = CJ['f']['copertine/' + k]; cr(Image.open(f"{R}/assets/cartone/{CJ['fogli'][m[0]]}.webp").convert('RGB').crop((m[1], m[2], m[1] + m[3], m[2] + m[4]))).resize((1120, 508), L_).save(f'{U}/cat-c-{k}-30.webp', quality=82, method=6)
    for s in D['SKIN']:
        k = s['id'] or 'sala'; f = f'{R}/museo/pc-{k}.webp'
        if not os.path.exists(f): f = f'{R}/museo/pc-base.webp' if os.path.exists(f'{R}/museo/pc-base.webp') else None
        if f: im = Image.open(f).convert('RGB'); im.resize((720, round(im.height * 720 / im.width)), L_).save(f'{U}/cat-pc-{k}.webp', quality=82, method=6)
    Image.open(R + '/assets/scena/logo.png').convert('RGBA').save(f'{U}/cat-logo-8.webp', lossless=True); Image.open(R + '/assets/hd/scena/logo.webp').convert('RGBA').save(f'{U}/cat-logo-16.webp', quality=92)
    i = disegno('titolo/logo'); i = i.crop(i.getbbox()); i.resize((1000, round(i.height * 1000 / i.width)), L_).save(f'{U}/cat-logo-32.webp', quality=88); i = Image.open(R + '/assets/aperture/ap-logo30.webp').convert('RGBA'); i.save(f'{U}/cat-logo-30.webp', quality=90)
# ---------- i testi ----------
EROI = [('dante', 'Dante', T('Poeta. Combatte a parole, passa nei cunicoli bassi e sviene per un nonnulla. Ogni tanto conviene.', 'Poet. Fights with words, squeezes through low tunnels and faints over nothing. Sometimes it pays off.')), ('bea', 'Beatrice', T('Santa in fuga. Doppio salto, aureola che torna indietro, chitarra sempre elettrica.', 'Saint on the run. Double jump, a halo that comes back, a guitar that is always electric.')), ('virgilio', T('Virgilio', 'Virgil'), T('Guida turistica sotto contratto. Fa luce, plana con la toga, vede i ponti invisibili. Non ride.', 'Tour guide, under contract. Brings light, glides in his toga, sees invisible bridges. Never laughs.'))]
CE = [('paradiso', T('Beatrice scappa. San Pietro ha le chiavi, le campane e un fischietto.', 'Beatrice breaks out. Saint Peter has the keys, the bells and a whistle.')), ('selva', T('Dante si è perso. Virgilio arriva con la lanterna e la fattura.', 'Dante is lost. Virgil turns up with a lantern and an invoice.')), ('acheronte', T('Per il traghetto serve un obolo. E il modulo 33/B.', 'The ferry costs one coin. And form 33/B.')), ('limbo', T('Libri giganti in cui si entra davvero, statue che si muovono se non guardi.', 'Giant books you can walk into, statues that move when you look away.')), ('lussuria', T('Il vento cambia idea ogni pochi secondi. Si vola su una nuvola a cuore.', 'The wind changes its mind every few seconds. You fly on a heart-shaped cloud.')), ('gola', T('Budini su cui rimbalzare, cuochi permalosi e pioggia di brodo.', 'Puddings to bounce on, touchy cooks and a rain of broth.')), ('avarizia', T('Chi spinge massi e chi butta i soldi. In mezzo, il fango.', 'Some push boulders, some throw money away. In between, mud.')), ('dite', T('Tombe accese, centauri di guardia e un manifesto: stasera, le Furie.', 'Burning tombs, centaurs on guard and a poster: tonight, the Furies.')), ('malebolge', T('Dieci bolge, un ponte crollato e un labirinto che si perde da solo.', 'Ten ditches, a collapsed bridge and a maze that gets lost by itself.')), ('cocito', T('In fondo gela tutto. Anche i giganti, che vogliono solo una grattatina.', 'Everything freezes at the bottom. Even the giants, who only want a scratch.'))]
SOLO30 = [('cart/luna0', T('La Luna', 'The Moon'), T('Suona la tromba sotto le finestre. Morsicata, torna indietro come un bumerang.', 'Plays the trumpet under your window. Once bitten, she swings back like a boomerang.')), ('cart/gram5', T('Il Grammofono', 'The Gramophone'), T('Lancia dischi che tornano. Poi la tromba scappa, e ha le scaglie.', 'Throws records that come back. Then the horn runs off, and it has scales.')), ('cart/tort5', T('La Torta', 'The Cake'), T('Soffia le candeline accese. Auguri.', 'Blows out lit candles. At you. Happy birthday.')), ('cart/sveg5', T('La Sveglia', 'The Alarm Clock'), T('Tira le lancette, poi esce il cucù. Ha il collo lungo.', 'Throws its hands, then out comes the cuckoo. It has a long neck.'))]
PL = [('treno', 'treno'), ('autogrill', 'autogrill'), ('teatro', 'teatro'), ('biblioteca', 'biblioteca'), ('gatti', 'gatti'), ('pennarello', 'pennarello'), ('quinte', 'quinte'), ('sogno', 'sogno'), ('fogne', 'fogne'), ('stige9', 'stige9'), ('volo9', 'volo9'), ('binari9', 'binari9')]
AP = [('otto', ['porta', 'volo', 'masso', 'gigante']), ('sedici', ['ponte', 'temporale', 'traghetto', 'fuga']), ('super', ['giostra', 'guinzaglio', 'ascensore', 'ghiaccio']), ('cartone', ['', 'barca', 'concerto', 'caduta'])]; APE = {'otto': '8 bit', 'sedici': '16 bit', 'super': '2.5D', 'cartone': 'Rubber hose'}
TRE = [('d4', T('La selva, da dietro', 'The wood, from behind')), ('d8', T('Caronte in sciopero', 'Charon on strike')), ('d9', T('La bufera', 'The storm')), ('d11', T('Lucifero soffre il solletico', 'Lucifer is ticklish')), ('d14', T('Il Gran Premio dei Gironi', 'The Grand Prix of the Circles')), ('d17', T('Casa Alighieri', 'The Alighieri home'))]
sez = lambda i, t, p, c, x='': f'<section id="{i}" {x}><div class="w"><h2>{t}</h2>{f"<p class=int>{p}</p>" if p else ""}{c}</div></section>'
def eroi():
    o = ''
    for k, n, d in EROI:
        arm = ''.join(f'<li>{fi("icone/" + a[2], (34, 34))}<div><h4>{E(tit(a[1]))}</h4><p>{E(frase(a[4]))}</p></div></li>' for a in D['ARMI'][k] if 'icone/' + a[2] in FJ); sp = ''.join(f'<li><div><h4>{E(tit(a["n"]))}</h4><p>{E(frase(a["d"]))}</p></div></li>' for a in D['SPECIALI'][k])
        o += f'<article class="er"><div class="pal"><span class="cam">{fi(k + "/corsa0", (150, 150), cls="corre")}</span></div><h3>{n}</h3><p>{d}</p><details><summary>{T("Le armi", "Weapons")} ({len(D["ARMI"][k])})</summary><ul class="li">{arm}</ul></details><details><summary>{T("Le mosse speciali", "Special moves")} ({len(D["SPECIALI"][k])})</summary><ul class="li">{sp}</ul></details></article>'
    return f'<div class="g3">{o}</div>'
def cerchi():
    o = ''
    for i, (k, d) in enumerate(CE):
        n = tit(D['LEVELS'][i]['name']); tp = [T('Prima tappa', 'First stage')] + [tit(x) for x in D['NOMI_TAPPA'][i]]; o += f'<article class="ce"><div class="cv"><img data-f="cat-c-{k}" alt="{E(n)}" width="1120" height="508" loading="lazy"><span class="nu">{i}</span></div><h3>{E(n)}</h3><p>{d}</p><div class="tr3">' + ''.join(f'<figure>{foto_(f"t{i}{j + 1}", n + ", " + t)}<figcaption>{E(t)}</figcaption></figure>' for j, t in enumerate(tp)) + '</div></article>'
    return o
def boss():
    o = ''.join(f'<details class="bo"><summary>{fi(v[0], (150, 130), True)}<h3>{E(tit(k))}</h3></summary><p>{E(frase(v[1]))}</p></details>' for k, v in D['COME'].items()); o += ''.join(f'<details class="bo solo" data-solo="30"><summary>{fi(k, (150, 130))}<h3>{n}</h3></summary><p>{d}</p></details>' for k, n, d in SOLO30); return f'<div class="gb">{o}</div><p class="nota" data-non="30">{T("In Rubber hose ce ne sono altri quattro, che esistono solo lì.", "In Rubber hose there are four more, and they only exist there.")} <button class="lk" data-vai="30">{T("Fammeli vedere", "Show me")}</button></p>'
def bestie():
    visti = set(); o = ''; n = 0
    for c, s, _ in D['CHI']:
        if s in visti or s not in FJ: continue
        visti.add(s); nome = D['NOMI_NEMICI'].get(c)
        if not nome: continue
        n += 1; no = frase(D['NOTE9'].get(c) or '') or T(*BESTIE.get(c, ('', ''))); cap = tit(nome).lower(); no = re.sub(r'^([^.,:]+)[.:] +(?=\S)', lambda m: '' if m[1].lower() == cap else m[0], no); no = no[:1].upper() + no[1:]; o += f'<li class="be" data-q="{E(nome.lower())}">{fi(s, (84, 84), True)}<h4>{E(tit(nome))}</h4>{f"<p>{E(no)}</p>" if no else ""}</li>'
    return n, f'<label class="cer">{T("Cerca qualcuno", "Look someone up")}<input type="search" placeholder="{T("turista, mosca, burocrate…", "tourist, fly, bureaucrat…")}"></label><ul class="gn">{o}</ul><p class="nota vuoto" hidden>{T("Nessuno con questo nome. Forse è ancora vivo.", "Nobody by that name. Maybe they’re still alive.")}</p>'
def oggetti(): return '<ul class="go">' + ''.join(f'<li>{fi("icone/" + a[2], (64, 64))}<div><h4>{E(tit(a[1]))}</h4><p>{E(frase(a[4]))}</p></div><span class="pz">{a[3]}</span></li>' for a in D['OGGETTI'] + [a for a in D['MOSSE']] if 'icone/' + a[2] in FJ) + '</ul>'
def giochi(): return '<div class="g3">' + ''.join(f'<figure class="fo">{foto_("g-" + q["id"], tit(q["n"]))}<figcaption><h3>{E(tit(q["n"]))}</h3><p>{E(frase(q["d"]))}</p></figcaption></figure>' for q in D['GIOCHI'] if cerca('g-' + q['id'])) + '</div>'
def strade():
    P = {q['id']: q for q in D['PLUS']}; o = ''.join(f'<figure class="fo">{foto_("p-" + f, tit(P[k]["name"]))}<figcaption><h3>{E(tit(P[k]["name"]))}</h3><p>{E(T(*STRADE[k]) if k in STRADE else frase(P[k]["sub"]))}</p></figcaption></figure>' for f, k in PL if k in P and cerca('p-' + f)); altri = ''.join(f'<li><b>{E(tit(q["name"]))}</b> {"" if q["sub"] in ("LIVELLO PLUS", "PLUS LEVEL") else E(frase(q["sub"]))}</li>' for q in D['PLUS'] if q['id'] not in dict((b, a) for a, b in PL)); return f'<div class="g3">{o}</div><details class="tutti"><summary>{T("E gli altri", "And the other")} {len(D["PLUS"]) - len(PL)}</summary><ul class="col">{altri}</ul></details>'
def celebri(): return '<ul class="gc">' + ''.join(f'<li>{fi("celebri/" + k + "0", (96, 104), True)}<div><h4>{E(tit(v[0]))}</h4><p>{E(frase(v[1]))}</p></div></li>' for k, v in D['CELEBRI'].items() if 'celebri/' + k + '0' in FJ) + '</ul>'
def cabinati(): return '<div class="g3">' + ''.join(f'<figure class="fo"><img src="cat-pc-{s["id"] or "sala"}.webp" alt="{E(tit(s["n"]))}" width="720" height="407" loading="lazy"><figcaption><h3>{E(tit(s["n"]))}</h3><p>{E(frase(s["d"]))}</p></figcaption></figure>' for s in D['SKIN'] if os.path.exists(f'{R}/museo/pc-{s["id"] or "sala"}.webp')) + '</div>'
def aperture(): return '<div class="ga">' + ''.join(f'<figure><img src="ap-{g}{"-" + n if n else ""}-l.webp" alt="{T("Schermata di caricamento", "Loading screen")} {APE[g]}" loading="lazy" width="1600" height="905"></figure>' for g, N in AP for n in N) + '</div>'
def trofei(): return f'<div class="tro" aria-live="polite"><div class="tc"></div><button class="b">{T("Pesca un trofeo", "Draw a trophy")}</button></div>'
CSS = open(QUI + '/catalogo.css').read(); JS = open(QUI + '/catalogo.js').read(); wf = lambda n: base64.b64encode(open(f'{QUI}/caratteri/{n}.woff2', 'rb').read()).decode()
def font8():
    import importlib.util as iu, types; s = open(R + '/tools/pagine.py').read(); a = s.index('def carattere():'); b = s.index('FONT = carattere()'); ns = {}; exec('import re,io,base64\nfrom PIL import Image\nfrom fontTools.fontBuilder import FontBuilder\nfrom fontTools.pens.ttGlyphPen import TTGlyphPen\nfrom fontTools.ttLib import TTFont\nR=%r;A=R+"/assets/"\n' % R + s[a:b], ns); return ns['carattere']()
def pagina():
    nb, be = bestie(); S = [('eroi', T('Chi ti porti dietro', 'Who you travel with'), T('Camminano tutti e tre. Uno controvoglia.', 'All three of them walk. One reluctantly.'), eroi()), ('cerchi', T('Dieci livelli, trenta tappe', 'Ten levels, thirty stages'), T('Le foto sono vere, e cambiano epoca con te.', 'The pictures are real, and they change era with you.'), cerchi()), ('boss', T('I capi', 'The bosses'), T('Toccane uno: ti dice come si batte. Se ne pente subito.', 'Tap one: it tells you how to beat it. It regrets it immediately.'), boss()), ('bestiario', T(f'Bestiario, {nb} voci', f'Bestiary, {nb} entries'), T('In ordine di apparizione. Di simpatia, sarebbe più corto.', 'In order of appearance. By likeability it would be shorter.'), be), ('bottega', T('La bottega', 'The shop'), T('Prezzi in fiorini. Caronte non fa sconti, al massimo fa finta.', 'Prices in florins. Charon gives no discounts; at best he pretends to.'), oggetti()), ('giochi', T('Undici minigiochi', 'Eleven minigames'), T('In una sala giochi che non chiude mai. Nemmeno volendo.', 'In an arcade that never closes. Not even if it wanted to.'), giochi()), ('strade', T('Strade laterali', 'Side roads'), T('Livelli che non stanno sulla mappa. Alcuni si vergognano.', 'Levels that aren’t on the map. Some of them are embarrassed.'), strade()), ('celebri', T('Gente famosa', 'Famous people'), T('Escono dai portali quando il portale sbaglia. Succede spesso.', 'They step out of portals when the portal gets it wrong. It often does.'), celebri()), ('cabinati', T('Un cabinato in casa', 'An arcade cabinet at home'), T('Sul computer il gioco ci sta dentro. La luce segue l’ora vera, e se arriva il capo c’è un tasto apposta.', 'On a computer the game sits inside one. The light follows the real time of day, and if the boss walks in there’s a button for that.'), cabinati()), ('aperture', T('Schermate di caricamento', 'Loading screens'), T('Durano due secondi. Ce ne sono sedici nuove, una fatica.', 'They last two seconds. There are sixteen new ones. What a job.'), aperture()), ('tre', T('E poi in tre dimensioni', 'And then in three dimensions'), T('Dal menu si entra in un altro gioco: stessa storia, mondo tondo.', 'From the menu you step into another game: same story, round world.'), '<div class="g3">' + ''.join(f'<figure class="fo"><img src="cat-{n}.webp" alt="{E(t)}" width="800" height="450" loading="lazy"><figcaption><h3>{E(t)}</h3></figcaption></figure>' for n, t in TRE) + '</div>'), ('trofei', T(f'{len(D["TROFEI"])} trofei', f'{len(D["TROFEI"])} trophies'), T('Alcuni per merito. Gli altri sono i più belli.', 'Some are for merit. The others are the good ones.'), trofei())]
    F = fogli(); TR = [[tit(t[1]), frase(t[2]), t[3]] for t in D['TROFEI']]; slog = [T('Pochi pixel, tutti arrabbiati.', 'Few pixels, all of them angry.'), T('Più colori, stesso naso.', 'More colours, same nose.'), T('Adesso si vedono anche i pori.', 'Now you can see the pores.'), T('Balla tutto. Virgilio no.', 'Everything dances. Virgil doesn’t.')]
    css = CSS
    for k, n in (('BANGERS', 'bangers-latin-400-normal'), ('COMIC7', 'comic-neue-latin-700-normal'), ('GOT', 'grenze-gotisch-latin-900-normal'), ('ALE4', 'alegreya-sans-latin-400-normal'), ('ALE8', 'alegreya-sans-latin-800-normal')): css = css.replace('/*' + k + '*/', wf(n))
    css = css.replace('/*D8*/', font8()); js = JS.replace('/*FIG*/null', json.dumps(F, separators=(',', ':'))).replace('/*TRO*/null', json.dumps(TR, ensure_ascii=False, separators=(',', ':')))
    nav = ''.join(f'<a href="#{i}">{t}</a>' for i, t, _, _ in S); casa = 'en' if EN else './'; qui = 'presentazione-en.html' if EN else 'presentazione.html'
    h = f'''<!DOCTYPE html>
<html lang="{'en' if EN else 'it'}" data-e="8"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>{T("Il catalogo di Dante Comedy World", "The Dante Comedy World catalogue")}</title><meta name="description" content="{T("Eroi, boss, nemici, armi, tappe, minigiochi: tutto il gioco in una pagina, a 8 bit, a 16 bit, in 2.5D e in Rubber hose.", "Heroes, bosses, enemies, weapons, stages, minigames: the whole game on one page, in 8-bit, 16-bit, 2.5D and Rubber hose.")}"><meta name="theme-color" content="#06061c"><link rel="icon" href="icona-192.png"><link rel="alternate" hreflang="it" href="https://adonisgagliardi.com/dantecomedyworld/presentazione.html"><link rel="alternate" hreflang="en" href="https://adonisgagliardi.com/dantecomedyworld/presentation"><meta property="og:title" content="{T("Il catalogo dell’Inferno", "The catalogue of Hell")}"><meta property="og:image" content="https://adonisgagliardi.com/dantecomedyworld/trailer4.jpg"><style>{css}</style></head><body>
<div class="bar"><a class="casa" href="{casa}">{T("Home", "Home")}</a><div class="sel" role="group" aria-label="{T("Scegli l’epoca", "Choose the era")}">{''.join(f'<button data-vai="{e}" aria-pressed="false">{n}</button>' for e, n in zip(EP, ('8 bit', '16 bit', '2.5D', '<span>Rubber</span> hose')))}</div><a class="lin" href="{'presentazione.html' if EN else 'presentation'}" hreflang="{'it' if EN else 'en'}">{'Italiano' if EN else 'English'}</a></div>
<header><div class="sf"></div><img class="lg" data-f="cat-logo" alt="Dante Comedy World" width="1000" height="414"><p class="slo" aria-live="polite"></p><div class="bo2"><a class="b o" href="game{'?lang=en' if EN else ''}">{T("Gioca adesso", "Play now")}</a><a class="b" href="game?demo{'&lang=en' if EN else ''}">{T("Prova la demo", "Try the demo")}</a><a class="b" href="#scarica">{T("Scarica l’app", "Get the app")}</a></div></header>
<nav class="ind" aria-label="{T("Indice", "Contents")}">{nav}</nav>
<main><section id="film"><div class="w"><h2>{T("Un minuto di Inferno", "One minute of Hell")}</h2><video controls preload="none" playsinline poster="trailer4{'-en' if EN else ''}.jpg" src="trailer4{'-en' if EN else ''}.mp4"></video></div></section>{''.join(sez(*s) for s in S)}</main>
<section id="scarica"><div class="w"><h2>{T("Portatelo via", "Take it away")}</h2><p class="int">{T(f"Versione {V}. Le app funzionano senza rete; la connessione serve solo per il codice di salvataggio e gli aggiornamenti.", f"Version {V}. The apps work offline; you only need a connection for the save code and updates.")}</p><div class="bo2"><a class="b o" href="scarica/apk">Android</a><a class="b" href="scarica/windows">Windows</a><a class="b" href="scarica/linux">Linux</a><a class="b" href="scarica/mac">Mac</a><a class="b" href="{'manual-en' if EN else 'manual'}">{T("Manuale e guida", "Manual and guide")}</a><a class="b" href="{'booklet' if EN else 'libretto.html'}">{T("Libretto", "Booklet")}</a></div></div></section>
<footer>© 2026-2027 AdoniS4U. {T("Parodia originale: nessun poeta è stato maltrattato, tranne uno.", "An original parody: no poets were harmed, except one.")}</footer><script type="application/json" id="dati-motti">{json.dumps(slog, ensure_ascii=False)}</script><script>{js}</script></body></html>'''
    open(f'{U}/{qui}', 'w').write(h); print(qui, len(h) // 1024, 'KB')
foto()
if not EN:
    immagini(); FT = os.environ.get('FOTO', '/tmp/foto')
    for n, _ in TRE: Image.open(f'{FT}/{n}.png').convert('RGB').resize((800, 450), L_).save(f'{U}/cat-{n}.webp', quality=82, method=6)
pagina()
