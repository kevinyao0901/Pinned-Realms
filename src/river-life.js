const riverLife=(()=>{
  const still=window.matchMedia?.('(prefers-reduced-motion: reduce)')
  let scene=null
  function reset(){scene=null}
  function draw(w,h,sources,ms){
    // wet() alone includes only the tributary, lakes and coast.
    if(!scene)scene=makeRiverScene(mapSeed,H,river,
      (x,y)=>Math.abs(x-river(y))<widthAt(y)||wet(x,y),bridges,widthAt)
    const battle=mode==='play'
    // Check the full decoration footprint, then let the normal fog composite
    // soften its edges. Never ask for a second list of vision sources.
    function lit(p,pad){
      for(const s of sources){
        const d=s.r-pad
        if(d>0&&Math.abs(p.x-s.x)<d&&(p.x-s.x)**2+(p.y-s.y)**2<d*d)return true
      }
      return false
    }
    const boatY=battle&&!academy.active()&&!campaign.active()?ferry.boat()?.y:undefined
    drawRiverScene(c,scene,{x:cam.x,y:cam.y,k:cam.k,w,h,lit:battle?lit:null,boatY},
      mode==='pick'?ms/1000:time,climate===1,!!still?.matches)
  }
  return {reset,draw}
})()
