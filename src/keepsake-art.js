// 240 x 240 design space. The caller owns the backing scale and backdrop.
function drawHarborKeepsake(g,hero){
  const tau=Math.PI*2,ink='#221c32',umber='#552b24',ice='#243956',milk='#fffce3'
  function linear(x,y,u,v,...colors){
    const m=g.createLinearGradient(x,y,u,v)
    colors.forEach((c,i)=>m.addColorStop(i/(colors.length-1),c))
    return m
  }
  function metal(x,y,u,v,silver=false){
    return silver
      ?linear(x,y,u,v,'#607394','#dafcff','#ffffff','#94adce','#53618b','#e1f7ff','#7989ab')
      :linear(x,y,u,v,'#b36828','#ffde84','#fffbcb','#e29739','#944119','#ffce5a','#fff3ac','#ac5026')
  }
  function paint(fill,stroke,width=1){
    if(fill){g.fillStyle=fill;g.fill()}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
  }
  // Plain pairs are corners. Arrays describe a quadratic or cubic segment.
  function path(a,fill,stroke,width){
    g.beginPath()
    g.moveTo(a[0],a[1])
    for(let i=2;i<a.length;){
      const p=a[i++]
      if(typeof p==='number')g.lineTo(p,a[i++])
      else if(p.length===4)g.quadraticCurveTo(...p)
      else g.bezierCurveTo(...p)
    }
    if(fill)g.closePath()
    paint(fill,stroke,width)
  }
  function line(a,color,width=1){path(a,null,color,width)}
  function oval(x,y,r,h,fill,stroke,width){
    g.beginPath()
    g.ellipse(x,y,r,h,0,0,tau)
    paint(fill,stroke,width)
  }
  function pair(draw){
    for(const s of [1,-1]){g.save();g.scale(s,1);draw(s);g.restore()}
  }
  function glint(x,y,r){
    path([x,y-r,x+r*.15,y-r*.16,x+r*.78,y,x+r*.15,y+r*.16,
      x,y+r,x-r*.15,y+r*.16,x-r*.78,y,x-r*.15,y-r*.16],milk)
  }
  function pearl(x,y,r){
    const m=g.createRadialGradient(x-r*.32,y-r*.4,0,x,y,r)
    m.addColorStop(0,'#ffffff');m.addColorStop(.36,'#fff7d6')
    m.addColorStop(.64,'#efd8cb');m.addColorStop(.87,'#9a7893');m.addColorStop(1,'#ffd49f')
    oval(x,y,r,r,m,umber,Math.max(.8,r*.13))
    oval(x-r*.38,y-r*.41,r*.24,r*.17,'#fff')
  }
  const sapphire=['#111a65','#0643ac','#068edb','#4cfbff','#cffaff']
  const ruby=['#470e2b','#990532','#df133d','#ff5460','#ffb594']
  const violet=['#300e6b','#5120a8','#ab52ec','#f1a1fc','#ffe6ff']
  // A rose cut with separate crown and girdle facets, beneath a polished table.
  function jewel(x,y,w,h,palette){
    g.save();g.translate(x,y);g.scale(w/50,h/50)
    const [dark,base,body,fire,light]=palette
    oval(0,0,50,50,dark)
    const points=(i,r)=>[r*Math.cos(i*tau/12),r*Math.sin(i*tau/12)]
    const table=[]
    for(let i=0;i<12;i++){
      const p=points(i,49),q=points(i+1,49),a=points(i-.5,31),b=points(i+.5,31)
      path([...p,...q,...b],palette[[2,3,2,1,0,1,3,4,3,2,1,1][i]])
      path([...a,...p,...b],palette[[1,0,1,3,2,3,2,1,2,4,2,0][i]])
      table.push(...a)
    }
    path(table,linear(-8,-32,12,35,fire,body,base,dark,body,fire),'#ffffff42',.65)
    path([-31,-6,-23,-21,-8,-30,22,-21,[3,-22,-13,-18,-31,-6]],'#ffffff28')
    path([-25,17,[4,23,22,7,30,-6],23,22,8,30,-9,30],'#ffffff14')
    path([-26,19,-10,28,8,28,21,19,[0,32,-26,19]],fire)
    line([-44,-8,[-39,-38,-10,-44]],light,2)
    oval(-17,-23,10,4.6,'#ffffff8a')
    oval(-22,-24,4.4,2.8,'#fffbdc')
    oval(-7,-29,2,1.6,milk)
    glint(21,31,8)
    g.restore()
  }
  function chain(x,y,u,v,bow,links,silver=false){
    const point=t=>[x+(u-x)*t,y+(v-y)*t+4*bow*t*(1-t)]
    for(let i=0;i<links;i++){
      const [a,b]=point(i/links),[c,d]=point((i+1)/links)
      const w=Math.hypot(a-c,b-d)/2+1.4,h=i%2?1.3:2.7
      g.save();g.translate((a+c)/2,(b+d)/2);g.rotate(Math.atan2(d-b,c-a))
      oval(0,0,w,h,null,silver?ice:umber,3.1)
      oval(0,0,w,h,null,metal(0,-3,0,3,silver),1.65)
      g.restore()
    }
  }
  function fluke(){
    g.translate(6,0);g.rotate(-.12)
    // Rolled gold follows the two upturned tips of the blue glass.
    const tail=[0,-25,[24,-86,71,-63,103,-85],[97,-14,76,8,42,13],
      [29,15,15,28,17,55],-17,55,[-15,28,-29,15,-42,13],
      [-76,8,-97,-14,-103,-85],[-71,-63,-24,-86,0,-25]]
    g.save();g.translate(0,4);path(tail,'#714023',ink,9);g.restore()
    path(tail,linear(0,-85,0,52,'#bcfffc','#199edd','#0c54bf','#082571','#136ed3','#50e8ff'),ink,8)
    path(tail,null,metal(-91,-67,85,10),5)
    pair(()=>{
      path([4,-13,[30,-69,72,-54,95,-74],[78,-28,30,-50,4,-13]],'#8bf6ff88')
      path([9,7,[41,-21,82,-17,95,-67],[79,-7,39,-6,9,7]],'#43cfff93')
      path([7,37,[7,0,52,0,79,-19],[47,14,24,3,7,37]],'#04175580')
      line([6,-15,[32,-72,69,-51,96,-74]],'#e4ffff',2.7)
      line([7,24,[20,-1,38,1,60,-12],[84,-25,72,-44,59,-36],
        [47,-28,61,-17,66,-27],[69,-34,60,-34,61,-29]],'#071f68',4.3)
      line([7,24,[20,-1,38,1,60,-12],[84,-25,72,-44,59,-36],
        [47,-28,61,-17,66,-27],[69,-34,60,-34,61,-29]],'#fce6a0',1.8)
      line([12,3,[20,-21,36,-26,48,-26],[56,-26,55,-18,47,-19]],'#a3fcff',1.6)
      line([80,-36,[89,-44,93,-58]],'#efffff',1.6)
      for(const [x,y,r] of [[31,-34,2.1],[39,-38,1.3],[50,-40,1.5],[34,-7,1.4],[76,-40,1.2]])
        oval(x,y,r,r,'#efffff')
    })
    path([0,-21,6,2,0,22,-6,2],metal(0,-21,0,20),ice,1.8)
    line([-2,4,0,-14],'#fff',1.4)
    glint(-60,-52,12);glint(27,-40,7)
    // The ferry's sail and double wake are stamped into the swivel seal.
    const rim=metal(-25,22,22,83)
    oval(0,89,8.5,12,null,ink,7);oval(0,89,8.5,12,null,metal(-9,82,8,97),4.3)
    oval(0,54,33,33,rim,ink,3.6)
    oval(0,54,28,28,'#7c411a',milk,1)
    oval(0,54,25.4,25.4,linear(0,29,0,79,'#102678','#0754aa','#29c7d6'),'#f6b95d',1.5)
    path([-17,58,17,58,10,64,-10,64],rim,ice,1.3)
    path([-3,35,[-4,45,-15,55],-3,55],milk)
    path([0,35,[12,44,14,55],0,55],rim)
    line([-15,68,[-10,64,-5,68],[0,71,5,68],[10,64,15,68]],milk,1.7)
    for(const s of [-1,1])pearl(s*30,54,2.7)
    glint(-19,31,8)
  }
  function clasp(){
    // Hinged wing plates, a safety chain, and the single white dragon scale.
    chain(-86,20,86,20,50,26,true)
    pair(()=>{
      const wing=[15,-32,[64,-43,86,-49,107,-76],[115,-47,103,-23,85,-10],
        101,-15,[94,7,75,13,60,16],78,18,[61,38,34,38,16,31]]
      path(wing,metal(6,-66,83,28,true),ice,4.8)
      path([29,-23,[62,-34,92,-47,105,-63],[94,-30,61,-25,29,-7]],'#416284',ice,2)
      path([38,-16,[63,-29,85,-31,99,-51],[78,-24,64,-25,38,-16]],'#b3f8ff')
      path([34,-1,[59,-16,82,-16,96,-26],[78,-6,51,5,32,11]],'#6f93b4',ice,1.6)
      path([28,15,[47,7,62,9,83,2],[61,16,42,14,28,25]],'#456188')
      line([32,-29,[65,-39,87,-46,104,-67]],'#ffffff',2.8)
      line([41,-3,[81,-24,98,-25,106,-54]],'#faffff',2.7)
      line([43,10,[79,4,92,-8]],'#fff',2.3)
      line([37,26,[50,23,64,22]],'#ffffff',2.3)
      oval(83,16,10.5,10.5,metal(73,6,94,25),ink,2.3)
      pearl(83,16,6.8)
    })
    const rim=metal(-56,-46,48,64,true)
    path([-27,-34,[-39,-55,-30,-76,-12,-86],[-16,-71,-10,-65,0,-55],
      [10,-65,16,-71,12,-86],[30,-76,39,-55,27,-34]],rim,ice,3.5)
    const scale=[0,-61,[41,-57,58,-26,49,6],[42,39,17,66,0,86],
      [-17,66,-42,39,-49,6],[-58,-26,-41,-57,0,-61]]
    path(scale,'#2c4b68',ice,11)
    path(scale,null,rim,7)
    g.save();g.scale(.88,.89)
    path(scale,linear(-31,-41,35,49,'#bddeee','#f7ffff','#fff8de','#fbffff','#87bdcd','#ede9ff'),ice,2)
    pair(s=>{
      path([0,-54,[31,-45,48,-20,40,7],[34,33,13,53,0,79],0,55,
        [27,17,31,-23,0,-54]],s>0?'#42669855':'#ffffffb8')
      for(let i=0;i<3;i++){
        const y=-35+i*24,w=35-i*2
        line([0,y+19,[w*.55,y+18,w,y]],'#8399ab',2.1)
        line([0,y+16,[w*.55,y+15,w,y-3]],'#fff',2)
        line([0,y+9,[w*.22,y+9,w*.55,y+2]],'#d5b670',1.15)
      }
      line([0,65,[29,25,42,10,37,-17]],'#eaffff',1.9)
    })
    path([0,-28,5,12,0,69,-5,12],linear(-5,0,6,0,'#9abdc6','#ffffff','#aac0d1'))
    g.restore()
    pair(()=>{
      line([0,86,[20,60,44,33,46,17],[50,0,35,1,37,11],[39,18,46,12,42,9]],ice,5)
      line([0,86,[20,60,44,33,46,17],[50,0,35,1,37,11],[39,18,46,12,42,9]],rim,2.9)
      pearl(48,-21,3.7)
    })
    path([0,-83,16,-55,0,-34,-16,-55],metal(-15,-66,12,-44),ice,2.4)
    jewel(0,-55,8.5,12,sapphire)
    glint(-32,-30,13);glint(74,-35,7);glint(10,43,8)
  }
  function button(){
    // Scalloped gold collet with seed pearls sewn through paired lugs.
    const gold=metal(-72,-71,75,76)
    g.rotate(-.16)
    for(const s of [-1,1]){
      const y=s*84
      oval(0,y,21,16,null,ink,11);oval(0,y,21,16,null,gold,7)
      line([-10,y-3*s,[-20,111*s,-5,111*s,2,103*s],[7,99*s,12,94*s,13,82*s]],umber,6.3)
      line([-10,y-3*s,[-20,111*s,-5,111*s,2,103*s],[7,99*s,12,94*s,13,82*s]],'#fff2e1',4.3)
    }
    oval(0,0,82,82,'#5b1c28',ink,5)
    for(let i=0;i<12;i++){
      g.save();g.rotate(i*tau/12)
      const petal=[-21,-64,[-20,-84,-14,-91,0,-96],[14,-91,20,-84,21,-64],0,-54]
      path(petal,metal(-18,-90,13,-65),umber,3.5)
      path([-14,-69,[-13,-84,-2,-89,0,-89],[2,-89,13,-84,14,-69],0,-59],'#762129')
      line([-10,-75,[-14,-84,-5,-85,-2,-88]],'#fbd17f',1.3)
      pearl(0,-77,9.6)
      pearl(20.2,-75,3.5)
      g.restore()
    }
    oval(0,0,69,69,gold,umber,2.8)
    oval(0,0,63,63,'#7f2823',milk,1.5)
    oval(0,0,60,60,'#460b21','#ce7426',2.1)
    jewel(0,0,58,58,ruby)
    for(let i=0;i<4;i++){
      g.save();g.rotate((i+.5)*tau/4)
      path([-9,-65,[0,-67,9,-65],5,-56,0,-50,-5,-56],metal(-7,-66,6,-54),umber,1.6)
      line([-3,-63,0,-55],milk,1.5)
      g.restore()
    }
    glint(-28,-31,14);glint(51,-54,8);glint(-65,38,7)
  }
  function starPin(){
    // The long shank runs behind a miniature brass wind rose.
    g.translate(30,-36)
    g.save();g.rotate(.775)
    path([-10,16,-7,101,[-6,158,0,205],[5,169,7,101],10,16],
      metal(-8,0,9,0),ink,3.6)
    line([-3,69,-2,141,0,191],'#fff3b6',1.7)
    for(let i=0;i<4;i++){
      const y=55+i*8,r=13-i*1.3
      path([-r,y,[0,y+4,r,y],r,y+5,[0,y+10,-r,y+5]],metal(-r,y,r,y+4),umber,1.6)
    }
    g.restore()
    chain(20,23,49,15,53,14)
    chain(48,19,49,99,0,11)
    const brass=metal(-55,-41,57,40)
    oval(49,105,7,8,null,umber,5)
    oval(49,105,7,8,null,brass,2.6)
    path([49,104,63,125,49,146,35,125],metal(35,111,63,140),ink,2.7)
    jewel(49,125,8,12,violet)
    pearl(48,72,5);pearl(49,96,4)
    oval(0,0,51,51,null,ink,13)
    oval(0,0,51,51,null,brass,8)
    oval(0,0,48,48,null,milk,1)
    for(let i=0;i<40;i++){
      g.save();g.rotate(i*tau/40)
      line([0,-54,0,i%5?-50:-46],umber,1.5)
      g.restore()
    }
    for(const j of [1,0])for(let i=j;i<8;i+=2){
      g.save();g.rotate(i*tau/8)
      const r=j?64:76,w=j?17:21
      path([0,-r,w,-15,0,0,-w,-15],metal(-w,-r,w,-13),ink,3.2)
      path([0,-r+6,w-3,-16,0,-24],j?'#bc6934':'#a95423')
      path([0,-r+6,0,-24,-w+4,-17],j?'#fcd16d':'#fff9b4')
      line([0,-r+8,0,-24],milk,1.5)
      if(!j)path([0,-54,5,-34,0,-27,-5,-34],'#813b44','#f8ba48',1.4)
      g.restore()
    }
    oval(0,0,26,26,brass,umber,2.7)
    oval(0,0,22,22,ink,milk,1.3)
    jewel(0,0,20,20,violet)
    glint(-8,-7,10);glint(-36,-37,9)
  }
  g.save()
  g.translate(120,120)
  g.lineJoin=g.lineCap='round'
  if(hero===0)fluke()
  else if(hero===1)clasp()
  else if(hero===2)button()
  else if(hero===3)starPin()
  g.restore()
}
