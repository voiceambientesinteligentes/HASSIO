import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {MeshoptDecoder} from 'meshoptimizer';import fs from 'fs';
await MeshoptDecoder.ready;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});
const D='/home/user/filme/baixa/fitout-assets-1.2.0/package/models/';
for(const f of fs.readdirSync(D).filter(f=>f.endsWith('.js')&&!f.includes('-lite'))){const s=fs.readFileSync(D+f,'utf8');const b=s.match(/[A-Za-z0-9+/=]{500,}/)[0];const d=await io.readBinary(Buffer.from(b,'base64'));for(const e of d.getRoot().listExtensionsUsed())if(/meshopt|quant/i.test(e.extensionName))e.dispose();
let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];await io.write('glb/'+f.replace('.js','.glb'),d);console.log(f,d.getRoot().listTextures().map(t=>(t.getSize()||[]).join('x')).join(' '))}
