  function draw(seen){
    if(!free())return
    for(const w of projects.values()){
      if(!active(w)||!seen(w))continue
      const progress=w.age/cost,faction=teams[w.team]
      if(grid&&finished(w)){
        c.save();c.lineWidth=1.4/cam.k
        circle(w.x,w.y,radius[kinds.indexOf(w.kind)],faction.light+'b3',true);c.restore()
      }
      c.save();c.translate(w.x,w.y)
      paintFieldwork(c,w.kind,w.team,time,progress,w.hp/health)
      if(progress<1||w.hp<health){
        const n=progress<1?progress:w.hp/health
        r(-24,19,48,6,ink);r(-23,20,46*n,4,w.danger?'#ff6749':progress<1?'#ffe99f':faction.light)
      }
      c.restore()
    }
  }
  function radar(seen){
    if(!free())return
    mc.save()
    for(const w of projects.values())if(active(w)&&seen(w)){
      mc.strokeStyle=teams[w.team].light;mc.lineWidth=8
      mc.strokeRect(w.x-17,w.y-17,34,34)
    }
    mc.restore()
  }
  function mark(){
    markers.length=0
    if(!free()||selected.length||aim||pan)return
    const factor=Math.max(1,Math.min(2.15,1/cam.k))
    for(const p of camps){
      if(p.owner!==me)continue
      const w=projects.get(p)
      if(!w&&(count(me)>=2||gap(p)||!teams[me].hp||!site(p)))continue
      const x=w?w.x:p.x,y=(w?w.y:p.y)-60-factor*10
      const flag={x,y:Math.max(22*factor,y),r:Math.max(18*factor,15/cam.k),post:p}
      markers.push(flag)
      c.save();c.translate(x,flag.y);c.scale(factor,factor)
      c.fillStyle=w?.danger?'#8b2425':w?'#17464b':'#4e301d'
      c.beginPath();c.arc(0,0,13,0,PI*2);c.fill()
      c.strokeStyle=w?teams[me].light:'#ffe4a4';c.lineWidth=1.4;c.stroke()
      c.rotate(.68);r(-1.5,-3,3,12,'#eab469');r(-7,-7,14,6,'#fff1bf')
      r(-7,-2,14,2,'#ba8750');r(4,-7,2,5,'#d3a45b');c.restore()
    }
  }
  function tap(p){
    if(!free()||selected.length||aim)return false
    const flag=markers.find(q=>q.post.owner===me&&camps.includes(q.post)&&dist(q,p)<=q.r)
    if(!flag)return false
    open(flag.post)
    return true
  }
  function animate(ms){
    if(!menu.open||document.hidden||ms>0&&(reduced?.matches||ms-last<64))return
    last=ms
    for(const [i,kind] of kinds.entries()){
      const g=$('workArt'+i).getContext?.('2d')
      if(!g)continue
      g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,136,98)
      g.translate(68,71);g.scale(1.12,1.12)
      paintFieldwork(g,kind,me,ms/1000,1,1)
    }
  }
  function close(){
    if(menu.open)menu.close()
    hud()
  }
  function render(){
    const posts=owned(),w=projects.get(current),reasonText=reason(current,me)
    const tabs=$('worksPosts');tabs.replaceChildren()
    tabs.hidden=!posts.length
    $('worksCount').textContent=ui.score+' · '+count(me)+'/2'
    for(const p of posts){
      const b=document.createElement('button')
      b.textContent=siteName(p);b.setAttribute?.('aria-pressed',String(current===p))
      if(projects.has(p))b.textContent+=' ◆'
      b.onclick=()=>{confirm=false;current=p;choice=kinds.indexOf(projects.get(p)?.kind);if(choice<0)choice=0;render()}
      tabs.append(b)
    }
    for(let i=0;i<3;i++){
      const b=$('work'+i)
      b.setAttribute?.('aria-pressed',String(choice===i))
      b.disabled=!!w&&w.kind!==kinds[i]
    }
    const title=$('workState')
    const status=w?(finished(w)?ui.complete:ui.building+' '+Math.ceil(w.age)+'/'+cost+'s')+' · '+ui.hurt+' '+Math.ceil(w.hp)+'/'+health:reasonText||ui.cost
    title.textContent=status
    $('workEffect').textContent=ui.effects[choice]
    $('workAdvice').textContent=w?.record?teams[me].name+' · '+w.record.story.built:ui.hold
    $('worksFind').textContent=current?ui.inspect:ui.inspectCamp
    build.hidden=!current
    build.disabled=!w&&!!reasonText
    build.textContent=w?confirm?ui.confirm:ui.clear:ui.build+' · '+ui.kinds[choice]
    build.classList.toggle('demolish',!!w)
  }
  function open(preferred){
    if(!free()||menu.open)return
    if(panel.open)panel.close()
    if(drillPanel.open)closeDrill()
    keys.clear();drag=panning=null
    const group=owned()
    current=group.includes(preferred)?preferred:group.find(p=>!reason(p,me))||group[0]||null
    confirm=false
    choice=Math.max(0,kinds.indexOf(projects.get(current)?.kind))
    $('worksRules').open=false
    menu.style.setProperty('--builder',teams[me].light)
    render();menu.showModal();menu.scrollTop=0
    animate(0)
  }
  build.onclick=()=>{
    if(!free()||!menu.open||!current||current.owner!==me)return
    const w=projects.get(current)
    if(w){
      if(!confirm){confirm=true;render();return}
      clear(w,'retired');confirm=false;render();return
    }
    if(!start(current,kinds[choice],me)){render();return}
    close();focusField(projects.get(current))
  }
  $('worksFind').onclick=()=>{
    const p=current||camps.slice().sort((a,b)=>dist(teams[me],a)-dist(teams[me],b))[0]
    close()
    if(p)focusField(projects.get(p)||p)
  }
  $('worksTitle').textContent=ui.name
  $('worksSummary').textContent=ui.details
  $('worksRisk').textContent=ui.risk+' '+ui.help
  $('worksClose').textContent=ui.go
  for(let i=0;i<3;i++){
    $('workName'+i).textContent=ui.kinds[i]
    $('workNote'+i).textContent=ui.brief[i]
    $('work'+i).onclick=()=>{choice=i;confirm=false;render()}
  }
  gate.textContent=ui.name
  gate.onclick=()=>open()
  $('worksClose').onclick=close
  menu.oncancel=e=>{e.preventDefault();close()}
  const pause=$('pause').onclick,help=$('help').onclick
  $('pause').onclick=()=>{
    pause()
    if(!free()||!panel.open)return
    const b=document.createElement('button')
    b.className='open-works';b.textContent=ui.name+' · '+count(me)+'/2'
    b.onclick=()=>open()
    $('detail').prepend(b)
  }
  $('help').onclick=()=>{
    help()
    const p=document.createElement('p')
    p.textContent=ui.name+' · '+ui.hint+' '+ui.hold+' '+ui.risk
    $('detail').prepend(p)
  }
