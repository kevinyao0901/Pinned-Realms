function commandGlass(){
  const ui=/* GLASS TEXT */,key='PinnedRealms.selection.v1'
  let on=true,speed=1,canvas=null
  try{
    const opt=JSON.parse(localStorage.getItem(key))
    if(opt&&typeof opt.on==='boolean'&&[0,1,2].includes(opt.speed)){
      on=opt.on;speed=opt.speed
    }
  }catch{}
  const free=()=>mode==='play'&&!league.active()&&!academy.active()&&!campaign.active()&&!daily.active()
  function pace(dragging){
    return selectionPace(speed,dragging,free())
  }
  function paint(w,h,group,corner){
    if(!on||mode!=='play'||!corner||!group)return
    const p=planGlass(w,h,(corner.x-cam.x)*cam.k,(corner.y-cam.y)*cam.k,cam.k)
    if(!p)return
    canvas??=surface(224,224)
    c.save()
    c.setTransform(map.width/w,0,0,map.height/h,0,0)
    drawGlass(c,map,w,h,p,group.length,pace(true),ui,canvas)
    c.restore()
  }
  function controls(){
    const card=document.createElement('details'),title=document.createElement('summary')
    card.className='glass-options'
    const row=document.createElement('div'),toggle=document.createElement('button')
    const clock=document.createElement('button'),note=document.createElement('div')
    function display(){
      const state=on?ui.on:ui.off,rate=ui.speeds[speed]
      toggle.textContent=ui.glass+' · '+state
      toggle.setAttribute('aria-pressed',String(on))
      clock.hidden=!free();clock.textContent=ui.time+' · '+rate
      title.textContent=ui.name+' · '+state+(free()?' · '+rate:'')
      note.textContent=ui.hint+' '+(free()?ui.free:ui.lock)
    }
    function keep(){
      try{localStorage.setItem(key,JSON.stringify({on,speed}))}catch{}
      display()
    }
    toggle.onclick=()=>{on=!on;keep()}
    clock.onclick=()=>{speed=(speed+1)%3;keep()}
    row.append(toggle,clock);card.append(title,row,note)
    muster.entry(card)
    display()
    return card
  }
  const previous=$('pause').onclick
  $('pause').onclick=()=>{
    previous()
    if(mode==='play'&&panel.open&&!academy.active())$('detail').prepend(controls())
  }
  return {pace,paint}
}
