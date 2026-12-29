// One optional court commission per free battle. No stats or orders are
// affected by cosmetics, and no officer ever receives a rival's progress.
const honors=(()=>{
  const ui=/* TEXT */,tales=/* STORY */,storageKey='ModelWars.Banners.v1'
  const entry=document.createElement('button'),detail=$('detail')
  entry.id='openHonors';entry.setAttribute?.('aria-haspopup','dialog')
  $('courtProfile')?.append?.(entry)
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')
  let portable=true,firstFrame=true
  const get=()=>{
    try{return JSON.parse(localStorage.getItem(storageKey))}
    catch{portable=false;return null}
  }
  const book=makeHonorBook(get())
  let flags=[],stamp=-1,introduced=false,finished=false
  function save(){
    try{
      const prior=makeHonorBook(get())
      book.data.earned|=prior.data.earned
      localStorage.setItem(storageKey,JSON.stringify(book.data));portable=true
    }catch{portable=false}
  }
  function label(){
    entry.title=ui.chapter+' · '+book.total()+'/8'
    entry.textContent=ui.entry+' '+book.total()+'/8'
  }
  function node(tag,cls,text){
    const el=document.createElement(tag);el.className=cls
    if(text)el.textContent=text
    return el
  }
  function reset(){
    book.reset();flags=[];introduced=false;finished=false
    entry.hidden=true
  }
  function begin(){
    book.reset();book.begin(me);introduced=false;finished=false
  }
  function notice(text){
    if(!plot)return
    broadcasts.unshift([$('clock').textContent,ui.secret,[me,text]])
    unread++
  }
  function reward(){
    const q=book.read(),copy=tales[q.n]
    notice(copy.ok);save();label()
    chronicle.event('honor',me,copy.name)
    if(q.fresh)say(ui.fast+' · '+copy.name)
  }
  function observe(id,i){
    if(mode==='play'&&book.observe(id,i))reward()
  }
  function sample(){
    const task=book.read()
    if(!task)return
    if(!introduced){
      introduced=true;notice(tales[task.n].offer)
    }
    if(book.sample(posts.size,throneSeconds))reward()
  }
  function progress(q){return Math.floor(q.done+.000001)+'/'+q.need}
  function sync(){
    if(mode!=='pick'){entry.hidden=true;return}
    if(!entry.isConnected)$('courtProfile')?.append?.(entry)
    if(entry.hidden){entry.hidden=false;label()}
  }
  function draw(ms){
    const n=book.data.wear[me],t=teams[me]
    if(n<0||!t.hp||mode==='play'&&!book.read())return
    const x=t.x+(t.x<mid.x?-65:65)
    drawCourtBanner(c,n,x,t.y+2,cam.k<.62?28:42,reduced?.matches?0:ms*.001)
  }
  function picture(n,large){
    const flag=surface(220,332)
    flag.setAttribute?.('aria-hidden','true')
    const g=flag.getContext('2d')
    drawCourtBanner(g,n,110,320,206,0)
    if(large)flags.push({flag,n,g})
    return flag
  }
  function animate(ms){
    if(!flags.length||!panel.open||!detail.contains?.(flags[0].flag))return
    if(!firstFrame&&(ms-stamp<95||reduced?.matches))return
    firstFrame=false;stamp=ms
    for(const {flag,n,g} of flags){
      g.clearRect(0,0,flag.width,flag.height)
      drawCourtBanner(g,n,110,320,206,reduced?.matches?0:ms*.001)
    }
  }
  function speech(txt){
    const row=node('div','honor-speech')
    row.append(avatar(me),node('span','',txt))
    return row
  }
  function archive(){
    const q=book.read()
    if(!q||finished)return
    finished=true
    const el=node('details','honor-after'),title=node('summary','',
      (q.fresh?ui.fast:q.complete?ui.done:ui.missed)+' · '+tales[q.n].name+' · '+progress(q))
    const row=node('div','honor-proof')
    row.append(picture(q.n,false),node('b','',ui.actions[q.n]))
    el.append(title,row)
    if(plot)el.append(speech(q.complete?tales[q.n].ok:tales[q.n].miss))
    if(!portable)el.append(node('div','honor-foot',ui.volatile))
    el.open=q.fresh
    detail.append(el)
  }
  function open(){
    const picking=mode==='pick'
    if(go.disabled||!picking&&!book.read())return
    if(panel.open)panel.close()
    clearFieldInput(true)
    show(ui.chapter+' · '+book.total()+'/8','')
    if(picking)$('back').textContent=ui.close
    const host=node('div','honor-hall')
    detail.append(host)
    const task=book.read(),hero=me
    const heading=node('div','honor-kicker',teams[hero].name+'  /  '+ui.kicker)
    const grid=node('div','honor-cards'),foot=node('div','honor-foot')
    const copy=node('div','honor-story')
    host.append(heading,grid,copy,foot);flags=[];firstFrame=true
    const cards=[]
    function update(){
      const active=task?.n??book.data.next[hero]
      for(const {n,title,card,wear,accept} of cards){
        const selected=active===n,earned=book.has(n),equipped=book.data.wear[hero]===n
        card.classList.toggle('in-service',selected)
        title.textContent=tales[n].name
        accept.setAttribute('aria-pressed',String(selected))
        accept.textContent=selected?(task?progress(task)+' · '+(task.complete?ui.done:ui.ongoing):ui.picked):ui.choose
        accept.hidden=!picking&&!selected
        accept.disabled=!picking
        wear.textContent=earned?(equipped?ui.release:ui.wear):ui.none
        wear.disabled=!earned
        wear.setAttribute('aria-pressed',String(equipped))
      }
      const commentary=picking?ui.desc:ui.actions[active]
      copy.replaceChildren(node('div','honor-hint',commentary))
      if(picking||plot)copy.append(speech(task?.complete?tales[active].ok:tales[active].offer))
      foot.textContent=portable?(picking?ui.hint:''):ui.volatile
      label()
    }
    for(const n of [hero*2,hero*2+1]){
      const card=node('div','honor-card'),title=node('b','')
      const wear=node('button','honor-wear'),accept=node('button','honor-accept')
      accept.onclick=()=>{if(book.choose(hero,n)){save();update()}}
      wear.onclick=()=>{
        if(book.wear(hero,book.data.wear[hero]===n?-1:n)){
          save();update();lastPick=''
        }
      }
      const goal=node('span','',ui.actions[n])
      card.append(picture(n,true),title,goal,accept,wear);grid.append(card)
      cards.push({n,title,card,accept,wear})
    }
    update();panel.scrollTop=0
  }
  const pause=$('pause').onclick
  $('pause').onclick=()=>{
    pause()
    const q=book.read()
    if(!q||mode!=='play'||!panel.open)return
    const b=node('button','honor-pause',ui.pause+' · '+tales[q.n].name+' · '+progress(q))
    b.onclick=open;detail.prepend(b)
  }
  entry.onclick=open;entry.hidden=true
  return {reset,begin,observe,sample,archive,draw,animate,sync}
})()
