import React,{useSyncExternalStore} from 'react';
import {Sun,Moon} from 'lucide-react';
import '../theme.css';
const storageKey='hs-nexora-theme';
function apply(theme){document.documentElement.dataset.theme=theme;}
function current(){return document.documentElement.dataset.theme==='light'?'light':'dark';}
// Apply on module load, before React renders. Default remains the original dark theme.
try{apply(localStorage.getItem(storageKey)==='light'?'light':'dark');}catch{apply('dark');}
function subscribe(callback){
 const sync=e=>{if(e.type==='storage'){if(e.key!==storageKey&&e.key!==null)return;apply(e.newValue==='light'?'light':'dark');}callback();};
 window.addEventListener('hs-nexora-theme-change',sync);window.addEventListener('storage',sync);
 return()=>{window.removeEventListener('hs-nexora-theme-change',sync);window.removeEventListener('storage',sync);};
}
export default function ThemeToggle(){
 const theme=useSyncExternalStore(subscribe,current,()=> 'dark'),light=theme==='light';
 const toggle=()=>{const next=light?'dark':'light';apply(next);try{localStorage.setItem(storageKey,next);}catch{/* Theme remains usable when storage is unavailable. */}window.dispatchEvent(new Event('hs-nexora-theme-change'));};
 return <button type="button" role="switch" aria-label="Light mode" aria-checked={light} title={light?'Switch to dark mode':'Switch to light mode'} onClick={toggle} className="theme-toggle"><span className="theme-track" aria-hidden="true"><Moon size={11}/><Sun size={11}/><span className="theme-thumb">{light?<Sun size={12}/>:<Moon size={12}/>}</span></span><span className="theme-toggle-label">{light?'Light':'Dark'}</span></button>;
}
