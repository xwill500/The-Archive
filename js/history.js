import {uid,now,types,get,effective} from './model.js?v=031';
const contentKeys=['title','description','blocks','rows','url','tags','aliases','refs','properties'];
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function snapshot(x){
 const data={};for(const key of contentKeys)if(x[key]!==undefined)data[key]=structuredClone(x[key]);
 return {id:x.id,kind:x.kind,parent:x.parent,state:x.state,pinned:x.pinned,icon:x.icon,color:x.color,targetId:x.targetId,query:x.query?structuredClone(x.query):undefined,file:x.file?{name:x.file.name,size:x.file.size,type:x.file.type,revisionId:x.file.revisionId}:undefined,content:data};
}
export function baseline(s){return new Map(s.items.map(x=>[x.id,snapshot(x)]))}
function event(s,x,action,at,extra={}){s.activity.unshift({id:uid(),itemId:x.id,title:x.content.title,kind:x.kind,author:'You',action,at,...extra})}
function edit(s,before,after,at,force=false){
 const list=s.revisions[after.id]??(s.revisions[after.id]=[]);
 const last=list[0],same=last&&!force&&!last.restored&&Date.parse(at)-Date.parse(last.at)<60000&&s.activity[0]?.revisionId===last.id;
 if(same){last.after=after.content;last.at=at;s.activity[0].at=at;s.activity[0].title=after.content.title;if(eq(last.before,last.after)){list.shift();s.activity.shift()}return}
 const rev={id:uid(),itemId:after.id,author:'You',at,before:before.content,after:after.content,restored:force};
 list.unshift(rev);event(s,after,force?'Restored revision':'Edited',at,{revisionId:rev.id});
}
export function capture(s,previous,{at=now(),restoredId=null}={}){
 const next=baseline(s);
 for(const [id,a] of next){
  const b=previous.get(id);
  if(!b){event(s,a,a.kind==='shortcut'?'Created shortcut':'Created',at);continue}
  if(!eq(b.content,a.content)){
   if(types.includes(a.kind))edit(s,b,a,at,restoredId===id);
   else event(s,a,'Updated details',at);
  }
  if(b.parent!==a.parent)event(s,a,'Moved',at);
  if(b.state!==a.state)event(s,a,a.state==='active'?'Restored':a.state==='retired'?'Retired':'Moved to trash',at);
  if(b.pinned!==a.pinned)event(s,a,a.pinned?'Pinned':'Unpinned',at);
  if(b.icon!==a.icon||b.color!==a.color||!eq(b.query,a.query))event(s,a,'Updated details',at);
  if(!eq(b.file,a.file))event(s,a,'Changed attachment',at);
 }
 const removed=[...previous.keys()].filter(id=>!next.has(id));
 if(removed.length){const ids=new Set(removed);s.activity=s.activity.filter(a=>!ids.has(a.itemId));for(const id of ids)delete s.revisions[id];s.activity.unshift({id:uid(),itemId:null,title:removed.length+' item(s)',author:'You',action:'Permanently deleted',at})}
 return next;
}
export function restoreRevision(s,item,revision,side='before'){
 if(!types.includes(item.kind)||effective(s,item)!=='active'||revision.itemId!==item.id)throw Error('Only active entries can be restored');
 const content=revision[side];if(!content)throw Error('Revision unavailable');
 for(const key of contentKeys){if(content[key]!==undefined)item[key]=structuredClone(content[key]);else if(key==='url'||key==='rows')delete item[key]}
 item.modified=now();item.editor='You';
}
export function revisionDiff(rev){
 const changes=[];
 for(const key of ['title','description','url','tags','aliases','refs','properties','rows'])if(!eq(rev.before[key],rev.after[key]))changes.push({label:key,before:rev.before[key],after:rev.after[key]});
 const a=rev.before.blocks||[],b=rev.after.blocks||[],map=new Map(a.map(x=>[x.id,x]));
 for(const x of b){const old=map.get(x.id);if(!eq(old,x))changes.push({label:'Block '+(b.indexOf(x)+1),blockId:x.id,before:old,after:x});map.delete(x.id)}
 for(const x of map.values())changes.push({label:'Removed block',blockId:x.id,before:x});
 if(a.length===b.length&&a.some((x,i)=>x.id!==b[i]?.id)&&a.every(x=>b.some(y=>y.id===x.id)))changes.push({label:'Block order',before:a.map(x=>x.id),after:b.map(x=>x.id)});
 return changes;
}
export function activityFor(s,id=null){return s.activity.filter(e=>id?e.itemId===id:!e.itemId||get(s,e.itemId)).slice(0,500)}
