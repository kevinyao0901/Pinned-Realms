// World-space court standards and posting houses. No hit targets, saved
// state or random draws. The watch, works and capture bars keep their lanes.
function drawReachFlags(g,camps,owner,teams,seen,time,still,me,zoom){
  if(zoom<.21)return
  const fine=zoom>=.84,detail=zoom>=.54,t=still?0:time
  const ink='#261c2b',gilt='#e7a449',glint='#ffecac',oak='#8f512e',parchment='#ffdda1'
  // The mobile renderer already included DPR in the current transform.
  const m=g.getTransform?.()
  const clipped=m&&m.a>0&&m.d>0&&!m.b&&!m.c&&g.canvas
  const left=clipped?-m.e/m.a:-Infinity,right=clipped?(g.canvas.width-m.e)/m.a:Infinity
  const top=clipped?-m.f/m.d:-Infinity,bottom=clipped?(g.canvas.height-m.f)/m.d:Infinity
  function visible(p,w,above,below){
    return p.x+w>=left&&p.x-w<=right&&p.y+below>=top&&p.y-above<=bottom&&seen(p)
  }
  function path(points){
    g.beginPath();g.moveTo(points[0],points[1])
    for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
  }
  function shape(points,color,edge,width=1){
    path(points);g.closePath();g.fillStyle=color;g.fill()
    if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke()}
  }
  function line(points,color,width){
    path(points);g.strokeStyle=color;g.lineWidth=width;g.stroke()
  }
  function dot(x,y,w,h,color){
    g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2)
    g.fillStyle=color;g.fill()
  }
  // The four bearings are a fluke over waves, an hourglass between wings,
  // a quill, and twin stars. Pale silk has a dark lining even on snow.
  function device(i){
    if(i===0){
      shape([-7,-4,-2,-3,0,-.5,2,-3,7,-4,5,-.5,1,1,0,5,-1,1,-5,-.5],glint)
      if(fine)line([-5,2.5,-3,4,0,3.2,3,4,5,2.5],'#b6f5ff',1)
    }else if(i===1){
      shape([-3,-5,3,-5,1,0,3,5,-3,5,-1,0],glint)
      shape([-7,-4,-4,-2,-3,2,-6,0, -5,-1], '#f2fbff')
      shape([7,-4,4,-2,3,2,6,0,5,-1], '#f2fbff')
      if(fine)shape([-1.7,-3,1.7,-3,0,0],'#594433')
    }else if(i===2){
      shape([-4,3,-3,-1,0,-4,5,-6,4,-2,1,0,3,0,1,2,-2,3],glint)
      line([-5,5,1,-1],parchment,1.2)
      if(fine)line([-1,5,4,5],gilt,1)
    }else{
      shape([-2,-6,-.6,-2,3,0,-.6,1.5,-2,6,-3.5,1.5,-6.5,0,-3.5,-2],glint)
      shape([4,-5.5,5,-3.5,7,-3,5,-2,4,0,3,-2,1,-3,3,-3.5],'#b8faff')
    }
  }
  function standard(city,side,crowned){
    const i=city.i,trim=city.i===me?glint:gilt
    const wave=Math.sin(t*2.8+i*1.13),lift=Math.sin(t*3.7+.8*i)*1.3
    g.save();g.translate(city.x+side*54,city.y-86);g.scale(side,1)
    // Anchor the pole inside the wall, away from both the repair glimmer
    // and the six shield sockets on the outer glacis.
    line([0,0,0,57],ink,3.2);line([-.35,0,-.35,56],gilt,1.45)
    if(detail){
      shape([-5,51,4,51,6,60,0,62,-6,59],'#71605d',ink,1.2)
      shape([-6,51,-6,47,-3,47,-3,49,-1,49,-1,47,2,47,2,49,4,49,4,47,6,47,6,51,0,53],'#dfbf8b',ink,.85)
      shape([0,53,5,51,6,59,0,61],'#433749')
      line([-3,54,-3,57],'#ffe3a3',1)
      // A narrow split streamer catches the wind first.
      shape([11,-2,17,-4,23+wave,-3+lift,20+wave,-1+lift,24+wave,2+lift,17,1,11,2],city.light,ink,1)
      line([15,0,20,1+lift,23+wave,5+lift],gilt,1.2)
    }
    const hem=wave*1.25
    shape([-3,0,17,0,17+hem,16,8+hem,25,-3+hem,17],city.color,ink,1.9)
    shape([-1,2,15,2,15+hem,15,8+hem,22,-1+hem,15],city.dark,trim,1)
    if(detail){
      shape([-1,2,3,2,3+hem,18,-1+hem,15],'#ffffff26')
      shape([12,2,15,2,15+hem,15,11+hem,19],'#18092445')
      g.save();g.translate(7+hem*.48,10);device(i);g.restore()
      line([-5,-2,-3,0,17,0,19,-2],ink,3)
      line([-5,-2,-3,-.4,17,-.4,19,-2],trim,1.3)
      if(fine){
        for(let a=-2;a<=16;a+=6)dot(a,.6,.8,1.4,glint)
        line([8+hem,25,8+hem*1.5,29],gilt,1)
        dot(8+hem*1.5,29,.95,1.3,glint)
      }
    }else{
      shape([7,4,12,10,7,16,2,10],glint)
      line([-4,0,18,0],trim,2)
    }
    // Crown trim is allowed only when the throne itself is in view.
    if(crowned)shape([-5,-8,-1,-5,1,-11,3,-5,7,-8,5,-2,-3,-2],glint,ink,1.3)
    else shape([0,-9,2.7,-4,0,-1,-2.7,-4],trim,ink,1.1)
    g.restore()
  }
  function notice(p,team,phase){
    // Keep within the reserved 76-unit post width. The mill turns above
    // and to the right, and the neutral sentries cross in front at y=9.
    const cloth=team?team.color:'#aa4336',seal=team?team.dark:'#932e20'
    g.save();g.translate(p.x-30,p.y+5)
    dot(.6,0,7.1,2,'#22142380')
    line([-5,0,-5,-14,5,-15,5,-1],ink,2.6)
    if(detail){
      line([-5.3,-1,-5.3,-13],oak,1.3);line([4.7,-2,4.7,-14],gilt,.8)
    }
    shape([-6,-13,6,-14,6,-4,-6,-3],oak,ink,1.25)
    shape([-4.8,-12,4.7,-13,4.7,-6,2,-4.7,-4.6,-4],parchment)
    shape([-7,-17,-5,-16,0,-19,5,-17,7,-18,6,-14,0,-13,-6,-13],cloth,ink,1.25)
    line([-7,-15,-4,-13,5,-14,7,-16],gilt,1)
    if(detail){
      shape([2,-5,4.7,-8,4.7,-5.7],'#c58a4b')
      line([-3,-10,2,-10.6],'#a46c42',.85)
      line([-3,-8,0,-8.3],'#ab7749',.65)
      if(fine){
        line([-5,-16,-1,-17,3,-16],glint,.75)
        const swing=Math.sin(t*3+phase)
        line([-6,-13,-6,-9,-6+swing,-6],cloth,1.3)
        dot(-6+swing,-6,1,1.2,glint)
      }
    }
    dot(1.7,-6.9,1.8,1.7,seal)
    if(fine)dot(1.2,-7.5,.65,.55,glint)
    g.restore()
  }
  // A small straw hat and a travelling pack distinguish visitors from
  // troops. They never follow a real unit or betray the production clock.
  function visitor(p,team,phase){
    const u=(t*.14+phase)%1,weight=Math.min(1,8*u,8*(1-u))
    const step=still?0:Math.sin(12*Math.PI*u)
    const x=p.x-32+u*24,y=p.y+9+3*Math.sin(Math.PI*u)
    if(!seen({x,y}))return
    g.save();g.translate(x,y);g.globalAlpha*=weight
    dot(0,0,3.8,1.45,'#2916298a')
    if(fine){
      line([-step,0,0,-3,step*1.3,0],ink,1.5)
      g.translate(0,-.6*Math.abs(step))
      shape([-1,-7,1,-7,3,-2,-2,-1],team.color,ink,.95)
      dot(-2,-4,1.5,2.2,'#b46e37')
      dot(.5,-7,1.9,1.9,parchment)
      shape([-3.5,-7,0,-10,3.3,-7,0,-6.5],glint,oak,.85)
      line([2.6,-5,3.5,0],ink,.75)
    }else{
      dot(0,-3,2.7,3.3,ink);dot(0,-5,2.3,2.1,glint)
    }
    g.restore()
  }
  g.save();g.lineCap=g.lineJoin='round'
  const ruler=seen({x:1300,y:624})?owner:-1
  for(const city of teams){
    if(!visible(city,80,100,0)||!(city.hp>0))continue
    const side=city.x<1300?-1:1
    if(seen({x:city.x+side*61,y:city.y-76}))standard(city,side,ruler===city.i)
  }
  if(zoom>=.34)for(const p of camps){
    if(!visible(p,38,20,16)||!seen({x:p.x-30,y:p.y-4}))continue
    const team=teams[p.owner],phase=((p.x*13+p.y*17)%91+4)/100
    notice(p,team,phase*6.28)
    if(team&&detail&&!p.progress)visitor(p,team,phase)
  }
  g.restore()
}
