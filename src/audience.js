// One race per battle. Camps are indexed in map order, so scoring is
// independent of object identity and never changes the battlefield.
function audienceRace(leg,hero){
  const goal=[100,150,200][leg],limit=[90,110,130][leg],eps=1e-8
  const users=[0,0,0,0],rate=[0,0,0,0],alive=[false,false,false,false],sites=[]
  let now=0,posts=0,crown=0,held=0,result=null,paid=false
  const count=n=>Math.floor(n+eps)
  const seconds=n=>Math.round(n*1e8)/1e8
  function stats(){
    return {users:users.map(count),seconds:seconds(limit-now),posts,crown:seconds(crown),held:seconds(held)}
  }
  function finish(){
    // Shared first place is a win for every tied player. No audience
    // means no champion, even when the clock expired in a four-way tie.
    let best=0,leader=-1
    for(let i=0;i<4;i++)if(alive[i]){
      const n=count(users[i])
      if(n>best||(n===best&&n>0&&i===hero)){best=n;leader=i}
    }
    result=Object.freeze({won:leader===hero,leader})
    return result
  }
  function tick(dt,camps,owner,live,completed=false){
    if(result)return result
    if(!(dt>0)||!Number.isFinite(dt))return null
    alive.fill(false);rate.fill(0)
    for(const city of live)if(city.i>=0&&city.i<4)alive[city.i]=true
    const throne=alive[owner]?owner:-1
    if(throne>=0)rate[throne]=leg===2?4:2
    const end=Math.min(limit,now+dt)
    let reward=Infinity,oldest=Infinity
    for(let j=0;j<camps.length||j<sites.length;j++){
      const site=sites[j]??(sites[j]={side:-1,visited:0,since:0,due:Infinity})
      const flag=camps[j]?.owner,side=alive[flag]?flag:-1
      if(side!==site.side){
        site.side=side;site.since=now
        site.due=side>=0&&leg===1?now+15:Infinity
      }
      if(side<0)continue
      rate[side]++
      const bit=1<<side
      if(!(site.visited&bit)){
        site.visited|=bit
        if(side===hero)posts++
        if(leg===0)users[side]+=10
      }
      if(side===hero)oldest=Math.min(oldest,site.since)
      reward=Math.min(reward,site.due)
    }
    // Resolve the first threshold, retention award or timeout in time
    // order. A long frame must not let a faster rival overtake a winner.
    for(;;){
      let stop=Math.min(end,reward)
      for(let i=0;i<4;i++)if(rate[i]){
        stop=Math.min(stop,now+Math.max(0,goal-users[i])/rate[i])
      }
      const span=stop-now
      for(let i=0;i<4;i++)users[i]+=rate[i]*span
      if(throne===hero)crown+=span
      now=stop;held=Math.max(held,now-oldest)
      if(now+eps>=reward){
        reward=Infinity
        for(const site of sites){
          if(now+eps>=site.due){users[site.side]+=8;site.due+=15}
          reward=Math.min(reward,site.due)
        }
      }
      // A plan pays once, at the end of its qualifying field step.
      // A rival who crossed earlier in this frame still wins.
      if(completed&&!paid&&alive[hero]&&now+eps>=end){
        paid=true;users[hero]+=bonus
      }
      if(now+eps>=limit)return finish()
      for(let i=0;i<4;i++)if(alive[i]&&users[i]+eps>=goal)return finish()
      if(now>=end)return null
    }
  }
  const bonus=12
  return {tick,stats,goal,limit,bonus}
}
