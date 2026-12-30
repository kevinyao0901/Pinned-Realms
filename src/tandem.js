// One optional plan per outing. Only the race clock can pay its dividend.
function harborPlan(hero,choice){
  const kind=hero*2+choice,goal=[4,3,12,2,6,3,4,6][kind]
  const visited=new Set()
  let value=0,sample=0,previous=Infinity,done=false
  function progress(){
    return {choice,value:Math.min(goal,Math.floor(value+1e-8)),goal,done}
  }
  function advance(dt,posts,throne,army,city,center,visible){
    if(done||!Number.isFinite(dt)||dt<=0)return false
    const near=(unit,p,r)=>(unit.x-p.x)**2+(unit.y-p.y)**2<=r*r
    const ours=u=>u.team===hero&&u.hp>0
    const owned=p=>p.owner===hero
    const sustain=ok=>{value=ok?value+dt:0}
    switch(kind){
      case 0:sustain(posts.filter(owned).length>=2);break
      case 1:sustain(army.filter(u=>ours(u)&&near(u,center,115)).length>=10);break
      case 2:sustain(city.hp>0&&city.hp>=previous&&posts.some(owned));previous=city.hp;break
      case 3:value=Number(city.ready>0)+Number(posts.some(owned));break
      case 4:sustain(posts.some(p=>owned(p)&&army.filter(u=>ours(u)&&u.hold&&u.dig>=2&&near(u,p,100)).length>=2));break
      case 5:value=Math.max(value,city.netSize||0);break
      case 6:
        sample-=dt
        if(sample<=0){
          const seen=visible()
          for(const p of posts)if(seen(p))visited.add(p)
          value=visited.size;sample=.15
        }
        break
      case 7:sustain(throne===hero&&posts.some(owned));break
    }
    done=value+1e-8>=goal
    return done
  }
  return {advance,progress}
}
