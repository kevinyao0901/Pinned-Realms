// A mill and its grain store, a signal tower, an ironworks and the royal dais.
// The masonry, cloth, metalwork and roofs are baked once per livery. Only the
// moving parts are drawn during combat. No terrain or simulation RNG is used.
const {drawPostModel,drawThroneModel}=(()=>{
  const cache=new Map(),pi=Math.PI
  const ink='#231b23',bronze='#815026',gilt='#e1a94b',shine='#ffedb1',snow='#fff6d1'
  const limestone=['#897964','#fae3b4','#cdb997','#89796a','#504654']
  const brass=['#ad6425','#fff49a','#f6bc45','#9b521e','#643322']
  const lead=['#26394a','#81a8ae','#4e717d','#364559','#162339']
  const wood=['#704323','#f1bc70','#c68844','#97542c','#522c22']
  const neutral={i:-1,light:'#ffe993',color:'#deb151',dark:'#894829'}
  const box=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)}
  function ramp(x0,y0,x1,y1,colors){
    const g=c.createLinearGradient(x0,y0,x1,y1)
    colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s))
    return g
  }
  function shineAt(x,y,r,tint){
    const g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,tint);g.addColorStop(1,tint.slice(0,7)+'00')
    box(x-r,y-r,r*2,r*2,g)
  }
  function sprite(key,render,x=-38,y=-61,w=76,h=80){
    if(!cache.has(key)){
      const original=c,large=surface(3*w,3*h),small=surface(w,h)
      try{
        c=large.getContext('2d')
        c.scale(3,3);c.translate(-x,-y)
        c.lineJoin=c.lineCap='round'
        render()
        c=small.getContext('2d')
        c.imageSmoothingQuality='high';c.drawImage(large,0,0,w,h)
        cache.set(key,{large,small})
      }finally{c=original}
    }
    const image=cache.get(key)
    c.drawImage(cam.k<.75?image.small:image.large,x,y,w,h)
  }
  // Visible half of a tapered cylinder. Courses follow the taper and the
  // elliptical plane of its foundation, including the offset mortar joints.
  function drum(x,top,bottom,w,v,depth,colors,courses=0,stones=9,cap=true){
    const point=(a,t)=>{
      const r=w+(v-w)*t
      return [x+r*Math.sin(a),top+(bottom-top)*t+r*depth*Math.cos(a)]
    }
    const wall=[]
    for(let i=-12;i<=12;i++)wall.push(...point(i*pi/24,0))
    for(let i=12;i>=-12;i--)wall.push(...point(i*pi/24,1))
    const width=Math.max(w,v)
    poly(wall,ramp(x-width,top,x+width,top,colors),ink,.8)
    for(let j=0;j<courses;j++){
      const t=j/courses,u=(j+1)/courses
      const line=[]
      for(let i=-12;i<=12;i++)line.push(...point(i*pi/24,t))
      stroke(line,'#3a21345e',.65)
      for(let k=.5*(j%2);k<stones;k++){
        const a=pi*(k/stones-.5)
        stroke([...point(a,t),...point(a,u)],'#24172773',.48)
      }
    }
    if(cap)oval(x,top,w,w*depth,ramp(x-w,0,x+w,0,colors))
  }
  function groundRing(){
    oval(2,5,32,11,'#20202bb0')
    drum(0,-1,2,29,30,.4,limestone,1,16)
    oval(0,-1,27,10.4,'#785545')
    oval(0,-1,25,9,'#baa16f')
    for(let i=0;i<7;i++)oval(27*Math.sin(i*2.6),5*Math.cos(i*2.6),1.8,1.1,'#4b4833')
  }
  function arch(x,y,w,h,wall,inside){
    const rr=w/2
    c.beginPath();c.moveTo(x-rr,y);c.lineTo(x-rr,y-h+rr)
    c.arc(x,y-h+rr,rr,pi,2*pi);c.lineTo(x+rr,y);c.closePath()
    c.fillStyle=inside;c.fill();c.lineWidth=1.4;c.strokeStyle=wall;c.stroke()
  }
  function roof(x,y,w,h,d,palette,thatch){
    const pt=(a,v)=>[x+w*v*Math.sin(a),y+h*(v+.09*Math.sin(pi*v))+d*v*Math.cos(a)]
    const fan=v=>{
      const outline=[x,y]
      for(let j=-16;j<=16;j++)outline.push(...pt(j*pi/32,v))
      return outline
    }
    drum(x,y+h-.7,y+h+1.8,w,w*.97,d/w,wood)
    poly(fan(1),ramp(x-w,y,x+w,y,palette),ink,1.3)
    for(let i=1;i<=4;i++){
      let arc=[]
      for(let j=-16;j<=16;j++)arc.push(...pt(j*pi/32,i/4))
      stroke(arc,i===4?shine:'#51342373',i===4?1.25:.9)
    }
    if(thatch){
      for(let i=0;i<64;i++){
        const a=(i/63-.5)*pi,v=.48+.44*Math.sin(i*17)
        stroke([...pt(a,v),...pt(a,Math.min(1,v+.23))],i%3?'#fce0a25e':'#6b351d88',.58)
      }
    }else for(let j=-3;j<=3;j++)stroke([...pt(j*pi/7,.05),...pt(j*pi/7,1)],gilt,.7)
    oval(x,y,1.5,1.7,bronze);oval(x-.35,y-.55,1.1,1,shine)
  }
  function bag(x,y){
    oval(x+.4,y+2,4.3,1.8,'#421e2280')
    oval(x,y,3.8,4.3,ink)
    oval(x,y-.1,3.2,3.8,ramp(x-3,y,x+3,y,['#ae7e4b','#ffe095','#ae7a43']))
    poly([x,y-2,x-2,y-5,x+2,y-5],'#f9d483',bronze,.5)
    stroke([x-1.5,y-3,x+1.5,y-3],'#74422e',.9)
    stroke([x-.8,y-2,x-1.3,y-.3,x-1,y+2],'#fce9af',.6)
    stroke([x+2,y+.7,x+1.2,y+2],'#9f6e40',.55)
  }
  function granary(team){
    groundRing()
    const straw=['#a04d1c','#fad66d','#e79c25','#b26923','#723d29']
    for(const side of [-1,1]){
      const x=side*18
      drum(x,-18,1,8,9,.44,wood,1,10)
      for(let y of [-17,-9,-3])drum(x,y,y+1.3,9,9,.4,lead,0,0,false)
      roof(x,-31,11,12,4,straw,true)
    }
    drum(-3,-21,2,12,16,.41,limestone,4)
    drum(-3,-22,-18,14,14,.37,[team.dark,team.light,team.color,team.dark])
    for(let x of [-14,-10,4,9])stroke([x,-14,x+(x<0?-2:2),x<0?5:6],'#79482c',1.5)
    for(let x of [-12,6]){
      arch(x,0,3.3,7,bronze,ink)
      box(x-1,-5,2,4,team.color)
      box(x-1,-5,1,4,team.light)
    }
    arch(-3,8,10,15,bronze,ink)
    arch(-3,8,7,13,'#462723','#5b3529')
    for(let x of [-5,-3,-1])stroke([x,-2,x,7],'#cf8d52',.85)
    stroke([-6,1,0,1,-6,6,0,6],bronze,1.4)
    for(let j=0;j<3;j++)box(-10-j,8+2*j,14+2*j,2,ramp(0,8+2*j,0,10+2*j,['#ebce8e','#7a5030']))
    roof(-3,-42,17,20,5.7,straw,true)
    for(let i=0;i<6;i++){
      const x=-23+i*1.8,y=9-i%3
      stroke([x,y,x-2,y-9],gilt,1.3);oval(x-2,y-9,1,2.4,'#ffe991')
      stroke([x-1,y-5,x-4,y-8],gilt,.8)
    }
    stroke([-24,4,-13,4],bronze,1.6)
    bag(16,1);bag(22,5);bag(13,7)
    oval(-3,-21,4,4,bronze)
    oval(-3,-21,3,3,shine)
  }
  function millSails(){
    for(let i=0;i<4;i++){
      stroke([0,0,0,-19],ink,2.4)
      stroke([0,0,0,-19],gilt,1.2)
      poly([0,-5,3,-6,5,-18,0,-18],ramp(0,-17,5,-17,['#ac6628',snow,'#fff7de','#af7233']),ink,.9)
      for(let y=-9;y>=-15;y-=3)stroke([0,y,2-y*.12,y],'#ad7235',.55)
      c.rotate(pi/2)
    }
    oval(0,0,3.6,3.6,ink);oval(0,0,2.7,2.7,gilt)
    oval(-.3,-.5,1.7,1.7,'#704125');oval(-1,-1,.9,.9,shine)
  }
  function beacon(team){
    groundRing()
    for(let side of [-1,1]){
      let x=side*19
      drum(x,-9,3,7,8,.45,limestone,3,6)
      roof(x,-19,8,10,3.4,lead,false)
      arch(x,4,3,6,bronze,ink)
    }
    drum(0,-5,3,13,18,.51,limestone,2,11)
    drum(0,-24,-3,10,14,.45,limestone,5)
    for(let i=-1;i<=1;i++)arch(i*7,-7-2*Math.abs(i),2.5,6,bronze,ink)
    for(let side of [-1,1]){
      const x=side*10
      poly([x,-18,x+side*3,-18,x+side*6,3,x+side*1,6],ramp(x,0,x+side*5,0,limestone),ink,.6)
    }
    arch(0,9,8,13,bronze,ink)
    for(let i=-1;i<=1;i++)stroke([i*2,-2,i*2,8],'#775337',.8)
    for(let i=1;i<8;i+=3)stroke([-3.5,i,3.5,i],gilt,.85)
    for(let i=0;i<3;i++)box(-6-i,8+2*i,12+2*i,2,ramp(0,8+2*i,0,10+2*i,['#f4de9b','#705145']))
    drum(0,-28,-23,16,10,.4,wood,1,11)
    drum(0,-31,-28,17,17,.4,limestone,1,12)
    for(let i=-4;i<=4;i++){
      const x=Math.sin(i*pi/8)*15,y=Math.cos(i*pi/8)*6-31
      box(x-1.75,y-3,3.5,4,ink);box(x-1.4,y-2.5,2.8,3,i<2?'#d6bc8a':'#947759')
      box(x-1.5,y-3,3,1,shine)
    }
    poly([-5,-24,5,-24,5,-10,0,-6,-5,-10],team.dark,gilt,1.3)
    poly([-3,-24,3,-24,3,-11,0,-8,-3,-11],team.color)
    gem(0,-16,2.5,4.5,team.light,shine)
    drum(0,-35,-31,11,7,.35,brass,1,8)
    oval(0,-35,9.4,2.8,'#123444')
    oval(0,-35,7.4,2,'#9bfbff')
  }
  function signal(){
    const t=time*4,s=Math.sin(t)*2
    c.save();c.translate(0,-35)
    sprite('halo',()=>shineAt(0,0,18,'#00f7ffcc'),-18,-18,36,36)
    poly([-6,1,-9,-5,-6,-12,-3,-8,-2+s,-16,3+s,-22,2+s,-14,6,-9,8,-12,9,-4,5,1,0,2],'#18e2f3','#0d4566',1.1)
    poly([-5,1,-5,-6,-2,-3,s,-13,3,-7,4,-2,6,-5,4,1,0,2],'#f6fff6')
    for(let i=0;i<4;i++){
      const k=(time*1.4+.25*i)%1
      oval(Math.sin(i*2+t*.35)*10,-3-17*k,1-k*.6,1.3-k*.6,'#ccffff')
    }
    c.restore()
  }
  function chimney(x,y,w){
    const brick=['#b65833','#c4703c','#914429','#6f3625','#3f2630']
    drum(x,y,-10,w*.8,w*1.25,.45,brick,6,5)
    drum(x,y-1,y+2,w,w,.39,lead)
    drum(x,y-4,y-1,w*1.06,w,.4,wood)
    oval(x,y-4,w*.76,w*.28,ink)
    oval(x,y-3.7,w*.58,w*.16,'#ff9745')
  }
  function forge(team){
    groundRing()
    chimney(-21,-30,4);chimney(-11,-39,5.5)
    poly([-21,-22,21,-22,23,5,6,10,-21,5],ramp(-21,0,23,0,['#663923','#bb7040','#955437','#4c2c26']),ink,1.4)
    for(let i=0;i<5;i++)stroke([-21,-10+i*3,6,-6+i*3,22,-10+i*3],'#30172278',.8)
    for(let x of [-19,-12,6,19])stroke([x,-17,x,4],bronze,2.6)
    const slates=[-14,-28,13,-28,26,-12,6,-8,-27,-13]
    poly(slates,ramp(-25,0,23,0,lead),ink,1.8)
    for(let i=1;i<5;i++){
      const a=i/5
      stroke([-14-13*a,-28+15*a,6,-28+20*a,13+13*a,-28+16*a],'#1e2132',1)
      stroke([-14-13*a,-28+15*a+.7,6,-28+20*a+.7,13+13*a,-28+16*a+.7],'#ffedcb70',.45)
    }
    for(let i=-2;i<3;i++)stroke([i*5,-28,i*10+1,-10-Math.abs(i)],'#18293899',.7)
    stroke([-27,-13,6,-8,26,-12],ink,3);stroke([-27,-14,6,-9,26,-13],gilt,1.3)
    stroke([-15,-28,14,-28],ink,3.4);stroke([-15,-29,14,-29],shine,1.1)
    poly([-5,-19,5,-19,5,-11,0,-7,-5,-11],team.dark,gilt,1.2)
    gem(0,-14,3.5,4,team.light,team.color)
    arch(1,9,18,18,'#49312d',ink)
    for(let i=0;i<9;i++){
      const a=i*pi/8
      stroke([1+8*Math.cos(a),-8*Math.sin(a),1+10*Math.cos(a),-10*Math.sin(a)],i<4?'#88614b':'#d0975e',2.7)
    }
    arch(1,9,13,14,'#722725',ramp(0,8,0,-6,['#ffdc4e','#ff6820','#872120','#25171e']))
    for(let i=-3;i<=5;i+=2)stroke([i,8,i,6+Math.sin(i)*2],'#ffec8a',1.7)
    for(let i=0;i<2;i++)box(-8-i,9+2*i,18+2*i,2,ramp(0,9+2*i,0,11+2*i,['#e0934c','#603d32']))
    // Heavy cast anvil and a brass flywheel on either side of the hearth.
    drum(-17,3,7,6,7,.45,wood,1,6)
    poly([-29,-7,-10,-7,-10,-3,-14,-2,-13,3,-21,3,-20,-2,-25,-3],ramp(-25,0,-10,0,lead),ink,1.1)
    stroke([-29,-7,-10,-7],snow,1.5);stroke([-21,3,-13,3],'#93a8ad',1.5)
    oval(19,1,8,8,ink);oval(19,1,6.8,6.8,gilt);oval(19,1,5.5,5.5,'#493734')
  }
  function flywheel(){
    for(let i=0;i<10;i++){
      const a=i*pi/5
      stroke([0,0,8*Math.cos(a),8*Math.sin(a)],i%2?'#aa692f':gilt,1.8)
    }
    oval(0,0,3,3,bronze);oval(-.5,-.5,2,2,shine)
  }
  function smoke(phase,x,y){
    c.save()
    for(let i=0;i<4;i++){
      let v=(phase+time*.65+i*.25)%1
      c.globalAlpha=.52*(1-v)
      oval(x+v*(7+Math.sin(phase+time)*2),y-v*16,2+v*3,2+v*2,'#ebdbc7')
    }
    c.restore()
  }
  function banner(team,x,y){
    c.save();c.translate(x,y)
    const f=Math.sin(time*3.5+x)*1.4
    stroke([0,21,0,0],ink,2.5);stroke([-.45,21,-.45,0],gilt,.9)
    poly([0,0,9,-1,20,1+f,16,6+f,20,12+f,9,10,0,12],team.color,ink,1.6)
    poly([1,1,9,0,18,1+f,14,5+f,8,4,1,6],team.light)
    stroke([1,11,9,9,18,11+f],team.dark,1.6)
    gem(7,5,3,4,team.dark,ink)
    oval(0,-1,2,2,bronze);oval(-.45,-1.55,1.25,1.25,shine)
    c.restore()
  }
  const structures={granary,beacon,forge}
  function drawPostModel(x,y,kind,owner){
    const team=teams[owner]||neutral
    c.save();c.translate(x,y)
    c.lineJoin=c.lineCap='round'
    sprite(kind+team.i,()=>structures[kind](team))
    if(kind==='granary'){
      c.save();c.translate(-3,-21);c.scale(1,.92);c.rotate(pi/4+time*.5)
      sprite('mill',millSails,-22,-22,44,44)
      c.restore()
    }else if(kind==='beacon')signal()
    else{
      smoke(0,-11,-44);smoke(.6,-21,-35)
      c.save();c.translate(1,5)
      c.globalAlpha*=.72+.17*Math.sin(time*9)+.09*Math.cos(time*14)
      sprite('fire',()=>shineAt(0,0,14,'#ff8a07d9'),-14,-14,28,28)
      c.restore()
      c.save();c.translate(19,1);c.rotate(-time*.42)
      sprite('wheel',flywheel,-10,-10,20,20)
      c.restore()
    }
    banner(team,16,kind==='beacon'?-46:-40)
    c.restore()
  }
  function throne(team){
    const velvet=team===neutral?['#192237','#385d79','#183751']:[team.dark,team.color,team.dark]
    oval(2,4,34,16,'#12182999')
    drum(0,0,3,32,34,.43,lead,1,18)
    drum(0,-2,0,32,32,.43,brass,1,16)
    drum(0,-6,-2,28,30,.44,limestone,1,14)
    oval(0,-6,26,10,ramp(-26,0,26,0,lead))
    for(let i=0;i<4;i++){
      const w=12+i*2,y=4+i*3
      box(-w,y,w*2,3,ramp(0,y,0,y+3,[shine,'#8d6436']))
      box(-w*.65,y,w*1.3,3,ramp(-w*.65,0,w*.65,0,velvet))
      box(-w*.65,y,w*1.3,.55,'#fff5bf99')
      for(let s of [-1,1])box(s*w*.66,y,1.1,3,gilt)
    }
    // Four votive seats with a stone for each city.
    for(let i=0;i<4;i++){
      const x=[-26,-19,19,26][i],y=i===0||i===3?-4:4
      drum(x,y-9,y,4,4.8,.48,brass,2,6)
      oval(x,y-9,3.5,2,ink)
      gem(x,y-11,3.2,4.7,teams[i].color,teams[i].light)
    }
    poly([-13,-18,13,-18,10,5,-10,5],ramp(-13,0,13,0,brass),ink,1.7)
    poly([-10,-16,10,-16,8,4,-8,4],ramp(-9,0,9,0,velvet),shine,1)
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      const x=5*i,y=-4+3*j
      poly([x-2.5,y,x,y-1.5,x+2.5,y,x,y+1.5],'#ffffff12','#2a1e3455',.45)
      oval(x,y,.45,.45,shine)
    }
    for(const side of [-1,1]){
      c.save();c.scale(side,1)
      poly([10,-6,16,-8,13,6,10,6],ramp(10,0,16,0,brass),ink,1)
      oval(13,-6,3.5,2.8,bronze);oval(12.5,-7,2.9,2.1,shine)
      c.restore()
    }
    poly([-9,0,9,0,10,3,-10,3],ramp(-9,0,9,0,velvet),gilt,1.2)
    poly([-14,-10,-18,-24,-8,-18,0,-29,8,-18,18,-24,14,-10,7,-8,-7,-8],
      ramp(-14,-23,15,-15,brass),ink,1.8)
    stroke([-14,-11,-18,-24,-8,-18,0,-29,8,-18,18,-24,14,-11],shine,1.25)
    stroke([-13,-13,-7,-11,7,-11,13,-13],bronze,1.2)
    for(const s of [-1,1]){
      oval(s*18,-24,2,2,bronze)
      oval(s*18-.25,-24.5,1.5,1.5,shine)
    }
    gem(0,-18,5.2,6.6,ink,bronze)
    gem(0,-18,4,5,team===neutral?'#f15c35':team.color,team===neutral?'#ffc36d':team.light)
    oval(-1,-20,1,1,snow)
  }
  function drawThroneModel(x,y,owner){
    const team=teams[owner]||neutral
    c.save();c.translate(x,y)
    sprite('dais'+team.i,()=>throne(team),-38,-34,76,56)
    const k=.5+.5*Math.cos(time*2)
    c.globalAlpha*=.32+.68*k
    gem(-10,-19,1+2*k,2+4*k,snow,shine)
    gem(11,-13,2-k,3-k,snow,shine)
    c.restore()
  }
  return {drawPostModel,drawThroneModel}
})()
