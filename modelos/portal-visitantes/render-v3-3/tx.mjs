import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import fs from 'fs';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
for(const f of fs.readdirSync('glb').filter(f=>/^(fabric|floor|wall|timber)/.test(f))){const d=await io.read('glb/'+f);const n=f.replace('.glb','');const m=d.getRoot().listMaterials()[0];const w=(t,s)=>t&&fs.writeFileSync('tex/'+n+'-'+s+'.webp',t.getImage());w(m.getBaseColorTexture(),'d');w(m.getMetallicRoughnessTexture(),'r');w(m.getNormalTexture(),'n')}
const D='baixa/pmndrs-assets-1.7.0/package/hdri/';for(const f of fs.readdirSync(D).filter(f=>f.endsWith('.js')))fs.writeFileSync('hdri/'+f.replace('.js',''),Buffer.from(fs.readFileSync(D+f,'utf8').match(/base64,([A-Za-z0-9+/=]+)/)[1],'base64'))
