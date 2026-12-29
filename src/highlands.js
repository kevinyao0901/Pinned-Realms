// Generate relief from a world-space height field. Project north-to-south
// strips into a local raster, keeping the passable footprint unchanged.
// The only product retained after painting is the ordinary land canvas.
function paintHighlands(g,ridges,seed){
  let state=seed
  const rnd=()=>((state=state*16807%2147483647)/2147483647)
  const table=Float32Array.from({length:16384},()=>rnd()-.5)
  function noise(x,y){
    const i=Math.floor(x),j=Math.floor(y)
    let a=x-i,b=y-j
    a*=a*(3-2*a);b*=b*(3-2*b)
    const k=(i+129*j)&16383
    return (table[k]*(1-a)+table[(k+1)&16383]*a)*(1-b)+
      (table[(k+129)&16383]*(1-a)+table[(k+130)&16383]*a)*b
  }
  function tree(x,y,h){
    g.fillStyle='#101b15ab';g.beginPath();g.ellipse(x+3,y,h*.38,h*.11,0,0,7);g.fill()
    g.fillStyle='#423225';g.fillRect(x-.6,y-h*.61,1.3,h*.65)
    const tone=rnd()
    for(let l=0;l<5;l++){
      const tip=y-h*(.5+l*.135),base=tip+h*(.43-l*.03),w=h*(.26-.035*l)
      g.beginPath();g.moveTo(x,tip);g.lineTo(x+w,base-.5);g.lineTo(x,base-w*.2);g.lineTo(x-w,base);g.closePath()
      g.fillStyle=tone>.6?'#223724':'#162d24';g.fill()
      g.beginPath();g.moveTo(x,tip);g.lineTo(x-w,base)
      g.lineTo(x-w*.41,base-h*.08);g.lineTo(x-w*.15,tip+h*.16);g.closePath()
      g.fillStyle=l===4?'#96a249':tone>.6?'#676d22':'#426039';g.fill()
    }
  }
  function ridge(x,y,w,h){
    const zoom=1.4,side=Math.ceil(w*zoom*1.08),half=Math.ceil(h*zoom*1.08)
    const width=side*2+2,rows=half*2+2
    const amp=(.64+rnd()*.49)*(h+22)*zoom,head=Math.ceil(amp*1.5)
    const tile=surface(width,rows+head),ctx=tile.getContext('2d')
    const frame=ctx.createImageData(width,tile.height),pixels=frame.data
    const depth=new Float32Array(width*rows)
    const a=rnd()*256,b=rnd()*256,slope=rnd()*.35-.15
    const left=.53+rnd()*.58,right=.46+rnd()*.59
    const crown=rnd()*.68-.34
    const snow=h>49&&rnd()>.28
    for(let j=1;j<rows-1;j++)for(let i=1;i<width-1;i++){
      const east=(i-side)/zoom,north=(j-half)/zoom
      const u=east/w,v=north/h
      if(u*u+v*v>1.13)continue
      const X=east+a,Y=north+b
      const broad=noise(X*.049,Y*.045),fine=noise((X+Y*.4)*.19,Y*.12)
      const edge=1-u*u-v*v+broad*.18+fine*.07
      if(edge<0)continue
      const stretch=v-u*slope+broad*.22
      const upper=Math.abs(stretch+.14)
      const main=1-Math.hypot((u-crown)*.94,upper*1.06)
      const west=left-Math.hypot(u+.5,stretch-.16)
      const eastPeak=right-Math.hypot(u-.44,stretch-.04)
      const crest=Math.max(main,west,eastPeak)
      const ridges=Math.abs(noise(X*.105+stretch*.8,Y*.048))
      const ledges=noise(X*.38+Y*.09,Y*.28)
      const z=amp*(.13+crest*.87+broad*.22+fine*.1+ledges*.05-ridges*.22)
      depth[i+j*width]=Math.max(.8,z)*Math.min(1,edge*2.2)
    }
    // Diffuse light, ambient occlusion from adjacent crags, and a short
    // horizon test so one peak can cast shade across another.
    const dust=[]
    for(let j=1;j<rows-1;j++)for(let i=1;i<width-1;i++){
      const at=i+j*width,z=depth[at]
      if(!z)continue
      const dx=(depth[at+1]-depth[at-1])*.5,dy=(depth[at+width]-depth[at-width])*.5
      const up=1/Math.sqrt(1+dx*dx+dy*dy)
      const sun=(.7*dx+.28*dy+.65)*up
      let shade=1
      for(let d=4;d<=25&&i>d&&j>d/2;d+=5){
        if(depth[at-d-(d>>1)*width]>z+d*.91){shade=.48;break}
      }
      const level=z/amp,grain=table[(i*571+j*973)&16383]
      const cleft=z-(depth[at+1]+depth[at-1]+depth[at+width]+depth[at-width])*.25
      const lit=Math.max(0,Math.min(1.15,.25+Math.max(-.16,sun)*.72*shade+.11*level+cleft*.045+grain*.14))
      const moss=Math.max(0,Math.min(1,1.84-level*3.85-(1-up)*1.4+grain*.62))
      const frost=snow?Math.max(0,Math.min(.85,(level-.64+grain*.09)*3)):0
      const warm=lit*lit
      const red=28+151*lit+53*warm-37*moss*lit+frost*61
      const green=32+130*lit+43*warm+5*moss*lit+frost*72
      const blue=28+104*lit+38*warm-82*moss*lit+frost*98
      const from=j+head-Math.round(z)
      const to=Math.min(j+head,j+head+1-Math.round(depth[at+width]))
      for(let k=from;k<=to;k++){
        const idx=(i+k*width)*4
        const shadow=k===from?1:1-.21*rnd()
        pixels[idx]=red*shadow;pixels[idx+1]=green*shadow;pixels[idx+2]=blue*shadow
        pixels[idx+3]=Math.min(255,76*z+60)
      }
      if(level<.32&&j>=half&&rnd()<.012)dust.push([(i-side)/zoom,(j-half-z)/zoom])
    }
    ctx.putImageData(frame,0,0)
    g.save();g.translate(x,y)
    g.save();g.scale(w*1.36,h*1.19)
    const dark=g.createRadialGradient(.11,.09,.5,.11,.09,1)
    dark.addColorStop(0,'#1e1c13d4');dark.addColorStop(.7,'#211d1777');dark.addColorStop(1,'#20181300')
    g.fillStyle=dark;g.fillRect(-1,-1,2.3,2.3);g.restore()
    function stand(angle){
      const px=Math.cos(angle)*w*.94,py=Math.sin(angle)*h*.92
      for(let n=0;n<5;n++)tree(px+rnd()*13-6,py+rnd()*9-4,8+rnd()*14)
    }
    for(let j=0;j<6;j++)stand(3.14+rnd()*3.14)
    g.drawImage(tile,-side/zoom,-(half+head)/zoom,width/zoom,tile.height/zoom)
    for(let p of dust)if(rnd()<.37)tree(p[0],p[1],6+rnd()*11)
    for(let j=0;j<5;j++)stand(rnd()*3.14)
    g.restore()
  }
  for(const r of ridges.slice().sort((a,b)=>a[1]-b[1]))ridge(...r)
}
