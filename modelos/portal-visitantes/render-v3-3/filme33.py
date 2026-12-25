"""quadros do passeio: SO="trecho trecho" python filme33.py formato cor|prof (os que entram pela frente da cozinha vão à parte dos outros)"""
import sys,json,os,time;sys.path.insert(0,'/home/user/filme');import cam33 as M
FM,MODO=sys.argv[1:3];RES=[540,960] if FM=='p' else [960,540];SO=os.environ.get('SO','').split();sys.argv=['x',json.dumps(dict(coz=int(any('cozinha' in s and s!='sala-cozinha' for s in SO)),ceu=.35,fotos=[],spp=int(os.environ.get('SPP','20' if FM=='p' else '15')),res=RES))];exec(open('/home/user/filme/r33.py').read())
D='/home/user/filme/q33/'+FM+'/';cam.rotation_mode='QUATERNION';meta={}
for z,s in enumerate(M.SEGS):
    n=M.nf(s);qa=None
    for f in range(-1,n+2):
        t=max(0,min(n,f))/M.FPS;p,a,mm=M.em(s,FM,t);q=(Vector(a)-Vector(p)).to_track_quat('-Z','Y')
        if qa and qa.dot(q)<0:q.negate()
        qa=q;cam.location=p;cam.rotation_quaternion=q;c.lens=mm;c.dof.focus_distance=M.foco(s,t)
        for o_,k in((cam,'location'),(cam,'rotation_quaternion'),(c,'lens'),(c.dof,'focus_distance')):o_.keyframe_insert(k,frame=z*1000+f+10)
        meta[f'{s}{f}']=dict(p=p,q=list(q),mm=mm)
json.dump(meta,open(D+'cam.json','w'));c.dof.use_dof=True;c.dof.aperture_fstop=3.2;S.render.use_motion_blur=True;S.render.motion_blur_shutter=.5;S.frame_start=0;S.frame_end=9999;C.seed=7
if MODO=='prof':
    for o in S.objects:
        if o.type=="MESH" and any(m and m.name in("vidro","agua") for m in o.data.materials):o.hide_render=True
    C.samples=1;C.use_denoising=False;S.render.use_motion_blur=False;c.dof.use_dof=False;C.max_bounces=0;VL.use_pass_z=True;VL.pass_alpha_threshold=.5;i.media_type='MULTI_LAYER_IMAGE';i.file_format='OPEN_EXR_MULTILAYER';i.color_depth='32'
# quadros a mais onde algo passa perto da câmera (rodar com EXTRA=1)
EXTRA={'ext-sala':list(range(81,112,6)),'sala-cozinha':list(range(57,88,6)),'sala-suite':list(range(21,154,6)),'suite-cinema':list(range(27,58,6))+list(range(117,142,6)),
 'ext-cozinha':list(range(81,142,6)),'ext-suite':list(range(81,124,6)),'ext-cinema':list(range(87,148,6)),'sala-cinema':list(range(9,142,6)),'suite-cozinha':list(range(21,148,6)),'cinema-cozinha':list(range(21,166,6))}
for z,s in enumerate(M.SEGS):
    if SO and s not in SO:continue
    for f in EXTRA.get(s,[])+[M.nf(s)] if os.environ.get('EXTRA') else range(0,M.nf(s)+1,6):
        S.render.filepath=f"{D}{'z' if MODO=='prof' else 'f'}-{s}-{f:03d}.exr"
        if os.path.exists(S.render.filepath):continue
        t0=time.time();S.frame_set(z*1000+f+10);bpy.ops.render.render(write_still=True);print('Q',FM,s,f,round(time.time()-t0,1),flush=True)
print('FIM',FM,MODO,flush=True)
