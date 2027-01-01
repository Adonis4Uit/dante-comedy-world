from PIL import Image
AZ='salto_dante,salto_bea,salto_virgilio,nuota,giro,scambio,super_dante,super_bea,super_virgilio,tasca,ok,via,v_dante,v_bea,v_virgilio,v_gemma,commedia,svenimento,cerchi,duetto,cavallo,lezione,concerto,arpe'.split(',')
AR='penna,fioretto,esclamativo,virgola,puntini,domanda,macchina,aureola,basso,asta,plettri,lanterna,eneide,bandierina,megafono,vortice,cantucci,specchio,gomma,segnalibro,clessidra,aeroplanino,fischietto,tappo,aglio,metronomo,virgolona,tuffo,comitiva,vuota,borsa,armi,zaino,negozio,pausa'.split(',')
def foglio(L,c,r,W,H,f):
    o=Image.new('RGBA',(W,H),(0,0,0,0)); w,h=W/c,H/r
    for i,n in enumerate(L):
        im=Image.open(f'ic/ic_{n}.webp').convert('RGBA'); z=min(w,h)*.8/max(im.size); im=im.resize((round(im.width*z),round(im.height*z)),Image.LANCZOS); o.alpha_composite(im,(round((i%c+.5)*w-im.width/2),round((i//c+.5)*h-im.height/2)))
    o.save(f); b=Image.new('RGBA',o.size,(60,50,90,255)); b.alpha_composite(o); b.convert('RGB').resize((W//2,H//2)).save(f[:-4]+'.jpg',quality=80)
if __name__=='__main__': foglio(AZ,6,4,1536,1024,'base-azioni.png'); foglio(AR,7,5,1792,1280,'base-armi.png')
