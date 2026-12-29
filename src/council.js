function councilApp(root,ui,hero,leave,seats,translate){
  const words=ui.words,voices=ui.voices
  const palette=['#79cfff','#fffdf4','#ff9586','#d7adff']
  const node=(tag,cls='',s='')=>{
    const el=document.createElement(tag);el.className=cls
    if(s)el.textContent=s
    return el
  }
  const btn=(s,act,cls='')=>{
    const b=node('button',cls,s);b.type='button';b.onclick=act;return b
  }
  const row=node('div','war-heading'),top=node('h2','',words.title)
  const deck=node('div','war-deck'),market=node('section','war-under')
  let picture=null,board,game,origin=-1,half=false,binding=false,preview=false
  let movement=null,frame=0,last=-999,active=true,dirty=true
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')
  const turn=node('strong','war-stage'),weather=node('span')
  const caption=node('div','war-cap')
  const tally=node('div','war-tally'),quote=node('div','war-aside')
  const controls=node('div','war-commands'),status=node('div','war-hint')
  const bottom=node('div','war-last'),tip=node('small','war-skill')
  const warning=node('div','war-warning')
  const detail=node('details','war-report'),intro=node('details','war-report')
  const map=node('div','war-plane'),pic=node('canvas','war-field')
  const fields=[],g=pic.getContext('2d')
  // A phone still gets a 900 px wide map, without two oversized backing stores.
  const density=window.matchMedia?.('(max-width: 600px)')?.matches?1:1.5
  pic.width=900*density;pic.height=680*density
  let snapshot=null,forecast=null
  pic.setAttribute('aria-hidden','true')
  map.append(pic)
  const names=words.names,site=n=>words.sites[n]
  const count=btn('',()=>{half=!half;refresh()})
  const undo=btn(words.undo,()=>{origin=-1;binding=preview=false;game.undo();refresh()})
  const ability=btn(words.skillNames[hero],()=>{
    origin=-1;preview=false
    if(hero===2&&!game.view().armed)binding=!binding
    else{binding=false;game.use()}
    refresh()
  })
  const glimpse=btn(words.future,()=>{preview=!preview;origin=-1;binding=false;refresh()})
  const resolve=btn('',()=>{
    if(game.view().ended){begin(game.view().seed);return}
    const previous=game.view()
    if(!game.commit())return
    origin=-1;preview=binding=false;refresh()
    if(!reduced?.matches)movement={previous,start:null}
  },'war-primary')
  const rewind=btn('',()=>{
    if(!game.rewind())return
    origin=-1;binding=preview=false;refresh(words.before)
    quote.textContent=names[hero]+' · '+words.retry[hero]
  },'war-rewind')
  const rotate=btn(words.again,()=>begin(game.view().seed+1))
  const acted=(el,on)=>el.setAttribute('aria-pressed',String(on))
  const starts=(i,m)=>m.owner===hero&&i>=0
  function begin(seed,existing=null){
    board=makeCouncilBoard(seed,density);game=existing||warCouncil(hero,seed);seats.set(hero,game)
    origin=-1;preview=binding=half=false
    refresh();detail.open=false;intro.open=false
  }
  function tap(n){
    const s=game.view(),t=s.tiles[n]
    if(s.ended)return
    preview=false
    if(binding){
      if(!game.use(n)){refresh(words.direct);return}
      binding=false;refresh();return
    }
    if(n===origin){origin=-1;refresh();return}
    if(origin>=0&&s.links[origin].includes(n)){
      if(!game.put(origin,n,half)){refresh(words.max);return}
      origin=-1;refresh();return
    }
    if(!starts(n,t)){refresh(site(n)+' · '+(origin>=0?words.far:words.view));return}
    if(s.locks.includes(n)){refresh(words.lock);return}
    if(!game.count(n,half)){refresh(words.few);return}
    if(s.draft.length===s.cap&&!s.draft.some(m=>m.from===n)){
      refresh(words.max);return
    }
    origin=n;refresh()
  }
  for(let i=0;i<9;i++){
    const button=btn('',()=>tap(i),'war-site')
    fields.push(button);map.append(button)
  }
  const nav=node('div','war-nav')
  nav.append(btn(words.tutorial,leave))
  if(translate)nav.append(btn(words.lang,translate))
  row.append(top,nav)
  caption.append(turn,weather)
  bottom.append(glimpse,resolve,rotate)
  controls.append(count,undo,ability)
  intro.append(node('summary','',words.guide),...[words.hint,words.help,words.rules,words.win,words.revisit,words.store].map(s=>node('p','',s)))
  deck.append(caption,tally,map)
  status.setAttribute('role','status')
  market.append(warning,status,controls,tip,bottom,quote,rewind,detail,intro)
  root.append(row,deck,market)
  function refresh(message=''){
    dirty=true;movement=null
    const s=game.view(),out=s.ended,p=out?null:game.preview()
    snapshot=s;forecast=preview?p:null
    const speech=voices[hero]
    const first=s.stats.find(r=>r.id===hero)
    const winner=out?out.winners.map(i=>names[i]).join(' / '):''
    turn.textContent=out?(out.won?words.victory:words.loss):words.turn+' '+s.turn+'/9 · '+words.weather[Number(s.rain)]
    weather.textContent=out?words.score+' '+first.points:words.order+' '+s.draft.length+'/'+s.cap
    tally.replaceChildren()
    for(const id of [0,1,2,3]){
      const r=s.stats.find(v=>v.id===id)
      const gain=p?.next.find(v=>v.id===id)?.gain
      const item=node('div',hero===id?'war-home':'')
      const tag=node('b','',['◆','✦','●','▲'][id]+' '+names[id])
      tag.style.color=palette[id]
      item.append(tag,node('span','',String(r.points)+(out?'':' +'+gain)+(r.run?' ♛'+r.run:'')))
      tally.append(item)
    }
    for(const tile of s.tiles){
      const n=tile.n,[x,y]=board.sites[n],el=fields[n]
      el.style.left=x/9+'%';el.style.top=y/6.8+'%'
      const src=preview&&p?p.after[n]:tile
      const desc=site(n)+' · '+(names[src.owner]||'–')+' ×'+(preview?src.army:s.troops[n])
      el.title=desc;el.setAttribute('aria-label',desc);el.disabled=!!out
      acted(el,origin===n)
    }
    const projected=p?.next.find(r=>r.keep>=3)
    const current=s.stats.find(r=>r.run>0)
    const nextRuler=p?.next.find(r=>r.keep>0)
    const active=current&&nextRuler?.id===current.id
    const pin=s.locks.find(n=>s.tiles[n].owner===hero)
    const warnings=[]
    if(projected)warnings.push(names[projected.id]+' · '+words.winNow)
    else if(current&&!out)warnings.push(names[current.id]+' · '+words.crown+' '+current.run+'/3 · '+(active?current.run===2?words.near:(3-current.run)+' '+words.remain:words.clearNow))
    if(pin!=null)warnings.push(site(pin)+' · '+words.pinned)
    warning.hidden=!warnings.length||!!out
    warning.textContent=warnings.join(' / ')
    warning.dataset.kind=projected?.id===hero?'ok':projected?'risk':'watch'
    const msg=preview?words.nextState+' · '+(nextRuler?words.crown+' '+names[nextRuler.id]+' '+nextRuler.keep+'/3':words.crown+' –'):
      binding?words.direct:origin>=0?site(origin)+' ×'+game.count(origin,half)+' · '+words.pick:words.view
    status.textContent=out?words.winner+' · '+winner+(out.throne?' · '+words.praise:''):message||msg
    glimpse.textContent=preview?words.show:words.future
    status.dataset.alert=preview?'1':'0'
    count.textContent=words.split[Number(half)]
    acted(count,half);acted(ability,binding||s.armed);acted(glimpse,preview)
    undo.disabled=!s.draft.length
    rewind.hidden=!s.rewind
    rewind.textContent='↶  '+words.rewind.replace('{n}',s.rewind)
    controls.hidden=tip.hidden=glimpse.hidden=!!out
    ability.disabled=!s.can;rotate.hidden=!out
    tip.textContent=s.spent[hero]?words.used:s.armed?words.activate:words.skills[hero]
    resolve.textContent=out?words.rematch:words.next+' · '+s.turn
    quote.style.setProperty('--war',palette[hero])
    const events=s.notes.filter(t=>t.before!==t.owner).map(t=>site(t.n)+' → '+(names[t.owner]||'–'))
    const line=out?speech[out.won?'win':'loss']:s.turn===1?speech.intro:s.turn===4?speech.rain:
      events.length?events.join(' · '):words.crown+' · '+(names[s.tiles[8].owner]||'–')
    const who=out||s.turn===1||s.turn===4?names[hero]:words.line
    quote.textContent=who+' · '+line
    if(picture){picture.remove();picture=null}
    if(out&&ui.poster){
      picture=seasonSouvenir(ui.poster,hero,{match:{board,view:s,words}},line,names)
      market.append(picture)
    }
    detail.replaceChildren(node('summary','',out?words.result:words.line+' · '+words.order))
    for(const id of [hero,...[0,1,2,3].filter(i=>i!==hero)]){
      const r=s.stats.find(t=>t.id===id)
      const orders=s.actions.filter(m=>m.id===id).map(m=>site(m.from)+' → '+site(m.to)+' ×'+m.count)
      const activated=s.powers.find(m=>m.id===id)
      const label=node('b','',names[id]+(id===hero?' · '+words.me:''))
      label.style.color=palette[id]
      const result=words.score+' '+r.points+' · '+words.remaining+' '+r.army
      detail.append(label,node('p','',out?result:(activated?words.skillNames[id]+' · ':'')+(orders.join(' / ')||words.silent)))
    }
    if(p)for(const r of p.after)if(r.pincer)detail.append(node('p','',words.joint+' · '+site(r.n)))
  }
  function loop(time){
    if(!active)return
    frame=requestAnimationFrame(loop)
    if(!dirty&&(document.hidden||reduced?.matches||time-last<(movement?31:93)))return
    g.setTransform(density,0,0,density,0,0)
    let scene=snapshot,elapsed=0
    if(movement){
      if(movement.start==null)movement.start=time
      elapsed=(time-movement.start)/1000
      if(elapsed>=1.1||reduced?.matches)movement=null
      else if(elapsed<.57)scene=movement.previous
    }
    paintCouncil(g,board,scene,origin,binding,forecast,time*.001,!!reduced?.matches)
    if(movement)councilMarch(g,board.sites,movement.previous,snapshot,elapsed)
    last=time;dirty=false
  }
  const existing=seats.get(hero)
  begin(existing?.view().seed??Math.floor(Date.now()/86400000)+13,existing)
  frame=requestAnimationFrame(loop)
  return ()=>{active=false;cancelAnimationFrame(frame)}
}
