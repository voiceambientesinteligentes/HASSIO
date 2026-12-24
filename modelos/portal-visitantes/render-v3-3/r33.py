import sys,time,json
A=json.loads(sys.argv[-1]);CEUROT=A.get('rot',200);CEU=A.get('ceu',.06);LADO=A.get('lado',0);t0=time.time()
exec(open('/home/user/filme/casa33.py').read());print('CENA',round(time.time()-t0),len(S.objects))
S.render.engine='CYCLES';C=S.cycles;C.device='CPU';C.samples=A.get('spp',32);C.use_adaptive_sampling=True;C.adaptive_threshold=.02;C.adaptive_min_samples=16;C.use_denoising=True;C.denoiser='OPENIMAGEDENOISE';C.max_bounces=8;C.diffuse_bounces=4;C.glossy_bounces=4;C.transparent_max_bounces=16;C.transmission_bounces=4;C.sample_clamp_indirect=3;C.caustics_reflective=C.caustics_refractive=False;C.blur_glossy=1.;C.use_light_tree=True
S.render.use_persistent_data=True;S.render.film_transparent=False;W,H=A.get('res',[540,960]);S.render.resolution_x=W;S.render.resolution_y=H
i=S.render.image_settings;i.file_format='OPEN_EXR';i.color_depth='16'
c=bpy.data.cameras.new('c');c.sensor_fit='VERTICAL';c.sensor_height=36;c.clip_end=2000;c.clip_start=.05;cam=bpy.data.objects.new('c',c);S.collection.objects.link(cam);S.camera=cam
for q in A['fotos']:
    p,a=q['p'],q['a'];c.lens=q.get('mm',26);c.shift_y=q.get('dy',0);cam.location=p;cam.rotation_euler=(Vector(a)-Vector(p)).to_track_quat('-Z','Y').to_euler();c.dof.use_dof=True;c.dof.aperture_fstop=q.get('f',2.8);c.dof.focus_distance=q.get('foco',(Vector(a)-Vector(p)).length)
    S.render.filepath='/home/user/filme/out/'+q['n']+'.exr';t0=time.time();bpy.ops.render.render(write_still=True);print('TEMPO',q['n'],round(time.time()-t0,1))
