// Match units to distinct, already walkable world-space slots. Only call on
// a new order. Returned references preserve any formation or terrain metadata.
function formationAssignment(units,positions){
  const n=units.length,m=positions.length
  if(!n)return []
  if(n>m)throw new RangeError('Each unit needs a formation slot')
  for(const list of [units,positions])for(const p of list){
    if(!Number.isFinite(p.x)||!Number.isFinite(p.y))throw new TypeError('Invalid formation coordinate')
  }

  // Minimum total Euclidean length rules out proper segment crossings by
  // the triangle inequality. Squared lengths do not have this property.
  const cost=new Float64Array(n*m),rows=new Float64Array(n+1),cols=new Float64Array(m+1)
  const forward=new Float64Array(m)
  if(n===m){
    // Subtract the advance along the march axis during initial reduction.
    // Every full matching uses all slots, so this changes no optimum, but
    // prevents an entire army from competing for the nearest corner first.
    let dx=0,dy=0
    for(let i=0;i<n;i++){dx+=positions[i].x-units[i].x;dy+=positions[i].y-units[i].y}
    const length=Math.hypot(dx,dy)||1
    dx/=length;dy/=length
    for(let j=0;j<m;j++)forward[j]=positions[j].x*dx+positions[j].y*dy
    cols.fill(Infinity,1)
  }
  for(let i=0;i<n;i++){
    const u=units[i],base=i*m
    let min=Infinity
    for(let j=0;j<m;j++){
      const dx=u.x-positions[j].x,dy=u.y-positions[j].y
      const d=Math.sqrt(dx*dx+dy*dy)
      if(!Number.isFinite(d))throw new RangeError('Formation outside world bounds')
      cost[base+j]=d
      if(d-forward[j]<min)min=d-forward[j]
    }
    rows[i+1]=min
    // Column reduction is only valid when every slot must be used.
    if(n===m)for(let j=0;j<m;j++){
      const d=cost[base+j]-min
      if(d<cols[j+1])cols[j+1]=d
    }
  }

  // Shortest augmenting paths, Hungarian algorithm. Slot zero is a sentinel.
  const owner=new Int32Array(m+1),prev=new Int32Array(m+1)
  const slack=new Float64Array(m+1),pool=new Int32Array(m)
  for(let i=1;i<=n;i++){
    owner[0]=i
    slack.fill(Infinity)
    for(let j=0;j<m;j++)pool[j]=j+1
    let slot=0,distance=0,left=m
    do{
      const row=owner[slot],base=(row-1)*m-1
      let best=Infinity,index=0
      for(let k=0;k<left;k++){
        const j=pool[k],d=cost[base+j]-rows[row]-cols[j]+distance
        if(d<slack[j]){slack[j]=d;prev[j]=slot}
        if(slack[j]<best||(slack[j]===best&&owner[pool[index]]&&!owner[j])){
          index=k;best=slack[j]
        }
      }
      slot=pool[index];distance=best
      pool[index]=pool[--left];pool[left]=slot
    }while(owner[slot])
    // Only relax visited potentials once, at the end of each search.
    rows[i]+=distance
    for(let k=left+1;k<m;k++){
      const j=pool[k],delta=distance-slack[j]
      rows[owner[j]]+=delta;cols[j]-=delta
    }
    while(slot){
      const old=prev[slot]
      owner[slot]=owner[old];slot=old
    }
  }
  const result=new Int32Array(n)
  for(let j=1;j<=m;j++)if(owner[j])result[owner[j]-1]=j-1

  // In a straight column several permutations can have identical length.
  // Preserve marching order instead of having the rear overtake the front.
  const order=Array.from({length:n},(_,i)=>i)
  order.sort((a,b)=>units[a].x-units[b].x||units[a].y-units[b].y)
  for(let p=0;p<n;p++)for(let q=p+1;q<n;q++){
    const i=order[p],j=order[q],a=result[i],b=result[j]
    const before=cost[i*m+a]+cost[j*m+b],after=cost[i*m+b]+cost[j*m+a]
    if(Math.abs(before-after)>4*Number.EPSILON*Math.max(before,after))continue
    const dx=units[i].x-units[j].x,dy=units[i].y-units[j].y
    if(dx*(positions[a].x-positions[b].x)+dy*(positions[a].y-positions[b].y)<0){
      result[i]=b;result[j]=a
    }
  }
  return Array.from(result,j=>positions[j])
}
