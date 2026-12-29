const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const source=fs.readFileSync(path.join(__dirname,'../src/docket.js'),'utf8')
const openDocket=vm.runInNewContext(source+'\n;openDocket')
function checkTerm(openDocket){
  function check(value,label){if(!value)throw Error(label)}
  const scores=[0,0,0,0,0]
  for(let hero=0;hero<4;hero++){
    for(let route=0;route<256;route++){
      const term=openDocket(hero)
      const seen=new Set(),record=new Map()
      for(let i=0;i<8;i++){
        const s=term.state(),choice=route>>i&1
        check(s.done===-1&&!seen.has(s.index),'Docket order')
        check(i<4?s.index%2===0:s.echo===record.get(s.index-1),'Echo source')
        seen.add(s.index);record.set(s.index,choice)
        const preview=term.forecast(choice)
        check(term.rule(choice)&&term.state().stats.join()===preview.after.join(),'Preview')
        if(i===3){
          const again=openDocket(hero,term.log())
          check(again.state().stats.join()===term.state().stats.join(),'Restored score')
          check(again.state().index===term.state().index,'Restored index')
        }
      }
      const final=term.state()
      check(final.last.index===hero*2+1,'Last chancellor')
      check(!term.rule(1)&&final.done>=0,'Terminal state')
      scores[final.done]++
    }
  }
  check(scores.every(n=>n>0),'Every ending reachable')
  const game=openDocket(0)
  check(!game.rule(-1)&&!game.rule(2)&&!game.undo(),'Invalid commands')
  check(game.rule(1,true)&&game.state().seals===1,'First seal')
  check(game.undo()&&game.state().seals===2&&game.state().stats.join()==='6,6,5','Refund')
  check(game.rule(1,true)&&game.rule(1,true)&&!game.rule(1,true),'Two seals')
  const saved=game.log(),copy=openDocket(0,saved)
  check(copy.log().join()===saved.join()&&copy.state().seals===0,'Resume seals')
  return scores
}
console.log('All verdicts reached',checkTerm(openDocket))
