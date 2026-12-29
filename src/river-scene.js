// World coordinates match the terrain painter. This generator never advances
// the battle RNG. Only the first three crossings have a ferry berth.
function makeRiverScene(seed,h,river,wet,bridgeRows,half=46){
  let state=Math.floor(seed)>>>0
  const next=()=>{
    state=(Math.imul(1664525,state)+1013904223)>>>0
    return state/4294967296
  }
  const width=typeof half==='function'?half:()=>half
  const clear=(y,r)=>y>r&&y<h-r&&!bridgeRows.some(b=>Math.abs(y-b)<r)
  const nearPier=y=>bridgeRows.some((b,i)=>i<3&&Math.abs(y-(b-54))<60)
  const ripples=[],banks=[],birds=[]
  // Include lateral motion and both the wake and the rain rings. Reserve a
  // further three units for the hand-drawn irregular waterline.
  function channel(y,up,down){
    let left=-Infinity,right=Infinity
    for(let j=-up;j<=down;j++){
      const a=river(y+j),r=width(y+j)-3
      left=Math.max(left,a-r)
      right=Math.min(right,a+r)
    }
    return {x:(left+right)/2,r:(right-left)/2}
  }
  for(let j=0;j<h/7;j++){
    const y=12+next()*(h-24)
    if(!clear(y,51))continue
    const band=channel(y,7,7),size=.67+next()*.61
    const span=band.r-3-10*size
    if(span<0)continue
    const x=band.x+(next()*2-1)*span
    if(wet(x-10,y)&&wet(x+10,y))ripples.push({x,y,spin:next()*6.28,size})
  }
  const gap=h/(bridgeRows.length+1)
  let previous=-Infinity
  for(let y=45;y<h-35;y+=12+next()*15){
    if(y-previous<74||!clear(y,Math.min(100,.38*gap)))continue
    const side=next()<.5?-1:1
    if(side>0&&nearPier(y))continue
    const edge=v=>river(v)+side*width(v)
    const x=edge(y)+side*.05
    // Remaining water beyond the bank means a tributary opens here.
    if(wet(x,y)||!wet(x-side*4,y)||[-16,0,16].some(d=>wet(edge(y+d)+side*3,y+d)))continue
    const slope=(edge(y+3)-edge(y-3))/6
    banks.push({x,y,side,slope,n:3+Math.floor(next()*4),size:.72+.44*next(),spin:next()*6.28})
    previous=y
  }
  // Two rock passes shorten the quiet stretches on the standard 1248-unit map.
  // Tabulate narrow safe lanes across the actual bend, including head and wake.
  previous=-Infinity
  for(let y=60+next()*12;y<h-48;y+=6+next()*6){
    if(y-previous<270||!clear(y,Math.min(170,.39*gap))||nearPier(y))continue
    const track=[]
    for(let j=-16;j<=16;j++){
      const b=channel(y+j,11,7)
      if(b.r<9||!wet(b.x,y+j))break
      track.push(b)
    }
    if(track.length!==33)continue
    birds.push({x:river(y),y,track,spin:next()*6.28,pair:next()<.62})
    previous=y
  }
  const points=ripples.concat(banks,birds)
  let left=Infinity,right=-Infinity
  for(const p of points){left=Math.min(left,p.x-60);right=Math.max(right,p.x+60)}
  return {ripples,banks,birds,left,right}
}

function drawRiverScene(g,scene,view,seconds,raining,still){
  const k=view.k
  if(!scene||k<=0||view.x>scene.right||view.x+view.w/k<scene.left)return
  const {sin,cos,PI}=Math
  const t=still?0:seconds
  const right=view.x+view.w/k+52,bottom=view.y+view.h/k+65
  const visible=(p,pad)=>p.x>=view.x-58&&p.y>=view.y-65&&p.x<=right&&p.y<=bottom&&(!view.lit||view.lit(p,pad))
  function oval(x,y,w,h,fill,angle=0){
    g.beginPath();g.ellipse(x,y,w,h,angle,0,2*PI);g.fillStyle=fill;g.fill()
  }
  g.save()
  g.lineCap='round'
  for(let j=0;j<scene.ripples.length;j+=k<.47?3:k<.73?2:1){
    const p=scene.ripples[j]
    if(!visible(p,18))continue
    const phase=t*1.43+p.spin,s=p.size,x=p.x+sin(phase)*2,y=p.y+cos(.67*phase)*2
    if(raining){
      const a=(p.spin+t*1.4)%1
      if(a>.8)continue
      g.lineWidth=1;g.strokeStyle='rgba(221,244,250,'+(.52-a*.61)+')'
      g.beginPath();g.ellipse(x,y,1+a*8,.4+a*3.4,0,0,PI*2);g.stroke()
      if(a<.24)oval(x,y-1,.9,1.7,'#f2fcff87')
    }else{
      const q=.5+.5*cos(phase*1.61),w=s*(3+5*q)
      oval(x,y+1.6,w,.82,'#07374938')
      oval(x,y,w,.70,'rgba(212,255,252,'+(.12+.46*q)+')')
      if(q>.73)oval(x-w*.7,y+2.6,w*.54,.57,'#effffc72')
    }
  }
  if(k>.38)for(const p of scene.banks){
    if(!visible(p,46))continue
    g.save();g.translate(p.x,p.y);g.transform(1,0,p.slope,1,0,0)
    g.scale(p.size*p.side,p.size);g.translate(-13,0)
    const a=t*1.2+p.spin
    oval(-3,2,17,5,'#0b2f3b55')
    oval(-10,0,10,2.8,'#dcfff450',-.18)
    for(let i=0;i<3;i++){
      const x=4-7*i,y=3*sin(p.spin+i),w=i===1?9:6
      oval(x,y,w,4.5,'#354b48',-.16)
      oval(x,y-2,w*.92,3.7,'#73796b',-.17)
      oval(x-1,y-3.6,w*.68,1.9,'#a4a693',-.21)
    }
    // Only draw the fine blades when they occupy several screen pixels.
    if(k>.57){
      for(let i=0;i<p.n;i++){
        const x=7-i*1.8,w=-3.4+i*1.7+sin(a+i/5)*(raining?3:1.25),h=8+3*(i%3)
        g.beginPath();g.moveTo(x,0);g.quadraticCurveTo(x-3,-h*.46,x+w,-h)
        g.quadraticCurveTo(x+.1,-h*.44,x+2,0)
        g.fillStyle=['#354329','#63732e','#a4a14f'][i%3];g.fill()
        if(i%2===0)oval(x+w,-h,.92,3.1,'#663821',w*.06)
      }
    }
    g.restore()
  }
  function duck(x,y,body,angle,child){
    g.save();g.translate(x,y);g.scale(body*angle,body)
    oval(0,2,10,3.4,'#102d4380')
    // Reflection and two short arcs of wake.
    oval(0,3,7,1.4,child?'#ffcf7744':'#e8f5f34b')
    g.strokeStyle='#f6ffed77';g.lineWidth=.84;g.beginPath()
    g.moveTo(-6,-1);g.lineTo(-14,-3.5);g.moveTo(-6,2);g.lineTo(-15,3.2);g.stroke()
    oval(0,-1.7,7,3.8,child?'#e3ac43':'#aea392')
    oval(-2,-2.7,5.3,2.8,child?'#ffe68c':'#655045',.19)
    if(!child)oval(-3,-2.2,2.8,1.2,'#205573')
    oval(4.4,-4.2,2.4,1.4,'#fff2c5')
    oval(5.2,-6.7,3,3,child?'#ffdc77':'#155146')
    oval(6.5,-7.1,.62,.63,'#15151c')
    oval(9,-6,1.9,.84,'#f7af40')
    g.restore()
  }
  if(k>.55&&!raining)for(const p of scene.birds){
    if(!visible(p,55))continue
    const delta=Math.abs(view.boatY-p.y)
    if(delta<66)continue
    g.save()
    if(delta<92)g.globalAlpha*=(delta-66)/26
    for(let i=0;i<=(p.pair?2:1);i++){
      const a=t*.19+p.spin-.83*i
      const dy=cos(a)*(10+i*3),j=Math.min(31,Math.floor(dy+16)),f=dy+16-j
      const l=p.track[j],r=p.track[j+1],radius=Math.min(l.r,r.r)
      const scale=Math.min(i ? .59 : .94,radius*.044)
      const dx=sin(a)*Math.min(14+i*4,radius-scale*16-.5)
      duck(l.x+(r.x-l.x)*f+dx,p.y+dy,scale,cos(a)<0?-1:1,i!==0)
    }
    g.restore()
  }
  g.restore()
}
