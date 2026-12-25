import re,sys
TELAO=.9
SRC=open('/home/user/cine/casa_final.py').read().split('# ---------- câmeras ----------')[0]
def tr(a,b,n=1):
    global SRC
    if SRC.count(a)<1:raise SystemExit('NAO ACHEI: '+a[:70])
    SRC=SRC.replace(a,b) if n==0 else SRC.replace(a,b,n)
MATS='''
_IM={}
def tx(nome,arq,esc=2.,tinta=(1,1,1),sat=1.,claro=1.,rug=1.,bump=.15,coat=0,rot=(0,0,0),sheen=0,cor=None,sub=.012,mancha=.10):
    k=N(nome);v=k.pos((1/esc,)*3,rot)
    def im(s,cs):
        c=arq+s
        if c not in _IM:_IM[c]=bpy.data.images.load('/home/user/filme/tex/'+arq+'-'+s+'.webp')
        i=k.add('TexImage',projection='BOX',projection_blend=.12);i.image=_IM[c];i.image.colorspace_settings.name=cs;k.l(v,i.inputs[0]);return i.outputs[0]
    d=im('d','sRGB');h=k.add('HueSaturation');h.inputs['Saturation'].default_value=sat;h.inputs['Value'].default_value=claro;k.l(d,h.inputs['Color']);c=h.outputs[0]
    if cor:
        bw=k.add('RGBToBW');k.l(d,bw.inputs[0]);mr=k.add('MapRange');mr.inputs[1].default_value=cor[3];mr.inputs[2].default_value=cor[4];mr.inputs[3].default_value=.72;mr.inputs[4].default_value=1.12;k.l(bw.outputs[0],mr.inputs[0]);q=k.add('Mix',data_type='RGBA',blend_type='MULTIPLY');q.inputs[0].default_value=1;q.inputs[6].default_value=(*cor[:3],1);k.l(mr.outputs[0],q.inputs[7]);c=q.outputs[2]
    m=k.add('Mix',data_type='RGBA',blend_type='MULTIPLY');m.inputs[0].default_value=1;m.inputs[7].default_value=(*tinta,1);k.l(c,m.inputs[6]);c=m.outputs[2]
    p=k.pos();g=k.noise(p,.55,5,.6);w=k.rampa(g,[(.3,(1-mancha*2,)*3),(.7,(1,1,1))]);m=k.add('Mix',data_type='RGBA',blend_type='MULTIPLY');m.inputs[0].default_value=1;k.l(c,m.inputs[6]);k.l(w,m.inputs[7]);k.l(m.outputs[2],k.b.inputs['Base Color'])
    r=k.add('SeparateColor');k.l(im('r','Non-Color'),r.inputs[0]);a=k.add('Math',operation='MULTIPLY_ADD');a.inputs[1].default_value=rug;k.l(r.outputs[1],a.inputs[0]);sm=k.noise(p,3.1,6,.65);s2=k.add('Math',operation='MULTIPLY');s2.inputs[1].default_value=.10;k.l(sm,s2.inputs[0]);k.l(s2.outputs[0],a.inputs[2]);k.l(a.outputs[0],k.b.inputs['Roughness'])
    if bump:
        bw=k.add('RGBToBW');k.l(d,bw.inputs[0]);k.bump(bw.outputs[0],bump,sub)
    k.p(coat=coat,sheen=sheen);return k.m
H=math.radians(90)
BRANCO=tx('reboco','wall.plaster-white',3.4,rug=.85,bump=.05,cor=(.70,.665,.61,-.35,.55),mancha=.03)
TRAV=TRAVL=tx('pedra','wall.stone',2.1,(1,.95,.88),.55,1.12,.95,.5,sub=.02)
DECK=tx('deck','wall.concrete',2.4,(1,.96,.90),.4,.72,.55,.25)
NOG=tx('nogueira','wall.walnut',1.1,(.62,.52,.44),.9,.85,.75,.15);NOGX=tx('nogueira_x','wall.walnut',1.1,(.62,.52,.44),.9,.85,.75,.15,rot=(0,H,0))
SOFF=tx('forro','wall.oak',1.3,(.80,.64,.48),1.0,.95,.8,.15,rot=(0,0,H))
PISOM=CARV=tx('piso','floor.oak',2.4,(.80,.72,.62),.72,1.0,.62,.22,coat=.12)
MARM=marmore('calacatta',(.74,.725,.70),(.42,.39,.35),.16,.26,.016);MPRETO=marmore('nero',(.022,.021,.021),(.075,.068,.060),.13,.20,.0035)
LINHO=tx('linho','fabric.linen',.45,bump=.25,sheen=.25,cor=(.50,.45,.385,.2,.75),sub=.003);CREME=tx('boucle','floor.carpet-wool',.55,bump=.55,sheen=.3,cor=(.62,.575,.51,.1,.3),sub=.004)
AZUL=tx('veludo','fabric.velvet',.6,bump=.1,sheen=.8,cor=(.055,.075,.085,.05,.3),sub=.002);TERRA=tx('terracota','fabric.linen',.4,bump=.3,sheen=.2,cor=(.27,.125,.07,.2,.75),sub=.003)
TAPETE=tx('tapete','floor.carpet-wool',.9,bump=.9,sheen=.4,cor=(.46,.425,.375,.1,.3),sub=.008);COURO=tx('couro','fabric.leather',.7,(1,.9,.8),.8,1.6,.8,.2)
LENCOL=tx('lencol','fabric.linen',.5,bump=.18,sheen=.15,cor=(.74,.715,.67,.2,.75),sub=.002);BORDO=tx('parede_cinema','fabric.velvet',.8,bump=.12,sheen=.7,cor=(.060,.030,.022,.05,.3),sub=.002);CINZA=tx('carpete','floor.carpet-wool',.8,bump=.7,sheen=.3,cor=(.055,.048,.044,.1,.3),sub=.006)
OURO=liso('bronze',(.34,.235,.135),.34,1)
from mathutils import noise as _nz
'''
tr('# ---------- geometria ----------',MATS+'# ---------- geometria ----------')
# almofadas de verdade: cantos moles, estufado e rugas
FOFO='''
def _fofo_velho('''
tr('def fofo(',FOFO)
tr('def plano(p,mat','''def fofo(x0,x1,y0,y1,z0,z1,mat,r=.09,rot=0,infl=None):
    import bmesh
    c=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);h=[(x1-x0)/2,(y1-y0)/2,(z1-z0)/2];r=min(r,min(h)*.92);bm=bmesh.new();s=R.random()*50;big=sorted(h)[1]
    inf=(.018+.03*min(1,big*1.2)) if infl is None else infl
    n=[max(4,min(26,int(2*d/.045))) for d in h];cc={}
    def V(p):
        k=tuple(round(q,5) for q in p)
        if k in cc:return cc[k]
        q=Vector(p);i=Vector([max(-(h[a]-r),min(h[a]-r,q[a])) for a in range(3)]);d=q-i;d=d.normalized() if d.length>1e-6 else Vector((0,0,0));o=i+d*r
        u=[p[a]/h[a] for a in range(3)];w=1
        ax=max(range(3),key=lambda a:abs(d[a]));pf=1
        for a in range(3):
            if a!=ax:pf*=max(0,1-abs(u[a])**3)
        o=o+d*inf*pf;w=_nz.noise(o*5+Vector((s,0,0)))*.010+_nz.noise(o*13+Vector((0,s,0)))*.0035+_nz.noise(Vector((o.x*4,o.y*22,o.z*9+s)))*.0028;o=o+d*w
        cc[k]=bm.verts.new(o);return cc[k]
    for a in range(3):
        b,e=(a+1)%3,(a+2)%3
        for sg in(-1,1):
            for i in range(n[b]):
                for j in range(n[e]):
                    f=[]
                    for di,dj in((0,0),(1,0),(1,1),(0,1)):
                        p=[0,0,0];p[a]=sg*h[a];p[b]=-h[b]+2*h[b]*(i+di)/n[b];p[e]=-h[e]+2*h[e]*(j+dj)/n[e];f.append(V(p))
                    try:bm.faces.new(f if sg>0 else f[::-1])
                    except ValueError:pass
    me=bpy.data.meshes.new('fofo');bm.to_mesh(me);bm.free();me.shade_smooth();o=poe(bpy.data.objects.new('fofo',me),mat);o.location=c;o.rotation_euler=(0,0,rot);m=o.modifiers.new('s','SUBSURF');m.levels=0;m.render_levels=1;return o
def plano(p,mat''')
tr("LED=luz('led',14);LEDF=luz('led_forte',22)","LED=luz('led',3.2,(1,.66,.38));LEDF=luz('led_forte',20,(1,.82,.62))")
# passagem sala -> cozinha
tr('cx(-1.12,-.88,.0,8,0,3.6,BRANCO,0);','cx(-1.12,-.88,.0,5.3,0,3.6,BRANCO,0);cx(-1.12,-.88,7.3,8,0,3.6,BRANCO,0);cx(-1.12,-.88,5.3,7.3,2.75,3.6,BRANCO,0);cx(-1.17,-.83,5.24,5.30,0,2.75,NOG,.004);cx(-1.17,-.83,7.30,7.36,0,2.75,NOG,.004);cx(-1.17,-.83,5.24,7.36,2.75,2.81,NOG,.004);')
# folha de vidro aberta entre x=-5 e -3
tr('caixilho(-9,-1,0,0,6.55,4);','''plano([(-9,0,0),(-5,0,0),(-5,0,6.55),(-9,0,6.55)],VIDRO);plano([(-3,0,0),(-1,0,0),(-1,0,6.55),(-3,0,6.55)],VIDRO);plano([(-5,0,3.0),(-3,0,3.0),(-3,0,6.55),(-5,0,6.55)],VIDRO);plano([(-6.9,-.07,0),(-4.95,-.07,0),(-4.95,-.07,3.0),(-6.9,-.07,3.0)],VIDRO)
for x in(-9,-7,-5,-3,-1):cx(x-.022,x+.022,-.05,.05,0,6.55,PRETOM,.004)
for x in(-6.92,-4.95):cx(x-.02,x+.02,-.09,-.055,0,3.0,PRETOM,.003)
cx(-9,-1,-.05,.05,2.98,3.04,PRETOM,.004);cx(-9,-1,-.05,.05,0,.012,PRETOM,.002);cx(-9,-1,-.05,.05,6.5,6.55,PRETOM,.004)
''')
tr('cx(-7.4,-2.6,2.0,6.4,.007,.03,TAPETE,.01)','cx(-8.3,-4.45,1.2,5.9,.007,.028,TAPETE,.01)')
a=SRC.index("sofa(-6.6,-3.0,1.55,2.55,.03,CREME,'y0',3)");b=SRC.index('def poltrona(');SRC=SRC[:a]+'''sofa(-8.75,-7.65,2.0,5.6,.03,CREME,'x0',4,ped=OURO);sofa(-7.3,-5.3,.85,1.9,.03,CREME,'y0',2)
for y,m,r in((2.45,AZUL,.12),(2.85,LINHO,-.12),(5.2,TERRA,.1),(4.85,LINHO,-.15)):almof(-8.2,y,.76,m,math.pi/2+r,.5)
for x,m,r in((-6.95,TERRA,.15),(-5.7,AZUL,-.15)):almof(x,1.32,.76,m,math.pi+r,.5)
'''+SRC[b:]
tr('poltrona(-2.9,4.6,-1.9,AZUL);poltrona(-2.95,3.45,-1.35,AZUL)','')
tr('((-5.1,4.1,.62,.36,MARM),(-4.35,4.75,.42,.46,MPRETO))','((-6.35,3.55,.60,.34,MARM),(-6.0,4.35,.38,.44,MPRETO))')
tr("vaso(-5.25,4.2,.36,.085,.26,liso('ceram',(.55,.50,.44),.5));cx(-5.05,-4.75,3.8,4.0,.36,.39,TERRA,.004);cx(-5.03,-4.79,3.82,3.98,.39,.415,LENCOL,.004);vaso(-4.35,4.75,.46,.06,.13,OURO)",'')
tr('CARV,.006);fita(-2.1,-1.2,1.13+i*.29,1.145+i*.29,.38+i*.205-.085,\'sala\')','NOGX,.006)')
tr("cil(x,5.1,.15,1.95,2.18,OURO,.045,n=40);cil(x,5.1,.12,1.945,1.95,GLOBO,g='cozinha')","cil(x,5.1,.15,1.95,2.18,PRETOM,.045,n=48);cil(x,5.1,.12,1.945,1.95,GLOBO,g='cozinha')")
tr('vaso(3.9,5.2,.96,.09,.3,PRETO)','')
a=SRC.index('for r,z,dx in((1.25,4.55,0)');b=SRC.index("ponto(-5,3.9,4.2,55,'sala',.5)");SRC=SRC[:a]+SRC[b:]
# ---------- caminho até a suíte: escada, patamar e porta ----------
tr("cx(-1.12,-.88,.0,8,3.6,6.6,BRANCO,0);","cx(-1.12,-.88,.0,4.85,3.6,6.6,BRANCO,0);cx(-1.12,-.88,5.95,8,3.6,6.6,BRANCO,0);cx(-1.12,-.88,4.85,5.95,6.0,6.6,BRANCO,0);")
tr("cx(-1.0,-.78,-.8,6,3.6,6.75,BRANCO,0);","cx(-1.0,-.78,-.8,4.85,3.6,6.75,BRANCO,0);cx(-1.0,-.78,5.95,6,3.6,6.75,BRANCO,0);cx(-1.0,-.78,4.85,5.95,6.0,6.75,BRANCO,0);cx(-1.17,-.73,4.80,4.86,3.6,6.0,NOG,.004);cx(-1.17,-.73,5.94,6.0,3.6,6.0,NOG,.004);cx(-1.17,-.73,4.80,6.0,6.0,6.06,NOG,.004);")
a=SRC.index("for i in range(17):cx(-2.15,-1.13");b=SRC.index("# cozinha e jantar");SRC=SRC[:a]+"""for i in range(17):cx(-2.2,-1.13,1.15+i*.218,1.15+i*.218+.27,.20+i*.2-.06,.20+i*.2,NOGX,.006)
cx(-2.2,-1.12,4.82,6.15,3.50,3.606,NOGX,.006);plano([(-1.15,4.85,3.608),(-.75,4.85,3.608),(-.75,5.95,3.608),(-1.15,5.95,3.608)],CARV)
malha([(-2.23,1.1,.15),(-2.23,4.85,3.6),(-2.23,4.85,4.6),(-2.23,1.1,1.15)],[(0,1,2,3)],VIDRO);malha([(-2.23,4.85,3.6),(-2.23,6.15,3.6),(-2.23,6.15,4.6),(-2.23,4.85,4.6)],[(0,1,2,3)],VIDRO);malha([(-2.23,6.15,3.6),(-1.13,6.15,3.6),(-1.13,6.15,4.6),(-2.23,6.15,4.6)],[(0,1,2,3)],VIDRO)
for i in range(4):y=1.5+i*1.0;z=.2+(y-1.15)/.218*.2;spot(-1.18,y,z+.35,14,'sala',95,(-1.8,y,z-.2),.03)
"""+SRC[b:]
# vidros abertos: suíte (entre x=-.78 e 1.476) e cinema (vão do meio)
def porta(x0,x1,y,z0,z1,n,k):
    w=(x1-x0)/n;s=''
    for i in range(n):
        if i!=k:s+=f"plano([({x0+i*w},{y},{z0}),({x0+i*w+w},{y},{z0}),({x0+i*w+w},{y},{z1}),({x0+i*w},{y},{z1})],VIDRO);"
    q=k+1;s+=f"plano([({x0+q*w+.05},{y-.07},{z0}),({x0+q*w+w},{y-.07},{z0}),({x0+q*w+w},{y-.07},{z1}),({x0+q*w+.05},{y-.07},{z1})],VIDRO);"
    s+=f"\nfor i in range({n+1}):x={x0}+i*{w};cx(x-.022,x+.022,{y}-.05,{y}+.05,{z0},{z1},PRETOM,.004)\n"
    return s+f"cx({x0},{x1},{y}-.05,{y}+.05,{z0},{z0}+.012,PRETOM,.002);cx({x0},{x1},{y}-.05,{y}+.05,{z1}-.05,{z1},PRETOM,.004)\n"
tr("caixilho(-.78,10.5,-.8,3.6,6.72,5);",porta(-.78,10.5,-.8,3.6,6.72,5,0))
tr("caixilho(-6.5,1.5,1.5,7.0,10.12,4);","\n"+porta(-6.5,1.5,1.5,7.0,10.12,5,2))
# suíte: enxoval, cabeceira e bancada com medidas e materiais de verdade
tr("n0=len(S.collection.objects);poltrona(1.0,2.0,-.7,TERRA)","n0=len(S.collection.objects)")
tr("cil(X,3.0,.004,6.2,6.74,OURO,n=6);anel(X,3.6,5.75,.7,.02,.04,OURO);anel(X,3.6,5.74,.7,.015,.01,luz('anel3',18),'suite')","")
tr("for k in range(3):a=k*2.094;cil(X+math.cos(a)*.7,3.6+math.sin(a)*.7,.003,5.78,6.74,OURO,n=6)","")
tr("fofo(X-1.14,X+1.14,3.52,4.2,3.97,4.255,AZUL,.05)","manta(X-1.16,X+1.16,3.50,4.25,3.72,4.265)")
tr("banheira(8.9,1.7,3.61);",'''def manta(x0,x1,y0,y1,zb,zt):
    v=[];f=[];nx,ny=120,40;w=x1-x0;q=zt-zb-.05
    for i in range(nx+1):
        s=-q+(w+2*q)*i/nx
        for j in range(ny+1):
            y=y0+(y1-y0)*j/ny;d=_nz.noise(Vector((s*2.2,y*3,3)))*.022+_nz.noise(Vector((s*6,y*2,9)))*.010
            if s<0:p=(x0-.015-abs(d)*1.6,y+d,zt+s)
            elif s>w:p=(x1+.015+abs(d)*1.6,y+d,zt-(s-w))
            else:p=(x0+s,y+d*.6,zt+.012+d*.6)
            v.append(p)
    for i in range(nx):
        for j in range(ny):a=i*(ny+1)+j;f.append((a,a+ny+1,a+ny+2,a+1))
    o=malha(v,f,TERRA,suave=True);m=o.modifiers.new('e','SOLIDIFY');m.thickness=.012;m=o.modifiers.new('s','SUBSURF');m.levels=0;m.render_levels=1;return o
banheira(8.9,1.7,3.61);''')
SRC=SRC.replace("manta(X-1.16","globals()['_MANTA']=(X-1.16",1)
tr("banheira(8.9,1.7,3.61);","manta(*_MANTA);banheira(8.9,1.7,3.61);")
tr('laje(-1.4,11.6,-2.6,6.6,6.75,.36','laje(-1.4,11.6,-2.625,6.6,6.75,.36')
# só nos filmes que entram pela frente da cozinha: folha de vidro aberta entre x=-.88 e 1.38
if A.get('coz'):tr("caixilho(-.88,5.9,1.5,0,3.22,3);","plano([(1.38,1.5,0),(5.9,1.5,0),(5.9,1.5,3.22),(1.38,1.5,3.22)],VIDRO)\nfor x in(-.88,1.38,3.64,5.9):cx(x-.022,x+.022,1.45,1.55,0,3.22,PRETOM,.004)\ncx(-.88,5.9,1.45,1.55,0,.012,PRETOM,.002);cx(-.88,5.9,1.45,1.55,3.17,3.22,PRETOM,.004)\n")
# céu físico
a=SRC.index("w=bpy.data.worlds.new('ceu')");SRC=SRC[:a]+'''
w=bpy.data.worlds.new('ceu');S.world=w;w.use_nodes=True;w.lightgroup='ceu';t=w.node_tree;nn=t.nodes;bg=nn['Background'];sk=nn.new('ShaderNodeTexSky')
try:sk.sky_type='MULTIPLE_SCATTERING'
except Exception:sk.sky_type='NISHITA'
sk.sun_disc=False;sk.sun_elevation=math.radians(-1.2);sk.sun_rotation=math.radians(CEUROT);sk.altitude=30
for q,vv in(('aerosol_density',1.6),('dust_density',1.6),('air_density',1.0),('ozone_density',2.2)):
    try:setattr(sk,q,vv)
    except Exception:pass
tc=nn.new('ShaderNodeTexCoord');mp=nn.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1.1,1.1,6.5);mp.inputs['Rotation'].default_value=(.12,.05,0);t.links.new(tc.outputs['Generated'],mp.inputs[0])
nz=nn.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=1.9;nz.inputs['Detail'].default_value=11;nz.inputs['Roughness'].default_value=.60;nz.inputs['Distortion'].default_value=.35;t.links.new(mp.outputs[0],nz.inputs['Vector']);nr=nn.new('ShaderNodeValToRGB');nr.color_ramp.elements[0].position=.47;nr.color_ramp.elements[1].position=.78;nr.color_ramp.elements[1].color=(.55,.55,.55,1);t.links.new(nz.outputs[0],nr.inputs[0])
hs=nn.new('ShaderNodeHueSaturation');hs.inputs['Saturation'].default_value=.45;hs.inputs['Value'].default_value=1.5;t.links.new(sk.outputs[0],hs.inputs['Color'])
mx=nn.new('ShaderNodeMix');mx.data_type='RGBA';t.links.new(nr.outputs[0],mx.inputs[0]);t.links.new(sk.outputs[0],mx.inputs[6]);t.links.new(hs.outputs[0],mx.inputs[7]);t.links.new(mx.outputs[2],bg.inputs[0]);bg.inputs[1].default_value=CEU
'''
exec(compile(SRC,'casa33','exec'))
# ---------- móveis e objetos fotografados (Poly Haven, CC0) ----------
_G={}
def glb(n):
    if n in _G:return _G[n]
    antes=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath='/home/user/filme/glb/'+n+'.glb');bpy.context.view_layer.update();novos=[o for o in bpy.data.objects if o not in antes];L=[]
    for o in novos:
        if o.type=='MESH':L.append((o.data,o.matrix_world.copy()))
    for o in novos:bpy.data.objects.remove(o)
    _G[n]=L;return L
def bota(n,x,y,z=0,rz=0,e=1.):
    M=Matrix.Translation((x,y,z))@Matrix.Rotation(rz,4,'Z')@Matrix.Scale(e,4)
    for me,m in glb(n):o=bpy.data.objects.new(n,me);S.collection.objects.link(o);o.matrix_world=M@m
P=math.pi
bota('chair.lounge-midcentury',-4.95,2.75,.028,P/2+.25+LADO);bota('chair.lounge-midcentury',-4.9,4.35,.028,P/2-.2+LADO)
bota('decor.books-dummy' if 0 else 'decor.books',-6.5,3.4,.34,.5,.8);bota('decor.vase-ceramic',-6.12,3.82,.34);bota('decor.vase-brass',-5.98,4.36,.44,0,.6)
bota('plant.floor-tall',-8.35,6.75,0,1,1.55);bota('plant.floor-02',-8.4,1.15,0,0,1.35);bota('plant.floor-tall',-2.75,6.9,0,2,1.4)
bota('cabinet.wood-modern',-7.95,7.55,0,0,.8);bota('decor.vase-tall',-8.2,7.5,.545);bota('decor.books',-7.6,7.52,.545,0,.8)
bota('ottoman.round',-5.9,5.35,.028,.4,.85)
# cozinha
bota('decor.vase-ceramic',3.75,5.25,.96,0,1.0);bota('plant.table',1.35,5.3,.96,0,1.2);bota('decor.vase-tall',3.98,5.05,.96,1,.8)
for x,z,n,e in((.45,.95,'plant.table',1.1),(4.7,.95,'decor.vase-tall',1.),(4.95,.95,'decor.vase-ceramic',.8)):bota(n,x,7.75,z,x,e)
bota('plant.floor-tall',5.45,2.25,0,2,1.5);
# varanda
bota('planter.box-long',-9.9,-1.9,0,0,1.2);bota('plant.floor-tall',-9.9,-1.9,.35,0,1.2);bota('plant.floor-tall',-1.4,-1.7,0,1,1.45);bota('plant.floor-02',-.9,-1.2,0,1,1.3)
# ---------- luz de cinema: 2700-3000 K, sem anéis de néon ----------
for o in list(S.collection.objects):
    if o.type=='LIGHT':
        l=o.data;g=o.lightgroup
        if g=='piscina':l.energy*=.42;l.color=(.82,.95,1)
        elif g=='cozinha' and l.type=='SPOT' and abs(o.location.y-5.1)<.05:l.color=(1,.74,.50);l.energy*=.6
        elif g!='tela':
            l.color=(1,.74,.50)
            if l.type=='SPOT' and g in('sala','cozinha','suite','cinema'):l.energy*=2.6 if g=='sala' else 1.5
            if l.type=='POINT' and g in('sala',):l.energy*=2.5
    elif o.type=='MESH' and o.data.materials and o.data.materials[0]:
        n=o.data.materials[0].name
        if n=='anel' or (n=='bronze' and -7<o.location.x+0<0 and False):bpy.data.objects.remove(o)
def forca(n,f,cor=None):
    m=bpy.data.materials.get(n)
    if m:
        for x in m.node_tree.nodes:
            if x.type=='EMISSION':
                x.inputs[1].default_value=f
                if cor:x.inputs[0].default_value=(*cor,1)
forca('estrela',4,(1,.8,.6));forca('telao',.5);forca('cid1',5);forca('cid2',4);forca('cid3',2);forca('globo',14,(1,.76,.5));forca('cupula',4,(1,.72,.46));forca('led_f',4,(1,.75,.5));forca('led_adega',4,(1,.75,.5));forca('anel2',5,(1,.75,.5));forca('anel3',5,(1,.75,.5))
m=bpy.data.materials['tv'];m.node_tree.nodes.clear();a=m.node_tree.nodes.new('ShaderNodeBsdfPrincipled');b=m.node_tree.nodes.new('ShaderNodeOutputMaterial');m.node_tree.links.new(a.outputs[0],b.inputs[0]);a.inputs['Base Color'].default_value=(.01,.01,.011,1);a.inputs['Roughness'].default_value=.12
# pendentes de vidro no pé-direito duplo
for x,y,z,e in((-6.6,3.3,3.15,1.7),(-6.1,4.0,2.55,1.7),(-5.75,3.2,3.75,1.7),(-6.75,4.35,4.2,1.7),(-5.5,4.15,4.6,1.7)):
    bota('light.pendant-modern',x,y,z,0,e);cil(x,y,.004,z+.94*e,6.6,PRETOM,n=8);ponto(x,y,z+.18*e,26,'sala',.12).data.color=(1,.70,.44)
def macia(x,y,z,w,h,p,g,rot=(0,0,0),cor=(1,.76,.54)):a=area(x,y,z,w,h,p,g,rot,170,cor);a.visible_camera=False;a.visible_glossy=False
macia(-5,4,6.45,6,6,260,'sala');macia(2.5,4.6,3.15,5.5,5,110,'cozinha')
macia(-5,7.2,.35,5,.3,60,'sala',(math.radians(90),0,0))
for x in(-8.3,-2.0):spot(x,7.35,6.4,420,'sala',50,(x,8,1.5),.05,.9).data.color=(1,.72,.47)
for x in(-6.3,-3.7):spot(x,6.6,6.4,520,'sala',40,(x,7.6,2.2),.05,.9).data.color=(1,.72,.47)

plano([(-1.2,5.3,.007),(-.8,5.3,.007),(-.8,7.3,.007),(-1.2,7.3,.007)],PISOM)
bota('chair.arm-modern',5.0,2.6,.006,.9+LADO,1.);bota('decor.books',1.9,5.2,.96,.3,.7)

# ---------- suíte ----------
bota('chair.lounge-midcentury',1.25,3.9,3.63,P/2+1.9+LADO);bota('ottoman.round',1.9,3.1,3.63,.3,.8);
bota('decor.books',2.95,5.62,4.05,.3,.75);bota('decor.vase-ceramic',6.32,5.70,4.05,0,.8)
bota('plant.floor-02',9.9,5.2,3.61,1,1.4);bota('cabinet.wood-modern',8.7,5.72,3.61,0,1.);bota('decor.vase-tall',8.4,5.6,4.29,0,1.)
macia(4.6,2.6,6.6,6,4,150,'suite');spot(4.6,4.6,6.7,220,'suite',60,(4.6,5.95,4.9),.05,.9).data.color=(1,.72,.47)
for x in(3.0,6.2):
    for o in list(S.collection.objects):
        if o.type=='LIGHT' and o.data.type=='POINT' and o.lightgroup=='suite' and abs(o.location.x-x)<.05:o.data.energy=34;o.data.color=(1,.66,.40)
# ---------- cinema ----------
plano([(-6.5,1.5,7.125),(1.5,1.5,7.125),(1.5,8,7.125),(-6.5,8,7.125)],CINZA)
macia(-2.5,4.6,10.05,5.5,4.5,260,'cinema')
for x in(-6.3,1.3):
    for y in(2.2,4.1,6.0):spot(x,y+.45,10.0,420,'cinema',52,(x+(-.2 if x<0 else .2),y+.45,7.6),.04,.9).data.color=(1,.70,.44)
# a tela mostra o mesmo pôr do sol que a página anima (quadro parado em t=20)
m=bpy.data.materials['telao'];nn=m.node_tree.nodes;em_=[x for x in nn if x.type=='EMISSION'][0];g_=nn.new('ShaderNodeNewGeometry');mp=nn.new('ShaderNodeMapping');mp.inputs['Location'].default_value=(5.85/6.7,0,-7.75/1.9);mp.inputs['Scale'].default_value=(1/6.7,1,1/1.9);sx=nn.new('ShaderNodeSeparateXYZ');cb=nn.new('ShaderNodeCombineXYZ');im=nn.new('ShaderNodeTexImage');im.image=bpy.data.images.load('/home/user/filme/tex/telafilme.png');im.extension='EXTEND';l_=m.node_tree.links
l_.new(g_.outputs['Position'],mp.inputs[0]);l_.new(mp.outputs[0],sx.inputs[0]);l_.new(sx.outputs[0],cb.inputs[0]);l_.new(sx.outputs[2],cb.inputs[1]);l_.new(cb.outputs[0],im.inputs[0]);l_.new(im.outputs[0],em_.inputs[0]);em_.inputs[1].default_value=3*TELAO
