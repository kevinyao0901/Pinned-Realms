'use strict'
// node tests/patrol.cjs, or node patrol.cjs search.js while testing separately.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const assert=require('node:assert/strict'),test=require('node:test')
const file=process.argv[2]||path.join(__dirname,'..','src','search.js')
const math=Object.create(Math)
math.random=()=>{throw Error('search must not draw random numbers')}
const makePatrol=vm.runInNewContext(fs.readFileSync(file,'utf8')+'\nmakePatrol',{Math:math})
const W=3250,H=1560,pt=(x,y)=>({x,y}),identity=p=>p
const sq=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2
function circuit(patrol){
  const seen=new Set(),points=[]
  for(let i=0;i<1500;i++){
    const p=patrol.next()
    if(seen.has(p))return points
    seen.add(p);points.push(p)
    assert.equal(patrol.order([p],i),patrol.next())
  }
  assert.fail('unbounded patrol loop')
}
function covered(points,samples,radius){
  for(const p of samples)assert(points.some(q=>sq(p,q)<=radius*radius),
    'patrol left a gap near '+JSON.stringify(p))
}
test('next is a stable coordinate snapshot, even with private landmark and mesh fields',()=>{
  let calls=0
  const forbidden=()=>{throw Error('read an unrelated field')}
  const site={x:442,y:420,get hp(){return forbidden()},get owner(){return forbidden()}}
  const patrol=makePatrol(W,H,0,p=>{
    calls++
    assert.deepEqual(Object.keys(p).sort(),['x','y'])
    return {...p,get team(){return forbidden()}}
  },[site])
  const first=patrol.next(),n=calls
  site.x=45;site.y=670
  for(let i=0;i<10;i++)assert.equal(patrol.next(),first)
  assert.equal(patrol.order([],150),first)
  assert.equal(calls,n)
  assert.deepEqual(Object.keys(first).sort(),['x','y'])
  const route=circuit(patrol)
  assert(route.some(q=>q.x===442&&q.y===420))
  patrol.reset()
  assert.equal(patrol.next(),first)
})
test('a closer approach renews the 22 second clock, retreat and jitter do not',()=>{
  const patrol=makePatrol(W,H,0,identity,[])
  const p=patrol.next(),group=d=>[pt(p.x+d,p.y)]
  assert.equal(patrol.order(group(525),500),p)
  assert.equal(patrol.order(group(380),521),p)
  assert.equal(patrol.order(group(315),542),p)
  assert.equal(patrol.order(group(445),560),p)
  assert.equal(patrol.order(group(320),563.999),p)
  const q=patrol.order(group(320),564)
  assert.notEqual(q,p)
  assert.equal(patrol.order(group(320),585),q)
  patrol.reset()
  assert.equal(patrol.order(group(325),0),p)
  assert.equal(patrol.order(group(275),22),p)
})
test('any member at the 64 boundary can finish the current leg',()=>{
  const patrol=makePatrol(W,H,3,identity,[])
  const q=patrol.next()
  const far=Object.freeze(pt(W/2,H/2))
  const unit=d=>Object.freeze({x:q.x-d,y:q.y,get team(){throw Error('not needed')}})
  assert.equal(patrol.order([far,unit(64.001)],0),q)
  assert.notEqual(patrol.order([far,unit(64)],.1),q)
  patrol.reset()
  assert.equal(patrol.next(),q)
})
test('eight staggered starts sweep all edges and the entire open map, in both directions',()=>{
  const routes=Array.from({length:8},(_,i)=>circuit(makePatrol(W,H,i,identity,[])))
  const starts=routes.map(route=>route[0].x+','+route[0].y)
  assert.equal(new Set(starts).size,8)
  const corners=[pt(0,0),pt(W,0),pt(W,H),pt(0,H)]
  const cols=Math.ceil((W-36)/176),rows=Math.ceil((H-36)/176)
  for(const route of routes){
    covered(route.slice(0,2*(cols+rows)),corners,32)
    assert.equal(route.length,routes[0].length)
    assert(route.every(p=>p.x>=0&&p.x<=W&&p.y>=0&&p.y<=H))
  }
  const turn=([p,q])=>Math.sign((p.x-W/2)*(q.y-p.y)-(p.y-H/2)*(q.x-p.x))
  for(let i=0;i<4;i++)assert.equal(turn(routes[i]),-turn(routes[i+4]))
  const samples=[]
  for(let x=0;x<=W;x+=13)for(let y=0;y<=H;y+=13)samples.push(pt(x,y))
  covered(routes[0].slice(0,(cols+1)*(rows+1)),samples,142)
  covered(routes[0],samples,142-64)
  assert.deepEqual(circuit(makePatrol(W,H,0,identity,[])),routes[0])
})
test('snapped coast and lake route keeps every surveyed land cell within sight',()=>{
  const dry=[]
  for(let x=19.5;x<W-13;x+=13)for(let y=19.5;y<H-13;y+=13){
    if(x<110&&y<715)continue
    if(((x-740)/190)**2+((y-900)/103)**2<1)continue
    if(Math.abs(x-W/2)<48&&Math.abs(y-H/2)>25)continue
    dry.push(pt(x,y))
  }
  function snap(p){
    let best=Infinity,cell
    for(const q of dry){const d=sq(q,p);if(d<best){best=d;cell=q}}
    return cell
  }
  const route=circuit(makePatrol(W,H,6,snap,[pt(1200,170),pt(W/2,H/2)]))
  const valid=new Set(dry.map(p=>p.x+','+p.y))
  assert(route.every(p=>valid.has(p.x+','+p.y)))
  covered(route,dry,142)
})
test('a single projected location, duplicate landmarks and empty groups cannot spin',()=>{
  const only=pt(22,17)
  const patrol=makePatrol(70,50,6,()=>only,[only,only])
  assert.deepEqual({...patrol.next()},only)
  assert.deepEqual({...patrol.order([only],3)},only)
  assert.deepEqual({...patrol.order([],36)},only)
  assert.deepEqual({...patrol.order([pt(150,150)],80)},only)
  assert.deepEqual({...patrol.order([pt(150,150)],102)},only)
})
