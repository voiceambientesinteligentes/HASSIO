# caminho único da câmera: fachada, sala, cozinha
import math
K=[(0,(-5.2,-20.5,1.75),(-4.2,0,2.9),30),(.20,(-4.6,-13.2,1.65),(-4.3,1,2.5),28.5),(.40,(-4.0,-3.2,1.55),(-4.9,6,2.0),26),(.53,(-3.92,.9,1.55),(-5.4,6.2,1.7),24),(.66,(-3.75,3.5,1.55),(-2.2,8.0,1.55),24),(.78,(-2.6,5.8,1.55),(1.5,6.9,1.45),24),(.89,(-.75,6.45,1.55),(3.4,5.2,1.35),24),(1,(.35,6.5,1.55),(4.3,3.3,1.2),24)]
def _s(t,i,a,b):
    # hermite monotônico simples (Catmull-Rom não uniforme)
    n=len(K);k0,k1=K[i],K[i+1];h=k1[0]-k0[0];u=(t-k0[0])/h
    def tan(j):
        if j==0 or j==n-1:return 0. if j==n-1 else (g(1)-g(0))/(K[1][0]-K[0][0])
        return (g(j+1)-g(j-1))/(K[j+1][0]-K[j-1][0])
    g=lambda j:K[j][a][b] if b is not None else K[j][a]
    m0,m1=tan(i)*h,tan(i+1)*h;p0,p1=g(i),g(i+1);return (2*u**3-3*u*u+1)*p0+(u**3-2*u*u+u)*m0+(-2*u**3+3*u*u)*p1+(u**3-u*u)*m1
def em(t):
    t=min(1,max(0,t));i=min(len(K)-2,max(j for j in range(len(K)) if K[j][0]<=t));q=9.6*t
    b=lambda f,s:math.sin(q*f+s)*.6+math.sin(q*f*1.7+s*2)*.4   # respiro de steadicam
    p=[_s(t,i,1,c)+(.012,.012,.010)[c]*b(1.3,c*2) for c in range(3)];a=[_s(t,i,2,c)+(.03,.02,.03)[c]*b(1.1,c+1) for c in range(3)];return p,a,_s(t,i,3,None)

SEG=12.;FPS=24;NF=int(SEG*FPS)
_T=[(0,0),(3.6,.36),(6.3,.55),(9.1,.77),(SEG,1.)]
def tempo(s):
    s=min(SEG,max(0,s));n=len(_T);d=[(_T[i+1][1]-_T[i][1])/(_T[i+1][0]-_T[i][0]) for i in range(n-1)];m=[d[0]*.55]+[2*d[i-1]*d[i]/(d[i-1]+d[i]) for i in range(1,n-1)]+[0]
    i=min(n-2,max(j for j in range(n) if _T[j][0]<=s));h=_T[i+1][0]-_T[i][0];u=(s-_T[i][0])/h
    return (2*u**3-3*u*u+1)*_T[i][1]+(u**3-2*u*u+u)*h*m[i]+(-2*u**3+3*u*u)*_T[i+1][1]+(u**3-u*u)*h*m[i+1]
