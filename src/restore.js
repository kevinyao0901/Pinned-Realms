// Optional for all four sides in ordinary free play. Post capture and
// soldiers remain under the existing battle rules. No units are created.
const homecoming=(()=>{
  const ui=/* HOME TEXT */
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')
  let on=false,books=[]
  function node(tag,cls='',label=''){
    const el=document.createElement(tag);el.className=cls
    if(label)el.textContent=label
    return el
  }
  function button(label,action){
    const b=node('button','',label);b.type='button';b.onclick=action;return b
  }
  function settings(host){
    const row=node('details','rebuild-rule'),summary=node('summary')
    const toggle=button('',()=>{
      if(mode!=='pick')return
      on=!on;update()
    })
    function update(){
      toggle.setAttribute?.('aria-pressed',String(on))
      toggle.textContent=ui.switch+' · '+(on?ui.on:ui.off)
      summary.textContent=ui.label+' · '+(on?ui.on:ui.off)
    }
    update();row.append(summary,node('p','',ui.hint),toggle);host.append(row)
  }
  function reset(){
    books=teams.map(()=>({log:restorationRecord(),workers:0,peace:0,closed:false,post:null}))
  }
  function enabled(){
    return on&&mode==='play'&&!league.active()&&!campaign.active()&&!academy.active()&&!daily.active()
  }
  function choose(t,limit){
    return takeRebuilders(units,t,time,()=>false,u=>!watch.sprint(u),dist,limit)
  }
  function send(t,group){
    if(!group.length)return
    order(group,{x:t.x,y:t.y,team:4})
    if(t.i===me){
      selected=selected.filter(u=>!group.includes(u))
      say(ui.send+' ×'+group.length)
    }
  }
  function firstBreach(i){
    return enabled()&&books[i]?.log.summary().phase==='whole'
  }
  function notice(t,event){
    if(!event)return
    if(t.i!==me)t.think=0
    if(event==='built'){
      // Keep the skill and recall clocks, army, post timers and forge charges.
      // The rebuilt gate starts its own recruit interval and ten quiet seconds.
      reopenCapital(t,time,recruitDelay(t))
      books[t.i].peace=t.healAt
      doctrines.reopened(t.i)
      chronicle.event('returnHome',t.i,ui.built)
    }
    if(t.i!==me)return
    say(ui[event]+(event==='breach'?' · '+ui.notice:''))
    if(event==='late')chronicle.event('returnHome',me,ui.late)
    if(!plot)return
    const stamp=[Math.floor(time/60),Math.floor(time%60)].map(n=>String(n).padStart(2,'0')).join(':')
    const i=['breach','built','late'].indexOf(event)
    broadcasts.unshift([stamp,ui.label,[me,ui.lines[me][i]]]);unread++
  }
  // Called after the dead have been removed. An empty garrison has no
  // grace life. The existing elimination check sees any new walls this tick.
  function update(dt){
    if(!enabled())return
    for(const t of teams){
      const q=books[t.i]
      if(!q||q.closed||t.hp>0)continue
      let crew=0,n=0,occupied=false
      for(const u of units){
        if(u.hp<=0||u.team<0||u.team>=4)continue
        if(u.team===t.i)n++
        if(Math.abs(u.x-t.x)>88||Math.abs(u.y-t.y)>88||dist(u,t)>88)continue
        if(u.team===t.i){
          if(!(u.lock>time)&&u.mail==null)crew++
        }else if(!parley.friends(u.team,t.i))occupied=true
      }
      const post=camps.some(p=>p.owner===t.i)
      q.workers=crew
      const event=q.log.step(dt,false,n,post,crew,occupied)
      q.closed=q.log.summary().phase!=='open'
      notice(t,event)
    }
  }
  // Reserve the AI detail inside doctrines.think. Later orders (especially
  // the last stand at the throne) only see the remaining field army.
  function reserve(t,army,view,visible){
    if(!enabled()||t.i===me||t.hp||army.length<5)return army
    const q=books[t.i],s=q.log.summary()
    if(s.phase!=='open'||s.left+1e-7<16-s.work)return army
    const free=army.filter(u=>u.mail==null&&!watch.sprint(u)&&!(u.lock>time))
    const mobile=free.filter(u=>!u.hold)
    const posts=camps.filter(p=>p.owner===t.i)
    const move=(group,p)=>order(group,{x:p.x,y:p.y,team:4})
    if(!posts.length){
      // A post may be occupied by an unseen opponent. Only a friendly
      // banner actually in sight can rule out that route.
      if(!mobile.length)return army
      const options=camps.filter(p=>!sees(p,view)||!parley.friends(t.i,p.owner))
      if(!options.includes(q.post)){
        const leader=standardBearer(mobile)
        const cost=p=>dist(leader,p)+dist(p,t)*.6
        q.post=options.sort((a,b)=>cost(a)-cost(b))[0]
      }
      if(!q.post)return army
      const column=mobile.sort((a,b)=>dist(a,q.post)-dist(b,q.post)).slice(0,9)
      move(column,q.post)
      return army.filter(u=>!column.includes(u))
    }
    q.post=null
    const local=free.filter(u=>dist(u,t)<=88).sort((a,b)=>dist(a,t)-dist(b,t)).slice(0,7)
    const guards=free.filter(u=>posts.some(p=>dist(u,p)<64))
    const column=takeRebuilders(army,t,time,u=>guards.includes(u),u=>!watch.sprint(u),dist,7-local.length)
    const detail=local.concat(column)
    // If the only five survivors just captured a post, let them all
    // march home. Post ownership itself persists without a garrison.
    if(detail.length<5)detail.push(...guards.filter(u=>!u.hold).sort((a,b)=>dist(a,t)-dist(b,t)).slice(0,5-detail.length))
    if(detail.length<5)return army
    const intruder=visible.find(u=>dist(u,t)<=88)
    move(detail.filter(u=>!u.hold),intruder||t)
    const watchmen=guards.filter(u=>!detail.includes(u)).slice(0,2)
    for(const guard of watchmen)if(!guard.hold)hold(guard,true)
    return army.filter(u=>!detail.includes(u)&&!watchmen.includes(u))
  }
  function canHeal(i){return !(books[i]?.peace>time)}
  function repairAt(t){return Math.max(t.healAt-2,books[t.i]?.peace||0)}
  function hud(t){
    if(t.hp||!enabled())return
    const s=books[t.i].log.summary()
    if(s.phase==='open')$('life').textContent=ui.label+' · '+Math.floor(s.work)+'/16 · '+Math.ceil(s.left)+ui.s
  }
  function label(q,s){
    const status=s.reason==='blocked'&&q.workers<5?'crew':s.reason
    return ui[status||'ready']+' · '+q.workers+'/5 · '+Math.floor(s.work)+'/16'+ui.s
  }
  function draw(seen){
    if(!enabled())return
    for(const t of teams){
      const q=books[t.i]
      if(!q||q.closed||t.hp>0)continue
      const own=t.i===me,s=q.log.summary()
      if(s.phase!=='open'||!own&&(!s.work||!seen(t)))continue
      const k=1/Math.max(.45,cam.k)
      c.save();c.translate(t.x,t.y)
      if(s.work>0)drawSiegeWorks(c,0,0,s.progress,reduced?.matches?0:time,t.light,!!s.reason)
      c.lineWidth=2*k;c.strokeStyle=own?'#ffe5a98c':'#ef705966'
      c.setLineDash([6*k,5*k]);c.beginPath();c.arc(0,0,88,0,Math.PI*2);c.stroke();c.setLineDash([])
      const a=-Math.PI/2
      c.beginPath();c.arc(0,0,88,a,a+Math.PI*2*s.progress);c.lineWidth=4.2*k
      c.strokeStyle=s.reason?'#ffba66':t.light;c.stroke()
      if(own){
        c.translate(0,Math.max(11*k-t.y,-95-9*k));c.scale(k,k)
        const text=label(q,s)+' · '+Math.ceil(s.left)+ui.s
        c.font='bold 12px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle'
        const w=Math.min(205,Math.ceil(c.measureText(text).width)+14)
        c.translate(Math.max(w/2-t.x/k,Math.min(0,(W-t.x)/k-w/2)),0)
        c.fillStyle='#131928ed';c.fillRect(-w/2,-10,w,20)
        c.fillStyle=s.reason?'#ffe59d':'#92fad5';c.fillText(text,0,0,w-8)
      }
      c.restore()
    }
  }
  const previous=$('pause').onclick
  $('pause').onclick=()=>{
    previous()
    if(!enabled()||!panel.open)return
    const q=books[me],t=teams[me],s=q.log.summary()
    if(s.phase!=='open')return
    const group=choose(t,7)
    const row=node('div','rebuild-control')
    row.append(node('strong','',ui.label+' · '+label(q,s)+' · '+ui.remain+' '+Math.ceil(s.left)+ui.s))
    const controls=node('div')
    const act=flag=>{
      if(!panel.open||!enabled())return
      panel.close();clearFieldInput(true);if(flag)send(t,group)
      focusField(t);hud()
    }
    const march=button(group.length?ui.return+' ×'+group.length:ui.noRoom,()=>act(true))
    march.disabled=!group.length
    controls.append(button(ui.watch,()=>act(false)),march)
    row.append(controls,node('small','',ui.tip))
    $('detail').prepend(row)
  }
  function print(){
    if(!plot||books[me]?.log.summary().phase!=='spent')return
    const box=node('details','rebuild-memo')
    const head=node('summary','',ui.art+' · '+teams[me].name)
    box.append(head)
    const src=$('printSources')?.content?.querySelector('[data-gate]')?.getAttribute('data-src')
    if(src){
      const pic=node('img');pic.alt=ui.alt
      pic.onerror=()=>pic.remove()
      box.ontoggle=()=>{if(box.open&&!pic.getAttribute('src'))pic.src=src}
      box.append(pic)
    }
    box.append(node('p','',ui.quotes[me]))
    $('detail').prepend(box)
  }
  return {reset,settings,enabled,update,draw,hud,firstBreach,reserve,canHeal,repairAt,print}
})()
