import base64,json,sys
D=sys.argv[1];b=lambda f:base64.b64encode(open('/home/user/portal/p/'+f,'rb').read()).decode()
i={t+f:json.load(open(f'{D}/{t}{f}.json')) for t in('ext','sala','suite','cinema') for f in 'pl'}
s=open('src-V32.html').read().replace('{{FONTE}}',b('node_modules/@fontsource-variable/sora/files/sora-latin-wght-normal.woff2')).replace('{{LOGO}}',b('logo.webp')).replace('{{INFO}}',json.dumps(i,separators=(',',':')))
open(D+'/v3-2.html','w').write(s);print(len(s))
