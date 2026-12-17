const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs')
const paper=require('../skills/paper-reading/scripts/read.js'),progress=require('../skills/research-brief/scripts/progress.js')
const deck=require('../skills/journal-deck/scripts/deck.js'),pair=require('../skills/paired-study/scripts/paired.js'),bio=require('../skills/bio-results/scripts/results.js')
const file=n=>fs.readFileSync('examples/'+n,'utf8')
test('retain page and negative finding, no claims from references',()=>{
 let d=paper.parse('[Page 2]\nTitle\nMethods\nPaired.\nResults: No change.\nReferences\nLimitations: fake')
 assert.equal(d.cards[2].body,'No change.');assert.equal(d.cards[2].ref,'p.2 · L5');assert.equal(d.cards[3].quote,'')
})
test('empty or unstructured source',()=>{
 assert.throws(()=>paper.parse(''));assert.throws(()=>deck(paper.parse('只有一个标题')))
})
test('notes and editable slides for both modes',async()=>{
 for(const d of [paper.parse(file('paper.md')),progress(file('progress.md'))]){
  assert.ok(d.cards.every(c=>c.quote&&c.ref));assert.ok(paper.md(d).includes('L'))
  let zip=await deck(d).write({outputType:'nodebuffer'})
  assert.equal(zip.slice(0,2).toString(),'PK');assert.ok(zip.includes(Buffer.from('ppt/notesSlides/notesSlide6.xml')))
 }
})
test('exact two-sided, all ties and an extreme imbalance',()=>{
 let r=pair(file('pairs.csv'));assert.equal(r.delta,.25);assert.ok(Math.abs(r.p-.375)<1e-10)
 assert.equal(pair('id,before,after\na,1,1').p,1)
 assert.equal(pair('id,before,after\na,1,0\nb,1,0').p,.5)
 assert.ok(pair('id,before,after\n'+Array.from({length:4000},(_,i)=>i+',1,0').join('\n')).p<1e-6)
})
test('bad pair IDs and missing values',()=>{
 for(let bad of ['a,0,1\na,1,0','a,1,','a,3,0'])assert.throws(()=>pair('id,before,after\n'+bad))
})
test('BH, ties, labels and format',()=>{
 const rows=bio.analyze('gene,log2FC,pvalue\na,-1,.01\nb,2,.01\nc,0,.9')
 assert.deepEqual(rows.map(r=>r.q),[.015,.015,.9]);assert.deepEqual(rows.map(r=>r.dir),[-1,1,0])
 const b=bio.analyze(file('results.csv'));assert.equal(bio.plot(b).split('<circle').length,181);assert.equal(bio.csv(b).split('\n').length,181)
})
test('invalid table, zero p and wrong thresholds',()=>{
 for(let bad of ['a,1,0','a,,.1','<svg>,1,.1','a,1,1.4','a,1,.2\na,1,.4'])assert.throws(()=>bio.analyze('gene,log2FC,pvalue\n'+bad))
 assert.throws(()=>bio.analyze(file('results.csv'),0,-1))
})
