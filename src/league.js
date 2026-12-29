// Three free battles, one chancellor. Only the referee reads all the armies.
// It publishes scores after a match, never positions or strength during play.
const league=(()=>{
  const rules=leagueRules(),book=leagueLedger(rules,()=>localStorage)
  const ui=/* LEAGUE LABELS */,tales=/* LEAGUE TALES */
  const gate=$('cupHall'),reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)')
  let match=null,round=null,hero=0,season=null,stale=false
  let cup=null,tint='',tick=-1,previousRule=null
  const reviewing=()=>!!round&&mode==='end'&&panel.open
  function routeHall(on){
    if(typeof modelWars==='undefined')return
    modelWars.rememberMap(mapSeed,me)
    modelWars.setRoute(on?'league':'')
  }
  const dom=(tag,cls='',label='')=>{
    const e=document.createElement(tag)
    e.className=cls
    if(label!=='')e.textContent=String(label)
    return e
  }
  function button(label,act,cls=''){
    const b=dom('button',cls,label)
    b.type='button';b.onclick=act
    return b
  }
  const list=()=>rules.standings(season?.legs||[])
  function reset(){
    if(previousRule!==null)election.useRule(previousRule)
    previousRule=null;match=round=null;stale=false
  }
  function leave(){
    cup=null;gate.close();keys.clear()
    if(!reviewing())routeHall(false)
    hud()
  }
  function open(){
    if((mode!=='pick'&&!reviewing())||go.disabled||gate.open)return
    clearFieldInput()
    hero=me;season=book.read(hero)
    if(!reviewing())stale=false
    routeHall(true);gate.showModal();render()
  }
  function begin(replace){
    if(!gate.open||(mode!=='pick'&&!reviewing())||go.disabled||me!==hero)return
    if(!season||replace){
      const id=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10)
      const next={id,seed:rules.seedFor(mapSeed,0),hero,legs:[],maps:[]}
      if(!book.put(season,next)){refresh();return}
      season=next
    }
    if(!rules.same(book.read(hero),season)){refresh();return}
    const n=season.legs.length
    if(n>=3)return
    const seed=rules.seedFor(season.seed,n)
    cup=null;gate.close();keys.clear()
    if(panel.open)panel.close()
    // Keep the finished replay intact until the player starts another round.
    init(seed)
    previousRule=election.rule()
    election.useRule(rules.rules[n])
    match={season,n,ref:rules.referee()}
    routeHall(true)
    go.click()
  }
  function refresh(){
    season=book.read(hero);stale=true;render()
  }
  function clash(id){if(match)match.ref.clash(id)}
  function observe(dt,live,crown,winner,ended){
    if(!match)return
    const pack=match.ref.sample(dt,live,crown,camps,units,winner,ended)
    if(!pack)return
    const prior=match.season
    // generate() can retry a blocked map. Publish the accepted chart number.
    const next={...prior,legs:[...prior.legs,pack],maps:[...prior.maps,mapSeed]}
    match=null;round=rules.place(pack).find(row=>row.id===hero)
    if(book.put(prior,next))season=next
    else{season=book.read(hero);stale=true}
  }
  function table(rows,headers,summary){
    const grid=dom('table','league-table'),head=dom('thead'),header=dom('tr')
    grid.setAttribute('aria-label',summary?ui.second:ui.history)
    for(const s of headers){const cell=dom('th','',s);cell.scope='col';header.append(cell)}
    head.append(header)
    const body=dom('tbody')
    for(const r of rows){
      const tr=dom('tr',r.id===hero?'league-self':'')
      const name=dom('th','',teams[r.id].name)
      name.scope='row';name.style.color=teams[r.id].light
      if(r.id===hero)name.setAttribute('aria-label',teams[r.id].name+' · '+ui.ours)
      tr.append(dom('td','',season?.legs.length?r.rank:'–'),name)
      const scores=summary?[...r.legs,...Array(3-r.legs.length).fill('–'),r.score]:
        [(r.hold/10).toFixed(1),r.posts,r.army,r.points]
      for(const value of scores)tr.append(dom('td','',value))
      body.append(tr)
    }
    grid.append(head,body);return grid
  }
  function animate(ms,force=false){
    if(!gate.open||!cup||!force&&(reduce?.matches||ms-tick<90))return
    tick=ms
    const g=cup.getContext('2d')
    g.clearRect(0,0,288,296)
    drawLeagueCup(g,144,148,272,reduce?.matches?0:ms/1000,tint)
  }
  function details(parent,label){
    const item=dom('details')
    item.append(dom('summary','',label));parent.append(item)
    return item
  }
  function gap(rows,n){
    const self=rows.find(r=>r.id===hero),other=rows.find(r=>r.id!==hero)
    const swing=other.score-self.score,foe=teams[other.id].name
    if(n===2&&swing===5)return ui.draw
    if(n===2&&swing>5)return ui.out
    if(n===2&&swing< -5)return ui.safe
    if(swing<0)return [ui.ahead,foe,'·',-swing,ui.short].join(' ')
    return [ui.target,foe,ui.by,swing+1,ui.short].join(' ')
  }
  function ceremony(page){
    const src=$('printSources')?.content?.querySelector('[data-cup]')?.getAttribute('data-src')
    if(!src)return
    const pic=dom('img');pic.alt=ui.alt
    const art=button('',()=>{
      gate.dataset.art='full'
      const back=button(ui.returnArt,()=>render())
      cup=null;gate.setAttribute('aria-label',ui.alt)
      gate.replaceChildren(back,pic)
      gate.scrollTop=0;back.focus({preventScroll:true})
    },'league-paint')
    pic.onerror=()=>art.remove()
    pic.src=src;art.append(pic,dom('span','',ui.full))
    page.append(art)
  }
  function render(confirm=false){
    gate.dataset.art='';gate.removeAttribute?.('aria-label')
    const rows=list(),n=season?.legs.length||0,over=n===3
    const champs=rows.filter(r=>r.rank===1)
    const win=over&&champs.some(r=>r.id===hero)
    const title=dom('h2','',ui.name);title.id='cupTitle';title.tabIndex=-1
    const bar=dom('div','league-bar')
    bar.append(title,button(reviewing()?ui.cancel:ui.close,leave))
    const page=dom('div','league-sheet'),intro=dom('section','league-intro')
    cup=surface(288,296);cup.setAttribute('role','img');cup.setAttribute('aria-label',ui.trophy)
    tint=teams[over&&!win?rows[0].id:hero].light
    const text=dom('div'),map=rules.seedFor(season?.seed||mapSeed,over?0:n)
    const next=over?champs.map(r=>teams[r.id].name).join(' · '):ui.leg[n]
    const caption=over?ui.top:ui.round+' '+(n+1)+'/3 · '+ui.map+' '+map
    text.append(dom('small','',caption),dom('h3','',next))
    if(!over)text.append(dom('div','league-objective',ui.brief[n]))
    intro.append(cup,text);page.append(intro)
    if(over)ceremony(page)
    if($('plot').checked){
      const speech=dom('div','league-speech')
      const line=over?tales[hero][win?'win':'loss']:n?ui.middle[n-1]:tales[hero].intro
      speech.append(avatar(hero),dom('span','',line));page.append(speech)
    }
    const scores=dom('section','league-points')
    scores.append(table(rows,[ui.place,ui.names,...ui.rounds,ui.tot],true))
    if(n&&!over)scores.append(dom('div','league-note',gap(rows,n)))
    page.append(scores)
    if(stale)page.append(dom('div','league-alert',ui.stale))
    if(!book.persistent(hero))page.append(dom('div','league-alert',ui.memory))
    const commands=dom('div','league-actions')
    if(over){
      if(!confirm)commands.append(button(ui.again,()=>render(true),'league-main'))
      else{
        page.append(dom('div','league-note',ui.fresh+' '+ui.againNote))
        commands.append(button(ui.cancel,()=>render()),button(ui.again,()=>begin(true),'league-main'))
      }
    }else commands.append(button(ui.advance+'  ·  '+ui.leg[n],()=>begin(false),'league-main'))
    page.append(commands)
    if(over){
      const line=$('plot').checked?tales[hero][win?'win':'loss']:ui.name+' · '+ui.result+' · '+rows.find(r=>r.id===hero).score
      page.append(seasonSouvenir(ui.poster,hero,{rows,seed:season.maps?.[0]??season.seed,tint},line,teams.slice(0,4).map(t=>t.name)))
    }
    if(n){
      const log=details(page,ui.history+' · '+n+'/3')
      season.legs.forEach((pack,j)=>{
        const standings=rules.place(pack)
        log.append(dom('h4','',ui.leg[j]+' · '+ui.map+' '+season.maps[j]),
          table(standings,[ui.place,ui.names,ui.king+' ('+ui.s+')',ui.posts,ui.army,ui.tot],false))
        const idle=standings.filter(r=>!r.active).map(r=>teams[r.id].name)
        if(idle.length)log.append(dom('small','',ui.idle+' · '+idle.join(' / ')))
      })
    }
    const info=details(page,ui.rule+' · 5 / 3 / 1 / 0')
    info.append(dom('p','',ui.extra),dom('p','',ui.tied))
    ui.leg.forEach((label,j)=>info.append(dom('p','',label+' · '+ui.brief[j])))
    if(book.persistent(hero))page.append(dom('small','',ui.save))
    gate.replaceChildren(bar,page);gate.scrollTop=0;title.focus({preventScroll:true})
    animate(0,true)
  }
  function entry(host){
    const data=book.read(me)
    const btn=button(ui.name+' · '+(data?data.legs.length+'/3':ui.menu),()=>{
      if(panel.open)panel.close()
      open()
    },'league-door')
    btn.setAttribute('aria-haspopup','dialog');host.append(btn)
  }
  function link(){
    if(!round)return
    const card=dom('div','league-report')
    const message=stale?ui.stale:ui.name+' · '+ui.place+' '+round.rank+' · +'+round.points+' '+ui.short
    card.append(dom('strong','',message))
    if(!round.active)card.append(dom('small','',ui.idle))
    const over=season?.legs.length===3
    if(over&&!stale){
      const winners=list().filter(r=>r.rank===1).map(r=>teams[r.id].name)
      card.append(dom('div','',ui.top+' · '+winners.join(' / ')))
    }
    $('back').textContent=over||stale?ui.check:ui.resume+' · '+ui.leg[season.legs.length]
    $('detail').prepend(card)
  }
  // The result screen's primary action normally starts a random free battle.
  // Keep its normal replay controls, and let Back return to this season.
  const priorBack=$('back').onclick
  $('back').onclick=()=>{if(reviewing())open();else priorBack()}
  const prev=$('pause').onclick
  $('pause').onclick=()=>{
    prev()
    if(!match||!panel.open)return
    $('detail').prepend(dom('div','league-pause',ui.name+' · '+(match.n+1)+'/3 · '+ui.leg[match.n]))
  }
  gate.oncancel=e=>{e.preventDefault();if(gate.dataset.art==='full')render();else leave()}
  return {reset,open,entry,observe,clash,link,animate,isOpen:()=>gate.open,active:()=>!!match,finished:()=>!!round}
})()
