// Four illustrated field notes. Nothing here reads a game, a seed or a unit.
const drawDispatch=(()=>{
  const paper='#fff0b6',ink='#251d29',gilt='#e4a942',brass='#875027',sun='#fff8cf',pi=Math.PI
  const flax='#ffebad',honey='#ecae3e'
  const paints=[
    ['#152f75','#1976cf','#85dcff'],['#304561','#f1f7ff','#ffffff'],
    ['#85202a','#e64325','#ffac54'],['#44176a','#8d40ca','#f1baff'],
    ['#2e2828','#696353','#cdc099']
  ]
  const plates=[]
  function pen(g){
    function shape(p,fill,edge,w=1){
      g.beginPath();g.moveTo(p[0],p[1])
      for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
      if(fill){g.closePath();g.fillStyle=fill;g.fill()}
      if(edge){g.strokeStyle=edge;g.lineWidth=w;g.stroke()}
    }
    function line(p,col,w=1){shape(p,null,col,w)}
    function oval(x,y,a,b,col,stroke,w=1){
      g.beginPath();g.ellipse(x,y,a,b,0,0,pi*2);g.fillStyle=col;g.fill()
      if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}
    }
    function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
    function grad(x,y,X,Y,colors){
      const r=g.createLinearGradient(x,y,X,Y)
      colors.forEach((v,i)=>r.addColorStop(i/(colors.length-1),v))
      return r
    }
    function flare(x,y,r,col){
      shape([x-r,y,x-r*.21,y-r*.21,x,y-r*1.2,x+r*.21,y-r*.21,
        x+r,y,x+r*.21,y+r*.21,x,y+r*1.2,x-r*.21,y+r*.21],col)
    }
    function halo(x,y,r,col){
      const v=g.createRadialGradient(x,y,0,x,y,r)
      v.addColorStop(0,col);v.addColorStop(1,col.slice(0,7)+'00')
      rect(x-r,y-r,r*2,r*2,v)
    }
    return {shape,line,oval,rect,grad,flare,halo}
  }
  function engrave(g,i){
    const {shape,line,oval,rect,grad,flare,halo}=pen(g)
    const [dark,base,lit]=paints[i]
    const bronze=['#67381d','#ffe793','#d29034','#744128']
    const routes=[],flags=[]
    let seed=7193+i*863
    const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
    // Cartography in two inks. The hatched passes and the faint coordinate
    // grid are left behind the lacquered pieces to keep the orders readable.
    rect(0,0,320,110,grad(0,0,0,110,['#b27d3d','#f8d68b','#fff0bc','#f0cd80','#b18751']))
    for(let side of [-1,1]){
      const x=side===1?0:320
      rect(x,0,side*48,110,grad(x,0,x+side*48,0,['#6a391fa0','#8c542d00']))
    }
    for(let j=0;j<12;j++){
      let x=j*28+5
      line([x,3,x+2.5,52,x,106],'#7e4b2634',.69)
    }
    for(let y of [20,43,66,89])line([3,y,160,y-2,317,y],'#7b502e38',.67)
    const river=[]
    for(let x=-5;x<=330;x+=2)river.push(x,53+28*Math.sin((x+57*i)*.028)+6*Math.cos(x*.092))
    for(let [w,c] of [[11,'#8e6a3bc7'],[9,'#fff4b8'],[7,'#598c8ba0'],[4,'#68877f95'],[.78,'#eeefc3']])line(river,c,w)
    for(let j=0;j<21;j++){
      const x=6+rnd()*309,y=j%2?12+rnd()*23:86+rnd()*16,k=.41+rnd()*.64
      g.save();g.translate(x,y);g.scale(k,k)
      shape([-15,0,-9,-3,0,-15,4,-8,7,-10,15,-1,7,-3,3,0,-4,-2,-12,1],
        '#ecd28a','#76512e',.96)
      for(let z=0;z<5;z++)line([z-1,-13+z*1.65,z+5,-2.7],'#805328b3',.79)
      line([-16,2,-9,1,-4,1.5,3,1,7,2],'#83562597',.72)
      g.restore()
    }
    for(let j=0;j<15;j++){
      const x=8+rnd()*294,y=rnd()*78+18
      for(let u=0;u<5;u++){
        const a=x+u*3.5,b=y+rnd()*7,h=4+rnd()*4
        line([a,b,a,b-2,a-2.2,b-1,a,b-h,a+2,b-1,a,b-2],'#614725b7',.75)
      }
    }
    for(let j=0;j<1300;j++){
      const x=rnd()*320,y=rnd()*110
      line([x,y,x+2.7*rnd(),y+rnd()-.45],j%3?'#56270f32':'#fffcca7d',.3+rnd()*.54)
    }
    for(let x of [45,153,261])rect(x,0,6,110,grad(x,0,x+6,0,['#4d372400','#50291321','#fff2c672','#fff3d400']))
    for(let [w,col] of [[1,ink],[2.43,paper],[4.27,dark]]){
      g.lineWidth=w===1?2.1:1.13;g.strokeStyle=col;g.strokeRect(w,w,320-w*2,110-w*2)
    }
    for(let x of [0,320])for(let y of [0,110]){
      g.save();g.translate(x,y);g.scale(x?-1:1,y?-1:1)
      shape([1,1,25,1,17,5,11,5,5,11,5,17,1,25],dark,ink,.66)
      line([2.5,15,3,8,8,3,15,2.5],gilt,.77)
      flare(5,5,2.95,sun)
      g.restore()
    }
    function flag(x,y,k=1,flip=false){
      line([x,y-1,x,y+k*27],ink,2.21*k)
      line([x-.21,y,x-.21,y+k*27],gilt,.92*k)
      oval(x,y-1,1.82*k,1.79*k,sun,ink,.94)
      flags.push([x,y,k,flip])
    }
    function plinth(x,y,w,h,col){
      oval(x+2,y+3,w+2,h,'#3721197d')
      oval(x,y+1.3,w,h,ink)
      oval(x,y-.26,w-.54,h-.36,grad(x-w,y,x+w,y,bronze),ink,.89)
      oval(x,y-1.39,w-2,h-1.45,col,ink,.89)
    }
    function pawn(x,y,k=1,rival=false){
      const [d,c,b]=paints[rival?4:i]
      g.save();g.translate(x,y);g.scale(k,k)
      plinth(0,0,7.4,3.58,d)
      shape([-5.56,-1.45,-3,-6,-2.4,-9,2.4,-9,3,-6,5.56,-1.45,3.1,-.06,-2.8,-.06],
        grad(-5,0,5,0,[c,b,c,d]),ink,.92)
      oval(0,-7,4.03,1.58,gilt,ink,.71)
      oval(0,-10.9,5.23,5.19,grad(-2,-15,3,-7,[b,c,c,d]),ink,1.12)
      oval(-1.53,-12.71,1.63,1.19,'#fffce5e1')
      line([-4.52,-9.61,.6,-9,4.1,-9.56],d,1.07)
      if(rival){
        line([-1.74,-13.87,1.84,-10.47],sun,1.08)
        line([-1.74,-10.47,1.84,-13.87],sun,1.08)
      }
      g.restore()
    }
    function squad(x,y,k=1,rival=false){
      pawn(x,y-8*k,k*.95,rival);pawn(x-7*k,y,k,rival);pawn(x+7*k,y,k,rival)
    }
    // Quadratic paths and their arrowheads share one sampled centreline.
    function order(x,y,a,b,u,v,wide=1){
      const p=[]
      for(let j=0;j<=36;j++){
        const t=j/36,s=1-t
        p.push(x*s*s+2*a*s*t+u*t*t,y*s*s+2*b*s*t+v*t*t)
      }
      const edge=i===1?dark:ink
      line(p,paper,7.75*wide);line(p,edge,6.33*wide);line(p,base,4.28*wide)
      g.save();g.translate(u,v);g.rotate(Math.atan2(v-b,u-a));g.scale(wide,wide)
      shape([4,0,-9,-7.47,-7.1,0,-9,7.47],base,edge,1.57)
      line([-7,-5.3,1.91,-.7],lit,.94)
      g.restore()
      routes.push(p)
    }
    function cupola(x,y,w,h,roof){
      oval(x,y,w,3.55,ink)
      shape([x-w,y,x-w*.4,y-h*.6,x,y-h,x+w*.4,y-h*.6,x+w,y,x,y+2.55],
        grad(x-w,y,x+w,y,roof),ink,1.08)
      line([x-w,y,x,y+2.32,x+w,y],gilt,1.22)
      for(let m of [-1,1])line([x,y-h,x+m*w*.36,y+1],sun,.63)
      oval(x,y-h,1.43,1.43,gilt,ink,.67)
    }
    function column(x,y,w,h,palette){
      shape([x-w,y,x-w,y-h,x+w,y-h,x+w,y,x+w*.55,y+2,x-w*.55,y+2],
        grad(x-w,y,x+w,y,palette),ink,1.17)
      for(let j=1;j<h/4;j++){
        const a=y-j*4
        line([x-w,a,x-w*.44,a+1.35,x+w*.4,a+1.35,x+w,a],'#3e221e79',.55)
        line([x+(j%2?2:-2),a+1,x+(j%2?2:-2),a+5],'#3e221e79',.49)
      }
      line([x-w,y,x,y+2,x+w,y],gilt,1)
    }
    function stores(){
      order(76,68,84,48,99,49,.94)
      order(132,49,148,31,167,39)
      order(201,43,220,45,231,65)
      order(262,76,285,78,292,55)
      flag(292,16,.88,true)
      plinth(292,42,11,4.5,dark)
      const timber=['#654021','#efae4a','#a66429','#66321c']
      const straw=['#9d4518','#f7c54e','#f5ae27','#763121']
      plinth(48,74,35,11,dark)
      for(let x of [28,68]){
        column(x,69,10,28,timber)
        for(let j=-2;j<=2;j++)line([x+j*3.5,43,x+j*3.5,68],'#693416b0',.77)
        for(let y of [49,63])line([x-10,y,x,y+2,x+10,y],ink,1.61)
        cupola(x,42,12,12,straw)
      }
      column(48,74,14,32,['#a7825f','#fff0bd','#d6b689','#896148'])
      rect(35,45,26,6,dark)
      rect(35,45,26,2.4,base)
      cupola(48,43,18,20,[dark,lit,base,dark])
      oval(48,67,6.37,6.29,ink);rect(41.61,67,12.74,8,ink)
      rect(44,66,8,9,brass);line([48,65,48,75],flax,.85)
      line([45,67,51,73,45,73,51,67],gilt,.86)
      for(let j=0;j<4;j++){
        const x=61+j*3
        line([x,78,x-2,63+j%2],brass,1.68)
        oval(x-1.7,64+j%2,1.48,4.5,honey,brass,.55)
        line([x-1,71,x-4,68],gilt,1.63)
      }
      line([57,73,71,73],ink,1.22)
      for(let [x,y] of [[26,76],[32,73],[35,78]]){
        oval(x,y,4,4.77,grad(x-4,y,x+4,y,[brass,paper,gilt,brass]),ink,.72)
        shape([x-1.96,y-3,x-2.7,y-6.7,x+2.4,y-6.7,x+1.33,y-3],gilt,ink,.61)
        line([x-2,y-4.3,x+1.81,y-4.3],ink,.86)
      }
      flag(63,14,.95)
      squad(116,61,1.03);squad(184,50,1.13);squad(247,83,1.07)
    }
    function returnGuard(){
      for(let s of [-1,1]){
        const x=160+s*123
        flag(x-s*10,22,.84,s===-1)
        squad(x,66,1.16)
        order(x-s*16,52,160+s*80,20,160+s*55,55,1.24)
        for(let k=1;k<=3;k++)line([x-12,70+3*k,x+10-4*k,70+3*k],'#7256338c',1.05)
      }
      const stone=['#96a3ae','#fff9e7','#d6e0e6','#6b7784']
      const ivory=['#435c81','#fffbec','#e6eff3','#516288']
      plinth(160,69,46,13,dark)
      column(160,64,19,27,stone)
      column(160,37,11,11,stone);cupola(160,26,13.35,14,ivory)
      for(let s of [-1,1]){
        const x=160+s*25
        column(x,65,10,27,stone)
        cupola(x,39,13,16,ivory)
        rect(x-2.3,44,4.6,10,ink)
        rect(x-.94,45,2,6.33,'#92d8ef')
        line([x-9,59,x,61,x+9,59],dark,2.1)
        line([x-9,58,x,60,x+9,58],gilt,.73)
        shape([160+4*s,49,160+18*s,39,160+15*s,45,160+21*s,43,
          160+16*s,49,160+19*s,49,160+13*s,53,160+6*s,54],base,ink,.89)
      }
      oval(160,60,8.2,8.21,ink)
      rect(152,60,16,10,ink);rect(154,58,12,12,brass)
      for(let j=-1;j<=1;j++)line([160+j*4,59,160+j*4,69],gilt,.85)
      shape([160,37,166,46,160,54,154,46],'#288db9',ink,.94)
      shape([160,38,160,51,155,46],sun)
      flag(177,12,.91)
      for(let j=-2;j<=2;j++){
        g.save();g.translate(160+20*j,85-Math.abs(j)*3);g.rotate(j*.11)
        oval(.6,8,12,4.6,'#39261da8')
        shape([-10,-10,0,-13,10,-10,9,2,5,7,0,11,-5,7,-9,2],grad(-9,0,9,0,bronze),ink,1.2)
        shape([-8,-8,0,-10,8,-8,7,1,0,8,-7,1],grad(-7,0,7,0,ivory),dark,1.26)
        shape([0,-8,5,-2,0,5,-5,-2],dark);flare(0,-2,2.8,sun)
        g.restore()
      }
    }
    function ring(){
      for(let s of [-1,1]){
        const x=160+s*116
        flag(x+11*s,24,.87,s>0);squad(x,69,1.26)
        if(s<0)order(58,48,84,9,123,25,1.02)
        else order(262,64,239,101,197,86,1.02)
        pawn(160-s*79,60+s*10,1.06)
      }
      order(61,67,76,96,112,82,.87)
      order(259,45,247,17,208,29,.87)
      halo(160,54,53,'#f8332373')
      oval(160,55,54,34,'#c923245d',dark,1.48)
      oval(160,55,50.5,31.5,'#f2774652',base,3.1)
      oval(160,55,45.5,28,'#e7452212',paper,1.22)
      // A complete ring of individually foreshortened chain links.
      for(let j=0;j<32;j++){
        const t=pi*j/16
        g.save();g.translate(160+51*Math.sin(t),55+32*Math.cos(t))
        g.rotate(Math.atan2(-32*Math.sin(t),51*Math.cos(t)))
        g.scale(.69+.31*Math.abs(Math.cos(t)),1)
        oval(0,0,5.58,2.89,dark,ink,1.32)
        oval(0,0,4.75,2.19,base,lit,.91)
        line([-2.35,0,2.35,0],dark,1.05)
        g.restore()
      }
      for(let j=0;j<8;j++){
        const a=pi*j/4,x=160+41*Math.sin(a),y=55+24*Math.cos(a)
        shape([x-3,y,x,y-4.8,x+3,y,x,y+4.8],gilt,dark,.82)
      }
      squad(160,64,1.32,true)
      oval(160,78,6.1,7.5,'#0000',ink,4.1)
      oval(160,78,6.1,7.5,'#0000',sun,2)
      shape([150,78,170,78,170,91,160,95,150,91],grad(149,0,170,0,bronze),ink,1.19)
      oval(160,84,2.74,2.65,dark);rect(158.5,85,3,4.65,dark)
    }
    function twins(){
      for(let s of [-1,1]){
        const x=160+s*115
        shape([x,43,164,18,160,62],grad(x,0,160,0,['#802dc365','#ce72ff3d','#bc52ff22']))
        line([x,43,157,19],dark,.79);line([x,43,160,61],'#7a259ba1',.88)
        order(x-s*14,65,160+s*88,56,160+s*76,49,.88)
        order(160+s*50,38,160+s*26,25,160+s*18,41,.91)
        flag(x+13*s,16,.84,s>0)
        plinth(x,76,21.3,7.36,dark)
        for(let q of [-1,1]){
          line([x+q*12,73,x+q*7,41],ink,5.5)
          line([x+q*12,73,x+q*7,41],gilt,2.8)
          line([x+q*10,71,x-q*9,49],dark,3.79)
          line([x+q*10,71,x-q*9,49],lit,1.36)
        }
        shape([x-16,42,x-13,23,x-5,31,x+5,31,x+13,23,x+16,42,x+11,51,x-11,51],
          grad(x-11,35,x+10,49,[lit,base,dark]),ink,1.36)
        line([x-16,47,x,51,x+16,47],ink,4.13)
        line([x-16,47,x,51,x+16,47],gilt,2.13)
        for(let q of [-1,1])line([x+q*10,29,x+q*12,35],sun,1.16)
        oval(x,41,11,8.57,gilt,ink,1.36)
        oval(x,41,9,6.85,grad(x-4,34,x+4,48,[dark,base,lit]),ink,.98)
        flare(x,41,5.66,sun)
        squad(160+s*58,51,.94)
      }
      oval(160,60,23,8.6,'#5c27673d',dark,1.15)
      squad(160,62,1.13,true)
      for(let s of [-1,1]){
        order(160+s*62,85,160+s*28,102,160+s*15,72,.94)
        pawn(160+s*69,88,1.02)
        pawn(160+s*81,83,.86)
      }
    }
    const scenes=[stores,returnGuard,ring,twins]
    scenes[i]()
    return {routes,flags}
  }
  return function drawDispatch(g,hero,clock=0){
    if(!plates[hero]){
      const page=g.canvas?.ownerDocument||(typeof document!=='undefined'&&document)
      const tile=typeof OffscreenCanvas==='function'?new OffscreenCanvas(640,220)
        :page?page.createElement('canvas'):new g.canvas.constructor(640,220)
      tile.width=640;tile.height=220
      const bg=tile.getContext('2d')
      bg.scale(2,2);bg.lineCap=bg.lineJoin='round'
      plates[hero]={tile,...engrave(bg,hero)}
    }
    const {tile,routes,flags}=plates[hero]
    const {shape,line,oval,flare,halo}=pen(g),[dark,base,lit]=paints[hero]
    g.save();g.lineCap=g.lineJoin='round'
    g.drawImage(tile,0,0,320,110)
    for(let p of routes){
      for(let j=0;j<4;j++){
        const k=(clock*.39+j*.25)%1,m=Math.floor(k*30)*2,f=k*30-m*.5
        const a=p[m]+(p[m+2]-p[m])*f,b=p[m+1]+(p[m+3]-p[m+1])*f
        oval(a,b,1.06,1.06,hero===1?'#447793':sun)
      }
    }
    for(let [x,y,k,flip] of flags){
      g.save();g.translate(x,y);g.scale(flip?-k:k,k)
      const v=Math.sin(clock*2.56+x)*1.22
      shape([0,0,7,-1,21,v,17,6+v,21,12+v,8,11,0,12],base,ink,1.36)
      shape([.7,11.4,7,8.41,17,7.61+v,19.61,11.34+v,8,10.42],dark)
      line([.7,.44,7,-.43,20,v+.43],lit,.86)
      flare(8.1,5.1,4.4,hero===1?ink:sun)
      g.restore()
    }
    if(hero===0){
      g.save();g.translate(47.5,43.5);g.rotate(.73+clock*.77)
      for(let j=0;j<4;j++){
        line([0,0,0,-17],ink,2.2)
        shape([0,-4,4,-6,6.2,-17,0,-18],sun,ink,.88)
        for(let y of [-7,-11,-15])line([.4,y,3-y*.13,y],brass,.61)
        g.rotate(pi*.5)
      }
      oval(0,0,3.93,3.93,gilt,ink,1.2);oval(-.5,-.5,1.71,1.71,sun)
      g.restore()
    }else if(hero===1){
      const p=.5+.5*Math.sin(clock*3.38)
      halo(160,14,10+p*7,'#f85f2aa1')
      oval(160,14,4.3,4.3,'#ed4819',ink,1.11)
      flare(160,14,2.1+p*1.47,sun)
      flare(160,45,3.11+p*1.65,sun)
    }else if(hero===2){
      for(let s of [-1,1]){
        const a=clock*.87,x=160+s*51*Math.cos(a),y=55+s*32*Math.sin(a)
        halo(x,y,10,'#ff371688');flare(x,y,4.27,sun)
      }
    }else{
      for(let s of [-1,1]){
        const r=3.46+Math.sin(clock*2.21+s*.52)*1.68,x=160+s*115
        halo(x,41,10+r,lit+'9f');flare(x,41,r,'#ffffff')
      }
    }
    g.restore()
  }
})()
