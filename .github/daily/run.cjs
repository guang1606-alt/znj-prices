'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto'),{setTimeout:delay}=require('node:timers/promises');
const {edit}=require('./editor.cjs'),{collect,checkImage}=require('./source.cjs');
const root=path.join(__dirname,'../..');
const beijingDay=(ms=Date.now())=>new Date(ms+8*3600*1000).toISOString().slice(0,10);
const prefix='window.ZNJ_ISSUES=';
const sha=s=>createHash('sha256').update(s).digest('hex').slice(0,20);
function loadIndex(file){
 return parseIndex(fs.readFileSync(file,'utf8'));
}
function parseIndex(s){
 assert(s.startsWith(prefix),'更新索引无效');
 const issues=JSON.parse(s.slice(prefix.length));
 assert(Array.isArray(issues)&&issues.every((i,n)=>/^\d{4}-\d\d-\d\d$/.test(i.date)&&Number.isSafeInteger(i.number)&&(!n||i.date<issues[n-1].date)),'往期数据不完整');
 return issues;
}
function status(text){
 console.log(text);
 if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,text+'\n');
}
async function online(entry){
 const url='https://guang1606-alt.github.io/znj-prices/updates/issues.js?check='+Date.now();
 const r=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(15000),cache:'no-store'});
 if(!r.ok)throw Error('公告页读取失败 '+r.status);
 const published=parseIndex(await r.text())[0];
 return published?.date===entry.date && published.revision===entry.revision;
}
function needsCheck(entry,day,event){
 if(entry?.date>day)throw Error('已发布公告日期超前，暂停自动更新');
 return event!=='schedule'||entry?.date!==day;
}
async function plan(){
 const entry=loadIndex(path.join(root,'updates/issues.js'))[0];
 const day=beijingDay();
 let action='check';
 if(!needsCheck(entry,day,process.env.GITHUB_EVENT_NAME)){
  action=await online(entry)?'skip':'rebuild';
  status(day+(action==='skip'?' 公告已在展示站发布，今天停止轮询原站。':' 公告已提交但展示站版本滞后，重新构建。'));
 }
 fs.appendFileSync(process.env.GITHUB_OUTPUT,'action='+action+'\n');
}
async function verify(){
 const entry=loadIndex(path.join(root,'updates/issues.js'))[0];
 for(let n=0;n<16;n++){
  if(n)await delay(15000);
  if(await online(entry).catch(()=>false))return status(entry.date+' 展示站公告日期和版本均已核实。');
 }
 throw Error('展示站公告尚未同步，请检查 Pages 构建');
}
async function build(browser,root,note,init=false){
 const data=edit(note);
 const image=checkImage(note.image);
 const dir=path.join(root,'updates'),index=path.join(dir,'issues.js');
 const issues=init?[]:loadIndex(index);
 const last=issues[0];
 const today=beijingDay();
 assert(data.date<=today,'公告日期超过北京时间');
 if(last&&data.date<last.date)throw Error('最新公告日期倒退，保留已发布版本');
 const revision=sha(JSON.stringify(data)+sha(note.body.normalize('NFKC').replace(/\s+/g,'')));
 const sameDay=data.date===last?.date;
 const number=sameDay?last.number:(last?.number||5)+1;
 const entry={...data,number,revision,hasSource:true};
 console.log('Verified announcement',entry.date,entry.sections.length,'sections',image.length,'bytes');
 const current=sameDay&&revision===last.revision;
 if(current)return false;
 const {render}=require('./render.cjs');
 const brand=fs.readFileSync(path.join(root,'brand.jpg'));
 const {cover,poster}=await render(browser,entry,brand);
 const out=path.join(dir,data.date);
 fs.mkdirSync(out,{recursive:true});
 const files={'source.png':image,'poster.jpg':poster,'cover.jpg':cover,'copy.txt':entry.copy+'\n'};
 for(const [name,contents] of Object.entries(files))fs.writeFileSync(path.join(out,name),contents);
 const serialized=JSON.stringify([entry,...issues.slice(sameDay?1:0)]).replaceAll('<','\\u003c').replaceAll('>','\\u003e').replaceAll('&','\\u0026');
 fs.writeFileSync(index,prefix+serialized+'\n');
 assert.equal(loadIndex(index)[0].revision,revision);
 return true;
}
async function main(){
 if(process.argv[2]==='plan')return plan();
 if(process.argv[2]==='verify')return verify();
 const {chromium}=require('playwright-core');
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true});
 try{
  let note;
  for(let i=0;i<3;i++){
   try{note=await collect(browser,beijingDay());break}
   catch(error){if(i===2)throw error;console.warn('Public announcement unavailable, retrying');await delay(5000*(i+1))}
  }
  if(note.date<beijingDay()){
   status('原站最近公告为 '+note.date+'，尚未发布今天的公告，保留展示站现有版本。');
   return;
  }
  const changed=await build(browser,root,note);
  console.log(changed?'New edition ready':'Already current, no write');
 }finally{await browser.close()}
}
module.exports={build,loadIndex,beijingDay,needsCheck,online};
if(require.main===module)main().catch(err=>{console.error(err);process.exitCode=1});
