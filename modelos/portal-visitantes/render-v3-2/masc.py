"""máscara do tecido das cortinas fechadas: branco onde a cortina aparece para a câmera"""
import sys;sys.argv.append('--cortina');exec(open('/home/user/cine/casa_final.py').read())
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
S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='BW';S.render.image_settings.color_depth='8';S.render.filepath=f'/home/user/cine/masc{FMT}.png';bpy.ops.render.render(write_still=True)
