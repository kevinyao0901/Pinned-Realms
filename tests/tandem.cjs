const assert=require('node:assert/strict'),fs=require('node:fs')
const read=file=>fs.readFileSync(__dirname+'/../src/'+file,'utf8')
const {harborPlan,audienceRace}=Function(read('tandem.js')+'\n'+read('audience.js')+'\nreturn {harborPlan,audienceRace}')()
const words=JSON.parse(read('tandem.json'))
for(const {plans,ask} of Object.values(words)){
  assert.equal(plans.length,4);assert.equal(ask.length,4)
  assert.equal(new Set(plans.flat().map(p=>p[0])).size,8)
  for(const group of plans){assert.equal(group.length,2);for(const p of group)assert.equal(p.length,3)}
}
const mid={x:100,y:10},posts=Array.from({length:6},(_,i)=>({...mid,x:100+i*290,owner:-1}))
const city={hp:36,ready:0},army=Array.from({length:10},()=>({...mid,team:0,hp:4}))
const seen=new Set(posts.slice(0,2))
let current,owner=-1
const tick=dt=>current.advance(dt,posts,owner,army,city,mid,()=>p=>seen.has(p))
function start(i){
  current=harborPlan(i>>1,i%2)
  assert(!tick(0))
  assert.equal(current.progress().value,0)
}
function finish(dt){
  assert(tick(dt))
  assert.equal(current.progress().value,current.progress().goal)
  assert(!tick(1),'a plan cannot pay twice')
}
start(0)
posts[0].owner=posts[1].owner=0
assert(!tick(3.99));posts[1].owner=-1;assert(!tick(.1))
posts[1].owner=0;assert(!tick(3.99));finish(.01)
start(1)
army[0].hp=0;assert(!tick(4));army[0].hp=1;finish(3)
start(2)
posts[0].owner=1;assert(!tick(11));city.hp--;assert(!tick(.1))
assert(!tick(11.9));finish(.1)
start(3)
assert(!tick(1));city.ready=99;finish(.01)
start(4)
posts[0].owner=2
for(const u of army.slice(0,2))Object.assign(u,{team:2,hold:true,dig:2})
army[0].x=225;assert(!tick(8));army[0].x=101;finish(6)
start(5)
city.netSize=2;assert(!tick(1));city.netSize=3;finish(.2)
start(6)
assert(!tick(.1));assert(!tick(.2));seen.delete(posts[0]);seen.add(posts[3]);seen.add(posts[4]);finish(.2)
start(7)
owner=3;assert(!tick(7));posts[0].owner=3;finish(6)
const live=[{i:0},{i:1}]
const race=audienceRace(0,0)
race.tick(1,[],-1,live,true);race.tick(1,[],-1,live,true)
assert.equal(race.stats().users[0],race.bonus)
assert(race.tick(44,[],0,live).won)
const late=audienceRace(0,0)
late.tick(49.5,[],1,live)
assert(!late.tick(2,[],1,live,true).won)
assert.equal(late.stats().users[0],0)
const down=audienceRace(0,0)
down.tick(1,[],-1,[live[1]],true)
assert.equal(down.stats().users[0],0)
console.log('Eight bilingual team tactics, broken streaks, one-time payout, elimination and finish order passed')
