// Optional free-battle objective. Site positions and weather are public.
const lamps=(()=>{
  const ui=/* TEXT */,letters=/* STORY */
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')
  const forecastKey=$('forecast')
  const node=(tag,cls='',txt='')=>{
    const e=document.createElement(tag);e.className=cls
    if(txt)e.textContent=txt
    return e
  }
  let enabled=false,round=0,sites=[],rule=null,sent=false,spoke=[],last=null
  function active(){return enabled&&mode==='play'&&!academy.active()&&!campaign.active()&&!daily.active()}
  function reset(){
    round=0;sent=false;spoke=[];last=null
    rule=makeSeasonLamps(mapSeed,parley.friends,mid.x)
    sites=rule.pair(camps,round)
  }
  const count=p=>rule.status(p,units,time,me)
  function tell(column){
    if(!plot||spoke[column])return
    spoke[column]=true
    last=letters[me][column]
    const stamp=[Math.floor(time/60),Math.floor(time%60)].map(n=>String(n).padStart(2,'0')).join(':')
    broadcasts.unshift([stamp,ui.name,[me,last]]);unread++
  }
  function settle(){
    if(!active())return ''
    const tried=sent||sites.some(p=>{const s=count(p);return s.count+s.locked>0})
    const winners=rule.resolve(camps,units,round,time,climate)
    if(!climate)for(const i of winners){
      const t=teams[i]
      if(t.hp>0)t.hp=Math.min(t.max,t.hp+3)
    }
    sites=rule.pair(camps,++round);sent=false
    if(!rule.won(me)){if(tried)tell(3);return ''}
    tell(climate)
    chronicle.event('lamp',me,climates[climate].label)
    return ui.success+' · '+ui.weather[climate]
  }
  // Bonuses are cleared on every map reset. Daily, training and story
  // scenarios never resolve the lamps, even if free battle has them on.
  function speed(i){return enabled&&rule?rule.speed(i,climate):1}
  function sight(i){return enabled&&rule?rule.sight(i,climate):0}
  function draw(){
    if(!active())return
    const size=Math.min(104,Math.max(31,20/cam.k))
    for(const p of sites){
      const s=count(p)
      const tone=s.ready?'#9ffbcc':s.contested?'#ff9a88':'#ffde80'
      c.save();c.strokeStyle=tone;c.lineWidth=Math.min(5,1.35/cam.k)
      c.setLineDash([9,6]);c.beginPath();c.arc(p.x,p.y,64,0,Math.PI*2);c.stroke();c.restore()
      const sign=p.x>W-160?-1:1
      drawForecastVane(c,p.x+(32+size*.4)*sign,p.y+5,size,forecast,
        reduced?.matches?0:time,Math.min(s.count/3,1),s.ready)
    }
  }
  function radar(){
    if(!active())return
    mc.save()
    for(const p of sites){
      mc.strokeStyle='#ffdb74';mc.lineWidth=12;mc.beginPath();mc.arc(p.x,p.y,62,0,Math.PI*2);mc.stroke()
    }
    mc.restore()
  }
  function dispatch(t,r,army,view){
    const i=t.i,eta=changeAt-time
    if(!active()||!t.hp||watch.alarm(t)||eta>17||army.length<7)return army
    const ballot=election.state()
    if(ballot.leader!==-1&&ballot.support[ballot.leader]>=ballot.goal/2)return army
    if(r.lamp!==round){
      if(army.length<14||eta<3)return army
      const free=army.filter(u=>!(u.lock>time)&&u.mail==null&&!watch.sprint(u))
      if(free.length<10)return army
      const choices=sites.filter(p=>!sees(p,view)||!parley.friends(i,p.owner))
      let best=Infinity,group=null,post=null
      for(const p of choices){
        const squad=free.slice().sort((a,b)=>dist(a,p)-dist(b,p)).slice(0,7)
        const d=dist(squad[4],p)
        if(d<best&&d<Math.min(620,Math.max(70,(eta-2)*48))){
          best=d;group=squad;post=p
        }
      }
      if(!post)return army
      r.lamp=round;r.column=group;r.lampPost=post
    }
    const p=r.lampPost
    if(sees(p,view)&&parley.friends(i,p.owner))return army
    const crew=army.filter(u=>r.column.includes(u))
    if(crew.length<3)return army
    const march=[]
    for(const u of crew){
      if(dist(u,p)<52&&p.owner===i){if(!u.hold)hold(u,true)}
      else march.push(u)
    }
    if(march.length)order(march,{x:p.x,y:p.y,team:4})
    return army.filter(u=>!crew.includes(u))
  }
  function settings(host){
    const row=node('div','lamp-pref'),key=node('button','lamp-key')
    function sync(){
      key.textContent=ui.name+' · '+(enabled?ui.on:ui.off)
      key.setAttribute('aria-pressed',String(enabled))
    }
    key.onclick=()=>{enabled=!enabled;sync();hud()}
    sync();row.append(key,node('span','',ui.short));host.append(row)
  }
  function mobile(p){
    return mine().filter(u=>u.hp>0&&!u.hold&&!(u.lock>time)&&!watch.sprint(u)&&u.mail==null)
      .sort((a,b)=>dist(a,p)-dist(b,p)).slice(0,8)
  }
  function command(p,move){
    if(!active()||!panel.open)return
    if(move){
      const group=mobile(p)
      if(!group.length)return
      sent=true
      order(group,{x:p.x,y:p.y,team:4})
      selected=selected.filter(u=>!group.includes(u))
      chronicle.event('lampOrder',me,String(group.length),3)
      say(ui.send+' · '+group.length+ui.units)
    }
    panel.close();focusField(p);fx.push({x:p.x,y:p.y,life:.52,ring:true});hud()
  }
  function inspect(){
    if(!active()||aim||touchInUse()||drag||story.open)return
    if(panel.open)panel.close()
    clearFieldInput(true);show(ui.name,'')
    const root=node('div','lamp-pane')
    const head=node('div','lamp-head'),icon=surface(126,186)
    drawForecastVane(icon.getContext('2d'),63,178,119,forecast,0,1,true)
    const top=node('div')
    top.append(node('b','',climates[forecast].label+' · '+Math.max(1,Math.ceil(changeAt-time))+ui.s),
      node('div','',ui.weather[forecast]))
    head.append(icon,top);root.append(head,node('div','',ui.rules))
    if(rule.won(me)&&climate!==0)root.append(node('b','',ui.current+' · '+ui.weather[climate]))
    for(const p of sites){
      const s=count(p)
      const title=ui.banks[+(p.x>=mid.x)]+' · '+s.count+'/3 · '+
        (s.ready?ui.ready:!s.owned?ui.capture:s.contested?ui.busy:ui.need+' '+Math.max(0,3-s.count))+
        (s.locked?' · '+ui.locked+' '+s.locked:'')
      const row=node('div','lamp-orders'),size=mobile(p).length
      const look=node('button','',ui.watch),move=node('button','',ui.send+' ×'+size)
      const bank=ui.banks[+(p.x>=mid.x)]
      look.setAttribute('aria-label',bank+' · '+ui.watch)
      move.setAttribute('aria-label',bank+' · '+move.textContent)
      look.onclick=()=>command(p,false)
      move.onclick=()=>command(p,true);move.disabled=!size
      row.append(node('strong','',title),look,move);root.append(row)
    }
    root.append(node('div','lamp-limits',ui.armies))
    if(plot&&last){
      const chat=node('div','lamp-speech')
      chat.append(avatar(me),node('span','',last));root.append(chat)
    }
    $('detail').append(root)
    panel.scrollTop=0
  }
  let previous=null
  function sync(){
    const on=active()
    if(on!==previous){
      previous=on
      forecastKey.classList.toggle('lamp-ready',on)
      forecastKey.tabIndex=on?0:-1
      if(on){forecastKey.setAttribute?.('role','button');forecastKey.title=ui.shortcut}
      else{forecastKey.removeAttribute?.('role');forecastKey.title=''}
    }
    if(on&&rule.won(me)&&climate!==0)$('weather').textContent=sky().icon+' '+sky().label+' · '+ui.boon[climate]
    const footer=$('matchGoal')
    const text=campaign.active()||daily.active()?'':ui.goal[election.rule()==='conquest'?1:0]
    if(footer&&footer.textContent!==text)footer.textContent=text
  }
  forecastKey.onclick=()=>{if(!panel.open)inspect()}
  forecastKey.onkeydown=e=>{
    if(!active()||!['Enter',' '].includes(e.key))return
    e.stopPropagation();e.preventDefault();inspect()
  }
  const prior=$('pause').onclick
  $('pause').onclick=()=>{
    prior()
    if(!active()||!panel.open)return
    const entry=node('button','vote-pause',ui.name+' · '+forecastKey.textContent)
    entry.onclick=inspect;$('detail').prepend(entry)
  }
  return {reset,active,settle,speed,sight,draw,radar,dispatch,settings,inspect,sync}
})()
