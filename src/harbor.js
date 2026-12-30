// The same dialog hosts the story, the two-person debrief and the gallery.
const harbor=(()=>{
  const light=/* RIVERLIGHT */
  const nights=/* CAMP STORIES */,fire=/* CAMP UI */
  const tactics=/* TANDEM */
  const ui=/* HARBOR UI */,tales=/* HARBOR TALES */
  const room=$('harbor'),entry=$('harborEntry'),counter=$('harborCount')
  const quiet=window.matchMedia?.('(prefers-reduced-motion: reduce)')
  const empty={isOpen:()=>false,active:()=>false,marker(){},boot(){},abort(){},tick(){return false},sync(){},paint(){}}
  if(!counter?.before||!room?.showModal||!document.body?.dataset||!entry?.setAttribute)return empty
  const books=teams.map((_,i)=>harborBook(i,()=>localStorage,turns=>kept(turns)===3))
  const art=n=>$('printSources')?.content?.querySelector('[data-tryst="'+n+'"]')?.getAttribute('data-src')
  const source=n=>art(n)||$('ending'+n%4)?.src
  const node=(tag,cls,label)=>{
    const e=document.createElement(tag);e.className=cls
    if(label!==undefined)e.textContent=String(label)
    return e
  }
  function action(label,fn,cls=''){
    const b=node('button',cls,label);b.type='button';b.onclick=fn;return b
  }
  function photo(n,cls,alt=''){
    const img=node('img',cls);img.alt=alt;img.draggable=false
    img.onerror=()=>{img.onerror=null;img.src=$('ending'+n%4).src}
    img.src=source(n);return img
  }
  const label=(a,b)=>a+'  ·  '+b
  const total=rows=>rows.reduce((v,r)=>v+r.users,0)
  let hero=0,battle=null,screen='landing',archiveView=false,countdown=0,backTo=null
  let stopView=null,artKey=-1,sceneImage=null,scrollBox=null,deck=null,top=null
  const promises=/* PROMISES */
  const paceKey='ModelWars.Riverside.pace'
  let pace='calm'
  try{if(localStorage.getItem(paceKey)==='standard')pace='standard'}catch{}
  const tale=()=>tales[hero],book=()=>books[hero],name=()=>teams[hero].name
  const heroIdx=['deepseek','gpt','claude','gemini']
  const identity=()=>{modelWars.rememberMap(mapSeed,hero);modelWars.setRoute('story')}
  function resetTimer(){clearTimeout(countdown);countdown=0}
  function close(){
    resetTimer();room.close();room.removeAttribute('data-wide')
    delete document.body.dataset.harbor;clearFieldInput(screen==='tandem')
  }
  function select(id){
    hero=id;me=id;hud();identity()
    return showHome()
  }
  function warRoom(){
    close()
    if(mode==='end')init()
    me=hero;hud();modelWars.setRoute('war')
  }
  function route(){
    if(screen==='tandem')return close()
    if(screen==='camp'||screen==='keepsake')return backTo()
    if(screen==='ending'||screen==='cinema')return archiveView?gallery():showHome()
    if(screen==='landing')return warRoom()
    showHome()
  }
  function frame(page,key,wide=false){
    if(stopView){stopView();stopView=null}
    resetTimer();screen=page
    if(!room.open){
      clearFieldInput(page==='tandem')
      document.body.dataset.harbor='yes'
      room.setAttribute('aria-label',ui.together)
      room.showModal()
    }
    room.dataset.page=page
    room.dataset.art=String(key)
    room.style.setProperty('--face',[67,79,73,70,51,54,55,45,53,51,52,57,53,73,51,44,74,76,80,75][key]+'%')
    room.dataset.hero=heroIdx[hero]
    room.style.setProperty('--glow',teams[hero].light)
    room.toggleAttribute('data-wide',wide)
    if(artKey!==key||!sceneImage){
      artKey=key;sceneImage=photo(key,'hv-photo',name())
    }
    top=node('div','hv-top')
    const brand=node('div','hv-brand',ui.title)
    const tools=node('div','hv-nav')
    if(page==='landing'){
      tools.append(action(ui.gallery,gallery),action(ui.battle,warRoom))
      if($('switchEdition')){
        const link=node('a','hv-device',$('switchEdition').textContent)
        link.href=$('switchEdition').href;tools.append(link)
      }
      tools.append(action($('language').textContent,()=>modelWars.switchLanguage(false),'hv-language'))
    }else{
      tools.append(action('‹  '+(page==='cinema'||page==='ending'?ui.home:ui.back),route))
    }
    if(page==='camp'){
      const again=backTo
      tools.append(action(light.view,()=>full(key,()=>campfire(again)),'hv-see'))
    }
    top.append(brand,tools)
    scrollBox=node('div','hv-scroll')
    const content=node('div','hv-content')
    deck=node('div','hv-deck')
    scrollBox.append(content,deck)
    room.replaceChildren(sceneImage,node('div','hv-shade'),top,scrollBox)
    if((page==='cinema'||page==='ending'||page==='after')&&!quiet?.matches){
      const atmosphere=node('div','hv-atmosphere hv-sky-'+hero)
      atmosphere.setAttribute('aria-hidden','true')
      for(let i=0;i<12;i++){
        const glint=node('i','')
        glint.style.setProperty('--x',((i*37+key*11)%99)+'%')
        glint.style.setProperty('--y',((i*13+key*7)%85)+'%')
        glint.style.setProperty('--delay',(-.87*i)+'s')
        atmosphere.append(glint)
      }
      room.append(atmosphere)
    }
    if(book().stale()||!book().persistent())content.append(node('p','hv-warning',book().stale()?ui.stale:ui.notSaved))
    room.scrollTop=0;scrollBox.scrollTop=0
    room.focus({preventScroll:true})
    return content
  }
  function hasCamp(i){
    return books[i].hasCamp()
  }
  function prints(){
    const contents=[]
    for(let i=0;i<4;i++){
      const saves=books[i].view().archive
      contents.push(i)
      if(hasCamp(i))contents.push(16+i)
      if(saves.some(Boolean))contents.push(4+i)
      for(let j=0;j<2;j++)if(saves[j])contents.push(8+2*i+j)
    }
    return contents
  }
  function full(n,previous){
    const allowed=prints()
    if(!allowed.includes(n))allowed.push(n)
    const idx=allowed.indexOf(n)
    function change(d){full(allowed[(idx+d+allowed.length)%allowed.length],previous)}
    const text=frame('picture',n,true)
    const who=n>=8&&n<16?Math.floor((n-8)/2):n%4
    const title=n<4?light.portraits[n]:n<8?light.chapter:n<16?ui.dateNames[n-8]:light.nights[n-16]
    const caption=label(teams[who].name,title)
    const strip=node('div','hv-filmstrip')
    const zoom=action(light.zoom,()=>{},'hv-zoom')
    const button=(value,tip,fn)=>{
      const b=action(value,fn,'hv-turn');b.title=tip;b.setAttribute('aria-label',tip)
      return b
    }
    sceneImage.alt=caption
    top.replaceChildren(action('‹  '+ui.back,previous,'hv-return'),zoom)
    const held=node('span','',caption+'   '+(idx+1)+'/'+allowed.length)
    held.setAttribute('aria-live','polite')
    strip.append(button('‹',light.prev,()=>change(-1)),held,button('›',light.next,()=>change(1)))
    const matte=photo(n,'hv-matte')
    matte.setAttribute('aria-hidden','true')
    room.append(matte,strip)
    text.hidden=true;backTo=previous
    stopView=artViewer(room,sceneImage,zoom,light,change,n)
  }
  function chipList(){
    const rail=node('div','hv-rail')
    rail.setAttribute('role','group');rail.setAttribute('aria-label',ui.together)
    for(let i=0;i<4;i++){
      const b=action('',()=>select(i),'hv-person')
      b.setAttribute('aria-pressed',String(i===hero));b.style.setProperty('--tone',teams[i].light)
      const portrait=node('div','hv-thumb'),image=photo(i,'')
      image.style.objectPosition=['75% 39%','88% 35%','83% 41%','81% 45%'][i]
      portrait.append(image);b.append(portrait,node('span','',teams[i].name))
      const n=books[i].view().turns.length
      if(n)b.append(node('i','hv-dot',n===3?'♥':'◆'))
      rail.append(b)
    }
    deck.append(rail)
  }
  function title(box,eyebrow,title,desc){
    box.append(node('div','hv-kicker',eyebrow),node('h2','',title))
    if(desc)box.append(node('p','hv-sub',desc))
  }
  function detail(box,word,copy){
    const d=node('details','hv-note')
    d.append(node('summary','',word),node('p','',copy));box.append(d)
  }
  function quote(box,words,speaker=name()){
    const el=node('div','hv-line')
    el.append(node('strong','',speaker),node('p','',words));box.append(el)
  }
  function primary(box,word,fn){
    box.append(action(word+'     ›',fn,'hv-primary'))
  }
  function showHome(){
    archiveView=false
    const s=book().view(),n=s.turns.length,t=tale()
    const box=frame('landing',hero)
    title(box,t.place,name(),t.role)
    box.append(node('p','hv-invite',n===3?t.dates[3].options[book().ending()].echo:
      s.pending!==null?t.dates[n].options[s.pending].answer:n?t.dates[n-1].options[s.turns[n-1].answer].echo:t.invitation))
    const stats=node('div','hv-progress')
    stats.append(node('span','',ui.status[n]),node('span','',ui.rapport+' '+book().affinity()),node('span','',ui.progress+' '+n+'/3'))
    box.append(stats)
    const row=node('div','hv-row')
    primary(row,n===3?ui.revisit:n||s.pending!==null?ui.resume:ui.meet,()=>n===3?cinema(s.turns,false):s.pending!==null?prepare():conversation())
    if(n===3)row.append(action(ui.new,()=>{if(confirm(ui.confirm)&&book().replay())showHome()}))
    else row.append(action(ui.how,help))
    campLink(row,showHome)
    box.append(row,node('p','hv-intro',n?ui.drama:ui.partners))
    chipList()
  }
  function help(){
    const box=frame('help',hero)
    title(box,ui.storyline,ui.how,ui.guide)
    box.append(node('p','hv-sub',ui.tale),node('p','hv-sub',ui.hint),node('p','hv-sub',ui.cooperate),node('p','hv-sub',tactics.help),node('p','hv-sub',fire.about),node('p','hv-sub',light.help))
    primary(box,ui.back,showHome)
  }
  const campEffect=choice=>choice===1&&hero===3?fire.extend:fire.effect[choice]
  function lastNight(){
    const {turns}=book().view(),i=turns.length-1,choice=turns[i]?.camp
    return i>=0&&i<2&&choice!==undefined?{choice,story:nights[hero][i],line:nights[hero][i].choices[choice]}:null
  }
  function campToken(i){
    const art=node('canvas','hv-token')
    art.width=art.height=320
    art.setAttribute('aria-hidden','true')
    const g=art.getContext('2d')
    g.scale(2,2);drawCampToken(g,hero,i)
    return art
  }
  function memory(story,row){
    const line=story.choices[row.camp]
    return [story.scene,story[row.won?'win':'loss'],story.question,fire.you+' · '+line.say,name()+' · '+line.answer,line.echo].join('\n')
  }
  function campfire(back){
    const {turns,pending}=book().view(),i=turns.length-1
    if(i<0||i>=2||pending!==null)return showHome()
    const row=turns[i],story=nights[hero][i],choice=row.camp
    backTo=back
    const box=frame('camp',16+hero),head=node('div','hv-camp-head'),copy=node('div','')
    title(copy,label(fire.label,fire.night[i]),story.title)
    head.append(campToken(i),copy);box.append(head)
    const sparks=node('div','hv-embers')
    sparks.setAttribute('aria-hidden','true')
    for(let k=0;k<12;k++){
      const star=node('i','')
      star.style.setProperty('--k',String(k))
      sparks.append(star)
    }
    room.append(sparks)
    if(choice===undefined){
      box.append(node('p','hv-sub',story.scene))
      quote(box,story[row.won?'win':'loss']+' '+story.question)
      const options=node('div','hv-answers')
      story.choices.forEach((opt,j)=>{
        const b=action('',()=>{
          if(screen!=='camp'||!room.open)return
          if(!book().camp(j))return showHome()
          campfire(back)
        },'hv-choice hv-strategy hv-camp-pick')
        const words=node('span','')
        words.append(node('b','',opt.say),node('small','',label(fire.ready,campEffect(j))))
        b.append(words);options.append(b)
      })
      box.append(options,action(fire.skip,conversation))
    }else{
      const line=story.choices[choice]
      box.append(node('p','hv-sub',label(fire.you,line.say)))
      quote(box,line.answer)
      box.append(node('p','hv-oath',label(fire.ready,campEffect(choice))))
      primary(box,ui.next,conversation)
      detail(box,ui.remember,story.scene+'\n'+story[row.won?'win':'loss']+' '+story.question)
    }
  }
  function campLink(box,back){
    const {turns,pending}=book().view()
    if(turns.length>0&&turns.length<3&&pending===null){
      box.append(action(lastNight()?fire.revisit:fire.label,()=>campfire(back),'hv-fire'))
    }
  }
  function conversation(){
    const s=book().view(),n=s.turns.length,t=tale(),episode=t.dates[n]
    const box=frame('talk',hero)
    title(box,label(t.place,(n+1)+'/3'),episode.title,episode.scene)
    if(n&&!lastNight())campLink(box,conversation)
    if(n)detail(box,ui.remember,t.dates[n-1].options[s.turns[n-1].answer].echo)
    quote(box,episode.line)
    const choices=node('div','hv-answers')
    episode.options.forEach((o,i)=>choices.append(action(o.say,()=>{
      if(screen!=='talk')return
      if(!book().answer(i)){showHome();return}
      prepare()
    },'hv-choice')))
    box.append(choices)
  }
  function prepare(){
    const s=book().view(),n=s.turns.length,t=tale(),answer=t.dates[n].options[s.pending]
    const box=frame('reply',hero)
    title(box,label(ui.choice,(n+1)+'/3'),answer.say)
    quote(box,answer.answer)
    primary(box,ui.leave,brief)
  }
  function objective(race,n){
    return ui.aim.replace('{goal}',race.goal).replace('{limit}',race.limit).replace('{rate}',n===2?4:2)+' '+ui.twist[n]
  }
  function tempoControls(box){
    const group=node('div','hv-tempo')
    group.setAttribute('role','group');group.setAttribute('aria-label',ui.tempo)
    const note=node('p','hv-explain')
    const options=['calm','standard']
    function refresh(){
      for(const button of group.children)button.setAttribute('aria-pressed',String(button.dataset.pace===pace))
      note.textContent=pace==='calm'?ui.relax:ui.regular
    }
    for(const type of options){
      const b=action(ui[type],()=>{
        pace=type;try{localStorage.setItem(paceKey,type)}catch{}
        refresh()
      })
      b.dataset.pace=type;group.append(b)
    }
    refresh();box.append(group,note)
  }
  function jewel(i,size=112){
    const art=node('canvas','hv-jewel')
    art.width=art.height=2*size
    art.setAttribute('role','img');art.setAttribute('aria-label',tales[i].keepsake)
    const g=art.getContext('2d')
    g.scale(size/120,size/120);drawHarborKeepsake(g,i)
    return art
  }
  function promiseLabel(n,stats){
    const state=harborErrand(n,stats)
    return (state.met?'✓  ':'◇  ')+ui.errand[n]+'   '+state.value+'/'+state.goal
  }
  function resultLine(n,row){
    return promises[hero][harborErrand(n,row).met?'met':'miss'][n]
  }
  const kept=turns=>turns.filter((row,i)=>harborErrand(i,row).met).length
  function keepsake(turns,variant){
    const box=frame('keepsake',hero*2+8+variant),amount=kept(turns)
    const piece=tale().dates[3].options[variant]
    const back=()=>postcard(turns,variant)
    top.querySelector('button').onclick=back;backTo=back
    const head=node('div','hv-locket'),copy=node('div','hv-title')
    title(copy,label(ui.promise,amount+'/3'),tale().keepsake)
    head.append(jewel(hero,164),copy);box.append(head)
    for(const [i,row] of turns.entries()){
      const el=node('div','hv-souvenir')
      el.append(node('strong','',promiseLabel(i,row)),node('p','',resultLine(i,row)))
      box.append(el)
    }
    if(amount===3){
      const letter=action(ui.readNote+'  ✉',()=>{
        letter.remove()
        quote(box,ui.reward[hero],ui.letter)
        box.lastElementChild.scrollIntoView({block:'nearest'})
      },'hv-primary')
      box.append(letter)
    }else box.append(node('p','hv-explain',ui.cooperate))
    turns.slice(0,2).forEach((row,i)=>{
      if(row.camp!==undefined){
        const night=nights[hero][i]
        detail(box,label(fire.night[i],night.title),memory(night,row))
      }
    })
    detail(box,ui.vignette,piece.say+'\n'+piece.answer+'\n'+piece.echo)
    box.append(action(ui.back,back))
  }
  function brief(){
    const n=book().view().turns.length
    const box=frame('brief',hero)
    title(box,label(ui.out,(n+1)+'/3'),ui.goal[n],objective(audienceRace(n,hero),n))
    quote(box,promises[hero].ask[n])
    box.append(node('p','hv-oath','◇  '+label(ui.promise,ui.errand[n])))
    detail(box,ui.assist,ui.aid[hero]+'\n'+ui.cooperate+'\n'+tactics.help)
    detail(box,light.watch,light.help)
    const previous=lastNight()
    if(previous)box.append(node('p','hv-camp-benefit',label(previous.story.title,campEffect(previous.choice))))
    tempoControls(box)
    primary(box,ui.begin,launch)
  }
  function debrief(row){
    const n=book().view().turns.length,box=frame('report',hero)
    title(box,label(ui.out,n+'/3'),row.won?ui.win:ui.loss,'+'+row.users+' '+ui.user+'   ·   '+ui.rapport+' '+book().affinity())
    const note=voices[hero]
    const first=row.won?tale().victory:row.users?tale().defeat:ui.noUsers
    const second=row.won?note.stay:row.users?note.returned:note.empty
    quote(box,n===1?first:second)
    const letter=node('div','hv-response')
    const copy=node('div','')
    copy.append(node('strong','',promiseLabel(n-1,row)),node('p','',resultLine(n-1,row)))
    letter.append(jewel(hero),copy);box.append(letter)
    box.append(node('p','hv-sub',ui.camps+' '+row.posts+'  ·  '+ui.guard+' '+row.held+ui.sec+'  ·  '+ui.front+' '+row.crown+ui.sec))
    const rowButtons=node('div','hv-row')
    campLink(rowButtons,()=>debrief(book().view().turns[n-1]))
    primary(rowButtons,ui.next,conversation)
    box.append(rowButtons)
  }
  function cinema(turns,archive){
    archiveView=archive
    const t=tale(),piece=t.dates[3],variant=book().ending(turns)
    const key=4+hero,box=frame('cinema',key)
    title(box,label(name(),ui.final),piece.title,piece.scene)
    quote(box,piece.line)
    const row=node('div','hv-row')
    primary(row,ui.watch,()=>postcard(turns,variant))
    row.append(action(ui.image,()=>full(key,()=>cinema(turns,archive))))
    box.append(row)
    if(!archive){
      const next=photo(8+hero*2+variant,'')
      const timer=node('progress','hv-elapsed')
      timer.max=16;timer.value=0;timer.setAttribute('aria-label',ui.watch)
      box.append(timer)
      // Count reading time only in the foreground. A hidden tab, slow art,
      // or keyboard focus can defer the cut, but never cancel it for good.
      function advance(){
        if(screen!=='cinema'||!room.open)return
        if(!document.hidden&&sceneImage.complete&&!room.querySelector('button:focus')){
          timer.value+=.25
          if(timer.value>=16&&next.complete)return postcard(turns,variant)
        }
        countdown=setTimeout(advance,250)
      }
      countdown=setTimeout(advance,250)
    }
  }
  function postcard(turns,variant){
    const t=tale(),key=8+hero*2+variant
    const box=frame('ending',key)
    const last=turns[2]
    title(box,label(name(),ui.end+'  '+String(1+hero*2+variant).padStart(2,'0')),ui.dateNames[hero*2+variant])
    box.append(node('p','hv-inscription',variant?t.friend:t.vow))
    const report=node('div','hv-progress')
    for(const title of [ui.status[3],ui.earned+' '+total(turns),ui.victories+' '+turns.filter(r=>r.won).length+'/3'])report.append(node('span','',title))
    box.append(report)
    detail(box,label(ui.score,ui.rapport+' '+book().affinity(turns)),
      turns.map((v,i)=>ui.goal[i]+'  ·  '+(v.won?ui.win:ui.loss)+'  +'+v.users).join('\n')+'\n'+(last.won?voices[hero].finalWin:voices[hero].finalLoss))
    const link=action('',()=>keepsake(turns,variant),'hv-trinket')
    const copy=node('div','')
    copy.append(node('b','',t.keepsake),node('span','',kept(turns)===3?ui.readNote+'  ✉':ui.promise+' · '+kept(turns)+'/3'))
    link.append(jewel(hero),copy,node('span','','›'));box.append(link)
    const row=node('div','hv-row')
    primary(row,ui.night,()=>afterglow(turns,variant,0))
    row.append(action(ui.image,()=>full(key,()=>postcard(turns,variant))))
    box.append(row)
  }
  function afterglow(turns,variant,i){
    const t=tale(),box=frame('after',hero*2+8+variant)
    title(box,label(name(),ui.status[3]),t.keepsake)
    quote(box,(variant?t.ordinary:t.after)[i])
    primary(box,i<2?ui.next:ui.home,()=>i<2?afterglow(turns,variant,i+1):showHome())
  }
  function gallery(){
    const box=frame('gallery',hero)
    const count=books.reduce((v,b)=>v+b.view().archive.filter(Boolean).length,0)
    title(box,ui.gallery+'  '+count+'/8',ui.album,ui.hint)
    const grid=node('div','hv-prints')
    for(let j=0;j<8;j++){
      const i=Math.floor(j/2),turns=books[i].view().archive[j%2]
      const b=action('',()=>{hero=i;me=i;identity();cinema(turns,true)})
      b.disabled=!turns
      if(turns){
        b.append(photo(8+j,''))
        if(kept(turns)===3)b.append(node('i','hv-mail','✉'))
      }
      else b.append(node('div','hv-cover','✧'))
      b.append(node('strong','',teams[i].name),node('span','',turns?ui.dateNames[j]:ui.locked))
      grid.append(b)
    }
    box.append(grid)
    const countNight=books.filter((b,i)=>hasCamp(i)).length
    const line=node('div','hv-album-head')
    line.append(node('strong','',label(light.album,countNight+'/4')),action(light.view+'   ›',()=>full(hero,gallery),'hv-see'))
    box.append(line,node('p','hv-explain',light.unlock))
    const camps=node('div','hv-prints hv-nights')
    for(let i=0;i<4;i++){
      const unlocked=hasCamp(i),b=action('',()=>full(16+i,gallery))
      b.disabled=!unlocked
      b.append(unlocked?photo(16+i,'',teams[i].name):node('div','hv-cover','✧'))
      b.append(node('strong','',teams[i].name),node('span','',unlocked?light.nights[i]:ui.locked))
      camps.append(b)
    }
    box.append(camps)
  }
  // Keep the map interactive while the partner comments on actual events.
  const voices=/* FIELD MAIL */
  const ribbon=node('div','hv-ribbon'),words=node('span',''),portrait=node('div','hv-bust')
  const finder=action(ui.focus,find,'hv-finder')
  finder.title=ui.focusTip;finder.hidden=true
  const planButton=action('',openPlan,'hv-plan'),badge=node('b','hv-plan-badge')
  planButton.append(portrait,badge)
  planButton.setAttribute('aria-haspopup','dialog')
  ribbon.append(planButton,words);ribbon.hidden=true
  function planStatus(){
    const p=battle.plan?.progress()
    if(!p)return tactics.label
    return p.done?'✓ +'+battle.race.bonus:p.value+'/'+p.goal
  }
  function planText(){
    const p=battle.plan?.progress()
    if(!p)return tactics.help
    const [title,condition,line]=tactics.plans[hero][p.choice]
    return label(title,planStatus())+' · '+(p.done?line:condition)
  }
  function openPlan(){
    if(!battle||mode!=='play'||panel.open||room.open||aim||drag||touchInUse())return
    const box=frame('tandem',hero),p=battle.plan?.progress(),plans=tactics.plans[hero]
    const reward='+'+battle.race.bonus+' '+ui.user
    if(p){
      const [word,rule,line]=plans[p.choice]
      title(box,label(p.done?tactics.done:tactics.title,reward),word,rule)
      const meter=node('progress','hv-plan-bar')
      meter.max=p.goal;meter.value=p.value;meter.setAttribute('aria-label',word)
      box.append(meter,node('b','hv-kicker',planStatus()))
      quote(box,p.done?line:tactics.ask[hero])
    }else{
      title(box,label(name(),reward),tactics.title,tactics.hint)
      quote(box,tactics.ask[hero])
      const choices=node('div','hv-answers')
      plans.forEach(([word,rule],choice)=>{
        const b=action('',()=>{
          if(!battle||battle.plan||screen!=='tandem'||!room.open)return
          battle.plan=harborPlan(hero,choice)
          close();hud();say(word+'  ·  '+rule)
        },'hv-choice hv-strategy')
        const copy=node('span','')
        copy.append(node('b','',word),node('small','',rule))
        b.append(copy);choices.append(b)
      })
      box.append(choices)
    }
    const map=node('details','hv-note')
    map.append(node('summary','',label(light.watch,riverWatch.count()+'/4')),node('p','',light.help))
    const sides=node('div','hv-row')
    sides.append(action(light.north,()=>crossing(0)),action(light.south,()=>crossing(1)))
    map.append(sides)
    box.append(map,action(tactics.back,close))
  }
  function tandemStep(dt){
    if(!battle.plan||!battle.plan.advance(dt,camps,owner,units,teams[me],mid,()=>{
      const vision=eyes(me)
      return p=>sees(p,vision)
    }))return false
    const p=battle.plan.progress(),plan=tactics.plans[hero][p.choice]
    const tag='+'+battle.race.bonus+' '+ui.user
    say(plan[0]+'  ·  '+tag)
    const point=owner===me?mid:camps.find(p=>p.owner===me)||teams[me]
    fx.push({x:point.x,y:point.y,tag,life:.85})
    battle.queue.push(plan[2])
    battle.notes.tandem=plan[2]
    return true
  }
  counter.before(finder)
  $('headerbar').before(ribbon)
  function find(){
    if(!battle||mode!=='play'||panel.open||aim||drag||touchInUse())return
    const route=harborFocus(camps,teams[me],me,cam,eyes(me),sees,mid)
    const i=route.findIndex(v=>v.p===battle.lastFocus)
    const {p,kind}=route[(i+1)%route.length]
    battle.lastFocus=p;battle.markUntil=time+6
    focusField(p);fx.push({x:p.x,y:p.y,life:.55,ring:true})
    say(ui.location[kind]+'  ·  '+(kind==='crown'?(battle.leg===2?4:2):1)+' '+ui.gain)
    hud()
  }
  function fieldNote(stats){
    const log=battle.notes,rival=teams.filter(t=>t.i!==me&&(t.hp||units.some(u=>u.team===t.i)))
      .sort((a,b)=>stats.users[b.i]-stats.users[a.i])[0]
    const top=rival?stats.users[rival.i]:0,us=stats.users[me]
    const pending=stats.posts&&!log.first?'first':stats.crown>0&&!log.crown?'crown':
      stats.held>=15&&!log.guard?'guard':time>=30&&!stats.posts&&!stats.crown&&!log.quiet?'quiet':
      top>us&&top>=battle.race.goal*.8&&!log.near?'near':null
    if(pending){
      const line=voices[hero][pending]
      log[pending]=Array.isArray(line)?line[battle.leg]:line
      battle.queue.push(log[pending])
    }
    const rate=camps.filter(p=>p.owner===me).length+(owner===me?(battle.leg===2?4:2):0)
    const rank=1+teams.filter(t=>t.i!==me&&stats.users[t.i]>us&&(t.hp||units.some(u=>u.team===t.i))).length
    const scoreboard=ui.rank+' '+rank+'   ·   +'+rate+' '+ui.gain+(rival?'   ·   '+rival.name+' '+top:'')
    const e=harborErrand(battle.leg,stats)
    const mission=promiseLabel(battle.leg,stats)
    if(e.met&&!battle.kept){
      battle.kept=true;battle.queue.push('✓ '+ui.fulfilled+' · '+ui.errand[battle.leg])
    }
    if(battle.messageUntil<=time&&battle.queue.length){
      battle.messageUntil=time+5;battle.lastLine=battle.queue.shift()
    }
    const status=planStatus()
    if(badge.textContent!==status||battle.updateBadge){
      badge.textContent=status
      planButton.title=planText()
      planButton.setAttribute('aria-label',tactics.title+' · '+planButton.title)
      planButton.classList.toggle('hv-paid',!!battle.plan?.progress().done)
      battle.updateBadge=false
    }
    const note=battle.messageUntil>time?battle.lastLine:time%10>7?mission:scoreboard
    if(words.textContent!==note)words.textContent=note
    ribbon.classList.toggle('hv-live',battle.messageUntil>time)
    ribbon.title=scoreboard+' · '+mission
  }
  function launch(){
    const state=book().view(),leg=state.turns.length
    if(battle||state.pending===null||leg>2||go.disabled)return
    close()
    if(mode!=='pick')init()
    me=hero;identity()
    battle={race:audienceRace(leg,hero),leg,tempo:harborTempo(pace),old:election.rule(),ward:hero===2,plan:null,queue:[],updateBadge:true,notes:{},messageUntil:0,lastFocus:null}
    const face=photo(hero,'',name());face.style.objectPosition=['80%','97%','91%','86%'][hero]
    portrait.replaceChildren(face);ribbon.style.setProperty('--tone',teams[hero].light)
    election.useRule('conquest')
    riverWatch.open(bridges,river,widthAt)
    document.body.dataset.audience='yes'
    const city=teams[hero]
    if(hero===0)for(let j=0;j<6;j++)spawn(city)
    if(hero===1){city.hp+=8;city.max+=8}
    const camp=lastNight()
    if(camp?.choice===0)for(let j=0;j<4;j++)spawn(city)
    if(hero===3||camp?.choice===1){
      const duration=(hero===3?20:0)+(camp?.choice===1?8:0)
      const posts=camps.slice().sort((a,b)=>dist(a,city)-dist(b,city)).slice(0,2)
      for(const p of [mid,...posts])sights.push({x:p.x,y:p.y,r:185,team:me,end:time+duration})
    }
    go.click()
    if(battle.tempo.assist){
      for(const t of teams)if(t.i!==hero)t.think+=battle.tempo.delay
      all();find()
      battle.messageUntil=time+5;battle.lastLine=ui.effect[hero]
      say(ui.goFirst)
    }else say(ui.effect[hero])
    if(camp){
      battle.notes.camp=camp.line.echo
      battle.messageUntil=time+5;battle.lastLine=camp.line.echo
      if(battle.tempo.assist)battle.queue.push(ui.effect[hero])
    }
    hud()
  }
  function abort(){
    if(!battle)return
    const {old}=battle
    riverWatch.clear()
    battle=null;delete document.body.dataset.audience
    counter.hidden=finder.hidden=ribbon.hidden=true;election.useRule(old)
  }
  function crossing(index){
    const inPlan=room.open&&screen==='tandem'
    if(!battle||mode!=='play'||(!panel.open&&!inPlan))return
    const post=riverWatch.bank(teams[me],index)
    if(!post)return
    if(inPlan)close();else panel.close()
    battle.bridge=post;battle.bridgeUntil=time+10
    focusField(post);hud();say(light.here)
  }
  function fireWatch(){
    const first=riverWatch.scan(units,time,me)
    if(!first||battle.notes.beacon)return
    const line=light.awake[hero]
    battle.notes.beacon=line;battle.queue.push(line)
    fx.push({x:first.x,y:first.y,ring:true,life:.65})
    say(light.watch+'  ·  '+line)
  }
  function tick(dt,live,decided){
    if(!battle)return false
    if(battle.ward){
      const foes=units.filter(u=>u.team>=0&&u.team<4&&u.team!==me&&!parley.friends(me,u.team)&&dist(u,teams[me])<150)
      if(foes.length){
        for(const u of foes)u.lock=Math.max(u.lock||0,time+4)
        battle.ward=false;say(ui.aid[2])
      }
    }
    fireWatch()
    const result=battle.race.tick(dt,camps,owner,live,tandemStep(dt))
    if(!decided&&!result)return false
    const won=decided?live[0]?.i===me:result.won
    const saved=book().settle(battle.race.stats(),won,!battle.ward)
    chronicle.capture();chronicle.finish();mode='end'
    abort();clearFieldInput();hud();identity()
    const rows=book().view().turns
    if(!saved)showHome()
    else if(rows.length===3)cinema(rows,false)
    else debrief(rows[rows.length-1])
    return true
  }
  function sync(){
    entry.hidden=mode!=='pick'
    counter.hidden=finder.hidden=ribbon.hidden=!battle
    if(!battle)return
    const race=battle.race,s=race.stats()
    fieldNote(s)
    const score='+'+s.users[me]+'/'+race.goal+' · '+Math.ceil(s.seconds)+ui.sec
    if(counter.textContent!==score){
      counter.textContent=score
      counter.setAttribute('aria-label',ui.ranks+' '+score)
      counter.title=ui.ranks+' · '+teams.map(t=>t.name+' '+s.users[t.i]).join(' / ')
    }
    $('matchGoal').textContent=ui.goal[battle.leg]+' · '+ui.ranks+' '+s.users[me]+'/'+race.goal
  }
  const pause=$('pause').onclick,reset=$('reset').onclick
  $('pause').onclick=()=>{
    pause()
    if(!battle||!panel.open)return
    const box=node('div','hv-table'),s=battle.race.stats()
    box.append(node('strong','',label(ui.goal[battle.leg],Math.ceil(s.seconds)+ui.sec)))
    for(const t of teams.slice().sort((a,b)=>s.users[b.i]-s.users[a.i])){
      const row=node('div','',t.name)
      row.style.color=t.light;row.append(node('b','','+'+s.users[t.i]+' '+ui.user));box.append(row)
    }
    box.append(node('strong','',promiseLabel(battle.leg,s)),node('p','',promises[hero].ask[battle.leg]))
    box.append(node('p','',objective(battle.race,battle.leg)),node('p','',ui.assist+' · '+ui.aid[hero]))
    box.append(node('p','',ui.focus+' · '+ui.focusTip),node('p','',planText()))
    const lit=riverWatch.count(),locations=node('div','hv-locate')
    locations.append(action(light.north,()=>crossing(0)),action(light.south,()=>crossing(1)))
    box.append(node('strong','',label(light.watch,lit+'/4')),node('p','',light.help),locations)
    if(Object.keys(battle.notes).length)detail(box,ui.now+' · '+name(),Object.values(battle.notes).join('\n'))
    $('detail').prepend(box);panel.scrollTop=0
  }
  $('reset').onclick=()=>{
    const pending=!!battle
    reset()
    if(pending){me=hero;identity();showHome()}
  }
  counter.onclick=()=>$('pause').click()
  entry.textContent=ui.storyline
  entry.onclick=()=>{if(mode==='pick'&&!go.disabled){hero=me;identity();showHome()}}
  room.oncancel=e=>{e.preventDefault();if(screen==='picture'&&backTo)backTo();else route()}
  return {isOpen:()=>room.open,active:()=>!!battle,abort,sync,tick,
    marker(g){
      if(battle)riverWatch.badges(g,me,cam.k,time<battle.bridgeUntil?battle.bridge:null)
      if(!battle||!battle.lastFocus||time>=battle.markUntil||!selected.length||aim)return
      const p=battle.lastFocus
      const r=30+(!quiet?.matches?3*Math.sin(time*4):0)
      g.save()
      g.lineWidth=2.5/cam.k;g.strokeStyle='#fff09b'
      g.beginPath();g.arc(p.x,p.y,r,0,2*Math.PI);g.stroke()
      g.fillStyle='#fff09b'
      g.beginPath();g.moveTo(p.x-9,p.y-r-14);g.lineTo(p.x,p.y-r-4)
      g.lineTo(p.x+9,p.y-r-14);g.closePath();g.fill();g.restore()
    },
    rivals:()=>battle?{leg:battle.leg,goal:battle.race.goal,assist:battle.tempo.assist,crossings:riverWatch.positions(),...battle.race.stats()}:null,
    speed:()=>battle?.tempo.speed||1,
    boot(){if(modelWars.riverside)entry.click()},
    paint(g,seen){
      if(!battle)return
      const mark=time<battle.bridgeUntil?battle.bridge:null
      riverWatch.draw(g,me,seen,teams,cam.k,quiet?.matches?0:time,mark)
      drawReachFlags(g,camps,owner,teams,seen,time,!!quiet?.matches,me,cam.k)
    }}

})()
