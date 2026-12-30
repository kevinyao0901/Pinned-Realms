// Small-scale life on the banks. Paint once, after the water and before the
// bridges. Only use fixed terrain and a private seed, never the battle clock,
// owner, visibility, army positions or the simulation's random stream.
function paintLandscape(g,t,capitals,posts,roads,ridges,biomes){
  const {W,H,seed,river,widthAt,bridges,creek,branch,fords,lakes,lakeEdge,coast,bay,blocked}=t
  let n=(seed^0x62bd390d)>>>0
  const rand=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)
  const tau=Math.PI*2,between=(a,b)=>a+(b-a)*rand()
  function path(p,fill,stroke,w=1){
    g.beginPath();g.moveTo(p[0],p[1])
    for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
    if(fill){g.closePath();g.fillStyle=fill;g.fill()}
    if(stroke){g.lineWidth=w;g.strokeStyle=stroke;g.stroke()}
  }
  const line=(p,c,w)=>path(p,null,c,w)
  function disc(x,y,a,b,c,r=0){
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r,0,tau);g.fill()
  }
  function gradient(x,y,X,Y,...colors){
    const a=g.createLinearGradient(x,y,X,Y)
    colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c))
    return a
  }
  function haze(x,y,w,h,c,angle=0){
    g.save();g.translate(x,y);g.rotate(angle);g.scale(w,h)
    const fill=g.createRadialGradient(0,0,.08,0,0,1)
    fill.addColorStop(0,c);fill.addColorStop(1,c.slice(0,7)+'00')
    g.fillStyle=fill;g.fillRect(-1,-1,2,2);g.restore()
  }
  const keepClear=capitals.map(({x,y})=>[x,y,140]).concat(posts.map(({x,y})=>[x,y,85]))
  for(const y of bridges)keepClear.push([river(y),y,88])
  if(branch)for(const x of fords)keepClear.push([x,creek(x),57])
  const villages=[],plants=[]
  const near=(x,y,r,sites)=>sites.some(([a,b,s])=>(a-x)**2+(b-y)**2<(s+r)**2)
  function open(x,y,r){
    if(x<r+30||x>W-r-30||y<r+34||y>H-r-22||near(x,y,r,keepClear)||near(x,y,r,villages))return false
    if(blocked(x,y)||roads.on({x,y})||biomes&&biomes.kind({x,y})!=='grass')return false
    return !ridges.some(([a,b,w,h])=>((x-a)/(w+r))**2+((y-b)/(h+r+25))**2<1.1)
  }

  // Sun on the lee of a bank. Keep the open middle of the river clear for
  // the live ferry, birds and ripples. Longer stretches of ocean take swells.
  function sheen(x,y,len,alpha){
    const a=g.globalAlpha
    g.globalAlpha=a*alpha
    for(let i=0;i<10;i++){
      const u=x+between(-.55,.55)*len,v=y+between(-5,5)
      disc(u,v,len*between(.04,.25),between(.29,.76),i%4?'#d3fffdaa':'#fffbe5')
    }
    g.globalAlpha=a
  }
  function shore(){
    for(let y=5;y<H;y+=between(6,14)){
      const x=river(y),r=widthAt(y)
      if(coast){
        const s=coast===1?1:-1,edge=coast===1?bay(y):W-bay(y)
        const rolling=[]
        for(let i=0;i<=9;i++){
          const j=y+i*1.1,h=bay(j)
          rolling.push((s===1?0:W)+s*(h-11-1.4*Math.sin(j*.31)),j)
        }
        if(!branch||Math.abs(creek(edge)-y)>34){
          line(rolling,'#bce3dc5c',1.3)
          if(rand()<.42)sheen(edge-15*s,y,10,.64)
        }
      }
      if(bridges.some(b=>Math.abs(y-b)<42))continue
      for(const s of [-1,1]){
        const at=f=>river(f)+s*(widthAt(f)-8)
        if(branch&&Math.abs(creek(x+s*r)-y)<32)continue
        const a=at(y),b=at(y+6),c=at(y+12)
        line([a,y,b,y+6,c,y+12],s===1?'#61ebd934':'#0f294933',between(3,8))
        if(rand()<.32)sheen(a-s*2,y,7,.48)
        if(rand()<.37){
          const u=x+s*(r+between(8,15))
          if(open(u,y,7))plants.push([u,y,between(.36,.88),rand()<.18?1:0])
        }
      }
    }
    for(const q of lakes){
      haze(q.x,q.y+.08*q.h,.71*q.w,.62*q.h,'#0625477a')
      haze(q.x-.09*q.w,q.y-.22*q.h,.57*q.w,.34*q.h,'#4f9cac4e')
      for(let j=0;j<60;j++){
        const a=rand()*tau,r=lakeEdge(q,a)
        const x=q.x+q.w*r*Math.cos(a),y=q.y+q.h*r*Math.sin(a)
        const u=Math.cos(a),v=Math.sin(a)
        if(j<22){
          const b=between(.37,.76)
          disc(q.x+(x-q.x)*b,q.y+(y-q.y)*b,between(3,10),between(.3,.93),j%3?'#6ecbd34d':'#091d354a')
        }
        if(j%4===0){
          const X=x-11*u,Y=y-9*v
          haze(X,Y,12,6,j%8?'#35c5ac7b':'#16545288',a+Math.PI/2)
          if(rand()<.59)sheen(X,Y,7,.57)
        }
        if(j<15&&open(x+u*13,y+v*13,8))plants.push([x+u*13,y+v*13,between(.45,1.02),rand()<.2?1:0])
      }
      for(let j=0;j<8;j++)sheen(q.x-q.w*.28+between(-9,9),q.y+between(-.48,.16)*q.h,between(5,14),between(.25,.68))
      // This pontoon ends in the lake, away from every playable crossing.
      const flank=rand()<.5?-1:1
      const x=q.x+flank*q.w*lakeEdge(q,flank<0?Math.PI:0)
      if(q.w>78&&q.h>46&&open(x+flank*9,q.y,11)&&rand()<.84){
        g.save();g.translate(x,q.y);g.scale(-flank,1);g.transform(1,.13,0,1,0,0)
        disc(15,4,23,5,'#0c222987')
        line([-6,-2,33,-2,33,4,-6,4],'#473928',1.9)
        for(let j=-6;j<=34;j+=2.8){
          const u=between(-.55,.55)
          path([j,-4+u,j+2.6,-4+u,j+2.6,4+u,j,4+u],gradient(j,-4,j,4,'#f2cf8e','#926b40','#483c2f'))
        }
        for(let j=0;j<=31;j+=15)for(const s of [-4,4]){
          line([j,s+2,j,s-4],'#332f20',2.6);disc(j,s-4,1.4,.82,'#dfbb7d')
        }
        g.translate(23,10);g.rotate(-.2)
        disc(1,2,13,3.6,'#19363a99')
        path([-12,-3,-7,1,6,2,13,-3,9,2,4,3,-7,2],'#40281b')
        path([-12,-3,-4,-4,4,-4,13,-3,6,.4,-4,0],'#654a2b','#d8a762',1)
        path([-3,-.3,-4,-4,-2,-7,3,-7,5,-4,4,0],gradient(0,-7,0,0,'#fff2be','#b58c53','#715438'))
        line([1,-3,9,3],'#dbc183',.85)
        g.restore()
      }
    }
  }
  // Bake a small handful of layered tree crowns once, then draw with varied
  // scale in painter's order. The upper left face catches the afternoon sun.
  function treeTiles(){
    const tiles=surface(12*80,80),ctx=tiles.getContext('2d'),target=g
    g=ctx
    const shades=[
      ['#202f20','#2b411c','#496321','#70842c','#a1ad47','#dace6c'],
      ['#3b311c','#64431c','#965323','#bd7929','#d99b41','#efc764'],
      ['#172b21','#26452a','#44602a','#647c32','#8f9a44','#c6bb66']]
    for(let k=0;k<12;k++){
      const colors=shades[k>>2]
      g.save();g.translate(k*80+33,61);g.scale(1.8,1.8)
      disc(2,0,8.7,3.8,'#13231566')
      line([-1,1,.2,-10,-5,-16],'#463927',2)
      line([0,-3,5,-12],'#413926',1.15)
      const clusters=[[-4,-10,5],[4,-10,5],[0,-10,6],[-5,-15,5],[5,-15,5],[0,-18,7],[0,-12,4]]
      for(const [u,v,b] of clusters){
        const x=u+between(-1.5,1.5),y=v+between(-1.5,1.5),r=b*between(.91,1.18)
        disc(x,y,r,r*.84,colors[0])
        for(let j=0;j<38;j++){
          const a=rand()*tau,d=Math.sqrt(rand())*r,dx=d*Math.cos(a),dy=d*Math.sin(a)
          const light=.28+.32*(-u-v-9)/16-.42*(dx+dy)/r+.28*rand()
          const i=Math.max(1,Math.min(5,Math.floor(light*4)))
          disc(x+dx,y+.82*dy,between(1.1,2.5),between(.75,1.92),colors[i],-.32)
          if(i>2)disc(x+dx-.03,y+.82*dy-1,1.1,.54,colors[Math.min(i+1,5)],-.41)
        }
      }
      g.restore()
    }
    g=target
    return tiles
  }
  function groves(){
    const tiles=treeTiles()
    plants.sort((a,b)=>a[1]-b[1])
    for(const [x,y,k] of plants)haze(x+9*k,y+1.4*k,20*k,7*k,'#1920109e',.19)
    for(const [x,y,k,type] of plants){
      const i=type*4+Math.floor(rand()*4)
      g.drawImage(tiles,i*80,0,80,80,x-18.33*k,y-33.89*k,44.44*k,44.44*k)
    }
    tiles.width=tiles.height=1
  }
  function mill(x,y,k){
    g.save();g.translate(x,y);g.scale(k,k)
    haze(11,2,26,7,'#241912b0',.16)
    line([0,-1,27,4],'#2411084d',8)
    path([-10,0,-6,-25,6,-25,10,0,5,2,-5,2],gradient(-10,0,10,2,'#a2865e','#eed5a2','#b49b74','#604d37','#433328'),'#473523',.95)
    path([-10,-23,-6,-29,-1,-33,5,-30,10,-23,7,-20,-6,-20],gradient(-9,-30,8,-26,'#da914d','#ad542f','#612f21','#41251e'),'#39291b')
    line([-10,-23,-4,-21,6,-21,10,-23],'#edbf73',.95)
    path([-4,1,-4,-4,-2,-7,0,-6,1,-4,1,1],'#49341e')
    for(const i of [-3,4])line([i,-14,i,-11],'#362317',1.9)
    g.translate(-1,-21);g.rotate(-.51)
    for(let j=0;j<4;j++){
      line([0,0,0,-23],'#33281b',1.65)
      path([.6,-7,4,-8,5,-21,1,-22],gradient(-1,-8,4,-21,'#b19c6c','#f4dfad','#dfbf88'),'#63523a',.72)
      for(let y=-9;y>=-21;y-=3.5)line([0,y,4.4,y-.2],'#97754e',.74)
      g.rotate(Math.PI/2)
    }
    disc(0,0,2.7,2.7,'#513824');disc(-.5,-.5,1.32,1.32,'#f2c489')
    g.restore()
  }
  function pavilion(x,y,k){
    g.save();g.translate(x,y);g.scale(k,k)
    haze(9,2,29,8,'#201909b7',.16)
    path([-16,1,-13,-4,10,-4,16,1,7,5,-9,5],'#534938','#342819')
    path([-16,-1,-8,-5,10,-5,16,-1,7,2,-9,2],'#b29976')
    for(const x of [-11,-5,6,11]){
      line([x,-.8,x,-17],'#431d17',2.7)
      line([x-.5,-2,x-.5,-15],'#be5630',1)
    }
    for(let x=-10;x<11;x+=3)line([x,-1,x,-6],'#7f3821',1.4)
    line([-12,-6,12,-6],'#e29d56',1.4)
    for(const s of [-1,1]){
      line([s*14,-14,s*14,-7],'#3d2d1a',.84)
      disc(s*14,-11,1.88,2.45,'#952e14');disc(s*14-.46,-11.56,1.16,1.55,'#ffb258')
    }
    for(let j=0;j<2;j++){
      const y=-14-j*9,w=19-6*j
      path([-w,y-5,-w*.6,y-5,-3,y-11,2,y-11,w*.65,y-5,w,y-5,w-4,y-2,8,y,0,y+1,-9,y,-w+3,y-2],
        gradient(-w,y-6,w,y,'#4d8877','#2a5051','#192c31'),'#332319')
      for(let v=-.8;v<.9;v+=.2)line([v*3,y-10,v*w,y-v*v*4],'#a5b4a359',.93)
      line([-w,y-5,-w*.62,y-1,0,y+1,w*.62,y-1,w,y-5],'#efc26b',1.23)
    }
    line([0,-33,0,-38],'#3d2a21',2)
    disc(-.36,-37,1.6,2.3,'#d8a052')
    g.restore()
  }
  // Cropland follows roads. Check a lattice over the entire patch: a field
  // may not straddle a bluff, bridge, road, district centre or lake.
  function field(x,y,slope,side){
    const sx=side*(rand()<.5?-1:1)*between(.21,.64)
    if(x<215||x>W-215||y<178||y>H-177||!open(x,y,57))return false
    for(let u=-54;u<=54;u+=13.5)for(let v=-32;v<=32;v+=16){
      const a=x+u+v*sx,b=y+v+u*slope
      if(blocked(a,b)||roads.on({x:a,y:b}))return false
    }
    villages.push([x,y,86])
    g.save();g.translate(x,y);g.transform(1,slope,sx,1,0,0)
    haze(0,0,80,55,'#a085379c')
    const colors=[['#77542c','#c3953b','#ffe290'],['#514822','#8a952f','#d7d472'],['#865e32','#a16a30','#e4b365']]
    const style=Math.floor(rand()*4)
    const homestead=rand()<.55
    for(const v of [-30,1])for(const u of [-51,1]){
      if((homestead&&u*side>0&&v<0)||(style===1&&v<0)||(style===2&&u*side>0&&v>0)){
        haze(u+25,v+14,32,24,'#71511f81')
        if(!homestead||v>0||u*side<=0){
          for(let j=0;j<8;j++){
            const a=u+6+12*(j%4)+between(-2,2),b=v+7+(j>3?13:0)
            plants.push([x+a+sx*b,y+b+slope*a,between(.43,.72),rand()<.22?1:0])
          }
        }
        continue
      }
      const [soil,plant,sun]=colors[Math.floor(rand()*3)]
      g.save();g.translate(u,v)
      g.globalAlpha=.62
      path([0,1,49,-1,50,28,0,28],gradient(0,0,3,29,soil,plant,soil),'#463819ba',1.32)
      g.globalAlpha=.64
      for(let j=2;j<49;j+=4.3){
        line([j,-.1,j-1,16,j,27],plant,2.58)
        line([j-.8,0,j-1.8,16,j-.8,26],sun,.66)
        for(let f=0;f<6;f++){
          const y=between(1,26)
          disc(j+between(-1.65,.7),y,between(.5,1.24),.61,f%3?sun:soil)
        }
      }
      line([0,28,50,28],sun,1.15)
      g.restore()
    }
    for(let j=-50;j<50;j+=8){
      line([j,31,j+8,31],'#504320',2)
      line([j,31,j,27],'#413723',1.9)
      disc(j,27,.98,.63,'#ead499')
    }
    g.restore()
    const east=x>W/2
    if(homestead){
      const u=side*36,v=-10
      ;(east?pavilion:mill)(x+u+sx*v,y+v+slope*u,.86)
    }
    for(let j=0;j<5;j++){
      const u=-side*51+between(-5,5),v=between(-22,31)
      plants.push([x+u+sx*v,y+v+slope*u,between(.42,.87),rand()<.12?1:0])
    }
    return true
  }
  function lanes(){
    const plots=[]
    for(const route of roads.lanes)for(let j=1;j<route.length;j++){
      const p=route[j-1],q=route[j],dx=q.x-p.x,dy=q.y-p.y,len=Math.hypot(dx,dy)
      if(len<1)continue
      const u=dx/len,v=dy/len,angle=Math.atan2(dy,dx)
      for(let d=rand()*24;d<len;d+=between(17,33)){
        const x=p.x+u*d,y=p.y+v*d
        for(const s of [-1,1]){
          const a=x-9*v*s,b=y+9*u*s
          if(blocked(a,b))continue
          haze(a,b,between(15,24),between(4,10),'#7e5b2f71',angle)
          for(let l=0;l<4;l++){
            const r=between(-11,11),h=between(-6,8)
            disc(a+r*u-h*v,b+r*v+h*u,between(1.1,3.4),between(.42,1.16),l%3?'#70422149':'#fae2a657',angle)
          }
          if(rand()<.12){
            const off=between(23,34),X=x-v*s*off,Y=y+u*s*off
            if(open(X,Y,11)){
              const kind=rand()<.19?1:2
              for(let k=0;k<3;k++)plants.push([X+between(-6,6),Y+between(-8,8),between(.41,.96),kind])
            }
          }
        }
      }
      for(let d=between(45,90);d<len-30;d+=62){
        const off=between(72,111)*(rand()<.5?-1:1)
        plots.push([p.x+u*d-v*off,p.y+v*d+u*off,between(-.3,.25),off<0?1:-1])
      }
    }
    // Draw from both flanks, so the first lanes cannot take every site.
    while(plots.length&&villages.length<10){
      const k=Math.floor(rand()*plots.length)
      const pick=plots[k];plots[k]=plots[plots.length-1];plots.pop()
      field(...pick)
    }
  }
  g.save();g.lineCap=g.lineJoin='round'
  shore()
  lanes()
  for(const [i,y] of bridges.slice(0,3).entries()){
    if(i===1)continue
    for(const side of [-1,1]){
      const x=river(y)+side*95,Y=y+between(39,50)
      if(!near(x,Y,8,villages)&&!blocked(x,Y)&&!roads.on({x,y:Y})){
        if(i===0&&side<0)mill(x,Y,.87)
        else if(i===2&&side>0)pavilion(x,Y,.94)
        for(let j=0;j<3;j++){
          const a=x+side*between(16,32),b=Y+between(-18,15)
          if(open(a,b,8))plants.push([a,b,between(.63,.96),i===0?2:1])
        }
      }
    }
  }
  groves()
  g.restore()
}
