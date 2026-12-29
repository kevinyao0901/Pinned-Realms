// Public support is independent of hidden army counts. Read current flags
// and living occupants after combat, once. Only the single eligible party
// may gain support. Losing the last soldier or a required flag slowly leaks it.
function makeBallot(rule){
  const start=rule==='rush'?30:rule==='conquest'?Infinity:240
  const goal=45,quorum=6,needed=3
  const factions=[0,1,2,3],support=factions.map(()=>0)
  const posts=factions.map(()=>0),troops=factions.map(()=>0)
  const s={start,rule,goal,quorum,needed,support,posts,troops,
    open:false,active:-1,winner:-1,leader:-1,contested:false}
  function update(now,dt,flags,units,center){
    if(s.winner>=0||!Number.isFinite(now)||now<start)return
    dt=Math.max(0,Math.min(Number.isFinite(dt)?dt:0,now-start))
    s.open=true
    posts.fill(0);troops.fill(0)
    for(const p of flags)if(p.owner>=0&&p.owner<4)posts[p.owner]++
    let n=0,solo=-1
    for(const u of units){
      if(u.hp<=0||u.team<0||u.team>=4)continue
      const dx=center.x-u.x,dy=center.y-u.y
      if(dx*dx+dy*dy>=55*55)continue
      if(!troops[u.team]++){n++;solo=u.team}
    }
    s.contested=n>1
    s.active=n===1&&troops[solo]>=quorum&&posts[solo]>=needed?solo:-1
    let best=0,leader=-1
    for(const i of factions){
      if(s.active===i){
        support[i]+=dt
        if(support[i]>=goal-1e-7){support[i]=goal;s.winner=i}
      }else if(!troops[i]||posts[i]<needed)support[i]=Math.max(0,support[i]-dt*.25)
      if(support[i]>best||support[i]===best&&best>0&&i===s.active){
        best=support[i];leader=i
      }
    }
    s.leader=leader
  }
  return {s,update}
}
