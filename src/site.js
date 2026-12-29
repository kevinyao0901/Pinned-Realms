// Return an integer world-space base center {x,y}, or null if no legal
// integer site exists 85..113 units from this post. The caller supplies all
// bridge and ford centers. posts may include the parent by value or identity.
// Terrain is queried at world-unit resolution over the entire 61 x 29 base.
// No random stream, terrain, road or landmark is changed.
function chooseWorkSite(post,obstacles){
  const {blocked,W,H,roads=[],cities=[],posts=[],bridgePoints=[]}=obstacles
  const px=post.x,py=post.y,ox=Math.round(px),oy=Math.round(py)
  const hash=Math.imul(ox,73856093)^Math.imul(oy,19349663)
  const prefer=hash&1?1:-1,rise=[0,15,25,35][(hash>>>6)&3]

  // Inflate existing landmarks by the work's projected bounds, including
  // a few units of space for flags and progress bars. y increases downward.
  const boxes=[],partitions=[]
  function reserve(p,half,above,below){
    boxes.push([p.x-half-42,p.x+half+42,p.y-above-25,p.y+below+65])
  }
  reserve(post,38,61,22)
  for(const p of posts)if(p.x!==px||p.y!==py){
    reserve(p,38,61,22)
    // Adjacent posts choose independently. Keep each work's projected
    // half-width on its side of the perpendicular bisector, in either order.
    const u=p.x-px,v=p.y-py,d2=u*u+v*v
    if(d2<344*344)partitions.push({u,v,limit:d2/2-37*Math.abs(u)-40*Math.abs(v)-3*Math.sqrt(d2)})
  }
  for(const p of cities)reserve(p,80,117,53)
  for(const p of bridgePoints)reserve(p,79,54,47)

  // Segment/box separating axes. Long roads can cross the foundation even
  // if neither endpoint is anywhere near the outpost.
  const segments=[]
  for(const road of roads)for(let i=road.length===1?0:1;i<road.length;i++){
    const a=road[i-1]||road[i],b=road[i]
    const x=(a.x+b.x)/2,y=(a.y+b.y)/2,u=b.x-x,v=b.y-y
    const w=Math.abs(u),h=Math.abs(v)
    if(Math.abs(x-px)<=w+165&&Math.abs(y-py)<=h+188)segments.push({x,y,u,v,w,h})
  }
  function crosses(s,x,y,w,h){
    const dx=x-s.x,dy=y-s.y
    return Math.abs(dx)<=w+s.w&&Math.abs(dy)<=h+s.h&&
      Math.abs(dx*s.v-dy*s.u)<=w*s.h+h*s.w
  }

  // Nearby tests overlap heavily on a narrow strip of land. Memoize only
  // this search's integer samples, including the roof and the access path.
  const terrain=new Uint8Array(320*336)
  function wall(x,y){
    const i=(y-oy+192)*320+x-ox+160
    if(!terrain[i])terrain[i]=blocked(x,y)?2:1
    return terrain[i]===2
  }
  function footing(x,y){
    for(let j=y-14;j<=y+14;j++)for(let i=x-30;i<=x+30;i++)if(wall(i,j))return false
    return true
  }
  function approachClear(x,y){
    const dx=x-ox,dy=y-oy,n=Math.max(Math.abs(dx),Math.abs(dy))
    for(let i=1;i<n;i++)if(wall(ox+Math.round(dx*i/n),oy+Math.round(dy*i/n)))return false
    return true
  }
  function backdropClear(x,y){
    for(let j=-60;j<=20;j+=10)for(const i of [-37,-18,0,18,37])if(wall(x+i,y+j))return false
    return true
  }

  function search(step){
    const choices=[],limit=Math.floor(113/step)*step
    for(let dy=-limit;dy<=limit;dy+=step)for(let dx=-limit;dx<=limit;dx+=step){
      if(step===1&&dx%5===0&&dy%5===0)continue
      const x=ox+dx,y=oy+dy,r2=(x-px)**2+(y-py)**2
      if(r2<85*85||r2>113*113||x<40||x>W-40||y<61||y>H-21)continue
      if(boxes.some(b=>x>=b[0]&&x<=b[1]&&y>=b[2]&&y<=b[3]))continue
      if(partitions.some(p=>(x-px)*p.u+(y-py)*p.v>p.limit))continue
      // Keep the full 15-unit marching corridor clear of the footing.
      if(segments.some(s=>crosses(s,x,y,45,29)))continue
      let cost=Math.abs(r2-10000)/100+Math.abs(dy+rise)+(dx*prefer<0?4:0)
      if(segments.some(s=>crosses(s,x,y-20,49,52)))cost+=110
      choices.push({x,y,cost})
    }
    choices.sort((a,b)=>a.cost-b.cost||a.y-b.y||a.x-b.x)
    let best=null,score=Infinity
    for(const q of choices){
      let {x,y,cost}=q
      if(cost>=score)break
      if(wall(x,y)||wall(x-30,y-14)||wall(x+30,y-14)||wall(x-30,y+14)||wall(x+30,y+14))continue
      if(!approachClear(x,y))cost+=400
      if(cost>=score)continue
      if(!backdropClear(x,y))cost+=75
      if(cost>=score||!footing(x,y))continue
      score=cost;best={x,y}
    }
    return best
  }
  // Fast common case, then a complete integer search for cramped shores.
  return search(5)||search(1)
}
