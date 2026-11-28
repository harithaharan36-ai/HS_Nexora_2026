import 'dotenv/config';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { serviceClientFromEnv } from './persistence.js';
export const legacyColumns = ['id','name','email','whatsapp','service','description','created_at','notification_status'];
function same(a,b) { return legacyColumns.every(key => key==='created_at' ? Date.parse(a[key])===Date.parse(b[key]) : (a[key]??null)===(b[key]??null)); }
export async function migrateInquiries(sb, rows) {
 if (!sb || !Array.isArray(rows)) throw new Error('A Supabase service client and a legacy JSON array are required.');
 if (new Set(rows.map(r=>r.id)).size!==rows.length) throw new Error('Duplicate legacy reference IDs. Migration stopped.');
 let migrated=0, verified=0;
 for (const row of rows) {
  if (!legacyColumns.every(key=>Object.hasOwn(row,key)) || typeof row.id!=='string' || !Number.isFinite(Date.parse(row.created_at))) throw new Error('Invalid legacy row. Migration stopped without deleting any source data.');
  let result=await sb.from('inquiries').select(legacyColumns.join(',')).eq('id',row.id).maybeSingle();
  if(result.error)throw new Error('Unable to check an existing inquiry.');
  if(result.data && !same(row,result.data))throw new Error('A destination ID has different data. Stopped; no overwrite was performed.');
  if(!result.data){
   const insert=await sb.from('inquiries').insert({...Object.fromEntries(legacyColumns.map(key=>[key,row[key]])),source:'legacy_sqlite'});
   if(insert.error && insert.error.code!=='23505')throw new Error('Inquiry import failed. Source data remains intact.');
   if(!insert.error)migrated++;
  }
  result=await sb.from('inquiries').select(legacyColumns.join(',')).eq('id',row.id).single();
  if(result.error || !result.data || !same(row,result.data))throw new Error('Readback mismatch. Keep the source backup; migration is not confirmed.');
  verified++;
 }
 return {sourceRows:rows.length,inserted:migrated,verified};
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
 try {
  const path=process.argv[2];if(!path)throw new Error('Usage: npm run inquiries:migrate -- /private/legacy-inquiries.json');
  const result=await migrateInquiries(serviceClientFromEnv(),JSON.parse(readFileSync(path,'utf8')));
  console.log(JSON.stringify({...result,sourceDeleted:false,existingRowsOverwritten:false}));
 }catch(error){console.error(error.message);process.exitCode=1;}
}
