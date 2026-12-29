// Draw the yard once per resize. Small shapes and a dark oval shadow give the
// troops a common ground plane without obscuring their selection marks.
function musterYard(g,w,h,hue){
  const r=Math.min(w/17,h/9)
  const wash=g.createLinearGradient(0,0,w,h)
  wash.addColorStop(0,'#344d46');wash.addColorStop(.52,'#406758');wash.addColorStop(1,'#314d46')
  g.fillStyle=wash;g.fillRect(0,0,w,h)
  const size=Math.max(14,r*1.15),tall=size*.75
  for(let j=-1;j<h/tall+1;j++){
    for(let m=-1;m<w/size+1;m++){
      const x=m*size+(j%2)*size/2,y=j*tall
      const q=Math.abs(Math.sin((m+31)*228.2+(j+1)*38.05))
      g.fillStyle='rgba(206,195,148,'+(.04+.13*q)+')'
      g.fillRect(x,y,size-.9,tall-.9)
      g.fillStyle='#f9f1cc15';g.fillRect(x+.5,y+.4,size-1.5,1)
    }
  }
  g.save()
  g.strokeStyle='#d5cd9e64';g.lineWidth=1.2
  g.strokeRect(7,7,w-14,h-14);g.strokeRect(10.5,10.5,w-21,h-21)
  g.translate(w/2,h/2)
  const stone=g.createRadialGradient(0,0,0,0,0,r*4.15)
  stone.addColorStop(0,'#9fa17847');stone.addColorStop(1,'#98b79000')
  g.fillStyle=stone;g.fillRect(-w/2,-h/2,w,h)
  for(const p of [1.58,1.72,3.77,3.89]){
    g.beginPath();g.arc(0,0,p*r,0,Math.PI*2);g.strokeStyle='#fdefaf29';g.stroke()
  }
  for(let i=0;i<16;i++){
    g.rotate(Math.PI/8)
    g.fillStyle='#ffecbb26';g.fillRect(-1,-r*3.75,2,r*(i%2===0?.65:.29))
  }
  g.restore()
  for(const x of [10,w-10])for(const y of [10,h-10]){
    g.save();g.translate(x,y);g.rotate(Math.PI/4)
    for(const [s,c] of [[6,'#30261d'],[5,'#ffdc87'],[3,hue]]){
      g.fillStyle=c;g.fillRect(-s,-s,2*s,2*s)
    }
    g.restore()
  }
}
function paradePaint(g,scene,field,time,selected,from,to,guide,keyboard){
  const {w,h,r,pawns,friends,goal}=field
  g.drawImage(scene,0,0,w,h)
  g.save()
  const rect=(a,b)=>{
    const x=Math.min(a.x,b.x),y=Math.min(a.y,b.y)
    const width=Math.abs(b.x-a.x),height=Math.abs(b.y-a.y)
    g.fillRect(x,y,width,height);g.strokeRect(x,y,width,height)
  }
  if(guide){
    g.strokeStyle='#ffe9a2';g.lineWidth=2;g.fillStyle='#ffda6533'
    g.setLineDash([5,5]);rect(...goal);g.setLineDash([])
  }
  if(from&&to){
    g.lineWidth=2;g.strokeStyle=selected.wrong?'#ffaf94':'#b3fbe7'
    g.fillStyle=selected.wrong?'#af312d42':'#1adbbc44';rect(from,to)
  }
  for(const p of pawns){
    const tag=selected.ids.includes(p.key),own=friends.includes(p),ring=own&&(!field.challenge||guide||tag)
    g.beginPath();g.ellipse(p.x,p.y+.48*r,1.17*r,.68*r,0,0,Math.PI*2)
    g.fillStyle=tag?own?'#4de7bdb0':'#f16e62ba':ring?'#ffdd614a':'#122d3073'
    g.fill()
    if(ring||tag){
      g.lineWidth=Math.max(2.85,r*.275);g.strokeStyle='#142122ba';g.stroke()
      g.lineWidth=Math.max(1.7,r*.16);g.strokeStyle=tag?own?'#aaffea':'#ffb09e':'#ffde68';g.stroke()
    }
    drawMusterPawn(g,p.x,p.y,r,p.team,time+p.key*.2,tag)
  }
  if(from){
    g.strokeStyle='#142135';g.fillStyle='#fff4bc';g.lineWidth=2
    g.beginPath();g.arc(from.x,from.y,4,0,Math.PI*2);g.fill();g.stroke()
  }
  if(keyboard){
    const {x,y}=keyboard
    g.strokeStyle='#f8f8ff';g.lineWidth=2
    g.beginPath();g.moveTo(x-8,y);g.lineTo(x+8,y);g.moveTo(x,y-8);g.lineTo(x,y+8);g.stroke()
  }
  g.restore()
}
