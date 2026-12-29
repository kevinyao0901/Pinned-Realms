// Return positions in CSS pixels. The target squad always fits inside one
// axis-aligned box, with space left for touch selection at phone widths.
function paradeField(w,h,hero,stage,t){
  if(w<160||h<100||!Number.isFinite(w+h))return null
  const r=Math.max(7,Math.min(23,w/18,h/12)),s=r*2.55
  const pawns=[]
  const place=(team,x,y,letter)=>{
    const point={team,x:w/2+x*s,y:h/2+y*s,key:pawns.length,letter}
    pawns.push(point)
  }
  const other=(a)=>(hero+a)%4
  const x=Math.cos(t*.88)*.50,y=Math.sin(t*.76)*.39
  if(stage===0){
    for(const a of [-.5,.5])for(const b of [-.5,.5])place(hero,a-.9,b)
    for(let j=-1;j<=1;j++)place(other(j+2),1.22+.12*j,j)
  }else if(stage===1){
    for(let j=-1;j<=1;j++)for(const a of [-.5,.5])place(hero,.75+a,j)
    for(let j=-1;j<=1;j++)place(other(j+2),-.92,j)
    place(other(1),-.1,1.93)
    place(other(3),1.54,-1.93)
  }else{
    for(const j of [-1,0,1])place(hero,j+x,.83+y)
    for(const j of [-.5,.5])place(hero,j+x,-.10+y)
    for(const a of [-1,1]){
      place(other(a+2),a*(2.35+.12*Math.cos(t)),.72-.25*a)
      place(other(2),a*1.42-x*.35,-1.51-y*.48)
    }
    place(other(1),x,-1.36)
  }
  const friends=pawns.filter(p=>p.team===hero)
  const low=(prop)=>Math.min(...friends.map(p=>p[prop]))
  const high=(prop)=>Math.max(...friends.map(p=>p[prop]))
  return {w,h,r,pawns,friends,goal:[{x:low('x')-.78*r,y:low('y')-.78*r},{x:high('x')+.78*r,y:high('y')+.78*r}]}
}
function paradePick(field,a,b){
  if(!a||!b||!field)return {ids:[],right:0,wrong:0,perfect:false}
  const lowX=Math.min(a.x,b.x),lowY=Math.min(a.y,b.y)
  const highX=Math.max(a.x,b.x),highY=Math.max(a.y,b.y)
  const inside=field.pawns.filter(p=>p.x>=lowX&&p.x<=highX&&p.y>=lowY&&p.y<=highY)
  const right=inside.filter(p=>field.friends.includes(p)).length
  const wrong=inside.length-right
  return {ids:inside.map(p=>p.key),right,wrong,perfect:right===field.friends.length&&!wrong}
}
function paradeSession(){
  let held=null,corner=null,focus=null,result=null,stage=0,attempts=0
  const pos=()=>({a:held?.from||corner,b:held?.point||focus,stage,attempts,result,armed:!!corner,drag:!!held})
  function cancel(){
    held=null;corner=null;focus=null
    if(!result?.perfect)result=null
  }
  function down(id,p){
    if(result?.perfect)return
    if(held&&held.id!==id){cancel();return}
    held={id,from:corner||p,start:p,point:p};focus=p;result=null
  }
  function move(id,p){
    if(held&&id===held.id)held.point=p
    if(!held&&corner)focus=p
  }
  function up(id,p,field){
    if(!held||id!==held.id)return
    if(!corner&&Math.hypot(p.x-held.start.x,p.y-held.start.y)<7){
      corner=held.start;focus=corner;held=null;return
    }
    result=paradePick(field,held.from,p)
    attempts++;held=corner=focus=null
    return result
  }
  function advance(){
    if(!result?.perfect)return false
    if(stage===2){attempts=0;stage=0}
    else stage++
    held=corner=focus=result=null
    return true
  }
  return {down,move,up,pos,advance,cancel}
}
