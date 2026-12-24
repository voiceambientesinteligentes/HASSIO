// anda em tempo real e fotografa: node real.js pre W H seg:#seletor ... (número solto = só espera)
const {chromium}=require('playwright');const [,,pre,W,H,...plano]=process.argv;(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:+W,height:+H}});p.on('pageerror',e=>console.log('ERRO',e.message));
await p.goto('http://localhost:8766/v3-3.html');await p.waitForTimeout(1500);let i=0;for(const q of plano){const [t,s]=q.split('@');if(s)await p.evaluate(s=>document.querySelector(s).click(),s);await p.waitForTimeout(+t*1000);await p.screenshot({path:`/tmp/${pre}${i++}.png`})}
console.log(await p.evaluate(()=>[document.getElementById('diz').textContent,document.getElementById('c').width]));await b.close();
require('child_process').execSync(`python3 -c "
from PIL import Image
I=[Image.open('/tmp/${pre}%d.png'%i).convert('RGB') for i in range(${i})];S=Image.new('RGB',(sum(i.width+4 for i in I),I[0].height));x=0
for i in I:S.paste(i,(x,0));x+=i.width+4
S.save('/tmp/s.jpg',quality=90)"`)})()
