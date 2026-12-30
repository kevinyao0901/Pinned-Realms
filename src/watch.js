// Landmark effects and alarms use ordinary sight, including fog and scouting.
const watch=(()=>{
  const ui=/* TEXT */, muster=$('muster'), types=['granary','beacon','forge']
  let scanAt=0, reports, relief
  const bankPosts=side=>camps.filter(p=>(p.x<mid.x?0:1)===side).sort((a,b)=>a.y-b.y||a.x-b.x)
  function reset(){
    scanAt=0;reports=new Set();relief=false
    for(let side=0;side<2;side++){
      const beacon=mapSeed&(side?64:8)?2:1
      const bank=bankPosts(side)
      // North and south each get a granary. Only the two middle posts swap roles.
      bank.forEach((p,j)=>{
        p.kind=j===0||j===bank.length-1?'granary':j===beacon?'beacon':'forge'
        p.shield=0;p.timer=interval(p)
      })
    }
    for(let t of teams)Object.assign(t,{alarmUntil:-1,alarmFrom:-1,recallAt:0,alert:null,quietSince:0})
  }
  function interval(p){return p.kind==='granary'?10:14}
  function vision(i){return camps.some(p=>p.owner===i&&p.kind==='beacon')?310:214}
  function protection(i){let n=0;for(const p of camps)if(p.owner===i&&p.kind==='forge')n+=p.shield;return n}
  function defend(t,attacker=-1){
    t.alarmUntil=time+4;t.alarmFrom=attacker;t.quietSince=time
    const p=camps.find(p=>p.owner===t.i&&p.kind==='forge'&&p.shield>0)
    if(p){p.shield--;return true}
    return false
  }
  function report(name){
    if(!plot||reports.has(name))return
    reports.add(name)
    let title=name==='relief'?ui.reflection:ui.kinds[name]
    broadcasts.unshift([$('clock').textContent,ui.archive+' · '+title,[me,ui.reports[name][me]]]);unread++
  }
  function claim(p,i){
    chronicle.event('site',i,ui.kinds[p.kind])
    p.progress=0;p.owner=i;p.timer=interval(p);p.shield=p.kind==='forge'?6:0
    const opportunity=engineers.arrive(p,i)
    if(i===me){
      report(p.kind)
      if(!opportunity)say(ui.supply+' · '+ui.kinds[p.kind])
      fx.push({x:p.x,y:p.y-22,tag:ui.kinds[p.kind],life:.85})
    }
  }
  function alarm(t){return !!t.hp&&time<t.alarmUntil}
  function reserves(t){
    return units.filter(u=>u.team===t.i&&!u.hold&&u.hp>0&&dist(u,t)>70)
      .sort((a,b)=>dist(a,t)-dist(b,t)).slice(0,8)
  }
  function sprint(u){return u.rushUntil>time&&teams[u.team]?.hp&&dist(u,teams[u.team])>65}
  function recall(t){
    if(!alarm(t)||t.recallAt>time)return false
    let squad=reserves(t)
    if(!squad.length)return false
    const a=t.alert?.angle??Math.atan2(mid.y-t.y,mid.x-t.x)
    // Rally just inside the capital on the threatened side. A later player
    // order always clears rushUntil so the boost can't be used on offense.
    order(squad,{x:t.x+Math.cos(a)*23,y:t.y+Math.sin(a)*23})
    for(let u of squad)u.rushUntil=time+8
    t.recallAt=time+24;chronicle.event('summon',t.i,String(squad.length))
    if(t.i===me){
      selected=selected.filter(u=>!squad.includes(u))
      relief={squad,end:time+9}
      say(ui.back+' · '+squad.length);$('home').click();hud()
    }
    return true
  }
  function playerRecall(){
    if(mode!=='play'||panel.open||story.open||skinPanel.open||feed.open||viewer.open||collection.open)return
    if(!recall(teams[me])&&alarm(teams[me])&&time>=teams[me].recallAt)say(ui.unavailable)
  }
  muster.onclick=playerRecall
  function scan(){
    if(time+1e-6<scanAt)return
    scanAt=time+.25
    if(relief){
      if(time>relief.end||!teams[me].hp)relief=false
      else if(relief.squad.some(u=>u.hp>0&&dist(u,teams[me])<66)){report('relief');relief=false}
    }
    for(let t of teams){
      if(!t.hp)continue
      if(time-t.quietSince>=20){
        for(let p of camps)if(p.owner===t.i&&p.kind==='forge')p.shield=6
      }
      const near=units.filter(u=>u.team<4&&u.team!==t.i&&!parley.friends(u.team,t.i)&&u.hp>0&&dist(u,t)<280)
      if(near.length>=4){
        let eyesHere=eyes(t.i),vis=near.filter(u=>sees(u,eyesHere))
        if(vis.length>=4){
          const v=vis.sort((a,b)=>dist(t,a)-dist(t,b))[0]
          const angle=Math.atan2(v.y-t.y,v.x-t.x)
          const direction=ui.directions[(Math.round(angle/(PI/2))+4)%4]
          if(t.i===me&&!alarm(t))say(ui.siren+' · '+direction)
          t.alert={angle,direction};t.alarmUntil=time+3;t.alarmFrom=v.team
        }
      }
      if(!alarm(t))t.alert=null
    }
  }
  function hud(){
    const t=teams[me],danger=alarm(t)
    let shield=protection(me)
    if(mode==='play'&&t.hp&&shield)$('life').textContent+=' ◆'+shield
    muster.hidden=mode!=='play'||!danger
    if(muster.hidden)return
    const wait=Math.ceil(t.recallAt-time),n=wait>0?0:reserves(t).length
    $('home').classList.toggle('danger',true)
    $('musterTitle').textContent=ui.guard+(t.alert?' · '+t.alert.direction:'')
    $('musterText').textContent=ui.call+' '+(wait>0?wait+'s':n)
    muster.title=wait>0?ui.call+' '+wait+'s':n?ui.ready:ui.unavailable
    muster.disabled=!n
  }
  const help=$('help').onclick, pause=$('pause').onclick
  $('help').onclick=()=>{
    help()
    let p=document.createElement('p')
    p.innerHTML='<strong>'+ui.title+'</strong>　'+ui.summary+'<br>'+types.map(k=>'<b>'+ui.kinds[k]+'</b>　'+ui.effects[k]).join('<br>')+'<br><strong>'+ui.holdoff+'</strong>　'+ui.defense
    $('detail').prepend(p)
  }
  // The war table is embedded in the existing pause panel. No extra modal
  // state, no extra hotbar, and no omniscient information on unscouted sites.
  $('pause').onclick=()=>{
    pause()
    if(mode!=='play')return
    const box=document.createElement('div'),view=eyes(me)
    box.className='war-table'
    box.innerHTML='<b>'+ui.title+'</b><div>'+ui.mapHint+'</div>'
    function add(parent,p,kind,i){
      const b=document.createElement('button')
      const visible=sees(p,view)
      const color=visible&&i>=0?teams[i].light:'#e9c57d'
      const ownerName=visible?(i<0?ui.free:i===me?ui.present:teams[i].name):ui.unknown
      b.style.setProperty('--post',color)
      b.innerHTML='<b>'+ui.kinds[kind]+'</b><small>'+ownerName+(i===me&&kind==='forge'?' · ◆'+p.shield:'')+'</small>'
      b.title=ui.effects[kind]
      b.onclick=()=>{panel.close();focusField(p);say(ui.effects[kind])}
      parent.append(b)
    }
    const sections=document.createElement('div')
    sections.className='river-banks'
    for(let side=0;side<2;side++){
      let bank=document.createElement('div');bank.innerHTML='<strong>'+ui.bank[side]+'</strong>'
      for(const p of bankPosts(side))add(bank,p,p.kind,p.owner)
      sections.append(bank)
    }
    box.append(sections);add(box,mid,'crown',owner)
    const notes=document.createElement('p')
    notes.innerHTML=types.map(k=>'<b>'+ui.kinds[k]+'</b>　'+ui.effects[k]).join('<br>')
    box.append(notes);$('detail').append(box)
    panel.scrollTop=0
  }
  return {reset,interval,vision,claim,scan,alarm,recall,playerRecall,sprint,hud,defend,protection}
})()
