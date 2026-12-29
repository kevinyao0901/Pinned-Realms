// A public sailing schedule. Orders, defenders and unloading stay under fog.
const ferry=(()=>{
  const ui=/* TEXT */, stories=/* STORY */
  const radius=83, dwell=12, crossing=15, holdFor=2
  const button=$('ferry'), originalHelp=$('help').onclick
  let route=[], direction, counts=[], decision, shipments
  function reset(){
    direction=mapSeed%2?1:-1
    counts=teams.map(()=>0);decision=-1;shipments=0
    route=[0,1,2].map((key,i)=>{
      let id=direction>0?key:2-key,y=bridges[id]
      let arrival=18+i*(dwell+crossing)
      return {id,x:river(y),y,arrival,depart:arrival+dwell,leader:-1,owner:-1,progress:0,contested:false}
    })
  }
  function next(){if(campaign.active())return;return route.find(s=>time<s.depart)}
  function pending(){return counts[me]>0&&decision<0}
  function supply(i,kind){
    if(kind===0)for(let u of mine(i))u.hp=Math.min(u.hp+2,4)
    else for(let s of route)sights.push({x:s.x,y:s.y,team:i,r:180,end:time+20})
  }
  function accept(kind){
    if(!pending())return
    decision=kind;supply(me,kind)
    if(plot){
      let tale=stories[me],line=tale.choices[kind]
      broadcasts.unshift([$('clock').textContent,tale.title,[me,tale.speech],[-1,line.replace(/^[“「]|[”」]$/g,'')],[me,tale.replies[kind]]])
      unread++
    }
    say(kind?ui.lightsText:ui.aidText);hud()
  }
  function openCargo(){
    const tale=stories[me],notes=[ui.aidText,ui.lightsText]
    if(!plot){
      show(ui.quick,'<p>'+ui.more+'</p>')
      notes.forEach((note,k)=>{
        const b=document.createElement('button')
        b.textContent=(k?ui.lights:ui.aid)+' · '+note
        b.onclick=()=>{panel.close();accept(k)}
        $('detail').append(b)
      })
      return
    }
    scene(me,tale.title,ui.topic,tale.speech)
    $('setting').textContent=ui.setting
    tale.choices.forEach((line,k)=>choice(line,notes[k],()=>accept(k)))
  }
  button.onclick=()=>{
    if(mode!=='play'||story.open||panel.open||feed.open||skinPanel.open||viewer.open||collection.open)return
    if(pending()){openCargo();return}
    const s=next()
    if(s){focusField(s);say(ui.hint)}
  }
  $('help').onclick=()=>{
    originalHelp()
    const p=document.createElement('p')
    p.innerHTML='<strong>'+ui.topic+'</strong>　'+ui.guide
    $('detail').prepend(p)
  }
  function deliver(s,i){
    s.owner=i;counts[i]++;chronicle.event('aid',i)
    if(counts[i]===1){
      if(i===me){
        bond(i,4,ui.vow,'ferry');say(ui.ready)
      }else supply(i,mine(i).some(u=>u.hp<=2)?0:1)
    }else{
      const n=Math.max(0,Math.min(3,50-mine(i).length))
      for(let k=0;k<n;k++){
        spawn(teams[i]);let u=units.at(-1)
        const v=snap({x:s.x+(k-1)*24,y:s.y-15})
        u.tx=u.x=v.x;u.ty=u.y=v.y
      }
      if(i===me){
        shipments+=n
        say(ui.crewText+' +'+n)
        fx.push({x:s.x,y:s.y,tag:'+'+n,life:.85})
      }
    }
    hud()
  }
  function update(dt){
    let s=next()
    if(!s||time<s.arrival||s.owner>=0)return
    if(time-dt<s.arrival&&time>notice&&!pending())say(ui.arrived)
    let i=-1,n=0
    s.contested=false
    for(let u of units){
      if(u.team>3||u.hp<=0||dist(s,u)>radius)continue
      if(i>=0&&u.team!==i){s.contested=true;break}
      i=u.team;n++
    }
    if(n<3||s.contested)i=-1
    if(s.leader!==i){s.leader=i;s.progress=0}
    if(i>=0){
      s.progress+=Math.min(dt,time-s.arrival)
      if(s.progress>=holdFor-1e-6)deliver(s,i)
    }
  }
  function escort(t,army){
    // A light detachment may race for the quay. It never reads the identity
    // of another claimant without first bringing the bridge into view.
    const s=next()
    if(!s||army.length<10||!t.hp)return army
    let distance=Math.min(...army.map(u=>dist(s,u)))
    if(distance>Math.min(1110,(s.depart-time-holdFor)*61*sky().speed))return army
    if(s.owner>=0&&sees(s,eyes(t.i)))return army
    if(s.arrival-time>6+distance/55)return army
    const n=Math.min(6,Math.floor(army.length*.35))
    let squad=army.slice().sort((a,b)=>dist(a,s)-dist(b,s)).slice(0,n)
    if(squad.length<3)return army
    order(squad,s)
    return army.filter(u=>!squad.includes(u))
  }
  function hud(){
    const s=next(),cargo=pending()
    button.hidden=mode!=='play'||!s&&!cargo
    if(button.hidden)return
    let name=ui.cargo,note=ui.decide,meter=1
    if(!cargo){
      const delta=s.arrival-time
      name=ui.stops[s.id]+' · '+ui.route
      if(delta>0){note=ui.sail+Math.ceil(delta)+'s';meter=1-delta/(s===route[0]?18:crossing)}
      else{
        const known=s.owner===me||sees(s,eyes(me))
        let status=known&&s.owner>=0?ui.captured:known&&s.contested?ui.blocked:s.leader===me?ui.hold:ui.crew
        note=status+' · '+Math.ceil(s.depart-time)+'s'
        meter=s.leader===me?s.progress/holdFor:(s.depart-time)/dwell
      }
    }
    $('ferryName').textContent=name;$('ferryInfo').textContent=note
    $('ferryMeter').style.width=Math.round(Math.max(0,Math.min(1,meter))*100)+'%'
    button.classList.toggle('ready',cargo)
    button.title=cargo?ui.quick:ui.hint
  }
  function boat(){
    let y=direction>0?-42:H+42,depart=0,owner=-1
    for(const s of route){
      const end=s.y-54
      if(time<s.arrival){
        const f=(time-depart)/(s.arrival-depart)
        return {y:y+(end-y)*f,owner,moored:false}
      }
      if(time<s.depart)return {y:end,owner:s.owner,moored:true}
      y=end;depart=s.depart;owner=s.owner
    }
    if(time<depart+9)return {y:y+((direction>0?H+42:-42)-y)*(time-depart)/9,owner,moored:false}
  }
  function draw(seen){
    if(campaign.active())return
    const s=next()
    for(const p of route)drawFerryPier(p.y,seen(p)?p.owner:-1,mode==='play'&&p===s)
    const b=mode==='pick'?{y:route[0].y-54,moored:true,owner:-1}:boat()
    if(!b)return
    const x=river(b.y)
    c.save()
    // Clip the boat behind the bridge decks, including the two breakable passes.
    const over=bridges.filter(y=>Math.abs(y-b.y)<112)
    if(over.length){
      c.beginPath();c.rect(0,0,W,H)
      for(let y of over)c.rect(river(y)-72,y-27,144,55)
      c.clip('evenodd')
    }else{c.beginPath();c.rect(0,0,W,H);c.clip()}
    drawFerryBoat(x,b.y,direction,seen({x,y:b.y})?b.owner:-1,b.moored)
    c.restore()
  }
  function mark(seen){
    const s=next()
    if(!s||mode!=='play')return
    const known=seen(s)||s.owner===me
    const color=known&&s.owner>=0?teams[s.owner].light:'#ffcd67'
    c.save();c.translate(s.x,s.y)
    c.lineWidth=2/Math.max(.45,cam.k);c.strokeStyle=color
    if(time<s.arrival)c.setLineDash([8,7])
    c.beginPath();c.arc(0,0,radius,0,2*PI);c.stroke()
    if(known&&s.owner<0&&s.progress>0){
      c.strokeStyle=teams[s.leader].light;c.lineWidth=6/Math.max(.6,cam.k)
      c.beginPath();c.arc(0,0,radius,-PI/2,-PI/2+2*PI*s.progress/holdFor);c.stroke()
    }
    c.setLineDash([]);c.translate(0,-radius-7+Math.sin(time*4)*2)
    let k=Math.min(2.25,1/Math.max(.1,cam.k));c.scale(k,k)
    poly([-8,-12,0,-3,8,-12,0,-21],'#192746',color,1.6)
    gem(0,-12,4,5,color,'#c37c49');c.restore()
  }
  function radar(){
    const s=next()
    if(!s)return
    mc.save();mc.translate(s.x,s.y);mc.rotate(PI/4)
    mc.fillStyle='#132036';mc.fillRect(-43,-43,86,86)
    mc.fillStyle='#ffc653';mc.fillRect(-33,-33,66,66)
    mc.fillStyle='#412f26';mc.fillRect(-14,-14,28,28)
    mc.restore()
  }
  function epilogue(){
    if(!counts[me])return ''
    let body=ui.result+' '+counts[me]+'/3'
    if(shipments)body+=' · '+ui.crewText+' +'+shipments
    if(plot&&decision>=0){
      const tale=stories[me]
      body+='<br>'+tale.replies[decision]+'<br>'+(counts[me]>1?tale.reunion:tale.after)[decision]
    }
    return '<div class="ferry-log"><b>'+ui.topic+'</b>'+body+'</div>'
  }
  return {reset,update,escort,draw,mark,radar,hud,epilogue,next,boat,radius,received:()=>counts[me]}
})()
