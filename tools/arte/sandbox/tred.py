# tred.py: richieste per la modalità 3D (terreni ripetibili, cieli dipinti, copertina). Uso: python3 tred.py > req3d.json
import json
def r(p,ar,uc='places',ref=()): return dict(index=0,params=dict(model='gpt_image_2_6',prompt=p,aspect_ratio=ar,resolution='2k',quality='medium',use_unlim=True,use_case=uc,medias=[dict(role='image_references',value=v) for v in ref]))
T="A sheet of exactly four square hand-painted game textures in a 2 by 2 grid, each square fills its quarter edge to edge with no gaps, no borders, no margins. Stylized painterly look of a premium 3D cartoon adventure game, medium-low contrast, flat top-down view, even lighting without cast shadows or vignette, detail evenly distributed so each square can repeat as seamless tile. No text, no objects, no people. "
S="Wide painted sky backdrop for a premium stylized 3D cartoon adventure game, matte painting, soft volumetric light, rich saturated colors, the horizon with small distant silhouettes sits in the lowest fifth of the picture, the rest is open sky or cavern vault that becomes darker and simpler towards the top. No people, no characters, no text, no foreground, no frame. "
Q={}
Q['t1']=r(T+"Top left: forest floor with dark green moss, small leaves and tiny roots. Top right: dark brown-grey rough cavern rock with soft facets. Bottom left: old warm grey castle stone blocks wall. Bottom right: worn wooden planks.",'1:1','other')
Q['t2']=r(T+"Top left: black volcanic rock with thin glowing orange cracks. Top right: bright molten lava surface with yellow and orange swirls. Bottom left: pale blue cracked ice with white frost lines. Bottom right: cream marble floor slabs with golden veins.",'1:1','other')
Q['t3']=r(T+"Top left: thick brown mud with puddles and soft ripples. Top right: a dense carpet of shiny gold coins seen from above. Bottom left: violet crystal rock with soft facets. Bottom right: round grey cobblestones with moss between them.",'1:1','other')
Q['t4']=r(T+"Top left: dark swamp water with green algae swirls. Top right: rust red desert sand with wind ripples. Bottom left: dark twisted tree bark. Bottom right: red velvet carpet with a golden diamond pattern.",'1:1','other')
sky=dict(
 selva="Deep night forest valley under a huge full moon, dark blue and teal, stars, mist between black pine silhouettes.",
 acheronte="Immense underground cavern with a misty black river, teal and grey-blue light beams from cracks high above, stalactites lost in the fog.",
 lussuria="A violent pink and violet storm, spiraling wind clouds, distant tornado funnels, magenta lightning glow.",
 gola="Sickly green and yellow rain clouds, heavy rain far away, distant hills shaped like piles of food, greasy light.",
 avarizia="Golden cavern, distant mountains of gold coins, warm amber light shafts, dust sparkles.",
 stige="Green-brown swamp fog at dusk, distant red burning towers and iron walls of an infernal city glowing through the mist.",
 dite="Burning city of dark iron and stone, red-orange smoke, rows of glowing towers and embers in a dark crimson sky.",
 flegetonte="Volcanic hell landscape, black jagged mountains, rivers of lava, burning red sky with fire rain far away.",
 malebolge="Colossal circular stone chasm with concentric ring terraces and distant thin rock bridges, blue-violet haze, cold light from the depth.",
 cocito="Frozen underground lake cavern, giant ice crystals on the horizon, turquoise and green aurora light on the vault, falling snow dust.",
 stelle="A pure clear starry night just before dawn over a calm sea with a distant tall mountain island, milky way, first pink light at the horizon, hopeful mood.")
for k,v in sky.items(): Q['c_'+k]=r(S+v,'16:9','places')
json.dump(Q,open('/home/user/s25/req3d.json','w'))
print(len(Q),list(Q))
