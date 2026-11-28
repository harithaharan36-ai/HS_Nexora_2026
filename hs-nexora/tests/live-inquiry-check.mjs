// Opt-in live cross-instance persistence check; deletes only its exact QA artifacts.
import 'dotenv/config';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {createApp} from '../server/app.js';
import {serviceClientFromEnv,digest} from '../server/persistence.js';
import {createServerSupabaseClient} from '../server/supabase-client.js';
if(process.env.RUN_LIVE_INQUIRY_CHECK!=='yes')throw new Error('Set RUN_LIVE_INQUIRY_CHECK=yes to authorize synthetic QA insertion and exact cleanup.');
const sb=serviceClientFromEnv();if(!sb)throw new Error('Supabase credentials required.');
const services=[createApp({minimumAge:0}),createApp({minimumAge:0})];
const servers=await Promise.all(services.map(({app})=>new Promise(resolve=>{const s=app.listen(0,'127.0.0.1',()=>resolve(s));})));
let token,id;
try{
 const bases=servers.map(s=>`http://127.0.0.1:${s.address().port}`);const init=await fetch(bases[0]+'/api/inquiry-token');assert.equal(init.status,200);token=(await init.json()).token;
 const marker=randomUUID();const payload={token,name:'HS Nexora Migration QA',email:'hsn-inquiry-migration-qa@example.com',whatsapp:'+91 98765 43210',service:'Graphic Designing',description:`Synthetic cross-instance QA ${marker}: தமிழ் & 50% / # = ?\nNo actual customer message.`,website:'',consent:true};
 const post=base=>fetch(base+'/api/inquiries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
 const response=await post(bases[1]);assert.equal(response.status,201);const receipt=await response.json();id=receipt.id;assert.equal(receipt.stored,true);
 const stored=await sb.from('inquiries').select('*').eq('id',id).single();assert.ifError(stored.error);for(const key of ['name','email','whatsapp','service','description'])assert.equal(stored.data[key],payload[key]);
 const url=new URL(receipt.whatsappUrl);assert.equal(url.pathname,'/919487315766');assert.ok(url.searchParams.get('text').includes(payload.description));assert.ok(url.searchParams.get('text').includes(id));
 assert.equal((await post(bases[0])).status,403);
 const anon=createServerSupabaseClient(process.env.SUPABASE_URL,process.env.SUPABASE_ANON_KEY);const probe=await anon.from('inquiries').select('*').eq('id',id);assert.ok(probe.error);const sessionProbe=await anon.from('hs_nexora_form_sessions').select('*').eq('token_hash',digest(token));assert.ok(sessionProbe.error);
 console.log(JSON.stringify({passed:true,realSupabase:true,separateExpressInstances:true,unicodeReadback:true,replayBlocked:true,anonymousAccessDenied:true,saveFirstEncodedWhatsApp:true,whatsappSent:false}));
}finally{
 // Reconcile by the unique session hash if the successful insert response was interrupted.
 if(token&&!id){const lookup=await sb.from('inquiries').select('id').eq('session_hash',digest(token)).maybeSingle();if(!lookup.error)id=lookup.data?.id;}
 if(id){const result=await sb.from('inquiries').delete().eq('id',id).eq('email','hsn-inquiry-migration-qa@example.com');assert.ifError(result.error);}
 if(token){const result=await sb.from('hs_nexora_form_sessions').delete().eq('token_hash',digest(token));assert.ifError(result.error);}
 await Promise.all(servers.map(s=>new Promise(resolve=>s.close(resolve))));
}
