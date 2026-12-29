// A map code is public geography, not a battle replay. Never read or embed
// the user's current URL, save history, uploaded sprites or storage keys.
function readMapNumber(value){
  const digits=String(value??'').trim()
  return /^[0-9]{1,10}$/.test(digits)&&+digits>0&&+digits<=2147483645?+digits:0
}
function shareMapLink(seed,hero,lang){
  const url=new URL('https://kevinyao0901.github.io/Pinned-Realms/')
  url.searchParams.set('seed',String(readMapNumber(seed)))
  url.searchParams.set('hero',teams[hero].name.toLowerCase())
  url.searchParams.set('lang',lang==='zh'?'zh':'en')
  // A shared chart uses the actual round rules. It carries no season progress.
  const rule=typeof election!=='undefined'?election.rule():typeof modelWars!=='undefined'?modelWars.rule:'standard'
  if(['rush','conquest'].includes(rule))url.searchParams.set('rule',rule)
  return url.href
}
const charts=(()=>{
  const ui=/* TEXT */,box=$('atlas'),key='ModelWars.atlas.v1'
  const trigger=$('atlasOpen'),canvas=$('atlasMap'),number=$('mapNumber')
  let last=-100,iconTeam=-1
  const language=typeof modelWars==='undefined'?'en':modelWars.language
  const valid=(map,list)=>Number.isInteger(map)&&readMapNumber(map)&&!list.includes(map)
  function read(){
    const list=[]
    try{
      const data=JSON.parse(localStorage.getItem(key))
      if(Array.isArray(data))for(const n of data)if(list.length<6&&valid(n,list))list.push(n)
    }catch{}
    return list
  }
  function status(s){$('atlasStatus').textContent=s}
  function write(list){
    try{localStorage.setItem(key,JSON.stringify(list));return true}
    catch{status(ui.noStorage);return false}
  }
  function saved(){
    const list=read(),holder=$('savedMaps')
    holder.replaceChildren()
    $('savedMapTitle').textContent=list.length?ui.saved:ui.empty
    $('keepMap').textContent=list.includes(mapSeed)?'★ '+ui.remove:'☆ '+ui.save
    $('keepMap').setAttribute?.('aria-pressed',String(list.includes(mapSeed)))
    for(const n of list){
      const b=document.createElement('button')
      b.textContent='#'+n;b.title=ui.load+' '+n;b.disabled=mode!=='pick'||n===mapSeed
      b.onclick=()=>load(n)
      holder.append(b)
    }
  }
  function keep(){
    const list=read(),exists=list.includes(mapSeed)
    if(!exists&&list.length>=6){status(ui.full);return}
    if(!write(exists?list.filter(n=>n!==mapSeed):[mapSeed,...list]))return
    saved();status(exists?ui.removed:ui.ready)
  }
  function animate(ms){
    if(ms>=last&&ms-last<55)return
    const g=canvas.getContext?.('2d')
    if(!g)return
    last=ms
    g.setTransform(2,0,0,2,0,0)
    g.clearRect(0,0,560,198)
    paintChart(g,{land,W,H,teams,camps,mid,bridges,river,me,mapSeed},ms/1000)
  }
  function display(){
    $('atlasTitle').textContent=ui.title+' · #'+mapSeed
    $('atlasName').textContent='★ '+teams[me].name+' · '+names[me]
    $('atlasLink').value=shareMapLink(mapSeed,me,language)
    $('atlasInput').hidden=mode!=='pick'
    number.value=String(mapSeed)
    $('atlasAbout').textContent=ui.caption+(mode==='pick'?'':' '+ui.locked)
    status('');saved();last=-100;animate(0)
  }
  function open(){
    if(go.disabled||box.open||!mapSeed)return
    keys.clear();drag=panning=null
    display();box.showModal();box.scrollTop=0
  }
  function close(){
    if(box.open)box.close()
    hud()
  }
  function load(value){
    if(!box.open||mode!=='pick')return false
    const n=readMapNumber(value)
    if(!n){status(ui.invalid);number.select?.();return false}
    if(n!==mapSeed)init(n)
    else if(typeof modelWars!=='undefined')modelWars.setRoute('',true)
    display();status(n===mapSeed?ui.loaded:ui.replaced)
    return true
  }
  async function copy(){
    const link=$('atlasLink'),value=link.value
    try{
      await navigator.clipboard.writeText(value)
      if(box.open&&value===link.value)status(ui.copied)
    }catch{
      if(!box.open||value!==link.value)return
      link.focus?.();link.select?.();link.setSelectionRange?.(0,value.length)
      status(ui.manual)
    }
  }
  function hudButton(){
    trigger.hidden=mode!=='pick'
    if(trigger.hidden)return
    if(typeof modelWars!=='undefined')modelWars.rememberMap(mapSeed,me)
    trigger.title=ui.open+' · #'+mapSeed
    $('atlasLabel').textContent=ui.title
    if(iconTeam===me)return
    const g=$('atlasIcon').getContext?.('2d')
    if(!g)return
    iconTeam=me
    g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,44,44)
    drawMapSeal(g,22,22,teams[me].light,0)
  }
  function link(container,replay=false){
    const row=document.createElement('div'),btn=document.createElement('button')
    row.className='atlas-access'
    btn.textContent=ui.title+' · #'+mapSeed;btn.onclick=open
    row.append(btn)
    if(replay){
      const same=document.createElement('button')
      same.textContent=ui.again
      same.onclick=()=>{panel.close();init(mapSeed);go.click()}
      row.append(same)
    }
    container.append(row)
  }
  $('atlasClose').textContent=ui.close
  canvas.setAttribute?.('aria-label',ui.preview)
  $('copyMap').textContent=ui.copy
  $('atlasLink').setAttribute?.('aria-label',ui.link)
  $('atlasLink').onclick=()=>$('atlasLink').select?.()
  number.placeholder=ui.code
  number.setAttribute?.('aria-label',ui.code)
  $('loadMap').textContent=ui.load
  $('copyMap').onclick=copy;$('keepMap').onclick=keep
  $('loadMap').onclick=()=>load(number.value)
  number.onkeydown=e=>{if(e.code==='Enter'||e.code==='NumpadEnter'){e.preventDefault();load(number.value)}}
  trigger.onclick=open;$('atlasClose').onclick=close
  box.oncancel=e=>{e.preventDefault();close()}
  const pause=$('pause').onclick
  $('pause').onclick=()=>{
    pause()
    if(mode==='play'&&!campaign.active()&&panel.open)link($('detail'))
  }
  return {open,close,hud:hudButton,animate,load,read,link,isOpen:()=>!!box.open}
})()
