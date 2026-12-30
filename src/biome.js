// Terrain is public. Only the positions of the armies are secret. Use the same
// boundaries for rendering, planning and combat, without consuming combat RNG.
const wilds=(()=>{
  const ui=/* TERRAIN WORDS */
  const patches=[],lookup=[],north=new Float32Array(W+1),south=new Float32Array(W+1)
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')
  const rates={grass:1,snow:.88,desert:1.08,grove:.9,marsh:.78}
  const icons={grass:'#a4ca85',snow:'#bce9ff',desert:'#ffc078',grove:'#7fd9a8',marsh:'#98d2cd',road:'#f7dc89',rock:'#e1d4c5',water:'#9bdeff',peak:'#d9efff',ridge:'#ffddb3'}
  let reverse=false
  const edge=x=>Math.max(0,Math.min(W,Math.round(x)))
  function climateAt(x,y){
    const j=edge(x)
    return y<north[j]?(reverse?'desert':'snow'):y>south[j]?(reverse?'snow':'desert'):'grass'
  }
  function kind(p){
    const cell=lookup[index(p.x,p.y)]
    if(cell)for(const q of cell)if(((p.x-q.x)/q.rx)**2+((p.y-q.y)/q.ry)**2<=1)return q.kind
    return climateAt(p.x,p.y)
  }
  function build(seed){
    let n=(seed^0x57fdb37b)>>>0
    const roll=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)
    patches.length=lookup.length=0
    const a=roll()*6.28,b=roll()*6.28
    reverse=roll()<.5
    for(let i=0;i<=W;i++){
      const wave=56*Math.sin(a+i/296)+41*Math.sin(b+i/113)+18*Math.cos(a+i/52)+8*Math.sin(b+i/18)
      north[i]=H*.253+wave+3*Math.cos(i/6)
      south[i]=H*.747+wave*.47-69*Math.sin(b+i/251)+16*Math.cos(i/36)+4*Math.sin(i/6)
    }
    // Allocate woods and reeds in turn, on both banks. Leave entrances to
    // bridges, posts and strongholds clear. No extra terrain under a road.
    const reserve=teams.concat(camps,bridges.map(y=>({x:river(y),y})),fords.map(x=>({x,y:creek(x)})))
    for(let j=0;j<14;j++)for(let side=0;side<2;side++){
      const marsh=j%3===1
      for(let t=0;t<100;t++){
        const x=Math.round(198+roll()*(mid.x-338)+side*mid.x)
        const rx=marsh?76+roll()*28:85+roll()*34,ry=marsh?46+roll()*16:55+roll()*24
        const y=north[x]+ry+roll()*(south[x]-north[x]-2*ry)
        if(blocked(x,y)||cells[index(x,y)].wall)continue
        if(reserve.some(p=>Math.hypot(p.x-x,p.y-y)<rx+(p.i!=null?112:52)))continue
        if(patches.some(p=>((p.x-x)/(rx+p.rx+9))**2+((p.y-y)/(ry+p.ry+12))**2<1))continue
        if(cliffs.some(([u,v,w,h])=>((x-u)/(w+rx))**2+((y-v)/(h+ry+18))**2<1))continue
        let ok=true
        for(let k=0;k<10;k++){
          const u=x+rx*Math.cos(k*PI/5),v=y+ry*Math.sin(k*PI/5)
          if(climateAt(u,v)!=='grass'||blocked(u,v)){ok=false;break}
        }
        if(!ok)continue
        const q={kind:marsh?'marsh':'grove',x,y,rx,ry,seed:Math.floor(roll()*4294967296)}
        patches.push(q)
        for(let r=Math.floor((y-ry)/sz);r<=Math.floor((y+ry)/sz);r++)
          for(let i=Math.floor((x-rx)/sz);i<=Math.floor((x+rx)/sz);i++)(lookup[i+r*cols]??=[]).push(q)
        break
      }
    }
  }
  function sight(p){
    const k=climateAt(p.x,p.y)
    return k==='grass'||causeways.on(p)?1:k==='snow'?1.15:.85
  }
  function cover(p){return kind(p)==='grove'&&!causeways.on(p)}
  function details(p){
    const k=p.pass?'rock':causeways.on(p)?'road':kind(p)
    return {k,label:ui[k]+(k==='road'?(decrees.road(me)>80?'35%':'15%'):''),color:icons[k]}
  }
  // A passive survey reticle. On touch screens pan the land beneath the
  // centre mark. This never captures a pointer or changes a selection.
  let pointer=null
  map.addEventListener?.('pointermove',e=>{pointer=e.pointerType==='mouse'?{clientX:e.clientX,clientY:e.clientY}:null})
  map.addEventListener?.('pointerleave',()=>{pointer=null})
  function survey(g,w,h){
    if(aim||drag||academy.active())return
    const p=pointer?point(pointer):{x:cam.x+w/2/cam.k,y:cam.y+h/2/cam.k}
    const {x,y}=p
    if(x<0||x>=W||y<0||y>=H)return
    let info=details(p)
    if(blocked(x,y)){
      const k=barrier(x,y)?'rock':wet(x,y)||Math.abs(x-river(y))<widthAt(y)?'water':climateAt(x,y)==='snow'?'peak':'ridge'
      info={label:ui[k],color:icons[k]}
    }
    const px=(x-cam.x)*cam.k,py=(y-cam.y)*cam.k
    const yMax=Math.min(h,(H-cam.y)*cam.k),yMin=Math.max(0,-cam.y*cam.k)
    // The mobile radar overlaps the canvas on the lower left. Keep the
    // survey readable at full zoom and when zoomed in, including landscape.
    g.save()
    g.beginPath();g.arc(px,py,9,0,2*PI)
    for(let k=0;k<4;k++){
      const dx=Math.cos(k*PI/2),dy=Math.sin(k*PI/2)
      g.moveTo(px+dx*6,py+dy*6);g.lineTo(px+dx*14,py+dy*14)
    }
    g.lineWidth=3;g.strokeStyle='#152637';g.stroke()
    g.lineWidth=1.5;g.strokeStyle='#fff7cf';g.stroke()
    g.font='600 '+(w<550?12:15)+'px system-ui, sans-serif'
    const natural=Math.ceil(g.measureText(info.label).width)+32
    const radar=!mini.hidden&&w<700?Math.min(w*.34,150)+12:0
    const lift=radar&&natural>w-radar-16&&yMax-yMin>218
    const left=lift?0:radar
    const bw=Math.min(w-left-16,natural)
    const cx=Math.max(w/2,left+8+bw/2)
    const bottom=lift?yMax-106:py>yMax-64&&w>=700?yMin+25:yMax-26
    g.beginPath()
    if(g.roundRect)g.roundRect(cx-bw/2,bottom-15,bw,30,7)
    else g.rect(cx-bw/2,bottom-15,bw,30)
    g.fillStyle='#0b1b2bec';g.fill();g.strokeStyle=info.color;g.lineWidth=1;g.stroke()
    g.fillStyle=info.color;g.textAlign='center';g.textBaseline='middle';g.fillText(info.label,cx,bottom,bw-18)
    g.restore()
  }
  function wind(g,ms,w,h){
    if(reduced?.matches||mode!=='play'||!Number.isFinite(ms))return
    const span=w/cam.k,high=h/cam.k,t=ms*.001
    g.save()
    for(let j=0;j<300;j++){
      const x=(j*491.3+Math.sin(j*27.43)*105+t*(17+j%11))%W
      if(x<cam.x||x>cam.x+span)continue
      const y=(j*273.7+Math.cos(j*7.13)*81+t*(7+j%8))%H
      if(y<cam.y||y>cam.y+high)continue
      const k=climateAt(x,y)
      if(k==='grass')continue
      const f=(1+Math.sin(j+t*1.7))*.38
      g.globalAlpha=f
      if(k==='snow'){
        const s=1.2+j%3*.58
        g.fillStyle='#fff';g.beginPath();g.arc(x,y,s,0,2*PI);g.fill()
      }else if(j%2){
        g.strokeStyle='#fff0b5';g.lineWidth=1.4
        g.beginPath();g.moveTo(x-35,y+2);g.quadraticCurveTo(x-12,y-3,x+15,y);g.stroke()
      }
    }
    g.restore()
  }
  function trail(g,u){
    if(!u.walk||u.post||reduced?.matches||cam.k<.45||causeways.on(u))return
    const k=kind(u)
    if(k==='grass')return
    const f=(time*2.5+u.phase)%1
    const x=u.x+(u.left?1:-1)*(6+8*f),y=u.y+8
    g.save();g.globalAlpha=.85*(1-f)
    if(k==='marsh'){
      g.strokeStyle='#daf9f0';g.lineWidth=1.65;g.beginPath();g.ellipse(x,y,5+f*10,2+f*4,0,0,2*PI);g.stroke()
    }else{
      g.fillStyle=k==='grove'?'#cde858':k==='snow'?'#fff':'#ffe29d'
      for(let j=0;j<3;j++){g.beginPath();g.ellipse(x+j*3-3,y-f*(5+j*3),2+f*2,1.6+j*.3,j*.84,0,PI*2);g.fill()}
    }
    g.restore()
  }
  return {patches,north,south,climateAt,build,kind,sight,cover,pace:p=>rates[kind(p)],details,survey,wind,trail}
})()
