// Build a private scorecard from public game fields. No network image, account
// name, chat history, device identifier or local save is included.
function drawRealmPoster(g,labels,hero,detail,quote,teamNames){
  const match=detail.match,daily=detail.daily,isCup=!!detail.rows&&!match
  const rows=detail.rows,me=isCup?rows.find(r=>r.id===hero):null
  const accents=['#81d1ff','#ecf7fa','#ffb391','#dcb0ff'],champ=accents[hero]
  const gold='#ffd98b',ivory='#fff4d9',pale='#bccee0'
  const font='system-ui,"Microsoft YaHei",sans-serif'
  const display='Georgia,"Songti SC",serif'
  function line(x,y,w,color,height=2){g.fillStyle=color;g.fillRect(x,y,w,height)}
  function type(value,x,y,size,color=ivory,align='left',weight=600,face=font,cap=950){
    g.font=weight+' '+size+'px '+face;g.textAlign=align;g.fillStyle=color;g.textBaseline='middle'
    g.fillText(String(value),x,y,cap)
  }
  function diamond(x,y,r,color){
    g.save();g.translate(x,y);g.rotate(Math.PI/4);line(-r,-r,2*r,color,2*r);g.restore()
  }
  function separator(y){
    line(80,y,425,'#b18e57');line(575,y,425,'#b18e57')
    for(let j=-1;j<=1;j++)diamond(540+18*j,y,j===0?7:3,gold)
  }
  function paragraph(msg,y,max,width=746){
    g.font='500 30px '+font
    const words=msg.includes(' ')?(msg.match(/\S+\s*/g)||[]):Array.from(msg)
    const lines=[]
    let current=''
    for(const part of words){
      if(current&&g.measureText(current+part).width>width){
        lines.push(current.trim());current=''
      }
      current+=part
    }
    if(current)lines.push(current.trim())
    const limit=Math.min(max,lines.length)
    for(let j=0;j<limit;j++){
      const s=j===limit-1?lines.slice(j).join(' '):lines[j]
      type(s,240,y+42*(j-(limit-1)/2),30,'#dce6ed','left',500,font,width)
    }
  }
  g.save()
  const sky=g.createLinearGradient(0,0,0,1440)
  sky.addColorStop(0,'#1a3647');sky.addColorStop(.4,'#132535');sky.addColorStop(1,'#091829')
  line(0,0,1080,sky,1440)
  const light=g.createRadialGradient(540,389,15,540,389,670)
  light.addColorStop(0,champ+'3e');light.addColorStop(1,champ+'00')
  line(0,0,1080,light,790)
  g.save();g.translate(540,360)
  for(let j=0;j<72;j++){
    g.rotate(Math.PI/36)
    line(-1,-245,2,'#d5b26544',j%3?14:28)
  }
  g.restore()
  for(let i=0;i<65;i++){
    const x=69+(i*331)%942,y=176+Math.round(Math.sin(i*1.33)**2*397)
    diamond(x,y,1.7+i%3,i%3?'#ecdbab66':'#fff1caad')
  }
  for(let i=0;i<2;i++){
    g.strokeStyle=i?'#bd955774':'#d2a561';g.lineWidth=i?1.6:3
    const m=i?43:32;g.strokeRect(m,m,1080-2*m,1440-2*m)
  }
  for(const x of [38,1042])for(const y of [38,1402]){diamond(x,y,12,gold);diamond(x,y,7,'#4d3952')}
  type(labels.title,78,103,64,ivory,'left',700,display,512)
  type(match?match.words.title:isCup?labels.dispatch:daily?daily.daily:labels.record,1002,104,32,gold,'right',650,font,392)
  if(match){
    g.save();g.translate(278,164);g.scale(.582,.582)
    paintCouncil(g,match.board,match.view,-1,false,null,0,true)
    g.strokeStyle=gold;g.lineWidth=4;g.strokeRect(0,0,900,680);g.restore()
    for(const side of [-1,1]){
      drawWarFort(g,540+side*362,403,hero,champ,0)
    }
  }
  else if(isCup&&typeof drawLeagueCup==='function')drawLeagueCup(g,540,351,340,.7,detail.tint||accents[me.rank===1?hero:rows[0].id])
  else{
    for(const i of [0,1,2,3])if(i!==hero){
      const index=i>hero?i-1:i
      drawMusterPawn(g,244+index*296,index===1?219:365,72,i,1.8,false)
    }
    drawMusterPawn(g,540,389,133,hero,1.3,true)
  }
  const result=match?(match.view.ended.won?match.words.victory:match.words.loss):isCup?(me.rank===1?labels.won:'#'+me.rank+' · '+me.score+' '+labels.sum):
    daily?detail.points+' / 1000':(detail.attempts===3?labels.master:labels.retry)
  type(teamNames[hero]+'  ·  '+result,540,602,53,champ,'center',700,display,910)
  separator(669)
  if(match){
    const {view,words}=match
    type(words.turns+'  '+view.turn+'/9',80,721,29,pale)
    type(view.ended.throne?words.champ:words.byFavor,997,721,29,gold,'right')
    const xs=[91,463,634,796,949]
    const fields=[labels.heroes,words.land,words.men,words.throneLabel,words.scores]
    fields.forEach((s,i)=>type(s,xs[i],784,25,pale,i===0?'left':'center',600,font,142))
    for(const [j,row] of view.stats.entries()){
      const y=847+j*65,victory=view.ended.winners.includes(row.id)
      if(victory)line(77,y-29,926,gold+'21',58)
      const values=[(victory?'♛  ':'')+teamNames[row.id],row.land,row.army,row.run,row.points]
      values.forEach((value,i)=>type(value,xs[i],y,34,i===0?accents[row.id]:i===4?gold:ivory,i===0?'left':'center'))
    }
  }
  else if(isCup){
    type(labels.map+'  '+detail.seed,80,721,29,pale)
    type(labels.first+'  '+me.firsts,1000,721,29,gold,'right')
    const cols=[110,178,536,670,804,948]
    const titles=['#',labels.heroes,...labels.rounds,labels.sum]
    titles.forEach((s,i)=>type(s,cols[i],784,26,pale,i===1?'left':'center'))
    rows.forEach((r,j)=>{
      const y=847+j*65
      if(r.id===hero)line(77,y-29,926,champ+'19',58)
      const values=[r.rank,teamNames[r.id],...r.legs,r.score]
      values.forEach((value,i)=>type(value,cols[i],y,34,i===1?accents[r.id]:i===5?gold:ivory,i===1?'left':'center'))
    })
  }else{
    type(daily?detail.day:labels.practice,82,734,35,gold)
    type(daily?daily.shift:labels.tries+'  '+detail.attempts,998,734,33,pale,'right')
    const stats=daily?[daily.points,daily.correct,daily.streak]:labels.orders
    stats.forEach((name,i)=>{
      const y=834+95*i
      line(78,y-38,924,'#a5bdd810',76);diamond(122,y,11,champ)
      type(name,171,y,36,ivory);type(daily?[detail.points,detail.hits+' / 8',detail.longest][i]:labels.stamp+'  ✓',963,y,34,gold,'right')
    })
  }
  separator(1114)
  drawMusterPawn(g,149,1214,57,hero,.81,false)
  paragraph(quote,1212,4)
  line(81,1311,918,'#d9be9952')
  type(labels.at+'   kevinyao0901.github.io/Pinned-Realms/',540,1356,30,gold,'center',600,font,905)
  g.restore()
}
function seasonSouvenir(labels,hero,detail,quote,names){
  const card=document.createElement('details')
  card.className='realm-print'
  const head=document.createElement('summary')
  head.textContent=labels.action
  card.append(head)
  card.ontoggle=()=>{
    if(!card.open||card.children.length>1)return
    const caption=document.createElement('p')
    try{
      const canvas=document.createElement('canvas')
      canvas.width=1080;canvas.height=1440
      drawRealmPoster(canvas.getContext('2d'),labels,hero,detail,quote,names)
      const src=canvas.toDataURL('image/png')
      if(!src.startsWith('data:image/png'))throw Error('No encoder')
      const picture=document.createElement('img'),download=document.createElement('a')
      picture.src=src;picture.alt=labels.picture+' · '+names[hero]
      download.textContent=labels.save
      download.href=src;download.download='Model-Wars-'+names[hero]+'-'+(detail.match?'Council':detail.rows?'League':detail.daily?'Orders-'+detail.day:'Muster')+'.png'
      caption.textContent=labels.notes;card.append(picture,download)
    }catch{caption.textContent=labels.denied}
    card.append(caption)
    card.scrollIntoView?.({block:'nearest'})
  }
  return card
}
