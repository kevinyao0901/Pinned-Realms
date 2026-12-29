// Festival square. The stonework, water and lantern reflections form a single
// static layer. Leave the counter, concession carts and crowd to the caller.
function paintMarket(g){
  const pi=Math.PI,ink='#10172a',dark='#121e30',bronze='#97532f'
  const gold='#ed9f4a',cream='#ffe9a0',red='#af3928',wood='#4e2525'
  let seed=671442
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  function path(a){
    g.beginPath();g.moveTo(a[0],a[1])
    for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1])
  }
  function poly(a,c,e,w=1){
    path(a);g.closePath();g.fillStyle=c;g.fill()
    if(e){g.strokeStyle=e;g.lineWidth=w;g.stroke()}
  }
  function line(a,c,w=1){path(a);g.lineWidth=w;g.strokeStyle=c;g.stroke()}
  function dot(x,y,r,h,c,a=0){
    g.beginPath();g.ellipse(x,y,r,h,a,0,pi*2);g.fillStyle=c;g.fill()
  }
  function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function grad(x,y,X,Y,...colors){
    const q=g.createLinearGradient(x,y,X,Y)
    colors.forEach((c,j)=>q.addColorStop(j/(colors.length-1),c))
    return q
  }
  function halo(x,y,r,c,h=r){
    g.save();g.translate(x,y);g.scale(1,h/r)
    const q=g.createRadialGradient(0,0,0,0,0,r)
    q.addColorStop(0,c);q.addColorStop(1,c.slice(0,7)+'00')
    rect(-r,-r,2*r,2*r,q);g.restore()
  }
  function ring(x,y,r,c,w=1){
    g.beginPath();g.arc(x,y,r,0,2*pi);g.lineWidth=w;g.strokeStyle=c;g.stroke()
  }
  function jewel(x,y,w,h,a,b){
    poly([x-w,y,x,y-h,x+w,y,x,y+h],b,ink,.73)
    poly([x-w+.36,y,x,y-h+.39,x,y+h-.5],a)
  }
  const slate=['#32495a','#304758','#365063','#384e62','#2e4358','#374c5d','#344b61']
  const walk=['#577482','#567582','#52707b','#587887','#4d6b79','#506e7b','#5c7982']
  const waterStone=['#556674','#59646c','#676c73','#535e67','#4c6166']
  function tile(x,y,w,h,colors,bright=false){
    const pick=colors[Math.floor(random()*colors.length)]
    const a=.77+random()*1.47,b=.69+random()*1.11
    const body=[x,y+a,x+a,y,x+w-1,y+.24,x+w,y+b,x+w,y+h-1.3,x+w-a,y+h,x+b,y+h-.13,x,y+h-b]
    poly(body,pick,bright?'#243447a9':'#0e223682',.68)
    line([x+.44,y+h-2,x+.44,y+a,x+a,y+.36,x+w-1.84,y+.48],'#c4e4da45',.61)
    line([x+1,y+h-.82,x+w-a,y+h-.71,x+w-.4,y+h-2],'#10243993',.8)
    if(random()<.21){
      const u=x+w*(.23+random()*.52)
      line([u,y,u-2,y+h*.25,u+.59,y+h*.31,u-random()*4,y+h*.53],'#11253588',.56)
    }
    for(let j=0;j<8;j++){
      const u=x+1+random()*(w-2),v=y+1+random()*(h-2)
      dot(u,v,.3+random()*1.21,.24+random()*.32,j%2?'#a1bfbd3c':'#0c21354c',random()-.5)
    }
  }
  function square(){
    rect(0,0,660,460,'#213450')
    for(let y=-9;y<460;y+=13.5){
      for(let x=-random()*32-2;x<660;){
        const w=21+random()*18
        tile(x,y,w,13.5,slate);x+=w
      }
    }
    for(let j=0;j<117;j++){
      const x=660*random(),y=460*random()
      halo(x,y,13+random()*56,j%3?'#0b163649':'#6db2bd29',14+random()*21)
    }
    halo(330,226,253,'#6c9a991f')
    for(let i=0;i<72;i++){
      const x=random()*660,y=random()*460
      for(let j=0;j<13;j++){
        const a=pi*random()*2,r=2+random()*16
        const u=x+r*Math.cos(a),v=y+r*Math.sin(a)
        dot(u,v,.34+random()*1.26,.31+random()*.62,j%3?'#97885396':'#b64d338a',a)
      }
    }
  }
  // A lane is exactly 72 units across in the local normal direction. Extend
  // each approach past the canvas edge so there is no visible end cap.
  function lane(x,y){
    const len=Math.hypot(330-x,230-y)
    g.save();g.translate(x,y);g.rotate(Math.atan2(230-y,330-x))
    rect(-65,-41,len+70,82,grad(0,-41,0,41,'#05122000','#0c152d','#172735','#0c152d','#05122000'))
    rect(-65,-36,len+70,72,'#314757')
    for(let j=0;j<4;j++)for(let a=-63+(j%2)*14;a<len;){
      const w=27+random()*10
      tile(a,-31.5+j*15.75,w,15.75,walk,true);a+=w
    }
    for(let s of [-1,1]){
      for(let u=-54;u<len;u+=17.5){
        tile(u,s>0?31.42:-35.9,17.5,4.48,waterStone)
        if((u+54)%70===0)jewel(u+9,s*33.5,5.8,2.56,'#9bb8ac','#387780')
      }
      for(let k of [31,35.75])line([-64,s*k,len,s*k],'#9bd8c9a6',.92)
      line([-64,s*37,len,s*37],'#0a182bc2',1.68)
    }
    rect(-60,-30,len+60,60,grad(0,-30,0,30,'#1e344c64','#8cc8cb13','#f2f0cd13','#8cc8cb10','#1e344c6c'))
    for(let j=0;j<47;j++){
      const x=random()*len,y=(random()-.5)*67
      halo(x,y,9+random()*26,j%3?'#20345129':'#b1d8da32',4+random()*10)
    }
    g.restore()
  }
  function roundel(){
    g.save();g.translate(330,230)
    dot(0,2,98,96,'#101f33a6')
    dot(0,0,95,95,'#192e40')
    const at=(a,r)=>[r*Math.sin(a),-r*Math.cos(a)]
    function course(R,r,n,offset,colors){
      for(let j=0;j<n;j++){
        const a=(j+offset)*pi*2/n,b=a+2*pi/n
        const p=[...at(a,r),...at(a,R),...at((a+b)*.5,R),...at(b,R),
          ...at(b,r),...at((a+b)*.5,r)]
        poly(p,colors[Math.floor(random()*colors.length)],'#213548',.83)
        line([...at(a,R-.69),...at((a+b)*.5,R-.69),...at(b,R-.69)],'#aecbc876',.78)
        for(let k=0;k<9;k++){
          const [u,v]=at(a+random()*(b-a),r+random()*(R-r))
          dot(u,v,1.13,.43,k%2?'#c2dadc37':'#0f213b54',a)
        }
      }
    }
    course(94.36,83,48,0,walk)
    course(82,75,48,.5,['#315b67','#336370','#325663','#2e535f'])
    for(let j=0;j<48;j++){
      const a=j*pi/24,b=(j+1)*pi/24
      line([...at(a,76.8),...at(a,80.4),...at((a+b)/2,80.4),...at((a+b)/2,78),...at(b,78)],'#7fb7afab',.99)
    }
    for(let j=0;j<16;j++){
      const a=j*pi/8
      g.save();g.rotate(a);jewel(0,-88.43,6.16,3.76,'#abc9be','#427d80');g.restore()
    }
    course(74,57,24,0,walk)
    course(57,36,16,.5,walk)
    course(36,17,12,0,walk)
    dot(0,0,17,17,'#3e6275')
    for(let j=0;j<8;j++){
      g.save();g.rotate(pi*j/4)
      g.beginPath();g.moveTo(0,-13)
      g.bezierCurveTo(-16,-26,-21,-42,0,-67)
      g.bezierCurveTo(21,-42,16,-26,0,-13)
      g.fillStyle='#82b6b44d';g.fill();g.lineWidth=1.32;g.strokeStyle='#285064';g.stroke()
      g.beginPath();g.moveTo(-1,-17);g.bezierCurveTo(-15,-30,-14,-48,0,-64)
      g.lineWidth=1.26;g.strokeStyle='#acd6ccaa';g.stroke()
      line([0,-22,0,-52],'#336778aa',.81)
      jewel(0,-47,2.16,6.31,'#a3ccc89e','#4b8884')
      g.restore()
    }
    halo(0,0,81,'#8ac1ba32')
    for(let r of [17,71,75,82,94])ring(0,0,r,'#96beb3b3',.92)
    ring(0,0,95,'#152a3c',1.25)
    g.restore()
  }
  function tassel(x,y,k){
    g.save();g.translate(x,y);g.scale(k,k)
    line([0,0,0,4],gold,.91)
    jewel(0,3.6,1.84,2.34,cream,red)
    poly([0,5,-1.83,10,1.97,10],gold,wood,.56)
    line([0,6,0,9.6],cream,.53)
    g.restore()
  }
  function lamp(x,y,k,amber=false){
    g.save();g.translate(x,y);g.scale(k,k)
    line([0,-14,0,-7],ink,2.36)
    line([-.3,-14,-.3,-7],gold,.71)
    tassel(0,6,.86)
    halo(0,0,22,amber?'#ffc34470':'#ff71268b')
    const r=amber?5.53:7.26
    dot(0,0,r+.76,8.63,ink)
    dot(0,0,r,8.11,grad(-r,0,r,0,red,amber?gold:'#f8501f',amber?cream:'#ffb22a',amber?gold:'#ff5b18',red))
    for(let side of [-1,1]){
      g.beginPath();g.moveTo(side*r*.41,-7)
      g.quadraticCurveTo(side*r*1.16,0,side*r*.41,7)
      g.lineWidth=.83;g.strokeStyle=amber?'#cf742bb8':'#a73021bf';g.stroke()
    }
    for(let y of [-7.14,7.14]){
      rect(-4.77,y-1.4,9.54,2.7,ink)
      rect(-4.31,y-.93,8.61,1.47,grad(-4,0,4,0,bronze,cream,gold,bronze))
    }
    jewel(0,0,2.82,4.11,cream,'#ffca54')
    halo(0,0,9,'#ffb93c79')
    g.restore()
  }
  function post(x,y,k,withLight){
    g.save();g.translate(x,y);g.scale(k,k)
    dot(1,1,5.71,2.26,'#111322ad')
    rect(-3,-12,6,12.84,ink)
    rect(-2.31,-11.81,4.58,11.42,grad(-2,0,2,0,'#6d3023','#b6562d',wood))
    for(let b of [-4,-11])rect(-3.58,b,7.16,1.72,ink)
    rect(-3.18,-4.17,6.36,.76,bronze)
    dot(0,-12,3.71,2.12,ink);dot(-.2,-12.49,3.22,1.48,gold)
    if(withLight){
      rect(-3.21,-21,6.44,8.46,ink)
      rect(-2.43,-20.51,4.82,7.53,'#ff841c');rect(-1.46,-20.51,2.67,6.93,cream)
      poly([-5.02,-20,0,-25,5.02,-20],dark,ink,1.2)
      line([-5,-20,0,-21,5,-20],gold,.77)
      dot(0,-25,1.21,1.43,cream);halo(0,-16.71,22,'#ff912995')
      halo(0,0,27,'#f390373c',14)
    }
    g.restore()
  }
  function canal(bezier,w,small){
    const p=[],a=bezier
    let length=0
    for(let j=0;j<=160;j++){
      const t=j/160,s=1-t
      const point=i=>a[i]*s*s*s+3*a[i+2]*s*s*t+3*a[i+4]*s*t*t+a[i+6]*t*t*t
      const x=point(0),y=point(1)
      if(j)length+=Math.hypot(x-p[j-1].x,y-p[j-1].y)
      p.push({x,y,z:length})
    }
    for(let j=0;j<=160;j++){
      const a=p[Math.max(0,j-1)],b=p[Math.min(160,j+1)]
      const dx=b.x-a.x,dy=b.y-a.y,s=1/Math.hypot(dx,dy)
      p[j].nx=-dy*s;p[j].ny=dx*s
    }
    function at(d,u,h=0){
      let j=Math.max(0,Math.min(159,Math.floor(160*d/length)))
      while(j>0&&p[j].z>d)j--
      while(j<159&&p[j+1].z<d)j++
      const a=p[j],b=p[j+1],t=(d-a.z)/(b.z-a.z)
      return [a.x+(b.x-a.x)*t+(a.nx+(b.nx-a.nx)*t)*u,
        h+a.y+(b.y-a.y)*t+(a.ny+(b.ny-a.ny)*t)*u]
    }
    const edge=u=>p.flatMap(q=>[q.x+q.nx*u,q.y+q.ny*u])
    const strip=(r,c)=>poly(edge(r).concat(p.slice().reverse().flatMap(q=>[q.x-q.nx*r,q.y-q.ny*r])),c)
    strip(w+12,ink);strip(w+9,'#35465a');strip(w+3,'#223747');strip(w,'#0a3446')
    const wet=edge(w).concat(p.slice().reverse().flatMap(q=>[q.x-q.nx*w,q.y-q.ny*w]))
    g.save();path(wet);g.closePath();g.clip()
    for(let [r,col] of [[2,'#11716e'],[5,'#226e69'],[8,'#135461'],[12,'#0e4855'],[18,'#0c4152'],[24,'#113b52']]){
      if(r<w)strip(w-r,col)
    }
    for(let j=0;j<59;j++){
      const [x,y]=at(random()*length,(random()-.5)*2*w)
      halo(x,y,17+random()*43,j%3?'#1fa28e49':'#0e1c44a8',6+random()*19)
    }
    for(let j=0;j<length*2;j++){
      const [x,y]=at(random()*length,(random()-.5)*2*w)
      const n=random()*9+1
      line([x-n*.46,y,x,y+random()*.57,x+n*.54,y+.15],
        j%4===0?'#497b88a1':j%3?'#061c3e57':'#7dedd357',.3+random()*.81)
    }
    for(let s of [-1,1]){
      for(let j=8;j<length;j+=19){
        const [x,y]=at(j,(w-2)*s)
        line([x,y,x+.88,y+8],'#0c112b85',3.33)
      }
      for(let j=1;j<=12;j+=2){
        const d=length*j/12
        const [x,y]=at(d,Math.max(4,w-11)*s)
        halo(x,y,17,'#ff882a60',25)
        for(let m=0;m<16;m++){
          const k=random()*4,o=random()*5-2.5,v=y-7+m*1.4
          line([x-k+o,v,x+k+o,v+.11],m%3?'#ffba479b':'#ffd982c7',.61+random()*.67)
        }
      }
      line(edge(s*(w-2.1)),'#091c2c7a',5)
      line(edge(s*(w-4.76)),'#71c6ac5a',.78)
    }
    // Small folded lotus lights in clusters around the bends.
    for(let d=59;d<length;d+=small?87:63){
      const [x,y]=at(d,(random()-.5)*w*.88)
      const k=.61+random()*.51
      g.save();g.translate(x,y);g.scale(k,k)
      dot(0,1.3,5.02,1.77,'#082336ca')
      for(let j of [-1,1]){
        poly([0,1,j*5,-1.77,j*3.51,1.33,0,2.2],red,ink,.64)
        poly([0,1,j*2.4,-3,j*2.9,.49],gold)
      }
      dot(0,-1.4,1.33,2.49,cream)
      halo(0,0,11,'#ffbe587e');line([-2.2,4,2,4],gold,.78)
      g.restore()
    }
    g.restore()
    const step=length/Math.round(length/18)
    for(let s of [-1,1]){
      const e=(d,k,h=0)=>at(d,s*(w+k),h)
      for(let d=0;d<length-.3;d+=step){
        const b=d+step
        const stones=[...e(d,-1.1),...e(b,-1.1),...e(b,10.2),...e(d,10.2)]
        poly(stones,waterStone[Math.floor(random()*waterStone.length)],ink,.95)
        line([...e(d,.53),...e(b,.53)],'#b8c2afbb',1.05)
        line([...e(d,9),...e(b,9)],'#203346d1',1.36)
        for(let j=0;j<8;j++){
          const [x,y]=e(d+random()*step,1+random()*7)
          dot(x,y,.52+random()*1,.43,j%2?'#1f2b457f':'#b7c6bd4f')
        }
      }
      // The rail is offset in screen space, preserving its height on bends.
      const k=small?.72:.94
      for(let j=0;j<12;j++){
        const d=length*j/12,b=length*(j+1)/12
        for(let n=1;n<5;n++){
          const u=d+(b-d)*n/5
          line([...e(u,4.51,-1),...e(u,4.51,-8*k)],ink,2.36*k)
          line([...e(u,4.51,-1),...e(u,4.51,-8*k)],bronze,1.02*k)
        }
        for(let h of [-2,-9]){
          const r=[...e(d,4.51,h*k),...e((d+b)*.5,4.51,h*k),...e(b,4.51,h*k)]
          line(r,ink,3.91*k);line(r,wood,2.74*k);line(r,'#bf7140',1.12*k)
        }
      }
      for(let j=0;j<=12;j++){
        const [x,y]=e(length*j/12,4.51)
        post(x,y,k,j%2===1)
      }
    }
  }
  function hall(x,y,w,k,tiles){
    g.save();g.translate(x,y);g.scale(k,k)
    const h=w*.5
    dot(2,4,h+4.36,10.4,'#0a1221ad')
    rect(-h+7,-40,w-14,42,ink)
    rect(-h+8,-39,w-16,37,grad(0,-34,0,0,'#241320','#6d2927','#301b24'))
    const count=Math.round(w/25),bay=(w-18)/count
    for(let j=0;j<count;j++){
      const x=-h+9+j*bay
      const light=j%3!==2
      rect(x,-28,bay-2,22,ink)
      rect(x+1.53,-26,bay-5,17,grad(0,-26,0,-8,
        light?'#f29147':'#644332',light?'#ffda7b':'#b36838',light?'#d65f24':'#825340'))
      for(let m=1;m<4;m++)rect(x+1.53+(bay-5)*m*.25,-26,.94,17,wood)
      for(let m of [-22,-20,-12])rect(x+.22,m,bay-2,1.2,wood)
      rect(x-2,-33,4.23,33,ink)
      rect(x-1.53,-33,2.81,33,red)
      rect(x-2,-4,4.24,2.1,bronze)
      if(light)halo(x+bay*.5,-16,21,'#ff733c53')
    }
    rect(-h+5,-1,w-10,3.3,ink);rect(-h+5,-1,w-10,.95,bronze)
    for(let s of [-1,1]){
      const x=s*(h-8)
      line([x,-38,x,-1],ink,6.26)
      line([x,-38,x,-1],wood,4.83)
      line([x-.9,-38,x-.9,-1],red,1.42)
      for(let j of [6,25])rect(x-3,-j,6,1.93,gold)
      lamp(x,-15,.81,tiles===0)
      line([x,-18,s*(h+7),-34],ink,4.3)
      line([x,-18,s*(h+7),-34],bronze,1.89)
    }
    poly([-h-7,-37,-h+2,-26,0,-22,h-2,-26,h+7,-37,h,-47,-h,-47],wood,ink,1.2)
    const point=(v,t)=>[v*(h-15+t*23),-63+34*t-(3.72+7.71*t)*v**6-3.5*Math.sin(pi*t)]
    const ridge=[],lip=[],colors=[
      ['#102135','#38747b','#469394','#20404f'],
      ['#17263c','#2e5474','#47678d','#20263e'],
      ['#321c2f','#723a35','#9b4b32','#492332']
    ][tiles]
    const n=Math.floor((w+20)/5)
    for(let j=0;j<=n;j++){
      const u=2*j/n-1,v=2*(j+1)/n-1
      ridge.push(...point(u,0));lip.push(...point(u,1))
      if(j===n)break
      for(let m=0;m<5;m++){
        const a=m*.2,b=a+.2,p=point(u,b),q=point(v,b)
        poly([...point(u,a),...point(v,a),...q,...p],grad(...p,...q,...colors),ink,.58)
        line([...p,...q],'#9bced18e',.58)
      }
    }
    for(let [p,c] of [[ridge,'#d99140'],[lip,'#b26734']]){
      line(p,ink,5);line(p,c,2.84);line(p,'#f3c264',.77)
    }
    for(let s of [-1,1]){
      g.save();g.scale(s,1)
      for(let [x,b] of [[h-16,-66],[h+7,-40]]){
        poly([x-5,b,x,b-1,x+4,b-8,x+6,b-4,x+3,b+2,x-4,b+3],'#a45a28',ink,1.11)
        line([x-4,b,x,b-1,x+4,b-7],'#ffce72',1.12)
      }
      g.restore()
    }
    g.restore()
  }
  function willow(x,y,k,flip){
    g.save();g.translate(x,y);g.scale(flip?-k:k,k)
    dot(6,3,25,8,'#09152575',-.2)
    for(let [p,w] of [[[-12,3,1,-2,13,-.3],4.26],[[0,0,4,-18,0,-32,-9,-46],7.41],
      [[2,-17,18,-32,20,-42],4.71],[[-2,-30,-17,-37,-20,-48],3.83]]){
      line(p,ink,w+1.84);line(p,'#654130',w)
      line(p.map((v,j)=>j%2?v-1:v-1.1),'#9c6942',w*.28)
    }
    const leaves=['#1d5246','#326947','#4c7b48','#577f48','#7c9654']
    for(let j=0;j<39;j++){
      const a=random()*pi*2,r=random()**.54,u=23*r*Math.cos(a),v=-40+16*r*Math.sin(a)
      dot(u,v,9.75,7.12,'#102e39',a)
      dot(u-.75,v-1.5,8.52,6.25,leaves[j%3],a)
      for(let n=0;n<9;n++){
        const dx=u-7.33+random()*12,dy=v-7.52+random()*7
        dot(dx,dy,1.34,2.7,leaves[Math.floor(random()*4.9)],random()-.32)
      }
    }
    for(let j=0;j<17;j++){
      const u=-26+j*3.11,h=12+random()*23,v=-46+random()*12
      const bend=Math.sin(j*5.78)*5
      for(let z=0;z<h;z+=2.83){
        const x=u+bend*Math.sin(z/h*1.62)+.65*Math.sin(z*.43+j)
        line([x,v+z,x,v+z+3],'#21412e',1.08)
        for(let s of [-1,1]){
          dot(x+s*1.04,v+z,.87,1.98+random()*.87,leaves[(j+(s>0?2:0))%5],-(.3+random()*.56)*s)
        }
      }
    }
    halo(1,-31,33,'#17323c45')
    g.restore()
  }
  function hedge(x,y,r){
    g.save();g.translate(x,y);g.scale(r/20,r/20)
    dot(0,2,23,8,'#12203296')
    for(let n=0;n<18;n++){
      const u=random()*29-15,v=-13*random()
      dot(u,v,7.27,5.38,'#102734')
      dot(u-.7,v-1.1,6.46,4.88,n%2?'#2d6459':'#405945')
      for(let j=0;j<10;j++){
        const a=u+random()*12-6,b=v+random()*7-6
        dot(a,b,random()*2.82+.85,1.29,['#739656','#53774b','#41785e','#365948'][j%4],random()-.75)
        if(random()<.08)dot(a,b,.93,.92,j%2?'#fcd698':'#e07664')
      }
    }
    g.restore()
  }
  function string(x,y,X,Y,n,k,sag){
    for(let [u,v] of [[x,y],[X,Y]]){
      line([u,v,u,v-30*k],ink,4.33*k);line([u-.3*k,v,u-.3*k,v-30*k],bronze,1.77*k)
      post(u,v,k,false);jewel(u,v-30*k,2.89*k,4.35*k,cream,gold)
    }
    function point(t){return [x+(X-x)*t,y+(Y-y)*t-26*k+4*t*(1-t)*sag]}
    const p=[]
    for(let i=0;i<25;i++)p.push(...point(i/24))
    line(p,ink,1.62*k);line(p,'#c69253',.64*k)
    for(let j=0;j<n;j++){
      const [a,b]=point((j+.5)/n),r=k*(j%2?.82:.63)
      halo(a,b+25*k,19,'#ff7e3924',11)
      lamp(a,b+13*r,r,j%2===0)
    }
  }
  g.save();g.lineCap=g.lineJoin='round'
  g.beginPath();g.rect(0,0,660,460);g.clip()
  square()
  lane(2,92);lane(658,92);lane(330,458)
  roundel()
  canal([207,-34,238,87,413,87,453,-34],19,true)
  canal([-35,227,145,216,226,277,215,493],33,false)
  g.save();g.translate(660,0);g.scale(-1,1)
  canal([-35,222,130,236,232,265,214,485],32,false)
  g.restore()
  // The arcades frame the banks, well outside the three approaches.
  hall(22,43,103,1,1);hall(640,46,117,1,0)
  hall(329,21,135,.92,2)
  hall(10,353,94,.92,0);hall(645,362,89,.96,1)
  hall(29,472,117,1.1,2);hall(124,487,87,.92,1)
  hall(539,489,102,.94,0);hall(637,477,101,1.16,2)
  for(let [x,y,r] of [[65,53,13],[584,50,14],[211,70,16],[435,64,17],
    [54,314,12],[594,315,15],[52,385,9],[608,385,9],[258,419,10],[402,418,10],
    [241,312,11],[419,312,11],[283,107,8],[394,105,9]]){
    hedge(x,y,r)
  }
  for(let [x,y,k,s] of [[87,57,.78,1],[579,44,.73,0],[204,40,.69,1],[449,46,.68,0],
    [59,323,.82,0],[594,324,.8,1],[170,425,.78,1],[485,424,.81,0],
    [266,398,.73,1],[393,385,.81,0],[6,187,.66,1],[652,189,.63,0]]){
    willow(x,y,k,s)
  }
  // Leave clear footprints at (150,60), (510,60), (110,390), (550,390).
  for(let s of [-1,1]){
    g.save()
    if(s<0){g.translate(660,0);g.scale(-1,1)}
    string(56,69,201,129,9,.91,8)
    string(54,432,156,433,7,.79,7.3)
    string(46,178,117,200,5,.72,4.11)
    for(let [x,y,k] of [[221,125,1.12],[266,334,1.21],[279,437,1.12]]){
      post(x,y,k,true)
    }
    g.restore()
  }
  string(259,92,401,92,7,.84,6)
  for(let x of [0,660]){
    rect(0,0,660,460,grad(x,0,x===0?107:553,0,'#06102542','#10233a00','#10233a00'))
  }
  rect(0,0,660,460,grad(0,0,0,460,'#070e222d','#08142900','#08142900','#0a10272e'))
  g.restore()
}
