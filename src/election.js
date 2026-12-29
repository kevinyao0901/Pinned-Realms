// An alternate route to victory for free battles. The public tally never
// reveals enemy headcounts, locations or which outposts they control.
const election=(()=>{
  const ui=/* TEXT */,quotes=/* STORY */,rules=['standard','rush','conquest']
  const entry=$('ballotRules'),badge=$('ballotBadge'),detail=$('detail')
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')
  const free=()=>mode==='play'&&!academy.active()&&!campaign.active()&&!daily.active()
  let rule=typeof modelWars!=='undefined'&&rules.includes(modelWars.rule)?modelWars.rule:rules[0]
  let poll=makeBallot(rule),started=false,forewarned=false,first=[],half=[],illustration=null,last=-100
  const state=()=>poll.s
  const format=n=>[Math.floor(n/60),Math.floor(n%60)].map(x=>String(x).padStart(2,'0')).join(':')
  const secs=n=>Math.floor(n+.000001)+ui.time
  const current=()=>poll.s.leader>=0?poll.s.leader:me
  const result=()=>poll.s.winner
  function node(tag,cls,txt){
    const el=document.createElement(tag);el.className=cls
    if(txt)el.textContent=txt
    return el
  }
  function reset(){
    poll=makeBallot(rule);started=forewarned=false;first=[];half=[]
    badge.hidden=true;illustration=null;last=-100
  }
  function report(text){
    if(!plot)return
    broadcasts.unshift([format(time),ui.name,[me,text]]);unread++
  }
  function update(dt){
    const s=poll.s
    if(time<s.start-10)return
    if(!forewarned){
      forewarned=true
      report(quotes[me].open);say(plot?quotes[me].open:ui.name+' · '+ui.wait+' 10'+ui.time)
    }
    if(time<s.start)return
    if(!started){
      started=true
      chronicle.event('ballot',-1);say(ui.name+' · '+ui.open)
    }
    poll.update(time,dt,camps,units,mid)
    const i=s.active
    if(i<0)return
    if(!first[i]){
      first[i]=true
      chronicle.event('firstVote',i)
      if(i===me){
        report(quotes[me].lead)
        say(plot?quotes[me].lead:teams[i].name+' · '+ui.first)
      }
    }
    if(!half[i]&&s.support[i]>=s.goal/2){
      half[i]=true
      chronicle.event('halfVote',i)
      if(i!==me)report(quotes[me].warn)
      say(i!==me&&plot?quotes[me].warn:teams[i].name+' · '+ui.half)
    }
  }
  function finish(){
    const i=result()
    chronicle.event('elected',i)
    if(i===me)bond(me,5,ui.secured,'election')
    return ui.after+' · '+teams[i].name+' · '+ui.end+' · '+format(time)
  }
  function epilogue(){
    const i=result()
    if(i<0)return
    const block=node('div','vote-result'),banner=node('div','vote-row')
    const tile=surface(148,168)
    drawBallot(tile.getContext('2d'),74,154,126,0,teams[i].light,1,false)
    banner.append(tile,node('strong','',ui.name+' · '+teams[i].name+' · '+ui.end))
    block.append(banner)
    if(plot){
      const line=node('div','vote-row')
      line.append(avatar(me),node('span','',quotes[me][i===me?'won':'lost']))
      block.append(line)
    }
    ballotPrints.award(me,i,block,plot)
    detail.prepend(block)
  }
  function updateLabel(){
    entry.textContent=ui.entry+' · '+ui.names[rules.indexOf(rule)]
    entry.title=ui.label
  }
  function info(){
    const s=poll.s
    if(time<s.start)return ui.wait+' '+secs(Math.ceil(s.start-time))
    if(s.active>=0)return teams[s.active].name+' · '+ui.building
    if(s.contested)return ui.busy
    if(s.leader<0)return ui.standby
    return teams[s.leader].name+' · '+(s.posts[s.leader]<s.needed||!s.troops[s.leader]?ui.fading:ui.stop)
  }
  function sync(){
    const s=poll.s
    entry.hidden=mode!=='pick'
    const visible=free()&&!aim&&time>=s.start-10
    badge.hidden=!visible
    if(!visible)return
    const i=s.leader
    const label=ui.vote+' · '+(i<0?time<s.start?secs(Math.ceil(s.start-time)):ui.standby:
      teams[i].name+' '+Math.floor(s.support[i])+'/45')
    if(badge.textContent!==label){
      badge.textContent=label
      badge.style.setProperty('--realm',teams[i]?.light||'#ffdc95')
      badge.style.setProperty('--fill',(i<0?0:100*s.support[i]/s.goal)+'%')
      badge.classList.toggle('vote-threat',i>=0&&i!==me&&s.support[i]>=s.goal/2)
    }
  }
  function draw(){
    const s=poll.s
    if(!free()||!s.open)return
    const i=s.leader
    const w=cam.k<.85?42:62
    drawBallot(c,mid.x+61,mid.y-28,w,reduced?.matches?0:time,teams[i]?.light||'#ffdc95',
      i<0?0:s.support[i]/s.goal,s.contested)
  }
  function animate(ms,force=false){
    if(!illustration||!panel.open||!detail.contains?.(illustration))return
    if(!force&&(reduced?.matches||ms-last<92))return
    const s=poll.s,g=illustration.getContext('2d'),i=current()
    last=ms;g.clearRect(0,0,228,242)
    if(mode==='pick'&&rule==='conquest'){
      g.save();g.translate(-14,48);g.scale(1.6,1.6);drawModeArt(g,0,ms*.001);g.restore()
      return
    }
    drawBallot(g,114,224,186,ms*.001,teams[i].light,mode==='pick'?.72:s.support[i]/s.goal,s.contested)
  }
  function board(){
    const b=node('div','vote-board'),row=node('div','vote-top'),brief=node('div','vote-brief')
    illustration=surface(228,242);illustration.setAttribute?.('aria-hidden','true')
    brief.append(node('strong','',mode==='pick'?ui.prompt:info()),node('div','',ui.goal))
    row.append(illustration,brief);b.append(row);detail.append(b);animate(0,true)
    return b
  }
  function options(){
    if(mode!=='pick'||go.disabled)return
    clearFieldInput();show(ui.entry,'')
    const b=board(),group=node('div','vote-options')
    const brief=b.querySelector('.vote-brief'),desc=node('div','vote-guide')
    function refreshGoal(){
      const military=rule==='conquest'
      brief.replaceChildren(node('strong','',military?ui.names[2]+' · '+ui.times[2]:ui.prompt),
        node('div','',military?ui.conquest:ui.goal))
      desc.textContent=(military?ui.march:ui.sub)+' '+ui.lock
      animate(0,true)
    }
    const buttons=rules.map((key,i)=>{
      const btn=node('button','')
      btn.append(node('b','',ui.names[i]),node('span','',ui.times[i]))
      btn.setAttribute('aria-pressed',String(rule===key))
      btn.onclick=()=>{
        const image=illustration
        rule=key;reset();illustration=image;updateLabel();refreshGoal();hud()
        if(typeof modelWars!=='undefined')modelWars.setRule(rule)
        buttons.forEach((x,n)=>x.setAttribute('aria-pressed',String(n===i)))
      }
      group.append(btn);return btn
    })
    b.append(group,desc);refreshGoal()
    league.entry(b)
    homecoming.settings(b)
    muster.entry(b)
    lookout.settings(b)
    lamps.settings(b)
    ballotPrints.link(b)
    citadels.describe(b)
    $('back').textContent=ui.cancel
    buttons[rules.indexOf(rule)].focus?.({preventScroll:true})
  }
  function mobileGroup(){
    return mine().filter(u=>!u.hold&&u.hp>0&&!(u.lock>time)&&!watch.sprint(u)&&u.mail==null)
      .sort((a,b)=>dist(a,mid)-dist(b,mid)).slice(0,9)
  }
  function inspect(){
    const s=poll.s
    if(!free()||rule==='conquest')return
    if(panel.open)panel.close()
    clearFieldInput(true);show(ui.name,'')
    const b=board()
    if(s.open){
      const meter=node('div','vote-meters')
      for(const t of teams){
        const i=t.i,row=node('div','vote-score'),bar=node('div','')
        row.style.setProperty('--realm',t.light)
        bar.style.setProperty('--fill',(100*s.support[i]/s.goal)+'%')
        row.append(node('b','',t.name+(i===s.active?' ↑':'')),bar,node('span','',secs(s.support[i])+' / 45'))
        meter.append(row)
      }
      b.append(meter,node('strong','vote-facts',ui.sites+' '+s.posts[me]+'/'+s.needed+'   ·   '+ui.throne+' '+s.troops[me]+'/'+s.quorum))
    }
    const actions=node('div','vote-actions')
    const see=node('button','',ui.find)
    see.onclick=()=>{panel.close();focusField(mid);hud()}
    const group=mobileGroup(),send=node('button','')
    send.disabled=!group.length
    send.append(node('b','',ui.order),node('span','',group.length+' '+ui.units))
    send.onclick=()=>{
      if(!free()||!panel.open||!group.length)return
      panel.close()
      order(group,{x:mid.x,y:mid.y,team:4})
      selected=selected.filter(u=>!group.includes(u))
      focusField(mid);fx.push({...mid,life:.55,ring:true})
      say(ui.order+' · '+group.length)
      chronicle.event('delegate',me,String(group.length),4)
      hud()
    }
    actions.append(see,send)
    b.append(actions,node('div','vote-guide',ui.rule+' '+ui.note))
    see.focus?.({preventScroll:true})
  }
  const prior=$('pause').onclick
  $('pause').onclick=()=>{
    prior()
    if(!free()||!panel.open||rule==='conquest')return
    const b=node('button','vote-pause',ui.name+' · '+info())
    b.onclick=inspect;detail.prepend(b)
  }
  entry.onclick=options;badge.onclick=inspect;updateLabel()
  return {useRule(key){rule=rules.includes(key)?key:rules[0];reset();updateLabel()},reset,state,result,update,finish,epilogue,sync,draw,animate,inspect,rule:()=>rule}
})()
