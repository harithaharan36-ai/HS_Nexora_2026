import 'dotenv/config';
import { writeFileSync, mkdirSync, chmodSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { serviceClientFromEnv } from './persistence.js';
const sb=serviceClientFromEnv();
if(!sb)throw new Error('Configure server-only Supabase credentials before exporting.');
const columns=['id','name','email','whatsapp','service','description','created_at','notification_status'];
const rows=[];
// Supabase defaults to 1,000 rows: paginate so the CLI never silently loses data.
for(let offset=0;;offset+=1000){
 const {data,error}=await sb.from('inquiries').select(columns.join(',')).order('created_at',{ascending:false}).order('id').range(offset,offset+999);
 if(error)throw new Error('Supabase export failed. No complete export has been confirmed.');
 rows.push(...data);if(data.length<1000)break;
}
const csv=value=>{let text=String(value??'');if(/^[=+@\-\t\r]/.test(text))text="'"+text;return '"'+text.replaceAll('"','""')+'"';};
// Optional owner-run CLI output only; NEVER part of a server/API invocation.
const output=resolve(process.argv[2]||`./data/inquiries-${new Date().toISOString().slice(0,10)}.csv`);
mkdirSync(dirname(output),{recursive:true});
writeFileSync(output,'\uFEFF'+[columns.map(csv).join(','),...rows.map(row=>columns.map(key=>csv(row[key])).join(','))].join('\r\n'),{mode:0o600});
chmodSync(output,0o600);
console.log(`Exported ${rows.length} inquiries from Supabase. Contains private customer data; do not publish.`);
