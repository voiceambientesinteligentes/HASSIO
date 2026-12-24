import sys,numpy as np,os
os.environ['OPENCV_IO_ENABLE_OPENEXR']='1'
import cv2,OpenEXR
def le(n):
    c=OpenEXR.File('out/'+n+'.exr').channels();return (c['RGBA'] if 'RGBA' in c else c['RGB']).pixels[...,:3].astype(np.float32)
def aces(x):
    a=np.array([[.59719,.35458,.04823],[.076,.90834,.01566],[.0284,.13383,.83777]]);b=np.array([[1.60475,-.53108,-.07367],[-.10208,1.10813,-.00605],[-.00327,-.07276,1.07602]]);v=x@a.T;v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081);return np.clip(v@b.T,0,1)
def revela(x,ev,wb=(1,1,1),sem=0,grao=.006):
    x=x*2**ev*np.array(wb);h,w=x.shape[:2];s=cv2.resize(np.minimum(x,12),(w//4,h//4),interpolation=cv2.INTER_AREA).astype(np.float32);g=.6*cv2.GaussianBlur(s,(0,0),w/4*.012)+.4*cv2.GaussianBlur(s,(0,0),w/4*.05);g=cv2.resize(g,(w,h));x=x*.93+g*.07*np.array([1.12,1,.9])
    yy,xx=np.mgrid[0:h,0:w];r=((xx/w-.5)**2*.8+(yy/h-.5)**2*.9);x=x*(1-.75*r)[...,None];y=aces(x);y=np.where(y<=.0031308,y*12.92,1.055*np.maximum(y,1e-6)**(1/2.4)-.055)
    l=y.mean(-1,keepdims=True);y=l+(y-l)*.90;y=y*.975+.012*np.array([.9,1,1.15]);n=np.random.default_rng(sem).normal(0,1,(h,w)).astype(np.float32);n=cv2.GaussianBlur(n,(0,0),.7)*1.6;return (np.clip(y+n[...,None]*grao*(1-.5*l),0,1)*255).astype(np.uint8)
if __name__=='__main__':
    for a in sys.argv[1:]:
        n,ev=a.split(':')[:2];wb=[float(v) for v in a.split(':')[2].split(',')] if a.count(':')>1 else (1,1,1);x=le(n);print(n,np.median(x),np.percentile(x,90));cv2.imwrite('out/'+n+'.png',revela(x,float(ev),wb)[...,::-1])
