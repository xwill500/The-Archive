export const VERSION='0.3.0', SCHEMA=2, INBOX='inbox';
export const types=['document','checklist','table','bookmark','file'];
export const uid=()=>globalThis.crypto.randomUUID();
export const now=()=>new Date().toISOString();
export const templates=[['Personal','user','#B4A18A'],['Work','briefcase','#83B2CE'],['Household','home','#C5A36C'],['Development','layers','#A79BC8'],['Ideas','bulb','#D3BE75'],['Reference','book','#8EAE9A']];
export function empty(){return {schema:SCHEMA,items:[],activity:[],revisions:{},settings:{onboarded:false,motion:true,defaultView:'grid'}}}
export function get(s,id){return s.items.find(x=>x.id===id)}
export function chain(s,id){const out=[],seen=new Set();while(id&&id!==INBOX){if(seen.has(id))throw Error('Circular hierarchy');seen.add(id);const x=get(s,id);if(!x)break;out.unshift(x);id=x.parent}return out}
export function effective(s,x){const a=chain(s,x.id);return a.some(n=>n.state==='trash')?'trash':a.some(n=>n.state==='retired')?'retired':'active'}
export function children(s,id){return s.items.filter(x=>x.parent===id&&effective(s,x)==='active')}
export function descendants(s,id){return s.items.filter(x=>x.id!==id&&chain(s,x.id).some(p=>p.id===id))}
export function count(s,id){return descendants(s,id).filter(x=>types.includes(x.kind)&&effective(s,x)==='active').length}
export function add(s,{kind,parent=INBOX,title,description='',icon,color='#C3A36A',targetId,query}){
 if(!['hub','folder','dynamic','shortcut',...types].includes(kind))throw Error('Unknown type');
 if(kind==='hub')parent=null;
 else if(parent===INBOX){if(!types.includes(kind))throw Error('Inbox only accepts entries')}
 else{const p=get(s,parent);if(!p||!['hub','folder'].includes(p.kind)||effective(s,p)!=='active')throw Error('Choose an active folder or hub')}
 const x={id:uid(),kind,parent,title:String(title||'').trim()||'Untitled',description,icon:icon||({hub:'folder',folder:'folder',dynamic:'folder',shortcut:'link',document:'file',checklist:'checklist',table:'table',bookmark:'bookmark',file:'paperclip'}[kind]),color,created:now(),modified:now(),accessed:null,author:'You',editor:'You',state:'active',pinned:false,view:'grid',sort:'manual',reverse:false,tags:[],aliases:[],properties:[],refs:[],blocks:[]};
 if(kind==='shortcut'){const t=get(s,targetId);if(!t||t.kind==='shortcut'||effective(s,t)!=='active')throw Error('Choose an active original item');x.targetId=t.id;x.icon=t.icon;x.color=t.color;x.title=title?.trim()||t.title;x.customName=!!title?.trim()}
 if(kind==='dynamic')x.query=query||{text:'',tag:'',kind:''};
 if(kind==='document')x.blocks=[{id:uid(),type:'paragraph',html:''}];
 if(kind==='checklist')x.blocks=[{id:uid(),type:'check',text:'',checked:false}];
 if(kind==='table')x.rows=[['Column 1','Column 2'],['','']];
 if(kind==='bookmark')x.url='';
 s.items.push(x);return x
}
export function move(s,x,parent){if(x.kind==='hub')throw Error('Hubs stay at the top level');if(parent===INBOX){if(!types.includes(x.kind))throw Error('Inbox only accepts entries')}else{const p=get(s,parent);if(!p||!['hub','folder'].includes(p.kind)||effective(s,p)!=='active'||chain(s,parent).some(a=>a.id===x.id))throw Error('Invalid destination')}x.parent=parent;x.modified=now()}
export function stateChange(s,x,state){if(!['active','retired','trash'].includes(state))throw Error('Invalid state');if(state==='active'&&x.parent&&x.parent!==INBOX){const p=get(s,x.parent);if(!p||effective(s,p)!=='active')throw Error('Restore the parent first')}x.state=state;x.stateChanged=now();x.modified=now()}
export function remove(s,x){if(effective(s,x)!=='trash'||x.state!=='trash')throw Error('Only explicitly trashed items can be permanently deleted');const ids=new Set([x.id,...descendants(s,x.id).map(y=>y.id)]);s.items=s.items.filter(y=>!ids.has(y.id))}
export function copy(s,x,structure=false){if(!types.includes(x.kind))throw Error('Only entries can be copied');const y=structuredClone(x);Object.assign(y,{id:uid(),title:x.title+(structure?' — structure':' — copy'),created:now(),modified:now(),accessed:null,pinned:false,state:'active'});y.blocks=y.blocks.map(b=>structure&&b.type==='reference'?{id:uid(),type:'paragraph',html:''}:({...b,id:uid(),...(structure?{html:'',text:'',checked:false}: {})}));if(structure){y.description='';y.url='';y.file=undefined;y.rows=y.rows?.map((r,i)=>i===0?r:r.map(()=>''));y.properties=y.properties.map(p=>({...p,value:null}));y.tags=[];y.aliases=[];y.refs=[]}s.items.push(y);return y}
export function sortItems(items,mode='manual',reverse=false){const list=[...items];if(mode!=='manual')list.sort((a,b)=>String(a[mode]??'').localeCompare(String(b[mode]??''),undefined,{numeric:true,sensitivity:'base'}));return reverse?list.reverse():list}
export function search(s,q,state='active'){q=q.trim().toLowerCase();return s.items.filter(x=>effective(s,x)===state&&[displayTitle(s,x),x.kind==='shortcut'?'':x.title,x.description,x.url,x.kind,...x.tags,...x.aliases,...x.blocks.map(b=>b.text||String(b.html||'').replace(/<[^>]*>/g,' ')),...(x.rows||[]).flat()].join(' ').toLowerCase().includes(q))}
export function migrate(data){if(!data)return empty();if(!Array.isArray(data.items)||![1,SCHEMA].includes(data.schema))throw Error('Unsupported data version; data has not been overwritten.');if(data.schema===1){data={...data,schema:SCHEMA,activity:[],revisions:{}}}return data}
export function target(s,x){const t=x.kind==='shortcut'?get(s,x.targetId):x;return t&&effective(s,t)==='active'?t:null}
export function displayTitle(s,x){return x.kind==='shortcut'&&!x.customName?(target(s,x)?.title||'Unavailable shortcut'):x.title}
export function dynamicResults(s,x){const q=x.query||{};return search(s,q.text||'').filter(y=>types.includes(y.kind)&&(!q.kind||y.kind===q.kind)&&(!q.tag||y.tags.some(t=>t.toLowerCase()===q.tag.toLowerCase())))}
export function linkedFrom(s,id){return s.items.filter(x=>effective(s,x)==='active'&&x.blocks.some(b=>b.type==='reference'&&b.targetId===id))}
export function graphEdges(s){return s.items.flatMap(x=>x.kind==='shortcut'?[{from:x.id,to:x.targetId}]:x.blocks.filter(b=>b.type==='reference').map(b=>({from:x.id,to:b.targetId}))).filter(e=>get(s,e.to))}

