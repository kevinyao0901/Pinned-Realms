// Keep the cycle anchored to the city. Moving the camera (view) to one
// target must not change which target comes next.
function harborFocus(camps,city,me,view,vision,seen,mid){
  const posts=[],homes=[]
  const key=p=>p.x+','+p.y
  const used=new Set([key(city),key(mid)])
  const distance=p=>Math.hypot(p.x-city.x,p.y-city.y)
  for(const p of camps){
    const id=key(p)
    if(used.has(id))continue
    used.add(id)
    // The radar shows every site, but fog hides its allegiance.
    const owner=seen(p,vision)?p.owner:-1
    const friendly=owner===me||(owner>=0&&typeof parley!=='undefined'&&parley.friends(me,owner))
    const list=friendly?homes:posts
    list.push({p,kind:friendly?'home':'post',d:distance(p)})
  }
  // Stable sort preserves map order when distances tie.
  const nearest=(a,b)=>a.d-b.d
  posts.sort(nearest)
  homes.sort(nearest)
  posts.splice(2,0,{p:mid,kind:'crown',d:distance(mid)})
  return posts.concat(homes)
}
