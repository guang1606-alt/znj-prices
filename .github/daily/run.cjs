'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto'),{setTimeout:delay}=require('node:timers/promises');
const {edit}=require('./editor.cjs'),{render}=require('./render.cjs'),{collect,checkImage}=require('./source.cjs');
const prefix='window.ZNJ_ISSUES=';
const sha=s=>createHash('sha256').update(s).digest('hex').slice(0,20);
function loadIndex(file){
 const s=fs.readFileSync(file,'utf8');
 assert(s.startsWith(prefix),'更新索引无效');
 const issues=JSON.parse(s.slice(prefix.length));
 assert(Array.isArray(issues)&&issues.every((i,n)=>/^\d{4}-\d\d-\d\d$/.test(i.date)&&Number.isSafeInteger(i.number)&&(!n||i.date<issues[n-1].date)),'往期数据不完整');
 return issues;
}
async function build(browser,root,note,init=false){
 const data=edit(note);
 const image=checkImage(note.image);
 const dir=path.join(root,'updates'),index=path.join(dir,'issues.js');
 const issues=init?[]:loadIndex(index);
 const last=issues[0];
 const today=new Date(Date.now()+8*3600*1000).toISOString().slice(0,10);
 assert(data.date<=today,'公告日期超过北京时间');
 if(last&&data.date<last.date)throw Error('最新公告日期倒退，保留已发布版本');
 const revision=sha(JSON.stringify(data)+sha(note.body.normalize('NFKC').replace(/\s+/g,'')));
 const sameDay=data.date===last?.date;
 const number=sameDay?last.number:(last?.number||5)+1;
 const entry={...data,number,revision,hasSource:true};
 console.log('Verified announcement',entry.date,entry.sections.length,'sections',image.length,'bytes');
 const current=sameDay&&revision===last.revision;
 if(current&&process.env.GITHUB_EVENT_NAME==='schedule')return false;
 const brand=fs.readFileSync(path.join(root,'brand.jpg'));
 const {cover,poster}=await render(browser,entry,brand);
 if(current)return false;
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
 const {chromium}=require('playwright-core');
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true});
 try{
  let note;
  for(let i=0;i<3;i++){
   try{note=await collect(browser);break}
   catch(error){if(i===2)throw error;console.warn('Public announcement unavailable, retrying');await delay(5000*(i+1))}
  }
  const changed=await build(browser,path.join(__dirname,'../..'),note);
  console.log(changed?'New edition ready':'Already current, no write');
 }finally{await browser.close()}
}
module.exports={build,loadIndex};
if(require.main===module)main().catch(err=>{console.error(err);process.exitCode=1});
