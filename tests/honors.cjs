function checkHonorBook(src){
  const create=eval(src+'\n;makeHonorBook')
  function assert(value,msg){if(!value)throw Error(msg)}
  const book=create({earned:256,wear:[6,2,-1,'x'],next:[4,2,1,13]})
  assert(book.total()===0&&book.data.wear.every(n=>n<0),'invalid storage')
  assert(!book.wear(0,1)&&!book.choose(0,2),'no unearned or foreign colors')
  for(let n=0;n<8;n++){
    const i=n>>1
    assert(book.choose(i,n)&&book.begin(i),'take the task')
    assert(!book.choose(i,n^1),'no switching after start')
    const trigger=['','aid','cast','summon','','flank','breach','cast'][n]
    assert(!book.observe(trigger,(i+1)%4),'another army does not count')
    if(trigger)assert(book.observe(trigger,i),'correct action')
    else{
      assert(!book.sample(1,11.99),'unfinished')
      assert(book.sample(2,12),'all counts reached')
    }
    assert(!book.sample(2,34)&&!book.observe(trigger,i),'once per battle')
    assert(book.read().complete&&book.has(n)&&book.total()===n+1,'unlocked')
    assert(book.wear(i,n)&&book.wear(i,-1),'optional appearance')
    book.reset()
    assert(!book.read()&&book.has(n),'honors retained')
  }
  const restored=create(JSON.parse(JSON.stringify(book.data)))
  assert(restored.total()===8,'persistent')
  restored.choose(0,1);restored.begin(0)
  assert(restored.observe('aid',0)&&!restored.read().fresh&&restored.data.wear[0]===-1,'earned replay does not override a choice')
  const novice=create()
  novice.begin(3);novice.observe('breach',3)
  assert(novice.data.next[3]===7&&novice.data.wear[3]===6,'suggest next and fly first')
  novice.reset();novice.begin(3);novice.observe('cast',3)
  assert(novice.data.wear[3]===6,'preserve equipped flag')
}
checkHonorBook(require('node:fs').readFileSync('src/commission.js','utf8'))
console.log('Royal honors verified')
