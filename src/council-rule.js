// All courts seal orders against the same starting board. Planning and undo
// do not mutate troops, influence, the other courts or the turn counter.
function warCouncil(hero,seed){
  const ids=[0,1,2,3],rotate=(seed>>>0)%4
  const home=i=>(i+rotate)%4
  const links=[[4,7],[4,5],[5,6],[6,7],[0,1,8],[1,2,8],[2,3,8],[3,0,8],[4,5,6,7]]
  let tiles=Array.from({length:9},(_,n)=>({n,owner:n<4?(n+4-rotate)%4:-1,army:n<4?12:n===8?4:2}))
  let turn=1,reputation=ids.map(()=>0),run=ids.map(()=>0),spent=ids.map(()=>false),change=0
  let draft=[],plans=[],powers=[],target=-1,armed=false,ended=null,notes=[]
  const history=[]
  const owned=i=>tiles.filter(p=>p.owner===i)
  const rain=()=>turn===4||turn===7
  const income=n=>n<4?2:n===8?0:1
  const yieldOf=n=>n===8?3:1
  function rank(){
    const rows=ids.map(id=>{
      const land=owned(id)
      return {id,points:reputation[id],run:run[id],land:land.length,army:land.reduce((s,p)=>s+p.army,0)}
    })
    return rows.sort((a,b)=>b.points-a.points||b.land-a.land||b.army-a.army)
  }
  function bot(i){
    const seats=owned(i),orders=[]
    const reset=i===1&&!spent[i]&&tiles[home(i)].owner===i&&tiles[home(i)].army<6&&turn>=2
    const extra=i===3&&!spent[i]&&seats.filter(p=>p.army>1).length>=3&&turn>=3
    let choice=-1
    if(i===2&&!spent[i]&&turn>=3){
      const rivals=tiles.filter(p=>p.owner!==i&&p.owner>=0&&p.army>=4&&
        links[p.n].some(n=>tiles[n].owner===i||n===8))
      choice=rivals.sort((a,b)=>b.army-a.army||a.n-b.n)[0]?.n??-1
    }
    const active=reset||extra||choice>=0
    if(active)powers.push({id:i,target:choice})
    const relevant=seats.filter(p=>p.army>1||reset&&p.n===home(i))
    const strength=p=>reset&&p.n===home(i)?12:p.army
    for(const p of relevant.sort((a,b)=>strength(b)-strength(a)||a.n-b.n)){
      if(orders.length>=(extra?3:2))break
      if(p.n===8&&run[i]>0)continue
      const all=strength(p)-1
      const options=links[p.n].map(to=>{
        const q=tiles[to],friendly=q.owner===i
        const urgency=to===8?7+(q.owner>=0?run[q.owner]*6:0):0
        const pressure=orders.filter(m=>m.to===to).reduce((s,m)=>s+m.count+2,0)
        const tie=((seed+turn*71+p.n*97+to*31+i*47)>>>0)%23/19
        const value=friendly?(to===8?10:links[to].includes(8)?2:-3):
          (q.owner===-1?4:5)+urgency+Math.min(4,all+pressure-q.army)+tie
        return {to,value}
      }).sort((a,b)=>b.value-a.value)
      const preferred=options[0]
      if(preferred.value<0)continue
      const goal=tiles[preferred.to]
      const count=goal.owner===-1&&goal.n!==8&&turn>1?Math.min(all,goal.army+3):all
      if(count>0)orders.push({id:i,from:p.n,to:goal.n,count})
    }
    plans.push(...orders)
  }
  function announce(){
    plans=[];powers=[];draft=[];armed=false;target=-1
    for(const id of ids)if(id!==hero)bot(id)
  }
  function available(){
    if(ended||spent[hero]||hero===0)return false
    if(hero===1)return tiles[home(hero)].owner===hero&&tiles[home(hero)].army<12
    if(hero===2)return plans.some(m=>m.id!==hero)
    return owned(hero).filter(q=>q.army>1).length>=3
  }
  function use(at=-1){
    if(ended||!available())return false
    if(hero===2&&!armed&&!plans.some(m=>m.from===at))return false
    if(hero===1&&armed)draft=draft.filter(m=>m.from!==home(hero))
    if(hero===3&&armed)draft=draft.slice(0,2)
    armed=!armed
    target=hero===2&&armed?at:-1
    return true
  }
  function allPowers(){return armed?powers.concat([{id:hero,target}]):powers.slice()}
  function locks(){return allPowers().filter(p=>p.id===2).map(p=>p.target)}
  function startTroops(n){
    return n===home(1)&&allPowers().some(p=>p.id===1)?12:tiles[n].army
  }
  const cap=()=>hero===3&&armed?3:2
  const actions=()=>plans.concat(draft).filter(m=>!locks().includes(m.from))
  function count(from,half){
    const n=startTroops(from)
    return Math.max(0,half?Math.floor(n/2):n-1)
  }
  function put(from,to,half=false){
    if(ended||!Number.isInteger(from)||!Number.isInteger(to)||tiles[from]?.owner!==hero||
      !links[from]?.includes(to)||locks().includes(from))return false
    const n=count(from,half)
    if(!n)return false
    const fresh=draft.filter(m=>m.from!==from)
    if(fresh.length>=cap())return false
    draft=fresh.concat([{id:hero,from,to,count:n}])
    return true
  }
  function undo(from){
    if(ended)return
    if(from==null)draft.pop()
    else draft=draft.filter(m=>m.from!==from)
  }
  function battle(moves){
    return tiles.map(p=>{
      const out=moves.find(m=>m.from===p.n)
      const defenders=startTroops(p.n)-(out?.count||0)
      const sides=[{id:p.owner,army:defenders,arrivals:0,guard:p.owner>=0&&!out}]
      for(const order of moves)if(order.to===p.n){
        let side=sides.find(s=>s.id===order.id)
        if(!side){side={id:order.id,army:0,arrivals:0,guard:false};sides.push(side)}
        side.army+=order.count;side.arrivals++
      }
      for(const side of sides)side.power=side.army+(side.guard?1:0)+(side.arrivals>1?2:0)
      sides.sort((a,b)=>b.power-a.power)
      const win=sides[0],second=sides[1]
      let owner=win.id,army=win.army
      if(second){
        if(win.power===second.power){owner=p.owner;army=1}
        else army=Math.max(1,Math.min(army,win.power-second.power))
      }
      return {n:p.n,owner,army,before:p.owner,clash:!!second,pincer:sides.some(s=>s.arrivals>1)}
    })
  }
  function preview(){
    const after=battle(actions())
    const next=rank()
    for(const r of next){
      r.gain=after.reduce((s,t)=>s+(t.owner===r.id?yieldOf(t.n):0),0)
      r.keep=after[8].owner===r.id?r.run+1:0
    }
    return {after,next}
  }
  function commit(){
    if(ended)return false
    const {after,next}=preview()
    history.push({
      turn,notes,tiles,change,target,armed,draft:draft.slice(),
      reputation:reputation.slice(),run:run.slice(),spent:spent.slice()
    })
    notes=after.filter(p=>p.owner!==p.before||p.pincer||p.clash)
    for(const p of allPowers())spent[p.id]=true
    tiles=after.map(({n,owner,army})=>({n,owner,army}))
    for(const r of next){run[r.id]=r.keep;reputation[r.id]+=r.gain}
    const ruler=run.findIndex(n=>n>=3)
    const board=rank(),live=board.filter(r=>r.land>0)
    if(ruler>=0||turn>=9||live.length===1||!owned(hero).length){
      const top=live[0],winners=ruler>=0?[ruler]:live.filter(r=>r.points===top.points&&r.land===top.land&&r.army===top.army).map(r=>r.id)
      ended={winners,throne:ruler>=0,won:winners.includes(hero),board}
      draft=[];plans=[];powers=[];target=-1;armed=false
      return true
    }
    turn++
    for(const p of tiles)if(p.owner>=0){
      const n=income(p.n)
      p.army+=n
      if(p.owner===0){
        change+=n
        if(change>=10){p.army++;change-=10}
      }
    }
    announce();return true
  }
  // Replay the same public orders and same passive recruitment remainder.
  // Tiles are replaced at resolution, never mutated by a planning action.
  function rewind(){
    const old=history.pop()
    if(!old)return false
    turn=old.turn;notes=old.notes;tiles=old.tiles;change=old.change
    reputation=old.reputation;run=old.run;spent=old.spent
    ended=null;announce()
    armed=old.armed;target=old.target;draft=old.draft
    return true
  }
  function view(){
    return {tiles,hero,turn,links,rewind:history.length,spent:spent.slice(),armed,cap:cap(),draft:draft.slice(),actions:actions(),
      powers:allPowers(),locks:locks(),can:available(),stats:rank(),ended,notes,rain:rain(),home:home(hero),
      troops:tiles.map(t=>startTroops(t.n)),threats:plans.slice(),seed}
  }
  announce()
  return {view,put,undo,use,commit,preview,count,rewind}
}
