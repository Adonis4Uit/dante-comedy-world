# richieste.py: scrive req.json; ogni voce e' una richiesta pronta (generate_image_batch con requests ref sandbox:~/s25/req.json#/<nome>)
import json,sys,os
S='b793d302-198f-4fbb-b77c-31a96f145546'
BASE="The FIRST reference image is the exact layout: a grid of {c} columns and {r} rows of low-resolution pixel sprites on a grey background. Redraw every filled cell in the SAME position, same size, same pose, same facing direction, same colors, same props, one figure per cell, nothing added, nothing missing; cells that are empty stay empty. The SECOND reference image gives {st}: polished pre-rendered 3D collectible figurine look, sculpted volumes, soft studio light from the upper left, warm rim light, rich fabric, skin and material shading, crisp dark contour, no pixels. {x} Keep clear empty space between cells, nothing crosses its cell. Transparent background. No text, no grid lines, no shadows on the ground."
ST_EROE="the rendering style and the exact look of the character"
ST="ONLY the rendering style"
X={'dante':"Sprite sheet for a 2.5D comic platform game, one single character. He has a big long nose and a plain smooth chin and upper lip like a child.",
'virg':"Sprite sheet for a 2.5D comic platform game, one single character: an ancient Roman poet with grey hair, green laurel crown, white toga and an old lantern, with a plain smooth chin and upper lip like a child.",
'bea':"Sprite sheet for a 2.5D comic platform game, one single character: a teenage rock guitarist girl with a very long blonde ponytail, a thin golden halo floating above her head, dark dress and boots, and a red ELECTRIC guitar where the sprite holds one.",
'nem':"Sprite sheet of enemies for a 2.5D comic platform game. Neighbouring cells often show the same character in two animation frames: keep it identical between them. Funny expressive faces.",
'boss':"Sprite sheet of bosses for a 2.5D comic platform game. Neighbouring cells often show the same character in two animation frames: keep it identical between them. Funny expressive faces, impressive and detailed.",
'comp':"Sprite sheet of friendly people for a 2.5D comic platform game. Neighbouring cells often show the same character in two animation frames: keep it identical between them. Funny expressive faces.",
'scena':"Sprite sheet of scenery objects for a 2.5D comic platform game: furniture, machines, plants, doors, lamps. Solid believable materials, slight three-quarter depth.",
'icone':"Icon sheet for a 2.5D comic platform game: items, weapons, treasures.",
'ritr':"Portrait sheet for a 2.5D comic platform game: head-and-shoulders portraits of characters with exaggerated comic expressions."}
X['ospiti']=X['celebri']=X['gemma']=X['comp']; X['abiti']="Costume sheet for a 2.5D comic platform game: hats and outfits."
def r(n,media,stile=None):
    import re
    k=re.sub(r'\d+$','',n); ind=json.load(open(os.path.expanduser('~/s25/fogli.json')))[n]; er=k in('dante','virg','bea')
    return {"index":0,"params":{"model":"gpt_image_2_6","use_case":"characters","aspect_ratio":"4:3","resolution":"2k","quality":"medium","use_unlim":True,"medias":[{"value":media,"role":"image_references"},{"value":stile or S,"role":"image_references"}],"prompt":BASE.format(c=ind['col'],r=ind['rig'],st=ST_EROE if er else ST,x=X[k])}}
