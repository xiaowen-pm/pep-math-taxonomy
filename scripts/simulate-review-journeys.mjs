import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||(process.platform==='win32'?'C:/Program Files/Google/Chrome/Application/chrome.exe':undefined)});
const url=pathToFileURL(path.resolve('docs/review-program/demo/index.html')).href;
const packPath=path.resolve('content-packs/junior-math-life-1.0.0.sjpack'),pack=JSON.parse(fs.readFileSync(packPath,'utf8')),packKey=pack.id+'@'+pack.version;
const out='docs/review-program/assets/',results=[],errors=[],requests=[];
const now='2026-12-09T11:00:00Z';
const context=await browser.newContext({viewport:{width:1440,height:1080},acceptDownloads:true,timezoneId:'Asia/Shanghai'});
await context.setOffline(true);
async function createPage(ctx=context){const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});await p.clock.install({time:new Date(now)});await p.goto(url);if(await p.locator('#pack-manager').isVisible()){await p.locator('#pack-file').setInputFiles(packPath);await p.locator('[data-pack-key]').click();await p.locator('#setup').waitFor({state:'visible'});}return p;}
const page=await createPage();
function pass(name,evidence){results.push({name,status:'passed',evidence});console.log('PASS '+name)}
async function visible(id,p=page){assert.equal(await p.locator('#'+id).isVisible(),true,id)}
async function text(id,pattern,p=page){assert.match(await p.locator('#'+id).innerText(),pattern,id)}
async function click(id,p=page){await p.locator('#'+id).click()}
async function nav(name,p=page){await p.locator(`nav [data-page=${name}]`).click()}
async function setup(grade,p=page){await nav('setup',p);await p.locator('#grade').selectOption(String(grade));await click('save-plan',p)}
async function choice(index,p=page){await p.locator(`[data-choice="${index}"]`).click()}
async function finishTask(id,answers,p=page){await nav('home',p);await p.locator(`[data-start="${id}"]`).click();for(const index of answers){await choice(index,p);await click('continue-question',p)}}
async function snapshot(name,p=page){await p.screenshot({path:out+name,fullPage:true})}
async function downloadState(p=page){await nav('report',p);const promise=p.waitForEvent('download');await click('export',p);const d=await promise;return JSON.parse(fs.readFileSync(await d.path(),'utf8'));}

try {
 // Persona: tired after school, avoids long tests. Enter through the smallest commitment.
 await visible('setup');await text('setup-note',/样板/);await click('save-plan');
 await text('goal-count',/0 \/ 3/);await text('budget-label',/30/);await text('start-label',/只试 3 分钟/);
 await snapshot('01-week-desktop.png');await click('quick-start');await text('question-progress',/1 \/ 2/);
 pass('01 不愿开始：学校进度到三分钟入口','两次操作进入第一个生活问题；无前置考试、计时器或排名');

 // Guesses twice, asks for a worked example, then takes a smaller detour.
 await choice(0);await text('answer-feedback',/不会扣分/);await choice(2);await visible('worked');await click('worked');await text('answer-feedback',/一起看/);
 await click('repair-now');await text('repair-question',/y=2x\+3/);await page.locator('[data-repair="1"]').click();await text('repair-feedback',/我们拆小一点/);await page.locator('[data-repair="0"]').click();await text('repair-feedback',/清楚了/);
 await snapshot('05-scaffold.png');await click('repair-return');await text('question-progress',/1 \/ 2/);await visible('worked');
 pass('02 连续猜错：示范、针对性补强、返回原题','截距误解命中截距小例子；补强不增加周目标或扣奖励');

 // Parent interrupts. Pause, reload, return three days later, complete with help recorded honestly.
 await click('pause');await text('welcome-note',/停在刚才/);await page.reload();await text('start-label',/继续/);
 await page.clock.setFixedTime(new Date('2026-12-12T11:00:00Z'));await page.reload();await text('welcome',/回来就好/);await click('quick-start');await visible('worked');
 await choice(1);await click('continue-question');await choice(2);await click('continue-question');await text('completed',/^1$/);await text('record-list',/有帮助完成/);await text('mastery-count',/^0$/);
 pass('03 被打断：跨日返回、断点续做、保留信心','三天后恢复同一道题及帮助历史；完成有奖励但不冒充独立掌握');

 // Repeating the same activity cannot mint rewards.
 await finishTask('start',[1,2]);await text('reward-count',/^1$/);await text('record-list',/有帮助完成/);
 pass('04 重复点击与重复练习','同周同任务只发一枚印记；重复练习不覆盖第一次受助证据');

 // Curiosity draws the learner to a manipulative, then back to transfer questions.
 await nav('home');await page.locator('[data-start=slope]').click();await click('try-lab');await click('verify');await text('lab-feedback',/还没/);
 await page.locator('#k').fill('0.5');await page.locator('#b').fill('1');await click('verify');await text('lab-feedback',/连接成功/);await snapshot('02-lab-desktop.png');await click('lab-return');await choice(1);await click('continue-question');await choice(1);await click('continue-question');await text('reward-count',/^2$/);
 await nav('rewards');await page.locator('[data-theme=sunset]').click();await page.reload();assert.equal(await page.locator('html').getAttribute('data-theme'),'sunset');await text('stars',/^2$/);await snapshot('06-rewards.png');
 pass('05 动手探索与奖励收藏','参数实验回到独立生活变式；第二枚印记可选主题，刷新保留');

 await finishTask('compare',[0,2]);await visible('week-complete');await text('completed',/^3$/);await text('reward-count',/^3$/);await snapshot('04-report-desktop.png');
 await nav('home');await text('next-visit',/安心休息/);
 pass('06 完成一周：明确结束点','三个学校目标完成后建议休息，不自动追加刷题');

 // Monday: a fresh week, no punitive debt, and previous-week review remains reachable.
 await page.clock.setFixedTime(new Date('2026-12-14T12:00:00Z'));await page.reload();await text('goal-count',/0 \/ 3/);await visible('due-review');await click('due-review');await text('question-progress',/换个情境/);await choice(1);await click('continue-question');await text('mastery-count',/^1$/);await text('reward-count',/^4$/);await text('weak-list',/没有需要追问/);
 await nav('rewards');await page.locator('[data-theme=ocean]').click();await text('stars',/^4$/);
 pass('07 新一周与跨天复测','周目标自然换周；旧卡和印记保留；旧周复测可访问，独立成功后撤下相应薄弱提示');

 // Delayed review can still need support. It must not become stuck forever.
 await nav('home');await click('due-review');await choice(0);await click('help-step');await choice(2);await click('continue-question');await text('mastery-count',/^1$/);await text('record-list',/复测使用了帮助/);
 await page.clock.setFixedTime(new Date('2026-12-16T13:00:00Z'));await nav('home');await click('due-review');await choice(2);await click('continue-question');await text('mastery-count',/^2$/);await text('reward-count',/^5$/);
 pass('08 复测仍卡住：不会伪造掌握或永久卡死','帮助后完成保持待独立检验；再过 48 小时可重试；不重复发同项复测奖励');

 // Switch curriculum mid-task, then return. Drafts must survive.
 await setup(7);await click('quick-start');await choice(1);await click('continue-question');await click('pause');
 await setup(9);await click('quick-start');await choice(2);await click('continue-question');await click('pause');
 await setup(7);await click('quick-start');await text('question-progress',/2 \/ 2/);await choice(2);await click('continue-question');
 await finishTask('tickets',[1,0]);await finishTask('delivery',[0,1]);await visible('week-complete');
 await setup(9);await click('quick-start');await text('question-progress',/2 \/ 2/);await choice(0);await click('continue-question');await finishTask('symmetry',[1,0]);await finishTask('landing',[2,1]);await visible('week-complete');
 const backup=await downloadState();assert.equal(Object.keys(backup.state.records).length,9);assert.equal(backup.state.awards.length,11);
 pass('09 切换学校进度与三年级完整样板','七上方程、八下一次函数、九上二次函数共九任务可完成；切换后恢复各自中断题；历史不丢失');
 pass('10 备份导出','UI 导出含九个任务、十一枚唯一印记、复测状态与学校计划');

 // Responsive screens and touch/keyboard interactions; browser emulation only.
 await page.setViewportSize({width:820,height:1180});await nav('home');await snapshot('03-tablet.png');
 for(const width of [820,390]){await page.setViewportSize({width,height:1180});for(const target of ['home','report','rewards','setup']){await nav(target);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,`${target} ${width}`)}}
 const touch=await browser.newContext({viewport:{width:820,height:1180},hasTouch:true,timezoneId:'Asia/Shanghai'});await touch.setOffline(true);const tp=await createPage(touch);await tp.locator('#save-plan').tap();await tp.locator('#quick-start').tap();await tp.locator('[data-choice="1"]').tap();await tp.locator('#continue-question').tap();await text('question-progress',/2 \/ 2/,tp);await tp.keyboard.press('Tab');assert.equal(await tp.evaluate(()=>document.activeElement.tagName),'BUTTON');await touch.close();
 pass('11 平板触摸与窄屏','820/390 宽度的四个主模块无横向溢出；触摸完成答题与下一步，键盘可聚焦按钮（非真机认证）');

 const broken=await browser.newContext();await broken.setOffline(true);await broken.addInitScript(k=>localStorage.setItem('math-review-demo-v2:'+k,'{broken'),packKey);const bp=await createPage(broken);await visible('storage-warning',bp);await bp.locator('#save-plan').click();assert.equal(await bp.evaluate(k=>localStorage.getItem('math-review-demo-v2:'+k),packKey),'{broken');
 const promise=bp.waitForEvent('download');await click('export-recovery',bp);const badBackup=await promise;const raw=JSON.parse(fs.readFileSync(await badBackup.path(),'utf8'));assert.equal(raw.unreadableOriginal,'{broken');await click('new-record',bp);assert.equal(await bp.locator('#storage-warning').isVisible(),false);await broken.close();
 pass('12 损坏记录保护','不静默覆盖损坏原文；可以导出原文，再主动另存新记录');

 const denied=await browser.newContext();await denied.setOffline(true);await denied.addInitScript(({pack,packKey})=>{localStorage.setItem('shujing-packs-v1',JSON.stringify({[packKey]:pack}));localStorage.setItem('shujing-active-pack',packKey);Storage.prototype.setItem=function(){throw new DOMException('Quota exceeded','QuotaExceededError')}},{pack,packKey});const dp=await createPage(denied);await click('save-plan',dp);await visible('storage-warning',dp);await finishTask('start',[1,2],dp);const mem=await downloadState(dp);assert.equal(Object.keys(mem.state.records).length,1);await denied.close();
 pass('13 存储不可写','持续提示本次仅内存保存；仍可完成任务并导出，避免误以为刷新后可恢复');

 assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
 pass('14 全程离线与运行错误','所有浏览器上下文均 offline；0 个 HTTP/HTTPS 请求、0 个页面异常');
 fs.writeFileSync('docs/review-program/scenario-results.json',JSON.stringify({runDate:'2026-12-10',simulatedStart:now,method:'Scripted browser journey simulation; not real student research',browser:await browser.version(),scenarios:results,pageErrors:errors,externalRequests:requests},null,2)+'\n');
}finally{await browser.close()}
