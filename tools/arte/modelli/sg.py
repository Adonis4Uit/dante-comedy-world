# TripoSG sul processore: immagine -> forma. Riprende da dove era rimasto (i lavori durano al massimo 15 minuti).
import sys, os, time, json, numpy as np, torch
sys.path.insert(0, '/home/user/m3/TripoSG')
from PIL import Image
nome, img = sys.argv[1], sys.argv[2]; PASSI = int(os.environ.get('PASSI', 20)); TOK = int(os.environ.get('TOK', 1536)); GUIDA = float(os.environ.get('GUIDA', 7)); SEME = int(os.environ.get('SEME', 42)); OUT = f'/home/user/m3/out/{nome}'; os.makedirs(OUT, exist_ok=True); t0 = time.time(); dice = lambda *a: print(f'{time.time()-t0:6.1f}', *a, flush=True)
torch.set_num_threads(4); torch.set_grad_enabled(False); DT = torch.bfloat16
def ritaglia(p):
    im = Image.open(p).convert('RGBA'); a = np.asarray(im).astype(np.float32)
    if a[..., 3].min() > 250:  # fondo piatto: si toglie riempiendo dai bordi
        from scipy import ndimage as nd; c = np.median(np.concatenate([a[:8].reshape(-1, 4), a[-8:].reshape(-1, 4)]), 0)[:3]; d = np.abs(a[..., :3] - c).max(-1); m = d < 22; l, n = nd.label(m); b = np.unique(np.concatenate([l[0], l[-1], l[:, 0], l[:, -1]])); f = np.isin(l, b[b > 0]); f = nd.binary_dilation(f, iterations=2); a[..., 3] = nd.gaussian_filter((~f).astype(np.float32), .8) * 255
    al = a[..., 3] / 255; ys, xs = np.where(al > .5); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; q = a[y0:y1, x0:x1]; k = q[..., 3:] / 255; rgb = q[..., :3] * k + 255 * (1 - k); h, w = rgb.shape[:2]; s = int(max(h, w) * 1.2); o = np.full((s, s, 3), 255, np.float32); o[(s - h) // 2:(s - h) // 2 + h, (s - w) // 2:(s - w) // 2 + w] = rgb; return Image.fromarray(o.astype(np.uint8)).resize((768, 768), Image.LANCZOS)
W = '/home/user/m3/wG'; fl = OUT + '/lat.pt'; S = torch.load(fl) if os.path.exists(fl) else None
if not S or S['i'] < PASSI:
    from transformers import Dinov2Model, BitImageProcessor
    from triposg.models.transformers.triposg_transformer import TripoSGDiTModel
    from triposg.schedulers import RectifiedFlowScheduler
    im = ritaglia(img); im.save(OUT + '/vista.png'); fe = BitImageProcessor.from_pretrained(W + '/feature_extractor_dinov2'); enc = Dinov2Model.from_pretrained(W + '/image_encoder_dinov2', torch_dtype=torch.float32).eval(); e = enc(fe(im, return_tensors='pt').pixel_values).last_hidden_state; del enc; dice('occhio', e.shape)
    net = TripoSGDiTModel.from_pretrained(W + '/transformer', torch_dtype=DT, low_cpu_mem_usage=True).eval(); dice('rete')
    sch = RectifiedFlowScheduler.from_pretrained(W + '/scheduler'); sch.set_timesteps(PASSI); T = sch.timesteps
    if not S: S = {'i': 0, 'x': torch.randn((1, TOK, 64), generator=torch.Generator().manual_seed(SEME)).float()}
    x = S['x']; e2 = torch.cat([torch.zeros_like(e), e]).to(DT); sig = sch.sigmas.float(); dice('sigma', [round(float(v), 3) for v in sig])
    for i in range(S['i'], PASSI):
        t = T[i]; con = sig[i] < .97 and sig[i] > .05 or GUIDA > 0; n = net(torch.cat([x, x]).to(DT), t.expand(2), encoder_hidden_states=e2, return_dict=False)[0].float(); u, c = n.chunk(2); v = u + GUIDA * (c - u); x = sch.step(v, t, x, return_dict=False)[0].float() if False else x + (sig[i] - sig[i + 1]) * v
        torch.save({'i': i + 1, 'x': x}, fl); dice('passo', i + 1, float(x.std()))
        if time.time() - t0 > 780: sys.exit('a dopo')
    del net; S = {'i': PASSI, 'x': x}
from triposg.models.autoencoders import TripoSGVAEModel
vae = TripoSGVAEModel.from_pretrained(W + '/vae', torch_dtype=torch.float32).eval(); z = S['x']; dice('decodifica')
KV = [None]; Z = vae.post_quant(z)
def val(P):
    o = []
    for q in torch.split(torch.from_numpy(P.astype(np.float32)), 16384):
        r, KV[0] = vae.decoder(Z, vae.embedder(q[None]), KV[0]); o.append(r[0].float().squeeze(-1).numpy())
    return np.concatenate(o)
B = 1.005; N = 64; g = np.linspace(-B, B, N + 1); G = np.stack(np.meshgrid(g, g, g, indexing='ij'), -1); F = val(G.reshape(-1, 3)).reshape(N + 1, N + 1, N + 1); dice('griglia', N, F.min(), F.max())
from scipy import ndimage as nd
while N < int(os.environ.get('FINO', 256)):
    M = 2 * N; F2 = nd.zoom(F, 1, order=0) if False else None; idx = np.arange(M + 1) / 2; F2 = nd.map_coordinates(F, np.meshgrid(idx, idx, idx, indexing='ij'), order=1); s = F > 0; bordo = nd.maximum_filter(F, 3) * nd.minimum_filter(F, 3) < 0; b2 = np.zeros((M + 1,) * 3, bool); b2[::2, ::2, ::2] = bordo; b2 = nd.maximum_filter(b2, 3); I = np.argwhere(b2); g = np.linspace(-B, B, M + 1); v = val(g[I]); F2[I[:, 0], I[:, 1], I[:, 2]] = v; F = F2; N = M; dice('griglia', N, len(I))
from skimage import measure
v, f, _, _ = measure.marching_cubes(F, 0); v = v / N * 2 * B - B; import trimesh; m = trimesh.Trimesh(v, f, process=True); c = m.split(only_watertight=False); c = [q for q in c if len(q.faces) > .004 * len(m.faces)]; m = trimesh.util.concatenate(c); dice('forma', len(m.vertices), len(m.faces), m.bounds.round(3).tolist(), m.volume); m.export(OUT + '/forma.ply')
