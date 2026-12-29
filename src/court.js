// Six doors into the same game. Keep the original action handlers as
// the source of truth for quick starts, practice exits and rematches.
const council=(()=>{
  const ui=/* TEXT */
  const stage=$('courtModes'),portrait=$('courtPortrait'),profile=$('courtProfile')
  if(!document.body?.dataset||!stage?.setAttribute||!portrait?.getContext||!profile?.querySelector)
    return {sync(){},animate(){}}
  const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)')
  const actions=[()=>go.click(),()=>$('campaign').click(),()=>daily.open(),()=>nightMarket.open(),()=>academy.open(),()=>lastBackup.open()]
  let icon=null,visible=false,stamp=-1,refresh=true
  stage.setAttribute('aria-label',ui.select)
  const buttons=ui.modes.map(([name,hint],i)=>{
    const b=document.createElement('button'),label=document.createElement('span')
    const tile=surface(320,184),title=document.createElement('b'),copy=document.createElement('small')
    title.textContent=name;copy.textContent=hint
    label.append(title,copy);tile.setAttribute('aria-hidden','true')
    b.append(tile,label);b.title=name+' · '+hint
    b.onclick=()=>{if(mode==='pick'&&!go.disabled)actions[i]()}
    const g=tile.getContext('2d')
    g.scale(2,2);stage.append(b)
    return {b,g}
  })
  $('courtRoll').textContent=ui.shuffle
  $('courtRoll').onclick=()=>$('reroll').click()
  // Some webviews discard the first bitmap when a hidden canvas enters the layout.
  // Redraw from the resident sprites on the first visible frame and tab restore.
  document.addEventListener?.('visibilitychange',()=>{refresh=true})
  function refreshArt(){
    if(!visible||!refresh||document.hidden||go.disabled)return
    refresh=false;stamp=-1
    avatar(me,portrait)
    for(const t of teams){
      const g=t.face.getContext('2d')
      g.clearRect(0,0,t.face.width,t.face.height)
      g.drawImage(t.icon,0,0,t.face.width,t.face.height)
    }
  }
  function animate(ms){
    refreshArt()
    if(!visible||stamp>=0&&(reduce?.matches||ms-stamp<116))return
    stamp=ms
    buttons.forEach(({g},i)=>{
      g.clearRect(0,0,160,92)
      if(i===5){
        drawEmbersModel(g,'tower',110,78,41,ms*.001,'#89e7f5',.66)
        drawEmbersModel(g,'ark',61,81,75,ms*.001,'#89e7f5')
      }else drawModeArt(g,i,ms*.001)
    })
  }
  function sync(){
    if(mode!=='pick'){
      if(!visible)return
      visible=false;delete document.body.dataset.court
      $('bar').removeAttribute('aria-label')
      for(const t of teams)t.el.removeAttribute('aria-pressed')
      return
    }
    if(!visible){
      visible=true;document.body.dataset.court='yes'
      $('bar').setAttribute('aria-label',ui.choose)
      icon=null;refresh=true
    }
    const t=teams[me]
    if(t.icon!==icon){
      icon=t.icon
      for(const hero of teams)hero.el.setAttribute('aria-pressed',String(hero.i===me))
      profile.style.setProperty('--ink',t.light)
      profile.style.setProperty('--deep',t.dark)
      avatar(me,portrait)
      $('courtOffice').textContent=names[me]+'  ·  '+portfolios[me]
      $('courtName').textContent=t.name
      $('courtTalent').title=desc[me]
      $('courtQuote').textContent=castProfiles[me]
      $('courtSkill').textContent=skills[me]
      $('courtDesc').textContent=desc[me]
      if(!reduce?.matches)portrait.animate?.([{opacity:.4,transform:'translateX(-6px)'},{opacity:1,transform:'none'}],{duration:240})
    }
    for(const {b} of buttons)if(b.disabled!==go.disabled)b.disabled=go.disabled
    if(stamp<0)animate(0)
  }
  return {sync,animate}
})()
