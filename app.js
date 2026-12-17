'use strict'
const $=id=>document.getElementById(id)
const src=$('source'),out=$('out'),actions=$('actions'),tabs=[...document.querySelectorAll('nav button')]
const configs=[
 ['JOURNAL CLUB','把一篇论文讲清楚','对照原文改提纲，带着讲者备注去组会。','标题下按研究问题、方法、结果、局限、讨论分行。支持 Word 文档、TXT、MD 和本工具的 JSON。','$paper-reading 精读 paper.pdf，再用 $journal-deck 制作中文组会汇报，附逐页讲稿、出处和待核问题。'],
 ['PROJECT REVIEW','这次组会，讨论什么？','从进度记录中整理已完成的工作和需要讨论的决定。','第一行写标题，目标、进展、证据、风险、下一步分别另起一行。','$research-brief 阅读 progress.md，区分进展、证据和待决问题。用 $journal-deck 输出可编辑 PPT。'],
 ['PAIRED DATA','前后两次，谁改变了判断？','按同一对象的两次记录，比较二分类结果。','使用 id,before,after 三列。每人一行，前后两次分别填 0 或 1。','$paired-study 检查 pairs.csv，报告配对变化和精确 McNemar 检验，说明适用条件。'],
 ['BIOINFORMATICS','从结果表到火山图','对已有差异分析结果进行多重检验校正，查看效应方向。','使用 gene,log2FC,pvalue 三列，导入全部检验的原始 P 值。红色上调，绿色下调，灰色未达阈值。','$bio-results 用 results.csv 生成 BH 校正表和火山图，说明阈值及局限。']
]
const states=samples.map(text=>({text,sample:true,index:0}))
let mode=0,S
function btn(parent,t,fn,cls=''){
 const b=document.createElement('button');b.textContent=t;b.className=cls;b.onclick=async()=>{try{await fn()}catch(e){$('msg').textContent=e.message}};parent.append(b);return b
}
function save(name,data,type='text/plain;charset=utf-8'){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function note(t){$('msg').textContent=t}
function reset(){S.doc=null;S.index=0;out.textContent='点击左侧按钮，根据当前材料重新生成。';actions.replaceChildren();$('meta').textContent='';note('')}
function edit(parent,label,obj,key,multi=false){
 const l=document.createElement('label'),el=document.createElement(multi?'textarea':'input');l.textContent=label;el.value=obj[key]
 el.oninput=()=>{obj[key]=el.value;S.dirty=true;preview()};l.append(el);parent.append(l)
}
function preview(){
 const d=S.doc,c=d.cards[S.index],p=$('preview')
 p.replaceChildren();const tag=document.createElement('small');tag.textContent=(d.synthetic?'合成示例　':'')+c.label;p.append(tag)
 const h=document.createElement('h2');h.textContent=c.body||'没有匹配段落，选中左侧原文再点「引用选段」。';p.append(h)
 if(c.quote)btn(p,c.ref+(c.quote===c.body?'　查看原文 ↗':'　编辑后请核对 ↗'),()=>{
 const at=src.value.indexOf(c.quote,src.value.split('\n').slice(0,Number(c.ref.split('L').pop())-1).join('\n').length)
 if(at<0){note('未载入对应原文。摘录内容为 '+c.quote);return}
 src.focus();src.setSelectionRange(at,at+c.quote.length);src.scrollTop=Math.max(0,src.scrollHeight*at/src.value.length-65)
 })
 $('meta').textContent=d.cards.filter(x=>x.quote).length+' / '+d.cards.length+' 已定位出处'
}
src.addEventListener('beforeinput',e=>{
 if(S.dirty&&S.doc&&!confirm('修改材料会重新生成提纲，继续吗？'))e.preventDefault()
})
function render(){
 const d=S.doc,c=d.cards[S.index];out.innerHTML='<div id="preview" class="page"></div><div id="selectors"></div>'
 d.cards.forEach((v,i)=>btn($('selectors'),v.label,()=>{S.index=i;render()}).setAttribute('aria-pressed',i===S.index))
 edit(out,'汇报标题',d,'title');edit(out,'本页内容',c,'body',true);edit(out,'讲者备注',c,'cue')
 preview();actions.replaceChildren()
 btn(actions,'引用选段',()=>{
 const q=src.value.slice(src.selectionStart,src.selectionEnd).trim()
 if(!q||q.length>180)return note('请在原始材料中选中 1 至 180 个字。')
 c.quote=c.body=q;c.ref='L'+src.value.slice(0,src.value.indexOf(q,src.selectionStart)).split('\n').length;S.dirty=true;note('已替换摘录。');render()
 })
 btn(actions,'笔记',()=>save('notes.md',Paper.md(d)))
 btn(actions,'存档',()=>save('outline.json',JSON.stringify({...d,source:src.value},null,2)))
 btn(actions,'导出 PPTX ↓',async()=>{
 if(d.cards.some(x=>!x.body.trim())&&!confirm('有章节缺失。要保留待补充标记并导出吗？'))return
 await deck(d).writeFile({fileName:'Research-brief.pptx'});note('已生成 PPTX，讲者备注含原文摘录。')
 },'primary')
}
function run(rebuild=true){
 try{
 note('');actions.replaceChildren();$('sourceLabel').textContent=S.sample?'合成示例':'原始材料'
 if(mode<2){
 if(!S.doc||rebuild){S.doc=mode?progress(src.value):Paper.parse(src.value);S.doc.synthetic=S.sample||/合成示例|虚构的阅读/.test(src.value);S.index=0;S.dirty=false}
 render()
 }else if(mode===2){
 const r=paired(src.value),pct=v=>(v*100).toFixed(1)+'%'
 $('meta').textContent=r.n+' 对观测'
 out.innerHTML='<div class="page"><small>比例变化 · 百分点</small><div class="stat">'+(r.delta>0?'+':'')+(100*r.delta).toFixed(1)+'</div>精确 McNemar 双侧 P '+(r.p<.0001?'&lt; 0.0001':'= '+r.p.toFixed(4))+'</div>'
 for(const [t,v] of [['前',r.before],['后',r.after]])out.innerHTML+='<p>'+t+'　'+pct(v)+'</p><div class="bar"><div style="width:'+pct(v)+'"></div></div>'
 out.innerHTML+='<p>0 → 1　'+r.gain+' 对　　 1 → 0　'+r.loss+' 对</p><small>检验只使用发生变化的配对。需保证不同对象独立，不能据此推断因果。</small>'
 btn(actions,'下载结果 JSON',()=>save('paired.json',JSON.stringify({...r,synthetic:S.sample},null,2)),'primary')
 }else{
 const a=$('alpha').valueAsNumber,b=$('fc').valueAsNumber,r=Bio.analyze(src.value,a,b),svg=Bio.plot(r,a,b)
 $('meta').textContent='共 '+r.length+' 项'
 out.innerHTML=svg+'<p>上调 '+r.filter(x=>x.dir>0).length+'　 下调 '+r.filter(x=>x.dir<0).length+'　 ·　 BH ≤ '+a+'，|log₂ FC| ≥ '+b+'</p><small>悬停查看数值。筛选前已对完整输入进行校正。</small>'
 btn(actions,'下载 SVG',()=>save('volcano.svg',svg,'image/svg+xml'))
 btn(actions,'导出结果 CSV',()=>save('results-BH.csv',Bio.csv(r),'text/csv'),'primary')
 }
 $('sourceLabel').textContent=S.sample?'合成示例':'原始材料'
 }catch(e){reset();note(e.message)}
}
function open(i){
 mode=i;S=states[i];tabs.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 ;['eyebrow','headline','desc','hint','command'].forEach((k,j)=>$(k).textContent=configs[i][j])
 $('target').textContent=['汇报提纲','进展提纲','配对变化','火山图'][i];$('run').textContent=i<2?'生成提纲 →':'分析数据 →'
 $('threshold').hidden=i!==3;$('file').accept=i<2?'.md,.txt,.json,.docx':'.csv,.tsv,.txt'
 src.value=S.text;run(false)
}
tabs.forEach((b,i)=>b.onclick=()=>open(i))
src.oninput=()=>{S.text=src.value;S.dirty=false;S.sample=false;$('sourceLabel').textContent='原始材料';reset()}
$('run').onclick=()=>{if(S.dirty&&S.doc&&!confirm('重新提取将替换手动编辑的提纲。继续吗？'))return;run();if(innerWidth<800&&out.children.length)$('right').scrollIntoView()}
$('sample').onclick=()=>{if((S.dirty||!S.sample)&&src.value&&!confirm('用示例替换当前材料？'))return;S.text=samples[mode];S.sample=true;S.dirty=false;reset();open(mode)}
$('clear').onclick=()=>{if(src.value&&!confirm('清空此页的材料和编辑内容？'))return;src.value='';src.oninput();src.focus()}
$('upload').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 const f=e.target.files[0],current=mode;e.target.value='';if(!f||S.dirty&&!confirm('导入会替换编辑内容，继续吗？'))return
 try{if(f.size>3000000)throw Error('文件超过 3 MB。')
 let t
 if(/\.docx$/i.test(f.name)&&mode<2){
   const zip=await JSZip.loadAsync(await f.arrayBuffer()),xml=zip.file('word/document.xml')
   if(!xml||xml._data.uncompressedSize>9000000)throw Error('请使用较小的 DOCX 正文文档。')
   const doc=new DOMParser().parseFromString(await xml.async('string'),'application/xml')
   t=Array.from(doc.getElementsByTagNameNS('*','p'),p=>Array.from(p.getElementsByTagNameNS('*','t'),x=>x.textContent).join('')).join('\n')
 }else t=await f.text()
 if(mode!==current)return
 if(/\.json$/i.test(f.name)&&mode<2){
 const d=JSON.parse(t);if(d.kind!==['文献汇报','科研进展'][mode])throw Error('请切换到与存档一致的模式。')
 deck(d);src.value=typeof d.source==='string'?d.source:'';S.text=src.value;S.doc=d;S.index=0;S.sample=!!d.synthetic;open(mode)
 }else{if(!/\.(txt|md|csv|tsv|docx)$/i.test(f.name))throw Error('请上传 UTF-8 纯文本或表格。');src.value=t;src.oninput();run()}
 }catch(e){note(e.message)}
}
for(const id of ['alpha','fc'])$(id).oninput=()=>run()
$('help').onclick=()=>{$('copy').textContent='复制任务';$('guide').showModal()}
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('command').textContent);$('copy').textContent='已复制'}catch{$('copy').textContent='请选中文字复制'}}
for(let i=0;i<32;i++){
 let line=''
 for(let x=0;x<340;x+=2)line+=(x?'L':'M')+x+' '+(65+Math.sin(x/48+i/15)*Math.exp(-((x-175)**2)/19000)*52+Math.cos(x/22-i/16)*12).toFixed(1)
 $('wave').innerHTML+='<path stroke="'+(i>25?'#b87243':'#107969')+'" stroke-width=".85" fill="none" d="'+line+'"/>'
}
open(0)
