// Miniature enamel insignia for the three royal orders. The ink, contours,
// bird plumage and masonry are local to this file. No map state is required.
const drawEdictArt=(()=>{
  const ink='#101326',bronze='#7b381d',gold='#f2ad3e',sun='#ffe699',ivory='#fffae1'
  const steel=['#233549','#94b5bd','#e4eee0','#79939b','#324456']
  const brass=['#803d1e','#e8912b','#fff3ad','#ffc253','#97461c']
  const copper=['#55221c','#ac4924','#f9983a','#ad5629','#4f211a']
  const sea=['#082f3a','#167d70','#48d6a5','#1f8a76','#0d3640']
  const cache=[]
  function pen(g){
    function end(fill,edge,w){
      if(fill){g.closePath();g.fillStyle=fill;g.fill()}
      if(edge){g.lineWidth=w;g.strokeStyle=edge;g.stroke()}
    }
    function poly(a,fill,edge,w=1){
      g.beginPath();g.moveTo(a[0],a[1])
      for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1])
      end(fill,edge,w)
    }
    function curve(a,fill,edge,w=1){
      g.beginPath();g.moveTo(...a[0])
      for(let i=1;i<a.length;i++){
        const p=a[i]
        if(p.length===2)g.lineTo(...p)
        else if(p.length===4)g.quadraticCurveTo(...p)
        else g.bezierCurveTo(...p)
      }
      end(fill,edge,w)
    }
    function line(a,t,w=1){poly(a,null,t,w)}
    function oval(x,y,a,b,t,e,w=1,angle=0){
      g.beginPath();g.ellipse(x,y,a,b,angle,0,Math.PI*2);end(t,e,w)
    }
    function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
    function grad(x,y,X,Y,...colors){
      const v=g.createLinearGradient(x,y,X,Y)
      colors.forEach((c,j)=>v.addColorStop(j/(colors.length-1),c))
      return v
    }
    function glow(x,y,r,col){
      const v=g.createRadialGradient(x,y,0,x,y,r)
      v.addColorStop(0,col);v.addColorStop(1,col.slice(0,7)+'00')
      oval(x,y,r,r,v)
    }
    function star(x,y,r,c){
      poly([x-r,y,x-r*.19,y-r*.19,x,y-1.21*r,x+r*.19,y-r*.19,
        x+r,y,x+.19*r,y+.19*r,x,y+r*1.21,x-.19*r,y+.19*r],c)
    }
    function gem(x,y,w,h,a,b){
      poly([x-w,y,x,y-h,x+w,y,x,y+h],b,ink,1.29)
      poly([x-w+.68,y,x,y-h+.77,x,y+h-.88],a)
      poly([x-w+.74,y,x,y-h+.91,x+1.21,y-.83],ivory)
    }
    function rivet(x,y,r){
      oval(x,y,r,r,grad(x-r,y-r,x+r,y+r,ivory,gold,bronze),ink,.97)
      oval(x-r*.26,y-r*.27,r*.36,r*.33,ivory)
    }
    return {poly,curve,line,oval,box,grad,glow,star,gem,rivet}
  }
  function paintLayer(g,key,paint){
    if(!cache[key]){
      const page=g.canvas?.ownerDocument||(typeof document!=='undefined'&&document)
      const tile=typeof OffscreenCanvas==='function'?new OffscreenCanvas(480,248)
        :page?page.createElement('canvas'):null
      if(tile){
        tile.width=480;tile.height=248
        const bg=tile.getContext('2d')
        bg.scale(2,2);bg.lineJoin=bg.lineCap='round';paint(bg)
        cache[key]=tile
      }
    }
    if(cache[key])g.drawImage(cache[key],0,0,240,124)
    else paint(g)
  }
  function signpost(g){
    const {poly,line,curve,box,grad,gem,rivet}=pen(g)
    // Twin brass-capped boards mark a relay station, behind the passing bird.
    g.save();g.translate(191,75);g.rotate(.09)
    box(-6,-48,12,83,ink);box(-4.1,-47,8.2,81,grad(-4,0,4,0,...copper))
    gem(0,-48,7.21,10.53,sun,gold)
    for(let y of [-42,14,29]){
      box(-6.83,y,13.66,5.21,ink);box(-6.32,y+.44,12.62,3.57,grad(-6,0,6,0,...brass))
    }
    poly([-21,32,-8,28,13,29,21,34,29,36,23,39,-22,39,-32,36],grad(0,25,0,40,...steel),ink,2.01)
    line([-28,35,-11,34,4,36,19,34],sun,1.13)
    for(let [side,y] of [[1,-34],[-1,-9]]){
      g.save();g.translate(0,y);g.scale(side,1)
      poly([-20,-1,22,-1,22,-5,37,9,22,22,22,18,-20,18],grad(0,-3,0,18,...brass),ink,2.46)
      poly([-17,2,23,2,32,9,23,15,-17,15],grad(0,2,0,15,'#a65a28','#773418','#40232a'),bronze,1)
      line([-15,4,20,4,25,6],'#de8348',1.1);line([-13,13,22,12],bronze,1.13)
      for(let x of [8,16])line([x,5,x+5,9,x,13],sun,2.13)
      rivet(-10,8.14,2.13)
      g.restore()
    }
    g.restore()
    for(let j=0;j<3;j++){
      const y=63+j*13
      curve([[8+j*8,y+6],[38,y-7,57,y+7,88,y-11]],null,j%2?'#528be2':'#68d7ff',j===0?2.15:1.28)
    }
    curve([[98,105],[151,124,182,83,156,87],[147,89,149,99,158,96]],null,'#6ccde9',1.44)
    line([144,106,169,96],gold,1.4)
  }
  function swallow(g){
    const {poly,curve,line,oval,grad,glow,star}=pen(g)
    // Forked tail, pointed primaries and the rust-red throat of a barn swallow.
    const navy='#142f70',blue='#148cec',ice='#a6f8ff'
    curve([[100,62],[123,24,140,15,177,5],[168,16,159,19,149,25],
      [166,19],[158,29,147,34,134,37],[149,35],[140,46,132,48,125,51],[123,63]],
      grad(130,11,146,47,ice,blue,'#13489c',navy),ink,2.22)
    curve([[115,45],[129,27,152,13,176,6]],null,sun,1.34)
    line([124,42,141,30,150,26],ice,1.27)
    line([125,46,138,39],blue,1.44)
    curve([[97,58],[73,66,49,72,10,91],[57,86,74,80,79,79],
      [65,89,43,102,30,113],[62,106,95,88,116,72]],
      grad(52,68,60,104,blue,navy,'#0f2650'),ink,2.48)
    curve([[98,58],[64,70,38,77,13,90]],null,ice,1.79)
    curve([[94,72],[71,89,53,100,33,111]],null,gold,1.47)
    line([81,71,43,83,65,78],blue,1.23)
    // A folded envelope suspended from the brass harness.
    g.save();g.translate(115,88);g.rotate(-.24)
    for(let s of [-1,1])line([18*s,-9,5*s,-27],bronze,3.57)
    poly([-22,-11,21,-11,21,11,-22,11],grad(0,-11,0,11,'#fff9d2','#f0c176','#d78334'),ink,2)
    line([-21,10,0,-1,20,10],bronze,1.1)
    poly([-21,-10,0,3,20,-10],ivory,bronze,1.04)
    oval(0,.61,5.49,5.42,'#c7241b',ink,1.05);star(0,.5,3.83,sun)
    g.restore()
    curve([[76,72],[91,62,113,39,132,39],[144,32,155,33,164,41],
      [157,47,155,58,149,63],[129,82,103,87,76,72]],
      grad(88,42,132,79,'#0e3376','#1168bd',blue,navy),ink,2.63)
    curve([[81,72],[104,76,134,57,152,51],[141,83,110,87,81,72]],
      grad(92,66,136,80,ivory,'#f8fff9','#70c6ed'),ink,1.14)
    curve([[141,51],[143,58,140,64,130,70],[149,65,154,57,157,45]],
      '#ee5224',bronze,1.05)
    poly([156,39,174,42,157,49],gold,ink,1.52)
    line([156,44,170,42],bronze,.89)
    curve([[128,43],[140,30,158,33,162,42],[153,42,150,47,148,50],[140,49,135,45,128,43]],
      grad(141,34,148,50,blue,'#102750'),ink,1.06)
    oval(149,41.43,3.74,3.42,ink,ice,.98)
    oval(148,40.36,1.37,1.22,ivory)
    curve([[145,35],[154,35,157,39,160,41]],null,ice,1.18)
    curve([[104,73],[92,71,65,59,55,49],[64,50,68,47,72,48],
      [57,45,44,36,35,28],[49,32,55,31,60,32],
      [46,24,32,13,28,5],[52,14,89,13,108,31],
      [120,42,119,53,128,64],[119,64,115,70,104,73]],
      grad(71,10,90,70,'#63dcfb','#1479db','#0f3877','#172353'),ink,2.62)
    curve([[29,6],[54,14,86,13,107,30],[114,37,117,48,124,57]],null,sun,1.77)
    for(let j=0;j<4;j++){
      const x=39+j*9,y=12+j*13
      curve([[x,y],[x+14,y+8,82+j*3,20+j*12,105+j*3,39+j*9],
        [87+j*4,33+j*10,63+j*7,34+j*10,x,y]],
        grad(x,y,99,62,ice,blue,navy),'#12204c',1.14)
    }
    curve([[83,24],[114,30,113,45,124,59],[110,59,106,53,103,49],
      [97,46,89,38,83,24]],grad(89,22,106,55,ice,blue,navy),navy,1.14)
    for(let j=0;j<3;j++)curve([[89+j*4,31+j*7],[98+j*3,31+j*7,104+j*2,41+j*7]],
      null,ice,1.24)
    curve([[125,47],[127,57,131,62,137,64]],null,bronze,4.2)
    curve([[125,47],[127,57,131,62,137,64]],null,gold,2.23)
    oval(131,60,3.78,3.4,sun,bronze,1.06)
    glow(133,58,9,'#ffd58166')
  }
  function watch(g){
    const {poly,curve,line,oval,grad,rivet}=pen(g)
    // Arcaded masonry narrows towards the hearth. Its eagle is a full relief,
    // with two independent rows of copper and gold flight feathers.
    poly([83,101,94,59,146,59,157,101,147,109,93,109],
      grad(84,0,157,0,'#362133','#956248','#b47e55','#775042','#2a2331'),ink,2.48)
    for(let j=0;j<5;j++){
      const y=65+j*8,x=94-2*j
      line([x,y,103,y+3,137,y+3,240-x,y],ink,1.04)
      for(let n=100+j%2*6;n<147;n+=11)line([n,y+1,n-1,y+9],'#633624',.77)
    }
    for(let side of [-1,1]){
      g.save();g.translate(120,0);g.scale(side,1)
      const outer=[[18,71],[36,47,69,49,109,18],[105,34,94,44,80,51],[102,43],
        [98,57,80,65,66,71],[89,68],[79,84,60,90,47,91],[66,91],[47,109,35,105,22,99]]
      curve(outer,grad(62,22,75,102,'#ffdb71','#d46a24','#653225','#44212b'),ink,2.71)
      curve([[25,67],[49,44,77,47,108,19]],null,sun,2.27)
      for(let j=0;j<4;j++){
        const x=106-[0,7,22,44][j],y=[24,47,71,93][j],u=24+j*1.48,v=67+j*9.5
        curve([[u,v],[u+28,v-21+j*5,x-10,y+12,x,y],
          [x-7,y+23-j*4,u+24,v+3,u,v+6]],
          grad(u,v,x,y,'#944127','#e69231','#ffeb8d'),bronze,1.14)
        curve([[u+5,v+2],[x-17,y+17,x-3,y+4]],null,sun,1)
      }
      for(let j=0;j<3;j++){
        const x=63-j*8,y=48+j*16
        curve([[18,70+j*7],[35,61+j*11,x-6,y+4,x,y],
          [x-8,y+19,43-j*6,75+j*10,20,78+j*8]],
          grad(25,70,x,y,'#4c2522','#d5752a','#fbc65d'),ink,1.12)
      }
      g.restore()
    }
    poly([83,50,157,50,152,63,141,70,99,70,88,63],grad(0,50,0,70,...copper),ink,2.27)
    line([85,57,100,62,140,62,155,57],gold,2.22)
    line([90,62,102,67,138,67,150,62],ivory,1.04)
    for(let x=86;x<=154;x+=17){
      const y=53-Math.abs(x-120)*.113
      poly([x-5.49,y-5,x+5.49,y-5,x+4.5,y+5,x-4.5,y+5],
        grad(x-6,y,x+6,y,...brass),ink,1.26)
      rivet(x,y+.54,1.37)
    }
    poly([78,102,93,98,109,104,131,104,147,98,162,102,166,111,151,115,89,115,74,111],
      grad(0,98,0,115,...copper),ink,2.35)
    line([76,110,91,113,149,113,164,110],gold,1.68)
    for(let x of [87,97,143,153])rivet(x,107,2.06)
    oval(120,86,23.81,23.6,grad(96,69,137,107,...brass),ink,2.02)
    oval(120,86,20.87,20.54,'#522127',sun,1.03)
    // White eagle in profile. The hooked bill projects beyond its roundel.
    curve([[99,94],[107,91,104,82,113,76],[105,77],[115,66,134,69,139,79],
      [137,86,132,90,136,97],[126,93],[126,102],[118,95],[115,103],[111,95]],
      grad(105,98,131,71,'#a4774c','#fff3c2','#ffffea'),ink,1.98)
    poly([114,77,126,81,135,78,130,85,123,86],ink)
    oval(126,82.47,2.36,1.73,gold);oval(127,82.21,.88,.89,ink)
    curve([[132,79],[144,78,150,85,144,93],[144,86,134,89,128,86]],
      grad(134,79,140,92,sun,gold,'#c65117'),ink,1.57)
    line([112,86,113,91,118,88,122,94],bronze,.97)
  }
  function flame(g,t){
    const {curve,grad,glow,oval}=pen(g)
    const a=2.38*Math.sin(t*3.41),b=1.74*Math.cos(t*4.13)
    for(let s of [-1,1]){
      g.save();g.translate(120,0);g.scale(s,1)
      const p=[[12,43],[18,27,43,35,38+a,20],[36,13,28,21,33+b,25],[54,32,67,12,49+b,11]]
      curve(p,null,'#602d26',5.43);curve(p,null,'#ad663b',3.53);curve(p,null,'#ffc160',1.04)
      curve([[53,23],[69,26,74,18,70,12],[66,8,62,15,66,16]],null,'#c27234',2.68)
      g.restore()
    }
    glow(120,38,36,'#ff80249d')
    curve([[96,46],[85,34,96+a,27,91,17+b],[101,20,104,27,103,30],
      [113,21,102+b,12,119+a,4],[116,18,136,16+b,130,31],
      [138,29,135,18,148+a,13],[145,24,158,33,145,46],[132,51,106,51,96,46]],
      grad(0,5,0,48,'#ffc544','#ff7331','#ef3c20','#aa241b'),ink,1.88)
    curve([[101,45],[94,38,102,33,99+a,27],[106,30,104,37,110,35],
      [117,31,110,24,119+b,16],[118,23,132,34,126,39],
      [134,34,136+b,29,142,24],[139,32,146,41,139,46],[130,50,113,51,101,45]],
      grad(0,19,0,47,'#fff083','#ffba26','#ff7918'))
    curve([[108,46],[105,43,111+a,39,109,35],[115,37,115,42,118,40],
      [122,33,117,31,123+b,26],[124,34,130,35,126,43],[133,42,133,37,136,35],
      [132,48,127,51,108,46]],ivory)
    glow(119,43,17,'#fff58080')
    for(let j=0;j<15;j++){
      const p=(t*.49+j*.131)%1,h=Math.sin(Math.PI*p)
      const x=120+(j%2?-1:1)*(16+j*2.8)+a*Math.sin(j+p*2),y=42-34*p
      oval(x,y,.81*h,1.64*h,j%3?gold:'#ff5822')
    }
  }
  function bastion(g){
    const {poly,curve,line,oval,grad,glow,gem,rivet}=pen(g)
    // A rounded jade arch set in a pair of squat iron-shod piers.
    const mint='#87ffd2'
    for(let [width,c] of [[32,ink],[28,gold],[25,'#123940'],[20,'#287665']]){
      curve([[73,96],[73,62],[73,1,167,1,167,62],[167,96]],null,c,width)
    }
    for(let j=0;j<13;j++){
      const at=(a,r)=>[120+r*Math.cos(a),63-r*Math.sin(a)]
      const a=Math.PI*j/13,b=Math.PI*(j+1)/13
      poly([...at(a,36),...at(a,56),...at(b,56),...at(b,36)],
        grad(...at(a,36),...at(a,56),'#123a42',j%2?'#36937d':'#26806f','#73d4a4'),ink,1.18)
      line([...at(a,54.5),...at(b,54.5)],mint,.86)
    }
    poly([106,8,134,8,128,33,112,33],grad(106,0,134,0,...brass),ink,2.3)
    gem(120,18,6.89,8.99,mint,'#138465')
    for(let s of [-1,1]){
      g.save();g.translate(120,0);g.scale(s,1)
      poly([31,98,36,45,59,45,64,98],grad(31,0,64,0,...sea),ink,2)
      for(let j=0;j<4;j++){
        const v=57+j*10
        line([35,v,47,v+1,59,v],ink,1.07)
        line([35,v+1,47,v+2,59,v+1],mint,.71)
        line([j%2?45:53,v+2,j%2?45:53,v+10],ink,.79)
      }
      poly([32,52,30,40,63,40,61,52,48,55],grad(30,0,64,0,...brass),ink,1.66)
      poly([30,44,30,31,38,31,38,36,43,36,43,29,51,29,51,36,
        56,36,56,31,64,31,64,44],grad(29,0,66,0,...steel),ink,1.63)
      line([30,43,64,43],ivory,.94)
      poly([31,93,63,93,68,104,31,107],grad(31,0,66,0,...steel),ink,1.73)
      // Olive leaves fan out from both sides, catching the repair glow.
      curve([[23,101],[69,104,90,82,91,45]],null,ink,5.25)
      curve([[23,101],[69,104,90,82,91,45]],null,gold,2.13)
      for(let [x,y,r,k] of [[91,47,-.81,.89],[89,58,-.45,1],[84,70,-.17,1],
        [78,82,.12,.93],[68,91,.39,1],[53,98,.57,.86],[34,101,.61,.74]]){
        g.save();g.translate(x,y);g.rotate(r);g.scale(k,k)
        const leaf=[[0,0],[7,-14,17,-12,23,-14],[22,-5,15,1,0,0]]
        curve(leaf,grad(0,0,21,-16,'#0b4f52','#26b580','#d6ff96'),ink,1.38)
        curve([[0,0],[12,-4,17,-9,21,-12]],null,ivory,.91)
        g.restore()
      }
      for(let [x,y,r] of [[88,69,-.72],[79,80,-.89],[65,93,-1.23]]){
        oval(x-5,y-8,4.73,10.62,'#25786b',ink,1.2,r)
        rivet(x,y,2.85)
      }
      g.restore()
    }
    glow(120,66,57,'#71ffb99b')
    // Layered bevels and alternating rivet heads around the face of the shield.
    const shield=[120,33,138,41,162,45,160,68,155,86,142,103,120,118,98,103,85,86,80,68,78,45,102,41]
    for(let [r,c,e,w] of [[1,grad(91,37,157,105,...steel),ink,3.11],
      [.946,'#293c46',sun,1.16],[.805,grad(87,42,147,98,...brass),ink,1.56],
      [.721,grad(102,40,131,110,'#0c3841','#16a58a','#06605d','#0e243f'),ink,1.46]]){
      g.save();g.translate(120,74);g.scale(r,r);g.translate(-120,-74)
      poly(shield,c,e,w);g.restore()
    }
    for(let s of [-1,1]){
      for(let [x,y] of [[31,51],[33,65],[29,79],[21,93],[10,103]])rivet(120+x*s,y,2.36)
    }
    rivet(120,40,2.39)
    poly([120,46,120,104,103,94,94,80,90,53,106,51],'#b5fff22f')
    // The four-ended crystal follows the same repair motif as the gate.
    const cross=[113,54,127,54,127,66,139,66,139,79,127,79,127,92,
      113,92,113,79,101,79,101,66,113,66]
    poly(cross,grad(103,66,141,81,ivory,gold,ivory,gold),ink,2.03)
    line([102,67,114,67,114,55,126,55],ivory,1.61)
    gem(120,72.41,8.33,11.49,mint,'#0b9277')
  }
  return function drawEdictArt(g,index,clock=0){
    const {line,oval,glow,star}=pen(g)
    const t=Math.max(0,clock)
    g.save();g.lineJoin=g.lineCap='round';g.imageSmoothingEnabled=true
    if(index===0){
      paintLayer(g,0,signpost)
      for(let j=0;j<5;j++){
        const q=(t*.64+j*.23)%1,x=74-q*55,y=48+6.61*j
        line([x,y,x+13-q*6,y-1.63],j%2?'#b8ffff':'#598ef4',1.36*Math.sin(q*Math.PI)+.35)
      }
      g.save();g.translate(0,1.72*Math.sin(t*2.21))
      g.translate(120,59);g.rotate(.018*Math.sin(t*2.21+.61));g.translate(-120,-59)
      paintLayer(g,1,swallow)
      star(132,57,2.82+1.51*Math.sin(t*2),ivory)
      g.restore()
      star(193,27,1.92+1.43*Math.cos(t*2.23),sun)
    }else if(index===1){
      paintLayer(g,2,watch);flame(g,t)
      star(128,82,1.84+1.47*Math.cos(t*2.81),ivory)
    }else if(index===2){
      paintLayer(g,3,bastion)
      for(let j=0;j<7;j++){
        const p=(t*.39+j*.141)%1,x=120+(j%2?-1:1)*(44+j*7)+Math.sin(4*p+j)*2.23
        const y=64-45*p,r=Math.sin(p*Math.PI)*3.63
        glow(x,y,1+r*2.23,'#90ffb570');star(x,y,r,'#c5ffe2')
      }
      const f=Math.sin(t*2.57)
      glow(120,72,12+f*4,'#7effd3ae');star(117,68,4.5+f*1.9,ivory)
      oval(120,17,1.3,1.87,ivory)
    }
    g.restore()
  }
})()
