import { test, expect } from '@playwright/test';
const base=process.env.TEST_URL||'http://127.0.0.1:3000';
const titles=['Food Shop','Coffee Shop','Burger Shop','Prompt to Prototype','Electro Enigma','IEEE Inaugural Event 2026'];
test.use({reducedMotion:'reduce'});
test('all six uploaded posters show intact originals in the preview dialog',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(base);await page.getByRole('button',{name:'Posters',exact:true}).click();await expect(page.locator('.project-card')).toHaveCount(7);
 for(const title of titles){const card=page.locator('.project-card').filter({has:page.getByRole('heading',{name:title,exact:true})});await expect(card.locator('.demo-label')).toHaveText('POSTER DESIGN');await card.locator('.project-visual').click();const dialog=page.getByRole('dialog');await expect(dialog.getByRole('heading',{name:title,exact:true})).toBeVisible();await expect(dialog.locator('.demo-banner')).not.toContainText('DEMO CONCEPT');const image=dialog.locator('.poster-full-art img');await expect.poll(()=>image.evaluate(i=>i.complete&&i.naturalWidth===Number(i.getAttribute('width'))&&i.naturalHeight===Number(i.getAttribute('height')))).toBe(true);await expect(dialog.getByRole('link',{name:'Open full-size poster'})).toHaveAttribute('href',await image.getAttribute('src'));await page.keyboard.press('Escape');}
 expect(errors).toEqual([]);
});
test('poster previews keep uncropped proportions and no overflow on mobile, tablet and desktop',async({page})=>{
 await page.goto(base);await page.getByRole('button',{name:'Posters',exact:true}).click();
 for(const width of [320,390,768,1024,1440]){await page.setViewportSize({width,height:1000});for(const image of await page.locator('.project-poster-preview').all()){await image.scrollIntoViewIfNeeded();await expect.poll(()=>image.evaluate(i=>i.complete&&i.naturalWidth===512)).toBe(true);await expect(image).toHaveCSS('object-fit','contain');}expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.locator('.project-card').filter({hasText:titles[0]}).locator('.project-visual').click();expect(await page.locator('.poster-full-art img').evaluate(i=>{const r=i.getBoundingClientRect();return Math.abs(r.width/r.height-1)<0.01;})).toBe(true);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.keyboard.press('Escape');}
});
