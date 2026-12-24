"""fotos paradas, uma camada por grupo de luz: python rende33.py parada formato spp [--cortina]"""
import sys,os,json;sys.path.insert(0,'/home/user/filme');import cam33 as M
TOMA_,FM,SP=sys.argv[1],sys.argv[2],int(sys.argv[3]);FC='--cortina' in sys.argv;RES=[900,1600] if FM=='p' else [1600,900];sys.argv=['x']+(['--cortina'] if FC else [])+[json.dumps(dict(ceu=.35,fotos=[],spp=SP,res=RES))]
exec(open('/home/user/filme/r33.py').read())
p,a,mm=M.PARA[FM][TOMA_];cam.location=p;cam.rotation_euler=(Vector(a)-Vector(p)).to_track_quat('-Z','Y').to_euler();c.lens=mm;c.dof.use_dof=True;c.dof.aperture_fstop=3.2;c.dof.focus_distance=M.FOCO[TOMA_]
C.use_adaptive_sampling=False;C.use_denoising=False;C.transparent_max_bounces=16;VL.use_pass_z=True;VL.use_pass_object_index=True;VL.cycles.denoising_store_passes=True;S.render.use_persistent_data=False
i=S.render.image_settings;i.media_type='MULTI_LAYER_IMAGE';i.file_format='OPEN_EXR_MULTILAYER';i.color_depth='16';i.exr_codec='ZIP';n='/home/user/filme/s33/'+TOMA_+FM+('c' if FC else '');S.render.filepath=n+'.exr';bpy.context.view_layer.update()
W,H=RES;json.dump({'m':[list(r) for r in cam.matrix_world],'tf':36/mm*W/H,'dx':0,'dy':0,'W':W,'H':H},open(n+'.json','w'));t0=time.time();bpy.ops.render.render(write_still=True);print('TEMPO',n,round(time.time()-t0),flush=True)
