// Everyone sees the same eight orders on a given day in UTC+8.
// Scores are a personal practice record, with no network or account.
function musterDay(now){
  return new Date(now+8*3600000).toISOString().slice(0,10)
}
function eightOrders(day,store){
  const key='ModelWars.MusterDaily.v1'
  const date=Number(day.replaceAll('-',''))
  let seed=(date^874362)>>>0
  function rand(n){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    return Math.floor(seed/4294967296*n)
  }
  function shuffle(a){
    for(let i=a.length-1;i>0;i--){
      const other=rand(i+1),n=a[other];a[other]=a[i];a[i]=n
    }
    return a
  }
  let order=shuffle([0,1,2,3]),second=shuffle([0,1,2,3])
  if(second[0]===order[3])second.push(second.shift())
  order=order.concat(second)
  const sizes=shuffle([[2,2],[3,1],[2,3],[1,3]]).concat(shuffle([[3,2],[4,2],[3,3],[4,1]]))
  const levels=order.map((team,j)=>{
    const [w,h]=sizes[j],cols=6,rows=4,x=rand(cols-w+1),y=rand(rows-h+1)
    const pieces=[]
    for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
      const inside=row>=y&&row<y+h&&col>=x&&col<x+w
      if(!inside&&rand(7)<(j<3?4:1))continue
      const kind=inside?team:(team+1+rand(3))%4
      const jitter=(j+1)/88
      pieces.push({team:kind,dx:col-2.5+(rand(7)-3)*jitter*.42,dy:row-1.5+(rand(7)-3)*jitter*.42})
    }
    return {team,pieces,total:w*h}
  })
  let points=0,hits=0,streak=0,longest=0,best=0,portable=true,index=0,help=false,result=null
  const read=()=>{
    try{
      const previous=JSON.parse(store().getItem(key)||'null')
      if(previous?.day===day&&Number.isInteger(previous.best)&&previous.best>=0&&previous.best<=1000){
        best=Math.max(best,previous.best)
      }
      return previous?.day
    }catch{portable=false}
  }
  read()
  const status=()=>({day,points,hits,streak,longest,best,portable,index,help,result,
    level:levels[index],finished:index===7&&!!result})
  function assist(){if(!result)help=true}
  function settle(pick){
    if(result)return result
    const count=levels[index].total
    const good=Math.min(pick.right,count),wrong=pick.wrong
    const clean=good===count&&!wrong
    const score=Math.max(0,Math.floor(100*(good-wrong)/count))+(clean&&!help?25:0)
    if(clean)hits++
    streak=clean?streak+1:0;longest=Math.max(longest,streak)
    points+=score
    result={score,missing:count-good,wrong,clean}
    if(index===7){
      const newer=read()
      best=Math.max(best,points)
      if(newer&&newer>day)portable=false
      if(portable)try{store().setItem(key,JSON.stringify({day,best}))}catch{portable=false}
    }
    return result
  }
  function next(){
    if(!result||index===7)return false
    index++;help=false;result=null
    return true
  }
  return {status,assist,settle,next}
}
function eightOrderField(w,h,level){
  if(w<160||h<100||!Number.isFinite(w+h))return null
  const r=Math.min(w/16.8,h/11.6,24)
  const pawns=level.pieces.map((p,i)=>({team:p.team,key:i,x:w*.5+p.dx*r*2.64,y:h*.5+p.dy*r*2.64}))
  const friends=pawns.filter(p=>p.team===level.team)
  const a={x:Math.min(...friends.map(p=>p.x))-r,y:Math.min(...friends.map(p=>p.y))-r}
  const b={x:Math.max(...friends.map(p=>p.x))+r,y:Math.max(...friends.map(p=>p.y))+r}
  return {w,h,r,pawns,friends,goal:[a,b],challenge:true}
}
