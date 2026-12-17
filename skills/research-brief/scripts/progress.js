(function(root){
 const spec=[
  ['研究目标','研究目标|目标|goal|objective','本次需要团队决定什么？'],
  ['当前进展','已完成|进展|当前进展|progress|done','区分完成、正在进行和计划中的事项。'],
  ['可核查的证据','证据|结果|数据|evidence|results?','指出产物和分母，说明复核范围。'],
  ['阻碍与风险','风险|阻碍|局限|risks?|blockers?','哪一项缺口会改变当前判断？'],
  ['下一步','下一步|计划|next steps?|plan','材料里是否写清了负责人、期限和验收条件？']
 ]
 const paper=typeof module==='undefined'?root.Paper:require('../../paper-reading/scripts/read.js')
 root.progress=text=>paper.parse(text,spec,'科研进展')
 if(typeof module!=='undefined'){
   module.exports=root.progress
   if(require.main===module)console.log(JSON.stringify(root.progress(require('node:fs').readFileSync(process.argv[2],'utf8')),null,2))
 }
})(globalThis)
