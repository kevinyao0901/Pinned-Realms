function drawMusterPawn(g,x,y,r,i,t,marked){
  g.save();g.translate(x,y);g.scale(r/16,r/16)
  g.lineJoin=g.lineCap='round'
  const A='#211b36',B=['#358de0','#fff7ed','#e64950','#9e64e8'][i]
  const C=['#8deeff','#66d5db','#ffcb64','#ffc1ef'][i]
  const D=['#174484','#7699ba','#8d263d','#593499'][i]
  function O(x,y,u,v,f,e){
    g.beginPath();g.ellipse(x,y,u,v,0,0,7)
    g.fillStyle=f;g.fill()
    if(e){g.strokeStyle=e;g.lineWidth=1.5;g.stroke()}
  }
  function P(f,...v){
    g.beginPath();g.moveTo(v[0],v[1])
    for(let j=2;j<v.length;j+=2)g.lineTo(v[j],v[j+1])
    g.closePath();g.fillStyle=f;g.fill()
    g.strokeStyle=A;g.lineWidth=1.4;g.stroke()
  }
  function L(f,w,...v){
    g.beginPath();g.moveTo(v[0],v[1])
    for(let j=2;j<v.length;j+=2)g.lineTo(v[j],v[j+1])
    g.strokeStyle=f;g.lineWidth=w;g.stroke()
  }
  O(0,13,10,2.5,'#10122c55')
  for(const s of [-1,1])O(4*s,11,3.3,2.8,D,A)
  g.translate(0,.8*Math.sin(t*3+i))
  P(B,-6,2,6,2,9,10,0,12,-9,10)
  L(C,1.5,-6,8,0,10,6,8)
  O(0,7,1.7,1.7,'#ffdf79',A)
  O(0,-3,11.6,10,B,A)
  if(!i){
    P(B,-4,-11,-7,-17,0,-15,4,-11)
    P(B,-9,-5,-15,-7,-14,-2,-10,0)
    O(-5,-10,2.8,1.2,C)
  }
  for(const s of [-1,1]){
    g.save();g.scale(s,1)
    if(i===1){
      P(C,4,-11,9,-17,9,-13,13,-14,10,-8,7,-7)
      P(B,9,-3,15,-6,13,-1,9,1)
    }
    if(i===2){
      P('#bf1638',0,-11,8,-16,10,-9,6,-7)
      L(C,1.4,3,-11,7,-12)
    }
    if(i===3){
      P(B,3,-10,10,-17,12,-6)
      P(C,6,-10,9,-14,10,-8)
    }
    g.restore()
  }
  if(i===2)O(0,-11,2.6,2.4,C,A)
  O(0,-1,9.4,7.2,'#ffe0c2',A)
  P(B,-9,-5,-4,-9,6,-9,10,-4,4,-6,1,-3,-1,-6,-5,-3,-5,-6)
  for(const s of [-1,1]){
    O(s*6,1.7,1.9,1,'#fb9e99')
    if((t+i*.7)%3.7<.13)L(A,1.5,s*4-1,-1,s*4+1,-1)
    else{
      O(s*4,-1,1.55,2.25,A)
      O(s*4-.4,-2,.65,.8,'#fff')
    }
  }
  L(A,1.15,-1.6,1.6,0,2.7,1.6,1.6)
  if(marked){
    P('#dffaff',10,3,12,-9,15,-13,16,-8,13,3)
    L('#ffd174',2.5,8,2,15,4)
  }
  O(marked?11:9,marked?4:7,2.6,2.5,'#ffe0c2',A)
  g.restore()
}
