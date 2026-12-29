// Counts describe occupancy throughout dt. A break shorter than one clear
// second earns narration time, but does not re-arm the interruption cue.
function makePerformance(){
  const limit=75,length=10,acts=3,eps=1e-9
  let elapsed,act,part,quiet,interruptions,blocked,outcome
  function read(){
    return {elapsed,act,progress:act===acts?1:part/length,interruptions,outcome,blocked}
  }
  function reset(){
    elapsed=act=part=interruptions=0
    quiet=1;blocked=false;outcome=''
    return read()
  }
  function tick(dt,ours=0,theirs=0){
    let interrupted=false,finishedAct=false
    if(!outcome&&Number.isFinite(dt)&&dt>0){
      blocked=ours>0||theirs>0
      const remaining=(acts-act)*length-part
      const step=Math.min(dt,limit-elapsed,blocked?Infinity:remaining)
      elapsed+=step
      if(blocked){
        if(quiet>=1-eps){interruptions++;interrupted=true}
        quiet=0
      }else{
        quiet=Math.min(1,quiet+step)
        part+=step
        while(act<acts&&part>=length-eps){
          part-=length
          if(Math.abs(part)<eps)part=0
          act++;finishedAct=true
        }
      }
      if(elapsed>=limit-eps)elapsed=limit
      if(act===acts)outcome=interruptions?'win':'secret'
      else if(elapsed===limit)outcome='lose'
    }
    return {...read(),interrupted,finishedAct}
  }
  reset()
  return {tick,read,reset}
}
