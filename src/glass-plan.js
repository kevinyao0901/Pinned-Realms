// Source and destination geometry are in CSS pixels. Only copy pixels
// already drawn to the public battlefield, including its fog and overlays.
function planGlass(w,h,x,y,k){
  if(![w,h,x,y,k].every(Number.isFinite)||w<178||h<148||k<=0)return null
  const r=Math.min(51,Math.floor(w*.144),Math.floor((h-83)/2))
  if(r<26||x<-12||x>w+12||y<-12||y>h+12)return null
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
  x=clamp(x,0,w);y=clamp(y,0,h)
  const z=clamp(.98/k,1.85,3.6),s=r/z
  const x1=clamp(x-s,0,w),x2=clamp(x+s,0,w)
  const y1=clamp(y-s,0,h),y2=clamp(y+s,0,h)
  // The loupe sits on the far side. Keep its center away from the
  // ferry marker, the mini-map at lower left, and the row of map controls.
  const left=x>=w/2
  const px=left?r+10:w-r-10
  const low=Math.max(r+10,Math.min(r+52,h-r-48))
  const high=Math.min(h-r-36,Math.max(low,h-r-(left?99:67)))
  const py=clamp(y-r*.65,low,high)
  if(Math.hypot(x-px,y-py)<r+25)return null
  return {px,py,r,z,sx:x1,sy:y1,sw:x2-x1,sh:y2-y1,
    dx:(x1-x)*z,dy:(y1-y)*z,dw:(x2-x1)*z,dh:(y2-y1)*z}
}
function selectionPace(level,dragging,free){
  if(!free||!dragging)return 1
  return level===2?0:level===1?.35:1
}
