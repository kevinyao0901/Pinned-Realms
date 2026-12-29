function drawWarFort(g,x,y,i,tint,t){
  g.save();g.translate(x,y);g.lineJoin=g.lineCap='round'
  const ink='#192038',brass='#ffc65a',light='#fff2b2'
  const shade=['#174882','#7391ac','#90273c','#49317d'][i]
  const wall=['#afebff','#fff9eb','#ffd9a1','#d3bdff'][i]
  function poly(f,...a){
    g.beginPath();g.moveTo(a[0],a[1])
    for(let j=2;j<a.length;j+=2)g.lineTo(a[j],a[j+1])
    g.closePath();g.fillStyle=f;g.fill()
    g.strokeStyle=ink;g.lineWidth=3;g.stroke()
  }
  function oval(x,y,r,h,f,e=ink){
    g.beginPath();g.ellipse(x,y,r,h,0,0,7)
    g.fillStyle=f;g.fill();g.strokeStyle=e;g.lineWidth=2.5;g.stroke()
  }
  function line(f,w,...a){
    g.beginPath();g.moveTo(a[0],a[1])
    for(let j=2;j<a.length;j+=2)g.lineTo(a[j],a[j+1])
    g.strokeStyle=f;g.lineWidth=w;g.stroke()
  }
  oval(0,2,53,10,'#10172d77','#10172d44')
  poly(shade,-47,-14,36,-17,48,-9,46,3,27,10,-35,8,-47,2)
  poly(wall,-47,-14,28,-22,48,-10,29,-2,-33,-3)
  for(const s of [-1,1]){
    g.save();g.scale(s,1)
    poly(shade,23,-4,25,-33,43,-32,47,-4)
    poly(wall,24,-5,25,-31,37,-31,37,-4)
    poly(tint,19,-30,32,-45,48,-30)
    line(ink,4,30,-21,30,-14);g.restore()
  }
  poly(shade,-25,-4,-22,-43,18,-46,27,-38,27,-3)
  poly(wall,-24,-4,-22,-41,17,-41,19,-4)
  if(i===0){
    poly(tint,-32,-38,-19,-50,16,-50,31,-38)
    line(brass,3,-25,-39,25,-39)
    poly(tint,-3,-49,-7,-58,-22,-65,-9,-66,0,-60,12,-68,23,-66,8,-57,5,-49)
    line('#75eaff',3,-43,1,-33,4,-23,1)
  }else if(i===1){
    poly(tint,-21,-39,-12,-57,0,-70,13,-55,22,-39)
    for(const s of [-1,1]){
      g.save();g.scale(s,1)
      poly(light,8,-44,23,-64,22,-53,32,-57,22,-41);g.restore()
    }
    oval(0,-44,6,7,'#58dbe8')
  }else if(i===2){
    poly(tint,-32,-38,0,-62,32,-38)
    line(brass,3,-22,-40,0,-56,22,-40)
    oval(0,-44,6,6,light);line(ink,2,0,-48,0,-44,4,-42)
    line(brass,3,0,-61,0,-70)
    poly(tint,1,-69,18,-66+2*Math.sin(t*3),1,-61)
  }else{
    oval(0,-41,23,20,tint)
    line(brass,4,-24,-39,24,-39)
    poly(tint,-21,-48,-23,-65,-9,-56,8,-56,22,-65,21,-47)
    line(ink,10,4,-45,29,-61);line(brass,5,4,-45,29,-61);oval(29,-61,5,6,light)
  }
  for(const s of [-1,1])line(tint,5,s*15,-31,s*15,-19)
  poly(ink,-10,5,-10,-12,-6,-19,5,-19,10,-12,10,5)
  poly(brass,-6,4,-6,-11,0,-15,6,-11,6,4);line(shade,2,0,-13,0,3)
  g.restore()
}
// A small carved strategy board. Roads, trees and river scenery are cached.
// Everything moving or informative is painted separately above the map.
function makeCouncilBoard(seed,density=1.5){
  const sites=[[148,128],[752,128],[752,552],[148,552],
    [450,128],[752,340],[450,552],[148,340],[450,340]]
  const river=y=>450+26*Math.sin((y-128)*Math.PI/212)
  const wet=(x,y)=>Math.abs(x-river(y))<67
  const life=makeRiverScene(seed,680,river,wet,[128,340,552],67)
  // Keep both families clear of the central order arrows and bridge sites.
  // V4.1 interpolates 33 cross-sections per pool, from y - 16 to y + 16.
  life.birds=[234,446].map(y=>{
    const offset=y===234?29:-29
    const track=Array.from({length:33},(_,j)=>({x:river(y+j-16)+offset,r:31}))
    return {x:track[16].x,y,track,spin:y/50,pair:false}
  })
  const board=document.createElement('canvas');board.width=Math.round(900*density);board.height=Math.round(680*density)
  const g=board.getContext('2d')
  g.scale(density,density)
  let z=(seed>>>0)||97
  const random=()=>{z=(Math.imul(z,1664525)+1013904223)>>>0;return z/4294967296}
  function oval(x,y,w,h,style){
    g.fillStyle=style;g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill()
  }
  function stroke(a,b,color,w){
    g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()
  }
  function canopy(x,y,r){
    oval(x+3,y+2,r*1.16,r*.58,'#162e2d77')
    stroke([x,y],[x,y-r*1.4],'#493b25',r*.42)
    if(random()>.45){
      const k=random()>.82
      for(let i=0;i<3;i++){
        const v=y-r*(.65+i*.68)
        oval(x,v,r*(1-i*.15),r*.75,['#193d32',k?'#845221':'#2d5637',k?'#d79634':'#577333'][i])
      }
      oval(x-r*.16,y-r*2.15,r*.42,r*.37,k?'#f4cf65':'#92a753')
    }else{
      for(let i=0;i<3;i++){
        const v=y-r*(.22+.66*i)
        g.fillStyle=['#153b33','#255b3e','#5c8b50'][i];g.beginPath();g.moveTo(x,v-r*1.7)
        g.lineTo(x+r*(1-i*.17),v);g.lineTo(x-r*(1-i*.17),v);g.closePath();g.fill()
      }
    }
  }
  const meadow=g.createLinearGradient(0,0,650,730)
  meadow.addColorStop(0,'#687c3d');meadow.addColorStop(.48,'#9a9951');meadow.addColorStop(1,'#426847')
  g.fillStyle=meadow;g.fillRect(0,0,900,680)
  for(let i=0;i<1400;i++)oval(random()*900,random()*680,8+random()*72,6+random()*31,
    ['#304f3412','#e9ca6611','#8aa75214','#4b784819'][i%4])
  for(let i=0;i<3600;i++)oval(random()*900,random()*680,2+random()*3,1,random()<.4?'#dce57351':'#2d4b3045')
  const woods=[]
  for(let i=0;i<900;i++){
    const x=random()*900,y=random()*712,r=random()*11+8
    const away=Math.min(...sites.map(([a,b])=>Math.hypot(a-x,b-y)))
    const middle=Math.min(Math.abs(y-128),Math.abs(y-340),Math.abs(y-552))
    if(away<101||Math.abs(x-river(y))<103||Math.abs(x-148)<49||Math.abs(x-752)<49)continue
    if(middle<46&&x>100&&x<800)continue
    if(x>70&&x<830&&y>63&&y<637&&random()>.29)continue
    woods.push([x,y,r])
  }
  woods.sort((a,b)=>a[1]-b[1]).forEach(v=>canopy(...v))
  for(const [width,color] of [[171,'#283f3390'],[163,'#94724f'],[155,'#d6bd76'],[145,'#b0ce94'],[138,'#69b9ac'],[124,'#308996'],[105,'#1d6d7e']]){
    g.beginPath()
    for(let y=-10;y<710;y+=4)g.lineTo(river(y),y)
    g.strokeStyle=color;g.lineWidth=width;g.stroke()
  }
  g.lineCap='round'
  for(const [a,b] of [[0,1],[2,3],[5,7],[3,0],[1,2]]){
    for(const [width,color] of [[32,'#57472f66'],[24,'#b39360'],[17,'#dac381']])stroke(sites[a],sites[b],color,width)
    g.setLineDash([7,11]);stroke(sites[a],sites[b],'#987747aa',4);g.setLineDash([])
  }
  for(const y of [128,340,552]){
    for(const d of [21,-21])stroke([344,y+d],[556,y+d],'#45301d',13)
    for(let j=-10;j<=10;j++){
      const x=450+j*10
      stroke([x,y-20],[x,y+20],j%2?'#9a6841':'#b08152',9)
      stroke([x-3,y-18],[x-3,y+18],'#ecc984aa',1.8)
    }
    for(const d of [19,-19]){
      stroke([342,y+d],[558,y+d],'#745039',7)
      stroke([342,y+d-2],[558,y+d-2],'#edc36f',3)
    }
    for(const x of [344,556])for(const d of [-22,22]){oval(x,y+d,8,8,'#403120');oval(x,y+d-3,5.8,5.8,'#e3ba76')}
  }
  const fade=g.createRadialGradient(450,320,206,450,320,578)
  fade.addColorStop(0,'#08192100');fade.addColorStop(1,'#071a2799')
  g.fillStyle=fade;g.fillRect(0,0,900,680)
  return {sites,river,life,board}
}
function paintCouncil(g,map,view,focus,bind,peek,time,still,cursor=-1){
  const clock=still?1:time,colors=['#6ecaff','#fffdf1','#ff8072','#d7a0ff']
  const ink='#0a1624',gold='#ffda78',sites=map.sites
  g.save();g.lineCap=g.lineJoin='round'
  g.drawImage(map.board,0,0,900,680)
  drawRiverScene(g,map.life,{k:1,x:0,y:0,w:900,h:680},clock,view.rain,still)
  function line(x,y,a,b,w,color){
    g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()
  }
  function rect(x,y,w,h,fill,stroke,r=12){
    g.beginPath()
    if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h)
    g.fillStyle=fill;g.fill()
    if(stroke){g.strokeStyle=stroke;g.lineWidth=3;g.stroke()}
  }
  function text(str,x,y,size,fill,w=110){
    g.textAlign='center';g.textBaseline='middle';g.fillStyle=fill
    g.font='800 '+size+'px system-ui,sans-serif';g.fillText(String(str),x,y,w)
  }
  function arc(x,y,r,color,w){
    g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.strokeStyle=color;g.lineWidth=w;g.stroke()
  }
  if(view.rain){
    g.fillStyle='#0b286544';g.fillRect(0,0,900,680)
    for(let i=0;i<92;i++){
      const x=((13+i*497-clock*52)%930+930)%930,y=(37+i*287+clock*315)%690
      line(x,y,x-4,y+14,1.9,'#edf8fa6d')
    }
  }
  if(!peek)for(const m of view.actions){
    const [x,y]=sites[m.from],[u,v]=sites[m.to],color=colors[m.id]
    const both=view.actions.some(a=>a.from===m.to&&a.to===m.from)
    const length=Math.hypot(u-x,v-y)
    const cut=u===x?59:77
    g.save();g.translate(x,y);g.rotate(Math.atan2(v-y,u-x));g.translate(0,both?25:0)
    const pos=length/2
    line(cut,0,length-cut,0,16,ink);line(cut,0,length-cut,0,9,color)
    const tip=length-cut
    for(const [w,f] of [[17,ink],[9,color]]){
      line(tip-14,-13,tip,0,w,f);line(tip-14,13,tip,0,w,f)
    }
    g.translate(pos-5,0);g.rotate(-Math.atan2(v-y,u-x))
    rect(-24,-18,48,36,ink,m.id===view.hero?gold:color)
    text(m.count,0,0,27,color,42);g.restore()
  }
  for(const p of (peek?peek.after:view.tiles)){
    const n=p.n,[x,y]=sites[n],tint=colors[p.owner]||'#ebce99'
    const known=!peek&&view.locks.includes(n),candidate=bind?view.threats.some(m=>m.from===n):
      focus>=0&&view.links[focus].includes(n)
    g.save();g.translate(x,y)
    if(candidate||focus===n||n===cursor){
      const ring=focus===n?'#a5fce6':candidate?gold:'#fff'
      arc(0,0,69,ink,9);arc(0,0,69,ring,5)
    }
    g.fillStyle='#0b1b26c7';g.beginPath();g.ellipse(0,7,65,26,0,0,Math.PI*2);g.fill()
    if(n<4&&p.owner>=0)drawWarFort(g,-12,2,p.owner,tint,clock)
    else if(n===8){
      g.fillStyle=gold;g.strokeStyle=ink;g.lineWidth=5;g.beginPath()
      for(const [x,y] of [[-46,-50],[-23,-31],[-7,-61],[12,-31],[34,-52],[26,-8],[-39,-8]])g.lineTo(x,y)
      g.closePath();g.fill();g.stroke()
      line(-38,-5,24,-5,7,ink);line(-36,-5,22,-5,3,colors[p.owner]||gold)
      const held=(peek?peek.next.find(s=>s.id===p.owner)?.keep:view.stats.find(s=>s.id===p.owner)?.run)||0
      for(let j=0;j<3;j++){g.fillStyle=held>j?'#0f7864':'#71532d';g.fillRect(-24+j*14,-25,9,9)}
    }else{
      rect(-43,-32,57,36,'#8c5d3b',ink,4)
      for(let j=0;j<3;j++)line(-36+20*j,-30,-36+20*j,0,5,'#c18f54')
      line(-18,-4,-18,-62,8,ink);line(-18,-4,-18,-62,3,gold)
      rect(-17,-59,49,23,tint,ink,5)
    }
    if(p.owner>=0)drawMusterPawn(g,37,-20,25,p.owner,clock+n*.25,focus===n)
    const own=p.owner===view.hero
    const src=peek?peek.after[n]:null
    const label=src?src.army:view.troops[n],color=src?colors[src.owner]||'#ebce99':tint
    rect(-47,9,94,42,known?'#543553':ink,color,15)
    // A diamond, star, disc and triangle repeat in the tally above.
    // Color is not required to identify an occupier on a small display.
    if(p.owner>=0){
      g.save();g.translate(-29,30);g.fillStyle=color;g.beginPath()
      if(p.owner===0){g.moveTo(0,-12);g.lineTo(10,0);g.lineTo(0,12);g.lineTo(-10,0)}
      if(p.owner===1){
        for(let j=0;j<8;j++){
          const a=j*Math.PI*.25,r=j%2?5:13
          g.lineTo(Math.cos(a)*r,Math.sin(a)*r)
        }
      }
      if(p.owner===2)g.arc(0,0,9,0,Math.PI*2)
      if(p.owner===3){g.moveTo(0,-11);g.lineTo(11,9);g.lineTo(-11,9)}
      g.closePath();g.fill();g.restore()
    }
    text((known?'×':'')+label,p.owner>=0?10:0,29,32,color,p.owner>=0?61:82)
    if(own){
      g.fillStyle=gold;g.beginPath();g.moveTo(-65,19);g.lineTo(-53,30);g.lineTo(-65,41);g.closePath();g.fill()
    }
    if(known)line(-48,-46,43,0,6,'#d3a4ff')
    g.restore()
  }
  g.restore()
}
// A brief march is decorative. Resolution is synchronous and any subsequent
// order, preview or rewind immediately clears the animation.
function councilMarch(g,sites,previous,now,elapsed){
  const colors=['#6ecaff','#fffdf1','#ff8072','#d7a0ff']
  g.save()
  if(elapsed<.57){
    const u=Math.min(1,elapsed/.57)
    for(const m of previous.actions){
      const [x,y]=sites[m.from],[a,b]=sites[m.to]
      const d=Math.hypot(a-x,b-y),vx=(a-x)/d,vy=(b-y)/d
      const lanes=previous.actions.some(q=>m.to===q.from&&m.from===q.to)
      const fighters=Math.min(3,Math.ceil(m.count/4))
      for(let n=fighters-1;n>=0;n--){
        const q=Math.max(0,Math.min(1,u*1.24-n*.114))
        const step=q*q*(3-2*q)
        const side=(lanes?26:0)+Math.sin(q*Math.PI)*8*(m.id%2?1:-1)
        const s=40+step*(d-78)
        const px=x+vx*s-vy*side,py=y+vy*s+vx*side
        g.globalAlpha=Math.min(1,Math.max(0,Math.sin(q*Math.PI)*3))
        g.fillStyle='#1e253977';g.beginPath();g.ellipse(px,py+13,17,6,0,0,Math.PI*2);g.fill()
        drawMusterPawn(g,px,py-8*Math.abs(Math.sin(q*Math.PI*4)),21,m.id,1.2+q,true)
      }
    }
  }else{
    const q=Math.min(1,(elapsed-.57)/.53)
    g.globalAlpha=(1-q)**1.4
    for(const t of now.notes){
      if(!t.clash)continue
      const [x,y]=sites[t.n],tint=colors[t.owner]||'#ffe7bb'
      g.strokeStyle=tint;g.lineWidth=6*(1-q)+1
      g.beginPath();g.arc(x,y,32+q*48,0,Math.PI*2);g.stroke()
      for(let j=0;j<11;j++){
        const angle=j*2.4,fall=132*q*q-110*q
        const px=x+Math.cos(angle)*(26+64*q),py=y+Math.sin(angle)*(23+44*q)+fall
        g.save();g.translate(px,py);g.rotate(j+q*7);g.fillStyle=j%2?tint:'#ffe7b1'
        g.fillRect(-4,-8,8,16);g.restore()
      }
    }
  }
  g.restore()
}
