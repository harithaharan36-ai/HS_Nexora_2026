import React from 'react';
import { useEffect, useRef, useId } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
export default function Modal({ open, onClose, title, children, wide = false }) {
 const panel = useRef(null); const titleId = useId();
 useEffect(() => {
  if (!open) return;
  const previous = document.activeElement; const overflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
  const timer = setTimeout(() => panel.current?.querySelector('button, [href], input, select, textarea, [tabindex="0"]')?.focus(), 60);
  const handler = e => {
   if (e.key === 'Escape') onClose();
   if (e.key === 'Tab' && panel.current) {
    const nodes = [...panel.current.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), select, textarea, [tabindex="0"]')].filter(n => n.getClientRects().length);
    const first = nodes[0], last = nodes[nodes.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
   }
  };
  document.addEventListener('keydown', handler);
  return () => { clearTimeout(timer); document.body.style.overflow = overflow; document.removeEventListener('keydown', handler); previous?.focus(); };
 }, [open, onClose]);
 return createPortal(<AnimatePresence>{open && <motion.div className="modal-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={e => { if (e.target === e.currentTarget) onClose(); }}><motion.div ref={panel} role="dialog" aria-modal="true" aria-labelledby={titleId} className={`modal-panel ${wide ? 'modal-wide' : ''}`} initial={{opacity:0,y:24,scale:.98}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:10}}><button className="modal-close icon-button" onClick={onClose} aria-label="Close dialog"><X size={21}/></button><h2 id={titleId} className="modal-title">{title}</h2>{children}</motion.div></motion.div>}</AnimatePresence>, document.body);
}
