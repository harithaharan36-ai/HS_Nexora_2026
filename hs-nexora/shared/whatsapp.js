import { WHATSAPP_NUMBER } from './order-options.js';
export function createOrderMessage(order){const p=order.selected_palette||{};const prefs=order.colour_preferences||{};const files=order.uploaded_files||[];return `HS NEXORA – NEW CUSTOMER ORDER

ORDER ID: ${order.order_id||'Not submitted — draft only'}
CUSTOMER NAME: ${order.customer_name}
EMAIL: ${order.email}
WHATSAPP NUMBER: ${order.whatsapp_number}
COUNTRY: ${order.country||'Not provided'}

SELECTED SERVICE: ${order.service_type}
PROJECT DETAILS:
PROJECT TITLE: ${order.project_name}
PROJECT PURPOSE: ${order.project_purpose}
PROJECT DESCRIPTION: ${order.project_description}
Target Audience: ${order.target_audience||'Not specified'}
Website Type: ${order.website_type||'Not applicable'}
Preferred Pages: ${order.number_of_pages||'Not specified'}
Special Occasion: ${order.special_occasion||'Not applicable'}
Story Type: ${order.story_type||'Not applicable'}
${Object.entries(order.service_extras||{}).map(([k,v])=>`${k}: ${v}`).join('\n')}

COLOUR PREFERENCES:
Selection: ${prefs.mode||'Not specified'}
PALETTE NAME: ${p.name||'Not specified'}
Palette Category: ${p.category||'Not specified'}
PRIMARY COLOUR: ${p.primary||'Not specified'}
SECONDARY COLOUR: ${p.secondary||'Not specified'}
BACKGROUND COLOUR: ${p.background||'Not specified'}
ACCENT COLOUR: ${p.accent||'Not specified'}
HEX CODES: ${[p.primary,p.secondary,p.background,p.accent].join(', ')}
Heading Colour: ${prefs.heading||'Not specified'}
Button Colour: ${prefs.button||'Not specified'}
Preferred Families: ${(prefs.likes||[]).join(', ')||'Not specified'}
Colour Notes: ${prefs.notes||'None'}

TYPOGRAPHY:
Font Combination: ${order.font_count} font(s)
HEADING FONT: ${order.heading_font}
BODY FONT: ${order.body_font}
HIGHLIGHT FONT: ${order.highlight_font||'None'}

DESIGN PREFERENCES:
DESIGN STYLE: ${(order.design_style||[]).join(', ')}
BACKGROUND STYLE: ${order.background_style}
LAYOUT: ${order.layout_style}
ANIMATION: ${order.animation_preference}
THEME: ${order.theme}
Design References: ${order.design_references||'None'}

ADDITIONAL REQUIREMENTS:
SPECIAL INSTRUCTIONS: ${order.additional_requirements||'None'}
BUDGET: ${order.budget}
DELIVERY DATE: ${order.delivery_date||'Not specified'}
REFERENCE URL: ${(order.reference_urls||[]).join('\n')||'None'}
Uploaded References: ${files.length?files.map(f=>`${f.name} (${f.kind})`).join('; '):'None'}
Files are private and available to authorized admins in the dashboard. They are not attached to this WhatsApp draft.

Order Date: ${order.created_at||'Not yet submitted'}
Status: ${order.order_status||'Draft'}

This is a project request, not a confirmed quote or paid order. Scope, price and delivery are confirmed with HS Nexora.

Thank you for choosing HS Nexora!`;}
export function createWhatsAppUrl(message){return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;}
export function customerWhatsAppUrl(number,message='Hello! This is HS Nexora regarding your project request.'){let digits=String(number).replace(/\D/g,'');if(digits.length===10)digits='91'+digits;return /^\d{7,15}$/.test(digits)?`https://wa.me/${digits}?text=${encodeURIComponent(message)}`:null;}
