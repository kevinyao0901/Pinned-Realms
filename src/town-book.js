// Read only the player's docket, orders and occupied sites. Memories do not
// query rival positions, consume the map RNG or change recruitment or score.
function makeTownBook(lead,log,seed,read=[]){
  const docket=openDocket(lead),made=Array(8).fill(-1)
  let valid=Number.isInteger(lead)&&lead>=0&&lead<4&&Array.isArray(log)&&log.length===8
  if(valid)for(const n of log){
    if(!Number.isInteger(n)||n<0||n>3||!docket.rule(n%2,n>=2)){valid=false;break}
    const last=docket.state().last
    made[last.index]=last.choice
  }
  const remembered=new Set(read.filter(n=>Number.isInteger(n)&&n>=0&&n<16))
  const present=new Set(),delivered=new Set()
  let at=6,total=0
  function sample(time,triggers){
    if(!valid||!Number.isFinite(time)||time<0||total===3)return null
    for(let id=0;id<8;id++)if(triggers[id]===true&&!delivered.has(id))present.add(id)
    if(time<at||!present.size)return null
    const first=((seed>>>0)+total*3)%8
    const key=id=>2*id+made[id]
    const priority=id=>(remembered.has(key(id))?32:0)+(id>>1===lead?0:8)+(id+8-first)%8
    const id=Array.from(present).sort((a,b)=>priority(a)-priority(b))[0]
    const code=key(id),fresh=!remembered.has(code)
    total++;at=time+23;delivered.add(id);present.delete(id);remembered.add(code)
    return {id,code,choice:made[id],fresh}
  }
  return {sample,complete:()=>valid,full:()=>total>=3,archive:()=>Array.from(remembered).sort((a,b)=>a-b)}
}
