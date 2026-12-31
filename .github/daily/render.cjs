'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),jsQR=require('jsqr');
const read=name=>fs.readFileSync(path.join(__dirname,name));
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function template(data,brand){
 const fields={
  DATE:data.date.replaceAll('-','.'),NUMBER:String(data.number).padStart(2,'0'),DAY:data.date.slice(5).replace('-','.'),
  TITLE:esc(data.headline),DECK:esc(data.deck),ENDING:esc(data.ending), SIZE:Math.min(91,Math.floor(585/Math.max(...data.headline.split('\n').map(t=>t.length)))),
  BRAND:'data:image/jpeg;base64,'+brand.toString('base64'),CONTACT:'data:image/png;base64,'+read('contact.png').toString('base64'),
  STATS:data.stats.map(s=>'<div><b>'+esc(s.value)+'</b>'+esc(s.label)+'</div>').join(''),
  SECTIONS:data.sections.map((s,i)=>'<section><h2><span>'+String(i+1).padStart(2,'0')+'</span>'+esc(s.title)+'</h2>'+
    s.items.map(t=>'<article><strong>'+esc(t.title)+'</strong><p>'+esc(t.text)+'</p></article>').join('')+'</section>').join(''),
  STEPS:data.steps.map((t,i)=>'<div><i>'+(i+1)+'</i>'+esc(t)+'</div>').join('')
 };
 return read('poster.html').toString().replace(/@@([A-Z]+)@@/g,(_,k)=>fields[k]);
}
async function decode(page,url,crop){
 const {bytes,w,h}=await page.evaluate(async({url,crop})=>{
  const pic=new Image();pic.src=url;await pic.decode();
  const {x,y,width:w,height:h}=crop||{x:0,y:0,width:pic.naturalWidth,height:pic.naturalHeight};
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d');ctx.drawImage(pic,x,y,w,h,0,0,w,h);
  return {bytes:btoa(Array.from(new Uint8Array(ctx.getImageData(0,0,w,h).data.buffer),v=>String.fromCharCode(v)).join('')),w,h};
 },{url,crop});
 const qr=jsQR(new Uint8ClampedArray(Buffer.from(bytes,'base64')),w,h);
 if(!qr)throw Error('无法读取成品微信码');
 return qr.data;
}
async function render(browser,data,brand){
 const page=await browser.newPage({viewport:{width:1080,height:1450},locale:'zh-CN'});
 try{
  await page.setContent(template(data,brand));
  await page.addScriptTag({content:read('paint.js').toString()});
  const box=await page.evaluate(async({theme,date})=>{
   await Promise.all([...document.images].map(x=>x.decode()));await document.fonts.ready;
   paint(document.querySelector('canvas'),theme,date);
   const b=document.querySelector('#contact').getBoundingClientRect();
   return {crop:{x:Math.floor(b.x),y:Math.floor(b.y),width:b.width,height:b.height},width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight,
    clipped:[...document.querySelectorAll('h1, .deck, article, .stats b, .end')].some(n=>n.scrollWidth>n.clientWidth+2)};
  },{theme:data.theme,date:data.date});
  assert(box.width===1080&&!box.clipped&&box.height>1700&&box.height<13000,'长图尺寸或文字排版异常');
  const poster=await page.screenshot({fullPage:true,type:'jpeg',quality:95});
  const reference=await decode(page,await page.locator('#contact').getAttribute('src'));
  const decoded=await decode(page,'data:image/jpeg;base64,'+poster.toString('base64'),box.crop);
  assert(reference===decoded,'成品二维码内容不一致');
  console.log(data.date,box.width+'x'+box.height,'poster and QR verified');
  const cover=Buffer.from(await page.locator('canvas').evaluate(c=>c.toDataURL('image/jpeg',0.92).split(',')[1]),'base64');
  return {cover,poster};
 }finally{await page.close()}
}
module.exports={render};
