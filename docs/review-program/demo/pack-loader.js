/* Import data-only packs from disk. The platform ships without a built-in curriculum. */
(function(){
 const $=id=>document.getElementById(id),desktop=window.DESKTOP_BOOTSTRAP,escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 let packs={},active=null,loaded=false;
 if(desktop){const ping=()=>post('ping',{}).catch(()=>{});ping();setInterval(ping,15000);}
 function message(s){$('pack-message').textContent=s;}
 try{
  if(desktop){packs=desktop.packs||{};active=desktop.activePackKey;}
  else{packs=JSON.parse(localStorage.getItem('shujing-packs-v1')||'{}');active=localStorage.getItem('shujing-active-pack');}
  for(const [key,p] of Object.entries(packs)){PACK_FORMAT.validate(p);if(PACK_FORMAT.key(p)!==key)throw Error('包索引不一致')}
 }catch{packs={};active=null;message('课题包索引无法读取，请重新导入。已有学习记录仍保留。')}
 function post(endpoint,body){return fetch('/api/'+endpoint,{method:'POST',headers:{'Content-Type':'application/json','X-App-Token':desktop.token},body:JSON.stringify(body)}).then(async r=>{const v=await r.json();if(!r.ok)throw Error(v.error||'课题包处理失败');return v})}
 async function activate(key){
  try{await window.flushDesktop?.();
   if(desktop){await post('packs/activate',{key});location.reload();return;}
   localStorage.setItem('shujing-active-pack',key);location.reload();
  }catch(e){message(e.message)}
 }
 function catalog(){
  $('pack-catalog').innerHTML=Object.entries(packs).map(([key,p])=>`<article class="badge"><h3>${escape(p.title)}</h3><p>${escape(p.subject)} · ${escape(p.version)} · ${Object.keys(p.curriculum).join(' / ')} 年级</p><p>${escape(p.description)}</p><button data-pack-key="${escape(key)}">${key===active?'继续使用这个包':'切换到这个课题包'}</button></article>`).join('')||'<p>还没有课题包。请从交付文件夹的 content-packs 中选择 .sjpack 文件。</p>';
  document.querySelectorAll('[data-pack-key]').forEach(b=>b.onclick=()=>activate(b.dataset.packKey));
 }
 window.openPackManager=()=>{document.querySelector('.shell').hidden=true;$('pack-manager').hidden=false;$('close-packs').hidden=!loaded;catalog();};
 $('open-packs').onclick=window.openPackManager;
 $('close-packs').onclick=()=>{$('pack-manager').hidden=true;document.querySelector('.shell').hidden=false};
 $('pack-file').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  try{
   if(file.size>2*1024*1024)throw Error('课题包大于 2 MB，请使用当前平台支持的小型 JSON 包。');
   const raw=await file.text(),pack=PACK_FORMAT.validate(JSON.parse(raw)),key=PACK_FORMAT.key(pack);
   if(packs[key]){if(JSON.stringify(packs[key])!==JSON.stringify(pack))throw Error('相同 ID 和版本的内容不一致，请让作者提高版本号后再导入。');message('这个版本已经导入，可以直接继续使用。');return;}
   if(desktop){const result=await post('packs/import',{pack});packs=result.packs;}
   else{const next={...packs,[key]:pack};localStorage.setItem('shujing-packs-v1',JSON.stringify(next));packs=next;}
   catalog();message(`已导入「${pack.title}」。点击切换即可开始，原有课题包和学习记录会保留。`);
  }catch(err){message('没有加载这个包。'+err.message)}finally{e.target.value='';}
 };
 if(active&&packs[active]){
  const p=packs[active];window.ACTIVE_PACK=p;window.REVIEW_CONTENT=p.curriculum;window.REVIEW_REPAIRS=p.repairs;
  $('grade').innerHTML=Object.entries(p.curriculum).map(([grade,b])=>`<option value="${grade}">${escape(b.label)}</option>`).join('');
  $('pack-current').textContent=p.title+' · '+p.version;
  $('pack-manager').hidden=true;document.querySelector('.shell').hidden=false;loaded=true;
  const script=document.createElement('script');script.src='app.js';document.body.append(script);
 }else window.openPackManager();
})();
