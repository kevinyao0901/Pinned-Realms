const fs=require('node:fs'),path=require('node:path')
const [make,choose,reopen]=Function(fs.readFileSync(path.join(__dirname,'../src/restore-rule.js'),'utf8')+'\nreturn [restorationRecord,takeRebuilders,reopenCapital]')()
function checkRestoration(make,select){
  const ok=(x,why)=>{if(!x)throw Error(why)}
  const at=(q,val)=>Math.abs(q.summary().work-val)<1e-6
  const perfect=(q,t)=>q.step(t,false,8,true,5,false)
  let q=make()
  ok(!q.step(999,true,10,true,8,false)&&q.summary().phase==='whole','intact')
  ok(perfect(q,.01)==='breach','breach')
  perfect(q,9.99)
  ok(at(q,10),'count work')
  q.step(1,false,10,true,5,true);q.step(2,false,10,false,6,false)
  ok(at(q,10),'grace')
  q.step(3,false,10,true,4,false)
  ok(at(q,7),'continuous interruptions')
  perfect(q,8)
  ok(at(q,15)&&perfect(q,1)==='built'&&q.summary().phase==='spent','restore')
  ok(!q.step(10,true,8,true,6,false)&&!perfect(q,30),'one restoration')
  q=make();q.step(74,false,6,false,5,false)
  ok(perfect(q,16)==='built','exact boundary')
  q=make();q.step(74.1,false,6,true,4,false)
  ok(perfect(q,16)==='late'&&!perfect(q,8),'window')
  q=make();perfect(q,15);q.step(1,false,0,true,5,false)
  ok(q.summary().phase==='closed'&&!perfect(q,90),'no resurrection')
  q=make();perfect(q,15);q.step(6,false,8,true,5,true)
  ok(at(q,12)&&q.summary().reason==='blocked','deny site')
  q.step(65,false,8,false,8,false)
  ok(at(q,0)&&q.summary().reason==='post','deny outpost')
  for(const step of [.01,.04,.1,.2,.25,1]){
    q=make()
    for(let i=0;i<Math.round(16/step);i++)perfect(q,step)
    ok(q.summary().phase==='spent','frame independent')
  }
  const troop=(x,rest={})=>({x,team:0,hp:1,lock:0,...rest})
  const group=[troop(101),troop(80,{mail:0}),troop(88,{guard:true}),troop(97,{lock:8}),
    troop(90,{hold:true}),troop(110),troop(112),troop(89,{team:1}),troop(96,{hp:0}),troop(95,{courier:true})]
  ok(select(group,{i:0,x:0},5,u=>u.guard,u=>!u.courier,u=>u.x,2).map(u=>u.x).join()==='101,110','eligible reinforcements')
}
checkRestoration(make,choose)
const gate={hp:0,max:44,ready:130,recallAt:112,timer:.001,blows:[89],alert:{angle:1},alarmUntil:93}
reopen(gate,90,1.85)
if(gate.hp!==11||gate.healAt!==100||gate.timer!==1.85||gate.ready!==130||gate.recallAt!==112||
   gate.quietSince!==90||gate.blows.length||gate.alert||gate.alarmUntil>=90)throw Error('reopened capital clocks')
console.log('Homecoming checks passed')
