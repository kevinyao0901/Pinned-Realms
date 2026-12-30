// Draw fortifications before the castle, and the rally wakes below unit sprites.
const {drawWatchCity,drawReturnTrail}=(()=>{
  const cache=new Map(),history=new WeakMap(),ink='#142134',gold='#f8c66f'
  function layer(id,x,y,w,h,draw){
    if(!cache.has(id)){
      const old=c,hi=surface(w*3,h*3),lo=surface(w,h)
      try{
        c=hi.getContext('2d')
        c.scale(3,3);c.translate(-x,-y);c.lineCap=c.lineJoin='round'
        draw()
        c=lo.getContext('2d')
        c.imageSmoothingQuality='high';c.drawImage(hi,0,0,w,h)
        cache.set(id,{hi,lo})
      }finally{c=old}
    }
    const tile=cache.get(id)
    c.drawImage(cam.k<.72?tile.lo:tile.hi,x,y,w,h)
  }
  // Six shields along each flank. Leave the gate and the nameplate clear.
  const rim=[[65,9],[81,6],[93,-2],[100,-13],[100,-27],[93,-41],[80,-51]]
  function flank(n){
    for(let i=n-1;i>=0;i--){
      const [a,b]=rim[i],[d,e]=rim[i+1],x=(a+d)/2,y=(b+e)/2
      const u=b-(b+21)*.29,v=e-(e+21)*.29,h=11
      const cap=c.createLinearGradient(a-9,u-h,a,b-h)
      cap.addColorStop(0,'#265375');cap.addColorStop(.4,'#81aeaf')
      cap.addColorStop(.82,'#4995b0');cap.addColorStop(1,'#33668e')
      poly([a+3,b+3,d+3,e+3,d-19,v+3,a-19,u+3],'#10253a88')
      poly([a,b,d,e,d,e-h,a,b-h],'#26547a',ink,1.1)
      poly([a,b,a-9,u,a-9,u-h,a,b-h],'#13334d',ink,1.1)
      poly([a,b-h,d,e-h,d-9,v-h,a-9,u-h],cap,ink,1.1)
      stroke([a-9,u-h,d-9,v-h],'#dfffff',1.25)
      stroke([a,b-h,d,e-h],'#4bf9ff',1.5)
      stroke([a,b-h,a-9,u-h],ink,1.1)
      oval(a-6,u-h+.5,1.2,1,gold)
      stroke([a,b-1,d,e-1],gold,1.2)
      c.save();c.translate(x,y)
      poly([-6,-10,0,-14,6,-10,5,-3,0,1,-5,-3],'#134d6c',ink,1.35)
      stroke([-5,-9,0,-13,5,-9,4,-3,0,0,-4,-3,-5,-9],gold,1.1)
      gem(0,-6.5,3.9,5.2,'#18caff','#aafff6')
      poly([-3.9,-6.5,0,-11.7,0,-6.5],'#f1ffff')
      poly([0,-6.5,3.9,-6.5,0,-1.3],'#1188de')
      c.restore()
    }
  }
  function signalFire(){
    const light=c.createLinearGradient(0,-96,0,0)
    light.addColorStop(0,'#ff260000');light.addColorStop(.35,'#ff30126e')
    light.addColorStop(.78,'#ff3e21ce');light.addColorStop(1,'#ffcc42')
    poly([-18,-96,18,-96,9,0,-9,0],light)
    poly([-6,-96,6,-96,4,0,-4,0],light)
    const streak=c.createLinearGradient(0,-96,0,0)
    streak.addColorStop(0,'#ffd78b00');streak.addColorStop(1,'#ffef97')
    stroke([0,-91,0,-4],streak,2.6)
    const edge=c.createLinearGradient(-18,0,18,0)
    edge.addColorStop(0,'#0000');edge.addColorStop(.5,'#000');edge.addColorStop(1,'#0000')
    c.globalCompositeOperation='destination-in'
    c.fillStyle=edge;c.fillRect(-21,-97,42,98)
    c.globalCompositeOperation='source-over'
    const hot=c.createRadialGradient(0,-7,0,0,-7,24)
    hot.addColorStop(0,'#ffdb77ed');hot.addColorStop(.4,'#ff5829a8')
    hot.addColorStop(1,'#ff442200')
    oval(0,-7,24,24,hot)
    // Copper brazier and a split red gonfalon.
    oval(2,21,12,4,'#341f2e88')
    poly([-8,1,8,1,10,20,0,23,-10,20],'#582e32',ink,1.4)
    poly([-6,2,5,2,6,18,0,16,-6,20],'#ed3923',gold,1)
    poly([-4,12,0,6,4,12,0,10],'#fff7c6')
    poly([-11,0,11,0,8,5,-8,5],'#85392e',ink,1.25)
    stroke([-10,1,10,1],gold,1.4)
    oval(0,-1,11,3.7,'#f9b74e');oval(0,-1,9.4,2.75,'#862d26')
    for(let s of [-1,1])stroke([s*9,1,s*11,-5],'#ffc668',2)
  }
  function wisp(){
    const cloud=c.createRadialGradient(-2,-2,1,0,0,13)
    cloud.addColorStop(0,'#ffd0ae');cloud.addColorStop(.5,'#9b4e44bd')
    cloud.addColorStop(1,'#572b3d00')
    oval(0,0,13,13,cloud)
  }
  function alarmPillar(){
    c.save();c.translate(115,-44)
    layer('fire',-26,-98,52,126,signalFire)
    const drift=time*.44
    for(let i=0;i<6;i++){
      const t=(drift+i/6)%1
      c.save();c.globalAlpha*=.74*Math.sin(t*Math.PI)
      const x=t*(20+6*Math.sin(time+i)),y=-10-72*t
      c.translate(x,y);c.scale(.45+t,.6+t)
      layer('wisp',-14,-14,28,28,wisp)
      c.restore()
    }
    const k=Math.sin(time*3.4)*2
    poly([-7,0,-8,-11,-4,-7,-2+k,-17,3+k,-24,2+k,-14,6,-7,8,-11,7,-4,5,0,0,2],'#ff4a21','#b32723',1.3)
    poly([-4,0,-3,-8,-1,-5,1+k,-14,4,-5,4,0,0,1],'#ffed87')
    for(let i=0;i<6;i++){
      const t=(time*.82+i/6)%1
      const x=Math.sin(time*2+i*3)*9,y=-6-t*50
      stroke([x,y,x+.7,y-3],i%2?'#ffac36':'#fff8c8',1.4)
    }
    c.restore()
  }
  function drawWatchCity(t,alarm,armor){
    if(!alarm&&!(armor>0))return
    const total=Math.max(0,Math.min(12,Math.ceil(armor||0)))
    c.save();c.translate(t.x,t.y)
    for(let s of [-1,1]){
      c.save();c.scale(s,1)
      const n=s===1?Math.floor(total/2):Math.ceil(total/2)
      if(n)layer(n,50,-66,60,82,()=>flank(n))
      if(alarm){
        if((t.x<mid.x?-1:1)===s)alarmPillar()
        c.translate(112+Math.sin(time*2)*1.5,-5)
        poly([10,-10,-2,0,10,10,7,0],'#ff4934','#6f1725',1.8)
        stroke([9,-9,-1,0,9,9],'#fff0a3',1.4)
      }
      c.restore()
    }
    c.restore()
  }
  function wake(){
    const wind=c.createLinearGradient(-51,0,-9,0)
    wind.addColorStop(0,'#1febff00');wind.addColorStop(.7,'#17e8f3bf');wind.addColorStop(1,'#ffffff66')
    poly([-51,0,-13,-9,-8,0,-13,9],wind)
    for(let s of [-1,1])stroke([-44,s*6,-26,s*9,-13,s*8],wind,1.8)
    for(let x of [-32,-24]){
      poly([x-3,-7,x+6,0,x-3,7,x,0],x===-24?'#fff5aa':'#97fff5',ink,1.3)
      stroke([x-2,-6,x+5,0,x-2,6],x===-24?'#ffb246':'#29cfff',1.3)
    }
  }
  function drawReturnTrail(u){
    // Read the last visible movement to follow turns around cliffs and bridges.
    // On the first frame use the order direction. Never modify the unit itself.
    let p=history.get(u)
    if(!p){p={};history.set(u,p)}
    let dx=u.tx-u.x,dy=u.ty-u.y
    if(time>p.t&&time-p.t<.16&&(u.x-p.x)**2+(u.y-p.y)**2>.01){
      dx=u.x-p.x;dy=u.y-p.y
    }
    if(time!==p.t)p.a=dx*dx+dy*dy>.02?Math.atan2(dy,dx):u.left?Math.PI:0
    p.x=u.x;p.y=u.y;p.t=time
    c.save();c.translate(u.x,u.y-4);c.rotate(p.a)
    c.scale(1+.055*Math.sin(time*8+(u.phase||0)),1)
    layer('wake',-54,-12,48,24,wake)
    c.restore()
  }
  return {drawWatchCity,drawReturnTrail}
})()
