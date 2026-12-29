function drawGlass(g,map,w,h,p,total,pace,copy,buffer){
  const {px,py,r,sx,sy,sw,sh,dx,dy,dw,dh}=p
  const ratioX=map.width/w,ratioY=map.height/h
  if(!ratioX||!ratioY||sw<=0||sh<=0)return
  const scale=buffer.width/(2*r)
  const lens=buffer.getContext('2d')
  lens.setTransform(scale,0,0,scale,buffer.width/2,buffer.height/2)
  lens.fillStyle='#101c30';lens.fillRect(-r,-r,2*r,2*r)
  lens.imageSmoothingEnabled=false
  lens.drawImage(map,sx*ratioX,sy*ratioY,sw*ratioX,sh*ratioY,dx,dy,dw,dh)
  g.save();g.translate(px,py)
  function ring(size,tint,weight){
    g.beginPath();g.arc(0,0,size,0,2*Math.PI);g.strokeStyle=tint;g.lineWidth=weight;g.stroke()
  }
  g.save()
  g.beginPath();g.arc(0,0,r,0,2*Math.PI);g.clip()
  g.drawImage(buffer,-r,-r,2*r,2*r)
  g.restore()
  const color=total?'#92ffe1':'#ffda91'
  ring(r+1,'#0c1425',5);ring(r,color,2)
  for(let i=0;i<4;i++){
    g.fillStyle='#0a1425';g.fillRect(-2,5,4,10)
    g.fillStyle='#f1fff6';g.fillRect(-1,6,2,8)
    g.rotate(Math.PI/2)
  }
  const badge=copy.count+' '+total+(pace===1?'':pace===0?'  Ⅱ':'  ×0.35')
  g.font='bold 12px system-ui, sans-serif';g.textAlign='center';g.textBaseline='middle'
  const width=Math.min(Math.floor(w/2)-10,2*r+12,Math.ceil(g.measureText(badge).width)+14)
  const bottom=r+13
  g.fillStyle='#0e2034';g.fillRect(-width/2,bottom-10,width,21)
  g.strokeStyle=color;g.lineWidth=1;g.strokeRect(-width/2,bottom-10,width,21)
  g.fillStyle='#fff4cd';g.fillText(badge,0,bottom,width-6)
  g.restore()
}
