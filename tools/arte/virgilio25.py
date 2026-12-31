"""Le teste di Virgilio in tutte le copertine: dove sono, e le griglie da mandare al generatore per rifare solo il naso. python3 virgilio25.py -> /tmp/vv/"""
import glob,json
from PIL import Image, ImageDraw
import sys, os
A=os.environ.get('ASSETS') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../assets/')
C={}  # nome: (file, x0,y0,lato) in frazioni di larghezza/altezza -> pixel
def add(n,f,cx,cy,l): im=Image.open(f); W,H=im.size; L=round(l*W); C[n]=(f,max(0,min(W-L,round(cx*W-L/2))),max(0,min(H-L,round(cy*H-L/2))),L)
T=dict(castello=(.79,.72),cerchi=(.77,.58),cinema=(.76,.58),drago=(.75,.575),fumetto=(.80,.61),ghiaccio=(.80,.565),libro=(.78,.565),metallo=(.77,.565),miniatura=(.75,.6),neon=(.79,.6),paradiso=(.75,.6),pirata=(.76,.6),pizzeria=(.80,.58),porta=(.78,.62),sala=(.79,.62),spazio=(.78,.61),vetrata=(.79,.6))
for k,(x,y) in T.items(): add(k+'_t',A+f'copertine/{k}_t.webp',x,y,.25)
W=dict(castello=(.865,.55),cerchi=(.87,.52),cinema=(.87,.53),drago=(.87,.39),fumetto=(.89,.5),ghiaccio=(.885,.47),libro=(.90,.47),metallo=(.86,.5),miniatura=(.87,.5),neon=(.86,.46),paradiso=(.86,.46),pirata=(.88,.47),pizzeria=(.86,.41),porta=(.87,.54),sala=(.88,.42),spazio=(.86,.43),vetrata=(.86,.4))
for k,(x,y) in W.items(): add(k+'_w',A+f'copertine/{k}_w.webp',x,y,.16)
N=dict(castello=(.68,.60),cerchi=(.80,.67),drago=(.62,.60),miniatura=(.77,.60),pirata=(.71,.60),pizzeria=(.79,.55),porta=(.725,.735),spazio=(.76,.57))
for k,(x,y) in N.items(): add(k+'_n',A+f'copertine/{k}_n.webp',x,y,.18)
K=dict(cinema=(.76,.60),fumetto=(.79,.62),ghiaccio=(.80,.60),libro=(.775,.60),metallo=(.77,.60),neon=(.79,.62),paradiso=(.755,.62),vetrata=(.785,.62))
for k,(x,y) in K.items(): add(k+'_k',A+f'pelle/sk_{k}.webp',x,y,.24)
add('comitiva',A+'hd/speciale/comitiva.webp',.85,.45,.24); add('cavallo',A+'hd/speciale/cavallo.webp',.40,.12,.16); add('lato',A+'copertine/lato_virgilio_s.webp',.42,.12,.46)
H=dict(limbo=(.21,.47),avarizia=(.665,.61),cocito=(.86,.60),dite=(.045,.52),selva=(.765,.335),lussuria=(.80,.33),gola=(.105,.55),acheronte=(.42,.47),malebolge=(.645,.115))
for k,(x,y) in H.items(): add('cap_'+k,A+f'hd/copertine/{k}.webp',x,y,.13)
GRIGLIE={'g1':['cinema_k','fumetto_k','ghiaccio_k','libro_k','metallo_k','neon_k','paradiso_k','vetrata_k','sala_t'],'g2':['castello_t','cerchi_t','drago_t','miniatura_t','pirata_t','pizzeria_t','porta_t','spazio_t','lato'],'g3':['castello_n','cerchi_n','drago_n','miniatura_n','pirata_n','pizzeria_n','porta_n','spazio_n','comitiva'],'g4':['cap_limbo','cap_avarizia','cap_cocito','cap_dite','cap_selva','cap_lussuria','cap_gola','cap_acheronte','cavallo']}
def testa(n): f,x,y,l=C[n]; return Image.open(f).convert('RGB').crop((x,y,x+l,y+l))
if __name__=='__main__':
    os.makedirs('/tmp/vv',exist_ok=True); L=680
    for g,N9 in GRIGLIE.items():
        o=Image.new('RGB',(2048,2048),(255,255,255))
        for i,n in enumerate(N9): o.paste(testa(n).resize((L,L),Image.LANCZOS),((i%3)*(L+4),(i//3)*(L+4)))
        o.save(f'/tmp/vv/{g}.png')
    c=10; L=150; o=Image.new('RGB',(c*(L+4),((len(C)+c-1)//c)*(L+4)))
    for i,n in enumerate(C): im=testa(n).resize((L,L),Image.LANCZOS); ImageDraw.Draw(im).text((2,2),n,fill=(255,255,0),stroke_width=2,stroke_fill=(0,0,0)); o.paste(im,((i%c)*(L+4),(i//c)*(L+4)))
    o.save('/tmp/vv/r.jpg',quality=88); print(len(C)); json.dump(C,open('/tmp/vv/ritagli.json','w'))
