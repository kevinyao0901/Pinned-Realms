// Optional end-of-vote prints. This dialog is stacked above the result or
// rule sheet, so leaving the album always returns to the previous screen.
const ballotPrints=(()=>{
  const ui=/* TEXT */,tales=/* STORY */
  const index=makePrintIndex({
    getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)
  })
  const mount=document.createElement('dialog')
  mount.id='voteAlbum';mount.setAttribute('aria-label',ui.label)
  let selected=-1,zoomed=false,toggle=null,trigger=null,onReturn=null
  function node(tag,cls,text){
    const el=document.createElement(tag)
    el.className=cls||''
    if(text)el.textContent=text
    return el
  }
  function button(text,action,cls){
    const btn=node('button',cls,text)
    btn.type='button';btn.onclick=action;return btn
  }
  function src(n){
    const base=$('printSources')
    return base?.content?.querySelector?.('[data-print="'+n+'"]')?.getAttribute('data-src')||''
  }
  function art(n,slot,big){
    const path=src(n)
    function fail(){
      slot.classList.add('unavailable')
      slot.replaceChildren(node('span','',ui.missing))
      if(path&&big){
        const retry=button(ui.retry,e=>{
          e.stopPropagation();slot.replaceChildren();slot.classList.remove('unavailable');art(n,slot,true)
        })
        slot.append(retry)
      }
    }
    if(!path){fail();return}
    const img=node('img','')
    img.alt=big?tales[n][2]:''
    img.decoding='async';img.draggable=false
    img.onerror=fail;img.src=path;slot.append(img)
  }
  const total=()=>index.seen().length+'/8'
  const who=n=>teams[n%4].name+' · '+(n<4?ui.won:ui.lost)
  function exit(){
    if(!mount.open)return
    mount.close();mount.replaceChildren();mount.remove()
    onReturn?.();onReturn=null
    trigger?.focus?.({preventScroll:true});trigger=null
    selected=-1;toggle=null;zoomed=false
  }
  function base(){
    mount.replaceChildren();mount.scrollTop=0
    toggle=null;zoomed=false
    const header=node('div','ink-header'),close=button(ui.close,exit,'ink-close')
    const title=node('b','',ui.label+' · '+total())
    header.append(title,close);mount.append(header)
    if(!index.portable())mount.append(node('p','ink-note',ui.volatile))
    return {header,close}
  }
  function library(){
    const old=selected
    selected=-1
    const {close}=base()
    const grid=node('div','ink-tiles')
    let focal=close
    for(let hero=0;hero<4;hero++){
      for(const n of [hero,hero+4]){
        const unlocked=index.has(n),card=button('',()=>view(n),'ink-tile')
        const frame=node('span','ink-cut')
        card.style.setProperty('--ink-color',teams[hero].light)
        if(unlocked)art(n,frame,false)
        else{
          card.disabled=true
          frame.append(node('span','ink-seal','✧'),node('span','',ui.unseen))
        }
        card.append(frame,node('span','ink-by',who(n)))
        if(unlocked)card.append(node('b','',tales[n][0]))
        if(old===n)focal=card
        grid.append(card)
      }
    }
    mount.append(grid,node('p','ink-note',ui.locked))
    focal.focus?.({preventScroll:false})
  }
  function step(dir){
    const n=index.step(selected,dir)
    if(n>=0&&n!==selected)view(n)
  }
  function back(){
    if(zoomed)toggle?.()
    else if(selected>=0)library()
    else exit()
  }
  function view(n){
    if(!index.has(n))return library()
    selected=n
    const {header}=base(),i=n%4
    const all=button(ui.return,library,'ink-return')
    header.prepend(all)
    const panel=node('div','ink-sheet')
    const image=node('div','ink-scene'),scroller=node('div','ink-crop')
    const info=node('div','ink-copy')
    panel.style.setProperty('--ink-color',teams[i].light)
    art(n,image,true)
    scroller.append(image);scroller.tabIndex=0
    scroller.setAttribute('aria-label',ui.image)
    info.setAttribute('aria-live','polite')
    info.append(node('div','ink-by',who(n)),node('h3','',tales[n][0]),node('p','',tales[n][1]))
    if(index.pair(i)){
      const aside=node('div','ink-pair')
      aside.append(avatar(i),node('span','',ui.pairs[i]))
      aside.setAttribute('aria-label',ui.both)
      info.append(aside)
    }
    const controls=node('div','ink-controls')
    const prev=button('‹ '+ui.prev,()=>step(-1)),next=button(ui.next+' ›',()=>step(1))
    prev.disabled=next.disabled=index.seen().length<2
    const scale=button(ui.expand,()=>toggle?.())
    controls.append(prev,scale,next)
    panel.append(scroller,controls,info)
    mount.append(panel)
    function zoom(x=.5,y=.5){
      zoomed=!zoomed
      scroller.classList.toggle('ink-zoom',zoomed)
      scale.textContent=zoomed?ui.reduce:ui.expand
      scale.setAttribute('aria-pressed',String(zoomed))
      scroller.scrollLeft=zoomed?scroller.scrollWidth*x-scroller.clientWidth/2:0
      scroller.scrollTop=zoomed?scroller.scrollHeight*y-scroller.clientHeight/2:0
    }
    toggle=zoom
    let drag=null,moved=false
    scroller.onpointerdown=e=>{
      moved=false
      if(!zoomed||e.pointerType==='touch'||e.button!==0||e.target!==image.firstChild)return
      drag={x:e.clientX,y:e.clientY,l:scroller.scrollLeft,t:scroller.scrollTop}
      scroller.setPointerCapture?.(e.pointerId)
    }
    scroller.onpointermove=e=>{
      if(!drag)return
      const x=e.clientX-drag.x,y=e.clientY-drag.y
      if(Math.hypot(x,y)>4)moved=true
      if(!moved)return
      scroller.scrollLeft=drag.l-x;scroller.scrollTop=drag.t-y
    }
    scroller.onpointerup=scroller.onlostpointercapture=scroller.onpointercancel=()=>{drag=null}
    scroller.onclick=e=>{
      if(moved||e.target.tagName!=='IMG')return
      const r=e.target.getBoundingClientRect()
      zoom((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)
    }
    scroller.title=ui.hint
    all.focus?.({preventScroll:true})
  }
  function show(where,initial,after){
    if(mount.open)return
    index.refresh();trigger=where;onReturn=after
    if(!mount.isConnected)document.body.append(mount)
    if(index.has(initial))view(initial);else library()
    mount.showModal()
  }
  mount.oncancel=e=>{e.preventDefault();back()}
  function shortcut(e){
    if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||selected<0||zoomed)return
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();step(e.key==='ArrowLeft'?-1:1)
    }
  }
  function link(host){
    index.refresh()
    const reset=()=>{btn.textContent=ui.label+' · '+total()}
    const btn=button('',()=>show(btn,-1,reset),'ink-link')
    btn.setAttribute('aria-haspopup','dialog');reset();host.append(btn)
  }
  function award(hero,winner,host,story){
    const a=index.award(hero,winner)
    if(!a)return
    const {n,fresh}=a
    const wrap=node('div','ink-result')
    const card=button('',()=>show(card,n),'ink-open')
    card.setAttribute('aria-haspopup','dialog')
    if(story){
      const frame=node('span','ink-cut')
      art(n,frame,false)
      card.append(frame)
    }
    card.append(node('span','',(fresh?ui.saved:ui.again)+' · '+tales[n][0]+'  ›'))
    wrap.append(card)
    if(!index.portable())wrap.append(node('span','ink-note',ui.volatile))
    host.append(wrap)
  }
  return {link,award,shortcut,isOpen:()=>mount.open}
})()
