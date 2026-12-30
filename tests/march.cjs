'use strict'
function checkRoute(source){
  const dist=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y)
  const clearLine=(a,b)=>a.bank===b.bank
  const {traceMarch,advanceTrail}=eval(source+'\n;({traceMarch,advanceTrail})')
  const nav={
    route:(a,b)=>b,clearLine:()=>true,blocked:()=>false,speed:()=>50,
    river:y=>100,bridges:[80],branch:1,creek:x=>40,fords:[20]
  }
  const ok=(flag,name)=>{if(!flag)throw Error(name)}
  const ship={x:20,y:10},f1={x:20,y:80},f2={x:100,y:80},f3={x:200,y:80}
  const run=traceMarch(ship,[f1,f2,f3],nav)
  ok(run.ok&&run.legs.length===3&&Math.abs(run.seconds-5)<1e-6,'one bearer along three segments')
  ok(run.marks.length===2&&run.marks[0].type==='ford'&&run.marks[1].type==='bridge','ford then bridge')
  ok(Math.abs(run.marks[1].seconds-3)<.01,'turn on bridge')
  const early=traceMarch(f1,[f2,f1],{...nav,passRadius:22})
  ok(early.ok&&early.distance<160&&!early.marks.length,'turn short of flag')
  const turn=traceMarch(f1,[f2,f1],nav)
  ok(turn.ok&&!turn.marks.length,'touching center and returning is not a crossing')
  ok(!traceMarch(f1,[f3],{...nav,route:a=>a}).ok,'detected stall')
  ok(!traceMarch(ship,[f1],{...nav,speed:()=>0}).ok,'stopped movement')
  const path=[{...f1,bank:1},{...f3,bank:1}]
  const unit={...f1,bank:-1,trail:path,waypoint:0}
  ok(advanceTrail(unit)===path[0]&&!unit.waypoint,'no skipping opposite bank')
  unit.bank=1;ok(advanceTrail(unit)===path[1]&&unit.waypoint===1,'first flag')
  Object.assign(unit,f3)
  ok(advanceTrail(unit)===null&&unit.trail===null&&path.length===2,'route complete without editing other orders')
}
checkRoute(require('node:fs').readFileSync('src/march-trace.js','utf8'))
console.log('Route geometry, crossing times, stops and obstructions passed')
