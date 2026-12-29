// Lay out an order around its landing point. Keep fractional coordinates on
// clear ground. A snapped point on the wrong bank can be a whole bridge away,
// so consider the shared movement field as well as straight-line distance.
function formationPositions(group,point,goal,kind,approach=null){
  const center=approach||squadCenter(group),n=group.length
  const legal=p=>!blocked(p.x,p.y)&&!cells[index(p.x,p.y)]?.wall
  const anchor=legal(point)?point:goal
  const heading=dist(center,anchor)>1?Math.atan2(anchor.y-center.y,anchor.x-center.x):-PI/2
  const slots=kind==='mass'
    ?group.map((_,i)=>({x:Math.cos(i*2.4)*Math.sqrt(i)*17,y:Math.sin(i*2.4)*Math.sqrt(i)*17}))
    :formationOffsets(kind,n,heading)
  const wanted=slots.map(p=>({x:p.x+anchor.x,y:p.y+anchor.y}))
  const accepted=[],missing=[]
  const apart=p=>accepted.every(q=>(p.x-q.x)**2+(p.y-q.y)**2>=24*24)
  const costs=field(goal)
  for(const p of wanted){
    if(legal(p)&&apart(p)&&costs[index(p.x,p.y)]*sz/10<dist(p,goal)*1.65+36)accepted.push(p)
    else missing.push(p)
  }
  if(missing.length){
    // Walk links out from the rally marker, never across the river directly.
    // Set aside room for intact ranks before moving any displaced soldiers.
    const local=[goal],visited=new Set(local),backups=[]
    for(let j=0;j<local.length;j++){
      const q=local[j]
      if(apart(q)&&backups.every(p=>(p.x-q.x)**2+(p.y-q.y)**2>=24*24))backups.push(q)
      if(backups.length>=missing.length*2+12&&costs[q.i]>140)break
      for(const p of q.links)if(!p.wall&&!visited.has(p)){local.push(p);visited.add(p)}
    }
    for(const p of missing){
      let which=-1,score=Infinity
      for(let i=0;i<backups.length;i++){
        const q=backups[i],value=dist(p,q)+costs[q.i]*.36
        if(value<score){score=value;which=i}
      }
      accepted.push(which<0?goal:backups.splice(which,1)[0])
    }
  }
  return formationAssignment(group,accepted)
}
function formationPath(u,goal){
  if(!u.dest||dist(u,u.dest)<u.breakAt){
    u.dest=null
    if(!(u.align>time)&&clearLine(u,goal,5))return goal
    return route(u,goal)
  }
  return route(u,u.dest)
}
