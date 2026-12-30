const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const src=fs.readFileSync(path.join(__dirname,'../src/errand-rule.js'),'utf8')
const [errand,tempo]=Function(src+'\nreturn [harborErrand,harborTempo]')()

// Preserve a complete set of promises across a replay of the same ending.
const read=name=>fs.readFileSync(path.join(__dirname,'../src',name),'utf8')
const book=Function(read('harbor-book.js')+'\nreturn harborBook')()
const hasLetter=rows=>rows.every((r,i)=>errand(i,r).met)
const memory=new Map(),storage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)}
for(let hero=0;hero<4;hero++){
  const saves=()=>book(hero,()=>storage,hasLetter)
  for(const complete of [true,false]){
    const save=saves()
    for(let j=0;j<3;j++){
      assert(save.answer(0))
      assert(save.settle({users:[50,50,50,50],posts:complete?2:1,held:15,crown:8},true,true))
    }
    assert.equal(hasLetter(save.view().turns),complete)
    assert.equal(save.ending(),0)
    assert(save.replay())
    assert(hasLetter(saves().view().archive[0]))
  }
  for(const locale of ['zh','en']){
    const lines=JSON.parse(read('errands.json'))[locale][hero]
    for(const type of ['ask','met','miss'])assert.equal(lines[type].length,3)
    assert.equal(new Set(Object.values(lines).flat()).size,9)
  }
}
const live=Object.freeze({users:[47,43,32,25],seconds:31.2,held:14.999,posts:1,crown:7.999})
const row=Object.freeze({answer:1,users:47,won:false,aid:true,held:15,posts:2,crown:8})
for(const [leg,key,goal] of [[0,'held',15],[1,'posts',2],[2,'crown',8]]){
  const yes={value:goal,goal,met:true},no={value:0,goal,met:false}
  assert.deepEqual(errand(leg,live),{value:goal-1,goal,met:false})
  assert.deepEqual(errand(leg,row),yes)
  assert.deepEqual(errand(leg,{[key]:goal+11}),yes)
  for(const n of [NaN,Infinity,-1,undefined,null,true,String(goal)])
    assert.deepEqual(errand(leg,{...row,[key]:n}),no)
  assert.deepEqual(errand(leg,null),no)
}
assert.deepEqual(errand(1,{posts:2.5}),{value:0,goal:2,met:false})
for(const leg of [null,undefined,'1',-1,1.5,3,NaN])
  assert.deepEqual(errand(leg,row),{value:0,goal:0,met:false})
assert.deepEqual(tempo('calm'),{speed:.7,delay:12,assist:true})
for(const mode of ['standard','CALM','other',undefined,null,0])
  assert.deepEqual(tempo(mode),{speed:1,delay:0,assist:false})
console.log('Riverside errands and campaign tempos passed')
