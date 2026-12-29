// Engineer corps. Cache the painted timbers and cloth, but keep work,
// wear, pennants and the moving reflection on the lens live.
const paintFieldwork=(()=>{
  const ink='#241d25',gold='#e3ac50',bronze='#894721',sun='#ffeca2',flax='#edc78a'
  const steel=['#263348','#879fac','#dae6de','#627987','#273346']
  const copper=['#5f3022','#f9ba55','#fff6a5','#ba6426','#643221']
  const cloth=['#918492','#ded8cd','#fff4d9','#e7ebe8','#a8b4b9']
  const oak=['#67321f','#e4a55f','#ca8143','#7f4128','#4d2924']
  const colors=[
    ['#173b94','#2d82f2','#a0eaff'],['#586781','#f4f5ff','#ffffff'],
    ['#842531','#ed5630','#ffbb73'],['#542279','#a760ec','#f2d2ff']
  ]
  const cache=new Map(),pi=Math.PI
  function brush(g){
    function shape(p,fill,edge,w=1){
      g.beginPath();g.moveTo(p[0],p[1])
      for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
      if(fill){g.closePath();g.fillStyle=fill;g.fill()}
      if(edge){g.strokeStyle=edge;g.lineWidth=w;g.stroke()}
    }
    function line(p,col,w=1){shape(p,null,col,w)}
    function oval(x,y,r,h,col,a=0){
      g.beginPath();g.ellipse(x,y,r,h,a,0,pi*2);g.fillStyle=col;g.fill()
    }
    function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
    function grad(x,y,X,Y,palette){
      const ramp=g.createLinearGradient(x,y,X,Y)
      palette.forEach((col,i)=>ramp.addColorStop(i/(palette.length-1),col))
      return ramp
    }
    function shine(x,y,h,col){
      shape([x-h,y,x-.21*h,y-.18*h,x,y-h*1.16,x+.2*h,y-.18*h,
        x+h,y,x+.2*h,y+.14*h,x,y+h*1.16,x-.2*h,y+.14*h],col)
    }
    function halo(x,y,r,col){
      const ramp=g.createRadialGradient(x,y,0,x,y,r)
      ramp.addColorStop(0,col);ramp.addColorStop(1,col.slice(0,7)+'00')
      oval(x,y,r,r,ramp)
    }
    return {shape,line,oval,rect,grad,shine,halo}
  }
  function art(g,kind,hero){
    const {shape,line,oval,rect,grad,shine,halo}=brush(g)
    const [dark,base,bright]=colors[hero]
    const trim=[dark,bright,base,dark]
    function beam(x,y,X,Y,w,metal=false){
      const angle=Math.atan2(Y-y,X-x),len=Math.hypot(X-x,Y-y)
      g.save();g.translate(x,y);g.rotate(angle)
      rect(-.42,-w*.5-.5,len+.84,w+1,ink)
      rect(0,-w*.5,len,w,grad(0,-w*.5,0,w*.5,metal?steel:oak))
      if(!metal&&w>=3){
        line([len*.06,-.53,len*.52,-.2,len*.93,-.53],'#693720b8',.42)
        line([len*.18,1,len*.88,.42],'#e7a355ac',.37)
      }
      g.restore()
    }
    function stud(x,y,r=.93){
      oval(x,y,r,r,ink);oval(x-.16,y-.2,r*.6,r*.58,sun)
    }
    function crate(x,y,k){
      g.save();g.translate(x,y);g.scale(k,k)
      oval(.5,1.6,7.8,2.7,'#18151b9f')
      shape([-6,0,-6,-9,3,-8.5,6,-11,6,-1,3,1],'#854525',ink,.86)
      shape([-6,-9,-3,-11.5,6,-11,3,-8.5],'#cc8943',ink,.74)
      line([-5.5,-8,2,-.39,-5.4,-1,2,-8],flax,.83)
      line([-5.8,0,-5.8,-9,3,-8,3,.8,6,-1],gold,.86)
      line([-2,-.1,-2,-8.8,1,-11],ink,1)
      g.restore()
    }
    function badge(x,y,k){
      g.save();g.translate(x,y);g.scale(k,k)
      shape([-8,-7.5,0,-9.5,8,-7.5,7.5,2,5.5,5,0,9,-5.5,5,-7.5,2],
        grad(-8,-2,8,2,copper),ink,1.12)
      shape([-6.4,-6.2,0,-8,6.4,-6.2,5.8,2.2,0,7.2,-5.8,2.2],
        grad(-5,-7,5,6,[base,dark]),ink,.78)
      line([-6.4,-6.2,0,-8,6.4,-6.2],bright,.88)
      if(hero===0){
        shape([-5,-4.7,-2,-4,0,-2,2,-4,5,-4.7,3,-1.3,1.1,-.63,.81,2,-.81,2,-1.1,-.63,-3,-1.3],bright)
        line([-4,1,-1,2.8,1.1,2.8,4,1],sun,.87)
      }else if(hero===1){
        shape([-4,4,1,.06,-4,-.2,-2,-3,.42,-3,4,-6,3,-2,5,-1,3.6,0,4.4,2,1,1.6],ink)
        oval(-.27,-1.7,.64,.47,sun)
      }else if(hero===2){
        shine(0,-3.4,2.31,sun)
        shape([-4.5,-1,0,.49,4.5,-1,4.1,2.1,0,4,-4.1,2.1],sun)
        line([0,.65,0,3.8],bronze,.68)
      }else{
        shape([-4.7,-4.7,-1.8,-2.42,1.8,-2.42,4.7,-4.7,4.1,1.8,0,4.23,-4.1,1.8],bright)
        for(let s of [-1,1])line([s*2.94,-.47,s*1.2,.24],ink,1.09)
        shine(0,-2.64,1.7,sun)
      }
      stud(0,7.34,.82)
      g.restore()
    }
    function post(x,y,w,h){
      rect(x-w/2-.47,y-h-.5,w+.94,h+1,ink)
      rect(x-w/2,y-h,w,h,grad(x-w/2,0,x+w/2,0,oak))
      for(let t of [y-h+1,y-3.4]){
        rect(x-w*.58,t,w*1.16,2.89,ink)
        rect(x-w*.54,t+.28,w*1.08,1.97,grad(x-w/2,0,x+w/2,0,steel))
        stud(x,t+1.2,.63)
      }
      oval(x,y-h,w*.61,w*.35,ink);oval(x,y-h-.3,w*.49,w*.25,flax)
    }
    function pole(x,y,Y){
      line([x,y,x,Y],ink,2.45);line([x-.24,y,x-.24,Y],gold,.94)
      oval(x,Y-1,1.91,1.93,ink);oval(x-.16,Y-1.35,1.3,1.28,sun)
    }
    function glass(){
      // A riveted brass gimbal, pitched toward the far bank.
      beam(-6,-34,7,-34,4.6,true)
      beam(-5,-34,-5,-44,3,true);beam(6,-34,6,-44,3,true)
      g.save();g.translate(4,-43.5);g.rotate(-.22)
      shape([-17,-4,2,-8,12,-10,12,10,2,8,-17,4],
        grad(0,-10,0,10,copper),ink,1.2)
      for(let x of [-14,-7,1]){
        const h=5+(x+14)*.21
        shape([x-2,-h,x+1,-h-.46,x+1,h+.46,x-2,h],
          grad(0,-h,0,h,steel),ink,.72)
      }
      oval(12,0,8.62,11.23,ink)
      oval(12,0,7.84,10.58,grad(6,-7,17,7,copper))
      oval(12,0,6.31,9.09,ink)
      oval(12.14,.17,5.46,8.12,grad(8,-6,15,6,['#092d54','#057eac','#4ccad4','#baffee']))
      oval(14,3.6,1.2,2,'#d1ffff99',.6)
      oval(10,-3.5,1.69,2.48,'#eeffff',.43)
      for(let a=0;a<pi*2;a+=pi/4)stud(12+7*Math.cos(a),9.7*Math.sin(a),.62)
      g.restore()
      oval(-1,-40,3.45,3.6,ink)
      oval(-1,-40,2.8,2.94,grad(-1,-43,-1,-37,copper));stud(-1,-40,1.45)
    }
    function tower(){
      // Open framing leaves the ground visible through the crossed braces.
      for(let s of [-1,1]){
        beam(s*17,-3,s*11,-35,4.7)
        beam(s*18,9,s*14,-27,5.3)
        beam(s*19,8,s*14,-12,2.68)
        beam(s*13,-31,-s*15,-5,2.42)
      }
      for(let y of [-17,-5])beam(-16,y,16,y,3.4)
      beam(-19,6,14,-24,3.6)
      beam(19,6,-14,-24,3.6)
      for(let s of [-1,1]){
        const x=s*18.5
        beam(x,8,x*.76,-29,4)
        beam(x*.74,-13,x*1.29,-31,2.87)
        post(x,9,6,7)
        stud(s*16,-14);stud(s*14,-23)
      }
      for(let j=0;j<7;j++){
        const y=-21+j*4.8,x=-7-j*.9
        beam(x-4.1,y,x+4.1,y,1.5)
      }
      for(let s of [-1,1])beam(-12.49+s*3.4,8,-6.5+s*3.4,-25,1.23)
      shape([-25,-35,-16,-41,16,-41,25,-35,22,-26,14,-23,-14,-23,-23,-26],
        grad(0,-40,0,-23,oak),ink,1.25)
      shape([-25,-35,-14,-41,14,-41,25,-35,16,-29,-16,-29],'#b27641',ink,.89)
      for(let j=0;j<11;j++){
        const x=(j-5)*3.8
        line([x-.4,-39+Math.abs(x)*.18,x,-30-Math.abs(x)*.17],'#513225',.71)
      }
      for(let s of [-1,1])post(s*22,-28,4.1,12)
      pole(-21,-35,-58)
      glass()
      beam(-21,-32,21,-32,2.2)
      beam(-23,-26,23,-26,3.15,true)
      for(let x of [-19,-13,-7,0,7,13,19])post(x,-25,2.39,8)
      for(let s of [-1,1]){
        stud(s*16,-26);stud(s*10,-26)
        line([s*18,-22,s*18,-18],ink,1.49)
        oval(s*18,-18,2.95,4,ink);oval(s*18,-18,2.36,3.48,'#eb7427')
        oval(s*18,-18,1.48,2.91,sun);halo(s*18,-18,6.42,'#ffbd4aa8')
      }
      badge(2,-20,1.06)
      crate(22,10,.95);crate(29,6,.67)
    }
    function stake(x,y,h,k,armored){
      g.save();g.translate(x,y);g.rotate(x*.0059)
      const r=k/2
      shape([-r,0,-r,-h+6,0,-h,r,-h+6,r,0],grad(-r,0,r,0,oak),ink,1.1)
      for(let j=-1;j<=1;j++){
        const a=r*j*.6
        line([a,-h+7,a+.43,-h*.5,a-.31,-1],j===1?'#f5c78178':'#54261e92',.52)
      }
      const cap=armored?steel:['#895633','#ffe7ab','#dfb870','#8c4c24']
      shape([-r,-h+7,0,-h,0,-h+8],cap[1],ink,.49)
      shape([r,-h+7,0,-h,0,-h+8],cap[3],ink,.49)
      line([0,-h+.83,0,-h+6.81],armored?'#fff8e3':sun,.64)
      for(let z of [-h+8,-4.15]){
        rect(-r-.37,z,k+.74,3,ink)
        rect(-r-.23,z+.31,k+.46,1.98,grad(-r,0,r,0,steel))
        stud(.53,z+1.3,.69)
      }
      g.restore()
    }
    function palisade(){
      const row=x=>9.5-14*(x/32)**2
      for(let s of [-1,1]){
        beam(9*s,-4,30*s,-9,4.81)
        beam(24*s,7,34*s,-7,4.36)
        for(let j=0;j<3;j++)stake((30-j*7)*s,row(30-j*7)-7,24-j*1.8,5.5,j===1)
      }
      for(let j=5;j>=0;j--){
        const x=6*j,h=[40,34,35,29,31,30][j]
        stake(x,row(x),h,6.7,j%2===0)
        if(x)stake(-x,row(-x),h,6.7,j%2===0)
      }
      for(let j=0;j<2;j++){
        for(let i=-5;i<5;i++){
          const x=i*6,y=j===1?6:16
          beam(x,row(x)-y,x+6,row(x+6)-y,j?3.15:3.91)
        }
        for(let x of [-30,-18,-6,6,18,30]){
          const y=row(x)-(j===1?6:16)
          rect(x-1.43,y-2.44,3.24,4.94,ink)
          rect(x-1.16,y-2.16,2.65,4.33,grad(x-1.2,0,x+1.2,0,steel))
          stud(x,y,.79)
        }
      }
      for(let s of [-1,1]){
        // Splayed braces terminate in iron shoes at the front of the line.
        for(let x of [12,26]){
          const y=row(x)
          beam(s*x,y-15,s*(x+4.9),y+6,4.22)
          beam(s*(x+3.7),y+1.86,s*(x+4.9),y+6,4.95,true)
          stud(s*(x+4.2),y+3.2,.79)
        }
        line([s*19,-8,s*21,-18,s*25,-22],ink,2.04)
        for(let i=0;i<3;i++)line([s*(18+i*.5),-5+i*1.1,s*(21+i*.5),-9+i*1.1],flax,.87)
        shape([s*7,-10,s*18,-16,s*17,-8,s*10,0],grad(7*s,-4,18*s,-10,trim),ink,.83)
        line([s*9,-8,s*17,-13],gold,1.03)
      }
      pole(13,-11,-45)
      badge(0,-3.8,1.18)
    }
    function herb(x,y,k){
      g.save();g.translate(x,y);g.scale(k,k)
      oval(.64,1,5.65,2.13,'#24222aaa')
      shape([-5,-4,5,-4,3.47,1,-3,1],grad(-4,0,4,0,oak),ink,.73)
      oval(.11,-4,5.18,1.97,ink);oval(0,-4,4.4,1.3,'#733521')
      for(let j=-2;j<=2;j++){
        const a=j*.49
        oval(4.4*Math.sin(a),-4-3.5*Math.cos(a),1.67,4.34,j%2?'#356134':'#317954',a)
        line([0,-4,7.7*Math.sin(a),-4-7.1*Math.cos(a)],j%2?sun:'#c4f16a',.65)
      }
      g.restore()
    }
    function tent(){
      for(let y=0;y<5;y++){
        const w=28-y*.9
        beam(-w-2,y*2.47,w,y*2.47,2.83)
      }
      for(let s of [-1,1]){
        post(s*32,5,2.8,6.1)
        post(s*27,13,2.46,5.18)
        const ridge=[12,-42,-7,-36,32*s,-.77]
        line(ridge,ink,1.57);line(ridge,flax,.78)
      }
      // The back flap looks into the shade. The marked front canvas is lit.
      shape([-30,-10,-6,-36,12,-43,30,-11,27,3,18,6,-26,6],
        grad(-16,-21,28,-17,cloth),ink,1.26)
      shape([-24,8,-6,-35,17,7,-8,9],ink)
      shape([-17,7,-6,-28,7,7],grad(-16,0,8,0,['#563727','#241e26','#7b4329']))
      line([-7,7,-7,-18],gold,1.45)
      shape([-26,-12,-29,4,-15,8,-12,2,-15,-10,-6,-34],
        grad(-27,0,-9,0,cloth),ink,.99)
      shape([-5,-34,24,-11,25,4,15,7,4,8,1,1,5,-12],
        grad(2,0,24,0,cloth),ink,.94)
      for(let [x,X] of [[-21,-23],[-17,-16],[15,13],[19,22],[12,8]]){
        line([x,-11,X,5],'#87665a94',.91)
      }
      for(let x of [-14,4]){
        const s=x<0?-1:1
        line([x,-12,x+2*s,2,x-s,8],ink,2.1)
        line([x,-12,x+2*s,2,x-s,8],gold,1.1)
        line([x-s,0,x+5*s,-2],bronze,1.51)
      }
      const slope=[-8,-35,12,-43,16,-33,21,-24,31,-13,27,-9,14,-6,8,-12]
      shape(slope,grad(4,-34,18,-7,['#fafff4','#dfdfdb','#fff5d2','#9d8d86']),ink,1.06)
      for(let i=0;i<4;i++){
        const a=i*4
        line([-7+a,-35-a*.39,1+a,-20-a*.41,14+a,-7-a*.28],'#75504579',.81)
        line([-6+a,-35-a*.39,2+a,-20-a*.41,15+a,-7-a*.28],'#fffee9',.86)
      }
      shape([5,-40,12,-43,16,-33,21,-24,31,-13,26,-10,19,-18,12,-29],grad(10,-40,24,-10,trim),ink,.71)
      line([4,-40,12,-43,16,-33,21,-24,31,-13],sun,.97)
      const front=[-31,-10,-21,-20,-12,-31,-7,-36,-1,-28,7,-18,16,-6,5,-9,-7,-10,-20,-9]
      shape(front,grad(-27,-12,11,-14,['#adb4b7','#e3ded4','#fffbe7','#e9ecea','#b2acac']),ink,1.21)
      for(let x of [-25,-17,4,11])line([-7,-34,x,-10],'#8b766469',.77)
      line([-31,-10,-21,-20,-12,-31,-7,-36,-1,-28,7,-18,16,-6],dark,2.91)
      line([-31,-10,-21,-20,-12,-31,-7,-36,-1,-28,7,-18,16,-6],base,1.52)
      line([-29,-9,-16,-10,-6,-11,4,-10,14,-7],dark,2.5)
      line([-29,-9,-16,-10,-6,-11,4,-10,14,-7],base,1.4)
      line([-29,-10,-16,-11,-6,-12,4,-11,14,-8],gold,.61)
      for(let s of [-1,1]){
        const p=s<0?[-30,-10,-27,8]:[15,-6,27,8]
        line(p,ink,1.54);line(p,flax,.74)
      }
      // Three clear green leaves, a non-military sign against unbleached linen.
      oval(-7,-19.8,9.26,9.08,'#fffbe4')
      for(let [x,y,a] of [[-7,-23.9,.1],[-10.67,-19.3,-.88],[-3.31,-19.5,.88]]){
        oval(x,y,2.23,4.87,'#136649',a)
        oval(x-.42,y-.43,1.55,4.17,'#249455',a)
      }
      line([-7,-13.6,-7,-24.3],'#167246',.96)
      line([-13,-21.64,-7,-16.8,-1.59,-21.4],'#7abb55',1.03)
      line([-7.62,-15,-7.62,-22],'#baf780',.54)
      for(let y of [8,10,12])beam(-13,y,3,y,2.11)
      crate(18,11,1.07);herb(24,11,.92);herb(-23,10,1.1)
      for(let [x,y,color] of [[14,2,'#458990'],[18,1,'#157458'],[21,3,'#c38a30']]){
        oval(x,y,2.1,2.63,ink);oval(x,y-.24,1.6,2.09,color)
        rect(x-.86,y-3.4,1.78,1.53,bronze);rect(x-.88,y-3.8,1.78,.67,sun)
        oval(x-.66,y-.97,.5,.73,'#faffcb')
      }
      pole(11,-42,-58)
    }
    if(kind==='tower')tower()
    else if(kind==='palisade')palisade()
    else tent()
  }
  function foundation(g,kind){
    const {shape,line,oval}=brush(g)
    const [w,h]=kind==='tower'?[25,11]:kind==='tent'?[32,12]:[36.5,14.5]
    oval(1,5,w+2,h,'#17191e50')
    oval(0,4.5,w+.5,h-.18,'#261a1838')
    oval(-.5,3.4,w-.5,h-.8,'#261a1873')
    oval(0,1,w,h,'#6b5034')
    oval(0,.1,w-1,h-1,'#a68050')
    for(let j=0;j<27;j++){
      const a=j*pi/13.5,k=.91+.11*Math.sin(j*19.53)
      const x=w*Math.sin(a)*k,y=h*Math.cos(a)*k+.5
      oval(x,y,1.4+j%3*.37,.78,j%3?'#58402c':'#464234',Math.sin(j)*.7)
      oval(x-.1,y-.59,1.35,.69,j%2?'#ac9269':'#c4a371')
    }
    for(let x of [-w*.7,-w*.23,w*.3,w*.68]){
      shape([x-3,-h*.48,x+1,-h*.55,x+4,-h*.37,x,-h*.28],'#6e482d')
      line([x-6,3,x,1,x+7,3],'#714826b9',1.16)
    }
    for(let j=0;j<38;j++){
      const x=Math.sin(j*7.31)*w*.67,y=Math.cos(j*21.4)*h*.7
      oval(x,y,.91,.48,j%2?'#5d3c2377':'#f5c7788a')
    }
  }
  function scaffold(g,kind,build,t,cut){
    const {line,shape,oval,grad,rect,shine}=brush(g)
    const wall=kind==='palisade'
    const w=kind==='tower'?23:30
    const top=wall?-8-build*17:Math.max(-44,cut-7)
    const head=wall?Math.max(-21,Math.min(24,cut+3)):(Math.sin(build*8)*.61)*w
    if(build<.09)g.globalAlpha*=.59+4*build
    if(build>.88)g.globalAlpha*=Math.min(1,(1-build)*8.33)
    function stick(x,y,X,Y,k=1.75){
      line([x,y,X,Y],ink,k+1.23)
      line([x,y,X,Y],'#af6c31',k)
      line([x-.36,y-.52,X-.36,Y-.52],flax,k*.32)
    }
    if(build>.04){
      const left=wall?head-9:-w,right=wall?head+9:w
      const count=wall?1:2
      for(let j=0;j<count;j++){
        const a=left+j*w,b=wall?right:a+w
        stick(a,8,b,top,1.17)
        stick(a,top,b,7,1.11)
        stick(a,11,a,top-3)
        stick(b,11,b,top-3)
        for(let x of [a,b]){
          for(let y of [8,top-1,top+.1,top+1.28])line([x-1.76,y,x+1.6,y+.49],sun,.65)
        }
      }
      stick(left-3,top,right+3,top,3)
      stick(left-3,top+2,right+3,top+2,1.24)
      if(!wall&&top< -8){
        stick(w-8,10,w-3,top,1.14)
        stick(w-14,10,w-9,top,1.14)
        for(let y=7;y>top;y-=4.1){
          const x=w-11+(y-10)*5/(top-10)
          stick(x-3,y,x+3,y,.86)
        }
      }
    }
    // Loose boards, saw horse and a mallet strike at the current workface.
    for(let j=0;j<3;j++)stick(-28+j*2,9-j*2.6,-9+j,13-j*2.6,2.25)
    line([-23,2,-25,10],ink,1.33);line([-13,4,-15,12],ink,1.33)
    shape([8,11,11,3,16,3,21,13,17,13,14,6,11,12],'#844920',ink,1.21)
    stick(7,3,24,4,2.37)
    const strike=(1-Math.cos(t*8))*.5
    g.save();g.translate(head-6,top-6.5);g.rotate(-.86*strike)
    stick(-2,0,6,0,2.1)
    g.translate(6,0)
    rect(-2.73,-4.9,5.46,9.7,ink)
    rect(-2.18,-4.2,4.36,8.46,grad(-2,0,2,0,steel))
    rect(-2.25,-.8,4.5,1.6,bronze)
    g.restore()
    if(strike<.29){
      for(let j=1;j<=3;j++){
        const x=head+j*3+strike*8,y=top-6-j*1.4-strike*12
        if(j===1)shine(x,y,1.57,sun)
        else oval(x,y,.98,.66,gold)
      }
    }
  }
  function colorsAt(g,x,y,hero,t,life,flip){
    const {shape,line,shine}=brush(g)
    const [dark,base,bright]=colors[hero],a=Math.sin(t*2.61+x)*1.45
    g.save();g.translate(x,y);g.scale(flip?-1:1,1)
    const end=life>.28?[17,a+.42,13.73,5+a,17.4,10.6+a]:
      [14.4,a+.6,11,3.8+a,14,4,10.2,7.4+a,13.4,9+a,9.64,9+a]
    shape([0,0,8,-1,...end,7,9.82,0,11],base,ink,1.29)
    shape([0,10,6.4,6.8,10.4,6.1+a,life>.28?15.2:9.5,9.6+a,7,9.5],dark)
    line([1,.7,8,-.4,14,.89+a],bright,1.1)
    shine(6.4,4.63,3.73,hero===1?dark:sun)
    g.restore()
  }
  function worn(g,kind,p,t){
    const {line,oval,shine,halo}=brush(g)
    const [x,y,X,Y]=kind==='tower'?[12,-16,-14,-26]:kind==='tent'?[13,-20,-18,-9]:[-10,-8,18,-13]
    g.save()
    g.globalAlpha*=Math.min(1,(.75-p)*2.75)
    for(let [u,v] of [[x,y],[X,Y]]){
      halo(u,v,6.12,'#412420b3')
      const crack=[u-1,v-4,u+1.8,v-1,u-.53,v+.6,u+2,v+3.9]
      line(crack,'#f7dd96',1.82);line(crack,ink,1.01)
      line([u+1.8,v-1,u+4.18,v-1.65],ink,.79)
    }
    if(p<.35){
      g.globalAlpha*=1-p*1.9
      for(let i=0;i<4;i++){
        const d=(t*.61+i*.25)%1,u=x+Math.sin(t*.74+i)*1.43+3*d,v=y-16*d
        oval(u,v,1.44+3.34*d,1.44+3.34*d,i%2?'#49394292':'#b2aba49e')
      }
      shine(x,y,1.34+Math.sin(t*4.37),gold)
    }
    g.restore()
  }
  function layer(g,key,render){
    if(!cache.has(key)){
      const page=g.canvas?.ownerDocument||(typeof document!=='undefined'&&document)
      const make=(w,h)=>{
        const tile=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w,h)
          :page?page.createElement('canvas'):new g.canvas.constructor(w,h)
        tile.width=w;tile.height=h
        return tile
      }
      const large=make(240,246),small=make(80,82),target=large.getContext('2d')
      target.scale(3,3);target.translate(40,61);target.lineCap=target.lineJoin='round'
      render(target)
      const thumb=small.getContext('2d')
      thumb.imageSmoothingQuality='high';thumb.drawImage(large,0,0,80,82)
      cache.set(key,{large,small})
    }
    return cache.get(key)
  }
  return function paintFieldwork(g,kind,hero,clock=0,build=1,life=1){
    const t=clock,wall=kind==='palisade'
    const [x,y,flip]=kind==='tower'?[-21,-58,true]:wall?[13,-45,false]:[11,-58,false]
    const cut=wall?-40+80*build:14-76*build
    const size=g.getTransform&&Math.abs(g.getTransform().a)<.79?'small':'large'
    g.save();g.lineCap=g.lineJoin='round'
    if(build<1){
      const ground=layer(g,'soil-'+kind,ctx=>foundation(ctx,kind))[size]
      g.drawImage(ground,-40,-61,80,82)
      g.save()
      g.beginPath()
      if(wall)g.rect(-40,-61,cut+40,82)
      else g.rect(-40,cut,80,21-cut)
      g.clip()
      const rising=layer(g,'build-'+kind+hero,ctx=>art(ctx,kind,hero))[size]
      g.drawImage(rising,-40,-61,80,82)
      g.restore()
      scaffold(g,kind,build,t,cut)
    }else{
      const complete=layer(g,kind+hero,ctx=>{
        foundation(ctx,kind)
        art(ctx,kind,hero)
      })[size]
      g.drawImage(complete,-40,-61,80,82)
    }
    if(build>=.93)colorsAt(g,x,y,hero,t,life,flip)
    if(build>=.93&&life<.75)worn(g,kind,life,t)
    if(build>=.89){
      const {shine,halo,oval}=brush(g)
      if(kind==='tower'){
        const u=15.4+1.7*Math.sin(t*1.64),r=2+Math.sin(t*1.87)
        halo(u,-46,r+3.3,'#9afcff8a')
        shine(u,-46,r,'#e6fffd')
      }else if(kind==='tent')for(let j=0;j<3;j++){
        const d=(t*.31+j*.333)%1,z=Math.sin(pi*d)
        const x=j===2?20+j+Math.sin(t+j): -25+j*5+Math.sin(t+j)
        oval(x,-2-d*14,z*.98,z*.98,'#dbff95')
      }
    }
    g.restore()
  }
})()
