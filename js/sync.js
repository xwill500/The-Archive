// Owner-sync protocol, independent of any storage provider. No credentials or endpoint bundled.
const clone=x=>structuredClone(x);
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const idMap=xs=>new Map(xs.map(x=>[x.id,x]));
const missing=Symbol('missing');
const same=(a,b)=>a===missing||b===missing?a===b:equal(a,b);
const val=(m,k)=>m.has(k)?m.get(k):missing;
const copy=x=>x===missing?missing:clone(x);
export const PROTOCOL=1;
export function validateArchive(s){
 if(!s||s.schema!==2||!Array.isArray(s.items)||!Array.isArray(s.activity)||!s.revisions||typeof s.revisions!=='object'||Array.isArray(s.revisions)||!s.settings||typeof s.settings!=='object')throw Error('Unsupported archive shape');
 const ids=new Set(),map=idMap(s.items),validId=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(id)&&!['__proto__','constructor','prototype','inbox'].includes(id);
 const kinds=['hub','folder','dynamic','shortcut','document','checklist','table','bookmark','file'];
 for(const x of s.items){
  if(!x||!validId(x.id)||ids.has(x.id)||!kinds.includes(x.kind)||typeof x.title!=='string'||!['active','retired','trash'].includes(x.state)||!Array.isArray(x.blocks)||!Array.isArray(x.tags)||!Array.isArray(x.aliases)||!Array.isArray(x.properties)||!Array.isArray(x.refs))throw Error('Invalid item or duplicate identity');
  ids.add(x.id);
  if(x.file)throw Error('Attachment synchronization is not supported by this gateway preview');
  const blockIds=new Set();
  for(const b of x.blocks){if(!b||!validId(b.id)||blockIds.has(b.id)||!['paragraph','heading','check','quote','code','divider','reference'].includes(b.type))throw Error('Invalid content block');blockIds.add(b.id)}
  if(x.kind==='hub'){if(x.parent!==null)throw Error('Invalid hub location')}
  else if(x.parent==='inbox'){if(['hub','folder','dynamic','shortcut'].includes(x.kind))throw Error('Invalid Inbox item')}
  else if(!['hub','folder'].includes(map.get(x.parent)?.kind))throw Error('Missing or invalid parent');
  const seen=new Set([x.id]);let p=x.parent;
  while(p&&p!=='inbox'){if(seen.has(p))throw Error('Circular hierarchy');seen.add(p);p=map.get(p)?.parent}
 }
 return s;
}
function conflictAt(conflicts,path,b,l,r){
 const wrap=v=>v===missing?{missing:true}:{value:clone(v)};
 conflicts.push({path,base:wrap(b),local:wrap(l),remote:wrap(r)});
}
function mergeValue(b,l,r,path,conflicts){
 if(same(l,r))return copy(l);
 if(same(l,b))return copy(r);
 if(same(r,b))return copy(l);
 // If independent properties changed, merge recursively; arrays are atomic except item/block identities.
 if(b!==missing&&l!==missing&&r!==missing&&[b,l,r].every(v=>v&&typeof v==='object'&&!Array.isArray(v))){
  const out={};
  for(const k of new Set([...Object.keys(b),...Object.keys(l),...Object.keys(r)])){
   if(['__proto__','prototype','constructor'].includes(k))throw Error('Invalid property key');
   const a=Object.hasOwn(b,k)?b[k]:missing,c=Object.hasOwn(l,k)?l[k]:missing,d=Object.hasOwn(r,k)?r[k]:missing;
   let v;
   if(k==='blocks'&&[a,c,d].every(Array.isArray))v=mergeList(a,c,d,[...path,k],conflicts);
   else if(['modified','accessed'].includes(k)&&[c,d].every(v=>v===null||typeof v==='string'))v=[c,d].filter(Boolean).sort().at(-1)||null;
   else v=mergeValue(a,c,d,[...path,k],conflicts);
   if(v!==missing)out[k]=v;
  }
  return out;
 }
 conflictAt(conflicts,path,b,l,r);return copy(l);
}
function mergeList(b,l,r,path,conflicts){
 const bm=idMap(b),lm=idMap(l),rm=idMap(r),out=new Map();
 for(const id of new Set([...bm.keys(),...lm.keys(),...rm.keys()])){
  const v=mergeValue(val(bm,id),val(lm,id),val(rm,id),[...path,id],conflicts);if(v!==missing)out.set(id,v)
 }
 const ids=x=>x.map(v=>v.id).filter(id=>bm.has(id)&&out.has(id)),bo=ids(b),lo=ids(l),ro=ids(r);
 let order;
 if(equal(lo,ro)||equal(ro,bo))order=l.map(v=>v.id);
 else if(equal(lo,bo))order=r.map(v=>v.id);
 else {conflictAt(conflicts,[...path,'$order'],bo,lo,ro);order=l.map(v=>v.id)}
 return [...new Set([...order,...r.map(v=>v.id),...out.keys()])].filter(id=>out.has(id)).map(id=>out.get(id))
}
function mergeLog(b,l,r,path,conflicts){
 // revision/activity IDs are immutable identities; changed grouped revisions can conflict.
 return mergeList(b,l,r,path,conflicts).sort((a,b)=>(b.at||'').localeCompare(a.at||''));
}
export function mergeArchives(base,local,remote){
 [base,local,remote].forEach(validateArchive);const conflicts=[];
 const merged={...clone(local),items:mergeList(base.items,local.items,remote.items,['items'],conflicts),activity:mergeLog(base.activity,local.activity,remote.activity,['activity'],conflicts),revisions:{}};
 for(const id of new Set([...Object.keys(base.revisions),...Object.keys(local.revisions),...Object.keys(remote.revisions)])){
  if(['__proto__','prototype','constructor'].includes(id))throw Error('Invalid revision key');
  if(merged.items.some(x=>x.id===id))merged.revisions[id]=mergeLog(base.revisions[id]||[],local.revisions[id]||[],remote.revisions[id]||[],['revisions',id],conflicts)
 }
 // Device UI settings are not overwritten by remote changes.
 try{validateArchive(merged)}catch(e){conflicts.push({path:['$integrity'],reason:e.message})}
 return {merged,conflicts,local:clone(local),remote:clone(remote)};
}
export function createHttpAdapter(endpoint,token,{fetcher=fetch,allowLoopback=false}={}){
 const u=new URL(endpoint);if(u.username||u.password||u.search||u.hash||!(u.protocol==='https:'||(allowLoopback&&u.protocol==='http:'&&['127.0.0.1','localhost'].includes(u.hostname))))throw Error('A secure HTTPS gateway is required');
 if(!token||typeof token!=='string')throw Error('Owner credential required');
 const url=u.href.replace(/\/$/,'')+'/v1/archive';
 async function call(method,body){
  const response=await fetcher(url,{method,headers:{Authorization:'Bearer '+token,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{}),cache:'no-store',credentials:'omit',redirect:'error'});
  if(response.status===409)return {conflict:true};
  if(!response.ok)throw Error('Gateway request failed ('+response.status+')');
  const data=await response.json();if(data.protocol!==PROTOCOL||!Number.isSafeInteger(data.revision)||data.revision<0)throw Error('Invalid gateway response');
  if(data.archive!==null)validateArchive(data.archive);return data
 }
 return {pull:()=>call('GET'),push:(revision,archive)=>call('PUT',{protocol:PROTOCOL,revision,archive:validateArchive(archive)})}
}
// checkpoint is persisted separately from local archive by the host; never store the credential.
// Local archive remains canonical until host applies a successful result atomically.
export async function syncOnce(adapter,local,checkpoint=null){
 validateArchive(local);
 const incoming=await adapter.pull();
 let merged=local;
 if(incoming.archive!==null){
  if(!checkpoint){if(!equal(local,incoming.archive))return {status:'needs-pairing',local:clone(local),remote:clone(incoming.archive),revision:incoming.revision};}
  else {
   if(incoming.revision<checkpoint.revision)throw Error('Remote revision moved backwards');
   const result=mergeArchives(checkpoint.archive,local,incoming.archive);
   if(result.conflicts.length)return {status:'conflict',...result,revision:incoming.revision};
   merged=result.merged;
  }
 }else if(checkpoint)throw Error('Previously paired remote is empty; refusing to overwrite');
 if(incoming.archive!==null&&equal(merged,incoming.archive))return {status:'synced',archive:clone(merged),checkpoint:{revision:incoming.revision,archive:clone(merged)}};
 const result=await adapter.push(incoming.revision,merged);
 if(result.conflict)return {status:'retry',local:clone(local)};
 return {status:'synced',archive:clone(merged),checkpoint:{revision:result.revision,archive:clone(merged)}}
}
