import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { projects, categories } from '../src/data.js';
test('portfolio keeps all five remaining original concepts and adds four exact live projects with Positive Vibe in Creative Designs with local previews',()=>{
 const expected={
  'hs-web-studio':'https://hs-web-studio-zda.caffeine.xyz/',
  'positive-vibe':'https://subahariharanhspositivevibe.lovable.app/',
  'waste2worth':'https://waste2worth.youware.app/',
  'ai-web-project':'https://harithaharan36-ai.github.io/aiweb/',
 };
 assert.equal(projects.length,20);assert.equal(new Set(projects.map(p=>p.id)).size,20);
 for(const id of ['bloom','solstice','aureum','birthday','orbit'])assert.ok(projects.find(p=>p.id===id&&!p.liveUrl));
 for(const[id,url]of Object.entries(expected)){
  const project=projects.find(p=>p.id===id);assert.equal(project.category,id==='positive-vibe'?'Creative Designs':'Websites');assert.equal(project.liveUrl,url);assert.ok(existsSync(new URL('../public'+project.thumbnail,import.meta.url)));assert.ok(project.thumbnailAlt);
 }
 assert.ok(!projects.some(p=>p.category==='UI/UX'||p.id==='form'));
 assert.equal(projects.filter(p=>p.category==='Websites').length,4);
 assert.deepEqual(categories,['All','Websites','Posters','Logos','Creative Designs']);
});

test('Thambi Sorry is a separate Creative Designs live project with a local actual screenshot',()=>{
 const matches=projects.filter(p=>p.id==='thambi-sorry');assert.equal(matches.length,1);
 const p=matches[0];assert.equal(p.title,'Thambi Sorry');assert.equal(p.category,'Creative Designs');assert.equal(p.liveUrl,'https://harithaharan36-ai.github.io/thambisorry/');assert.equal(p.previewKind,'screenshot');assert.ok(existsSync(new URL('../public'+p.thumbnail,import.meta.url)));assert.ok(p.thumbnailAlt);
 assert.equal(projects.filter(p=>p.category==='Creative Designs').length,4);assert.equal(projects.filter(p=>p.category==='Websites').length,4);
});


test('uploaded logo photos are removed while the original Aureum logo remains',()=>{
 const removed=['elevate-identity','global-nexus','symmetra','prestige-nexus'];
 assert.ok(projects.some(p=>p.id==='aureum'&&p.category==='Logos'));
 for(const id of removed){assert.ok(!projects.some(p=>p.id===id));assert.ok(!existsSync(new URL('../public/projects/logos/'+id+'.png',import.meta.url)));assert.ok(!existsSync(new URL('../public/projects/logos/'+id+'-thumb.webp',import.meta.url)));}
});


test('four new supplied logos retain exact original image bytes and appear only under Logos',async()=>{
 const {readFileSync}=await import('node:fs');const {createHash}=await import('node:crypto');
 const expected={"harisuba-burger-logo": "79185a70765db7fc218c0a8b9c06d6b40c83fddf10df0ddc3f032ae13c849c56", "jh-logo": "2166fb7ef112643b524a5aeaaf662326cc302d7d4ecd4730320f91be9ed61737", "hs-coffee-logo": "c43fe0cccb3204b5c7341216bf8286ab1e85ec80a0d0e6d2bdada88f11060f2d", "hari-suba-logo": "8263465d5642cb3775d748bbbdbac89bb5f6e586a3708dd15dac63377d207417"};assert.equal(projects.filter(p=>p.category==='Logos').length,5);
 for(const [id,hash]of Object.entries(expected)){const p=projects.find(p=>p.id===id);assert.ok(p);assert.equal(p.category,'Logos');assert.ok(existsSync(new URL('../public'+p.thumbnail,import.meta.url)));assert.equal(createHash('sha256').update(readFileSync(new URL('../public'+p.image,import.meta.url))).digest('hex'),hash);assert.ok(p.imageWidth>0&&p.imageHeight>0);}
});
