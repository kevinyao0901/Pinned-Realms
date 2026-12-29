// Two lantern-festival scenes. Only steam, paper lights, drifting sparks and
// ripples are animated. The painted backgrounds are cached at the canvas DPR.
const drawLetterFinale=(()=>{
  const records=new Map(),icons=new Map(),pi=Math.PI
  const night='#101934',ink='#151729',honey='#ffbf58',warm='#ffedac'
  const silk=[
    ['#104069','#3084ab','#95e8ff'],['#48567a','#e3ebff','#fff9dc'],
    ['#741d36','#cf4638','#ffb25f'],['#432658','#915cc7','#e4adff']
  ]
  function buffer(g,w,h){
    const width=Math.ceil(w),height=Math.ceil(h)
    if(typeof surface==='function')return surface(width,height)
    if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(width,height)
    const s=g.canvas.ownerDocument.createElement('canvas')
    s.width=width;s.height=height;return s
  }
  function brush(g){
    function finish(fill,edge,d){
      if(fill){g.closePath();g.fillStyle=fill;g.fill()}
      if(edge){g.strokeStyle=edge;g.lineWidth=d;g.stroke()}
    }
    function poly(a,f,e,w=1){
      g.beginPath();g.moveTo(a[0],a[1])
      for(let j=2;j<a.length;j+=2)g.lineTo(a[j],a[j+1])
      finish(f,e,w)
    }
    function line(a,e,w=1){poly(a,null,e,w)}
    function pen(a,f,e,w=1){
      g.beginPath();g.moveTo(...a[0])
      for(let j=1;j<a.length;j++){
        const q=a[j]
        if(q.length===2)g.lineTo(...q)
        else if(q.length===4)g.quadraticCurveTo(...q)
        else g.bezierCurveTo(...q)
      }
      finish(f,e,w)
    }
    function oval(x,y,w,h,f,a=0){
      g.beginPath();g.ellipse(x,y,w,h,a,0,pi*2);g.fillStyle=f;g.fill()
    }
    function box(x,y,w,h,f){g.fillStyle=f;g.fillRect(x,y,w,h)}
    function grad(x,y,X,Y,...palette){
      const gr=g.createLinearGradient(x,y,X,Y)
      palette.forEach((v,i)=>gr.addColorStop(i/(palette.length-1),v))
      return gr
    }
    function halo(x,y,w,h,t){
      g.save();g.translate(x,y);g.scale(w,h)
      const gr=g.createRadialGradient(0,0,0,0,0,1)
      gr.addColorStop(0,t);gr.addColorStop(1,t.slice(0,7)+'00')
      box(-1,-1,2,2,gr);g.restore()
    }
    function star(x,y,r,t){
      poly([x-r,y,x-r*.16,y-r*.15,x,y-r*1.4,x+r*.16,y-r*.16,x+r,y,x+r*.16,y+r*.16,x,y+r*1.4,x-r*.16,y+r*.16],t)
    }
    return {poly,line,pen,oval,box,grad,halo,star}
  }
  function rabbit(g){
    const {pen,oval,line,grad,halo}=brush(g)
    halo(0,-2,41,36,'#ffae3cb5')
    halo(0,-1,27,27,'#ffdc75ec')
    // Silk paper stretched over thin bamboo ribs, a tassel below the collar.
    line([5,6,5,17],honey,1.1)
    pen([[4,14],[7,14],[8,21],[5,19],[3,22]],'#c43123',honey,.45)
    oval(5,13,2,2,'#ffe484')
    oval(-15,-2,4.4,4.6,warm)
    const sheet=grad(0,-14,0,11,'#ffffed','#fff2ae','#ffb148')
    pen([[-13,5],[-17,-4,-10,-12,1,-9],[11,-8,13,7,6,9],[-8,11,-14,8,-13,5]],sheet,'#ffe59a',1.15)
    for(let i=-2;i<=1;i++)pen([[i*3,-8],[i*5-3,0,i*3,9]],null,'#d9752a80',.64)
    for(let side of [-1,1]){
      g.save();g.translate(9+side*2,-12);g.rotate(side===-1?-.55:.12)
      oval(0,-5,3.5,10,'#fffce6')
      oval(.3,-5,1.8,7.4,'#ffae82')
      g.restore()
    }
    pen([[3,-3],[1,-12,8,-16,14,-12],[21,-6,19,1,10,1],[5,1,3,-3]],'#fffce2',warm,.7)
    oval(14,-7,1.3,1.65,'#a82d25');oval(14.4,-7.5,.46,.5,'#fff')
    oval(18,-4,.94,.65,'#dc6f55');oval(11,-4,2.1,1.1,'#ffb891')
    pen([[3,-4],[6,1,12,1]],null,'#e3491e',2.2)
    oval(8,2,1.5,1.5,'#ffd345')
    oval(-6,8,5,2.2,'#fff6bc');oval(9,7.5,5,2.05,'#fff6bc')
  }
  function floating(g){
    const {poly,oval,grad,halo}=brush(g)
    halo(0,-4,23,20,'#ff973eb3')
    halo(0,5,12,7,'#ffb434b8')
    oval(0,1,8,2,'#7d3029')
    poly([-9,-2,-6,1,6,1,9,-2],'#ff8d23',warm,.6)
    poly([-5,-2,-6,-10,0,-12,6,-10,5,-2,0,0],grad(0,-11,0,0,'#fff8ba','#ffae36','#e8381e'),honey,.7)
    poly([0,-11,5,-10,5,-3,0,-1],'#ffeb89')
    oval(0,-10,5,1.5,'#fffec8')
  }
  function sprite(g,name,r,paint){
    if(!icons.has(name)){
      const canvas=buffer(g,r*6,r*6),ctx=canvas.getContext('2d')
      ctx.scale(3,3);ctx.translate(r,r);ctx.lineJoin=ctx.lineCap='round'
      paint(ctx);icons.set(name,canvas)
    }
    g.drawImage(icons.get(name),-r,-r,r*2,r*2)
  }
  function scene(g,W,ending,hero){
    const {poly,line,pen,oval,box,grad,halo,star}=brush(g)
    const S=Math.min(1.12,W/460),[dark,tint,light]=silk[hero]||silk[0]
    const bunnies=[],steam=[],lamps=[],water=[],dust=[]
    let seed=9173
    const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
    const pick=a=>a[Math.floor(rnd()*a.length)]
    g.lineCap=g.lineJoin='round'
    function lamp(x,y,r){
      halo(x,y,3.5*r,3.5*r,'#ff843fa6')
      oval(x,y,r*1.05,r*1.25,'#d43b21')
      oval(x-.07*r,y,r*.83,r*1.17,grad(x-r,0,x+r,0,'#ee5327','#ffe672','#ff5d22'))
      for(let j=-1;j<=1;j++)pen([[x+j*.32*r,y-r],[x+j*.8*r,y,x+j*.32*r,y+r]],null,'#ae2e2c99',r*.084)
      for(let s of [-1,1])box(x-r*.53,y+s*r-r*.09,r*1.06,r*.18,'#65332d')
      line([x,y+r,x,y+r*1.7],honey,r*.21)
    }
    function festoon(x,y,X,Y,r,k){
      const points=[]
      for(let j=0;j<=k;j++){
        const t=j/k
        points.push(x+(X-x)*t,y+(Y-y)*t+Math.sin(pi*t)*r*3.6)
      }
      line(points,'#643638',.85)
      for(let j=1;j<k;j++)lamp(points[j*2],points[j*2+1]+r*1.4,r*.9)
    }
    function sky(){
      box(0,0,W,200,grad(0,0,0,105,'#080f27','#1d3153','#476181','#b17567'))
      const moon=W*(ending?.332:.45)
      halo(moon,29,81,64,'#ffca8388');halo(moon,29,42,37,'#ffda85ab')
      oval(moon,29,15,15,'#ffedb6')
      for(let i=0;i<220;i++){
        const x=rnd()*W,y=rnd()*65
        if(i<104)oval(x,y,.3+rnd()*.6,.5,'#fff4c69e')
        else if(i<111)star(x,y,1.3+rnd()*1.2,'#ffe7a3')
        else{
          const l=rnd()*30+5
          pen([[x,y],[x+l*.6,y-2,x+l,y-.5]],null,'#accee629',.3+rnd()*1.35)
        }
      }
      for(let i=0;i<3;i++){
        const ridge=[0,107],base=46+i*12
        for(let x=0;x<W+21;x+=10)ridge.push(x,base+7*Math.sin(x*.06+i)+9*Math.sin(x*.03)+rnd()*7)
        ridge.push(W,107);poly(ridge,['#38516b','#263c53','#162b44'][i])
      }
      box(0,39,W,52,grad(0,39,0,91,'#ffe1aa00','#dd9b6f36','#dd9b6f33'))
    }
    function roof(x,y,r,h){
      pen([[x-r,y-3],[x-r*.56,y,x-r*.43,y-h,x-r*.26,y-h],[x+r*.26,y-h],[x+r*.48,y-h,x+r*.5,y,x+r,y-3],
        [x+r*.6,y+3,x-r*.62,y+3,x-r,y-3]],grad(0,y-h,0,y+2,'#496075','#172743','#12162c'),'#091b30',.8)
      line([x-r*.32,y-h-1,x+r*.32,y-h-1],'#8d6461',.85)
      pen([[x-r,y-3],[x-r*.6,y,x+r*.6,y,x+r,y-3]],null,'#f2b065',.8)
      for(let j=-3;j<=3;j++)line([x+j*r*.11,y-h*.75,x+j*r*.21,y-2],'#a4bcc343',.54)
    }
    function town(){
      for(let x=-15;x<W+32;){
        const w=17+rnd()*22,h=12+rnd()*16,y=103-h
        box(x,y,w,h+4,grad(x,y,x+w,y,'#1b2238','#70372e','#1b2334'))
        for(let i=x+2;i<x+w-3;i+=5){
          box(i,y+3,3,h-7,pick(['#ec8c3e','#ffc664','#613832','#f7b658']))
          line([i,y+5,i+3,y+5],'#5e2d2b',.8)
          line([i,y+9,i+3,y+9],'#5e2d2b',.8)
        }
        box(x,y+10,w,1.5,'#432735')
        if(Math.cos(x)>.1){
          const off=8
          for(let j=0;j<6;j++){
            const dx=x+j*w/6
            poly([dx,y+off,dx+w/6,y+off,dx+w/6+2,y+off+4,dx-1,y+off+4],j%2?'#c4412b':'#e59b4d')
          }
          line([x-1,y+off+4,x+w+1,y+off+4],honey,.7)
        }
        roof(x+w/2,y,w*.61,6+rnd()*7)
        lamp(x+2,y+6,2+rnd()*1.8)
        x+=w-1
      }
      box(0,101,W,7,'#151f30');box(0,101,W,1.5,'#e5a058')
      for(let j=0;j<W;j+=7){
        const x=j+rnd()*7
        oval(x,96,1.4,1.5,ink);poly([x-2,102,x-1,97,x+1,97,x+2.3,102],ink)
        halo(j,99,15,17,'#f18c462e')
      }
    }
    function river(){
      box(0,108,W,92,grad(0,108,0,200,'#254060','#2d4e69','#173755','#0a1a36'))
      for(let i=0;i<W;i+=14){
        const h=8+rnd()*67
        const tint=pick(['#f86642','#ffd569','#95d8e0','#f49844','#879ae2'])
        halo(i,108,7,h,tint+'88')
        for(let j=0;j<h;j+=2+rnd()*3){
          const dx=(rnd()-.5)*(4+j*.25),l=1+rnd()*6
          line([i+dx-l,108+j,i+dx+l,108+j],tint+(j<20?'dd':'8a'),.4+rnd())
        }
      }
      for(let i=0;i<410;i++){
        const x=rnd()*W,y=108+rnd()*92
        line([x,y,x+rnd()*12,y-.5],i%3?'#0c173e74':'#7cbddd5c',.45+rnd()*.7)
      }
    }
    function woman(x,y,size,mother,atWindow){
      g.save();g.translate(x,y);g.scale(mother?size:-size,size)
      const hem=mother?'#cf7951':light,wrap=mother?'#752c36':dark
      const skin=grad(-3,0,11,0,'#20172c','#502339','#d78357')
      const fabric=grad(-18,0,19,0,'#11192c',wrap,'#201a30')
      // Profiles, with a hairpin and bun for the keeper, a courier's long
      // ponytail and shoulder satchel for her grown daughter.
      if(mother){
        oval(-9,-9,7.6,6.7,'#241929');oval(-8,-10,6.8,5.5,'#372a3a')
        pen([[-15,-9],[-13,-17,-6,-16,-4,-12]],null,'#d5a179',.9)
        line([-19,-13,-6,-5],honey,1.1)
        oval(-19,-13,1.8,1.8,warm);line([-18,-11,-18,-6],honey,.6)
        oval(-18,-5,1,1,'#fa7239')
      }else{
        pen([[-5,-9],[-21,-17,-17,2,-25,15],[-29,23,-27,32,-34,34],
          [-21,35,-16,18,-13,10],[-12,22,-11,29,-20,35],[-3,29,-8,-2,-5,-9]],
          grad(-27,0,-4,0,'#513345','#140e25','#0a1227'),'#20142b',.8)
        pen([[-9,-9],[-18,-12,-19,13,-23,15],[-26,19,-25,23,-29,26]],null,'#c6784d',.7)
        pen([[-9,-8],[-12,3,-24,2,-28,6],[-21,4,-9,9,-8,-7]],'#cd4831')
        oval(-10,-7,2.2,3.4,'#ffb643',.5)
      }
      pen([[-7,-4],[-3,-12,5,-11,8,-6],[9,-4,8.5,-2],[10.5,.5,10.8,1.5],
        [9,2.1],[9.1,4.2],[8.9,7.3,5.2,7.5],[4.3,11.7],[7.3,14.8],[-6,15.4],[-5,6.4],[-9,3,-7,-4]],skin)
      pen([[8,-6],[9,-4,8.5,-2],[10.5,.5,10.8,1.5],[9,2.1],[9.1,4.2],[8.9,7.3,5.2,7.5]],null,'#f0b276',.72)
      pen([[-7,10],[-16,-1,-9,-14,1,-11],[5,-11,9,-8,9,-5.5],
        [7,-5,6,-5.5,4,-7],[5,-5,4,-3,5,-1],[3,-3,3,-5.5,2,-5],
        [1,-2,-2,.5,0,5],[-3,2,-2,1,-4,0],[-6,.5,-7,3,-7,10]],'#101427')
      pen([[-11,-1],[-12,-14,5,-14,9,-5.5]],null,'#edab64',.8)
      pen([[-9,-4],[-7,-8,-2,-10,4,-8]],null,mother?'#8f7477':'#4a3551',1.2)
      pen([[-8,-3],[-7,-8,1,-9,4,-7]],null,mother?'#c6a095':'#715061',.5)
      pen([[1,-7],[2,0,-3,1,1,7]],null,'#22192b',.6)
      pen([[5.8,-1.2],[6.6,-.5,8,-1.6]],null,'#160e21',.8)
      pen([[6.8,3.25],[7.5,4,9,3.45]],null,'#591627',.56)
      oval(-2,3.8,1,.9,honey);line([-2,4,-1.2,7],honey,.55)
      pen([[-6,9],[-15,12,-17,19,-17,31],[-16,57,-23,77,-25,90],
        [-12,96,12,95,22,92],[17,74,12,47,12,33],[14,16,9,13,4,11]],fabric,ink,1.1)
      pen([[-10,12],[1,20,7,30,9,38],[2,21,-2,18,-10,12]],hem)
      pen([[5,10],[5,17,1,23,-9,32],[5,22,11,17,10,14]],hem)
      pen([[-10,14],[-10,28,-9,42,-19,87],[-7,64,-1,43,-10,14]],'#ffb47d24')
      pen([[7,45],[12,59,9,72,18,90],[4,70,7,62,7,45]],'#17142589')
      pen([[-23,88],[-7,92,9,90,20,89]],null,hem,1.2)
      for(let j=0;j<6;j++){
        const X=-16+j*6,Y=87-Math.abs(X)*.08
        star(X,Y,1.4,hem)
        pen([[X*.37,44],[X*.67,72,X,83]],null,'#f9bb7337',.5)
      }
      pen([[-15,17],[-13,11,-8,12,-7,10]],null,hem,1.1)
      poly([-15,35,12,34,12,40,-15,42],mother?'#51243b':tint,ink,.8)
      line([-15,36,12,35],golden,.8)
      poly([4,37,8,38,4,62,2,58,-1,61],wrap)
      line([5,39,2,56],hem,.85)
      oval(5,38,2.7,2.6,golden);oval(5,38,1.9,1.9,hem)
      if(!mother){
        line([7,15,-15,48],'#5c3223',3.8);line([7,15,-15,48],'#bc7546',1.5)
        poly([-24,42,-8,44,-9,58,-26,55],'#823e2b',ink,1.3)
        poly([-24,42,-8,44,-16,50,-24,47],'#ae6746',ink,.8)
        oval(-16,49,1.3,1.3,honey)
        pen([[-8,10],[-25,15,-27,29,-39,26],[-24,36,-15,13,-4,15]],'#aa3534')
      }
      if(!atWindow){
        // Their hands meet in the pool of lamplight on the quay.
        pen([[8,16],[14,18,14,27,20,26],[18,42],[11,39,5,29,3,27]],fabric,ink,.8)
        pen([[8,16],[14,18,14,27,20,26],[18,42]],null,hem,.8)
        pen([[17,26],[17,35,16,39]],null,hem,1.15)
        pen([[7,24],[11,30,15,31]],null,'#ffb5788c',.7)
        if(mother){
          pen([[20,28],[23,28.5,25,27,26,28],[29,29,27,31,24,31],[20,30]],'#a85539',honey,.55)
        }else{
          pen([[20,26],[24,25,29,27,28.5,29],[26,29.5,26,27,23,28.5],[20,29]],'#ad603f',honey,.6)
        }
        if(mother){
          pen([[-8,13],[-16,9,-18,5,-23,-2],[-30,3],[-27,16,-24,24,-11,29]],fabric,ink,1)
          line([-10,14,-16,10,-23,-2,-30,3],hem,1)
          line([-26,7,-20,2],honey,1.15)
          line([-24,3,-30,-7],skin,3.8)
          line([-26,1,-30,-7],honey,.9)
          line([-28,2,-38,-42,-64,-42],wooden,2.35)
          line([-29,2,-39,-42,-64,-42],honey,.8)
          oval(-30,-7,2.1,3.4,'#bc6845',-.3)
          for(let j=0;j<3;j++)line([-32,-8+j*1.2,-29,-8.6+j*1.2],honey,.8)
        }
      }else if(mother){
        pen([[-13,15],[-23,23,-22,38,-14,46],[-9,51,-5,47,-3,40],[-10,36,-6,24,-13,15]],fabric,ink,.8)
        pen([[-14,17],[-20,25,-21,33,-15,38]],null,hem,.85)
        pen([[9,14],[19,24,16,34,27,40],[24,48],[8,41,7,21,9,14]],fabric)
        pen([[9,15],[18,24,16,33,27,40]],null,hem,.9)
      }else{
        pen([[-11,15],[-21,19,-22,31,-15,39],[-10,44,1,38,3,26],[-2,26,-3,25,-5,23],[-10,32,-8,23,-11,15]],fabric,ink,.9)
        pen([[-12,15],[-20,18,-21,30,-17,36]],null,hem,.85)
        line([-4,24,3,27],hem,1.5)
        pen([[-2,24],[-1,21,2,17,4,18],[7,18,3,24,1,25]],'#a76246',honey,.6)
        pen([[9,14],[18,24,16,38,12,43],[9,41],[6,32,8,20,9,14]],fabric)
        pen([[9,15],[14,24,17,31,13,41]],null,hem,.9)
      }
      g.restore()
    }
    const golden='#d69856',wooden='#4b2732'
    function crest(x,y,k){
      g.save();g.translate(x,y);g.scale(k,k)
      const top=-53/k
      poly([-26,top,26,top,26,30,0,51,-26,30],grad(-26,0,26,0,dark,tint,dark),wooden,2)
      line([-22,top,-22,28,0,46,22,28,22,top],honey,1.2)
      line([-19,top,-19,26,0,41,19,26,19,top],light,.65)
      oval(0,0,19.5,19.5,honey);oval(0,0,18,18,dark)
      // Tideport flukes, White Dragon antlers, the open academy book, twin stars.
      if(hero===0){
        pen([[-15,-10],[-5,-11,-2,-5,0,-2],[3,-8,9,-11,15,-10],[10,-3,6,1,3,2],
          [1,5,5,9,7,9],[3,12,-2,10,-3,7],[-6,1,-11,-1,-15,-10]],light)
        pen([[-14,8],[-11,6,-9,7,-7,9],[-3,12,1,12,8,10]],null,warm,1.3)
      }else if(hero===1){
        for(let s of [-1,1]){
          line([s*2,1,s*11,-4,s*10,-12],light,2.4)
          line([s*11,-4,s*15,-7],light,1.6)
          line([s*7,-2,s*5,-10],light,1.6)
        }
        poly([-9,-2,0,1,9,-2,5,9,0,13,-5,9],light)
        for(let s of [-1,1])line([s*5,3,s*2,5],dark,1.3)
      }else if(hero===2){
        for(let s of [-1,1]){
          poly([0,12,s*13,8,s*13,-4,0,0],warm,wooden,1)
          line([s*3,2,s*11,-1],dark,1.4)
          line([s*3,5,s*11,2],dark,1.4)
        }
        pen([[-3,-2],[-2,-12,5,-12,12,-14],[10,-5,5,-3,-3,-2]],light)
      }else{
        pen([[-13,-8],[-6,-4,4,-5,9,-10],[12,3,5,10,-4,9],[-12,8,-14,3,-13,-8]],light)
        for(let s of [-1,1])line([-2+s*5,0,-2+s*4,2],dark,1.4)
        star(10,8,4,warm);star(-4,-10,3,warm)
      }
      star(0,29,4.5,warm);g.restore()
    }
    function cup(x,y,k,first){
      const porcelain=first?['#315464','#c8d5ad','#f9d69f','#976a52','#493047']:[dark,tint,light,tint,dark]
      g.save();g.translate(x,y);g.scale(k,k)
      oval(-4,2,29,8,'#1b1219b8')
      oval(0,0,25,7,ink);oval(0,-1,24,6.6,honey);oval(0,-1,22.5,5.7,dark)
      oval(0,-2,17,4.7,light)
      box(-9,-5,18,5,ink);oval(0,-1.4,9,2.6,golden)
      pen([[-20,-21],[-19,-12,-13,-4,-8,-3],[0,0,8,-3,8,-3],[14,-6,20,-14,20,-21]],
        grad(-20,0,20,0,...porcelain),ink,1.2)
      pen([[-17,-13],[-7,-7,8,-8,17,-13]],null,golden,1.3)
      for(let j=-2;j<=2;j++)star(j*6,-13-Math.abs(j),1.5,warm)
      oval(0,-21,20,5.7,golden)
      oval(0,-21,18.8,4.8,warm)
      oval(0,-20.5,17,3.8,grad(-15,0,18,0,'#673323','#a14c1f','#de892e','#703217'))
      pen([[-13,-21],[-5,-23,3,-21,9,-22]],null,'#ffe9929c',.85)
      g.restore();steam.push([x,y-21*k,k])
    }
    function counter(){
      const m=W*.545,p=Math.min(1.21,W/360),k=Math.min(1.12,W/416),L=W*.196,R=W*.895
      sky();town();river()
      festoon(L,7,m-20,8,3.1,8);festoon(m-20,8,R+10,1,3.7,10)
      halo(m,77,145*p,65,'#ff813892')
      const Y=119-55*p
      woman(m-31*p,Y,p,true,true);woman(m+31*p,Y-3*p,p,false,true)
      const tray=m-19*p,ty=119-12*p
      g.save();g.translate(tray,ty);g.scale(p,p)
      poly([-31,-1,31,-1,27,4,-27,4],'#8c3822',ink,1.4)
      line([-30,-1,30,-1],warm,1.5)
      for(let x of [-13,13]){
        pen([[x-11,-9],[x-8,2,x+8,2,x+11,-9]],'#86a09d',warm,.8)
        oval(x,-9,11,3,'#fff5cd');oval(x,-9,9,2.3,'#d4772b')
        for(let j=-1;j<=1;j++)oval(x+j*5,-9-j%2,2.9,2.5,'#fffcd8')
        steam.push([tray+x*p,ty-11*p,.55*p])
        pen([[x-4,4],[x-6,3,x-3,-1,x-1,1],[x+3,1,x+5,4,x+2,5]],'#bd7052',honey,.5)
        line([x-1,1,x+1,3],warm,.5)
      }
      g.restore()
      for(let side of [-1,1]){
        const X=m+side*87*p,yy=119-(side<0?43:50)*p
        bunnies.push([X,yy,.96*p,-side,14])
        halo(X,yy,54*p,58*p,'#ff9c2aab')
        halo(X,114,30*p,9,'#ffbb4a9e')
      }
      const lacquer=grad(0,0,W,0,'#321828','#774029','#481e26','#9f5130','#291527')
      box(0,0,L,121,lacquer);box(R,0,W-R,121,lacquer);box(0,0,W,12,lacquer)
      for(let j=0;j<3;j++)line([0,4+j*4,W,4+j*4],j===1?golden:ink,1.25)
      for(let [x,s] of [[L,1],[R,-1]]){
        g.save();g.translate(x,0);g.scale(s*k,1)
        box(-20,10,23,116,grad(-20,0,3,0,'#2a1723','#8b4a2a','#371926'))
        for(let dx of [-18,-13,-3,1])line([dx,9,dx,116],dx===-3?honey:'#bf8140',1.2)
        for(let j=0;j<5;j++){
          const y=14+21*j
          line([-11,y,-4,y+10,-11,y+20],'#e5934b',1)
        }
        line([2,41,29,13],wooden,6);line([2,41,29,13],golden,1)
        line([2,26,15,26,15,12],wooden,4)
        line([2,26,15,26,15,12],honey,.8)
        g.restore()
      }
      crest(L*.44,57,Math.min(1.17,W/526))
      // Silk side curtain, gathered with a tasselled cord.
      pen([[W,0],[R-28*k,0],[R-6*k,58,R+16*k,76],[R+2*k,112],[W,133]],
        grad(R-20*k,0,W,0,'#3d1625','#9d3230','#471628','#731c29','#160c22'))
      for(let j=0;j<4;j++)pen([[R+(j-2)*13*k,0],[R+(j-2)*8*k,44,R+(16+j*2)*k,74],
        [R+(11+j*3)*k,94,R+(5+j*6)*k,115]],null,'#ec974950',1.6)
      line([R+13*k,73,R+37*k,69],golden,4);line([R+14*k,72,R+37*k,68],honey,1)
      line([R+20*k,72,R+17*k,89],honey,1.4);oval(R+17*k,87,3*k,4,honey)
      poly([R+17*k,88,R+22*k,105,R+11*k,104],'#e99237')
      box(0,114,W,10,grad(0,114,0,124,'#f5a74e','#4c2127','#26162a'))
      box(0,123,W,77,grad(0,123,0,200,'#6a352e','#8a4a30','#6d3327','#271727'))
      for(let y of [137,158,184]){
        line([0,y,W,y],'#451b21',1.4);line([0,y+1,W,y+1],'#f6904996',.6)
      }
      for(let i=0;i<210;i++){
        const x=rnd()*W,y=126+rnd()*74
        pen([[x,y],[x+12,y-2,x+8+rnd()*56,y]],null,i%2?'#ef99553b':'#34122059',.5+rnd())
      }
      for(let side of [-1,1]){
        const X=m+side*87*p
        halo(X,132,58*p,49,'#ffb13bad')
        for(let i=0;i<18;i++){
          const x=X+18*rnd()-9,y=119+22*rnd()
          line([x-6,y,x+7,y],'#ffd7877a',.9)
        }
      }
      // Ledger and candle on the near side of the post-office counter.
      for(let j=0;j<3;j++){
        const x=.083*W+j*3,y=169-j*10*k
        g.save();g.translate(x,y);g.rotate(-.13+j*.085);g.scale(k,k)
        box(-35,-5,70,12,j%2?'#4b2530':dark)
        box(-30,-3,65,7,'#d5a669')
        line([-30,2,35,2],wooden,.7);line([-30,-1,35,-1],wooden,.6)
        poly([-35,-5,-19,-13,45,-13,35,-5],j%2?'#864431':tint,ink,.8)
        line([-17,-12,-26,-5,-26,4],honey,1)
        g.restore()
      }
      const candle=W*.20
      oval(candle,147,15*k,4.6*k,ink);oval(candle,145,14*k,4*k,honey)
      box(candle-5*k,121,10*k,24,grad(candle-5*k,0,candle+5*k,0,'#c67433','#fff1a7','#f4983e'))
      oval(candle,121,5*k,2,warm);halo(candle,112,42*k,48,'#ffc13ba2')
      pen([[candle,121],[candle-8*k,116,candle,111,candle,102],[candle+1,111,candle+9*k,116,candle,121]],warm)
      // Open letter, four return seals, a brush and the nightkeeper's stamp.
      g.save();g.translate(.64*W,155);g.rotate(-.13);g.scale(Math.min(W/542,1.25),k)
      poly([-68,-20,47,-25,72,23,-65,22],'#2e182370')
      poly([-70,-24,48,-26,66,19,-67,21],grad(-70,0,65,0,'#b67c4c','#ffdf8a','#ffd683','#df9854'),'#653229',1.2)
      poly([-53,-28,49,-25,61,18,-40,23],grad(-40,-27,-14,20,'#f4ce81','#ffeeb5','#eebe70'),'#86542d',1.1)
      line([-42,-25,-12,20],'#bb844473',1.2)
      for(let i=0;i<4;i++){
        const x=-29+i*17,y=-16+Math.cos(i)*2
        oval(x,y,5.5,4.9,silk[i][0]);oval(x,y,4,3.5,'#f5d287')
        star(x,y,2.7,silk[i][1])
      }
      for(let i=0;i<3;i++){
        const y=-5+i*5
        pen([[-23,y],[-6,y+1,-10,y-3,-1,y],[6,y+1,9,y-3,12+i*7,y]],null,'#67412e85',.85)
      }
      oval(42,7,10,8,'#6d2429');oval(42,6,9,7,'#b63226');oval(42,5,6,5,'#87262a')
      star(42,5,4.5,'#e78145')
      line([-24,10,64,-14],'#8a4528',3)
      line([-22,9,62,-14],'#fbc776',.8);line([-22,9,-17,8],ink,3.8)
      pen([[-22,8],[-29,7,-30,13,-35,13],[-29,15,-24,13,-22,10]],ink)
      g.restore()
      cup(W*.307,155,k,true);cup(W*.438,167,k,false)
      g.save();g.translate(W*.84,159);g.scale(k,k)
      oval(5,3,22,6,'#22101e96')
      box(-14,-9,28,12,wooden);box(-13,-6,26,6,'#bc3b28')
      box(-14,-11,28,4,honey)
      pen([[-10,-11],[-2,-15,-6,-21,-8,-25],[-12,-37,12,-37,8,-25],[6,-21,2,-15,10,-11]],
        grad(-10,0,10,0,'#6f3028','#e88749','#6d2827','#402335'),ink,1.3)
      oval(0,-28,7,5,golden);oval(0,-28,5,3.5,tint);star(-1,-29,2.6,warm)
      g.restore()
    }
    function skylines(){
      // Four separate silhouettes behind the festival roofs. The flukes, stepped
      // eaves, clock and orrery are also visible on the battlefield capitals.
      for(let i=0;i<4;i++){
        const x=W*[.095,.24,.46,.839][i],y=[69,63,61,59][i]
        const hue=silk[i][1],scale=Math.min(1.1,W/528)
        halo(x,y,46*scale,54*scale,hue+'6d')
        g.save();g.translate(x,y);g.scale(scale,scale)
        for(let j=-1;j<=1;j++){
          const X=j*20,Y=14*Math.abs(j)
          box(X-8,Y,16,43,'#14233d')
          box(X-6,Y,5,39,'#2c3c55')
          for(let q=0;q<3;q++)for(let u=-1;u<=1;u++)box(X+u*4-1,Y+5+q*7,1.8,3.2,q%2?warm:hue)
        }
        if(!i){
          for(let j=-1;j<=1;j++){
            const X=j*20,Y=14*Math.abs(j),r=j?10:14
            oval(X,Y,r,r,'#14254b');oval(X-2,Y-1,r*.76,r*.91,'#29517a')
            box(X-r,Y,2*r,3,golden)
            for(let s of [-1,1])pen([[X,Y-r],[X+s*r*.48,Y-.5*r,X+s*r*.48,Y]],null,honey,.7)
          }
          pen([[-13,-27],[-4,-26,0,-22,0,-17],[2,-25,8,-24,14,-27],[8,-19,3,-16,0,-13],[-6,-18,-9,-20,-13,-27]],honey)
        }else if(i===1){
          for(let j=0;j<4;j++)roof(0,15-j*9,27-j*4,9)
          line([0,-18,0,-29],honey,1.2);star(0,-29,3,warm)
        }else if(i===2){
          for(let j=-1;j<=1;j++)poly([j*20-11,15*Math.abs(j),j*20,-19+18*Math.abs(j),j*20+11,15*Math.abs(j)],'#7d3643',ink,1)
          box(-12,0,24,22,'#332740');oval(0,6,9,9,golden);oval(0,6,7,7,warm)
          line([0,1,0,6,4,8],wooden,1.4)
        }else{
          for(let s of [-1,1]){
            box(s*17-5,-6,10,32,'#302551')
            poly([s*17-7,-6,s*17,-31,s*17+7,-6],'#4e3679',honey,.8)
            star(s*17,-31,3,warm)
          }
          oval(0,-7,10,10,'#9463b3')
          for(let r of [-.65,.55]){
            g.beginPath();g.ellipse(0,-7,15,5,r,0,pi*2);g.lineWidth=1.2;g.strokeStyle=honey;g.stroke()
          }
        }
        g.restore()
      }
    }
    function bridge(){
      const x=W*.252,w=W*.219,k=Math.min(1.15,W/446)
      g.save();g.translate(x,119)
      const y=t=>-5-34*k*(1-t*t)
      const wall=[]
      for(let j=-30;j<=30;j++)wall.push(j*w/30,y(j/30))
      wall.push(w,7,w*.63,7)
      for(let j=20;j>=-20;j--)wall.push(w*.63*Math.sin(j*pi/40),6-34*k*Math.cos(j*pi/40))
      wall.push(-w,7)
      poly(wall,grad(0,-34,0,7,'#372e3b','#473341','#101b31'),night,1)
      const rim=[]
      for(let j=-20;j<=20;j++){
        const a=j*pi/40,X=w*.63*Math.sin(a),Y=6-34*k*Math.cos(a)
        rim.push(X,Y)
        if(j%2===0)line([X,Y,X*1.09,Y-5*k],'#c17c52',1)
      }
      line(rim,'#b26441',1.8)
      for(let j=-12;j<=12;j++){
        const X=w*j/12,Y=y(j/12)
        line([X,Y,X,Y-7*k],'#15172c',2*k)
        if(j%4===0){
          line([X,Y-3,X,Y-15*k],wooden,2.5*k)
          lamp(X,Y-15*k,3*k)
        }else{
          const h=(6+rnd()*5)*k
          oval(X+3,Y-h,1.7*k,1.85*k,ink)
          poly([X+1,Y-h+2,X+5,Y-h+2,X+6,Y,X,Y],ink)
        }
      }
      const rail=wall.slice(0,122)
      line(rail,'#251d31',3)
      line(rail.map((p,i)=>i%2?p-4*k:p),'#be7559',1.2)
      line(rail.map((p,i)=>i%2?p-7*k:p),'#e9965a',1.2)
      g.restore()
    }
    function willow(){
      const width=Math.min(94,W*.145)
      pen([[0,32],[10,8,width*.65,13,width,3],[width*.65,9,9,0,0,18]],'#0a1024')
      for(let j=0;j<9;j++){
        const t=j/9,x=width*t,y=22-15*Math.sqrt(t)
        const h=(30+8*Math.cos(j*4))*(1-.68*t)
        pen([[x,y],[x+9,y+h*.4,x-2,y+h]],null,'#0a1626',.84)
        for(let i=0;i<7;i++){
          const k=i/7,X=x+Math.sin(k*pi)*4,Y=y+k*h,side=i%2?1:-1
          pen([[X,Y],[X+side*5,Y+3,X+side*3,Y+8],[X,Y+5,X,Y]],i%3?'#0d1c2c':'#193642')
        }
      }
    }
    function festival(){
      sky();skylines();town();river()
      for(let i=0;i<6;i++)festoon(i*W/6,77,(i+1)*W/6,78,2.8,7)
      bridge()
      for(let j=0;j<4;j++){
        const n=[6,5,5,3][j]
        for(let i=0;i<n;i++){
          const x=(i+.29+rnd()*.51)/n*W*(.624-j*.036),y=[128,143,158,176][j]+rnd()*9
          const size=(.45+.15*j+Math.cos(i*7+j*11)*.08)*Math.min(1.26,W/455)
          lamps.push([x,y,size])
          halo(x,y,13*size,20*size,'#ffd16a60')
        }
      }
      for(let i=0;i<43;i++){
        const y=120+rnd()*72
        water.push([rnd()*W*.53,y,3+rnd()*10])
      }
      poly([W*.495,200,W*.63,161,W*.772,135,W,113,W,200],grad(0,126,0,198,'#664458','#3d3044','#151b30'))
      for(let i=0;i<8;i++){
        const x=W*(.51+i*.049),y=198-(x-W*.51)*.24
        line([x,y,W,Math.min(194,y+13)],'#221a32',1.5)
      }
      // Backlit crowd along the quay.
      for(let i=0;i<32;i++){
        const x=W*(.6+.4*rnd()),y=138+rnd()*18,r=2+rnd()*3
        oval(x,y-r*5,r,r*1.16,ink)
        pen([[x-1.9*r,y],[x-1.4*r,y-r*5,x+1.4*r,y-r*5,x+1.8*r,y]],ink)
      }
      const q=Math.min(1.19,W/311),x=W*.668,y=179-92*q
      halo(x+19*q,y+17*q,77*q,80*q,'#ffab48b5')
      halo(x+23*q,y+23*q,43*q,41*q,'#ffc24d8e')
      oval(x+19*q,182,58*q,6*q,'#0b1126b5')
      woman(x,y,q,true,false);woman(x+48*q,y+1,q,false,false)
      bunnies.push([x-64*q,y-18*q,q,1,y-42*q])
      halo(x-64*q,y-18*q,62*q,57*q,'#ffad49af')
      // A dark roof over the near bank frames the high lantern.
      const end=W*.91
      poly([end-16,0,W,0,W,25,end,12,end-15,5],'#0a1427')
      line([end-16,3,end,11,W,23],golden,1.5)
      for(let i=0;i<3;i++){
        const x=end+i*W*.032,y=28+i*7
        line([x,9+i*4,x,y],ink,1.6);lamp(x,y,7-i*.7)
      }
      for(let i=0;i<6;i++){
        const X=i<3?W*.48+i*W*.044:W*(.889+(i-3)*.056),Y=i<3?204-i*10:165-i*4
        box(X-4,Y-22,8,26,night);box(X-4,Y-22,2,24,'#65413b')
        oval(X,Y-22,4,1.9,golden)
        if(i%3!==2){
          const dx=W*(i<3?.044:.056)
          pen([[X,Y-16],[X+dx*.45,Y-8,X+dx,Y-(i<3?26:20)]],null,night,2.8)
        }
      }
      willow()
    }
    if(ending===0)counter();else festival()
    // A wash of pigment and gilded corners tie the paintings to the atlas.
    box(0,0,W,200,grad(0,0,W,0,'#08081974','#100c2100','#100c2100','#100c2100','#0808197c'))
    box(0,160,W,40,grad(0,160,0,200,'#0c142800','#0a1026b5'))
    for(let i=0;i<740;i++){
      const x=W*rnd(),y=200*rnd()
      line([x,y,x+.5+rnd()*3,y-.3],i%2?'#ffdb9a21':'#100f232a',.34+rnd()*.52)
    }
    for(let [pad,width,t] of [[1,2,'#34212b'],[2.5,1.4,golden],[5,.5,'#ffd6926e']]){
      g.lineWidth=width;g.strokeStyle=t;g.strokeRect(pad,pad,W-2*pad,200-2*pad)
    }
    for(let x of [0,W])for(let y of [0,200]){
      g.save();g.translate(x,y);g.scale(x?-1:1,y?-1:1)
      poly([0,0,23,0,11,5,5,11,0,23],'#5c3a2b',honey,.75)
      line([1,19,6,6,19,1],warm,.8);star(6,6,2.8,honey)
      g.restore()
    }
    for(let i=0;i<19;i++)dust.push([10+rnd()*(W-20),rnd()*92+17,rnd()*.8+.27])
    return {bunnies,steam,lamps,water,dust}
  }
  return function drawLetterFinale(g,w,h,ending,hero,t=0){
    if(!(w>0&&h>0))return
    const W=200*w/h
    const ratio=Math.max(1,Math.min(3,g.canvas.width/w))
    const id=[w,h,ratio,ending,hero].join('/')
    if(!records.has(id)){
      const tile=buffer(g,w*ratio,h*ratio),bg=tile.getContext('2d')
      bg.scale(tile.width/W,tile.height/200)
      const details=scene(bg,W,ending,hero)
      if(records.size>=2)records.delete(records.keys().next().value)
      records.set(id,{tile,...details})
    }
    const {tile,bunnies,steam,lamps,water,dust}=records.get(id)
    const {line,pen,oval}=brush(g)
    g.save();g.scale(h/200,h/200);g.lineCap=g.lineJoin='round'
    g.drawImage(tile,0,0,W,200)
    g.beginPath();g.rect(5,5,W-10,190);g.clip()
    for(let [x,y,k,s,anchor] of bunnies){
      const a=.072*Math.sin(t*1.27+x),cx=x+Math.sin(a)*(y-anchor),cy=y+Math.sin(t*1.58+x)*.9
      line([x,anchor,cx,cy-6*k],honey,.85)
      g.save();g.translate(cx,cy);g.rotate(-a);g.scale(k*s,k)
      sprite(g,'rabbit',42,rabbit);g.restore()
    }
    for(let [x,y,k] of steam){
      for(let j=0;j<2;j++){
        const a=3.2*Math.sin(t*1.4+x+j*2)
        g.save();g.translate(x+j*5*k,y);g.scale(k,k)
        pen([[0,0],[-7+a,-6,5,-10,a,-16],[a-3,-19,a-2,-22,a*1.4,-25]],null,'#fff2c680',1.25-j*.4)
        g.restore()
      }
    }
    for(let [x,y,len] of water){
      const dx=Math.sin(t*1.58+x)*2.8
      line([x+dx,y,x+dx+len,y+.35*Math.cos(x+t)],'#ffce7377',.85)
    }
    for(let [x,y,k] of lamps){
      const cx=x+Math.sin(x+t*.72)*3,cy=y+Math.cos(x+t*1.7)*1.2
      g.save();g.translate(cx,cy);g.scale(k,k)
      sprite(g,'lamp',25,floating)
      for(let i=0;i<4;i++){
        const dx=Math.sin(i+t*2+x)*1.5
        line([dx+i-6,4+i*2,dx+6-i,4+i*2],i%2?'#ff843ca0':'#ffe475c5',1)
      }
      g.restore()
    }
    for(let [x,y,r] of dust)oval(x+Math.sin(t+x)*4,y+Math.sin(.7*t+y)*5,r,r,'#ffe9a8af')
    g.restore()
  }
})()
