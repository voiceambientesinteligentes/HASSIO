import sys,json,os,time;sys.path.insert(0,'/home/user/filme');import cam as CM
MODO=int(sys.argv[1]);sys.argv=['x','{"ceu":0.35,"fotos":[],"spp":%s,"res":[540,960]}'%os.environ.get('SPP','28')];exec(open('/home/user/filme/r33.py').read())
import numpy as np
os.makedirs('/home/user/filme/q',exist_ok=True);cam_=S.camera;cam_.rotation_mode='QUATERNION';qa=None;meta={}
def foco(s):
    pts=[(0,18),(3.6,7),(6.3,4.2),(8,4.5),(12,3.2)];return float(np.interp(s,*zip(*pts)))
for f in range(-1,CM.NF+3):
    s=max(0,min(CM.SEG,f/CM.FPS));p,a,mm=CM.em(CM.tempo(s));q=(Vector(a)-Vector(p)).to_track_quat('-Z','Y')
    if qa and qa.dot(q)<0:q.negate()
    qa=q;cam_.location=p;cam_.rotation_quaternion=q;c.lens=mm;c.dof.focus_distance=foco(s)
    for o_,k in((cam_,'location'),(cam_,'rotation_quaternion'),(c,'lens'),(c.dof,'focus_distance')):o_.keyframe_insert(k,frame=f)
    meta[f]=dict(p=p,q=list(q),mm=mm)
json.dump(meta,open('/home/user/filme/q/cam.json','w'));c.dof.use_dof=True;c.dof.aperture_fstop=3.2;S.render.use_motion_blur=True;S.render.motion_blur_shutter=.5
S.frame_start=0;S.frame_end=CM.NF;C.seed=7
fr=sorted(range(0,CM.NF+1,3),key=lambda f:(f%6!=0,f))
if MODO==2:
    for o in S.objects:
        if o.type=="MESH" and any(m and m.name in("vidro","agua") for m in o.data.materials):o.hide_render=True
if MODO==2:
    C.samples=1;C.use_denoising=False;S.render.use_motion_blur=False;c.dof.use_dof=False;C.max_bounces=0;VL.use_pass_z=True;VL.pass_alpha_threshold=.5;i.media_type='MULTI_LAYER_IMAGE';i.file_format='OPEN_EXR_MULTILAYER';i.color_depth='32'
for f in fr:
    S.render.filepath='/home/user/filme/q/%s%03d.exr'%('z' if MODO==2 else 'f',f)
    if os.path.exists(S.render.filepath):continue
    t0=time.time();S.frame_set(f);bpy.ops.render.render(write_still=True);print('Q',f,round(time.time()-t0,1),flush=True)
print('FIM')
