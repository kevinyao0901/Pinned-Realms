// A single window after the first capital falls. The referee has no ownership
// of units, AI orders or health. It issues a one-frame request to restore.
function restorationRecord(){
  let elapsed=0,work=0,waiting=0,phase='whole',reason='',event=''
  function summary(){
    return {phase,reason,event,work,left:Math.max(0,90-elapsed),progress:work/16}
  }
  function step(dt,standing,survivors,post,workers,occupied){
    event=''
    if(phase==='spent'||phase==='closed')return
    if(phase==='whole'){
      if(standing)return
      phase='open';event='breach'
    }
    if(standing||!survivors){
      phase='closed';reason='';event='';return
    }
    const delta=Math.min(90-elapsed,Math.max(0,dt))
    elapsed+=delta
    reason=occupied?'blocked':!post?'post':workers<5?'crew':''
    if(reason){
      // The three-second grace period does not restart when one cause of
      // interruption changes to another.
      const cost=Math.max(0,waiting+delta-3)-Math.max(0,waiting-3)
      waiting+=delta;work=Math.max(0,work-cost)
    }else{
      waiting=0;work+=delta
    }
    if(work>=16-1e-7){
      work=16;phase='spent';event='built'
    }else if(elapsed>=90-1e-7){
      phase='closed';reason='';event='late'
    }
    return event
  }
  return {step,summary}
}
function takeRebuilders(soldiers,base,now,away,eligible,metric,limit){
  // Prefer troops already close by. Reserve guards and dispatch riders stay put.
  return soldiers.filter(u=>u.team===base.i&&u.hp>0&&(u.lock||0)<=now&&
    !u.hold&&u.mail==null&&metric(u,base)>88&&eligible(u)&&!away(u))
    .sort((a,b)=>metric(a,base)-metric(b,base)).slice(0,Math.max(0,limit))
}
function reopenCapital(t,now,delay){
  Object.assign(t,{
    hp:Math.max(1,Math.round(t.max*.25)),healAt:now+10,timer:delay,
    flash:0,blows:[],alarmUntil:-1,alarmFrom:-1,alert:null,quietSince:now
  })
}
