// Letter Zero is separate from the free battle and its letter collection.
// Save only completed acts and choices, never a partially simulated battle.
const campaign=(()=>{
  const ui=/* TEXT */,tale=/* STORY */,limits=[125,155,195]
  const menu=$('campaignMenu'),button=$('campaign'),stack=$('missionStack')
  let run=null,pick=0,artFrame=null,writable=true
  let ending=-1,lastTick=-Infinity
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')
  const memories=new Map(),key=i=>'ModelWars.LetterZero.v1.'+i
  function book(){
    if(!memories.has(me)){
      let value={},raw
      try{raw=localStorage.getItem(key(me))}catch{writable=false}
      try{value=JSON.parse(raw)||{}}catch{}
      const done=[1,2,3].includes(value.done)?value.done:0
      const kit=[0,1].map(i=>value.kit?.[i]===1?1:0)
      const ends=[0,1].filter(i=>done===3&&Array.isArray(value.ends)&&value.ends.includes(i))
      const pending=[0,1,2].includes(value.pending)&&value.pending<=done?value.pending:null
      memories.set(me,{done,kit,ends,pending})
    }
    return memories.get(me)
  }
  function save(){
    try{localStorage.setItem(key(me),JSON.stringify(book()))}catch{writable=false}
  }
  function showArt(stage){
    artFrame=stage
    const surface=$('campaignMap')
    const w=surface.clientWidth||590,h=surface.clientHeight||164
    const scale=Math.min(2.5,Math.max(1,window.devicePixelRatio||1))
    surface.width=Math.round(w*scale);surface.height=Math.round(h*scale)
    const g=surface.getContext('2d')
    g.setTransform(surface.width/w,0,0,surface.height/h,0,0)
    if(ending<0)drawCampaignRoute(g,w,h,stage,book().done,me)
    else drawLetterFinale(g,w,h,ending,me,0)
  }
  if(typeof ResizeObserver==='function')new ResizeObserver(()=>{
    if(menu.open&&artFrame!=null)showArt(artFrame)
  }).observe($('campaignMap'))
  function action(host,text,run,style='',note=''){
    const b=document.createElement('button')
    b.type='button';b.className=style;b.textContent=text
    if(note){
      let small=document.createElement('small')
      small.textContent=note;b.append(small)
    }
    b.onclick=run;$(host).append(b);return b
  }
  function animate(ms){
    if(ending<0||!menu.open||document.hidden||reduced?.matches||ms-lastTick<1000/24)return
    const canvas=$('campaignMap'),w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    lastTick=ms
    drawLetterFinale(canvas.getContext('2d'),w,h,ending,me,ms/1000)
  }
  function endMenu(){
    if(typeof modelWars!=='undefined')modelWars.setRoute('')
    menu.close();artFrame=null
    if(mode==='end')init()
  }
  $('campaignClose').onclick=endMenu
  menu.oncancel=e=>{e.preventDefault();endMenu()}
  function card(stage,title,setting,words,goal){
    keys.clear();drag=panning=null
    ending=-1;nightMarket.link(false)
    menu.style.setProperty('--hero',teams[me].light)
    $('campaignMode').textContent=ui.campaign+'  /  0'+(stage+1)+' · '+tale.acts[stage].title
    $('campaignTitle').textContent=title
    $('campaignClose').textContent=mode==='end'?ui.return:ui.home
    $('campaignHook').textContent=setting
    $('campaignSpeaker').textContent=teams[me].name+'   /   '+names[me]
    $('campaignLine').textContent=words
    $('campaignTask').textContent=goal
    avatar(me,$('campaignFace'))
    for(const id of ['campaignStages','campaignActions','campaignFoot'])$(id).replaceChildren()
    if(typeof modelWars!=='undefined')modelWars.setRoute('campaign')
    if(!menu.open)menu.showModal()
    menu.scrollTop=0
  }
  function cardReady(stage){
    if(!writable){
      const note=document.createElement('div')
      note.textContent=ui.noSave;$('campaignFoot').append(note)
    }
    showArt(stage)
    menu.scrollTop=0
  }
  function list(stage){
    const m=book()
    pick=Math.min(stage,m.done,2)
    const act=tale.acts[pick]
    let goal=ui.task[pick]+' '+ui.keep+' '+ui.time+' '+limits[pick]+'s'
    if(pick>0)goal+='\n'+ui.bonus+' · '+ui.effects[pick-1][m.kit[pick-1]]
    card(pick,tale.name,act.setting,act.brief[me],goal)
    nightMarket.link(true)
    ui.names.forEach((name,i)=>{
      let b=action('campaignStages','',()=>list(i)),num=document.createElement('b')
      num.textContent=i<m.done?'✓':'0'+(i+1)
      b.append(num,name);b.disabled=i>m.done
      b.setAttribute?.('aria-pressed',String(i===pick))
    })
    action('campaignActions',(pick<m.done?ui.defaultPlay:ui.begin)+'　›　'+act.title,()=>begin(pick),'gold').id='campaignBegin'
    if(m.ends.length){
      for(const e of m.ends)action('campaignFoot',ui.archive+' · '+ui.closing[e],()=>readEnding(e))
    }else $('campaignFoot').textContent=writable?ui.stay:''
    cardReady(pick)
  }
  button.textContent=ui.campaign
  button.title=tale.hook
  button.onclick=()=>{
    if(mode!=='pick'||go.disabled||!passes.length)return
    const m=book()
    if(m.pending!=null)reward(m.pending)
    else list(Math.min(m.done,2))
  }
  function begin(stage){
    if(go.disabled||!passes.length||stage>book().done||stage>2||stage<0)return
    menu.close();artFrame=null
    if(mode!=='pick')init()
    const city=teams[me]
    const spots=camps.filter(p=>p.kind==='granary').sort((a,b)=>dist(city,a)-dist(city,b))
    const gate=passes.slice().sort((a,b)=>dist(city,a)-dist(city,b))[0]
    const dir=city.x<mid.x?1:-1
    // The cart crosses on the same horizontal road as the selected barricade.
    const berth=(offset)=>snap({x:gate.x+dir*offset,y:gate.y})
    const start=berth(-124),to=berth(143)
    run={stage,spots,focus:0,gate,dir,progress:0,total:[12,1,30][stage],
      limit:limits[stage],cart:{x:start.x,y:start.y,walk:false},to,start,
      searching:null,followAt:0,initialLength:dist(start,to),near:0,opposition:0}
    go.click()
  }
  function setup(){
    const {stage,gate,dir}=run,city=teams[me]
    const kit=book().kit
    // The act replaces the random audience prompts, but optional chat remains.
    chapter=4
    if(stage===1){
      if(kit[0]===0)for(let n=0;n<4;n++)spawn(city)
      else gate.hp=gate.max/2
    }else if(stage===2){
      if(kit[1]===0){city.max+=10;city.hp+=10}
      else for(let j=0;j<5;j++){
        spawn(city);let u=units.at(-1)
        const p=snap({x:mid.x-dir*(84+(j%2)*26),y:mid.y+(j-2)*18})
        u.tx=u.x=p.x;u.ty=u.y=p.y
      }
    }
    say(ui.guide[stage])
  }
  function nextCard(stage){
    menu.close();init();list(stage)
  }
  function readEnding(which){
    const f=tale.finale
    card(2,ui.closing[which],f.choices[which],f.answers[which][me],f.epilogue[which])
    ending=which;lastTick=-Infinity
    action('campaignActions',ui.repeat,()=>nextCard(0),'gold')
    $('campaignFoot').textContent=writable?ui.stay:''
    cardReady(2)
  }
  function decide(){
    const f=tale.finale,m=book()
    card(2,ui.won[2],tale.acts[2].won[me],f.question,ui.end)
    f.choices.forEach((choice,i)=>action('campaignActions',choice,()=>{
      if(!m.ends.includes(i))m.ends.push(i)
      m.done=3;m.pending=null;save();readEnding(i)
    },'carry'))
    cardReady(2)
  }
  function finish(win){
    const {stage}=run,act=tale.acts[stage],m=book()
    mode='end';postGame=true;selected=[];aim=false;targets=[];hud()
    if(!win){
      card(stage,teams[me].hp?ui.over:ui.fell,act.setting,act.lost[me],ui.guide[stage])
      action('campaignActions',ui.restart,()=>begin(stage),'gold')
      action('campaignFoot',ui.campaign,()=>nextCard(stage))
    }else{
      m.pending=stage
      if(stage<2)m.done=Math.max(m.done,stage+1)
      save();reward(stage);return
    }
    cardReady(stage)
  }
  function reward(stage){
    const act=tale.acts[stage],m=book()
    if(stage<2){
      card(stage,ui.won[stage],ui.unlocked+'  /  '+tale.acts[stage+1].title,act.won[me],ui.path)
      ui.orders[stage].forEach((order,i)=>action('campaignActions',order,()=>{
        m.kit[stage]=i;m.pending=null;save();nextCard(stage+1)
      },'carry',ui.effects[stage][i]))
    }else{decide();return}
    cardReady(stage)
  }
  function target(){
    if(run.stage===0)return run.searching||run.spots[run.focus]
    if(run.stage===1)return run.gate.hp?run.gate:run.cart
    return mid
  }
  function locate(){
    if(!run||mode!=='play'||panel.open||story.open)return
    const p=target()
    focusField(p)
    if(run.stage===0&&!run.searching)run.focus=(run.focus+1)%run.spots.length
    say(ui.guide[run.stage])
  }
  $('mission').onclick=locate
  function assign(e){
    if(run?.stage!==1||mode!=='play'||panel.open||story.open)return
    const p=run.cart
    let squad=selected.length?selected.slice():mine().filter(u=>!u.hold&&u.mail!==p)
      .sort((a,b)=>dist(a,p)-dist(b,p)).slice(0,8)
    if(!squad.length){say(ui.noFree);return}
    if(consumeSplit()||e?.shiftKey)squad=squad.slice(0,Math.ceil(squad.length/2))
    order(squad,run.gate.hp?run.gate:p)
    for(const u of squad)u.mail=p
    run.followAt=0;selected=[]
    focusField(p)
    say(ui.tied+' · '+squad.length);hud()
  }
  $('escort').onclick=assign
  function headcount(p,r){
    let allied=0,other=0
    for(let u of units){
      if(u.hp<=0||dist(u,p)>r)continue
      if(u.team===me)allied++
      else other++
    }
    return {allied,other}
  }
  function guideCart(dt){
    const {cart,gate,to,dir}=run
    cart.walk=false
    if(gate.hp>0)return
    const {allied,other}=headcount(cart,96)
    run.near=allied;run.opposition=other
    if(allied>=3&&allied>=other){
      const p=pathTo(cart,to),ratio=Math.min(1,dt*34*sky().speed/(dist(cart,p)||1))
      const x=cart.x+(p.x-cart.x)*ratio,y=cart.y+(p.y-cart.y)*ratio
      if(!blocked(x,y)){cart.x=x;cart.y=y;cart.walk=true}
      else cart.align=time+.8
      run.progress=dist(cart,to)<10?1:Math.max(0,1-dist(cart,to)/run.initialLength)
    }
    if(time<run.followAt)return
    run.followAt=time+.45
    // Quantized targets reuse navigation fields. Hold, Recall and new orders
    // remove the mail assignment just like they cancel regular movement.
    let n=0
    for(let u of mine())if(u.mail===cart){
      let j=n++%9
      const p=snap({x:cart.x+dir*(36-j%3*25),y:cart.y+(Math.floor(j/3)-1)*20})
      u.tx=p.x;u.ty=p.y;u.dest=u.target=null
    }
  }
  function stepMission(dt){
    if(!teams[me].hp){finish(false);return}
    if(run.stage===0){
      const valid=p=>{
        if(p.owner!==me)return false
        let group=headcount(p,73)
        return group.allied>=3&&group.other===0
      }
      let p=run.spots.find(valid)
      if(run.searching&&valid(run.searching))p=run.searching
      if(run.searching!==p)run.progress=0
      run.searching=p
      if(p)run.progress+=dt
    }else if(run.stage===1)guideCart(dt)
    else{
      const center=headcount(mid,55)
      if(center.allied>=3&&!center.other)run.progress+=dt
    }
    if(run.progress>=run.total-1e-6)finish(true)
    else if(time>=run.limit)finish(false)
  }
  function hud(){
    button.hidden=mode!=='pick'
    $('grid').hidden=mode==='pick'
    stack.hidden=!run||mode!=='play'
    if(stack.hidden)return
    const {stage,gate,progress,total,limit}=run
    $('escort').hidden=stage!==1
    let note=ui.soldiers+' · '+Math.floor(progress)+'/'+total+'s'
    if(stage===0&&!run.spots.some(p=>p.owner===me))note=ui.secure
    if(stage===1){
      note=gate.hp>0?ui.clear+' '+Math.ceil(gate.hp):run.cart.walk?ui.moving:run.near>=3?ui.blocked:run.near?ui.need:ui.gotIt
      const number=mine().filter(u=>u.mail===run.cart).length
      $('escort').textContent=ui.assign+(number?' · '+number:' +')
    }
    $('missionTitle').textContent=ui.names[stage]+' · '+Math.max(0,Math.ceil(limit-time))+'s'
    $('missionText').textContent=note
    $('missionMeter').style.width=(100*Math.min(1,progress/total))+'%'
    $('mission').title=ui.task[stage]
    $('mission').classList.toggle('urgent',limit-time<=20)
  }
  const pauseBattle=$('pause').onclick
  $('pause').onclick=()=>{
    pauseBattle()
    if(!run||mode!=='play')return
    const info=document.createElement('p')
    info.className='mission-help'
    info.textContent=ui.task[run.stage]+' '+(run.stage===1?ui.actHelp:ui.guide[run.stage])
    $('detail').prepend(info)
  }
  function radar(){
    if(!run)return
    mc.save()
    for(const p of run.stage===0?run.spots:[target()]){
      mc.translate(p.x,p.y);mc.rotate(PI/4)
      mc.fillStyle='#201b26';mc.fillRect(-44,-44,88,88)
      mc.fillStyle='#ffe096';mc.fillRect(-32,-32,64,64)
      mc.rotate(-PI/4);mc.translate(-p.x,-p.y)
    }
    mc.restore()
  }
  function draw(){
    if(!run||mode!=='play')return
    const {stage,spots,gate,cart,to,progress,total}=run
    c.save()
    if(stage===1){
      c.setLineDash([8,6]);stroke([cart.x,cart.y,to.x,to.y],'#ffe3a4',2.5);c.setLineDash([])
      c.save();c.translate(to.x,to.y)
      drawMailFlag();c.restore()
      drawMailCart(cart.x,cart.y,run.dir<0,cart.walk,me)
    }
    for(const p of stage===0?spots:[target()]){
      const radius=[p.owner===me?73:64,gate.hp?52:96,55][stage]
      c.save();c.translate(p.x,p.y);c.lineWidth=2.3/Math.max(.35,cam.k)
      c.strokeStyle='#ffcf6a';c.setLineDash([7,5])
      c.beginPath();c.arc(0,0,radius,0,PI*2);c.stroke()
      c.setLineDash([])
      if(progress>0&&(stage||run.searching===p)){
        c.lineWidth=5/Math.max(.5,cam.k);c.strokeStyle='#8bf3db'
        c.beginPath();c.arc(0,0,radius,-PI/2,2*PI*progress/total-PI/2);c.stroke()
      }
      const k=Math.min(2.4,1/Math.max(.1,cam.k))
      c.translate(0,-radius+Math.sin(time*4)*4-9);c.scale(k,k)
      poly([-11,-7,11,-7,11,7,-11,7],'#ffedbe','#633c2f',2)
      stroke([-11,-7,0,1,11,-7],'#9b5c31',1.8)
      oval(0,2,3.2,3.2,'#b72f2a')
      c.restore()
    }
    c.restore()
  }
  function drawMailFlag(){
    oval(0,5,23,6,'#0e18258f')
    stroke([0,7,0,-52],'#402722',5);stroke([0,7,0,-52],'#f6d28b',2)
    poly([1,-50,33,-47,26,-38,33,-28,1,-31],'#813647','#ffd066',2)
    gem(14,-40,6,7,'#fff3bb','#dfa843')
  }
  const help=$('help').onclick
  $('help').onclick=()=>{
    help()
    const info=document.createElement('p')
    info.innerHTML='<strong>'+ui.campaign+' · '+tale.name+'</strong>　'+tale.hook+' '+ui.tutorial
    $('detail').prepend(info)
  }
  return {animate,active:()=>!!run,stage:()=>run?.stage,reset:()=>{run=null},setup,hud,draw,radar,step:stepMission,
    isOpen:()=>menu.open}
})()
