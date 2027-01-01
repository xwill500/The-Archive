import test from 'node:test';import assert from 'node:assert/strict';import {CONNECTED,launchTarget} from '../js/launch.js';
test('launch uses connected Archive online, original on explicit fallback or offline, never forwards local query or fragment',()=>{
 const base='https://xwill500.github.io/The-Archive/';
 assert.equal(launchTarget(base,true),CONNECTED);
 assert.equal(launchTarget(base+'?local=1#inbox',true),null);
 assert.equal(launchTarget(base,false),null);
 assert.equal(launchTarget(base+'?anything=private#existing-entry',true),CONNECTED);
});
