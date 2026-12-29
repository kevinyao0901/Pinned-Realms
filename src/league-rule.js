// A season stores only scored rounds. A refresh during play repeats that leg.
// Equal measurements share a place. Neither iteration order nor the portrait
// chosen by the player may settle a tie.
function leagueRules(){
  const rules=['rush','conquest','standard'],points=[5,3,1,0]
  const ids=[0,1,2,3],limit=2147483645
  const validInt=(x,lo,hi)=>Number.isSafeInteger(x)&&x>=lo&&x<=hi
  const seedFor=(seed,n)=>1+(seed-1+n*84759193)%limit
  const compare=(a,b)=>{
    for(let k=0;k<a.length;k++)if(b[k]!==a[k])return b[k]-a[k]
    return 0
  }
  function ranked(rows){
    rows.sort((a,b)=>compare(a.tie,b.tie))
    let rank=1
    rows.forEach((r,index)=>{
      if(index&&compare(r.tie,rows[index-1].tie))rank=index+1
      r.rank=rank
    })
    return rows
  }
  // A ballot winner takes precedence. Others still in play when the player
  // falls are measured right then. Earlier exits cannot overtake later ones.
  function place(pack){
    return ranked(pack.map(([win,out,hold,posts,army,active],id)=>({
      id,hold,active,posts,army,out,win,
      tie:[win,Number(!out),out,hold,posts,army]
    }))).map(row=>({...row,points:row.active?points[row.rank-1]:0}))
  }
  function standings(legs){
    const rows=ids.map(id=>({id,legs:[],score:0,firsts:0,seconds:0,hold:0}))
    for(const leg of legs)for(const r of place(leg)){
      const row=rows[r.id]
      row.legs.push(r.points)
      row.score+=r.points
      if(r.active&&r.rank===1)row.firsts++
      if(r.active&&r.rank===2)row.seconds++
      row.hold+=r.hold
    }
    return ranked(rows.map(r=>({...r,tie:[r.score,r.firsts,r.seconds,r.hold]})))
  }
  function validLeg(pack){
    if(!Array.isArray(pack)||pack.length!==4)return false
    let wins=0,survivors=0
    for(const row of pack){
      if(!Array.isArray(row)||row.length!==6)return false
      const [win,out,hold,posts,army,active]=row
      if(!validInt(win,0,1)||!validInt(active,0,1)||!validInt(out,0,1e9)
        ||!validInt(hold,0,1e9)||!validInt(posts,0,999)||!validInt(army,0,1e6)
        ||win&&out||(!active&&(hold||posts)))return false
      if(!out)survivors++
      wins+=win
    }
    return wins<=1&&wins<=survivors
  }
  function read(data){
    if(!data||typeof data.id!=='string'||!/^[a-z0-9-]{3,44}$/.test(data.id)
      ||!validInt(data.seed,1,limit)||!validInt(data.hero,0,3)
      ||!Array.isArray(data.legs)||data.legs.length>3||!data.legs.every(validLeg))return null
    const maps=data.maps??data.legs.map((_,n)=>seedFor(data.seed,n))
    if(!Array.isArray(maps)||maps.length!==data.legs.length||!maps.every(m=>validInt(m,1,limit)))return null
    return {id:data.id,seed:data.seed,hero:data.hero,legs:data.legs,maps}
  }
  function same(a,b){
    return !a&&!b||!!(a&&b&&a.id===b.id&&a.seed===b.seed&&a.hero===b.hero&&
      JSON.stringify(a.legs)===JSON.stringify(b.legs)&&
      JSON.stringify(a.maps??a.legs.map((_,n)=>seedFor(a.seed,n)))===
      JSON.stringify(b.maps??b.legs.map((_,n)=>seedFor(b.seed,n))))
  }
  function referee(){
    const hold=ids.map(()=>0),out=ids.map(()=>0),active=ids.map(()=>0)
    let t=0,final=null
    function clash(team){
      if(!final&&ids.includes(team))active[team]=1
    }
    function watch(dt,alive,crown,posts,armies,winner,ended){
      if(final)return final
      t+=dt
      for(const team of ids){
        if(!alive[team]&&!out[team])out[team]=Math.max(1,Math.round(t*1000))
        if(posts[team]>0)active[team]=1
        if(crown===team&&alive[team]){
          hold[team]+=dt
          active[team]=1
        }
      }
      if(!ended&&winner<0)return null
      final=ids.map(team=>[Number(winner===team&&alive[team]),out[team],Math.round(hold[team]*10),
        posts[team],armies[team],active[team]])
      return final
    }
    // Sample the engine after combat. Its 'live' array holds team objects,
    // whereas 'owner' is a number, including zero for the DeepSeek throne.
    function sample(dt,live,owner,camps,units,vote,decided){
      if(final)return final
      const alive=[false,false,false,false],posts=[0,0,0,0],army=[0,0,0,0]
      for(const t of live)alive[t.i]=true
      for(const p of camps)if(alive[p.owner])posts[p.owner]++
      // Elimination is adjudicated before a vote on this tick. If the player
      // fell while multiple others survived, rank them without inventing a win.
      const winner=decided?(live.length===1?live[0].i:-1):vote
      if(decided||winner>=0){
        for(const u of units)if(u.hp>0&&alive[u.team])army[u.team]++
      }
      return watch(dt,alive,owner,posts,army,winner,decided)
    }
    return {clash,watch,sample}
  }
  return {rules,seedFor,read,same,validLeg,place,standings,referee}
}

// One independent save slot for each sovereign/chancellor pairing. A read
// before each write prevents a stale results screen from advancing twice.
function leagueLedger(r,storage){
  const prefix='ModelWars.League.1.'
  const memory=[null,null,null,null],transient=[false,false,false,false]
  function read(hero){
    if(transient[hero])return memory[hero]
    let saved
    try{saved=storage().getItem(prefix+hero)}
    catch{transient[hero]=true;return memory[hero]}
    let item=null
    try{item=r.read(JSON.parse(saved))}catch{}
    memory[hero]=item&&item.hero===hero?item:null
    return memory[hero]
  }
  function put(prior,next){
    const state=r.read(next)
    if(!state||!r.same(prior,read(state.hero)))return false
    const h=state.hero
    memory[h]=state
    if(!transient[h]){
      try{storage().setItem(prefix+h,JSON.stringify(state))}
      catch{transient[h]=true}
    }
    return true
  }
  return {read,put,persistent:hero=>!transient[hero]}
}
