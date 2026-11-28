import React, {useEffect, useState} from 'react';
import {ArrowUpRight, MessageCircle} from 'lucide-react';
import {DEMO_SERVICES, DEMO_CONSENT, demoService, validateDemoRequest, createDemoWhatsAppUrl} from '../../shared/demo-request';
const initial={name:'',email:'',whatsapp:'',service:'',description:'',consent:false};
export default function ContactForm({selectedService}) {
 const[form,setForm]=useState(initial),[touched,setTouched]=useState({}),[attempted,setAttempted]=useState(false),[draftUrl,setDraftUrl]=useState('');
 useEffect(()=>{if(selectedService?.title){setForm(v=>({...v,service:demoService(selectedService.title)}));setDraftUrl('');}},[selectedService]);
 const errors=validateDemoRequest(form),valid=Object.keys(errors).length===0;
 const error=name=>(touched[name]||attempted)?errors[name]:undefined;
 const update=e=>{const{name,value,type,checked}=e.target;setForm(v=>({...v,[name]:type==='checkbox'?checked:value}));setDraftUrl('');};
 const blur=e=>setTouched(v=>({...v,[e.target.name]:true}));
 const submit=e=>{
  e.preventDefault();setAttempted(true);
  if(!valid){requestAnimationFrame(()=>document.querySelector('#contact [aria-invalid="true"]')?.focus());return;}
  const url=createDemoWhatsAppUrl(form);setDraftUrl(url);
  // Synchronous user-initiated handoff. No fetch, Supabase, order save or token.
  // Keep the complete form and a manual link if the browser blocks the new tab.
  try{window.open(url,'_blank','noopener,noreferrer');}catch{/* Manual draft link remains available. */}
 };
 const field=(name,label,type,placeholder,autoComplete,maxLength)=><div className="form-field"><label htmlFor={name}>{label} <span>*</span></label><input id={name} name={name} type={type} value={form[name]} onChange={update} onBlur={blur} placeholder={placeholder} autoComplete={autoComplete} maxLength={maxLength} required aria-invalid={!!error(name)} aria-describedby={error(name)?`${name}-error`:undefined}/>{error(name)&&<small className="field-error" id={`${name}-error`}>{error(name)}</small>}</div>;
 return <div className="contact-form-shell demo-form-shell"><form onSubmit={submit} noValidate aria-label="Request a Free Demo">
  <div className="form-topline"><h3>Request a Free Demo</h3><span>* Required</span></div>
  <div className="form-row">{field('name','Your Name','text','How should we call you?','name',100)}{field('email','Email Address','email','you@example.com','email',254)}</div>
  <div className="form-row">{field('whatsapp','WhatsApp Number','tel','+91 XXXXX XXXXX','tel',25)}<div className="form-field"><label htmlFor="service">Service Required <span>*</span></label><select id="service" name="service" value={form.service} onChange={update} onBlur={blur} required aria-invalid={!!error('service')} aria-describedby={error('service')?'service-error':undefined}><option value="">Choose your service</option>{DEMO_SERVICES.map(service=><option key={service}>{service}</option>)}</select>{error('service')&&<small id="service-error" className="field-error">{error('service')}</small>}</div></div>
  <div className="form-field"><label htmlFor="description">A Little About Your Project <span>*</span></label><textarea id="description" name="description" value={form.description} onChange={update} onBlur={blur} placeholder="Tell us briefly what you have in mind. What kind of website, logo, poster or design would you like us to create?" rows="5" minLength={20} maxLength={5000} required aria-invalid={!!error('description')} aria-describedby={error('description')?'description-hint description-error':'description-hint'}/><div className="textarea-meta"><small id="description-hint">20–5000 characters</small><span aria-live="polite" aria-atomic="true">{form.description.length}/5000</span></div>{error('description')&&<small id="description-error" className="field-error">{error('description')}</small>}</div>
  <label className="consent"><input type="checkbox" name="consent" checked={form.consent} onChange={update} onBlur={blur} required aria-invalid={!!error('consent')} aria-describedby={error('consent')?'consent-error':undefined}/><span>{DEMO_CONSENT}</span></label>{error('consent')&&<small id="consent-error" className="field-error">{error('consent')}</small>}
  <div className="submit-row"><button className="btn btn-gold" type="submit" disabled={!valid} aria-describedby={!valid?'demo-submit-hint':undefined}>Request My Free Demo <ArrowUpRight size={18}/></button><span><MessageCircle size={14}/> Through WhatsApp</span></div>
  {!valid&&<p className="inquiry-whatsapp-note" id="demo-submit-hint">Complete the required fields and check consent to continue.</p>}
  {draftUrl&&<div className="demo-draft-note"><a className="text-link" href={draftUrl} target="_blank" rel="noopener noreferrer">Open WhatsApp draft <ArrowUpRight size={16}/></a></div>}
 </form></div>;
}
