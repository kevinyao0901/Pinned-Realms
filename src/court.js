// Five doors into the same game. Keep the original action handlers as
// the source of truth for quick starts, practice exits and rematches.
const council=(()=>{
  const ui=/* TEXT */
  const stage=$('courtModes'),portrait=$('courtPortrait'),profile=$('courtProfile')
  if(!document.body?.dataset||!stage?.setAttribute||!portrait?.getContext||!profile?.querySelector)
    return {sync(){},animate(){}}
  const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)')
  const actions=[()=>go.click(),()=>$('campaign').click(),()=>daily.open(),()=>nightMarket.open(),()=>academy.open()]
  let icon=null,visible=false,stamp=-1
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
  function animate(ms){
    if(!visible||stamp>=0&&(reduce?.matches||ms-stamp<116))return
    stamp=ms
    buttons.forEach(({g},i)=>{
      g.clearRect(0,0,160,92)
      drawModeArt(g,i,ms*.001)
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
      icon=null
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
    animate(stamp<0?0:stamp)
  }
  return {sync,animate}
})()
