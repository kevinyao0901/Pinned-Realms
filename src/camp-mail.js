// After court, read dispatches in the existing Chat. No extra HUD button.
const townMail=(()=>{
  const text=/* TOWN */,ui=/* INBOX */
  const key='PinnedRealms.townMail.v1'
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')
  const readBack=()=>{
    try{
      const list=JSON.parse(localStorage.getItem(key)||'[]')
      if(Array.isArray(list))return [...new Set(list.filter(n=>Number.isInteger(n)&&n>=0&&n<16))]
    }catch{}
    return []
  }
  let archive=readBack(),current=null,last=null,checkAt=0
  function begin(){
    last=null;current=null;checkAt=0
    if(!plot||campaign.active()||academy.active()||daily.active())return
    const packet=hearings.campOrders(me)
    const book=makeTownBook(me,packet,mapSeed,archive)
    if(book.complete())current=book
  }
  function update(){
    if(!current||current.full()||!plot||mode!=='play'||time<checkAt)return
    checkAt=time+.45
    const troops=mine(),t=teams[me]
    const triggers=[
      troops.some(u=>Math.abs(u.x-river(u.y))<185),
      troops.filter(u=>u.walk&&!u.hold).length>=8,
      camps.some(p=>p.owner===me),
      troops.filter(u=>u.hold&&u.dig>=2).length>=3,
      climate===1,
      troops.some(u=>u.hp<4),
      sights.some(s=>s.team===me&&s.end>time)||troops.some(u=>dist(u,t)>630),
      troops.some(u=>(u.x-river(u.y))*(t.x-river(t.y))<0)
    ]
    const mail=current.sample(time,triggers)
    if(!mail)return
    const {id,choice}=mail,side=id>>1
    const stamp=[Math.floor(time/60),Math.floor(time%60)].map(n=>String(n).padStart(2,'0')).join(':')
    broadcasts.unshift([stamp,ui.name,[side,text[id][choice]]]);unread++
    chronicle.event('campMail',side,hearings.caseTitle(id))
    const anchor=t.hp?t:troops[0]
    if(anchor)last={x:anchor.x,y:anchor.y,side,when:time}
    if(mail.fresh){
      archive=current.archive()
      try{
        archive=[...new Set([...readBack(),...archive])].sort((a,b)=>a-b)
        localStorage.setItem(key,JSON.stringify(archive))
      }catch{}
    }
  }
  function draw(){
    if(!last||!plot||mode!=='play'||last.when+4<=time)return
    const anchor={x:last.x,y:last.y}
    drawPaperCourier(c,anchor,time-last.when,teams[last.side].light,!!reduced?.matches)
  }
  function album(node){
    const box=node('details','appeal-shelf')
    box.append(node('summary','',ui.name+' · '+archive.length+'/16'))
    const lead=node('div','appeal-past',ui.help)
    box.append(lead)
    for(let i=0;i<8;i++){
      const block=node('div','appeal-past'),title=hearings.caseTitle(i)
      block.append(node('b','',title+' · '+ui.when[i]))
      for(let j=0;j<2;j++){
        const n=i*2+j
        if(archive.includes(n))block.append(node('div','',text[i][j]))
        else block.append(node('div','appeal-locked',ui.sealed+' · '+(j+1)))
      }
      box.append(block)
    }
    return box
  }
  return {begin,update,draw,album}
})()
