// Coronation standard and drill medal. Both use local coordinates; the
// standard's entire footprint is [-40,40] by [-55,40] relative to its foot.
const {drawTrainingFlag,drawMerit}=(()=>{
  const pi=Math.PI,ink='#221c2d',bronze='#7f4020',gold='#ecac38',sun='#fff3af',white='#fffde3'
  const gleam=['#71301a','#dc8021','#ffe679','#fffaaf','#edaf36','#984920','#f5bc45']
  const teams=[
    ['#0e204c','#144aa7','#1b89e9','#97edff'],
    ['#192c4c','#596e92','#e2edff','#ffffff'],
    ['#541324','#a3202c','#ef5327','#ffbc69'],
    ['#31114f','#6528a7','#ad64ee','#f2b6ff']
  ]
  function pen(g){
    function shape(a,color,line,w=1){
      g.beginPath();g.moveTo(a[0],a[1])
      for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1])
      if(color){g.closePath();g.fillStyle=color;g.fill()}
      if(line){g.lineWidth=w;g.strokeStyle=line;g.stroke()}
    }
    function path(a,c,w=1){shape(a,null,c,w)}
    function oval(x,y,r,h,c,line,w=1){
      g.beginPath();g.ellipse(x,y,r,h,0,0,2*pi);g.fillStyle=c;g.fill()
      if(line){g.lineWidth=w;g.strokeStyle=line;g.stroke()}
    }
    function arc(x,y,r,a,b,c,w){
      g.beginPath();g.arc(x,y,r,a,b)
      g.strokeStyle=c;g.lineWidth=w;g.stroke()
    }
    function grad(x,y,X,Y,palette){
      const ramp=g.createLinearGradient(x,y,X,Y)
      palette.forEach((c,j)=>ramp.addColorStop(j/(palette.length-1),c))
      return ramp
    }
    function shine(x,y,r,c){
      shape([x-r,y,x-.18*r,y-.18*r,x,y-r*1.2,x+.18*r,y-.18*r,
        x+r,y,x+.18*r,y+.18*r,x,y+r*1.2,x-.18*r,y+.18*r],c)
    }
    function halo(x,y,r,c){
      const ramp=g.createRadialGradient(x,y,0,x,y,r)
      ramp.addColorStop(0,c);ramp.addColorStop(1,c.slice(0,7)+'00')
      oval(x,y,r,r,ramp)
    }
    function gem(x,y,a,b,c,d){
      shape([x-a,y,x,y-b,x+a,y,x,y+b],d,ink,.77)
      shape([x-a+.43,y,x,y-b+.66,x,y+b-.66],c)
      shape([x-a+.46,y,x,y-b+.6,x+.12,y-b*.21],white)
    }
    return {shape,path,oval,arc,grad,shine,halo,gem}
  }
  function drawTrainingFlag(g,x,y,clock=0,progress=0,hero=0){
    const {shape,path,oval,arc,grad,shine,halo,gem}=pen(g)
    const [deep,shade,base,light]=teams[hero]
    const p=Math.max(0,Math.min(1,progress)),s=clock*2.43
    g.save();g.translate(x,y);g.lineJoin=g.lineCap='round';g.setLineDash([])
    // Two equal arcs keep the reading exact. The lower tip always remains
    // visible, even while the cloth obscures part of the upper half.
    const start=-pi*p,end=pi*p
    oval(0,0,39.1,39.1,'#eeaa2519','#33202be3',1.6)
    arc(0,0,36.9,0,2*pi,'#2a2230cf',4.4)
    arc(0,0,38.88,0,2*pi,'#ffe788',.98)
    arc(0,0,34.8,0,2*pi,'#ffdb6fbf',.78)
    for(let j=0;j<24;j++){
      const a=pi*j/12,u=Math.sin(a),v=Math.cos(a)
      path([35.53*u,35.53*v,37.95*u,37.95*v],j%3?'#dc984576':'#ffd55b',j%3?.66:1.32)
    }
    if(p>0){
      arc(0,0,36.9,start,end,'#ff9e00',4.01)
      arc(0,0,36.48,start,end,'#fff579',2.56)
      arc(0,0,37.84,start,end,'#fff7c0',.71)
      const u=Math.cos(end)*36.14,v=Math.sin(end)*36.14
      oval(u,v,2.99,2.99,'#ffe48a',bronze,.65);shine(u,v,2.88,white)
    }
    if(p===1)for(let j=0;j<4;j++){
      const a=clock*.52+j*pi/2
      shine(33.9*Math.cos(a),33.9*Math.sin(a),3.8,sun)
    }
    oval(2,2,13,5.82,'#2017168e')
    oval(18,-1,18,3.12,'#17131f3b')
    oval(0,.95,9.27,4.92,ink)
    oval(0,.25,8.7,4.27,grad(-9,0,9,0,gleam))
    oval(0,-1.1,7.43,3,deep)
    shape([-5.5,-.51,-3.3,-7,3.3,-7,5.5,-.51,0,1.31],
      grad(-5,0,5,0,gleam),ink,.92)
    path([0,-4,0,-49],ink,4.46)
    path([0,-4,0,-49],grad(-1.42,0,1.42,0,gleam),2.78)
    for(let z of [-7,-10,-18,-39,-46])path([-1.9,z,1.94,z],gold,1.38)
    // Swallowtail and braided streamers. Only the cloth moves in the wind.
    const a=1.61*Math.sin(s),b=1.11*Math.sin(s+1.24),k=Math.sin(s+.7)
    shape([-2,-45,-12,-42+b,-20,-42+a,-16,-39+a,-22,-34+a,-11,-36+b,-2,-39],
      grad(-20,0,-2,0,[bronze,gold,sun,gold]),ink,1.07)
    path([-3,-42,-11,-39+b,-16,-38+a],bronze,.92)
    shape([-3,-44,-7,-35,-13,-29+b,-17,-29+a,-12,-24+a,-6,-30+b,-2,-39],
      grad(-15,-26,-3,-42,[shade,base,light,shade]),ink,.9)
    const cloth=[1.1,-45,10,-46.2+b,22,-44.5+k,30,-42.5+a,38,-44+a,33,-36+a,
      29,-31.5+a,37,-22.62+a,29,-21+a,20,-23+k,11,-22+b,1.1,-20]
    const satin=grad(1,-23,38,-28,['#bd631b','#ffe469','#ffc134','#d57c1b','#ffe570'])
    shape(cloth,satin,ink,1.68)
    path([2,-44.49,10,-45.6+b,22,-43.81+k,30,-41.8+a,37,-43.1+a],sun,1.04)
    path([2,-21.35,11,-23+b,20,-24+k,29,-22.01+a,36,-23.53+a],bronze,1.04)
    path([4,-41.6,12,-43+b,22,-41.61+k,32,-40+a,27,-32+a,32.5,-25+a,20,-26+k,11,-25.4+b,4,-24.45,4,-41.6],
      '#9d531b',1.14)
    g.save();g.translate(15.9,-33.15+.61*b);g.rotate(.039*k)
    shape([-9,-6.6,-3.8,-2.72,0,-8.26,3.86,-2.72,9,-6.6,6.45,4,-6.45,4],deep,ink,1.09)
    shape([-7.64,-4.46,-3.18,-1.33,0,-6.42,3.18,-1.33,7.64,-4.46,5.5,2,-5.5,2],
      grad(-6,-3,7,1,[shade,base,light,base]))
    path([-6.82,4.53,6.82,4.53],deep,2.57)
    path([-6.82,4.08,6.82,4.08],sun,.73)
    gem(0,.34,2.27,3.13,sun,gold)
    for(let v of [-8.84,0,8.84])oval(v,v?-6.19:-7.55,1.09,1.13,sun,ink,.52)
    g.restore()
    oval(0,-45,3.55,2.16,ink);oval(0,-45.35,3.09,1.51,gold)
    gem(0,-50,3.63,4.51,sun,gold)
    halo(0,-48,6.82,'#ffd5559c')
    shine(-.8,-50.6,1.84+.52*k,white)
    g.restore()
  }
  function device(g,hero){
    const {shape,path,oval,shine,grad}=pen(g)
    const [deep,shade,base,light]=teams[hero]
    const enamel=grad(-17,-13,19,18,[white,light,base,shade])
    if(hero===0){
      // A whale diving beneath two bands of engraved foam.
      const flukes=[-2,9,-5,0,-14,-3,-22,-10,-24,-17,-10,-14,0,-8,10,-14,24,-17,
        22,-10,14,-3,5,0,2,9]
      shape(flukes,enamel,ink,2.68);path(flukes,sun,1.03)
      for(let s of [-1,1]){
        path([s*20,-13,s*13,-9,s*6,-7,s*2,-3],white,1.23)
        path([s*17,-6,s*9,-5,s*4,-2],shade,.84)
      }
      for(let j of [0,1]){
        const y=j*6.5+5,w=j?13:20
        const wave=[-w,y,-w*.62,y-2,-w*.37,y-1,0,y+2,w*.42,y+1,w*.69,y-2,w,y-1]
        path(wave,deep,4.37);path(wave,j?base:sun,j?2.43:3)
      }
    }else if(hero===1){
      // A curled white dragon with a swept horn and wind-cut mane.
      const dragon=[-17,17,-7,11,1,4,2,0,-5,2,-18,1,-22,-3,-17,-8,-12,-8,
        -7,-15,-1,-12,6,-14,18,-23,14,-12,23,-12,15,-6,22,-2,15,-1,19,7,
        12,5,12,13,6,11,1,16,-9,20]
      shape(dragon,enamel,ink,2.7)
      path([-17,17,-7,11,1,4,2,0,-5,2,-18,1,-22,-3,-17,-8,-12,-8,-7,-15,-1,-12,6,-14,18,-23],white,1.14)
      path([8,-10,13,-5,9,-3,13,1,8,1,8,6,3,9],shade,1.37)
      path([-8,-7,-1,-6,4,-8],ink,2.36)
      oval(-4,-5.7,1.31,1.32,'#37bcdf')
      oval(-16,-4,.91,.95,deep)
      path([-6,1,-14,5,-21,5,-24,2],sun,1.53)
      path([-8,3,-14,8,-18,9],base,1.09)
    }else if(hero===2){
      // The Academy's sun over an open book and gilt clasp.
      for(let j=0;j<16;j++){
        g.save();g.translate(0,-9);g.rotate(j*pi/8)
        shape([-1.39,-6,0,j%2?-11.4:-13.6,1.39,-6],gold,bronze,.48)
        g.restore()
      }
      oval(0,-9,6.7,6.7,grad(-5,-15,3,-4,[white,sun,gold]),ink,1)
      for(let s of [-1,1]){
        g.save();g.scale(s,1)
        shape([0,4,7,.81,16,-1,23,-4,23,12,13,14,0,20],gold,ink,1.92)
        shape([0,3,5,-2,12,-4,21,-5,21,9,10,11,0,17],
          grad(0,0,21,0,['#b87830',sun,white,'#ffe08f']),bronze,1.1)
        for(let j of [0,1,2])path([4,4+j*3.76,10,1+j*3.76,18,-.51+j*3.76],bronze,.89)
        g.restore()
      }
      oval(0,11,3.53,3.53,base,ink,.89);shine(0,11,2.31,white)
    }else{
      // Twin-star evening cat, set in lilac and amethyst enamel.
      shape([-21,-18,-7,-12,7,-12,21,-18,20,4,14,10,0,18,-14,10,-20,4],
        enamel,ink,2.12)
      path([-20,-17,-7,-11,7,-11,20,-17],sun,1.16)
      for(let s of [-1,1]){
        shape([s*17,-13,s*10,-8,s*17,-5],shade,deep,.94)
        path([s*14,-1,s*6,2],ink,3.7)
        oval(s*9,1,1.32,1.68,white)
        path([s*6,9,s*3,10,0,7],deep,1.45)
        for(let y of [4,7])path([s*13,5+y*.4,s*23,y],sun,.96)
      }
      shape([-3,5,0,8,3,5],ink)
      shine(0,-10,9.33,deep);shine(0,-10,6.48,sun);shine(4,-16,2.24,white)
    }
  }
  function medal(g,hero){
    const {shape,path,oval,grad,shine,halo,gem}=pen(g)
    const [deep,shade,base,light]=teams[hero]
    const metal=grad(-49,-30,47,99,gleam)
    g.save();g.translate(80,0);g.lineCap=g.lineJoin='round'
    halo(0,80,78,'#f8b5489c')
    // Twin standards on crossed lances. The back folds catch less light.
    for(let side of [-1,1]){
      g.save();g.scale(side,1)
      shape([8,115,30,116,58,131,43,133,47,149,26,141,9,134],
        grad(14,116,39,141,[deep,shade,base,shade,deep]),ink,2)
      path([14,121,28,124,48,132,38,132,42,144,25,137],gold,1.48)
      shape([24,131,18,127,30,122,34,133],deep,ink,1.21)
      const cloth=[47,27,59,33,69,33,76,30,72,41,68,48,74,56,76,67,73,75,64,71,57,69,42,78,35,70]
      shape(cloth,grad(44,38,75,57,[deep,shade,base,light,base,shade]),ink,2.2)
      path([49,31,59,37,71,36,64,47,69,55,72,68,62,66,46,73],sun,1.34)
      path([56,40,58,54,67,61],shade,.87)
      shine(61,50,5.3,hero===1?shade:sun)
      path([-30,140,51,19],ink,5.87);path([-30,140,51,19],gold,3.67)
      path([-31,139,50,18],sun,1)
      g.save();g.translate(50,22);g.rotate(.52)
      gem(0,-4,6.23,11.85,sun,gold);path([-4,7,4,7],ink,4);path([-4,6.73,4,6.73],gold,2)
      g.restore();g.restore()
    }
    // Laurel stems rise on an ellipse; the leaves face outward at its sides.
    for(let s of [-1,1]){
      g.save();g.scale(s,1)
      const stem=[]
      for(let j=0;j<13;j++){
        const a=.1+j*.129
        stem.push(59*Math.sin(a),79+58*Math.cos(a))
      }
      path(stem,ink,5.32);path(stem,gold,3.2);path(stem,sun,.79)
      for(let j=0;j<11;j++){
        const a=.14+j*.141
        g.save();g.translate(58.8*Math.sin(a),79+58*Math.cos(a));g.rotate(-a)
        const leaf=[-.5,0,5,-1,11,1,18,5.2,23,6.2,20,9.5,12,9.6,5,5]
        shape(leaf,grad(0,0,4,10,['#6d361a','#e39829','#fff69d','#db8824']),ink,1.27)
        path([-.4,-.36,6,-.14,13,3,20,6.21],sun,.73)
        shape([2,1,11,5,20,7,12,6.2],bronze)
        g.restore()
      }
      g.restore()
    }
    // Repeated bevels put enamel below the forged shield rim.
    const shield=[0,28,18,37,42,43,50,42,48,74,44,91,34,109,20,123,0,135,
      -20,123,-34,109,-44,91,-48,74,-50,42,-42,43,-18,37]
    const plate=(sx,sy,col,line,w)=>{
      g.save();g.translate(0,81);g.scale(sx,sy);g.translate(0,-81)
      shape(shield,col,line,w);g.restore()
    }
    plate(1,1,metal,ink,2.79)
    plate(.954,.945,bronze,sun,1.27)
    plate(.898,.9,grad(-16,45,15,129,gleam),ink,1.47)
    plate(.836,.827,grad(-23,43,24,107,[deep,shade,base,shade,deep]),ink,1.8)
    plate(.767,.759,grad(19,56,-26,110,[shade,deep,shade]),gold,.87)
    shape([0,44,0,120,-14,111,-26,99,-32,83,-35,55],'#ffefb32e')
    for(let s of [-1,1]){
      path([s*34,56,s*32,79,s*27,95,s*19,106,s*8,115],'#fcf3b696',1.1)
      for(let [x,y] of [[44,50],[42,69],[38,88],[29,104],[16,117]]){
        oval(x*s,y,2.5,2.5,bronze,ink,.53)
        oval(x*s-.2,y-.6,1.8,1.8,gold)
        oval(x*s-.5,y-1,.86,.85,white)
      }
    }
    g.save();g.translate(0,81);g.scale(1.15,1.15);device(g,hero);g.restore()
    // Crown, cabochons, velvet cap and folded king's ribbon.
    const crown=[-26,42,-33,19,-18,29,-11,13,-5,22,0,7,6,22,13,13,18,29,33,19,26,42]
    shape(crown,grad(0,8,0,43,[sun,gold,bronze,gold,sun]),ink,2.25)
    path([-31,21,-18,30,-11,15,-5,24,0,10,6,24,13,15,18,30,31,21],sun,1.45)
    shape([-25,35,-29,24,-18,32,-11,20,0,31,13,20,18,32,29,24,25,35],
      grad(-27,27,29,35,[bronze,gold,sun,gold,bronze]))
    for(let [x,y] of [[-33,19],[-11,13],[0,7],[13,13],[33,19]]){
      oval(x,y,3.87,3.87,gold,ink,1.28);oval(x-1,y-1,1.83,1.83,sun)
    }
    shape([-28,35,0,38,28,35,26,46,0,50,-26,46],grad(-28,39,28,42,gleam),ink,1.87)
    path([-26,36,0,39,26,36],sun,1.51)
    gem(0,35,9,13.2,light,base)
    for(let s of [-1,1])gem(s*17,41,3.94,4.1,light,shade)
    shape([-39,117,-22,122,0,124,22,122,39,117,36,131,23,137,0,142,-23,137,-36,131],
      grad(0,119,0,141,[base,shade,deep,shade]),ink,1.97)
    for(let s of [-1,1]){
      path([s*37,120,s*17,126,0,127],sun,1.28)
      path([s*36,130,s*19,136,0,139],gold,1.17)
      shine(s*24,130,3.33,sun)
    }
    oval(0,134,16.6,16.6,metal,ink,1.66);oval(0,134,13.48,13.48,deep,sun,1.23)
    for(let j=0;j<4;j++){
      g.save();g.translate(0,134);g.rotate(pi*.5*j)
      shape([-3.4,-3.4,0,-12,3.4,-3.4,0,0],gold,bronze,.65)
      shape([-3.4,-3.4,0,-12,0,0],sun)
      g.restore()
    }
    gem(0,134,5.55,5.55,light,base)
    gem(0,151,4.3,6.23,sun,gold)
    g.restore()
  }
  const badges=[]
  function drawMerit(g,clock=0,hero=0){
    g.save();g.lineCap=g.lineJoin='round';g.setLineDash([])
    if(!badges[hero]){
      const page=g.canvas?.ownerDocument||(typeof document!=='undefined'&&document)
      const tile=typeof OffscreenCanvas==='function'?new OffscreenCanvas(320,320)
        :page?page.createElement('canvas'):null
      if(tile){
        tile.width=tile.height=320
        const layer=tile.getContext('2d')
        layer.scale(2,2);medal(layer,hero)
        badges[hero]=tile
      }
    }
    if(badges[hero])g.drawImage(badges[hero],0,0,160,160)
    else medal(g,hero)
    const {shine,halo}=pen(g)
    for(let [x,y,k] of [[47,19,3],[77,32,5],[128,45,2],[24,108,4],[105,130,1],[79,133,6]]){
      const r=1.45+Math.max(0,Math.cos(clock*1.9+k))**4*5.57
      halo(x,y,r*1.6,'#ffe56e96');shine(x,y,r,white)
    }
    g.restore()
  }
  return {drawTrainingFlag,drawMerit}
})()
