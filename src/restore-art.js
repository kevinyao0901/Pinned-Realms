// The hoist and winch stop when the work site is contested.
function drawSiegeWorks(g,x,y,p,t,tint,stalled){
  g.save();g.translate(x,y);g.lineCap='round'
  const a='#241d29',b='#ab6938',c='#f0b86d'
  const d=stalled?0:Math.sin(t*3),h=-18-39*p+d*2
  function L(x,y,u,v,w=4,f=b){
    g.beginPath();g.moveTo(x,y);g.lineTo(u,v)
    g.strokeStyle=f;g.lineWidth=w;g.stroke()
  }
  function R(x,y,w,h,f){g.fillStyle=f;g.fillRect(x,y,w,h)}
  function O(x,y,r,f){
    g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=f;g.fill()
  }
  function B(x,y,u,v){
    L(x,y,u,v,6,a);L(x,y,u,v,4);L(x-1,y-1,u-1,v-1,1,c)
  }
  for(const s of [-1,1]){
    g.save();g.scale(s,1)
    B(34,4,34,-56);B(55,10,55,-47)
    B(34,-4,55,-40);B(55,5,34,-46)
    for(let j=0;j<3;j++){
      const y=-5-j*18
      B(30,y,59,y+5)
      O(34,y,2,a);O(55,y+4,2,c)
    }
    L(58,-37,58,-50,4,a)
    O(58,-52,4,'#ed5725')
    O(58,-54+Math.sin(t*9+s),2.7,'#ffe47a')
    g.restore()
  }
  B(-37,-54,-14,-76);B(-42,-70,17,-70)
  B(-34,-45,-9,-70)
  L(-38,-28,-22,-71,1.5,c);L(-22,-71,10,-71,1.5,c);L(10,-71,10,h,1.5,c)
  for(const [u,v,r] of [[-38,-28,9],[-22,-71,5],[10,-71,5]]){
    O(u,v,r,a);O(u,v,r-2,c);O(u,v,r-3,b)
    L(u,v,u+(r-2)*Math.cos(d*3),v+(r-2)*Math.sin(d*3),2,a)
    O(u,v,1.6,c)
  }
  L(10,h,1,h+6,1.5,c);L(10,h,19,h+6,1.5,c)
  R(-1,h+5,22,12,a);R(0,h+6,20,9,'#718290')
  R(0,h+6,20,3,'#c0c8c6');R(16,h+9,4,6,'#465365')
  R(5,h+6,3,10,tint);R(13,h+6,3,10,tint)
  g.restore()
}
