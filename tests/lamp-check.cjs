'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const vm=require('node:vm')
const file=process.argv[2]||path.resolve(__dirname,'../src/lamp-rule.js')
const makeSeasonLamps=vm.runInNewContext(
  fs.readFileSync(file,'utf8')+'\n;makeSeasonLamps',{}, {filename:file}
)
const site=(x,y,owner=-1)=>Object.freeze({x,y,owner})
const camps=Object.freeze([
  site(1900,560),site(300,1020),site(500,190),
  site(2100,900),site(830,480),site(1670,180),
  site(1440,1370),site(2190,1390)
])
const sorted=[[camps[2],camps[4],camps[1],camps[6]],[camps[5],camps[0],camps[3],camps[7]]]
const seed=2147483645
const rule=makeSeasonLamps(seed)
const first=[...rule.pair(camps,0)]
for(let round=0;round<9;round++){
  const pair=rule.pair(camps,round)
  assert.equal(pair.length,2)
  for(let i=0;i<2;i++){
    const index=sorted[i].indexOf(first[i])
    assert.ok(index>=0)
    assert.equal(pair[i],sorted[i][(index+round)%sorted[i].length])
  }
  const other=makeSeasonLamps(seed).pair([...camps].reverse(),round)
  assert.deepEqual([...pair],[...other])
}
// All four choices on both banks can open the season.
const starts=new Set()
for(let n=1;n<=16;n++)starts.add(makeSeasonLamps(n).pair(camps,0).map(p=>p.x).join(','))
assert.equal(starts.size,16)
assert.equal(makeSeasonLamps(seed,undefined,1300).pair([site(1180,500),site(1430,900)],0).length,2)
assert.notDeepEqual([...rule.pair(camps,0)],[...makeSeasonLamps(seed-1).pair(camps,0)])
assert.deepEqual([...rule.pair([],0)],[])
const tied=[site(872,99),site(234,99),site(667,99)]
assert.deepEqual([...rule.pair(tied,1)],[...rule.pair([...tied].reverse(),1)])

const [left,right]=first
const own=(p,side)=>site(p.x,p.y,side)
const west=own(left,0),east=own(right,3)
const map=[west,east],time=30
const man=(p,team=p.owner,offset=0,hp=4,lock=0)=>
  Object.freeze({x:p.x+offset,y:p.y,team,hp,lock})
const guard=p=>[man(p),man(p,p.owner,20),man(p,p.owner,-20)]
const defenders=guard(west)
const check=(army,p=west,i=0)=>({...rule.status(p,army,time,i)})
assert.deepEqual(check(defenders),{owned:true,count:3,locked:0,contested:false,ready:true})
assert.equal(check(defenders.slice(1)).ready,false)
assert.equal(check([...defenders.slice(1),man(west,0,64)]).ready,false)
assert.equal(check([...defenders.slice(1),man(west,0,63.99)]).ready,true)
assert.equal(check([...defenders.slice(1),man(west,0,0,0)]).ready,false)
assert.equal(check([...defenders.slice(1),man(west,0,0,4,time)]).ready,true)
assert.deepEqual(check([...defenders.slice(1),man(west,0,0,4,time+.1)]),
  {owned:true,count:2,locked:1,contested:false,ready:false})
assert.equal(check([...defenders,man(west,1)]).ready,false)
assert.equal(check([...defenders,man(west,1,0,4,100)]).ready,false)
assert.equal(check([...defenders,man(west,4)]).ready,false)
assert.equal(check([...defenders,man(west,1,64)]).ready,true)
assert.equal(check([...defenders,man(west,1,0,0)]).ready,true)
assert.equal(check(defenders,left).ready,false)
assert.equal(check(defenders,west,-1).ready,false)
const hidden={team:1,get x(){throw Error('unseen coordinate read')}}
assert.deepEqual(check([...defenders,hidden],left),
  {owned:false,count:3,locked:0,contested:false,ready:false})

const all=Object.freeze([...defenders,...guard(east)])
assert.equal(rule.won(0),false)
assert.equal(rule.speed(3,1),1)
assert.equal(rule.sight(3,2),0)
const awarded=rule.resolve(map,all,0,time,1)
assert.deepEqual([...awarded],[0,3])
awarded.length=0
assert.equal(rule.won(0),true)
assert.equal(rule.won(3),true)
assert.equal(rule.won(1),false)
assert.equal(rule.won(32),false)
assert.equal(rule.speed(0,1),1.16)
assert.equal(rule.speed(3,1),1.16)
assert.equal(rule.speed(1,1),1)
assert.equal(rule.speed(0,2),1)
assert.equal(rule.sight(0,2),0)
const both=own(east,0)
assert.deepEqual([...rule.resolve([west,both],[...defenders,...guard(both)],1,60,2)],[0])
assert.equal(rule.won(3),false)
assert.equal(rule.speed(0,1),1)
assert.equal(rule.sight(0,2),60)
assert.equal(rule.sight(0,0),0)
assert.equal(rule.sight(3,2),0)
assert.deepEqual([...rule.resolve(map,[...all,man(west,2)],2,90,0)],[3])
assert.equal(rule.sight(3,2),0)
assert.equal(rule.speed(3,1),1)
assert.deepEqual([...rule.resolve(map,[],3,120,1)],[])
assert.equal(rule.won(3),false)
assert.equal(rule.speed(3,1),1)

// A game with all eight outposts must ignore non-selected outposts entirely.
const occupied=camps.map(p=>own(p,2))
const waiting=occupied.filter(p=>!first.some(q=>q.x===p.x)).flatMap(guard)
assert.deepEqual([...rule.resolve(occupied,waiting,0,time,1)],[])
assert.deepEqual([...rule.resolve(occupied,waiting,1,60,1)],[2])
assert.equal(rule.speed(2,1),1.16)

let truce=true
const allies=makeSeasonLamps(seed,(i,j)=>truce&&i===0&&j===1)
const visitors=[...defenders,man(west,1)]
assert.equal(allies.status(west,visitors,time,0).ready,true)
assert.equal(allies.status(west,visitors.slice(1),time,0).ready,false)
truce=false
assert.equal(allies.status(west,visitors,time,0).ready,false)

// Only public geometry is available. No ownership, strength or state leaks out.
const publicMap=camps.map(({x,y})=>({x,y,get owner(){throw Error('private owner read')}}))
const point=({x,y})=>({x,y})
assert.deepEqual({...rule.recommend(publicMap,0,left)},point(left))
assert.deepEqual({...rule.recommend(publicMap,0,left,p=>p.x>=1625)},point(right))
assert.equal(rule.recommend(publicMap,0,left,()=>false),null)
assert.equal(rule.recommend([],0,right),null)
console.log('Season lamps checks passed')
