const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const read=name=>fs.readFileSync(path.join(__dirname,'../src',name),'utf8')
const harborBook=Function(read('harbor-book.js')+'\nreturn harborBook')()
const copy=JSON.parse(read('harbor-ui.json'))
function memory(){
  const data=new Map()
  return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),data}
}
const disk=memory(),open=i=>harborBook(i,()=>disk)
const score=(extra={})=>({users:[21,46,39,62],posts:0,held:0,crown:0,...extra})
const fresh={turns:[],pending:null,archive:[null,null]}
const names={en:new Set(),zh:new Set()}
for(let hero=0;hero<4;hero++){
  const story=JSON.parse(read('tryst-'+hero+'.json'))
  let book=open(hero)
  assert.deepEqual(book.view(),fresh,'stories are per chancellor')
  assert.equal(book.affinity(),22)
  assert(!book.answer(2)&&!book.answer(-1)&&!book.answer(.5))
  assert(!book.settle(score(),true,false)&&!book.replay())
  // Three bold answers alone give 79. The very same dialogue with one
  // capture gives 81, the next reachable score above the 80-point gate.
  for(const branch of [1,0]){
    for(let n=0;n<3;n++){
      assert(book.answer(0))
      book=open(hero)
      assert.equal(book.view().pending,0)
      assert.equal(book.view().turns.length,n,'a date cannot clear a battle')
      assert(!book.answer(1)&&!book.replay())
      const battle=score({posts:branch===0&&n===2?1:0})
      assert(book.settle(battle,n===0,n===1),'losses also count')
      assert(!book.settle(battle,true,true),'a battle cannot be counted twice')
      book=open(hero)
      const record=book.view().turns[n]
      assert.equal(record.users,battle.users[hero])
      assert.equal(record.won,n===0)
      assert.equal(record.aid,n===1)
      assert.equal(book.view().pending,null)
      if(n<2)assert.equal(book.view().archive[branch],null)
    }
    assert.equal(book.affinity(),branch?79:81)
    assert.equal(book.ending(),branch)
    assert.deepEqual(book.view().archive[branch],book.view().turns)
    assert(!book.answer(0)&&!book.settle(score(),false,false))
    for(const lang of ['en','zh']){
      const title=copy[lang].dateNames[hero*2+branch],t=story[lang]
      assert(title.trim()&&t[branch?'friend':'vow'].trim())
      assert.equal(t.dates.length,4)
      for(const date of t.dates){
        const line=date.options[branch]
        assert(line.say.trim()&&line.answer.trim()&&line.echo.trim())
      }
      assert.equal(t[branch?'ordinary':'after'].length,3)
      names[lang].add(title)
    }
    assert(book.replay())
    book=open(hero)
    assert.equal(book.view().turns.length,0)
    assert.equal(book.affinity(),22)
    assert.equal(book.ending(book.view().archive[branch]),branch)
  }
  assert.deepEqual(book.view().archive.map(turns=>book.ending(turns)),[0,1])
}
assert.equal(names.en.size,8);assert.equal(names.zh.size,8)
assert.equal(disk.data.size,4)
{
  const a=open(1),b=open(1)
  assert(a.answer(1)&&!b.answer(0)&&b.stale())
  const pending=open(1)
  assert(!a.settle(score({posts:-1}),true,false))
  assert(a.settle(score({posts:3,held:14.99,crown:7.99}),true,false))
  assert.equal(a.affinity(),39,'one capture bonus, both clocks below threshold')
  assert(!pending.settle(score(),false,true)&&pending.stale())
  assert(!b.answer(0)&&!b.settle(score(),true,false))
  const resumed=open(1)
  assert.deepEqual(resumed.view().turns,[{answer:1,users:46,won:true,posts:3,held:14,crown:7,aid:false}])
  for(let n=0;n<2;n++){
    assert(resumed.answer(1)&&resumed.settle(score({posts:1,held:15,crown:8}),false,false))
  }
  assert.equal(resumed.affinity(),81,'three quieter answers and shared work')
  assert.equal(open(1).ending(),0)
  disk.data.clear()
  assert(!resumed.replay()&&resumed.stale(),'a cleared save must not be resurrected')
}
{
  const noStore=harborBook(0,()=>{throw Error('storage blocked')})
  const quota=harborBook(0,()=>({getItem:()=>null,setItem(){throw Error('quota')}}))
  for(const book of [noStore,quota]){
    for(let n=0;n<3;n++)assert(book.answer(1)&&book.settle(score(),false,false))
    assert(!book.persistent()&&!book.stale())
    assert(book.replay()&&book.view().archive[1].length===3)
  }
  for(const value of ['{',JSON.stringify({...fresh,pending:3}),JSON.stringify({...fresh,turns:[{}]})]){
    const bad=harborBook(2,()=>({getItem:()=>value}))
    assert.deepEqual(bad.view(),fresh,'invalid progress cannot unlock a chapter')
  }
}
console.log('Riverside checks passed: four saves, eight endings, battle gates, rapport, replay and storage conflicts')
