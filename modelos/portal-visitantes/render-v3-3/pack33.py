"""python pack33.py formato [paradas]: camadas, mapa de profundidade, pontos e cortinas da V.3.3 em web33/"""
import sys,json,os;sys.path.insert(0,'/home/user/cine');import pos;from pos import *;from PIL import Image,ImageDraw
import rev
def le(n):
    f=OpenEXR.File('/home/user/filme/s33/'+n+'.exr');ch={}
    for p in f.parts:
        for k,v in p.channels.items():ch[k]=v.pixels
    return ch
pos.le=le;F=sys.argv[1];D='web33';os.makedirs(D,exist_ok=True)
EV={'ext':1.0,'sala':.65,'cozinha':.1,'suite':.5,'cinema':1.2};WB=lambda t:np.array([1,1,1] if t=='ext' else [.92,1,1.12])
def look(x,t):
    y=rev.aces(x*2**EV[t]*WB(t));y=np.where(y<=.0031308,y*12.92,1.055*np.maximum(y,1e-6)**(1/2.4)-.055);l=y.mean(-1,keepdims=True);return np.clip((l+(y-l)*.9)*.975+.012*np.array([.9,1,1.15]),0,1)
def salva(a,nome,q,meio=False):
    a=np.maximum(a,0);lum=a.max(-1);nz=lum[lum>1e-4];k=float(np.clip(.35/max(np.percentile(nz,90) if nz.size else 1,1e-3),.3,60));x=a*k;e=(x/(x+1))**(1/2.2);I=Image.fromarray((np.clip(e,0,1)*255+.5).astype('uint8'));I=I.resize((I.width*2//3,I.height*2//3),Image.LANCZOS) if meio else I;I.save(f'{D}/{nome}.webp',use_sharp_yuv=True,quality=q,method=6);return k
def faz(T):
    J=json.load(open(f's33/{T}{F}.json'));r,z,ix=grupos(T+F);h,w=z.shape;M=np.array(J['m']);Mi=np.linalg.inv(M);tf=J['tf']
    def proj(p):c=Mi@np.array([*p,1]);k=-c[2];return ((c[0]/k/tf+.5)*w,(.5-c[1]/k/tf*w/h)*h)
    def mundo(u,v,d):x=(u-.5)*tf*d;y=(.5-v)*h/w*tf*d;return (np.stack([x,y,-d,np.ones_like(d)],-1)@M.T)[...,:3]
    so=lambda *g:sum(r[k] for k in r if k not in g)
    if T=='ext':S={'ceu':r['ceu'],'sala':r['sala']+r['fogo'],'cozinha':r['cozinha'],'suite':r['suite'],'adega':r['adega'],'cinema':r['cinema']+r['tela'],'fora':r['fora'],'piscina':r['piscina']}
    elif T=='cozinha':S={'amb':so('cozinha','sala'),'cozinha':r['cozinha'],'sala':r['sala']}
    elif T=='cinema':S={'amb':so('cinema','tela'),'cinema':r['cinema'],'tela':r['tela']}
    else:S={'amb':so(T),T:r[T]}
    total=sum(S.values())
    if T=='ext' and os.path.exists(f's33/ext{F}c.exr'):c,_,_=grupos(f'ext{F}c');S['fechada']=c['sala']+c['fogo']+c['cozinha']+c['suite']+c['cinema']+c['tela']
    G={g:salva(a,f'c33-{T}{F}-{g}',{'amb':80}.get(g,88 if g not in('ceu','sala','suite','fora','cinema','cozinha') else 91),T=='ext' and g in('adega','piscina','cinema')) for g,a in S.items()}
    Image.fromarray((look(total,T)*255).astype('uint8')).save(f'/tmp/v-{T}{F}.jpg',quality=92)
    zz=np.minimum(z,1e4);zn=float(np.percentile(zz,.5));dis=np.clip(zn/zz,0,1);room=Image.new('L',(w,h),0)
    if T=='ext':
        for v,pts in((40,[(-9.1,0,0),(-1,0,0),(-1,0,6.6),(-9.1,0,6.6)]),(80,[(-.9,1.5,0),(5.95,1.5,0),(5.95,1.5,3.25),(-.9,1.5,3.25)]),(160,[(6.05,1.5,0),(9.6,1.5,0),(9.6,1.5,3.25),(6.05,1.5,3.25)]),(200,[(-6.6,1.5,7),(1.6,1.5,7),(1.6,1.5,10.15),(-6.6,1.5,10.15)]),(120,[(-.85,-.8,3.6),(10.6,-.8,3.6),(10.6,-.8,6.75),(-.85,-.8,6.75)])):ImageDraw.Draw(room).polygon([proj(p) for p in pts],fill=v)
    ixr=np.round(ix);msk=np.where(ixr==1,128,0) if T=='ext' else np.where(ixr==4,255,0)
    Image.fromarray(np.stack([dis*255,np.array(room),msk],-1).astype('uint8')).resize((w//2,h//2),0).save(f'{D}/c33-{T}{F}-mapa.png',optimize=True)
    info={'W':w,'H':h,'m':[round(float(x),5) for x in Mi.T.flatten()],'tf':float(tf),'dx':0,'dy':0,'zn':zn,'g':{k:round(v,4) for k,v in G.items()}}
    if T=='cinema':info['tv']=[[round(c/s,5) for c,s in zip(proj(p),(w,h))] for p in[(-5.85,7.85,9.65),(.85,7.85,9.65),(.85,7.85,7.75),(-5.85,7.85,7.75)]]
    if T=='ext':
        R=np.random.default_rng(3);im=look(total,T);l=im.max(-1);gy,gx=np.gradient(l);p=(np.hypot(gx,gy)*3+l*.35+.02)*(z<60)*np.where(ixr==1,.35,1);p=p.ravel();n=26000;k=R.choice(p.size,n,False,p/p.sum());v,u=np.unravel_index(k,(h,w));P=mundo((u+.5)/w,(v+.5)/h,z[v,u]);b=np.zeros(n,dtype=[('p','<i2',3),('c','u1',4)]);b['p']=np.clip(P*200,-32000,32000);b['c'][:,:3]=im[v,u]*255;b['c'][:,3]=R.integers(0,255,n);b.tofile(f'{D}/c33-{F}-pontos.bin')
    json.dump(info,open(f'{D}/{T}{F}.json','w'));print(T,F,G)
if __name__=='__main__':
    for t in sys.argv[2:] or ['ext','sala','cozinha','suite','cinema']:faz(t)
