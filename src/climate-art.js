// Re-light the base relief in small strips. This preserves the source texture
// of the escarpments, old dirt tracks and terraces at both ends of the map.
function paintClimates(g,regions,seed){
  let n=(seed^0xad671b35)>>>0
  const rand=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)
  const w=g.canvas.width,h=g.canvas.height,s=1.25
  const grain=Float32Array.from({length:8192},()=>rand()-.5)
  const tri=Array.from({length:w},(_,x)=>Math.sin(x*.008)*4+Math.sin(x*.021)*2)
  // A long slip face and a short shaded lee. Distort the wave front twice
  // so crests die away, fork and blend back into the base rock.
  const shape=Float32Array.from({length:1024},(_,i)=>{
    const t=i/1024
    return t<.47?24*t/.47:t<.51?24-(t-.47)*1190:-23.6*(1-(t-.51)/.49)**2
  })
  const bend=Float32Array.from({length:w+1},(_,i)=>221*Math.sin(i*.011)+172*Math.cos(i*.026)+28*Math.sin(i*.056))
  function relight(edge,top,ice){
    const from=top?0:Math.floor((H*.747-220)*s)
    const end=top?Math.ceil((H*.253+220)*s):h
    const lines=Int32Array.from({length:w},(_,x)=>Math.round(edge[Math.round(x/s)]*s))
    for(let y=from;y<end;y+=256){
      const img=g.getImageData(0,y,w,Math.min(end-y,256)),d=img.data
      for(let row=0;row<img.height;row++){
        const j=row+y,base=j*83,tilt=5*Math.sin(j*.019)+3*Math.sin(j*.047)
        const phase=135*Math.sin(j*.016)+j*7,phase2=80*Math.sin(j*.037)+j*11
        for(let i=0,p=row*w*4;i<w;i++,p+=4){
          const depth=top?lines[i]-j:j-lines[i]
          if(depth< -68)continue
          const a=grain[(i+base)&8191],b=grain[((i>>3)+(j>>3)*197)&8191]
          const l=d[p]*.3+d[p+1]*.6+d[p+2]*.1
          const raw=(depth+36+a*18+b*20+(l-100)*.26)/75
          if(raw<=0)continue
          const blend=raw>=1?1:raw*raw*(3-2*raw)
          const shade=tilt+tri[i]+a*10+b*3
          const drift=shape[(phase+.83*i+bend[i])&1023]+.64*shape[(phase2-i*1.7+bend[(i+Math.floor(j*.39))%w])&1023]
          const lum=(l<105?(l-105)*1.22:(l-105)*.55)+shade
          const glow=ice?lum+.32*drift:.67*lum+drift
          const r=ice?208+glow:221+glow*.86
          const green=ice?227+.93*glow:165+glow
          const blue=ice?238+glow*.76:87+glow*.82
          d[p]+=(r-d[p])*blend;d[p+1]+=(green-d[p+1])*blend;d[p+2]+=(blue-d[p+2])*blend
        }
      }
      g.putImageData(img,0,y)
    }
  }
  function boundary(edge,top){
    g.beginPath();g.moveTo(0,top?0:H)
    for(let i=0;i<=W;i+=5)g.lineTo(i,edge[i])
    g.lineTo(W,top?0:H);g.closePath()
  }
  function ellipse(x,y,a,b,col,angle=0){
    g.beginPath();g.ellipse(x,y,a,b,angle,0,7);g.fillStyle=col;g.fill()
  }
  function tree(x,y,z){
    g.save();g.translate(x,y);g.scale(z,z)
    ellipse(10,2,19,5,'#21374945',.14)
    g.fillStyle='#514244';g.fillRect(-1,-12,2.4,14)
    for(let i=0;i<4;i++){
      let t=-4-i*6,r=10-i*1.45
      g.beginPath();g.moveTo(0,t-15)
      for(let j=0;j<=8;j++)g.lineTo(r*(1-j*.25),t+rand()*3)
      g.closePath();g.fillStyle=['#13343d','#1e4852','#265966','#3f6a75'][i];g.fill()
      g.beginPath();g.moveTo(-.6,t-16);g.lineTo(r*.88,t-2);g.lineTo(.5,t-5);g.lineTo(-1,t-1)
      g.lineTo(-4,t-4);g.lineTo(-r-1,t-2);g.closePath();g.fillStyle='#bcdae6';g.fill()
      g.beginPath();g.moveTo(-.5,t-16);g.lineTo(.5,t-6);g.lineTo(-r,t-2);g.fillStyle='#fcfdff';g.fill()
    }
    g.restore()
  }
  function dune(x,y,u,v,ice){
    const crest=rand()*.66-.33
    g.save();g.translate(x,y);g.rotate(rand()*.36-.22);g.scale(u,v)
    function line(){
      g.beginPath();g.moveTo(-1,.38)
      g.bezierCurveTo(-.68,.36,crest-.21,-.68,crest,-.69)
      g.bezierCurveTo(crest+.15,-.7,.54,.31,1,.39)
    }
    let fill=g.createLinearGradient(0,-.67,0,.7)
    fill.addColorStop(0,ice?'#668db755':'#a44c20a1');fill.addColorStop(1,ice?'#6385af00':'#94361400')
    line();g.quadraticCurveTo(-.2,.99,-1,.38);g.fillStyle=fill;g.fill()
    fill=g.createLinearGradient(0,-1.7,0,-.34)
    fill.addColorStop(0,ice?'#ffffff00':'#fff1aa00');fill.addColorStop(1,ice?'#ffffff85':'#ffda8299')
    line();g.bezierCurveTo(.38,-.4,crest,-2.9,-1,.38);g.fillStyle=fill;g.fill()
    line();g.strokeStyle=ice?'#ffffff95':'#ffedb7ab';g.lineWidth=.035;g.stroke()
    g.restore()
  }
  for(const top of [true,false]){
    const edge=top?regions.north:regions.south,ice=regions.climateAt(100,top?0:H)==='snow'
    try{
      g.save()
      try{g.setTransform(1,0,0,1,0,0);relight(edge,top,ice)}finally{g.restore()}
    }catch(e){
      // file:// browsers can disallow readback but still draw external images.
      if(e.name!=='SecurityError')throw e
      boundary(edge,top);g.fillStyle=ice?'#d8effcef':'#e1a458d9';g.fill()
    }
    g.save();boundary(edge,top);g.clip()
    for(let i=0;i<255;i++){
      const x=rand()*W,y=top?rand()*edge[Math.floor(x)]:H-rand()*(H-edge[Math.floor(x)])
      const v=rand()
      if(v<.12)dune(x,y,32+v*390,(ice?4:6)+v*45,ice)
      for(let j=0;j<6;j++){
        const a=x+rand()*92-46,b=y+rand()*60-30
        ellipse(a,b,2+rand()*11,.45+rand()*.85,ice?'#f6ffff80':'#ffe6a376',-.12)
        ellipse(a+2,b+1.8,3+rand()*8,.62,ice?'#53759c45':'#862e1647',-.13)
      }
    }
    for(let j=0;j<(ice?78:125);j++){
      const x=rand()*W,y=top?rand()*edge[Math.floor(x)]:H-rand()*(H-edge[Math.floor(x)])
      if(teams.concat(camps).some(t=>Math.hypot(t.x-x,t.y-y)<120))continue
      for(let i=0;i<6;i++){
        const a=x+rand()*66-33,b=y+i*7-21
        if(blocked(a,b)||causeways.on({x:a,y:b}))continue
        if(ice){tree(a,b,.33+rand()*.68);continue}
        const z=rand()*5
        ellipse(a+3,b+1,z+2,z*.44+1,'#6334135e',.17)
        ellipse(a,b,z+1,z*.69,'#935328')
        ellipse(a-1,b-1,z,z*.45,'#f7c46e')
        if(rand()<.28)for(let k=-3;k<=3;k++){
          g.beginPath();g.moveTo(a,b);g.quadraticCurveTo(a+k,b-4-rand()*9,a+2*k,b-2-rand()*5)
          g.strokeStyle=k>0?'#715825':'#afb05c';g.lineWidth=1.6;g.stroke()
        }
      }
    }
    g.restore()
  }
}
