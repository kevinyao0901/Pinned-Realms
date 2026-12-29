// The academy uses the match's own map, troops, pathfinding and Hold timer.
// It never runs rival turns, recruitment, supply, story or trust progression.
const academy=(()=>{
  const ui=/* TEXT */,start=$('lessonStart'),box=$('medalBox'),room=$('classroom')
  let active=false,stage=0,focus,flag,detail=[],posted=[],bad='',until=0,medalAt=-100
  function reset(){
    if(box.open)box.close()
    active=false;stage=0;detail=[];posted=[];bad='';until=0
    room.hidden=true;start.hidden=false
    $('hold').disabled=false
    if(document.body?.dataset)delete document.body.dataset.lesson
  }
  function fieldSite(){
    const base=teams[me],heading=base.x<mid.x?1:-1
    const desired={x:base.x+heading*336,y:base.y+(base.y<mid.y?90:-90)}
    const spots=[]
    for(let x=206;x<W-190;x+=64){
      if((base.x<mid.x)!==(x<mid.x))continue
      for(let y=152;y<H-130;y+=52)spots.push({x,y})
    }
    spots.sort((p,q)=>dist(p,desired)-dist(q,desired))
    // Pick a level patch large enough for both squads and a straight lane.
    // Keep a clear margin even when the generated map has a tributary.
    let best=null,score=Infinity
    for(const p of spots){
      let penalty=0
      for(const site of [...teams,...camps,...passes,mid]){
        if(Math.abs(p.x-site.x)<220&&Math.abs(p.y-site.y)<146)penalty+=12
      }
      if(penalty>=score)continue
      for(let x=-156;x<=156&&penalty<score;x+=13){
        for(let y=-78;y<=78;y+=13){
          if(cells[index(p.x+x,p.y+y)].wall){penalty+=100;break}
        }
      }
      if(penalty<score){score=penalty;best=p}
      if(score===0)break
    }
    return best
  }
  function open(){
    if(mode!=='pick'||go.disabled||active)return
    if(panel.open)panel.close()
    drillTouchReset?.()
    if(pan)$('pan').click()
    focus=fieldSite()
    const mark=snap({x:focus.x+109,y:focus.y+12})
    flag={x:mark.x,y:mark.y}
    units=mine().slice(0,8)
    units.forEach((u,j)=>{
      const p=snap({x:focus.x-128+(j%2)*39,y:focus.y+(j<4?-61:30)+((j>>1)&1)*32})
      u.x=p.x;u.y=p.y;u.left=false;hold(u,false)
    })
    if(typeof modelWars!=='undefined')modelWars.setRoute('practice')
    keys.clear();drag=panning=null;selected=[];fx=[];time=0;plot=false
    mode='play';active=true;stage=0;start.hidden=true;room.hidden=false
    charts.hud();daily.hud()
    if(document.body?.dataset)document.body.dataset.lesson='yes'
    // Reserve an obviously lit training lane even in maps with distant forts.
    sights=[{...focus,r:243,end:Infinity,team:me,lesson:true}]
    avatar(me,$('lessonFace'))
    hud();focusField(focus);sync()
  }
  function leave(play=false,again=false){
    if(!active)return
    drillTouchReset?.()
    init(mapSeed)
    if(again)open()
    else if(play)go.click()
  }
  function hint(text){
    bad=text;until=time+2.4;sync()
  }
  function inside(u){return detail.includes(u)&&dist(u,flag)<57}
  function march(p){
    if(stage===2){
      if(dist(p,flag)<65)order(detail,{...flag,team:me})
      return false
    }
    if(stage>=3)return false
    if(!selected.length){hint(ui.missing);return false}
    if(dist(p,flag)>58&&!(Math.abs(p.x-flag.x)<44&&p.y>flag.y-68&&p.y<flag.y)){
      hint(ui.wrong);return false
    }
    detail=selected.slice()
    order(detail,{...flag,team:me})
    selected=[];stage=2;bad='';fx.push({...flag,life:.55,ring:true})
    hud();return true
  }
  function guard(){
    if(stage!==3)return
    posted=selected.filter(inside)
    if(!posted.length){hint(ui.outside);return}
    for(const u of posted)hold(u,true)
    selected=[];stage=4;bad=''
    hud()
  }
  function finish(){
    stage=5;medalAt=-100
    $('meritVoice').textContent=teams[me].name+'  '+ui.answer[me]
    drag=null;drillTouchReset?.();keys.clear()
    box.showModal();box.scrollTop=0;animate(0)
  }
  function step(dt){
    if(box.open||document.hidden)return
    time+=dt;groupUnits()
    for(const u of units)act(u,dt)
    fx=fx.filter(f=>(f.life-=dt)>0)
    if(stage===2&&detail.some(inside)){stage=3;bad='';selected=[];hud()}
    if(stage===4&&posted.every(dug))finish()
  }
  function sync(){
    start.hidden=mode!=='pick'
    if(!active)return
    if(stage===0&&selected.length)bad=''
    if(stage<2)stage=selected.length?1:0
    const mobile=!!drillTouchReset
    const has=selected.some(inside),ready=stage===3&&has
    const label=stage===0?ui.select:stage<3?ui.move:ui.hold
    const desc=[
      (mobile?(pan?ui.selecting:ui.mobile):ui.desktop),
      selected.length+ui.send,ui.wait,
      ready?ui.ready:mobile?ui.again:ui.againPC,ui.dig,ui.done
    ][stage]
    const stepNumber=stage===0?1:stage<3?2:3
    const mark=teams[me].name+'   ·   '+stepNumber+'/3   '+label
    const line=bad&&time<until&&!ready?bad:desc
    if($('lessonName').textContent!==mark)$('lessonName').textContent=mark
    if($('lessonMessage').textContent!==line)$('lessonMessage').textContent=line
    $('hold').disabled=!ready
    $('hold').classList.toggle('lesson-ready',ready)
    $('msg').textContent=''
  }
  function boxGuide(group){
    const a=Math.min(...group.map(u=>u.x))-25,b=Math.min(...group.map(u=>u.y))-26
    const w=Math.max(...group.map(u=>u.x))+25-a,h=Math.max(...group.map(u=>u.y))+25-b
    c.save();c.strokeStyle='#afffee';c.lineWidth=2/cam.k;c.setLineDash([9,6])
    c.lineDashOffset=-time*27;c.strokeRect(a,b,w,h)
    c.fillStyle='#95f9ea21';c.fillRect(a,b,w,h)
    c.setLineDash([])
    const k=Math.min(1,(time%2.8)*.56)
    c.beginPath();c.arc(a+k*w,b+k*h,5/cam.k,0,2*PI)
    c.fillStyle='#edfff9';c.fill();c.restore()
  }
  function draw(){
    if(!active)return
    const progress=stage>=4?Math.min(1,posted[0].dig/2):0
    drawTrainingFlag(c,flag.x,flag.y,time,progress,me)
    if(drag)return
    if(stage===0)boxGuide(units.slice(0,4))
    if(stage===3&&!selected.some(inside)){
      const arrived=detail.filter(inside)
      if(arrived.length)boxGuide(arrived)
      else stage=2
    }
    if(stage===1){
      const p=squadCenter(selected)
      c.save();c.setLineDash([6,6]);c.lineDashOffset=-time*36
      c.strokeStyle='#ffe289';c.lineWidth=3/cam.k
      c.beginPath();c.moveTo(p.x+22,p.y);c.lineTo(flag.x-45,flag.y);c.stroke()
      c.restore()
    }
  }
  function animate(ms){
    if(!box.open||ms-medalAt<60)return
    medalAt=ms
    const g=$('medal').getContext('2d')
    g.clearRect(0,0,320,320);g.save();g.scale(2,2);drawMerit(g,ms/1000,me);g.restore()
  }
  function shortcut(e){
    if(box.open||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return
    if(e.code==='KeyH')guard()
    if(e.code==='Escape')leave()
  }
  start.textContent=ui.button;start.title=ui.heading;start.onclick=open
  $('lessonFind').textContent=ui.find;$('lessonFind').onclick=()=>focusField(focus)
  $('lessonAgain').textContent=ui.retry;$('lessonAgain').onclick=()=>leave(false,true)
  $('lessonExit').textContent=$('meritExit').textContent=ui.exit
  $('lessonExit').onclick=$('meritExit').onclick=()=>leave()
  $('meritTitle').textContent=ui.done;$('meritInfo').textContent=ui.explain
  $('meritPlay').textContent=ui.start;$('meritPlay').onclick=()=>leave(true)
  box.oncancel=e=>{e.preventDefault();leave()}
  return {reset,open,step,sync,guard,march,draw,animate,shortcut,
    active:()=>active,isOpen:()=>!!box.open,marker:()=>flag}
})()
