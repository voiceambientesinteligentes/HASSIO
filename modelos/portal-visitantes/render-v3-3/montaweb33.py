"""python montaweb33.py formato [trecho...]: completa os quadros, revela e grava o trecho de ida e o de volta"""
import sys,json,os,subprocess,numpy as np,cv2,OpenEXR,rev
_a=sys.argv;sys.argv=['x'];import cam33 as CM,monta33 as MM;sys.argv=_a
FM=sys.argv[1];D='q33/'+FM+'/';META=json.load(open(D+'cam.json'));PASSO=6;W,H=(720,1280) if FM=='p' else (1280,720)
EV={'ext':1.0,'sala':.65,'cozinha':.1,'suite':.5,'cinema':1.2};CRF=os.environ.get('CRF','26')
def rgb(s,f):return OpenEXR.File(f'{D}f-{s}-{f:03d}.exr').channels()['RGBA'].pixels[...,:3].astype(np.float32)
def dep(s,f):
    p=[p for p in OpenEXR.File(f'{D}z-{s}-{f:03d}.exr',separate_channels=True).parts if p.name().endswith('Depth')][0];return np.minimum(list(p.channels.values())[0].pixels.astype(np.float32),3000)
def look(x,ev,wb):
    y=rev.aces(x*2**ev*wb);y=np.where(y<=.0031308,y*12.92,1.055*np.maximum(y,1e-6)**(1/2.4)-.055);l=y.mean(-1,keepdims=True);return (np.clip((l+(y-l)*.9)*.975+.012*np.array([.9,1,1.15]),0,1)*255+.5).astype(np.uint8)
def luz(s,t):
    T=CM.MEIO[s][0];a,b=s.split('-');q=np.array([.92,1,1.12]);u=np.ones(3)
    if s=='ext-sala':k=np.interp(t,[1.5,5.2],[0,1]);w=u+(q-u)*k;e=np.interp(t,[0,3,5,6],[1.0,.9,.7,.65])
    elif s in CM.DIRETO:
        # do lado de fora a exposição sobe um pouco, para a noite não ficar escura
        k=np.interp(t,[1.5,T*.8],[0,1]) if a=='ext' else 1;w=u+(q-u)*k;m=[x[0] for x in CM.MEIO[s][1]];e=np.interp(t,[0]+m+[T],[EV[a]]+{'ext-cozinha':[.95,.5,.15],'ext-suite':[.95,.65],'ext-cinema':[1.0,1.1,1.2],'sala-cinema':[.7,.9,1.1,1.2],'suite-cozinha':[.55,.75,.45,.15],'cinema-cozinha':[1.2,1.1,.9,.45,.15]}[s]+[EV[b]])
    elif s=='suite-cinema':w=q;e=np.interp(t,[0,1.6,3.0,4.6,6.2,7],[.5,.55,.9,1.05,1.2,1.2])
    else:w=q;e=np.interp(t,[0,T],[EV[a],EV[b]])
    return float(e),w
def enc(n):return subprocess.Popen(f'ffmpeg -y -loglevel error -f rawvideo -pix_fmt rgb24 -s {W}x{H} -r {CM.FPS} -i - -vf scale=out_color_matrix=bt709:out_range=tv -c:v libx264 -preset slower -crf {CRF} -profile:v high -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart -an {n}'.split(),stdin=subprocess.PIPE)
for s in sys.argv[2:] or CM.SEGS:
    a_,b_=s.split('-');n=CM.nf(s);fr=[f for f in range(n+1) if os.path.exists(f'{D}f-{s}-{f:03d}.exr') and os.path.exists(f'{D}z-{s}-{f:03d}.exr')];Q=[];MM.C=lambda f:(np.array(META[f'{s}{f}']['p']),MM.R(META[f'{s}{f}']['q']),META[f'{s}{f}']['mm']);ant=(rgb(s,0),dep(s,0))
    for i,a in enumerate(fr):
        Ia,Za=ant;b=fr[i+1] if i+1<len(fr) else None
        if b:ant=(rgb(s,b),dep(s,b))
        for t in range(a,b or a+1):
            X=Ia
            if t!=a:
                k=(t-a)/(b-a);A,ca=MM.leva(Ia,Za,a,t);B,cb=MM.leva(*ant,b,t);wa=(1-k)*ca+1e-4*(1-k);w2=k*cb+1e-4*k;X=np.expm1((np.log1p(A)*wa[...,None]+np.log1p(B)*w2[...,None])/(wa+w2)[...,None])
            X=np.maximum(cv2.resize(X.astype(np.float32),(W,H),interpolation=cv2.INTER_LANCZOS4),0);g=cv2.GaussianBlur(np.log1p(X),(0,0),1.3);X=np.maximum(np.expm1(np.log1p(X)+.45*(np.log1p(X)-g)),0);e,w=luz(s,t/CM.FPS);Q.append(look(X,e,w))
    for nome,ordem in((f'{a_}-{b_}',Q),(f'{b_}-{a_}',Q[::-1])):
        p=enc(f'web33/c33-{FM}-{nome}.mp4');[p.stdin.write(q.tobytes()) for q in ordem];p.stdin.close();p.wait();print(nome,len(ordem),os.path.getsize(f'web33/c33-{FM}-{nome}.mp4')//1000,'KB',flush=True)
