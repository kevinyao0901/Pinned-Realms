// The artwork uses contain-fit. Pan limits are the edges of the actual
// letterboxed picture, so a portrait phone can never scroll into empty space.
function artBounds(w,h,ratio,zoom,x,y){
  const dx=Math.max(0,(Math.min(w,h*ratio)*zoom-w)/2)
  const dy=Math.max(0,(Math.min(h,w/ratio)*zoom-h)/2)
  return {x:Math.max(-dx,Math.min(dx,x)),y:Math.max(-dy,Math.min(dy,y))}
}
function artViewer(room,img,toggle,ui,cycle){
  let x=0,y=0,k=1,start=null,pinch=0,tap=null
  const fingers=new Map()
  const point=e=>({x:e.clientX-room.clientWidth/2,y:e.clientY-room.clientHeight/2})
  const length=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
  function paint(){
    const ratio=img.naturalWidth&&img.naturalHeight?img.naturalWidth/img.naturalHeight:16/9
    const bounds=artBounds(room.clientWidth,room.clientHeight,ratio,k,x,y)
    x=bounds.x;y=bounds.y
    img.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+k+')'
    toggle.textContent=k>1?ui.fit:ui.zoom
    toggle.setAttribute('aria-pressed',String(k>1))
    img.style.cursor=k>1?'grab':'zoom-in'
  }
  function scale(amount,p={x:0,y:0}){
    const next=Math.max(1,Math.min(4,amount))
    x=p.x-(p.x-x)*next/k;y=p.y-(p.y-y)*next/k
    k=next;paint()
  }
  toggle.onclick=()=>scale(k>1?1:2.4)
  img.onpointerdown=e=>{
    if(e.button!==0||fingers.size>=2)return
    img.setPointerCapture(e.pointerId)
    const p=point(e)
    fingers.set(e.pointerId,p)
    if(fingers.size===1)start=p
    else{start=tap=null;pinch=length(...fingers.values())}
  }
  img.onpointermove=e=>{
    const last=fingers.get(e.pointerId)
    if(!last)return
    const p=point(e)
    fingers.set(e.pointerId,p)
    if(fingers.size===2){
      const [a,b]=fingers.values(),d=length(a,b)
      if(pinch>4)scale(k*d/pinch,{x:(a.x+b.x)/2,y:(a.y+b.y)/2})
      pinch=d
    }else if(k>1){x+=p.x-last.x;y+=p.y-last.y;paint()}
  }
  img.onpointerup=e=>{
    if(!fingers.delete(e.pointerId)||!start||fingers.size)return
    const p=point(e),dx=p.x-start.x,dy=p.y-start.y
    start=null
    if(Math.hypot(dx,dy)<9){
      const now=Date.now()
      if(tap&&now-tap.at<320&&length(tap,p)<30){tap=null;scale(k>1?1:2.6,p)}
      else tap={...p,at:now}
    }else if(k===1&&Math.abs(dx)>52&&Math.abs(dx)>Math.abs(dy)*1.4)cycle(dx<0?1:-1)
  }
  img.onpointercancel=img.onlostpointercapture=e=>{
    if(fingers.delete(e.pointerId))start=tap=null
  }
  img.onwheel=e=>{
    if(e.ctrlKey)return
    e.preventDefault();scale(k*Math.exp(-e.deltaY*.0018),point(e))
  }
  room.onkeydown=e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();cycle(e.key==='ArrowRight'?1:-1)
    }else if(e.key==='+'||e.key==='='||e.key==='-'){
      e.preventDefault();scale(k*(e.key==='-'?.75:1.35))
    }
  }
  window.addEventListener?.('resize',paint)
  paint()
  return ()=>{
    window.removeEventListener?.('resize',paint)
    img.onpointerdown=img.onpointermove=img.onpointerup=img.onpointercancel=img.onlostpointercapture=img.onwheel=room.onkeydown=null
    img.style.transform=img.style.cursor=''
    fingers.clear()
  }
}
