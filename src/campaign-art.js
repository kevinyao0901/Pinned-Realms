// The route is an independent illustration in a 180-unit-high design space.
// Its terrain has a private seed. Redrawing a postcard never rerolls a battle.
const {drawCampaignRoute,drawMailCart}=(()=>{
  const colors=[
    ['#bdf4ff','#399cf3','#153d98'],['#ffffff','#ebf1fc','#667492'],
    ['#ffca88','#f36237','#862941'],['#f2d8ff','#ad6fee','#452575']
  ]
  const ink='#172132',gold='#e6b560',sun='#ffedb6',wood='#714026',pi=Math.PI
  function brushes(g){
    function draw(a,fill,edge,d=1){
      g.beginPath();g.moveTo(a[0],a[1])
      for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1])
      if(fill){g.closePath();g.fillStyle=fill;g.fill()}
      if(edge){g.strokeStyle=edge;g.lineWidth=d;g.stroke()}
    }
    function line(a,t,d=1){draw(a,null,t,d)}
    function oval(x,y,w,h,t){
      g.beginPath();g.ellipse(x,y,w,h,0,0,pi*2);g.fillStyle=t;g.fill()
    }
    function box(x,y,w,h,t){g.fillStyle=t;g.fillRect(x,y,w,h)}
    function grad(x,y,X,Y,...palette){
      const ramp=g.createLinearGradient(x,y,X,Y)
      palette.forEach((v,j)=>ramp.addColorStop(j/(palette.length-1),v))
      return ramp
    }
    function halo(x,y,r,t){
      const ramp=g.createRadialGradient(x,y,0,x,y,r)
      ramp.addColorStop(0,t);ramp.addColorStop(1,t.slice(0,7)+'00')
      box(x-r,y-r,2*r,2*r,ramp)
    }
    return {draw,line,oval,box,grad,halo}
  }
  function letter(g,x,y,size){
    const {draw,line,oval,box,grad}=brushes(g)
    g.save();g.translate(x,y);g.scale(size,size);g.rotate(-.13)
    draw([-14,-9,14,-9,14,9,-14,9],grad(0,-9,0,9,'#fffce2','#ffdb88'),ink,1.7)
    line([-13,8,0,-2,13,8],'#c18438',1.15)
    draw([-14,-9,14,-9,0,2],sun,'#ac682c',1.1)
    line([-12,-8,12,-8],'#fffef0',1)
    draw([-2,2,-4,8,0,6,4,8,2,2],'#a62129')
    oval(0,1,4.5,4.5,'#a14723');oval(0,.4,3.8,3.8,'#eb4426')
    draw([0,-2,1.8,.4,0,2.8,-1.8,.4],'#ffd580')
    box(-13,-8,1,15,'#fff7d5')
    g.restore()
  }
  function coach(g,team){
    const {draw,line,oval,box,grad}=brushes(g),[light,cloth,trim]=colors[team]||colors[0]
    // A sealed canvas bag, two parcels and an oil lamp under a cloth canopy.
    line([12,-3,23,-5],ink,3);line([12,-3,23,-5],gold,1)
    box(-19,-12,36,11,ink)
    for(let j=0;j<3;j++)box(-18,-11+3*j,34,2.6,j%2?'#a86131':'#d69244')
    for(let x of [-16,-4,13])line([x,-5,x,-21],wood,2.5)
    box(-17,-17,10,8,'#cc8d49');line([-17,-17,-7,-17,-7,-10],sun,.9)
    line([-13,-17,-13,-10],wood,1.2)
    draw([-19,-21,-18,-26,-13,-30,10,-30,15,-26,17,-21,13,-19,-15,-19],
      grad(0,-30,0,-19,light,cloth,trim),ink,1.45)
    draw([6,-30,10,-30,15,-26,17,-21,9,-21],trim)
    for(let x of [-14,-3,7])line([x,-29,x-1,-22],gold,.9)
    line([-18,-21,16,-21],sun,1.25)
    for(let x of [-16,-10,-4,2,8,14])oval(x,-20,2.65,1.45,cloth)
    box(-19,-7,36,1.5,'#ffdb86')
    // The dispatch satchel hangs outside the carriage. A loose letter and
    // the brass buckle help separate it from the stacked freight at the rear.
    draw([-11,-5,-11,-15,-7,-16,-6,-20,5,-21,8,-16,11,-15,11,-5,7,-3,-8,-3],
      grad(-11,0,11,0,'#773a24','#d49246','#9c4b2c'),ink,1.1)
    draw([-6,-17,-8,-20,4,-23,6,-17],sun,wood,.7)
    line([-8,-18,7,-18],wood,1.8);line([-10,-5,9,-5],gold,.8)
    for(let x of [-8,7]){box(x,-15,1.2,10,wood);box(x-.5,-10,2,1.8,gold)}
    letter(g,0,-11,.4)
    box(-20,-4,38,3,ink);box(-20,-4,38,1.2,gold)
    line([14,-20,19,-20,19,-16],ink,1.7)
    oval(19,-13,3.4,4.3,ink);oval(19,-13,2.5,3.3,'#ff9131');oval(18.7,-13,1.4,2.4,sun)
    box(17,-9,4,1.3,gold)
  }
  function wheel(g){
    const {line,oval}=brushes(g)
    oval(0,0,6.4,6.4,ink);oval(0,0,5.45,5.45,'#cf9249');oval(0,0,4.5,4.5,'#423032')
    for(let j=0;j<4;j++){
      const x=4.6*Math.cos(j*pi/4),y=4.6*Math.sin(j*pi/4)
      line([-x,-y,x,y],j%2?gold:'#e2b679',.8)
    }
    oval(0,0,2.35,2.35,wood);oval(0,0,1.65,1.65,sun)
  }
  const sprites=new Map()
  function drawMailCart(x,y,left,walking,team){
    function layer(id,x,y,w,h,paint){
      if(!sprites.has(id)){
        const tile=surface(w*3,h*3),g=tile.getContext('2d')
        g.scale(3,3);g.translate(-x,-y);g.lineCap=g.lineJoin='round'
        paint(g);sprites.set(id,tile)
      }
      c.drawImage(sprites.get(id),x,y,w,h)
    }
    c.save();c.translate(x,y);c.scale(left?-1:1,1)
    const {oval}=brushes(c),phase=walking?time*5.8:0
    oval(0,5.8,21,4.9,'#0a15267d')
    if(walking){
      for(let i=0;i<4;i++){
        const f=(i*.25+time*.9)%1
        oval(-14-13*f,6-6*f,2+f,1+f,'#eecd9255')
      }
    }
    c.save();c.translate(0,Math.sin(phase*2)*.48)
    layer(team,-24,-33,50,38,g=>coach(g,team))
    c.restore()
    for(let i of [-12,11]){
      c.save();c.translate(i,.5);c.rotate(phase)
      layer('wheel',-8,-8,16,16,wheel);c.restore()
    }
    c.restore()
  }
  function drawCampaignRoute(g,w,h,stage,completed,hero){
    if(!(w>0&&h>0))return
    const {draw,line,oval,box,grad,halo}=brushes(g)
    const W=180*w/h,S=Math.min(1.14,W/554)
    // Keep the courier's wheels and the wax seal round on narrow portraits.
    const U=Math.max(S,Math.min(Math.sqrt(S)*.94,W/436)),V=Math.min(Math.sqrt(S),U*1.12)
    const a=W/6,b=W/2,d=W*5/6,team=colors[hero]||colors[0]
    let n=82119
    const dice=()=>((n=n*16807%2147483647)/2147483647)
    const pick=arr=>arr[Math.floor(dice()*arr.length)]
    const active=i=>completed<3&&stage===i
    g.save();g.scale(h/180,h/180)
    g.beginPath();g.rect(0,0,W,180);g.clip();g.lineCap=g.lineJoin='round'
    function detail(x,y,k,paint){
      g.save();g.translate(x,y);g.scale(k,k);paint();g.restore()
    }
    function spark(x,y,r,t){
      draw([x-r,y,x-r*.2,y-r*.2,x,y-r*1.4,x+r*.2,y-r*.2,x+r,y,x+r*.2,y+r*.2,x,y+r*1.4,x-r*.2,y+r*.2],t)
    }
    function rock(x,y,w,h,light='#aa9980',mid='#73685d',dark='#334255'){
      oval(x+2,y+1,w*.65,h*.29,'#11293870')
      draw([x-w*.53,y,x-w*.38,y-h*.66,x+w*.05,y-h,x+w*.38,y-h*.6,x+w*.54,y,x+w*.1,y+h*.14],mid,dark,.65)
      draw([x-w*.52,y,x-w*.38,y-h*.66,x+w*.05,y-h,x,y-h*.48,x-w*.32,y-h*.34],light)
      draw([x,y-h*.48,x+w*.37,y-h*.59,x+w*.54,y,x+w*.11,y+h*.14],dark)
    }
    function peak(x,y,r,height,near){
      const toe=y+height
      const dark=near?'#193347':'#335065',lit=near?'#a69d85':'#769596'
      draw([x-r,toe,x-r*.47,y+height*.48,x-r*.37,y+height*.45,x,y,x+r*.3,y+height*.4,x+r*.4,y+height*.4,x+r,toe],
        grad(0,y,0,toe,near?'#5b7376':'#425e74',dark),dark,.6)
      draw([x-r,toe,x-r*.47,y+height*.48,x-r*.37,y+height*.45,x,y,x-r*.15,y+height*.49,x-r*.43,y+height*.71],lit)
      draw([x-r*.15,y+height*.49,x,y,x+r*.3,y+height*.4,x+r*.06,y+height*.31,x+r*.12,y+height*.66],dark)
      draw([x-r*.36,y+height*.44,x,y,x+r*.32,y+height*.43,x+r*.08,y+height*.24,x+r*.14,y+height*.4,x-r*.06,y+height*.22,x-r*.22,y+height*.45,x-r*.18,y+height*.32],
        near?'#eddbb3':'#bad1c5')
      for(let j=-10;j<=10;j++){
        const t=j/32,X=x+r*t,Y=y+height*(Math.abs(t)*1.2+.05)
        const length=.07+.095*Math.sin(j*15+x)**2
        line([X,Y,X+r*t*length,Y+height*length*.52,X+r*t*length*2,Y+height*length],
          j<0?'#fff1b281':'#bdd9d672',.55+Math.abs(Math.sin(j*4)))
      }
      for(let j=0;j<12;j++){
        const q=dice()*.45+.4,X=x+(dice()-.5)*q*r*1.4,Y=y+height*q
        line([X,Y,X+(X<x?-1:1)*r*.17,Y+height*.13],j%2?'#ffdfad42':'#132b3e78',.65)
      }
    }
    // Twilight over two mountain ranges. A narrow sea opens below the pass.
    box(0,0,W,180,grad(0,0,0,92,'#081a36','#214563','#64868c','#eac381'))
    const moon=W*.685
    halo(moon,32,68,'#ffc178c9')
    oval(moon,32,13,13,'#ffedb3')
    for(let i=0;i<120;i++){
      const x=dice()*W,y=dice()*53
      if(i<45)oval(x,y,dice()*.8,.58,'#ffefc998')
      else line([x,y,x+2+dice()*28,y-dice()*.9],'#eccda836',.35+dice())
    }
    for(let i=0;i<18;i++){
      const x=W*(i+.1)/17,y=23+dice()*23
      peak(x,y,19+dice()*44,54-y+18,false)
    }
    for(let i=0;i<11;i++){
      const x=(i/10+.02)*W,y=27+22*dice()
      peak(x,y,25+dice()*45,78-y,true)
    }
    peak(b-60*S,11,58*S,66,true);peak(b-19*S,20,36*S,52,true)
    box(0,37,W,46,grad(0,37,0,83,'#e9d39900','#ffdda647','#77948d00'))
    for(let i=0;i<5;i++){
      const x=W*.224+i*7,y=17+Math.sin(i)*3
      line([x-3,y-1,x,y+1,x+2,y-1],'#182e42',.85)
    }
    const stream=y=>b+S*(16*Math.sin((y-96)/18)+.28*(y-100))
    const radius=y=>S*(4+(y-50)*.4+Math.max(0,y-105)*.38)
    const edge=(y,s)=>stream(y)+s*radius(y)+S*(Math.sin(y*.46+s)*1.4+Math.cos(y*.24)*2)
    box(0,57,W,123,grad(0,57,0,180,'#7898a2','#3e9caa','#1f7785','#124862','#0a203a'))
    halo(b,124,44,'#26b8c298')
    for(let j=0;j<520;j++){
      const x=dice()*W,y=58+121*dice()
      line([x,y,x+dice()*10+.6,y-.14],j%3?'#9ffbfe38':'#0a294567',.35+dice()*.8)
    }
    for(let i=0;i<95;i++){
      const y=58+dice()*104,x=(dice()-.5)*1.8,k=2+dice()*8
      const flow=t=>stream(t)+x*radius(t)
      line([flow(y),y,flow(y+k*.5),y+k*.5,flow(y+k),y+k],'#bcf5ed75',.4+.9*dice())
    }
    function pine(x,y,k){
      oval(x+2*k,y,4*k,1.5*k,'#16192e66')
      line([x,y,x,y-6*k],'#423532',1.3*k)
      for(let i=0;i<3;i++){
        const w=(4.6-i)*k,t=y-(1+i*3.8)*k
        draw([x-w,t,x-.5*w,t-3*k,x-.7*w,t-2.5*k,x,t-8*k,x+.8*w,t-2.5*k,x+.53*w,t-3*k,x+w,t,x,t-k],i<2?'#0d3035':'#164448')
        draw([x-w,t,x-.5*w,t-3*k,x-.7*w,t-2.5*k,x,t-8*k,x-k,t-2*k],i===2?'#89a16a':'#52714e')
      }
    }
    function oak(x,y,k){
      oval(x+3*k,y,6*k,2*k,'#2125326e')
      line([x,y,x,y-7*k],'#472c28',2*k)
      for(let i=0;i<5;i++){
        const dx=x+Math.cos(i*2.4)*k*3,dy=y-7*k+Math.sin(i*2.4)*k*3
        oval(dx,dy,4.3*k,4.2*k,i%2?'#975023':'#704228')
        oval(dx-k,dy-k,3.8*k,3.4*k,i%2?'#d78633':'#bb6128')
        for(let j=0;j<6;j++){
          const sx=dx+k*Math.cos(i+j*1.5)*2.3,sy=dy+k*Math.sin(i*2+j)*2.4
          oval(sx-k,sy-k,2*k,1.6*k,j%2?'#d77427':'#924227')
          oval(sx-k*1.6,sy-k*1.8,1.5*k,1.1*k,j%2?'#f0a52b':'#ffcb53')
        }
      }
    }
    function bank(s){
      const side=s===-1?0:W,land=[],rim=[],len=Math.abs(side-edge(54,s))
      for(let j=0;j<=40;j++){
        const t=j/40
        land.push(side-t*len*s,54-(1-t)*(Math.sin(j*.25)*8+dice()*6))
      }
      for(let j=54;j<=140;j+=2)rim.push(edge(j,s)+dice()*2,j)
      for(let j=1;j<=50;j++){
        const f=j/50,x=edge(140,s)*(1-f)+side*f
        rim.push(x,140+Math.sin(f*7)*6+f*7+Math.sin(f*18)*5+dice()*2)
      }
      land.push(...rim)
      const bottom=rim.map((v,j)=>v+(j%2?6:-s*3))
      line(bottom,'#408797',8);line(bottom,'#d0deb9',3)
      for(let i=0;i<rim.length-2;i+=2){
        draw([rim[i],rim[i+1]-1,rim[i+2],rim[i+3]-1,bottom[i+2],bottom[i+3],bottom[i],bottom[i+1]],
          pick(['#654d3c','#8b7154','#796349','#403e38']))
      }
      draw(land,grad(0,49,0,152,...(s<0?['#263f3a','#8b873c','#a68c40','#474d33']:['#193245','#375448','#697648','#223f3b'])),ink,.8)
      g.save();g.clip()
      if(s<0){
        for(let i=0;i<5;i++)for(let j=0;j<5;j++){
          const span=.106*W,x=i*span-22,y=67+j*17+3*Math.sin(i+j)
          const col=pick(['#d39035','#b29f40','#b2772d','#e0a144','#71904c'])
          draw([x,y,x+span,y-4,x+span+10,y+10,x+10,y+16],col,'#655731',1.6)
          for(let q=0;q<14;q++){
            const k=q/14
            line([x+span*k,y-4*k,x+10+span*k,y+15-6*k],q%3?'#fff08478':'#6e411b96',.8)
          }
        }
      }else{
        for(let j=0;j<8;j++){
          const linework=[]
          for(let x=b;x<=W+10;x+=9)linework.push(x,55+j*11+Math.sin(x*.047+j*.2)*7-dice()*3)
          line(linework,j%2?'#193a375a':'#ceca6b2f',6)
        }
      }
      for(let i=0;i<380;i++){
        const x=side-s*dice()*W*.5,y=50+dice()*102
        line([x,y,x+dice()*4,y-dice()*2],i%2?'#fff1b541':'#202c3773',.65)
      }
      for(let j=0;j<90;j++){
        const x=side-s*dice()*W*.48,y=57+dice()*22
        pine(x,y,.44+dice()*.75)
      }
      g.restore()
      line(rim,'#d4c377',1.2)
    }
    bank(-1);bank(1)
    box(0,42,W,24,grad(0,42,0,66,'#c7dddb00','#ccdcd739','#ccd4c700'))
    for(let s of [-1,1])for(let j=0;j<33;j++){
      const y=61+80*dice(),x=edge(y,s)+(dice()*5-2)*s
      if(y>89&&y<111)continue
      rock(x,y,4+11*dice(),3+10*dice())
    }
    for(let j=0;j<8;j++){
      const y=122+dice()*34,x=stream(y)+(dice()-.5)*radius(y)*1.45
      rock(x,y,4+7*dice(),3+dice()*6)
      line([x-5,y-1,x-3,y+1,x+5,y+2],'#caeee3',.9)
    }
    for(let i=0;i<22;i++){
      const t=i/22
      pine(W*(.56+.42*t),125+12*Math.sin(t*15),1.1+dice()*.94)
      if(i%3===0)oak(W*(.04+.38*t),99+12*Math.cos(t*22),.9+dice()*.7)
    }
    function road(start,curve,lit){
      g.beginPath();g.moveTo(...start)
      for(let path of curve)g.bezierCurveTo(...path)
      for(let [width,t] of [[9,'#24312c98'],[7.5,'#ae8655'],[5.5,'#775130']]){
        g.lineWidth=width*S;g.strokeStyle=t;g.stroke()
      }
      g.setLineDash([.25*S,5.8*S])
      g.strokeStyle=lit?'#fff7ac':'#dac393'
      g.lineWidth=2.8*S;g.stroke();g.setLineDash([])
    }
    const gap=b-a
    road([-5,131],[[a*.38,96,a*.35,141,a,126]],true)
    road([a,126],[[a+.18*gap,118,a+.32*gap,154,a+.48*gap,129],[a+.57*gap,116,b-84*S,100,b-54*S,99]],completed>=1)
    road([b+54*S,99],[[b+92*S,104,b+.45*gap,144,b+.62*gap,133],[d-.23*gap,125,d-.26*gap,117,d,122]],completed>=2)
    for(let i=0;i<9;i++){
      pine(W-i*6*S,146+Math.sin(i*2)*4,1.1+dice()*1.4)
      pine(4+i*5*S,95+Math.sin(i)*3,1+dice())
    }
    // The active landmark catches a shaft of sunlight through the cloud.
    const X=[a,b,d],Y=[125,99,121]
    for(let i=0;i<3;i++){
      if(!active(i))continue
      const x=X[i],y=Y[i]
      halo(x,y-42,92*S,'#ffce5e9e')
      draw([x-25*S,0,x+51*S,0,x+13*S,y,x-31*S,y],
        grad(0,0,0,y,'#fff3a722','#ffe6897d','#ffcf5700'))
    }
    function hut(x,y,k){
      detail(x,y,k,()=>{
        oval(2,2,13,4,'#1e252481')
        box(-9,-10,18,11,'#c98e47');box(3,-10,6,11,'#834231')
        box(-5,-6,4,7,wood);box(1,-6,2,3,sun)
        draw([-12,-9,-6,-18,5,-18,12,-9],'#813125',ink,.9)
        line([-12,-9,-6,-18,5,-18],gold,1.5)
        box(3,-22,3,8,wood)
      })
    }
    function mill(){
      oval(0,0,54,10,'#1e27388a')
      hut(36,-1,1.34);hut(-35,1,1.16)
      draw([-25,1,-18,-53,5,-53,13,1],grad(-25,0,13,0,'#97653f',sun,'#e0a961','#895338'),ink,1.4)
      draw([-26,-47,-20,-60,-9,-68,0,-64,12,-47],grad(-23,0,10,0,'#733326','#e97032','#782e28'),ink,1.5)
      line([-27,-47,12,-47],sun,2.4)
      line([-9,-68,-9,-72],gold,2);oval(-9,-72,1.5,1.5,sun)
      for(let j=0;j<5;j++){
        line([-22,-33+j*6,8,-33+j*6],'#8b553a57',.8)
        for(let x=-17+(j%2)*5;x<8;x+=10)line([x,-39+j*6,x,-33+j*6],'#8b553a5e',.9)
      }
      draw([-24,-17,10,-17,13,-12,-27,-12],'#6b382b',ink,1)
      for(let x of [-20,-12,-4,4])line([x,-20,x,-12],wood,1.6)
      line([-25,-20,10,-20],sun,1.6)
      box(-12,-11,9,12,wood);box(-10,-8,4,7,ink)
      for(let x of [-18,1])box(x,-10,3,5,'#ffdf75')
      g.save();g.translate(-8,-42);g.rotate(.69)
      for(let i=0;i<4;i++){
        line([0,0,0,-39],ink,3.6);line([0,0,0,-39],gold,1.8)
        draw([0,-10,5,-11,8,-37,0,-37],grad(0,0,8,0,'#d99645','#fffbdc','#efcc7b'),wood,1.25)
        for(let y=-15;y>=-34;y-=5)line([0,y,3.5-y*.11,y],'#985c2e',.8)
        g.rotate(pi*.5)
      }
      oval(0,0,6,6,ink);oval(0,0,4.4,4.4,gold);oval(0,0,2.7,2.7,wood)
      oval(-1,-1,1.3,1.3,sun);g.restore()
      for(let j=0;j<16;j++){
        const x=-48+j*2.1,y=8+Math.sin(j)*2
        line([x,y,x-4,y-11],'#ffd04b',1.1)
        for(let q=0;q<4;q++){
          line([x-4,y-8-q*1.8,x-5.5+q%2*2.7,y-10-q*1.8],j%2?'#ffeb98':'#e7992b',1.5)
        }
      }
      oval(24,0,18,9,'#483329')
      draw([9,3,11,-12,19,-22,33,-24,41,-10,39,4],grad(9,0,40,0,'#ac4d20','#f59d43','#863621'),wood,1.6)
      line([13,-9,15,-20,24,-27,30,-26,38,-11],wood,3)
      letter(g,23,-8,1.07)
    }
    function bridge(){
      // Turbulent foam under the opening; radial voussoirs above it.
      for(let j=0;j<60;j++){
        const x=dice()*40-20,y=dice()*23+8
        const q=2+Math.sin(j)*1.7
        line([x,y,x+q,y+4,x+dice()*5,y+6],j%2?'#c6ffebaf':'#9bdde5b5',.6+dice()*1.4)
        if(j%3===0)oval(x+2,y+6,1+j%4,.6,'#fff6d08a')
      }
      function arch(t,w,h){
        return [w*Math.sin(t),20-h*Math.cos(t)]
      }
      let vault=[-61,-3,-25,-12,0,-15,25,-12,61,-3,61,9,27,24]
      for(let i=10;i>=-10;i--)vault.push(...arch(i*pi/20,25,22))
      vault.push(-42,20,-61,9)
      draw(vault,grad(0,-10,0,24,'#ded8ad','#a28c6f','#594641'),ink,1.3)
      for(let s of [-1,1]){
        for(let j=0;j<4;j++){
          line([s*28,j*5,s*(57-j*5),4+j*4.5],'#53493f99',1)
          line([s*(36+6*(j%2)),j*5,s*(36+6*(j%2)),5+j*5],'#53493f99',.75)
          line([s*(44+7*(j%2)),2+j*5,s*(44+7*(j%2)),5+j*5],'#53493f99',.75)
          line([s*28,j*5+1,s*(57-j*5),5+j*4.5],'#fff1b579',.7)
        }
      }
      for(let j=-7;j<=7;j++){
        const u=(j-.5)*pi/15,v=(j+.5)*pi/15
        draw([...arch(u,23,21),...arch(u,31,30),...arch(v,31,30),...arch(v,23,21)],
          j%2?'#e1c090':'#bca183','#47372c',1)
      }
      draw([-4,-11,4,-11,2.6,2,-2.6,2],gold,wood,1)
      draw([-63,-4,-24,-17,2,-20,26,-17,63,-4,63,0,25,-10,0,-14,-24,-10,-63,0],'#a76f46',ink,1.1)
      line([-63,-4,-24,-17,2,-20,26,-17,63,-4],sun,1.8)
      for(let j=-6;j<=6;j++){
        const x=j*9,y=-18+Math.pow(Math.abs(x)/59,1.45)*13
        box(x-1.2,y-5,2.4,7,'#725134')
        line([x-1,y-5,x+1,y-5],gold,1.8)
      }
      line([-54,-10,-26,-19,0,-23,26,-19,54,-10],wood,2.6)
      line([-54,-11,-26,-20,0,-24,26,-20,54,-11],gold,1.15)
      for(let s of [-1,1]){
        const x=s*51
        box(x-4,-17,8,22,ink);box(x-2.8,-16,5.6,20,'#c3a376')
        box(x-4,-18,8,3,wood);box(x-5,-19,10,2,sun)
        halo(x,-23,13,'#ff8b37c4');oval(x,-23,3,5,'#ffba42');oval(x,-23,1.6,3,sun)
        rock(s*42,14,18,9);rock(s*31,22,13,8)
        line([s*31-7,23,s*31,25,s*31+8,22],'#bcf6e2',1.2)
      }
      detail(-8,-24,.83,()=>{
        coach(g,hero)
        for(let x of [-12,11])detail(x,0,1,()=>wheel(g))
      })
      if(completed<2){
        rock(24,-18,16,12,'#e2c797');rock(36,-13,14,9)
        rock(31,-23,12,10,'#cfb396')
      }
    }
    function tower(x,y,k){
      detail(x,y,k,()=>{
        draw([-12,1,-10,-36,10,-36,12,1],grad(-12,0,12,0,'#896d5c','#ffdf9c','#cd9a66','#885742'),ink,1.35)
        box(-12,-41,24,9,wood);box(-12,-40,24,5,'#e9b562')
        for(let i=-2;i<=2;i++)box(i*5-1.5,-42,3,7,i<0?sun:'#b5844e')
        draw([-15,-41,-7,-49,0,-72,7,-49,15,-41],
          grad(-15,0,15,0,'#102441','#388290','#22455d','#171c35'),ink,1.6)
        line([-14,-41,0,-72,5,-47,15,-41],gold,1.15)
        line([-14,-41,14,-41],sun,1.5)
        line([0,-71,0,-78],wood,1.6)
        oval(0,-77,2.1,2.1,gold);oval(-.6,-77.5,1,1,sun)
        for(let xx of [-5,3]){
          draw([xx-2,-16,xx-2,-25,xx,-28,xx+2,-25,xx+2,-16],ink)
          box(xx-.8,-24,1.6,7,'#ffd167')
        }
        box(-11,-11,22,2.4,'#8f6045')
      })
    }
    function citadel(){
      oval(3,3,62,12,'#0d203c99')
      for(let x of [-36,36])tower(x,-11,.82)
      tower(0,-16,1.09)
      draw([-40,-36,0,-55,40,-36,40,-3,-40,-3],grad(-40,0,40,0,'#f2c881','#a57c51','#78503e'),ink,1.5)
      draw([-42,-33,-25,-51,0,-59,25,-51,42,-33],grad(-42,0,42,0,'#1a3952','#498083','#1b3751'),ink,1.4)
      line([-41,-34,0,-48,41,-34],gold,2)
      for(let x of [-52,52])tower(x,-2,.63)
      for(let x of [-25,25])tower(x,2,.79)
      draw([-51,-18,0,-13,51,-18,52,0,0,7,-52,0],grad(-52,0,52,0,'#886349','#e0b46f','#77493a'),ink,1.25)
      for(let s of [-1,1]){
        for(let j=0;j<3;j++){
          const y=j*5-10
          line([s*16,y+2,s*50,y-2],'#6848328c',.85)
          for(let i=0;i<3;i++){
            const x=s*(21+i*10+(j%2)*4)
            line([x,y+1-i,x,y+6-i],'#77482d8c',.75)
          }
        }
        draw([s*29,-14,s*36,-14,s*36,-4,s*32.5,-1,s*29,-4],team[2],gold,1)
        draw([s*32.5,-12,s*35,-8,s*32.5,-4,s*30,-8],team[0])
      }
      for(let j=-7;j<=7;j++){
        const x=7*j,y=-14-Math.abs(j)*.8
        box(x-2.4,y-3,4.8,6,ink);box(x-2,y-3,4,5,'#f6d292')
      }
      draw([-15,5,-15,-25,0,-35,15,-25,15,5],grad(-14,0,14,0,'#755038','#f3ca74','#805432'),ink,1.5)
      draw([-8,5,-8,-11,-5,-16,0,-19,5,-16,8,-11,8,5],ink,gold,1.5)
      for(let j=-2;j<=2;j++)line([j*2.8,-12,j*2.8,3],'#7b5034',1.2)
      for(let j=0;j<3;j++)line([-7,-10+j*5,7,-10+j*5],'#b27c4e',1.1)
      for(let i=0;i<3;i++)box(-11-i*2,4+i*2.5,22+i*4,2.5,grad(0,4+i*2.5,0,6.5+i*2.5,sun,wood))
      for(let x of [-11,11])oval(x,-9,1.8,3,'#fff7bc')
      // Gold and enamel crown above the entry gate.
      halo(0,-40,25,'#ffd96ac7')
      draw([-15,-29,-20,-46,-9,-39,0,-53,9,-39,20,-46,15,-29],
        grad(-16,-46,14,-32,'#a86616',sun,'#fbbd3b','#b45e20'),ink,2.4)
      line([-15,-29,-20,-46,-9,-39,0,-53,9,-39,20,-46,15,-29],sun,1.4)
      box(-16,-30,32,4,wood);box(-16,-30,32,2.1,gold)
      draw([0,-45,4,-38,0,-32,-4,-38],team[1],wood,1)
      for(let s of [-1,1])oval(s*19.5,-46,2.4,2.4,sun)
      spark(0,-53,4,sun)
      // The public notice board is patched with a sheet of correspondence.
      for(let x of [23,41])box(x-1.8,-13,3.6,22,wood)
      draw([19,1,19,-14,45,-14,45,1],'#9b5424',ink,1.6)
      draw([17,-13,21,-19,43,-19,47,-13],team[2],ink,.9)
      line([18,-14,46,-14],gold,1.3)
      box(24,-12,11,11,sun);box(36,-10,6,8,'#efd4a1')
      oval(30,-11,1.1,1.1,'#ab3529')
      for(let y of [-8,-6,-4])line([26,y,33,y],'#b7854b',.75)
    }
    function marker(i){
      const current=active(i),done=completed>i
      if(!current&&!done)return
      const x=Math.min(W-11-31*V,X[i]+(i===0?37:i===1?40:49)*U)
      const y=Y[i]-[91,70,99][i]*V
      detail(x,y,V,()=>{
        if(current)halo(0,0,34,'#ffd344c4')
        const end=i===1?60:86
        line([0,0,0,end],ink,3.6);line([-.5,0,-.5,end],gold,1.4)
        draw([0,0,14,-1,31,3,25,11,31,22,14,18,0,19],
          grad(0,0,29,0,team[2],team[1],team[2]),ink,2.5)
        line([0,0,14,-1,31,3,25,11,31,22,14,18,0,19],current?'#ffec99':gold,1.3)
        if(done){
          line([6,9,11,14,20,5],ink,4.5);line([6,9,11,14,20,5],'#afffde',2.7)
        }else{
          oval(12,9,7.3,7.3,ink);spark(12,9,5.6,sun)
        }
        oval(0,-1,2.7,2.7,sun)
        if(current)spark(0,-1,5,sun)
      })
    }
    box(0,0,W,180,grad(0,0,W,0,'#03102b91','#0c1d2f00','#0c1d2f00','#0c1d2f00','#03102b91'))
    for(let i=0;i<3;i++){
      marker(i)
      g.save();g.translate(X[i],Y[i]);g.scale(U,V)
      if(i===0)mill()
      if(i===1)bridge()
      if(i===2)citadel()
      g.restore()
      const current=active(i),done=completed>i
      const x=X[i],y=Y[i]+(i===1?31:13)*V
      const k=V*(current?1.07:.78)
      detail(x,y,k,()=>{
        if(current)halo(0,0,25,'#ffc346ed')
        oval(0,1,11,6,'#0a142aaf')
        draw([-10,0,0,-10,10,0,0,10],ink,current?sun:gold,1.35)
        const shade=done?'#50efcb':current?'#ffc240':'#71899a'
        draw([-6,0,0,-6,6,0,0,6],shade)
        draw([-6,0,0,-6,1,0],current||done?sun:'#aac1c5')
        if(current)spark(0,0,3.5,'#fffbe0')
      })
    }
    for(let i=0;i<430;i++){
      const x=W*dice(),y=180*dice()
      line([x,y,x+dice()*2+.3,y-.3],i%2?'#ffd69125':'#050e252b',.6)
    }
    box(0,142,W,38,grad(0,142,0,180,'#03112300','#071427cc'))
    // Brass compass and the binding of the atlas. No text is baked into it.
    const rose=Math.min(.87,W/395)
    detail(8+26*rose,171-25*rose,rose,()=>{
      oval(0,0,22,22,'#0a1c34db')
      for(let r of [21,17]){
        g.beginPath();g.arc(0,0,r,0,2*pi);g.strokeStyle=gold;g.lineWidth=.75;g.stroke()
      }
      g.rotate(.25)
      for(let j=0;j<16;j++){
        line([0,-19,0,-21],sun,.65)
        if(j%2===0){
          const r=j%4===0?24:14
          draw([-4,-4,0,-r,4,-4,0,0],gold,ink,.9)
          draw([-4,-4,0,-r,0,0],sun)
        }
        g.rotate(pi/8)
      }
      oval(0,0,4,4,ink);oval(0,0,2.4,2.4,gold)
    })
    for(let [pad,width,t] of [[1.5,3,'#462b20'],[2.8,1.4,gold],[5,.65,'#e7cc8388']]){
      g.strokeStyle=t;g.lineWidth=width;g.strokeRect(pad,pad,W-2*pad,180-2*pad)
    }
    for(let x of [0,W])for(let y of [0,180]){
      g.save();g.translate(x,y);g.scale(x?-1:1,y?-1:1)
      draw([0,0,26,0,13,5,6,13,0,26],'#6d462b',gold,.9)
      line([1,18,6,6,18,1],sun,1)
      draw([4,8,8,4,11,6,6,11],gold)
      g.restore()
    }
    g.restore()
  }
  return {drawCampaignRoute,drawMailCart}
})()
