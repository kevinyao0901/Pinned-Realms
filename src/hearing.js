// A short, untimed court session. Keep this state independent of battle bonds.
const hearings=(()=>{
  const ui=/* TEXT */,files=/* CASES */,letters=/* ECHO */
  const dialog=$('hearing'),entry=$('hearOpen')
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')
  const key='PinnedRealms.appeal.v1.'
  let hero=0,term=null,done=false,seen=[],writing=true,seal=false
  let art=null,last=-100,stage='',receiving=false,picture=''
  function node(tag,cls='',txt=''){
    const el=document.createElement(tag)
    el.className=cls
    if(txt)el.textContent=txt
    return el
  }
  function button(label,action,cls=''){
    const z=node('button',cls,label);z.type='button';z.onclick=action
    return z
  }
  function load(){
    done=false;writing=true;seen=[]
    let saved=[]
    try{
      const data=JSON.parse(localStorage.getItem(key+hero)||'{}')||{}
      if(Array.isArray(data.seen))seen=[...new Set(data.seen.filter(n=>Number.isInteger(n)&&n>=0&&n<5))]
      if(Array.isArray(data.log))saved=data.log.slice(0,8)
      done=data.done===true
      receiving=data.receiving===true
    }catch{writing=false}
    term=openDocket(hero,saved)
    done=done&&term.state().done>=0
  }
  const completed=new Map()
  function campOrders(i){
    if(completed.has(i))return completed.get(i).slice()
    try{
      const packet=JSON.parse(localStorage.getItem(key+i)||'{}')||{}
      let log=packet.done?packet.log:packet.previous
      if(Array.isArray(log)&&log.length===8&&openDocket(i,log).state().done>=0){
        completed.set(i,log.slice())
        return log.slice()
      }
    }catch{}
    return []
  }
  function save(){
    if(done)completed.set(hero,term.log())
    const previous=campOrders(hero)
    try{
      localStorage.setItem(key+hero,JSON.stringify({log:term.log(),seen,done,receiving,previous}))
      writing=true
    }catch{writing=false}
  }
  function leave(){
    art=null;keys.clear();dialog.close()
    modelWars.setRoute('');modelWars.rememberMap(mapSeed,me)
    hud()
  }
  function open(){
    if(mode!=='pick'||go.disabled||dialog.open)return
    clearFieldInput();hero=me;load();seal=false
    if(!picture)picture=$('printSources')?.content?.querySelector('[data-hall]')?.getAttribute('data-src')||''
    modelWars.setRoute('appeal')
    dialog.showModal();lobby()
  }
  function animate(ms,force=false){
    if(!art||!dialog.open||!force&&(reduced?.matches||ms-last<105))return
    last=ms
    const g=art.tile.getContext('2d')
    g.clearRect(0,0,400,336)
    drawExhibit(g,200,168,391,art.index,reduced?.matches?0:ms*.001)
  }
  function sheet(page,heading,caption){
    stage=page;art=null;last=-100
    dialog.dataset.scene=page
    const title=node('div','appeal-title')
    const h=node('h2','',heading);h.id='hearTitle';h.tabIndex=-1
    title.append(node('div','appeal-tag',caption),h)
    const bar=node('div','appeal-bar')
    bar.append(title,button(ui.close,leave,'appeal-close'))
    const root=node('div','appeal-page')
    dialog.replaceChildren(bar,root);dialog.scrollTop=0
    h.focus?.({preventScroll:true})
    return root
  }
  function scene(root){
    if(!picture)return
    const art=button('',()=>panorama(),'appeal-scene')
    const image=node('img');image.alt=ui.alt
    image.onerror=()=>art.remove()
    image.src=picture;art.append(image,node('span','',ui.openArt));root.append(art)
  }
  function panorama(){
    const from=stage
    const root=sheet('art',ui.entry,teams[hero].name)
    const photo=node('img','appeal-full');photo.alt=ui.alt;photo.src=picture
    root.append(photo,button(ui.returnArt,()=>from==='end'?verdict():lobby(),'appeal-primary'))
  }
  function voice(i,txt,who=''){
    const row=node('div','appeal-voice'),col=node('div')
    row.style.setProperty('--realm',teams[i].light)
    col.append(node('strong','',teams[i].name+(who?' · '+who:'')),node('div','',txt))
    row.append(avatar(i),col);return row
  }
  function strip(vals,diff){
    const row=node('div','appeal-stats')
    vals.forEach((v,i)=>{
      const chip=node('div',diff?'change':'')
      const amount=(diff&&v>0?'+':'')+v
      chip.append(node('span','',ui.metrics[i]),node('b',v<0?'minus':diff&&v>0?'plus':'',amount))
      row.append(chip)
    })
    return row
  }
  function shelf(){
    const file=node('details','appeal-shelf')
    file.append(node('summary','',ui.record+' · '+seen.length+'/5'))
    for(const i of seen){
      const row=node('div','appeal-past')
      row.append(node('b','',ui.stories[i]),node('div','',letters.sign[hero][i]))
      file.append(row)
    }
    if(!seen.length)file.append(node('div','appeal-past',ui.blank))
    return file
  }
  function begin(){
    if(!done&&term.state().n&&!confirm(ui.reset))return
    term=openDocket(hero);done=false;seal=false;save();ask()
  }
  function lobby(){
    const s=term.state(),root=sheet('lobby',ui.entry,ui.tag)
    scene(root)
    const card=node('div','appeal-card')
    card.append(voice(hero,ui.intro),node('div','',ui.walk),node('strong','appeal-goal',ui.goal))
    const row=node('div','appeal-controls')
    if(s.n){
      row.append(button(ui.new,begin))
      row.append(button((done?ui.review:ui.resume)+' · '+s.n+'/8',()=>done?verdict():receiving||s.n===8?aftermath():ask(),'appeal-primary'))
    }else row.append(button(ui.begin,begin,'appeal-primary'))
    card.append(row,shelf(),townMail.album(node),node('div','appeal-fine',writing?ui.save:ui.noSave))
    root.append(card)
  }
  function exhibit(index,copy){
    const tile=surface(400,336),row=node('div','appeal-claim'),col=node('div')
    tile.setAttribute?.('aria-hidden','true')
    col.append(node('strong','',files[index].who),node('div','',copy))
    row.append(tile,col);art={tile,index}
    return row
  }
  function ask(){
    const s=term.state(),k=s.index,i=k>>1,card=files[k]
    const root=sheet('case',card.title,(s.n<4?ui.first:ui.second)+' · '+(s.n+1)+'/8')
    receiving=false;save()
    root.append(strip(s.stats))
    const columns=node('div','appeal-grid'),left=node('div','appeal-hearing'),right=node('div','appeal-rulings')
    if(s.echo!=null){
      const note=node('div','appeal-echo')
      note.append(node('b','',ui.echo+' · '),node('span','',letters.echo[i][s.echo]))
      left.append(note)
    }
    left.append(exhibit(k,card.petition),voice(i,card.advice,ui.preside))
    const stamp=button('',()=>{seal=!seal;update()},'appeal-seal')
    const actions=node('div','appeal-options')
    const help=node('details','appeal-shelf')
    help.append(node('summary','',ui.goal),node('div','appeal-past',ui.sealTip+' '+ui.note))
    function update(){
      const can=!!term.forecast(0,true)
      if(!can)seal=false
      stamp.textContent=(seal?ui.unseal:can?ui.seal:ui.sealOff)+' · '+s.seals+'/2'
      stamp.disabled=!can;stamp.setAttribute('aria-pressed',String(seal))
      if(seal)right.dataset.seal='yes'
      else delete right.dataset.seal
      actions.replaceChildren()
      card.choices.forEach((choice,j)=>{
        const result=term.forecast(j,seal)
        const b=button('',()=>{
          if(stage!=='case'||term.state().n!==s.n||!term.rule(j,seal))return
          seal=false;receiving=true;save();aftermath()
        },'appeal-choose')
        b.append(node('strong','',choice.label),strip(result.delta,true))
        actions.append(b)
      })
    }
    right.append(stamp,actions,help);columns.append(left,right);root.append(columns)
    update();animate(0,true)
  }
  function aftermath(){
    const state=term.state(),last=state.last
    if(!last){ask();return}
    const card=files[last.index],pick=card.choices[last.choice]
    const root=sheet('ruling',card.title,ui.outcome+' · '+state.n+'/8')
    root.append(strip(state.stats))
    const inner=node('div','appeal-card')
    inner.append(node('b','appeal-goal',(last.seal?ui.stamp+' · ':'')+pick.label),
      exhibit(last.index,pick.outcome),voice(last.index>>1,pick.aside,ui.aside))
    const row=node('div','appeal-controls')
    row.append(button(ui.undo,()=>{
      if(stage!=='ruling'||done)return
      term.undo();seal=last.seal;ask()
    }),button(state.n===8?ui.finish:ui.next,()=>state.n===8?verdict():ask(),'appeal-primary'))
    inner.append(row);root.append(inner);animate(0,true)
  }
  function verdict(){
    const s=term.state(),e=s.done
    if(e<0)return
    done=true;receiving=false
    if(!seen.includes(e))seen.push(e)
    save()
    const root=sheet('end',ui.stories[e],ui.end+' · '+ui.record+' '+seen.length+'/5')
    scene(root)
    const card=node('div','appeal-card')
    card.append(strip(s.stats),node('div','',ui.lines[e]),voice(hero,letters.sign[hero][e],ui.private))
    const d=node('details','appeal-shelf')
    d.append(node('summary','',ui.review+' · 8/8'))
    const review=openDocket(hero)
    for(const n of term.log()){
      review.rule(n%2,n>=2)
      const a=review.state().last,c=files[a.index],decision=c.choices[a.choice]
      const r=node('div','appeal-past')
      r.append(node('b','',c.title+' · '+decision.label),node('div','',decision.outcome))
      d.append(r)
    }
    const row=node('div','appeal-controls')
    row.append(button(ui.retry,begin),button(ui.close,leave,'appeal-primary'))
    card.append(d,townMail.album(node),row);root.append(card)
  }
  entry.textContent=ui.short;entry.title=ui.entry
  entry.onclick=open
  dialog.oncancel=e=>{e.preventDefault();leave()}
  return {isOpen:()=>!!dialog.open,open,animate,campOrders,caseTitle:id=>files[id].title}
})()
