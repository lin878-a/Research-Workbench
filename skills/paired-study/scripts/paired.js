(function(root){
function paired(s){
 const [head,...rows]=s.trim().split(/\r?\n/)
 if(!/^id[,\t]before[,\t]after$/i.test(head.trim())||!rows.length||rows.length>100000)throw Error('请使用 id,before,after 表头，1 至 100000 对观测。')
 const seen=new Set(),counts=[0,0,0,0]
 rows.forEach((l,i)=>{
  const a=l.trim().split(/[,\t]/).map(x=>x.trim())
  if(a.length!==3||!a[0]||seen.has(a[0])||!a.slice(1).every(v=>/^[01]$/.test(v)))throw Error('第 '+(i+2)+' 行有重复 ID、缺失值或非 0/1 结果。')
  seen.add(a[0]);counts[2*Number(a[1])+Number(a[2])]++
 })
 const [zero,gain,loss,both]=counts,n=rows.length,m=gain+loss,k=Math.min(gain,loss)
 // Compute relative binomial weights outward from the mode, avoiding factorials.
 let mode=Math.floor(m/2),sum=0,tail=0,w=1
 for(let i=mode;i>=0;i--){sum+=w*(i*2===m?1:2);if(i<=k)tail+=w;w*=i/(m-i+1)}
 return {n,zero,gain,loss,both,before:(loss+both)/n,after:(gain+both)/n,delta:(gain-loss)/n,p:Math.min(1,2*tail/sum)}
}
root.paired=paired
if(typeof module!=='undefined'){module.exports=paired;if(require.main===module)console.log(JSON.stringify(paired(require('node:fs').readFileSync(process.argv[2],'utf8')),null,2))}
})(globalThis)
