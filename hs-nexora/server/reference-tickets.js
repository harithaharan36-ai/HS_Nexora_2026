import {createHmac,timingSafeEqual,randomUUID} from 'node:crypto';
import {digest} from './persistence.js';
import {UPLOAD_KINDS} from '../shared/order-options.js';
const types={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','application/pdf':'pdf'};
export function validReferenceSpecs(specs){return Array.isArray(specs)&&specs.length<=8&&specs.every(f=>f&&typeof f.name==='string'&&f.name.length<=180&&Number.isInteger(f.size)&&f.size>0&&f.size<=5242880&&types[f.mime]&&UPLOAD_KINDS.includes(f.kind))&&specs.reduce((n,f)=>n+f.size,0)<=20971520;}
export function createReferenceTickets(secret){
 const ready=typeof secret==='string'&&secret.length>=32;
 const signature=body=>createHmac('sha256',secret).update(body).digest();
 return {
  ready,
  issue(spec,token,requestId){
   if(!ready)throw new Error('REFERENCE_SIGNING_NOT_CONFIGURED');
   const file={name:spec.name.replace(/[\u0000-\u001f/\\]/g,'_'),mime:spec.mime,size:spec.size,kind:spec.kind,path:`references/${requestId}/${randomUUID()}.${types[spec.mime]}`};
   const body=Buffer.from(JSON.stringify({file,tokenHash:digest(token),requestId,expires:Date.now()+7200000})).toString('base64url');
   return {file,ticket:body+'.'+signature(body).toString('base64url')};
  },
  read(ticket,token,requestId){
   if(!ready||typeof ticket!=='string'||ticket.length>3000)return null;
   try{const[body,sig,...extra]=ticket.split('.');if(extra.length)return null;const received=Buffer.from(sig,'base64url'),expected=signature(body);if(received.length!==expected.length||!timingSafeEqual(received,expected))return null;const v=JSON.parse(Buffer.from(body,'base64url').toString());if(v.tokenHash!==digest(token)||v.requestId!==requestId||v.expires<Date.now()||!validReferenceSpecs([v.file]))return null;return v.file;}catch{return null;}
  },
 };
}
