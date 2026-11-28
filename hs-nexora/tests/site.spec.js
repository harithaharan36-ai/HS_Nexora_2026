import { test, expect } from '@playwright/test';
const base = process.env.TEST_URL || 'http://127.0.0.1:3000';
test.use({ reducedMotion: 'reduce' });
test.beforeEach(async ({ page }) => { await page.goto(base); });
test('complete page, original logo, loaded assets and no runtime errors', async ({ page }) => {
 const errors=[]; page.on('pageerror',e=>errors.push(e.message)); await page.reload();
 await expect(page.getByRole('heading',{level:1})).toContainText('Extraordinary');
 for(const id of ['home','services','about','works','special','process','contact']) await expect(page.locator(`#${id}`)).toBeAttached();
 await expect(page.locator('.service-card')).toHaveCount(6); await expect(page.locator('.project-card')).toHaveCount(20);
 const broken=await page.locator('img').evaluateAll(imgs=>imgs.filter(i=>i.complete&&i.naturalWidth===0).map(i=>i.src)); expect(broken).toEqual([]); expect(errors).toEqual([]);
});
test('services dropdown and detail dialog', async ({page})=>{
 await page.getByRole('button',{name:'Toggle services menu'}).click();
 await page.locator('#services-dropdown').getByRole('button',{name:'Logo Design'}).click();
 await expect(page.getByRole('dialog')).toBeVisible(); await expect(page.getByRole('dialog').getByRole('heading')).toHaveText('Logo Design');
 await page.getByRole('button',{name:'Discuss This Service'}).click(); await expect(page.locator('#service')).toHaveValue('Logo Design'); await expect(page.getByRole('dialog')).toHaveCount(0);
});
test('all six service cards open correct detail, Escape closes', async ({page})=>{
 const cards=page.locator('.service-card'); for(let i=0;i<6;i++){ const name=await cards.nth(i).locator('h3').innerText(); await cards.nth(i).click(); await expect(page.getByRole('dialog').getByRole('heading')).toHaveText(name); await page.keyboard.press('Escape'); await expect(page.getByRole('dialog')).toHaveCount(0); }
});
test('all project categories filter and project previews open',async({page})=>{
 for(const [name,count] of [['Websites',4],['Posters',7],['Logos',5],['Creative Designs',4],['All',20]]){
 await page.getByRole('button',{name,exact:true}).click(); await expect(page.locator('.project-card')).toHaveCount(count); }
 await page.locator('.project-visual').first().click(); await expect(page.getByRole('dialog')).toBeVisible(); await expect(page.locator('.demo-banner')).toContainText('NOT CLIENT WORK');
});
test('special creations switch and reveal a real sample message',async({page})=>{
 await page.getByRole('button',{name:'Anniversaries',exact:true}).click(); await expect(page.locator('#special .memory-page h3')).toContainText('Every day,');
 await page.locator('#special .memory-reveal').click(); await expect(page.locator('#special .memory-reveal')).toContainText('You are so loved');
 await page.getByRole('button',{name:'Explore Special Creations'}).click(); await expect(page.getByRole('dialog')).toBeVisible(); await expect(page.getByRole('dialog').getByText('Digital memory timelines')).toBeVisible();
});
test('demo walkthrough has working playback and navigation',async({page})=>{
 await page.getByRole('button',{name:'Watch Demo'}).click(); await expect(page.locator('.tour-copy h3')).toContainText('extraordinary first impression');
 await page.getByRole('button',{name:'Next slide'}).click(); await expect(page.locator('.tour-copy h3')).toContainText('Design with');
 await page.getByRole('button',{name:'Show slide 4'}).click(); await expect(page.locator('.tour-copy h3')).toContainText('Your next chapter');
 await page.getByRole('button',{name:'Play showreel'}).click(); await expect(page.getByRole('button',{name:'Pause showreel'})).toBeVisible();
});
test('order navigation and configured social links',async({page})=>{
 await page.locator('.nav-order').click(); await expect(page).toHaveURL(/\/order$/); await page.goto(base+'/#contact');
 await expect(page.locator('.contact-socials').getByRole('link',{name:'Visit our YouTube Channel'})).toHaveAttribute('href','https://www.youtube.com/@HS_Nexora'); await expect(page.locator('.contact-socials [aria-label*="Instagram"]')).toHaveCount(0);
});
test('dialog traps focus and restores focus when closed',async({page})=>{
 const trigger=page.locator('.service-card').first(); await trigger.click(); const dialog=page.getByRole('dialog'); await expect(dialog.getByRole('button',{name:'Close dialog'})).toBeFocused(); await page.keyboard.press('Shift+Tab'); await expect(dialog.getByRole('button',{name:'Discuss This Service'})).toBeFocused(); await page.keyboard.press('Tab'); await expect(dialog.getByRole('button',{name:'Close dialog'})).toBeFocused(); await page.keyboard.press('Escape'); await expect(trigger).toBeFocused();
});
test('free demo form has only the required details, description and consent',async({page})=>{
 const form=page.getByRole('form',{name:'Request a Free Demo'});await expect(form.locator('input:not([type="checkbox"])')).toHaveCount(3);await expect(form.locator('select')).toHaveCount(1);await expect(form.locator('textarea')).toHaveCount(1);await expect(form.locator('input[type="checkbox"]')).toHaveCount(1);await expect(page.getByRole('button',{name:'Request My Free Demo'})).toBeVisible();await expect(page.getByRole('button',{name:'Request My Free Demo'})).toBeDisabled();
});
test('free demo validation prevents incomplete requests',async({page})=>{
 await page.locator('#email').fill('not-an-email');await page.locator('#email').blur();await expect(page.locator('#email')).toHaveAttribute('aria-invalid','true');await page.locator('#whatsapp').fill('123');await page.locator('#whatsapp').blur();await expect(page.locator('#whatsapp')).toHaveAttribute('aria-invalid','true');await expect(page.getByRole('button',{name:'Request My Free Demo'})).toBeDisabled();
});
test('free demo opens a direct WhatsApp draft without a database request',async({page})=>{
 await page.evaluate(()=>{window.demoCalls=[];window.open=(...args)=>{window.demoCalls.push(args);return null;};});let calls=0;await page.route('**/api/**',route=>{calls++;return route.abort();});await page.locator('#name').fill('Website QA');await page.locator('#email').fill('qa@example.com');await page.locator('#whatsapp').fill('+91 98765 43210');await page.locator('#service').selectOption('Website Development');await page.locator('#description').fill('A sample website demo for our new project.');await page.locator('input[name="consent"]').check();await page.getByRole('button',{name:'Request My Free Demo'}).click();await expect(page.locator('.demo-draft-note')).toBeVisible();const opened=await page.evaluate(()=>window.demoCalls);expect(new URL(opened[0][0]).pathname).toBe('/919487315766');expect(calls).toBe(0);await expect(page.getByText('Your inquiry is saved.')).toHaveCount(0);
});
test('all internal anchor targets exist',async({page})=>{
 const missing=await page.locator('a[href^="#"]').evaluateAll(links=>links.map(a=>a.getAttribute('href')).filter(h=>!document.getElementById(h.slice(1)))); expect(missing).toEqual([]);
});
test('responsive navigation and zero horizontal overflow',async({page})=>{
 for(const width of [320,390,768,1024,1440]){ await page.setViewportSize({width,height:900}); expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true); }
 await page.setViewportSize({width:390,height:844}); await page.getByRole('button',{name:'Open navigation'}).click(); await expect(page.locator('#main-navigation')).toBeVisible(); await page.locator('#main-navigation').getByRole('link',{name:'Our Works',exact:true}).click(); await expect(page.getByRole('button',{name:'Open navigation'})).toBeVisible(); await expect(page.locator('#main-navigation')).toBeHidden();
});
test('automated WCAG A/AA scan has no detected violations',async({page})=>{
 const { default: AxeBuilder }=await import('@axe-core/playwright');
 const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa']).analyze();
 expect(results.violations).toEqual([]);
});
