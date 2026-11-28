import{chromium}from'/home/user/hs-nexora/node_modules/@playwright/test/index.mjs';
import{writeFile}from'node:fs/promises';
const projects=[['hs-web-studio','https://hs-web-studio-zda.caffeine.xyz/'],['positive-vibe','https://subahariharanhspositivevibe.lovable.app/'],['waste2worth','https://waste2worth.youware.app/'],['ai-web-project','https://harithaharan36-ai.github.io/aiweb/']];
const browser=await chromium.launch({headless:true});
const results=await Promise.all(projects.map(async([id,url])=>{
 const page=await browser.newPage({viewport:{width:1440,height:1014},deviceScaleFactor:1,reducedMotion:'reduce'});
 try{
  const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:45000});
  await Promise.race([page.evaluate(()=>document.fonts.ready),new Promise(r=>setTimeout(r,6000))]);
  await page.waitForTimeout(4000);
  const record={id,url,finalUrl:page.url(),status:response?.status(),title:await page.title(),heading:await page.locator('h1,h2').allTextContents()};
  await page.screenshot({path:`/home/user/qa/${id}-screenshot.png`,fullPage:false});
  return record;
 }catch(error){return{id,url,error:error.message};}finally{await page.close();}
}));
await browser.close();await writeFile('/home/user/qa/portfolio-live-sources.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
