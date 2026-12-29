// The seal belongs to this one free battle, even if a new map uses the same seed.
const decrees=(()=>{
  const ui=/* TEXT */,audiences=/* STORY */
  const entry=$('edictOpen'),detail=$('detail')
  const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)')
  const active=()=>mode==='play'&&!campaign.active()&&!daily.active()&&!academy.active()
  const unlocked=()=>active()&&(time>=45||posts.size>0)
  let signed=-1,selectedSeal=-1,canvas=null,tiles=[],last=-100,shown=false
  function node(tag,cls,copy){
    const el=document.createElement(tag)
    if(cls)el.className=cls
    if(copy)el.textContent=copy
    return el
  }
  function reset(){
    signed=selectedSeal=-1;canvas=null;tiles=[];shown=false
    entry.hidden=true
  }
  function range(id){return signed===1&&id===me?180:142}
  function repair(t){return signed===2&&t.i===me?1:2}
  function road(id){return signed===0&&id===me?91.8:78.2}
  function draw(){
    const t=teams[me]
    if(!canvas||!t.hp||mode!=='play'||cam.k<.62)return
    const x=t.x>W-165?-105:43
    c.drawImage(canvas,t.x+x,t.y-98,68,35)
  }
  function epilogue(){
    if(signed<0)return ''
    const story=audiences[me].choices[signed]
    return '<div class="ferry-log"><b>'+ui.debrief+' '+teams[me].name+' · '+ui.names[signed]+'</b>'+
      (plot?story.echo:ui.details[signed])+'</div>'
  }
  function paint(g,index,ms){
    g.clearRect(0,0,480,248);g.save();g.scale(2,2)
    drawEdictArt(g,index,ms/1000)
    g.restore()
  }
  function animate(ms){
    if(!panel.open||!tiles.length||!detail.contains?.(tiles[0].tile)||ms-last<72||reduce?.matches)return
    last=ms
    tiles.forEach(({g},i)=>paint(g,i,ms))
  }
  function sign(){
    const i=selectedSeal
    if(signed>=0||i<0||i>2||!unlocked()||i===2&&!teams[me].hp)return
    signed=i
    canvas=surface(480,248);paint(canvas.getContext('2d'),i,0)
    bond(me,4,ui.advice,'edict')
    tiles=[];panel.close()
    say(ui.signed+' · '+ui.names[i])
    hud()
  }
  function open(){
    if(signed>=0||!unlocked())return
    if(panel.open)panel.close()
    clearFieldInput();show(ui.title,'')
    $('back').textContent=ui.later
    const box=node('div','edict-board'),row=node('div','edict-proposals')
    const brief=node('div','edict-audience')
    brief.append(avatar(me),node('span','',plot?audiences[me].brief:ui.ready))
    const prompt=node('div','edict-hint'),note=node('div','edict-pledge')
    const seal=node('button','edict-confirm',ui.sign)
    seal.onclick=sign
    function choose(index){
      selectedSeal=index
      for(const {button} of tiles)button.setAttribute('aria-pressed',String(tiles[index]?.button===button))
      const blocked=index===2&&!teams[me].hp
      prompt.textContent=blocked?ui.broken:index<0?(plot?ui.ready:ui.selected):ui.details[index]
      note.textContent=plot&&index>=0&&!blocked?audiences[me].choices[index].pledge:''
      note.hidden=!note.textContent
      seal.disabled=index<0||blocked
      seal.textContent=ui.sign+(index>=0?' · '+ui.names[index]:'')
    }
    tiles=ui.names.map((name,i)=>{
      const button=node('button'),tile=surface(480,248),g=tile.getContext('2d')
      tile.setAttribute('aria-hidden','true')
      button.append(tile,node('b','',name),node('span','',ui.quick[i]))
      button.onclick=()=>choose(i)
      button.disabled=i===2&&!teams[me].hp
      button.title=button.disabled?ui.broken:ui.details[i]
      row.append(button);paint(g,i,0)
      return {tile,g,button}
    })
    box.append(brief,row,prompt,note,seal)
    detail.append(box);last=-100
    choose(selectedSeal)
    tiles[Math.max(0,selectedSeal)].button.focus?.({preventScroll:true})
  }
  function sync(){
    const offer=signed<0&&unlocked()
    if(offer&&!shown){
      shown=true
      entry.title=ui.key
      entry.textContent=ui.choose
    }
    entry.hidden=!offer||!!aim
  }
  const pause=$('pause').onclick
  $('pause').onclick=()=>{
    pause()
    if(!active()||!panel.open)return
    const button=node('button','edict-pause',signed>=0?ui.signed+' · '+ui.names[signed]:ui.title)
    const help=node('span','',signed>=0?ui.details[signed]:unlocked()?ui.ready:ui.unlock)
    button.append(help);button.disabled=signed>=0||!unlocked()
    button.onclick=open
    detail.prepend(button)
  }
  entry.onclick=open
  entry.hidden=true
  return {reset,range,repair,road,draw,epilogue,animate,sync,open}
})()
