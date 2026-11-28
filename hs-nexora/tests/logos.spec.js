import {test,expect} from '@playwright/test';
const base=process.env.TEST_URL||'http://127.0.0.1:3000';
const titles=['Harisuba Burger Shop','JH','HS Coffee Shop','Hari Suba'];
const card=(page,title)=>page.locator('.project-card').filter({has:page.getByRole('heading',{name:title,exact:true})});
test.use({reducedMotion:'reduce'});
test('four new logos appear in Logos and All while Aureum and every other category remain',async({page})=>{
 await page.goto(base);await expect(page.locator('.project-card')).toHaveCount(20);for(const title of titles)await expect(card(page,title)).toHaveCount(1);
 await page.getByRole('button',{name:'Logos',exact:true}).click();await expect(page.locator('.project-card')).toHaveCount(5);await expect(card(page,'Aureum — An identity in gold')).toHaveCount(1);
 for(const title of titles){await expect(card(page,title).locator('.project-info > div > span')).toHaveText('Logos');await expect(card(page,title).locator('.demo-label')).toHaveText('LOGO DESIGN');}
 for(const title of ['Elevate Identity','Global Nexus','Symmetra','Prestige Nexus'])await expect(card(page,title)).toHaveCount(0);
 for(const[name,count]of [['Websites',4],['Posters',7],['Creative Designs',4],['All',20]]){await page.getByRole('button',{name,exact:true}).click();await expect(page.locator('.project-card')).toHaveCount(count);}
});
test('all four logo originals open at correct proportions and inquiry maps to Logo Design',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(base);await page.getByRole('button',{name:'Logos',exact:true}).click();await expect(page.locator('.project-card')).toHaveCount(5);
 for(const title of titles){await card(page,title).locator('.project-visual').click();const dialog=page.getByRole('dialog');await expect(dialog.getByRole('heading',{name:title,exact:true})).toBeVisible();await expect(dialog.locator('.demo-banner')).toContainText('LOGO DESIGN');const image=dialog.locator('.logo-full-art img');await expect.poll(()=>image.evaluate(i=>i.complete&&i.naturalWidth===Number(i.getAttribute('width'))&&i.naturalHeight===Number(i.getAttribute('height')))).toBe(true);await expect(dialog.getByRole('link',{name:'Open full-size logo'})).toHaveAttribute('href',await image.getAttribute('src'));await page.keyboard.press('Escape');}
 await card(page,'Hari Suba').locator('.icon-button').click();await page.getByRole('button',{name:'Create Something Like This'}).click();await expect(page.locator('#service')).toHaveValue('Logo Design');expect(errors).toEqual([]);
});
test('new logos are uncropped at five responsive widths and the original HS Nexora brand remains intact',async({page})=>{
 await page.goto(base);await page.getByRole('button',{name:'Logos',exact:true}).click();await expect(page.locator('.project-card')).toHaveCount(5);
 for(const width of [320,390,768,1024,1440]){await page.setViewportSize({width,height:1000});await expect(page.locator('.project-logo-preview')).toHaveCount(4);for(const image of await page.locator('.project-logo-preview').all()){await image.scrollIntoViewIfNeeded();await expect.poll(()=>image.evaluate(i=>i.complete&&i.naturalWidth===512)).toBe(true);await expect(image).toHaveCSS('object-fit','contain');}expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
 const brand=page.locator('.site-header .brand img');await expect.poll(()=>brand.evaluate(i=>i.complete&&i.naturalWidth>0)).toBe(true);await expect(brand).toHaveAttribute('src',/\/brand\//);
});
