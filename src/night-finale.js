// Painted at twice the design resolution. Only the current still is kept.
// All motion is driven by the caller's clock in seconds, including the rain.
function drawNightFinale(g,ending,hero,clock) {
  const rainy=ending==='lose', roof=ending==='secret', t=Number.isFinite(clock)?clock:0
  const key=ending+'-'+hero, tau=2*Math.PI, {sin,cos}=Math
  const gold='#ffd87e', milk='#fff7d3', dark='#17142d', pale='#ffedbb'
  const accent=['#59e6f5','#fffbea','#ff9064','#efb4ff'][hero]||gold
  const backing=['#103c67','#353568','#7a162b','#472461'][hero]||dark
  let c=g, seed=617
  function rand(){return (seed=seed*16807%2147483647)/2147483647}
  function colors(gr,p){p.forEach((v,i)=>gr.addColorStop(i/(p.length-1),v));return gr}
  function grad(x,y,X,Y,...p){return colors(c.createLinearGradient(x,y,X,Y),p)}
  function tone(x,y,r,...p){return colors(c.createRadialGradient(x,y,0,x,y,r),p)}
  function box(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
  function finish(f,s,w){
    if(f){c.closePath();c.fillStyle=f;c.fill()}
    if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}
  }
  function path(nodes,f,s,w=1){
    c.beginPath();c.moveTo(...nodes[0])
    for(let i=1;i<nodes.length;i++){
      const p=nodes[i]
      if(p.length===2)c.lineTo(...p)
      else if(p.length===4)c.quadraticCurveTo(...p)
      else c.bezierCurveTo(...p)
    }
    finish(f,s,w)
  }
  function line(a,b,x,y,col,w=1){path([[a,b],[x,y]],null,col,w)}
  function oval(x,y,a,b,f,s,w=1,angle=0){
    c.beginPath();c.ellipse(x,y,a,b,angle,0,tau);finish(f,s,w)
  }
  function glow(x,y,r,col,squash=1){
    c.save();c.translate(x,y);c.scale(1,squash)
    box(-r,-r,r*2,r*2,tone(0,0,r,col,col.slice(0,7)+'00'));c.restore()
  }
  function at(x,y,s,a,paint){
    c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);paint();c.restore()
  }
  function glint(x,y,size,color){
    path([[x-size,y],[x-.15*size,y-.15*size],[x,y-1.65*size],[x+.15*size,y-.15*size],
      [x+size,y],[x+.15*size,y+.15*size],[x,y+1.65*size],[x-.15*size,y+.15*size]],color)
  }

  // Glazed roof ridges lift at the corners. A narrow strip of eave lights
  // separates the overlapping layers of the riverside market.
  function eaves(x,y,w,h,ink,rim){
    path([[x-w,y-3],[x-w*.33,y-2,x,y-h],[x+w*.33,y-2,x+w,y-3],
      [x+w*.89,y+1],[x,y+2],[x-w*.89,y+1]],ink)
    path([[x-w,y-4],[x-w*.36,y-3,x,y-h],[x+w*.36,y-3,x+w,y-4]],null,rim,.75)
    path([[x-w*.94,y],[x,y+3,x+w*.94,y]],null,'#0b102daa',1.5)
  }
  function windows(x,y,w,h,n,lit){
    const step=w/n
    for(let j=0;j<n;j++){
      const a=x+j*step
      if(rand()<(rainy?.64:.22))continue
      box(a,y,step*.67,h,lit)
      if(step>4)line(a+step*.32,y,a+step*.32,y+h,'#612c37',.7)
      if(rand()>.61)glow(a+step*.35,y+h*.48,step*2.1,rainy?'#ffd39228':'#ff7d2654')
    }
  }
  function tower(x,y,s,n){
    at(x,y,s,0,()=>{
      for(let j=0;j<n;j++){
        const w=28-j*3.1, oy=-j*12
        box(-w*.67,oy-13,w*1.34,14,'#211932')
        windows(-w*.57,oy-9,w*1.14,6,6,rainy?'#ce9066':'#ffcc70')
        box(-w*.7,oy-2,w*1.4,1,rainy?'#a57560':'#db7e47')
        eaves(0,oy-13,w,j===n-1?15:10,'#141834','#7781b7')
        for(const d of [-1,1]) {
          line(w*.89*d,oy-12,w*.89*d,oy-8,'#111428',.8)
          oval(w*.89*d,oy-7,1.3,1.8,rainy?'#ba693f':'#ff9149')
        }
      }
      const peak=-n*12-15
      line(0,peak+2,0,peak-7,'#101632',1.3)
      oval(0,peak-3,1.5,1.5,gold)
    })
  }
  function town(){
    box(0,0,440,154,rainy?grad(0,0,0,100,'#07152a','#1d3b54','#48677d','#263a58')
      :roof?grad(0,0,0,105,'#111637','#293569','#766797','#ffa572')
      :grad(0,0,0,96,'#111839','#3c3862','#ab5768','#efa24f'))
    if(!rainy){
      for(let i=0;i<130;i++)oval(rand()*440,rand()*66,rand()*.7+.12,.58,'#fffbeb8f')
      const mx=roof?201:235,my=roof?32:36,mr=roof?23:10
      glow(mx,my,mr*4,roof?'#a3d7ff9f':'#ffd88acc')
      glow(mx,my,mr*1.62,'#fff8d999')
      oval(mx,my,mr,mr,tone(mx-6,my-6,mr*1.6,'#fffefd','#fff7d7',roof?'#c5cefb':'#ffbd80'))
      for(let i=0;i<20;i++){
        const a=rand()*tau,rr=rand()*mr*.76
        oval(mx+rr*cos(a),my+rr*sin(a),rand()*mr*.18,rand()*mr*.13,'#bac7e032')
      }
    }
    for(let i=0;i<24;i++){
      const x=rand()*440,y=10+rand()*49,r=rand()*53+11
      path([[x-r,y],[x-r*.35,y-1,x-r*.24,y-5,x,y-2],[x+5,y-5,x+10,y-2,x+r,y],[x+10,y+1]],
        rainy?'#080e2440':roof?'#b6bcfa36':'#ffaf9640')
    }
    for(let k=0;k<2;k++){
      let ridge=[[-12,98]]
      for(let x=-12;x<=466;x+=10)ridge.push([x,54+k*11+sin(x/41+k*3)*6+rand()*8])
      ridge.push([466,100]);path(ridge,k?'#1c2346a6':'#38305377')
    }
    for(let layer=0;layer<2;layer++){
      let x=-20
      while(x<470){
        const w=11+rand()*17,y=60+layer*16+rand()*13,h=rand()*9+6
        x+=w*.78
        box(x-w*.79,y,w*1.58,100-y,layer?'#2c1a32':'#312744')
        windows(x-w*.64,y+3,w*1.28,4,7,layer?'#f98949':'#fdb971')
        eaves(x,y,w,h,layer?'#151532':'#252344',rainy?'#587c91':'#a590b2')
        x+=w*.79
      }
      if(layer===0){
        tower(roof?341:154,76,roof?.92:.85,4)
        tower(roof?96:339,78,.58,3)
        box(0,0,440,89,grad(0,36,0,86,'#40355c00',rainy?'#3c668657':roof?'#5156a85c':'#e679473c'))
      }
    }
    if(!rainy){
      for(let i=0;i<95;i++){
        const x=rand()*440,y=66+rand()*24
        glow(x,y,3+rand()*9,i%4?'#ff85214a':'#ffd76742')
        oval(x,y,.45+rand(),.9,i%4?'#ffb354':'#fff3b5')
      }
    }
  }
  function paperLamp(x,y,s,a,dim){
    at(x,y,s,a,()=>{
      const rim=grad(-19,0,19,0,'#4a2020','#e5973c','#ffe18a','#ae642e','#431728')
      for(let j=-3;j<=3;j++)line(j*.55,35,j*1.35,48+cos(j)*1.6,'#b4361d',1.2)
      oval(0,33,3.4,4.3,'#e0441e',gold,.8)
      box(-4,26,8,4,rim)
      glow(0,0,56,dim?'#fa7c2699':'#ff6b1be6')
      const shade=tone(2,3,30,dim?'#ffdd74':'#fff6b5','#ffad32','#fa4315','#8a1522')
      oval(0,0,23,27,shade,'#621726',1.4)
      for(let i=-18;i<=18;i+=4){
        const w=23*Math.sqrt(1-i*i/729)
        path([[-w,i],[0,i+5,w,i]],null,'#80101772',.8)
        path([[-w*.84,i+.65],[0,i+5.2,w*.84,i+.65]],null,'#ffed9e66',.5)
      }
      for(const k of [-1,1]){
        path([[k*7,-24],[k*21,-11,k*21,14,k*7,24]],null,'#ffbd547a',.8)
        box(-14,k*23.8-3,28,6,'#421524')
        box(-14,k*23.8-2,28,2,rim)
        oval(0,k*26,11,1.7,rim)
      }
      glow(2,2,18,'#ffe7869c')
    })
  }
  function festoon(a,b,sag,num){
    const xy=q=>[a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q+q*(1-q)*sag*4]
    path([a,[(a[0]+b[0])*.5,(a[1]+b[1])*.5+sag*2],b],null,'#1d1830',1.2)
    for(let j=1;j<num;j++){
      const [x,y]=xy(j/num),s=.17+.055*sin(j*1.9)
      line(x,y,x,y+4,'#21142a',.8);paperLamp(x,y+3+s*25,s,.09*sin(j),false)
    }
  }
  // Four charms share a brass setting. Their center silhouettes are a whale
  // fluke, a white dragon, a manuscript's wax rosette and a cat respectively.
  function charm(x,y,s,angle){
    at(x,y,s,angle,()=>{
      const edge=grad(-12,-15,12,15,'#bd6935','#ffefad','#ffb850','#8d4026','#ffe784')
      glow(0,0,30,accent+'4a')
      oval(0,0,18,18,edge,'#230f26',1)
      oval(0,0,15.5,15.5,tone(-3,-6,22,backing,'#151328'),milk,.8)
      for(let i=0;i<16;i++)oval(cos(i*tau/16)*16.7,sin(i*tau/16)*16.7,.55,.55,'#fff8c4')
      const a=grad(0,-12,0,12,milk,accent,accent)
      if(hero===0){
        path([[0,-1],[-4,-7,-9,-8,-13,-8],[-11,-1,-8,2,-3,3],[-2,7,-5,9,-7,10],
          [1,10,4,7,4,2],[10,1,12,-4,13,-9],[7,-8,3,-7,0,-1]],a)
        path([[-9,6],[-6,4,-4,5],[-2,7,3,6],[8,4,11,6]],null,milk,1)
      }else if(hero===1){
        path([[-8,8],[-2,14,12,10,9,1],[8,-5,2,-4,0,-6],[5,-6,8,-9,8,-12],
          [4,-9,1,-9,-2,-10],[-3,-13],[-5,-7],[-12,-2],[-10,1],[-5,-1],
          [5,-2,7,8,-1,8],[2,7,2,4,-1,4],[-3,8,-5,8,-8,8]],a)
        oval(-5,-5,1,.85,backing)
      }else if(hero===2){
        for(let j=0;j<12;j++){
          const r=8,q=tau*j/12
          oval(r*cos(q),r*sin(q),j%2?4:5,1.45,a,null,1,q+.18)
        }
        oval(0,0,3.8,3.8,milk)
      }else{
        path([[-10,3],[-10,-10],[-4,-6],[0,-8,4,-6],[10,-10],[10,3],[9,11,-9,11,-10,3]],a)
        for(const d of [-1,1])oval(d*4,1,1.25,2.5,backing)
        path([[-1.5,4],[0,5.8],[1.5,4]],null,backing,.9)
      }
      glint(-12,-12,2.8,milk)
    })
  }
  function windowFrame(){
    const wood=grad(0,0,0,95,'#140e23','#45212b','#2c1a24','#8e482e')
    for(const d of [0,1]){
      c.save();if(d){c.translate(440,0);c.scale(-1,1)}
      box(0,0,20,96,wood)
      for(let k=0;k<4;k++){
        const x=18+k*15
        box(x,0,5,89,wood);line(x+5,0,x+5,89,rainy?'#526278':'#b15b3a',.85)
      }
      for(let j=0;j<3;j++){
        const y=5+j*29
        box(18,y,49,4,'#251224')
        path([[18,y+13],[27,y+13],[27,y+21],[41,y+21],[41,y+13],[56,y+13],[56,y+21],[64,y+21]],
          null,'#2c1a28',3)
      }
      box(65,0,12,96,grad(64,0,79,0,'#231128','#743521','#3a1925','#ab5a31'))
      for(const y of [14,68]){
        box(64,y,14,5,'#351528')
        box(64,y+1,14,1.4,rainy?'#708491':'#ec9651')
        oval(70,y+3,1.3,1.3,gold)
      }
      path([[72,55],[75,8,133,7],[133,0],[72,0]],'#211127')
      path([[78,48],[90,16,122,10]],null,rainy?'#6c6772':'#d3723e',1.2)
      c.restore()
    }
    box(0,0,440,9,grad(0,0,0,10,'#0e0b1c','#44212b','#1d1024','#854129'))
    box(0,81,440,11,grad(0,81,0,92,'#a66547','#54292c','#281420','#241527'))
    if(rainy)box(0,0,440,95,'#10294477')
    else{
      glow(38,32,89,'#ff631e9c');line(38,0,38,10,dark,3)
      paperLamp(38,32,1.11,.045,false)
      glow(397,25,66,'#c84d1f57')
    }
  }
  function planks(){
    const amber=['#b76539','#d98648','#9c4728','#753027','#b86138','#5b2325']
    const wet=['#1e3244','#476182','#2e465d','#253044','#2b4564','#1e2640']
    box(0,89,440,65,grad(0,89,0,155,...(rainy?wet:amber)))
    for(let j=0;j<100;j++){
      const x=rand()*460-20,y=89+rand()*65,w=18+rand()*92
      path([[x,y],[x+w*.41,y+rand()*3,x+w,y+rand()]],null,
        j%3?'#2e11243a':rainy?'#aaefff42':'#ffc07859',rand()*1.4+.2)
    }
    for(const y of [93,107,126,149]){
      line(0,y,440,y-2,rainy?'#111d32':'#4f1b20',1.3)
      line(0,y+1,440,y-1,rainy?'#83a9cc6b':'#ffa765ab',.9)
    }
    if(rainy){
      glow(118,104,149,'#84bdfe50',.24);glow(345,128,128,'#ff923fcc',.25)
      for(let i=0;i<47;i++){
        const x=286+rand()*132,y=116+rand()*34
        line(x,y,x+rand()*23,y-.1,'#ffae5d6b',rand()+.35)
      }
    }else{
      glow(51,94,140,'#ffad3ba1',.4)
      glow(289,120,143,'#ffb23a6b',.3)
    }
  }
  function tiles(){
    const base=grad(0,84,0,154,'#14172f','#39415b','#11112a')
    box(0,90,440,64,base)
    for(let j=0;j<3;j++){
      const y=[88,103,129][j],h=[20,30,35][j],w=33+j*7
      for(let x=-w+(j%2)*12;x<455;x+=w){
        const dx=(x-220)*.055
        const tile=grad(x,y,x+w,y,'#11152f','#7885a4','#465572','#282641','#141734')
        path([[x,y],[x+w,y],[x+w+dx,y+h],[x+w*.52+dx,y+h+6,x+dx,y+h]],tile,'#0b1024',1)
        line(x+3,y,x+3+dx,y+h-1,'#a0b8ee7d',1.2)
        path([[x+dx,y+h-1],[x+w*.5+dx,y+h+4,x+w+dx,y+h-1]],null,'#909ed87d',1)
      }
    }
    path([[0,88],[440,86],[440,96],[0,98]],grad(0,86,0,98,'#858fcf','#292949','#141737'))
    for(let i=0;i<16;i++)line(i*33,88,i*33+1,96,'#0c122e',1.2)
    glow(199,117,118,'#ffae524b',.45)
  }
  function wonton(x,y,size,angle){
    at(x,y,size,angle,()=>{
      oval(1,2,12,5,'#8b2d168f')
      path([[-13,-2],[-10,0,-6,-2,-5,-6],[-1,-3,5,-5,11,-5],[9,-1,14,2,12,3],
        [8,8,-5,8,-8,5],[-11,2,-11,1,-13,-2]],grad(-2,-5,1,7,'#ffe696','#fff4b4','#e67e27'),'#974121',.65)
      oval(0,.25,7.5,5.3,tone(-1,-2,8,'#fffade','#ffdc7f','#dfa032'))
      path([[-12,-2],[-10,5,-1,4,0,6],[4,1,8,1,11,-4],[12,1,7,6,3,6],
        [-4,8,-10,5,-12,-2]],grad(0,0,0,7,'#ffeebe','#f5ad43'),'#ebad42',.5)
      path([[-5,.4],[-3,-4,2,-4,4,-2]],null,'#fffddd',1.3)
      path([[-10,1],[-7,4,-3,2,-1,4]],null,'#fffcd4',1.2)
    })
  }
  function bowl(x,y,size,flip){
    at(x,y,size,0,()=>{
      glow(4,31,63,'#130d1dda',.27)
      oval(2,32,37,7,'#2b14278c')
      const blue=flip?'#263855':'#1a4064',steel=flip?'#4e667d':'#418ba2'
      const clay=flip?grad(-49,0,51,0,'#253654','#738a9e','#adc9d3','#62748f','#a78871')
        :grad(-50,0,50,0,'#84514c','#f0b97a','#fff6d7','#b7bec1','#ecb274')
      if(flip){c.translate(0,29);c.scale(1,-1)}
      oval(0,30,20,6,'#442134')
      box(-19,28,38,6,clay)
      oval(0,33,19,5,clay,blue,1.1)
      if(flip)oval(0,33.2,14,3.1,'#333453',steel,.75)
      path([[-50,0],[-48,20,-26,34,0,34],[28,34,48,20,50,0]],clay,blue,1.3)
      path([[-49,4],[-42,25,27,36,48,7],[32,45,-36,44,-49,4]],'#4c26422b')
      for(const [y0,y1,w,col] of [[7,25,3.4,blue],[10,28,1.3,steel],[13,30,.65,blue],[24,34,1,blue]]){
        const span=y0===24?32:48-y0*.31
        path([[-span,y0],[-span*.6,y1,span*.65,y1,span,y0]],null,col,w)
      }
      for(let i=-4;i<=4;i++){
        const a=i*.244,s=sin(a),h=28.5-12.5*s*s
        at(s*43,h,1,-s*.54,()=>{
          path([[-3,0],[0,-2.5],[3,0],[0,2.2]],blue)
          oval(0,0,1.05,.8,flip?'#97aac1':pale)
        })
      }
      if(flip){
        path([[-50,0],[-46,-14,46,-14,50,0],[38,6,-38,6,-50,0]],clay)
        path([[-49,0],[-40,-14,40,-14,49,0]],null,'#162942',2.4)
        path([[-48,3],[-33,-10,33,-10,48,3]],null,'#264667',1.35)
        path([[-48,0],[-39,-10,-12,-11,-4,-11]],null,'#d5e3ea',.95)
        path([[32,-6],[40,-5,47,-2,49,0]],null,'#ffe3ac',1.1)
        oval(0,33,18,4,'#a0b7c8','#38475f',1)
        oval(0,33,13,2.5,'#273044','#dde8ea',1.1)
        for(let i=0;i<11;i++){
          const X=rand()*60-30,Y=7+rand()*15
          oval(X,Y,1.3,1,'#475778');oval(X-.22,Y+.3,.78,.42,'#ffffffbf')
        }
        return
      }
      oval(0,0,50.6,17.5,'#fff5d2','#442337',1.3)
      oval(0,0,47,15.8,grad(0,-16,0,15,'#864930','#c47c44','#ffdda2'),blue,1.3)
      oval(0,1.1,45,13.7,grad(0,-13,0,14,'#a73e16','#e37920','#ffb73e','#e36819'),'#ffc94b',.8)
      for(let i=0;i<45;i++){
        const a=rand()*tau,r=rand()**.3
        oval(43*r*cos(a),1+12*r*sin(a),rand()*2+.5,rand()*.84+.36,i%2?'#fff991bd':'#aa2d0dde')
      }
      wonton(-26,-3,.78,-.13);wonton(2,-5,.94,.13);wonton(26,-3,.86,.28)
      wonton(-15,4,1,.15);wonton(12,5,1,-.12)
      for(let i=0;i<21;i++){
        const a=rand()*tau,r=rand()**.6
        const X=38*r*cos(a),Y=1+10*r*sin(a)
        if(i%4===0)oval(X,Y,1.8,1.15,'#ff9d3e','#b82713',1.3,a)
        else if(i%2===0)oval(X,Y,2.1,1.1,'#b7df44','#367017',1.05,a*.42)
        else line(X,Y,X+cos(a)*3,Y+sin(a)*2,'#41801a',1.9)
      }
      path([[-49,0],[-46,15,-4,18,5,17]],null,milk,1.55)
      glint(-35,-11,2.3,'#fffce8')
    })
  }
  function scroll(){
    at(211,122,1,-.12,()=>{
      glow(1,18,79,'#110b1aea',.26)
      const parchment=grad(-63,0,58,0,'#845037','#d29b61','#fde6aa','#f3d99e','#bd8143','#743936')
      path([[-61,-25],[1,-28,61,-24],[62,20],[5,23,-57,22]],parchment,'#5c3127',1.3)
      for(const k of [-1,1]){
        line(-51,k*18,54,k*18,'#8f5140',.77)
        line(-51,k*16,54,k*16,'#a15b45',.42)
      }
      // A tiny ink-wash landscape and a blank margin, no pseudo lettering.
      path([[-54,7],[-41,-3],[-39,-1],[-26,-13],[-6,5],[5,3],[23,9]],'#31526580')
      path([[-54,8],[-31,-5],[-26,3],[-19,-2],[-4,11]],'#344659a6')
      path([[-50,11],[-10,7,23,14]],null,'#4b3c4b',1)
      for(let i=0;i<5;i++){
        const x=i*5-45,y=i%2*3
        path([[x,10],[x+1,y-4],[x+5,11]],'#2b3940ca')
      }
      oval(-3,-6,4.1,4.1,'#b23922bd')
      for(let i=0;i<4;i++)line(-3+i*5,10+i%3,13+i*4,10+i%3,'#7f594d',.5)
      for(const d of [-1,1]){
        const x=60*d
        box(x-4,-31,8,59,'#4b2326');box(x-3,-32,5,61,'#905132')
        box(x-5,-28,10,54,grad(x-5,0,x+5,0,'#633229','#ffdda0','#c37f46','#65302b'))
        oval(x,26,5.2,2,'#975736',pale,.5);oval(x,-28,5,1.6,gold)
        for(const j of [-1,1])box(x-5,j*24,10,2,'#9a2227')
      }
      path([[18,-26],[31,-14],[30,28],[34,25],[40,29],[39,-26]],'#963027')
      charm(34,0,.74,.2)
    })
  }
  function chopsticks(x,y,a,size,top){
    at(x,y,size,a,()=>{
      for(const d of [-1,1]){
        const j=d*3.4
        line(-1,j+3,100,j+5,'#160c1f9e',4.8)
        path([[0,j-.9],[100,j-2.4],[100,j+2.4],[0,j+.9]],
          grad(0,j-2.4,0,j+2.4,'#ffd281','#a45427','#3d111e'),'#291124',.6)
        box(68,j-1.8,30,3.5,top?'#962825':'#20585e')
        line(2,j-.64,98,j-1.69,'#ffde98',.6)
        for(const pos of [65,67,74,94,96])box(pos,j-2,.95,4,gold)
        if(top){
          oval(100,j,3.9,2.9,'#e6a04f','#291021',.8)
          oval(100,j,2.65,2.35,accent)
          oval(99,j-.8,1,.78,milk)
        }
      }
    })
  }
  function sauce(){
    glow(34,127,32,'#220e1ddc',.3)
    oval(32,120,24,10,'#381c29')
    oval(32,116,25,9,'#2d4147','#f5ca7e',1.3)
    oval(32,117,21.7,6.1,'#7d2217','#c37231',.9)
    for(let j=0;j<22;j++){
      const a=rand()*tau,r=rand()**.5
      oval(32+18*cos(a)*r,117+5*sin(a)*r,rand()*1.3+.7,.68,j%3?'#e95419':gold,null,1,a)
    }
    path([[35,119],[24,113],[2,93],[-3,95],[18,117]],'#a14027','#e59747',.7)
  }
  function tableau(){
    town()
    if(roof){
      tiles()
      path([[0,0],[0,66],[9,74],[10,46],[32,32],[50,34],[66,27],[46,29],[38,27],
        [65,15],[78,16],[96,9],[73,12],[50,17],[35,17],[18,23],[39,3],[44,0]],'#0e1230')
      for(let j=0;j<25;j++){
        const x=rand()*108,y=30*(1-x/113)+rand()*8
        for(let k=0;k<4;k++)oval(x+rand()*13,y+rand()*6,4,2,k%3?'#221b42':'#40366c',null,1,rand()*tau)
      }
      for(let j=0;j<17;j++)oval(rand()*96,rand()*21+6,1.8,1.1,'#fdabc1',null,1,rand()*tau)
      chopsticks(290,132,-.44,1.12,false);chopsticks(298,145,-.44,1.12,true)
      path([[393,85],[414,85,416,95,402,108]],null,gold,1.2)
      charm(402,111,.83,.17)
      bowl(146,104,.87,false);bowl(246,108,.94,false)
    }else{
      if(!rainy){
        festoon([63,9],[206,4],18,8)
        festoon([206,4],[381,7],10,9)
        glow(196,81,65,'#ff9d414d',.31)
      }
      windowFrame();planks()
      if(rainy){
        box(0,0,440,91,'#03132a36')
        glow(346,137,68,'#150818f7',.16)
        oval(346,136,36,4,'#1a0b1a91')
        paperLamp(348,111,1.09,1.31,true)
        scroll();bowl(78,96,1.03,true)
        glow(344,110,61,'#ff924032')
      }else{
        sauce()
        chopsticks(3,141,.055,.96,false)
        chopsticks(273,148,-.25,1.33,true)
        bowl(132,104,1.08,false);bowl(261,101,1.01,false)
      }
    }
    box(0,0,440,154,grad(0,135,0,158,'#120c2100','#100b254a'))
    box(0,0,440,154,grad(0,0,440,0,'#0a071a61','#160f2000','#160f2000','#160f2000','#0a071a68'))
  }
  function steam(x,y,r,off) {
    for(let i=0;i<3;i++){
      const f=(t*.29+i/3+off)%1
      c.save();c.globalAlpha*=.46*sin(f*Math.PI)
      const u=x+r*(i-1)*10+sin(t*1.8+off)*3
      const z=y-4-32*f
      const wave=sin(3.1*t+2*i)*4
      glow(u,z-4,12+f*5,'#fff4e95c',1.25)
      const strand=[[u+2,z+6],[u-6,z-4,u+13+wave,z-5,u+5,z-15],[u-3,z-23,u+wave,z-27,u+8,z-31]]
      path(strand,null,'#ffefe666',5.5)
      path(strand,null,grad(u,z+6,u,z-31,'#fff8ea00','#fff7ed','#ffede500'),1.75)
      c.restore()
    }
  }
  function rain(){
    c.save();c.beginPath();c.rect(77,9,286,72);c.clip()
    for(let j=0;j<90;j++){
      const f=(j*.371+t*(j%3*.47+1.4))%1
      const x=81+(j*123.52)%322-46*f,y=100*f-4
      line(x,y,x-4-j%3,y+11+j%5,j%4?'#b0dcff50':'#e8f6ff91',j%2?.55:.95)
    }
    c.restore()
    for(let i=0;i<7;i++){
      const f=(i*.67+t*.93)%1,X=[4,123,71,210,287,429,392][i],Y=[119,146,149,91,148,126,99][i]
      c.save();c.globalAlpha*=1-f
      oval(X,Y,1+f*12,.5+f*2.5,null,'#a2d8ed',.95)
      c.restore()
    }
    const fall=(t*.83)%1
    oval(61,9+fall*fall*66,.83,1.4+fall*3,'#b6e5fabb')
    glow(347,109,40+sin(7*t)*3,'#ffd04e42')
  }
  function cat(){
    const ink='#0e1027',edge='#bdb3ef',x=61,y=99
    at(x,y,1,0,()=>{
      const wave=4.5*sin(t*1.62)
      oval(-3,1,22,3.8,'#090923a1')
      const tail=[[-9,-4],[-18,2,-33,4,-36,-9],[-38,-19,-26+wave,-17,-29+wave,-26]]
      path(tail,null,ink,6.8)
      path([[-37,-7],[-42,-17,-29+wave,-18,-32+wave,-26]],null,'#b7aaec94',.98)
      path([[-14,-2],[-16,-8,-12,-18,-5,-24],[-5,-31],[11,-30],[12,-21],
        [15,-13,11,-8,14,-1],[6,3,-14,1,-14,-2]],ink,ink,1)
      path([[10,-27],[16,-18,11,-12,14,-2]],null,edge,1.25)
      at(4,-32,1,sin(.9*t)*.08,()=>{
        path([[-12,3],[-11,-5],[-12,-14],[-4,-9],[3,-9],[11,-14],[10,-5],
          [12,2],[10,10,-9,11,-12,3]],ink)
        path([[-11,-13],[-4,-9],[3,-9],[11,-14],[10,-5],[12,2],[12,4,9,6]],null,edge,1.05)
        path([[5,-8],[9,-11],[8,-6]],'#7d537f')
        for(let i=0;i<3;i++)line(10,2+i,17,1+2*i,'#ece3ff94',.62)
      })
      path([[-5,-24],[5,-21,10,-24]],null,'#cd422c',2.7)
      oval(10,-21,2.3,2.8,'#f4b446');oval(10.6,-22,1,1,milk)
    })
  }
  function hangingCharm(){
    at(393,1,1,.049*sin(t*1.7),()=>{
      line(-1,0,-1,45,'#ee5841',2.4);line(1,0,1,45,gold,.9)
      for(const d of [-1,1])oval(d*4,17,5,3,null,'#fc7544',1.9,d*.84)
      oval(0,21,3.5,3.7,gold)
      for(let j=-4;j<=4;j++)line(j*.45,66,j*1.35,91+sin(j)*1.6,j%2?'#d43a21':accent,1.55)
      oval(0,64,4.6,5,'#ae2a25',gold,.8)
      box(-4,69,8,2,gold)
      charm(0,42,1.09,-.1)
    })
  }
  function sparks(){
    for(let j=0;j<16;j++){
      const f=(j*.219+t*.087)%1,x=14+(j*137)%414+6*sin(3*f+j),y=87-74*f
      c.save();c.globalAlpha*=sin(f*Math.PI)*(.68+.25*cos(2*t+j))
      glow(x,y,4.1,'#ffe8ac7f')
      if(j%4===0)glint(x,y,2,milk)
      else oval(x,y,.94,.94,pale)
      c.restore()
    }
  }
  g.save()
  try {
    let art=drawNightFinale.still
    if(!art||art.key!==key){
      const page=g.canvas?.ownerDocument||(typeof document!=='undefined'&&document)
      const tile=typeof OffscreenCanvas==='function'?new OffscreenCanvas(880,308)
        :page?page.createElement('canvas'):new g.canvas.constructor(880,308)
      tile.width=880;tile.height=308
      c=tile.getContext('2d');c.scale(2,2);c.lineJoin=c.lineCap='round'
      tableau()
      art=drawNightFinale.still={key,tile}
      c=g
    }
    g.beginPath();g.rect(0,0,440,154);g.clip()
    g.lineCap=g.lineJoin='round';g.imageSmoothingEnabled=true
    g.drawImage(art.tile,0,0,440,154)
    if(rainy)rain()
    else{
      if(roof){
        cat();steam(146,90,.85,.11);steam(246,92,.97,.51)
      }else{
        hangingCharm();steam(132,88,1.2,0);steam(261,85,1,.37)
        glow(40,34,34+sin(t*4)*4,'#ffbd353d')
      }
      sparks()
    }
  } finally {g.restore()}
}
