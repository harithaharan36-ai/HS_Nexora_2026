import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createApp} from '../server/app.js';
import {createFormSessionStore,digest} from '../server/persistence.js';
import {createReferenceTickets,validReferenceSpecs} from '../server/reference-tickets.js';
import {migrateInquiries} from '../server/migrate-inquiries.js';
import {prepareDirectReferences} from '../src/order/upload-references.js';
import {cloudFixture} from './cloud-fixture.js';

test('Node is pinned to 22.x and the clean lock has no SQLite/native compilation dependency',()=>{
 const pkg=JSON.parse(readFileSync(new URL('../package.json',import.meta.url)));const lock=JSON.parse(readFileSync(new URL('../package-lock.json',import.meta.url)));
 assert.equal(pkg.engines.node,'22.x');assert.equal(lock.packages[''].engines.node,'22.x');assert.ok(!pkg.dependencies['better-sqlite3']);assert.ok(!Object.keys(lock.packages).some(k=>k.includes('better-sqlite3')));
 const config=JSON.parse(readFileSync(new URL('../vercel.json',import.meta.url)));assert.equal(config.outputDirectory,'dist');assert.ok(config.rewrites.some(r=>r.source==='/order'));assert.ok(config.rewrites.some(r=>r.source==='/admin'));
 for(const name of ['app.js','orders.js','persistence.js','reference-tickets.js'])assert.ok(!/better-sqlite3|mkdir|writeFile|DATABASE_PATH/.test(readFileSync(new URL('../server/'+name,import.meta.url),'utf8')));
});
test('opaque hashed sessions survive separate stores, enforce scope/IP/expiry and bind atomically',async()=>{
 const sb=cloudFixture(),a=createFormSessionStore(sb),b=createFormSessionStore(sb);const token=await a.issue('order','192.0.2.1');assert.match(token,/^[a-f0-9]{48}$/);assert.ok(await b.get('order',token,'192.0.2.1'));assert.equal(await b.get('inquiry',token,'192.0.2.1'),null);assert.equal(await b.get('order',token,'192.0.2.2'),null);
 const id='bd68f83e-e5a3-4d0c-ae25-288842788976';assert.equal(await b.bind('order',token,id),true);assert.equal(await a.bind('order',token,'other-request'),false);assert.equal((await a.get('order',token,'192.0.2.1')).requestId,id);
 const row=sb.tables.get('hs_nexora_form_sessions')[0];assert.equal(row.token_hash,digest(token));assert.ok(!JSON.stringify(row).includes(token));row.expires_at=new Date(Date.now()-1).toISOString();assert.equal(await b.get('order',token,'192.0.2.1'),null);
});
test('a token issued by one Express instance saves through another; replay cannot insert twice',async()=>{
 const sb=cloudFixture();const a=createApp({env:{},serviceClient:sb,minimumAge:0}),b=createApp({env:{},serviceClient:sb,minimumAge:0});
 const servers=await Promise.all([a,b].map(({app})=>new Promise(resolve=>{const server=app.listen(0,'127.0.0.1',()=>resolve(server));})));
 try{
  const bases=servers.map(s=>`http://127.0.0.1:${s.address().port}`);const token=(await(await fetch(bases[0]+'/api/inquiry-token')).json()).token;
  const payload={token,name:'Instance QA',email:'cross@example.com',whatsapp:'',service:'Graphic Designing',description:'Serverless cross-instance inquiry validation.',website:'',consent:true};
  const submit=base=>fetch(base+'/api/inquiries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
  const response=await submit(bases[1]);assert.equal(response.status,201);const data=await response.json();assert.equal(data.stored,true);assert.equal(new URL(data.whatsappUrl).pathname,'/919487315766');assert.equal(sb.tables.get('inquiries').length,1);assert.equal((await submit(bases[0])).status,403);assert.equal(sb.tables.get('inquiries').length,1);
 }finally{await Promise.all(servers.map(s=>new Promise(resolve=>s.close(resolve))));}
});
test('legacy migration is idempotent, verifies every field and refuses to overwrite conflicting data',async()=>{
 const sb=cloudFixture();const row={id:'HS-LEGACYQA',name:'Legacy QA',email:'legacy@example.com',whatsapp:'',service:'Logo Design',description:'Legacy text & தமிழ்',created_at:'2026-11-27T12:34:56.123Z',notification_status:'not_configured'};
 assert.deepEqual(await migrateInquiries(sb,[row]),{sourceRows:1,inserted:1,verified:1});assert.deepEqual(await migrateInquiries(sb,[row]),{sourceRows:1,inserted:0,verified:1});await assert.rejects(()=>migrateInquiries(sb,[{...row,name:'Do not overwrite'}]),/different data/);assert.equal(sb.tables.get('inquiries')[0].name,'Legacy QA');
});
test('private upload tickets reject tampering, wrong form sessions and wrong order IDs',()=>{
 const tickets=createReferenceTickets('a-test-secret-at-least-32-characters-long'),token='a'.repeat(48),id='bd68f83e-e5a3-4d0c-ae25-288842788976';const spec={name:'reference.png',size:100,mime:'image/png',kind:'Reference Images'};const issued=tickets.issue(spec,token,id);
 assert.equal(tickets.read(issued.ticket,token,id).path,issued.file.path);assert.equal(tickets.read(issued.ticket+'x',token,id),null);assert.equal(tickets.read(issued.ticket,'b'.repeat(48),id),null);assert.equal(tickets.read(issued.ticket,token,'wrong'),null);assert.equal(validReferenceSpecs([{...spec,size:5242881}]),false);assert.equal(validReferenceSpecs(Array(5).fill({...spec,size:5242880})),false);
});
test('Vercel sends reference bytes to the signed private-storage URL, never through the function',async()=>{
 const calls=[],file=new Blob(['file-bytes'],{type:'image/png'});file.name='test.png';const api=async(url,options)=>{calls.push({url,options});return url==='/api/orders/references/sign'?Response.json({uploads:[{ticket:'signed-ticket',url:'https://storage.example.test/signed-upload'}]}):new Response('',{status:200});};
 const result=await prepareDirectReferences([{file,kind:'Reference Images'}],'opaque-token','request-id',api);assert.deepEqual(result.tickets,['signed-ticket']);assert.equal(calls[1].url,'https://storage.example.test/signed-upload');assert.equal(calls[1].options.body,file);assert.equal(calls[0].options.body.includes('file-bytes'),false);
});
test('failed direct upload attempts safe cancellation and does not return finalization tickets',async()=>{
 const calls=[],file=new Blob(['bad']);file.name='test.png';const api=async(url)=>{calls.push(url);if(url.endsWith('/sign'))return Response.json({uploads:[{ticket:'signed',url:'https://storage.example.test/signed'}]});return new Response('',{status:url.startsWith('https:')?500:200});};
 await assert.rejects(()=>prepareDirectReferences([{file,kind:'Reference Images'}],'token','id',api),/failed/);assert.ok(calls.includes('/api/orders/references/cancel'));
});
