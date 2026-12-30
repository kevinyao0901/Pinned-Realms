const chronicle=(()=>{
  const ui=/* TEXT */,record=battleArchive(),dialog=$('report')
  const field=$('replayField'),chart=$('historyChart'),range=$('reportPosition')
  const button=$('playHistory'),log=$('reportLog'),legend=$('replayChips')
  const speeds=[1,2,4,8,16]
  let live=false,all=false,playing=false,at=0,cursor=0,stamp=0,speed=2,rows=[],cards=[],base=null,plotLine=null,last=-1
  const fmt=t=>[Math.floor(t/60),Math.floor(t%60)].map(n=>String(n).padStart(2,'0')).join(':')
  const valid=()=>mode==='play'&&!campaign.active()&&!daily.active()&&!academy.active()
  function element(type,cls,text){
    const e=document.createElement(type);e.className=cls
    if(text)e.textContent=text
    return e
  }
  function begin(){
    record.reset();live=valid()
    if(!live)return
    capture(true);record.note(0,'start');honors.begin()
  }
  function capture(force=false){
    if(!live)return
    record.capture(time,teams,units,camps,passes,climate,owner,force)
  }
  function event(id,i=me,more='',gap=0){
    if(live){record.note(time,id,i,more,gap);honors.observe(id,i)}
  }
  function finish(){
    if(!live)return
    capture(true);record.note(time,'finish')
    live=false
  }
  function line({id,side,info}){
    const who=side>=0?teams[side].name+' · ':''
    return who+ui[id]+(id==='sky'?' · '+climates[info].label:info?' · '+info:'')
  }
  // Build each chart just once. During playback only draw the cursor.
  function graph(data){
    plotLine=surface(1120,180)
    const g=plotLine.getContext('2d')
    g.fillStyle='#0c1a28';g.fillRect(0,0,1120,180)
    for(let i=0;i<=5;i++){
      g.strokeStyle='#3e576770';g.lineWidth=1.5;g.beginPath()
      g.moveTo(0,165-i*30);g.lineTo(1120,165-i*30);g.stroke()
    }
    const n=Math.max(1,data.frames.length-1)
    for(const t of teams)if(all||t.i===me){
      g.beginPath();g.lineJoin=g.lineCap='round'
      data.frames.forEach((f,i)=>{
        const y=165-f.totals[t.i]*3,x=6+i/n*1108
        if(i)g.lineTo(x,y)
        else g.moveTo(x,y)
      })
      g.strokeStyle='#020711cc';g.lineWidth=9;g.stroke()
      g.strokeStyle=t.light;g.lineWidth=5.5;g.stroke()
    }
    if(all){
      base=surface(field.width,field.height)
      const m=base.getContext('2d')
      m.drawImage(land,0,0,base.width,base.height)
      m.fillStyle='#0c1b36a1';m.fillRect(0,0,base.width,base.height)
    }
  }
  function paintMap(frame){
    if(!all)return
    const g=field.getContext('2d'),sx=field.width/W,sy=field.height/H
    g.drawImage(base,0,0)
    function dot(x,y,r,color,stroke='#07142c'){
      g.fillStyle=color;g.strokeStyle=stroke;g.lineWidth=3;g.beginPath()
      g.arc(x*sx,y*sy,r,0,Math.PI*2);g.fill();g.stroke()
    }
    function tint(i){return teams[i]?.light||'#c0c7c8'}
    for(const t of teams){
      if(!frame.hp[t.i]){dot(t.x,t.y,11,'#562f36','#dea890');continue}
      const x=t.x*sx,y=t.y*sy
      g.drawImage(citadels.image(t),x-42,y-62,84,78)
      g.fillStyle='#0e1627';g.fillRect(x-46,y+11,92,11)
      g.fillStyle=t.light;g.fillRect(x-44,y+13,88*frame.hp[t.i]/t.max,7)
    }
    passes.forEach((p,i)=>{if(frame.gates[i])dot(p.x,p.y,11,'#372e30','#f8ca74')})
    camps.forEach((p,i)=>dot(p.x,p.y,13,tint(frame.sites[i])))
    dot(mid.x,mid.y,20,tint(frame.crown),'#ffc356')
    g.fillStyle='#5f3723';g.textAlign='center';g.font='bold 30px Georgia';g.fillText('★',mid.x*sx,mid.y*sy+10)
    for(let j=0;j<frame.army.length;j+=3){
      const tag=frame.army[j+2],team=tag&3
      dot(frame.army[j],frame.army[j+1],tag&4?7:6,tint(team),tag&4?'#fff7ac':'#041121')
    }
    g.textAlign='right';g.fillStyle='#0d172dd9';g.fillRect(field.width-190,10,177,46)
    g.fillStyle='#ffebbb';g.font='600 26px system-ui'
    g.fillText(climates[frame.weather].icon+' '+fmt(frame.t),field.width-30,43)
  }
  function paint(){
    const data=record.read(),frame=data.frames[at]
    if(!frame)return
    paintMap(frame)
    const g=chart.getContext('2d')
    g.drawImage(plotLine,0,0)
    const x=6+at/Math.max(1,data.frames.length-1)*1108
    g.fillStyle='#ffe2a1';g.fillRect(x-2,0,4,180)
    for(const {i,b} of cards){
      const points=frame.sites.filter(v=>v===i).length
      b.textContent=ui.total+' '+frame.totals[i]+' · '+ui.health+' '+frame.hp[i]+' · '+ui.posts+' '+points
    }
    $('reportClock').textContent=fmt(frame.t)+' / '+fmt(data.duration)
    range.value=String(at);range.setAttribute('aria-valuetext',fmt(frame.t))
    let closest=-1
    rows.forEach(({ev},i)=>{if(ev.t<=frame.t+.001)closest=i})
    if(closest!==last){
      last=closest
      rows.forEach(({b},i)=>b.setAttribute('aria-current',String(i===closest)))
      const b=rows[closest]?.b
      if(b)log.scrollTop=Math.max(0,b.offsetTop-log.clientHeight*.34)
    }
  }
  function play(on){
    playing=on;stamp=0;cursor=record.read().frames[at]?.t||0
    button.textContent=on?ui.pause:ui.play
  }
  function seek(index){
    at=Math.min(record.read().frames.length-1,Math.max(0,Math.round(index)))
    play(false);paint()
  }
  function animate(ms){
    if(!dialog.open||!playing||document.hidden){stamp=0;return}
    if(stamp)cursor+=Math.min(200,ms-stamp)/1000*speeds[speed]
    stamp=ms
    const data=record.read(),was=at
    while(at+1<data.frames.length&&data.frames[at+1].t<=cursor)at++
    if(at!==was)paint()
    if(at>=data.frames.length-1)play(false)
  }
  function close(){
    play(false);dialog.close();base=plotLine=null;cards=[];rows=[];log.replaceChildren()
  }
  function open(){
    if(dialog.open||!panel.open)return
    all=mode==='end'
    if(!all&&!valid())return
    if(!all)capture(true)
    const data=record.read()
    if(!data.frames.length)return
    keys.clear();at=all?0:data.frames.length-1;last=-2
    field.hidden=!all;dialog.classList.toggle('live-report',!all)
    $('reportKind').textContent=all?ui.all:ui.own
    $('reportHelp').textContent=all?ui.change:ui.hidden
    $('reportName').textContent=all?ui.name:ui.menu
    range.max=String(data.frames.length-1)
    button.disabled=data.frames.length<2
    graph(data);log.replaceChildren();legend.replaceChildren()
    cards=teams.filter(t=>all||t.i===me).map(t=>{
      const el=element('div','history-chip')
      el.style.setProperty('--realm',t.light)
      const header=element('strong','',t.name+' · '+ui.top+' '+data.peaks[t.i]),b=element('span')
      el.append(header,b);legend.append(el);return {i:t.i,b}
    })
    rows=data.events.filter(e=>all||e.side===me||e.side<0).map(ev=>{
      const b=element('button','history-event'),time=element('time','',fmt(ev.t))
      if(ev.side>=0)b.style.setProperty('--realm',teams[ev.side].light)
      b.append(time,element('span','',line(ev)));b.onclick=()=>seek(record.index(ev.t))
      log.append(b);return {b,ev}
    })
    dialog.showModal();dialog.scrollTop=0;paint();play(false)
  }
  function link(){
    const b=element('button','show-history',mode==='end'?ui.replay:ui.menu)
    b.onclick=open
    if(mode==='end')$('detail').prepend(b)
    else $('detail').append(b)
  }
  field.setAttribute?.('aria-label',ui.map);chart.setAttribute?.('aria-label',ui.graph)
  range.setAttribute?.('aria-label',ui.seek);range.oninput=()=>seek(+range.value)
  $('reportKey').textContent=ui.key
  const pace=$('replaySpeed')
  pace.setAttribute?.('aria-label',ui.pace);pace.textContent=speeds[speed]+'×'
  pace.onclick=()=>{speed=(speed+1)%speeds.length;pace.textContent=speeds[speed]+'×'}
  button.onclick=()=>{
    if(playing)return play(false)
    if(at===record.read().frames.length-1)seek(0)
    play(true)
  }
  const pick=e=>{
    const b=chart.getBoundingClientRect()
    seek((e.clientX-b.left)/b.width*(record.read().frames.length-1))
  }
  chart.onpointerdown=e=>{chart.setPointerCapture(e.pointerId);pick(e)}
  chart.onpointermove=e=>{if(e.buttons&1)pick(e)}
  for(const [id,key,inc] of [['previousEvent','prev',-1],['nextEvent','next',1]]){
    const b=$(id)
    b.setAttribute?.('aria-label',ui[key])
    b.onclick=()=>{
      const events=inc>0?rows:rows.slice().reverse()
      const next=events.find(r=>(record.index(r.ev.t)-at)*inc>0)
      seek(next?record.index(next.ev.t):inc>0?record.read().frames.length-1:0)
    }
  }
  $('returnReport').textContent=ui.back;$('returnReport').onclick=close
  dialog.oncancel=e=>{e.preventDefault();close()}
  const pause=$('pause').onclick
  $('pause').onclick=()=>{pause();if(valid()&&panel.open&&live)link()}
  return {begin,capture,event,finish,animate,link,reset(){live=false;record.reset()},isOpen:()=>!!dialog.open}
})()
