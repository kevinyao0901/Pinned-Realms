// The engraved border is independent of the battlefield. Supply the bare
// terrain canvas ("land"), never a composited play frame or a visibility mask.
const {paintChart,drawMapSeal}=(()=>{
  const pi=Math.PI,ink='#101c2b',brass='#d19a4f',ivory='#fff1b8',dark='#553619'
  const colors=[
    ['#adf0ff','#348efa','#10398e'],['#ffffff','#e4eeff','#65799b'],
    ['#ffc482','#ec5034','#8a2234'],['#f2cbff','#aa65ed','#48247d']
  ]
  function tools(g){
    function shape(p,fill,edge,w=1){
      g.beginPath();g.moveTo(p[0],p[1])
      for(let j=2;j<p.length;j+=2)g.lineTo(p[j],p[j+1])
      if(fill){g.closePath();g.fillStyle=fill;g.fill()}
      if(edge){g.strokeStyle=edge;g.lineWidth=w;g.stroke()}
    }
    function line(p,col,w=1){shape(p,null,col,w)}
    function dot(x,y,a,b,col){
      g.beginPath();g.ellipse(x,y,a,b,0,0,pi*2);g.fillStyle=col;g.fill()
    }
    function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
    function grad(x,y,X,Y,...colors){
      const t=g.createLinearGradient(x,y,X,Y)
      colors.forEach((col,i)=>t.addColorStop(i/(colors.length-1),col))
      return t
    }
    function light(x,y,r,from){
      const t=g.createRadialGradient(x,y,0,x,y,r)
      t.addColorStop(0,from);t.addColorStop(1,from.slice(0,7)+'00')
      rect(x-r,y-r,r*2,r*2,t)
    }
    function star(x,y,w,h,col){
      shape([x-w,y,x-.22*w,y-h*.2,x,y-h,x+.22*w,y-h*.2,
        x+w,y,x+w*.22,y+h*.2,x,y+h,x-.22*w,y+h*.2],col)
    }
    return {shape,line,dot,rect,grad,light,star}
  }

  // A small enamel compass shares the same brasswork as the atlas rose.
  function compass(g,x,y,scale,tint,t,small){
    const {shape,line,dot,grad,star}=tools(g)
    g.save();g.translate(x,y);g.scale(scale,scale)
    const rim=grad(-11,-19,11,18,'#fff0b0','#bd772f','#fae8a2','#a85720','#f5c86f')
    dot(0,.7,21,21,'#090f1a')
    dot(0,0,20.1,20.1,rim)
    dot(0,0,18.6,18.6,'#4e331c')
    dot(0,0,18,18,grad(0,-19,0,20,'#081f34','#16445b','#0c253d'))
    dot(0,0,14.6,14.6,brass);dot(0,0,14,14,'#10273d')
    dot(0,0,11.5,11.5,'#a7723f');dot(0,0,10.98,10.98,'#1e3c4f')
    for(let s of [0,pi]){
      const a=s+.35*Math.sin(t*.88)-.73
      g.beginPath();g.arc(0,0,19.46,a-.39,a+.39)
      g.lineWidth=.7;g.strokeStyle=ivory;g.stroke()
      star(Math.cos(a)*19.46,Math.sin(a)*19.46,1.15,1.26,'#fff8d5')
    }
    for(let j=0;j<32;j++){
      const a=pi*j/16,u=Math.sin(a),v=Math.cos(a),r=j%4===0?14.9:16
      line([u*r,v*r,u*17.2,v*17.2],j%4===0?ivory:'#ebbe72',j%4===0?1:.56)
    }
    for(let i=0;i<4;i++){
      shape([0,-3,10,-10,3,0],brass,ink,.45)
      shape([0,-3,10,-10,0,0],ivory)
      g.rotate(pi*.5)
    }
    shape([-16.4,0,0,-3.6,16.4,0,0,3.6],ivory,ink,.72)
    shape([-16,0,16,0,0,3.35],brass)
    g.rotate((small?.33:.09)+.045*Math.sin(t*1.3))
    shape([-4,.6,0,-17,4,.6,0,16],ivory,ink,1.15)
    shape([0,0,4,.6,0,15.4],'#88b6b9')
    shape([-4,.6,0,-17,4,.6],tint)
    shape([0,-17,4,.6,0,.6],'#171b3a55')
    line([-3.7,.2,0,-16.9,3.7,.2],ivory,.78)
    dot(0,0,3.8,3.8,ink);dot(0,0,3,3,rim);dot(0,0,1.55,1.55,'#143449')
    star(.38,-.4,1.35,1.65,ivory)
    g.restore()
  }
  function drawMapSeal(ctx,x,y,tint,clock=0){
    ctx.save();ctx.lineJoin=ctx.lineCap='round'
    compass(ctx,x,y,1,tint||'#ed6441',clock,true)
    ctx.restore()
  }

  // Both wings of the frame are printed seascapes. Small lines of light move
  // on the waves. The height and position of the actual land never animate.
  function sea(g,t,seed){
    const {shape,line,dot,rect,grad,light,star}=tools(g)
    rect(0,0,560,198,grad(0,0,0,198,'#07162a','#163853','#1b4d5b','#163852','#08182b'))
    for(let x of [43,517]){
      for(let k=0;k<12;k++){
        const a=k*pi/12,c=160*Math.cos(a),s=160*Math.sin(a)
        line([x-c,94-s,x+c,94+s],'#e6ce8545',.54)
      }
      for(let r of [43,53,76,80]){
        g.beginPath();g.arc(x,94,r,0,pi*2);g.strokeStyle='#f1d49742';g.lineWidth=.56;g.stroke()
      }
    }
    let n=(Math.abs(seed||1)%2147483646)+1
    const noise=()=>((n=n*16807%2147483647)/2147483647)
    for(let i=0;i<44;i++){
      const x=8+68*noise()+(i%2)*475,y=8+57*noise()
      dot(x,y,.28+noise()*.42,.52,'#e9ddabbb')
    }
    line([18,29,31,39,50,17,65,23],'#f8cb716c',.75)
    for(let [x,y,r] of [[18,29,2.6],[31,39,2.4],[50,17,3.6],[65,23,1.7],[501,27,2.6],[537,37,2]]){
      star(x,y,r,r*1.23,ivory)
      light(x,y,6+1.2*Math.sin(t*1.3+x),'#fcd27073')
    }
    light(525,98,69,'#ffad5796')
    dot(528,95,16,16,grad(0,81,0,107,'#fff2b5','#ed9f4b'))
    for(let [x,y,w] of [[519,69,29],[481,83,42],[538,89,36],[495,93,29]]){
      shape([x,y,x+3,y-1,x+w*.35,y-2,x+w*.44,y-4,x+w*.62,y-4,x+w*.81,y-2,x+w,y],
        '#5b5f66c7')
      line([x+w*.16,y,x+w*.81,y],'#ffe0a0c9',.88)
    }
    for(let i=0;i<3;i++){
      const y=106+i*4,p=[470,119]
      for(let x=470;x<=560;x+=3)p.push(x,y-(noise()*5+Math.abs(x-526)*.33)*(1-i*.17))
      shape(p.concat([560,119]),['#745e4b','#444448','#223040'][i])
    }
    rect(468,110,92,85,grad(0,110,0,192,'#9d8161','#225466','#123247','#091c30'))
    for(let k=0;k<3;k++){
      const x=488+9*k,y=[59,52,63][k]+Math.sin(t+k)*1.4
      line([x-3,y-1,x-1.4,y-.9,x,y+1,x+1.65,y-1.8,x+3.5,y-2.2],'#0e2130',1.26)
    }
    for(let i=0;i<61;i++){
      const x=528+(noise()-.5)*37+1.7*Math.sin(t+i),y=110+noise()*53
      line([x-2,y,x+noise()*5,y],Math.abs(x-528)<9?'#ffe2a49c':'#efa15859',.44+noise()*.66)
    }
    for(let edge of [4,476]){
      for(let row=0;row<8;row++){
        const y=134+row*7.1
        const p=[],linework=[]
        for(let x=-9;x<=91;x+=2){
          const z=y+2.4*Math.sin(x*.24+row*.93+t*.45)+1.27*Math.sin(x*.45+row*2+t*.71)
          p.push(edge+x,z)
        }
        shape(p.concat([edge+91,y+8,edge-9,y+8]),row%2?'#0d253f90':'#15506571')
        line(p,'#78a09a50',.64)
        for(let k=0;k<p.length;k+=2){
          if(p[k+1]<y-.45)linework.push(p[k],p[k+1])
          else{
            if(linework.length>2)line(linework,'#b4d8ca87',.71)
            linework.length=0
          }
        }
      }
    }
    compass(g,43,90,1.57,'#ed5e43',t,false)
    for(let j=0;j<3;j++){
      const x=43
      g.beginPath()
      g.moveTo(x-4-j*3,166+j*2)
      g.bezierCurveTo(x-6,157,x+11,151-j*4,x+13,144-j)
      g.bezierCurveTo(x+10,151,x+9,157,x+5+j*4,163+j*2)
      g.strokeStyle='#f7ce805c';g.lineWidth=.65;g.stroke()
    }
    star(35,162,4,5,ivory);star(62,177,2,3,brass)

    // The pilot's ship rolls gently at the rail, with the stern to the east.
    g.save();g.translate(518,130+Math.sin(t*1.17)*1.2);g.rotate(.035*Math.sin(t*.97))
    dot(0,2,28,3,'#021827aa')
    line([-29,-14,-15,-9,-6,-32,8,-35,23,-13],'#202235',.92)
    for(let [x,h,w] of [[9,48,12],[-7,41,10]]){
      line([x,-5,x,-h],ink,2.5)
      line([x+.6,-6,x+.6,-h],brass,.74)
      const drift=1.69*Math.sin(t*2+x)
      shape([x,-h,x+7,-h-1,x+14,-h+drift,x+11,-h+2.2,x+14,-h+4+drift,x+6,-h+3.6,x,-h+4],'#c54128',dark,.73)
      line([x,-h,x+7,-h-1,x+14,-h+drift],ivory,.69)
      const silk=grad(x-w,-20,x+w,-20,'#a26b41','#f8ce81','#fff3bd','#c99968')
      for(let [y,r,k] of [[-h+7,w*.63,11],[-h+21,w,h-32]]){
        shape([x-r+2,y,x+r-1,y,x+r+1,y+k*.62,x+r,y+k-2,x,y+k-1,x-r-3,y+k,x-r,y+k*.35],
          silk,'#563622',.77)
        line([x-r+1,y+1,x-r+3,y+k-2],'#fff4bc',.85)
        line([x-r,y,x+r+1,y],'#37291d',1.33)
        if(r===w)star(x,y+k*.5,3.7,5.6,'#a3402b')
      }
    }
    shape([-25,-13,-15,-26,-16,-12],'#f4db98',dark,.8)
    shape([-26,-13,-8,-10,14,-11,18,-15,24,-15,22,-6,15,0,-14,0,-20,-5],
      grad(0,-14,0,0,'#aa5c30','#54331e','#291e1c'),ink,1.2)
    line([-28,-14,-13,-10,14,-11,18,-15,24,-15],ivory,1.23)
    line([-19,-6,-9,-4,14,-5,22,-8],brass,1.03)
    for(let i=-14;i<17;i+=5)dot(i,-7,1.13,1.01,i%2?'#ffde74':'#120f11')
    line([-31,0,-24,-2,-17,1,-4,1,9,.3,21,-.8,26,.65],'#d2ece3',1)
    g.restore()
  }

  function frame(g,t){
    const {shape,line,dot,rect,grad,star}=tools(g)
    const gild=grad(6,0,544,140,'#f2c776','#855021','#e5b159','#ffe49b','#945121','#da9a4e','#fcda84')
    for(let [x,y,w,h] of [[0,0,560,5],[0,193,560,5],[0,0,5,198],[555,0,5,198],[80,0,4,198],[476,0,4,198]]){
      rect(x,y,w,h,ink)
      if(w>h){
        rect(x,y+1.2,w,h-2.5,gild)
        rect(x,y+1.2,w,.62,ivory)
      }else{
        rect(x+1.35,y,w-2.25,h,gild)
        rect(x+1.35,y,.63,h,ivory)
      }
    }
    for(let side of [-1,1])for(let bottom of [-1,1]){
      g.save();g.translate(side===1?0:560,bottom===1?0:198);g.scale(side,bottom)
      shape([1,1,31,1,24,5,14,5,5,14,5,24,1,30],gild,dark,.75)
      line([4,23,4,11,11,4,24,4],ivory,.8)
      line([7,33,7,18,11,10,17,7,34,7],'#bd954b',.9)
      dot(6.5,6.5,2.45,2.45,dark);dot(6.8,5.9,1.5,1.5,ivory)
      shape([73,1,92,1,84,11,82,27,79.5,11],gild,dark,.77)
      shape([77,5,82,2,87,5,82,13],'#153242',dark,.8)
      star(82,6,2.8,4,ivory)
      for(let x=96;x<=268;x+=8)rect(x,4.78,.8,x%32===0?3.5:1.8,'#f7dc85b0')
      g.restore()
    }
    for(let y of [4,194]){
      shape([261,y,280,y-5,299,y,280,y+5],gild,ink,1)
      shape([273,y,280,y-3.3,287,y,280,y+3.3],'#11283a')
      star(280,y,4.4,2.83,ivory)
    }
    const x=110+(t*15)%344
    star(x,2,9,2,'#fff9cc7d')
  }

  // No terrain pixels are read. A neutral graticule and the known river also
  // work when the world texture is still being prepared or is unavailable.
  function landscape(g,data,X,Y){
    const {rect,line,grad}=tools(g)
    g.save();g.beginPath();g.rect(84,5,392,188);g.clip()
    rect(84,5,392,188,grad(84,10,435,193,'#6d6442','#a7955f','#7c8257','#6b6248'))
    const {land,bridges,river}=data
    const ready=land&&land.width&&land.height&&land.complete!==false
    if(!ready){
      for(let j=0;j<16;j++){
        const a=j*pi/16,x=285*Math.cos(a),y=285*Math.sin(a)
        line([280-x,99-y,280+x,99+y],'#502b1452',.55)
      }
      for(let r of [35,62,90,94,147]){
        g.beginPath();g.arc(280,99,r,0,pi*2)
        g.strokeStyle='#ffe9a73e';g.lineWidth=.72;g.stroke()
      }
    }
    if(typeof river==='function'){
      const linework=[]
      for(let j=0;j<=64;j++){
        const y=(data.H||1560)*j/64
        linework.push(X(river(y)),Y(y))
      }
      for(let [w,col] of [[13,'#364737'],[11,'#82ab99'],[8,'#245873']])line(linework,col,w)
      for(let y of bridges||[]){
        const x=X(river(y))
        rect(x-10,Y(y)-3,20,6,'#553827');rect(x-10,Y(y)-2,20,4,'#bd9b5f')
      }
    }
    if(ready){
      g.imageSmoothingEnabled=true
      try{g.drawImage(land,84,5,392,188)}
      catch(error){if(error.name!=='InvalidStateError'&&error.name!=='TypeError')throw error}
    }
    rect(84,5,392,188,grad(0,5,0,193,'#18242d61','#5d3b1417','#eab3600c','#59462d11','#0a253c72'))
    rect(84,5,392,188,grad(84,0,476,0,'#121c2b5f','#12243900','#12243900','#12243900','#121c2b5f'))
    for(let x=112;x<476;x+=28)line([x,5,x,193],'#fff0aa26',.56)
    for(let y=15;y<190;y+=28)line([84,y,476,y],'#fff0aa26',.56)
    g.restore()
  }
  function tower(g,x,y){
    const {shape,line,dot,rect}=tools(g)
    dot(x-1,y+1.3,6.9,2.9,'#1619239e')
    shape([x-5.8,y+1,x-4.2,y-5.2,x,y-8.3,x+4.2,y-5.2,x+5.8,y+1,x,y+3.5],
      '#3c3b33',ink,.94)
    rect(x-3.6,y-4,7.2,4.7,'#877953')
    rect(x+.35,y-3.5,3.1,4.4,'#dcc69a')
    rect(x-1.2,y-2,2.3,3,ink)
    shape([x-5.3,y-3.8,x,y-8.5,x+5.3,y-3.8,x,y-3],'#4c5251',ink,.9)
    line([x-4.8,y-4,x,y-8.3,x+4.9,y-3.95],'#f9e4ae',1.18)
    line([x-4.7,y+.5,x,y+2,x+4.7,y+.5],'#e8d1a2',.9)
  }
  function crown(g,x,y){
    const {shape,line,dot,grad,star}=tools(g)
    dot(x-1,y+1.5,11,4.8,'#081728bf')
    dot(x,y,10.3,4.9,brass);dot(x,y-.6,9.5,4.2,ink)
    shape([x-6.5,y,x-9,y-9,x-3.35,y-5.4,x,y-12,x+3.35,y-5.4,x+9,y-9,x+6.5,y],
      grad(0,y-11,0,y,'#ffea9a','#bc7627','#f2bf44'),dark,1.1)
    line([x-8.2,y-8.2,x-3.25,y-4.9,x,y-11.5,x+3.3,y-4.9,x+8.2,y-8.2],ivory,1.2)
    line([x-6.3,y-.4,x,y+.5,x+6.3,y-.4],ivory,1.24)
    star(x,y-4.1,2.8,3.3,'#173948')
  }
  function capital(g,x,y,i,selected,t){
    const {shape,line,dot,rect,grad,light,star}=tools(g)
    const [lit,base,shade]=colors[i]
    const pulse=Math.sin(t*2.65)
    g.save();g.translate(x,y)
    if(selected){
      light(0,-3,23+pulse*2,'#ffe26dc5')
      dot(0,.7,18.5,9.8,ink)
      dot(0,.2,17.5,9,'#ffbd27');dot(0,.1,16.4,8,ivory)
      dot(0,.1,15.2,7,'#673f24')
      for(let s of [-1,1]){
        const z=s*(18.7+pulse*1.25)
        shape([z,-1,z+s*6,-5.5,z+s*4.7,-1,z+s*6,3.5],'#ffd057',ink,1.03)
        line([z,-1,z+s*5,-4.8],ivory,1.1)
      }
    }
    dot(-1.4,1.65,14,5.9,'#0b1224ca')
    dot(0,0,13.1,6.35,ink);dot(0,-.5,12,5.5,lit);dot(0,-1,11,4.9,shade)
    rect(-9,-5,18,5,shade)
    shape([-10,-5,0,-8,10,-5,8,.6,0,2.4,-8,.6],grad(-9,-1,9,-4,shade,base,lit),ink,1)
    for(let side of [-1,1]){
      const a=side*7.6
      rect(a-2.1,-6,4.2,6.7,shade)
      rect(a-.27,-6,2.2,6.35,base)
      line([a-1.8,-5.2,a+1.8,-5.2],lit,.98)
      dot(a,-2.2,.81,1.14,ivory)
    }
    if(i===0){
      // Tideport's twin flukes and breakers.
      shape([-10,-5,-13,-9,-7,-7,-4,-10,3,-9,8,-6,13,-9,11,-4,7,0,-7,-1],
        base,ink,1.05)
      shape([-1,-6,-2.6,-11,-7.4,-12.5,-11.4,-18,-4.8,-17,-.2,-14,4.3,-17,11,-18,
        7.8,-12.5,3,-11,1.5,-6],grad(0,-18,0,-6,lit,base,shade),ink,1.25)
      line([-10,-17.6,-5,-16.6,0,-13.5,5,-16.7,10,-17.6],lit,1.4)
      line([-11,-5,-8,-3.5,-4,-5.3,0,-4.4,4,-6,8,-4.3,11,-6],'#d8ffff',1.55)
    }else if(i===1){
      // White Dragon Court's swept ivory wings and jade spire.
      for(let s of [-1,1]){
        shape([s*2,-5,s*5,-12,s*13,-17,s*11,-12,s*14,-12,s*10,-7,s*11,-5,s*5,-4],
          grad(0,-14,0,-4,lit,base,shade),ink,1.02)
        line([s*4,-6,s*9,-11],lit,1.18)
      }
      shape([-5,-4,-4,-11,0,-20,4,-11,5,-4],lit,ink,1.2)
      shape([0,-18,0,-5,4,-5,3,-11],'#adbdda')
      shape([0,-13,2,-9,0,-6,-2,-9],'#168e9f')
    }else if(i===2){
      // The academy's red book, high eaves and gilt sun.
      shape([-10,-5,-10,-11,0,-17,10,-11,10,-5],shade,ink,1.35)
      shape([-12,-9,-9,-12,0,-17,9,-12,12,-9,7,-8,0,-12,-7,-8],
        base,ink,1.2)
      line([-12,-10,-8,-11,0,-17,8,-11,12,-10],lit,1.32)
      dot(0,-10.5,2.65,2.65,'#ffc152');star(0,-10.5,2.1,3,ivory)
      shape([-8,-7,-4,-7.7,0,-6.5,4,-7.7,8,-7,8,-2,4.5,-2.4,0,-1,-4.5,-2.4,-8,-2],
        '#be3326',ink,.9)
      line([-8,-6.8,-4.7,-7.2,0,-6,4.7,-7.2,8,-6.8],ivory,1.22)
      line([0,-6,0,-1],brass,1.13)
    }else{
      // Twin Spires' paired ears, violet night and evening star.
      shape([-11,-4,-10,-18,-4,-13,3,-13,10,-18,11,-4,0,-2],
        grad(-8,-17,6,-4,lit,base,shade),ink,1.35)
      for(let s of [-1,1]){
        shape([s*9,-15,s*5,-11,s*9,-11],shade)
        line([s*4,-6,s*7,-7],ivory,1.47)
      }
      star(0,-11,4.15,5.2,ivory)
      star(10.5,-12.3,2,2.6,lit)
    }
    shape([-3,1.5,-3,-2,0,-4,3,-2,3,1.5],shade,ink,.84)
    line([-2.4,1,-2.4,-1.5,0,-3.3,2.4,-1.5,2.4,1],brass,.84)
    line([-8,1,0,2.9,8,1],lit,1.02)
    if(selected)star(0,7,3.5,3.4+pulse*.68,ivory)
    g.restore()
  }
  function paintChart(ctx,data,clock=0){
    const X=x=>84+392*x/(data.W||3250),Y=y=>5+188*y/(data.H||1560)
    const point=q=>q&&Number.isFinite(q.x)&&Number.isFinite(q.y)
    ctx.save()
    ctx.lineJoin=ctx.lineCap='round'
    ctx.beginPath();ctx.rect(0,0,560,198);ctx.clip()
    sea(ctx,clock,data.mapSeed)
    landscape(ctx,data,X,Y)
    // Only fixed coordinates and faction identities are used. Even a captured
    // post or defeated player has its original, neutral cartographic marker.
    for(let q of data.camps||[])if(point(q))tower(ctx,X(q.x),Y(q.y))
    if(point(data.mid))crown(ctx,X(data.mid.x),Y(data.mid.y))
    ;(data.teams||[]).forEach((q,j)=>{
      if(!point(q))return
      const i=q.i??j
      if(colors[i])capital(ctx,X(q.x),Y(q.y),i,i===data.me,clock)
    })
    frame(ctx,clock)
    ctx.restore()
  }
  return {paintChart,drawMapSeal}
})()
