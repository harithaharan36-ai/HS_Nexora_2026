// Explicit test-only adapters. Runtime code never falls back to in-memory data.
import {randomBytes} from 'node:crypto';
import {digest} from '../server/persistence.js';
export function memoryPersistence(){
 const rows=new Map(),tokens=new Map();let failed=false;
 return {
  rows,setFail:v=>failed=v,
  inquiryRepository:{configured:true,async insert(row){if(failed)throw new Error('TEST_STORAGE_FAILURE');if(rows.has(row.id)||[...rows.values()].some(r=>r.session_hash===row.session_hash))throw Object.assign(new Error('duplicate'),{code:'23505'});rows.set(row.id,{...row});return{id:row.id};},async notify(id,status){rows.get(id).notification_status=status;},async health(){if(failed)throw new Error('TEST_STORAGE_FAILURE');return true;}},
  formSessions:{async issue(scope,ip){const token=randomBytes(24).toString('hex');tokens.set(digest(token),{scope,ip,created:Date.now(),requestId:null});return token;},async get(scope,token,ip){const v=tokens.get(digest(token));return v&&v.scope===scope&&v.ip===ip&&Date.now()-v.created<7200000?{...v}:null;},async bind(scope,token,id){const v=tokens.get(digest(token));if(!v||v.scope!==scope||(v.requestId&&v.requestId!==id))return false;v.requestId=id;return true;}},
 };
}
