const path=require('node:path'),fs=require('node:fs'),vm=require('node:vm')
const read=id=>fs.readFileSync(path.join(__dirname,'../src/'+id+'.js'),'utf8')
const makeTownBook=vm.runInNewContext(read('docket')+'\n'+read('town-book')+'\n;makeTownBook')
function testTownBook(create){
  const assert=(yes,m)=>{if(!yes)throw Error(m)}
  const all=new Array(8).fill(true)
  const none=new Array(8).fill(false)
  for(let lead=0;lead<4;lead++){
    const order=[0,1,2,3].map(n=>((lead+n)%4)*2)
    order.push(...order.slice().reverse().map(i=>i+1))
    for(let id=0;id<8;id++)for(let choice=0;choice<2;choice++){
      const log=order.map(k=>k===id?choice:1-choice)
      const term=create(lead,log,143)
      let trigger=none.slice();trigger[id]=true
      assert(term.complete(),'docket')
      assert(term.sample(5,trigger)===null,'too early')
      let out=term.sample(6,none)
      assert(out&&out.fresh&&out.id===id&&out.choice===choice&&out.code===id*2+choice,'exact choice')
      assert(term.sample(29,trigger)===null,'repeated')
      let other=term.sample(30,all)
      assert(other&&other.id!==id,'independent follow-up')
      assert(term.sample(45,all)===null&&term.sample(53,none),'cooldown')
      assert(!term.sample(80,all)&&term.full()&&term.archive().length===3,'bounded')
      const next=create(lead,log,143,term.archive())
      assert(next.sample(6,all).fresh,'prioritizes unseen')
    }
  }
  const empty=create(0,[],1)
  assert(!empty.complete()&&!empty.sample(12,all),'no ruling')
  assert(!create(0,[0,3,3,3,3,3,3,3],1).complete(),'forged stamp')
  assert(!create(4,[1,1,1,1,1,1,1,1],1).complete(),'bad chancellor')
  const frozen=Object.freeze([0,0,1,1,0,1,0,1])
  const story=create(1,frozen,17,[0,2,1,2,4,100,-1,2.3,'bad'])
  assert(story.archive().join()==='0,1,2,4','archive')
  assert(story.sample(20,all).id===3,'fresh same adviser')
}
testTownBook(makeTownBook);console.log('Town book checked')
