// New capitals stream independently. The existing tinted capital is always
// available as a fallback. The old terrain, shadow and hit box are retained.
const citadels=(()=>{
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')
  const pictures=[],stats=new Map()
  let repaint=null
  const copy=/* TEXT */
  function reset(){stats.clear()}
  function update(){
    if(mode!=='play')return
    for(const t of teams){
      if(t.i!==me)continue
      let record=stats.get(t.i)
      if(!record||time<record.now){record={hp:t.hp,glow:-1,now:time};stats.set(t.i,record)}
      if(t.hp>record.hp&&t.i===me)record.glow=time+1
      else if(t.hp<record.hp)record.glow=-1
      if(t.i===me&&t.ready>time&&record.until!==t.ready){
        record.until=t.ready;record.period=t.ready-time
      }
      record.now=time;record.hp=t.hp
    }
  }
  function fetchArt(i){
    if(pictures[i]!==undefined)return pictures[i]
    const tpl=$('printSources')
    if(!tpl)return null
    const src=tpl.content?.querySelector?.('[data-city="'+i+'"]')?.getAttribute('data-src')
    if(!src||typeof Image==='undefined'){pictures[i]=null;return null}
    const img=new Image()
    pictures[i]=null
    img.decoding='async'
    img.onload=()=>{
      if(!(img.naturalWidth>0&&img.naturalHeight>0))return
      const tile=surface(456,456),g=tile.getContext('2d')
      g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
      const ratio=Math.min(tile.width/img.naturalWidth,tile.height/img.naturalHeight)
      const w=img.naturalWidth*ratio,h=img.naturalHeight*ratio
      g.drawImage(img,(tile.width-w)/2,tile.height-h,w,h)
      pictures[i]=tile
      if(i===me)repaint?.()
    }
    img.onerror=()=>{pictures[i]=null}
    img.src=src
    return null
  }
  function image(t){return fetchArt(t.i)||t.city}
  function render(t,visible,g){
    const art=fetchArt(t.i)
    g.drawImage(art||t.city,-71,-109,142,126)
    g.shadowBlur=g.shadowOffsetY=0
    // Only ambient decoration is shown for a capital still in the fog.
    const observed=visible&&mode==='play'
    const own=observed&&t.i===me
    const fraction=observed&&t.max?t.hp/t.max:1
    const active=own&&t.i!==0
    const left=active?Math.max(0,(t.ready||0)-time):0
    const recharge=active?stats.get(t.i)?.period||0:0
    const charge=left===0?1:recharge>0?Math.min(1,Math.max(0,1-left/recharge)):0
    drawStronghold(g,{faction:t.i,color:t.light,unique:!!art,active,charge,
      damaged:fraction<=.30?2:fraction<=.60?1:0,
      healing:own&&stats.get(t.i)?.glow>time,flash:observed?t.flash||0:0,
      clock:time||0,zoom:cam.k,moving:!reduced?.matches})
  }
  function describe(host){
    const card=document.createElement('details')
    card.className='hall-seat'
    const label=document.createElement('summary'),hero=teams[me]
    label.textContent=hero.name+' · '+copy.names[me];card.append(label)
    const imageWrap=document.createElement('div')
    const scene=surface(316,280),g=scene.getContext('2d')
    const speech=document.createElement('p')
    speech.textContent=copy.lines[me]
    const hint=document.createElement('small')
    hint.textContent=copy.rule
    function refresh(){
      if(!card.open)return
      const art=image(hero)
      if(!art)return
      g.clearRect(0,0,316,280)
      g.drawImage(art,0,0,316,280)
    }
    repaint=refresh
    card.ontoggle=refresh
    scene.setAttribute?.('aria-hidden','true')
    imageWrap.append(scene,speech)
    card.append(imageWrap,hint);host.append(card)
  }
  return {reset,update,image,render,describe}
})()
