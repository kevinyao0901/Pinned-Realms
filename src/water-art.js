// Static relief for the atlas. Do not sample the base image: it may come from
// a file:// URL. Geography is supplied by the game and is never modified here.
const {paintWaterfront,paintCrossings}=(()=>{
  const tau=Math.PI*2
  function random(seed){
    let n=1+(Math.abs(seed||1)%2147483646)
    return ()=>((n=n*16807%2147483647)/2147483647)
  }
  function artist(g){
    function shape(p,fill,outline,w=1){
      g.beginPath();g.moveTo(p[0],p[1])
      for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
      if(fill){g.closePath();g.fillStyle=fill;g.fill()}
      if(outline){g.strokeStyle=outline;g.lineWidth=w;g.stroke()}
    }
    function stroke(p,t,w=1){shape(p,null,t,w)}
    function oval(x,y,w,h,t,angle=0){
      g.beginPath();g.ellipse(x,y,w,h,angle,0,tau);g.fillStyle=t;g.fill()
    }
    function grad(x,y,X,Y,...palette){
      const a=g.createLinearGradient(x,y,X,Y)
      palette.forEach((v,j)=>a.addColorStop(j/(palette.length-1),v))
      return a
    }
    function box(x,y,w,h,t){g.fillStyle=t;g.fillRect(x,y,w,h)}
    return {shape,stroke,oval,grad,box}
  }
  // Noise is sampled in world coordinates, so strips meet without seams and
  // the river and its tributary share one bed rather than overlapping strokes.
  function bed(g,t){
    const {W,H,river,widthAt,bay,coast,lakes,lakeEdge,creek,branch}=t
    const rand=random(t.seed),noise=new Float32Array(65536)
    for(let j=0;j<noise.length;j++)noise[j]=2*rand()-1
    function n(x,y){
      const u=Math.floor(x),v=Math.floor(y),f=x-u,k=y-v
      const a=(u&255),b=(u+1)&255,row=(v&255)<<8,next=((v+1)&255)<<8
      return (noise[row+a]*(1-f)+noise[row+b]*f)*(1-k)+(noise[next+a]*(1-f)+noise[next+b]*f)*k
    }
    const dist=new Float32Array(W),sun=new Float32Array(W),type=new Uint8Array(W)
    const tributary=new Float32Array(W),slope=new Float32Array(W)
    let low=H,high=0
    if(branch)for(let x=0;x<W;x++){
      const y=tributary[x]=creek(x+.5),d=(creek(x+1.5)-creek(x-.5))*.5
      slope[x]=1/Math.sqrt(1+d*d)
      low=Math.min(low,y-46);high=Math.max(high,y+46)
    }
    // Tabulate the polar outline and its surface normals once per lake.
    const pools=lakes.map(q=>{
      const edge=[],depth=[],light=[]
      for(let j=0;j<512;j++){
        const a=j*tau/512,r=lakeEdge(q,a),f=(lakeEdge(q,a+.005)-lakeEdge(q,a-.005))/(.01*r)
        const dx=(Math.cos(a)+f*Math.sin(a))/q.w,dy=(Math.sin(a)-f*Math.cos(a))/q.h
        edge.push(r);depth.push(1/Math.sqrt(dx*dx+dy*dy));light.push((.72*dy-.69*dx)*depth[j])
      }
      return {q,edge,depth,light,inner:Math.min(q.w,q.h)}
    })
    const band=96
    const tile=typeof OffscreenCanvas==='function'?new OffscreenCanvas(W,H)
      :g.canvas.ownerDocument?g.canvas.ownerDocument.createElement('canvas'):new g.canvas.constructor(W,band)
    tile.width=W;tile.height=H
    const a=tile.getContext('2d'),image=a.createImageData(W,band),data=image.data
    for(let y0=0;y0<H;y0+=band){
      const rows=Math.min(band,H-y0)
      data.fill(0)
      for(let j=0;j<rows;j++){
        const y=y0+j+.5,c=river(y),w=widthAt(y)
        dist.fill(40)
        const velocity=(river(y+1)-river(y-1))*.5,spread=(widthAt(y+1)-widthAt(y-1))*.5
        for(let s of [-1,1]){
          const edge=c+s*w,dx=velocity+s*spread,norm=1/Math.sqrt(1+dx*dx)
          const l=Math.max(0,Math.floor(s<0?edge-35:c)),r=Math.min(W,s<0?c:edge+35)
          for(let x=l;x<r;x++){
            const d=s*(x+.5-edge)*norm
            if(d<dist[x]){
              dist[x]=d;sun[x]=-s*(.69+.72*dx)*norm;type[x]=0
            }
          }
        }
        if(coast){
          const right=coast===2,edge=bay(y),dx=(bay(y+1)-bay(y-1))*.5
          const norm=1/Math.sqrt(1+dx*dx)
          for(let i=0;i<edge+53&&i<W;i++){
            const x=right?W-1-i:i,d=(i+.5-edge)*norm
            dist[x]=d;sun[x]=((right?.69:-.69)-.72*dx)*norm;type[x]=1
          }
        }
        if(branch&&y>=low&&y<=high){
          const l=branch===1?0:Math.ceil(c-.5),r=branch===1?c-.5:W
          for(let x=l;x<r;x++){
            const dy=y-tributary[x],d=(Math.abs(dy)-20)*slope[x]
            if(d<dist[x]){
              dist[x]=d;sun[x]=(dy>0?.94:-.94)*slope[x];type[x]=2
            }
          }
        }
        for(let {q,edge,depth,light,inner} of pools){
          const dy=(y-q.y)/q.h
          if(Math.abs(dy)>1.25+23/q.h)continue
          const l=Math.max(0,Math.floor(q.x-q.w*1.25-24)),r=Math.min(W,q.x+q.w*1.25+24)
          for(let x=l;x<r;x++){
            const dx=(x+.5-q.x)/q.w,z=(Math.atan2(dy,dx)*512/tau+512.5)&511
            const radius=Math.sqrt(dx*dx+dy*dy),outer=(radius-edge[z])*depth[z]
            // Fade irregular shoals into one basin, including the centre of
            // long, narrow lakes where polar normals would form a starburst.
            const w=Math.max(0,Math.min(1,(.81-radius)*1.95))
            const d=outer*(1-w)+(radius-1)*inner*w
            if(d<dist[x]){dist[x]=d;sun[x]=light[z];type[x]=3}
          }
        }
        for(let x=0;x<W;x++){
          if(dist[x]>18)continue
          const k=(j*W+x)*4,kind=type[x]
          const broad=n(x*.031,y*.031),local=n(x*.122,y*.122),stone=n(x*.37,y*.37)
          const grain=noise[(((y|0)&255)<<8)+(x&255)]
          const beach=kind===1?1.2:.72
          const d=dist[x]+1.1*local+.63*stone+.38*grain
          if(d>0){
            // Waterline, gravel slope, then dry grass fading into the base art.
            const width=beach*(6+3*broad+1.8*local)
            const a=Math.max(0,Math.min(1,1-(d-width-1)/7))
            if(a===0)continue
            const turf=Math.min(1,Math.max(0,(d-width+.8*stone+grain)*.36))
            const light=15*sun[x]+26*broad+17*local+28*stone+19*grain
            const edge=d<1.45?14-d*12:d<3.25?-22+4*d:0
            data[k]=166-83*turf+light+edge
            data[k+1]=141-59*turf+.87*light+edge
            data[k+2]=91-53*turf+.75*light+edge
            data[k+3]=255*a
          }else{
            // Oblique currents follow the bed. Broader reflections stay
            // horizontal across all four kinds of water.
            const flow=kind===0?n((x-c)*.36+broad*.7,y*.072):kind===2?n(x*.083,(y-tributary[x])*.35):0
            const wave=n(x*.115+local*.22,y*.81+broad*.8)
            const depth=-d+.95*stone+1.6*local+1.6*broad
            const shoal=Math.min(1,Math.max(0,1-depth/(kind===2?19:kind===0?26:39)))
            const bank=Math.min(1,Math.max(0,1-depth/6))
            const deep=Math.min(1,Math.max(0,(depth-19)*.03))
            const spark=Math.max(0,wave-.49)*56+Math.max(0,flow-.53)*52
            const foam=kind===1&&Math.abs(d+5+broad*4)<1.2&&wave>-.1?53:0
            const v=10*broad+6*local+5*grain+8*flow+10*wave+spark+foam
              +(sun[x]*27+10*grain+18*stone)*bank-(d> -1.6?22:0)
              -Math.max(0,1+d/14)*Math.max(0,.4-sun[x])*19
            data[k]=26+49*shoal*shoal+64*bank+v
            data[k+1]=83+66*shoal+18*bank-22*deep+v
            data[k+2]=106+42*shoal-24*bank-24*deep+v
            data[k+3]=255
          }
        }
      }
      a.putImageData(image,0,y0)
    }
    g.drawImage(tile,0,0)
    tile.width=tile.height=1
  }
  function banks(g,t){
    const {W,H,river,widthAt,bay,coast,branch,creek,lakes,lakeEdge,fords,bridges,wet}=t
    const {shape,stroke,oval}=artist(g),rand=random(t.seed+3781)
    function stone(x,y,r,washed){
      const a=.54+rand()*.33
      oval(x-r*.24,y+.32*r,r*1.18,r*.67,'#12261f66')
      shape([x-r,y,x-r*.5,y-r*.48,x+.26*r,y-r*a,x+r,y-.15*r,x+r*.53,y+r*.42,x-.58*r,y+.46*r],
        washed?'#405749':'#5d5845')
      shape([x-r*.76,y-.14*r,x+.27*r,y-r*a,x+r,y-.15*r,x+r*.1,y+.13*r],rand()>.5?'#b19d76':'#998b71')
      stroke([x+.22*r,y-r*a,x+.8*r,y-.27*r],'#e5c995',.48)
      if(washed)stroke([x-r*1.5,y+.2*r,x-r*.66,y+.63*r,x+r*.4,y+.64*r,x+1.23*r,y+.26*r],'#cdf0d99c',.8)
    }
    function reeds(x,y,k){
      oval(x-1,y,4*k,2*k,'#2b321bbd')
      const n=5+Math.floor(rand()*4)
      for(let j=0;j<n;j++){
        const a=x+5*k*(rand()-.5),b=y-k*rand(),tip=a+(rand()-.52)*9*k
        const h=k*(3+rand()*7)
        shape([a-1,b,a+.48,b,tip,b-h],['#526117','#7e841f','#d3bc51','#879435'][j%4])
        if(j===1)stroke([tip,b-h,tip+.2,b-h-1.2*k],'#c2832c',1.25)
      }
    }
    function scrub(x,y,r){
      oval(x-r*.24,y-r*.14,r*1.4,r*.53,'#1827165a',-.19)
      oval(x-r*.14,y-r*.18,r*1.15,r*.48,'#151e0b78',-.12)
      for(let i=0;i<9;i++){
        const a=x+r*(rand()*1.65-.88),b=y-r*(1-i/9+rand()*.45),s=(.24+rand()*.48)*r
        oval(a,b,s,s*.79,'#2a340f')
        oval(a+.15*s,b-.24*s,s*.97,s*.74,i%2?'#52621b':'#435418')
        for(let j=0;j<15;j++){
          const u=rand(),v=rand()
          oval(a+s*(u*1.88-.87),b-s*v*.94,s*(rand()*.25+.09),s*.18,
            u+v>1.57?'#b1ad42':u+v>1.25?'#8f972c':u+v>.73?'#6e7c24':'#4c5a1a',-.42)
        }
      }
    }
    function shore(x,y,nx,ny,kind){
      if(Math.abs(x-W/2)<180&&bridges.some(b=>Math.abs(y-b)<34))return
      if(branch&&Math.abs(y-creek(x))<55&&fords.some(f=>Math.abs(x-f)<27))return
      // Suppress details that would run across a river mouth.
      const a=x+nx*5,b=y+ny*5
      if(Math.abs(a-river(b))<widthAt(b)||wet(a,b))return
      const chance=rand()
      if(chance<.32){
        const v=rand()*6-2
        const size=1.1+rand()**2*(kind===1?6.3:4.7)
        stone(x+nx*v,y+ny*v,size,v<0)
        if(size>3.2)stone(x+ny*size*1.4,y-nx*size*1.4,size*.48,false)
      }else if(chance<.53){
        const v=1+rand()*7
        reeds(x+v*nx,y+v*ny,.43+rand()*.87)
      }else if(chance<.59&&kind===3){
        for(let i=0;i<6;i++){
          const v=5+rand()*6,u=rand()*11-5
          const a=x+ny*u-nx*v,b=y-nx*u-ny*v
          oval(a,b,1.9,1,'#1a5040');oval(a+.25,b-.4,1.64,.84,i%3?'#86a342':'#b7bc50')
        }
      }else if(chance>.922){
        const v=6+rand()*7
        scrub(x+v*nx,y+v*ny,3+rand()*6.7)
      }else if(chance<.81){
        for(let i=0;i<4;i++){
          const u=rand()*6-3,v=rand()*4
          oval(x+u*ny+nx*v,y-u*nx+ny*v,.6+rand()*1.25,.35+rand()*.55,i%2?'#4b412dc2':'#d2bd8abc')
        }
      }
    }
    for(let y=0;y<H;y+=4+rand()*8){
      for(let s of [-1,1])shore(river(y)+s*widthAt(y),y,s,0,0)
      if(coast){
        const s=coast===1?1:-1,x=(coast===1?0:W)+s*bay(y)
        shore(x,y,s,0,1)
        if(branch&&Math.abs(creek(x)-y)<29)continue
        const f=5+rand()*10,a=[]
        for(let j=0;j<5;j++){
          const b=y+1.8*j
          a.push((coast===1?0:W)+s*(bay(b)-f+Math.sin(b*.9)*.86),b)
        }
        stroke(a,'#ecfff080',.55+rand()*.8)
      }
    }
    if(branch){
      for(let x=branch===1?0:W;branch===1?x<W/2+100:x>W/2-100;x+=(branch===1?1:-1)*(5+rand()*8)){
        if(branch===1?x>river(creek(x)):x<river(creek(x)))continue
        for(let s of [-1,1])shore(x,creek(x)+20*s,0,s,2)
      }
    }
    for(let q of lakes)for(let a=0;a<tau;a+=(4+rand()*7)/q.w){
      const k=lakeEdge(q,a),nx=Math.cos(a),ny=Math.sin(a)
      shore(q.x+nx*k*q.w,q.y+ny*k*q.h,nx,ny,3)
    }
    for(let i=0;i<160;i++){
      const y=rand()*H,d=2*rand()-1
      if(bridges.some(b=>Math.abs(y-b)<35))continue
      const p=[]
      for(let j=0;j<5;j++){
        const b=y+j*2.2
        p.push(river(b)+d*(widthAt(b)-4)+1.2*Math.sin(y+j),b)
      }
      stroke(p,'#b8e6d636',.45+rand()*.6)
    }
  }
  function paintWaterfront(ctx,terrain){
    ctx.save();ctx.lineCap=ctx.lineJoin='round'
    bed(ctx,terrain)
    banks(ctx,terrain)
    ctx.restore()
  }
  function paintCrossings(ctx,terrain){
    ctx.save();ctx.lineCap=ctx.lineJoin='round'
    const {bridges,river,creek,branch,fords,seed}=terrain
    const {shape,stroke,oval,grad,box}=artist(ctx),rand=random(seed+621871)
    const edge='#251e1be3',metal='#303b3b',gold='#dda347',sun='#ffe4a1',rope='#e1be79'
    const oak=['#a86b38','#aa733f','#b17a44','#ac7139','#be8248','#9b6437']
    const pine=['#93663c','#9b754f','#95744e','#906747','#a4845a','#92694c']
    const stone=['#a1987b','#baae8e','#b5a98a','#a7a183','#b9aa8a','#c1ad89']
    function slab(x,y,w,h,col){
      const k=.62+rand()*.65
      shape([x,y+k,x+k,y,x+w-k,y,x+w,y+.61,x+w,y+h-k,x+w-k,y+h,x+.72,y+h,x,y+h-.8],
        col,'#372f275c',.6)
      stroke([x+k,y+.25,x+w-k,y+.25,x+w-.22,y+1],'#ffedbd77',.65)
      stroke([x+1.2,y+h-.51,x+w-1,y+h-.51],'#41372f66',.85)
      for(let j=0;j<3;j++)oval(x+1+(w-2)*rand(),y+.6+(h-1.2)*rand(),.4+rand()*.67,.35,j?'#50482a54':'#fffcdba6')
    }
    // Tapered ballast and sleepers go on land. The deck spans the exact
    // 50-unit main lane or 42-unit side channel, regardless of its slope.
    function approach(l,w){
      for(let side of [-1,1]){
        ctx.save();ctx.scale(side,1)
        const p=[l-10,-w,l+4,-w-1,l+13,-w*.72,l+20,-9,l+21,6,l+13,w*.68,l+5,w+2,l-12,w]
        shape(p,grad(l-9,0,l+22,0,'#493523fc','#794e31aa','#bd995538','#a17a3514'))
        for(let j=0;j<51;j++){
          const a=rand(),x=l-2+a*20,y=(rand()-.5)*(2*w-19*a)
          const r=.57+rand()*1.45
          oval(x-.35,y+.55,r*1.1,r*.69,'#36280d39')
          oval(x,y,r,.5*r,['#d2b07288','#9472398e','#d2bf8670','#45321e7c'][j%4])
        }
        for(let s of [-1,1]){
          ctx.save();ctx.scale(1,s)
          slab(l-1,0,5.4,w*.4,'#8e7b57')
          slab(l-.6,w*.4,5,w*.36,'#9f916f')
          slab(l-.5,w-6,6,6.7,'#817758')
          slab(l+4.4,w-4,5.7,4,'#a99570')
          ctx.restore()
        }
        ctx.restore()
      }
    }
    function deck(l,w,weathered,red){
      const tones=weathered?pine:oak
      const n=Math.round(l*2/(weathered?5.3:5.9)),step=2*l/n
      box(-l,-w,2*l,2*w,'#43261b')
      for(let j=0;j<n;j++){
        const x=-l+step*j,k=rand()*(weathered?1.45:.64),a=rand()*.61
        shape([x+.28,-w+k,x+step-.55,-w+.2,x+step-.5+a,w,x+.28,w-k],
          tones[Math.floor(rand()*tones.length)])
        stroke([x+step-1,-w+1,x+step-.89+a*.5,2,x+step-1+a,w-1],'#ffd99788',.73)
        for(let m=0;m<7;m++){
          const z=x+1+rand()*(step-2),b=(w*2-11)*rand()-w
          stroke([z,b,z+rand()-.45,b+3+rand()*7],m%3?'#451c0d42':'#ffdd9c57',.38+rand()*.31)
        }
        if(rand()<.55){
          const b=(rand()-.5)*w*1.5
          oval(x+2.8,b,1.14,1.83,'#edbd7355',.1);oval(x+2.8,b-.3,.78,1.4,'#52301588',.1)
        }
        for(let s of [-1,1]){
          const b=(w-4)*s
          oval(x+step*.5,b,.8,.73,'#2c1d18')
          oval(x+step*.5+.2,b-.17,.46,.35,'#ffe3a7aa')
        }
      }
      box(-l,-w,2*l,2*w,grad(0,-w,0,w,'#251517aa','#5c250e22','#ffeaaa39','#562d1011','#1c16177e'))
      if(red)box(-l,-w,2*l,2*w,'#a43c1b39')
      for(let s of [-1,1]){
        const b=s*9
        stroke([-l,b+.5,-l*.47,b-.4,1,b+.3,l*.6,b-.25,l,b],'#411d1438',2.2)
        stroke([-l,b+1.6,0,b+1.32,l,b+1],'#ffda7545',.83)
      }
      for(let j=0;j<127;j++){
        const x=rand()*(2*l-7)-l+1,y=(rand()-.5)*(2*w-4)
        stroke([x,y,x+.4+rand()*4,y-.2+rand()*.64],j%2?'#ffe09c49':'#401d093e',.3+rand()*.44)
      }
    }
    function log(a,b,x,y,w,red=false){
      stroke([a,b,x,y],edge,w+1.45)
      stroke([a,b,x,y],red?'#8f311d':'#6b4226',w)
      stroke([a+.4,b-w*.28,x+.4,y-w*.28],red?'#cf6337':'#c08e56',w*.32)
    }
    function peg(x,y,size,tall=false,red=false){
      const h=tall?14:8,z=y-h
      oval(x-.9,y+1,size*1.09,size*.58,'#19181887')
      box(x-size*.5-.5,z,size+1,h+1,edge)
      box(x-size*.5,z,size,h,grad(x-size*.5,z,x+size*.5,z,
        red?'#4d1a18':'#3f281a',red?'#942727':'#875433',red?'#e06c37':'#c89052'))
      for(let off of [1.73,h-2.4]){
        box(x-size*.5-.3,z+off,size+.6,1.7,red?'#aa682b':metal)
        box(x-size*.5-.3,z+off,size+.6,.48,red?sun:'#b1b1a4')
      }
      oval(x,z,size*.66,size*.44,edge)
      oval(x+.18,z-.63,size*.56,size*.36,red?gold:'#e7be86')
      oval(x,z-.63,size*.32,size*.21,red?sun:'#905935')
      if(tall)oval(x,z-.76,size*.2,size*.12,red?'#9d4817':'#caa775')
    }
    function ropeSpan(x,y,X,Y,sag){
      const p=[]
      for(let j=0;j<=12;j++){
        const k=j/12
        const d=4*sag*k*(1-k)
        p.push(x+(X-x)*k+(X===x?Math.sign(x)*d:0),y+(Y-y)*k+d)
      }
      stroke(p,'#211816',2.38)
      stroke(p,rope,1.08)
    }
    function piles(red,rough){
      for(let x=-60;x<60;x+=24){
        log(x,24,x+10,36,3.3,red)
        log(x+24,24,x+12,36,3.3,red)
        log(x+12,26,x+12,36,4.3,red)
      }
      log(-70,29,70,29,3.5,red)
      for(let x of [-64,-49,49,64]){
        slab(x-7,29,14,7,'#635643')
        slab(x-6,26,12,6,'#948367')
      }
      if(!rough)log(-69,26,69,26,4,red)
    }
    function railing(y,red,rough){
      const n=rough?4:6
      const gap=132/n
      log(-69,y,69,y,3.2,red)
      for(let j=0;j<n;j++){
        const x=-66+gap*j
        if(rough){
          ropeSpan(x,y-5.9,x+gap,y-5.9,2.35)
        }else{
          for(let k of [1,2,3])log(x+gap*k*.25,y-1,x+gap*k*.25,y-5,1.06,red)
          log(x,y-5.1,x+gap,y-5.1,2.55,red)
          if(red)stroke([x,y-6.07,x+gap,y-6.07],gold,.67)
        }
      }
      for(let j=0;j<=n;j++)peg(-66+gap*j,y+1,j===0||j===n?6.3:4,j===0||j===n,red)
    }
    function lamp(x,y){
      oval(x-1.4,y+2,8,3.5,'#25190b55')
      slab(x-5.5,y-3,11,6,'#837353')
      box(x-3.8,y-12,7.6,10,grad(x-4,0,x+4,0,'#4d473a','#938774','#ccba8a'))
      slab(x-5.3,y-14,10.6,4.3,'#c3b394')
      box(x-3.4,y-20,6.8,6.6,'#563417')
      box(x-2.6,y-20,5.2,5.8,'#ffa724')
      box(x-.3,y-20,2,5.8,'#fff5b7')
      shape([x-5.6,y-19,x,y-24.7,x+5.6,y-19],metal,edge,.9)
      stroke([x,y-25,x+4.7,y-20],gold,1.2)
      stroke([x-5.1,y-19,x+5.1,y-19],gold,.88)
      oval(x,y-25,1.4,1.51,sun)
      const glow=ctx.createRadialGradient(x,y-17,0,x,y-17,10)
      glow.addColorStop(0,'#fff0a8af');glow.addColorStop(.55,'#ffab2b44');glow.addColorStop(1,'#ff950000')
      oval(x,y-17,10,10,glow)
    }
    function viaduct(){
      // Voussoirs form open elliptical arches. A second, recessed layer
      // allows a glimpse of the river under the central keystone.
      for(let [x,w,h,n] of [[-47,12,8,9],[47,12,8,9],[0,28,12,15]]){
        const point=(a,offset)=>[x+Math.cos(a)*(w+offset),39-Math.sin(a)*(h+offset)]
        const p=[x-w-3.8,23,x+w+3.8,23]
        for(let j=0;j<=n;j++)p.push(...point(j*Math.PI/n,0))
        shape(p,'#71634b',edge,1)
        const shadow=[]
        for(let j=0;j<=n;j++)shadow.push(...point(j*Math.PI/n,-2.4))
        stroke(shadow,'#14161dd6',4.3)
        for(let j=0;j<n;j++){
          const a=Math.PI*j/n,b=Math.PI*(j+1)/n,key=j===(n-1)*.5
          shape([...point(a,-.3),...point(a,3.8),...point(b,3.8),...point(b,-.3)],
            key?'#d29743':j%2?'#b6ab89':'#9f9075','#4b4136',.73)
          stroke([...point(a,3.3),...point(b,3.3)],'#ffe4ab',.76)
        }
      }
      for(let x of [-65,-32,32,65]){
        slab(x-7,35,14,6.2,'#6d6452')
        slab(x-5.4,26,10.8,11,'#8c7f6b')
        slab(x-6,26,12,5,'#c4ae88')
        stroke([x+3.4,31,x+3.4,36],'#efdba3b5',1)
      }
      for(let y of [-21,25]){
        for(let j=0;j<14;j++){
          const x=-70+j*10
          slab(x,y-2,10,5.4,'#918162')
          box(x+1,y-5,2.8,4,'#5a5245');box(x+2.25,y-5,1.4,4,'#bdaa7f')
          slab(x,y-7,10,3.7,'#d6c39b')
        }
        for(let x of [-66,-32,0,32,66]){
          slab(x-3.5,y-8,7,10.4,'#8b795b')
          box(x-2.1,y-6,4.2,7,'#274749')
          shape([x,y-5.2,x+1.7,y-3,x,y-.6,x-1.8,y-3],gold)
          slab(x-4,y-10,8,4,'#d7c292')
        }
      }
    }
    function palace(){
      box(-71,-25,142,50,'#685c48')
      for(let j=0;j<8;j++){
        const h=6.25,y=-25+j*h
        for(let x=-70;x<69;){
          const w=Math.min(70-x,(j%2&&x===-70)?6:12)
          slab(x,y,w,h,stone[Math.floor(rand()*stone.length)])
          x+=w
        }
      }
      for(let s of [-1,1]){
        const y=s*14.5
        box(-70,y-1.5,140,3,'#455c59')
        stroke([-70,y-1.7,70,y-1.7],sun,.83)
        stroke([-70,y+1.5,70,y+1.5],gold,1)
        const x=s*49
        for(let [k,col] of [[11,'#5c4635'],[10,'#d7ae67'],[8,'#234950'],[6.75,'#48706a']]){
          shape([x-k,0,x,-k*.83,x+k,0,x,k*.83],col)
        }
        shape([x-6,0,x-1,-1,x,-5.3,x+1,-1,x+6,0,x+1,1,x,5,x-1,1],sun)
      }
      box(-71,-25,142,50,grad(0,-25,0,25,'#32230f77','#37281a0a','#fff6da24','#76563414','#36251b7d'))
      viaduct()
      for(let s of [-1,1]){
        lamp(65*s,-17)
        lamp(65*s,26)
      }
    }
    function gallery(){
      // In the high camera angle the pitched canopy follows the far rail,
      // leaving the near lane, ferry bow and unit silhouettes legible.
      shape([-72,-25,70,-25,63,-3,-67,-4],grad(0,-22,0,0,'#1b110dfa','#20130b9a','#2b1c0a00'))
      log(-68,-12,68,-12,3,true)
      for(let x=-66;x<=66;x+=22){
        shape([x-3,-10,x+3,-10,x-2,-4,x-9,-4],'#3f211596')
        peg(x,-11,5.3,true,true)
        for(let s of [-1,1])log(x,-14,x+5*s,-19,1.8,true)
      }
      for(let x of [-55,-11,11,55]){
        stroke([x,-18,x,-5],gold,1.2)
        oval(x,-11,3.2,4.1,'#641f0a')
        oval(x,-11.5,2.7,3.6,'#f25413')
        oval(x+.5,-11.4,1.85,2.8,'#ffb03f')
        oval(x+.87,-11.8,.95,2,'#fff8c0')
      }
      log(-68,-17,68,-17,2.8,true)
      function roof(x,w,y,peak){
        const roofGrad=grad(0,y-peak,0,y,'#559090','#153c4a','#1c4e59','#50827b')
        shape([x-w,y-2,x-w+8,y-peak,x+w-8,y-peak,x+w,y-2,x+w-5,y,x-w+5,y],roofGrad,edge,1)
        const n=Math.ceil(w*2/2.7)
        for(let j=1;j<n;j++){
          const k=j*2/n-1
          stroke([x+(w-8)*k,y-peak+1,x+(w-1.7)*k,y-2.4*k*k-.65],j%2?'#82b4a292':'#0d2e3ac9',.95)
        }
        stroke([x-w-1,y-4,x-w+3,y-1.5,x-w+9,y-.7,x+w-9,y-.7,x+w-3,y-1.5,x+w+1,y-4],gold,1.16)
        stroke([x-w+5,y-peak-1,x-w+8,y-peak,x+w-8,y-peak,x+w-5,y-peak-1],'#342411',2.74)
        stroke([x-w+5,y-peak-1,x-w+8,y-peak,x+w-8,y-peak,x+w-5,y-peak-1],sun,1.14)
        for(let s of [-1,1])oval(x+s*(w-5),y-peak-1.5,1.32,1.64,gold)
      }
      roof(0,54,-15,10)
      for(let s of [-1,1])roof(s*55,19,-15,15.5)
    }
    function sideBridge(){
      ctx.save();ctx.rotate(Math.PI/2)
      shape([-38,-20,43,-20,43,25,-35,26],'#14201c86')
      approach(38,21)
      deck(38,21,true,false)
      ctx.restore()
      for(let s of [-1,1]){
        const x=s*21.8
        log(x,-38,x,38,3.9)
        for(let y=-36;y<36;y+=24)ropeSpan(x,y-7,x,y+17,2.7)
        for(let y=-36;y<=36;y+=24)peg(x,y,4.7,y===-36||y===36)
      }
    }
    if(branch)for(let x of fords){
      ctx.save();ctx.translate(x,creek(x))
      sideBridge()
      ctx.restore()
    }
    bridges.forEach((y,i)=>{
      const red=i===2,rough=i>=3,l=rough?67:70
      ctx.save();ctx.translate(river(y),y)
      shape([-l-2,-22,l-3,-22,l+1,26,l-5,36,15,43,-l-3,37,-l-7,26],
        grad(0,20,0,43,'#0d181ae6','#0e161bbb','#12212845'))
      oval(-3,34,l+2,11,'#0a151c45')
      approach(l,25)
      if(i===1)palace()
      else{
        piles(red,rough)
        deck(l,25,rough,red)
        railing(-21.6,red,rough)
        railing(24.5,red,rough)
        if(red)gallery()
        if(i===0){
          for(let y of [-21.6,25]){
            ropeSpan(-66,y-10,-44,y-5,2.7)
            ropeSpan(44,y-5,66,y-10,2.7)
          }
          for(let s of [-1,1])lamp(s*65,-17)
        }
      }
      ctx.restore()
    })
    ctx.restore()
  }
  return {paintWaterfront,paintCrossings}
})()
