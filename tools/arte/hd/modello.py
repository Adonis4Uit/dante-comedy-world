"""Real-ESRGAN anime 6B (licenza BSD) senza torch: legge i pesi dal file .pth e ne fa un .onnx."""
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
W=leggi(sys.argv[1]); W=W.get('params_ema') or W.get('params') or W; B=max(int(k.split('.')[1]) for k in W if k.startswith('body.'))+1; print(len(W),'pesi',B,'blocchi')
N=[];I=[nh.from_array(np.asarray(v,np.float32),k) for k,v in W.items()]; I+= [nh.from_array(np.array([.2],np.float32),'q2'),nh.from_array(np.array([1,1,2,2],np.float32),'s2')]; n=0
def c(x,k):
    global n; n+=1; o=f'o{n}'; N.append(h.make_node('Conv',[x,k+'.weight',k+'.bias'],[o],kernel_shape=[3,3],pads=[1,1,1,1])); return o
def op(t,ins,**a):
    global n; n+=1; o=f'o{n}'; N.append(h.make_node(t,ins,[o],**a)); return o
L=lambda x: op('LeakyRelu',[x],alpha=.2)
def rdb(x,p):
    f=[x]
    for i in range(1,5): f.append(L(c(f[0] if i==1 else op('Concat',f,axis=1),f'{p}.conv{i}')))
    return op('Add',[op('Mul',[c(op('Concat',f,axis=1),p+'.conv5'),'q2']),x])
f0=c('x','conv_first'); y=f0
for b in range(B):
    z=y
    for r in (1,2,3): z=rdb(z,f'body.{b}.rdb{r}')
    y=op('Add',[op('Mul',[z,'q2']),y])
y=op('Add',[f0,c(y,'conv_body')])
up=lambda v: op('Resize',[v,'','s2'],mode='nearest',nearest_mode='floor',coordinate_transformation_mode='asymmetric')
y=L(c(up(y),'conv_up1')); y=L(c(up(y),'conv_up2')); y=c(L(c(y,'conv_hr')),'conv_last')
g=h.make_graph(N,'esr',[h.make_tensor_value_info('x',T.FLOAT,[1,3,None,None])],[h.make_tensor_value_info(y,T.FLOAT,[1,3,None,None])],I)
m=h.make_model(g,opset_imports=[h.make_opsetid('',13)]); m.ir_version=8; onnx.save(m,sys.argv[2])
