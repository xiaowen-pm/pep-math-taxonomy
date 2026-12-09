import {chromium} from 'playwright';
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import {spawn} from 'node:child_process';import assert from 'node:assert/strict';
const exe=path.resolve('dist/ShuJing-Offline.exe'),dataDir=fs.mkdtempSync(path.join(os.tmpdir(),'shujing-desktop-test-'));
const runtime=path.join(dataDir,'runtime.json'),packPath=path.resolve('content-packs/junior-math-life-1.0.0.sjpack'),pack=JSON.parse(fs.readFileSync(packPath));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const results=[],errors=[],external=[];let processHandle;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function wait(fn,message){for(let i=0;i<100;i++){try{if(await fn())return}catch{}await sleep(100)}throw Error(message)}
async function launch(){processHandle=spawn(exe,['--no-open',`--data-dir=${dataDir}`],{windowsHide:true,stdio:'ignore'});await wait(()=>fs.existsSync(runtime),'No desktop runtime');const info=JSON.parse(fs.readFileSync(runtime));const context=await browser.newContext({acceptDownloads:true,viewport:{width:1440,height:1080}});await context.route('**/*',route=>{const u=new URL(route.request().url());if(u.hostname!=='127.0.0.1'){external.push(u.href);return route.abort();}return route.continue()});const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(info.origin);return {context,page,origin:info.origin}}
async function upload(page,obj){await page.locator('#pack-file').setInputFiles({name:'sample.sjpack',mimeType:'application/json',buffer:Buffer.from(typeof obj==='string'?obj:JSON.stringify(obj))});await page.waitForFunction(()=>document.getElementById('pack-file').value==='');}
async function use(page,p){await page.locator(`[data-pack-key="${p.id}@${p.version}"]`).click();await page.locator('.shell').waitFor({state:'visible'})}
async function shutdown(page){await page.locator('#quit-desktop').click();await wait(()=>!fs.existsSync(runtime),'Desktop did not stop');}
function pass(name,evidence){results.push({name,status:'passed',evidence});console.log('PASS '+name)}
try{
 let {context,page,origin}=await launch();
 await page.locator('#pack-manager').waitFor({state:'visible'});
 await upload(page,'{broken');assert.match(await page.locator('#pack-message').innerText(),/没有加载/);
 const invalid=structuredClone(pack);invalid.curriculum[8].tasks[0].questions[0].answer=99;await upload(page,invalid);assert.match(await page.locator('#pack-message').innerText(),/答案索引/);
 pass('EXE-01 空平台与无效包','真正的 EXE 无内置数学包；损坏 JSON 和非法答案被拒绝，平台可继续操作');
 await upload(page,pack);await use(page,pack);await page.locator('#save-plan').click();await page.locator('#quick-start').click();await page.locator('[data-choice="0"]').click();await page.locator('#help-step').click();await page.locator('#pause').click();
 await wait(()=>fs.existsSync(path.join(dataDir,'junior-math-life__1.0.0.progress.json')),'No disk progress');
 await shutdown(page);await context.close();
 ({context,page,origin}=await launch());await page.locator('#quick-start').waitFor();assert.match(await page.locator('#start-label').innerText(),/继续/);await page.locator('#quick-start').click();assert.match(await page.locator('#answer-feedback').innerText(),/小线索/);
 await page.locator('[data-choice="1"]').click();await page.locator('#continue-question').click();await page.locator('[data-choice="2"]').click();await page.locator('#continue-question').click();assert.equal(await page.locator('#completed').innerText(),'1');
 pass('EXE-02 完全关闭并重启','第二次启动使用全新浏览器 context 和随机端口，仍从电脑文件恢复计划、错题提示、断点及完成记录');
 const alternate=structuredClone(pack);alternate.id='pack-switch-test';alternate.title='测试课题包';alternate.curriculum={8:alternate.curriculum[8]};alternate.curriculum[8].tasks=alternate.curriculum[8].tasks.slice(0,1);alternate.curriculum[8].tasks[0].title='<img src=x onerror=alert(1)> 文字安全测试';
 await page.locator('#open-packs').click();await upload(page,pack);assert.match(await page.locator('#pack-message').innerText(),/已经导入/);
 const conflict=structuredClone(pack);conflict.title='同版本不同内容';await upload(page,conflict);assert.match(await page.locator('#pack-message').innerText(),/不一致/);
 await upload(page,alternate);await use(page,alternate);await page.locator('#save-plan').click();assert.match(await page.locator('#goal-count').innerText(),/0 \/ 1/);assert.equal(await page.locator('#task-list img').count(),0);
 await page.locator('#quick-start').click();await page.locator('[data-choice="1"]').click();await page.locator('#continue-question').click();await page.locator('[data-choice="2"]').click();await page.locator('#continue-question').click();assert.equal(await page.locator('#completed').innerText(),'1');
 await page.locator('#open-packs').click();await use(page,pack);await page.locator('nav [data-page=report]').click();assert.equal(await page.locator('#completed').innerText(),'1');assert.equal(await page.locator('#reward-count').innerText(),'1');
 pass('EXE-03 导入、重复包、冲突包与记录隔离','同版本重复导入不重置；同 ID 版本内容冲突拒绝；一目标测试包与数学包进度隔离，文本不作为 HTML 执行');
 const newer=structuredClone(pack);newer.version='1.0.1';await page.locator('#open-packs').click();await upload(page,newer);await use(page,newer);await page.locator('#save-plan').click();assert.match(await page.locator('#goal-count').innerText(),/0 \/ 3/);await page.locator('#open-packs').click();await use(page,pack);await page.locator('nav [data-page=report]').click();assert.equal(await page.locator('#completed').innerText(),'1');
 const unauthorized=await fetch(origin+'/api/state',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});assert.equal(unauthorized.status,403);
 pass('EXE-04 新版本并存与本机访问边界','不同版本独立保留记录，可切回旧版；没有本机令牌的写入被拒绝');
 await page.locator('#open-packs').click();await page.screenshot({path:'docs/review-program/assets/07-pack-manager.png',fullPage:true});await page.locator('#close-packs').click();
 const downloadPromise=page.waitForEvent('download');await page.locator('#export').click();const download=await downloadPromise;const exported=JSON.parse(fs.readFileSync(await download.path(),'utf8'));assert.equal(exported.packKey,'junior-math-life@1.0.0');assert.equal(Object.keys(exported.state.records).length,1);
 await shutdown(page);await context.close();
 ({context,page}=await launch());await page.locator('#open-packs').waitFor();await page.locator('#open-packs').click();assert.equal(await page.locator('[data-pack-key]').count(),3);await page.locator('#close-packs').click();await page.locator('nav [data-page=report]').click();assert.equal(await page.locator('#reward-count').innerText(),'1');await shutdown(page);await context.close();
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 pass('EXE-05 再次重启、导出和无外网依赖','课题包目录、当前包、奖励和进度跨第二次重启恢复；导出标注包版本；0 个外部请求和页面异常');
 fs.writeFileSync('docs/review-program/desktop-results.json',JSON.stringify({date:'2026-12-10',executable:path.basename(exe),bytes:fs.statSync(exe).size,dataDirectory:'isolated temporary directory',method:'Real SEA executable + browser automation; all non-loopback requests blocked',results,pageErrors:errors,externalRequests:external},null,2)+'\n');
}finally{if(processHandle&&processHandle.exitCode===null)processHandle.kill();await browser.close()}
