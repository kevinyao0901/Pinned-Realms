// The Gazette uses one unchanging issue per attempt, even across midnight.
// It deliberately does not call the free-battle ending or campaign save path.
const daily=(()=>{
  const ui=/* TEXT */,stories=/* STORY */,limit=90,early=55
  const menu=$('dailySheet'),badge=$('dailyBadge'),entry=$('dailyRun'),look=$('dailyLook')
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')
  const before={hero:0,issue:null}
  let run=null,last=-100,stars=0,writable=true
  const modeRoute=on=>{if(typeof modelWars!=='undefined')modelWars.setRoute(on?'daily':'')}
  const bind=(id,s)=>{$(id).textContent=s}
  const done=()=>run?.at!=null
  const clockText=n=>Math.ceil(Math.max(0,n)-1e-6)+ui.hour
  const medals=n=>'★'.repeat(n)+'☆'.repeat(3-n)
  const issue=()=>run?.issue??before.issue,hero=()=>run?me:before.hero
  const marks=()=>[done(),done()&&run.at<=early+1e-6,done()&&time>=limit-1e-6&&teams[me].hp>0]
  function progress(){
    if(done())return ui.hold
    if(run.issue.task===0)return ui.tasks[0]+' 0/1'
    if(run.issue.task===1)return ui.tasks[1]+' '+camps.filter(p=>p.owner===me).length+'/2'
    return ui.tasks[2]+' '+Math.min(8,Math.floor(throneSeconds+1e-6))+'/8'
  }
  function refresh(){
    badge.hidden=mode!=='pick'&&(!run||mode!=='play')
    if(badge.hidden)return
    const pick=mode==='pick'
    badge.classList.toggle('daily-live',!pick)
    badge.classList.toggle('daily-safe',!pick&&done())
    const label=pick?(document.body?.classList?.contains('mobile')?ui.short:ui.name):clockText(limit-time)
    const hint=pick?ui.time:progress()
    if($('dailyLabel').textContent!==label)bind('dailyLabel',label)
    if($('dailyMeter').textContent!==hint)bind('dailyMeter',hint)
    badge.title=pick?ui.press:ui.objective[run.issue.task]
  }
  function animate(ms){
    if(!menu.open||document.hidden||ms>0&&(reduced?.matches||ms-last<60))return
    const g=$('dailyPrint').getContext('2d')
    last=ms;g.setTransform(2,0,0,2,0,0)
    paintGazette(g,issue().task,hero(),ms/1000,stars)
  }
  function render(){
    const {task,date,day}=issue(),i=hero(),t=teams[i],story=stories[i][task],end=mode==='end'
    const seals=marks(),score=seals.filter(Boolean).length
    const best=dayBook.best(day,i)
    stars=run?score:best
    menu.style.setProperty('--daily-ink',t.dark)
    menu.style.setProperty('--daily-tint',t.light)
    bind('dailyName',ui.name);bind('dailyDate',date)
    bind('dailyExit',end?ui.desk:ui.close)
    bind('dailyBy',t.name+'   /   '+names[i]);bind('dailyTitle',story.title)
    bind('dailyLetter',end?(done()?story.success:story.miss):story.brief)
    avatar(i,$('dailyPortrait'))
    const select=$('dailySelect');select.hidden=!!run;select.replaceChildren()
    if(!run)for(const candidate of teams){
      const b=document.createElement('button'),record=document.createElement('small')
      b.style.setProperty('--party',candidate.light)
      b.setAttribute?.('aria-pressed',String(candidate.i===i))
      b.textContent=candidate.name;record.textContent=medals(dayBook.best(day,candidate.i))
      b.append(record);b.onclick=()=>{before.hero=candidate.i;render();select.children[candidate.i]?.focus?.({preventScroll:true})}
      select.append(b)
    }
    const objective=ui.objective[task]
    bind('dailyGoal',end?(done()?ui.success:ui.miss)+' · '+ui.paid+' '+score+'/3':objective+'  ·  '+(run?clockText(limit-time):ui.time))
    bind('dailyTip',end?objective+' · '+(teams[me].hp?ui.ended:ui.fail)+(done()?' · '+ui.done+' '+clockText(run.at):''):ui.guide[task])
    bind('dailyRules',end?ui.map+' #'+mapSeed+'   ·   '+ui.best+' '+medals(best):ui.rules)
    const row=$('dailySeals');row.replaceChildren();row.hidden=!run
    if(run)for(const [j,s] of [ui.taken,ui.speed,ui.survive].entries()){
      const tag=document.createElement('span');tag.className=seals[j]?'stamped':''
      tag.textContent=(seals[j]?'★ ':'☆ ')+s;row.append(tag)
    }
    const week=$('dailyWeek')
    week.hidden=!!run&&!end;week.replaceChildren()
    if(!week.hidden){
      const header=document.createElement('b')
      header.textContent=ui.seven;week.append(header)
      for(const [j,n] of dayBook.week(day).entries()){
        const leaf=document.createElement('span')
        const shortDate=new Date((day+j-6)*86400000).toISOString().slice(5,10)
        leaf.className=n?'active':'';leaf.textContent=n?'★'+n:'·'
        leaf.title=shortDate+'  '+n+'/3';leaf.setAttribute?.('aria-label',leaf.title)
        week.append(leaf)
      }
    }
    look.hidden=!run||end
    look.textContent=done()?ui.home:ui.focus
    entry.textContent=end?ui.again:run?ui.resume:ui.accept+'   ·   '+t.name
    bind('dailyNotice',!writable?ui.storage:run?ui.reset:ui.desc)
    if(!menu.open)menu.showModal()
    menu.scrollTop=0;last=-100;animate(0)
  }
  function open(){
    if(menu.open||go.disabled||!mapSeed||campaign.active()||(!run&&mode!=='pick'))return
    if(!run){before.issue=dayBook.issue();before.hero=me}
    modeRoute(true)
    keys.clear();drag=panning=null
    render()
  }
  function close(){
    menu.close()
    if(mode==='end'){init();return}
    if(!run)modeRoute(false)
    hud()
  }
  function begin(){
    if(!menu.open)return
    if(mode==='play'){close();return}
    if(!run&&dayBook.issue().day!==before.issue.day){
      before.issue=dayBook.issue();render();bind('dailyNotice',ui.expired);return
    }
    const data=issue(),map=run?mapSeed:data.seed
    me=hero();menu.close()
    if(run||map!==mapSeed)init(map)
    else hud()
    run={issue:data,at:null,look:0}
    modeRoute(true)
    go.click()
  }
  function locate(){
    if(!run||mode!=='play')return
    close()
    let p
    if(!done()){
      if(run.issue.task===0)p=ferry.next()
      else if(run.issue.task===1){
        const posts=camps.filter(p=>p.owner!==me).sort((a,b)=>dist(a,teams[me])-dist(b,teams[me]))
        p=posts[run.look++%posts.length]
      }else p=mid
    }
    if(p)focusField(p)
    else $('home').click()
  }
  function step(){
    const task=run.issue.task
    if(!done()&&(task===0?ferry.received()>0:task===1?camps.filter(p=>p.owner===me).length>=2:throneSeconds>=8-1e-6)){
      run.at=time
      say('★ '+ui.success+' · '+ui.hold)
    }
    if(teams[me].hp&&time<limit-1e-6)return
    time=Math.min(time,limit)
    mode='end';postGame=true;selected=[];aim=false;targets=[]
    const score=marks().filter(Boolean).length
    writable=dayBook.record(run.issue.day,me,score)
    hud();open()
  }
  const help=$('help').onclick
  $('help').onclick=()=>{
    help()
    const note=document.createElement('p')
    note.textContent=ui.name+' · '+ui.desc+' '+ui.rules+' '+ui.reset
    $('detail').prepend(note)
  }
  const pause=$('pause').onclick
  $('pause').onclick=()=>{
    pause()
    if(!run||!panel.open||mode!=='play')return
    const note=document.createElement('p')
    note.textContent=ui.name+' · '+progress()+' · '+ui.objective[run.issue.task]+' · '+clockText(limit-time)
    $('detail').prepend(note)
  }
  menu.oncancel=e=>{e.preventDefault();close()}
  badge.onclick=open;entry.onclick=begin;look.onclick=locate;$('dailyExit').onclick=close
  return {open,animate,hud:refresh,step,reset:()=>{run=null},active:()=>!!run,isOpen:()=>!!menu.open}
})()
