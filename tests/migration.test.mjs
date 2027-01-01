import test from 'node:test';import assert from 'node:assert/strict';
import {empty,add} from '../js/model.js';
import {baseline,capture} from '../js/history.js';
import {createTransfer,openTransfer,mergeMigration} from '../js/migration.js';
test('protected transfer round trip, authentication, preserved hierarchy, history, private permissions and conflict rejection',async()=>{
 const source=empty(),hub=add(source,{kind:'hub',title:'Source hub'}),doc=add(source,{kind:'document',title:'Source document',parent:hub.id});hub.aiAccess='full';doc.aiAccess='inherit';const b=baseline(source);doc.blocks[0].html='Disposable test content';capture(source,b);const shortcut=add(source,{kind:'shortcut',parent:hub.id,targetId:doc.id});
 const snapshot=structuredClone(source);const t=await createTransfer(source);assert.equal(t.key.length,64);assert(!t.file.includes('Disposable test content'));assert(!t.file.includes(t.key));
 const opened=await openTransfer(t.file,t.key);assert.deepEqual(opened.archive,source);await assert.rejects(openTransfer(t.file,'0'.repeat(64)),/incorrect/);
 const tampered=JSON.parse(t.file);tampered.ciphertext=(tampered.ciphertext[0]==='A'?'B':'A')+tampered.ciphertext.slice(1);await assert.rejects(openTransfer(JSON.stringify(tampered),t.key),/changed/);
 const dest=empty();const old=add(dest,{kind:'document',title:'Existing'});const result=mergeMigration(dest,opened.archive);assert.equal(result.added,3);assert.equal(result.archive.items.length,4);assert.equal(result.archive.items.find(x=>x.id===old.id).title,'Existing');assert.equal(result.archive.items.find(x=>x.id===shortcut.id).targetId,doc.id);assert(result.archive.items.filter(x=>x.id!==old.id).every(x=>x.aiAccess==='private'));assert.deepEqual(result.archive.revisions,source.revisions);assert.deepEqual(source,snapshot);assert.equal(dest.items.length,1);
 const changed=structuredClone(source);changed.items[1].title='Conflict';assert.throws(()=>mergeMigration(result.archive,changed),/Matching IDs/);
 doc.file={name:'sample.txt'};await assert.rejects(createTransfer(source),/attached files/);
});
