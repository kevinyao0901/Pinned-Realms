'use strict'
// Run with node tests/roads.cjs. No game, DOM or renderer is loaded.
const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const traceRoad=Function(fs.readFileSync(path.join(__dirname,'..','src','roads.js'),'utf8')+'\nreturn traceRoad')()
const point=(x,y)=>({x,y})
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)

// Synthetic 13-unit nav mesh, octile costs, no cutting diagonal corners.
function grid(obstacle,width=390,height=260){
  const cols=width/13+1,rows=height/13+1
  const counts={field:0,clear:0,blocked:0}
  function blocked(x,y){
    counts.blocked++
    return x<0||y<0||x>width||y>height||obstacle(x,y)
  }
  function clearLine(a,b,stride){
    assert.equal(stride,1)
    counts.clear++
    const n=Math.ceil(distance(a,b))
    for(let k=1;k<=n;k++)if(blocked(a.x+(b.x-a.x)*k/n,a.y+(b.y-a.y)*k/n))return false
    return true
  }
  const cells=Array.from({length:cols*rows},(_,i)=>{
    const x=i%cols*13,y=Math.floor(i/cols)*13
    return {i,x,y,wall:blocked(x,y),links:[]}
  })
  const land=cells.filter(c=>!c.wall)
  for(const c of land){
    for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
      const q=cells[c.i+i+j*cols]
      if(!q||q===c||q.wall||Math.abs(q.x-c.x)>13)continue
      if(i&&j&&(cells[c.i+i].wall||cells[c.i+j*cols].wall))continue
      c.links.push(q)
    }
    Object.freeze(c.links)
    Object.freeze(c)
  }
  function snap(p){
    return land.reduce((a,b)=>distance(p,a)<distance(p,b)?a:b)
  }
  const fields=new Map()
  function field(p){
    counts.field++
    if(fields.has(p))return fields.get(p)
    const f=new Uint16Array(cells.length).fill(65535)
    f[p.i]=0
    const queue=[p]
    for(const v of queue)for(const q of v.links){
      const n=f[v.i]+(q.x===v.x||q.y===v.y?10:14)
      if(n<f[q.i]){f[q.i]=n;queue.push(q)}
    }
    fields.set(p,f)
    return f
  }
  counts.blocked=0
  return {snap,field,blocked,clearLine,counts,fields}
}
function checked(nav,a,b){
  const before=nav.counts.field
  const points=traceRoad(Object.freeze(a),Object.freeze(b),nav)
  assert.equal(nav.counts.field-before,1,'one cached field per route')
  assert.deepEqual(points[0],point(a.x,a.y))
  assert.deepEqual(points.at(-1),point(b.x,b.y))
  for(let i=1;i<points.length;i++){
    const p=points[i-1],q=points[i]
    assert.deepEqual(Object.keys(q),['x','y'])
    assert.notDeepEqual(p,q)
    assert(nav.clearLine(p,q,1),'a road cut into terrain')
  }
  return points
}
function sample(road,fn){
  for(let i=1;i<road.length;i++){
    const a=road[i-1],b=road[i],n=Math.ceil(distance(a,b))
    for(let j=0;j<=n;j++)fn(a.x+(b.x-a.x)*j/n,a.y+(b.y-a.y)*j/n)
  }
}
test('open route has no grid kinks or copied unit data',()=>{
  const nav=grid(()=>false)
  const a={x:21.8,y:140.2,team:1},b={x:364.6,y:46,name:'gate'}
  const road=checked(nav,a,b)
  assert.equal(road.length,2)
  assert(nav.counts.clear<=4)
  assert.deepEqual(traceRoad(a,a,nav),[point(a.x,a.y)])
})
test('round lake has clearance at bends, few turns, and repeatable geometry',()=>{
  const nav=grid((x,y)=>Math.hypot(x-195,y-130)<61)
  const a=point(28,122),b=point(364,118)
  const route=checked(nav,a,b)
  assert(route.length>=3&&route.length<=7,JSON.stringify(route))
  sample(route,(x,y)=>assert(Math.hypot(x-195,y-130)>=66,'insufficient shoulder'))
  const before=[...nav.fields.values()][0].slice()
  assert.deepEqual(checked(nav,a,b),route)
  assert.deepEqual([...nav.fields.values()][0],before)
})
test('select the near bridge and follow a ford on the opposite bank',()=>{
  const nav=grid((x,y)=>Math.abs(x-130)<27&&Math.abs(y-70)>23&&Math.abs(y-213)>23||
    Math.abs(x-288)<18&&Math.abs(y-170)>21)
  const road=checked(nav,point(27,43),point(360,131))
  assert(road.length<=10,JSON.stringify(road))
  sample(road,(x,y)=>{
    if(Math.abs(x-130)<27)assert(Math.abs(y-70)<21)
    if(Math.abs(x-288)<18)assert(Math.abs(y-170)<19)
  })
})
test('one-cell passage still produces a straight centerline',()=>{
  const nav=grid((x,y)=>Math.abs(y-130)>4,2600,260)
  const route=checked(nav,point(26,130),point(2574,130))
  assert.equal(route.length,2)
  assert(nav.counts.blocked<20000,JSON.stringify(nav.counts))
})
test('two close points in a tight passage do not detour via the cell center',()=>{
  const nav=grid((x,y)=>Math.abs(y-130)>4)
  const route=checked(nav,point(27,133),point(30,133))
  assert.equal(route.length,2)
})
test('a road inside a tight passage does not shift onto the opposite bank',()=>{
  const nav=grid((x,y)=>y<126||y>139)
  const route=checked(nav,point(26,130),point(351,130))
  assert(route.length<=4,JSON.stringify(route))
  // Endpoints have only four units of clearance. Each bend can use six.
  for(const p of route.slice(1,-1))assert(p.y>=132&&p.y<=133)
})
test('a short blocked link not represented by cell walls uses an alternate route',()=>{
  const nav=grid((x,y)=>x>187&&x<191&&y>81&&y<176)
  const route=checked(nav,point(25,130),point(364,130))
  assert(route.length>=3&&route.length<=8,JSON.stringify(route))
})
test('unreachable, blocked and invalid endpoints do not invent a road',()=>{
  const wall=grid((x,y)=>Math.abs(x-195)<15)
  const a=point(24,55),b=point(314,27)
  assert.deepEqual(traceRoad(a,b,wall),[])
  assert.deepEqual(traceRoad(point(190,55),b,wall),[])
  assert.deepEqual(traceRoad(a,point(NaN,21),wall),[])
  const narrow=grid((x,y)=>x>187&&x<191)
  assert.deepEqual(traceRoad(a,b,narrow),[])
})
test('long obstacle route bounds sampling work',()=>{
  const nav=grid((x,y)=>Math.abs(x-1625)<31&&Math.abs(y-780)>25,3250,1560)
  const route=checked(nav,point(350,322),point(2906,423))
  assert(route.length<=6,JSON.stringify(route))
  assert(nav.counts.clear<430,JSON.stringify(nav.counts))
  assert(nav.counts.blocked<60000,JSON.stringify(nav.counts))
})
