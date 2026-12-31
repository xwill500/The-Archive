// Private owner-sync preview. Run behind a trusted HTTPS reverse proxy; binds to loopback only.
import {createServer} from 'node:http';
import {timingSafeEqual,createHash,randomUUID} from 'node:crypto';
import {readFile,mkdir,writeFile,rename} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {pathToFileURL} from 'node:url';
import {validateArchive,PROTOCOL} from '../js/sync.js';
const digest=s=>createHash('sha256').update(s).digest();
export async function startGateway({token,origin,file,port=8787,maxBytes=8*1024*1024}){
 if(typeof token!=='string'||token.length<32||!origin||!file)throw Error('Owner token (32+ characters), allowed origin and data path required');
 const expected=digest('Bearer '+token),path=resolve(file);
 await mkdir(dirname(path),{recursive:true,mode:0o700});
 let state={protocol:PROTOCOL,revision:0,archive:null};
 try{state=JSON.parse(await readFile(path,'utf8'));if(state.protocol!==PROTOCOL||!Number.isSafeInteger(state.revision)||state.revision<0)throw Error('Invalid stored revision');validateArchive(state.archive)}catch(e){if(e.code!=='ENOENT')throw e}
 let queue=Promise.resolve();
 const server=createServer(async(req,res)=>{
  const incomingOrigin=req.headers.origin;
  res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Vary','Origin');
  const send=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(data))};
  if(req.url!=='/v1/archive')return send(404,{error:'Not found'});
  if(incomingOrigin&&incomingOrigin!==origin)return send(403,{error:'Origin denied'});
  if(incomingOrigin===origin){res.setHeader('Access-Control-Allow-Origin',origin);res.setHeader('Access-Control-Allow-Methods','GET, PUT, OPTIONS');res.setHeader('Access-Control-Allow-Headers','Authorization, Content-Type')}
  if(req.method==='OPTIONS')return res.writeHead(204).end();
  if(!timingSafeEqual(expected,digest(req.headers.authorization||'')))return send(401,{error:'Unauthorized'});
  if(req.method==='GET')return send(200,state);
  if(req.method!=='PUT')return send(405,{error:'Method denied'});
  if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))return send(415,{error:'JSON required'});
  try{
   let size=0,parts=[];
   for await(const chunk of req){size+=chunk.length;if(size>maxBytes){send(413,{error:'Payload too large'});return}parts.push(chunk)}
   let input;try{input=JSON.parse(Buffer.concat(parts).toString('utf8'));if(input.protocol!==PROTOCOL||!Number.isSafeInteger(input.revision)||input.revision<0)throw Error();validateArchive(input.archive)}catch{return send(400,{error:'Invalid or unsupported archive'})}
   const work=queue.catch(()=>{}).then(async()=>{
    if(input.revision!==state.revision)return send(409,{error:'Revision conflict'});
    const next={protocol:PROTOCOL,revision:state.revision+1,archive:input.archive};
    const temp=path+'.'+randomUUID()+'.tmp';await writeFile(temp,JSON.stringify(next),{mode:0o600,flag:'wx'});await rename(temp,path);state=next;send(200,state)
   });queue=work;await work;
  }catch{if(!res.headersSent)send(500,{error:'Storage or request failed'});else res.end()}
 });
 server.requestTimeout=30000;server.headersTimeout=10000;
 await new Promise((ok,no)=>{server.once('error',no);server.listen(port,'127.0.0.1',ok)});return server
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const server=await startGateway({token:process.env.ARCHIVE_OWNER_TOKEN,origin:process.env.ARCHIVE_ORIGIN,file:process.env.ARCHIVE_DATA_FILE,port:Number(process.env.PORT||8787)});
 console.log('Owner-sync gateway listening on loopback port '+server.address().port)
}
