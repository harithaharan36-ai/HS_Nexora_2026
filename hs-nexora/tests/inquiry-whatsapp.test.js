import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { memoryPersistence } from './persistence-fixture.js';
import { createHash } from 'node:crypto';
import { createApp } from '../server/app.js';
import { createInquiryMessage } from '../shared/inquiry-whatsapp.js';
import { projects } from '../src/data.js';

async function isolated(run) {
 const store=memoryPersistence();
 const service=createApp({env:{},...store,minimumAge:0});
 const server=await new Promise(resolve=>{const s=service.app.listen(0,'127.0.0.1',()=>resolve(s));});
 const base=`http://127.0.0.1:${server.address().port}`;
 try { await run({ ...service, ...store, base, payload: async()=>({name:'  Anu & Hari  ',email:'hello+test@example.com',whatsapp:'+91 94873 15766',service:'Graphic Designing',description:'Poster design: 50% & more?\nதமிழ் / ✨ #event = launch',website:'',consent:true,token:(await(await fetch(base+'/api/inquiry-token')).json()).token}),post:body=>fetch(base+'/api/inquiries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})}); }
 finally {await new Promise(resolve=>server.close(resolve));service.close();}
}
test('saved inquiry returns the exact destination and complete encoded, normalized details',async()=>isolated(async({rows,payload,post})=>{
 const input=await payload();const response=await post(input);assert.equal(response.status,201);const result=await response.json();
 const row=rows.get(result.id);assert.ok(row);assert.equal(result.stored,true);
 const url=new URL(result.whatsappUrl);assert.equal(url.origin,'https://wa.me');assert.equal(url.pathname,'/919487315766');assert.equal([...url.searchParams.keys()].join(','),'text');
 assert.equal(url.searchParams.get('text'),createInquiryMessage(row));assert.ok(result.whatsappUrl.includes('%26'));assert.ok(result.whatsappUrl.includes('%0A'));
 for(const value of [row.id,row.name,row.email,row.whatsapp,row.service,row.description])assert.ok(url.searchParams.get('text').includes(value));
}));
test('optional customer WhatsApp may be blank without changing the studio destination',async()=>isolated(async({payload,post})=>{
 const response=await post({...await payload(),whatsapp:''});assert.equal(response.status,201);const result=await response.json();assert.ok(new URL(result.whatsappUrl).searchParams.get('text').includes('CUSTOMER WHATSAPP: Not provided'));
}));
test('validation or database failure never provides a WhatsApp draft or saved confirmation',async()=>isolated(async({rows,setFail,payload,post})=>{
 const rejected=await post({...await payload(),consent:false});assert.equal(rejected.status,400);let result=await rejected.json();assert.equal(result.whatsappUrl,undefined);assert.equal(result.stored,undefined);assert.equal(rows.size,0);
 const input=await payload();setFail(true);const failed=await post(input);assert.equal(failed.status,503);result=await failed.json();assert.equal(result.whatsappUrl,undefined);assert.equal(result.stored,undefined);
}));
test('six supplied posters use local thumbnails and byte-identical full-size originals',()=>{
 const expected={"prompt-to-prototype": "829d523820e7146289c0b431aa9e921317a6c237112f71e690e545053f989e6d", "electro-enigma": "15eacbbf80a628f0a1a596380cc399716dcbaef51d643d5ae63d553d6c0aa9fe", "ieee-inaugural-2026": "16cb4e25478d94faa76efc16b78089738b537c18911f67303b4de78e8ccad418", "food-shop": "36057d09fc2eb9134c89f2ff96fd4e9dcb9fbec1c68a9e5753b717826c02408e", "coffee-shop": "49c2141e9b8d20a4740d3542eb00a279926eff9036cf4102b91202cde95f624c", "burger-shop": "49d17b08a0e861d67388e62b4ad80748a6013e524a68847cdd83dbc4ecfd295e"};
 assert.ok(!projects.some(p=>p.id==='life-beyond-the-classroom'));assert.ok(!existsSync(new URL('../public/projects/posters/life-beyond-the-classroom.png',import.meta.url)));
 const posters=projects.filter(p=>p.image&&p.category==='Posters');assert.equal(posters.length,6);assert.equal(projects.filter(p=>p.category==='Posters').length,7);
 for(const project of posters){assert.equal(project.category,'Posters');assert.ok(existsSync(new URL('../public'+project.thumbnail,import.meta.url)));const data=readFileSync(new URL('../public'+project.image,import.meta.url));assert.equal(createHash('sha256').update(data).digest('hex'),expected[project.id]);assert.ok(project.thumbnailAlt);}
});
