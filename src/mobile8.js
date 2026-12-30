// Mobile release: render in CSS pixel coordinates with a DPR-aware backing store.
// Keep the same world coordinates at every aspect ratio and after rotation.
if(document.body && document.body.dataset && map.parentElement && typeof document.querySelector==='function'){
  const touchMap={w:0,h:0,ratio:1,fit:fit,dirty:true}
  const getViewport=()=>map.getBoundingClientRect()
  const originalDraw=draw, originalWeather=drawWeather, originalHud=hud
  const half=document.createElement('button'),selection=$('pan')
  half.id='half';half.textContent='半数';half.title='下一次下令派出一半兵力'
  $('tools').insertBefore(half,selection)
  const useEnglish=typeof modelWars==='undefined'?half.textContent==='Half':modelWars.language==='en'
  const reserve=document.createElement('button')
  reserve.id='reserve';reserve.hidden=true
  $('tools').insertBefore(reserve,selection)
  let remainder=[]
  function syncRemainder(){
    // Keep references to the original detachment, never a saved headcount.
    // Casualties, recruits and a new match must not substitute different units.
    if(remainder.length){
      if(mode!=='play'||selected.length||academy.active())remainder=[]
      else{
        const live=new Set(units)
        remainder=remainder.filter(u=>u.hp>0&&u.team===me&&live.has(u))
      }
    }
    reserve.hidden=!remainder.length||aim||pan
    if(reserve.hidden)return
    const n=remainder.length
    reserve.textContent=(useEnglish?'Rest ':'\u4f59\u90e8 ')+n
    reserve.title=useEnglish?'Select the '+n+' troops left behind':'\u9009\u4e2d\u4e0a\u6b21\u5206\u5175\u7559\u4e0b\u7684 '+n+' \u4eba'
    reserve.setAttribute('aria-label',reserve.title)
  }
  const tips='轻点下令 · 单指移图 · 长按拖框 · 双指缩放'
  let splitNext=false
  marchSplit=()=>splitNext
  const fingers=new Map()
  touchInUse=()=>fingers.size>0
  const lens=commandGlass()
  const normalStep=step
  step=function(dt){
    // Scale only world time. The camera, touch events and edge scrolling
    // follow the browser's own clock, even with deliberate tactical pause.
    const dragging=!!(drag&&startTouch?.box&&startTouch.moved&&fingers.size===1)
    if(!dragging)return normalStep(dt)
    const speed=lens.pace(true)
    if(speed>0)return normalStep(dt*speed)
  }
  let startTouch=null,pair=null,longPress=null
  $('bar').insertBefore($('squadBar'),go)
  drillTouchReset=(keepHalf=false)=>{
    pan=false;clearTouches()
    if(!keepHalf){splitNext=false;remainder=[]}
    map.style.cursor='crosshair'
  }
  function blockInput(){return !!document.querySelector('dialog[open]')}
  function clearTouches(){
    clearTimeout(longPress);fingers.clear();startTouch=pair=drag=panning=null
    document.body.dataset.box=pan?'on':'off'
  }
  function syncButtons(){
    selection.textContent=aim?'取消瞄准':pan?'取消框选':selected.length?'取消 · '+selected.length:'框选部队'
    document.body.dataset.box=pan||startTouch?.box?'on':'off'
    selection.setAttribute('aria-pressed',String(pan||aim||!!selected.length))
    half.setAttribute('aria-pressed',String(splitNext))
    syncRemainder()
    mini.hidden=academy.active()||mode!=='play'||cam.k<=(touchMap.fit+.002)
  }
  function setPhase(){
    if(document.body.dataset.phase===mode)return
    document.body.dataset.phase=mode
    touchMap.dirty=true
    pan=splitNext=false;remainder=[];clearTouches()
  }
  $('skin').textContent='换装'
  $('help').textContent='玩法'
  $('pause').textContent='暂停'
  $('album').textContent='相册'
  hud=function(){
    originalHud()
    if(mode==='pick')go.textContent='拜 '+teams[me].name+' 为相　·　出征'
    setPhase()
    $('grid').textContent=grid?'收网格':'网格'
    if(mode==='play'){
      if(!$('squadBar').hidden)go.textContent=drillUI.all
      $('hold').textContent=$('hold').textContent.replace(/^H · /,'')
      $('hint').textContent=pan?'任意方向拖框，靠边自动滚屏 · 抬手选中，轻点下令':selected.length?'已选 '+selected.length+' 人 · 轻点地图下令或就地驻守':tips
      if($('home').textContent==='主城受袭')$('home').textContent='受袭!'
      $('radio').textContent=$('radio').textContent.replace('群聊剧场','群聊')
      $('spell').textContent=$('spell').textContent.replace('右键取消','点技能取消')
      $('cast').textContent=$('cast').textContent.replace(/^Q · /,'')
    }
    syncButtons()
  }
  function centerView(x,y){
    cam.x=x-touchMap.w/(2*cam.k);cam.y=y-touchMap.h/(2*cam.k);clampCam()
  }
  focusField=p=>{
    resizeMap(true)
    cam.k=Math.max(touchMap.fit,Math.min(1.25,touchMap.w/458,touchMap.h/282))
    centerView(p.x,p.y)
    syncButtons()
  }
  function resizeMap(force=false){
    if(!force&&!touchMap.dirty)return
    let r=getViewport()
    if(r.width<2||r.height<2)return
    touchMap.dirty=false
    let old=touchMap
    let cx=cam.x+old.w/(2*cam.k),cy=cam.y+old.h/(2*cam.k)
    let wasFull=!old.w||cam.k<=old.fit+.002
    let ratio=Math.max(1,Math.min(2.5,window.devicePixelRatio||1,Math.sqrt(1550000/(r.width*r.height))))
    Object.assign(touchMap,{w:r.width,h:r.height,ratio,fit:Math.min(r.width/W,r.height/H)})
    let w=Math.round(r.width*ratio),h=Math.round(r.height*ratio)
    if(map.width!==w||map.height!==h){map.width=w;map.height=h;clearTouches()}
    if(wasFull){cam.k=touchMap.fit;centerView(W/2,H/2)}
    else{cam.k=Math.max(touchMap.fit,cam.k);centerView(cx,cy)}
    syncButtons()
  }
  const dirty=()=>touchMap.dirty=true
  window.addEventListener('resize',dirty)
  window.addEventListener('orientationchange',dirty)
  window.addEventListener('blur',clearTouches)
  if(typeof ResizeObserver==='function')new ResizeObserver(dirty).observe(map)
  clampCam=function(){
    function constrain(v,span,world){
      let edge=world-span/cam.k
      return edge<0?edge/2:Math.max(0,Math.min(v,edge))
    }
    cam.x=constrain(cam.x,touchMap.w,W);cam.y=constrain(cam.y,touchMap.h,H)
  }
  function mapZoom(k,p){
    let prev=cam.k
    p=p||{x:cam.x+touchMap.w/(2*prev),y:cam.y+touchMap.h/(2*prev)}
    cam.k=Math.max(touchMap.fit,Math.min(2.45,k))
    cam.x=p.x-(p.x-cam.x)*prev/cam.k;cam.y=p.y-(p.y-cam.y)*prev/cam.k
    clampCam();syncButtons()
  }
  // The shared map reset calls zoom(fit) with the desktop constant.
  zoom=(k,p)=>{resizeMap();mapZoom(k===fit&&!p?touchMap.fit:k,p)}
  // A second finger off the battlefield must not move a live selection.
  const cameraFree=()=>!fingers.size&&!blockInput()
  $('plus').onclick=()=>{if(cameraFree())mapZoom(cam.k*1.42)}
  $('minus').onclick=()=>{if(cameraFree())mapZoom(cam.k/1.42)}
  $('full').onclick=()=>{if(cameraFree()){resizeMap();mapZoom(touchMap.fit)}}
  $('home').onclick=()=>{
    if(!cameraFree())return
    setPhase();resizeMap(true)
    const t=teams[me]
    cam.k=Math.max(touchMap.fit,Math.min(1.18,touchMap.w/520,touchMap.h/305))
    centerView(t.x+(t.x<mid.x?70:-70),t.y-20)
    syncButtons()
  }
  point=function(e){
    let r=getViewport()
    return {x:cam.x+(e.clientX-r.left)/cam.k,y:cam.y+(e.clientY-r.top)/cam.k}
  }
  drawWeather=function(){
    if(!climate||mode!=='play')return
    c.save();c.scale(touchMap.w/1000,touchMap.h/480);originalWeather();c.restore()
  }
  function boxMembers(a,p){
    const margin=Math.min(23,8/cam.k)
    return mine().filter(u=>u.x>=Math.min(a.x,p.x)-margin&&u.x<=Math.max(a.x,p.x)+margin&&u.y>=Math.min(a.y,p.y)-margin&&u.y<=Math.max(a.y,p.y)+margin)
  }
  function selectAt(first,p,moved){
    const group=boxMembers(first.world,p)
    // Only assist a stationary press that missed. A dragged rectangle must
    // always match the preview, even at the farthest zoom.
    if(group.length||moved)return group
    let closest,radius=16/cam.k
    for(const u of mine()){
      const d=dist(u,p)
      if(d<radius&&u.hp>0){closest=u;radius=d}
    }
    return closest?[closest]:[]
  }
  let mobileFrameTime=0
  function advanceBox(ms){
    let dt=Math.max(0,Math.min(.05,(ms-mobileFrameTime)/1000))
    mobileFrameTime=ms
    if(!drag||!startTouch?.box||!startTouch.moved||fingers.size!==1)return
    const r=getViewport(),finger=fingers.get(startTouch.id)
    if(!finger)return
    let dx=finger.x-r.left,dy=finger.y-r.top
    function edge(offset,size){
      const band=Math.min(32,size*.13)
      return Math.max(-1,Math.min(1,offset<band?(offset-band)/band:offset>size-band?(offset-size+band)/band:0))
    }
    cam.x+=dt*220*edge(dx,r.width)/cam.k
    cam.y+=dt*220*edge(dy,r.height)/cam.k
    clampCam()
    drag.q={x:cam.x+dx/cam.k,y:cam.y+dy/cam.k}
    return boxMembers(drag.p,drag.q)
  }
  function deployment(w,h){
    if(document.body.dataset.court)return
    const gap=(h-H*cam.k)/2
    if(mode!=='pick'||gap<57||w<270||cam.k>touchMap.fit+.002)return
    const t=teams[me],y=gap/2,portrait=t.custom||!t.vn?t.face:t.vn
    const size=Math.min(gap*.85,w*.34,152)
    const band=c.createLinearGradient(0,0,w,0)
    band.addColorStop(0,'#111b2c');band.addColorStop(1,t.dark+'77')
    c.save();c.fillStyle=band;c.fillRect(0,0,w,gap)
    c.fillStyle=t.light;c.fillRect(0,gap-2,w,2)
    c.fillRect(0,h-gap,w,2)
    c.save();c.beginPath();c.arc(w-size*.6-7,y,size/2,0,Math.PI*2)
    c.clip();c.drawImage(portrait,w-size*1.1-7,y-size/2,size,size);c.restore()
    const font=' system-ui, sans-serif',pad=Math.max(14,w*.05),room=w-2*pad-size
    c.textBaseline='middle';c.textAlign='left';c.fillStyle=t.light
    c.font='600 12px'+font
    c.fillText(names[me]+'　/　'+portfolios[me],pad,y-(gap>=93?29:12),room)
    c.fillStyle='#fff1d4';c.font='bold '+Math.min(25,Math.round(w/17))+'px'+font
    c.fillText(t.name+'  '+t.role,pad,y+(gap>=93?0:10),room)
    if(gap>=93){
      c.font='13px'+font;c.fillStyle='#cfdaea'
      c.fillText(castProfiles[me],pad,y+29,room)
    }
    c.textAlign='center';c.font='600 14px'+font;c.fillStyle='#ffe9b8'
    c.fillText('拖动移图　·　双指缩放',w/2,h-gap/2-(gap>84?17:0),w-12)
    if(gap>84){
      c.fillStyle='#d2d9e5';c.font='13px'+font
      c.fillText('开战后，长按拖框选兵，轻点目标出发',w/2,h-gap/2+12,w-16)
    }
    c.restore()
  }
  draw=function(ms){
    resizeMap()
    if(!touchMap.w)return
    if(fingers.size&&blockInput())clearTouches()
    let w=touchMap.w,h=touchMap.h,group=advanceBox(ms)
    c.save();c.setTransform(map.width/w,0,0,map.height/h,0,0)
    c.clearRect(0,0,w,h)
    deployment(w,h)
    c.beginPath();c.rect(-cam.x*cam.k,-cam.y*cam.k,W*cam.k,H*cam.k);c.clip()
    originalDraw(ms,w,h)
    if(group){
      const {p,q}=drag
      c.strokeStyle='#84ffe2';c.lineWidth=2
      c.strokeRect((p.x-cam.x)*cam.k,(p.y-cam.y)*cam.k,(q.x-p.x)*cam.k,(q.y-p.y)*cam.k)
      for(let u of group){
        c.beginPath();c.arc((u.x-cam.x)*cam.k,(u.y-cam.y)*cam.k,Math.max(6,18*cam.k),0,2*PI);c.stroke()
      }
      $('formation').textContent='框选 '+group.length+' 人'
    }
    c.restore()
    if(group&&drag)lens.paint(w,h,group,drag.q)
  }
  miniCamera=function(e){
    if(mode!=='play'||!cameraFree())return
    let r=mini.getBoundingClientRect()
    if(r.width>0&&r.height>0)centerView((e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height)
  }
  radar=function(seen,visibleTroops=units.filter(seen)){
    if(mode!=='play')return
    let scale=mini.width/W
    mc.setTransform(scale,0,0,scale,0,0);mc.drawImage(miniBase(),0,0,W,H)
    mc.fillStyle='#0e182c92';mc.fillRect(0,0,W,H)
    for(let u of visibleTroops)if(!u.post){
      mc.fillStyle=teams[u.team].light;mc.fillRect(u.x-11,u.y-11,22,22)
    }
    for(let p of camps){
      mc.fillStyle=seen(p)&&p.owner>=0?teams[p.owner].light:'#d5ac67';mc.fillRect(p.x-20,p.y-20,40,40)
    }
    for(let t of teams){
      if(seen(t)&&!t.hp)continue
      mc.fillStyle=t.light;mc.fillRect(t.x-44,t.y-44,88,88)
      mc.strokeStyle=t.i===me&&time-underFire<4?'#ff5638':'#132131'
      mc.lineWidth=11;mc.strokeRect(t.x-44,t.y-44,88,88)
      if(t.i===me){mc.strokeStyle='#fff';mc.lineWidth=9;mc.strokeRect(t.x-60,t.y-60,120,120)}
    }
    ferry.radar();campaign.radar();engineers.radar(seen);lamps.radar()
    let x=Math.max(cam.x,0),y=Math.max(cam.y,0)
    mc.lineWidth=16;mc.strokeStyle='#ffedbc'
    mc.strokeRect(x,y,Math.min(W,touchMap.w/cam.k),Math.min(H,touchMap.h/cam.k))
  }
  consumeSplit=()=>{
    const half=splitNext;splitNext=false;remainder=[];syncButtons()
    return half
  }
  const marchPool=()=>selected.length?selected:mine().filter(u=>!u.hold)
  half.onclick=()=>{
    if(!playActive()||fingers.size)return
    splitNext=!splitNext
    const count=splitNext&&!academy.active()?marchPool().length:0
    if(count>1){
      const n=Math.ceil(count/2)
      say(useEnglish?'Send '+n+' \u00b7 Keep '+(count-n):'\u6d3e\u51fa '+n+' \u4eba \u00b7 \u7559\u4e0b '+(count-n)+' \u4eba')
    }else say(splitNext?'下一次下令派出半数兵力':'已取消半数出击')
    syncButtons()
  }
  reserve.onclick=()=>{
    if(!playActive()||fingers.size)return
    syncRemainder()
    if(reserve.hidden)return
    selected=remainder;remainder=[]
    say(useEnglish?'Rear group selected. Tap a target or Guard.':'\u5df2\u9009\u4f59\u90e8 \u00b7 \u70b9\u51fb\u76ee\u6807\u6216\u5c31\u5730\u9a7b\u5b88')
    hud()
  }
  selection.onclick=()=>{
    if(!playActive()||fingers.size)return
    if(aim||pan||selected.length){pan=false;selected=[];cancel()}
    else{pan=true;say('单指拖框选兵，双指仍可移图')}
    hud()
  }
  const playActive=()=>mode==='play'&&!blockInput()
  const screenPos=e=>({x:e.clientX,y:e.clientY})
  const inWorld=p=>p.x>=0&&p.y>=0&&p.x<=W&&p.y<=H
  function getPair(){
    let [a,b]=fingers.values()
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,len:Math.max(1,dist(a,b))}
  }
  function pinch(){
    clearTimeout(longPress);drag=startTouch=null
    let p=getPair()
    pair={...p,k:cam.k,anchor:point({clientX:p.x,clientY:p.y})}
    document.body.dataset.box=pan?'on':'off'
  }
  function movePinch(){
    if(!pair||fingers.size<2)return
    let p=getPair(),r=getViewport()
    cam.k=Math.max(touchMap.fit,Math.min(2.45,pair.k*p.len/pair.len))
    cam.x=pair.anchor.x-(p.x-r.left)/cam.k
    cam.y=pair.anchor.y-(p.y-r.top)/cam.k
    clampCam();syncButtons()
  }
  function beginBox(){
    if(!startTouch||!playActive()||aim||fingers.size!==1)return
    startTouch.box=true
    drag={p:startTouch.world,q:startTouch.world}
    map.style.cursor='crosshair'
    syncButtons()
  }
  map.onpointerdown=e=>{
    if(e.button!==0&&e.button!==1||blockInput())return
    e.preventDefault();map.setPointerCapture(e.pointerId);resizeMap()
    fingers.set(e.pointerId,screenPos(e))
    if(fingers.size>1){pinch();return}
    let world=point(e)
    startTouch={id:e.pointerId,...screenPos(e),world,x0:cam.x,y0:cam.y,moved:false,box:false}
    hover=world
    if(playActive()&&!aim&&e.button===0){
      if(pan||e.pointerType==='mouse')beginBox()
      else{
        const touch=startTouch
        longPress=setTimeout(()=>{if(startTouch===touch&&!touch.moved)beginBox()},310)
      }
    }
  }
  map.onpointermove=e=>{
    if(!fingers.has(e.pointerId)){if(e.pointerType==='mouse')hover=point(e);return}
    fingers.set(e.pointerId,screenPos(e))
    if(fingers.size>1){movePinch();return}
    if(!startTouch)return
    let d=dist(startTouch,screenPos(e))
    if(d>7){startTouch.moved=true;clearTimeout(longPress)}
    if(startTouch.box&&drag)drag.q=point(e)
    else if(aim&&playActive())hover=point(e)
    else if(startTouch.moved){
      cam.x=startTouch.x0+(startTouch.x-e.clientX)/cam.k
      cam.y=startTouch.y0+(startTouch.y-e.clientY)/cam.k
      clampCam()
    }
  }
  const normalRelease=map.onpointerup
  map.onpointerup=e=>{
    if(!fingers.has(e.pointerId))return
    clearTimeout(longPress);fingers.delete(e.pointerId)
    if(pair){if(fingers.size>=2)pinch();else if(!fingers.size)pair=null;return}
    let first=startTouch;startTouch=null;drag=null
    document.body.dataset.box=pan?'on':'off'
    if(!first||e.button!==0||blockInput())return
    // Some touch screens coalesce an entire swipe into down + up.
    const moved=first.moved||dist(first,screenPos(e))>7
    let p=point(e)
    if(first.box&&playActive()&&!aim&&(moved||pan||e.pointerType!=='mouse')){
      selected=selectAt(first,p,moved)
      pan=false;say(selected.length?'已选 '+selected.length+' 人 · 点击目标':'没有选中部队');hud();return
    }
    if((moved&&!aim)||!inWorld(p))return
    if(mode==='pick'){
      let target=teams.find(t=>dist(t,p)<Math.max(86,16/cam.k))
      if(target){me=target.i;hud()}
      return
    }
    if(!playActive())return
    // Short taps should not accidentally become rectangular selections when zoomed out.
    const wasAim=aim,split=splitNext||e.shiftKey
    // Match the engine's rounding and its guard rule for implicit orders.
    const pool=split&&!wasAim&&!academy.active()?marchPool():[]
    drag={p,q:p}
    const accepted=normalRelease({clientX:e.clientX,clientY:e.clientY,button:0,shiftKey:split})
    if(!wasAim&&accepted!==false){
      splitNext=false
      remainder=pool.slice(Math.ceil(pool.length/2))
    }
    syncButtons()
  }
  map.onpointercancel=e=>{if(e?.pointerId==null||fingers.has(e.pointerId))clearTouches()}
  map.onlostpointercapture=e=>{if(fingers.has(e.pointerId))clearTouches()}
  map.oncontextmenu=e=>{
    e.preventDefault()
    if(e.pointerType==='touch'||fingers.size)return
    pan=splitNext=false;remainder=[];selected=[];cancel()
  }
  const defaultHelp=$('help').onclick
  $('help').onclick=()=>{
    defaultHelp()
    const note=document.createElement('p')
    note.innerHTML='<strong>触屏指挥</strong>　轻点目标下令，单指拖动地图，双指捏合缩放或平移。长按再拖框选兵，也可点「框选」后拖动。点「半数」让下一次指令只派一半兵力。点「取消」解除框选或瞄准。点小地图快速定位。手机横屏时，指挥区移到地图右边。'
    note.innerHTML+=useEnglish?' After a half march, tap Rest to select the troops left behind. Give them another destination or tap Guard.':'\u534a\u6570\u51fa\u51fb\u540e\uff0c\u70b9\u300c\u4f59\u90e8\u300d\u9009\u4e2d\u5269\u4e0b\u7684\u90a3\u4e00\u961f\uff0c\u518d\u70b9\u53e6\u4e00\u4e2a\u76ee\u6807\u6216\u5c31\u5730\u9a7b\u5b88\u3002'
    $('detail').prepend(note)
  }
  setPhase();resizeMap(true)
}
