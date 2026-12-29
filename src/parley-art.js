// An evening at the truce bridge. All coordinates are logical pixels. The
// landscape and the two delegations are independent of the treaty phase.
const {drawParley,drawPeaceFlag}=(()=>{
  const palettes=[
    ['#9ef0ff','#286ecc','#132982','#5ed9ff','#244acc','#172266','#166dd3'],
    ['#ffffff','#e4edff','#576283','#fffefb','#e0e4fd','#877aa7','#9650cf'],
    ['#ffae63','#c62942','#681833','#ffb84a','#ed6528','#852539','#ac224a'],
    ['#d9acff','#8b48db','#3c2267','#bd85ff','#7644c5','#321d65','#8835cb']
  ]
  const ink='#1d1832',blue='#102740',gold='#e4a34b',gleam='#ffe99e',cream='#fff7de',pi=Math.PI
  const layers=new Map()
  function paint(g){
    function end(fill,edge,width){
      if(fill){g.closePath();g.fillStyle=fill;g.fill()}
      if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke()}
    }
    function poly(p,f,e,w=1){
      g.beginPath();g.moveTo(p[0],p[1])
      for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
      end(f,e,w)
    }
    function line(p,e,w=1){poly(p,null,e,w)}
    function path(p,f,e,w=1){
      g.beginPath();g.moveTo(...p[0])
      for(let i=1;i<p.length;i++){
        const a=p[i]
        if(a.length===2)g.lineTo(...a)
        else if(a.length===4)g.quadraticCurveTo(...a)
        else g.bezierCurveTo(...a)
      }
      end(f,e,w)
    }
    function oval(x,y,w,h,t,a=0){
      g.fillStyle=t;g.beginPath();g.ellipse(x,y,w,h,a,0,pi*2);g.fill()
    }
    function box(x,y,w,h,t){g.fillStyle=t;g.fillRect(x,y,w,h)}
    function grad(x,y,X,Y,...t){
      const m=g.createLinearGradient(x,y,X,Y)
      t.forEach((v,j)=>m.addColorStop(j/(t.length-1),v))
      return m
    }
    function glow(x,y,r,col){
      const a=g.createRadialGradient(x,y,0,x,y,r)
      a.addColorStop(0,col);a.addColorStop(1,col.slice(0,7)+'00')
      box(x-r,y-r,r*2,r*2,a)
    }
    function star(x,y,s,col,edge){
      poly([x-s,y,x-s*.25,y-s*.24,x,y-1.2*s,x+s*.24,y-s*.24,x+s,y,x+s*.24,y+s*.24,x,y+1.2*s,x-s*.25,y+s*.24],col,edge,.6)
    }
    return {poly,line,path,oval,box,grad,glow,star}
  }
  function drawPeaceFlag(ctx,x,y,tint,clock){
    const g=ctx,t=(clock||0)*6
    const {poly,line,path,oval}=paint(g),beat=Math.sin(t)
    g.save();g.translate(x,y)
    g.beginPath();g.rect(-16,-14,32,28);g.clip()
    g.translate(0,.55*Math.sin(t*.45))
    g.lineJoin=g.lineCap='round';g.setLineDash([])
    // Rear wing, forked tail and the delegate's silk ribbon.
    path([[-3,3],[1,-9-beat*2,8,-10-beat*2],[7,-6,6,-3,5,2]],'#cddfff',blue,1.1)
    poly([-3,1,-14,1,-10,4,-15,7,-9,7,-10,10,-3,7],cream,blue,1.1)
    path([[-1,5],[-3,10,-8,8,-13,11],[-8,11,-5,13,-3,11],[0,10,2,7]],tint||'#9edaed',blue,.95)
    path([[-9,5],[-5,3,-1,1,1,-1],[4,-7,9,-4,9,0],[6,2,7,7,1,8],[-4,9,-7,6,-9,5]],'#fffcf2',blue,1.2)
    path([[-7,5],[-2,7,3,7,6,3],[3,10,-4,8,-7,5]],'#9fbee1')
    g.save();g.translate(0,1);g.rotate(-.31*(1-beat));g.translate(0,-1)
    path([[-1,4],[-6,4,-11,1,-11,-2],[-8,0],[-13,-4,-13,-7-beat],[-9,-6-beat],
      [-10,-10-beat,-8,-11-beat],[-4,-8,2,-5,2,1]],'#fcfffe',blue,1.15)
    path([[-8,-6-beat],[-5,-2,-3,-2,-2,1],[-7,-2,-7,-3,-8,-6-beat]],'#b8d8ee')
    g.restore()
    oval(6.15,-1.35,1.05,1.1,blue)
    poly([8.4,-1.4,12,.2,8,1.4],gold,blue,.72)
    line([9.6,0,11.5,4.9,14.7,8.8],'#54402e',1.3)
    for(let [X,Y,a] of [[13,2,-.4],[10,5,.48],[13.6,5,-.4],[12,7.6,.26]]){
      oval(X,Y,2.47,1.27,blue,a);oval(X,Y-.13,1.94,.8,'#a6d856',a)
    }
    g.restore()
  }
  function skyline(g,id){
    const {poly,line,path,oval,box,grad,glow,star}=paint(g)
    const [light,color,shade]=palettes[id]
    g.save();g.translate(175,56)
    glow(0,-8,37,color+'61')
    for(let j=-2;j<=2;j++){
      const x=j*14,y=Math.abs(j)*6
      box(x-8,y-6,16,25,grad(x-8,0,x+8,0,'#28334f',shade,'#593849'))
      box(x-8,y-6,2,25,'#ffc67770')
      for(let w of [-4,0,4])for(let h of [-2,4,10])box(x+w-1,y+h,2,3,h===4?light:gold)
      if(id===0){
        oval(x,y-6,8,9,'#1b4473')
        line([x-8,y-6,x+8,y-6],gold,1.2)
        path([[x-6,y-8],[x-3,y-17,x+4,y-14]],null,light,.7)
      }else if(id===1){
        for(let q=0;q<3-Math.sign(Math.abs(j));q++){
          const h=y-q*6-4
          box(x-6,h-6,12,5,shade)
          path([[x-11,h-2],[x-6,h,x-3,h-8,x,h-8],[x+5,h-6,x+7,h,x+11,h-2],[x+4,h+2,x-7,h+1,x-11,h-2]],'#d9dbcb',ink,.6)
          line([x-9,h,x+9,h],gold,.85)
        }
      }else{
        poly([x-10,y-5,x,y-19-(id===3&&Math.abs(j)===1?12:0),x+10,y-5],shade,ink,.8)
        line([x,y-18,x+8,y-6],light,1)
      }
    }
    if(id===0){
      oval(0,-6,13,15,'#173f77');oval(-2,-8,9,12,'#276ea5')
      box(-13,-7,26,2,gold)
      for(let s of [-1,1])path([[0,-21],[s*6,-16,s*6,-7]],null,gleam,.8)
      for(let x=-8;x<=8;x+=4)box(x,-4,1.6,4.5,light)
      path([[-12,-30],[-5,-30,-2,-27,0,-24],[2,-28,5,-30,12,-30],[6,-24,4,-22,0,-20],[-7,-24,-8,-24,-12,-30]],gleam)
    }else if(id===1){
      line([0,-20,0,-31],gold,1.7);star(0,-30,3.7,gleam)
    }else if(id===2){
      oval(0,-5,9,9,ink);oval(0,-5,8,8,gold);oval(0,-5,6.7,6.7,cream)
      line([0,-10,0,-5,4,-3],shade,1.35)
    }else{
      oval(0,-17,8,8,'#8a59ba')
      for(let a of [-.58,.58]){
        g.beginPath();g.ellipse(0,-17,12,4.8,a,0,pi*2);g.lineWidth=1.1;g.strokeStyle=gleam;g.stroke()
        star(a*24,-25,3,cream)
      }
    }
    g.restore()
  }
  function landscape(g){
    const {poly,line,path,oval,box,grad,glow}=paint(g)
    let n=2432
    const rnd=()=>((n=n*16807%2147483647)/2147483647)
    box(0,0,560,126,grad(0,0,0,79,'#3c497c','#95698a','#ed845b','#ffd984'))
    glow(280,38,165,'#ffd26ecd');glow(280,38,74,'#ffe994dc')
    oval(280,38,23,23,'#fff9d4')
    for(let i=0;i<52;i++){
      const x=rnd()*560,y=rnd()*57,len=rnd()*46+12
      path([[x,y],[x+len*.22,y-3,x+len*.33,y-4,x+len*.47,y-2],
        [x+len*.67,y-4,x+len*.81,y-1,x+len,y]],i%3?'#ffcd9269':'#f0847866')
      line([x+len*.11,y+.7,x+len*.91,y+.6],'#ffedb165',.9)
    }
    for(let i=0;i<3;i++){
      const a=[0,80]
      for(let x=0;x<=567;x+=9){
        const edge=Math.abs(x-280)/280
        a.push(x,53-edge*16+i*8+6*Math.sin(x/17+i)+rnd()*6)
      }
      poly(a.concat([560,83]),['#ae6773','#795478','#453f60'][i])
    }
    for(let i=0;i<7;i++){
      const x=205+8*i,y=14+Math.cos(i*.8)*4
      path([[x-3,y],[x-1,y,x,y+2],[x+1,y,x+3,y-.5]],null,'#633b4c',.82)
    }
    box(0,74,560,52,grad(0,74,0,126,'#eea479','#62567c','#214b70','#122d50'))
    for(let j=0;j<5;j++){
      const y=74+j*11
      box(0,y,560,11,grad(170,0,391,0,'#1b537300','#ff876784','#ffd074b0','#ec707159','#2f447200'))
    }
    for(let i=0;i<510;i++){
      const x=rnd()*560,y=75+51*rnd()
      const t=Math.abs(x-280)<(y-60)*.48?'#ffed9fc7':i%2?'#f5997790':'#162f5b85'
      line([x,y,x+1+rnd()*13,y-.45],t,.25+rnd())
    }
  }
  function bridge(g){
    const {poly,line,path,oval,box,grad,glow}=paint(g)
    g.save();g.translate(280,0)
    const deck=x=>71+.00149*x*x
    const arch=t=>[68*Math.sin(t),124-38*Math.cos(t)]
    const shape=[]
    for(let x=-134;x<=134;x+=2)shape.push(x,deck(x))
    shape.push(134,126)
    for(let j=30;j>=-30;j--)shape.push(...arch(j*pi/60))
    shape.push(-134,126)
    poly(shape,grad(0,72,0,126,'#a27b6e','#634b5a','#242540'),ink,1)
    g.save();g.clip()
    for(let j=0;j<6;j++){
      const y=78+j*8
      line([-140,y,140,y],'#1a18315e',1.1);line([-140,y+.9,140,y+.9],'#f6bd8449',.8)
      for(let x=-140+(j%2)*8;x<140;x+=17)line([x,y,x,y+8],'#1c1f3b6a',1)
    }
    g.restore()
    const edge=t=>[77*Math.sin(t),124-46*Math.cos(t)]
    for(let j=-10;j<=10;j++){
      const a=(j-.5)*pi/21,b=(j+.5)*pi/21
      poly([...arch(a),...edge(a),...edge(b),...arch(b)],j%2?'#977761':'#ba906c','#482e3a',.75)
    }
    poly([-6,77,6,77,4,89,-4,89],gold,ink,1)
    line([-132,99,-92,84,-45,75,0,72,45,75,92,84,132,99],gleam,2)
    for(let x=-126;x<=126;x+=14){
      const y=deck(x)
      box(x-1.6,y-9,3.2,9,'#4d333b');box(x-1.5,y-9,1,8,gold)
      if(Math.abs(x)===84||Math.abs(x)===126){
        box(x-3.3,y-14,6.6,15,ink);box(x-2.5,y-12,5,11,'#9a5c43')
        glow(x,y-16,14,'#ff9831fa')
        oval(x,y-16,4.3,5.7,'#ff822b');oval(x,y-16,2.9,4.6,gleam)
        box(x-3,y-22,6,2,ink)
      }
    }
    path([[-132,deck(132)-7],[0,deck(132)-58,132,deck(132)-7]],null,'#62383a',2.6)
    path([[-132,deck(132)-8],[0,deck(132)-59,132,deck(132)-8]],null,gold,.95)
    g.restore()
  }
  function envoy(g,i){
    const {poly,line,path,oval,box,grad,star}=paint(g)
    const [light,color,shade,highlight,hair,low,eye]=palettes[i]
    const locks=grad(-25,-17,12,21,low,hair,highlight,hair,low)
    const costume=grad(-24,16,21,43,shade,color,shade)
    const skin=grad(0,-12,0,19,'#ebae95','#ffeed2','#ffd8b9')
    const lace=i===0?'#fffdf4':i===1?gold:i===2?'#ffda8d':'#78efff'
    g.save();g.translate(72,51)
    oval(1,58,33,6.6,'#120f2999')
    // Each delegation is recognizable in silhouette, even without colour.
    if(i===0){
      path([[-8,36],[-24,44,-36,34,-43,21],[-47,40,-38,53,-11,50]],locks,ink,1.5)
      path([[-42,29],[-36,39,-27,48,-12,45],[-30,56,-42,46,-42,29]],'#e9f7ff')
      path([[-44,27],[-48,17,-61,22,-59,6],[-50,7,-44,9,-42,15],[-39,6,-31,8,-28,4],[-24,18,-37,22,-44,27]],locks,ink,1.6)
      path([[-57,10],[-51,17,-44,16,-43,23],[-47,18,-53,21,-57,10]],cream)
    }
    if(i===1){
      path([[-9,40],[-24,49,-44,47,-48,30],[-48,50,-34,58,-12,49]],locks,ink,1.4)
      for(let s of [-1,1]){
        g.save();g.scale(s,1)
        path([[11,28],[24,17,19,7,33,1],[31,12,44,6,47,33],[38,25,33,27,32,37],[26,28,17,35,11,32]],'#dbd7f4',ink,1.5)
        path([[13,30],[28,16,30,14,32,5],[34,14,38,17,45,28]],null,'#8880b6',1.6)
        path([[33,7],[30,15,29,23,32,34]],null,'#a6a2d4',1.8)
        line([15,30,32,4],cream,1.3)
        g.restore()
      }
    }
    if(i===2){
      path([[-16,-17],[-33,-37,-48,-18,-36,-7],[-47,3,-35,13,-20,0]],costume,ink,1.6)
      path([[-18,-9],[-28,-12,-28,-17,-36,-18]],null,light,1.3)
      for(let s of [-1,1])for(let j=0;j<4;j++){
        const x=s*(23+j*2),y=j*7
        path([[x-8,y],[x+2,y-10,x+12,y-5,x+8,y+5],[x+5,y+11,x-7,y+12,x-10,y+6]],locks,ink,1)
        path([[x-8,y+3],[x-2,y-2,x+5,y-2,x+6,y+1]],null,'#ffc571',1.35)
      }
    }
    if(i===3){
      path([[-17,41],[-41,53,-57,36,-40,27],[-29,23,-26,35,-34,33],[-36,26,-48,40,-13,33]],
        grad(-42,26,-28,47,'#dbacff','#af70ef','#503586'),ink,1.5)
      path([[-11,-14],[-29,-27,-46,-8,-36,-2],[-49,0,-39,17,-55,11],[-52,23,-35,18,-29,7],[-22,3,-13,8,-11,-14]],
        grad(-35,-14,-39,22,low,hair,'#548de9','#ef85db'),ink,1.4)
      path([[-24,-14],[-37,-15,-38,7,-47,8]],null,'#cf85fc',1.2)
    }
    // Boots, cloak and the ceremonial dress.
    for(let s of [-1,1]){
      g.save();g.scale(s,1)
      path([[5,41],[6,54],[6,58,12,60,16,56],[17,54,13,53,12,50],[12,42]],shade,ink,1.3)
      line([6,53,13,51],lace,1.7);oval(12,54,1.3,1.1,gleam)
      g.restore()
    }
    path([[-14,29],[-20,36,-21,44,-27,47],[-15,54,14,54,24,45],[17,36,16,32,11,27]],costume,ink,1.4)
    path([[-24,47],[-15,52,14,54,22,45]],null,lace,2.1)
    for(let x of [-16,-9,9,16])line([x*.54,31,x,47],'#fff9ca5a',1.2)
    path([[-15,14],[-17,24,-7,28,-14,33],[-4,37,10,35,15,31],[10,25,18,17,11,12]],costume,ink,1.25)
    poly([-13,29,12,28,14,33,-12,34],shade,gold,.9)
    if(i===0){
      path([[-10,16],[-4,27,9,27,11,17],[7,30,11,38,15,44],[4,49,-6,48,-15,44],[-10,38,-7,27,-10,16]],'#fffef2','#7e80ae',.9)
      for(let j=-3;j<=3;j++)oval(j*4.5,46-.29*j*j,2.8,2.1,cream)
      poly([-7,18,6,17,9,31,2,27,-4,32],shade)
      poly([-7,16,2,19,9,16,6,23,2,20,-7,22],'#30c4d9',ink,.7)
      path([[-10,36],[0,43,11,36]],null,'#a6beee',.9)
      path([[-4,37],[-3,31,3,31,4,37],[-1,35,-4,37]],null,'#c9a872',.8)
    }else if(i===1){
      poly([-12,17,11,17,10,28,2,34,-10,28],'#f0f2ff',gold,1.7)
      poly([0,20,8,27,2,32,-6,27],low,gold,1)
      for(let s of [-1,1]){
        g.save();g.scale(s,1)
        poly([1,34,12,30,20,44,11,48],locks,gold,1.5)
        line([5,35,11,44,16,42],low,.9)
        g.restore()
      }
      star(2,27,3,cream,low)
    }else if(i===2){
      path([[-9,36],[-5,43,4,50,13,49],[5,50,-10,51,-18,46]],'#fa9650',gold,1.1)
      for(let j=-3;j<=3;j++)oval(j*3.3,21-.52*j*j,2.8,3,cream)
      for(let j=0;j<3;j++)line([-4,24+j*3,6,24+j*3],gleam,1)
    }else{
      path([[-15,17],[-31,18,-34,28,-49,19],[-41,34,-36,26,-29,30],[-18,24,-13,21,-10,24]],'#45d9ef',ink,1.1)
      for(let x of [-18,-9,1,10,18])star(x,44-Math.abs(x)*.15,2.2,gleam)
    }
    for(let s of [-1,1]){
      g.save();g.scale(s,1)
      path([[13,17],[18,17,23,24,22,31],[18,35,13,32,10,23]],costume,ink,1.3)
      path([[13,29],[17,31,21,28,22,26]],null,lace,2.1)
      oval(17,34,4.2,4.4,ink);oval(17.2,33.9,3.25,3.37,i===1?cream:skin)
      if(i===1)poly([10,18,17,16,22,21,21,26,15,25],locks,gold,1.2)
      if(i===0||i===2)for(let j=-1;j<=1;j++)oval(18+j*2,30-j*.68,1.65,1.66,cream)
      g.restore()
    }
    // Eyes are drawn in the same three-quarter view as the incoming platform.
    oval(-1,-1,25.6,22.8,ink);oval(-1,-1,24.3,21.8,locks)
    path([[-19,-6],[-16,-23,17,-20,21,-6],[25,8,17,17,5,18],[-9,19,-23,10,-19,-6]],skin,'#602d42',1.1)
    for(let s of [-1,1]){
      g.save();g.translate(s<0?-5.8:14.1,4);g.scale(s<0?1:.82,1)
      oval(2*s,5.6,4.7,1.8,'#f7948380')
      if(i===3&&s<0){
        path([[-6,1.4],[-1,-3,3,-1,5,2]],null,ink,2.4)
      }else{
        oval(0,0,5.25,6.3,'#fffbee')
        oval(.74,0,4.43,5.75,grad(0,-5,0,6,ink,eye,highlight))
        oval(.85,-1.3,2.4,4.1,ink)
        path([[-6,-3.9],[-1.8,-7.9,3.7,-6.7,5.7,-2.9]],null,ink,2)
        line([s*4,-4.2,s*6.7,-5.4],ink,1.6)
        oval(2.3,-3.3,1.65,1.8,'#fff');oval(-1.4,2.3,.88,.91,'#fffbd8')
      }
      g.restore()
    }
    if(i===0||i===3){
      path([[1.3,10],[5,11,8,9],[7.6,15,3,16,1.3,10]],'#ad3b54','#68223a',.7)
      oval(5.1,12.95,1.8,.95,'#fa8892')
    }else path([[2.2,11.4],[4.8,13.3,7.2,11]],null,'#9c4957',1.1)
    // The fringe leaves both eyes readable at half size.
    path([[-18,12],[-33,-13,-17,-26,0,-24],[14,-25,23,-18,24,-3],
      [17,-4,12,-9,11,-14],[11,-6,8,-3,4,0],[4,-4,3,-7,1,-11],
      [-1,-6,-7,-3,-13,-3],[-9,-8,-10,-9,-10,-11],[-17,-7,-11,2,-18,12]],locks,ink,1.1)
    path([[-18,-10],[-12,-20,1,-23,12,-18]],null,highlight,1.8)
    path([[5,-18],[9,-13,8,-6,5,-4]],null,'#fffacf86',1)
    line([-12,-11,-8,-14],highlight,1.2)
    if(i===0){
      for(let j=-4;j<=4;j++){
        const a=j*.25
        oval(24*Math.sin(a),-2-23*Math.cos(a),4.3,4.6,'#8886ac')
        oval(24*Math.sin(a),-2-23*Math.cos(a)-1,3.75,3.96,cream)
      }
      for(let s of [-1,1]){
        g.save();g.scale(s,1)
        path([[20,-6],[26,-11,30,-3,37,-6],[34,6,26,6,21,2]],shade,ink,1.1)
        path([[23,1],[30,4,33,0,36,-4]],null,'#e5f4ff',1.65)
        for(let j=0;j<3;j++){
          oval(22+j%2*2,8+j*5,4.3,4.3,low)
          oval(21+j%2*2,7+j*5,3.5,3.6,grad(16,4,28,15,highlight,hair,low))
        }
        poly([18,20,28,25,27,19,18,25],cream,ink,.7);g.restore()
      }
      star(2,20,4.1,gleam)
    }else if(i===1){
      for(let s of [-1,1]){
        g.save();g.scale(s,1)
        path([[17,-4],[20,9,17,13,23,18],[23,15,27,14,27,13],[23,14,24,7,23,5]],locks,low,.8)
        path([[10,-18],[12,-26,24,-21,21,-34],[35,-21,26,-15,18,-11]],locks,ink,1.5)
        path([[14,-21],[21,-19,21,-16,20,-12]],null,gold,2.1)
        path([[12,-19],[18,-17,18,-13,18,-12]],null,'#ae6925',.9)
        path([[20,-23],[26,-22,26,-18,25,-15]],null,'#827aa8',1.1)
        poly([20,1,31,-3,22,6],skin,ink,1)
        g.restore()
      }
      star(-19,-12,5.2,gleam,gold)
    }else if(i===2){
      g.save();g.translate(-5,-24);g.rotate(-.15)
      poly([-10,4,-13,-7,-5,-3,0,-11,5,-3,12,-7,10,4],
        grad(-11,1,11,1,'#cc771f',gleam,'#f4b32f'),ink,1.4)
      line([-10,2,10,2],gold,2);star(0,-2,3.5,color)
      g.restore()
      star(0,21,3.3,gold);oval(0,21,2,2,color)
      for(let j=0;j<3;j++){
        const x=-26-1.1*j,y=6+7*j
        path([[x-5,y+2],[x-4,y-5,x+7,y-4,x+5,y+1],[x+4,y+6,x-3,y+4,x-2,y+1]],null,low,1.05)
        line([x-3,y,x+2,y-1],highlight,1)
      }
      g.save();g.translate(21,27);g.rotate(-.27)
      poly([-12,-9,0,-6,11,-9,11,7,0,10,-12,6],cream,ink,1.3)
      poly([-12,-7,0,-4,11,-7,11,8,0,11,-12,7],shade,gold,1.1)
      line([0,-4,0,10],gold,.85);star(5.5,2.2,3.6,gleam)
      g.restore()
    }else{
      path([[-6,-21],[-2,-31,11,-31,8,-24],[6,-30,-2,-26,-1,-22]],hair,low,.8)
      for(let s of [-1,1]){
        g.save();g.scale(s,1)
        path([[7,-20],[16,-33,25,-34],[28,-19,21,-10]],locks,ink,1.45)
        poly([12,-21,23,-30,22,-16,19,-18,18,-14],light)
        poly([16,-21,22,-27,21,-19],'#fcafd2')
        g.restore()
      }
      for(let j=0;j<2;j++)star(-19+j*3,-11+j*6,3.5,gleam,low)
      path([[-14,14],[1,19,8,20,12,16],[14,24,2,27,-14,17]],'#39daff',ink,.9)
      star(1,24,3.5,gleam)
    }
    g.restore()
  }
  function herald(g,id,x,y,k,beat,courier){
    const {poly,line,path,oval,box,grad}=paint(g)
    const [light,color,shade]=palettes[id]
    g.save();g.translate(x,y);g.scale(k,k)
    oval(0,0,10,2.8,'#16132991')
    const step=courier?Math.sin(beat)*2.1:0
    for(let s of [-1,1]){
      const dx=(4+step)*s
      line([s*3,-8,dx,-1,dx+2,-1],ink,2.8)
    }
    g.translate(0,-Math.abs(step)*.38)
    path([[-5,-17],[-7,-13,-9,-10,-12,-8],[-6,-11,-6,-5,-9,-4],[3,-3,6,-12,-1,-17]],shade,ink,.85)
    poly([-5,-17,5,-17,8,-5,2,-3,-7,-5],grad(-6,-11,6,-11,shade,color,shade),ink,1.1)
    line([-6,-7,7,-7],gold,.85)
    oval(0,-21,7.8,7.6,ink);oval(1,-20,6.5,6.05,courier?'#ffe8b9':'#172036')
    if(courier){
      oval(4.4,-20,1,1.4,ink);oval(0,-18,1.1,.56,'#ee8b65')
      line([-6,-17,4,-9],'#703324',2)
      box(-9,-13,9,8,ink);box(-8,-12,7,6,'#a65931')
      line([-8,-11,-4,-9,-1,-11],gleam,.8)
      path([[4,-15],[8,-10,10,-14,12,-15]],null,ink,3.5)
      oval(12,-15,2,2,'#ffdda9')
      path([[-8,-22],[-8,-30,-2,-31,4,-28],[7,-27,7,-25,11,-23]],color,ink,1)
      line([-8,-23,10,-23],gold,1)
      line([-5,-28,-3,-27],light,1.5)
    }else{
      poly([-8,-23,-5,-29,0,-30,6,-28,8,-23],light,ink,1.2)
      poly([-7,-18,6,-18,4,-14,-4,-13],color,ink,.8)
      for(let j of [0,5])oval(j,-20,.95,1,gleam)
      line([-7,-23,8,-23],gold,1.1)
      path([[-1,-27],[-4,-32,-9,-30,-11,-26],[-10,-36,3,-38,2,-29]],color,ink,.8)
      poly([-8,-12,-2,-14,2,-11,1,-6,-3,-3,-8,-6],shade,gold,.9)
      poly([-6,-10,-3,-12,-.2,-9,-3,-6],light)
    }
    g.restore()
  }
  function standard(g,id,t){
    const {poly,line,path,oval,grad,star}=paint(g),[light,color,shade]=palettes[id]
    const dy=2.2*Math.sin(t*3.1+id),fold=Math.cos(t*3.1+id)*1.3
    g.save();g.translate(119,17)
    path([[0,0],[11,-6,21,3,35,-1+dy],[29,10+dy],[35,22+dy],[22,25,10,17+fold,0,22]],
      grad(0,0,35,4,shade,color,light,shade),ink,1.7)
    path([[1,1],[11,-4,21,4,33,.4+dy],[27,10+dy],[33,21+dy],[21,23,10,16+fold,1,20]],null,gleam,.88)
    g.translate(13,10+fold*.35)
    oval(0,0,8.7,8.7,gleam);oval(0,0,7.8,7.8,shade)
    if(id===0)path([[-7,-4],[-4,-4,-2,-3,0,0],[2,-3,4,-4,7,-4],[1,0,0,2,3,5],[-4,5,-1,0,-7,-4]],cream)
    if(id===1){
      for(let s of [-1,1]){
        line([s*2,1,s*5,-2,s*4,-5],cream,1.35)
        line([s*4,-2,s*6,-3],cream,1)
      }
      poly([-4,-1,0,0,4,-1,0,6],cream)
    }
    if(id===2)poly([-6,-3,-2,0,0,-5,2,0,6,-3,4,4,-4,4],gleam)
    if(id===3){
      path([[-6,-4],[-1,-1,1,-1,6,-4],[6,7,-6,7,-6,-4]],cream)
      for(let x of [-2,2])oval(x,.8,.65,.9,shade)
    }
    g.restore()
    star(119,14,3.5,gleam,ink)
  }
  function backdrop(g,home,guest){
    const {box,line,poly,oval,grad}=paint(g)
    landscape(g)
    for(let s of [1,-1]){
      g.save()
      if(s<0){g.translate(560,0);g.scale(-1,1)}
      skyline(g,s===1?home:guest);g.restore()
    }
    bridge(g)
    for(let s of [1,-1]){
      const id=s===1?home:guest
      g.save()
      if(s<0){g.translate(560,0);g.scale(-1,1)}
      poly([0,80,84,81,166,98,188,126,0,126],grad(0,80,0,126,'#b98969','#754759','#25243e'),ink,1.2)
      for(let j=0;j<5;j++){
        line([0,88+8*j,100+17*j,88+8*j],'#38203a6e',1)
        for(let k=0;k<5;k++)line([k*28+j*5,89+j*8,k*28+j*5+4,96+j*8],'#42243e77',1.1)
      }
      box(0,62,128,4,ink);box(0,62,128,1.3,gold)
      for(let x=3;x<120;x+=13){box(x,63,4,26,ink);box(x,63,1,24,gold)}
      line([119,91,119,14],ink,3.4);line([118.6,88,118.6,14],gold,1.5)
      herald(g,id,134,94,.86,0,false)
      herald(g,id,117,100,1.16,0,false)
      herald(g,id,12,91,.86,0,false)
      herald(g,id,27,99,1.15,0,false)
      line([118,84,119,52],ink,2.6);line([118.5,84,119.5,52],gold,1)
      oval(119,83,1.8,1.8,cream)
      envoy(g,id)
      g.restore()
    }
    box(0,0,560,126,grad(0,0,560,0,'#120e274e','#120e2700','#120e2700','#120e2700','#120e274e'))
    for(let [pad,width,tint] of [[1.2,2.4,ink],[2.4,1.15,gold],[4.4,.55,'#ffe3a87d']]){
      g.strokeStyle=tint;g.lineWidth=width;g.strokeRect(pad,pad,560-2*pad,126-2*pad)
    }
    for(let x of [0,560])for(let y of [0,126]){
      g.save();g.translate(x,y);g.scale(x?-1:1,y?-1:1)
      poly([0,0,25,0,9,6,6,9,0,25],'#59302a',gold,.8)
      line([1,13,6,6,13,1],gleam,.75)
      g.restore()
    }
  }
  function parchment(g,home,guest,phase,t){
    const {poly,line,path,oval,box,grad,glow,star}=paint(g)
    const signed=phase==='active'
    g.save();g.translate(280+(signed?0:Math.sin(t*1.45)*7),35+Math.sin(t*2.2)*1.35)
    glow(0,0,44,'#fff38ec4')
    if(signed){
      for(let j of [-1,1]){
        const h=palettes[j===-1?home:guest]
        poly([0,-3,15*j,-14,37*j,-7,28*j,1,41*j,7,20*j,8,0,1],h[1],ink,1.3)
      }
      box(-23,-21,46,40,ink)
      box(-21.6,-20,43.2,38,grad(-20,0,22,0,'#d99d54','#fff1c8','#f9d98b','#d88846'))
      for(let y of [-20,17]){
        box(-26,y-3,52,6,ink);box(-25,y-2,50,4,gold);box(-25,y-2,50,1.3,gleam)
        for(let x of [-25,25])oval(x,y,2.7,3.7,'#a4612c')
      }
      star(0,-10,4.5,'#ba7822')
      for(let s of [-1,1]){
        const h=palettes[s===-1?home:guest],x=10*s
        line([5*s,-10,16*s,-10],'#a2572b',1.1)
        path([[4*s,-3],[7*s,-4,9*s,0,17*s,-4]],null,'#864e30',1)
        poly([x-3,9,x-6,27+Math.sin(t*3+s),x,23,x+4,27,x+4,9],h[2],ink,.8)
        oval(x,8,8,8,ink);oval(x,8,7.1,7.1,gold);oval(x,8,5.7,5.7,h[2])
        star(x,8,4.2,h[0])
      }
      for(let j=0;j<5;j++){
        const q=j*2*pi/5+t*.28
        star(35*Math.cos(q),28*Math.sin(q),1.9+Math.cos(t*3+j),cream)
      }
    }else{
      g.rotate(-.11+Math.sin(t*1.9)*.06)
      poly([-21,-13,21,-13,21,13,-21,13],grad(0,-13,0,13,cream,'#f5be66'),ink,1.7)
      line([-20,12,0,-2,20,12],'#ba672d',1.4)
      poly([-21,-13,21,-13,0,3],cream,'#ae6628',1.2)
      poly([-3,3,-6,14,0,11,5,14,2,3],palettes[home][2])
      oval(0,2,6.7,6.7,'#753028');oval(0,1.5,5.7,5.7,'#d93b26')
      star(0,1,3.4,gleam)
    }
    g.restore()
  }
  function drawParley(ctx,home,guest,phase,clock){
    const g=ctx,t=clock||0,key=home*4+guest
    g.save();g.lineCap=g.lineJoin='round';g.setLineDash([])
    g.beginPath();g.rect(0,0,560,126);g.clip()
    // OffscreenCanvas is optional. A plain 2D context can paint every layer.
    if(!layers.has(key)){
      const tile=typeof OffscreenCanvas==='function'?new OffscreenCanvas(1120,252):g.canvas?.ownerDocument?.createElement('canvas')
      if(tile){
        tile.width=1120;tile.height=252
        const bg=tile.getContext('2d')
        bg.scale(2,2);bg.lineJoin=bg.lineCap='round';backdrop(bg,home,guest)
        if(layers.size>=2)layers.delete(layers.keys().next().value)
        layers.set(key,tile)
      }
    }
    if(layers.has(key))g.drawImage(layers.get(key),0,0,560,126)
    else backdrop(g,home,guest)
    const {line,star}=paint(g)
    for(let j=0;j<21;j++){
      const x=277+Math.sin(j*3.5+t*.95)*26,y=95+j*1.14
      line([x-3,y,x+3+j%5,y],j%3?'#ffd59098':'#fffce2cb',.8)
    }
    for(let s of [1,-1]){
      const id=s===1?home:guest
      g.save();if(s<0){g.translate(560,0);g.scale(-1,1)}
      standard(g,id,t)
      const returning=phase==='over'
      const x=returning?216-6*Math.sin(t):phase==='active'?226:236+7*Math.sin(t*1.4)
      g.save();g.translate(x,71+.00149*(x-280)**2)
      if(returning)g.scale(-1,1)
      herald(g,id,0,0,1.12,phase==='active'?0:t*6,true)
      if(!returning){
        const {box,oval}=paint(g)
        g.save();g.translate(14,-19);g.rotate(-.15)
        box(-4,-2,10,4,ink);box(-3.5,-1.5,9,3,cream)
        oval(1,0,1.45,2,'#bd482e');g.restore()
      }
      g.restore()
      if(phase==='active'){
        g.save();g.translate(208+Math.sin(t)*3,31+Math.cos(t)*3);g.scale(.79,.79)
        drawPeaceFlag(g,0,0,palettes[id][0],t);g.restore()
      }
      for(let i=0;i<3;i++)star(189+i*4,56+Math.sin(i+t)*6,1.35,gleam)
      g.restore()
    }
    if(phase==='over'){
      g.save();g.translate(280+Math.sin(t*.5)*17,34+Math.cos(t)*2)
      g.scale(1.54,1.54);drawPeaceFlag(g,0,0,gleam,t);g.restore()
    }else parchment(g,home,guest,phase,t)
    g.restore()
  }
  return {drawParley,drawPeaceFlag}
})()
