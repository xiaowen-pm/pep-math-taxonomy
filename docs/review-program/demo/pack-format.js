/* Shared, dependency-free validation. Content packs are data, never executable code. */
(function(root){
 const fail=m=>{throw Error('课题包格式不正确：'+m)},isObj=x=>x&&typeof x==='object'&&!Array.isArray(x);
 function str(x,name,max=1800){if(typeof x!=='string'||!x.trim()||x.length>max)fail(name);}
 function question(q){if(!isObj(q))fail('题目');for(const k of ['ask','hint','explain'])str(q[k],k);if(!Array.isArray(q.options)||q.options.length<2||q.options.length>6)fail('选项数量');q.options.forEach(x=>str(x,'选项',500));if(!Number.isInteger(q.answer)||q.answer<0||q.answer>=q.options.length)fail('答案索引');}
 function validate(pack){
  if(!isObj(pack)||pack.format!=='shujing-pack'||pack.schemaVersion!==1)fail('不支持的 schemaVersion');
  if(typeof pack.id!=='string'||!/^[a-z][a-z0-9-]{2,60}$/.test(pack.id))fail('包 ID');
  if(typeof pack.version!=='string'||!/^\d+\.\d+\.\d+$/.test(pack.version))fail('版本');
  for(const k of ['title','subject','description','author','license'])str(pack[k],k,1000);
  if(!isObj(pack.curriculum)||!Object.keys(pack.curriculum).length)fail('课程不能为空');
  if(!isObj(pack.repairs))fail('补强字典');
  if(pack.copy!==undefined){if(!isObj(pack.copy))fail('话术字典');Object.values(pack.copy).forEach(v=>str(v,'沟通话术',1000));}
  for(const [grade,b] of Object.entries(pack.curriculum)){
   if(!['7','8','9'].includes(grade)||!isObj(b))fail('当前版本支持七至九年级');str(b.unit,'单元');str(b.label,'年级标签');
   if(!Array.isArray(b.tasks)||b.tasks.length<1||b.tasks.length>3)fail('每个年级样板包含 1—3 个周目标');
   const ids=new Set();
   for(const t of b.tasks){
    if(!isObj(t)||typeof t.id!=='string'||!/^[a-z][a-z0-9-]{0,40}$/.test(t.id)||ids.has(t.id))fail('重复或无效任务 ID');ids.add(t.id);
    for(const k of ['title','goal','skill','scene'])str(t[k],k);
    if(!Array.isArray(t.questions)||t.questions.length<1||t.questions.length>5)fail('每项任务包含 1—5 个短问题');t.questions.forEach(question);question(t.delayed);
    if(t.lab!==undefined&&t.lab!==false){if(!isObj(t.lab)||t.lab.type!=='linear')fail('不支持的交互组件');str(t.lab.title,'实验标题');str(t.lab.intro,'实验说明');str(t.lab.note,'模型边界');str(t.lab.success,'实验反馈');str(t.lab.hint,'实验提示');if(!Array.isArray(t.lab.points)||t.lab.points.length!==2||t.lab.points.some(p=>!Array.isArray(p)||p.length!==2||p.some(n=>!Number.isFinite(n)||n<0||n>4)))fail('实验坐标范围');const [[x1,y1],[x2,y2]]=t.lab.points,k=(y2-y1)/(x2-x1),b0=y1-k*x1;if(x1===x2||Math.abs(k)>2||b0< -2||b0>4||Math.abs(k*4-Math.round(k*4))>1e-9||Math.abs(b0*2-Math.round(b0*2))>1e-9)fail('实验参数无法通过滑块到达');}
    question(pack.repairs[`${grade}:${t.skill}`]);
   }
  }
  return pack;
 }
 const api={validate,key:p=>`${p.id}@${p.version}`};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.PACK_FORMAT=api;
})(typeof window==='undefined'?globalThis:window);
