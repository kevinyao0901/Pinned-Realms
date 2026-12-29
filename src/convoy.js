// The Last Backup. Distances, attacks, and messages use a game clock,
// independent of frame rate, CSS scale, animation and the free-battle world.
function makeConvoy(hero){
  const roads=[
    [[94,320],[196,151],[434,151],[677,151],[817,320]],
    [[94,320],[279,320],[456,320],[643,320],[817,320]],
    [[94,320],[205,488],[455,488],[681,488],[817,320]]
  ].map(line=>{
    let d=0
    return line.map(([x,y],i)=>{
      if(i)d+=Math.hypot(x-line[i-1][0],y-line[i-1][1])
      return {x,y,d}
    })
  })
  const west=i=>roads[i][0],length=i=>roads[i][4].d
  function point(i,d){
    const rs=roads[i]
    if(d<=0)return west(i)
    if(d>=length(i))return rs[4]
    for(let j=1;j<=4;j++)if(d<=rs[j].d){
      const a=rs[j-1],b=rs[j],t=(d-a.d)/(b.d-a.d)
      return {x:a.x+t*(b.x-a.x),y:a.y+t*(b.y-a.y)}
    }
  }
  // Lane, release time and armour. Each new wave concentrates pressure
  // somewhere else. A heavy echo costs two hearts if it reaches the core.
  const arrivals=[
    [[0,0,0],[1,1,0],[2,2,0],[1,4,0],[0,6,0],[2,7,0],[0,9,1]],
    [[2,0,1],[1,.5,0],[2,1,0],[0,2,0],[1,3.5,0],[2,4,0],[0,5,0],[0,7,1],[2,8,1],[1,9,0]],
    [[0,0,1],[2,.5,0],[1,1,1],[2,2,1],[0,3,0],[1,3.5,0],[1,4.5,0],[0,5.5,1],[2,6,0],[1,7.5,1],[2,8,1],[0,9,0]]
  ]
  const s={hero,phase:'ready',wave:0,lane:1,core:6,breaches:0,delivered:0,down:0,kills:0,
    elapsed:0,clock:0,reset:false,bindAt:0,bonus:-1,part:0,outcome:'',pulse:1,
    cart:null,echoes:[],fx:[],guards:roads.map((_,i)=>({i,site:1,wait:0,shot:0,hits:0})),results:[]}
  function mark(kind,from,to,duration=.32,who=0){
    s.fx.push({kind,x:from.x,y:from.y,tx:to.x,ty:to.y,left:duration,total:duration,who})
  }
  const post=(lane,site)=>roads[lane][site+1]
  const portal=lane=>roads[lane][3].d+80
  function incoming(i){return arrivals[s.wave].filter(a=>a[0]===i).length}
  function setLane(i){
    if(s.phase!=='ready'||!roads[i])return false
    s.lane=i;return true
  }
  function move(i,slot){
    const a=s.guards[i]
    if((s.phase!=='active'&&s.phase!=='ready')||!a||![0,1,2].includes(slot)||slot===a.site||a.wait>0)return false
    const old=post(i,a.site)
    a.site=slot
    if(s.phase==='active'){a.wait=1.15;a.shot=Math.max(.18,a.shot)}
    mark('leap',old,post(i,slot),.5)
    return true
  }
  function start(){
    if(s.phase!=='ready')return false
    s.phase='active';s.part=0;s.clock=0
    s.cart={lane:s.lane,d:0,hp:3,max:3,status:'moving'}
    s.echoes=[];s.fx=[];s.pulse=1
    return true
  }
  // One signal per wave. Choose a threatened road, including a road
  // without the current cart. The shockwave can save the last gate.
  function fire(lane){
    if(s.phase!=='active'||!s.pulse||!roads[lane])return false
    const targets=s.echoes.filter(e=>e.lane===lane&&e.hp>0)
    if(!targets.length)return false
    s.pulse=0
    for(const e of targets){
      e.hp-=5;e.lock=Math.max(e.lock,1.6)
      mark('flash',point(e.lane,e.d),point(e.lane,e.d),.55)
    }
    return true
  }
  function refit(i){
    if(s.phase!=='camp'||![0,1,2].includes(i))return false
    s.bonus=i
    if(i===2)s.core=Math.min(6,s.core+2)
    s.wave++;s.phase='ready';s.cart=null;s.fx=[]
    for(const a of s.guards){a.wait=a.shot=0}
    return true
  }
  function reach(){return s.bonus===0?164:124}
  function end(){
    s.phase='end'
    const perfect=s.delivered===3&&s.breaches===0
    s.outcome=s.core>0&&s.delivered>=2?(perfect?'secret':'won'):'lost'
  }
  function shoot(a,dt){
    a.shot=Math.max(0,a.shot-dt);a.wait=Math.max(0,a.wait-dt)
    if(a.shot>0)return
    const p=post(a.i,a.site)
    const range=reach()
    let target=null
    for(const e of s.echoes)if(e.lane===a.i&&e.hp>0&&Math.abs(e.d-p.d)<range&&(!target||e.d<target.d))target=e
    if(!target)return
    const at=point(a.i,target.d)
    a.shot=.62/(hero===0?1.1:1)
    a.hits++
    target.hp-=2
    mark('shot',p,at,.24,a.i)
    if(hero===2&&s.elapsed>=s.bindAt&&target.hp>0){
      s.bindAt=s.elapsed+22;target.lock=4;mark('bind',at,at,.7)
    }
    if(hero===3&&a.hits%4===0){
      const other=s.echoes.filter(e=>e.hp>0&&e!==target).sort((x,y)=>x.d-y.d)[0]||target
      other.hp-=2;mark('twin',p,point(other.lane,other.d),.38)
    }
  }
  function advance(dt){
    s.clock+=dt;s.elapsed+=dt
    const wave=arrivals[s.wave]
    for(const fx of s.fx)fx.left-=dt
    s.fx=s.fx.filter(f=>f.left>0)
    while(s.part<wave.length&&wave[s.part][1]<=s.clock){
      const [lane,,heavy]=wave[s.part++],hp=(heavy?15:8)+s.wave*2
      s.echoes.push({lane,hp,max:hp,d:portal(lane),heavy,lock:0,touched:false,
        speed:(heavy?35:46)+s.wave*2})
    }
    const box=s.cart
    if(box.status==='moving'&&s.clock>2){
      box.d+=dt*41
      if(box.d>=length(box.lane)){
        box.status='safe';s.delivered++
        const end=point(box.lane,box.d);mark('safe',end,end,.9)
      }
    }
    for(const a of s.guards)shoot(a,dt)
    for(const e of s.echoes){
      if(e.hp<=0){s.kills++;const p=point(e.lane,e.d);mark('fall',p,p,.38);continue}
      if(e.lock>0)e.lock=Math.max(0,e.lock-dt)
      else e.d-=dt*e.speed
      if(box.status==='moving'&&e.lane===box.lane&&!e.touched&&Math.abs(e.d-box.d)<24){
        e.touched=true
        if(s.bonus===1)s.bonus=-1
        else box.hp-=e.heavy?2:1
        if(box.hp<=0&&hero===1&&!s.reset){box.hp=box.max;s.reset=true}
        const p=point(box.lane,box.d)
        mark('impact',p,p,.53)
        if(box.hp<=0){box.status='lost';box.hp=0;s.down++}
      }
      if(e.d<=30){
        s.breaches++;s.core=Math.max(0,s.core-(e.heavy?2:1));e.hp=0
        mark('impact',west(0),west(0),.65)
      }
    }
    s.echoes=s.echoes.filter(e=>e.hp>0)
    if(!s.core){end();return}
    if(s.part===wave.length&&!s.echoes.length&&box.status!=='moving'){
      s.results.push(box.status)
      if(s.wave===2||s.down>=2)end()
      else s.phase='camp'
    }
  }
  function tick(dt){
    if(!Number.isFinite(dt)||dt<=0||s.phase!=='active')return
    let left=Math.min(.18,dt)
    while(left>1e-7&&s.phase==='active'){
      const slice=Math.min(.025,left)
      advance(slice);left-=slice
    }
  }
  return {s,point,roads,post,portal,length,reach,incoming,move,start,tick,fire,refit,setLane}
}
