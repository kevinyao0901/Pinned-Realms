// Four field commanders. Map geometry and starting forts are public.
// Moving contacts are snapshots. The engine only receives a real gate
// object as an attack target if a scout can see that gate this turn.
const doctrines=(()=>{
  const ui=/* TEXT */,notes=/* NOTES */
  const free=()=>!campaign.active()&&!daily.active()
  const pos=({x,y})=>({x,y})
  const road=p=>({...pos(p),team:4})
  const nearest=(arr,p)=>arr.reduce((best,v)=>!best||dist(p,v)<dist(p,best)?v:best,null)
  let reports,bridgesOpen,horns,signalAt
  function reset(){
    bridgesOpen=bridges.slice(0,3).map(y=>({x:river(y),y}))
    reports=teams.map(()=>({
      ruins:new Set(),target:-1,until:0,last:null,partner:-1,patrols:[],
      lostAt:null,rally:false,rotation:0,visited:new Set()
    }))
    horns=new Set();signalAt=0
  }
  function reopened(i){
    // Only the defending commander knows immediately. Opponents
    // must see the new walls before treating that gate as a target.
    const r=reports[i]
    r.fallenAt=r.lostAt=null;r.rally=false;r.target=-1;r.until=0
    horns.delete(i)
  }
  function patrol(t,r,n){
    return r.patrols[n]??=makePatrol(W,H,t.i+n*4,snap,[...camps,...bridgesOpen,...teams])
  }
  function report(i,line){
    if(!plot)return
    broadcasts.unshift([$('clock').textContent,ui.standard,[i,line]])
    unread++
  }
  function sound(t){
    if(horns.has(t.i))return
    horns.add(t.i)
    report(t.i,notes[t.i].rumor)
    say(t.name+' · '+ui.horn)
  }
  function observe(t,r,view){
    const enemy=i=>i!==t.i&&i<4&&!parley.friends(t.i,i)
    for(const v of teams){
      if(!enemy(v.i)||!sees(v,view))continue
      if(v.hp>0)r.ruins.delete(v.i)
      else r.ruins.add(v.i)
    }
    const visible=units.filter(u=>enemy(u.team)&&u.hp>0&&sees(u,view))
    if(r.last&&(time>=r.last.expires||!enemy(r.last.team)))r.last=null
    if(visible.length){
      const u=nearest(visible,t.hp?t:mid)
      r.last={...pos(u),team:u.team,expires:time+10}
    }
    return visible
  }
  function scouts(t,r,view){
    const crossings=bridgesOpen.filter(b=>!sees(b,view))
    const corner=()=>[{x:64,y:64},{x:W-64,y:H-64},{x:W-64,y:64},{x:64,y:H-64}][r.rotation++%4]
    const a=nearest(crossings,t)||corner()
    const unknown=teams.filter(v=>v!==t&&!parley.friends(t.i,v.i)&&!r.ruins.has(v.i)&&!sees(v,view))
    let b=r.last&&r.last.expires>time&&!sees(r.last,view)?r.last:nearest(unknown,a)
    if(!b||dist(a,b)<230)b=corner()
    if(dist(a,b)<230)b=corner()
    cast(t,[a,b])
  }
  function snare(t,army,visible){
    if(visible.length<3||!available(t))return
    let best=null,n=2
    for(const v of visible){
      if(!army.some(u=>dist(v,u)<119))continue
      const score=visible.reduce((s,u)=>s+(dist(u,v)<=76?1:0),0)
      if(score>n){n=score;best=v}
    }
    if(best)cast(t,[pos(best)])
  }
  // Reuse the player's pincer geometry, but never the player's hold toggle,
  // preview markers or selection. Both wings break off into melee on arrival.
  function pincer(group,p){
    const goal=snap(p),slots=formationPositions(group,p,goal,'pincer')
    order(group,road(p))
    group.forEach((u,j)=>{
      const slot=slots[j]
      u.tx=slot.x;u.ty=slot.y;u.breakAt=Math.max(85,dist(slot,goal)+35);u.wing=true
    })
  }
  function send(t,group,p,engage=false){
    if(!group.length)return
    if(engage&&t.i===3&&group.length>=6&&group.some(u=>dist(p,u)<360))pincer(group,p)
    else order(group,road(p))
  }
  function detach(group,point,count){
    const subset=group.slice().sort((a,b)=>dist(a,point)-dist(b,point)).slice(0,count)
    return [subset,group.filter(u=>!subset.includes(u))]
  }
  function stand(group,p,radius=62){
    const approach=[]
    for(const u of group){
      if(dist(u,p)>radius)approach.push(u)
      else if(!u.hold)hold(u,true)
    }
    order(approach,road(p))
  }
  function reserves(t,army){
    if(t.i!==0||time>=150||!t.hp)return army
    const bin=nearest(camps.filter(p=>p.kind==='granary'&&p.owner===0&&(p.x<mid.x)===(t.x<mid.x)),t)
    if(!bin)return army
    if(army.length>=10){
      const [guard,rest]=detach(army,bin,3)
      stand(guard,bin);army=rest
    }
    if(time<30)return army
    // Only soldiers waiting at the depot gather into packets. An army
    // away from home won't abandon the front to complete a packet.
    const waiting=army.filter(u=>dist(u,t)<85||dist(u,bin)<76)
    if(waiting.length<6&&army.length>waiting.length){
      for(const u of waiting)if(!u.hold)hold(u,true)
      return army.filter(u=>!waiting.includes(u))
    }
    return army
  }
  function opening(t,army,view){
    const posts=camps.filter(p=>!sees(p,view)||p.owner!==t.i&&!parley.friends(t.i,p.owner))
    const bank=posts.filter(p=>(p.x<mid.x)===(t.x<mid.x))
    const pref=['granary','forge','beacon','beacon'][t.i]
    const prime=nearest(bank.filter(p=>p.kind===pref),t),near=nearest(bank,t)
    const p=prime&&(t.i===0||dist(t,prime)<800)?prime:near
    if(p&&(time<32||army.length>=14)){
      const [column,rest]=detach(army,p,Math.min(t.i===0?12:10,army.length))
      send(t,column,p)
      army=rest
    }
    if(t.i===2&&army.length&&army.some(u=>dist(u,mid)<58))stand(army,mid)
    else send(t,army,mid)
  }
  // The public audience table and our own scouts are the only intelligence
  // here. Hidden sites are still destinations, never known enemy positions.
  function expedition(t,r,army,view,visible,race){
    const {leg,assist,users,seconds,goal}=race,i=t.i
    const ours=[],options=[]
    for(const p of camps){
      if(!sees(p,view))options.push(p)
      else if(p.owner===i){ours.push(p);r.visited.add(p)}
      else if(!parley.friends(i,p.owner))options.push(p)
    }
    // Preserve the opening patrol and the player's head start in calm mode.
    if(time<[26,32,28][leg]+(assist?12:0))return false
    const lead=Math.max(...users)
    const late=users[i]<lead&&(seconds<=(assist?16:28)||lead>=goal*(assist ? .85 : .75))
    const threatened=p=>visible.some(v=>dist(v,p)<142)
    function assign(p,n,guard=false){
      const [party,rest]=detach(army,p,n)
      army=rest
      if(guard)stand(party,p,p===mid?44:56)
      else send(t,party,p,threatened(p))
    }
    // A retained post pays every 15 seconds in the second expedition.
    // Leave its nearest defenders dug in, especially under a visible raid.
    ours.sort((a,b)=>Number(threatened(b))-Number(threatened(a))||dist(a,t)-dist(b,t))
    const held=ours.slice(0,leg===1?2:1),reserve=leg===1?5:10
    for(const p of held)if(army.length>reserve)assign(p,Math.min(army.length-reserve,leg===1?6:3),true)
    // Pick reinforcements only after the other post has kept its garrison.
    for(const p of held)if(threatened(p)&&army.length>reserve)assign(p,Math.min(army.length-reserve,3),true)
    // The final throne scores four per second. In the last stretch a
    // trailing side commits its reserves. Keep a column on the flanks early.
    // Leave two scouts only if the column already passes a side bridge.
    if(leg>0&&army.length>=16&&race.crossings){
      const post=race.crossings.find(p=>army.filter(u=>dist(u,p)<=78).length>=2)
      if(post)assign(post,2,true)
    }
    const share=leg===2 ? (late ? .85 : assist ? .5 : .65) : leg===1&&late ? .5 : 0
    const center=Math.ceil(army.length*share)
    for(let j=0;j<(leg===0?1:2)&&options.length&&army.length-center>=6;j++){
      const fresh=leg===0?options.filter(p=>!r.visited.has(p)):[]
      const p=nearest(fresh.length?fresh:options,standardBearer(army))
      options.splice(options.indexOf(p),1)
      assign(p,Math.min(army.length-center,i===0?12:10))
    }
    if(army.length){
      // Ease off in the first leg. Do not turn a large reserve into a rush.
      if(leg===0&&army.length>8)assign(ours[0]||t,army.length-8,true)
      assign(mid,army.length,true)
    }
    return true
  }
  function sweep(t,r,group){
    // Membership stays stable between decisions, even if new soldiers join.
    let a=group.filter(u=>u.sweep!==1),b=group.filter(u=>u.sweep===1)
    if(group.length<6){a=group;b=[]}
    else if(!b.length||!a.length){
      b=group.slice(0,Math.floor(group.length/2));a=group.slice(b.length)
    }
    ;[a,b].forEach((party,j)=>{
      if(!party.length)return
      for(const u of party)u.sweep=j
      const p=patrol(t,r,j).order(party,time)
      if(p)send(t,party,p)
    })
  }
  // The vote is public. Dispatch a column to the throne or split off
  // candidates for outposts. Never use a rival's private army or flag counts.
  function campaignForVotes(t,army,view){
    const s=election.state(),i=t.i
    if(time<s.start-10||!army.length)return army
    const ours=camps.filter(p=>p.owner===i).length
    const threat=s.leader>=0&&s.leader!==i&&s.support[s.leader]>=8
    const needed=ours>=s.needed
    if(needed||threat){
      const urgent=threat&&s.support[s.leader]>s.goal/2
      const goal=urgent?23:needed?18:10
      const [party,rest]=detach(army,mid,Math.min(goal,army.length))
      const nearby=party.filter(u=>dist(u,mid)<45)
      if(nearby.length>=s.quorum&&needed){
        for(const u of nearby)if(!u.hold)hold(u,true)
        send(t,party.filter(u=>!nearby.includes(u)),mid)
      }else send(t,party,mid)
      army=rest
    }
    if(!army.length||ours>s.needed&&!threat)return army
    const options=camps.filter(p=>p.owner!==i&&(!sees(p,view)||!parley.friends(i,p.owner)))
    const size=army.length
    for(let j=0;j<(size>=24&&ours+1<s.needed?2:1)&&army.length;j++){
      const p=nearest(options,standardBearer(army))
      if(!p)break
      options.splice(options.indexOf(p),1)
      const [group,rest]=detach(army,p,Math.min(11,army.length))
      send(t,group,p);army=rest
    }
    return army
  }
  function advance(t,r,army,view,visible){
    const leader=standardBearer(army)
    // Use only the last visible state of a gate. Unvisited starting
    // positions remain valid routes, including after a recovery.
    const towns=teams.filter(v=>v!==t&&!parley.friends(t.i,v.i)&&!r.ruins.has(v.i))
    let gate=towns.find(v=>v.i===r.target)
    if(!gate||time>=r.until){
      gate=nearest(towns,leader)
      r.target=gate?.i??-1;r.until=time+(time<150?16:25)
    }
    const contact=nearest(visible,leader)
    if(!gate){
      if(contact||r.last)send(t,army,contact||r.last,!!contact)
      else sweep(t,r,army)
      return
    }
    const known=sees(gate,view)
    if(contact&&dist(contact,leader)<175&&dist(gate,leader)>190){
      if(time<150||army.length<18){send(t,army,contact,true);return}
      const [vanguard,rest]=detach(army,contact,8)
      send(t,vanguard,contact,true);army=rest
    }
    if(army.length>=18&&time<155){
      const posts=camps.filter(p=>dist(p,leader)<425&&(!sees(p,view)||p.owner!==t.i&&!parley.friends(t.i,p.owner)))
      const extra=nearest(posts,leader)||((!sees(mid,view)||owner!==t.i)&&dist(leader,mid)<480?mid:null)
      if(extra){
        const [column,rest]=detach(army,extra,5)
        send(t,column,extra);army=rest
      }
    }
    const pass=passes.find(q=>(gate.x-q.x)*(leader.x-q.x)<0&&Math.abs((gate.y+leader.y)/2-q.y)<139&&sees(q,view)&&q.hp)
    if(pass){order(army,pass);return}
    if(known&&t.i===3&&army.length>=10&&contact&&dist(contact,gate)<185){
      const [wing,rest]=detach(army,contact,Math.max(6,Math.floor(army.length/2)))
      pincer(wing,contact);army=rest
    }
    if(known)order(army,gate)
    else send(t,army,gate)
  }
  function think(t){
    const i=t.i,r=reports[i]
    let army=mine(i).filter(u=>u.hp>0)
    if(!army.length&&!t.hp)return
    const ally=parley.partner(i)
    if(ally!==r.partner){r.partner=ally;r.target=-1;r.last=null}
    const alarm=watch.alarm(t)
    if(i===1&&army.length<=(alarm?14:9)&&cast(t,[]))army=mine(i)
    if(!army.length)return
    let view=eyes(i)
    if(i===3&&time>4&&available(t)){scouts(t,r,view);view=eyes(i)}
    const visible=observe(t,r,view)
    if(i===2)snare(t,army,visible)
    if(!t.hp){
      army=homecoming.reserve(t,army,view,visible)
      if(!army.length)return
      r.fallenAt??=time
      if(visible.some(v=>army.some(u=>dist(u,v)<180))){r.lostAt=time;r.rally=false}
      r.lostAt??=time
      if(r.rally||time-r.lostAt>=20||time-r.fallenAt>=45){
        r.rally=true;sound(t)
        send(t,army,mid);return
      }
    }
    if(alarm)watch.recall(t)
    army=army.filter(u=>!watch.sprint(u))
    if(!army.length)return
    const raiders=t.hp?visible.filter(u=>dist(u,t)<170):[]
    if(raiders.length||alarm){
      const [defense,rest]=detach(army,t,Math.max(6,raiders.length+4))
      if(raiders.length)send(t,defense,nearest(raiders,t),true)
      else stand(defense,t)
      army=rest
    }else if(t.hp&&army.length>=12&&time<128){
      const [defense,rest]=detach(army,t,Math.min(i===1?6:4,Math.floor(army.length/4)))
      stand(defense,t);army=rest
    }
    if(!army.length)return
    const race=harbor.rivals?.()
    if(race&&expedition(t,r,army,view,visible,race))return
    army=ferry.escort(t,army)
    army=reserves(t,army)
    if(!army.length)return
    army=lamps.dispatch(t,r,army,view)
    army=campaignForVotes(t,army,view)
    if(!army.length)return
    if(time<55&&t.hp)opening(t,army,view)
    else advance(t,r,army,view,visible)
  }
  function signal(route){
    if(!horns.size||!free()||mode!=='play'||time<signalAt||!panel.open)return
    const x=route===0?132:W-132
    const points=route===1?bridgesOpen:[{x,y:132},{x,y:H-132},mid]
    for(const p of points)sights.push({...pos(p),r:198,team:me,end:time+9})
    signalAt=time+40
    panel.close();zoom(fit)
    if(!reports[me].sent){report(me,notes[me].scout);reports[me].sent=true}
    hud();say(ui.signal+' · '+ui.routes[route])
  }
  function el(kind,className,label){
    const a=document.createElement(kind)
    if(className)a.className=className
    if(label)a.textContent=label
    return a
  }
  let sheet=null
  function intel(root,canScout){
    const wrap=el('details','field-notes'),title=el('summary','',ui.title)
    const tools=el('div','dispatch-choices'),card=el('div','dispatch-card')
    const pic=surface(640,220),h=el('h3'),desc=el('div'),hint=el('b'),quote=el('div','dispatch-quote')
    const tabs=teams.map(t=>{
      const tab=el('button','',t.name)
      tab.style.setProperty('--realm',t.light)
      tab.onclick=()=>pick(t.i)
      tools.append(tab)
      return tab
    })
    function pick(i){
      const entry=notes[i]
      sheet.i=i;sheet.at=-100
      tabs.forEach((b,j)=>b.setAttribute?.('aria-pressed',i===j?'true':'false'))
      h.textContent=entry.title;h.style.color=teams[i].light
      desc.textContent=entry.style;hint.textContent=ui.counter[i]
      quote.textContent=entry.reply
      animate(0)
    }
    sheet={wrap,pic,i:-1,at:-100}
    card.append(pic,h,desc,hint,quote)
    wrap.append(title,tools,card,el('small','',ui.rules))
    wrap.ontoggle=()=>{if(wrap.open&&sheet?.wrap===wrap)pick(sheet.i)}
    root.prepend(wrap)
    pick((me+1)%4)
    if(!canScout||!horns.size)return
    const box=el('div','field-signal'),choices=el('div','dispatch-choices')
    const left=Math.max(0,Math.ceil(signalAt-time))
    box.append(el('strong','',ui.signal+(left?' · '+left+'s':'')),el('div','',ui.scouting))
    ui.routes.forEach((name,j)=>{
      const b=el('button','',name)
      b.disabled=left>0;b.onclick=()=>signal(j)
      choices.append(b)
    })
    box.append(choices);root.prepend(box)
  }
  function animate(ms){
    if(!panel.open||!sheet?.wrap.open||sheet.wrap.isConnected===false||sheet.i<0||ms-sheet.at<66)return
    sheet.at=ms
    const g=sheet.pic.getContext('2d')
    g.save();g.scale(2,2);drawDispatch(g,sheet.i,ms/1000);g.restore()
  }
  const pause=$('pause').onclick,help=$('help').onclick
  $('pause').onclick=()=>{
    pause()
    if(mode==='play'&&free()&&panel.open)intel($('detail'),true)
  }
  $('help').onclick=()=>{
    help()
    if(panel.open)intel($('detail'),false)
  }
  return {reset,think,animate,reopened}
})()
