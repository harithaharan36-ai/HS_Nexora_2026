// Vercel transport only. No change to the form UI, private bucket or file limits.
export async function prepareDirectReferences(files, token, requestId, apiFetch = fetch) {
 if(!files.length)return {tickets:[],cancel:async()=>{}};
 const response=await apiFetch('/api/orders/references/sign',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token,client_request_id:requestId,references:files.map(({file,kind})=>({name:file.name.slice(0,180),size:file.size,mime:file.type,kind}))})});
 const result=await response.json();
 if(!response.ok||!Array.isArray(result.uploads)||result.uploads.length!==files.length)throw new Error(result.message||'Private upload preparation failed.');
 const tickets=result.uploads.map(u=>u.ticket);
 const cancel=async()=>{try{await apiFetch('/api/orders/references/cancel',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token,client_request_id:requestId,tickets}),keepalive:true});}catch{/* Unconfirmed staged files are retained for safe reconciliation/maintenance. */}};
 try{
  for(let i=0;i<files.length;i++){
   const target=new URL(result.uploads[i].url);if(target.protocol!=='https:')throw new Error('Invalid private upload destination.');
   const uploaded=await apiFetch(target.href,{method:'PUT',headers:{'Content-Type':files[i].file.type,'x-upsert':'false'},body:files[i].file,signal:AbortSignal.timeout(90000)});
   if(!uploaded.ok)throw new Error('Your private reference upload failed. Please retry; your brief is unchanged.');
  }
  return {tickets,cancel};
 }catch(error){await cancel();throw error;}
}
