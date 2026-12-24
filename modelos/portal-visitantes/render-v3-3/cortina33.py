"""python cortina.py pasta fmt: separa o tecido (dobras) do que se vê através dele, no plano de cada cortina"""
import sys,json;sys.path.insert(0,'/home/user/cine');sys.path.insert(0,'/home/user/filme');sys_a=sys.argv[:];import pos;from pos import *;from PIL import Image
from scipy.ndimage import map_coordinates,gaussian_filter1d,median_filter,gaussian_filter
D='web33';F=sys.argv[1];sys.argv=['x',F,'_'];import pack33;pos.le=pack33.le;J=json.load(open(f's33/ext{F}c.json'));c,_,_=grupos(f'ext{F}c');h,w=c['sala'].shape[:2];Mi=np.linalg.inv(np.array(J['m']));tf=J['tf']
K=np.asarray(Image.open(f's33/masc{F}.png').convert('L'),np.float32)/255
lum=lambda a:np.maximum(a,0)@np.array([.3,.59,.11]);PX=56 if F=='p' else 76;M=4
Q=[('sala',-8.95,-1.05,.32,.02,6.5),('cozinha',-.83,5.85,1.75,.02,3.2),('suite',-.73,10.45,-.5,3.62,6.7),('cinema',-6.45,1.45,1.8,7.04,10.1)]
R=[];x=0
for g,x0,x1,y,z0,z1 in Q:
    nx,nz=int((x1-x0)*PX),int((z1-z0)*PX);X,Z=np.meshgrid(x0+(np.arange(nx)+.5)/nx*(x1-x0),z1-(np.arange(nz)+.5)/nz*(z1-z0));P=np.stack([X,np.full_like(X,y),Z,np.ones_like(X)],-1)@Mi.T;k=-P[...,2]
    u=(P[...,0]/k/tf-J['dx']+.5)*w-.5;v=(.5-(P[...,1]/k/tf-J['dy'])*w/h)*h-.5;s=lambda a:map_coordinates(a,[v,u],order=1,mode='nearest')
    m=s(K);m=np.where(m>.97,1.,0.)+1e-5;f=s(lum(c['sala']+c['cozinha']+c['suite']+c['cinema']+c['tela']+c['fogo']));a=s(lum(c['ceu']+c['fora']))
    def enche(a):
        b=a*m;s1=gaussian_filter1d(b,.08*PX,axis=1)/gaussian_filter1d(m,.08*PX,axis=1);n=gaussian_filter(m,.25*PX);s2=gaussian_filter(b,.25*PX)/n;q=gaussian_filter1d(m,.08*PX,axis=1)>.02;return np.where(m>.5,a,np.where(q,s1,s2))
    f,a=enche(f),enche(a);d=f/(gaussian_filter1d(f,.16*PX,axis=1,mode='nearest')+1e-5);d=median_filter(d,(int(1.3*PX)|1,1),mode='nearest');d=np.clip(d,.5,1.5);R.append((g,f/d,d,a/np.clip(gaussian_filter1d(a,.16*PX,axis=1,mode='nearest')*0+1,.5,1.5),(x0,x1,y,z0,z1),float(d.std()),float(m.mean())))
# atlas em duas linhas
lin=[(0,1),(2,3)];tw=max(sum(R[i][1].shape[1]+2*M for i in l) for l in lin);th=sum(max(R[i][1].shape[0] for i in l)+2*M for l in lin);A=np.zeros((th,tw,3));ret=[0]*4
kf=.35/np.percentile(np.concatenate([r[1].ravel() for r in R]),80);ka=.35/np.percentile(np.concatenate([r[3].ravel() for r in R]),80)
e=lambda x:(x/(x+1))**(1/2.2);oy=0
for l in lin:
    ox=0
    for i in l:
        g,f,d,a,q,_,_=R[i];B=np.stack([e(f*kf),d/2,e(a*ka)],-1);B=np.pad(B,((M,M),(M,M),(0,0)),'edge');A[oy:oy+B.shape[0],ox:ox+B.shape[1]]=B;ret[i]=[round(v,6) for v in((ox+M)/tw,(oy+M)/th,f.shape[1]/tw,f.shape[0]/th)];ox+=B.shape[1]
    oy+=max(R[i][1].shape[0] for i in l)+2*M
Image.fromarray((np.clip(A,0,1)*255+.5).astype('uint8')).save(f'{D}/c33-ext{F}-pano.webp',lossless=True,method=6)
Image.fromarray((K*255).astype('uint8')).convert('RGB').save(f'{D}/c33-ext{F}-tecido.webp',quality=85,method=6)
p=f'{D}/ext{F}.json';I=json.load(open(p));I['pano']={'kf':float(kf),'ka':float(ka),'r':ret,'q':[r[4] for r in R]};json.dump(I,open(p,'w'));print([(r[0],round(r[5],3),round(r[6],2)) for r in R],A.shape)
