'use strict'
// node tests/stage.cjs, or node stage.cjs hold-stage.js in the scratch folder.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const test=require('node:test'),assert=require('node:assert/strict')
const file=process.argv[2]||path.join(__dirname,'..','src','hold-stage.js')
const makePerformance=vm.runInNewContext(fs.readFileSync(file,'utf8')+'\nmakePerformance')
const initial={elapsed:0,act:0,progress:0,interruptions:0,outcome:'',blocked:false}
const close=(actual,expected)=>assert(Math.abs(actual-expected)<1e-8,actual+' != '+expected)
test('read and tick return independent copies, with cues only on tick',()=>{
  const a=makePerformance(),b=makePerformance()
  const given=a.read()
  assert.deepEqual({...given},initial)
  given.act=3;given.outcome='lose'
  assert.deepEqual({...a.read()},initial)
  const first=a.tick(4,0,0)
  assert.deepEqual({...first},{...initial,elapsed:4,progress:.4,finishedAct:false,interrupted:false})
  first.progress=1;first.blocked=true
  assert.deepEqual({...a.read()},{...initial,elapsed:4,progress:.4})
  assert.deepEqual({...b.read()},initial)
})
test('clean performance resets each new act and freezes the last full gauge',()=>{
  const p=makePerformance()
  for(let i=1;i<=3;i++){
    const half=p.tick(5,0,0)
    assert.equal(half.progress,.5);assert.equal(half.finishedAct,false)
    const end=p.tick(5,0,0)
    assert.equal(end.finishedAct,true);assert.equal(end.interrupted,false)
    assert.equal(end.act,i);assert.equal(end.progress,i===3?1:0)
    assert.equal(end.outcome,i===3?'secret':'')
  }
  const result=p.read()
  assert.equal(result.elapsed,30)
  assert.deepEqual({...p.tick(99,1,1)},{...result,finishedAct:false,interrupted:false})
  p.reset();assert.deepEqual({...p.read()},initial)
})
test('either side blocks, simultaneous entry and a handoff count only once',()=>{
  const p=makePerformance()
  p.tick(6,0,0)
  const first=p.tick(.2,1,1)
  assert(first.blocked&&first.interrupted)
  for(const occupants of [[0,1],[2,0],[3,3]]){
    const state=p.tick(.5,...occupants)
    assert(state.blocked&&!state.interrupted)
    assert.equal(state.interruptions,1);assert.equal(state.progress,.6)
  }
  const next=p.tick(4,0,0)
  assert(next.finishedAct&&!next.blocked);assert.equal(next.act,1)
  assert.equal(p.tick(50,0,0).outcome,'win')
  close(p.read().elapsed,31.7)
})
test('one continuous clear second re-arms the cue, short gaps still advance the act',()=>{
  const p=makePerformance()
  assert(p.tick(1,0,2).interrupted)
  for(const gap of [.7,.8,.999]){
    const clear=p.tick(gap,0,0)
    assert(!clear.blocked&&!clear.interrupted)
    assert(!p.tick(.2,3,0).interrupted)
  }
  close(p.read().progress,.2499)
  p.tick(.4,0,0);p.tick(.6,0,0)
  const second=p.tick(.1,1,0)
  assert(second.interrupted);assert.equal(second.interruptions,2)
  assert.equal(p.tick(.1,0,1).interrupted,false)
  p.reset();assert.equal(p.tick(.1,1,0).interrupted,true)
})
test('a finish exactly at 75 wins, an incomplete final act loses',()=>{
  for(const blockedFor of [45,45.001]){
    const p=makePerformance()
    p.tick(blockedFor,1,0)
    const final=p.tick(100,0,0)
    assert.equal(final.elapsed,75)
    assert.equal(final.outcome,blockedFor===45?'win':'lose')
    assert.equal(final.act,blockedFor===45?3:2)
    assert.equal(final.finishedAct,true)
    close(final.progress,blockedFor===45?1:.9999)
    assert.equal(p.tick(1,0,0).finishedAct,false)
  }
  const p=makePerformance(),loss=p.tick(100,0,1)
  assert.equal(loss.elapsed,75);assert.equal(loss.outcome,'lose')
  assert(loss.interrupted&&loss.blocked&&!loss.finishedAct)
  assert.deepEqual({...p.tick(1,0,0)},{...loss,interrupted:false})
})
test('large and fractional time steps stop at the first terminal instant',()=>{
  const p=makePerformance()
  for(const dt of [0,-1,NaN,Infinity])assert.deepEqual({...p.tick(dt,1,1)},
    {...initial,finishedAct:false,interrupted:false})
  const one=p.tick(100,0,0)
  assert.equal(one.outcome,'secret');assert.equal(one.elapsed,30);assert(one.finishedAct)
  p.reset()
  const cues=[]
  p.tick(45,0,1)
  for(let i=1;i<=1200;i++){
    const state=p.tick(.025,0,0)
    if(state.finishedAct)cues.push(i)
  }
  assert.deepEqual(cues,[400,800,1200])
  assert.equal(p.read().elapsed,75);assert.equal(p.read().outcome,'win')
})

// A single approach and a short direct order exercise the new usher rules.
const makeUshers=vm.runInNewContext(fs.readFileSync(file,'utf8')+'\n'+
  fs.readFileSync(path.join(path.dirname(file),'ushers.js'),'utf8')+'\nmakeUshers')
test('four starting routes, equal approach time, automatic escort and release',()=>{
  for(let i=0;i<4;i++){
    const u=makeUshers(i)
    u.tick(.01)
    close(u.pressure(i%3),5.39)
    assert(u.deploy(i%3))
    const {state}=u.tick(5.5)
    assert.equal(u.score(),1)
    assert.equal(state.interruptions,0)
    assert(!u.guards.some(g=>g.rest>0))
  }
})
test('direct drops in the ring pause the show and a gate order brings the pair back',()=>{
  const u=makeUshers(3)
  assert(u.pick(1))
  assert(u.deploy(-1,u.origin))
  const moment=u.tick(1)
  assert(moment.cues.some(c=>c.kind==='ours'))
  assert(moment.state.blocked)
  assert(u.deploy(1))
  const after=u.tick(1.4)
  assert(!after.state.blocked)
  assert.equal(after.state.interruptions,1)
})
test('a missed warning gives the right rival a line',()=>{
  const u=makeUshers(0)
  const {cues,state}=u.tick(5.8)
  assert(state.blocked)
  assert.equal(cues[0].kind,'heckler')
  assert.equal(cues[0].i,1)
  assert.equal(cues[0].line,0)
})
