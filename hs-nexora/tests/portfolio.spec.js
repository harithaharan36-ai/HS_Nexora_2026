import {test,expect} from '@playwright/test';
const base=process.env.TEST_URL||'http://127.0.0.1:3000';
const live=[
 ['HS Web Studio','https://hs-web-studio-zda.caffeine.xyz/'],
 ['Positive Vibe','https://subahariharanhspositivevibe.lovable.app/'],
 ['Waste2Worth','https://waste2worth.youware.app/'],
 ['AI Web Project','https://harithaharan36-ai.github.io/aiweb/'],
];
test.use({reducedMotion:'reduce'});
test('live projects retain links while Positive Vibe moves to Creative Designs',async({page})=>{
 await page.goto(base);await expect(page.locator('.project-card')).toHaveCount(20);await expect(page.getByRole('button',{name:'UI/UX',exact:true})).toHaveCount(0);await expect(page.locator('.project-card').filter({hasText:'FORM — Spaces for living'})).toHaveCount(0);
 await page.getByRole('button',{name:'Websites',exact:true}).click();await expect(page.locator('.project-card')).toHaveCount(4);
 for(const[name,url]of live){
  await page.getByRole('button',{name:name==='Positive Vibe'?'Creative Designs':'Websites',exact:true}).click();
  const card=page.locator('.project-card').filter({has:page.getByRole('heading',{name,exact:true})});await expect(card).toHaveCount(1);await expect(card.locator('.project-info > div > span')).toHaveText(name==='Positive Vibe'?'Creative Designs':'Websites');
  for(const selector of ['.project-visual','.icon-button']){const link=card.locator(selector);await expect(link).toHaveAttribute('href',url);await expect(link).toHaveAttribute('target','_blank');await expect(link).toHaveAttribute('rel','noopener noreferrer');}
  await expect(card.locator('.demo-label')).toHaveText('LIVE WEBSITE');
 }
 await page.getByRole('button',{name:'Websites',exact:true}).click();await expect(page.getByRole('heading',{name:'Positive Vibe',exact:true})).toHaveCount(0);
 const bloom=page.locator('.project-card').filter({hasText:'Bloom — A creative perspective'});await bloom.locator('.project-visual').click();await expect(page.getByRole('dialog')).toBeVisible();await expect(page.locator('.demo-banner')).toContainText('NOT CLIENT WORK');await page.keyboard.press('Escape');
 for(const[name,count]of [['Posters',7],['Logos',5],['Creative Designs',4],['All',20]]){await page.getByRole('button',{name,exact:true}).click();await expect(page.locator('.project-card')).toHaveCount(count);}
});
test('each new preview and View Project action opens the exact URL in a new tab (intercepted destinations)',async({page,context})=>{
 // Deterministic navigation wiring check only. Separate live checks contact the
 // actual external sites and report the Waste2Worth security challenge honestly.
 for(const[,url]of live)await context.route(url,route=>route.fulfill({contentType:'text/html',body:'<!doctype html><title>Intercepted navigation test</title><p>Exact destination reached by a new-tab link.</p>'}));
 await page.goto(base);await page.getByRole('button',{name:'Websites',exact:true}).click();
 for(const[name,url]of live){
  await page.getByRole('button',{name:name==='Positive Vibe'?'Creative Designs':'Websites',exact:true}).click();
  const card=page.locator('.project-card').filter({has:page.getByRole('heading',{name,exact:true})});
  for(const selector of ['.project-visual','.icon-button']){
   const popupPromise=context.waitForEvent('page');await card.locator(selector).click();const popup=await popupPromise;await popup.waitForLoadState('domcontentloaded');expect(popup.url()).toBe(url);expect(await popup.evaluate(()=>window.opener===null)).toBe(true);await popup.close();
   await expect(page).toHaveURL(base+'/');await expect(page.getByRole('dialog')).toHaveCount(0);
  }
 }
});
test('all project previews load in the original card proportions across desktop, tablet and mobile',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(base);await page.getByRole('button',{name:'Websites',exact:true}).click();
 for(const width of [320,390,768,1024,1440]){
  await page.setViewportSize({width,height:1000});
  const images=page.locator('.project-website-preview');await expect(images).toHaveCount(3);
  for(const image of await images.all()){await image.scrollIntoViewIfNeeded();await expect(image).toBeVisible();await expect.poll(()=>image.evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);}
  const ratios=await page.locator('.project-visual > .project-art').evaluateAll(nodes=>nodes.map(node=>{const box=node.getBoundingClientRect();return box.width/box.height;}));
  for(const ratio of ratios)expect(ratio).toBeCloseTo(1.42,2);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 expect(errors).toEqual([]);
});
