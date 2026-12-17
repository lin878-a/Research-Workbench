(function(root){
function build(d){
 if(!d||typeof d.title!=='string'||!d.title.trim()||!Array.isArray(d.cards)||d.cards.length>30||!d.cards.some(c=>c.body?.trim()))throw Error('需要标题和至少一页有内容的提纲。')
 const P=typeof module==='undefined'?PptxGenJS:require('pptxgenjs')
 const p=new P();p.layout='LAYOUT_WIDE';p.author='Research Workbench';p.title=d.title
 const ink='182E32',green='006F61',light='F9F7F0',accent='C4F18C'
 const units=s=>Array.from(s).reduce((v,t)=>v+(t.charCodeAt(0)>255?1:.61),0)
 function add(s,t,y,h,size,color,bold=false,x=.88,w=11.5){
   s.addText(t,{x,y,w,h,fontSize:size,fontFace:'Microsoft YaHei',bold,color,margin:0,valign:'middle',fit:'shrink',breakLine:false})
 }
 if(units(d.title)>100)throw Error('请缩短汇报标题。')
 const title=p.addSlide();title.background={color:ink}
 add(title,d.kind||'文献汇报',.76,.52,20,accent,true)
 add(title,d.title,1.6,3.9,units(d.title)>50?32:42,'FFFFFF',true)
 add(title,d.synthetic?'合成示例   /   仅供演示':'Research Workbench',6.3,.4,15,'CFDED6')
 title.addNotes(d.title)
 d.cards.forEach((c,i)=>{
   for(const k of ['label','body','quote','ref','cue'])if(typeof c[k]!=='string')throw Error('提纲缺少字段 '+k)
   if(units(c.body)>190||units(c.label)>32||units(c.ref)>45)throw Error('请缩短第 '+(i+1)+' 页的标题、正文或出处。')
   const s=p.addSlide();s.background={color:light}
   add(s,(d.synthetic?'合成示例    /    ':'')+(d.kind||'文献汇报'),.55,.36,14,green,true)
   add(s,String(i+1).padStart(2,'0'),.55,.36,16,green,true,11.85,.8)
   add(s,c.label,1.1,1.15,32,ink,true)
   add(s,c.body||'材料未说明，待补充',2.4,3.32,units(c.body)>100?22:27,ink)
   const ref=c.quote&&c.ref?c.ref+(c.body===c.quote?'   ·   原文摘录':'   ·   编辑稿，请核对原文'):'待核对来源'
   add(s,ref,6.35,.44,14,green)
   s.addNotes([c.cue,'原文 '+(c.ref||'未定位'),c.quote||'资料未提供'].join('\n'))
 })
 return p
}
root.deck=build
if(typeof module!=='undefined'){
 module.exports=build
 if(require.main===module){
 const fs=require('node:fs'),[file,out]=process.argv.slice(2)
 if(!out||!out.endsWith('.pptx')||fs.existsSync(out))throw Error('请指定新的 .pptx 文件名')
 build(JSON.parse(fs.readFileSync(file,'utf8'))).writeFile({fileName:out}).catch(e=>{console.error(e);process.exitCode=1})
 }
}
})(globalThis)
