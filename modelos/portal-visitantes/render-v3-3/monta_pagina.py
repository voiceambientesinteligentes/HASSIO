"""gera web33/v3-3.html a partir de src-V33.html"""
import base64,json,os,sys
D='web33';b=lambda f:base64.b64encode(open('/home/user/portal/p/'+f,'rb').read()).decode()
i={t+f:json.load(open(f'{D}/{t}{f}.json')) for t in('ext','sala','cozinha','suite','cinema') for f in 'pl' if os.path.exists(f'{D}/{t}{f}.json')}
s=open('src-V33.html').read()
P=('ext','sala','cozinha','suite','cinema');F=' '.join(a+'-'+b for a in P for b in P if a!=b and all(os.path.exists(f'{D}/c33-{f}-{a}-{b}.mp4') for f in 'pl'))
for k,v in(('{{FILMES}}',F),('{{FONTE}}',b('node_modules/@fontsource-variable/sora/files/sora-latin-wght-normal.woff2')),('{{LOGO}}',b('logo.webp')),('{{INFO}}',json.dumps(i,separators=(',',':'))),('{{QTE}}','vec3(1.32,.92,.55)'),('{{FRI}}','vec3(1.11,.89,1.26)')):s=s.replace(k,v)
open(D+'/v3-3.html','w').write(s);print(len(s),list(i))
