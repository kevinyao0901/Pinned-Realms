const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {createCanvas}=require('@napi-rs/canvas')
const read=file=>fs.readFileSync(path.join(__dirname,'../src',file),'utf8')
const load=(file,id)=>Function(read(file)+'\nreturn '+id)()
const harborBook=load('harbor-book.js','harborBook')
const harborErrand=load('errand-rule.js','harborErrand')
const drawCampToken=load('camp-art.js','drawCampToken')
const stories=JSON.parse(read('camp-stories.json'))
const labels=JSON.parse(read('camp-ui.json'))

for(const lang of ['en','zh']){
  const storiesForLanguage=stories[lang]
  assert.equal(storiesForLanguage.length,4)
  assert.equal(labels[lang].effect.length,2)
  assert.equal(labels[lang].night.length,2)
  const titles=new Set(),echoes=new Set()
  for(const pair of storiesForLanguage){
    assert.equal(pair.length,2)
    for(const story of pair){
      for(const key of ['title','scene','win','loss','question'])assert(story[key].trim())
      assert.notEqual(story.win,story.loss)
      titles.add(story.title)
      assert.equal(story.choices.length,2)
      assert.notEqual(story.choices[0].say,story.choices[1].say)
      assert.notEqual(story.choices[0].answer,story.choices[1].answer)
      for(const {say,answer,echo} of story.choices){
        assert(say.trim()&&answer.trim()&&echo.trim())
        echoes.add(echo)
      }
    }
  }
  assert.equal(titles.size,8)
  assert.equal(echoes.size,16)
}

const disk=new Map()
const storage={getItem:key=>disk.get(key)??null,setItem:(key,v)=>disk.set(key,v)}
const hasLetter=turns=>turns.every((row,i)=>harborErrand(i,row).met)
const open=hero=>harborBook(hero,()=>storage,hasLetter)
const key=hero=>'ModelWars.Riverside.v1.'+hero
const score={users:[12,32,56,94],held:15,posts:2,crown:8}
const legacy={answer:1,users:31,won:true,posts:2,held:15,crown:8,aid:false}
const oldSave={turns:[legacy],pending:null,archive:[[legacy,legacy,legacy],null]}
const picks=turns=>turns.map(row=>row.camp)

for(let hero=0;hero<4;hero++){
  let book=open(hero)
  assert(!book.camp(1),'a battle must come first')
  for(const choices of [[0,1],[1,0]]){
    const high=choices[0]===0
    for(let leg=0;leg<3;leg++){
      assert(book.answer(high?0:1))
      assert(!book.camp(0),'no changing supplies after the next date')
      assert(book.settle(high?score:{...score,held:0,posts:0,crown:0},leg!==1,true))
      if(leg===2){assert(!book.camp(1));break}
      const before=book.affinity(),stale=open(hero),choice=choices[leg]
      for(const bad of [-1,2,.5,false,null,'1',undefined])assert(!book.camp(bad))
      assert(book.camp(choice))
      assert.equal(book.affinity(),before,'the supply decision is optional')
      assert(!book.camp(choice)&&!book.camp(1-choice),'no double confirmation')
      assert(!stale.camp(1-choice)&&stale.stale(),'an older tab cannot replace an answer')
      book=open(hero)
      assert.equal(book.view().turns[leg].camp,choice)
      assert(!book.camp(1-choice),'reload keeps the choice locked')
    }
    const slot=high?0:1
    assert.equal(book.ending(),slot)
    assert(book.replay())
    book=open(hero)
    assert.deepEqual(picks(book.view().archive[slot]),[...choices,undefined])
    assert(book.hasCamp(),'replay retains the unlocked artwork')
    assert(!book.camp(0),'a replay starts without supplies')
  }
  // Missing an errand in a later high-rapport run keeps the letter and its own nights.
  for(let leg=0;leg<3;leg++)assert(book.answer(0)&&book.settle({...score,crown:0},true,true))
  assert.equal(book.ending(),0)
  assert.deepEqual(picks(book.view().turns),[undefined,undefined,undefined])
  assert.deepEqual(book.view().archive.map(picks),[[0,1,undefined],[1,0,undefined]])
}

disk.set(key(0),JSON.stringify(oldSave))
const legacyBook=open(0)
assert.deepEqual(legacyBook.view(),oldSave)
assert(legacyBook.answer(0)&&!legacyBook.camp(0)&&legacyBook.settle(score,true,false))
assert(legacyBook.camp(1))
assert.deepEqual(picks(open(0).view().turns),[undefined,1])
assert.deepEqual(open(0).view().archive,oldSave.archive)
for(const raw of ['{',JSON.stringify({...oldSave,turns:[{...legacy,camp:2}]})]){
  disk.set(key(0),raw)
  const repaired=open(0)
  assert.equal(repaired.view().turns.length,0)
  assert.equal(disk.get(key(0)),raw,'reading alone does not replace the active save')
  assert(repaired.persistent()&&repaired.answer(0))
  assert.equal(disk.get(key(0)+'.damaged'),raw)
  assert.equal(open(0).view().pending,0)
}
const blocked=harborBook(2,()=>{throw Error('storage blocked')})
assert(!blocked.persistent()&&blocked.answer(0)&&blocked.settle(score,false,true)&&blocked.camp(1))
assert.equal(blocked.view().turns[0].camp,1)

// Check the actual raster, independently of font libraries and PNG compression.
for(const size of [100,320]){
  const interiors=[]
  for(let i=0;i<8;i++){
    const g=createCanvas(size,size).getContext('2d')
    g.scale(size/160,size/160)
    const before=[g.lineCap,g.lineJoin,g.lineWidth,g.getTransform().a]
    drawCampToken(g,i>>1,i%2)
    assert.deepEqual([g.lineCap,g.lineJoin,g.lineWidth,g.getTransform().a],before)
    const {data}=g.getImageData(0,0,size,size)
    const alpha=(x,y)=>data[(y*size+x)*4+3]
    for(const x of [0,size-1])for(const y of [0,size-1])assert.equal(alpha(x,y),0)
    assert.equal(alpha(size/2,size/2),255)
    const center=Buffer.from(g.getImageData(size/4,size/4,size/2,size/2).data)
    assert(!interiors.some(prev=>prev.equals(center)),'each token has a distinct center')
    interiors.push(center)
  }
}
console.log('Campfire checks passed: 8 stories, 16 echoes per language, choices, archives, old and damaged saves, 16 token renders')
