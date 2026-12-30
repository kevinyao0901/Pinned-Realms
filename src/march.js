// The planning table runs while the simulation is paused. The selected army
// is captured once. A smaller or dead group can never turn into an all-order.
const marchBook=(()=>{
  const ui=/* TEXT */,modal=$('marchBook'),table=$('marchView')
  const undo=$('marchUndo'),send=$('marchGo'),split=$('marchHalf')
  const log=$('marchTimeline'),tip=$('marchTips')
  const launch=$('marchOpen')
  let chart=null,party=[],flags=[],path=null,half=false
  const active=()=>mode==='play'&&!academy.active()
  const members=()=>half?party.slice(0,Math.ceil(party.length/2)):party
  const troops=()=>selected.length?selected:mine().filter(u=>!u.hold)
  const valid=u=>u.hp>0&&u.team===me&&units.includes(u)
  const xy=({x,y})=>({x,y})
  const terminal=()=>flags[flags.length-1]
  function targetLabel(){
    const last=terminal()
    return last.pass?ui.breach:last.target?ui.siege:holdOnArrival?ui.hold:ui.position
  }
  function measure(bearer){
    if(!flags.length)return null
    const stops=flags.map((p,i)=>p.pass?breachOrder(p.pass)(i?snap(flags[i-1]):bearer):snap(p))
    function speed(p,elapsed){
      // Use only public roads and the next forecast. Hidden palisades
      // and enemy contacts never influence the route estimate.
      const move=causeways.groundSpeed(p,me)
      const weather=time+elapsed<changeAt?sky():climates[forecast]
      return move*weather.speed
    }
    return traceMarch(bearer,stops,{route,clearLine,blocked,speed,river,bridges,creek,fords,branch,passRadius:22})
  }
  const fmt=seconds=>ui.approx+Math.max(1,Math.round(seconds))+ui.seconds
  function update(){
    const group=members(),bearer=standardBearer(group)
    path=measure(bearer)
    chart.change(bearer,flags,path)
    $('marchGroup').textContent=group.length+' '+ui.soldiers+' · '+drillUI.names[drillKinds.indexOf(drillKind)]+' · '+ui.paused
    undo.disabled=!flags.length;send.disabled=!path?.ok
    split.disabled=party.length<2
    split.setAttribute('aria-pressed',String(half))
    log.replaceChildren()
    const add=(s,cls)=>{const el=document.createElement('span');el.className=cls;el.textContent=s;log.append(el)}
    if(path?.ok){
      add(targetLabel()+' '+fmt(path.seconds),'eta')
      add(flags.length+'/4 '+ui.flags,'count')
      const ground=wilds.details(terminal())
      add(ground.label,'terrain '+ground.k)
      for(const mark of path.marks.slice(0,4))add(ui[mark.type]+' '+fmt(mark.seconds),'water')
      if(path.marks.length>4)add('+'+(path.marks.length-4),'water')
    }else add(path?ui.unreachable:ui.ready,'empty')
    tip.textContent=path?(terminal()?.pass?ui.blocked+' ':'')+ui.timing:ui.order
  }
  function place(p){
    if(!modal.open||p.x<0||p.x>W||p.y<0||p.y>H)return
    if(flags.length>=4){tip.textContent=ui.limit;return}
    if(terminal()?.pass){tip.textContent=ui.invalid;return}
    const target=commandTarget(p,me)
    if(target?.rock)flags.push({...xy(target),pass:target,target})
    else{
      const city=target||teams.find(t=>t.i===me&&dist(p,t)<54)
      const post=camps.find(v=>dist(v,p)<34)
      const goal=city||post||(dist(mid,p)<42?mid:snap(p))
      if(!city&&!post&&dist(goal,p)>76){tip.textContent=ui.land;return}
      flags.push({...xy(goal),target})
    }
    update()
  }
  function open(){
    if(!active()||modal.open)return
    party=troops().filter(valid)
    if(!party.length){say(ui.empty);return}
    half=!!marchSplit?.()&&party.length>1
    if(panel.open)panel.close()
    if(drillPanel.open)closeDrill()
    keys.clear();drag=panning=null
    flags=[];path=null
    chart??=makeMarchChart(table,place,ui)
    modal.showModal();modal.scrollTop=0;chart.prepare();update()
  }
  function close(){
    if(modal.open)modal.close()
    chart?.clear();party=[];flags=[];path=null;keys.clear()
  }
  function dispatch(){
    if(!modal.open||!active()||!path?.ok||!flags.length)return
    const group=members().filter(valid)
    if(!group.length){close();hud();say(ui.empty);return}
    const last=terminal(),waypoints=flags.slice(0,-1).map(p=>xy(snap(p)))
    if(order(group,xy(last),drillKind,waypoints,last.target)===false){tip.textContent=ui.truce;return}
    const routeGuide={path,flags:flags.map(xy),end:xy(last)}
    for(const u of group)u.guide=routeGuide
    const count=flags.length
    close();clearFieldInput();selected=[]
    fx.push({...xy(last),life:.55,ring:true});hud()
    say(group.length+' '+ui.soldiers+' · '+count+' '+ui.flags+' · '+ui.sent)
  }
  function shortcut(e){
    if(e.ctrlKey||e.metaKey||e.altKey)return
    if(e.code==='Backspace'){e.preventDefault();undo.click()}
    if(e.code==='KeyM'){e.preventDefault();if(!e.repeat)close()}
  }
  function undoFlag(){if(flags.length){flags.pop();update()}}
  function overlay(){
    if(mode!=='play'||!selected.length)return
    const u=selected.find(v=>v.guide&&!v.hold&&(v.trail||v.walk||v.target?.hp||v.breakAt))
    if(!u)return
    const {path,flags,end}=u.guide
    const pending=flags.slice(u.waypoint,-1)
    const leg=path.legs[u.waypoint]
    if(!leg)return
    let nearest=leg.from,sq=Infinity
    for(let i=leg.from;i<=leg.to;i++){
      const d=dist(u,path.points[i])
      if(d<sq){sq=d;nearest=i}
    }
    c.save();c.strokeStyle='#fff3c5cd';c.lineWidth=1.7/cam.k;c.setLineDash([5/cam.k,5/cam.k])
    c.beginPath()
    for(let i=nearest;i<path.points.length;i++){
      const p=path.points[i]
      if(i===nearest)c.moveTo(p.x,p.y)
      else c.lineTo(p.x,p.y)
    }
    c.stroke();c.setLineDash([])
    const scale=Math.min(2.1,.57/cam.k)
    pending.concat(end).forEach((p,i)=>{
      c.save();c.translate(p.x,p.y);c.scale(scale,scale);c.translate(-16,-55)
      drawMarchFlag(c,i+u.waypoint+1,i===pending.length,teams[me].light,time);c.restore()
    })
    c.restore()
  }
  function label(id,s,callback){
    const b=$(id);b.textContent=s;b.onclick=callback
  }
  $('marchTitle').textContent=ui.title
  table.setAttribute?.('aria-label',ui.order+' '+ui.keys)
  table.title=ui.keys
  label('marchOpen',ui.name,open);launch.title=ui.tip
  label('marchHalf',ui.half,()=>{half=!half;update()})
  label('marchUndo',ui.undo,undoFlag);label('marchGo',ui.go,dispatch)
  label('marchFit',ui.fit,()=>chart.fit());label('marchHome',ui.home,()=>chart.home())
  label('marchBack',ui.close,close)
  $('marchPlus').onclick=()=>chart.more(1.55)
  $('marchMinus').onclick=()=>chart.more(1/1.55)
  $('marchPlus').setAttribute?.('aria-label',ui.in);$('marchMinus').setAttribute?.('aria-label',ui.out)
  modal.oncancel=e=>{e.preventDefault();close()}
  const oldPause=$('pause').onclick
  $('pause').onclick=()=>{
    oldPause()
    if(!active()||!panel.open)return
    const b=document.createElement('button')
    b.textContent=ui.title+' · M';b.className='march-start';b.onclick=open
    b.disabled=!troops().some(valid);b.title=b.disabled?ui.empty:ui.tip
    $('detail').prepend(b)
  }
  return {open,close,shortcut,overlay,isOpen:()=>!!modal.open,animate:ms=>chart?.animate(ms),
    sync:()=>{launch.disabled=!active()||!troops().some(valid)}}
})()
