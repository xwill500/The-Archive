// Policy foundation for future mediated AI access; owner-only gateway never exposes AI endpoints.
const levels={private:0,read:1,write:2,full:3};
export const permissionModes=Object.freeze(['private','read','write','full','inherit']);
export function effectivePermission(archive,id){
 const byId=new Map(archive.items.map(x=>[x.id,x]));let item=byId.get(id),level=3,defined=false;const seen=new Set();
 if(!item||item.kind==='shortcut')return 'private';
 while(item){
  if(seen.has(item.id)||item.state==='trash')return 'private';
  seen.add(item.id);
  const mode=item.aiAccess??(item.parent===null||item.parent==='inbox'?'private':'inherit');
  if(mode!=='inherit'){if(!Object.hasOwn(levels,mode))return 'private';level=Math.min(level,levels[mode]);defined=true}
  if(item.parent===null||item.parent==='inbox')break;
  item=byId.get(item.parent);if(!item)return 'private';
 }
 return defined?Object.keys(levels).find(k=>levels[k]===level):'private'
}
export function canAI(archive,id,operation,{explicit=false,approved=false,includeRetired=false}={}){
 const rank=levels[effectivePermission(archive,id)],byId=new Map(archive.items.map(x=>[x.id,x]));let x=byId.get(id);const seen=new Set();
 while(x){if(seen.has(x.id)||x.state==='trash'||(x.state==='retired'&&!includeRetired))return false;seen.add(x.id);x=byId.get(x.parent)}
 if(operation==='read'||operation==='search')return rank>=1;
 if(!explicit)return false;
 if(operation==='edit'||operation==='create-entry')return rank>=2;
 if(operation==='move'||operation==='create-folder')return rank>=3;
 if(operation==='retire'||operation==='trash'||operation==='bulk')return rank>=3&&approved;
 return false; // no delete, credential or permission mutation
}
