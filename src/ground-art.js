// Static, passable terrain. Work in a small local canvas so the road and
// obstacle mask only clips these brush strokes, never the map underneath.
function paintGroundPatches(g,zones,roads,blocked){
  const tau=2*Math.PI
  let state
  const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
  const mix=(a,b,f)=>a+(b-a)*f
  function oval(c,x,y,w,h,color,a=0){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fill()
  }
  function line(c,x,y,u,v,width,color){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v)
    c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }

  // Reuse the same little stand of firs. Each bough has a lit western
  // face, a cool underside and small fans of needles along the fringe.
  function plants(){
    const sprites=[]
    state=0x24fe19
    for(let i=0;i<8;i++){
      const sprite=surface(76,144),c=sprite.getContext('2d')
      sprites.push(sprite)
      const [shade,leaf,sun,tip]=[
        ['#122f2c','#205346','#509161','#a7c568'],
        ['#192e29','#235143','#4e8059','#9ac689'],
        ['#162f28','#315d3d','#7a9a47','#d9cf78'],
        ['#293926','#55652a','#a9aa41','#e9d977']
      ][i%4]
      c.lineCap='round';c.translate(32,82)
      oval(c,12,2,31,8,'#0a211c7a',.16)
      line(c,0,1,0,-50,5,'#382b20');line(c,-1,0,-1,-31,1.6,'#ad8150')
      const w=18+rand()*8
      for(let k=0;k<6;k++){
        const r=w*(1-k*.133),y=-9-k*10,top=y-r*.6-14
        for(const s of [1,-1]){
          c.beginPath();c.moveTo(0,top);c.lineTo(s*r,y)
          c.lineTo(s*r*.46,y-2);c.lineTo(0,y+3);c.closePath()
          c.fillStyle=shade;c.fill()
          for(let j=0;j<7;j++){
            const u=j/7,x=s*(r*u+rand()*2),v=mix(y-11,y-4,u)+rand()*3
            line(c,x*.62,v-9,x,v,4,s<0?leaf:shade)
            line(c,x*.62-1,v-10,x-1,v-2,3,s<0?sun:leaf)
            if(s<0)line(c,x-1,v-6,x-3,v-2,1.7,tip)
          }
        }
      }
      c.translate(0,54)
      oval(c,6,0,21,5,'#462e178c')
      for(let j=0;j<9;j++){
        const dx=rand()*32-16,dy=10+rand()*24
        line(c,dx*.36,0,dx,-dy,4,j%2?'#735320':'#505326')
        line(c,dx*.6-3,-dy*.3,dx-2,-dy,2.7,j%3?'#e9bb52':'#fff0a6')
        if(j===1)oval(c,dx,-dy,2.8,6.5,'#7d391a',dx*.023)
      }
    }
    return sprites
  }
  if(!zones.length)return
  const sprites=plants()
  const pick=()=>sprites[Math.floor(rand()*sprites.length)]
  for(const {kind,x,y,rx,ry,seed} of zones){
    const wood=kind==='grove'
    state=seed>>>0
    const w=Math.ceil(rx+8)*2,h=Math.ceil(ry+8)*2+(wood?32:8)
    const tile=surface(w,h),c=tile.getContext('2d')
    const cy=h-Math.ceil(ry+8),left=x-w/2,top=y-cy
    const clear=(u,v)=>!roads.on({x:left+u,y:top+v})&&!blocked(left+u,top+v)
    // Use the same field for shallows, mud, the waterline and reed roots.
    // Stretch the ripples east-west to suggest the tilt of the map.
    const table=Float32Array.from({length:1024},()=>rand()-.5)
    function noise(u,v){
      const i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=i+47*j
      return mix(mix(table[k&1023],table[(k+1)&1023],a),
        mix(table[(k+47)&1023],table[(k+48)&1023],a),b)
    }
    const layer=c.createImageData(w,h),p=layer.data,bank=[],pads=[]
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const u=(i-w/2)/rx,v=(j-cy)/ry,d=u*u+v*v
      if(d>1.16)continue
      const n=noise(i*.042,j*.078)+noise(i*.11,j*.18)*.41
      const light=n*31+(rand()-.5)*14
      const a=Math.min(1,(1.04-d+n*.21)*4.8)
      if(a<=0)continue
      const k=(i+j*w)*4
      if(wood){
        const t=light+Math.max(0,.35-d)*95
        p[k]=26+t;p[k+1]=76+t;p[k+2]=53+t*.43;p[k+3]=a*218
      }else{
        const level=n+.05-.32*d
        if(level>0){
          const ripple=noise(i*.092,j*1.3)
          const shine=46*ripple+Math.max(0,.47-level)*70+(ripple>.398?78:0)
          p[k]=42+shine;p[k+1]=116+shine;p[k+2]=115+shine;p[k+3]=a*235
          if(level>.16&&rand()<.003)pads.push([i,j])
        }else{
          const t=light+(level>-.06?-32:0)
          p[k]=142+t;p[k+1]=111+t;p[k+2]=62+t*.6;p[k+3]=a*218
          if(d<.85&&level>-.14&&rand()<.018)bank.push([i,j])
        }
      }
    }
    c.putImageData(layer,0,0)
    if(wood){
      for(let j=cy-ry;j<h;j+=11)for(let i=9;i<w;i+=14){
        const u=i+rand()*13,v=j+rand()*10
        const d=((u-w/2)/rx)**2+((v-cy)/ry)**2
        if(d>.91||d<.08||rand()<.28+noise(u*.02,v*.022)*.58||!clear(u,v))continue
        const s=(.28+rand()*.25)*(d>.7||d<.2 ? .65 : 1)
        if(!clear(u,v-56*s))continue
        c.drawImage(pick(),0,0,76,94,u-32*s,v-82*s,76*s,94*s)
      }
    }else{
      for(const [u,v] of pads){
        oval(c,u+1,v+1,3.7,1.9,'#243735ac')
        oval(c,u,v,3.5,1.4,'#8ab448')
        oval(c,u+4,v-2.4,2.6,1.1,'#bac85b')
      }
      for(const [u,v] of bank){
        const s=.18+rand()*.23
        c.drawImage(pick(),0,94,76,50,u-32*s,v-42*s,76*s,50*s)
      }
    }
    // A coarse, filtered alpha mask preserves clear lanes at crossings
    // without evaluating the complete collision model at every pixel.
    const mask=surface(Math.ceil(w/4),Math.ceil(h/4)),m=mask.getContext('2d')
    const frame=m.createImageData(mask.width,mask.height)
    for(let j=0;j<mask.height;j++)for(let i=0;i<mask.width;i++){
      if(clear((i+.5)*w/mask.width,(j+.5)*h/mask.height))frame.data[(i+j*mask.width)*4+3]=255
    }
    m.putImageData(frame,0,0)
    c.globalCompositeOperation='destination-in';c.drawImage(mask,0,0,w,h)
    g.drawImage(tile,left,top)
    tile.width=tile.height=mask.width=mask.height=1
  }
  for(const sprite of sprites)sprite.width=sprite.height=1
}
