// Freestanding brass-edged vignettes, with the visual centre near (80,46).
const drawModeArt=(()=>{
  const ink='#171526',deep='#0e2434',wood='#642a1c',bronze='#9a501f',gilt='#e8a337',gold='#ffcc5c'
  const ivory='#fff2ba',light='#fffae0',rust='#b92b1f',aqua='#79ecdb',teal='#156568'
  const brass=['#92451b','#ef982d','#ffef92','#ffcf55','#ab4b1f']
  const timber=['#673122','#f7ad55','#ac5b2a','#5e241b']
  const red=['#80142b','#f45930','#ff9036','#dd2e15','#8c1226']
  const blue=['#192059','#235ac4','#6dc8ff','#2b66ce','#172961']
  const stone=['#303646','#9eafb9','#e8d2a7','#888496','#3d4359']
  const cache=[]
  function brushes(g){
    function end(f,e,w){
      if(f){g.closePath();g.fillStyle=f;g.fill()}
      if(e){g.strokeStyle=e;g.lineWidth=w;g.stroke()}
    }
    function shape(a,f,e,w=1){
      g.beginPath();g.moveTo(a[0],a[1])
      for(let j=2;j<a.length;j+=2)g.lineTo(a[j],a[j+1])
      end(f,e,w)
    }
    function curve(a,f,e,w=1){
      g.beginPath();g.moveTo(...a[0])
      for(let j=1;j<a.length;j++){
        const v=a[j]
        if(v.length===2)g.lineTo(...v)
        else if(v.length===4)g.quadraticCurveTo(...v)
        else g.bezierCurveTo(...v)
      }
      end(f,e,w)
    }
    function stroke(a,c,w=1){shape(a,null,c,w)}
    function oval(x,y,w,h,f,e,d=1,t=0){
      g.beginPath();g.ellipse(x,y,w,h,t,0,2*Math.PI);end(f,e,d)
    }
    function grad(x,y,X,Y,colors){
      const v=g.createLinearGradient(x,y,X,Y)
      colors.forEach((c,i)=>v.addColorStop(i/(colors.length-1),c))
      return v
    }
    function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
    function glow(x,y,r,c){
      const v=g.createRadialGradient(x,y,0,x,y,r)
      v.addColorStop(0,c);v.addColorStop(1,c.slice(0,7)+'00')
      oval(x,y,r,r,v)
    }
    function flare(x,y,r,c){
      shape([x-r,y,x-.2*r,y-r*.2,x,y-r*1.2,x+.2*r,y-r*.2,x+r,y,
        x+.2*r,y+r*.2,x,y+r*1.2,x-r*.2,y+r*.2],c)
    }
    function gem(x,y,w,h,a,b){
      shape([x-w,y,x,y-h,x+w,y,x,y+h],b,ink,.97)
      shape([x-w+.49,y,x,y-h+.6,x,y+h-.67],a)
      shape([x-w+.46,y,x,y-h+.53,x,y-h*.19],light)
    }
    function pole(x,y,h,w){
      stroke([x,y,x,y+h],ink,w+2)
      stroke([x,y,x,y+h],grad(x-w*.5,y,x+w*.5,y,brass),w)
      gem(x,y-1,w*.84,w*1.36,ivory,gilt)
    }
    function pin(x,y,r){
      oval(x,y,r,r,gilt,ink,.82)
      oval(x-r*.31,y-r*.29,r*.42,r*.42,ivory)
    }
    function stamp(x,y,k,banner,angle){
      g.save();g.translate(x,y);g.scale(k,k);g.rotate(angle)
      if(banner){
        for(let s of [-1,1]){
          g.save();g.scale(s,1)
          shape([0,5,12,4,18,23,10,20,6,26,-1,12],grad(0,10,12,24,red),ink,1.57)
          stroke([11,5,16,21,10,18,6,23],gold,.92)
          g.restore()
        }
      }
      const ring=[],star=[]
      for(let j=0;j<36;j++){
        const a=Math.PI*j/18,r=j%2?14:15.6
        ring.push(Math.sin(a)*r,-Math.cos(a)*r)
      }
      for(let j=0;j<10;j++){
        const a=Math.PI*j/5,r=j%2?4.19:9.23
        star.push(Math.sin(a)*r,-Math.cos(a)*r)
      }
      shape(ring,grad(-9,-14,8,13,red),ink,1.57)
      oval(0,0,12.05,12.05,'#80182a',ivory,1.12)
      oval(0,0,10.59,10.59,grad(0,-9,0,10,['#8b1022','#dc361e','#fb6433']))
      if(banner){
        flare(0,.2,9.81,gold);flare(0,.2,6.54,ivory)
        for(let j of [-1,1])flare(5.71*j,5.03*j,2.42,ivory)
      }else shape(star,gold,ivory,.83)
      g.restore()
    }
    return {shape,curve,stroke,oval,grad,rect,glow,flare,gem,pole,pin,stamp}
  }

  function battle(g){
    const {shape,stroke,oval,grad,rect,glow,gem,pole,pin}=brushes(g)
    for(let s of [-1,1]){
      g.save();g.translate(80,0);g.scale(s,1)
      // Deep blue and vermilion field colours behind the city gate.
      const banner=[33,21,45,18,59,24,72,20,64,36,72,45,60,53,48,49,35,53]
      shape(banner,grad(34,29,70,39,s===1?red:blue),ink,2.11)
      stroke([34,22,45,19,59,25,70,21],ivory,1.24)
      stroke([37,49,49,46,60,50,68,45],gold,1.53)
      shape([51,23,61,25,55,32,60,49,49,45],'#240d344d')
      gem(48,34,6.34,9.15,light,gold)
      pole(34,17,52,3.7)
      g.restore()
    }
    function swords(s){
      g.save();g.translate(80,0);g.scale(s,1)
      // Swords use separate light and dark bevels to survive a small menu.
      g.save();g.translate(0,53.6);g.rotate(.925)
      shape([-5.3,27,-4.64,-40,0,-55,4.64,-40,5.3,27],grad(-5,0,5,0,stone),ink,2.02)
      shape([0,-52,-4,-39,-4,23,0,24],light)
      stroke([0,-47,0,23],gold,.91)
      rect(-3.7,28,7.41,20,ink)
      rect(-2.72,28,5.44,20,wood)
      for(let y=30;y<48;y+=4)stroke([-2.4,y+2,2.4,y],gilt,1.14)
      shape([-13,31,-15,25,-7,27,0,22,7,27,15,25,13,31,0,30],
        grad(-12,28,13,26,brass),ink,1.51)
      pin(0,47,4.32);gem(0,27,4.43,4.4,aqua,teal)
      g.restore();g.restore()
    }
    shape([51,65,56,39,67,36,67,29,74,29,74,35,86,35,86,29,93,29,93,36,104,39,109,65,80,70],
      grad(55,52,105,52,stone),ink,2)
    for(let y of [43,50,57,63])stroke([57,y,80,y+1,103,y],deep,.81)
    for(let x of [53,107]){
      shape([x-8,67,x-7,40,x+7,40,x+8,67,x,70],grad(x-8,0,x+8,0,stone),ink,1.58)
      shape([x-9,30,x-5,30,x-5,34,x-2,34,x-2,30,x+2,30,x+2,34,x+5,34,x+5,30,
        x+9,30,x+9,39,x+6,42,x-6,42,x-9,39],grad(x-8,0,x+8,0,brass),ink,1.46)
      rect(x-2.37,46,4.74,10,ink);rect(x-.89,47,1.78,7.43,gold)
      stroke([x-6,62,x+6,62],bronze,1.59)
    }
    shape([61,73,61,67,99,67,99,73],grad(0,67,0,73,brass),ink,1.62)
    for(let [r,c] of [[15,ink],[12.9,gilt],[10,wood],[8.4,'#ff5518']]){
      oval(80,55,r,r,c);rect(80-r,54,r*2,14,c)
    }
    shape([74,67,76,55,79,61,83,50,86,63,85,67],ivory)
    for(let j of [-1,0,1])stroke([80+j*4.41,47,80+j*4.41,68],wood,1.51)
    gem(80,40,5.26,6.71,ivory,gilt)
    glow(80,63,21,'#ff73256b')
    swords(-1);swords(1)
  }
  function letter(g){
    const {shape,curve,stroke,oval,grad,gem,stamp}=brushes(g)
    g.save();g.translate(72,44);g.rotate(-.147)
    // A hand rolled invitation with an embossed star and folded corners.
    const scroll=[-45,-23,-32,-29,36,-30,44,-23,44,20,39,26,-38,26,-46,20]
    shape(scroll,grad(0,-29,0,25,['#bf7640','#ffeca8','#fff8cf','#f4c875','#a46431']),ink,2.31)
    shape([-40,-21,0,10,42,-20,42,20,-40,20],grad(-32,-14,8,23,[gold,ivory,'#dea750']),bronze,1.13)
    shape([-42,-20,0,9.87,43,-22,0,15],'#aa5b2a')
    stroke([-39,18,-9,-1,0,3,9,-1,40,18],bronze,1.36)
    stroke([-36,-23,0,1.9,36,-23],gilt,1.14)
    for(let y of [-24,21]){
      stroke([-45,y,46,y],ink,10.3)
      stroke([-45,y,46,y],grad(0,y-4,0,y+4,['#a75324','#ffcd6a','#fff4bb','#b36829']),8.34)
      for(let s of [-1,1]){
        oval(44*s,y,4.21,4.5,gilt,wood,1.13)
        oval(44*s,y,2.18,2.38,wood)
        stroke([38*s,y-4,38*s,y+4],wood,2.2)
        stroke([35*s,y-4,35*s,y+4],gilt,1.63)
      }
    }
    for(let s of [-1,1])gem(26*s,-10,4.2,2.8,gilt,bronze)
    stamp(-1,7,1.27,true,-.12)
    g.restore()
    // One long kingfisher feather and a sharp gold nib.
    curve([[97,65],[99,42,104,23,118,14],[127,8,140,9,148,5],
      [143,19,141,26,135,30],[123,33],[137,32],[132,41,125,45,116,45],
      [109,44],[118,49],[105,52,98,64,97,65]],grad(105,18,136,53,['#89eec4','#28b4ab','#17627a','#162f47']),ink,2.27)
    for(let j=0;j<7;j++){
      const x=104+j*4.55,y=47-j*5
      stroke([x-1,y-9,x,y,x+8,y-2.41],j%2?'#71ebce':'#12616e',.82)
    }
    curve([[89,75],[99,55,117,25,145,8]],null,wood,3.8)
    curve([[89,75],[99,55,117,25,145,8]],null,gold,2)
    shape([87,80,90,65,96,60,101,64,95,75],grad(88,68,99,71,brass),ink,1.41)
    stroke([88,78,94,69],ink,1.04);oval(94,69,1.55,1.55,ink)
  }
  function gazette(g){
    const {shape,stroke,oval,grad,rect,stamp}=brushes(g)
    // Bronze rays extend above the folded broadsheet, with no background.
    for(let j=-8;j<=8;j++){
      const a=j*.175,r=j%2?34:41
      g.save();g.translate(80,43);g.rotate(a)
      shape([-3.8,-20,0,-r,3.8,-20],j%2?gold:'#ff8727',wood,.95)
      g.restore()
    }
    oval(80,43,26.12,26.12,grad(0,16,0,49,[ivory,gold,'#fc6518']),ink,1.68)
    oval(80,43,22,22,'#ffb631',light,1.35)
    for(let s of [-1,1]){
      g.save();g.translate(80,0);g.scale(s,1)
      shape([0,39,27,29,56,34,68,70,38,65,0,75],grad(0,55,65,45,[wood,gilt,ivory,gilt]),ink,2.21)
      shape([0,37,29,27,54,31,62,65,32,63,0,71],ivory,wood,1.12)
      shape([0,36,17,27,34,24,53,27,58,61,37,59,18,62,0,70],
        grad(0,28,58,31,['#a66a37','#ffefae','#fffae0','#f4d68e']),ink,1.63)
      stroke([4,38,19,30,34,27,50,29],wood,1.79)
      stroke([6,41,20,34,34,31,48,33],ink,1)
      if(s<0){
        shape([9,44,26,37,47,36,49,52,24,53,9,57],teal,ink,.94)
        oval(30,43,5.15,5.15,gold)
        shape([9,55,20,45,27,47,38,42,48,46,49,52,24,53,9,57],deep)
        stroke([14,51,21,45,28,47,38,42,47,46],aqua,.71)
      }else{
        shape([9,45,19,40,19,54,9,58],rust,wood,.65)
        for(let j=0;j<5;j++){
          const y=j*3.52
          stroke([23,39+y,32,36+y,49,38+y],j===0?ink:'#72523c',j===0?2.1:1.01)
        }
      }
      g.restore()
    }
    for(let j=-1;j<=1;j++)stamp(80+j*28,72-5*Math.abs(j),j?.88:1,false,j*.17-.14)
  }
  function moonStage(g){
    const {shape,curve,stroke,oval,rect,grad,gem,flare,pin}=brushes(g)
    // Moon silhouette rises behind the swept eaves.
    curve([[65,7],[36,0,14,32,35,53],[51,68,73,60,78,46],
      [39,58,25,17,65,7]],grad(34,6,67,58,[light,gold,'#ef7f28']),ink,1.31)
    flare(26,16,4.45,ivory);flare(89,10,4.1,gold);flare(102,19,2.78,ivory)
    shape([28,70,34,35,99,35,108,73],grad(0,39,0,73,[deep,teal,'#0d303b']),ink,1.88)
    oval(66,56,17.6,15.33,grad(0,46,0,71,['#ffee9b','#fb9b35','#bd2e1e']),ink,2)
    for(let x of [34,45,88,99]){
      rect(x-3.62,43,7.21,28,ink)
      rect(x-2.72,44,5.44,27,grad(x-3,44,x+3,44,red))
      for(let y of [48,65])rect(x-4.1,y,8.31,2.21,gold)
    }
    shape([24,69,106,69,113,74,111,80,20,80,18,75],grad(0,69,0,80,timber),ink,1.91)
    stroke([20,74,111,74],gold,1.45)
    for(let s of [0,1]){
      const x=22+s*66
      for(let i=0;i<4;i++){
        const a=x+i*6.4
        stroke([a,73,a,62],ink,4.13)
        stroke([a,73,a,62],rust,2.17)
        pin(a,62,1.85)
      }
      stroke([x,65,x+20,65],gold,1.58)
    }
    // The storyteller's folded fan serves as a second crest.
    shape([67,69,53,55,56,50,67,47,77,50,81,55],rust,ink,1.6)
    for(let j=-2;j<=2;j++)stroke([67,67,67+j*5.3,49+1.12*j*j],gold,.99)
    pin(67,66,2.78)
    rect(51,65,32,6.24,ink);rect(52,66,30,3.44,rust)
    const roof=[12,29,25,33,35,32,48,20,55,15,78,15,85,20,99,32,109,33,120,29,113,41,
      102,45,83,47,66,48,36,46,20,41]
    shape(roof,grad(0,16,0,46,['#419ca0','#112f42','#166175','#0a263d']),ink,2.33)
    for(let j=-6;j<=6;j++){
      const a=66+j*7.1
      stroke([66+j*2.9,20+Math.abs(j)*1.36,a,44-Math.abs(j)*.75],j%2?'#62aba2':ink,1.27)
    }
    stroke([14,30,20,38,38,43,66,45,96,43,112,39,119,31],gold,2.57)
    stroke([46,11,51,16,66,17,82,16,87,11],ink,5)
    stroke([46,11,51,16,66,17,82,16,87,11],gold,2.41)
    gem(66,15,5.53,8.44,ivory,gilt)
  }
  function hangingLamp(g,x,y,k,a){
    const {shape,stroke,oval,grad,glow,gem,curve}=brushes(g)
    g.save();g.translate(x,y);g.rotate(a);g.scale(k,k)
    stroke([0,-7,0,10],ink,3.11)
    stroke([0,-7,0,10],gilt,1.42)
    stroke([0,43,0,64],wood,4.74)
    stroke([0,43,0,62],gold,2.41)
    shape([0,57,6,68,0,67,-6,68],grad(-6,0,6,0,red),ink,1.09)
    gem(0,56,3.9,5.33,ivory,gilt)
    oval(0,27,20.31,22.11,grad(-19,0,20,0,red),ink,2.06)
    for(let j of [-2,-1,1,2]){
      curve([[5.71*j,10],[10*j,18,10*j,37,5.71*j,45]],null,wood,1.27)
      curve([[5.71*j+.93,10],[10*j+.93,18,10*j+.93,37,5.71*j+.93,45]],null,'#ffad3d',.78)
    }
    for(let y of [7.1,46.7]){
      stroke([-12,y,12,y],ink,6.69)
      stroke([-12,y,12,y],grad(-12,0,12,0,brass),4.46)
    }
    glow(0,27,15,'#ffd637ac')
    gem(0,27,8.64,11.74,light,gold)
    gem(0,27,4.73,6.18,rust,wood)
    g.restore()
  }
  function drill(g){
    const {shape,stroke,oval,grad,rect,pin,pole,gem}=brushes(g)
    // A straw-topped training post, bound in leather with a round target.
    g.save();g.translate(119,42);g.rotate(.11)
    stroke([-12,36,0,21,14,36],ink,8);stroke([-12,36,0,21,14,36],wood,4.86)
    rect(-5,-26,10,65,ink);rect(-4,-24,8,62,grad(-4,0,4,0,timber))
    for(let j=-3;j<=3;j++)stroke([j,-20,j*3.6,-25-Math.abs(j)],gold,1.44)
    oval(0,-17,10.41,9.2,grad(-10,0,10,0,timber),ink,1.68)
    for(let y of [-22,-20,-13])stroke([-8,y,7,y+.72],ivory,1.24)
    stroke([-24,-6,24,-6],ink,9.11)
    stroke([-24,-6,24,-6],grad(0,-10,0,-2,timber),6.42)
    for(let x of [-21,21])pin(x,-6,5.21)
    for(let [r,c] of [[18,ink],[16.2,gilt],[14.85,wood],[13.41,ivory],[10.04,rust],[6.11,ivory],[3.56,rust]])oval(0,2,r,r,c)
    g.restore()
    pole(48,12,67,4)
    shape([46,15,32,12,21,17,7,15,15,29,8,41,23,44,31,40,46,42],
      grad(10,14,46,30,brass),ink,2.2)
    stroke([44,17,32,15,21,20,12,19,18,28,13,39,21,41,33,37,44,40],ivory,1.37)
    shape([19,24,25,28,29,21,33,28,40,23,37,34,22,34],deep,wood,.88)
    gem(29,31,2.62,3.77,ivory,gold)
    // Scalloped enamel shield and graduated brass rim.
    g.save();g.translate(75,50);g.rotate(-.08)
    const outline=[0,-34,18,-26,33,-24,32,-6,27,10,18,22,0,36,-18,22,-27,10,-32,-6,-33,-24,-18,-26]
    for(let [k,c,e,w] of [[1,grad(-25,-22,26,24,brass),ink,2.3],
      [.91,wood,ivory,1.11],[.84,grad(-24,-25,20,26,[teal,aqua,teal,deep]),ink,1.63],
      [.73,grad(-16,-20,14,15,['#235682','#102b56','#101a3b']),gold,1.29]]){
      g.save();g.scale(k,k);shape(outline,c,e,w);g.restore()
    }
    for(let s of [-1,1]){
      g.save();g.scale(s,1)
      shape([0,-7,20,-13,16,-6,11,-4,18,-3,12,2,6,3,11,5,3,9,0,10],
        grad(0,-11,0,9,[light,gold,wood]),ink,1.1)
      for(let [x,y] of [[28,-20],[26,-3],[20,12],[9,24]])pin(x,y,1.71)
      g.restore()
    }
    gem(0,-1,8.57,17.31,ivory,gilt);gem(0,-1,4.25,9.59,aqua,teal)
    g.restore()
  }
  const scenes=[battle,letter,gazette,moonStage,drill]
  return function drawModeArt(g,index,clock=0){
    if(!scenes[index])return
    g.save();g.lineJoin=g.lineCap='round';g.imageSmoothingEnabled=true
    if(!cache[index]){
      const page=g.canvas?.ownerDocument||(typeof document!=='undefined'&&document)
      const tile=typeof OffscreenCanvas==='function'?new OffscreenCanvas(480,276)
        :page?page.createElement('canvas'):null
      if(tile){
        tile.width=480;tile.height=276
        const q=tile.getContext('2d');q.scale(3,3);q.lineJoin=q.lineCap='round'
        scenes[index](q);cache[index]=tile
      }
    }
    if(cache[index])g.drawImage(cache[index],0,0,160,92)
    else scenes[index](g)
    const {oval,glow,flare}=brushes(g)
    if(index===0){
      glow(80,59,13+Math.sin(clock*3.5)*2,'#ff992a8e')
      for(let j=0;j<14;j++){
        const t=(clock*.43+j*.211)%1,x=80+(j%2?-1:1)*(38+j*2.33)+Math.sin(clock+j)*2.62
        const y=79-t*29,r=Math.sin(Math.PI*t)*1.38
        oval(x,y,r*.78,r*1.56,j%3?gold:'#ff641f',null,0,.28)
      }
    }else if(index===3){
      hangingLamp(g,128,15,1.04,.068*Math.sin(clock*1.62))
      hangingLamp(g,22,46,.47,.092*Math.sin(clock*1.62+1.27))
    }
    const points=[
      [[80,53],[37,17],[119,27]],
      [[70,52],[113,35],[125,20]],
      [[81,14],[57,60],[113,57]],
      [[42,10],[67,16],[127,44]],
      [[74,48],[44,15],[100,25]]
    ][index]
    points.forEach(([x,y],j)=>{
      const r=1.68+Math.max(0,Math.sin(clock*1.81+j*2.18))**3*4.43
      glow(x,y,r*1.45,'#ffed8e76');flare(x,y,r,light)
    })
    g.restore()
  }
})()
