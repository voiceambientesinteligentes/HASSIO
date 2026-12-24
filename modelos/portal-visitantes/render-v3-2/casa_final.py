import bpy,math,random,sys,time
from mathutils import Vector,Matrix
R=random.Random(4)
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene;VL=S.view_layers[0]
GR=['ceu','sala','cozinha','suite','adega','cinema','tela','fora','piscina','fogo']
for g in GR:VL.lightgroups.add(name=g)
# ---------- materiais ----------
class N:
    def __init__(s,nome):
        s.m=bpy.data.materials.new(nome);s.m.use_nodes=True;s.t=s.m.node_tree;s.n=s.t.nodes;s.b=s.n['Principled BSDF'];s.o=s.n['Material Output'];s.co=None
    def add(s,k,**p):
        x=s.n.new('ShaderNode'+k)
        for a,v in p.items():
            if a.startswith('_'):x.inputs[a[1:].replace('_',' ')].default_value=v
            else:setattr(x,a,v)
        return x
    def l(s,a,b):s.t.links.new(a,b)
    def pos(s,esc=(1,1,1),rot=(0,0,0)):
        g=s.add('NewGeometry');m=s.add('Mapping');m.inputs['Scale'].default_value=esc;m.inputs['Rotation'].default_value=rot;s.l(g.outputs['Position'],m.inputs['Vector']);return m.outputs[0]
    def noise(s,v,e=5,d=6,r=.55,dist=0):
        x=s.add('TexNoise');x.inputs['Scale'].default_value=e;x.inputs['Detail'].default_value=d;x.inputs['Roughness'].default_value=r;x.inputs['Distortion'].default_value=dist;s.l(v,x.inputs['Vector']);return x.outputs[0]
    def rampa(s,f,pts):
        x=s.add('ValToRGB');c=x.color_ramp
        while len(c.elements)<len(pts):c.elements.new(.5)
        for e,(p,k) in zip(c.elements,pts):e.position=p;e.color=(*k,1)
        s.l(f,x.inputs[0]);return x.outputs[0]
    def bump(s,f,forca=.2,d=.02):
        x=s.add('Bump');x.inputs['Strength'].default_value=forca;x.inputs['Distance'].default_value=d;s.l(f,x.inputs['Height']);s.l(x.outputs[0],s.b.inputs['Normal'])
    def p(s,cor=None,rug=None,metal=None,coat=None,spec=None,sheen=None):
        if cor:s.b.inputs['Base Color'].default_value=(*cor,1)
        for k,v in (('Roughness',rug),('Metallic',metal),('Coat Weight',coat),('Specular IOR Level',spec),('Sheen Weight',sheen)):
            if v is not None:s.b.inputs[k].default_value=v
        return s
def liso(n,cor,rug=.5,metal=0,coat=0,sheen=0):return N(n).p(cor,rug,metal,coat,None,sheen).m
def madeira(n,a,b,rug=.38,esc=(1,1,1),tab=None):
    k=N(n).p(rug=rug,coat=.15);v=k.pos(esc);f=k.noise(v,3.2,8,.62,.6);k.l(k.rampa(f,[(.30,a),(.52,[(x+y)/2 for x,y in zip(a,b)]),(.72,b)]),k.b.inputs['Base Color']);k.bump(f,.12,.004)
    if tab:
        g=k.pos(tab[2]);t=k.add('TexBrick');t.inputs['Scale'].default_value=1;t.inputs['Brick Width'].default_value=tab[0];t.inputs['Row Height'].default_value=tab[1];t.inputs['Mortar Size'].default_value=.003;t.inputs['Color1'].default_value=(1,1,1,1);t.inputs['Color2'].default_value=(.62,.62,.62,1);t.inputs['Mortar'].default_value=(.12,.12,.12,1);k.l(g,t.inputs['Vector'])
        m=k.add('Mix',data_type='RGBA',blend_type='MULTIPLY');m.inputs[0].default_value=1;src=k.b.inputs['Base Color'].links[0].from_socket;k.l(src,m.inputs[6]);k.l(t.outputs[0],m.inputs[7]);k.l(m.outputs[2],k.b.inputs['Base Color'])
    return k.m
def marmore(n,base,veia,rug=.07,e=.32,larg=.022):
    k=N(n).p(rug=rug);v=k.pos();d=k.add('VectorMath',operation='ADD');nn=k.add('TexNoise');nn.inputs['Scale'].default_value=.55;nn.inputs['Detail'].default_value=5;k.l(v,nn.inputs['Vector']);sc=k.add('VectorMath',operation='SCALE');sc.inputs['Scale'].default_value=2.2;k.l(nn.outputs[1],sc.inputs[0]);k.l(v,d.inputs[0]);k.l(sc.outputs[0],d.inputs[1])
    f=k.noise(d.outputs[0],e*1.6,9,.52);f2=k.noise(d.outputs[0],e*5,6,.5)
    def fio(x,w):
        a=k.add('Math',operation='SUBTRACT');a.inputs[1].default_value=.5;k.l(x,a.inputs[0]);b=k.add('Math',operation='ABSOLUTE');k.l(a.outputs[0],b.inputs[0]);return k.rampa(b.outputs[0],[(0,(1,1,1)),(w,(.25,.25,.25)),(w*3.2,(0,0,0))])
    m=k.add('Mix',data_type='RGBA');m.inputs[6].default_value=(*base,1);m.inputs[7].default_value=(*veia,1);k.l(fio(f,larg),m.inputs[0]);m2=k.add('Mix',data_type='RGBA');q=k.add('Math',operation='MULTIPLY');q.inputs[1].default_value=.35;k.l(fio(f2,larg*.7),q.inputs[0]);k.l(q.outputs[0],m2.inputs[0]);k.l(m.outputs[2],m2.inputs[6]);m2.inputs[7].default_value=(*[ (x+y)/2 for x,y in zip(base,veia)],1);k.l(m2.outputs[2],k.b.inputs['Base Color']);return k.m
def pedra(n,a,b,rug=.6,placa=(1.2,.6),esc=(1,1,7),rot=(0,0,0),bump=.25):
    k=N(n).p(rug=rug);f=k.noise(k.pos(esc),1.5,9,.6,.3);c=k.rampa(f,[(.3,a),(.7,b)]);t=k.add('TexBrick');t.inputs['Scale'].default_value=1;t.inputs['Brick Width'].default_value=placa[0];t.inputs['Row Height'].default_value=placa[1];t.inputs['Mortar Size'].default_value=.004;t.inputs['Color1'].default_value=(1,1,1,1);t.inputs['Color2'].default_value=(.86,.86,.86,1);t.inputs['Mortar'].default_value=(.3,.3,.3,1);k.l(k.pos(rot=rot),t.inputs['Vector'])
    m=k.add('Mix',data_type='RGBA',blend_type='MULTIPLY');m.inputs[0].default_value=1;k.l(c,m.inputs[6]);k.l(t.outputs[0],m.inputs[7]);k.l(m.outputs[2],k.b.inputs['Base Color']);k.bump(f,bump,.01);return k.m
def tecido(n,cor,e=260,rug=.9,sheen=.3):
    k=N(n).p(cor,rug,sheen=sheen);v=k.pos();f=k.noise(v,e,2);k.bump(f,.35,.003);g=k.noise(v,2.2,3);k.l(k.rampa(g,[(.3,[c*.82 for c in cor]),(.7,cor)]),k.b.inputs['Base Color']);return k.m
def luz(n,f,cor=(1,1,1)):
    k=N(n);e=k.add('Emission');e.inputs[0].default_value=(*cor,1);e.inputs[1].default_value=f;k.l(e.outputs[0],k.o.inputs[0]);return k.m
def vidro(n,tinta=(.93,.96,.97),r=0):
    k=N(n);a=k.add('BsdfTransparent');a.inputs[0].default_value=(*tinta,1);g=k.add('BsdfGlossy');g.inputs['Roughness'].default_value=r;f=k.add('Fresnel');f.inputs[0].default_value=1.5;m=k.add('MixShader');k.l(f.outputs[0],m.inputs[0]);k.l(a.outputs[0],m.inputs[1]);k.l(g.outputs[0],m.inputs[2]);k.l(m.outputs[0],k.o.inputs[0]);return k.m
def agua():
    k=N('agua');v=k.pos((1,1.6,1));f=k.noise(v,1.7,3,.5,.4);f2=k.noise(v,7,2);ad=k.add('Math',operation='MULTIPLY_ADD');ad.inputs[1].default_value=.18;k.l(f2,ad.inputs[0]);k.l(f,ad.inputs[2]);b=k.add('Bump');b.inputs['Strength'].default_value=.10;b.inputs['Distance'].default_value=.10;k.l(ad.outputs[0],b.inputs['Height'])
    a=k.add('BsdfTransparent');a.inputs[0].default_value=(.30,.66,.76,1);g=k.add('BsdfGlossy');g.inputs['Roughness'].default_value=.015;k.l(b.outputs[0],g.inputs['Normal']);fr=k.add('Fresnel');fr.inputs[0].default_value=1.33;k.l(b.outputs[0],fr.inputs['Normal']);m=k.add('MixShader');k.l(fr.outputs[0],m.inputs[0]);k.l(a.outputs[0],m.inputs[1]);k.l(g.outputs[0],m.inputs[2]);k.l(m.outputs[0],k.o.inputs[0]);return k.m
def cortina():
    k=N('cortina');d=k.add('BsdfDiffuse');d.inputs[0].default_value=(.80,.77,.72,1);t=k.add('BsdfTranslucent');t.inputs[0].default_value=(.80,.76,.70,1);m=k.add('MixShader');m.inputs[0].default_value=.55;k.l(d.outputs[0],m.inputs[1]);k.l(t.outputs[0],m.inputs[2]);a=k.add('BsdfTransparent');q=k.add('MixShader');q.inputs[0].default_value=.16;k.l(m.outputs[0],q.inputs[1]);k.l(a.outputs[0],q.inputs[2]);k.l(q.outputs[0],k.o.inputs[0]);return k.m
def folha(n,c):
    k=N(n);d=k.add('BsdfPrincipled');d.inputs['Base Color'].default_value=(*c,1);d.inputs['Roughness'].default_value=.45;t=k.add('BsdfTranslucent');t.inputs[0].default_value=(c[0]*1.6,c[1]*1.7,c[2]*.9,1);m=k.add('MixShader');m.inputs[0].default_value=.3;k.l(d.outputs[0],m.inputs[1]);k.l(t.outputs[0],m.inputs[2]);k.l(m.outputs[0],k.o.inputs[0]);return k.m
BRANCO=N('reboco').p((.74,.71,.66),.55).m
TRAV=pedra('travertino',(.46,.36,.25),(.72,.61,.47),.5,(1.6,.8),(.6,.6,5),(math.radians(90),0,0))
TRAVL=pedra('travertino_lado',(.46,.36,.25),(.72,.61,.47),.5,(1.6,.8),(.6,.6,5),(math.radians(90),math.radians(90),0))
DECK=pedra('deck',(.40,.34,.27),(.60,.52,.42),.28,(1.6,1.6),(1.2,1.2,1),bump=.06)
MARM=marmore('calacatta',(.80,.78,.75),(.30,.25,.19));MPRETO=marmore('nero',(.012,.012,.014),(.55,.42,.26),.06,.35,.012);PISOM=marmore('piso_marmore',(.72,.68,.62),(.46,.38,.29),.05,.22,.02)
NOG=madeira('nogueira',(.055,.026,.013),(.20,.10,.05),.4,(9,9,.8));NOGX=madeira('nogueira_x',(.06,.03,.015),(.22,.115,.058),.35,(.8,9,9));CARV=madeira('carvalho',(.22,.125,.062),(.42,.27,.15),.3,(.9,9,9),(2.2,.19,(1,1,1)));SOFF=madeira('forro',(.20,.10,.045),(.40,.23,.12),.4,(9,.8,9),(4,.14,(1,1,1)))
OURO=liso('latao',(.80,.55,.26),.22,1);PRETO=liso('preto',(.012,.012,.013),.35);PRETOM=liso('preto_metal',(.03,.03,.032),.3,1);CROMO=liso('cromo',(.7,.7,.72),.08,1)
LINHO=tecido('linho',(.62,.56,.48));CREME=tecido('boucle',(.72,.67,.60),90);AZUL=tecido('veludo',(.025,.055,.085),300,.7,1);TERRA=tecido('terracota',(.33,.13,.07));BORDO=tecido('bordo',(.085,.010,.014),300,.75,.8);TAPETE=tecido('tapete',(.50,.46,.41),60,1);CINZA=tecido('cinza',(.16,.16,.165));LENCOL=tecido('lencol',(.82,.80,.77),200,.85,.1);COURO=liso('couro',(.10,.045,.02),.38,0,.2)
VIDRO=vidro('vidro');AGUA=agua();CORT=cortina();FOL=folha('folha',(.035,.085,.022));FOLP=folha('folha_palma',(.05,.10,.028));FOLE=folha('folha_escura',(.018,.05,.016));TRONCO=pedra('tronco',(.10,.07,.045),(.24,.17,.11),.9,(9,.12),(3,3,6),(math.radians(90),0,0),.8)
AZUJ=pedra('pastilha',(.10,.34,.42),(.16,.46,.54),.25,(.3,.3),(1,1,1),bump=.02);GRAMA=liso('grama_base',(.018,.04,.012),.95)
# ---------- geometria ----------
def poe(o,mat,g=None,idx=0):
    if mat:o.data.materials.append(mat)
    if g:o.lightgroup=g
    o.pass_index=idx;S.collection.objects.link(o);return o
def malha(vs,fs,mat,g=None,nome='m',suave=False,idx=0):
    me=bpy.data.meshes.new(nome);me.from_pydata(vs,[],fs);me.update()
    if suave:me.shade_smooth()
    return poe(bpy.data.objects.new(nome,me),mat,g,idx)
def cx(x0,x1,y0,y1,z0,z1,mat,bis=.008,seg=2,g=None,idx=0,rot=0):
    c=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);a,b,d=(x1-x0)/2,(y1-y0)/2,(z1-z0)/2
    v=[(i*a,j*b,k*d) for i in(-1,1) for j in(-1,1) for k in(-1,1)];f=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
    o=malha(v,f,mat,g,idx=idx);o.location=c;o.rotation_euler=(0,0,rot)
    if bis:
        m=o.modifiers.new('b','BEVEL');m.width=min(bis,a*.9,b*.9,d*.9);m.segments=seg;m.harden_normals=False;o.data.shade_smooth();
    return o
def fofo(x0,x1,y0,y1,z0,z1,mat,r=.09,rot=0,infl=.0):
    """almofada: caixa subdividida, estufada"""
    nx,ny,nz=[max(2,min(9,int(d/.16)+2)) for d in (x1-x0,y1-y0,z1-z0)]
    o=cx(x0,x1,y0,y1,z0,z1,mat,min(r,(z1-z0)*.45,(x1-x0)*.45,(y1-y0)*.45),5,rot=rot);return o
def plano(p,mat,g=None,idx=0):return malha(p,[(0,1,2,3)],mat,g,idx=idx)
def cil(x,y,r,z0,z1,mat,r2=None,n=40,g=None,idx=0,bis=0):
    r2=r if r2 is None else r2;v=[];f=[]
    for i in range(n):a=i/n*2*math.pi;v+=[(x+math.cos(a)*r,y+math.sin(a)*r,z0),(x+math.cos(a)*r2,y+math.sin(a)*r2,z1)]
    for i in range(n):j=(i+1)%n;f.append((2*i,2*j,2*j+1,2*i+1))
    f+=[tuple(2*i for i in range(n))[::-1],tuple(2*i+1 for i in range(n))];o=malha(v,f,mat,g,idx=idx)
    m=o.modifiers.new('b','BEVEL');m.width=bis or min(.004,(z1-z0)*.2);m.segments=3;m.limit_method='ANGLE';o.data.shade_smooth();return o
def anel(x,y,z,r,t,h,mat,g=None,n=96,idx=0):
    v=[];f=[]
    for i in range(n):
        a=i/n*2*math.pi
        for q,w in((r-t,z),(r+t,z),(r+t,z+h),(r-t,z+h)):v.append((x+math.cos(a)*q,y+math.sin(a)*q,w))
    for i in range(n):
        j=(i+1)%n
        for k in range(4):l=(k+1)%4;f.append((4*i+k,4*j+k,4*j+l,4*i+l))
    return malha(v,f,mat,g,suave=False,idx=idx)
def area(x,y,z,w,h,pot,g,rot=(0,0,0),esp=180,cor=(1,1,1),vis=False):
    l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size=w;l.size_y=h;l.energy=pot;l.color=cor;l.spread=math.radians(esp);o=bpy.data.objects.new('a',l);o.location=(x,y,z);o.rotation_euler=rot;o.lightgroup=g;o.visible_camera=vis;o.visible_glossy=vis;S.collection.objects.link(o);return o
def spot(x,y,z,pot,g,ang=55,alvo=None,r=.03,mis=.6):
    l=bpy.data.lights.new('s','SPOT');l.energy=pot;l.spot_size=math.radians(ang);l.spot_blend=mis;l.shadow_soft_size=r;o=bpy.data.objects.new('s',l);o.location=(x,y,z);o.lightgroup=g
    if alvo:o.rotation_euler=(Vector(alvo)-Vector((x,y,z))).to_track_quat('-Z','Y').to_euler()
    S.collection.objects.link(o);return o
def ponto(x,y,z,pot,g,r=.08):
    l=bpy.data.lights.new('p','POINT');l.energy=pot;l.shadow_soft_size=r;o=bpy.data.objects.new('p',l);o.location=(x,y,z);o.lightgroup=g;o.visible_camera=False;o.visible_glossy=False;S.collection.objects.link(o);return o
LED=luz('led',14);LEDF=luz('led_forte',22);LAMP=luz('cupula',5);GLOBO=luz('globo',9)
def fita(x0,x1,y0,y1,z,g,m=None):return cx(min(x0,x1),max(x0,x1),min(y0,y1),max(y0,y1),z,z+.012,m or LED,0,g=g)
def embutido(x,y,z,pot,g,ang=62):cil(x,y,.045,z-.004,z+.004,LEDF,n=20,g=g);anel(x,y,z-.008,.056,.010,.008,OURO,n=24);spot(x,y,z-.03,pot,g,ang)
def ripas(x0,x1,y,z0,z1,mat,p=.075,w=.042,d=.04):
    v=[];f=[];n=int((x1-x0)/p)
    for i in range(n):
        a=x0+i*p;b=len(v);v+=[(a,y,z0),(a+w,y,z0),(a+w,y,z1),(a,y,z1),(a,y-d,z0),(a+w,y-d,z0),(a+w,y-d,z1),(a,y-d,z1)];f+=[(b+4,b+5,b+6,b+7),(b,b+4,b+7,b+3),(b+5,b+1,b+2,b+6)]
    malha(v,f,mat)
def pano(x0,x1,y,z0,z1,amp=.055,onda=.17,mat=None):
    n=max(8,int(abs(x1-x0)/.022));v=[];f=[]
    for i in range(n+1):
        x=x0+(x1-x0)*i/n;k=y+amp*math.sin(i*.022*(1)*2*math.pi/onda+.6*math.sin(x*3.1));v+=[(x,k,z0),(x,k*.6+y*.4,z1)]
    for i in range(n):f.append((2*i,2*i+2,2*i+3,2*i+1))
    return malha(v,f,mat or CORT,suave=True)
FECHA='--cortina' in sys.argv
def cortinas(x0,x1,y,z0,z1):
    if FECHA:pano(x0+.05,(x0+x1)/2+.02,y,z0,z1);pano((x0+x1)/2-.02,x1-.05,y+.03,z0,z1)
    else:
        w=min(.75,(x1-x0)*.11);pano(x0+.05,x0+w,y,z0,z1,.08,.09);pano(x1-w,x1-.05,y,z0,z1,.08,.09)
def caixilho(x0,x1,y,z0,z1,n):
    plano([(x0,y,z0),(x1,y,z0),(x1,y,z1),(x0,y,z1)],VIDRO)
    for i in range(n+1):x=x0+(x1-x0)*i/n;cx(x-.022,x+.022,y-.05,y+.05,z0,z1,PRETOM,.004)
    cx(x0,x1,y-.05,y+.05,z0,z0+.04,PRETOM,.004);cx(x0,x1,y-.05,y+.05,z1-.05,z1,PRETOM,.004)
def guarda(x0,y0,x1,y1,z):
    plano([(x0,y0,z),(x1,y1,z),(x1,y1,z+1.05),(x0,y0,z+1.05)],VIDRO);cx(min(x0,x1)-.02,max(x0,x1)+.02,min(y0,y1)-.02,max(y0,y1)+.02,z+1.05,z+1.08,OURO,.006)
# --- volumes
def laje(x0,x1,y0,y1,z,h=.38,g=None,forro=True):
    cx(x0,x1,y0,y1,z,z+h,BRANCO,.015)
    if forro:plano([(x0+.05,y0+.05,z-.004),(x0+.05,y1-.05,z-.004),(x1-.05,y1-.05,z-.004),(x1-.05,y0+.05,z-.004)],SOFF)
    if g:fita(x0+.12,x1-.12,y0+.14,y0+.17,z-.02,g)
cx(-20,-15,-40,11,-.6,0,DECK,.01);cx(-15,20,-5,11,-.6,0,DECK,.01);cx(6.2,20,-40,-5,-.6,0,DECK,.01)
# sala
plano([(-9,0,.006),(-1,0,.006),(-1,8,.006),(-9,8,.006)],PISOM);cx(-9.2,-1,8,8.3,0,6.6,BRANCO,0);cx(-1.12,-.88,.0,8,0,3.6,BRANCO,0);cx(-1.12,-.88,.0,8,3.6,6.6,BRANCO,0);cx(-9.25,-8.95,5.2,8,0,6.6,TRAVL,0)
laje(-11,-.6,-2.6,8.4,6.6,.38,'fora');plano([(-9,0,6.59),(-9,8,6.59),(-1,8,6.59),(-1,0,6.59)],BRANCO)
caixilho(-9,-1,0,0,6.55,4);cortinas(-9,-1,.32,.02,6.5);plano([(-9,0,0),(-9,5.2,0),(-9,5.2,6.55),(-9,0,6.55)],VIDRO)
for y in(0,2.6,5.2):cx(-9.05,-8.95,y-.022,y+.022,0,6.55,PRETOM,.004)
cx(-7,-3,7.55,8,0,6.58,MPRETO,.006);cx(-6.5,-3.5,7.5,7.62,.55,1.0,PRETO,0);cx(-6.55,-3.45,7.47,7.56,.50,.55,OURO,.004);cx(-6.55,-3.45,7.47,7.56,1.0,1.03,OURO,.004)
for i in range(26):x=-6.35+i*.108;cx(x,x+.09,7.50,7.56,.56,.60+R.random()*.03,PRETO,.02)
ripas(-8.95,-7.02,7.98,0,6.58,NOG);ripas(-2.98,-1.14,7.98,0,6.58,NOG);cx(-6.1,-3.9,7.49,7.55,1.75,2.98,PRETO,.01);plano([(-6.06,7.485,1.79),(-3.94,7.485,1.79),(-3.94,7.485,2.94),(-6.06,7.485,2.94)],luz('tv',2.2),'tela',3)
fita(-7,-7.02,7.7,7.98,0,'sala') if False else None
for x in(-7.03,-2.99):cx(x,x+.02,7.60,7.64,.1,6.5,LED,0,g='sala')
fita(-8.9,-1.2,7.72,7.75,6.54,'sala');fita(-8.9,-1.2,.62,.65,6.54,'sala')
# sofás e mesas
cx(-7.4,-2.6,2.0,6.4,.007,.03,TAPETE,.01)
def sofa(x0,x1,y0,y1,z,mat,enc,n=3,bra=True,ped=OURO):
    """enc: lado do encosto: y1,y0,x0,x1"""
    cx(x0+.06,x1-.06,y0+.06,y1-.06,z+.03,z+.12,PRETO,.01);fofo(x0,x1,y0,y1,z+.10,z+.30,mat,.05);d=.26
    a=[x0,x1,y0,y1]
    if enc=='y1':fofo(x0,x1,y1-d,y1,z+.10,z+.78,mat,.09);iy=(y0,y1-d);ix=(x0+(.22 if bra else 0),x1-(.22 if bra else 0))
    if enc=='y0':fofo(x0,x1,y0,y0+d,z+.10,z+.78,mat,.09);iy=(y0+d,y1);ix=(x0+(.22 if bra else 0),x1-(.22 if bra else 0))
    if enc in('y0','y1'):
        if bra:
            for q in(x0,x1-.22):fofo(q,q+.22,y0,y1,z+.10,z+.60,mat,.08)
        w=(ix[1]-ix[0])/n
        for i in range(n):
            fofo(ix[0]+i*w+.008,ix[0]+(i+1)*w-.008,iy[0]-.02,iy[1],z+.28,z+.47,mat,.08);b0=iy[1]-.20 if enc=='y1' else iy[0];o=fofo(ix[0]+i*w+.02,ix[0]+(i+1)*w-.02,b0,b0+.20,z+.44,z+.88,mat,.09);o.rotation_euler[0]=-.14 if enc=='y1' else .14
    else:
        fofo(x0 if enc=='x0' else x1-d,x0+d if enc=='x0' else x1,y0,y1,z+.10,z+.78,mat,.09);ix=(x0+d,x1) if enc=='x0' else (x0,x1-d);w=(y1-y0)/n
        for i in range(n):
            fofo(ix[0],ix[1],y0+i*w+.008,y0+(i+1)*w-.008,z+.28,z+.47,mat,.08);b0=ix[0] if enc=='x0' else ix[1]-.20;o=fofo(b0,b0+.20,y0+i*w+.02,y0+(i+1)*w-.02,z+.44,z+.88,mat,.09);o.rotation_euler[1]=.14 if enc=='x0' else -.14
def almof(x,y,z,mat,rz=0,t=.46,incl=1.1):
    n=12;v=[];f=[]
    for s in(1,-1):
        b=len(v)
        for i in range(n+1):
            for j in range(n+1):
                u,w=i/n*2-1,j/n*2-1;e=(1-u**4)*(1-w**4);p=1-.10*(1-abs(u))*abs(w)**3;q=1-.10*(1-abs(w))*abs(u)**3;v.append((u*t/2*q,w*t/2*p,s*.085*e**.55))
        for i in range(n):
            for j in range(n):a=b+i*(n+1)+j;k=(a,a+n+1,a+n+2,a+1);f.append(k if s>0 else k[::-1])
    o=malha(v,f,mat,suave=True);o.location=(x,y,z);o.rotation_euler=(incl,0,rz);return o
sofa(-6.6,-3.0,1.55,2.55,.03,CREME,'y0',3);sofa(-7.75,-6.75,2.9,5.5,.03,CREME,'x0',3)
for x,m,r in((-6.1,AZUL,.2),(-5.65,TERRA,-.15),(-3.6,AZUL,-.2),(-4.05,LINHO,.1)):almof(x,2.0,.74,m,math.pi+r)
for y,m,r in((3.2,TERRA,.1),(3.62,LINHO,-.1),(5.1,AZUL,.15)):almof(-7.3,y,.74,m,math.pi/2+r)
def poltrona(x,y,rz,mat):
    b=[];n0=len(S.collection.objects)
    fofo(-.40,.40,-.40,.36,.20,.44,mat,.10);q=[]
    v=[];f=[];N_=22
    for i in range(N_+1):
        a=math.radians(-20+220*i/N_);ca,sa=math.cos(a),math.sin(a);h=.62+.18*max(0,math.sin(a))
        for rr,z in((.44,.16),(.47,h),(.36,h),(.34,.30)):v.append((ca*rr,sa*rr*.95,z))
    for i in range(N_):
        for k in range(3):a=i*4+k;f.append((a,a+4,a+5,a+1))
    for i in(0,N_):a=i*4;f.append((a,a+1,a+2,a+3))
    o=malha(v,f,mat,suave=True);m=o.modifiers.new('b','BEVEL');m.width=.03;m.segments=4;cil(0,0,.03,.03,.2,OURO);cil(0,0,.26,.012,.03,OURO)
    for o in list(S.collection.objects)[n0:]:
        M=Matrix.Translation((x,y,0))@Matrix.Rotation(rz,4,'Z');o.matrix_world=M@o.matrix_basis
poltrona(-2.9,4.6,-1.9,AZUL);poltrona(-2.95,3.45,-1.35,AZUL)
for x,y,r,z,m in((-5.1,4.1,.62,.36,MARM),(-4.35,4.75,.42,.46,MPRETO)):cil(x,y,r,z-.045,z,m,n=72,bis=.012);cil(x,y,r*.62,.03,z-.045,OURO,r*.55,n=48)
def vaso(x,y,z,r,h,mat):
    pr=[(.55,0),(.85,.18),(1,.42),(.82,.72),(.42,.90),(.5,1)];v=[];f=[];n=32
    for a,b in pr:
        for i in range(n):t=i/n*2*math.pi;v.append((x+math.cos(t)*r*a,y+math.sin(t)*r*a,z+h*b))
    for k in range(len(pr)-1):
        for i in range(n):j=(i+1)%n;f.append((k*n+i,k*n+j,(k+1)*n+j,(k+1)*n+i))
    f.append(tuple(range(n))[::-1]);o=malha(v,f,mat,suave=True);m=o.modifiers.new('s','SUBSURF');m.levels=m.render_levels=2
vaso(-5.25,4.2,.36,.085,.26,liso('ceram',(.55,.50,.44),.5));cx(-5.05,-4.75,3.8,4.0,.36,.39,TERRA,.004);cx(-5.03,-4.79,3.82,3.98,.39,.415,LENCOL,.004);vaso(-4.35,4.75,.46,.06,.13,OURO)
# lustre
for r,z,dx in((1.25,4.55,0),(.92,5.0,.18),(.60,5.4,-.12)):
    x,y=-5+dx,3.9;anel(x,y,z,r,.022,.045,OURO);anel(x,y,z-.010,r,.016,.010,luz('anel',18),'sala')
    for k in range(3):a=k*2.094+r;cil(x+math.cos(a)*r,y+math.sin(a)*r,.004,z+.04,6.6,OURO,n=6)
ponto(-5,3.9,4.2,55,'sala',.5)
for x in(-8,-6.6,-5,-3.4,-2):
    for y in(1.4,6.6):embutido(x,y,6.585,95,'sala',58)
# escada solta junto à parede direita
for i in range(17):cx(-2.15,-1.13,1.1+i*.29,1.1+i*.29+.33,.38+i*.205-.07,.38+i*.205,CARV,.006);fita(-2.1,-1.2,1.13+i*.29,1.145+i*.29,.38+i*.205-.085,'sala')
v=[(-2.18,1.0,.4),(-2.18,6.1,4.0),(-2.18,6.1,5.0),(-2.18,1.0,1.4)];malha(v,[(0,1,2,3)],VIDRO)
# cozinha e jantar
plano([(-.88,1.5,.006),(6,1.5,.006),(6,8,.006),(-.88,8,.006)],PISOM);cx(-.9,9.7,8,8.3,0,3.6,BRANCO,0);cx(5.9,6.1,1.5,8,0,3.3,TRAVL,0)
plano([(-.88,1.5,3.24),(-.88,8,3.24),(6,8,3.24),(6,1.5,3.24)],BRANCO);caixilho(-.88,5.9,1.5,0,3.22,3);cortinas(-.88,5.9,1.75,.02,3.2)
cx(.0,5.5,7.35,8,.08,.92,NOGX,.004);cx(-.02,5.52,7.32,8,.92,.95,MARM,.004);plano([(0,7.98,.95),(5.5,7.98,.95),(5.5,7.98,2.0),(0,7.98,2.0)],MARM);cx(0,5.5,7.6,8,2.0,3.2,NOGX,.004);fita(.05,5.45,7.66,7.68,1.985,'cozinha')
for i in range(1,8):cx(i*.6875-.003,i*.6875+.003,7.345,7.36,.08,.92,PRETO,0);cx(i*.6875-.003,i*.6875+.003,7.595,7.61,2,3.2,PRETO,0)
cx(1.0,4.4,4.6,5.7,.0,.90,MARM,.006);cx(.95,4.45,4.45,5.75,.90,.96,MARM,.006);fita(1.05,4.35,4.58,4.595,.06,'cozinha')
for x in(1.5,2.3,3.1,3.9):
    fofo(x-.22,x+.22,3.95,4.37,.64,.74,LINHO,.045);fofo(x-.22,x+.22,3.93,4.01,.72,1.02,LINHO,.04)
    for a in(-.17,.17):
        for b in(4.0,4.32):cil(x+a,b,.010,0,.65,OURO,n=10)
for x in(1.6,2.7,3.8):
    cil(x,5.1,.15,1.95,2.18,OURO,.045,n=40);cil(x,5.1,.12,1.945,1.95,GLOBO,g='cozinha');cil(x,5.1,.005,2.18,3.24,PRETOM,n=6);spot(x,5.1,1.93,110,'cozinha',95)
for x in(.2,1.7,3.2,4.7):
    for y in(2.4,6.5):embutido(x,y,3.235,95,'cozinha',72)
vaso(3.9,5.2,.96,.09,.3,PRETO)
# adega
plano([(6.1,1.5,.006),(9.5,1.5,.006),(9.5,6,.006),(6.1,6,.006)],MPRETO);cx(9.5,9.75,1.4,8,0,3.6,TRAVL,0);plano([(6.1,1.5,3.24),(6.1,6,3.24),(9.5,6,3.24),(9.5,1.5,3.24)],PRETO);cx(6.1,9.5,5.7,6,0,3.24,NOGX,0);caixilho(6.1,9.5,1.5,0,3.22,2)
GARR=[liso('garrafa'+str(i),c,.12,0,.5) for i,c in enumerate([(.02,.05,.02),(.06,.012,.01),(.10,.06,.015),(.012,.012,.014)])];TAMPA=[OURO,liso('tampa',(.25,.02,.03),.3,.5)]
def garrafas(x0,x1,z0,z1,plan,fixo):
    v={i:[] for i in range(4)};f={i:[] for i in range(4)};n=10;nx=int((x1-x0)/.125);nz=int((z1-z0)/.20)
    for i in range(nx):
        for j in range(nz):
            if R.random()<.06:continue
            k=R.randrange(4);a0=x0+(i+.5)*(x1-x0)/nx;z=z0+(j+.5)*(z1-z0)/nz;b=len(v[k])
            for d,r in((0,.0),(0,.040),(.20,.040),(.24,.015),(.30,.015),(.30,0)):
                for q in range(n):
                    t=q/n*2*math.pi;p=(a0+math.cos(t)*r,fixo-.32+(.30-d) if plan=='y' else 0,z+math.sin(t)*r);v[k].append(p if plan=='y' else (fixo+(d-.02)*(1 if plan=='x0' else -1)+.0,p[0],p[2]))
            for h in range(5):
                for q in range(n):w=(q+1)%n;f[k].append((b+h*n+q,b+h*n+w,b+(h+1)*n+w,b+(h+1)*n+q))
    for k in v:malha(v[k],f[k],GARR[k],suave=True)
    for j in range(nz+1):
        z=z0+j*(z1-z0)/nz-.05
        if plan=='y':cx(x0,x1,fixo-.30,fixo,z-.006,z+.006,OURO,0);fita(x0,x1,fixo-.03,fixo-.015,z-.018,'adega',luz('led_adega',7)) if j else None
        else:
            s=1 if plan=='x0' else -1;cx(min(fixo,fixo+s*.3),max(fixo,fixo+s*.3),x0,x1,z-.006,z+.006,OURO,0)
            if j:cx(min(fixo+s*.015,fixo+s*.03),max(fixo+s*.015,fixo+s*.03),x0,x1,z-.018,z-.008,luz('led_adega',7),0,g='adega')
garrafas(6.2,9.4,.35,3.1,'y',5.7);garrafas(2.0,5.6,.35,3.1,'x1',9.48)
cil(7.7,3.5,.55,.98,1.03,MPRETO,n=64,bis=.01);cil(7.7,3.5,.05,.02,.98,OURO);cil(7.7,3.5,.3,.007,.025,OURO)
for a in(.5,2.6,4.4):x,y=7.7+math.cos(a)*.85,3.5+math.sin(a)*.85;cil(x,y,.19,.68,.76,COURO,n=40,bis=.03);cil(x,y,.02,.02,.68,OURO);cil(x,y,.17,.007,.02,OURO)
for a in(0,.4,-.35):cil(7.7+a*.6,3.5+a*.3,.035,1.13,1.24,VIDRO,.03,n=20);cil(7.7+a*.6,3.5+a*.3,.003,1.03,1.13,VIDRO,n=8)
anel(7.7,3.5,2.35,.42,.018,.04,OURO);anel(7.7,3.5,2.34,.42,.013,.01,luz('anel2',20),'adega');ponto(7.7,3.5,2.2,45,'adega',.3)
# suíte em balanço
laje(-1.2,11.2,-1.9,6.4,3.3,.30,'fora');cx(-.9,10.9,6,6.3,3.6,6.75,BRANCO,0);cx(-1.0,-.78,-.8,6,3.6,6.75,BRANCO,0);cx(10.5,10.78,-1.2,6.2,3.6,6.75,TRAVL,0)
plano([(-.8,-.8,3.606),(10.5,-.8,3.606),(10.5,6,3.606),(-.8,6,3.606)],CARV);laje(-1.4,11.6,-2.6,6.6,6.75,.36,'fora');plano([(-.8,-.8,6.74),(-.8,6,6.74),(10.5,6,6.74),(10.5,-.8,6.74)],BRANCO)
caixilho(-.78,10.5,-.8,3.6,6.72,5);cortinas(-.78,10.5,-.5,3.62,6.7);guarda(-1.1,-1.8,11.1,-1.8,3.6)
X=4.6;ripas(-.75,1.9,5.98,3.6,6.74,NOG);ripas(7.3,10.48,5.98,3.6,6.74,NOG)
for i in range(9):
    for j in range(3):fofo(1.95+i*.594,1.95+i*.594+.585,5.86,6.0,3.62+j*1.04,3.62+j*1.04+1.03,LINHO,.045)
for x in(1.90,7.3):cx(x,x+.015,5.93,5.96,3.65,6.7,LED,0,g='suite')
fita(-.7,10.4,5.72,5.75,6.69,'suite');fita(-.7,10.4,-.25,-.22,6.69,'suite');cx(2.2,7.0,1.6,5.6,3.607,3.63,TAPETE,.01)
cx(X-1.1,X+1.1,3.55,5.86,3.66,3.88,NOGX,.03);fita(X-1.0,X+1.0,3.6,3.62,3.64,'suite');fofo(X-1.03,X+1.03,3.6,5.84,3.87,4.14,LENCOL,.08);fofo(X-1.12,X+1.12,3.55,5.05,3.95,4.22,CREME,.07);fofo(X-1.14,X+1.14,3.52,4.2,3.97,4.255,AZUL,.05)
for x in(X-.52,X+.52):almof(x,5.62,4.46,LENCOL,0,.72,1.15);almof(x,5.40,4.42,LINHO,0,.6,1.0)
almof(X,5.15,4.36,TERRA,0,.46,.9);fofo(X-.75,X+.75,2.75,3.2,3.75,4.08,AZUL,.07);cx(X-.72,X+.72,2.78,3.17,3.62,3.76,OURO,.01)
for x in(X-1.6,X+1.6):cx(x-.30,x+.30,5.4,5.84,3.75,4.05,NOGX,.01);cil(x,5.6,.055,4.05,4.07,OURO);cil(x,5.6,.008,4.07,4.30,OURO,n=10);cil(x,5.6,.13,4.28,4.52,LAMP,.10,g='suite',n=40);ponto(x,5.5,4.40,14,'suite',.1)
cil(X,3.0,.004,6.2,6.74,OURO,n=6);anel(X,3.6,5.75,.7,.02,.04,OURO);anel(X,3.6,5.74,.7,.015,.01,luz('anel3',18),'suite')
for k in range(3):a=k*2.094;cil(X+math.cos(a)*.7,3.6+math.sin(a)*.7,.003,5.78,6.74,OURO,n=6)
ponto(X,3.6,5.5,26,'suite',.4)
for x in(.4,2.4,6.8,8.8):
    for y in(.8,4.9):embutido(x,y,6.735,60,'suite',62)
# banheira e poltrona
def banheira(x,y,z):
    v=[];f=[];n=64;pr=[(.60,0),(.82,.12),(.95,.40),(1.0,.60),(.955,.60),(.88,.40),(.70,.16),(.0,.14)]
    for a,h in pr:
        for i in range(n):t=i/n*2*math.pi;v.append((x+math.cos(t)*.86*a,y+math.sin(t)*.44*a,z+h))
    for k in range(len(pr)-1):
        for i in range(n):j=(i+1)%n;f.append((k*n+i,k*n+j,(k+1)*n+j,(k+1)*n+i))
    malha(v,f,liso('louca',(.85,.85,.84),.12),suave=True)
banheira(8.9,1.7,3.61);cil(9.85,1.7,.018,3.61,4.5,OURO);cx(9.45,9.86,1.685,1.715,4.48,4.51,OURO,.005)
n0=len(S.collection.objects);poltrona(1.0,2.0,-.7,TERRA)
for o in list(S.collection.objects)[n0:]:o.matrix_world=Matrix.Translation((0,0,3.6))@o.matrix_world
cil(1.75,1.5,.22,4.05,4.08,MARM,n=48);cil(1.75,1.5,.02,3.62,4.05,OURO)
# cinema
laje(-8.6,3.2,-.4,8.2,10.15,.30,'fora');cx(-6.7,1.7,8,8.25,7.0,10.15,PRETO,0);cx(-6.75,-6.5,1.3,8,7.0,10.15,BRANCO,0);cx(1.5,1.75,1.3,8,7.0,10.15,BRANCO,0)
plano([(-6.5,1.5,7.03),(1.5,1.5,7.03),(1.5,8,7.03),(-6.5,8,7.03)],CINZA);plano([(-6.5,1.5,10.13),(-6.5,8,10.13),(1.5,8,10.13),(1.5,1.5,10.13)],PRETO);caixilho(-6.5,1.5,1.5,7.0,10.12,4);cortinas(-6.5,1.5,1.8,7.04,10.1)
for sx,x in((1,-6.5),(-1,1.5)):
    for i in range(6):fofo(min(x,x+sx*.10),max(x,x+sx*.10),2.2+i*.95,2.2+i*.95+.88,7.5,9.75,BORDO,.05);cx(min(x+sx*.02,x+sx*.05),max(x+sx*.02,x+sx*.05),3.09+i*.95,3.12+i*.95,7.5,9.75,LED,0,g='cinema') if i in(0,2,4) else None
cx(-5.95,.95,7.86,7.93,7.65,9.75,PRETO,.01);plano([(-5.85,7.85,7.75),(.85,7.85,7.75),(.85,7.85,9.65),(-5.85,7.85,9.65)],luz('telao',3.2),'tela',4);fita(-5.9,.9,7.94,7.96,7.60,'cinema')
cx(-6.4,1.4,1.9,3.55,7.03,7.33,CINZA,.01);fita(-6.35,1.35,3.55,3.565,7.31,'cinema',luz('led_f',8))
def cinepol(x,y,z):
    fofo(x-.36,x+.36,y-.42,y+.42,z+.12,z+.44,COURO,.07);o=fofo(x-.36,x+.36,y-.55,y-.32,z+.36,z+1.08,COURO,.09);o.rotation_euler[0]=.16;fofo(x-.30,x+.30,y+.40,y+.80,z+.24,z+.40,COURO,.06)
    for s in(-1,1):fofo(x+s*.47-.10,x+s*.47+.10,y-.48,y+.42,z+.05,z+.62,COURO,.06);cil(x+s*.47,y+.25,.042,z+.60,z+.625,OURO)
    almof(x+.05,y-.18,z+.66,BORDO,math.pi,.38,1.2)
for x in(-5.2,-3.7,-1.3,.2):cinepol(x,2.75,7.33);cinepol(x,4.85,7.03)
v=[];f=[]
for i in range(420):
    x,y,r=R.uniform(-6.4,1.4),R.uniform(1.7,7.9),R.uniform(.004,.011);b=len(v);v+=[(x-r,y-r,10.125),(x-r,y+r,10.125),(x+r,y+r,10.125),(x+r,y-r,10.125)];f.append((b,b+1,b+2,b+3))
malha(v,f,luz('estrela',26),'cinema')
# terraços
guarda(-10.8,-2.4,-.8,-2.4,6.98);guarda(-10.8,-2.4,-10.8,1.2,6.98);guarda(-1.2,-2.45,11.45,-2.45,7.11);guarda(11.45,-2.45,11.45,6.4,7.11)
for x in(5,10.8):
    for y in(-.6,4.2):cx(x-.07,x+.07,y-.07,y+.07,7.1,9.6,OURO,.01)
for i in range(22):y=-.9+i*.25;cx(4.6,11.2,y,y+.08,9.6,9.78,NOGX,.006)
fita(4.7,11.1,-.72,-.69,9.58,'fora');sofa(6.2,9.6,2.4,3.4,7.11,LINHO,'y1',3);cx(7.1,8.7,.9,1.7,7.35,7.42,MARM,.01);cx(7.3,8.5,1.1,1.5,7.11,7.35,OURO,.01);area(8,1.5,9.5,5,3,60,'fora',(0,0,0))
# --- área externa
for i in range(9):spot(-15+i*0,0,0,0,'fora') if False else None
for x in(-10.2,-9.25):pass
for x in(6.02,9.62):spot(x,1.15,.05,55,'fora',50,(x,1.6,3.3))
for y in(5.6,7.4):spot(-9.55,y,.05,60,'fora',45,(-9.2,y,6))
for y in(-.6,1.6,3.8):spot(11.1,y,3.65,45,'fora',45,(10.75,y,6.7))
for x in(-9.8,-7.4,-5,-2.6):embutido(x,-1.5,6.585,70,'fora',60)
for x in(.5,3,5.5,8,10.3):embutido(x,-1.1,3.285,42,'fora',70)
for x in(1,4,7,10):embutido(x,-1.8,6.735,36,'fora',60)
# piscina que chega até a câmera
PX0,PX1,PY0,PY1=-15,6.2,-40,-5
for o in [o for o in S.collection.objects if o.name.startswith('zz')]:pass
cx(PX0-.4,PX1+.4,PY0,PY1+.3,-1.7,-1.6,AZUJ,0);plano([(PX0,PY1,-1.6),(PX1,PY1,-1.6),(PX1,PY1,0),(PX0,PY1,0)],AZUJ);plano([(PX1,PY1,-1.6),(PX1,PY0,-1.6),(PX1,PY0,0),(PX1,PY1,0)],AZUJ);plano([(PX0,PY0,-1.6),(PX0,PY1,-1.6),(PX0,PY1,0),(PX0,PY0,0)],AZUJ)
malha([(PX0,PY0,-.07),(PX1,PY0,-.07),(PX1,PY1,-.07),(PX0,PY1,-.07)],[(0,1,2,3)],AGUA,idx=1)
for x in(-13.5,-10.5,-7.5,-4.5,-1.5,1.5,4):cil(x,PY1-.02,.12,-.95,-.93,PRETO,n=8);area(x,PY1-.06,-.8,.5,.25,260,'piscina',(math.radians(-90),0,0),150)
for y in(-9,-14,-19):area(PX1-.06,y,-.8,.5,.25,200,'piscina',(math.radians(90),0,math.radians(90)),150);area(PX0+.06,y,-.8,.5,.25,200,'piscina',(math.radians(90),0,math.radians(-90)),150)
# prainha com espreguiçadeiras
for x in(-13.2,-11.4):
    fofo(x-.36,x+.36,-3.9,-2.3,.24,.38,LINHO,.05);o=fofo(x-.36,x+.36,-2.35,-1.55,.42,.56,LINHO,.05);o.rotation_euler[0]=.75;cx(x-.38,x+.38,-3.95,-1.7,.16,.24,NOGX,.01)
    for a in(-.33,.33):
        for b in(-3.8,-1.9):cx(x+a-.025,x+a+.025,b-.025,b+.025,0,.17,NOGX,.004)
cil(-12.3,-2.7,.2,.36,.4,MARM);cil(-12.3,-2.7,.02,0,.36,OURO)
# lounge de fogo
sofa(7.2,10.6,-3.0,-2.0,.0,LINHO,'y1',3);sofa(11.0,12.0,-6.2,-2.9,.0,LINHO,'x1',3);cil(9.0,-4.7,.72,.0,.42,MPRETO,n=72,bis=.03);cil(9.0,-4.7,.56,.40,.425,PRETO,n=48)
for k in range(40):a,r=R.random()*6.28,R.random()**.5*.5;o=fofo(9+math.cos(a)*r-.05,9+math.cos(a)*r+.05,-4.7+math.sin(a)*r-.04,-4.7+math.sin(a)*r+.04,.42,.49,PRETO,.03);o.rotation_euler=(R.random(),R.random(),R.random())
for k in range(14):a,r=R.random()*6.28,R.random()**.5*.45;cil(9+math.cos(a)*r,-4.7+math.sin(a)*r,.05,.425,.45,luz('brasa',9),n=10,g='fogo')
ponto(9.0,-4.7,.95,210,'fogo',.22);area(-5,7.44,.78,2.8,.3,70,'fogo',(math.radians(-90),0,0),170)
for x,m in((7.8,TERRA),(8.3,AZUL),(10.1,TERRA)):almof(x,-2.36,.70,m,0)
def balizador(x,y):cx(x-.05,x+.05,y-.05,y+.05,0,.62,PRETOM,.006);cx(x-.045,x+.045,y-.045,y+.045,.55,.60,GLOBO,.0,g='fora');ponto(x,y-.10,.5,9,'fora',.05)
for p in((7,-7.5),(7,-11),(7,-15),(12.8,-1),(13.2,-7),(-15.8,-6),(-15.8,-10),(-15.8,-15),(-13.8,-.4)):balizador(*p)
# --- vegetação
def inst(o,loc,rz=0,e=1,incl=0):
    c=bpy.data.objects.new('i',o.data);c.location=loc;c.rotation_euler=(incl,0,rz);c.scale=(e,)*3
    for m in o.modifiers:k=c.modifiers.new(m.name,m.type)
    S.collection.objects.link(c);return c
def palma(alt,sem):
    r=random.Random(sem);v=[];f=[];cur=.09*alt
    n=26;m=14
    for i in range(n+1):
        t=i/n;ra=.17*(1-.45*t)*(1+.07*(i%2))+.10*max(0,1-t*9)
        for j in range(m):a=j/m*2*math.pi;v.append((cur*t*t+math.cos(a)*ra,math.sin(a)*ra,alt*t))
    for i in range(n):
        for j in range(m):k=(j+1)%m;f.append((i*m+j,i*m+k,(i+1)*m+k,(i+1)*m+j))
    tr=malha(v,f,TRONCO,suave=True,nome='tronco');v=[];f=[]
    for q in range(26):
        az=q*2.399+r.random()*.3;ele=1.15-q/26*1.75+r.uniform(-.1,.1);L=r.uniform(2.3,3.0)*(alt/8)**.4;pts=[];p=Vector((cur,0,alt+.02));d=ele
        for s in range(27):
            pts.append(p.copy());p=p+Vector((math.cos(az)*math.cos(d),math.sin(az)*math.cos(d),math.sin(d)))*(L/26);d-=(.050+.045*s/26)
        lado=Vector((-math.sin(az),math.cos(az),0))
        for s in range(1,26):
            t=s/26;c=(.62*math.sin(min(1,t*1.25+.12)*math.pi*.93)+.06)*(alt/8)**.3;dr=(pts[s+1]-pts[s]).normalized();up=lado.cross(dr)
            for sg in(-1,1):
                for h in(0,.5):
                    o=pts[s].lerp(pts[s+1],h);dir=(lado*sg*.86+dr*.62-Vector((0,0,.30+.35*t))+up*0).normalized();w=dr*.020;b=len(v);mid=o+dir*c*.5+Vector((0,0,.03));end=o+dir*c-Vector((0,0,.10*c));v+=[tuple(o-w*.6),tuple(o+w*.6),tuple(mid+w),tuple(mid-w),tuple(end)];f+=[(b,b+1,b+2,b+3),(b+3,b+2,b+4)]
            b=len(v);w=lado*.014*(1-t*.8);v+=[tuple(pts[s]-w),tuple(pts[s]+w),tuple(pts[s+1]+w),tuple(pts[s+1]-w)];f.append((b,b+1,b+2,b+3))
    co=malha(v,f,FOLP,nome='copa');return tr,co
MP=[palma(8.5,1),palma(6.4,2),palma(10.5,3)]
for (a,b) in MP:a.hide_render=b.hide_render=True
def planta_palma(k,x,y,rz,e=1,luzp=70):
    for o in MP[k]:c=inst(o,(x,y,0),rz,e);c.hide_render=False
    spot(x+.7,y-.9,.08,luzp,'fora',50,(x+.2,y,[8.5,6.4,10.5][k]*e))
for p in((2,-12.6,3.2,.4),(0,-17.4,-1.5,1.9),(1,-11.4,5.8,3),(2,14.0,3.0,2.7),(0,15.6,-3.6,4.4),(1,12.8,-8.2,1.2,.9),(2,18.0,2.0,5.2),(0,-19.0,4,0),(1,-17.6,-7.4,3.4)):planta_palma(*p)
for p in((0,-3,14,1,1.15),(2,8,14,2.2,1.05),(1,13,12,.3,1.3)):planta_palma(*p)
def moita(r,h,n,sem,mat,tam=.09):
    q=random.Random(sem);v=[];f=[]
    for i in range(n):
        a,u=q.random()*6.283,q.random();d=r*(.6+.4*q.random()**.5);c=Vector((math.cos(a)*d*math.sqrt(1-u*u*.9),math.sin(a)*d*math.sqrt(1-u*u*.9),h*u*(.8+.25*q.random())));nn=Vector((c.x,c.y,c.z*.8+.1)).normalized();t=nn.cross(Vector((q.uniform(-1,1),q.uniform(-1,1),q.uniform(-1,1)))).normalized();e=tam*q.uniform(.6,1.4);s=nn.cross(t)*e*.33;k=t*e+nn*e*.35;b=len(v);v+=[tuple(c-k*.5),tuple(c+s),tuple(c+k*.6),tuple(c-s)];f.append((b,b+1,b+2,b+3))
    o=malha(v,f,mat,nome='moita');o.hide_render=True;return o
MO=[moita(.62,.75,5200,1,FOL),moita(.5,1.0,4200,2,FOLE,.12),moita(.42,.5,3600,3,FOL,.07)]
def poem(k,x,y,e=1):c=inst(MO[k],(x,y,0),R.random()*6,e);c.hide_render=False
for i in range(16):poem(R.randrange(3),-15.6-R.random()*2.6,2.8-i*.72,R.uniform(.8,1.35))
for i in range(20):poem(R.randrange(3),12.7+R.random()*4.4,2.6-i*.65,R.uniform(.8,1.4))
for i in range(12):poem(R.randrange(3),-9.9-R.random()*4,1.6+i*.5,R.uniform(.8,1.3))
for i in range(8):poem(2,9.95+R.random()*2.4,-.2+i*.55,R.uniform(.7,1.1))
for i in range(34):poem(R.randrange(2),-20+i*1.2,11.5+R.random(),R.uniform(1.6,2.8))
for x,y,z in((-8.2,6.9,0),(-1.7,.9,0)):
    if z==0 and x<-5:cil(x,y,.28,0,.55,PRETO,.34,bis=.02);o=inst(MP[1][1],(x-.17,y,-1.75),0,.38);o.hide_render=False
malha([(-80,11,-.02),(80,11,-.02),(80,60,-.02),(-80,60,-.02)],[(0,1,2,3)],GRAMA)
# --- morros, cidade e céu
v=[];f=[];n=160
for i in range(n+1):
    x=-420+840*i/n;h=16+13*math.sin(i*.09+1)+7*math.sin(i*.23)+3*math.sin(i*.71)+1.4*math.sin(i*1.9);v+=[(x,330,-8),(x,350,h)]
for i in range(n):f.append((2*i,2*i+2,2*i+3,2*i+1))
malha(v,f,liso('morro',(.010,.014,.022),1),suave=True)
for cor,nm,q in(((1,.62,.30),'cid1',2300),((1,.86,.66),'cid2',900),((.6,.8,1),'cid3',220)):
    v=[];f=[]
    for i in range(q):
        x=R.gauss(-20,170);y=R.uniform(230,328);z=-7+(y-230)*.13*R.random()**1.6+R.random()*2;e=R.uniform(.10,.26);b=len(v);v+=[(x-e,y,z-e),(x+e,y,z-e),(x+e,y,z+e),(x-e,y,z+e)];f.append((b,b+1,b+2,b+3))
    malha(v,f,luz(nm,16,cor),'ceu')
w=bpy.data.worlds.new('ceu');S.world=w;w.use_nodes=True;w.lightgroup='ceu';t=w.node_tree;nn=t.nodes;bg=nn['Background'];g=nn.new('ShaderNodeNewGeometry');sp=nn.new('ShaderNodeSeparateXYZ');t.links.new(g.outputs['Incoming'],sp.inputs[0])
tc=nn.new('ShaderNodeTexCoord');t.links.new(tc.outputs['Generated'],sp.inputs[0]);cr=nn.new('ShaderNodeValToRGB');t.links.new(sp.outputs[2],cr.inputs[0]);e=cr.color_ramp.elements
for p,c in((0,(.42,.20,.11)),(.045,(.40,.20,.15)),(.11,(.20,.155,.21)),(.24,(.075,.105,.21)),(.5,(.022,.048,.125)),(1,(.008,.020,.065))):
    if p==0:x=e[0]
    elif p==1:x=e[-1]
    else:x=e.new(p)
    x.color=(*c,1)
nz=nn.new('ShaderNodeTexNoise');mp=nn.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1.2,1.2,7);t.links.new(tc.outputs['Generated'],mp.inputs[0]);t.links.new(mp.outputs[0],nz.inputs['Vector']);nz.inputs['Scale'].default_value=1.7;nz.inputs['Detail'].default_value=8;nz.inputs['Roughness'].default_value=.62;nr=nn.new('ShaderNodeValToRGB');t.links.new(nz.outputs[0],nr.inputs[0]);nr.color_ramp.elements[0].position=.46;nr.color_ramp.elements[1].position=.72;nr.color_ramp.elements[1].color=(.34,.34,.34,1)
mx=nn.new('ShaderNodeMix');mx.data_type='RGBA';t.links.new(nr.outputs[0],mx.inputs[0]);t.links.new(cr.outputs[0],mx.inputs[6]);mx.inputs[7].default_value=(.36,.24,.25,1);t.links.new(mx.outputs[2],bg.inputs[0]);bg.inputs[1].default_value=.55
# ---------- câmeras ----------
def arg(n,d):return type(d)(sys.argv[sys.argv.index(n)+1]) if n in sys.argv else d
TOMA=arg('--toma','ext');FMT=arg('--fmt','l');SPP=arg('--spp',32);ESC=arg('--esc',.4);SAIDA=arg('--saida','t')
#       posição, alvo, campo horizontal, deslocamento vertical, foco
CAMS={'extl':((8.6,-26,1.55),(.6,0,1.55),67,.085,-.115),'extp':((3.6,-29.5,1.5),(.35,0,1.5),48,-.02,0),
'salal':((-8.3,.75,1.45),(-3.9,7.6,1.45),84,.10,0),'salap':((-7.9,.6,1.45),(-4.5,7.6,1.45),58,.12,0),
'suitel':((9.9,-.35,4.95),(3.6,5.4,4.95),74,-.03,0),'suitep':((7.6,-.5,4.95),(4.4,5.6,4.95),50,-.06,0),
'cinemal':((-2.5,1.75,8.75),(-2.5,8,8.75),88,-.02,0),'cinemap':((-2.5,1.72,8.75),(-2.5,8,8.75),66,-.06,0)}
p,a,fov,dy,_=CAMS[TOMA+FMT];c=bpy.data.cameras.new('c');c.sensor_fit='HORIZONTAL';c.angle=math.radians(fov);c.shift_y=dy;c.shift_x=_;c.clip_end=2000;c.clip_start=.05;o=bpy.data.objects.new('c',c);o.location=p;o.rotation_euler=(Vector(a)-Vector(p)).to_track_quat('-Z','Y').to_euler();S.collection.objects.link(o);S.camera=o
W,H=(1920,1080) if FMT=='l' else (1080,2340)
