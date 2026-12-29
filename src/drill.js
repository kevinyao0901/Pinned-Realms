// Field orders are per match. Keep membership on live troops so a recruit
// never inherits a dead soldier's job, even when Reset restores the army.
const drillUI=/* TEXT */
const drillPanel=$('drillPanel'),drillKinds=['mass','line','wedge','pincer']
const drillButtons=['drillMass','drillLine','drillWedge','drillPincer']
const drillSlots=[0,1,2],squadKinds=[]
let drillKind='mass',holdOnArrival=false,drillTouchReset=null,drillFrame=-100
let orderMarkers=[],orderUntil=0,orderDefensive=false
const squadName=i=>drillUI.squad.replace('{n}',String(i+1))
function drillReset(){
  drillKind='mass';holdOnArrival=false;orderMarkers=[];orderUntil=0
  for(let s of drillSlots)squadKinds[s]='mass'
  if(drillPanel.open)drillPanel.close()
}
function squadMembers(slot){
  return units.filter(u=>u.team===me&&u.hp>0&&u.squad===slot)
}
function drillCounts(){
  const army=mine(),held=army.filter(u=>u.hold).length
  return [drillUI.count+' '+selected.length,drillUI.idle+' '+(army.length-held),drillUI.guard+' '+held].join(' · ')
}
function drillHud(){
  const button=$('formation'),bar=$('squadBar')
  if(mode!=='play'){bar.hidden=true;return}
  const kind=drillKinds.indexOf(drillKind)
  const title=drillUI.label+' · '+drillUI.names[kind]+' · '+drillCounts()+(holdOnArrival?' · '+drillUI.hold:'')
  button.title=title;button.setAttribute?.('aria-label',title)
  const mobile=!!drillTouchReset
  const count=selected.length||mine().filter(u=>!u.hold).length
  button.textContent=(mobile&&kind?drillUI.names[kind]:drillUI.label)+(mobile||!kind?'':' · '+drillUI.names[kind])+' · '+count+(holdOnArrival?' ◆':'')
  let any=false
  for(const slot of drillSlots){
    const handle=$('squad'+slot),group=squadMembers(slot),size=group.length
    if(size)any=true
    handle.disabled=!size
    handle.setAttribute?.('aria-pressed',String(!!size&&selected.length===size&&selected.every(u=>u.squad===slot)))
    handle.title=squadName(slot)+' · '+(size?size+' · '+drillUI.names[drillKinds.indexOf(squadKinds[slot])]:drillUI.empty)
    handle.setAttribute?.('aria-label',handle.title)
    handle.textContent=(slot+1)+'·'+(size||'–')
  }
  bar.hidden=!any
}
function renderDrill(message){
  marchBook.sync()
  const ui=drillUI,idx=drillKinds.indexOf(drillKind)
  $('drillCounts').textContent=drillCounts()
  $('drillNote').textContent=ui.notes[idx]
  $('drillHold').textContent=holdOnArrival?ui.active:ui.hold
  $('drillHold').setAttribute?.('aria-pressed',String(holdOnArrival))
  $('drillHold').title=ui.holdHint
  $('drillQuote').textContent=message||teams[me].name+' · '+ui.quotes[me][idx]
  $('drillHow').textContent=ui.help+(drillTouchReset?'':' '+ui.keys)
  drillButtons.forEach((id,i)=>$(id).setAttribute?.('aria-pressed',String(idx===i)))
  for(let s of drillSlots){
    const n=squadMembers(s).length,save=$('squadSave'+s),pick=$('squadPick'+s)
    $('squadName'+s).textContent=squadName(s)+' · '+(n||'–')
    $('squadPlan'+s).textContent=n?ui.names[drillKinds.indexOf(squadKinds[s])] : ''
    save.disabled=!n&&!selected.length
    save.textContent=!n?ui.assign:selected.length?ui.replace:ui.remove
    pick.disabled=!n;pick.textContent=n?ui.select:ui.empty
    pick.title=ui.select+' · '+squadName(s)
    pick.setAttribute?.('aria-label',pick.title+' · '+$('squadPlan'+s).textContent)
  }
}
function animateDrill(ms){
  if(ms-drillFrame<42&&ms>=drillFrame)return
  drillFrame=ms
  drillKinds.forEach((kind,i)=>{
    let g=$('drillArt'+i).getContext?.('2d')
    if(!g)return
    g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,112,62)
    drawDrill(g,kind,teams[me].light,ms/1000)
  })
}
function clearFieldInput(keepHalf=false){
  keys.clear();aim=false;targets=[];drag=panning=null
  if(drillTouchReset)drillTouchReset(keepHalf)
  else if(pan)$('pan').click()
}
function openDrill(){
  if(mode!=='play'||drillPanel.open||panel.open||story.open||feed.open||skinPanel.open||campaign.isOpen()||viewer.open||collection.open)return
  clearFieldInput(true);hud()
  drillPanel.style.setProperty('--army',teams[me].light)
  renderDrill();drillFrame=-100;animateDrill(0)
  drillPanel.showModal();drillPanel.scrollTop=0
}
function closeDrill(){
  if(drillPanel.open)drillPanel.close()
  hud()
}
function saveSquad(slot,allowClear=false){
  if(mode!=='play'||!drillSlots.includes(slot))return
  const group=selected.filter(u=>u.hp>0&&u.team===me&&units.includes(u))
  if(!group.length&&!allowClear){say(drillUI.choose);return}
  for(const u of squadMembers(slot))delete u.squad
  for(const u of group)u.squad=slot
  squadKinds[slot]=drillKind
  const text=(group.length?drillUI.saved:drillUI.cleared)+' · '+squadName(slot)
  if(drillPanel.open)renderDrill(text)
  else say(text)
  hud()
}
function squadCenter(group){
  const sum=group.reduce((a,u)=>({x:a.x+u.x,y:a.y+u.y}),{x:0,y:0})
  return {x:sum.x/group.length,y:sum.y/group.length}
}
function standardBearer(group){
  const center=squadCenter(group)
  return group.reduce((a,u)=>dist(a,center)<=dist(u,center)?a:u)
}
function pickSquad(slot){
  if(mode!=='play'||!drillSlots.includes(slot))return
  const group=squadMembers(slot)
  if(!group.length){say(squadName(slot)+' · '+drillUI.empty);return}
  const again=group.length===selected.length&&selected.every(u=>u.squad===slot)
  clearFieldInput()
  selected=group;drillKind=squadKinds[slot]
  closeDrill()
  if(again)focusField(standardBearer(group))
  say(squadName(slot)+' · '+drillUI.names[drillKinds.indexOf(drillKind)]+' · '+group.length)
}
function drillShortcut(e){
  if(mode!=='play'||panel.open||e.ctrlKey||e.metaKey||e.altKey)return false
  const key=/^(?:Digit|Numpad)([123])$/.exec(e.code)
  if(!key&&e.code!=='KeyF')return false
  e.preventDefault?.()
  if(!e.repeat){
    if(!key)openDrill()
    else if(e.shiftKey)saveSquad(+key[1]-1)
    else pickSquad(+key[1]-1)
  }
  return true
}
function drawSquads(){
  if(mode!=='play')return
  if(time<orderUntil){
    const fade=Math.min(1,(orderUntil-time)*2),color=teams[me].light
    c.save();c.globalAlpha=fade
    for(const p of orderMarkers){
      oval(p.x,p.y,7,5,'#101c31ab')
      oval(p.x,p.y,4,3,orderDefensive?'#ffda8e':color)
    }
    c.restore()
  }
  if($('squadBar').hidden)return
  const placed=[],scale=Math.max(.8,Math.min(3,.8/cam.k))
  for(let s of drillSlots){
    const group=squadMembers(s)
    if(!group.length)continue
    const u=standardBearer(group)
    let x=u.x-7*scale,y=u.y-19
    if(y<30*scale)y+=40+30*scale
    for(let point of placed)if(Math.abs(x-point.x)<20*scale&&Math.abs(y-point.y)<24*scale)x=point.x+21*scale
    placed.push({x,y});drawPennant(c,x,y,s,teams[me].light,time,scale)
  }
}
$('formation').onclick=openDrill
$('drillClose').onclick=closeDrill
drillPanel.oncancel=e=>{e.preventDefault();closeDrill()}
$('drillTitle').textContent=drillUI.title
$('drillClose').textContent=drillUI.back
drillButtons.forEach((id,i)=>{
  $('drillName'+i).textContent=drillUI.names[i]
  $(id).onclick=()=>{drillKind=drillKinds[i];renderDrill()}
})
$('drillHold').onclick=()=>{holdOnArrival=!holdOnArrival;renderDrill(drillUI.holdHint)}
for(let s of drillSlots){
  $('squadSave'+s).onclick=()=>saveSquad(s,true)
  $('squadPick'+s).onclick=$('squad'+s).onclick=()=>pickSquad(s)
}
const helpBeforeDrill=$('help').onclick
$('help').onclick=()=>{
  helpBeforeDrill()
  const p=document.createElement('p')
  p.innerHTML='<strong>'+drillUI.title+'</strong>　'+drillUI.help+' '+drillUI.guide+(drillTouchReset?'':' '+drillUI.keys)
  $('detail').prepend(p)
}
