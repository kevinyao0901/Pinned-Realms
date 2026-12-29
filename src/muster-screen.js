function musterApp(host,ui,voices,initial,opts={}){
  const names=['DeepSeek','GPT','Claude','Gemini']
  const tones=['#9edaff','#f4f7ff','#ff9887','#dab4ff']
  const node=(tag,cls='',copy='')=>{
    const el=document.createElement(tag);el.className=cls
    if(copy)el.textContent=copy
    return el
  }
  const button=(label,action,cls='')=>{
    const el=node('button',cls,label)
    el.type='button';el.onclick=action
    return el
  }
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')
  const phone=window.matchMedia?.('(pointer: coarse)')
  const board=node('section','yard')
  const top=node('header'),heading=node('h2','',ui.title)
  const options=node('div','yard-options')
  const adviser=node('div','yard-advisers')
  const ribbon=node('div','yard-order')
  const step=node('strong'),score=node('span')
  const field=node('canvas','yard-field')
  const report=node('div','yard-report'),tools=node('div','yard-tools')
  const foot=node('p','yard-foot')
  const buffer=node('canvas'),background=node('canvas')
  const g=field.getContext('2d')
  buffer.width=buffer.height=224
  const keep=opts.keep||{}
  let state=keep.state||paradeSession(),hero=keep.hero??initial,guide=!!keep.guide,loupe=keep.loupe??opts.lens??true
  let frame=0,stop=false,t=keep.t??0,last=0,w=0,h=0,pixel=1,keyboard=null,plan=null,changed=true
  const change=()=>{changed=true}
  const loupeButton=button('',()=>{loupe=!loupe;sync();change()})
  const help=button(ui.assist,()=>{if(orders&&!judged()){orders.assist();guide=true}else guide=!guide;sync();change()})
  const reset=button(ui.cancel,()=>{state.cancel();sync();change()})
  const advance=button(ui.next,()=>{
    if(orders){nextOrder();return}
    if(!state.advance())return
    guide=false;keyboard=null;t=0;sync();change();field.focus({preventScroll:true})
  },'yard-next')
  if(opts.language)options.append(button(ui.language,()=>opts.language({hero,state,orders,latest,guide,loupe,t,seats})))
  if(opts.exit)options.append(button(ui.leave,opts.exit))
  if(opts.home){
    const home=node('a','',ui.home);home.href=opts.home
    options.append(home)
  }
  adviser.setAttribute('aria-label',ui.who)
  const portraits=names.map((name,i)=>{
    const el=button('',()=>{
      if(orders||i===hero)return
      hero=i;t=0;keyboard=null;state=paradeSession();guide=false
      sync();resize(true)
    },'yard-hero')
    const icon=node('canvas');icon.width=icon.height=90
    icon.setAttribute('aria-hidden','true')
    drawMusterPawn(icon.getContext('2d'),45,47,37,i,1.25,false)
    el.append(icon,node('span','',name))
    el.style.setProperty('--tone',tones[i]);el.title=ui.menu
    adviser.append(el)
    return el
  })
  top.append(heading,options)
  ribbon.append(step,score)
  field.tabIndex=0;field.setAttribute('aria-label',ui.paint+' '+ui.keys)
  report.setAttribute('role','status')
  const how=node('p','yard-how',ui.taps)
  tools.append(help,reset,loupeButton,advance)
  board.append(top,adviser,how,ribbon,field,report,tools,foot)
  host.replaceChildren(board)
  // The optional short challenge shares the normal box, loupe and keyboard.
  const daily=ui.daily
  let orders=keep.orders||null,latest=keep.latest||null
  const seats=keep.seats||new Map()
  let stopGame=null
  function council(){
    if(stopGame)return
    const table=node('section','war-room')
    board.hidden=true;host.append(table)
    stopGame=councilApp(table,ui.council,hero,()=>{
      stopGame?.();stopGame=null;table.remove()
      board.hidden=false;resize(true);battle.focus({preventScroll:true})
      battle.scrollIntoView?.({block:'nearest'})
    },seats,opts.language?()=>opts.language({hero,state,orders,latest,guide,loupe,t,seats,inWar:true}):null)
    host.scrollTop=0;table.scrollIntoView?.({block:'start'})
  }
  const battle=button(ui.council.words.entry,council,'yard-wargame')
  const dayRow=node('div','yard-day')
  const startOrders=()=>{
    orders=eightOrders(musterDay(Date.now()),()=>localStorage)
    restartLeg()
  }
  const launch=button(daily.launch,startOrders,'yard-launch')
  const leaveOrders=button(daily.drills,()=>{orders=null;restartLeg()},'yard-exit')
  dayRow.append(launch,leaveOrders)
  const shortcuts=node('div','yard-tour')
  shortcuts.append(dayRow,battle)
  board.replaceChildren(top,adviser,shortcuts,how,ribbon,field,report,tools,foot)
  function restartLeg(){
    latest=null;guide=false;t=0;keyboard=null;state=paradeSession()
    if(souvenir){souvenir.remove();souvenir=null}
    sync();paint();field.focus({preventScroll:true});field.scrollIntoView?.({block:"nearest"})
  }
  function nextOrder(){
    if(orders.status().finished){startOrders();return}
    if(orders.next())restartLeg()
  }
  function judged(){return !!orders?.status().result}
  function daySync(){
    const s=state.pos(),{index,level,day,result,points,hits,finished,portable,best,longest,help:used}=orders.status()
    const target=names[level.team]
    portraits.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===level.team)))
    how.textContent=daily.how
    step.textContent=finished?daily.shift:(index+1)+'/8 · '+target+' ×'+level.total
    advance.hidden=!result
    advance.textContent=finished?daily.again:daily.next
    reset.hidden=!s.armed||!!result
    help.hidden=!!result||s.armed||used
    help.textContent=daily.help
    help.setAttribute('aria-pressed',String(used))
    loupeButton.hidden=!!result
    loupeButton.textContent=ui.lens+' · '+(loupe?ui.on:ui.off)
    loupeButton.setAttribute('aria-pressed',String(loupe))
    let message=daily.only+' '+daily.desc[level.team]+' · '+target
    if(used)message=daily.revealed
    if(s.armed)message=ui.anchor
    if(result){
      message='+'+result.score+' · '+(result.clean?ui.success:
        daily.lost+' '+result.missing+' · '+daily.extra+' '+result.wrong+' · '+daily.revise)
    }
    if(finished){
      message=(points===1000?daily.solved[hero]+' ':'')+daily.correct+' '+hits+'/8 · '+daily.streak+' '+longest+' · '+daily.points+' '+points+'/1000'
      if(!souvenir){
        souvenir=seasonSouvenir(ui.poster,hero,{daily,day,hits,points,longest},points===1000?daily.solved[hero]:daily.closers[hero],names)
        board.append(souvenir)
      }
    }
    report.textContent=message
    report.dataset.state=!result?'ready':result.clean?'yes':'retry'
    foot.textContent=day+' · '+daily.points+' '+points+' / 1000'+(portable?' · '+daily.best+' '+best:' · '+daily.note)
  }
  let souvenir=null
  function sync(){
    launch.hidden=!!orders;leaveOrders.hidden=!orders
    portraits.forEach(el=>el.disabled=!!orders)
    if(orders){daySync();return}
    how.textContent=ui.taps;help.textContent=ui.assist
    const s=state.pos(),passed=!!s.result?.perfect,done=passed&&s.stage===2
    portraits.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===hero)))
    step.textContent=(s.stage+1)+'/3 · '+(done?ui.end:ui.steps[s.stage])
    if(done&&!souvenir){
      souvenir=seasonSouvenir(ui.poster,hero,{attempts:s.attempts},voices[hero].done,names)
      board.append(souvenir)
    }else if(!done&&souvenir){souvenir.remove();souvenir=null}
    advance.hidden=!passed
    advance.textContent=done?ui.again:ui.next
    reset.hidden=!s.armed||passed
    help.hidden=passed||s.armed
    help.textContent=guide?ui.hide:ui.assist
    help.setAttribute('aria-pressed',String(guide))
    loupeButton.hidden=passed
    loupeButton.textContent=ui.lens+' · '+(loupe?ui.on:ui.off)
    loupeButton.setAttribute('aria-pressed',String(loupe))
    let words=voices[hero].intro
    if(done)words=voices[hero].done
    else if(passed)words=ui.success
    else if(s.result)words=s.result.wrong?voices[hero].hint:ui.wrong
    else if(s.armed)words=ui.anchor
    else if(guide)words=ui.hint
    else if(s.stage>0)words=ui.tips[s.stage]
    report.textContent=names[hero]+'  ·  '+words
    report.dataset.state=passed?'yes':s.result?'retry':'ready'
    foot.textContent=done?ui.attemptSummary.replace('{n}',s.attempts):
      (phone?.matches?ui.tips[s.stage]:ui.keys)
  }
  function resize(force=false){
    const width=Math.round(field.clientWidth),height=Math.round(field.clientHeight)
    const scale=Math.min(2,window.devicePixelRatio||1)
    if(stopGame)return
    if(!force&&w===width&&h===height&&pixel===scale)return
    if(w||h)state.cancel()
    keyboard=null;sync()
    w=width;h=height;pixel=scale
    field.width=background.width=Math.round(w*pixel)
    field.height=background.height=Math.round(h*pixel)
    const bg=background.getContext('2d')
    bg.setTransform(pixel,0,0,pixel,0,0)
    if(w&&h)musterYard(bg,w,h,tones[hero])
    g.setTransform(pixel,0,0,pixel,0,0)
    change();paint()
  }
  function paint(){
    const s=state.pos()
    plan=orders?eightOrderField(w,h,orders.status().level):paradeField(w,h,hero,s.stage,t)
    if(!plan)return
    const mark=latest||s.result||paradePick(plan,s.a,s.b)
    const msg=ui.hit+' '+mark.right+'/'+plan.friends.length+(mark.wrong?' · '+ui.miss+' '+mark.wrong:'')
    if(score.textContent!==msg)score.textContent=msg
    paradePaint(g,background,plan,t,mark,s.a,s.b,guide,keyboard)
    if(loupe&&s.drag&&s.b&&Math.hypot(s.a.x-s.b.x,s.a.y-s.b.y)>=5){
      const p=planGlass(w,h,s.b.x,s.b.y,.74)
      if(p)drawGlass(g,field,w,h,p,mark.ids.length,s.stage===2?.35:1,{count:ui.hit},buffer)
    }
    changed=false
  }
  function loop(now){
    if(stop)return
    frame=requestAnimationFrame(loop)
    if(stopGame)return
    if(!changed&&(reduced?.matches||document.hidden||now-last<35||state.pos().result))return
    const s=state.pos(),dt=Math.min(.07,(now-last)/1000)
    last=now
    if(!s.result&&!judged()&&!reduced?.matches)t+=dt*((s.armed||s.drag) ? .35 : 1)
    paint()
  }
  const clamp=(v,max)=>Math.max(0,Math.min(max,v))
  function point(e){
    const box=field.getBoundingClientRect()
    return {x:clamp((e.clientX-box.left)*w/box.width,w),y:clamp((e.clientY-box.top)*h/box.height,h)}
  }
  const finish=(id,pt)=>{
    const picked=state.up(id,pt,plan)
    if(orders&&picked){latest=picked;orders.settle(picked);guide=!picked.perfect}
    else if(picked?.perfect)guide=false
    sync();paint()
    if(picked?.perfect||judged())advance.focus({preventScroll:true})
  }
  field.onpointerdown=e=>{
    if(judged()||e.button!==0||!plan||state.pos().result?.perfect)return
    e.preventDefault()
    if(!e.isPrimary){state.cancel();sync();change();return}
    field.focus({preventScroll:true});keyboard=null
    field.setPointerCapture(e.pointerId)
    state.down(e.pointerId,point(e));sync();change()
  }
  field.onpointermove=e=>{
    if(!e.isPrimary||!state.pos().drag&&!state.pos().armed)return
    state.move(e.pointerId,point(e));change()
  }
  field.onpointerup=e=>{if(e.isPrimary&&state.pos().drag&&plan)finish(e.pointerId,point(e))}
  const cancelDrag=()=>{if(state.pos().drag){state.cancel();sync();change()}}
  field.onlostpointercapture=field.onpointercancel=cancelDrag
  field.oncontextmenu=e=>e.preventDefault()
  field.onkeydown=e=>{
    const dirs={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}
    const dir=dirs[e.key]
    if(!dir&&![' ','Enter','Escape'].includes(e.key))return
    if(e.key==='Escape'&&!state.pos().armed)return
    e.stopPropagation();e.preventDefault()
    if(judged()||state.pos().result?.perfect||!plan)return
    if(e.key==='Escape'){state.cancel();sync();change();return}
    const p=keyboard||{x:w/2,y:h/2}
    if(dir){
      const jump=e.shiftKey?22:6
      keyboard={x:clamp(p.x+dir[0]*jump,w),y:clamp(p.y+dir[1]*jump,h)}
      state.move('keyboard',keyboard);change()
    }else if(!e.repeat){state.down('keyboard',p);finish('keyboard',p)}
  }
  const observer=new ResizeObserver(()=>resize())
  observer.observe(field)
  window.addEventListener('blur',cancelDrag)
  if(!keep.state&&opts.orders)orders=eightOrders(musterDay(Date.now()),()=>localStorage)
  sync();resize(true)
  frame=requestAnimationFrame(loop)
  if(opts.council||keep.inWar)council()
  return ()=>{
    stopGame?.()
    stop=true;cancelAnimationFrame(frame);observer.disconnect()
    window.removeEventListener('blur',cancelDrag)
  }
}
