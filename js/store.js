import {migrate} from './model.js?v=020';
let db, queue=Promise.resolve();
export async function openStore(){db=await new Promise((resolve,reject)=>{const r=indexedDB.open('the-archive',1);r.onupgradeneeded=()=>r.result.createObjectStore('archive');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});return new Promise((resolve,reject)=>{const t=db.transaction('archive','readonly'),r=t.objectStore('archive').get('state');r.onsuccess=()=>{try{resolve(migrate(r.result))}catch(e){reject(e)}};r.onerror=()=>reject(r.error)})}
export function saveStore(state){const snapshot=structuredClone(state);const job=queue.catch(()=>{}).then(()=>new Promise((resolve,reject)=>{const t=db.transaction('archive','readwrite');t.objectStore('archive').put(snapshot,'state');t.oncomplete=resolve;t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error||Error('Save aborted'))}));queue=job;return job}
export function persist(){return navigator.storage?.persist?.()||Promise.resolve(false)}
