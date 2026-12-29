// Standards and drill-table miniatures use only the supplied drawing context.
const {drawPennant,drawDrill}=(()=>{
  const navy='#101c30',gold='#efb555',ivory='#fff4c2'
  function polygon(g,points,fill,stroke,width=1){
    g.beginPath();g.moveTo(points[0],points[1])
    for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
    g.closePath();g.fillStyle=fill;g.fill()
    if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
  }
  function oval(g,x,y,rx,ry,color){
    g.fillStyle=color;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()
  }
  function numeral(g,i,small){
    // Outlined vector numerals keep their proportions on every platform.
    g.save();g.translate(7,-17.4)
    if(small)g.scale(1.19,1.21)
    g.beginPath()
    if(i===0){
      g.moveTo(-2.1,-2.2);g.lineTo(.4,-4);g.lineTo(.4,4)
      g.moveTo(-2.1,4);g.lineTo(2.6,4)
    }else if(i===1){
      g.moveTo(-2.6,-2.35);g.bezierCurveTo(-1.4,-5.5,3.6,-4.35,2.4,-1.3)
      g.quadraticCurveTo(2,.15,-2.6,4);g.lineTo(2.8,4)
    }else{
      g.moveTo(-2.6,-3.9);g.lineTo(2.2,-3.9);g.lineTo(-.55,-.6)
      g.bezierCurveTo(4.4,-1.2,3.5,6.3,-2.6,3.4)
    }
    g.strokeStyle=navy;g.lineWidth=small?3.5:3.9;g.stroke()
    g.strokeStyle='#fffce6';g.lineWidth=small?2.2:1.94;g.stroke()
    g.restore()
  }
  function drawPennant(ctx,x,y,slot,tint,clock,scale=1){
    if(!(scale>0))return
    const g=ctx,i=Math.max(0,Math.min(2,slot|0))
    g.save();g.translate(x,y);g.scale(scale,scale)
    g.lineJoin=g.lineCap='round';g.setLineDash([])
    g.beginPath();g.rect(-2,-29,22,29);g.clip()
    const m=g.getTransform(),small=scale<.78||Math.hypot(m.a,m.b)<.78
    const t=(clock||0)*3.3+i*.79,wave=Math.sin(t)*(small?.8:1.54),fold=Math.sin(t+1)*.6
    g.fillStyle=navy;g.fillRect(-1.5,-27,3,27)
    g.fillStyle=gold;g.fillRect(-.8,-27,1.45,26.8)
    polygon(g,[-1.58,-26.4,0,-28.6,1.58,-26.4,0,-24.5],ivory,navy,.78)
    const tails=[
      [19.2,-17.5+wave],
      [19.1,-24.7+wave,15.2,-17.5+wave*.7,19.1,-10.2+wave],
      [19,-24.8+wave,19,-20.9+wave,16,-20.2+wave,19.1,-19.2+wave,
        19.1,-15.8+wave,16,-14.95+wave,19,-14.2+wave,19,-10+wave]
    ]
    const cloth=[.65,-25.1,6,-25.9+fold,12,-24.9+fold,...tails[i],12,-10.1+fold,6,-9.6+fold,.65,-10.8]
    polygon(g,cloth,tint||'#a6dbff',navy,1.55)
    if(small){
      g.fillStyle=navy;g.fillRect(2,-24,10,13)
    }else{
      g.save();g.clip()
      const fabric=g.createLinearGradient(0,0,19,0)
      fabric.addColorStop(0,'#10112575');fabric.addColorStop(.31,'#ffffff40')
      fabric.addColorStop(.62,'#10123150');fabric.addColorStop(1,'#ffffff3f')
      g.fillStyle=fabric;g.fillRect(0,-28,21,21)
      g.strokeStyle='#ffe7a1';g.lineWidth=1.12;g.stroke()
      g.restore()
      polygon(g,[2.1,-23.3,7,-24,11.7,-23.4,11.5,-13.2,7,-10.8,2.4,-12.9],'#101e35e0',gold,.75)
      g.fillStyle=ivory;g.fillRect(-.85,-24,.75,20)
      for(let cy of [-24.8,-11,-2])oval(g,0,cy,1.36,.88,gold)
    }
    // One lance, two forks or three streamers. The bars echo the silhouette.
    for(let j=0;j<=i;j++){
      const cy=-17.5+(j-i*.5)*(i===1?9.4:4.9)
      const x=i===2?17.35:16.65
      g.beginPath();g.moveTo(13.15,cy+fold);g.lineTo(x,cy+wave)
      g.strokeStyle=navy;g.lineWidth=small?2.4:2.5;g.stroke()
      if(!small){g.strokeStyle=ivory;g.lineWidth=.95;g.stroke()}
    }
    numeral(g,i,small);g.restore()
  }
  const ranks={
    mass:[[42,23],[56,23],[70,23],[35,36],[49,36],[63,36],[77,36],[42,49],[56,49],[70,49]],
    line:Array.from({length:9},(_,j)=>[8+j*12,37]),
    wedge:[[56,20],[45,28],[67,28],[34,36],[78,36],[23,44],[89,44],[12,52],[100,52]],
    pincer:[[31,20],[81,20],[21,27],[91,27],[16,37],[96,37],[18,47],[94,47],[26,54],[86,54]]
  }
  function pawn(g,x,y,tint,t,lead){
    g.save();g.translate(x,y)
    const lift=.6*Math.sin(t*5.8+x*.31+y*.19)
    oval(g,.45,4.1,5.9,2.45,'#03102799')
    g.translate(0,lift)
    oval(g,0,2.8,5.65,2.8,navy);oval(g,0,2.7,4.95,2.1,lead?gold:'#7d9eae')
    polygon(g,[-4.4,2.5,-2.35,-2.1,2.35,-2.1,4.45,2.5,2.2,3.4,-2.2,3.4],tint,navy,.82)
    polygon(g,[.4,-1.7,2.3,-1.9,4.2,2.4,.8,3.2],'#0d25497d')
    polygon(g,[-3.6,2.4,-2.1,-1.4,-1.4,-1.4,-2,2.9],'#ffffffa6')
    oval(g,0,-3.8,4.4,4.35,navy)
    oval(g,0,-3.85,3.45,3.34,tint)
    oval(g,.56,-3.35,2.91,2.8,'#0b1a424a')
    oval(g,-.6,-4.75,2.65,2.23,tint)
    oval(g,-1.36,-5.46,1.28,.83,'#ffffefda')
    if(lead)polygon(g,[-2.6,-7.1,-1,-6.8,0,-8.9,1,-6.8,2.6,-7.1,1.8,-5.8,-1.8,-5.8],gold,navy,.45)
    g.restore()
  }
  function arrow(g,x,y,angle,k,t){
    g.save();g.translate(x,y);g.rotate(angle);g.scale(k,k)
    const dy=1.1*Math.sin(t*3.4)
    g.translate(0,dy)
    polygon(g,[-6.6,6.2,0,-.4,6.6,6.2,0,3.65],gold,navy,1.4)
    polygon(g,[-5,5,0,.05,0,3],ivory)
    g.globalAlpha*=.52
    polygon(g,[-4.7,10,0,5.8,4.7,10,0,8.6],gold)
    g.restore()
  }
  function drawDrill(ctx,kind,tint,clock){
    const g=ctx,t=clock||0,r=ranks[kind]||ranks.mass,color=tint||'#9bddff'
    g.save();g.setLineDash([]);g.lineCap=g.lineJoin='round'
    const guide=(points)=>{
      g.beginPath();g.moveTo(points[0],points[1])
      for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
      g.strokeStyle='#dda76463';g.lineWidth=1.7;g.stroke()
    }
    if(kind==='line'){
      for(let x of [20,56,92]){
        guide([x,55,x,19]);arrow(g,x,8,0,1.05,t)
      }
    }else if(kind==='wedge'){
      guide([11,55,56,22,101,55])
      guide([56,52,56,35])
      arrow(g,56,2.5,0,.9,t);arrow(g,56,30,0,.81,t)
    }else if(kind==='pincer'){
      for(let s of [-1,1]){
        guide([56+30*s,54,56+41*s,37,56+36*s,27,56+25*s,20,56+13*s,11])
        arrow(g,56+10*s,7,-s*.96,1,t)
      }
    }else{
      guide([56,55,56,12]);arrow(g,56,3.2,0,1,t)
    }
    for(const [x,y] of r)pawn(g,x,y,color,t,y===r[0][1]&&(kind==='pincer'||x===56))
    g.restore()
  }
  return {drawPennant,drawDrill}
})()
