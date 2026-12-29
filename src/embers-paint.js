// The fixed field is painted once. Moving figures and fire are drawn
// on the same 900 by 600 plane as the hit targets and the route solver.
function makeEmbersField(canvas){
  const g=canvas.getContext('2d')
  let base=null,key=-1
  function terrain(hero){
    if(!base)base=surface(1350,900)
    if(key===hero)return
    const bg=base.getContext('2d')
    key=hero;bg.setTransform(1.5,0,0,1.5,0,0)
    drawEmbersTerrain(bg,teams[hero].light)
  }
  function release(){if(base)base.width=1;base=null;key=-1}
  function ring(x,y,r,fill,stroke,width=2,ratio=1){
    g.beginPath();g.ellipse(x,y,r,r*ratio,0,0,Math.PI*2)
    if(fill){g.fillStyle=fill;g.fill()}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
  }
  function bar(x,y,w,hp,max,tint){
    g.fillStyle='#090e1c';g.fillRect(x-w/2-2,y-2,w+4,10)
    g.fillStyle=tint;g.fillRect(x-w/2,y,w*hp/max,6)
  }
  function hit(f){
    const a=f.left/f.total,p=1-a
    const spark=f.kind==='shot'||f.kind==='twin'||f.kind==='leap'
    const col=f.kind==='impact'?'#ff6647':f.kind==='bind'?'#ff9075':
      f.kind==='twin'?'#d891ff':f.kind==='fall'||f.kind==='safe'?'#ffda6b':'#8bfdf6'
    const h=f.kind==='safe'?105:f.kind==='flash'?74:45
    g.save()
    if(spark){
      const path=t=>[f.x+(f.tx-f.x)*t,f.y+(f.ty-f.y)*t-41-Math.sin(Math.PI*t)*h*.53]
      const [x,y]=path(p)
      g.beginPath();g.moveTo(...path(Math.max(0,p-.42)))
      g.lineTo(...path(Math.max(0,p-.21)));g.lineTo(x,y)
      g.strokeStyle=col;g.lineWidth=5;g.stroke();ring(x,y,7,'#fffdd4',col)
    }else{
      g.globalAlpha=a
      ring(f.x,f.y-18,h*p+12,null,col,5,.8)
      for(let i=0;i<10;i++){
        const t=i*2.4,r=(p*.86+.4)*h*(i%2?.76:1.25)
        ring(f.x+Math.cos(t)*r,f.y-20+Math.sin(t)*r,2+3*a,i%2?col:'#fff4d9')
      }
    }
    g.restore()
  }
  function paint(m,clock,reduced){
    const {s}=m,team=teams[s.hero],tint=team.light,t=reduced?0:clock
    terrain(s.hero)
    g.setTransform(1.5,0,0,1.5,0,0);g.drawImage(base,0,0,900,600)
    g.lineJoin='round';g.lineCap='round'
    const rd=m.roads[s.lane]
    g.save()
    g.beginPath();rd.forEach(p=>g.lineTo(p.x,p.y+9))
    g.setLineDash([11,14]);g.lineDashOffset=-t*31
    g.strokeStyle='#ffdf83d9';g.lineWidth=6;g.stroke();g.restore()
    const model=(kind,p,size,extra=0,progress=0)=>drawEmbersModel(g,kind,p.x,p.y+extra,size,t,tint,progress)
    model('core',rd[0],104,29)
    model('tower',rd[4],99,42,s.delivered/3)
    bar(94,363,105,s.core,6,'#58e0fb')
    for(let i=0;i<3;i++)ring(791+i*26,378,9,i<s.delivered?'#ffe092':'#051422','#b59158',3)
    for(const a of s.guards){
      const i=a.i,p=m.post(i,a.site)
      const portal=m.point(i,m.portal(i)),front=m.point(i,Math.max(0,p.d-m.reach()))
      const back=m.point(i,Math.min(m.portal(i),p.d+m.reach()))
      model('portal',portal,54,10)
      g.beginPath();g.moveTo(front.x,front.y);g.lineTo(p.x,p.y);g.lineTo(back.x,back.y)
      g.lineWidth=25;g.strokeStyle=tint+'32';g.stroke()
      for(let j=0;j<3;j++){
        const q=m.post(i,j),active=a.site===j
        ring(q.x,q.y,active?38:27,active?team.dark+'e2':'#091321c9',active?tint:'#e5e8deaa',3,.62)
        if(active){
          const jump=reduced?0:Math.sin(3.7*t+i)*3
          g.drawImage(team.icon,q.x-39,q.y-68+jump,78,78)
          if(a.wait)bar(q.x,q.y+24,62,1.15-a.wait,1.15,'#f4f9ff')
        }else{
          g.font='bold 28px system-ui';g.fillStyle='#fed67c';g.textAlign='center'
          g.fillText('+',q.x,q.y+8)
        }
      }
    }
    for(const e of s.echoes){
      const p=m.point(e.lane,e.d),w=e.heavy?60:45
      model('echo',p,w,25)
      bar(p.x,p.y-w-1,w,e.hp,e.max,e.lock?'#89fbff':'#ff7059')
      if(e.lock>0){
        ring(p.x,p.y-11,w*.54,'#85caff35','#85eeff',3)
        ring(p.x,p.y-11,w*.67,null,'#e1ffff',2,.25)
      }
    }
    if(s.cart?.status==='moving'){
      const p=m.point(s.lane,s.cart.d)
      model('ark',p,62,33)
      if(s.bonus===1)ring(p.x,p.y+3,43,'#ffed8633','#ffee9f',3)
      bar(p.x,p.y+39,63,s.cart.hp,s.cart.max,'#ffcf51')
    }
    if(!reduced)for(const f of s.fx)hit(f)
  }
  function background(hero){terrain(hero);return base}
  return {paint,release,background}
}
