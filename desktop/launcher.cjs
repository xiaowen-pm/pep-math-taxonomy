/* Loopback-only desktop host. SEA embeds the full UI; no runtime downloads. */
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto'),cp=require('node:child_process'),sea=require('node:sea');
const PackFormat=require('../docs/review-program/demo/pack-format.js');
const args=process.argv.slice(2),opt=name=>args.find(a=>a.startsWith(name+'='))?.slice(name.length+1);
const dataDir=path.resolve(opt('--data-dir')||path.join(process.env.LOCALAPPDATA||os.homedir(),'ShuJingOffline'));
fs.mkdirSync(dataDir,{recursive:true});
const runtimeFile=path.join(dataDir,'runtime.json'),token=crypto.randomBytes(32).toString('hex');
const libraryDir=path.join(dataDir,'packs'),activeFile=path.join(dataDir,'active-pack.txt');fs.mkdirSync(libraryDir,{recursive:true});
const packs={};let activePackKey=null;
const packFilename=p=>`${p.id}__${p.version}.sjpack`;
for(const dir of [libraryDir,sea.isSea()?path.join(path.dirname(process.execPath),'content-packs'):path.join(__dirname,'../content-packs')]){
 if(!fs.existsSync(dir))continue;
 for(const file of fs.readdirSync(dir).filter(n=>n.endsWith('.sjpack'))){try{const full=path.join(dir,file);if(fs.statSync(full).size>2*1024*1024)continue;const p=PackFormat.validate(JSON.parse(fs.readFileSync(full,'utf8'))),key=PackFormat.key(p);if(!packs[key]){packs[key]=p;if(dir!==libraryDir)fs.writeFileSync(path.join(libraryDir,packFilename(p)),JSON.stringify(p,null,2));}}catch(e){log('Pack rejected: '+file+' '+e.message)}}
}
try{activePackKey=fs.readFileSync(activeFile,'utf8')}catch{}
if(!packs[activePackKey])activePackKey=Object.keys(packs)[0]||null;
function statePath(key){const p=packs[key];if(!p)throw Error('Unknown content pack');return path.join(dataDir,`${p.id}__${p.version}.progress.json`)}
function readProgress(key){let raw=null,readError=false;if(key)try{raw=fs.readFileSync(statePath(key),'utf8')}catch(e){if(e.code!=='ENOENT')readError=true}return {raw,readError}}
const assetNames=['index.html','style.css','journey.css','pack-format.js','pack-loader.js','app.js'];
const assets=Object.fromEntries(assetNames.map(name=>[name,sea.isSea()?sea.getAsset(name,'utf8'):fs.readFileSync(path.join(__dirname,'../docs/review-program/demo',name),'utf8')]));
let origin='',lastPing=Date.now(),stopping=false;
function log(message){try{fs.appendFileSync(path.join(dataDir,'runtime.log'),new Date().toISOString()+' '+message+'\n')}catch{}}
function launch(url){
 if(args.includes('--no-open'))return;
 const candidates=[path.join(process.env['ProgramFiles(x86)']||'C:/Program Files (x86)','Microsoft/Edge/Application/msedge.exe'),path.join(process.env.ProgramFiles||'C:/Program Files','Google/Chrome/Application/chrome.exe')];
 const exe=candidates.find(p=>fs.existsSync(p));
 const child=exe?cp.spawn(exe,[`--app=${url}`,`--user-data-dir=${path.join(dataDir,'browser-profile')}`,'--no-first-run','--disable-extensions'],{detached:true,stdio:'ignore',windowsHide:true}):cp.spawn('rundll32.exe',['url.dll,FileProtocolHandler',url],{detached:true,stdio:'ignore',windowsHide:true});
 child.on('error',e=>log('Browser launch failed: '+e.message));child.unref();
}
function finish(){if(stopping)return;stopping=true;try{const r=JSON.parse(fs.readFileSync(runtimeFile,'utf8'));if(r.pid===process.pid)fs.unlinkSync(runtimeFile)}catch{};server.close(()=>process.exit(0));setTimeout(()=>process.exit(0),1000).unref()}
function send(res,status,body,type='application/json; charset=utf-8'){res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"});res.end(body)}
const server=http.createServer((req,res)=>{
 if(req.headers.host!==origin.replace('http://',''))return send(res,403,'{}');
 const pathname=new URL(req.url,origin).pathname;
 if(pathname==='/health'&&req.method==='GET')return send(res,200,JSON.stringify({app:'ShuJingOffline',version:2,pid:process.pid}));
 if(pathname==='/bootstrap.js'&&req.method==='GET')return send(res,200,'window.DESKTOP_BOOTSTRAP='+JSON.stringify({...readProgress(activePackKey),token,packs,activePackKey}).replace(/</g,'\\u003c')+';','text/javascript; charset=utf-8');
 if(pathname.startsWith('/api/')){
  if(req.method!=='POST'||req.headers['x-app-token']!==token||req.headers.origin!==origin)return send(res,403,'{}');
  if(pathname==='/api/ping'){lastPing=Date.now();return send(res,200,'{}')}
  if(pathname==='/api/quit'){send(res,200,'{}');setTimeout(finish,100);return;}
  if(!['/api/state','/api/packs/import','/api/packs/activate'].includes(pathname))return send(res,404,'{}');
  const chunks=[];let size=0;req.on('data',chunk=>{size+=chunk.length;if(size>2*1024*1024){req.destroy();return;}chunks.push(chunk)});
  req.on('end',()=>{try{
   const payload=JSON.parse(Buffer.concat(chunks).toString('utf8'));
   if(pathname==='/api/packs/import'){
    const p=PackFormat.validate(payload.pack),key=PackFormat.key(p);
    if(packs[key]&&JSON.stringify(packs[key])!==JSON.stringify(p))return send(res,409,JSON.stringify({error:'相同 ID 和版本的内容不一致，请提高版本号。'}));
    if(!packs[key]){const file=path.join(libraryDir,packFilename(p));fs.writeFileSync(file+'.tmp',JSON.stringify(p,null,2));fs.renameSync(file+'.tmp',file);packs[key]=p;}
    return send(res,200,JSON.stringify({packs,key}));
   }
   if(pathname==='/api/packs/activate'){if(!packs[payload.key])return send(res,400,JSON.stringify({error:'未找到已导入的课题包'}));fs.writeFileSync(activeFile,payload.key);activePackKey=payload.key;return send(res,200,'{}');}
   const s=payload.state,stateFile=statePath(payload.packKey),{raw}=readProgress(payload.packKey);
   if(!s||s.version!==2||!s.records||!Array.isArray(s.awards)||!s.weakness)throw Error('Invalid state');
   // Corrupt original is preserved until the user explicitly chooses a new record.
   if(payload.replaceCorrupt&&raw!==null){let valid=true;try{const old=JSON.parse(raw);valid=old.version===2&&!!old.records}catch{valid=false}if(!valid)fs.writeFileSync(path.join(dataDir,`unreadable-${Date.now()}.json`),raw);}
   const serialized=JSON.stringify(s,null,2),temp=stateFile+'.tmp';
   const fd=fs.openSync(temp,'w');try{fs.writeFileSync(fd,serialized,'utf8');fs.fsyncSync(fd)}finally{fs.closeSync(fd)}
   fs.renameSync(temp,stateFile);lastPing=Date.now();send(res,200,'{"saved":true}');
  }catch(e){log('Save failed: '+e.message);send(res,500,JSON.stringify({error:'Could not save progress'}));}});return;
 }
 const name=pathname==='/'?'index.html':pathname.slice(1);
 if(req.method!=='GET'||!Object.hasOwn(assets,name))return send(res,404,'{}');
 let content=assets[name];if(name==='index.html')content=content.replace('<script src="pack-format.js">','<script src="bootstrap.js"></script><script src="pack-format.js">');
 send(res,200,content,name.endsWith('.css')?'text/css; charset=utf-8':name.endsWith('.js')?'text/javascript; charset=utf-8':'text/html; charset=utf-8');
});
server.on('error',e=>{log('Server error: '+e.message);process.exitCode=1});
// Reuse a running host only if its loopback endpoint identifies this application.
async function main(){
 try{const running=JSON.parse(fs.readFileSync(runtimeFile,'utf8'));if(/^http:\/\/127\.0\.0\.1:\d+$/.test(running.origin)){const result=await fetch(running.origin+'/health',{signal:AbortSignal.timeout(1200)});const health=await result.json();if(health.app==='ShuJingOffline'&&health.pid===running.pid){launch(running.origin);return;}}}catch{}
 server.listen(0,'127.0.0.1',()=>{origin=`http://127.0.0.1:${server.address().port}`;fs.writeFileSync(runtimeFile,JSON.stringify({origin,pid:process.pid}));log('Started '+origin);launch(origin);if(args.includes('--no-open'))console.log(origin)});
 // Closing the app window releases the host after a short grace period.
 setInterval(()=>{if(Date.now()-lastPing>120000)finish()},15000).unref();
}
main().catch(e=>{log(e.stack);process.exitCode=1});
process.on('SIGTERM',finish);process.on('SIGINT',finish);
