// One instance per map. Weather codes match game.js (0 clear, 1 rain, 2 fog).
// Pass parley.friends for a live truce check. Allied troops neither help nor veto.
function makeSeasonLamps(seed,friends=()=>false,center=1625){
  const key=seed>>>0
  const faction=i=>Number.isInteger(i)&&i>=0&&i<4
  let winners=0,activeWeather=-1

  // Same bank split as watch.reset(). Return the original camp references.
  // Never cache these references: a rematch can replace camps on the same map.
  function pair(camps,round){
    const banks=[[],[]],turn=Number.isSafeInteger(round)&&round>=0?round:0
    for(const p of camps)banks[p.x<center?0:1].push(p)
    const targets=[]
    for(let i=0;i<2;i++){
      const bank=banks[i]
      if(!bank.length)continue
      bank.sort((a,b)=>a.y-b.y||a.x-b.x)
      const phase=i===0?key:Math.floor(key/Math.max(1,banks[0].length))
      targets.push(bank[(phase%bank.length+turn%bank.length)%bank.length])
    }
    return targets
  }

  // A friendly post can see the whole 64-unit circle even in fog.
  // Elsewhere expose only the requesting side's own headcount.
  function status(camp,units,time,side){
    const valid=faction(side),owned=valid&&camp.owner===side
    let count=0,locked=0,contested=false
    if(valid)for(const u of units){
      if(!owned&&u.team!==side)continue
      if(!(u.hp>0)||!(Math.hypot(u.x-camp.x,u.y-camp.y)<64))continue
      if(u.team===side){
        if(u.lock>time)locked++
        else count++
      }else if(u.team===4||faction(u.team)&&!friends(side,u.team))contested=true
    }
    return {owned,count,locked,contested,ready:owned&&count>=3&&!contested}
  }

  // Call once per weather boundary. All awards last until the next resolve.
  function resolve(camps,units,round,time,weather){
    winners=0
    activeWeather=weather
    const result=[]
    for(const camp of pair(camps,round)){
      const i=camp.owner
      if(!faction(i)||won(i)||!status(camp,units,time,i).ready)continue
      winners|=1<<i
      result.push(i)
    }
    return result
  }
  function won(i){return faction(i)&&!!(winners&(1<<i))}
  function speed(i,weather){return weather===1&&activeWeather===1&&won(i)?1.16:1}
  // Add to each owned post's radius AFTER the ordinary fog penalty.
  function sight(i,weather){return weather===2&&activeWeather===2&&won(i)?60:0}

  // Geometry alone determines priority. An optional caller filter may exclude
  // sites based on public information or a currently visible observation.
  function recommend(camps,round,origin,allowed){
    let best=null,distance=Infinity
    for(const p of pair(camps,round)){
      if(allowed&&!allowed(p))continue
      const d=(p.x-origin.x)**2+(p.y-origin.y)**2
      if(d<distance){best=p;distance=d}
    }
    return best?{x:best.x,y:best.y}:null
  }
  return {pair,status,resolve,won,speed,sight,recommend}
}
