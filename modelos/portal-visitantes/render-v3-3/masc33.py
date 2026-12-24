"""máscara do tecido fechado: python masc33.py formato"""
import sys,json;sys.path.insert(0,'/home/user/filme');import cam33 as M
FMT=sys.argv[1];RES=[900,1600] if FMT=='p' else [1600,900];sys.argv=['x','--cortina',json.dumps(dict(ceu=.35,fotos=[],spp=24,res=RES))];exec(open('/home/user/filme/r33.py').read())
p,a,mm=M.PARA[FMT]['ext'];cam.location=p;cam.rotation_euler=(Vector(a)-Vector(p)).to_track_quat('-Z','Y').to_euler();c.lens=mm;c.dof.use_dof=False;W,H=RES
def em(n,c):
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;t.nodes.clear();e=t.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(c,c,c,1);o=t.nodes.new('ShaderNodeOutputMaterial');t.links.new(e.outputs[0],o.inputs[0]);return m
B_,P_=em('b_',1),em('p_',0)
for o in list(S.objects):
    if o.type=='LIGHT':o.hide_render=True
    if o.type!='MESH' or not o.data.materials:continue
    n=o.data.materials[0]
    if n==VIDRO:o.hide_render=True;continue
    for i in range(len(o.data.materials)):o.data.materials[i]=B_ if n==CORT else P_
S.world.node_tree.nodes['Background'].inputs[1].default_value=0
S.render.engine='CYCLES';C=S.cycles;C.samples=24;C.use_denoising=False;C.max_bounces=0;C.use_adaptive_sampling=False
S.view_settings.view_transform='Raw';S.render.resolution_x=W;S.render.resolution_y=H;S.render.resolution_percentage=100
S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='BW';S.render.image_settings.color_depth='8';S.render.filepath=f'/home/user/filme/s33/masc{FMT}.png';bpy.ops.render.render(write_still=True)
