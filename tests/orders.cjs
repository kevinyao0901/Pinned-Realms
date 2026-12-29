const fs=require('node:fs'),path=require('node:path')
const code=['muster-plan.js','muster-daily.js'].map(name=>fs.readFileSync(path.join(__dirname,'../src',name),'utf8')).join('\n')
const parts=Function(code+'\nreturn [musterDay,eightOrders,eightOrderField,paradePick]')()
function checkOrders(dayFor,make,field,pick){
  const assert=(p,text)=>{if(!p)throw Error(text)}
  const edge=Date.UTC(2026,11,29,16)
  assert(dayFor(edge-1)==='2026-12-29'&&dayFor(edge)==='2026-12-30','midnight in China')
  let examined=0
  for(const offset of [0,1,2,29,31,90,100,203,366,589,624,737,820,872]){
    const day=dayFor(edge+offset*86400000)
    const save=new Map(),disk=()=>({getItem:key=>save.get(key),setItem:(k,v)=>save.set(k,v)})
    const game=make(day,disk),other=make(day,disk)
    const rotation=[0,0,0,0]
    for(let i=0;i<8;i++){
      const {level}=game.status()
      assert(JSON.stringify(other.status().level)===JSON.stringify(level),'same day replay')
      rotation[level.team]++
      let exact
      for(const [w,h] of [[199,128],[320,252],[280,180],[450,157],[720,335],[564,275]]){
        const plan=field(w,h,level)
        assert(plan.pawns.every(p=>p.x>plan.r&&p.x<w-plan.r&&p.y>plan.r&&p.y<h-plan.r),'edges')
        assert(plan.pawns.length>plan.friends.length,'decoys')
        exact=pick(plan,...plan.goal)
        assert(exact.perfect&&exact.right===level.total,'solvable')
        examined++
      }
      const score=game.settle(exact)
      assert(score.score===125&&game.settle({right:0,wrong:0})===score,'score only once')
      other.assist()
      const hinted=other.settle(exact)
      assert(hinted.score===100,'hint bonus')
      game.next();other.next()
    }
    const final=game.status()
    assert(final.finished&&final.points===1000&&final.hits===8&&final.longest===8,'perfect score')
    assert(other.status().points===800&&other.status().best===1000&&make(day,disk).status().best===1000,'best survives')
    assert(rotation.every(n=>n===2),'rotation')
    assert(make(dayFor(edge+(offset+1)*86400000),disk).status().best===0,'new day')
    const broken=make(day,()=>{throw Error('disabled')})
    for(let i=0;i<8;i++){
      broken.settle({right:0,wrong:8});broken.next()
    }
    assert(!broken.status().portable&&broken.status().points===0,'storage optional')
  }
  return examined
}
console.log('Daily formations checked',checkOrders(...parts))
