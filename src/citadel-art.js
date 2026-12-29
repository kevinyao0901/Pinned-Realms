// Functional overlays use world coordinates, so they stay attached to the
// lower walls at every zoom level. There are no new hit targets here.
function drawStronghold(g,{faction,unique,damaged,healing,flash,charge,active,clock,color,zoom,moving}){
  const tau=Math.PI*2,t=moving?clock:0
  const fine=zoom>=.76
  function spot(x,y,w,h,tint){
    g.fillStyle=tint;g.beginPath();g.ellipse(x,y,w,h,0,0,tau);g.fill()
  }
  function stroke(pts,c,w){
    g.beginPath();g.moveTo(pts[0],pts[1])
    for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1])
    g.strokeStyle=c;g.lineWidth=w;g.stroke()
  }
  function star(x,y,k,hue){
    g.beginPath();g.moveTo(x,y-k);g.lineTo(x+k*.22,y-k*.2);g.lineTo(x+k*.8,y)
    g.lineTo(x+k*.18,y+k*.22);g.lineTo(x,y+k);g.lineTo(x-k*.18,y+k*.22)
    g.lineTo(x-k*.8,y);g.lineTo(x-k*.22,y-k*.2)
    g.fillStyle=hue;g.closePath();g.fill()
  }
  function shine(x,y,r,c){
    const grd=g.createRadialGradient(x,y,0,x,y,r)
    grd.addColorStop(0,c);grd.addColorStop(1,'#ffffff00');spot(x,y,r,r,grd)
  }
  g.save();g.lineCap=g.lineJoin='round'
  if(unique&&fine&&damaged<2){
    if(faction===0){
      // Water falling from the sluice beside the wooden wheel.
      for(let j=0;j<4;j++){
        const a=(t*1.6+j*.25)%1
        const x=28+3*a+Math.sin(j*5),y=-17+11*a
        spot(x,y,.85,1.4,'#c6faff')
        spot(31+4*a,-6+.7*Math.cos(t*5+j),1.4,.64,'#e9fbff')
      }
    }else if(faction===1){
      // A thread of sand falls through the neck of the Reset hourglass.
      const q=(t*1.6)%1
      shine(10,-86,9,'#53fafa88')
      spot(10,-87+9*q,.75,1.5,'#e1ffff')
      spot(10,-87+9*((q+.5)%1),.65,.92,'#ffffff')
    }else if(faction===2){
      // Hot copy at the printing press and a glint on the brass balance.
      const q=(t*.6)%1
      star(30,-99,2+Math.sin(t*2.2)*1.6,'#fff7b9')
      if(moving&&q<.8){
        g.save()
        g.translate(25-4*q,-8+9*q);g.rotate(q*.55)
        g.fillStyle='#ffeec3';g.fillRect(-3,-1.8,6,3.6)
        g.fillStyle='#814d36';g.fillRect(-1.9,-.8,3.7,.6);g.restore()
      }
    }else if(faction===3){
      for(const [x,y,offset] of [[-53,-75,0],[47,-71,3.14]]){
        const q=2.8+Math.sin(t*2.8+offset)*2
        shine(x,y,6+q,'#72eedd9c');star(x,y,q,'#e7ffff')
      }
      star(5,-98,3+Math.sin(t*3.6)*2,'#fffadc')
    }
  }
  if(damaged){
    const smoke=damaged===2?2:1
    for(let i=0;i<smoke;i++){
      const x=i===0?-36:34,y=i===0?-44:-35
      if(fine){
        for(let j=0;j<4;j++){
          const q=(t*.46+j/4)%1
          g.globalAlpha=.5*(1-q)
          spot(x+16*q+Math.sin(q*8+i)*2,y-37*q,4.5+6*q,4+7*q,'#211622')
        }
        g.globalAlpha=1
        shine(x,y,12,'#ff4f07b0')
      }
      for(let j=0;j<3;j++){
        const a=(t*1.75+j/3+i*.58)%1
        spot(x+3*(j-1),y-3-4*a,2.4-a,5-2*a,j===1?'#ffdf65':'#ed6827')
      }
      spot(x,y-2,1.7,3.1,'#fff1a2')
    }
  }
  if(healing){
    for(let j=0;j<2;j++){
      const a=(t*.76+j*.5)%1,x=j?42:-41,y=-4-23*a
      g.globalAlpha=.9-a*.5
      stroke([x-2.5,y,x+2.5,y],'#74ffe0',1.8);stroke([x,y-2.5,x,y+2.5],'#74ffe0',1.8)
    }
    g.globalAlpha=1
  }
  if(flash>0&&moving){
    g.globalAlpha=Math.min(.85,flash*5)
    shine(0,-12,46,'#ffbea6')
    g.globalAlpha=1
  }
  if(active){
    const x=48,y=1,k=Math.min(1.6,1/Math.max(zoom,.5))
    g.translate(x,y);g.scale(k,k)
    spot(0,0,9,9,'#0b1726')
    g.strokeStyle='#536780';g.lineWidth=1.5;g.beginPath();g.arc(0,0,6.9,0,tau);g.stroke()
    if(charge>0){
      g.strokeStyle=charge>=1?color:'#ffe69c';g.lineWidth=1.85;g.beginPath()
      g.arc(0,0,6.9,-Math.PI/2,-Math.PI/2+tau*charge);g.stroke()
    }
    if(charge>=1)star(0,0,4.5,color)
    else{
      stroke([-2.3,-3.1,2.3,-3.1,-2.3,3.1,2.3,3.1,-2.3,-3.1],'#e9decb',1)
    }
  }
  g.restore()
}
