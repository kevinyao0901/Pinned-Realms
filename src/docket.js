// The Appeal. The choices, audience rotation and seals form a standalone term.
// Each decision is keyed by docket number, independent of language and sort order.
function openDocket(hero,history=[]){
  const awards=[[[3,0,-2],[1,1,-1]],[[2,-1,1],[-1,3,0]],[[3,-1,0],[0,2,0]],[[2,-1,1],[1,2,-1]],[[2,-1,1],[0,3,-1]],[[2,-1,1],[-1,3,0]],[[2,0,-1],[1,1,0]],[[2,-1,1],[1,2,-1]]]
  const lead=Number.isInteger(hero)&&hero>=0&&hero<4?hero:0
  const order=[0,1,2,3].map(i=>(i+lead)%4*2)
  order.push(...order.slice().reverse().map(i=>i+1))
  const decisions=[]
  let stats=[6,6,5],seals=2
  function forecast(choice,seal=false){
    if(decisions.length===8||choice!==0&&choice!==1)return null
    const index=order[decisions.length],delta=awards[index][choice].slice()
    if(seal){
      if(!seals||stats[2]<2)return null
      delta[delta[0]<delta[1]?0:1]+=2
      delta[2]-=2
    }
    return {index,choice,seal:!!seal,delta,after:stats.map((x,i)=>x+delta[i])}
  }
  function rule(choice,seal){
    const card=forecast(choice,seal)
    if(!card)return false
    stats=card.after.slice()
    if(card.seal)seals--
    decisions.push(card)
    return true
  }
  function ending(){
    if(decisions.length!==order.length)return -1
    const [goodwill,trust,money]=stats
    if(money<=0)return 3
    if(Math.min(goodwill,trust)>=14&&money>=2)return 0
    return goodwill>trust+3?1:trust>goodwill+3?2:4
  }
  function undo(){
    const last=decisions.pop()
    if(!last)return false
    if(last.seal)seals++
    stats=stats.map((x,i)=>x-last.delta[i])
    return true
  }
  function log(){return decisions.map(r=>r.choice+(r.seal?2:0))}
  for(const n of history){
    if(!Number.isInteger(n)||n<0||n>3||!rule(n%2,n>=2))break
  }
  function state(){
    const index=order[decisions.length],earlier=decisions.find(x=>x.index===index-1)
    return {lead,index,n:decisions.length,stats:stats.slice(),seals,
      echo:index%2?earlier?.choice:null,done:ending(),last:decisions.at(-1)}
  }
  return {state,forecast,rule,undo,log}
}
