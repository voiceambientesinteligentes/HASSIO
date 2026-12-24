import sys;exec(open('/home/user/cine/casa_final.py').read())
S.render.engine='CYCLES';C=S.cycles;C.device='CPU';C.samples=SPP;C.use_adaptive_sampling=False;C.use_denoising=False;C.max_bounces=9;C.diffuse_bounces=4;C.glossy_bounces=4;C.transparent_max_bounces=14;C.transmission_bounces=4;C.sample_clamp_indirect=4;C.sample_clamp_direct=0;C.caustics_reflective=C.caustics_refractive=False;C.blur_glossy=.6;C.use_light_tree=True
S.render.threads_mode='AUTO';S.render.resolution_x=int(W*ESC);S.render.resolution_y=int(H*ESC);S.render.resolution_percentage=100;S.render.film_transparent=False;S.render.use_persistent_data=False
VL.use_pass_z=True;VL.use_pass_object_index=True;VL.cycles.denoising_store_passes=True;VL.use_pass_diffuse_color=False
i=S.render.image_settings
try:i.media_type='MULTI_LAYER_IMAGE'
except Exception as x:print(x)
i.file_format='OPEN_EXR_MULTILAYER';i.color_depth='16';i.exr_codec='ZIP';S.render.filepath='/home/user/cine/'+SAIDA+'.exr'
import json
bpy.context.view_layer.update();json.dump({'m':[list(r) for r in o.matrix_world],'fov':fov,'dy':dy,'dx':_,'W':W,'H':H},open('/home/user/cine/'+SAIDA+'.json','w'))
t0=time.time();bpy.ops.render.render(write_still=True);print('TEMPO',round(time.time()-t0),'objs',len(S.objects))
