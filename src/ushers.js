// Two pairs of ushers patrol a circular square. Every approach has the
// same time to respond, including the shorter lane from the south.
function makeUshers(hero){
  const performance=makePerformance(),origin={x:330,y:230},radius=95,post=151,rim=116
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
  const angle=p=>Math.atan2(p.y-origin.y,p.x-origin.x)
  const offset=(a,r)=>({x:origin.x+r*Math.cos(a),y:origin.y+r*Math.sin(a)})
  const lanes=[{x:4,y:92},{x:656,y:92},{x:330,y:456}].map((start,j)=>{
    const a=angle(start)
    return {start,j,a,goal:offset(a,post),length:distance(start,origin)}
  })
  const guards=[Math.PI-.76,.76].map((a,j)=>{
    const base=offset(a,rim)
    return {...base,id:j,base,goal:base,path:[],lane:-1,rest:0}
  })
  const other=[0,1,2,3].filter(i=>i!==hero)
  const strangers=[],bursts=[]
  const script=[0,1,2,0,2,1,0,1,2,1,0,2,0,1,0,2,1,2]
  let wave=0,due=0,hits=0,chosen=-1
  function pick(i){
    if(!guards[i]||guards[i].rest>0)return false
    chosen=chosen===i?-1:i;return true
  }
  function route(u,lane){
    // Move out, then walk the arc, so a diagonal order never cuts through
    // the crowd. A free drag can deliberately send a guard into the ring.
    const a=angle(u),d=lane.a-a
    const span=Math.atan2(Math.sin(d),Math.cos(d))
    const n=Math.ceil(Math.abs(span)/.34),points=[offset(a,rim)]
    for(let j=1;j<n;j++)points.push(offset(a+j*span/n,rim))
    points.push(lane.goal)
    return points
  }
  function length(u,points){
    let cost=0
    for(const p of points){cost+=distance(u,p);u=p}
    return cost
  }
  function deploy(index,point){
    if(performance.read().outcome)return false
    const lane=lanes[index]
    if(!lane&&(!point||!Number.isFinite(point.x)||!Number.isFinite(point.y)))return false
    // Keep free drops on the stone apron. Lanes extend farther from the
    // stage, so a drop close to a marker can also land on that road.
    const landing=lane||lanes.find(l=>distance(point,l.goal)<57)
    const target=landing?landing.goal:offset(angle(point),Math.min(rim,distance(point,origin)))
    const free=guards.filter(u=>u.rest<=0&&(chosen<0||u.id===chosen))
    // A guard who has wandered onto the stage should come out first.
    const cost=u=>{
      let n=lane?length(u,route(u,lane)):distance(u,target)
      if(u.lane===index&&lane)return -2000
      if(distance(u,origin)<radius)n-=1100
      if(strangers.some(v=>v.j===u.lane&&!v.speaking&&!v.leaving))n+=750
      if(u.lane>=0)n+=100
      return n
    }
    const u=free.sort((a,b)=>cost(a)-cost(b))[0]
    if(!u)return false
    chosen=-1
    if(lane&&u.lane===index)return true
    u.lane=lane?index:-1
    u.path=lane?route(u,lane):[target]
    u.goal=target
    return true
  }
  function move(u,dt){
    u.rest=Math.max(0,u.rest-dt)
    let step=235*dt
    while(step>0&&u.path.length){
      const p=u.path[0],d=distance(u,p)
      if(d<=step){u.x=p.x;u.y=p.y;u.path.shift();step-=d}
      else{u.x+=(p.x-u.x)*step/d;u.y+=(p.y-u.y)*step/d;break}
    }
  }
  function enter(){
    const j=(script[wave%script.length]+hero)%3,l=lanes[j]
    const team=other[(wave+Math.floor(wave/3))%3]
    strangers.push({...l.start,team,j,r:l.length,speaking:0,leaving:false,
      speed:(l.length-radius)/(wave<5?5.4:wave<10?4.6:4.1)})
    wave++;due+=wave<4?4.1:wave<9?3.45:3.05
  }
  function usher(v,dt){
    const l=lanes[v.j]
    if(v.speaking){
      v.speaking=Math.max(0,v.speaking-dt)
      if(!v.speaking)v.leaving=true
    }else if(v.leaving)v.r+=dt*165
    else{
      v.r-=v.speed*dt
      const defender=guards.find(u=>!u.path.length&&u.rest<=0&&distance(u,origin)>=radius&&distance(u,v)<42)
      if(defender){
        hits++
        bursts.push({...offset(l.a,v.r),life:.7})
        v.leaving=true
        defender.rest=1.55;defender.lane=-1;defender.goal=defender.base
        defender.path=[]
        const leave=route(defender,{a:angle(defender.base),goal:defender.base})
        defender.path.push(...leave)
      }else if(v.r<radius){
        v.r=radius-13;v.speaking=4.75
      }
    }
    Object.assign(v,offset(l.a,v.r))
    return v.r>l.length+40
  }
  function tick(dt){
    let state=performance.read()
    const cues=[]
    if(!Number.isFinite(dt))return {state,cues}
    while(dt>0&&!state.outcome){
      const d=Math.min(dt,.025)
      if(state.elapsed+1e-8>=due)enter()
      for(const u of guards)move(u,d)
      for(let j=bursts.length-1;j>=0;j--)if((bursts[j].life-=d)<=0)bursts.splice(j,1)
      for(let j=strangers.length-1;j>=0;j--){
        const v=strangers[j],speaking=v.speaking
        if(usher(v,d))strangers.splice(j,1)
        if(v.speaking&&!speaking)cues.push({kind:'heckler',i:v.team,line:other.indexOf(v.team)})
      }
      const ours=guards.filter(u=>distance(u,origin)<radius).length
      const theirs=strangers.filter(u=>u.speaking).length
      state=performance.tick(d,ours,theirs)
      if(state.interrupted&&ours)cues.push({kind:'ours',line:state.interruptions%3})
      if(state.finishedAct)cues.push({kind:'story',line:state.act-1})
      dt-=d
    }
    return {state,cues}
  }
  function pressure(j){
    const v=strangers.find(v=>v.j===j&&!v.speaking&&!v.leaving)
    return v?(v.r-radius)/v.speed:Infinity
  }
  return {origin,radius,guards,strangers,bursts,lanes,deploy,pick,tick,pressure,
    score:()=>hits,read:performance.read,chosen:()=>chosen}
}
