'use strict'
// Exercise the real decision loop without rendering terrain or building HTML.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const assert=require('node:assert/strict'),test=require('node:test')
const code=fs.readFileSync(path.join(__dirname,'../src/doctrines.js'),'utf8')
  .replace('/* TEXT */','{}').replace('/* NOTES */','[]')
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const site=(x,owner=-1)=>({x,y:300,owner})
function scenario(leg,i=2,size=40){
  const teams=[100,2000,100,2000].map((x,j)=>({x,y:j===i?300:980,i:j,hp:36}))
  const city=teams[i],mid=site(1100),camps=[],calls=[]
  const troops=Array.from({length:size},(_,j)=>({team:i,x:city.x+j,y:300,hp:4}))
  const race=leg===null?null:{leg,goal:[100,150,200][leg],seconds:32,assist:false,users:[0,0,0,0]}
  const keep=(_,army)=>army
  const ctx={
    time:64,W:2200,H:1200,owner:-1,bridges:[],passes:[],teams,mid,camps,dist,units:troops.slice(),
    $:()=>({}),mine:()=>troops,eyes:()=>[],sees:p=>!p.hidden,standardBearer:g=>g[0],
    harbor:{rivals:()=>race},watch:{alarm:()=>false,sprint:()=>false},
    lamps:{dispatch:(_,r,army)=>army},ferry:{escort:keep},election:{state:()=>({start:Infinity})},
    parley:{partner:()=>-1,friends:()=>false},available:()=>false,
    cast:(t,points)=>{calls.push([t.i,points.length]);return true},
    hold:u=>{u.hold=true;u.dig=0;u.to=null},
    order:(g,p)=>{for(const u of g){u.to=p;u.hold=false}}
  }
  const ai=vm.runInNewContext(code+'\ndoctrines',ctx)
  ai.reset()
  const sent=p=>troops.filter(u=>u.to&&dist(u.to,p)===0).length
  return {ctx,teams,city,race,camps,mid,troops,calls,sent,think:()=>ai.think(city)}
}

test('first expedition scouts fresh sites once and caps the throne rush',()=>{
  const {ctx,camps,mid,sent,think}=scenario(0)
  const old=site(350,2),fresh=site(660)
  camps.push(old,fresh,site(520,2))
  ctx.time=21;think()
  old.owner=1
  ctx.time=65;think()
  assert.equal(sent(old),0)
  assert.equal(sent(fresh),10)
  assert.equal(sent(mid),8)
})
test('calm mode extends the opening by the 12 second head start',()=>{
  const {ctx,race,camps,mid,sent,think}=scenario(0)
  race.assist=true;camps.push(site(360))
  ctx.time=37;think();assert(sent(mid)>8)
  ctx.time=38;think();assert.equal(sent(mid),8)
})
test('second expedition protects two retained sites without resetting their guards',()=>{
  const {ctx,camps,troops,think}=scenario(1)
  camps.push(site(470,2),site(680,2),site(840))
  const guards=troops.slice(10,22)
  guards.forEach((u,j)=>Object.assign(u,{x:j<6?470:680,hold:true,dig:7}))
  ctx.units.push({team:0,x:501,y:300,hp:4})
  think()
  assert(guards.every(u=>u.hold&&u.dig===7))
  assert.equal(troops.filter(u=>u.to?.x===470).length,3,'reinforce visible raid')
})
test('final throne draws more troops when behind, fewer in calm mode',()=>{
  function reach(assist,score,seconds=22){
    const {race,camps,mid,sent,think}=scenario(2)
    camps.push(site(350),site(490))
    race.assist=assist;race.seconds=seconds;race.users[0]=score
    think();return sent(mid)
  }
  assert(reach(true,0)<reach(false,0))
  assert(reach(false,0)<reach(false,10))
  assert.equal(reach(true,0),reach(true,150))
  assert(reach(false,149,60)<reach(false,150,60))
  assert(reach(true,169,60)<reach(true,170,60))
})
test('scouts respect fog and allied posts, and ignore hidden enemy coordinates',()=>{
  const {ctx,camps,think,sent}=scenario(1)
  const fog={x:470,y:300,hidden:true,get owner(){throw Error('read hidden flag')}}
  const ally=site(260,1)
  camps.push(ally,fog)
  ctx.parley.friends=(_,j)=>j===1
  ctx.units.push({team:0,hp:4,hidden:true,get x(){throw Error('read hidden contact')}})
  think()
  assert.equal(sent(ally),0)
  assert(sent(fog)>0)
})
test('special abilities and non-story siege decisions still run',()=>{
  for(const i of [1,2,3]){
    const {ctx,city,calls,think}=scenario(2,i,i===1?8:20)
    ctx.available=()=>true
    if(i===2)for(let j=0;j<3;j++)ctx.units.push({team:0,hp:4,x:city.x+j,y:300})
    think()
    assert.deepEqual(calls,[[i,i===1?0:i===2?1:2]])
  }
  const {teams,think,sent}=scenario(null)
  think()
  assert(teams.some(t=>t.i!==2&&sent(t)>0))
})
