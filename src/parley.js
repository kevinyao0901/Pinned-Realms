// One treaty per free battle. A pact never merges factions, unit caps, claims,
// skill timers or fog buffers. All deadlines are measured by the simulation.
const parley=(()=>{
  const ui=/* TEXT */,tales=/* TALES */,box=$('treaty')
  let guest=-1,viewing=-1,until=0,phase='offer',warned=false,briefed=false
  let gift=false,completed=false,paintAt=-100,scoutAt=0,gateNotice=false
  const live=i=>i>=0&&i<4&&(teams[i].hp>0||units.some(u=>u.team===i&&u.hp>0))
  const enough=()=>teams.filter(t=>live(t.i)).length>=3
  const remaining=()=>Math.max(0,Math.ceil(until-time))
  const active=()=>phase==='active'&&until>time
  const friends=(a,b)=>active()&&((a===me&&b===guest)||(b===me&&a===guest))
  function partner(i){return active()?(i===me?guest:i===guest?me:-1):-1}
  function eligible(i){
    return mode==='play'&&!campaign.active()&&phase==='offer'&&i!==me&&live(i)&&live(me)&&enough()
  }
  function reset(){
    guest=viewing=-1;until=0;phase='offer';warned=briefed=completed=gift=gateNotice=false;scoutAt=0
    if(box.open)box.close()
  }
  function animate(ms){
    if(ms>=paintAt&&ms-paintAt<50)return
    const g=$('treatyArt').getContext?.('2d')
    if(!g||viewing<0)return
    paintAt=ms
    g.setTransform(2,0,0,2,0,0)
    drawParley(g,me,viewing,phase,ms/1000)
  }
  function status(){
    if(phase==='offer')return ui.pause
    if(phase==='active')return ui.clock+' '+remaining()+'s'
    return completed?ui.after:ui.left
  }
  function letter(){
    const i=viewing,t=tales[i],counselor=tales[me],offering=phase==='offer',valid=eligible(i)
    const tabs=$('envoys'),lines=$('treatyWords'),terms=$('treatyTerms')
    $('treatyTitle').textContent=ui.title
    $('treatyState').textContent=status()
    const seal=$('treatySeal')
    seal.hidden=!offering;seal.disabled=!valid;seal.textContent=ui.sign
    $('treatyBack').textContent=offering?ui.later:ui.close
    tabs.replaceChildren();lines.replaceChildren()
    for(let j of teams.map(x=>x.i).filter(j=>offering?eligible(j):j===guest)){
      const b=document.createElement('button')
      b.textContent=teams[j].name+' · '+affinity[j]
      b.title=teams[j].name+' · '+ui.trust+' '+affinity[j]
      b.setAttribute?.('aria-pressed',String(i===j))
      b.style.setProperty('--envoy',teams[j].light);b.disabled=!offering
      b.onclick=()=>{if(eligible(j)){viewing=j;letter()}}
      tabs.append(b)
    }
    if(offering){
      bubble(i,t.offer,lines);bubble(me,counselor.counter[i],lines)
      const counsel=document.createElement('button')
      counsel.textContent=ui.advice
      counsel.onclick=()=>{counsel.hidden=true;bubble(me,counselor.advice,lines)}
      lines.append(counsel)
    }else{
      bubble(i,t.accept,lines)
      if(phase==='over')bubble(i,completed?t.part:ui.disband,lines)
      if(gift)bubble(i,ui.private+' · '+t.private,lines)
    }
    if(offering)terms.textContent=ui.terms+' '+ui.fate+' '+ui.extra
    else if(phase==='active')terms.textContent=ui.view+' · '+ui.fate+(gift?' '+ui.bonus:'')
    else terms.textContent=ui.sealed
    paintAt=-100;animate(0)
  }
  function open(i){
    if(mode!=='play'||campaign.active()||box.open||skinPanel.open||panel.open||collection.open||viewer.open||story.open||feed.open||drillPanel.open)return
    if(i<0||i>3||(!eligible(i)&&i!==guest))return
    clearFieldInput();viewing=i;letter()
    box.showModal();box.scrollTop=0
  }
  function close(){
    if(box.open)box.close()
    hud()
  }
  function broadcast(...lines){
    if(!plot)return
    const stamp=[Math.floor(time/60),Math.floor(time%60)].map(x=>String(x).padStart(2,'0')).join(':')
    broadcasts.unshift([stamp,ui.title,...lines]);unread++
  }
  function sign(){
    if(!box.open||!eligible(viewing)){close();say(ui.failed);return false}
    guest=viewing;phase='active';chronicle.event('pact',me,teams[guest].name);until=time+30;gift=affinity[guest]>=30
    for(const p of camps)if(friends(p.claim,p.owner)){p.progress=0;p.claim=-1}
    for(const u of units){
      const ally=partner(u.team)
      if(ally<0)continue
      if(u.target===teams[ally]){
        // Cancel the old assault as well as its fallback march to the wall.
        hold(u,false)
      }
      if(ally===2)u.lock=0
    }
    for(const i of [me,guest]){
      const t=teams[i]
      if(gift&&t.hp)t.hp=Math.min(t.max,t.hp+4)
      if(friends(i,t.alarmFrom)){
        t.alarmUntil=time;t.alert=null
      }
    }
    teams[guest].think=0
    const tale=tales[guest]
    broadcast([guest,tale.offer],[me,tales[me].counter[guest]],[guest,tale.accept])
    if(gift)broadcast([guest,tale.private])
    letter();hud()
    say(ui.signing+' · '+teams[guest].name+' · 30s')
    return true
  }
  function finish(honored){
    if(phase!=='active')return
    phase='over';completed=honored;until=time
    if(honored)bond(guest,8,ui.why,'bridgeTruce')
    teams[guest].think=0
    broadcast([guest,honored?tales[guest].part:ui.disband])
    say(honored?ui.finish:ui.disband)
  }
  // During the last five seconds the two courts can call reserves against
  // a force massing by either gate. No armor, damage or sight rules change.
  function checkGates(){
    if(time<scoutAt)return
    scoutAt=time+.25
    for(const i of [me,guest]){
      const gate=teams[i]
      if(!gate.hp)continue
      const ally=partner(i)
      const nearby=units.filter(u=>u.team===ally&&u.hp>0&&dist(gate,u)<153)
      if(!nearby.length)continue
      if(i===me&&!gateNotice){gateNotice=true;say(ui.warn)}
      if(nearby.length<4)continue
      gate.alarmUntil=Math.max(gate.alarmUntil,time+1)
      if(i!==me)watch.recall(gate)
    }
  }
  function afterCombat(){
    if(active()&&(!live(me)||!live(guest)))finish(false)
  }
  function update(){
    if(campaign.active())return
    if(phase==='offer'){
      if(!briefed&&time>=9&&time>notice&&enough()){briefed=true;say(ui.prompt)}
      return
    }
    if(phase!=='active')return
    if(!live(me)||!live(guest))return finish(false)
    if(time>=until-1e-6)return finish(true)
    if(!warned&&(until-time<=5||!enough())){
      const wasEarly=until-time>5
      warned=true;until=Math.min(time+5,until)
      say(wasEarly?ui.last:ui.notice)
    }
    if(warned)checkGates()
  }
  function hudCards(){
    const ready=mode==='play'&&!campaign.active(),canOffer=ready&&phase==='offer'&&enough()&&live(me)
    for(const t of teams){
      const i=t.i,available=canOffer&&i!==me&&live(i)
      const partner=ready&&i===guest,alert=partner&&active()&&remaining()<=5
      const el=t.el
      el.classList.toggle('parley-offer',available)
      el.classList.toggle('parley-ally',partner&&active())
      el.classList.toggle('parley-alert',alert)
      el.classList.toggle('parley-past',partner&&phase==='over')
      if(available||partner){
        el.disabled=false
        el.title=available?ui.join:(active()?ui.active:ui.archive)+' · '+status()
        el.setAttribute?.('aria-label',t.name+' · '+el.title)
        el.setAttribute?.('data-seal',available?'✉':active()?remaining()+'s':'✓')
      }else{
        el.title=castProfiles[i]
        el.removeAttribute?.('aria-label')
        el.removeAttribute?.('data-seal')
      }
    }
  }
  function draw(){
    if(!active())return
    for(const i of [me,guest]){
      const t=teams[i]
      if(t.hp)drawPeaceFlag(c,t.x+43,t.y-75,t.light,time)
    }
    // A neutral site, the throne or a ferry cannot be jointly occupied.
    const landing=ferry.next(),points=[mid,...camps.filter(p=>p.owner===-1)]
    if(landing&&landing.owner<0&&time>=landing.arrival)points.push(landing)
    for(const p of points){
      const radius=p===mid?55:p===landing?ferry.radius:64
      if(!units.some(u=>u.team===me&&dist(p,u)<radius)||!units.some(u=>u.team===guest&&dist(p,u)<radius))continue
      c.save();c.translate(p.x,p.y-52)
      c.scale(1/Math.max(.5,cam.k),1/Math.max(.5,cam.k))
      c.font='bold 11px system-ui';c.textAlign='center'
      const w=c.measureText(ui.apart).width+12
      r(-w/2,-13,w,18,'#121d2eee');c.fillStyle='#ffe0a0';c.fillText(ui.apart,0,0);c.restore()
    }
  }
  const help=$('help').onclick
  $('help').onclick=()=>{
    help()
    const p=document.createElement('p')
    p.innerHTML='<strong>'+ui.title+'</strong>　'+ui.summary+' '+ui.terms+' '+ui.extra
    $('detail').prepend(p)
  }
  $('treatySeal').onclick=sign;$('treatyBack').onclick=close
  box.oncancel=e=>{e.preventDefault();close()}
  return {reset,partner,friends,active,update,afterCombat,open,close,eligible,hudCards,animate,draw,remaining,
    isOpen:()=>!!box.open,protectedGate:()=>say(ui.holdOff)}
})()
