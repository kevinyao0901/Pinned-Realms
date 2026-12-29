// Oblique brass direction vane with an inset glass compass.
function drawLookout(g,x,y,w,angle,color,time=0,icon=false){
  const dim='#102431',wood='#482c26',brass='#d69545',edge='#ffe4a0',paper='#fff3ce'
  const k=w/100
  function path(pts,fill,stroke,width=1){
    g.beginPath()
    for(let i=0;i<pts.length;i+=2)(i?g.lineTo:g.moveTo).call(g,pts[i],pts[i+1])
    if(fill){g.closePath();g.fillStyle=fill;g.fill()}
    if(stroke){g.lineJoin=g.lineCap='round';g.lineWidth=width;g.strokeStyle=stroke;g.stroke()}
  }
  function round(cx,cy,rx,ry,fill,stroke,line=1){
    g.beginPath();g.ellipse(cx,cy,rx,ry,0,0,Math.PI*2)
    if(fill){g.fillStyle=fill;g.fill()}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=line;g.stroke()}
  }
  g.save();g.translate(x,y);g.scale(k,k)
  if(!icon){
    round(0,29,43,11,'#080f1b66')
    path([-29,12,0,0,29,12,29,24,0,35,-29,24],wood,dim,2)
    path([-29,12,0,24,0,35,-29,24],'#985334')
    path([-20,18,-14,-15,14,-15,20,18,0,27],wood,dim,2)
    path([-20,18,-14,-14,0,-9,0,27],'#c67e47')
    for(const s of [-1,1]){
      path([s*17,16,s*3,21,s*3,24,s*17,18],brass)
      path([s*13,-6,s*4,-3,s*4,14,s*16,10],dim,brass,1)
      path([s*10,-2,s*7,-1,s*7,11,s*12,9],color)
    }
  }
  const cy=icon?0:-18,z=icon?1:.64
  g.translate(0,cy);g.scale(1,z)
  const ring=g.createLinearGradient(-28,-38,27,39)
  for(const [stop,c] of [[0,'#fff8cb'],[.24,brass],[.51,'#8c481e'],[.82,edge],[1,'#a4632e']])ring.addColorStop(stop,c)
  if(!icon)round(0,8,44,44,wood,dim,2.6)
  round(0,0,45,45,ring,dim,3.4);round(0,0,39,39,dim,edge,1.2)
  round(0,0,32,32,'#184355','#40707a',1)
  for(let j=0;j<8;j++){
    const a=j*Math.PI/4,dx=Math.sin(a),dy=-Math.cos(a)
    const s=j%2?2.6:4.6
    path([dx*36,dy*36,dx*24-dy*s,dy*24+dx*s,dx*16,dy*16,dx*24+dy*s,dy*24-dx*s],j%2?brass:paper)
    if(w>=52)for(let n=1;n<4;n++){
      const b=a+n*Math.PI/16,r=Math.cos(b),q=Math.sin(b)
      path([r*34,q*34,r*37,q*37],null,edge,.9)
    }
  }
  const tip=32+2.3*Math.sin(time*4)
  g.rotate(angle)
  path([0,-tip,10,12,0,8,-10,12],color,dim,3)
  path([0,-tip,0,7,-10,12],paper)
  path([-9,10,0,7,9,10,0,27],brass,dim,1.5)
  round(0,0,6,6,edge,dim,2);round(0,0,3,3,color)
  g.restore()
}
