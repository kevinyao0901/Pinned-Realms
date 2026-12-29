// The deck follows the river tangent. The posts, sails and lamps rise in screen
// space, so their height stays consistent even on a tight bend.
const {drawFerryBoat,drawFerryPier}=(()=>{
  const edge='#251c22',gold='#efb957',sun='#ffe3a0',rope='#ebcc91'
  const hull=[-8,-24,-11,-20,-13,-9,-13,7,-10,16,-6,22,0,27,6,22,10,16,13,7,13,-9,11,-20,8,-24]
  const art=new Map()
  // Cache small, detailed layers at above the maximum playable zoom.
  function layer(key,w,h,paint){
    if(!art.has(key)){
      const target=surface(w*3,h*3),old=c
      try{
        c=target.getContext('2d')
        c.scale(3,3);c.translate(w/2,h/2)
        c.lineCap=c.lineJoin='round'
        paint()
        art.set(key,target)
      }finally{c=old}
    }
    c.drawImage(art.get(key),-w/2,-h/2,w,h)
  }
  function timber(x,y,w,h,tint){
    c.fillStyle=tint
    c.fillRect(x,y,w,h)
  }
  function crate(x,y){
    c.save();c.translate(x,y)
    poly([-4,-3,4,-3,4,3,2,5,-4,5],'#653623',edge,.8)
    poly([-4,-3,-2,-5,4,-5,4,2,-4,2],'#b57339',edge,.55)
    stroke([-4,-2,-2,-4,3,-4],sun,.8)
    stroke([-1,-5,-1,2,-1,4],rope,.9)
    stroke([-4,-1,4,-1],rope,.85)
    c.restore()
  }
  function deck(){
    poly(hull,'#662625',edge,1.7)
    poly([-8,-23,-11,-13,-11,6,-8,16,0,24,8,16,11,6,11,-13,8,-23],'#733925',gold,1.4)
    for(let i=-21;i<21;i+=3){
      const w=Math.min(9.6,8+(i+21)*.25,(24-i)*.73)
      timber(-w,i,w*2,2.5,i%2?'#ad6d40':'#c38547')
      timber(-w,i,w*1.3,.47,'#f5ba6e')
    }
    poly([-11,-18,10,-20,10,-3,-7,4,-10,-3],'#3825278c')
    for(const side of [-1,1]){
      c.save();c.scale(side,1)
      stroke([7,-24,11,-20,13,-9,13,7,10,16,6,22,0,27],side===1?gold:sun,1.2)
      stroke([8,-20,11,-9,11,7,8,16,0,24],'#1f3441',1.6)
      for(let i=-16;i<=14;i+=6){
        oval(Math.abs(i)>12?10:12,i,1.1,1.1,edge)
        oval(Math.abs(i)>12?9.8:11.8,i-.3,.75,.75,sun)
      }
      c.restore()
    }
    // Lacquered stern canopy, bronze ridge caps and a striped bow.
    poly([-9,-7,-11,-19,-8,-22,8,-22,11,-19,9,-7],'#14404d',edge,1.2)
    poly([-10,-19,-8,-22,8,-22,10,-19,9,-17,-10,-17],'#418581')
    for(let j=-17;j<-7;j+=3)stroke([-10,j,0,j+1,10,j],'#538884',.7)
    stroke([-11,-10,-9,-8,0,-7,9,-8,11,-10],gold,1.6)
    stroke([-10,-20,0,-19,10,-20],sun,1.1)
    stroke([0,-21,0,-8],gold,1.1)
    crate(-4,10);crate(4,8)
    poly([-8,14,8,14,0,24],'#224758',edge,.65)
    stroke([-5,15,0,21,5,15],sun,1)
    for(const side of [-1,1])oval(side*7,18,1,1,'#fff6bb')
  }
  function glow(){
    const gradient=c.createRadialGradient(0,0,0,0,0,11)
    gradient.addColorStop(0,'#fff19bd9')
    gradient.addColorStop(.36,'#ffb32882')
    gradient.addColorStop(1,'#ff802000')
    timber(-11,-11,22,22,gradient)
  }
  function lantern(){
    stroke([0,2,0,7],'#af3820',1.4)
    oval(0,6,.8,.7,gold)
    oval(0,0,3.3,4,'#db4819',edge,1.1)
    oval(0,0,2.3,3.7,'#ffae20')
    oval(-.5,-.6,1.35,2.65,'#fffebd')
    for(let y of [-4.4,3.4]){
      timber(-2,y,4,1.3,edge)
      timber(-1.5,y,3,.5,sun)
    }
  }
  function lamp(x,y,phase){
    c.save();c.translate(x,y)
    c.globalAlpha*=.82+.14*Math.sin(time*4+phase)
    layer('lit',22,22,glow)
    c.rotate(.08*Math.sin(time*2.3+phase))
    layer('lantern',10,16,lantern)
    c.restore()
  }
  function dock(){
    c.translate(-16,0)
    poly([-2,-8,33,-8,37,13,2,15,-3,12],'#111d2959')
    for(let x of [1,15,30]){
      timber(x-1,-9,3,24,edge)
      timber(x-1,-9,1.4,23,'#955334')
    }
    timber(-2,-10,35,22,edge)
    for(let i=0;i<8;i++){
      let x=i*4.1-1
      timber(x,-9.5,3.8,19,i%2?'#ac6b3c':'#be8650')
      timber(x,-9.5,1,18,'#e2ba7e')
      timber(x+.8,9.5,3,1,'#754329')
      timber(x+2,-6+(i%3)*2,.47,9,'#71401e77')
      for(let y of [-7,6])oval(x+1.85,y,.46,.46,edge)
    }
    for(let x of [0,16,31])for(let y of [-9,9]){
      oval(x+1,y+.5,3,1.8,'#43241577')
      timber(x-1.8,y-5,3.6,6,'#563424')
      timber(x-1.7,y-5,1.3,5,'#93522a')
      timber(x-1.8,y-2.2,3.6,1.1,rope)
      oval(x,y-5,2.25,1.6,edge)
      oval(x,y-5.4,1.9,1.1,'#f1ca8f')
    }
    stroke([0,-13,6,-11,11,-11,16,-13],rope,.8)
    stroke([0,5,6,7,11,7,16,5],rope,.8)
    crate(25,1);crate(17,2)
    oval(10,-2,3.7,3.2,edge)
    oval(10,-3,3.5,3,'#a76234')
    oval(10,-6,3.5,2.4,edge)
    oval(10,-6,2.8,1.8,rope)
    stroke([7,-3,9,-2,12,-2,13,-3],'#604636',1)
    stroke([23,-5,23,-30],edge,3.6)
    stroke([22,-5,22,-30],'#e39949',1.2)
    stroke([13,-25,32,-25],edge,3)
    stroke([13,-26,32,-26],sun,1)
    stroke([18,-25,23,-20],'#96542c',2)
    oval(23,-31,2.2,2.2,gold)
    stroke([15,-25,15,-20],edge,.9)
  }
  function berth(y){
    // Keep the leading corner clear of the bow where the current bends.
    return Math.max(19+Math.abs(river(y+6)-river(y-6))*.7,widthAt(y)-10)
  }
  function drawFerryPier(bridgeY,owner,active){
    const y=bridgeY-54,x=river(y)+berth(y)
    const team=teams[owner]
    c.save();c.translate(x+16,y)
    layer('quay',48,68,dock)
    c.translate(-16,0)
    const flutter=Math.sin(time*3+y)
    poly([24,-24,32,-24,32+flutter,-10,28+flutter,-13,24+flutter,-10],team?.dark||'#a03928',edge,.9)
    stroke([25,-23,31,-23],gold,.9)
    gem(28+flutter*.35,-18,2.8,3.6,team?.light||sun,team?.color||gold)
    if(active)lamp(15,-18,y)
    else{
      oval(15,-18,3.2,4.3,edge)
      oval(15,-18,2.6,3.6,'#ab4227')
      stroke([15,-14,15,-12],gold,1.1)
    }
    c.restore()
  }
  function sail(owner){
    const team=teams[owner]
    const cloth=c.createLinearGradient(-13,-8,13,-3)
    cloth.addColorStop(0,team?.dark||'#9c2b1a')
    cloth.addColorStop(.25,team?.color||'#e45520')
    cloth.addColorStop(.56,team?.light||'#ffbc55')
    cloth.addColorStop(1,team?.color||'#d63e1e')
    poly([-13,-2,-10,-10,-8,-18,-5,-25,9,-28,8,-24,11,-19,10,-15,12,-11,11,-8,14,-4,2,-2,-5,-1],cloth,edge,1.7)
    poly([9,-28,8,-24,11,-19,10,-15,12,-11,11,-8,14,-4,4,-2,7,-12],'#46172144')
    stroke([-13,-2,-10,-10,-8,-18,-5,-25,9,-28],sun,1.1)
    for(const rib of [[-14,-2,-5,-1,3,-2,15,-4],[-11,-9,-4,-7,4,-8,13,-11],[-9,-15,-4,-13,4,-14,12,-18],[-7,-21,-4,-19,4,-20,10,-23]]){
      stroke(rib,'#58221a',1.3)
      stroke(rib,'#fbd17d',.6)
    }
    // Gilt star inside a dark enamel seal, legible in the four livery colours.
    oval(0,-13,5.6,5.6,sun)
    oval(0,-13,4.9,4.9,'#163440')
    poly([0,-17.5,1.4,-14.4,4.5,-13,1.4,-11.6,0,-8.5,-1.4,-11.6,-4.5,-13,-1.4,-14.4],team?.light||'#ffdc67')
  }
  function steering(side,motion){
    c.save();c.scale(side,1)
    for(let i=-1;i<=1;i++){
      const y=i*7+1
      const tip=y+motion
      stroke([9,y,19,tip],edge,2.1)
      stroke([9,y,19,tip],sun,.95)
      stroke([17,y+motion*.8,20,tip],'#e69a48',2.1)
      stroke([20,tip-2,21,tip,20,tip+2],'#cffafa8f',.9)
    }
    c.restore()
  }
  function wake(){
    for(let side of [-1,1]){
      c.save();c.scale(side,1)
      stroke([0,27,7,22,12,16,15,6,15,-10,18,-25],'#bcf3eabe',1.6)
      for(let j=0;j<5;j++){
        let v=(time*1.2+j*.2)%1,y=17-v*47
        const x=14+v*6
        stroke([x-1,y,x,y-3,x+.4,y-5],'#cfedee94',1.1)
      }
      c.restore()
    }
  }
  function drawFerryBoat(x,y,direction,owner,moored){
    const angle=Math.atan((river(y+15)-river(y-15))/30)
    const cs=Math.cos(angle),sn=Math.sin(angle),t=time*3.5
    const bob=Math.sin(t*.7)*.55
    const X=(a,b)=>a*cs+b*sn*direction
    const Y=(a,b)=>b*cs*direction-a*sn
    c.save();c.translate(x,y)
    c.lineJoin=c.lineCap='round'
    if(moored){
      const post=berth(y)
      for(let side of [-1,1]){
        const ax=X(11,side*9),ay=Y(11,side*9)-3,by=9*side*direction-4
        stroke([ax,ay,(ax+post)/2,(ay+by)/2+1.4,post,by],rope,.95)
      }
    }
    c.save();c.rotate(-angle);c.scale(1,direction)
    oval(2,2,15,27,'#0b21377a')
    if(!moored){
      const channel=Math.min(widthAt(y-15),widthAt(y),widthAt(y+15))
      c.save();c.scale(Math.min(1,(channel-1)*cs/21),1)
      wake()
      for(let side of [-1,1])steering(side,Math.sin(t)*5)
      c.restore()
    }
    poly(hull,'#392326',edge,1.6)
    c.restore()
    // The trim and keel stay below the deck through the whole bobbing cycle.
    c.save();c.translate(0,-1.6+bob*.4);c.rotate(-angle);c.scale(1,direction)
    poly(hull,'#8c3822',gold,.7);c.restore()
    c.save();c.translate(0,-3.8+bob);c.rotate(-angle);c.scale(1,direction)
    layer('deck',32,60,deck);c.restore()
    function post(a,b,k){
      const px=X(a,b),py=Y(a,b)+bob
      stroke([px,py-3,px,py-13],edge,2.2)
      stroke([px-.4,py-3,px-.4,py-13],gold,.7)
      lamp(px,py-13,k)
      // Keep reflected light on the water instead of painting over the deck.
      const side=a?Math.sign(a):direction===1?-1:1
      const rx=X(a?16*side:9*side,b),ry=Y(a?16*side:9*side,b)
      for(let i=0;i<4;i++){
        const dx=rx+Math.sin(t+k+2*i)*1.3
        const dy=ry+.5+i*1.4
        if(dy<24)stroke([dx-1,dy,dx+2,dy],i%2?'#ffbc4077':'#ffde8fb0',1)
      }
    }
    function mast(){
      const mx=X(0,2),my=Y(0,2)-4+bob
      for(const side of [-1,1])stroke([mx,my-31,X(11*side,4),Y(11*side,4)-4+bob],rope,.7)
      c.save();c.translate(mx,my)
      stroke([0,1,0,-35],edge,2.8)
      stroke([-.55,0,-.55,-35],gold,.95)
      const v=Math.sin(t*1.3)*1.2
      poly([0,-35,8,-36,14,-35+v,11,-32+v,14,-30+v,8,-31,0,-29],teams[owner]?.light||sun,edge,.8)
      c.rotate(.03*Math.sin(t*.9))
      // Keep the lower boom clear of both the bow and stern lanterns.
      layer('sail'+(teams[owner]?.i??-1),32,60,()=>sail(owner))
      c.restore()
    }
    if(direction>0){post(-10,-13,1);post(10,-13,2);mast();post(0,20,3)}
    else{post(0,20,3);mast();post(-10,-13,1);post(10,-13,2)}
    c.restore()
  }
  return {drawFerryBoat,drawFerryPier}
})()
