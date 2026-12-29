// A captured post has one workshop site. Construction and repairs are free
// battle systems. The daily test and Letter Zero use their original rules.
const engineers=(()=>{
  const ui=/* TEXT */,stories=/* STORY */
  const kinds=['tower','palisade','tent'],station=['granary','beacon','forge']
  const radius=[310,116,132],cost=6,health=12
  const projects=new Map(),sites=new Map(),memoirs=[],first=new Set()
  const menu=$('worksMenu'),build=$('worksBuild'),gate=$('worksDrill')
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')
  let current=null,choice=0,confirm=false,last=-100,markers=[],slows=[]
  const free=()=>mode==='play'&&!campaign.active()&&!daily.active()
  const active=w=>w&&w.hp>0&&w.post.owner===w.team
  const finished=w=>active(w)&&w.age>=cost
  const constructing=p=>active(projects.get(p))&&projects.get(p).age<cost
  function count(i){
    let n=0
    for(const w of projects.values())if(active(w)&&w.team===i)n++
    return n
  }
  function reset(){
    projects.clear();sites.clear();memoirs.length=0;first.clear()
    markers=[];slows=[];current=null;choice=0;confirm=false
    if(menu.open)menu.close()
  }
  function site(p){
    if(!sites.has(p)){
      const bridgePoints=bridges.map(y=>({x:river(y),y})).concat(fords.map(x=>({x,y:creek(x)})))
      sites.set(p,chooseWorkSite(p,{W,H,blocked,bridgePoints,cities:teams,posts:camps,roads:causeways.lanes}))
    }
    return sites.get(p)
  }
  const owned=()=>camps.filter(p=>p.owner===me).sort((a,b)=>(a.x<W/2?0:1)-(b.x<W/2?0:1)||a.y-b.y)
  const gap=p=>Math.max(0,(p?.clearAt||0)-time)
  const siteName=p=>(p.x<W/2?ui.west:ui.east)+' · '+ui.sites[station.indexOf(p.kind)]
  function reason(p,i){
    if(!p||p.owner!==i||!camps.includes(p))return ui.land
    if(!teams[i].hp)return ui.closed
    if(projects.has(p))return ui.inUse
    if(gap(p)>0)return ui.wait+' '+Math.ceil(gap(p))+'s'
    if(count(i)>=2)return ui.full
    return site(p)?'':ui.shore
  }
  function start(p,kind,i){
    if(!free()||!kinds.includes(kind)||reason(p,i))return false
    const w={...site(p),post:p,kind,team:i,hp:health,age:0,pulse:4,ping:0,danger:false,record:null}
    projects.set(p,w)
    if(i===me)say(ui.kinds[kinds.indexOf(kind)]+' · '+ui.cost)
    return true
  }
  function dispatch(story,line){
    if(!plot)return
    broadcasts.unshift([$('clock').textContent,ui.letter+' · '+story.title,[me,line]])
    unread++
  }
  function completed(w){
    chronicle.event('works',w.team,ui.kinds[kinds.indexOf(w.kind)])
    if(w.team!==me)return
    const k=kinds.indexOf(w.kind)
    say(ui.kinds[k]+' · '+ui.complete)
    bond(me,3,ui.done,'fieldwork')
    fx.push({x:w.x,y:w.y-35,tag:ui.done,life:.85})
    if(!plot||first.has(k))return
    first.add(k)
    const story=stories[me][k]
    w.record={story,outcome:'held'}
    memoirs.push(w.record)
    dispatch(story,story.built)
  }
  function clear(w,why){
    projects.delete(w.post);w.post.clearAt=time+20;w.hp=0
    if(w.team!==me)return
    say(ui.kinds[kinds.indexOf(w.kind)]+' · '+ui[why])
    if(w.record){
      w.record.outcome=why==='retired'?'retired':'lost'
      dispatch(w.record.story,w.record.story[w.record.outcome])
    }
  }
  function arrive(p,i){
    const old=projects.get(p)
    if(old&&old.team!==i)clear(old,'took')
    if(!free())return false
    if(i===me&&site(p)&&!gap(p)&&count(me)<2){say(ui.new);return true}
    // Rival construction uses the same post, cooldown and quota checks.
    if(i!==me)p.planAt=time+2
  }
  function opponent(p){
    const i=p.owner
    if(i<0||i===me||!teams[i].hp||!p.planAt||time<p.planAt||projects.has(p))return
    p.planAt=time+5
    if(reason(p,i))return
    const wounded=units.some(u=>u.team===i&&u.hp<3&&dist(u,p)<168)
    const kind=wounded?'tent':p.kind==='beacon'?'palisade':i===3?'tower':p.kind==='forge'?'tower':'tent'
    start(p,kind,i)
  }
  function restore(w){
    const friends=units.filter(u=>u.team===w.team&&u.hp>0&&u.hp<4&&dist(w,u)<=radius[2])
    friends.sort((a,b)=>a.hp-b.hp||dist(w,a)-dist(w,b))
    for(const u of friends.slice(0,3)){
      u.hp=Math.min(4,u.hp+1)
      if(w.team===me)fx.push({x:u.x,y:u.y-7,tag:'+1',life:.85})
    }
  }
  function update(dt){
    if(!free())return
    for(const p of camps)opponent(p)
    slows.length=0
    for(const w of projects.values()){
      if(w.post.owner!==w.team){clear(w,'took');continue}
      let n=0
      for(const u of units){
        if(u.team===4||u.team===w.team||u.hp<=0||Math.abs(u.x-w.x)>46)continue
        if(!parley.friends(w.team,u.team)&&dist(w,u)<=46)n++
        if(n===3)break
      }
      w.danger=n>0
      if(n){
        if(w.team===me&&time>=w.ping){say(ui.attacked+' · '+siteName(w.post));w.ping=time+6}
        w.hp-=dt*n
        if(w.hp<1e-6){clear(w,'razed');continue}
      }
      if(w.age<cost){
        w.age+=dt
        if(w.age<cost-1e-6)continue
        w.age=cost;completed(w)
      }else if(w.kind==='tent'&&(w.pulse-=dt)<=1e-6){restore(w);w.pulse+=4}
      if(w.kind==='palisade')slows.push(w)
    }
  }
  function pace(u){
    if(!slows.length||u.post||u.team===4)return 1
    for(const w of slows)if(w.team!==u.team&&Math.abs(w.x-u.x)<=radius[1]&&finished(w)&&
       !parley.friends(w.team,u.team)&&dist(w,u)<=radius[1])return .72
    return 1
  }
  function vision(i,list){
    for(const w of projects.values())if(w.team===i&&w.kind==='tower'&&finished(w))list.push({x:w.x,y:w.y,r:radius[0]})
  }
  function epilogue(){
    if(!plot||!memoirs.length)return ''
    const tales=memoirs.map(({story,outcome})=>'<b>'+story.title+'</b>'+story.built+'<br>'+story[outcome]).join('<br><br>')
    return '<div class="ferry-log"><b>'+ui.record+' · '+teams[me].name+'</b>'+tales+'</div>'
  }
  /* DISPLAY */
  return {reset,arrive,active:free,update,pace,vision,constructing,epilogue,site,start,get:p=>projects.get(p),
    draw,radar,mark,tap,hud:()=>{gate.hidden=!free()},open,animate,isOpen:()=>!!menu.open}
})()
