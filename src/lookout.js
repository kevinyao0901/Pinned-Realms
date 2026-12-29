// Visible approaches only. The optional pause never activates Recall, changes
// production, moves troops, or modifies what the other realms know.
const lookout=(()=>{
  const ui=/* TEXT */,letters=/* STORY */,key='ModelWars.Lookout.v1'
  const compass=makeBearingBook(),reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')
  let setting=1,portable=true,scanAt=0,lastAlert=-100,lastFreeze=-100,rows=[],follow=null
  let known=new WeakMap(),sequence=0,epoch=0,pending=false
  const notices=new Map()
  try{
    const s=localStorage.getItem(key)
    if(['0','1','2'].includes(s))setting=Number(s)
  }catch{portable=false}
  const free=()=>mode==='play'&&!academy.active()&&!campaign.active()&&!daily.active()
  function reset(){
    scanAt=0;lastAlert=lastFreeze=-100;rows=[];follow=null;compass.clear()
    known=new WeakMap();sequence=0;epoch++;pending=false;notices.clear()
  }
  function tip(kind){
    if(!plot)return
    broadcasts.unshift([$('clock').textContent,ui.label,[me,letters[me][kind]]]);unread++
  }
  function observe(){
    const view=eyes(me),contacts=[]
    for(const u of units){
      if(u.team<0||u.team>=4||u.team===me||parley.friends(me,u.team)||!sees(u,view)||u.hp<=0)continue
      if(!known.has(u))known.set(u,++sequence)
      contacts.push({x:u.x,y:u.y,id:known.get(u),side:u.team})
    }
    const own=teams[me],sites=[]
    if(own.hp>0)sites.push({home:true,key:'h',x:own.x,y:own.y})
    camps.forEach((p,j)=>{
      if(p.owner===me)sites.push({key:'p'+j,number:j+1,x:p.x,y:p.y,home:false})
    })
    return {contacts,sites}
  }
  const name=r=>r.site.home?ui.city:ui.post+' '+r.site.number
  const from=r=>name(r)+' · '+ui.from+ui.dirs[r.dir]+' · '+teams[r.side].name+' ×'+r.n
  const eta=r=>r.eta<1.45?ui.near:ui.possible+' '+ui.within+Math.ceil(r.eta)+ui.time
  function canPause(){
    const busy=typeof drag!=='undefined'&&(drag||panning||pan)
    if(busy||typeof touchInUse!=='undefined'&&touchInUse()||document.querySelector?.('dialog[open]'))return false
    return free()&&!aim&&!story.open&&!panel.open&&!document.hidden&&!marchBook.isOpen()&&!chronicle.isOpen()
  }
  function update(){
    if(!setting||time+1e-7<scanAt||!free())return
    scanAt=time+.20
    const {contacts,sites}=observe()
    rows=compass.sample(time,contacts,sites)
    if(follow){
      const outcome=follow.sample(time,contacts,sites)
      if(outcome){
        if(outcome!=='end')tip(outcome)
        follow=null
      }
    }
    if(!rows.length)return
    const main=rows.find(r=>time-(notices.get(r.key)??-100)>18)
    if(main&&time-lastAlert>=8){
      lastAlert=time;notices.set(main.key,time)
      say(ui.warn+' · '+from(main)+' · '+eta(main))
      chronicle.event('inbound',me,from(main),8)
      if(!follow){tip('warn');follow=followColumn(main,time)}
    }
    if(setting!==2||pending||time-lastFreeze<40||!canPause()||rows[0].eta>6)return
    pending=true
    const generation=epoch
    // Finish the simulation step first. Do not interrupt an existing dialog.
    requestAnimationFrame(()=>{
      if(generation!==epoch)return
      pending=false
      if(setting===2&&canPause()&&rows.length&&rows[0].eta<=6&&time-lastFreeze>=40){
        lastFreeze=time;inspect()
      }
    })
  }
  function draw(ms){
    if(!rows.length||!setting||!free())return
    const k=1/Math.max(.55,cam.k)
    c.save()
    const t=reduced?.matches?0:ms*.001
    for(const row of rows.slice(0,3)){
      const r=(row.site.home?77:52)+k*3,angle=row.dir*Math.PI/4
      const dx=Math.sin(angle),dy=-Math.cos(angle),color=teams[row.side].light
      const dot=r+k*(13+Math.sin(4*t)*2)
      c.save();c.translate(row.site.x,row.site.y)
      c.beginPath();c.arc(0,0,r,angle-Math.PI/2-.48,angle-Math.PI/2+.48)
      c.lineCap='round';c.strokeStyle='#120e1c';c.lineWidth=6*k;c.stroke()
      c.strokeStyle=color;c.lineWidth=3.2*k;c.stroke()
      c.translate(dx*dot,dy*dot);c.rotate(angle)
      c.beginPath();c.moveTo(-8*k,-4*k);c.lineTo(0,4*k);c.lineTo(8*k,-4*k)
      c.lineJoin='round';c.strokeStyle='#100d1c';c.lineWidth=7*k;c.stroke()
      c.lineWidth=3.5*k;c.strokeStyle='#ffc875';c.stroke()
      c.restore()
    }
    c.restore()
  }
  function node(tag,cls,text){
    const el=document.createElement(tag)
    el.className=cls
    if(text)el.textContent=text
    return el
  }
  function settings(host){
    const wrap=node('div','look-switch'),label=node('button','')
    const art=surface(126,126),left=node('span','')
    art.setAttribute?.('aria-hidden','true')
    const refresh=()=>{
      left.textContent=ui.label+' · '+ui.settings[setting]
      const g=art.getContext('2d');g.clearRect(0,0,126,126)
      drawLookout(g,63,62,113,(-1+setting)*Math.PI/4,['#a4acbb','#f3c55a','#f4765e'][setting],0,true)
      label.setAttribute('aria-label',ui.setting+' · '+ui.settings[setting])
      help.textContent=ui.desc+(portable?'':' '+ui.noneSave)
    }
    label.onclick=()=>{
      setting=(setting+1)%3
      try{localStorage.setItem(key,String(setting));portable=true}catch{portable=false}
      if(!setting){rows=[];compass.clear();epoch++;pending=false;follow=null}
      refresh()
    }
    const help=node('span','look-desc')
    label.append(art,left);wrap.append(label,help)
    host.append(wrap);refresh()
  }
  function candidates(site,near){
    return mine().filter(u=>{
      if(u.hp<=0||u.hold||u.lock>time||watch.sprint(u)||u.mail!=null)return false
      const d=dist(u,site)
      return near?d<=74:d>74&&d<=520
    }).sort((a,b)=>dist(a,site)-dist(b,site)).slice(0,near?12:6)
  }
  function take(item,action){
    if(!panel.open||!free()||!rows.includes(item))return
    const site=item.site,guard=action==='hold'
    const group=action==='see'?[]:candidates(site,guard)
    if(!group.length&&action!=='see')return
    panel.close()
    if(group.length){
      if(guard){for(const u of group)hold(u,true)}
      else order(group,{x:site.x,y:site.y,team:4})
      selected=selected.filter(u=>!group.includes(u))
      say((guard?ui.entrenched:ui.relief)+' · '+group.length)
      chronicle.event(guard?'entrench':'relief',me,name(item)+' ×'+group.length,2)
    }
    focusField(site);fx.push({x:site.x,y:site.y,life:.55,ring:true});hud()
  }
  function inspect(){
    if(!free())return
    if(panel.open)panel.close()
    clearFieldInput(true);show(ui.label,'')
    const host=node('div','look-hall')
    $('detail').append(host);$('back').textContent=ui.cancel
    if(!rows.length)host.append(node('div','look-desc',ui.none))
    else host.append(node('div','look-desc',ui.refresh))
    for(const item of rows.slice(0,3)){
      const group=node('section','look-card'),head=node('div','look-head'),copy=node('div','')
      const actor=teams[item.side],color=actor.light
      group.style.setProperty('--look-color',color)
      const image=surface(152,152)
      image.setAttribute?.('aria-hidden','true')
      drawLookout(image.getContext('2d'),76,91,142,item.dir*Math.PI/4,color,0)
      copy.append(node('b','',from(item)),node('div','',eta(item)))
      head.append(image,copy)
      const bar=node('div','look-orders')
      const see=node('button','',ui.aim),station=node('button',''),send=node('button','')
      const guards=candidates(item.site,true).length,squad=candidates(item.site,false).length
      station.textContent=ui.hold+' ×'+guards;station.disabled=!guards;station.title=ui.holdHint
      send.textContent=ui.act+' ×'+squad;send.disabled=!squad;send.title=ui.notes
      see.onclick=()=>take(item,'see');station.onclick=()=>take(item,'hold');send.onclick=()=>take(item,'send')
      bar.append(see,station,send);group.append(head,bar);host.append(group)
    }
    if(rows.length){
      host.append(node('div','look-desc',ui.notes+' '+ui.holdHint))
      if(plot){
        const speech=node('div','look-speech')
        speech.append(avatar(me),node('span','',letters[me].warn));host.append(speech)
      }
    }
    settings(host);panel.scrollTop=0
    $('back').focus?.({preventScroll:true})
  }
  const former=$('pause').onclick
  $('pause').onclick=()=>{
    former()
    if(!free()||!panel.open||!setting||!rows.length)return
    const entry=node('button','look-alert',ui.label+' · '+from(rows[0]))
    entry.onclick=inspect;$('detail').prepend(entry)
  }
  return {update,draw,reset,settings,inspect}
})()
