import React,{useState} from 'react';
import {Check,Type,Search,ArrowRight} from 'lucide-react';
import {FONT_LIBRARY,FONT_CATEGORIES} from '../../shared/order-options';
export default function FontStudio({form,onChange,errors}){
 const[category,setCategory]=useState('All'),[role,setRole]=useState(''),[search,setSearch]=useState('');
 const roles=form.font_count==='1'?[['heading_font','One signature font']]:form.font_count==='2'?[['heading_font','Heading font'],['body_font','Body font']]:[['heading_font','Heading font'],['body_font','Body font'],['highlight_font','Highlight font']];
 const selectedRole=roles.some(([id])=>id===role)?role:'';
 const fonts=FONT_LIBRARY.filter(f=>(category==='All'||f.categories.includes(category))&&f.name.toLowerCase().includes(search.toLowerCase()));
 const chooseCount=value=>{
  const count=form.font_count===value?'':value;onChange('font_count',count);
  if(!count){onChange('heading_font','');onChange('body_font','');onChange('highlight_font','');}
  else if(count!=='3')onChange('highlight_font','');
  // One font throughout is an explicit instruction to reuse that font; no
  // library font is selected merely by choosing the number of fonts.
  setRole(count==='1'?'heading_font':'');
 };
 return <div className="ord-font-studio"><div className="ord-font-count"><span>How many fonts feel right?</span><div>{[['1','One font throughout'],['2','Two-font combination'],['3','Three-font combination']].map(([v,label])=><button type="button" key={v} aria-pressed={form.font_count===v} className={form.font_count===v?'active':''} onClick={()=>chooseCount(v)}><span>0{v}</span>{label}</button>)}</div></div>
 <div className="ord-font-roles">{roles.map(([id,label])=><button type="button" key={id} disabled={!form.font_count} className={selectedRole===id?'active':''} onClick={()=>setRole(role===id?'':id)} aria-pressed={selectedRole===id}><small>{label}</small><strong style={{fontFamily:form[id]||undefined}}>{form[id]||'Choose a font'}</strong><Type size={16}/></button>)}</div>
 {!form.font_count?<p className="ord-hint">Choose a font combination, then select your fonts.</p>:!selectedRole&&<p className="ord-hint">Choose the font role you want to edit.</p>}
 <div className="ord-search"><Search size={15}/><input aria-label="Search font library" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Find your type…"/><span>{FONT_LIBRARY.length} real font families</span></div><div className="ord-category-tabs">{FONT_CATEGORIES.map(c=><button type="button" key={c} className={category===c?'active':''} onClick={()=>setCategory(c)} aria-pressed={category===c}>{c}</button>)}</div>
 <div className="ord-font-grid">{fonts.map(font=><button type="button" key={font.name} disabled={!form.font_count||!selectedRole} className={`ord-font-card ${selectedRole&&form[selectedRole]===font.name?'is-selected':''}`} aria-pressed={!!selectedRole&&form[selectedRole]===font.name} onClick={()=>onChange(selectedRole,form[selectedRole]===font.name?'':font.name)}><span className="ord-font-name">{font.name}{selectedRole&&form[selectedRole]===font.name?<Check size={13}/>:<span>Aa</span>}</span><span className="ord-font-sample" style={{fontFamily:`'${font.name}',sans-serif`}}>Make it<br/>extraordinary.</span><span className="ord-font-category">{font.categories.join(' · ')}<ArrowRight size={11}/></span></button>)}</div>{fonts.length===0&&<p className="ord-empty">No fonts found. Try another name or category.</p>}
 {['font_count','heading_font','body_font','highlight_font'].map(key=>errors[key]&&<p key={key} className="ord-field-error">{errors[key]}</p>)}
 <div className="ord-typography-preview"><span>{form.heading_font?'YOUR TYPE, TOGETHER.':'CHOOSE YOUR FONTS TO PREVIEW.'}</span><h3 style={{fontFamily:form.heading_font||undefined}}>Ideas worth bringing to life.</h3><p style={{fontFamily:(form.font_count==='1'?form.heading_font:form.body_font)||undefined}}>A little imagination. A thoughtful design. Something unmistakably yours. {form.heading_font?'This is a live preview of your selected heading and body fonts.':'Select fonts above to see your choices together. No font has been selected for you.'}</p>{form.font_count==='3'&&form.highlight_font&&<em style={{fontFamily:form.highlight_font}}>Let’s make a little magic.</em>}</div></div>;
}
