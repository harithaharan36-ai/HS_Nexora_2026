// Browser-only free demo flow. No API, database, session or storage dependency.
export const DEMO_SERVICES = ['Website Development','Logo Design','Poster Design','Creative Design','Storytelling Website','Personalized Surprise Website','AI Video Generation','Other'];
export const DEMO_CONSENT = 'I agree to share my details with HS Nexora through WhatsApp so the team can contact me about my demo request.';
export const DEMO_WHATSAPP_NUMBER = '919487315766';
export function demoService(value) {
 const aliases={'Graphic Designing':'Poster Design','Surprise Websites':'Personalized Surprise Website','Storytelling Websites':'Storytelling Website','Something Else':'Other'};
 const service=aliases[value]||value;return DEMO_SERVICES.includes(service)?service:'';
}
export function validDemoWhatsApp(value) {
 const text=String(value||'').trim();
 if(!/^\+?[\d\s()-]+$/.test(text))return false;
 const compact=text.replace(/[\s()-]/g,'');
 if(!/^\+?[1-9]\d{6,14}$/.test(compact))return false;
 // An explicitly supplied Indian country code must have a 10-digit number.
 if(compact.startsWith('+91'))return /^\+91[1-9]\d{9}$/.test(compact);
 return true;
}
export function validateDemoRequest(form) {
 const errors={};const name=String(form.name||'').trim(),email=String(form.email||'').trim();
 if(!name||name.length>100)errors.name='Please enter your name.';
 if(email.length>254||!/^([^\s@]+)@([a-z\d](?:[a-z\d-]*[a-z\d])?\.)+[a-z]{2,}$/i.test(email)||email.startsWith('.')||email.includes('..')||email.includes('.@'))errors.email='Please enter a valid email address.';
 if(!validDemoWhatsApp(form.whatsapp))errors.whatsapp='Please enter a valid WhatsApp number, including your country code.';
 if(!DEMO_SERVICES.includes(form.service))errors.service='Please choose a service.';
 const description=String(form.description||'');
 if(description.trim().length<20)errors.description='Please describe your idea in at least 20 characters.';
 else if(description.length>5000)errors.description='Please keep your description within 5000 characters.';
 if(form.consent!==true)errors.consent='Please agree to share your details through WhatsApp.';
 return errors;
}
export function createDemoRequestMessage(form) {
 return `HS NEXORA – NEW FREE DEMO REQUEST

Customer Name: ${form.name.trim()}
Email Address: ${form.email.trim()}
WhatsApp Number: ${form.whatsapp.trim()}
Service Required: ${form.service}

About the Project:
${form.description}

Consent:
Customer agreed to share their details.`;
}
export function createDemoWhatsAppUrl(form) {
 if(Object.keys(validateDemoRequest(form)).length)throw new Error('Please complete all required demo details and consent.');
 return `https://wa.me/${DEMO_WHATSAPP_NUMBER}?text=${encodeURIComponent(createDemoRequestMessage(form))}`;
}
