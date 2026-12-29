// A folded courier crane circles a friendly landmark, then comes to rest.
function drawPaperCourier(g,anchor,elapsed,color,still=false){
  const t=still?.82:Math.min(1,Math.max(0,elapsed/4))
  const k=1-(1-t)**3,pi=Math.PI,a=3.8*pi*k,dx=105*(1-k),lift=still?5:14*Math.sin(t*33)
  const x=anchor.x+Math.sin(a)*dx,y=anchor.y-71-90*(1-k)+Math.cos(a)*dx*.43
  const ink='#462e44',cream='#fff5ce'
  g.save();g.translate(x,y)
  g.globalAlpha=still?1:Math.min(1,t*7,(1-t)*7)
  g.rotate(still?0:Math.cos(a)*.19)
  function form(col,...v){
    g.beginPath();g.moveTo(v[0],v[1])
    for(let j=2;j<v.length;j+=2)g.lineTo(v[j],v[j+1])
    g.closePath();g.fillStyle=col;g.fill();g.strokeStyle=ink;g.lineWidth=1.2;g.stroke()
  }
  form('#c49b76',-5,3,-14,-13-lift,9,-5)
  form(cream,-19,-5,-5,-1,6,-2,17,-14,11,4,-7,7)
  form('#d99253',15,-12,22,-9,16,-9)
  form('#f0d69d',-8,2,-18,10+lift*.72,6,3)
  form(cream,0,1,-15,7+lift*.6,-1,-4,7,1)
  form(color,0,3,4,4,5,10,-3,9)
  g.restore()
}
