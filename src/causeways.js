// Bake a road network on the same navigation graph used by the army.
// Buckets point to short lists of candidate segments. They are only a broad
// phase: on a river bank the exact point-to-segment test still applies.
const causeways=(()=>{
  const buckets=[],lanes=[]
  const radius=15,margin=radius+sz
  function gap(a,b,x,y){
    const dx=b.x-a.x,dy=b.y-a.y
    const k=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1)))
    return (x-a.x-k*dx)**2+(y-a.y-k*dy)**2
  }
  function register(a,b){
    const minX=Math.max(0,Math.floor((Math.min(a.x,b.x)-margin)/sz))
    const minY=Math.max(0,Math.floor((Math.min(a.y,b.y)-margin)/sz))
    const maxX=Math.min(cols-1,Math.floor((Math.max(a.x,b.x)+margin)/sz))
    const maxY=Math.min(rows-1,Math.floor((Math.max(a.y,b.y)+margin)/sz))
    const segment={a,b}
    for(let i=minX;i<=maxX;i++)for(let j=minY;j<=maxY;j++){
      const k=i+j*cols,v=cells[k]
      if(!v.wall&&gap(a,b,v.x,v.y)<margin*margin)(buckets[k]??=[]).push(segment)
    }
  }
  function on(p){
    const bucket=buckets[index(p.x,p.y)]
    if(!bucket)return false
    for(const {a,b} of bucket)if(gap(a,b,p.x,p.y)<=radius*radius)return true
    return false
  }
  function reset(){buckets.length=0;lanes.length=0}
  function groundSpeed(p,team,works=1){
    if(on(p))return decrees.road(team)*works
    const pace=wilds.pace(p)
    return 68*(pace<1?Math.min(works,pace):works*pace)
  }
  function marchSpeed(u,works=1){return u.post?43:watch.sprint(u)?102*works:groundSpeed(u,u.team,works)}
  function add(a,b){
    const path=traceRoad(a,b,{snap,field,blocked,clearLine})
    if(path.length<2)return
    lanes.push(path)
    for(let j=1;j<path.length;j++)register(path[j-1],path[j])
  }
  function build(){
    reset()
    for(const t of teams){
      const y=bridges[t.y<mid.y?0:2]
      add(t,{x:river(y),y})
      add(t,mid)
    }
    for(const p of camps){
      const city=teams.slice().filter(t=>(t.x<W/2)===(p.x<W/2)).sort((a,b)=>dist(a,p)-dist(b,p))[0]
      add(p,city)
    }
  }
  function network(g){
    g.beginPath()
    for(let lane of lanes){
      g.moveTo(lane[0].x,lane[0].y)
      for(let j=1;j<lane.length;j++)g.lineTo(lane[j].x,lane[j].y)
    }
  }
  function paint(g){
    let state=mapSeed
    const rnd=()=>((state=state*16807%2147483647)/2147483647)
    g.save();g.lineJoin=g.lineCap='round'
    network(g)
    const layers=[[22,'#65582e34'],[17,'#5f44236b'],[14,'#99814c8f'],[12,'#baa073bc'],[9,'#d5ba82cc'],[5,'#a684505e'],[2,'#d1ae7650']]
    for(const [w,tint] of layers){g.strokeStyle=tint;g.lineWidth=w;g.stroke()}
    for(const lane of lanes){
      for(let j=1;j<lane.length;j++){
        const a=lane[j-1],b=lane[j],d=dist(a,b)
        const dx=(b.x-a.x)/d,dy=(b.y-a.y)/d
        for(let s=0;s<d;s+=2+rnd()*2){
          const edge=rnd()<.45,offset=(rnd()<.5?-1:1)*(edge?7+rnd()*3:rnd()*5)
          const x=a.x+dx*s-dy*offset,y=a.y+dy*s+dx*offset
          g.fillStyle=edge?(rnd()<.65?'#574e3055':'#d8cd7f77'):(rnd()<.5?'#ffeca05e':'#7a542944')
          g.beginPath();g.ellipse(x,y,1+rnd()*2,.5+rnd(),Math.atan2(dy,dx),0,2*PI);g.fill()
        }
      }
    }
    g.restore()
  }
  function overlay(g){
    g.save();g.lineCap=g.lineJoin='round';network(g)
    g.strokeStyle='#61472e9e';g.lineWidth=5;g.stroke()
    g.setLineDash([12,8]);g.lineWidth=2;g.strokeStyle='#ffec99';g.stroke();g.restore()
  }
  function dust(g,u){
    if(!u.walk||u.post||u.hold||!on(u)||watch.sprint(u))return
    const t=(time*3+u.phase)%1,dx=u.left?1:-1
    g.fillStyle='#ffd88677';g.beginPath()
    g.ellipse(u.x+dx*(9+8*t),u.y+7-5*t,2+3*t,1+2*t,0,0,PI*2);g.fill()
    g.fillStyle='#ffecc38f';g.fillRect(u.x+dx*(11+9*t),u.y+9,2,1)
  }
  return {build,reset,on,lanes,marchSpeed,groundSpeed,paint,overlay,dust}
})()
