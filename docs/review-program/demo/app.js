/* Offline demonstration runtime. All questions are local, finite, original samples. */
const BANK=window.REVIEW_CONTENT, PACK_KEY=PACK_FORMAT.key(window.ACTIVE_PACK), KEY='math-review-demo-v2:'+PACK_KEY, $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const COPY=window.ACTIVE_PACK.copy||{};
const day=()=>new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Shanghai'});
function week(){const d=new Date(`${day()}T12:00:00+08:00`);const dow=d.getUTCDay()||7;d.setUTCDate(d.getUTCDate()-dow+1);return d.toISOString().slice(0,10)}
function fresh(){return {version:2,plan:null,session:null,drafts:{},records:{},awards:[],theme:'forest',lastVisit:null,weakness:{},repair:null}}
let state=fresh(),storageIssue='',notice='',returning=false,pendingSave=Promise.resolve(),diskSaveFailed=false;
const desktop=window.DESKTOP_BOOTSTRAP;
try {
 if(desktop?.readError)throw Error('Desktop data could not be read');
 const raw=desktop?desktop.raw:localStorage.getItem(KEY);
 if(raw){const x=JSON.parse(raw);if(x.version!==2||!x.records||typeof x.records!=='object'||Array.isArray(x.records)||!Array.isArray(x.awards)||!x.weakness||typeof x.weakness!=='object'||(x.plan&&!BANK[x.plan.grade])||Object.values(x.records).some(r=>!r||!BANK[r.grade]?.tasks.some(t=>t.id===r.taskId))||(x.session&&(!BANK[x.session.grade]?.tasks.some(t=>t.id===x.session.taskId)||!Array.isArray(x.session.answers))))throw Error('format');state={...fresh(),...x};}
}catch{storageIssue='原有记录暂时无法读取；本次可继续体验。请先导出保留的原始记录，再选择是否另存新档案。';}
let readOnlyRecovery=!!storageIssue;
function draftKey(s){return `${s.grade}:${s.taskId}:${s.mode}:${s.reviewKey||''}`}
function desktopPost(endpoint,body){return fetch('/api/'+endpoint,{method:'POST',headers:{'Content-Type':'application/json','X-App-Token':desktop.token},body:JSON.stringify(body),keepalive:endpoint!=='state'}).then(r=>{if(!r.ok)throw Error('Local save unavailable');return r})}
function save(){
 if(state.session)state.drafts[draftKey(state.session)]=state.session;if(readOnlyRecovery)return;
 try{localStorage.setItem(KEY,JSON.stringify(state))}catch{if(!desktop)storageIssue='本次进度仍在当前页面，但浏览器未能保存。关闭前请导出记录。'}
 if(desktop){const snapshot=JSON.parse(JSON.stringify(state));pendingSave=pendingSave.then(()=>desktopPost('state',{state:snapshot,packKey:PACK_KEY,replaceCorrupt:true})).then(()=>{diskSaveFailed=false;storageIssue='';renderStorage()}).catch(()=>{diskSaveFailed=true;storageIssue='电脑未能写入学习记录。请先导出备份，暂时不要关闭窗口。';renderStorage()});}
 renderStorage();
}
function renderStorage(){$('storage-warning').hidden=!storageIssue;$('storage-message').textContent=storageIssue;}
function planBank(){return BANK[state.plan?.grade||Object.keys(BANK)[0]]}
function keyFor(task){return `${week()}:${state.plan.grade}:${task.id}`}
function completed(task){return state.records[keyFor(task)]}
function goalCount(){return planBank().tasks.filter(t=>completed(t)).length}
function award(id){if(!state.awards.includes(id))state.awards.push(id)}
function weakKey(task){return `${state.plan.grade}:${task.skill}`}
function activeTask(){return BANK[state.session.grade].tasks.find(t=>t.id===state.session.taskId)}
function questions(){const t=activeTask();return state.session.mode==='delayed'?[t.delayed]:t.questions}
function eligibleReview(){
 const entry=Object.entries(state.records).find(([,r])=>r.grade===state.plan.grade&&r.mastery!=='delayed-check-passed'&&Date.now()-Date.parse(r.reviewedAt||r.completedAt)>=48*3600000);
 return entry?{task:planBank().tasks.find(t=>t.id===entry[1].taskId),recordKey:entry[0]}:null;
}
function applyTheme(){document.documentElement.dataset.theme=state.theme}
function show(page){
 if(!state.plan&&!['setup','rewards'].includes(page))page='setup';
 if(page==='practice'&&!state.session)page='home';
 document.querySelectorAll('.page').forEach(e=>e.hidden=e.id!==page);
 document.querySelectorAll('nav button').forEach(e=>e.classList.toggle('active',e.dataset.page===page));
 if(page==='home')renderHome();if(page==='practice')renderPractice();if(page==='report')renderReport();if(page==='rewards')renderRewards();if(page==='setup')renderSetup();if(page==='lab')renderLab();if(page==='repair')renderRepair();
 $('context').textContent=state.plan?`${planBank().label} / 跟随学校进度`:'初中数学 / 选择本周学校进度';
 history.replaceState(null,'','#'+page);renderStorage();window.scrollTo(0,0);
 const title=$(page).querySelector('h1');if(title){title.tabIndex=-1;title.focus({preventScroll:true})}
}
function renderSetup(){
 $('grade').value=state.plan?.grade||(BANK[8]?8:Object.keys(BANK)[0]);$('budget').value=state.plan?.budget||30;updateUnit();
 $('setup-note').textContent=state.plan?'修改学校进度后，原有发现和奖励仍保留。进行中的任务将先保存，切回相同年级可继续。':'先告诉我们学校学到哪里。这里只提供每个年级一个完整样板单元，不表示全部教材已上线。';
}
function updateUnit(){$('unit').textContent=BANK[$('grade').value].unit;}
function renderHome(){
 const tasks=planBank().tasks, count=goalCount(), due=eligibleReview();
 $('week-label').textContent=`${week()} 起的一周 · ${planBank().unit}`;
 $('welcome').textContent=returning?(COPY.returnWelcome||'回来就好，从一个小发现继续。'):'今天，只弄懂一个小问题。';
 $('welcome-note').textContent=notice||(returning?'没有补作业清单，也没有奖励清零。之前的发现都还在。':'先跟着学校本周内容走；卡住时，补强只占一个小步骤。');
 $('goal-count').textContent=`本周 ${count} / ${tasks.length} 个目标已练习`;
 $('week-fill').style.width=`${count/tasks.length*100}%`;$('budget-label').textContent=`每周约 ${state.plan.budget} 分钟 · 可调整`;
 $('goal-list').innerHTML=tasks.map(t=>`<li><span>${completed(t)?'✓':'○'} ${esc(t.goal)}</span><small>${completed(t)?(completed(t).guided?'有帮助或重试后完成，之后再独立试试':'本次独立完成，等待跨天复测'):'今天不用全部完成'}</small></li>`).join('');
 $('start-label').textContent=state.session&&state.session.grade===state.plan.grade?'继续上次的小发现':'只试 3 分钟';
 $('task-list').innerHTML=tasks.map(t=>`<article class="card task"><div class="icon">${completed(t)?'✓':'⌁'}</div><h3>${esc(t.title)}</h3><p>${esc(t.goal)}</p><p class="mini">${t.questions.length} 个短问题 · 约 3—5 分钟</p><button data-start="${t.id}" class="${completed(t)?'secondary':''}">${completed(t)?'再探索一次':'从这里开始'} →</button></article>`).join('');
 $('next-visit').textContent=due?`今天可以换个情境，看看「${due.task.skill}」还记得多少。`:count===tasks.length?'本周约定已经完成，可以安心休息。48 小时后回来换一道生活题看看。':'下次的小发现就在学校本周的内容里。今天停在这里也可以。';
 $('due-review').hidden=!due;$('due-review').textContent=due?`换个情境复测：${due.task.title}`:'';
 const weak=Object.entries(state.weakness).find(([k,v])=>k.startsWith(state.plan.grade+':')&&v.open);
 $('repair-entry').hidden=!weak;$('repair-reason').textContent=weak?`刚才「${weak[0].split(':')[1]}」还需要一点线索。用一个小例子理清，再回到学校任务。`:'';
}
function start(taskId,mode='practice',reviewKey=null){
 const task=planBank().tasks.find(t=>t.id===taskId);if(!task)return;
 if(state.session&&state.session.taskId===taskId&&state.session.grade===state.plan.grade&&state.session.mode===mode){show('practice');return;}
 save();
 const draft=state.drafts[draftKey({grade:state.plan.grade,taskId,mode,reviewKey})];
 state.session=draft||{grade:state.plan.grade,taskId,mode,reviewKey,index:0,attempts:0,hints:0,helped:false,passed:false,feedback:'',selected:null,answers:[],startedAt:new Date().toISOString()};save();show('practice');
}
function renderPractice(){
 const s=state.session,t=activeTask(),q=questions()[s.index];
 $('practice-title').textContent=t.title;$('scene').textContent=t.scene;
 $('question-progress').textContent=`${s.mode==='delayed'?'换个情境 · ':''}小问题 ${s.index+1} / ${questions().length}`;
 $('question').textContent=q.ask;
 $('options').innerHTML=q.options.map((o,i)=>`<button data-choice="${i}" ${s.passed?'disabled':''} class="${s.selected===i?'selected':''}">${esc(o)}</button>`).join('');
 $('answer-feedback').textContent=s.feedback||COPY.initialPrompt||'不用抢答，先选一个你觉得合理的想法。';
 $('help-step').hidden=s.passed;$('worked').hidden=s.attempts<2||s.passed;
 $('repair-now').hidden=s.attempts<2||s.passed;$('continue-question').hidden=!s.passed;
 $('continue-question').textContent=s.index===questions().length-1?'收好今天的发现':'换一个小例子 →';
 $('try-lab').hidden=!t.lab;$('practice-caption').textContent=s.mode==='delayed'?'换一个生活情境看看；有提示也没关系，记录会如实保留。':'答错不扣奖励，提示也不扣奖励。随时可以保存离开。';
}
function answer(i){
 const s=state.session;if(!s||s.passed)return;const t=activeTask(),q=questions()[s.index];s.selected=i;
 if(i===q.answer){s.passed=true;s.feedback=`你找到了这个关系。${q.explain}`;}
 else{s.attempts++;s.feedback=s.attempts===1?(COPY.firstError||'试着换个角度，或者看看提示。'):(COPY.repeatedError||'可以先看示范，或换一个更小的例子。');const k=weakKey(t);state.weakness[k]={open:true,reason:'本任务中出现错误，需要进一步确认',updatedAt:new Date().toISOString()};}
 save();renderPractice();
}
function help(worked=false){const s=state.session;if(!s||s.passed)return;const q=questions()[s.index];s.hints++;s.helped=true;s.feedback=worked?`一起看：${q.explain} 现在选出符合这段解释的选项。有帮助完成，也是一小步。`:`小线索：${q.hint}`;save();renderPractice();}
function continueQuestion(){
 const s=state.session;if(!s||!s.passed)return;
 s.answers.push({correct:true,helped:s.helped,hints:s.hints,attempts:s.attempts});
 if(s.index<questions().length-1){s.index++;Object.assign(s,{attempts:0,hints:0,helped:false,passed:false,feedback:'',selected:null});save();renderPractice();return;}
 const task=activeTask(),k=s.reviewKey||keyFor(task),guided=s.answers.some(a=>a.helped||a.attempts>0),existing=state.records[k];
 if(s.mode==='delayed'){
  if(existing){existing.reviewedAt=new Date().toISOString();existing.reviewGuided=guided;existing.mastery=guided?'needs-independent-check':'delayed-check-passed';}
  if(!guided&&state.weakness[weakKey(task)])state.weakness[weakKey(task)].open=false;
  award(`${k}:review`);notice=guided?'你完成了换情境练习。下次再给自己一个独立尝试的机会。':'这次换了情境，你仍然独立找到了方法。这个进步有证据。';
 }else{
  if(!existing)state.records[k]={grade:s.grade,taskId:task.id,title:task.title,goal:task.goal,completedAt:new Date().toISOString(),guided,answers:s.answers,mastery:'needs-delayed-check'};
  award(k);notice=guided?(COPY.assistedComplete||'你借助线索完成了练习，发现卡已收好。'):(COPY.independentComplete||'你独立完成了本次练习，发现卡已收好。');
 }
 delete state.drafts[draftKey(s)];state.session=null;save();show('report');
}
function pause(){notice=COPY.pauseMessage||'已停在刚才那一步，回来可以接着做。';save();show('home');}
function repairQuestion(){const target=state.session?weakKey(activeTask()):Object.entries(state.weakness).find(([k,v])=>k.startsWith(state.plan.grade+':')&&v.open)?.[0];return window.REVIEW_REPAIRS[target]||planBank().repair;}
function renderRepair(){
 const q=repairQuestion();$('repair-question').textContent=q.ask;$('repair-options').innerHTML=q.options.map((x,i)=>`<button data-repair="${i}">${esc(x)}</button>`).join('');
 $('repair-feedback').textContent='只做这个小例子，不增加本周任务数量。';$('repair-return').textContent=state.session?'回到刚才的学校任务':'回到本周旅程';
}
function repairAnswer(i){const q=repairQuestion();if(state.session)state.session.helped=true;if(i===q.answer){$('repair-feedback').textContent=`这一步清楚了。${q.explain} 下一步回到原来的问题试试。`;state.repair={grade:state.plan.grade,at:new Date().toISOString()};save();}else{$('repair-feedback').textContent=`我们拆小一点：${q.hint} ${q.explain} 可以再选一次。`;save();}}
function renderReport(){
 const records=Object.values(state.records), current=planBank().tasks.map(t=>completed(t)).filter(Boolean);
 $('report-notice').textContent=notice||'每张发现卡保留一次真实练习的结果；跨天复测和本次完成分开看。';
 $('completed').textContent=current.length;$('goal-total').textContent=planBank().tasks.length;$('reward-count').textContent=state.awards.length;
 $('mastery-count').textContent=records.filter(r=>r.mastery==='delayed-check-passed').length;
 $('record-list').innerHTML=records.length?records.map(r=>`<article class="badge"><h3>${esc(r.title)}</h3><p>${esc(r.goal)}</p><p>${r.mastery==='delayed-check-passed'?'已通过跨天独立复测':r.guided?'有帮助完成或调整过答案 · 等待独立复测':'本次独立完成 · 等待跨天复测'}</p>${r.reviewGuided?'<small>复测使用了帮助，仍保留后续独立检验。</small>':''}</article>`).join(''):'<p>还没有发现卡。做完一个小任务，就会留下你的第一步。</p>';
 $('week-complete').hidden=goalCount()<planBank().tasks.length;
 $('weak-list').innerHTML=Object.entries(state.weakness).filter(([k,v])=>k.startsWith(state.plan.grade+':')&&v.open).map(([k])=>`<li>${esc(k.split(':')[1])}：还需确认，可以先看一个小例子。</li>`).join('')||'<li>目前没有需要追问的错误证据；这不等于已经掌握整个单元。</li>';
 $('report-repair').hidden=!Object.entries(state.weakness).some(([k,v])=>k.startsWith(state.plan.grade+':')&&v.open);
}
function renderRewards(){
 const n=state.awards.length;$('stars').textContent=n;
 $('themes').innerHTML=[['forest','森林笔记',0],['sunset','落日手账',2],['ocean','深海探索',4]].map(([id,name,cost])=>`<article class="card"><div class="swatch ${id}"></div><h3>${name}</h3><p>${cost===0?'随时可用':`${cost} 枚发现印记可用`}</p><button data-theme="${id}" ${n<cost?'disabled':''}>${state.theme===id?'正在使用':n<cost?`还差 ${cost-n} 枚`:'换上这个主题'}</button></article>`).join('');
}
function renderLab(){
 const lab=activeTask().lab;$('lab-title').textContent=lab.title;$('lab-intro').textContent=lab.intro;$('lab-note').textContent=lab.note;
 $('lab-feedback').textContent='调节 k 与 b，让直线经过两个目标点。不会计时，也不会扣奖励。';
 lab.points.forEach(([x,y],i)=>{const id=i?'b':'a',px=120+x*60,py=285-y*45;$('point-'+id).setAttribute('cx',px);$('point-'+id).setAttribute('cy',py);$('label-'+id).setAttribute('x',px+14);$('label-'+id).setAttribute('y',py-10);$('label-'+id).textContent=`${id.toUpperCase()} (${x},${y})`;});
 draw();$('lab-return').textContent=state.session?'带着发现回到小问题':'开始对应的生活小问题';
}
function draw(){const k=+$('k').value,b=+$('b').value;$('kv').textContent=k;$('bv').textContent=b;$('formula').textContent=`y = ${k}x ${b<0?'−':'+'} ${Math.abs(b)}`;const y=x=>285-(k*((x-120)/60)+b)*45;$('function-line').setAttribute('y1',y(0));$('function-line').setAttribute('y2',y(600));}
function exportData(){
 let original=null;if(readOnlyRecovery){try{original=desktop?desktop.raw:localStorage.getItem(KEY)}catch{}}
 const url=URL.createObjectURL(new Blob([JSON.stringify({exportedAt:new Date().toISOString(),packKey:PACK_KEY,state,unreadableOriginal:original},null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='math-review-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('export-status').textContent='已生成备份文件。请保存在你能找到的位置。';
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.dataset.page)show(b.dataset.page);
 if(b.dataset.start)start(b.dataset.start);
 if(b.dataset.choice!==undefined)answer(+b.dataset.choice);
 if(b.dataset.repair!==undefined)repairAnswer(+b.dataset.repair);
 if(b.dataset.theme){state.theme=b.dataset.theme;applyTheme();save();renderRewards();}
});
$('grade').onchange=updateUnit;
$('save-plan').onclick=()=>{save();state.plan={grade:+$('grade').value,unit:BANK[$('grade').value].unit,budget:+$('budget').value};state.session=Object.values(state.drafts).find(s=>s.grade===state.plan.grade)||null;notice='学校进度已经记好了。本周只抓住三个小目标，补强穿插在里面。';save();show('home');};
$('quick-start').onclick=()=>{if(state.session&&state.session.grade===state.plan.grade){show('practice');return;}const t=planBank().tasks.find(t=>!completed(t))||planBank().tasks[0];start(t.id);};
$('due-review').onclick=()=>{const due=eligibleReview();if(due)start(due.task.id,'delayed',due.recordKey)};
$('help-step').onclick=()=>help();$('worked').onclick=()=>help(true);$('continue-question').onclick=continueQuestion;$('pause').onclick=pause;
$('repair-now').onclick=()=>show('repair');$('repair-return').onclick=()=>show(state.session?'practice':'home');
$('try-lab').onclick=()=>show('lab');$('lab-return').onclick=()=>{if(state.session)show('practice');else start('slope')};
['k','b'].forEach(id=>$(id).oninput=draw);
$('verify').onclick=()=>{const lab=activeTask().lab,k=+$('k').value,b=+$('b').value,ok=lab.points.every(([x,y])=>Math.abs(k*x+b-y)<1e-8);$('lab-feedback').textContent=ok?'连接成功！'+lab.success:'还没同时经过两站。'+lab.hint;};
$('export').onclick=exportData;$('export-recovery').onclick=exportData;
$('new-record').onclick=()=>{readOnlyRecovery=false;storageIssue='';save();show(state.plan?'home':'setup')};
if(desktop){
 window.flushDesktop=async()=>{await pendingSave;if(diskSaveFailed)throw Error('请先导出记录或解决保存问题，再切换课题包。')};
 const quit=document.createElement('button');quit.className='secondary';quit.id='quit-desktop';quit.textContent='保存并关闭程序';
 document.querySelector('.side').append(quit);
 quit.onclick=async()=>{quit.disabled=true;save();await pendingSave;if(diskSaveFailed||readOnlyRecovery){quit.disabled=false;return;}await desktopPost('quit',{});document.body.innerHTML='<main style="padding:60px;font-family:system-ui"><h1>今天的发现已经保存。</h1><p>程序已关闭，可以关掉这个窗口。下次双击 EXE 就能继续。</p></main>';window.close()};
 desktopPost('ping',{}).catch(()=>{});setInterval(()=>desktopPost('ping',{}).catch(()=>{}),15000);
}
returning=!!state.lastVisit&&state.lastVisit!==day();state.lastVisit=day();save();applyTheme();
const requested=location.hash.slice(1);show(['home','setup','report','rewards'].includes(requested)?requested:'home');
