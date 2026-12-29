// Static road centerline. Uses the game's cached 10/14 field as an exact
// heuristic. Never attaches state to a shared nav cell or distance array.
function traceRoad(start,end,nav){
  const {snap,field,blocked,clearLine}=nav
  const point=p=>({x:p.x,y:p.y})
  const same=(a,b)=>a.x===b.x&&a.y===b.y
  const open=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&!blocked(p.x,p.y)
  if(!open(start)||!open(end))return []
  if(same(start,end))return [point(start)]

  // At a curved shoreline, the nearest grid center can be across water.
  function anchor(p,atEnd){
    const c=snap(p)
    if(!c||c.wall)return null
    const linked=q=>atEnd?clearLine(q,p,1):clearLine(p,q,1)
    if(linked(c))return c
    let best=null,d=Infinity
    for(const q of c.links){
      const r=(q.x-p.x)**2+(q.y-p.y)**2
      if(r<d&&!q.wall&&linked(q)){best=q;d=r}
    }
    return best
  }
  const a=anchor(start,false),b=anchor(end,true)
  if(!a||!b)return []
  const f=field(b)
  if(!f||!(f[a.i]<65535))return []

  // Six units on either side leave room for a road with an 11-unit stroke.
  // The probes are a preference. The centerline is always checked at stride 1.
  function broad(p,q){
    const x=q.x-p.x,y=q.y-p.y,d=Math.hypot(x,y)
    if(!d)return true
    const nx=y*6/d,ny=-x*6/d,n=Math.ceil(d/5)
    for(let k=0;k<=n;k++){
      const u=p.x+x*k/n,v=p.y+y*k/n
      if(blocked(u+nx,v+ny)||blocked(u-nx,v-ny)||blocked(u,v))return false
    }
    return clearLine(p,q,1)
  }
  if(a===b?clearLine(start,end,1):broad(start,end))return [point(start),point(end)]

  // A* follows the field downhill. Break equal-cost ties toward the goal,
  // preferring to continue straight. Keep alternatives because some lake
  // edges in the coarse graph can cut across a sliver of blocked ground.
  const heap=[],closed=new Set()
  function push(cell,g,prev){
    const h=f[cell.i]
    if(cell.wall||closed.has(cell)||!(h<65535))return
    const p=prev?.cell,r=prev?.prev?.cell
    const turn=r&&(cell.x-p.x!==p.x-r.x||cell.y-p.y!==p.y-r.y)
    const node={cell,g,prev,key:g+h+(turn ? .25 : 0)+h/262144}
    let i=heap.length
    while(i){
      const j=(i-1)>>1
      if(heap[j].key<=node.key)break
      heap[i]=heap[j];i=j
    }
    heap[i]=node
  }
  function pop(){
    const top=heap[0],last=heap.pop()
    if(heap.length){
      let i=0
      while(i*2+1<heap.length){
        let j=i*2+1
        if(j+1<heap.length&&heap[j+1].key<heap[j].key)j++
        if(heap[j].key>=last.key)break
        heap[i]=heap[j];i=j
      }
      heap[i]=last
    }
    return top
  }
  push(a,0,null)
  const path=[]
  while(heap.length){
    const node=pop(),p=node.cell
    if(closed.has(p)||node.prev&&!clearLine(node.prev.cell,p,1))continue
    if(p===b){
      for(let v=node;v;v=v.prev)path.push(point(v.cell))
      break
    }
    closed.add(p)
    for(const q of p.links)push(q,node.g+(p.x===q.x||p.y===q.y?10:14),node)
  }
  if(!path.length)return []
  path.reverse()
  if(!same(start,a))path.unshift(point(start))
  if(!same(end,b))path.push(point(end))

  // Ease bends off the shore, without moving the endpoints or jumping across
  // narrow channels. If there is no lateral space, retain the original lane.
  const ring=[[8,0],[6,6],[0,8],[-6,6],[-8,0],[-6,-6],[0,-8],[6,-6]]
  for(let i=1;i<path.length-1;i++){
    const p=path[i]
    let x=0,y=0
    for(const [u,v] of ring)if(blocked(p.x+u,p.y+v)){x-=u;y-=v}
    if(!x&&!y)continue
    const d=Math.hypot(x,y)
    for(const shift of [9,5,2]){
      const q={x:p.x+x*shift/d,y:p.y+y*shift/d}
      if(open(q)&&ring.every(([u,v])=>!blocked(q.x+u*.75,q.y+v*.75))&&
        clearLine(p,q,1)&&clearLine(path[i-1],q,1)&&clearLine(q,path[i+1],1)){
        path[i]=q;break
      }
    }
  }

  // String pulling with exponential lookahead avoids a quadratic number of
  // line tests on long routes. Retain single-width links in tight passages.
  function straight(p,v,q){
    const area=Math.abs((v.x-p.x)*(q.y-p.y)-(v.y-p.y)*(q.x-p.x))
    return area<.25*Math.hypot(q.x-p.x,q.y-p.y)
  }
  function shortcut(i,j){
    const p=path[i],q=path[j]
    if(broad(p,q))return true
    // A long, straight defile may have no shoulders at all.
    for(let k=i+1;k<j;k++)if(!straight(p,path[k],q))return false
    return clearLine(p,q,1)
  }
  const out=[path[0]]
  for(let i=0,last=path.length-1;i<last;){
    let lo=i+1,hi=Math.min(last,i+2)
    while(lo<hi&&shortcut(i,hi)){
      lo=hi;hi=Math.min(last,i+2*(hi-i))
    }
    while(hi-lo>1){
      const j=(lo+hi)>>1
      if(shortcut(i,j))lo=j
      else hi=j
    }
    const q=path[lo]
    i=lo
    if(same(q,out[out.length-1]))continue
    while(out.length>=2){
      const p=out[out.length-2],v=out[out.length-1]
      const clear=straight(p,v,q)?clearLine(p,q,1):broad(p,q)
      if(!clear)break
      out.pop()
    }
    out.push(q)
  }
  return out
}
