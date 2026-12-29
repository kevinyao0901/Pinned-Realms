// One instance per patrol per map. Inputs are public coordinates, terrain
// projection, this patrol's live positions and the simulation clock in seconds.
function makePatrol(W,H,team,snap,landmarks=[]){
  const lane=team&7,direction=lane<4?1:-1
  const padX=Math.min(18,W/4),padY=Math.min(18,H/4)
  const w=W-2*padX,h=H-2*padY
  const cols=Math.max(1,Math.ceil(w/176)),rows=Math.max(1,Math.ceil(h/176))
  const route=[],used=new Set(),sites=new Map()
  // Keep landmarks in their local sector, without retaining any entity.
  for(const {x,y} of landmarks){
    const i=Math.max(0,Math.min(cols,Math.round((x-padX)*cols/w)))
    const j=Math.max(0,Math.min(rows,Math.round((y-padY)*rows/h)))
    const key=j*(cols+1)+i
    if(!sites.has(key))sites.set(key,[])
    sites.get(key).push({x,y})
  }
  function add(x,y){
    const p=snap({x,y})
    if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y))return
    const id=p.x+','+p.y
    if(used.has(id))return
    used.add(id)
    route.push(Object.freeze({x:p.x,y:p.y}))
  }
  // Sweep from the perimeter inward. Teams 0..3 and 4..7 start half a
  // perimeter apart and go opposite ways. A second pass fills the gaps,
  // including new approaches to shores where snap merged several targets.
  function sweep(scale){
    const nx=cols*scale,ny=rows*scale
    for(let a=0;a*2<=Math.min(nx,ny);a++){
      const b=nx-a,c=ny-a,ring=[]
      for(let x=a;x<=b;x++)ring.push([x,a])
      for(let y=a+1;y<=c;y++)ring.push([b,y])
      if(c>a)for(let x=b-1;x>=a;x--)ring.push([x,c])
      if(b>a)for(let y=c-1;y>a;y--)ring.push([a,y])
      const n=ring.length,first=Math.floor(n*lane/8)
      for(let k=0;k<n;k++){
        const [i,j]=ring[(first+direction*k+n)%n]
        if(scale===2&&!(i%2||j%2))continue
        add(padX+w*i/nx,padY+h*j/ny)
        if(scale===1){
          const local=sites.get(j*(cols+1)+i)
          if(local)for(const p of local)add(p.x,p.y)
        }
      }
    }
  }
  sweep(1)
  sweep(2)
  let index=0,best=Infinity,since=0
  function reset(){index=0;best=Infinity;since=0}
  function next(){return route[index]??null}
  function order(group,now){
    if(!group.length)return next()
    // Skip points already within reach, but never spin on a tiny island
    // where every projected point belongs to the same 64-unit disc.
    for(let k=0;k<route.length;k++){
      const goal=route[index]
      let distance=Infinity
      for(const u of group){
        distance=Math.min(distance,(u.x-goal.x)**2+(u.y-goal.y)**2)
        if(distance<=64*64)break
      }
      if(distance>64*64){
        if(distance<best||now<since){best=distance;since=now}
        if(now-since<22)return goal
      }
      index=(index+1)%route.length
      best=Infinity
    }
    return next()
  }
  return {order,next,reset}
}
