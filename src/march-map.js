// A paused, fog-safe map. Its only moving layer is the proposed route.
// Keep the chart separate from the battlefield camera and radar.
function makeMarchChart(canvas,place,ui){
  const g=canvas.getContext('2d'),bounded=(x,a,b)=>Math.max(a,Math.min(x,b))
  let w=0,h=0,k=1,ratio=1,zoom=1,center={x:W/2,y:H/2},base=null,focus=null
  const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)')
  let last=-100,dirty=true,cursor=null,origin=null,gesture=null,stops=[],trace=null
  const fingers=new Map()
  function prepare(){
    base=surface(1560,749)
    const bg=base.getContext('2d'),view=eyes(me),seen=p=>sees(p,view)
    bg.scale(base.width/W,base.height/H);bg.drawImage(land,0,0,W,H)
    // Reduce unknown terrain contrast and leave the public geography legible.
    const shroud=surface(base.width,base.height),m=shroud.getContext('2d')
    m.scale(base.width/W,base.height/H);m.fillStyle='#0719368e';m.fillRect(0,0,W,H)
    m.globalCompositeOperation='destination-out'
    for(const p of view){
      let d=p.r+10
      m.drawImage(veil,p.x-d,p.y-d,d*2,d*2)
    }
    bg.drawImage(shroud,0,0,W,H)
    for(const t of teams){
      if(seen(t)&&!t.hp)continue
      bg.drawImage(citadels.image(t),t.x-83,t.y-116,166,144)
      bg.fillStyle=t.light;bg.fillRect(t.x-63,t.y+18,126,8)
    }
    for(const p of camps){
      bg.fillStyle='#142234';bg.strokeStyle=seen(p)&&p.owner>=0?teams[p.owner].light:'#e5ce90'
      bg.lineWidth=6;bg.beginPath();bg.arc(p.x,p.y,26,0,Math.PI*2);bg.fill();bg.stroke()
      bg.fillStyle=bg.strokeStyle
      bg.beginPath();bg.moveTo(p.x,p.y-17);bg.lineTo(p.x+14,p.y-3);bg.lineTo(p.x+11,p.y+11);bg.lineTo(p.x-11,p.y+11);bg.lineTo(p.x-14,p.y-3);bg.fill()
    }
    for(const gate of passes)if(gate.hp){
      bg.beginPath();bg.arc(gate.x,gate.y,32,0,7)
      bg.fillStyle='#192035';bg.fill();bg.lineWidth=4;bg.strokeStyle='#dcae71';bg.stroke()
      bg.beginPath();bg.moveTo(gate.x-14,gate.y+13);bg.lineTo(gate.x+10,gate.y-14)
      bg.moveTo(gate.x-10,gate.y-19);bg.quadraticCurveTo(gate.x+14,gate.y-20,gate.x+17,gate.y+6)
      bg.lineWidth=8;bg.strokeStyle='#ffd37e';bg.stroke()
    }
    for(const u of units)if(!u.post&&seen(u)){
      bg.beginPath();bg.arc(u.x,u.y,11,0,7);bg.fillStyle=teams[u.team].light;bg.fill()
      bg.lineWidth=2;bg.strokeStyle='#030f1f';bg.stroke()
    }
  }
  const local=e=>{const b=canvas.getBoundingClientRect();return {x:e.clientX-b.left,y:e.clientY-b.top}}
  const world=p=>({x:center.x+(p.x-w/2)/k,y:center.y+(p.y-h/2)/k})
  const pixel=p=>({x:(p.x-center.x)*k+w/2,y:(p.y-center.y)*k+h/2})
  function frame(){
    k=Math.min(w/W,h/H)*zoom
    const dx=Math.min(w/k,W)/2,dy=Math.min(h/k,H)/2
    center.x=bounded(center.x,dx,W-dx);center.y=bounded(center.y,dy,H-dy)
    dirty=true
  }
  function resize(){
    const r=canvas.getBoundingClientRect()
    if(r.width<4||r.height<4)return
    if(w===r.width&&h===r.height)return
    w=r.width;h=r.height
    ratio=Math.min(2,window.devicePixelRatio||1)
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
    frame()
  }
  function setZoom(value,p={x:w/2,y:h/2},anchor=world(p)){
    zoom=bounded(value,1,6)
    frame()
    center={x:anchor.x-(p.x-w/2)/k,y:anchor.y-(p.y-h/2)/k};frame()
  }
  function home(){if(focus)setZoom(Math.max(2.5,zoom),{x:w/2,y:h/2},focus)}
  function fit(){zoom=1;frame()}
  function crosshair(p){
    const {x,y}=pixel(p)
    g.beginPath();g.moveTo(x-12,y);g.lineTo(x+12,y);g.moveTo(x,y-12);g.lineTo(x,y+12)
    g.strokeStyle='#18253c';g.lineWidth=4;g.stroke()
    g.strokeStyle='white';g.lineWidth=1.5;g.stroke()
  }
  function animate(ms){
    if(!base)return
    resize()
    if(w<2||h<2||!dirty&&(ms-last<67||reduce?.matches||!stops.length))return
    last=ms;dirty=false
    const t=reduce?.matches?0:ms*.001
    g.setTransform(ratio,0,0,ratio,0,0)
    const x=w/2-center.x*k,y=h/2-center.y*k
    g.fillStyle='#091525';g.fillRect(0,0,w,h)
    g.drawImage(base,x,y,W*k,H*k)
    function dot(p,r,inside,edge){
      const {x,y}=pixel(p)
      g.beginPath();g.arc(x,y,r,0,Math.PI*2)
      g.fillStyle=inside;g.fill();g.strokeStyle=edge;g.lineWidth=1.7;g.stroke()
    }
    g.lineCap=g.lineJoin='round'
    // Draw the throne and major waypoints at a readable screen size.
    const a=pixel(mid)
    g.font='bold 17px Georgia';g.textAlign='center';g.fillStyle='#ffdb7e';g.strokeStyle='#36233d';g.lineWidth=3
    g.strokeText('★',a.x,a.y+5);g.fillText('★',a.x,a.y+5)
    if(trace&&trace.points.length){
      g.beginPath()
      trace.points.forEach((p,i)=>{const q=pixel(p);if(i)g.lineTo(q.x,q.y);else g.moveTo(q.x,q.y)})
      g.strokeStyle='#061120dd';g.lineWidth=5;g.stroke()
      g.strokeStyle=trace.ok?'#fce184':'#f8a58b';g.lineWidth=2.6;g.stroke()
      g.setLineDash([2,13]);g.strokeStyle='#fff';g.lineDashOffset=-t*16;g.stroke();g.setLineDash([])
      for(const p of trace.marks)dot(p,4,'#a4ffff','#135568')
    }
    if(focus){
      dot(focus,10+Math.sin(t*4),'#eaffe638','#d5fffc')
      dot(focus,5,teams[me].light,'#103c4c')
    }
    const scale=bounded(w/830,.61,.95)
    stops.forEach((p,i)=>{
      const q=pixel(p),end=i===stops.length-1,above=q.y<38*scale
      g.save();g.translate(q.x,q.y);g.scale(scale,scale)
      if(above){g.beginPath();g.strokeStyle='#ffe6b2';g.lineWidth=2;g.moveTo(0,0);g.lineTo(0,51);g.stroke();g.translate(0,53)}
      g.translate(-16,-55);drawMarchFlag(g,i+1,end,teams[me].light,t)
      g.restore()
      dot(p,3,end?'#ffdd62':'#e2f1ff','#341b12')
    })
    if(cursor)crosshair(cursor)
  }
  function pair(){
    const [a,b]=fingers.values()
    return {point:{x:(a.x+b.x)/2,y:(a.y+b.y)/2},length:Math.max(12,Math.hypot(a.x-b.x,a.y-b.y))}
  }
  canvas.onpointerdown=e=>{
    if(e.button!==0)return
    e.preventDefault();cursor=null;const p=local(e)
    fingers.set(e.pointerId,p);canvas.setPointerCapture?.(e.pointerId)
    if(fingers.size===1)origin={p,at:world(p),moved:false}
    if(fingers.size===2){
      const {point,length}=pair()
      gesture={zoom,length,at:world(point)};origin=null
    }
  }
  canvas.onpointermove=e=>{
    if(!fingers.has(e.pointerId))return
    const p=local(e);fingers.set(e.pointerId,p)
    if(gesture&&fingers.size===2){
      const {point,length}=pair()
      setZoom(gesture.zoom*length/gesture.length,point,gesture.at);return
    }
    if(!origin||fingers.size>1)return
    if(Math.hypot(p.x-origin.p.x,p.y-origin.p.y)>7)origin.moved=true
    if(origin.moved)setZoom(zoom,p,origin.at)
  }
  canvas.onpointerup=e=>{
    if(!fingers.has(e.pointerId))return
    fingers.delete(e.pointerId)
    const p=local(e)
    if(origin&&!origin.moved&&!gesture&&Math.hypot(origin.p.x-p.x,origin.p.y-p.y)<9)place(world(p))
    origin=null
    if(!fingers.size)gesture=null
  }
  function release(){fingers.clear();origin=gesture=cursor=null}
  canvas.onpointercancel=release
  canvas.onlostpointercapture=e=>{if(fingers.has(e.pointerId))release()}
  canvas.onwheel=e=>{e.preventDefault();setZoom(zoom*(e.deltaY>0?.8:1.25),local(e))}
  canvas.onkeydown=e=>{
    if(e.code==='Enter'||e.code==='Space'){e.preventDefault();if(!e.repeat)place(cursor||center);return}
    if(!e.key.startsWith('Arrow'))return
    e.preventDefault();cursor??={...center}
    const delta=(e.shiftKey?25:7)/k
    cursor.x=bounded(cursor.x+delta*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),14,W-14)
    cursor.y=bounded(cursor.y+delta*((e.key==='ArrowDown')-(e.key==='ArrowUp')),14,H-14)
    let q=pixel(cursor)
    if(q.x<0||q.y<0||q.x>w||q.y>h){center={...cursor};frame()}
    dirty=true
  }
  return {
    animate,home,fit,
    more:factor=>setZoom(zoom*factor),
    prepare(){prepare();release();resize();fit()},
    change(bearer,flags,route){focus=bearer;stops=flags;trace=route;dirty=true;animate(0)},
    clear(){release();base=trace=focus=null;stops=[]}
  }
}
