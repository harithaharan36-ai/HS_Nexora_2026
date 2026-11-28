import React from 'react';
import {Pencil,FileImage} from 'lucide-react';
import {ColourStrip} from './OrderUI';
export default function OrderSummary({form,files=[],editable=true,errors={},completion={}}){
 const value=v=>Array.isArray(v)?v.join(', ')||'Not specified':v||'Not specified';
 const row=(label,v,path)=>{
  const missing=path&&Object.keys(errors).some(key=>key===path||key.startsWith(path+'.'));
  return <div className={`ord-summary-row${missing?' ord-summary-missing':''}`} key={label} data-field={path}><dt>{label}{missing&&<small className="ord-field-error"> Required / needs attention</small>}</dt><dd>{value(v)}</dd></div>;
 };
 const block=(id,title,children)=><div className={`ord-summary-block summary-${id}`} data-complete={completion[id]} key={id}><h3>{title}{editable&&<a href={`#${id}`} aria-label={`Edit ${title}`}><Pencil size={11}/> Edit</a>}</h3>{children}</div>;
 const p=form.selected_palette;
 return <div className="ord-summary-grid">
 {block('customer','Customer details',<dl>{row('Name',form.customer_name,'customer_name')}{row('Email',form.email,'email')}{row('WhatsApp',form.whatsapp_number,'whatsapp_number')}{row('Country',form.country,'country')}</dl>)}
 {block('service','Selected service',<dl>{row('Service',form.service_type,'service_type')}{row('Project',form.project_name,'project_name')}{row('Purpose',form.project_purpose,'project_purpose')}</dl>)}
 {block('project','Project information',<dl>{row('Description',form.project_description,'project_description')}{row('Audience',form.target_audience,'target_audience')}{(form.website_type||['Website Development','UI/UX Design'].includes(form.service_type))&&row('Website type',form.website_type,'website_type')}{form.number_of_pages&&row('Pages',form.number_of_pages)}{(form.special_occasion||form.service_type==='Surprise Website')&&row('Occasion',form.special_occasion,'special_occasion')}{(form.story_type||form.service_type==='Storytelling Website')&&row('Story',form.story_type,'story_type')}{Object.entries(form.service_extras||{}).map(([k,v])=>row(k,v))}</dl>)}
 {block('colours','Colour preferences',<><ColourStrip palette={p}/><dl>{row('Palette',[p.name,p.category].filter(Boolean).join(' · '),'selected_palette.name')}{row('Approach',form.colour_preferences.mode,'colour_preferences.mode')}{row('Primary',p.primary,'selected_palette.primary')}{row('Secondary',p.secondary,'selected_palette.secondary')}{row('Background',p.background,'selected_palette.background')}{row('Accent',p.accent,'selected_palette.accent')}{row('Headings',form.colour_preferences.heading,'colour_preferences.heading')}{row('Buttons',form.colour_preferences.button,'colour_preferences.button')}{row('Colour families',form.colour_preferences.likes)}{row('Colour notes',form.colour_preferences.notes)}</dl></>)}
 {block('typography','Typography',<dl>{row('Combination',form.font_count?`${form.font_count} font${form.font_count==='1'?'':'s'}`:'','font_count')}{row('Headings',form.heading_font,'heading_font')}{row('Body',form.font_count==='1'?form.heading_font:form.body_font,'body_font')}{row('Highlights',form.font_count==='3'?form.highlight_font:'',form.font_count==='3'?'highlight_font':undefined)}</dl>)}
 {block('design','Design preferences',<dl>{row('Style',form.design_style,'design_style')}{row('Background',form.background_style,'background_style')}{row('Layout',form.layout_style,'layout_style')}{row('Animation',form.animation_preference,'animation_preference')}{row('Theme',form.theme,'theme')}{row('References',form.design_references)}</dl>)}
 {block('additional','The finishing touches',<dl>{row('Instructions',form.additional_requirements)}{row('Budget',form.budget,'budget')}{row('Delivery',form.delivery_date,'delivery_date')}{row('Reference URLs',form.reference_urls,'reference_urls')}{row('Files',files.length?files.map(f=>`${f.file?.name||f.name} (${f.kind})`):'No files attached')}</dl>)}
 </div>;
}
