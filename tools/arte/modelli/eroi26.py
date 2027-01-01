"""Le schede dei tre eroi nuovi (0.1.26) per modello26.py: python3 eroi26.py bea|dante|virgilio > scheda.json. Misure in unità del gioco, prese dai disegni con la griglia (vedi docs/tecnica/07-3d-advance.md)."""
import sys, json
B = '/home/user/m3/'; chi = sys.argv[1]
def scheletro(M):  # M: misure della parte sinistra; la destra è lo specchio
    O = [['Hips', None, M['anca']], ['Spine02', 'Hips', M['s2']], ['Spine01', 'Spine02', M['s1']], ['Spine', 'Spine01', M['s']], ['neck', 'Spine', M['collo']], ['Head', 'neck', M['testa']]]; sp = lambda p, d: [p[0] * d + M['cx'] * (1 - d) if M.get('cx') else p[0] * d, p[1], p[2]]
    for n, d in (('Left', 1), ('Right', -1)): O += [[n + 'Shoulder', 'Spine', sp(M['clav'], d)], [n + 'Arm', n + 'Shoulder', sp(M['spalla'], d)], [n + 'ForeArm', n + 'Arm', sp(M['gomito'], d)], [n + 'Hand', n + 'ForeArm', sp(M['polso'], d)], [n + 'Dita', n + 'Hand', sp(M['nocche'], d)], [n + 'UpLeg', 'Hips', sp(M['coscia'], d)], [n + 'Leg', n + 'UpLeg', sp(M['ginocchio'], d)], [n + 'Foot', n + 'Leg', sp(M['caviglia'], d)], [n + 'ToeBase', n + 'Foot', sp(M['pianta'], d)]]
    return O
def pesi_corpo(M, r):  # capsule: osso, da, a, raggio
    sp = lambda p, d: [p[0] * d, p[1], p[2]]; W = [['Hips', M['anca'], M['orlo'], r['anca']], ['Spine02', M['s2'], M['s1'], r['busto']], ['Spine01', M['s1'], M['s'], r['busto']], ['Spine', M['s'], M['collo'], r['busto']], ['neck', M['collo'], M['testa'], r['collo']]]
    for n, d in (('Left', 1), ('Right', -1)): W += [[n + 'Shoulder', sp(M['clav'], d), sp(M['spalla'], d), r['spalla']], [n + 'Arm', sp(M['spalla'], d), sp(M['gomito'], d), r['braccio']], [n + 'ForeArm', sp(M['gomito'], d), sp(M['polso'], d), r['braccio']], [n + 'Hand', sp(M['polso'], d), sp(M['nocche'], d), r['mano']], [n + 'Dita', sp(M['nocche'], d), sp(M['punte'], d), r['mano']], [n + 'UpLeg', sp(M['coscia'], d), sp(M['ginocchio'], d), r['coscia']], [n + 'Leg', sp(M['ginocchio'], d), sp(M['caviglia'], d), r['gamba']], [n + 'Foot', sp(M['caviglia'], d), sp(M['pianta'], d), r['piede']], [n + 'ToeBase', sp(M['pianta'], d), sp(M['dito'], d), r['piede']]]
    return W
if chi == 'bea':
    M = dict(anca=[0, .87, 0], orlo=[0, .6, 0], s2=[0, .945, 0], s1=[0, 1.02, 0], s=[0, 1.1, -.005], collo=[0, 1.195, -.01], testa=[0, 1.262, -.005], clav=[.03, 1.165, -.01], spalla=[.128, 1.168, -.015], gomito=[.262, 1.02, -.03], polso=[.385, .885, -.02], nocche=[.44, .815, -.015], punte=[.5, .735, -.01], coscia=[.082, .83, 0], ginocchio=[.126, .455, 0], caviglia=[.172, .15, -.045], pianta=[.18, .05, .07], dito=[.185, .045, .15])
    O = scheletro(M); K = [[0, 1.637, -.165], [0, 1.52, -.235], [0, 1.39, -.26], [0, 1.26, -.255], [0, 1.13, -.25], [0, 1.0, -.25], [0, .87, -.255], [0, .74, -.25]]; O += [[f'Coda{i}', 'Head', p] for i, p in enumerate(K)]
    S = dict(nome='bea4', tex=1024, ossa=O, pezzi=[
        dict(forma=B + 'out/beacorpo/forma.ply', foglio='/home/user/v26/b5.png', alto=1.66, via=[[-1, 1, 1.12, 2, -2, -.155]], facce=15000, tieni='((y < 1.25) & ~((r < .056) & (y > 1.222)))', asse=[0, -.01], ruvido=.55, pesi=pesi_corpo(M, dict(anca=.14, busto=.15, collo=.06, spalla=.07, braccio=.06, mano=.045, coscia=.085, gamba=.07, piede=.06))),
        dict(forma=B + 'out/beatesta/forma.ply', foglio='/home/user/v26/t5.png', alto=.548, sposta=[0, 1.112, 0], facce=13000, tieni='(y > 1.252) | ((r < .05) & (y > 1.17))', asse=[0, -.01], ruvido=.5, liscia=4, pesi=[['neck', [0, 1.15, -.01], [0, 1.225, -.01], .05], ['Head', [0, 1.34, 0], [0, 1.52, -.02], .09]], duro=7),
        dict(forma=B + 'out/beacoda/forma.ply', foglio=B + 'bea/coda4.png', alto=.95, gira=90, sposta=[0, .70, -.26], facce=5200, ruvido=.42, pesi=[[f'Coda{i}', K[i], K[min(7, i + 1)], .09] for i in range(8)], duro=4, morbido=6)])
json.dump(S, sys.stdout)
