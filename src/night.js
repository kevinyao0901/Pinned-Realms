// The night market is a separate, short performance. It doesn't advance
// the campaign, modify its saves or touch a free battle's soldiers.
const nightMarket=(()=>{
  const ui=/* TEXT */,stories=/* STORY */,art=makeFairArt()
  const box=$('fair'),field=$('fairField'),menu=$('fairEnter')
  const panels=['fairStart','fairRun','fairBreak','fairResult']
  const gates=[0,1,2].map(i=>$('fairGate'+i))
  const medals=['win','lose','secret'],memories=new Map()
  let phase=0,hero=0,game=null,drag=null,ending='',log=[],queue=[],lines=[]
  let previous=-1,last=-100,dispatchUntil=0,liveUntil=0
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')
  function words(id,s){
    if($(id).textContent!==s)$(id).textContent=s
  }
  const key=()=> 'ModelWars.NightMarket.v1.'+hero
  function book(){
    if(memories.has(hero))return memories.get(hero)
    let obj
    try{obj=JSON.parse(localStorage.getItem(key()))}catch{}
    const saves={}
    for(const e of medals){
      const entry=obj?.[e]
      if(!entry||!Number.isInteger(entry.act)||entry.act<0||entry.act>3||
         !Number.isInteger(entry.interruptions)||entry.interruptions<0||
         !Number.isInteger(entry.score)||entry.score<0)continue
      saves[e]={act:entry.act,score:entry.score,interruptions:entry.interruptions}
    }
    memories.set(hero,saves)
    return saves
  }
  function record(state){
    const saves=book(),e=state.outcome
    const entry={act:state.act,score:game.score(),interruptions:state.interruptions}
    if(!saves[e]||entry.act>saves[e].act||entry.act===saves[e].act&&entry.score>saves[e].score)saves[e]=entry
    try{localStorage.setItem(key(),JSON.stringify(saves))}catch{}
    return entry
  }
  function showPhase(i,heading){
    phase=i;drag=null;last=-100
    panels.forEach((name,k)=>$(name).hidden=i!==k)
    box.classList.toggle('fair-live',i===1)
    box.classList.toggle('fair-reading',i===3)
    words('fairKicker',ui.tag+'  /  '+teams[hero].name)
    words('fairTitle',heading)
    $('fairPause').hidden=i!==1
    $('fairClose').hidden=i===1
    box.scrollTop=0
  }
  function row(who,text){
    const el=document.createElement('div'),line=document.createElement('span')
    const name=document.createElement('b')
    if(Number.isInteger(who)){
      const avatarImage=avatar(who)
      el.append(avatarImage)
      name.textContent=teams[who].name;name.style.color=teams[who].light
    }else name.textContent=who
    const phrase=document.createElement('span');phrase.textContent=text
    line.append(name,phrase);el.append(line)
    el.className='fair-saying';return el
  }
  function speak(id,lines,names){
    const el=$(id)
    el.replaceChildren()
    lines.forEach((t,j)=>el.append(row(names[j],t)))
  }
  function tabs(){
    const el=$('fairTabs');el.replaceChildren()
    for(const t of teams){
      const button=document.createElement('button')
      button.textContent=t.name
      button.setAttribute('aria-pressed',String(t.i===hero))
      button.style.setProperty('--hue',t.light)
      button.onclick=()=>{hero=t.i;intro();$('fairTabs').children[hero].focus?.()}
      el.append(button)
    }
  }
  function intro(){
    const saves=book()
    game=null;ending='';showPhase(0,ui.title);tabs()
    words('fairGoal',ui.tip);words('fairHint',ui.order);words('fairRule',ui.rule)
    speak('fairSpeech',stories[hero].intro,[ui.girl,hero,ui.king])
    $('fairShelf').open=false
    words('fairSaved',ui.record+' · '+Object.keys(saves).length+'/3')
    const shelf=$('fairBooks')
    shelf.replaceChildren()
    for(const e of medals)if(saves[e]){
      const b=document.createElement('button')
      b.textContent=ui.ends[e]
      b.onclick=()=>review(e,saves[e],true)
      shelf.append(b)
    }
    const note=document.createElement('div');note.textContent=ui.tease;shelf.append(note)
    animate(0)
  }
  function open(){
    if(mode!=='pick'||go.disabled||box.open)return
    if(campaign.isOpen())$('campaignClose').click()
    hero=me;keys.clear();drag=null;drillTouchReset?.()
    if(typeof modelWars!=='undefined')modelWars.setRoute('market')
    box.showModal();intro()
  }
  function exit(){
    if(typeof modelWars!=='undefined')modelWars.setRoute('')
    box.close();keys.clear();drag=null;art.release();game=null
    hud()
  }
  function line(who,text){
    const tag=Number.isInteger(who)?teams[who].name:who
    $('fairWho').style.color=Number.isInteger(who)?teams[who].light:'#ffe394'
    words('fairWho',tag);words('fairText',text)
  }
  function cue({kind,i,line:n}){
    const tale=stories[hero]
    const item=kind==='story'?[ui.girl,tale.acts[n]]:kind==='ours'?[hero,ui.flashes[n]]:[i,tale.interrupt[n]]
    log.push(item)
    if(kind==='story')queue.unshift(item)
    else if(queue.length<2)queue.push(item)
  }
  function launch(){
    game=makeUshers(hero);log=[];queue=[];lines=[]
    dispatchUntil=liveUntil=0;previous=-1
    showPhase(1,ui.title)
    line(teams[hero].name,ui.appeal)
    play(0,0)
    gates[0].focus?.({preventScroll:true})
  }
  function refresh(s){
    const index=Math.min(s.act,2)
    words('fairAct',(index+1)+'/3 · '+ui.acts[index])
    words('fairTime',ui.time+' '+Math.ceil(75-s.elapsed)+'s')
    const bars=$('fairProgress').children
    for(let i=0;i<3;i++)if(bars[i])bars[i].style.setProperty('--fill',(i<s.act?100:i===index?100*s.progress:0)+'%')
    const danger=game.guards.some(u=>dist(u,game.origin)<game.radius)
    const status=danger?ui.own:s.blocked?ui.enemy:ui.clear
    $('fairState').classList.toggle('interrupted',s.blocked)
    words('fairState',status+' · '+ui.stopped+' '+game.score())
    for(const [j,b] of gates.entries()){
      const left=game.pressure(j)
      const sent=game.guards.some(u=>u.lane===j)
      const risk=left!==Infinity
      b.classList.toggle('alert',risk&&!sent)
      b.classList.toggle('sent',sent)
      const name=(j+1)+' · '+ui.gate[j]
      const detail=sent?'✓ '+ui.guarded:risk?'! '+Math.ceil(left)+'s':ui.waiting
      if(lines[j]!==detail){
        const title=document.createElement('span'),extra=document.createElement('b')
        title.textContent=name;extra.textContent=detail
        b.replaceChildren(title,extra);lines[j]=detail
      }
    }
    if(danger&&s.elapsed>dispatchUntil){
      line(hero,ui.retreat);dispatchUntil=s.elapsed+1
    }else if(s.elapsed>=liveUntil&&s.elapsed>=dispatchUntil&&queue.length){
      line(...queue.shift());liveUntil=s.elapsed+3.25
    }
  }
  function play(dt,t){
    const {state,cues}=game.tick(dt)
    for(const item of cues)cue(item)
    if(state.outcome){review(state.outcome,record(state),false);return}
    refresh(state)
    art.field(field.getContext('2d'),game,hero,t,drag)
  }
  function pause(){
    if(!box.open||phase!==1)return
    showPhase(2,ui.pauseNote)
    words('fairBreakTitle',ui.tip)
    words('fairBreakHelp',ui.order+' '+ui.rule+' '+ui.pauseHint)
    const journal=$('fairJournal')
    journal.replaceChildren()
    for(const item of log.slice(-4))journal.append(row(...item))
    $('fairResume').focus?.({preventScroll:true})
  }
  function resume(){
    if(!box.open||phase!==2)return
    previous=-1;showPhase(1,ui.title);play(0,game.read().elapsed)
    gates[0].focus?.({preventScroll:true})
  }
  function review(e,entry,archive){
    ending=e;showPhase(3,ui.ends[e])
    words('fairSummary',entry.act+'/3 · '+ui.stopped+' '+entry.score+' · '+ui.interruptions+' '+entry.interruptions)
    const tale=stories[hero]
    speak('fairLetters',tale[e],[ui.king,hero,ui.vendor])
    if(entry.act===3)$('fairLetters').prepend(row(ui.girl,tale.acts[2]))
    const recap=$('fairRecap'),journal=$('fairReview')
    recap.open=false;journal.replaceChildren()
    if(!entry.act)journal.textContent=ui.empty
    for(const text of tale.acts.slice(0,entry.act))journal.append(row(ui.girl,text))
    if(!archive)for(const [who,text] of log)if(who!==ui.girl)journal.append(row(who,text))
    $('fairRetry').hidden=archive
    animate(0)
  }
  function command(j,p){
    if(phase!==1||!box.open)return
    const s=game.read()
    if(!game.deploy(j,p)){line(hero,ui.busy);dispatchUntil=s.elapsed+1}
    refresh(s)
  }
  function position(e){
    const r=field.getBoundingClientRect()
    return {x:(e.clientX-r.left)*660/r.width,y:(e.clientY-r.top)*460/r.height}
  }
  field.onpointerdown=e=>{
    if(phase!==1||drag||e.button!==0)return
    const p=position(e)
    const guard=game.guards.find(u=>!u.rest&&dist(u,p)<=48)
    field.setPointerCapture(e.pointerId)
    drag={pointer:e.pointerId,p,id:guard?.id??-1}
  }
  field.onpointermove=e=>{
    if(!drag||drag.pointer!==e.pointerId||drag.id<0)return
    const p=position(e)
    if(dist(p,drag.p)>15)drag.end=p
  }
  field.onlostpointercapture=field.onpointercancel=e=>{if(drag?.pointer===e.pointerId)drag=null}
  field.onpointerup=e=>{
    if(!drag||drag.pointer!==e.pointerId||phase!==1)return
    const old=drag,p=position(e);drag=null
    if(old.id>=0){
      if(old.end||dist(old.p,p)>15){
        if(game.chosen()!==old.id&&!game.pick(old.id))return
        command(-1,p)
      }else if(game.pick(old.id)){
        line(hero,game.chosen()<0?ui.appeal:ui.note);dispatchUntil=game.read().elapsed+1.6
      }
      return
    }
    let nearest=-1,range=74
    for(const l of game.lanes){
      const d=Math.min(dist(p,l.goal),...game.strangers.filter(v=>v.j===l.j&&!v.leaving).map(v=>dist(p,v)))
      if(d<range){range=d;nearest=l.j}
    }
    if(nearest>=0)command(nearest)
  }
  function shortcut(e){
    if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return
    if(e.code==='Space'&&(phase===1||phase===2)){
      e.preventDefault?.();if(phase===1)pause();else resume()
    }
    const key=/^(?:Digit|Numpad)([123])$/.exec(e.code)
    if(key&&phase===1){e.preventDefault?.();command(+key[1]-1)}
  }
  function animate(ms){
    if(!box.open||document.hidden)return
    if(phase===1){
      const dt=previous<0?0:Math.max(0,Math.min(.12,(ms-previous)/1000))
      previous=ms
      // Accumulate on the simulation clock, capping mobile draws at 30 fps.
      if(ms-last<32&&dt>0){
        const {state,cues}=game.tick(dt)
        cues.forEach(cue)
        if(state.outcome)review(state.outcome,record(state),false)
      }else{last=ms;play(dt,game.read().elapsed)}
      return
    }
    if(phase===2||ms-last<80||reduced?.matches&&last>=0)return
    last=ms
    if(phase===0)art.poster($('fairPoster').getContext('2d'),hero,ms/1000)
    else{
      const g=$('fairPicture').getContext('2d')
      g.save();g.setTransform(2,0,0,2,0,0)
      drawNightFinale(g,ending,hero,ms/1000);g.restore()
    }
  }
  function link(visible){
    menu.hidden=!visible||mode!=='pick'
    menu.textContent=ui.entry
  }
  menu.onclick=open;menu.hidden=true
  gates.forEach((b,i)=>b.onclick=()=>command(i))
  $('fairPause').onclick=pause;$('fairResume').onclick=resume
  $('fairPlay').onclick=$('fairRetry').onclick=launch
  $('fairClose').onclick=exit;$('fairHome').onclick=intro
  words('fairPlay',ui.go);words('fairRetry',ui.retry);words('fairHome',ui.short)
  words('fairClose',ui.leave);words('fairPause',ui.pause);words('fairResume',ui.resume)
  words('fairRewind',ui.read)
  field.setAttribute?.('aria-label',ui.order)
  box.oncancel=e=>{
    e.preventDefault()
    if(phase===1)pause()
    else if(phase===2)resume()
    else exit()
  }
  return {open,link,animate,shortcut,pause,isOpen:()=>!!box.open}
})()
