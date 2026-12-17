// Extract literal passages. Never manufacture a citation to fill a blank.
(function (root) {
  const fields=[
    ['研究问题','研究问题|研究目的|目的|背景|问题|background|purpose|objectives?|aims?|research question|introduction','这项工作试图回答什么问题？'],
    ['研究设计','材料与方法|研究设计|研究方法|方法|对象与方法|methods?|materials and methods|design|participants','谁被纳入，怎样比较，何时测量？'],
    ['主要结果','主要结果|研究结果|结果|发现|results?|findings','分母和效应量如何定义？区分主结果与探索发现。'],
    ['研究局限','研究局限|局限性?|不足|limitations?|caveats?','哪些偏倚或缺失信息会改变判断？'],
    ['讨论与结论','讨论与结论|讨论|结论|启发|discussion|conclusions?|interpretation','作者的推断超出了数据能支持的范围吗？']
  ]
  function parse(text,spec=fields,kind='文献汇报'){
    if(typeof text!=='string'||!text.trim())throw Error('请先粘贴一段材料。')
    if(text.length>600000)throw Error('材料超过 60 万字符，请先提取相关章节。')
    const lines=text.replace(/\r\n?/g,'\n').split('\n')
    let active=-1,title='',page=0
    const groups=spec.map(()=>[])
    const patterns=spec.map(f=>new RegExp('^(?:'+f[1]+')(?:\\s*[：:]\\s*|\\s*[.。]\\s+|$)','i'))
    for(let i=0;i<lines.length;i++){
      let s=lines[i].trim()
      if(!s)continue
      const p=s.match(/^\[Page (\d+)\]$/i)
      if(p){page=+p[1];continue}
      const clean=s.replace(/^#{1,6}\s*/,'').replace(/^\d+(?:\.\d+)*[.、]?\s+/,'')
      if(/^(references|参考文献|acknowledg(e)?ments?)[:：]?$/i.test(clean))break
      const k=patterns.findIndex(re=>re.test(clean))
      if(k>=0){active=k;s=clean.replace(patterns[k],'').trim()}
      else if(!title&&active<0){title=clean;continue}
      else if(/^#/.test(s)){active=-1;continue}
      if(active>=0&&s)groups[active].push({s,line:i+1,page})
    }
    const cards=spec.map(([label,,cue],i)=>{
      const hit=groups[i][0]
      if(!hit)return {label,body:'',quote:'',ref:'',cue}
      let quote=hit.s
      if(quote.length>180)quote=quote.match(/^.{18,176}?[。！？]|^.{18,176}?[.!?](?=\s)/u)?.[0]||quote.slice(0,174)
      return {label,body:quote+(quote.length<hit.s.length?'…':''),quote,ref:(hit.page?'p.'+hit.page+' · ':'')+'L'+hit.line,cue}
    })
    return {version:1,kind,synthetic:/合成示例|虚构的阅读|合成记录/.test(text),title:(title||kind).slice(0,90),cards}
  }
  function md(d){
    return ['# '+d.title,d.kind+(d.synthetic?' · 合成示例':''),...d.cards.map(c=>'## '+c.label+'\n\n'+(c.body||'待补充')+'\n\n'+(c.quote?'> '+c.ref+' '+c.quote:'出处待核')+'\n\n讲者提示　'+c.cue)].join('\n\n')+'\n'
  }
  root.Paper={parse,md}
  if(typeof module!=='undefined'){
    module.exports=root.Paper
    if(require.main===module)console.log(JSON.stringify(parse(require('node:fs').readFileSync(process.argv[2],'utf8')),null,2))
  }
})(globalThis)
