import{chromium}from'/home/user/hs-nexora/node_modules/@playwright/test/index.mjs';
import{writeFile}from'node:fs/promises';
const live=[['HS Web Studio','https://hs-web-studio-zda.caffeine.xyz/'],['Positive Vibe','https://subahariharanhspositivevibe.lovable.app/'],['Waste2Worth','https://waste2worth.youware.app/'],['AI Web Project','https://harithaharan36-ai.github.io/aiweb/']];
const b=await chromium.launch({headless:true});const c=await b.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});const page=await c.newPage();await page.goto('http://127.0.0.1:3000');await page.getByRole('button',{name:'Websites',exact:true}).click();
const results=[];
for(const[name,url]of live){
 let documentStatus;const attach=p=>p.on('response',r=>{if(r.request().resourceType()==='document'&&r.url()===url)documentStatus=r.status();});c.on('page',attach);
 const popupReady=c.waitForEvent('page');await page.locator('.project-card').filter({has:page.getByRole('heading',{name,exact:true})}).locator('.project-visual').click();const popup=await popupReady;
 try{await popup.waitForLoadState('domcontentloaded',{timeout:40000});await popup.waitForTimeout(2000);results.push({name,expected:url,openedUrl:popup.url(),exactUrl:popup.url()===url,newTab:true,openerIsNull:await popup.evaluate(()=>window.opener===null),httpStatus:documentStatus,title:await popup.title(),headings:await popup.locator('h1,h2').allTextContents()});}catch(error){results.push({name,expected:url,openedUrl:popup.url(),error:error.message});}
 await popup.close();c.off('page',attach);
}
await b.close();await writeFile('/home/user/qa/portfolio-live-click-results.json',JSON.stringify({testedAt:new Date().toISOString(),results},null,2));console.log(JSON.stringify(results,null,2));
