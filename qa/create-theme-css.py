from pathlib import Path
import tinycss2,re,colorsys
skip=['.art-', '.art-foot','.floral-','.sun-orb','.poster-title','.identity-label','.aureum-','.arch-','.birthday-','.memory-browser','.memory-page','.memory-brand','.memory-for','.memory-footer','.memory-reveal','.memory-decor','.memory-caption','.polaroid','.photo-','.browser-chrome','.scene-','.orbit-','.platform','.floor-','.main-star','.tiny-star','.float-tile','.particles','.hero-logo','.hero-impact','.hero-physics','.gold-gift','.gift-','.ribbon','.mockup-','.landscape','.balloon','.confetti','.cta-gift','.special-preview']
def rgb(h):
 h=h.lstrip('#')
 if len(h) in [3,4]:h=''.join(c*2 for c in h)
 return tuple(int(h[i:i+2],16)/255 for i in [0,2,4]),h[6:]
def change(m,prop):
 raw=m.group();c,alpha=rgb(raw);h,l,s=colorsys.rgb_to_hls(*c)
 if prop=='color':
  if l<.18:return raw
  l=min(l,.29 if s>.15 else .31)
  c=colorsys.hls_to_rgb(h,l,min(s,.8))
 elif prop in ['background','background-color']:
  if l>.30 or (alpha and int(alpha,16)<160):return raw
  c=colorsys.hls_to_rgb(.115,.98 if l<.06 else .955,.35)
 else:return raw
 return '#'+''.join(f'{round(v*255):02x}' for v in c)+alpha

def rules(nodes):
 out=[]
 for rule in nodes:
  if rule.type=='at-rule' and rule.content is not None and rule.lower_at_keyword=='media':
   inner=rules(tinycss2.parse_rule_list(rule.content,skip_whitespace=True,skip_comments=True))
   if inner:out.append('@media '+tinycss2.serialize(rule.prelude).strip()+'{'+inner+'}')
  elif rule.type=='qualified-rule':
   sels=[s.strip() for s in tinycss2.serialize(rule.prelude).split(',')];sels=[s for s in sels if not any(x in s for x in skip) and s not in [':root','*','::selection']]
   if not sels:continue
   props=[]
   for d in tinycss2.parse_declaration_list(rule.content,skip_whitespace=True,skip_comments=True):
    if d.type!='declaration' or d.name not in ['color','background','background-color']:continue
    v=tinycss2.serialize(d.value).strip();nv=re.sub(r'#[0-9a-fA-F]{3,8}\b',lambda m:change(m,d.name),v)
    if v!=nv:props.append(d.name+':'+nv)
   if props:out.append(','.join('html[data-theme="light"] '+s for s in sels)+'{'+ ';'.join(props)+'}')
 return '\n'.join(out)
css='''/* Accessible on/off theme control. Dark mode keeps the existing site styles. */
.header-theme-actions{display:flex;align-items:center;gap:12px;flex-shrink:0}
.theme-toggle{display:inline-flex;align-items:center;justify-content:center;gap:7px;flex-shrink:0;min-height:40px;padding:3px 0;color:#e1c58e;font-size:10px;line-height:1.2;cursor:pointer;border:0;background:none;border-radius:7px}
.theme-track{display:flex;align-items:center;justify-content:space-between;position:relative;width:43px;height:24px;padding:0 5px;border:1px solid #aa8747;border-radius:20px;background:#211a0e;color:#dab76d}
.theme-thumb{position:absolute;left:2px;top:2px;width:18px;height:18px;display:grid;place-items:center;border-radius:50%;background:linear-gradient(135deg,#ffe9a1,#dfaa3f);color:#30200a;box-shadow:0 1px 3px #0005;transition:transform .2s}
.theme-toggle-label{min-width:26px;text-align:left}
.theme-toggle:focus-visible{outline:2px solid #ae7920;outline-offset:4px}
.theme-toggle:hover .theme-track{border-color:#f0c765}
html[data-theme="light"]{--bg:#fcfaf5;--panel:#ffffff;--text:#25221c;--muted:#655f55;--gold:#85590d;--gold-bright:#8f6115;--gold-dark:#78500e;--line:rgba(122,85,24,.22);color-scheme:light;background:var(--bg);color:var(--text)}
html[data-theme="light"] body{background:var(--bg);color:var(--text)}
html[data-theme="light"] .theme-toggle{color:#684816}
html[data-theme="light"] .theme-track{background:#f0e3c6;color:#765013;border-color:#a67c30}
html[data-theme="light"] .theme-thumb{transform:translateX(19px)}
'''
for name in ['src/styles.css','src/order/order.css']:
 css+='\n/* Light surfaces and text for '+name+'; original artwork is excluded. */\n'+rules(tinycss2.parse_stylesheet(Path(name).read_text(),skip_comments=True,skip_whitespace=True))+'\n'
css+='''
/* Keep premium gold contrast, unchanged original imagery and user-selected colors. */
html[data-theme="light"] .gold-text{background-image:linear-gradient(105deg,#684006,#9c6911 50%,#79500b);color:transparent}
html[data-theme="light"] .brand img{mix-blend-mode:normal;border-radius:4px}
html[data-theme="light"] .hero-visual{background:radial-gradient(ellipse at center,#1b150b,#080808 75%);border-radius:28px}
html[data-theme="light"] .ord-root{--ord-panel:#fffefa;--ord-line:#92703244;--ord-muted:#655c4b;--ord-gold:#7c530e;color:#272219;background:#fcfaf5}
html[data-theme="light"] .service-card,html[data-theme="light"] .contact-form-shell,html[data-theme="light"] .ord-section,html[data-theme="light"] .ord-summary-section{box-shadow:0 5px 20px #6b4d1510,inset 0 1px 0 #fff}
html[data-theme="light"] .form-field input,html[data-theme="light"] .form-field select,html[data-theme="light"] .form-field textarea,html[data-theme="light"] .ord-field input,html[data-theme="light"] .ord-field select,html[data-theme="light"] .ord-field textarea{border-color:#a38b5d;background:#fffefa;color:#30291d}
html[data-theme="light"] input::placeholder,html[data-theme="light"] textarea::placeholder{color:#716858;opacity:1}
html[data-theme="light"] input,html[data-theme="light"] select,html[data-theme="light"] textarea{accent-color:#90600d}
html[data-theme="light"] .form-field input:focus,html[data-theme="light"] .form-field select:focus,html[data-theme="light"] .form-field textarea:focus,html[data-theme="light"] .ord-field input:focus,html[data-theme="light"] .ord-field select:focus,html[data-theme="light"] .ord-field textarea:focus{border-color:#8c5d0f;box-shadow:0 0 0 3px #c0913022}
html[data-theme="light"] .memory-options>button{color:#66533a}
html[data-theme="light"] .memory-options>button.chosen{color:#6e4911;background:#b3862212}
html[data-theme="light"] .project-info h3{color:#29241a}
html[data-theme="light"] .btn-gold,html[data-theme="light"] .ord-submit{color:#241600}
html[data-theme="light"] .site-loader img{mix-blend-mode:normal}
@media(max-width:1100px){.header-inner{gap:14px}.header-theme-actions{gap:9px}.theme-toggle-label{display:none}}
@media(max-width:760px){.header-theme-actions{margin-left:auto;gap:9px}.header-inner{gap:10px}.theme-toggle{min-height:40px}.ord-header-actions{gap:12px}.ord-header .theme-toggle{min-height:36px}}
@media(max-width:370px){.header-inner{gap:6px}.header-theme-actions{gap:6px}.theme-track{width:39px;height:22px}.theme-thumb{width:16px;height:16px}.theme-track>svg{width:9px}.theme-toggle-label{display:none}html[data-theme="light"] .theme-thumb{transform:translateX(17px)}}
@media(prefers-reduced-motion:reduce){.theme-thumb{transition:none}}
'''
Path('src/theme.css').write_text(css)
print('Created',len(css),'byte theme stylesheet.')
