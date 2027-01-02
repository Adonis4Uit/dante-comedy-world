"""La home in inglese: python3 tools/guida/inglese.py fa sito/home-en.html da sito/home.html. Se la home italiana cambia, qui si ferma e dice quale riga non trova più o quale testo è rimasto senza inglese."""
import re, os, sys, json
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
COPPIE = '''
E poi si balla|And then everybody dances
La quarta grafica si chiama Rubber hose, come i cartoni degli anni Trenta con le braccia di gomma. Inchiostro: metà è su Dante. Ogni cosa ha gli occhi e balla a tempo, anche il sole. Dal cielo cadono incudini e pianoforti, e quattro boss sono solo suoi. Anche il titolo ha messo le scarpe.|The fourth graphics mode is called Rubber hose, after the Thirties cartoons with rubbery arms. Ink: half of it’s on Dante. Everything has eyes and dances to the beat, even the sun. Anvils and pianos fall from the sky, and four bosses live only here. Even the title has put its shoes on.
Dante, Beatrice e Virgilio come in un cartone degli anni Trenta, con le lettere del titolo che ballano sulla collina|Dante, Beatrice and Virgil as in a Thirties cartoon, with the title letters dancing on the hill
La Luna suona la tromba nella Selva|The Moon playing the trumpet in the Dark Wood
L’Uomo Orchestra spalanca la bocca|The One-Man Band opening its mouth wide
La Torta soffia le candeline accese|The Cake blowing its lit candles
Il cucù allunga il collo a molla|The cuckoo stretching its spring neck
La Gola, coi biscotti nel terreno|Gluttony, with biscuits in the ground
Uno strillone e una radio che balla|A news seller and a dancing radio
Cocito, dove sorride anche il ghiaccio|Cocytus, where even the ice smiles
La pellicola in bianco e nero|The black and white film
La Divina Commedia come non l’avete studiata: Beatrice scappa dal Paradiso con una chitarra elettrica, Dante sviene, Virgilio fa la guida. Si gioca subito, gratis.|The Divine Comedy as you were never taught it: Beatrice escapes from Heaven with an electric guitar, Dante faints, Virgil is the tour guide. Play right now, free.
Un Inferno a fumetti, a 8 bit, a 16 bit, in 2.5D e in 3D.|A comic-book Hell in 8-bit, 16-bit, 2.5D and 3D.
Virgilio, tocca|Virgil, tap
Virgilio scende piano, con la toga a paracadute|Virgil floats down gently, his toga as a parachute
Beatrice, tocca|Beatrice, tap
Beatrice salta con la chitarra elettrica|Beatrice leaping with her electric guitar
Dante, tocca|Dante, tap
Dante cade verso di te, con le mani avanti|Dante falling towards you, hands first
Gioca adesso|Play now
Guarda il film|Watch the film
È andata così|Here’s what happened
San Pietro dirige un coro di angeli con l’arpa|Saint Peter conducting a choir of angels with harps
Beatrice si annoia e fa un pallone con la gomma|Beatrice, bored, blowing a bubble with her gum
In Paradiso si suonava l’arpa. Tutti i giorni. Da settecento anni.|In Heaven they played the harp. Every day. For seven hundred years.
Beatrice colpisce le corde|Beatrice hitting the strings
Sbraaang!|Skraaang!
'Sbrang!'|'Skrang!'
'Ahi!'|'Ouch!'
'Svengo!'|'I faint!'
'Rima!'|'Rhyme!'
'Wooow!'|'Wooow!'
Lei provò con un accordo solo.|She tried just one chord.
San Pietro urla, l’aureola vola via|Saint Peter screaming, his halo flying off
Bastò.|It was enough.
Lucifero canta con tre teste in un solo microfono|Lucifer singing with three heads into one microphone
Beatrice corre via|Beatrice running away
Nove cerchi più sotto, qualcuno cercava una chitarrista. Con urgenza.|Nine circles down, somebody needed a guitarist. Urgently.
Dante trema nella selva oscura, circondato da occhi|Dante trembling in the dark forest, surrounded by eyes
A riprenderla mandarono lui.|To bring her back, they sent him.
Dante sviene|Dante fainting
Virgilio indica la strada, stanco|Virgil pointing the way, tired
E una guida turistica, per tenerlo in piedi.|And a tour guide, to keep him upright.
Trenta secondi. Nessuna arpa è stata salvata.|Thirty seconds. No harps were saved.
Ogni sei ostacoli cambia secolo: 8 bit, 16 bit, 2.5D. Tocca, clicca o premi spazio per saltare. Prima o poi sviene.|Every six obstacles the century changes: 8-bit, 16-bit, 2.5D. Tap, click or press space to jump. Sooner or later he faints.
Giochino: tocca per saltare|Mini-game: tap to jump
Tocca per partire|Tap to start
I tre protagonisti|The three leads
Combatte a parole, letteralmente: tira rime, terzine e qualche insulto in volgare. Sviene per un nonnulla, e a volte conviene.|He fights with words, literally: he throws rhymes, tercets and the odd medieval insult. He faints at nothing, and sometimes it pays.
Santa in fuga. Chitarra sempre elettrica, doppio salto, aureola che torna indietro. Del Paradiso non le manca niente.|Saint on the run. Guitar always electric, double jump, a halo that comes back. She misses nothing about Heaven.
Guida turistica dal 19 avanti Cristo. Fa luce dove è buio, plana con la toga e non ride mai. Una volta, forse.|Tour guide since 19 BC. He lights up the dark, glides in his toga and never laughs. Maybe once.
Dieci piani, tutti in discesa|Ten floors, all going down
E poi esce dalla pagina|And then it jumps off the page
C’è anche tutto in 3D: la selva a 360 gradi, la bufera, la scalata di Lucifero e un Gran Premio con la pecora. Qui i tre posano per la locandina; sotto, le foto del gioco.|There’s a full 3D version too: a 360-degree forest, the storm, the climb up Lucifer and a Grand Prix with a sheep. Here the three pose for the poster; below, shots from the game.
Dante in 3D urla con le mani sulle guance, su una gamba sola|Dante in 3D, screaming with his hands on his cheeks, on one leg
Dante, di solito|Dante, usually
Beatrice in 3D salta con la chitarra elettrica, fra le nuvole|Beatrice in 3D, leaping through the clouds with her electric guitar
Beatrice, con le lentiggini|Beatrice, freckles included
Virgilio in 3D alza la lanterna e guarda altrove|Virgil in 3D, raising his lantern and looking elsewhere
Virgilio, entusiasta|Virgil, thrilled
La selva in 3D|The forest in 3D
La bufera in 3D|The storm in 3D
La scalata di Lucifero|Climbing Lucifer
Il Gran Premio|The Grand Prix
E quindi uscimmo|And so we came out
I tre, seduti sul bordo di un tombino, guardano le stelle sopra Firenze|The three of them, sitting on the edge of a manhole, looking at the stars above Florence
Una costellazione a forma di Dante: la stella più grande è la punta del naso|A constellation shaped like Dante: the biggest star is the tip of his nose
Scarica l’app|Get the app
Altre pagine|Other pages
Manuale e guida strategica|Manual and strategy guide
Tutto il gioco, con calma|The whole game, slowly (in Italian)
Un gioco di AdoniS4U|A game by AdoniS4U
San Pietro tiene le chiavi. E non le presta.|Saint Peter keeps the keys. And he doesn’t lend them.
Tre fiere che fanno i turni.|Three beasts working in shifts.
Caronte è in sciopero. Si paga lo stesso.|Charon is on strike. You still pay.
L’ufficio postale dell’aldilà. Il numero è esaurito.|The afterlife’s post office. They’ve run out of numbers.
Paolo e Francesca volano abbracciati da secoli. Litigano.|Paolo and Francesca have been flying in each other’s arms for centuries. Arguing.
Un cane con tre opinioni sul menù.|One dog with three opinions on the menu.
Pluto ha aperto una banca. Le commissioni sono eterne.|Plutus has opened a bank. The fees are eternal.
Le Furie in tournée. Chi sbaglia il passo diventa statua.|The Furies on tour. Miss a step and you turn to stone.
Luna park, labirinto e un volo con Gerione. Solo andata.|Funfair, maze and a flight on Geryon. One way.
Ghiaccio. In fondo qualcuno prova il microfono.|Ice. Down at the bottom, someone is testing a mic.
 punti, poi svenne| points, then he fainted
È il tuo record. Tocca per rifare|It’s your record. Tap to try again
Il tuo record è ${rec}. Tocca per rifare|Your record is ${rec}. Tap to try again
Tocca per ricominciare|Tap to carry on
>Il film<|>The film<
>Corri, Dante<|>Run, Dante<
>Pronti?<|>Ready?<
>Virgilio<|>Virgil<
>Libretto<|>Booklet (in Italian)<
'Pausa'|'Pause'
'Tonf!'|'Thud!'
<html lang="it">|<html lang="en">
href="game"|href="game?lang=en"
href="manual"|href="manual-en"
home-film.mp4|home-film-en.mp4
home-cop-manuale.webp|home-cop-manuale-en.webp
home-cop-guida.webp|home-cop-guida-en.webp
home-cop-libretto.webp|home-cop-libretto-en.webp
home-pg-m4.webp|home-pg-m4-en.webp
home-pg-m23.webp|home-pg-m23-en.webp
home-pg-m35.webp|home-pg-m35-en.webp
home-pg-g10.webp|home-pg-g10-en.webp
home-pg-g25.webp|home-pg-g25-en.webp
home-pg-g50.webp|home-pg-g50-en.webp
home-pg-l3.webp|home-pg-l3-en.webp
home-pg-l6.webp|home-pg-l6-en.webp
home-pg-l12.webp|home-pg-l12-en.webp
home-pg-l15.webp|home-pg-l15-en.webp
home-pg-l20.webp|home-pg-l20-en.webp
dantecomedyworld/<wbr><b>manual</b>|dantecomedyworld/<wbr><b>manual-en</b>
dantecomedyworld/<wbr><b>libretto</b>|dantecomedyworld/<wbr><b>booklet</b>
data-copia="manual"|data-copia="manual-en"
data-copia="libretto"|data-copia="booklet"
dante-comedy-world-manuale.pdf|dante-comedy-world-manual.pdf
libretto-da-piegare.pdf|libretto-da-piegare-en.pdf
'''.strip('\n').split('\n')
def fai():
    s = open(R + '/sito/home.html').read(); male = []
    # i testi nuovi (0.1.31) stanno in lingue/casa-en.json e si cambiano interi: nei blocchi di dati, fra un'etichetta e l'altra, e negli attributi
    N = json.load(open(R + '/lingue/casa-en.json')); usati = set()
    def uno(x):
        k = x.strip()
        if k in N: usati.add(k); return x.replace(k, N[k])
        return x
    def giu(o): return uno(o) if isinstance(o, str) else {k: giu(v) for k, v in o.items()} if isinstance(o, dict) else [giu(v) for v in o] if isinstance(o, list) else o
    B = []
    def blocco(m): B.append(m[1] + json.dumps(giu(json.loads(m[2])), ensure_ascii=False, indent=1) + '</script>'); return f'\x00{len(B) - 1}\x00'
    s = re.sub(r'(<script type="application/json"[^>]*>)(.*?)</script>', blocco, s, flags=re.S); i = s.index('<body'); j = s.rindex('<script>'); c = s[i:j]
    c = re.sub(r'>([^<\x00]+)<', lambda m: '>' + uno(m[1]) + '<', c); c = re.sub(r'\b(alt|aria-label|data-piano|data-mio)="([^"]+)"', lambda m: f'{m[1]}="{uno(m[2])}"', c); s = s[:i] + c + s[j:]; s = re.sub(r'\x00(\d+)\x00', lambda m: B[int(m[1])], s)
    for c in COPPIE:
        a, b = c.split('|', 1)
        if a not in s: male.append(a)
        s = s.replace(a, b)
    male += [k for k in N if k not in usati]
    s = s.replace('href="presentazione.html"', 'href="presentation"').replace('href="libretto.html"', 'href="booklet"').replace('href="oldhome2"', 'href="oldhome2-en"').replace('href="game"', 'href="game?lang=en"') if 'href="game?lang=en"' not in s else s.replace('href="presentazione.html"', 'href="presentation"').replace('href="libretto.html"', 'href="booklet"').replace('href="oldhome2"', 'href="oldhome2-en"')
    s = s.replace('<a class="lin" href="en" hreflang="en" lang="en">English</a>', '<a class="lin" href="./" hreflang="it" lang="it">Italiano</a>')
    t = re.sub(r'<style.*?</style>|/\*.*?\*/|//[^\n]*', '', s, flags=re.S); resti = sorted(set(re.findall(r'[^<>"\'`]*\b(?:della|nella|sono|perché|tocca|con la|del|gli|che|una|più|quindi|senza|è)\b[^<>"\'`]*', t, re.I)))
    return s, male, [r.strip() for r in resti if len(r.strip()) > 3]
if __name__ == '__main__':
    s, male, resti = fai(); pari = '--prova' not in sys.argv or open(R + '/sito/home-en.html').read() == s
    if '--prova' not in sys.argv: open(R + '/sito/home-en.html', 'w').write(s)
    print('home-en', len(s), 'non trovati:', male, 'rimasti in italiano:', resti[:20]); sys.exit(1 if male or resti or not pari else 0)
