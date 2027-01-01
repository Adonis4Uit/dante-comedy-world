"""La rete leggera: Real-ESRGAN animevideo v3 (licenza BSD, v0.2.5.0), una decina di volte più veloce. python3 modello_leggero.py realesr-animevideov3.pth v3.onnx"""
import zipfile,pickle,io,sys,numpy as np,onnx
from onnx import helper as h,TensorProto as T,numpy_helper as nh
def leggi(p):
    z=zipfile.ZipFile(p); base=[n for n in z.namelist() if n.endswith('data.pkl')][0][:-8]
    class S: pass
    class U(pickle.Unpickler):
        def find_class(s,m,n):
            if n=='_rebuild_tensor_v2': return lambda st,off,size,stride,*a: np.frombuffer(z.read(base+'data/'+st[0]),dtype=st[1])[off:off+int(np.prod(size))].reshape(size).copy()
            if n=='FloatStorage': return np.float32
            if n=='HalfStorage': return np.float16
            if n=='OrderedDict':
                from collections import OrderedDict; return OrderedDict
            raise pickle.UnpicklingError(m+'.'+n)
        def persistent_load(s,i): return (i[2],i[1])
    return U(io.BytesIO(z.read(base+'data.pkl'))).load()
W=leggi(sys.argv[1]); W=W.get('params') or W.get('params_ema') or W; K=sorted({int(k.split('.')[1]) for k in W}); I=[]; N=[]; y='x'
for i in K:
    w=np.asarray(W[f'body.{i}.weight'],np.float32)
    if w.ndim==4: I+=[nh.from_array(w,f'w{i}'),nh.from_array(np.asarray(W[f'body.{i}.bias'],np.float32),f'b{i}')]; N.append(h.make_node('Conv',[y,f'w{i}',f'b{i}'],[f'o{i}'],kernel_shape=[3,3],pads=[1,1,1,1]))
    else: I.append(nh.from_array(w.reshape(-1,1,1),f'w{i}')); N.append(h.make_node('PRelu',[y,f'w{i}'],[f'o{i}']))
    y=f'o{i}'
I.append(nh.from_array(np.array([1,1,4,4],np.float32),'s4')); N+=[h.make_node('DepthToSpace',[y],['su'],blocksize=4,mode='CRD'),h.make_node('Resize',['x','','s4'],['ba'],mode='nearest',nearest_mode='floor',coordinate_transformation_mode='asymmetric'),h.make_node('Add',['su','ba'],['fine'])]
g=h.make_graph(N,'v3',[h.make_tensor_value_info('x',T.FLOAT,[1,3,None,None])],[h.make_tensor_value_info('fine',T.FLOAT,[1,3,None,None])],I)
m=h.make_model(g,opset_imports=[h.make_opsetid('',13)]); m.ir_version=8; onnx.save(m,sys.argv[2])
