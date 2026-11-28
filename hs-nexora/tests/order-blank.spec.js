import { test, expect } from '@playwright/test';
const base=process.env.TEST_URL||'http://127.0.0.1:3000';
test.use({reducedMotion:'reduce'});
const progress=page=>page.locator('.ord-brief-progress strong');
const palette=page=>page.locator('.ord-palette-card').filter({hasText:'Midnight Gold'});
async function font(page,index,name){await page.locator('.ord-font-roles > button').nth(index).click();await page.locator('.ord-font-card').filter({has:page.locator('.ord-font-name',{hasText:name})}).click();}
test('new form has zero progress, blank preferences, no selected palette/fonts/styles and disabled submit',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(base+'/order');
 await expect(progress(page)).toHaveText('0/7');
 await expect(page.getByRole('progressbar',{name:'Completed order sections'})).toHaveAttribute('aria-valuenow','0');
 expect(await page.locator('.ord-form input:not([type=color]):not([type=file]):not([type=checkbox]), .ord-form textarea').evaluateAll(inputs=>inputs.every(input=>input.value===''))).toBe(true);
 expect(await page.locator('.ord-form select').evaluateAll(inputs=>inputs.every(input=>input.value===''))).toBe(true);
 await expect(page.locator('.ord-form input:checked')).toHaveCount(0);
 for(const selector of ['.ord-service-option','.ord-palette-card','.ord-font-card','.ord-font-roles button','.ord-font-count button','.ord-choice'])await expect(page.locator(`${selector}[aria-pressed="true"]`)).toHaveCount(0);
 expect(await page.locator('.ord-form input[type=color]').evaluateAll(inputs=>inputs.every(input=>input.style.opacity==='0'))).toBe(true);
 await expect(page.locator('.ord-selected-palette strong')).toHaveText('Choose a palette');
 await expect(page.locator('.ord-suggestion-grid > button')).toHaveCount(0);
 await expect(page.locator('.ord-summary-missing')).not.toHaveCount(0);
 await expect(page.getByRole('button',{name:'SUBMIT MY ORDER'})).toBeDisabled();
 expect(errors).toEqual([]);
});
test('progress validates manual sections from 0/7 to 7/7 and decreases when answers are cleared',async({page})=>{
 await page.goto(base+'/order');await expect(progress(page)).toHaveText('0/7');
 await page.locator('#ord-customer_name').fill('Manual customer');await page.locator('#ord-email').fill('bad-email');await page.locator('#ord-whatsapp_number').fill('+91 9876543210');await expect(progress(page)).toHaveText('0/7');
 await page.locator('#ord-email').fill('manual@example.com');await expect(progress(page)).toHaveText('1/7');
 await page.locator('.ord-service-option').filter({hasText:'Poster Design'}).click();await expect(progress(page)).toHaveText('2/7');
 await page.locator('#ord-project_name').fill('Manual poster');await page.locator('#ord-project_purpose').fill('Promote a community event');await page.locator('#ord-project_description').fill('Create a thoughtful poster with the customer’s actual choices.');await expect(progress(page)).toHaveText('3/7');
 await palette(page).click();await expect(progress(page)).toHaveText('4/7');
 await expect(page.getByRole('textbox',{name:'Heading colour HEX',exact:true})).toHaveValue('');await expect(page.getByRole('textbox',{name:'Button colour HEX',exact:true})).toHaveValue('');
 await page.getByRole('button',{name:'Clear selection',exact:true}).click();await expect(progress(page)).toHaveText('3/7');await palette(page).click();
 await page.getByRole('button',{name:'02 Two-font combination'}).click();await font(page,0,'Poppins');await expect(progress(page)).toHaveText('4/7');await font(page,1,'Inter');await expect(progress(page)).toHaveText('5/7');
 await page.getByTestId('design_style-2').click();await expect(progress(page)).toHaveText('5/7');
 for(const id of ['background_style-1','layout_style-1','animation_preference-1','theme-1'])await page.getByTestId(id).click();await expect(progress(page)).toHaveText('6/7');
 await page.locator('#ord-budget').selectOption('Discuss My Budget');await expect(progress(page)).toHaveText('7/7');
 await expect(page.getByRole('button',{name:'SUBMIT MY ORDER'})).toBeDisabled();await page.locator('#ord-confirmation').check();await expect(page.getByRole('button',{name:'SUBMIT MY ORDER'})).toBeEnabled();
 await page.getByTestId('theme-1').click();await expect(progress(page)).toHaveText('6/7');await expect(page.getByRole('button',{name:'SUBMIT MY ORDER'})).toBeDisabled();await page.getByTestId('theme-1').click();
 await page.locator('#ord-budget').selectOption('');await expect(progress(page)).toHaveText('6/7');await page.locator('#ord-budget').selectOption('Discuss My Budget');
 await page.locator('.ord-font-card').filter({has:page.locator('.ord-font-name',{hasText:'Inter'})}).click();await expect(progress(page)).toHaveText('6/7');
 await expect(page.locator('#ord-country')).toHaveValue('');await expect(page.locator('#ord-additional_requirements')).toHaveValue('');
});
test('partial or cleared HEX values invalidate progress instead of silently saving an old colour',async({page})=>{
 await page.goto(base+'/order');await palette(page).click();await expect(progress(page)).toHaveText('1/7');
 await page.getByRole('button',{name:'Build your own'}).click();const primary=page.getByRole('textbox',{name:'Primary Colour HEX',exact:true});
 await primary.fill('#123');await expect(progress(page)).toHaveText('0/7');await primary.blur();await expect(primary).toHaveValue('#123');await expect(primary).toHaveAttribute('aria-invalid','true');
 await primary.fill('#123ABC');await primary.blur();await expect(progress(page)).toHaveText('1/7');
 const heading=page.getByRole('textbox',{name:'Heading colour HEX',exact:true});await heading.fill('#12');await expect(progress(page)).toHaveText('0/7');await heading.fill('');await expect(progress(page)).toHaveText('1/7');
 await primary.fill('');await expect(progress(page)).toHaveText('0/7');await expect(page.locator('.ord-role-summary')).toContainText('Not selected');
 await page.reload();await expect(progress(page)).toHaveText('0/7');
});
test('mobile starts blank, review remains available and editing returns to the relevant section',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto(base+'/order');await expect(progress(page)).toHaveText('0/7');
 await page.locator('.ord-summary-shortcut').click();await expect(page.locator('#order-summary h2')).toBeInViewport();
 await page.getByRole('link',{name:'Edit Customer details',exact:true}).click();await expect(page.locator('#ord-customer_name')).toBeInViewport();
 await expect(page.locator('#ord-budget')).toHaveValue('');await expect(page.locator('#ord-confirmation')).not.toBeChecked();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
