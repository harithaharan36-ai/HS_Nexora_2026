import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DEMO_SERVICES,DEMO_CONSENT,validateDemoRequest,validDemoWhatsApp,createDemoRequestMessage,createDemoWhatsAppUrl,demoService} from '../shared/demo-request.js';
const valid=()=>({name:'Anu & Hari',email:'demo+test@example.com',whatsapp:'+91 94873 15766',service:'Poster Design',description:'A sample poster demo: 50% & more?\nதமிழ் ✨ #event = launch',consent:true});
test('free demo has exactly the eight requested services and the WhatsApp consent',()=>{assert.deepEqual(DEMO_SERVICES,['Website Development','Logo Design','Poster Design','Creative Design','Storytelling Website','Personalized Surprise Website','AI Video Generation','Other']);assert.equal(DEMO_CONSENT,'I agree to share my details with HS Nexora through WhatsApp so the team can contact me about my demo request.');});
test('empty required fields, invalid emails, invalid phones, missing consent and short description block submission',()=>{
 const empty=validateDemoRequest({});assert.deepEqual(Object.keys(empty).sort(),['consent','description','email','name','service','whatsapp']);
 for(const email of ['bad','a@b','a@@example.com','a@example..com','.a@example.com','a.@example.com'])assert.ok(validateDemoRequest({...valid(),email}).email);
 for(const whatsapp of ['','abc','12345','0000000000','+91 12345','1234567890123456','+91 98765 43210x','++919876543210'])assert.equal(validDemoWhatsApp(whatsapp),false);
 assert.ok(validateDemoRequest({...valid(),consent:false}).consent);assert.ok(validateDemoRequest({...valid(),description:'x'.repeat(19)}).description);assert.ok(validateDemoRequest({...valid(),service:'Something Else'}).service);assert.deepEqual(validateDemoRequest(valid()),{});
});
test('20 and 5000 characters are accepted, 5001 rejected, and whitespace cannot satisfy minimum length',()=>{
 for(const size of [20,5000])assert.deepEqual(validateDemoRequest({...valid(),description:'x'.repeat(size)}),{});assert.ok(validateDemoRequest({...valid(),description:'x'.repeat(5001)}).description);assert.ok(validateDemoRequest({...valid(),description:' '.repeat(30)}).description);
});
test('direct WhatsApp URL targets the exact official recipient and includes every complete encoded detail',()=>{
 const form=valid();const url=new URL(createDemoWhatsAppUrl(form));assert.equal(url.origin,'https://wa.me');assert.equal(url.pathname,'/919487315766');assert.deepEqual([...url.searchParams.keys()],['text']);const message=createDemoRequestMessage(form);assert.equal(url.searchParams.get('text'),message);
 assert.equal(message,`HS NEXORA – NEW FREE DEMO REQUEST\n\nCustomer Name: ${form.name}\nEmail Address: ${form.email}\nWhatsApp Number: ${form.whatsapp}\nService Required: ${form.service}\n\nAbout the Project:\n${form.description}\n\nConsent:\nCustomer agreed to share their details.`);
 assert.ok(createDemoWhatsAppUrl(form).includes('%26'));assert.ok(createDemoWhatsAppUrl(form).includes('%0A'));assert.throws(()=>createDemoWhatsAppUrl({...form,consent:false}));
});
test('maximum-length project details are not truncated in the WhatsApp message',()=>{const form={...valid(),description:'x'.repeat(4999)+'!'};assert.ok(new URL(createDemoWhatsAppUrl(form)).searchParams.get('text').includes(form.description));});
test('existing service entry points map into the simplified options without changing full-order services',()=>{assert.equal(demoService('Graphic Designing'),'Poster Design');assert.equal(demoService('Surprise Websites'),'Personalized Surprise Website');assert.equal(demoService('Storytelling Websites'),'Storytelling Website');assert.equal(demoService('Something Else'),'Other');assert.equal(demoService('Logo Design'),'Logo Design');assert.equal(demoService('Unknown'),'');});
