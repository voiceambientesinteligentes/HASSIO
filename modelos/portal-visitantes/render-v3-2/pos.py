import ctypes as C,numpy as np,OpenEXR,sys,glob,os
G=glob.glob('/home/user/cine/v/lib/python3.13/site-packages/bpy/lib/libOpenImageDenoise.so.2')[0];L=C.CDLL(G);P=C.c_void_p
for f,r,a in(('oidnNewDevice',P,[C.c_int]),('oidnCommitDevice',None,[P]),('oidnNewFilter',P,[P,C.c_char_p]),('oidnSetSharedFilterImage',None,[P,C.c_char_p,P,C.c_int,C.c_size_t,C.c_size_t,C.c_size_t,C.c_size_t,C.c_size_t]),('oidnSetFilterBool',None,[P,C.c_char_p,C.c_bool]),('oidnCommitFilter',None,[P]),('oidnExecuteFilter',None,[P]),('oidnGetDeviceError',C.c_int,[P,C.POINTER(C.c_char_p)])):x=getattr(L,f);x.restype=r;x.argtypes=a
dev=L.oidnNewDevice(0);L.oidnCommitDevice(dev)
def limpa(c,alb,nor):
    c=np.ascontiguousarray(c,np.float32);out=np.zeros_like(c);h,w,_=c.shape;f=L.oidnNewFilter(dev,b'RT')
    for n,a in((b'color',c),(b'albedo',alb),(b'normal',nor),(b'output',out)):L.oidnSetSharedFilterImage(f,n,a.ctypes.data,3,w,h,0,0,0)
    L.oidnSetFilterBool(f,b'hdr',True);L.oidnCommitFilter(f);L.oidnExecuteFilter(f);m=C.c_char_p();e=L.oidnGetDeviceError(dev,C.byref(m))
    if e:print('oidn',e,m.value)
    return out
def le(n):
    f=OpenEXR.File('/home/user/cine/'+n+'.exr');ch={}
    for p in f.parts:
        for k,v in p.channels.items():ch[k]=v.pixels
    return ch
def grupos(n):
    ch=le(n);ks=list(ch);pre=[k for k in ks if 'Denoising Albedo' in k][0].split('.Denoising')[0]
    def rgb(q):
        for k in(q,):
            if k in ch:return np.ascontiguousarray(ch[k][...,:3].astype(np.float32))
            return np.ascontiguousarray(np.stack([ch[k+'.'+c] for c in 'RGB'],-1).astype(np.float32))
    def nrm():
        k=pre+'.Denoising Normal';return np.ascontiguousarray((ch[k][...,:3] if k in ch else np.stack([ch[k+'.'+c] for c in 'XYZ'],-1)).astype(np.float32))
    alb,nor=rgb(pre+'.Denoising Albedo'),nrm();r={}
    names=sorted({k.split('Combined_')[1].split('.')[0] for k in ks if 'Combined_' in k})
    for g in names:r[g]=limpa(rgb(pre+'.Combined_'+g),alb,nor)
    def um(s):
        k=[k for k in ks if k.startswith(pre+'.'+s)][0];a=ch[k];return a if a.ndim==2 else a[...,0]
    z=um('Depth');i=um([k for k in('Object Index','IndexOB') if any(x.startswith(pre+'.'+k) for x in ks)][0]);return r,z,i
QUENTE=np.array([1,.66,.38]);FOGO=np.array([1,.42,.13]);MIX={'ceu':(1,(1,1,1)),'sala':(1,QUENTE),'cozinha':(1,QUENTE),'suite':(1,QUENTE),'adega':(1,(1,.60,.30)),'cinema':(1,QUENTE),'tela':(1,(.5,.75,1)),'fora':(1,QUENTE),'piscina':(1,(.55,.9,1)),'fogo':(1,FOGO)}
def aces(c):
    c=c*.9;return np.clip((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0,1)**(1/2.2)
if __name__=='__main__':
    from PIL import Image
    r,z,i=grupos(sys.argv[1]);t=sum(v*MIX[g][0]*np.array(MIX[g][1]) for g,v in r.items());ex=float(sys.argv[2]) if len(sys.argv)>2 else 1
    Image.fromarray((aces(t*ex)*255).astype('uint8')).save(sys.argv[1]+'.png');print({g:[round(float(v.mean()),4),round(float(np.percentile(v,99.7)),2)] for g,v in r.items()})
