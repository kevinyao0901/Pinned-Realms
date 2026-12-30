// Firelit vignettes, drawn in a 160-square coordinate system.
function drawCampToken(g,hero,night){
  const id=hero*2+night,tau=Math.PI*2,ink='#28162a',bark='#73351e',gold='#ffd27e',light='#fff9cf'
  function blend(m,c){c.forEach((v,i)=>m.addColorStop(i/(c.length-1),v));return m}
  function grad(x,y,u,v,...c){return blend(g.createLinearGradient(x,y,u,v),c)}
  function glow(x,y,r,...c){return blend(g.createRadialGradient(x,y,0,x,y,r),c)}
  function finish(fill,stroke,w=1){
    if(fill){g.fillStyle=fill;g.fill()}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}
  }
  function oval(x,y,w,h,c,s,r){
    g.beginPath();g.ellipse(x,y,w,h,0,0,tau);finish(c,s,r)
  }
  function path(a,c,s,w){
    g.beginPath();g.moveTo(a[0],a[1])
    for(let i=2;i<a.length;){
      const p=a[i++]
      if(typeof p==='number')g.lineTo(p,a[i++])
      else if(p.length===4)g.quadraticCurveTo(...p)
      else g.bezierCurveTo(...p)
    }
    if(c)g.closePath()
    finish(c,s,w)
  }
  function line(a,c,w){path(a,null,c,w)}
  function at(x,y,a,k,draw){
    g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);draw();g.restore()
  }
  function star(x,y,k,c=light){
    path([x,y-k,x+1.5,y-1.5,x+k*.85,y,x+1.5,y+1.5,x,y+k,x-1.5,y+1.5,x-k*.85,y,x-1.5,y-1.5],c)
  }
  const brass=()=>grad(32,30,122,123,'#9f5122','#ffdb82','#fff6bd','#c4722f','#733218','#ffc16a','#fff3ac')
  const silver=()=>grad(25,70,115,87,'#696280','#a8c7de','#fffceb','#bdcde3','#7184ac','#374971','#e7fbff')
  const paper=()=>grad(53,45,86,111,'#ffecb6','#fffbdf','#edc17f','#b66e43')
  function steam(x,y,k){
    at(x,y,-.13,k,()=>path([0,0,[-20,-14,9,-20,-1,-36],[16,-22,-9,-16,0,0]],grad(0,-38,0,0,'#fff9be29','#fffadbeb','#ffd77e90')))
  }
  function bowl(){
    for(let i=0;i<3;i++)steam(52+i*17,64-i%2*3,i%2?1.2:.77)
    for(let i=0;i<2;i++){
      const x=103+i*13
      line([72,73,x,27+i*7],ink,5)
      line([72,73,x,27+i*7],gold,2.5)
    }
    oval(68,111,20,5,'#206483',gold,2)
    path([24,68,[35,122,101,122,111,68]],grad(30,68,102,90,'#114466','#42bad0','#137899','#133763'),ink,2)
    oval(67.5,68,44,14,'#ffedb4',bark,2)
    oval(68,69,39,10,grad(60,57,67,80,'#9a3e17','#ed8728','#ffdb72'),bark,1)
    for(let i=0;i<3;i++)line([40,68+i*3,[51,58+i*3,57,77+i*3,75,65+i*3],[85,59+i*3,93,70+i*3,98,69+i*3]],light,1.8)
    for(const [x,y] of [[44,70],[63,68],[87,72],[95,65]])oval(x,y,4,2,'#64883d','#bce672',1)
    line([31,84,[60,98,104,84]],gold,2)
    path([68,104,[65,96,55,99,54,92],[64,90,66,93,68,96],[71,92,77,90,82,91],[81,99,71,95,68,104]],light)
    for(const [x,y] of [[109,78],[91,95],[117,100],[102,117]]){
      oval(x,y+2,13,13,'#ae5728',ink,1.5)
      oval(x,y,13,13,grad(x-9,y-9,x+9,y+9,light,gold,'#df8429','#ffda73'),bark,1.3)
      oval(x,y,10,10,null,bark,1.1)
      path([x-4,y-4,x+4,y-4,x+4,y+4,x-4,y+4],bark,light,1.2)
    }
    star(116,68,7)
  }
  function crossing(){
    const water=grad(60,66,52,138,'#58e0de','#21849b','#134066','#0e1d49')
    path([12,74,[56,59,91,83,147,65],148,151,12,151],water)
    path([18,48,[71,59,107,36,141,40],137,51,[103,56,64,77,18,61]],'#996137',ink,2)
    path([18,60,[64,73,97,54,138,50],132,73,[80,96,34,82,18,69]],grad(80,50,80,85,'#eca55c','#ab5837','#4b2634'),ink,2)
    line([21,49,[80,59,96,42,139,40]],light,2)
    line([28,68,[77,76,100,61,133,58]],'#fec580',1.5)
    for(let j=0;j<5;j++){
      const x=32+j*23
      line([x,56-j*j*.67,x+5,63-j*j*.79],ink,2)
      oval(x+8,72-j*j*.62,1.6,1.6,gold)
    }
    path([19,75,[60,86,83,69,110,77],[127,82,141,70,150,73],149,146,10,149],water)
    for(let k=1;k<=3;k++){
      const r=k*16
      oval(80,86,r,r*.31,null,'#b4faf5',1.5)
      oval(80,86,r-3,r*.31-.7,null,'#ffffff66',.8)
    }
    path([32,117,[45,104,62,108,70,114],[86,100,105,104,116,108],[105,119,91,119,80,117],[83,125,91,132,100,137],66,142,[61,132,61,127,64,121],[46,124,38,121,32,117]],grad(64,106,72,135,'#9efaff','#388bd5','#133f83'),ink,2)
    line([36,116,[53,106,64,112,70,116],[85,102,103,105,112,108]],'#d9ffff',2)
    for(let i=0;i<3;i++){
      const x=57+i*21,y=39-(i-1)*7
      line([x-2,y+3,x+2,y-4],gold,3)
    }
    star(79,83,7);star(122,85,4)
  }
  function chestnut(){
    for(const [x,y,a] of [[48,86,-.2],[75,85,0],[96,88,.25],[116,84,.5]])at(x,y,a,.86,()=>{
      path([0,40,[-22,33,-17,13,-3,-10],[1,2,8,2,6,-22],[31,16,21,39,0,40]],grad(0,-21,0,42,'#ff8e26','#e74122','#70203b'))
      path([-1,37,[-16,24,0,19,3,-1],[16,22,11,31,-1,37]],'#ffdc58')
    })
    at(82,78,.79,1,()=>{
      path([-9,28,-6,-51,0,-68,7,-50,10,28],silver(),ink,2)
      path([0,-64,7,-50,10,28,0,28],'#6b89b0')
      line([0,-64,0,24],light,1)
      path([-26,20,0,24,26,20,22,29,0,34,-22,29],brass(),ink,2)
      path([-5,32,5,32,6,60,-6,60],'#863329',ink,2)
      for(let i=0;i<4;i++)line([-4,33+i*6,4,39+i*6],gold,2)
      oval(0,61,7,6,gold,bark,2)
      oval(0,27,6,6,'#a7edff',bark,2)
    })
    at(60,60,-.28,1,()=>{
      path([-25,12,[-35,-11,-8,-14,0,-30],[7,-13,30,-11,26,11],[23,31,-20,31,-25,12]],glow(-9,-6,31,'#e08e43','#933c1b','#4b1b23'),ink,2.5)
      path([-24,14,[-6,7,6,9,25,13],[21,31,-20,31,-24,14]],'#d78d50',bark,1)
      path([-22,-6,[-9,-18,3,-12,17,6],[2,-1,-14,-3,-22,-6]],'#ffe384',bark,1)
      line([-18,0,[-20,4,-17,9]],'#ffdc91',3)
      line([13,-9,[20,-4,20,1]],gold,1.3)
    })
    star(93,67,10)
    line([34,43,28,36],gold,2);line([39,37,36,27],gold,2)
  }
  function bracer(){
    at(78,75,.47,1,()=>{
      path([-30,-42,[0,-56,30,-42],40,42,[1,61,-40,42]],silver(),ink,2.5)
      for(const x of [-23,20])line([x,-41,x*1.4,43],'#3d5072',2)
      for(const [y,s,w] of [[-44,-1,32],[39,1,42]]){
        path([-w,y,[0,y+13*s,w,y],w,y+9,[0,y+13*s+9,-w,y+9]],brass(),bark,1.8)
        for(const side of [-1,1])oval(side*(w-6),y+4+s*2,1.8,1.8,light,bark,.9)
      }
      for(const [x,y,a] of [[-4,-17,-.25],[4,2,.12],[-3,20,-.12]])at(x,y,a,1,()=>{
        path([-24,-12,20,-12,26,-5,24,12,-24,12],paper(),bark,1.4)
        path([19,-11,17,-4,25,-5],gold,bark,1)
        if(y!==20)for(let j=-5;j<=6;j+=5)line([-18,j,11-(j+5)%6,j],'#b7713b',1.7)
        else oval(-15,-4,3,3,'#c73b48',bark,1)
      })
    })
    for(let k=0;k<3;k++)path([91,114,[106,112,118,92+k*10,139-k*5,66+k*19],[138,105+k*8,111,126,91,122]],grad(125,94,104,120,'#fffbf3','#caedff','#787caa'),ink,1.4)
    star(91,114,7);star(62,30,6)
  }
  function print(){
    at(77,79,-.18,1,()=>{
      path([-41,-43,22,-43,39,-29,39,39,-41,39],paper(),bark,2)
      path([22,-43,23,-27,39,-29],gold,bark,1)
      for(let i=0;i<4;i++)line([-31,-31+i*9,11-i*4,-31+i*9],'#994435',i===0?3:1.4)
      for(let j=0;j<2;j++)for(let i=0;i<5;i++){
        const x=i*13-33,y=j*15+4
        path([x,y,x+11,y,x+11,y+13,x,y+13],'#452c43',ink,1.5)
        path([x,y,x+11,y,x+11,y+10,x,y+10],grad(x,y,x+11,y+10,'#f3d6ab','#aa9290','#5b5571'),ink,1)
        line([x+2,y+2,x+8,y+2],light,1)
      }
    })
    path([73,85,[73,47,92,26,125,29],117,42,108,43,115,46,108,56,99,57,103,60,[94,75,80,75,73,85]],grad(71,42,108,69,'#ffbd91','#d9354b','#780f39'),ink,2)
    line([62,101,[92,46,107,43,119,33]],gold,2.4)
    for(let i=0;i<3;i++)line([80+i*7,71-9*i,82+i*7,53-8*i],'#ffae7e',1.5)
    oval(109,106,17,15,glow(103,99,23,'#fa6354','#b4183b','#600c27'),ink,2)
    oval(109,106,12,11,null,'#ffd387',1.4)
    star(109,106,7,gold)
  }
  function tea(){
    steam(69,63,1.1);steam(85,62,.83)
    oval(79,110,54,15,paper(),ink,2)
    oval(79,107,47,11,null,bark,1.5)
    oval(77,107,34,9,'#84515b')
    oval(113,81,19,16,null,ink,10)
    oval(113,81,19,16,null,light,6)
    oval(113,81,19,16,null,gold,2)
    path([33,65,[35,93,43,111,74,111],[105,111,108,88,111,65]],grad(34,67,108,81,'#bf7170','#ffe5cc','#ffffee','#efc0a0','#9e5458'),ink,2)
    oval(72,65,39,12,'#fff5ce',bark,2.3)
    oval(72,66,34,8,grad(70,57,71,76,'#521426','#a73813','#ffb749'),bark,1)
    line([45,67,[48,64,58,64]],'#ffde84',1.8)
    line([38,78,[72,90,107,78]],'#ce7c3e',2)
    path([69,97,[58,86,53,89,48,91],[57,99,63,100,69,97]],'#3b6653')
    path([76,97,[83,86,93,88,96,89],[91,96,83,99,76,97]],'#517b4d')
    for(let k=0;k<5;k++)at(72,94,k*tau/5,1,()=>oval(0,-5,5,6,'#cb354b','#962133',1))
    oval(72,94,4,4,'#8f1334',gold,1.3)
    star(108,64,7)
  }
  function moon(){
    const halo=glow(70,69,67,'#ffcb615c','#ffa84300')
    oval(70,69,67,67,halo)
    path([88,26,[13,24,12,120,76,124],[101,126,119,113,128,87],[108,106,76,102,72,81],[66,61,81,58,87,49],83,32,72,45,54,42,50,47,[55,35,72,30,88,26]],grad(46,35,85,123,'#fffad0','#ffd464','#f79538','#ffdf8e'),bark,2)
    path([50,69,49,33,66,45,[74,43,83,45],99,31,98,63,[96,83,59,92,50,69]],grad(70,44,82,80,'#fff7b4','#ffb844'),bark,1.8)
    path([53,42,55,53,61,48],'#d55d57');path([94,41,86,48,94,52],'#d55d57')
    for(let k=0;k<2;k++)line([56+24*k,59,[62+24*k,65,69+24*k,59]],bark,2.3)
    path([71,65,77,65,74,69],'#a93f37')
    line([68,70,[71,73,74,68],[76,73,80,70]],bark,1.3)
    line([72,116,[102,125,138,100,123,75],[111,58,98,81,111,84]],bark,10)
    line([72,116,[102,125,138,100,123,75],[111,58,98,81,111,84]],gold,6.4)
    star(104,60,7);star(85,91,9)
  }
  function double(){
    path([53,88,45,121,104,125,98,87],grad(44,95,103,117,'#5f41a2','#bb92fc','#402765'),ink,2)
    line([101,101,120,73],ink,11);line([101,101,120,73],gold,7)
    oval(120,72,6,6,gold,bark,1.4)
    line([52,100,37,109],gold,7)
    path([33,67,36,29,59,44,[70,40,84,44],106,27,109,69,[108,101,32,101,33,67]],grad(28,61,115,51,'#bc6730','#f3c56f','#ffdc8c','#c87233'),ink,2)
    for(const x of [41,61,80,98])line([x,46,x+2,83],'#a460324f',1.5)
    path([41,41,44,56,53,49],'#75353c');path([101,40,90,49,100,54],'#75353c')
    for(const x of [55,87]){
      oval(x,65,7,7,'#453054',bark,1.5)
      oval(x-2,63,2,2,light)
      const side=x<71?-1:1
      line([x+14*side,71,x+10*side,70],'#e77d4e',2)
    }
    line([64,75,[66,80,71,74],[76,80,78,73]],bark,2)
    path([68,70,74,70,71,74],ink)
    const scarf=grad(65,85,84,121,'#8afbf8','#00a3c3','#184f8b')
    path([44,81,[69,93,100,85,124,90],139,82,143,99,[117,113,67,92,40,97]],scarf,ink,1.8)
    path([97,82,[72,87,62,108,33,99],22,115,[51,133,78,99,106,97]],scarf,ink,1.8)
    line([40,104,32,117],gold,2.3)
    star(94,94,9)
  }
  g.save()
  g.lineCap=g.lineJoin='round'
  const colors=['#986333','#09657f','#a94523','#654975','#992f4b','#85524b','#674090','#592b83']
  oval(80,80,72,72,'#281425',ink,3)
  oval(80,80,70,70,brass())
  oval(80,80,66,66,glow(76,76,72,colors[id],colors[id],'#151733'),ink,2)
  g.save()
  g.beginPath();g.arc(80,80,65,0,tau);g.clip()
  for(const [x,y,r] of [[35,47,4],[91,22,2],[118,47,5],[56,30,2],[27,92,3],[113,124,3],[82,126,3],[130,75,2],[47,114,4]])star(x,y,r,gold)
  ;[bowl,crossing,chestnut,bracer,print,tea,moon,double][id]()
  g.restore()
  oval(80,80,64,64,null,'#ffdb8a95',1)
  for(let k=0;k<4;k++)at(80,80,k*tau/4,1,()=>{
    path([-10,-69,0,-76,10,-69,0,-63],brass(),bark,1)
    path([-4,-69,0,-73,4,-69,0,-65],colors[id],light,1)
  })
  star(32,31,6)
  g.restore()
}
