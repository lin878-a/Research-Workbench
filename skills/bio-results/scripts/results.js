(function(root){
function analyze(s,alpha=.05,min=1){
 const [head,...lines]=s.trim().split(/\r?\n/)
 if(!/^gene[,\t]log2fc[,\t]pvalue$/i.test(head.trim())||!lines.length||lines.length>50000)throw Error('需要 gene,log2FC,pvalue 表头和 1 至 50000 行完整检验结果。')
 if(!(alpha>0&&alpha<=1&&min>=0&&Number.isFinite(min)))throw Error('检查显著性阈值和效应量阈值。')
 const seen=new Set()
 const rows=lines.map((l,i)=>{
  const a=l.trim().split(/[,\t]/).map(s=>s.trim()),[gene,x,p]=a
  if(a.length!==3||!/^\w[\w.:+-]*$/.test(gene)||seen.has(gene)||!a.slice(1).every(z=>/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(z)&&Number.isFinite(+z))||+p<=0||+p>1)throw Error('请检查第 '+(i+2)+' 行的标识、重复项、效应量和原始 P 值（须大于 0 且不超过 1）。')
  seen.add(gene);return {gene,x:+x,p:+p}
 }).sort((a,b)=>a.p-b.p)
 let q=1
 for(let j=rows.length-1;j>=0;j--){
  const r=rows[j];r.q=q=Math.min(q,r.p*rows.length/(j+1))
  r.dir=q<=alpha&&Math.abs(r.x)>=min?Math.sign(r.x):0
 }
 return rows
}
function csv(rows){return ['gene,log2FC,pvalue,padj_BH,direction',...rows.map(r=>[r.gene,r.x,r.p,r.q,r.dir].join(','))].join('\n')}
function plot(rows,a=.05,b=1){
 const max=Math.max(1,b,...rows.map(r=>Math.abs(r.x)))*1.1,high=Math.max(1,-Math.log10(a),...rows.map(r=>-Math.log10(r.q)))*1.1
 const x=v=>375+v/max*303,y=q=>342+Math.log10(q)/high*278
 const points=rows.slice().reverse().map(r=>'<circle cx="'+x(r.x)+'" cy="'+y(r.q)+'" r="4" fill="'+(r.dir===1?'#b04c31':r.dir===-1?'#01756b':'#b3bebb')+'"><title>'+r.gene+' · '+r.x+' · BH '+r.q.toPrecision(3)+'</title></circle>').join('')
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 405" width="720" height="405" font-family="sans-serif" fill="#203633" font-size="15"><rect width="720" height="405" fill="#fff"/><text x="65" y="32">−log10 (BH adjusted P)</text><text x="600" y="32">n = '+rows.length+'</text><path d="M70 55V342H690" fill="none" stroke="#57716e"/><path stroke-dasharray="5 5" stroke="#9ba5a2" d="M70 '+y(a)+'H690 M'+x(-b)+' 55V342 M'+x(b)+' 55V342"/><text x="8" y="72">'+high.toFixed(1)+'</text><text x="45" y="343">0</text><text x="62" y="367">−'+max.toFixed(1)+'</text><text x="660" y="367">'+max.toFixed(1)+'</text><text x="370" y="367">0</text><text x="333" y="395">log2 FC</text>'+points+'</svg>'
}
root.Bio={analyze,csv,plot}
if(typeof module!=='undefined'){module.exports=root.Bio;if(require.main===module){
 const fs=require('node:fs'),r=analyze(fs.readFileSync(process.argv[2],'utf8'));console.log(process.argv.includes('--svg')?plot(r):csv(r))
}}
})(globalThis)
