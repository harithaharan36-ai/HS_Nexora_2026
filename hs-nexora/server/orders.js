import { Router } from 'express';
import { createReferenceTickets, validReferenceSpecs } from './reference-tickets.js';
import { createFormSessionStore } from './persistence.js';
import multer from 'multer';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { createServerSupabaseClient as createClient } from './supabase-client.js';
import { randomBytes,randomUUID,createCipheriv,createDecipheriv,createHash } from 'node:crypto';
import { orderSchema, normalizedOrder } from '../shared/order-validation.js';
import { UPLOAD_KINDS,STATUSES,ORDER_SERVICES } from '../shared/order-options.js';
import { createOrderMessage,createWhatsAppUrl,customerWhatsAppUrl } from '../shared/whatsapp.js';

const BUCKET='order-references';
const SESSION_COOKIE='hs_admin';
export function createOrdersRouter({ env=process.env, minimumAge=2000, serviceClient, authClient, formSessions }={}){
 const router=Router();router.use(cookieParser());
 const configured=!!(env.SUPABASE_URL&&env.SUPABASE_SERVICE_ROLE_KEY&&env.SUPABASE_ANON_KEY);
 const sb=serviceClient||(configured?createClient(env.SUPABASE_URL,env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}}):null);
 const auth=authClient||(configured?createClient(env.SUPABASE_URL,env.SUPABASE_ANON_KEY,{auth:{persistSession:false,autoRefreshToken:false}}):null);
 const ready=!!sb;const authReady=!!(ready&&auth&&env.ADMIN_SESSION_SECRET&&env.ADMIN_SESSION_SECRET.length>=32);
 const key=authReady?createHash('sha256').update(env.ADMIN_SESSION_SECRET).digest():null;
 const sessions=formSessions||createFormSessionStore(sb);
 const referenceTickets=createReferenceTickets(env.ADMIN_SESSION_SECRET);
 const directUploads=env.VERCEL==='1';
 const seal=value=>{const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key,iv);const ciphertext=Buffer.concat([cipher.update(JSON.stringify(value),'utf8'),cipher.final()]);return Buffer.concat([iv,cipher.getAuthTag(),ciphertext]).toString('base64url');};
 const unseal=value=>{try{const bytes=Buffer.from(value,'base64url');const decipher=createDecipheriv('aes-256-gcm',key,bytes.subarray(0,12));decipher.setAuthTag(bytes.subarray(12,28));return JSON.parse(Buffer.concat([decipher.update(bytes.subarray(28)),decipher.final()]).toString('utf8'));}catch{return null;}};
 const cookieOptions=req=>({httpOnly:true,secure:req.secure,sameSite:'strict',path:'/api/admin',maxAge:8*60*60*1000});
 const csrf=(req,res,next)=>{if(['POST','PATCH','PUT','DELETE'].includes(req.method)){const origin=req.get('origin');const expectedHost=req.get('x-forwarded-host')||req.get('host');if(req.get('sec-fetch-site')==='cross-site')return res.status(403).json({message:'Cross-site requests are not allowed.'});if(origin){try{if(new URL(origin).host!==expectedHost)return res.status(403).json({message:'Please use the HS Nexora website.'});}catch{return res.status(403).json({message:'Invalid request origin.'});}}}next();};
 router.use(csrf);
 const limit=rateLimit({windowMs:15*60*1000,limit:8,standardHeaders:'draft-7',legacyHeaders:false,message:{message:'Too many attempts. Please wait 15 minutes and try again.'}});
 const tokenLimit=rateLimit({windowMs:15*60*1000,limit:80,standardHeaders:'draft-7',legacyHeaders:false,message:{message:'Too many form sessions. Please try again later.'}});
 router.get('/orders/config',(req,res)=>res.json({configured:ready,adminConfigured:authReady,destination:'919487315766',storage:'Supabase',directUploads,maxFiles:8,maxFileBytes:5242880,maxTotalBytes:20971520}));
 router.get('/orders/session',tokenLimit,async(req,res)=>{try{res.json({token:await sessions.issue('order',req.ip)});}catch{res.status(503).json({message:'The secure form connection is unavailable. Please retry.'});}});
 const ensureConfigured=(req,res,next)=>ready?next():res.status(503).json({code:'SUPABASE_NOT_CONFIGURED',message:'Supabase is not connected yet. No order has been saved. Please ask the studio to complete its database setup.'});
 const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:5242880,files:8,fields:4,fieldSize:65536},fileFilter:(req,file,done)=>done(null,['image/jpeg','image/png','image/webp','application/pdf'].includes(file.mimetype))});
 const checkMagic=file=>{const b=file.buffer;return file.mimetype==='image/png'?b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):file.mimetype==='image/jpeg'?b[0]===255&&b[1]===216&&b[2]===255:file.mimetype==='image/webp'?b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP':file.mimetype==='application/pdf'?b.toString('ascii',0,5)==='%PDF-':false;};
 // Vercel functions have a 4.5 MB request limit. Upload bytes directly to
 // the existing private bucket, not through the function or local disk.
 router.post('/orders/references/sign',tokenLimit,ensureConfigured,async(req,res)=>{
  const {token,client_request_id:requestId,references}=req.body;
  if(!/^[a-f0-9-]{36}$/i.test(requestId||'')||!validReferenceSpecs(references))return res.status(400).json({message:'Invalid reference files. Keep the existing 5 MB/file and 20 MB total limits.'});
  if(!referenceTickets.ready)return res.status(503).json({message:'Private reference signing is not configured.'});
  try{
   const stamp=await sessions.get('order',token,req.ip);if(!stamp||!await sessions.bind('order',token,requestId))return res.status(403).json({message:'Your secure form session expired. Retry the connection.'});
   if(Date.now()-stamp.created<minimumAge)return res.status(400).json({message:'Please take a moment to review your order and try again.'});
   const uploads=[];
   for(const spec of references){const{file,ticket}=referenceTickets.issue(spec,token,requestId);const{data,error}=await sb.storage.from(BUCKET).createSignedUploadUrl(file.path);if(error||!data?.signedUrl)throw new Error();uploads.push({ticket,url:data.signedUrl});}
   return res.json({uploads});
  }catch{return res.status(503).json({message:'Private upload preparation failed. No order has been confirmed.'});}
 });
 router.post('/orders/references/cancel',tokenLimit,ensureConfigured,async(req,res)=>{
  const {token,client_request_id:requestId,tickets}=req.body;
  if(!Array.isArray(tickets)||tickets.length>8)return res.status(400).json({message:'Invalid references.'});
  try{
   if(!await sessions.get('order',token,req.ip))return res.status(403).json({message:'Session expired.'});
   const files=tickets.map(ticket=>referenceTickets.read(ticket,token,requestId));if(files.some(f=>!f))return res.status(403).json({message:'Invalid reference authorization.'});
   // An interrupted final response may hide a committed order. Never delete
   // references until the database confirms which paths must be retained.
   const{data,error}=await sb.from('orders').select('uploaded_files').eq('client_request_id',requestId).maybeSingle();if(error)throw error;
   const retained=new Set((data?.uploaded_files||[]).map(f=>f.path));const unused=files.map(f=>f.path).filter(path=>!retained.has(path));
   if(unused.length){const removed=await sb.storage.from(BUCKET).remove(unused);if(removed.error)throw removed.error;}
   res.json({cleaned:true});
  }catch{res.status(503).json({message:'Cleanup could not be confirmed; saved references were not intentionally removed.'});}
 });
 router.post('/orders',limit,ensureConfigured,upload.array('files',8),async(req,res)=>{
  let input,fileKinds;try{input=JSON.parse(req.body.payload);fileKinds=JSON.parse(req.body.fileKinds||'[]');}catch{return res.status(400).json({message:'The order data could not be read. Please review and retry.'});}
  const parsed=orderSchema.safeParse(input);if(!parsed.success)return res.status(400).json({message:'Please check the highlighted order details.',errors:Object.fromEntries(parsed.error.issues.map(v=>[v.path.join('.'),v.message]))});
  let stamp;try{stamp=await sessions.get('order',req.body.token,req.ip);}catch{return res.status(503).json({message:'The secure form connection is unavailable. No order has been confirmed.'});}if(!stamp||Date.now()-stamp.created>7200000)return res.status(403).json({message:'Your secure form session expired. Refresh the connection and try again.'});
  if(stamp.requestId&&stamp.requestId!==parsed.data.client_request_id)return res.status(403).json({message:'This form session has already submitted an order. Start a new brief.'});
  try{if(!await sessions.bind('order',req.body.token,parsed.data.client_request_id))return res.status(403).json({message:'This form session is already in use. Start a new brief.'});}catch{return res.status(503).json({message:'The form session could not be confirmed. Please retry.'});}
  if(Date.now()-stamp.created<minimumAge)return res.status(400).json({message:'Please take a moment to review your order and try again.'});
  let signedFiles=[];
  if(req.body.uploadedReferences){
   let tickets;try{tickets=JSON.parse(req.body.uploadedReferences);}catch{return res.status(400).json({message:'Invalid reference authorization.'});}
   if(!Array.isArray(tickets)||tickets.length>8)return res.status(400).json({message:'Invalid reference count.'});
   signedFiles=tickets.map(ticket=>referenceTickets.read(ticket,req.body.token,parsed.data.client_request_id));
   if(signedFiles.some(f=>!f)||new Set(signedFiles.map(f=>f.path)).size!==signedFiles.length||!validReferenceSpecs(signedFiles)||(req.files||[]).length)return res.status(403).json({message:'Invalid private reference authorization.'});
  }
  const files=req.files||[];
  if(!Array.isArray(fileKinds)||fileKinds.length!==(signedFiles.length||files.length)||fileKinds.some(v=>!UPLOAD_KINDS.includes(v)))return res.status(400).json({message:'File categories do not match the uploaded references.'});
  if(files.reduce((n,f)=>n+f.size,0)>20971520||files.some(f=>!checkMagic(f)))return res.status(400).json({message:'Use valid JPG, PNG, WebP or PDF files. Maximum 5 MB each and 20 MB total.'});
  const receiptFor=saved=>{const message=createOrderMessage(saved);return {stored:true,order_id:saved.order_id,created_at:saved.created_at,order_status:saved.order_status,whatsapp_message:message,whatsapp_url:createWhatsAppUrl(message),files:(saved.uploaded_files||[]).map(({path,...file})=>file)};};
  // Check the database on every retry, including a renewed secure session or
  // server restart. The unique database constraint is the final race guard.
  const findExisting=()=>sb.from('orders').select('*').eq('client_request_id',parsed.data.client_request_id).maybeSingle();
  try{
   const {data:existing,error}=await findExisting();
   if(error)throw error;
   if(existing){
    if(existing.email!==parsed.data.email||existing.customer_name!==parsed.data.customer_name)return res.status(409).json({message:'This request reference is already in use. Start a new brief.'});
    return res.status(200).json(receiptFor(existing));
   }
  }catch{return res.status(503).json({message:'The database is unavailable. Your order has not been confirmed. Please retry; your form is still here.'});}
  const v=normalizedOrder(parsed.data);const orderId=`HSN-${new Date().toISOString().slice(0,10).replaceAll('-','')}-${randomBytes(5).toString('hex').toUpperCase()}`;
  const paths=[];let committed=false;
  try{
   const uploaded=[];
   for(let i=0;i<signedFiles.length;i++){
    const file=signedFiles[i];if(file.kind!==fileKinds[i])throw new Error('FILE_UPLOAD_FAILED');
    const{data,error}=await sb.storage.from(BUCKET).download(file.path);if(error||!data)throw new Error('FILE_UPLOAD_FAILED');
    const buffer=Buffer.from(await data.arrayBuffer());if(buffer.length!==file.size||!checkMagic({buffer,mimetype:file.mime}))throw new Error('FILE_UPLOAD_FAILED');
    paths.push(file.path);uploaded.push(file);
   }
   for(let i=0;i<files.length;i++){const file=files[i];const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','application/pdf':'pdf'}[file.mimetype];const path=`${orderId}/${randomUUID()}.${ext}`;const {error}=await sb.storage.from(BUCKET).upload(path,file.buffer,{contentType:file.mimetype,upsert:false});if(error)throw new Error('FILE_UPLOAD_FAILED');paths.push(path);uploaded.push({path,name:file.originalname.replace(/[\u0000-\u001f/\\]/g,'_').slice(0,180),mime:file.mimetype,size:file.size,kind:fileKinds[i]});}
   const {confirmation,website,...fields}=v;
   const row={...fields,order_id:orderId,primary_colour:v.selected_palette.primary,secondary_colour:v.selected_palette.secondary,background_colour:v.selected_palette.background,accent_colour:v.selected_palette.accent,colour_hex_codes:[v.selected_palette.primary,v.selected_palette.secondary,v.selected_palette.background,v.selected_palette.accent],uploaded_files:uploaded,delivery_date:v.delivery_date||null,order_status:'Pending'};
   const {data,error}=await sb.from('orders').insert(row).select('order_id,created_at,order_status').single();if(error||!data)throw new Error('ORDER_SAVE_FAILED');
   committed=true;return res.status(201).json(receiptFor({...row,...data}));
  }catch(error){
   // An interrupted response may hide a committed insert. Reconcile before
   // deleting files or claiming failure; never remove a saved order's references.
   let resolved=false,existing=null;
   try{const lookup=await findExisting();if(!lookup.error){resolved=true;existing=lookup.data;}}catch{}
   if(!committed&&paths.length&&resolved){
    const retained=new Set((existing?.uploaded_files||[]).map(file=>file.path));
    const unused=paths.filter(path=>!retained.has(path));
    if(unused.length)try{const cleanup=await sb.storage.from(BUCKET).remove(unused);if(cleanup.error)console.error('Order reference cleanup needs attention:',orderId);}catch{console.error('Order reference cleanup needs attention:',orderId);}
   }
   if(existing&&existing.email===parsed.data.email&&existing.customer_name===parsed.data.customer_name){return res.status(200).json(receiptFor(existing));}
   console.error('Order request failed:',error.message);
   return res.status(503).json({message:error.message==='FILE_UPLOAD_FAILED'?'Your reference upload failed. The order has not been confirmed. Please retry.':'We could not confirm the database save. No WhatsApp draft was opened. Please retry; your form is still here.'});
  }
 });
 const ensureAuthConfigured=(req,res,next)=>authReady?next():res.status(503).json({code:'ADMIN_NOT_CONFIGURED',message:'Admin access is not configured. Connect Supabase and set the server-only admin session secret.'});
 async function isAdmin(userId){const {data,error}=await sb.from('admin_users').select('user_id').eq('user_id',userId).maybeSingle();return !error&&!!data;}
 async function adminGuard(req,res,next){if(!authReady)return ensureAuthConfigured(req,res,next);let session=unseal(req.cookies[SESSION_COOKIE]||'');if(!session)return res.status(401).json({message:'Please sign in to the admin dashboard.'});try{
   if(session.expires_at*1000<Date.now()+30000){const {data,error}=await auth.auth.refreshSession({refresh_token:session.refresh_token});if(error||!data.session)throw new Error();session=data.session;res.cookie(SESSION_COOKIE,seal({access_token:session.access_token,refresh_token:session.refresh_token,expires_at:session.expires_at}),cookieOptions(req));}
   const {data,error}=await sb.auth.getUser(session.access_token);if(error||!data.user||!await isAdmin(data.user.id))return res.status(403).json({message:'This account does not have studio admin access.'});req.admin=data.user;req.adminSession=session;next();
  }catch{res.clearCookie(SESSION_COOKIE,{path:'/api/admin'});return res.status(401).json({message:'Your session expired. Please sign in again.'});}}
 router.post('/admin/login',limit,ensureAuthConfigured,async(req,res)=>{const {email,password}=req.body;if(typeof email!=='string'||typeof password!=='string'||email.length>254||password.length>200)return res.status(400).json({message:'Please enter your admin email and password.'});try{const {data,error}=await auth.auth.signInWithPassword({email,password});if(error||!data.user||!data.session||!await isAdmin(data.user.id))return res.status(401).json({message:'Unable to sign in. Check your credentials and admin access.'});const{access_token,refresh_token,expires_at}=data.session;res.cookie(SESSION_COOKIE,seal({access_token,refresh_token,expires_at}),cookieOptions(req));return res.json({user:{email:data.user.email}});}catch{return res.status(503).json({message:'Authentication is unavailable. Please try again.'});}});
 router.post('/admin/logout',async(req,res)=>{const session=authReady?unseal(req.cookies[SESSION_COOKIE]||''):null;if(session){try{await sb.auth.admin.signOut(session.access_token,'local');}catch{}}res.clearCookie(SESSION_COOKIE,{path:'/api/admin',httpOnly:true,sameSite:'strict',secure:req.secure});res.json({signedOut:true});});
 router.get('/admin/session',ensureAuthConfigured,adminGuard,(req,res)=>res.json({user:{email:req.admin.email}}));
 const select='order_id,customer_name,email,whatsapp_number,service_type,project_name,order_status,budget,created_at';
 router.get('/admin/orders',ensureAuthConfigured,adminGuard,async(req,res)=>{try{const page=Math.max(1,Math.min(10000,parseInt(req.query.page)||1));let query=sb.from('orders').select(select,{count:'exact'});if(ORDER_SERVICES.includes(req.query.service))query=query.eq('service_type',req.query.service);if(STATUSES.includes(req.query.status))query=query.eq('order_status',req.query.status);if(req.query.search){const q=String(req.query.search).replace(/[^a-zA-Z0-9 @._-]/g,'').slice(0,100);if(q)query=query.or(`customer_name.ilike.%${q}%,email.ilike.%${q}%,order_id.ilike.%${q}%,project_name.ilike.%${q}%`);}const{data,error,count}=await query.order('created_at',{ascending:req.query.sort==='oldest'}).range((page-1)*20,page*20-1);if(error)throw error;res.json({orders:data,total:count,page,pageSize:20});}catch{res.status(503).json({message:'Orders could not be loaded from Supabase.'});}});
 router.get('/admin/orders/:id',ensureAuthConfigured,adminGuard,async(req,res)=>{try{const{data,error}=await sb.from('orders').select('*').eq('order_id',req.params.id).maybeSingle();if(error)throw error;if(!data)return res.status(404).json({message:'Order not found.'});res.json({order:data,customer_whatsapp_url:customerWhatsAppUrl(data.whatsapp_number,`Hello ${data.customer_name}, this is HS Nexora regarding order ${data.order_id}.`)});}catch{res.status(503).json({message:'Order details could not be loaded.'});}});
 router.patch('/admin/orders/:id/status',ensureAuthConfigured,adminGuard,async(req,res)=>{if(!STATUSES.includes(req.body.status))return res.status(400).json({message:'Choose a valid order status.'});try{const{data,error}=await sb.from('orders').update({order_status:req.body.status}).eq('order_id',req.params.id).select('order_id,order_status').maybeSingle();if(error)throw error;if(!data)return res.status(404).json({message:'Order not found.'});res.json(data);}catch{res.status(503).json({message:'Status could not be saved. Please retry.'});}});
 router.get('/admin/orders/:id/files/:index',ensureAuthConfigured,adminGuard,async(req,res)=>{try{const{data,error}=await sb.from('orders').select('uploaded_files').eq('order_id',req.params.id).maybeSingle();if(error)throw error;const file=data?.uploaded_files?.[Number(req.params.index)];if(!file)return res.status(404).json({message:'Reference not found.'});const{data:signed,error:signError}=await sb.storage.from(BUCKET).createSignedUrl(file.path,60,{download:req.query.download==='true'?file.name:false});if(signError)throw signError;res.json({url:signed.signedUrl,name:file.name,mime:file.mime});}catch{res.status(503).json({message:'The private reference could not be opened.'});}});
 router.use((error,req,res,next)=>{if(error instanceof multer.MulterError)return res.status(400).json({message:error.code==='LIMIT_FILE_SIZE'?'Each file must be 5 MB or smaller.':'Upload up to 8 files, each 5 MB or smaller.'});next(error);});
 return router;
}
