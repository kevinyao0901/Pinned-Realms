const fs=require('node:fs'),path=require('node:path')
const code=fs.readFileSync(path.join(__dirname,'../src/muster-plan.js'),'utf8')
const parts=Function(code+'\nreturn [paradeField,paradePick,paradeSession]')()
function verifyMuster(field,pick,session){
  const assert=(x,m)=>{if(!x)throw Error(m)}
  let n=0
  for(const [w,h] of [[220,128],[259,152],[280,276],[334,390],[366,256],[480,142],[680,330],[821,405],[930,320]]){
    for(let hero=0;hero<4;hero++)for(let j=0;j<3;j++)for(const t of [0,1,2,3,4,5,6,7,9]){
      const plan=field(w,h,hero,j,t),[a,b]=plan.goal
      assert(plan.pawns.every(p=>p.x>plan.r&&p.x<w-plan.r&&p.y>plan.r&&p.y<h-plan.r),'outside training ground')
      assert(pick(plan,a,b).perfect&&pick(plan,b,a).perfect,'no solution')
      const all=pick(plan,{x:0,y:0},{x:w,y:h})
      assert(all.wrong>0&&!all.perfect,'do not select everything')
      const solo=pick(plan,a,a)
      assert(!solo.perfect,'no empty pass')
      n++
    }
  }
  const s=session()
  for(let j=0;j<3;j++){
    const f=field(390,280,2,j,2),[a,b]=f.goal
    s.down(8,a);s.down(9,b);s.up(8,b,f)
    assert(!s.pos().result&&!s.pos().armed,'second pointer must cancel')
    s.down(2,a);s.up(2,a,f)
    assert(s.pos().armed,'tap once')
    s.cancel();assert(!s.pos().armed,'cancel')
    s.down(1,a)
    if(j===1){s.up(1,a,f);s.down(4,b);s.up(4,b,f)}
    else s.up(1,b,f)
    assert(s.pos().result.perfect&&s.pos().stage===j,'pass')
    s.cancel();assert(s.advance(),'retain progress on resize')
  }
  assert(!s.pos().result&&s.pos().stage===0&&s.pos().attempts===0,'replay')
  return n
}
console.log('Muster settings checked',verifyMuster(...parts))
