"""python pack.py pasta exr toma fmt [exr_cortina]"""
import sys,json;sys.argv0=sys.argv;from pos import *;from PIL import Image,ImageDraw
D,E,T,F=sys.argv[1:5];FE=sys.argv[5] if len(sys.argv)>5 else None
J=json.load(open(E+'.json'));r,z,ix=grupos(E);h,w=z.shape;M=np.array(J['m']);Mi=np.linalg.inv(M);tf=2*np.tan(np.radians(J['fov'])/2)
def proj(p):
    c=Mi@np.array([*p,1]);k=-c[2];return ((c[0]/k/tf-J['dx']+.5)*w,(.5-(c[1]/k/tf-J['dy'])*w/h)*h)
def mundo(u,v,d):
    x=(u-.5+J['dx'])*tf*d;y=((.5-v)*h/w+J['dy'])*tf*d;P=np.stack([x,y,-d,np.ones_like(d)],-1);return (P@M.T)[...,:3]
def conserta(R):
    """as duas lajes se encostam no mesmo plano (y=-2.6) e a sobra saiu preta: copia a laje vizinha, 1 m ao lado"""
    P=[proj((x,-2.6,t)) for x in(-1.46,-.54) for t in(6.70,7.0)];x0,x1=int(min(p[0] for p in P))-1,int(max(p[0] for p in P))+2;y0,y1=int(min(p[1] for p in P))-1,int(max(p[1] for p in P))+2
    cam=M[:3,3];jj,ii=np.mgrid[y0:y1,x0:x1];d=mundo((ii+.5)/w,(jj+.5)/h,np.ones(ii.shape))-cam;k=(-2.6-cam[1])/d[...,1];X=cam[0]+d[...,0]*k;Z=cam[2]+d[...,2]*k
    ok=(X>-1.45)&(X<-.555)&(Z>6.715)&(Z<6.975)
    for j,i in zip(*np.nonzero(ok)):
        u,v=proj((X[j,i]-.95,-2.6,Z[j,i]));u,v=int(u),int(v)
        for g in R:R[g][y0+j,x0+i]=R[g][v,u]
if T=='ext':r={g:np.array(v) for g,v in r.items()};conserta(r)
q,fg=np.array(QUENTE),np.array(FOGO)
if T=='ext':S={g:r[g] for g in('ceu','sala','cozinha','suite','adega','cinema','tela','fora','piscina','fogo')}
elif T=='sala':S={'amb':r['ceu']*3+r['fora']*q+r['piscina']*np.array([.55,.9,1]),'sala':r['sala'],'tela':r['tela'],'fogo':r['fogo']}
elif T=='suite':S={'amb':r['ceu']*4+r['fora']*q+r['piscina']*np.array([.55,.9,1]),'suite':r['suite']}
else:S={'cinema':r['cinema'],'tela':r['tela']}
if FE:
    c,_,_=grupos(FE);c={g:np.array(v) for g,v in c.items()};conserta(c);S['fechada']=c['sala']+c['cozinha']+c['suite']+c['cinema']+c['tela']*.4
G={}
for g,a in S.items():
    a=np.maximum(a,0);lum=a.max(-1);nz=lum[lum>1e-4];k=float(np.clip(.35/max(np.percentile(nz,93) if nz.size else 1,1e-3),.3,40));x=a*k;e=(x/(x+1))**(1/2.2);I=Image.fromarray((np.clip(e,0,1)*255+.5).astype('uint8'));menor=T=='ext' and g not in('ceu','sala','suite','fora','fechada');I=I.resize((w*2//3,h*2//3),Image.LANCZOS) if menor and w>=1000 else I;I.save(f'{D}/c32-{T}{F}-{g}.webp',use_sharp_yuv=True,quality=93 if g in('ceu','sala','suite','fora','cinema') else 88,method=6);G[g]=k
zz=np.minimum(z,1e4);zn=float(np.percentile(zz,.5));dis=np.clip(zn/zz,0,1)
def pol(im,pts,val):ImageDraw.Draw(im).polygon([proj(p) for p in pts],fill=val)
room=Image.new('L',(w,h),0);tel=np.zeros((h,w))
if T=='ext':
    for v,pts in((40,[(-9.1,0,0),(-1,0,0),(-1,0,6.6),(-9.1,0,6.6)]),(80,[(-.9,1.5,0),(5.95,1.5,0),(5.95,1.5,3.25),(-.9,1.5,3.25)]),(160,[(6.05,1.5,0),(9.6,1.5,0),(9.6,1.5,3.25),(6.05,1.5,3.25)]),(200,[(-6.6,1.5,7),(1.6,1.5,7),(1.6,1.5,10.15),(-6.6,1.5,10.15)]),(120,[(-.85,-.8,3.6),(10.6,-.8,3.6),(10.6,-.8,6.75),(-.85,-.8,6.75)])):pol(room,pts,v)
m=np.stack([dis*255,np.array(room),np.where(np.round(ix)==1,128,np.where(np.round(ix)>=3,255,0))],-1).astype('uint8');mi=Image.fromarray(m).resize((w//2,h//2),0);mi.save(f'{D}/c32-{T}{F}-mapa.png',optimize=True)
info={'W':w,'H':h,'m':[round(float(x),5) for x in Mi.T.flatten()],'tf':float(tf),'dx':J['dx'],'dy':J['dy'],'zn':zn,'g':{k:round(v,4) for k,v in G.items()}}
tv={'ext':[(-6.06,7.485,2.94),(-3.94,7.485,2.94),(-3.94,7.485,1.79),(-6.06,7.485,1.79)],'sala':None,'cinema':[(-5.85,7.85,9.65),(.85,7.85,9.65),(.85,7.85,7.75),(-5.85,7.85,7.75)]};tv['sala']=tv['ext']
if T in tv:info['tv']=[[round(c/s,5) for c,s in zip(proj(p),(w,h))] for p in tv[T]]
if T=='ext':
    R=np.random.default_rng(3);cor=sum(v*MIX[g][0]*np.array(MIX[g][1]) for g,v in r.items());im=aces(cor*1.3);l=im.max(-1);gy,gx=np.gradient(l);p=(np.hypot(gx,gy)*3+l*.35+.02)*(z<60)*np.where(np.round(ix)==1,.35,1);p=p.ravel();n=26000;k=R.choice(p.size,n,False,p/p.sum());v,u=np.unravel_index(k,(h,w));P=mundo((u+.5)/w,(v+.5)/h,z[v,u]);b=np.zeros(n,dtype=[('p','<i2',3),('c','u1',4)]);b['p']=np.clip(P*200,-32000,32000);b['c'][:,:3]=im[v,u]*255;b['c'][:,3]=R.integers(0,255,n);b.tofile(f'{D}/c32-{F}-pontos.bin')
json.dump(info,open(f'{D}/{T}{F}.json','w'));print(T,F,G)
