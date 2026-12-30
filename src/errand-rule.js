// Both the live scoreboard and the expedition ledger use these three fields.
// Only clocks can have a fractional part. A missing record awards nothing.
function harborErrand(leg,stats){
  if(!Number.isInteger(leg)||leg<0||leg>2)return {value:0,goal:0,met:false}
  const goal=leg===0?15:leg===1?2:8
  const n=leg===0?stats?.held:leg===1?stats?.posts:stats?.crown
  const valid=Number.isFinite(n)&&n>0&&(leg!==1||Number.isSafeInteger(n))
  const value=valid?Math.min(goal,Math.floor(n)):0
  return {value,goal,met:value===goal}
}

function harborTempo(style){
  return style==='calm'
    ?{speed:.7,delay:12,assist:true}
    :{speed:1,delay:0,assist:false}
}
