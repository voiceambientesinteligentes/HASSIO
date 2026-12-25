import sys,json;sys.path.insert(0,'.');import cam33 as M
fmt,modo=sys.argv[1:3];F=[]
if modo=='paradas':
    for k,(p,a,mm) in M.PARA[fmt].items():F.append(dict(n=fmt+k,p=p,a=a,mm=mm,foco=25 if k=='ext' else 5))
else:
    T=M.MEIO[modo][0]
    for i in range(int(sys.argv[3])):t=T*(i+.5)/int(sys.argv[3]) if len(sys.argv)<5 else float(sys.argv[4])+(float(sys.argv[5])-float(sys.argv[4]))*i/(int(sys.argv[3])-1);p,a,mm=M.em(modo,fmt,t);F.append(dict(n=f'e{i:02d}',p=p,a=a,mm=mm,f=8))
print(json.dumps(dict(coz=int('cozinha' in modo and modo!='sala-cozinha'),ceu=.35,spp=24 if modo=='paradas' else 6,res=([360,640] if modo=='paradas' else [225,400]) if fmt=='p' else [640,360],fotos=F)))
