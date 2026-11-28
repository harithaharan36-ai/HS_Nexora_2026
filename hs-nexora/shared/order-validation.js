import { z } from 'zod';
import { ORDER_SERVICES,DESIGN_OPTIONS,BUDGETS,OCCASIONS,STORY_TYPES,FONT_LIBRARY } from './order-options.js';
import { HEX_PATTERN } from './colours.js';
const text=(max=300)=>z.string().trim().max(max);
const hex=z.string().regex(HEX_PATTERN,'Use a six-digit HEX colour, such as #F5C55E.').transform(v=>v.toUpperCase());
const font=z.enum(FONT_LIBRARY.map(f=>f.name),{error:'Choose a font.'});
const optionalHex=z.union([hex,z.literal('')]);
const choice=(options,label)=>z.enum(options,{error:`Choose ${label}.`});
const phone=z.string().trim().min(7,'Please enter your WhatsApp number.').max(25).refine(v=>/^\+?[0-9\s()-]+$/.test(v)&&v.replace(/\D/g,'').length>=7&&v.replace(/\D/g,'').length<=15,'Use a valid number with country code (7–15 digits).');
export const orderSchema=z.object({
 customer_name:text(100).min(2,'Please enter your full name.'),email:z.string().trim().email('Please enter a valid email.').max(254),whatsapp_number:phone,country:text(80),
 service_type:z.enum(ORDER_SERVICES,{error:'Choose a service.'}),project_name:text(150).min(2,'Give your project a name.'),project_purpose:text(500).min(5,'Tell us the purpose of your project.'),project_description:text(5000).min(20,'Please add at least 20 characters about your idea.'),target_audience:text(500),website_type:text(100),number_of_pages:text(50),special_occasion:text(100),story_type:text(100),service_extras:z.record(z.string(),text(1500)).refine(v=>Object.keys(v).length<=8),
 selected_palette:z.object({name:text(80).min(1),category:text(50),primary:hex,secondary:hex,background:hex,accent:hex}),
 colour_preferences:z.object({mode:choice(['Ready-made palette','Custom combination'],'a colour approach'),heading:optionalHex,button:optionalHex,notes:text(1000),likes:z.array(text(60)).max(17)}),
 font_count:choice(['1','2','3'],'a font combination'),heading_font:font,body_font:font,highlight_font:z.union([font,z.literal('')]),
 design_style:z.array(z.enum(DESIGN_OPTIONS.design_style)).min(1,'Choose at least one design style.').max(10),background_style:choice(DESIGN_OPTIONS.background_style,'a background style'),layout_style:choice(DESIGN_OPTIONS.layout_style,'a layout'),animation_preference:choice(DESIGN_OPTIONS.animation_preference,'an animation preference'),theme:choice(DESIGN_OPTIONS.theme,'a theme'),design_references:text(2000),
 additional_requirements:text(5000),budget:choice(BUDGETS,'a budget range'),delivery_date:z.string().refine(v=>!v||(/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v&&v>=new Date().toISOString().slice(0,10)),'Choose today or a future date.'),reference_urls:z.array(z.string().trim().url().max(1500).refine(v=>/^https?:\/\//i.test(v),'Only HTTP/HTTPS reference links are accepted.')).max(8),
 confirmation:z.literal(true,{error:'Please confirm your order details.'}),website:z.string().max(0),client_request_id:z.string().uuid(),
}).superRefine((v,ctx)=>{
 const add=(path,message)=>ctx.addIssue({code:z.ZodIssueCode.custom,path:[path],message});
 if(v.service_type==='Surprise Website'&&!OCCASIONS.includes(v.special_occasion))add('special_occasion','Choose a special occasion.');
 if(v.service_type==='Storytelling Website'&&!STORY_TYPES.includes(v.story_type))add('story_type','Choose your story type.');
 if(['Website Development','UI/UX Design'].includes(v.service_type)&&!v.website_type)add('website_type','Choose a website or experience type.');
 if(v.font_count==='3'&&!v.highlight_font)add('highlight_font','Choose your highlight font.');
});
export function normalizedOrder(values){const v={...values,reference_urls:(values.reference_urls||[]).map(url=>url.trim()).filter(Boolean)};if(v.font_count==='1'){v.body_font=v.heading_font;v.highlight_font='';}if(v.font_count==='2')v.highlight_font='';if(v.service_type!=='Surprise Website')v.special_occasion='';if(v.service_type!=='Storytelling Website')v.story_type='';if(!['Website Development','UI/UX Design'].includes(v.service_type)){v.website_type='';v.number_of_pages='';}return v;}
// Evaluate dependent required choices even while other enum fields are blank.
// Zod can otherwise defer superRefine after an unrelated invalid enum.
export function validateOrder(values){
 const result=orderSchema.safeParse(values);
 const errors=result.success?{}:Object.fromEntries(result.error.issues.map(issue=>[issue.path.join('.'),issue.message]));
 if(['Website Development','UI/UX Design'].includes(values.service_type)&&!values.website_type)errors.website_type='Choose a website or experience type.';
 if(values.service_type==='Surprise Website'&&!OCCASIONS.includes(values.special_occasion))errors.special_occasion='Choose a special occasion.';
 if(values.service_type==='Storytelling Website'&&!STORY_TYPES.includes(values.story_type))errors.story_type='Choose your story type.';
 if(values.font_count==='3'&&!values.highlight_font)errors.highlight_font='Choose your highlight font.';
 return errors;
}
export const ORDER_SECTION_FIELDS=Object.freeze({
 customer:['customer_name','email','whatsapp_number','country'],
 service:['service_type'],
 project:['project_name','project_purpose','project_description','target_audience','website_type','number_of_pages','special_occasion','story_type','service_extras'],
 colours:['selected_palette','colour_preferences'],
 typography:['font_count','heading_font','body_font','highlight_font'],
 design:['design_style','background_style','layout_style','animation_preference','theme','design_references'],
 additional:['budget','delivery_date','reference_urls','additional_requirements'],
});
export function orderCompletion(values){
 const errors=validateOrder(normalizedOrder(values));
 const sections=Object.fromEntries(Object.entries(ORDER_SECTION_FIELDS).map(([id,fields])=>[id,!Object.keys(errors).some(path=>fields.some(field=>path===field||path.startsWith(field+'.')))]));
 const completed=Object.values(sections).filter(Boolean).length;
 return {sections,completed,progress:Math.round(completed/7*100),errors,canSubmit:Object.keys(errors).length===0};
}
