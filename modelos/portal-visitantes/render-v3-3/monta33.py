import sys,json,os,subprocess,numpy as np,cv2,OpenEXR,rev
sys.path.insert(0,'.');import cam as CM
D=sys.argv[1] if len(sys.argv)>1 else 'q';PASSO=int(sys.argv[2]) if len(sys.argv)>2 else 3;OUT=sys.argv[3] if len(sys.argv)>3 else 'amostra.mp4'
M=json.load(open(D+'/cam.json'))
def rgb(f):return OpenEXR.File(f'{D}/f{f:03d}.exr').channels()['RGBA'].pixels[...,:3].astype(np.float32)
def dep(f):
    p=[p for p in OpenEXR.File(f'{D}/z{f:03d}.exr',separate_channels=True).parts if p.name().endswith('Depth')][0];return np.minimum(list(p.channels.values())[0].pixels.astype(np.float32),3000)
def R(q):
    w,x,y,z=q;return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def C(f):m=M[str(f)];return np.array(m['p']),R(m['q']),m['mm']
def raio(h,w,mm):
    f=h*mm/36.;yy,xx=np.mgrid[0:h,0:w].astype(np.float32);return np.stack([(xx+.5-w/2)/f,-(yy+.5-h/2)/f,-np.ones_like(xx)],-1),f
def leva(I,Z,a,t):
    """traz a imagem da câmera a para a câmera t (profundidade avaliada na vista t por varredura para a frente)"""
    h,w=Z.shape;pa,Ra,ma=C(a);pt,Rt,mt=C(t);r,_=raio(h,w,ma);P=(r*Z[...,None])@Ra.T+pa;q=(P-pt)@Rt;zt=-q[...,2];_,ft=raio(h,w,mt);u=q[...,0]/zt*ft+w/2-.5;v=-q[...,1]/zt*ft+h/2-.5
    ok=(zt>.05)&(u>-1)&(u<w)&(v>-1)&(v<h);iu=np.round(u[ok]).astype(int).clip(0,w-1);iv=np.round(v[ok]).astype(int).clip(0,h-1);zz=zt[ok];o=np.argsort(-zz);B=np.full((h,w),1e9,np.float32);B[iv[o],iu[o]]=zz[o]
    B=np.minimum(B,cv2.erode(B,np.ones((2,2)))) ;fu=B>=1e8
    if fu.any():
        k=cv2.erode(B,np.ones((3,3)));B=np.where(fu,k,B);fu=B>=1e8
        B=np.where(fu,np.float32(50),B)
    r,_=raio(h,w,mt);P=(r*B[...,None])@Rt.T+pt;q=(P-pa)@Ra;za=np.maximum(-q[...,2],1e-3);_,fa=raio(h,w,ma);u=(q[...,0]/za*fa+w/2-.5).astype(np.float32);v=(-q[...,1]/za*fa+h/2-.5).astype(np.float32)
    J=cv2.remap(I,u,v,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);Zs=cv2.remap(Z,u,v,cv2.INTER_NEAREST,borderMode=cv2.BORDER_REPLICATE)
    c=np.exp(-((np.abs(Zs-za)/np.maximum(za,.1))/.03)**2);c=c*((u>=0)&(u<w-1)&(v>=0)&(v<h-1));c=np.where(fu,0,c).astype(np.float32);return np.maximum(J,0),cv2.GaussianBlur(cv2.erode(c,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11))),(0,0),1.8)
def ev(s):return float(np.interp(s,[0,3.2,6,9.5,12],[1.05,.85,.65,.55,.45]))
def wb(s):k=float(np.interp(s,[2.5,6],[0,1]));return (1-.08*k,1,1+.12*k)
if __name__=='__main__':
    fr=[f for f in range(0,CM.NF+1,PASSO) if os.path.exists(f'{D}/f{f:03d}.exr') and os.path.exists(f'{D}/z{f:03d}.exr')];W,H=(720,1280)
    ff=subprocess.Popen(f'ffmpeg -y -loglevel error -f rawvideo -pix_fmt rgb24 -s {W}x{H} -r {CM.FPS} -i - -c:v libx264 -preset slow -crf 19 -pix_fmt yuv420p -movflags +faststart {OUT}'.split(),stdin=subprocess.PIPE)
    ant=None
    for n in range(len(fr)):
        a=fr[n];Ia,Za=(ant if ant else (rgb(a),dep(a)));b=fr[n+1] if n+1<len(fr) and fr[n+1]-a==PASSO else None
        if b:ant=(rgb(b),dep(b))
        for t in range(a,b or a+1):
            if t==a:X=Ia
            else:
                k=(t-a)/PASSO;A,ca=leva(Ia,Za,a,t);B,cb=leva(*ant,b,t);wa=(1-k)*ca+1e-4*(1-k);w2=k*cb+1e-4*k;X=(np.log1p(A)*wa[...,None]+np.log1p(B)*w2[...,None])/(wa+w2)[...,None];X=np.expm1(X)
            s=t/CM.FPS;X=cv2.resize(X.astype(np.float32),(W,H),interpolation=cv2.INTER_LANCZOS4);X=np.maximum(X,0);g=cv2.GaussianBlur(np.log1p(X),(0,0),1.3);X=np.maximum(np.expm1(np.log1p(X)+.45*(np.log1p(X)-g)),0)
            ff.stdin.write(rev.revela(X.astype(np.float32),ev(s),wb(s),t,.007).tobytes())
        if not b:ant=None
    ff.stdin.close();ff.wait();print('ok',len(fr))
