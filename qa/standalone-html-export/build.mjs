import {build} from 'vite';
import {readFileSync,writeFileSync,readdirSync,statSync} from 'node:fs';
import {resolve,extname} from 'node:path';
const root=process.cwd();
await build({
 root,
 plugins:[{name:'standalone-html-navigation',enforce:'pre',transform(code,id){
  if(!id.startsWith(root+'/src/'))return;
  if(id.endsWith('/App.jsx'))code=code.replace("window.location.assign('/order')","window.location.assign('?page=order')");
  if(id.endsWith('/OrderUI.jsx')||id.endsWith('/OrderPage.jsx'))code=code.replaceAll('href="/"','href="?page=home"').replaceAll('href="/admin"','href="?page=admin"').replaceAll("admin?'/order':'/'","admin?'?page=order':'?page=home'");
  return code;
 }}],
 build:{outDir:'/home/user/qa/html-export-build',emptyOutDir:true,copyPublicDir:false,modulePreload:false,cssCodeSplit:false,assetsInlineLimit:100000000,
  rollupOptions:{input:resolve(root,'.html-export/main.jsx'),output:{format:'iife',inlineDynamicImports:true,entryFileNames:'website.js',assetFileNames:'[name][extname]'}}}
});
const output='/home/user/qa/html-export-build';
let js=readFileSync(output+'/website.js','utf8');
let css=readdirSync(output).filter(n=>n.endsWith('.css')).map(n=>readFileSync(output+'/'+n,'utf8')).join('\n');
let head=readFileSync('index.html','utf8').match(/<head>([\s\S]*?)<\/head>/)[1];
const mime={'.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.ttf':'font/ttf','.woff':'font/woff','.woff2':'font/woff2','.ico':'image/x-icon'};
const files=[];
function walk(folder){for(const name of readdirSync(folder)){const p=resolve(folder,name);if(statSync(p).isDirectory())walk(p);else files.push(p);}}
walk(resolve('public'));
const used=[];
for(const path of files.sort((a,b)=>b.length-a.length)){
 const ext=extname(path);if(!mime[ext])continue;
 const url='/'+path.slice(resolve('public').length+1);
 if(!js.includes(url)&&!css.includes(url)&&!head.includes(url))continue;
 const data=`data:${mime[ext]};base64,${readFileSync(path).toString('base64')}`;
 js=js.replaceAll(url,data);css=css.replaceAll(url,data);head=head.replaceAll(url,data);used.push(url);
}
js=js.replace(/<\/script/gi,'<\\/script');css=css.replace(/<\/style/gi,'<\\/style');
const note=`<!-- HS Nexora standalone frontend export. Includes all current portfolio projects, full-size uploaded posters, fonts, styles, interactions and order/admin frontend views. Order Now opens ?page=order within this same file. Backend /api endpoints and Supabase credentials are NOT embedded. Inquiry saving, order saving and admin authentication require the existing HTTPS Express backend on the same origin. Opening from disk or Arena's offline file viewer cannot save data. No saved-success or WhatsApp-delivery confirmation is simulated. -->`;
const runtime=`if(location.protocol==='file:'||location.origin==='null'){const nativeFetch=window.fetch.bind(window);window.fetch=(input,options)=>{const url=typeof input==='string'?input:input?.url;if(url&&url.startsWith('/api/'))return Promise.reject(new Error('The standalone HTML needs the HS Nexora server to save inquiries, submit orders or sign in.'));return nativeFetch(input,options);};}`;
const html=`<!doctype html>\n<html lang="en"><head>${head}\n${note}\n<style>${css}</style></head><body><div id="root"></div><noscript>Please enable JavaScript to view the interactive HS Nexora website.</noscript><script>${runtime}\n${js}</script></body></html>`;
writeFileSync('/home/user/HS-Nexora-Full-Website.html',html);
writeFileSync('/home/user/qa/html-export-assets.json',JSON.stringify({embedded:used,bytes:Buffer.byteLength(html)},null,2));
console.log('Standalone HTML created:',(Buffer.byteLength(html)/1048576).toFixed(2),'MiB;',used.length,'embedded asset paths.');
