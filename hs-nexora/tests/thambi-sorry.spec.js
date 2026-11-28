import { test, expect } from '@playwright/test';
const base=process.env.TEST_URL||'http://127.0.0.1:3000';
const url='https://harithaharan36-ai.github.io/thambisorry/';
const card=page=>page.locator('.project-card').filter({has:page.getByRole('heading',{name:'Thambi Sorry',exact:true})});
test.use({reducedMotion:'reduce'});
test('Thambi Sorry appears once in All and Creative Designs, never Websites, with all other filters intact',async({page})=>{
 await page.goto(base);await expect(page.locator('.project-card')).toHaveCount(20);await expect(card(page)).toHaveCount(1);
 await page.getByRole('button',{name:'Creative Designs',exact:true}).click();await expect(page.locator('.project-card')).toHaveCount(4);await expect(card(page)).toHaveCount(1);await expect(card(page).locator('.project-info > div > span')).toHaveText('Creative Designs');await expect(card(page).locator('.demo-label')).toHaveText('LIVE WEBSITE');
 for(const name of ['A little birthday magic','Orbit — Outside the ordinary'])await expect(page.locator('.project-card').filter({has:page.getByRole('heading',{name,exact:true})})).toHaveCount(1);
 for(const[name,count]of [['Websites',4],['Posters',7],['Logos',5]]){await page.getByRole('button',{name,exact:true}).click();await expect(page.locator('.project-card')).toHaveCount(count);await expect(card(page)).toHaveCount(0);}
 await page.getByRole('button',{name:'All',exact:true}).click();await expect(page.locator('.project-card')).toHaveCount(20);await expect(card(page)).toHaveCount(1);await expect(page.getByRole('button',{name:'UI/UX',exact:true})).toHaveCount(0);
});
test('both project actions open the exact Thambi Sorry URL in a new tab without an opener',async({page,context})=>{
 // Deterministic navigation assertions; actual external HTTP/content checks
 // were performed separately against the live GitHub Pages site.
 await context.route(url,route=>route.fulfill({contentType:'text/html',body:'<!doctype html><title>Thambi navigation test</title><p>Exact requested destination.</p>'}));
 await page.goto(base);await page.getByRole('button',{name:'Creative Designs',exact:true}).click();await expect(page.locator('.project-card')).toHaveCount(4);
 for(const selector of ['.project-visual','.icon-button']){
  const action=card(page).locator(selector);await expect(action).toHaveAttribute('href',url);await expect(action).toHaveAttribute('target','_blank');await expect(action).toHaveAttribute('rel','noopener noreferrer');
  const next=context.waitForEvent('page');await action.click();const popup=await next;await popup.waitForLoadState('domcontentloaded');expect(popup.url()).toBe(url);expect(await popup.evaluate(()=>window.opener===null)).toBe(true);await popup.close();await expect(page).toHaveURL(base+'/');await expect(page.getByRole('dialog')).toHaveCount(0);
 }
});
test('new screenshot card preserves dimensions and responsive layout on desktop, tablet and mobile',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(base);await page.getByRole('button',{name:'Creative Designs',exact:true}).click();await expect(page.locator('.project-card')).toHaveCount(4);
 for(const width of [320,390,768,1024,1440]){
  await page.setViewportSize({width,height:1000});const project=card(page);const image=project.locator('.project-website-preview');await image.scrollIntoViewIfNeeded();await expect(image).toBeVisible();await expect.poll(()=>image.evaluate(i=>i.complete&&i.naturalWidth===1440&&i.naturalHeight===1014)).toBe(true);await expect(image).toHaveCSS('object-fit','cover');
  const measures=await page.locator('.project-card').evaluateAll(cards=>cards.map(card=>{const visual=card.querySelector('.project-visual');const rect=visual.getBoundingClientRect();const art=visual.querySelector('.project-art').getBoundingClientRect();const label=card.querySelector('.project-info h3');return {width:rect.width,height:rect.height,ratio:art.width/art.height,font:getComputedStyle(label).fontSize,transition:getComputedStyle(visual.querySelector('.project-art')).transition};}));
  for(const measure of measures){expect(measure.ratio).toBeCloseTo(1.42,2);expect(measure.width).toBeCloseTo(measures[0].width,0);expect(measure.height).toBeCloseTo(measures[0].height,0);expect(measure.font).toBe(measures[0].font);expect(measure.transition).toBe(measures[0].transition);}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 expect(errors).toEqual([]);
});
