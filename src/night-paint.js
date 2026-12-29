// Draw the night fair in design coordinates. The stonework and outer
// stalls are the expensive part. Keep them on one reusable backing canvas.
function makeFairArt(){
  let square=null
  function prepare(){
    if(!square){
      square=surface(1320,920)
      const p=square.getContext('2d');p.scale(2,2)
      paintMarket(p)
      for(const [x,y,i] of [[150,60,1],[510,60,2],[110,390,0],[550,390,1]])drawVendor(p,x,y,0,i)
    }
    return square
  }
  function ground(g){
    g.drawImage(prepare(),0,0,660,460)
  }
  function lantern(g,x,y,v){
    g.save();g.translate(x,y)
    g.shadowColor='#ffad46';g.shadowBlur=12
    g.fillStyle='#ffba51';g.beginPath();g.arc(0,0,1.8+v,0,Math.PI*2);g.fill()
    g.restore()
  }
  function stage(g,t,act=0,k=0,alarm=false){
    const twopi=2*Math.PI
    for(let j=0;j<23;j++){
      const life=(t*.2+j*.771)%1,x=(41+91*j+18*Math.sin(j+t))%660
      lantern(g,x,447*(1-life)+6,.5*Math.sin(t+j))
    }
    g.save();g.translate(330,230)
    g.fillStyle=alarm?'#db3c4255':'#ffeab31c'
    g.strokeStyle=alarm?'#ff8762':'#ffda69'
    g.lineWidth=4
    g.beginPath();g.arc(0,0,95,0,twopi);g.fill();g.stroke()
    g.lineWidth=1.5;g.setLineDash([2,6]);g.lineDashOffset=-t*8
    g.beginPath();g.arc(0,0,101,0,twopi);g.stroke()
    g.restore()
    drawTeahouse(g,330,260,t,k,alarm,act)
  }
  function poster(g,i,t){
    g.save();g.setTransform(2,0,0,2,0,0)
    g.clearRect(0,0,440,158)
    g.drawImage(prepare(),0,114,1320,474,0,0,440,158)
    g.fillStyle='#0b122396';g.fillRect(0,0,440,158)
    drawVendor(g,65,124,t,0);drawVendor(g,375,124,t,2)
    drawTeahouse(g,220,133,t,.5,false,2)
    troop(g,i,124,132,t,false,false,39)
    troop(g,i,316,132,t,false,true,39)
    g.restore()
  }
  function troop(g,i,x,y,t,moving,flip,w){
    const team=teams[i]
    g.save();g.translate(x,y)
    g.fillStyle='#060817aa';g.beginPath();g.ellipse(0,w*.35,w*.44,w*.17,0,0,Math.PI*2);g.fill()
    if(moving)g.translate(0,-3*Math.abs(Math.sin(t*12)))
    if(flip)g.scale(-1,1)
    if(team.sheet){
      const a=team.sheet.width/8,b=team.sheet.height/11,j=Math.floor(t*(moving?8:3))%(moving?6:4)
      g.drawImage(team.sheet,j*a,(moving?6:0)*b,a,b,-w*.5,-w*.64,w,w*1.08)
    }else g.drawImage(team.icon,-w*.5,-w*.61,w,w)
    g.restore()
  }
  function pin(g,p,r,col,text){
    g.save();g.translate(p.x,p.y)
    g.fillStyle='#0f1729ee';g.strokeStyle=col;g.lineWidth=3
    g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill();g.stroke()
    g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.font='bold '+Math.round(r*1.28)+'px system-ui'
    g.fillText(text,0,-1)
    g.restore()
  }
  function field(g,game,hero,t,drag){
    const state=game.read()
    g.save();g.setTransform(2,0,0,2,0,0)
    ground(g);stage(g,t,state.act,state.progress,state.blocked)
    for(const {goal,j,a} of game.lanes){
      const fresh=game.pressure(j)<Infinity
      const assigned=game.guards.find(u=>u.lane===j)
      const p={x:goal.x+Math.sin(a)*39,y:goal.y-Math.cos(a)*39}
      if(fresh&&!assigned){
        g.beginPath();g.arc(goal.x,goal.y,32+6*Math.sin(t*5),0,2*Math.PI)
        g.fillStyle='#fb482854';g.fill()
        g.strokeStyle='#ff8460';g.lineWidth=3;g.stroke()
      }
      pin(g,p,19,assigned?'#91ffcc':fresh?'#ff9067':'#ffe2a1',String(j+1))
    }
    for(const u of game.guards){
      if(u.path.length&&!u.rest){
        g.save();g.setLineDash([6,6]);g.lineDashOffset=-t*37;g.lineWidth=3;g.strokeStyle='#93ffde'
        g.beginPath();g.moveTo(u.x,u.y);for(const p of u.path)g.lineTo(p.x,p.y);g.stroke()
        g.restore()
      }
      if(game.chosen()===u.id||drag?.id===u.id){
        g.beginPath();g.ellipse(u.x,u.y,42,32,0,0,Math.PI*2)
        g.strokeStyle='#dffff3';g.lineWidth=3;g.stroke()
      }
    }
    const crowd=[...game.guards,...game.strangers].sort((a,b)=>a.y-b.y)
    for(const u of crowd){
      g.save()
      if(u.team==null){
        if(u.rest)g.globalAlpha=.7
        const face=u.x>330,moving=!!u.path.length
        troop(g,hero,u.x-13,u.y-6,t,moving,face,36)
        troop(g,hero,u.x+11,u.y+5,t+.13,moving,face,38)
        g.strokeStyle=u.rest?'#feedbb':'#9effd1';g.lineWidth=4
        g.beginPath();g.moveTo(u.x-15,u.y+22);g.lineTo(u.x+15,u.y+22);g.stroke()
      }else{
        if(u.leaving)g.globalAlpha=.46
        troop(g,u.team,u.x,u.y,t,!u.speaking,u.leaving?u.x<330:u.x>330,45)
        if(!u.leaving)pin(g,{x:u.x,y:u.y-35},12,u.speaking?'#fff0ae':'#ff8068',u.speaking?'…':'!')
      }
      g.restore()
    }
    for(const b of game.bursts){
      g.save();g.globalAlpha=Math.min(1,3*b.life)
      pin(g,{x:b.x,y:b.y-30*(1-b.life)},21,'#85f3c1','✓');g.restore()
    }
    if(drag?.end){
      const u=game.guards[drag.id]
      g.save();g.strokeStyle='#fff3c2';g.lineWidth=3;g.setLineDash([7,4])
      g.beginPath();g.moveTo(u.x,u.y);g.lineTo(drag.end.x,drag.end.y);g.stroke();g.restore()
    }
    g.restore()
  }
  return {field,poster,release(){square=null}}
}
