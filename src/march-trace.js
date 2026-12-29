// Each marcher advances independently. A flag across the river is never
// skipped merely because it is close on the map.
function advanceTrail(u){
  if(!u.trail)return null
  while(u.waypoint<u.trail.length){
    const next=u.trail[u.waypoint]
    if(dist(u,next)>22||!clearLine(u,next,1))return next
    u.waypoint++
  }
  u.trail=null
  return null
}

// Measure one standard bearer's route, without orders, unit state or fog data.
// Stops are reachable coordinates, including the final gate / breach approach.
// An incomplete trace returns only its safe prefix and completed legs, ok=false.
function traceMarch(origin,stops,nav){
  const {route,clearLine,blocked,speed,river,bridges=[],creek,fords=[],branch}=nav
  const points=[],marks=[],legs=[]
  let seconds=0,distance=0,hops=2048,samples=4096
  const result=ok=>({points,marks,legs,seconds,distance,ok})
  const xy=p=>({x:p.x,y:p.y})
  const open=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&!blocked(p.x,p.y)
  if(!open(origin)||!Array.isArray(stops))return result(false)
  let p=xy(origin)
  points.push(p)

  // Remember the bank across leg boundaries. Touching the centerline and
  // turning back is not a crossing. Require a small margin against jitter.
  const water=[]
  function channel(type,offset,gates,axis){
    if(!gates.length)return
    const d=offset(p)
    water.push({type,offset,gates,axis,d,pending:null,side:Math.sign(d)})
  }
  if(river)channel('bridge',q=>q.x-river(q.y),bridges,'y')
  if(creek&&branch!==0)channel('ford',q=>q.y-creek(q.x),fords,'x')
  function crossing(w,a,b,dt,leg){
    const d=w.offset(b),last=w.d
    w.d=d
    if(!w.side){w.side=Math.sign(d);return}
    if(w.side*d>0){w.pending=null;return}
    if(w.side*last>0){
      // Bisect the signed distance on the actual segment, not a straight
      // chord joining the order's endpoints. Both waterways are curved.
      const at=t=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t})
      let lo=0,hi=1
      for(let i=0;i<10&&d!==0;i++){
        const t=(lo+hi)/2
        if(w.side*w.offset(at(t))>0)lo=t
        else hi=t
      }
      const q=at(hi),bridge=w.type==='bridge'
      const index=w.gates.findIndex(g=>{
        const gap=Math.abs(q[w.axis]-(typeof g==='number'?g:g[w.axis]))
        return bridge?gap<=25:gap<21
      })
      const bank=bridge||!branch||!river||(branch===1?q.x<=river(q.y):q.x>=river(q.y))
      w.pending=index>=0&&bank?{...q,type:w.type,index,leg,seconds:seconds+dt*hi}:null
    }
    if(Math.abs(d)>=3){
      if(w.pending)marks.push(w.pending)
      w.pending=null;w.side=-w.side
    }
  }

  const legal=v=>open(v)&&(v.x!==p.x||v.y!==p.y)&&
    Math.hypot(v.x-p.x,v.y-p.y)<=samples*7&&clearLine(p,v,1)
  for(let leg=0;leg<stops.length;leg++){
    if(--hops<0||!open(stops[leg]))return result(false)
    const end=xy(stops[leg]),from=points.length-1,start=seconds,base=distance
    let previous=null
    const radius=leg+1<stops.length?(nav.passRadius||0):0
    const arrived=point=>radius>0&&Math.hypot(point.x-end.x,point.y-end.y)<=radius&&clearLine(point,end,1)
    while((p.x!==end.x||p.y!==end.y)&&!arrived(p)){
      if(--hops<0)return result(false)
      const gap=Math.hypot(end.x-p.x,end.y-p.y)
      // Match pathTo's short approach, then route's three-cell lookahead.
      // A grazing lake or river corner needs the one-cell alignment fallback.
      let q=end
      if(gap>=58||!clearLine(p,end,1)){
        q=route(p,end)
        if(!legal(q)){
          q=route({...p,align:Infinity},end)
          if(!legal(q))return result(false)
        }
      }
      if(previous&&q.x===previous.x&&q.y===previous.y)return result(false)
      previous=p
      q=xy(q)
      const len=Math.hypot(q.x-p.x,q.y-p.y),n=Math.ceil(len/7)
      if(n>samples)return result(false)
      samples-=n
      let a=p
      for(let i=1;i<=n;i++){
        const b=i===n?q:{x:p.x+(q.x-p.x)*i/n,y:p.y+(q.y-p.y)*i/n}
        const v=speed({x:(a.x+b.x)/2,y:(a.y+b.y)/2},seconds)
        const dt=len/n/v
        if(!(Number.isFinite(v)&&v>0&&Number.isFinite(seconds+dt))){
          if(a!==p)points.push(a)
          return result(false)
        }
        for(const w of water)crossing(w,a,b,dt,leg)
        seconds+=dt;distance+=len/n
        a=b
        if(arrived(b)){q=b;break}
      }
      // Drop only straight continuations. Keep every turn and every flag.
      const prev=points[points.length-2]
      if(points.length-1>from&&(p.x-prev.x)*(q.y-p.y)===(p.y-prev.y)*(q.x-p.x)&&
         (p.x-prev.x)*(q.x-p.x)+(p.y-prev.y)*(q.y-p.y)>0)points.pop()
      points.push(q);p=q
    }
    legs.push({...end,from,to:points.length-1,seconds:seconds-start,elapsed:seconds,distance:distance-base})
  }
  return result(true)
}
