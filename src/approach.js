// A lookout has no access to waypoints, AI intentions or hidden positions.
// Supply fresh coordinates only for hostiles seen right now. Objects used as
// keys are opaque identities. A lost contact cannot contribute old velocity.
function makeBearingBook(){
  let last=-1,tracks=new Map(),previous=new Map(),readings=[]
  const length=Math.hypot
  const point=p=>Number.isFinite(p.x)&&Number.isFinite(p.y)
  const bearing=(dx,dy)=>(Math.round(Math.atan2(dx,-dy)*4/Math.PI)+8)%8
  function clear(){last=-1;tracks.clear();previous.clear();readings=[]}
  function sample(t,contacts,posts){
    if(!Number.isFinite(t)){clear();return []}
    if(t<last||t-last>.8)clear()
    if(last>=0&&t-last<.18)return readings
    const dt=t-last,next=new Map(),clusters=new Map()
    last=t
    const nodes=posts.filter(point)
    for(const p of contacts){
      if(!point(p)||p.id==null||next.has(p.id)||!Number.isInteger(p.side)||p.side<0||p.side>3)continue
      const q=tracks.get(p.id)
      const row={x:p.x,y:p.y,side:p.side,vx:0,vy:0,age:0}
      next.set(p.id,row)
      if(!q||q.side!==p.side)continue
      const vx=(p.x-q.x)/dt,vy=(p.y-q.y)/dt,v=length(vx,vy)
      if(v<3||v>180)continue
      const alpha=q.age?1-Math.exp(-dt/.38):1
      row.vx=q.vx+(vx-q.vx)*alpha;row.vy=q.vy+(vy-q.vy)*alpha
      row.age=q.age+dt
      if(row.age<.36||vx*row.vx+vy*row.vy<0)continue
      const speed=length(row.vx,row.vy)
      if(speed<3)continue
      let choice=null,best=1e9,sector=-1
      for(const site of nodes){
        const dx=p.x-site.x,dy=p.y-site.y,r=length(dx,dy)
        if(r>480||r<(site.home?44:64))continue
        const closing=-(dx*row.vx+dy*row.vy)/r
        const lateral=Math.abs(dx*row.vy-dy*row.vx)/speed
        if(closing<speed*.66||closing<3||lateral>(site.home?100:80))continue
        const eta=Math.max(0,(r-(site.home?44:64))/closing)
        if(eta>10)continue
        const cost=eta+lateral*.025
        if(cost<best){choice={site,eta};best=cost;sector=bearing(dx,dy)}
      }
      if(!choice)continue
      const {site,eta}=choice,key=site.key+'|'+p.side
      if(!clusters.has(key))clusters.set(key,{key,site,side:p.side,slices:Array.from({length:8},()=>[])})
      clusters.get(key).slices[sector].push({id:p.id,x:p.x,y:p.y,eta})
    }
    tracks=next
    const now=new Map(),result=[]
    for(const {key,site,side,slices} of clusters.values()){
      // A column straddling north and north-west should still read as one force.
      let group=[]
      for(let j=0;j<8;j++){
        const pair=slices[j].concat(slices[(j+1)%8])
        if(pair.length>group.length)group=pair
      }
      if(group.length<4)continue
      group.sort((a,b)=>a.eta-b.eta)
      const n=group.length,mid=group[n>>1],x=group.reduce((s,p)=>s+p.x,0)/n,y=group.reduce((s,p)=>s+p.y,0)/n
      const dir=bearing(x-site.x,y-site.y),prior=previous.get(key)
      const diff=Math.abs(dir-(prior?.dir??dir))
      const steady=prior&&Math.min(diff,8-diff)<=1
      const row={key,site,side,n,x,y,dir,members:group.map(g=>g.id),eta:mid.eta,since:steady?prior.since:t}
      now.set(key,row)
      if(steady)result.push(row)
    }
    previous=now
    readings=result.sort((a,b)=>(a.eta-(a.site.home?3:0))-(b.eta-(b.site.home?3:0))||b.n-a.n||a.side-b.side)
    return readings
  }
  return {sample,clear,read:()=>readings}
}
// A dispatch can follow one formation for a short time. Only tell the
// sovereign it changed course if the same column was seen turning away.
function followColumn(item,t){
  const {site,side,members}=item
  const distance=p=>Math.hypot(p.x-site.x,p.y-site.y)
  let crossed=false,missing=0,retreat=0,last=t,quiet=0
  const distances=new Map(),limit=site.home?44:64
  function sample(now,contacts,sites){
    const dt=now-last;last=now
    if(dt<=0)return ''
    if(dt>.8||now-t>24||!sites.some(p=>p.key===site.key))return 'end'
    let near=0,back=0,present=0
    const next=new Map()
    for(const p of contacts){
      const d=distance(p)
      if(d<=limit+38)near++
      if(!members.includes(p.id)||p.side!==side)continue
      present++
      if(d<=limit+2)crossed=true
      const prior=distances.get(p.id)
      if(prior!=null&&d-prior>=dt*8)back++
      next.set(p.id,d)
    }
    distances.clear()
    for(const [id,d] of next)distances.set(id,d)
    if(crossed){
      quiet=near===0?quiet+dt:0
      if(quiet>=4)return site.home?'city':'post'
    }else{
      missing=present<3?missing+dt:0
      if(missing>.4)return 'end'
      retreat=back>=3?retreat+dt:0
      if(retreat>=.56)return 'feint'
    }
    return ''
  }
  return {sample}
}
