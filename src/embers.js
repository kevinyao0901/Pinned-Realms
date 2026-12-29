// An isolated three-wave escort with its own clock and letter collection.
const lastBackup=(()=>{
  const ui=/* TEXT */,stories=/* STORY */
  const box=$('backupHall'),field=$('bkTerrain')
  if(!box?.showModal||!field?.getContext)return {open(){},isOpen:()=>false}
  const art=makeEmbersField(field),lanes=Array.from($('bkLane').children)
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')
  const entries=['won','lost','secret'],shelf=new Map()
  const pages=['bkLobby','bkRun','bkHold','bkAfter']
  const keysFor=['QWE','ASD','ZXC']
  let game=null,hero=0,page=0,previous=-1,last=-100,pace=1
  let reframe=true,lastLetter=''
  // Cold starts through a deep link can draw before a mobile webview
  // exposes its first surface. Repaint static layers when it becomes visible.
  const requestArt=()=>{reframe=true}
  document.addEventListener?.('visibilitychange',requestArt)
  window.addEventListener?.('pageshow',requestArt)
  window.addEventListener?.('resize',requestArt)
  function sayAt(id,value){
    const el=$(id)
    if(el.textContent!==value)el.textContent=value
  }
  function button(label,call){
    const el=document.createElement('button')
    el.textContent=label;el.onclick=call
    return el
  }
  function speech(id,txt,sub){
    const block=$(id),face=avatar(hero),body=document.createElement('div'),name=document.createElement('b')
    face.setAttribute('aria-hidden','true')
    name.textContent=teams[hero].name+(sub?'  /  '+sub:'')
    name.style.color=teams[hero].light
    body.append(name,document.createTextNode(txt));block.className='bk-talk';block.replaceChildren(face,body)
  }
  function storageKey(){return 'ModelWars.LastBackup.v1.'+hero}
  function collection(){
    if(shelf.has(hero))return shelf.get(hero)
    let raw
    try{raw=JSON.parse(localStorage.getItem(storageKey()))}catch{}
    const saved={}
    for(const name of entries){
      const row=raw?.[name]
      if(Array.isArray(row)&&row.length===4&&row.every((v,i)=>Number.isInteger(v)&&v>=0&&v<=[3,29,29,3][i]))saved[name]=row
    }
    shelf.set(hero,saved);return saved
  }
  function record(){
    const s=game.s,entry=[s.delivered,s.kills,s.breaches,s.wave+1]
    const saved=collection(),old=saved[s.outcome]
    if(!old||old[0]<s.delivered||old[0]===s.delivered&&old[1]<=s.kills){
      saved[s.outcome]=entry
      try{localStorage.setItem(storageKey(),JSON.stringify(saved))}catch{}
    }
    review(s.outcome,entry,false)
  }
  function view(i,title){
    page=i;previous=-1;last=-100;requestArt()
    box.classList.toggle('bk-live',i===1)
    pages.forEach((id,j)=>$(id).hidden=i!==j)
    sayAt('bkKicker',ui.tag+'  ·  '+teams[hero].name)
    sayAt('backupTitle',title)
    const playing=i===1&&game?.s.phase==='active'
    $('bkSpeed').hidden=i!==1||game.s.phase==='camp'
    $('bkExit').hidden=playing;$('bkPause').hidden=!playing
    box.scrollTop=0
  }
  function paintIntro(){
    const g=$('bkPoster').getContext('2d'),t=teams[hero]
    // Crop the lantern wall and the estuary out of the actual battle map.
    const scenery=art.background(hero)
    g.setTransform(1.5,0,0,1.5,0,0);g.drawImage(scenery,0,0,1350,431.25,0,0,720,230)
    const wash=g.createLinearGradient(0,0,0,230)
    wash.addColorStop(0,'#10133200');wash.addColorStop(.69,'#0b233688');wash.addColorStop(1,'#050c24cc')
    g.fillStyle=wash;g.fillRect(0,0,720,230)
    drawEmbersModel(g,'tower',633,193,94,0,t.light,.67)
    drawEmbersModel(g,'portal',508,151,79,0,t.light)
    drawEmbersModel(g,'core',78,193,119,0,t.light)
    g.drawImage(t.icon,180,54,145,145)
    drawEmbersModel(g,'ark',365,188,125,0,t.light)
    drawEmbersModel(g,'echo',462,210,72,0,t.light)
  }
  function lobby(){
    game=null;view(0,ui.title)
    const tabs=$('bkTabs'),book=collection()
    tabs.replaceChildren(...teams.map(t=>{
      const b=button(t.name,()=>{
        hero=t.i;modelWars.rememberMap(mapSeed,hero);lobby()
        tabs.children[hero].focus?.({preventScroll:true})
      })
      b.style.setProperty('--hue',t.light)
      b.setAttribute('aria-pressed',String(t.i===hero));return b
    }))
    paintIntro();speech('bkOpening',stories[hero].opening,stories[hero].title)
    sayAt('bkRule',ui.support[hero]+' '+ui.rule)
    $('bkShelf').open=false
    sayAt('bkPages',ui.ledger+' · '+Object.keys(book).length+'/3')
    $('bkLetters').replaceChildren(...entries.filter(k=>book[k]).map(k=>button(ui.endings[k],()=>review(k,book[k],true))))
  }
  function open(){
    if(mode!=='pick'||box.open||go.disabled)return
    hero=me;pace=1;keys.clear();drillTouchReset?.()
    modelWars.setRoute('backup');box.showModal();lobby()
  }
  function leave(){
    if((page===1||page===2)&&game?.s.elapsed>0&&!confirm(ui.confirm))return
    game=null;art.release();box.close();keys.clear()
    modelWars.setRoute('');modelWars.rememberMap(mapSeed,me);hud()
  }
  function review(name,entry,archived){
    view(3,ui.endings[name])
    lastLetter=name
    const tale=stories[hero]
    paintLetter()
    speech('bkLast',tale[name],tale.title)
    sayAt('bkStats',[ui.counter+' '+entry[0]+'/3',ui.kills+' '+entry[1],ui.broken+' '+entry[2]].join(' · '))
    $('bkLog').open=false
    const lines=[tale.opening,...tale.notes.slice(0,entry[3])]
    $('bkReview').replaceChildren(...lines.map(txt=>{const el=document.createElement('p');el.textContent=txt;return el}))
    $('bkRetry').hidden=archived
    $('bkHome').focus?.({preventScroll:true})
  }
  function position(i,j){
    if(page!==1||!game.move(i,j))return
    last=-100;refresh()
  }
  function addPosts(){
    const el=$('bkPosts')
    el.replaceChildren()
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){
      const p=game.post(i,j),b=button('',()=>position(i,j))
      const name=ui.lane[i]+' · '+ui.station[j]+'  ['+keysFor[i][j]+']'
      b.setAttribute('aria-label',name);b.title=name
      b.style.left=p.x/9+'%';b.style.top=p.y/6+'%'
      el.append(b)
    }
  }
  function refresh(){
    const s=game.s,ready=s.phase==='ready',active=s.phase==='active',camp=s.phase==='camp'
    const cart=s.cart?.status
    sayAt('bkWave',ui.wave+' '+(s.wave+1)+'/3')
    sayAt('bkCore',ui.core+' '+s.core+'/6')
    sayAt('bkCart',ui.cart+' '+(cart==='lost'?'0':cart==='safe'?'✓':(s.cart?.hp??3)+'/3'))
    sayAt('bkDelivered',ui.saved+' '+s.delivered+'/3')
    $('bkCore').classList.toggle('bk-red',s.core<=2)
    $('bkCart').classList.toggle('bk-red',!!cart&&cart!=='safe'&&s.cart.hp<=1)
    sayAt('bkSpeed',pace+'×')
    $('bkPosts').hidden=camp
    $('bkSignals').hidden=camp;$('bkCamp').hidden=!camp
    if(camp){sayAt('bkInfo',ui.campNote);return}
    const places=$('bkPosts').children
    for(const guard of s.guards){
      for(let k=0;k<3;k++){
        const b=places[guard.i*3+k],pressed=String(k===guard.site)
        if(b.getAttribute('aria-pressed')!==pressed)b.setAttribute('aria-pressed',pressed)
        if(b.disabled!==(guard.wait>0))b.disabled=guard.wait>0
      }
    }
    let info=ui.support[hero]
    if(hero===1&&s.reset)info=ui.reset
    if(hero===2&&s.bindAt>s.elapsed)info+='  ·  '+Math.ceil(s.bindAt-s.elapsed)+'s'
    if(s.bonus>=0&&s.bonus!==2)info+='  ·  '+ui.bonus[s.bonus]
    sayAt('bkInfo',info)
    sayAt('bkCommand',ready?ui.pick:s.pulse?ui.pulse:ui.empty)
    $('bkLaunch').hidden=!ready
    const skill=hero===1&&s.reset?ui.reset:hero===2&&s.bindAt>s.elapsed?ui.bind+' '+Math.ceil(s.bindAt-s.elapsed)+'s':''
    sayAt('bkCount',ui.kills+' '+s.kills+' · '+ui.broken+' '+s.breaches+(skill?' · '+skill:''))
    $('bkCount').hidden=ready
    sayAt('bkStatus',cart==='lost'?ui.fail:cart==='safe'?ui.arrival:ui.status)
    lanes.forEach((el,i)=>{
      const count=ready?game.incoming(i):s.echoes.filter(e=>e.lane===i&&e.hp>0).length
      const head=ready?ui.lane[i]:(i+1)+' · '+ui.lane[i]
      const tail=ready?count+' '+ui.incoming:ui.fire+' ×'+count
      const line=head+tail
      if(el.textContent!==line){
        const above=document.createElement('b'),below=document.createElement('span')
        above.textContent=head;below.textContent=tail;el.replaceChildren(above,below)
      }
      const gold=ready&&s.lane===i,disabled=active&&(!s.pulse||!count)
      if(el.disabled!==disabled)el.disabled=disabled
      if(ready)el.setAttribute('aria-pressed',String(gold))
      else if(el.hasAttribute('aria-pressed'))el.removeAttribute('aria-pressed')
      el.classList.toggle('bk-pulse',active&&!disabled)
    })
  }
  function signal(i){
    if(page!==1)return
    if(game.s.phase==='ready')game.setLane(i)
    else if(game.s.phase==='active')game.fire(i)
    last=-100;refresh()
  }
  function prepare(){
    const s=game.s
    view(1,ui.title);speech('bkNote',stories[hero].notes[s.wave],ui.wave+' '+(s.wave+1))
    refresh();art.paint(game,s.elapsed,true)
    $('bkLaunch').focus?.({preventScroll:true})
  }
  function join(){
    game=makeConvoy(hero);addPosts();prepare()
  }
  function launch(){
    if(page!==1||!game.start())return
    view(1,ui.title);refresh();$('bkPause').focus?.({preventScroll:true})
  }
  function camp(){
    const s=game.s
    view(1,ui.camp)
    speech('bkNote',s.cart.status==='lost'?ui.fail:ui.arrival,ui.wave+' '+(s.wave+1))
    const panel=$('bkCamp')
    panel.replaceChildren(...ui.bonus.map((name,i)=>{
      const b=button('',()=>{if(game.refit(i))prepare()})
      const heading=document.createElement('b'),effect=document.createElement('span')
      heading.textContent=name;effect.textContent=ui.effect[i];b.append(heading,effect)
      b.disabled=i===2&&s.core===6
      return b
    }))
    refresh();panel.children[0].focus?.({preventScroll:true})
  }
  function pause(){
    if(!box.open||page!==1||game.s.phase!=='active')return
    view(2,ui.paused);$('bkResume').focus?.({preventScroll:true})
  }
  function resume(){
    if(!box.open||page!==2)return
    view(1,ui.title);refresh();$('bkPause').focus?.({preventScroll:true})
  }
  function shortcut(e){
    if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||e.isComposing)return
    if(e.code==='Space'&&!e.target?.closest?.('button,summary')){
      e.preventDefault?.();if(page===2)resume();else pause()
    }
    if(page!==1)return
    if(/^Key[A-Z]$/.test(e.code))for(let i=0;i<3;i++){
      const j=keysFor[i].indexOf(e.code.slice(3))
      if(j>=0){e.preventDefault?.();position(i,j);return}
    }
    const n=/^(?:Digit|Numpad)([123])$/.exec(e.code)
    if(n){e.preventDefault?.();signal(+n[1]-1)}
  }
  function paintLetter(){
    const g=$('bkPicture').getContext('2d')
    g.save();g.setTransform(1.5,0,0,1.5,0,0);drawBackupFinale(g,hero,lastLetter);g.restore()
  }
  function refreshArt(){
    reframe=false;last=-100
    if(page===0)paintIntro()
    else if(page===3)paintLetter()
    else if(page===1&&game)art.paint(game,game.s.elapsed,true)
    const block=page===0?'bkOpening':page===1?'bkNote':page===3?'bkLast':''
    const face=block&&$(block).querySelector('canvas')
    if(face)avatar(hero,face)
  }
  function animate(ms){
    if(document.hidden)return
    if(reframe)refreshArt()
    if(page!==1||!game||game.s.phase==='camp')return
    const dt=previous<0?0:Math.max(0,ms-previous)*.001*pace
    const s=game.s
    previous=ms
    if(s.phase==='active'){
      game.tick(dt)
      if(s.phase==='end')return record()
      if(s.phase==='camp'){art.paint(game,s.elapsed,true);camp();return}
    }
    const live=s.phase==='active'
    if(ms-last<(live?32:95)||(!live&&reduced?.matches&&last>=0))return
    last=ms
    if(live)refresh()
    art.paint(game,live?s.elapsed:ms*.001,!!reduced?.matches)
  }
  box.oncancel=e=>{
    e.preventDefault()
    if(page===1&&game.s.phase==='active')pause()
    else if(page===2)resume()
    else leave()
  }
  $('bkTabs').setAttribute('aria-label',ui.tab)
  $('bkPosts').setAttribute('aria-label',ui.effects)
  field.setAttribute('aria-label',ui.field)
  $('bkSpeed').title=ui.speedUp
  $('bkSpeed').onclick=()=>{pace=pace===1?2:1;refresh()}
  lanes.forEach((el,i)=>el.onclick=()=>signal(i))
  for(const [key,label,fn] of [['Exit','exit',leave],['Join','join',join],['Home','home',lobby],
    ['Pause','pause',pause],['Retry','again',join],['Launch','next',launch],['Resume','resume',resume]]){
    $('bk'+key).onclick=fn;sayAt('bk'+key,ui[label])
  }
  sayAt('bkGoal',ui.goal);sayAt('bkMission',ui.goal);sayAt('bkOrders',ui.orders)
  sayAt('bkSecret',ui.tease);sayAt('bkManual',ui.orders+' '+ui.rule)
  sayAt('bkHotkeys','Q W E  /  A S D  /  Z X C  ·  '+ui.effects+' · '+ui.guests)
  sayAt('bkRead',ui.history)
  return {open,shortcut,pause,animate,isOpen:()=>!!box.open}
})()
