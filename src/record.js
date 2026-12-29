// Compact free-battle snapshots. Know every position for the post-game map,
// but never carry unobserved enemy locations into the live report.
function battleArchive(){
  let frames=[],events=[],stride=1,next=0,peaks=[],fall=[],duration=0,tags=new Map()
  function reset(){
    frames=[];events=[];stride=1;next=0;duration=0;tags.clear()
    peaks=[0,0,0,0];fall=[null,null,null,null]
  }
  function note(t,id,side=-1,info='',gap=0){
    const key=id+'/'+side
    if((tags.get(key)??-10000)+gap>t)return
    tags.set(key,t)
    if(events.length>=144)events.splice(1,1)
    events.push({t,id,side,info})
  }
  function capture(t,city,army,posts,barriers,weather,crown,force=false){
    if(!force&&t+1e-6<next)return
    duration=t
    if(frames.length>=900){
      frames=frames.filter((_,i)=>i%2===0)
      stride*=2
    }
    const totals=[0,0,0,0],points=new Uint16Array(army.length*3)
    let n=0
    for(const u of army)if(u.team<4&&u.hp>0){
      points[n++]=Math.round(u.x);points[n++]=Math.round(u.y)
      points[n++]=u.team+(u.hold?4:0)
      totals[u.team]++
    }
    const hp=city.map(c=>c.hp),sites=posts.map(p=>p.owner),gates=barriers.map(p=>!!p.hp)
    const frame={t,hp,army:points.subarray(0,n),totals,sites,gates,weather,crown}
    const prev=frames[frames.length-1]
    for(let i=0;i<4;i++){
      peaks[i]=Math.max(peaks[i],totals[i])
      if(prev?.hp[i]&&!hp[i]&&fall[i]===null){fall[i]=t;note(t,'fallen',i)}
    }
    if(prev&&crown>=0&&prev.crown!==crown)note(t,'throne',crown,'',10)
    if(prev&&weather!==prev.weather)note(t,'sky',-1,weather)
    if(prev&&Math.abs(prev.t-t)<.001)frames.pop()
    frames.push(frame)
    next=(Math.floor((t+1e-6)/stride)+1)*stride
  }
  function index(t){
    let lo=0,hi=frames.length-1
    while(lo<hi){
      const mid=(lo+hi)>>1
      if(frames[mid].t<t)lo=mid+1
      else hi=mid
    }
    return lo
  }
  return {reset,capture,note,index,read:()=>({frames,events,peaks,fall,duration,stride})}
}
