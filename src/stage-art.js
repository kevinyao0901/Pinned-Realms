// Lantern fair, after the palace gates close. All assets, including the
// storyteller, the counter props and the three carts, are drawn in this file.
const {drawTeahouse,drawVendor}=(()=>{
  const ink='#231629',wood='#5e251c',red='#b52d1d',gold='#f0ae43',cream='#ffebb0'
  const pearl='#fffbe0',pine='#103738',skin='#ffcea1',rose='#da6959',pi=Math.PI
  const brass=['#854119','#ffcf59','#fff2a0','#eca031','#8a3c18']
  const lacquer=['#45191b','#be3d22','#e7612e','#8d2218','#421622']
  const jade=['#124345','#4da898','#78d6b8','#21847c','#112e39']
  const bronze=['#49261e','#a75023','#f3994a','#863721','#542326']
  const cache=new Map()
  function layer(g,key,w,h,top,draw){
    if(!cache.has(key)){
      const page=g.canvas?.ownerDocument||(typeof document!=='undefined'&&document)
      const tile=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w*3,h*3)
        :page?page.createElement('canvas'):new g.canvas.constructor(w*3,h*3)
      tile.width=w*3;tile.height=h*3
      const target=tile.getContext('2d')
      target.scale(3,3);target.translate(w*.5,-top);target.lineJoin=target.lineCap='round'
      draw(target)
      const thumb=page?page.createElement('canvas'):typeof OffscreenCanvas==='function'
        ?new OffscreenCanvas(w,h):new g.canvas.constructor(w,h)
      thumb.width=w;thumb.height=h
      const small=thumb.getContext('2d')
      small.imageSmoothingEnabled=true;small.imageSmoothingQuality='high'
      small.drawImage(tile,0,0,w,h)
      cache.set(key,{tile,thumb})
    }
    const m=g.getTransform?.(),art=cache.get(key)
    g.drawImage(m&&Math.hypot(m.a,m.b)<=1.001?art.thumb:art.tile,-.5*w,top,w,h)
  }
  function pen(g){
    function finish(fill,edge,w){
      if(fill){g.closePath();g.fillStyle=fill;g.fill()}
      if(edge){g.lineWidth=w;g.strokeStyle=edge;g.stroke()}
    }
    function poly(a,fill,edge,w=1){
      g.beginPath();g.moveTo(a[0],a[1])
      for(let j=2;j<a.length;j+=2)g.lineTo(a[j],a[j+1])
      finish(fill,edge,w)
    }
    function stroke(a,col,w=1){poly(a,null,col,w)}
    function curve(a,fill,edge,w=1){
      g.beginPath();g.moveTo(...a[0])
      for(let j=1;j<a.length;j++){
        const p=a[j]
        if(p.length===2)g.lineTo(...p)
        else if(p.length===4)g.quadraticCurveTo(...p)
        else g.bezierCurveTo(...p)
      }
      finish(fill,edge,w)
    }
    function oval(x,y,rx,ry,col,edge,w=1,angle=0){
      g.beginPath();g.ellipse(x,y,rx,ry,angle,0,pi*2)
      finish(col,edge,w)
    }
    function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
    function grad(x,y,X,Y,palette){
      const v=g.createLinearGradient(x,y,X,Y)
      palette.forEach((col,j)=>v.addColorStop(j/(palette.length-1),col))
      return v
    }
    function halo(x,y,r,col){
      const t=g.createRadialGradient(x,y,0,x,y,r)
      t.addColorStop(0,col);t.addColorStop(1,col.slice(0,7)+'00')
      oval(x,y,r,r,t)
    }
    function gem(x,y,w,h,a,b){
      poly([x-w,y,x,y-h,x+w,y,x,y+h],b,ink,.61)
      poly([x-w+.23,y,x,y-h+.51,x,y+h-.48],a)
    }
    function post(x,top,bottom,w){
      rect(x-w/2-.59,top,w+1.18,bottom-top,ink)
      rect(x-w/2,top,w,bottom-top,grad(x-w/2,0,x+w/2,0,lacquer))
      for(let y of [top+2,bottom-5]){
        rect(x-w*.64,y,w*1.28,3.94,ink)
        rect(x-w*.59,y+.46,w*1.18,2.62,grad(x-w*.6,y,x+w*.6,y,brass))
        rect(x-w*.59,y+1.42,w*1.18,.65,wood)
      }
      oval(x,top,w*.66,w*.33,gold,ink,.61)
      oval(x-.26,top-.33,w*.42,w*.21,cream)
    }
    function braid(x,y,k){
      g.save();g.translate(x,y);g.scale(k,k)
      stroke([0,-1,0,6],ink,1.94)
      gem(0,1.8,2.04,2.29,cream,gold)
      poly([0,4,-2.45,12,2.45,12],grad(-2,0,2,0,brass),wood,.66)
      stroke([0,6,0,11.81],cream,.67)
      g.restore()
    }
    function lamp(x,y,k,warm=true){
      g.save();g.translate(x,y);g.scale(k,k)
      stroke([0,-13,0,-7],ink,1.79)
      braid(0,7,.85)
      oval(0,0,7.6,9.4,ink)
      const paint=warm?['#9d211d','#ec4a1d','#ffbd38','#ff7d17','#991c13']:jade
      oval(0,-.2,6.87,8.87,grad(-6,0,7,0,paint))
      for(let u of [-4.2,-1.47,1.47,4.2]){
        curve([[u*.65,-8],[u*1.5,-4,u*1.5,5,u*.65,8]],null,warm?'#942519dd':'#103b40c9',.68)
      }
      for(let t of [-8,7]){
        rect(-4.9,t-1.3,9.8,2.49,ink)
        rect(-4.42,t-.85,8.84,1.43,grad(-4,0,4,0,brass))
      }
      halo(0,0,11,warm?'#ff90224f':'#77ffce6b')
      for(let d of [5.1,-5.68]){
        curve([[-5.34,d],[0,d+.93,5.34,d]],null,wood,.95)
        curve([[-5.34,d-.22],[0,d+.71,5.34,d-.22]],null,gold,.54)
      }
      gem(0,-.4,3.45,4.7,pearl,warm?cream:'#97fdd3')
      gem(0,-.36,1.85,2.48,warm?gold:'#5dc09a',warm?red:pine)
      for(let d of [-1,1]){
        curve([[0,9],[d*.62,12,d*3,16]],null,wood,1.05)
        curve([[0,9],[d*.62,12,d*3,16]],null,gold,.55)
      }
      g.restore()
    }
    function flower(x,y,k,color=cream){
      for(let j=0;j<5;j++){
        const a=j*2*pi/5
        oval(x+Math.sin(a)*k,y+Math.cos(a)*k,.77*k,1.09*k,color,null,0,-a)
      }
      oval(x,y,.65*k,.65*k,gold,wood,.26)
    }
    function bough(x,y,k){
      g.save();g.translate(x,y);g.scale(k,k)
      curve([[-9,4],[6,-1,-9,-9,-24,-8]],null,ink,2.09)
      curve([[-9,4],[4,-1,-12,-6,-20,-7]],null,'#9f5c3d',.97)
      for(let j=0;j<5;j++){
        const u=-5-j*4.6,v=-2-4*Math.sin(j*.6)
        stroke([u,v-1,u-3,v+5,u-2,v+10],pine,.9)
        for(let s of [-1,1]){
          oval(u+s*1.9,v-3,1.61,3.85,j%2?'#679b53':'#478161',pine,.42,s*.83)
          oval(u+s*2.64,v-.9,1.36,2.97,j%2?'#35623e':'#85ab57',pine,.44,s*1.08)
        }
        for(let b=0;b<4+(j%3);b++){
          const a=u-2+Math.sin(b*2.9+j)*1.3
          oval(a,v+2+b*1.9,1.39-b*.082,1.56,b%2?pearl:'#efd6a1','#9a6354',.29,b%2?.73:-.73)
        }
      }
      g.restore()
    }
    function bowl(x,y,k){
      g.save();g.translate(x,y);g.scale(k,k)
      oval(.3,3.7,5.4,1.63,'#25142396')
      curve([[-6,0],[-5,4,0,5,5,4],[6,0]],'#f5f6e7',ink,.86)
      curve([[-5,2],[0,5,5,2]],null,'#174b82',.86)
      oval(0,-.1,6,1.95,cream,ink,.8)
      oval(.1,-.1,4.84,1.24,'#a54c1c')
      for(let u of [-2.6,.21,2.4])oval(u,-.59,1.18,.92,pearl)
      oval(1.43,-.47,.62,.4,'#305635')
      for(let d of [0,2])stroke([-1+d,.1,5+d,-5],wood,1.03)
      g.restore()
    }
    return {poly,stroke,curve,oval,rect,grad,halo,gem,post,braid,lamp,flower,bough,bowl}
  }
  function roof(g){
    const {poly,stroke,curve,oval,grad,gem}=pen(g)
    // A perspective grid on the two upswept ends of an old clay tile roof.
    const pt=(a,t)=>[a*(51+27*t),-114+28*t-3.45*Math.sin(pi*t)-
      (3.4+9.4*t)*a**6+1.57*t*(1-a*a)]
    const strip=(a,b,t,u)=>[...pt(a,t),...pt(b,t),...pt(b,u),...pt(a,u)]
    curve([[-77,-99],[-61,-81,-18,-88,0,-85],[36,-88,57,-82,77,-99],
      [67,-78,14,-78,0,-79],[-44,-78,-67,-81,-77,-99]],wood,ink,1.6)
    for(let j=-16;j<16;j++){
      const a=j/16,b=(j+1)/16
      for(let k=0;k<5;k++){
        const t=k/5,u=t+.2
        const p=strip(a,b,t,u),y=p[1]
        poly(p,grad(p[0],y,p[2],y,['#6a1816','#dc3c21','#bc2819','#84201f']),ink,.39)
        stroke([...pt(a,u),...pt(b,u)],'#fa7940',.65)
        stroke([...pt(a+.014,t),...pt(a+.009,u)],'#ff8a509c',.59)
      }
    }
    const ridge=[],eave=[]
    for(let j=-32;j<=32;j++){
      ridge.push(...pt(j/32,0));eave.push(...pt(j/32,1))
    }
    for(let p of [ridge,eave]){
      stroke(p,ink,4.69);stroke(p,wood,3.43);stroke(p,gold,1.91);stroke(p,cream,.69)
    }
    for(let j=-15;j<=15;j++){
      const [u,v]=pt(j/16,1)
      oval(u,v-1.57,1.6,1.57,'#aa2f1c',ink,.59)
      oval(u-.12,v-1.85,.92,.77,'#ff9c4f')
    }
    for(let side of [-1,1]){
      g.save();g.scale(side,1)
      for(let [x,y,k] of [[49,-117,.76],[74,-98,.94]]){
        g.save();g.translate(x,y);g.scale(k,k)
        curve([[-9,1],[1,1,4,-3,4,-8],[10,-4,3,5,-8,4]],gold,ink,1.32)
        stroke([-5,1,1,.3,4,-4],cream,.84)
        g.restore()
      }
      stroke([0,-115,12,-119,23,-119,32,-116,42,-117],ink,2.15)
      stroke([0,-115,12,-119,23,-119,32,-116,42,-117],gold,.86)
      g.restore()
    }
    // Stylized folding fan on the ridge.
    const crest=[0,-112,-12,-121,-9,-124,-5,-126,0,-128,5,-126,9,-124,12,-121]
    poly(crest,grad(0,-127,0,-113,[cream,gold,'#bb3d21',wood]),ink,1.51)
    for(let x=-9;x<=9;x+=3)stroke([0,-113,x,-125+Math.abs(x)*.39],x%2?wood:cream,.66)
    gem(0,-114,4.8,4.41,'#b1ffe7','#16806d')
  }
  function backstage(g){
    const {poly,stroke,curve,oval,rect,grad,halo,gem,post,flower,bough}=pen(g)
    rect(-62,-88,124,76,ink)
    rect(-60,-86,120,71,grad(0,-83,0,-8,['#421523','#76231f','#391721','#a3471e']))
    // The moon window is a painted city view inside the wooden proscenium.
    oval(0,-49,37.6,34.1,ink)
    oval(0,-49,36,33,gold)
    oval(0,-49,34.5,31.4,grad(0,-81,0,-24,['#142443','#30455f','#a1472d','#ef7731']),ink,1.2)
    g.save();g.clip()
    halo(16,-60,22,'#ffde8cbd')
    oval(16,-60,8.7,8.7,'#ffefbb')
    for(let [x,y] of [[-25,-63],[26,-55],[-7,-69]]){
      curve([[x-9,y],[x-6,y-1,x-4,y-2,x,y-2],[x+4,y-3,x+5,y-1,x+10,y]],'#fcd59669')
    }
    for(let [x,y] of [[-28,-48],[18,-42],[-17,-44],[27,-39],[5,-33],[-36,-34]]){
      rect(x-6,y,12,22,'#29233d')
      poly([x-10,y+1,x-5,y-2,x,y-6,x+6,y-1,x+10,y+1],'#182734',ink,.52)
      for(let k=-4;k<=4;k+=2)rect(x+k,y+1.77,1.1,2.21,k%3?'#ffc45a':'#ff731d')
    }
    for(let j=0;j<52;j++){
      const x=33*Math.sin(j*5.4),y=-24-11*(1+Math.cos(j*1.73))
      oval(x,y,.59+.3*(j%3),.61,j%3?'#ffdd79':'#eb711c')
    }
    g.restore()
    for(let side of [-1,1]){
      g.save();g.scale(side,1)
      post(57,-86,-5,8.29)
      post(36,-77,-13,4.78)
      for(let j=0;j<3;j++){
        const x=48+j*6,y=-78-j*4
        poly([x-5,y,x,y+8,x+5,y,x+5,y-4,x-5,y-4],grad(x-4,y,x+4,y,jade),ink,.97)
        stroke([x-4,y,x,y+5,x+4,y],gold,.83)
        rect(x-6,y-2,12,2.4,gold)
      }
      curve([[5,-83],[24,-79,33,-83,54,-82],[55,-52,35,-73,26,-67],
        [18,-68,10,-75,5,-83]],grad(0,-82,0,-66,['#6a111b','#e14424','#821019']),ink,1.3)
      curve([[7,-82],[28,-56,37,-77,51,-70]],null,gold,1.47)
      curve([[10,-82],[29,-66,34,-80,46,-73]],null,wood,1.37)
      // Silhouette-cut flowers and a leaping carp decorate the hanging scrolls.
      rect(38,-67,14,43,ink)
      poly([38.9,-66,51.2,-66,51.2,-26,45,-22,38.9,-26],
        grad(39,0,51,0,['#b97d42','#ffe7a1','#fcebc8','#b3844f']),ink,.84)
      for(let x of [40.6,49.94])stroke([x,-65,x,-27],red,.63)
      rect(37.5,-67,15,2.31,wood);rect(37.5,-66.9,15,1,gold)
      flower(45,-59,1.77,red)
      curve([[44,-37],[34,-49,49,-54,49,-46],[43,-43,42,-41,46,-37],
        [49,-39,48,-33,46,-32],[45,-35,41,-33,41,-32],[40,-35,42,-36,44,-37]],red)
      oval(46.78,-47.52,.81,.92,cream)
      for(let j=0;j<3;j++)stroke([42.6,-48+j*2,44.5,-46+j*2],cream,.68)
      gem(45,-28,2.42,2.55,red,'#a5251d')
      stroke([13,-79,38,-78,64,-82,77,-91],ink,4.15)
      stroke([13,-80,38,-79,64,-83,77,-92],gold,1.16)
      for(let x of [23,30,38,46,54,62]){
        const v=-80-(x-35)*.07
        gem(x,v,2.7,2.06,cream,gold)
      }
      stroke([56,-58,64,-77,70,-81],ink,3.21)
      stroke([57,-58,65,-77,70,-81],gold,.93)
      bough(67,-28,.61)
      g.restore()
    }
    roof(g)
    for(let side of [-1,1]){
      g.save();g.scale(side,1)
      bough(78,-96,.92)
      g.restore()
    }
    poly([-74,1,-60,-18,60,-18,74,1,69,12,-69,12],grad(0,-9,0,12,bronze),ink,1.38)
    poly([-73,1,-60,-18,60,-18,73,1],grad(0,-18,0,1,['#8b391e','#eda055','#aa5931']),ink,1.26)
    for(let j=-8;j<=8;j++)stroke([j*7.32,-17,j*8.88,.37],'#71311e',.83)
    for(let [y,w] of [[-12,63],[-6,67],[0,71]]){
      stroke([-w,y,w,y],wood,.88)
      stroke([-w,y+.81,w,y+.81],'#f8c276',.61)
    }
    rect(-72,.31,144,4.27,ink)
    rect(-72,.69,144,3,grad(0,.42,0,4,brass))
    for(let j=0;j<15;j++){
      const x=-62+j*8.9
      rect(x-3.11,5,6.24,4.81,ink);gem(x,7.3,2.96,2.25,gold,bronze[1])
    }
    for(let j=0;j<4;j++){
      const x=25+j*3,y=3+j*4.34
      poly([-x,y,x,y,x+3,y+3,x+3,y+5,-x-3,y+5,-x-3,y+3],
        grad(0,y,0,y+5,['#ec9e53','#974219',wood]),ink,.89)
      stroke([-x-2,y+2.48,x+2,y+2.48],gold,.72)
      rect(-11,y+.32,22,3.92,red)
      for(let a of [-9.3,9.3])rect(a,y+.46,.83,3.38,cream)
    }
  }
  function girl(g){
    const {poly,stroke,curve,oval,rect,grad,gem,flower}=pen(g)
    const silk=['#092f38','#197c76','#4cc1a1','#126764','#113039']
    const hair=['#25182a','#463044','#1a141e','#35222c','#110f1b']
    // Pearl pins, high knot and a pair of loose side curls.
    oval(-2,-68,8.32,7.78,grad(-11,-73,5,-69,hair),ink,1.16)
    curve([[-8,-72],[-4,-75,1,-75,4,-71]],null,'#805367',.95)
    stroke([-10,-66,6,-69,11,-72],gold,1.34)
    oval(11,-72,1.68,1.68,cream,bronze[4],.47)
    curve([[-16,-50],[-19,-66,12,-77,16,-56],[17,-45,14,-38,20,-30],
      [13,-27,-13,-29,-18,-33],[-13,-42,-16,-47,-16,-50]],grad(-16,0,16,0,hair),ink,1)
    curve([[-14,-21],[-15,-42,-9,-42,0,-40],[10,-42,14,-39,16,-20]],
      grad(-13,-33,17,-29,silk),ink,1.13)
    poly([-5,-43,4,-43,4,-37,0,-33,-5,-38],skin,ink,.68)
    poly([-7,-41,1,-34,7,-41,10,-39,-3,-22,-8,-23,-2,-31,-10,-39],cream,ink,.88)
    stroke([8,-40,1,-30,-5,-24],red,1.36)
    stroke([-6,-39,1,-33],gold,.89)
    oval(.25,-30,2.37,2.51,gold,wood,.55);gem(.25,-30,1.58,1.82,'#9effd1','#178582')
    for(let s of [-1,1]){
      g.save();g.scale(s,1)
      curve([[9,-39],[15,-40,17,-33,18,-26],[16,-23,12,-21,7,-21],[12,-25,10,-30,9,-39]],
        grad(7,-31,18,-31,silk),ink,.83)
      stroke([11,-35,13,-30,12,-24],'#9be0ad',.74)
      oval(12,-49.3,2.9,3.61,skin,ink,.87)
      stroke([13.52,-47.4,14.2,-42.2],gold,.71)
      oval(14.2,-42.4,1.28,1.93,'#b5ffd8',pine,.56)
      g.restore()
    }
    curve([[-12.61,-56.2],[-14,-49,-10,-39.8,0,-39.26],[10,-39.79,14,-46,12.46,-56],
      [10,-68,-9,-68,-12.61,-56.2]],grad(0,-62,0,-39,['#e48b62','#ffd2aa','#ffdcaf','#ffb982']),ink,.96)
    for(let s of [-1,1]){
      oval(8*s,-45.7,2.65,1.26,'#ef806994')
      curve([[8.3*s,-53.17],[6.1*s,-54.92,3.11*s,-53.75]],null,'#5b2e34',.89)
    }
    oval(-.78,-46.2,.48,.39,rose)
    curve([[-13.3,-45],[-15,-52,-17,-60,-9,-65],[4,-74,20,-62,13,-45],
      [12,-52,9,-53,6,-60],[4,-58,2,-56,-2,-54],[0,-56,0,-58,-1,-59],
      [-5,-54,-8,-53,-10,-53],[-12,-49,-11,-48,-13.3,-45]],
      grad(-12,-61,14,-54,hair),ink,1.18)
    curve([[-10,-58],[-7,-63,-4,-64,1,-65]],null,'#845977',1.26)
    curve([[-8,-56],[-4,-58,-3,-61,0,-62]],null,'#60384c',.78)
    curve([[8,-63],[11,-62,13,-58,13,-55]],null,'#6f475e',1.3)
    for(let s of [-1,1]){
      g.save();g.scale(s,1)
      curve([[12.1,-54],[9,-45,11,-41,15,-39],[12,-42,13,-45,14,-52]],ink)
      g.restore()
    }
    oval(-11.42,-62.8,3.51,1.83,'#67b69d',pine,.63,-.72)
    flower(-11.64,-59.78,2.22,'#bd1b27')
    flower(-14.62,-55.9,1.32,cream)
    stroke([-14.2,-59,-16.4,-49.83],gold,.69)
    oval(-16.4,-49.6,1.14,1.85,'#ffeca9',red,.51)
  }
  function desk(g){
    const {poly,stroke,curve,oval,rect,grad,gem,post,braid,bough,bowl}=pen(g)
    for(let x of [-25,25])post(x,-20,-.21,4.84)
    rect(-27,-20,54,11.5,ink)
    rect(-26,-19,52,9.45,grad(-29,0,26,0,lacquer))
    poly([-30,-26,30,-26,34,-22,34,-18.7,-34,-18.7,-34,-22],
      grad(0,-26,0,-18,bronze),ink,1.23)
    stroke([-33.41,-22,33.41,-22],cream,.91)
    poly([-22,-22,22,-22,22,-4,15,-3,8,-5,0,-3,-8,-5,-15,-3,-22,-4],
      grad(-22,0,22,0,['#6c101c','#bd281e','#df4928','#c62b21','#691425']),ink,1.22)
    stroke([-22,-21,22,-21],gold,1.34)
    stroke([-21,-5.54,-15,-4.82,-7,-6.4,0,-4.75,7,-6.4,15,-4.82,21,-5.54],gold,.86)
    for(let x of [-22,22])braid(x,-7,.59)
    for(let x of [-25,25])gem(x,-14,2.31,3.1,cream,gold)
    // Wonton bowl, annotated bundle of tales and ceramic tea cup.
    bowl(-25,-26.56,.81)
    for(let x=0;x<2;x++){
      const y=-26.4-2*x
      poly([20,y,22,y-1.2,29,y-1.2,31,y+1,21,y+1],x?red:pine,ink,.76)
      rect(21.43,y-.27,8.34,1.03,cream)
    }
    oval(14.61,-24.27,3.67,1.22,wood)
    poly([11.76,-27.52,17.3,-27.52,16.3,-24.54,12.61,-24.54],pearl,ink,.65)
    oval(14.51,-27.26,2.69,.81,'#bd8135',ink,.48)
    for(let side of [-1,1]){
      g.save();g.scale(side,1)
      for(let j=0;j<7;j++){
        const x=34+j*5.74
        post(x,-11.67,.21,j%3===0?3.86:2.29)
      }
      for(let y of [-11,-3]){
        rect(31.56,y,40.32,3.15,ink)
        rect(32,y+.32,39,2,red)
        rect(32,y+.37,39,.68,gold)
      }
      for(let x of [34,51,68]){
        post(x,-16.38,1.2,4.53)
        oval(x,-17.18,2.32,2.36,grad(x-2,0,x+2,0,brass),ink,.68)
        gem(x,-9,1.86,2.94,cream,gold)
      }
      bough(75,-8,.48)
      g.restore()
    }
    // A tabby from the magistrate's anecdote, asleep on the top step.
    curve([[-42,7],[-53,1,-48,-7,-39,-6],[-31,-6,-30,-1,-32,5],
      [-34,8,-38,8,-42,7]],'#eba65e',ink,.97)
    for(let u of [-46,-43,-40])stroke([u,-3,u+1,-.74],wood,.78)
    curve([[-42,-2],[-42,-5.21],[-39,-3.84],[-34,-4.3],[-31,-6],
      [-31,1],[-31,7,-42,8,-42,-2]],'#ffdf9f',ink,.81)
    for(let x of [-39.44,-34.39])curve([[x-1.21,.33],[x,1.62,x+1.23,.22]],null,ink,.63)
    oval(-36.8,1.79,.71,.48,rose)
    curve([[-47,.7],[-49.51,6,-43.3,7,-38.2,6]],null,ink,3.72)
    curve([[-47,.7],[-49.51,6,-43.3,7,-38.2,6]],null,'#ffca83',2.14)
  }
  function fold(g){
    const {poly,stroke,oval,grad,flower}=pen(g)
    const p=[],at=(k,r)=>{
      const a=k*pi*.53-.69
      return [Math.sin(a)*r,-Math.cos(a)*r]
    }
    for(let j=0;j<13;j++)p.push(...at(j/12,15.4))
    for(let j=12;j>=0;j--)p.push(...at(j/12,4.23))
    poly(p,grad(-7,-11,10,-7,[gold,cream,pearl,'#e0b371']),ink,.94)
    for(let j=0;j<=12;j++){
      const a=j/12
      stroke([0,0,...at(a,15.4)],j%2?'#b17635a1':'#8c4624',j===0||j===12?1.03:.41)
      if(j<12)stroke([...at(a,14.53),...at((j+1)/12,14.53)],red,.89)
    }
    oval(3.36,-10.42,2.54,2.42,'#cc3129')
    stroke([-6.56,-11.05,-3.14,-9.8,2.41,-7.58,5,-5.84],pine,.73)
    flower(-3.4,-10.67,.74,'#d93a32');flower(.68,-7.93,.53,'#b82429')
    oval(0,0,1.26,1.3,gold,wood,.51)
  }
  function performancePose(g,t,alert){
    const {poly,stroke,curve,oval,rect,grad}=pen(g)
    const blink=Math.min(1,Math.abs(((t+.42)%3.71)-.13)*11)
    const beat=(t*.51+.69)%1,lift=alert?4.4:4.73*Math.max(0,1-Math.abs(beat-.74)*5)
    for(let side of [-1,1]){
      g.save();g.translate(side*5.67,-49.2);g.scale(side,1)
      if(blink>.14){
        g.save();g.scale(1,.24+.76*blink)
        oval(-.07,-.16,2.52,3.19,pearl)
        oval(-.44,-.08,1.99,3.12,grad(0,-2,0,3,['#201829','#27233a','#853a20']),ink,.46)
        oval(-.94,-.94,.74,.81,pearl)
        oval(.29,1.31,.4,.27,'#ffb34b')
        curve([[-2.83,-1.59],[-.61,-4.47,2.03,-3.29,2.96,-1.96],[3.56,-2.38]],null,ink,1.26)
        g.restore()
      }else curve([[-2.39,-.04],[-.45,1.43,2.68,-.07]],null,ink,1.03)
      g.restore()
    }
    if(alert)oval(0,-43.91,1.36,1.53,'#942636',ink,.61)
    else{
      const z=.5+.5*Math.cos(t*10.54)
      curve([[-2.16,-44.67],[-.39,-43.9,2.18,-44.67],
        [.69,-43.3+1.41*z,-.82,-43.3+1.41*z,-2.16,-44.67]],'#d94243','#762125',.59)
    }
    // The narrator raises the clapper just before bringing it down.
    g.save();g.translate(-10,-24.43-lift);g.rotate(-.032*lift)
    curve([[-5,-10+lift],[-11,-10+lift,-11,-2,-5,-1],[-3,-1,-2,-3,-2,-6]],
      grad(-9,0,-2,0,jade),ink,.72)
    rect(-6,.47,13,2.8,wood)
    poly([-6,0,-4,-2.5,7,-2.5,6,.21,6,1.84,-6,1.84],
      grad(0,-3,0,3,bronze),ink,.84)
    stroke([-5.13,-.52,5.71,-.52],gold,.9)
    curve([[-6,-3.42],[-5.87,-6.52,-2,-6.21,-.86,-5.21],[1.13,-5.92,4.61,-3.42,3.31,-2.4],
      [2.41,-1.73,-.46,-3.43,-1.61,-2.05],[-4.45,-1.13,-5.36,-1.85,-6,-3.42]],skin,wood,.81)
    curve([[-1.66,-4.92],[.61,-4.92,1.61,-3.41,1.34,-2.58]],null,'#ac6148',.49)
    stroke([-1.48,-4.19,-.47,-2.79],'#ad573f',.47)
    g.restore()
    const wave=Math.sin(t*(alert?4.37:2.38))
    curve([[12,-33],[10,-27,12,-25,17,-27],[22,-28,22,-32,20,-35],
      [17,-36,16,-32,12,-33]],grad(13,0,21,0,jade),ink,.88)
    stroke([18,-34,21,-32],cream,1.54)
    g.save();g.translate(19.3+wave*.63,-34.43+wave*.94)
    g.rotate(.47+wave*.39+(alert?.26:0))
    layer(g,'fold',32,22,-18,fold)
    g.restore()
    g.save();g.translate(19.3+wave*.63,-34.28+wave*.94)
    curve([[-2.36,.77],[-2.62,-1.26,-1.72,-2.76,-.21,-2.34],[.49,-1.46,1.91,-2.17,2.62,-.87],
      [3.67,1.29,-.23,2.88,-2.36,.77]],skin,wood,.82)
    curve([[-.66,-1.72],[1.44,-.78,.48,.04,-.76,.28]],null,'#b36445',.53)
    stroke([1.34,.06,1.79,1.05],'#a24c38',.48)
    g.restore()
  }
  function drawTeahouse(g,x,y,clock=0,progress=0,alert=false,act=0){
    const {stroke,curve,oval,rect,grad,halo,gem,braid}=pen(g)
    const t=clock,p=Math.min(1,Math.max(0,progress)),hot=alert?'#ff3c1d':'#ffaf28'
    g.save();g.translate(x,y);g.lineCap=g.lineJoin='round';g.imageSmoothingEnabled=true
    g.beginPath();g.rect(-81,-130,162,152);g.clip()
    layer(g,'stage',162,152,-130,ctx=>{backstage(ctx);girl(ctx);desk(ctx)})
    for(let side of [-1,1]){
      const swing=.047*Math.sin(t*1.47+side)
      g.save();g.translate(67*side,-80);g.rotate(swing)
      const a=1+.073*Math.sin(t*2.13+side)
      halo(0,16,12.52*a,hot+'cb')
      g.translate(0,16);g.scale(1.28,1.28)
      layer(g,'redLamp',21,33,-14,c=>pen(c).lamp(0,0,1))
      g.restore()
      for(let j=0;j<3;j++){
        const b=t*.177+j*.333+side*.17,d=b-Math.floor(b),k=Math.sin(d*pi)
        oval(side*(67-j*4)+Math.sin(t+j*2)*4,-88+70*d,k*1.48,k*.91,j%2?cream:'#ffe6c9',null,0,d*4)
        const u=side*(25+3*j),v=-52+8*Math.cos(j*4+side)
        oval(u,v,.6,.87,cream)
        halo(u,v,2.6+Math.sin(t*1.39+j),hot+'ca')
      }
    }
    performancePose(g,t,alert)
    for(let j=0;j<3;j++){
      const u=(j-1)*14.33,v=-12.73
      const f=j<act?1:j===act?p:0
      stroke([u,-20.7,u,-17],ink,1.53)
      braid(u,v+4.79,.57)
      oval(u,v,5.58,6.06,'#241923',gold,.83)
      oval(u,v,4.39,4.91,grad(u-5,v,u+5,v,['#201c37','#325064','#203142']))
      if(f>0){
        g.save();g.beginPath();g.rect(u-5,v+5-10*f,10,10);g.clip()
        oval(u,v,4.53,5.04,grad(u-4,v,u+4,v,['#ef5224','#fff291','#ff8525']))
        g.restore()
        halo(u,v,5.87+3*f,'#ffac3379')
      }
      for(let side of [-1,1]){
        curve([[u+side*1.83,v-4.93],[u+side*4.28,v-1.17,u+side*3.39,v+2.63,u+side*1.83,v+4.39]],
          null,'#30202aa8',.59)
      }
      for(let d of [-5.33,5.1]){
        rect(u-2.41,v+d-.9,4.82,1.8,wood)
        rect(u-2.17,v+d-.64,4.34,1.21,gold)
      }
      if(f===1)gem(u,v,2.65,3.42,pearl,cream)
      if(j===act&&alert){
        oval(u,v,5.96,6.42,'#ff351c1f','#ff4b31',1.3)
        halo(u,v,7.51+Math.sin(t*3.16),'#ff341472')
      }
    }
    if(alert){
      for(let s of [-1,1]){
        for(let j=0;j<3;j++){
          const u=(20+2*j)*s,v=-62+4*j,k=4.6+Math.sin(t*3.11)
          stroke([u,v,u+k*s,v+(j-1)*3],ink,3)
          stroke([u,v,u+k*s,v+(j-1)*3],'#ff5329',2)
          stroke([u,v,u+2.44*s,v+(j-1)*1.41],cream,1.11)
        }
      }
    }
    g.restore()
  }
  function market(g,index){
    const {poly,stroke,curve,oval,rect,grad,halo,gem,post,braid,lamp,flower,bowl}=pen(g)
    const silk=index===0?lacquer:index===1?jade:['#212038','#5b6194','#ffdfa7','#445884','#211e33']
    function cart(){
      for(let x of [-26,26])post(x,-21,7,3.74)
      poly([-33,-11,33,-11,30,4,-30,4],grad(0,-11,0,4,bronze),ink,1.11)
      for(let j=-5;j<=5;j++)stroke([j*5.82,-11,j*5.32,3],wood,.71)
      for(let x of [-23,23]){
        oval(x,3.3,8.03,7.96,ink)
        oval(x,3.3,6.6,6.6,'#452322',gold,.69)
        for(let j=0;j<4;j++){
          const u=Math.cos(j*pi/4)*6,v=Math.sin(j*pi/4)*6
          stroke([x-u,3.3-v,x+u,v+3.3],'#c87e36',1.03)
        }
        oval(x,3.3,2.16,2.16,grad(x-2,0,x+2,0,brass),ink,.82)
      }
      poly([-36,-13,-31,-19,31,-19,36,-13,36,-9,-36,-9],grad(0,-17,0,-9,bronze),ink,1.05)
      stroke([-35,-12.86,35,-12.86],cream,1.04)
      poly([-14,-12,14,-12,13,1,0,5,-13,1],grad(-14,0,14,0,silk),ink,1.14)
      stroke([-12,-10,-11,-.56,0,3,11,-.56,12,-10],gold,1.13)
    }
    function awning(){
      for(let side of [-1,1]){
        post(side*29,-49,-17,3.47)
        stroke([29*side,-30,19*side,-44],wood,2.62)
        stroke([29*side,-30,19*side,-44],gold,.74)
      }
      for(let j=0;j<10;j++){
        const x=-40+j*8,X=-32+j*6.4
        const light=index===0?['#991d19','#ff6034','#94291a']:['#124e54','#389b87','#163e49']
        const hue=j%2===0?light:index===0?['#b77c48',pearl,'#c27b46']:['#162a38','#597381','#1e3844']
        poly([X,-53,X+6.4,-53,x+8,-40,x,-40],grad(x,-52,x,-41,hue),ink,.64)
        curve([[x,-40],[x,-34,x+8,-34,x+8,-40]],hue[1],ink,.93)
      }
      stroke([-40,-40,40,-40],ink,2.1);stroke([-40,-40,40,-40],gold,.86)
      stroke([-34,-53.6,34,-53.6],ink,3.6)
      stroke([-34,-53.96,34,-53.96],gold,1.31)
      for(let x of [-31,31]){
        gem(x,-55.43,2.24,3.37,cream,gold);lamp(x,-29,.66,index===0)
      }
    }
    function wontons(){
      awning();cart()
      // Iron kettle, wood stove, ladle and a steaming stack of blue china.
      const steel=['#252238','#a9b6aa','#555365','#30303a']
      oval(-6,-13,14.15,4.3,ink)
      poly([-20,-15,-18,-20,6,-20,8,-15],grad(-20,0,8,0,steel),ink,.76)
      oval(-6,-15.32,6,1.72,'#ff8130')
      for(let k=-2;k<=2;k++){
        const x=-6+k*2
        poly([x-1.6,-15,x,-20+(k%2)*1.51,x+1.53,-15],k%2?gold:cream)
      }
      halo(-6,-17,7.8,'#ff792ea9')
      for(let s of [-1,1])oval(-6+s*13.64,-25.5,3.11,2.34,'#0000',ink,1.57)
      curve([[-19,-27],[-18,-15,6,-15,7,-27]],
        grad(-18,-20,5,-23,steel),ink,1.13)
      oval(-6,-27,13.62,4.15,'#b9c7c1',ink,1.1)
      oval(-6,-27,12.29,3.16,'#d98936')
      for(let j=0;j<6;j++){
        const x=-16+j*3.66,y=-27+Math.sin(j*4)*.86
        poly([x-1.53,y-.12,x-2.51,y-2.72,x,y-1.88,x+2.31,y-2.72,x+1.39,y+1,x-.81,y+1],
          pearl,bronze[1],.48)
        oval(x+2,y+.63,.81,.46,'#6c9c49')
      }
      stroke([1,-28,12,-36],ink,2.26);stroke([1,-28,12,-36],flax,.78)
      oval(.66,-27.76,3.76,1.35,'#a4b6b4',ink,.69)
      for(let y of [-18,-20.53,-23.14])bowl(16,y,.93)
      for(let j=0;j<5;j++)stroke([25,-20,24+j*1.24,-30+(j%2)],wood,.99)
      rect(21,-23,8,8,ink);rect(21.56,-22.66,6.85,6.82,gold)
      bowl(-26,-19,.82);bowl(.52,-6,.94)
    }
    function fruit(x,y,r){
      oval(x,y,r,r,grad(x-r,y-r,x+r,y+r,['#ff9646','#ef2918','#8f101e','#590e23']),ink,.65)
      oval(x-r*.38,y-r*.48,r*.37,r*.23,cream)
      oval(x+r*.52,y+r*.16,r*.14,r*.15,'#ff8756')
    }
    function sweets(){
      // A paper parasol and a straw flask of glazed hawthorn skewers.
      post(-18,-56,-12,3.62)
      for(let j=0;j<9;j++){
        const x=-43+j*6.18,q=(j-4)/4,y=-43-3.2*q*q
        poly([-16,-58,x,y,x+3,y+1.86,x+6.18,-43-3.2*((j-3)/4)**2],
          grad(-16,-58,-15,-41,j%2?jade:['#d68a41','#fef2bc','#ba6c36']),ink,.69)
      }
      oval(-16,-58.74,2.5,1.92,cream,ink,.83)
      braid(-41,-45,.71);lamp(-34,-34,.67)
      cart()
      for(let j=-3;j<=3;j++){
        g.save();g.translate(14,-19);g.rotate(j*.212)
        const h=40-1.13*Math.abs(j)
        stroke([0,0,0,-h],ink,1.55);stroke([0,0,0,-h],cream,.82)
        for(let z=0;z<4;z++)fruit(0,3.13-h+z*5.84,3.35-z*.16)
        g.restore()
      }
      poly([2,-32,25,-32,20,-15,8,-15],grad(2,0,24,0,brass),ink,1.02)
      for(let j=0;j<=6;j++)stroke([3+3.46*j,-31,9+1.71*j,-15],bronze[1],.82)
      rect(6.13,-23,15.44,3.26,red);rect(6.13,-21,15.44,.74,gold)
      for(let j=0;j<3;j++){
        const x=-27+j*8
        stroke([x,-17,x+2,-33],wood,1.4)
        for(let b=0;b<3;b++)fruit(x+b*.59,-20-4.9*b,2.82)
      }
      stroke([-4.6,1.53,4.3,-10],cream,1.17)
      for(let j=0;j<3;j++)fruit(-1.63+j*2.71,-2.72-j*3.42,2.18)
    }
    function books(){
      awning()
      rect(-25,-34,50,20,ink)
      for(let j=0;j<10;j++){
        const x=-24+4.8*j
        rect(x,-33.75,4.11,18,[pine,'#763b21','#30386a'][j%3])
        rect(x+.74,-32,2.12,6.69,cream);rect(x,-22,4.11,1.12,gold)
      }
      cart()
      for(let s of [-1,1]){
        for(let j=0;j<4;j++){
          const x=19*s-8+Math.cos(j*3)*1.53,y=-18.1-j*3.27
          rect(x,y,16,3.61,ink);rect(x+.55,y+.33,14.88,2.85,j%2?pine:'#37416d')
          rect(x+1.35,y+1.34,12.93,1.32,cream);rect(x+3.24,y,1.28,3.36,'#994b21')
        }
      }
      for(let x of [-31.4,26.61]){
        rect(x,-33.3,5.63,15.2,ink);rect(x+.61,-33,4.41,13.94,cream)
        rect(x,-26.5,5.64,1.55,red);oval(x+2.6,-33,2.89,1.39,pearl,ink,.69)
      }
      function volume(x,y,k){
        g.save();g.translate(x,y);g.scale(k,k)
        for(let side of [-1,1]){
          g.save();g.scale(side,1)
          poly([0,-6,5,-8,11,-8,15,0,8,0,0,3],jade[0],ink,.91)
          poly([0,-6,5,-9,11,-9,14,-2,8,-2,0,1.5],cream,wood,.72)
          for(let j=0;j<3;j++)stroke([2,-5.61+j*2.15,6,-7+j*2.15,10,-7+j*2.15],wood,.41)
          g.restore()
        }
        rect(0,-4,.89,6,red);g.restore()
      }
      volume(-1,-16,1.04);volume(0,-3,.64)
      gem(10,-4,1.74,2.21,'#f78145','#b12215')
    }
    const flax='#f4bd76'
    if(index===0)wontons()
    else if(index===1)sweets()
    else books()
  }
  function drawVendor(g,x,y,clock=0,index=0){
    g.save();g.translate(x,y);g.lineCap=g.lineJoin='round';g.imageSmoothingEnabled=true
    layer(g,'stall'+index,90,74,-62,ctx=>market(ctx,index))
    const {oval,curve,halo,stroke}=pen(g)
    if(index===0){
      for(let j=-1;j<=1;j++){
        const a=-7+j*5,k=Math.sin(clock*2+j)*1.84
        curve([[a,-30],[a+k+3,-34,a-4,-34,a+k,-37],[a+2+k,-39,a-.4,-40,a+2,-42]],null,'#fff9d6b6',1.03)
      }
      halo(-6,-15,5.89+Math.sin(clock*3)*.74,'#ffad2d89')
    }else if(index===1){
      for(let j of [-1,1]){
        const a=14+14*j,b=-49.35,u=1.61+.77*Math.sin(clock*2+j)
        stroke([a-u,b,a+u,b],cream,.83);stroke([a,b-u,a,b+u],cream,.83)
      }
    }else{
      const u=(1+Math.sin(clock*1.82))*.5
      curve([[-1,-16],[-4-u*8,-19,-8-u*6,-21,-3,-24],[-1,-24]],'#fff8cc9f','#a47647',.52)
      oval(-31.47,-28,.78,1.11,cream)
    }
    g.restore()
  }
  return {drawTeahouse,drawVendor}
})()
