// A tiny PostgREST-shaped test double for the persistence adapters only.
export function cloudFixture(){
 const tables=new Map(),failures=new Set();
 const table=name=>{if(!tables.has(name))tables.set(name,[]);return tables.get(name);};
 return {tables,failures,from(name){
  let op='select',input,filters=[],orRequest,limit=Infinity;
  const run=()=>{
   if(failures.has(name))return {error:{code:'TEST_FAILURE'}};
   const rows=table(name);
   if(op==='insert'){
    const values=Array.isArray(input)?input:[input];
    if(values.some(v=>rows.some(r=>(v.id&&r.id===v.id)||(v.token_hash&&r.token_hash===v.token_hash)||(v.session_hash&&r.session_hash===v.session_hash))))return {error:{code:'23505'}};
    const added=values.map(v=>({...v}));rows.push(...added);return{data:added};
   }
   const selected=rows.filter(row=>filters.every(fn=>fn(row))&&(!orRequest||!row.request_id||row.request_id===orRequest)).slice(0,limit);
   if(op==='update')selected.forEach(row=>Object.assign(row,input));
   return{data:selected.map(row=>({...row}))};
  };
  const one=()=>{const result=run();return Promise.resolve(result.error?result:{data:result.data[0]||null});};
  const q={select(){return q;},insert(v){op='insert';input=v;return q;},update(v){op='update';input=v;return q;},eq(k,v){filters.push(r=>r[k]===v);return q;},gt(k,v){filters.push(r=>r[k]>v);return q;},or(v){orRequest=v.split('request_id.eq.')[1];return q;},limit(v){limit=v;return q;},maybeSingle:one,single:one,then(resolve,reject){return Promise.resolve(run()).then(resolve,reject);}};
  return q;
 }};
}
