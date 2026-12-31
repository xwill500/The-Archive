import test from 'node:test';import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';
import {empty,add} from '../js/model.js';
import {validateArchive,mergeArchives,createHttpAdapter,syncOnce} from '../js/sync.js';
import {effectivePermission,canAI} from '../js/permissions.js';
import {startGateway} from '../server/gateway.mjs';
const fixture=()=>{const s=empty(),h=add(s,{kind:'hub',title:'Example hub'}),a=add(s,{kind:'document',title:'Example A',parent:h.id}),b=add(s,{kind:'document',title:'Example B',parent:h.id});return {s,h,a,b}};
test('merge independent field and block edits, keep contested values intact',()=>{
 const {s,a,b}=fixture(),l=structuredClone(s),r=structuredClone(s);l.items[1].title='Local';r.items[1].blocks[0].html='Remote';r.items[2].title='Remote B';
 let m=mergeArchives(s,l,r);assert.equal(m.conflicts.length,0);assert.equal(m.merged.items[1].title,'Local');assert.equal(m.merged.items[1].blocks[0].html,'Remote');assert.equal(m.merged.items[2].title,'Remote B');
 l.items[1].blocks[0].html='Local text';m=mergeArchives(s,l,r);assert.equal(m.conflicts.length,1);assert.equal(m.local.items[1].blocks[0].html,'Local text');assert.equal(m.remote.items[1].blocks[0].html,'Remote');
});
test('merge deletion against edit conflicts; invalid hierarchy never auto-merges',()=>{
 const {s}=fixture(),l=structuredClone(s),r=structuredClone(s);l.items.splice(1,1);r.items[1].title='Changed';assert.ok(mergeArchives(s,l,r).conflicts.length);
 const malformed=structuredClone(s);malformed.items[1].parent='missing';assert.throws(()=>validateArchive(malformed));const file=structuredClone(s);file.items[1].file={name:'sample'};assert.throws(()=>validateArchive(file));
});
test('AI permissions deny by default, restrict descendants, require explicit and approved changes',()=>{
 const {s,h,a}=fixture();assert.equal(effectivePermission(s,a.id),'private');h.aiAccess='read';a.aiAccess='full';assert.equal(effectivePermission(s,a.id),'read');assert.equal(canAI(s,a.id,'read'),true);assert.equal(canAI(s,a.id,'edit',{explicit:true}),false);h.aiAccess='full';assert.equal(canAI(s,a.id,'edit'),false);assert.equal(canAI(s,a.id,'edit',{explicit:true}),true);assert.equal(canAI(s,a.id,'trash',{explicit:true}),false);assert.equal(canAI(s,a.id,'trash',{explicit:true,approved:true}),true);assert.equal(canAI(s,a.id,'delete',{explicit:true,approved:true}),false);h.state='retired';assert.equal(canAI(s,a.id,'read'),false);assert.equal(canAI(s,a.id,'read',{includeRetired:true}),true);h.aiAccess='private';assert.equal(canAI(s,a.id,'read',{includeRetired:true}),false)
});
test('HTTP gateway authenticates, blocks wrong origins, persists and prevents stale writes; two devices sync',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'archive-gateway-test-')),token='synthetic-test-token-only-not-real-credentials',file=join(dir,'data.json'),origin='https://archive.test';
 let server;try{
  server=await startGateway({token,origin,file,port:0});let endpoint='http://127.0.0.1:'+server.address().port;
  const adapter=createHttpAdapter(endpoint,token,{allowLoopback:true});
  const bad=createHttpAdapter(endpoint,'incorrect',{allowLoopback:true});await assert.rejects(bad.pull(),/401/);assert.throws(()=>createHttpAdapter(endpoint,token),/HTTPS/);
  const denied=await fetch(endpoint+'/v1/archive',{headers:{Origin:'https://wrong.test',Authorization:'Bearer '+token}});assert.equal(denied.status,403);
  const {s}=fixture();const first=await syncOnce(adapter,s);assert.equal(first.status,'synced');assert.equal(first.checkpoint.revision,1);
  const deviceB=await syncOnce(adapter,structuredClone(s));assert.equal(deviceB.status,'synced');
  const other=fixture().s;assert.equal((await syncOnce(adapter,other)).status,'needs-pairing');
  let a=structuredClone(s),b=structuredClone(s);a.items[1].title='A local edit';b.items[2].title='B offline edit';
  const sa=await syncOnce(adapter,a,first.checkpoint);assert.equal(sa.status,'synced');
  const sb=await syncOnce(adapter,b,deviceB.checkpoint);assert.equal(sb.status,'synced');assert.equal(sb.archive.items[1].title,'A local edit');assert.equal(sb.archive.items[2].title,'B offline edit');
  assert.deepEqual(await adapter.push(1,s),{conflict:true});
  const c=structuredClone(sb.archive),d=structuredClone(sb.archive);c.items[1].title='C';d.items[1].title='D';await syncOnce(adapter,c,sb.checkpoint);const conflict=await syncOnce(adapter,d,sb.checkpoint);assert.equal(conflict.status,'conflict');assert.equal(conflict.local.items[1].title,'D');assert.equal(conflict.remote.items[1].title,'C');
  await new Promise(ok=>server.close(ok));server=await startGateway({token,origin,file,port:0});endpoint='http://127.0.0.1:'+server.address().port;const resumed=await createHttpAdapter(endpoint,token,{allowLoopback:true}).pull();assert.equal(resumed.archive.items[1].title,'C');
 }finally{if(server)await new Promise(ok=>server.close(ok));await rm(dir,{recursive:true,force:true})}
});
