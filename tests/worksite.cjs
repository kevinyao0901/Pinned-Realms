'use strict'
// node tests/worksite.cjs (or supply the standalone site.js as argv[2])
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const test=require('node:test'),assert=require('node:assert/strict')
const file=process.argv[2]||path.join(__dirname,'..','src','site.js')
const math=Object.create(Math)
math.random=()=>{throw Error('site selection must not consume any random stream')}
const choose=vm.runInNewContext(fs.readFileSync(file,'utf8')+'\nchooseWorkSite',{Math:math})
const at=(x,y)=>({x,y}),post=Object.freeze(at(456,358))
const land=()=>({W:1000,H:800,blocked:()=>false,roads:[],posts:[post],cities:[],bridgePoints:[]})
function valid(p,terrain,q=choose(p,terrain)){
  assert(q,'missing work site')
  assert.deepEqual(Object.keys(q).sort(),['x','y'])
  assert(Number.isInteger(q.x)&&Number.isInteger(q.y))
  const distance=Math.hypot(q.x-p.x,q.y-p.y)
  assert(distance>=85&&distance<=113)
  assert(q.x>=37&&q.x+37<=terrain.W&&q.y>=60&&q.y+20<=terrain.H)
  for(let j=-14;j<=14;j++)for(let i=-30;i<=30;i++){
    assert(!terrain.blocked(q.x+i,q.y+j),'part of the foundation is blocked')
  }
  function separate(point,w,above,below){
    assert(Math.abs(q.x-point.x)>37+w||q.y+20<point.y-above||q.y-60>point.y+below,
      'the projected building covers a landmark')
  }
  separate(p,38,61,22)
  for(const other of terrain.posts)separate(other,38,61,22)
  for(const city of terrain.cities)separate(city,80,117,53)
  for(const bridge of terrain.bridgePoints)separate(bridge,79,54,47)
  for(const road of terrain.roads)for(let j=0;j<road.length;j++){
    const a=road[Math.max(j-1,0)],b=road[j],n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)))
    for(let i=0;i<=n;i++){
      const x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n
      assert(Math.abs(q.x-x)>=45||Math.abs(q.y-y)>=29,'road crosses the foundation')
    }
  }
  return q
}
test('open ground favors a lateral or upper site, independent of identity and RNG',()=>{
  let calls=0
  const terrain=Object.freeze({...land(),posts:Object.freeze([post]),blocked(){calls++;return false}})
  const q=choose(post,terrain)
  assert(calls<2300,'an open site should only need one complete foundation check')
  valid(post,terrain,q)
  assert(Math.abs(q.x-post.x)>80&&q.y<=post.y)
  assert.deepEqual(choose({...post},{...terrain,posts:[]}),q)
  assert.deepEqual(choose(post,terrain),q)
})
test('long and degenerate road segments are tested even when their vertices are distant',()=>{
  const q=choose(post,land())
  const a=at(5,q.y-130),b=at(995,q.y+130)
  const bend=[a,at(5,q.y),at(995,q.y),b]
  for(const road of [bend,[at(q.x-400,q.y-180),at(q.x+400,q.y+180)],[q,q],[q]]){
    const terrain={...land(),roads:[[],Object.freeze(road)]}
    const site=valid(post,terrain)
    assert.notDeepEqual(site,q)
    assert.deepEqual(choose(post,{...terrain,roads:[[...road].reverse()]}),site)
  }
})
test('buildings, bridge decks, parent sprites and map edges keep their space',()=>{
  const q=choose(post,land())
  for(const obstacle of ['cities','posts','bridgePoints']){
    const terrain={...land(),[obstacle]:[q]}
    assert.notDeepEqual(valid(post,terrain),q)
  }
  for(const p of [at(45,69),at(947,765),at(43,765),at(946,69)]){
    valid(p,{...land(),posts:[p],blocked:(x,y)=>x<13||x>987||y<13||y>787})
  }
})
test('full footing sweep catches an interior pinhole that all corners miss',()=>{
  const q=choose(post,land())
  const terrain={...land(),blocked:(x,y)=>x===q.x+7&&y===q.y+3}
  assert.notDeepEqual(valid(post,terrain),q)
})
test('prefer a connected bank, then find the only off-grid legal foundation',()=>{
  const initial=choose(post,land()),bank=(post.x+initial.x)/2
  const sameSide=valid(post,{...land(),blocked:(x,y)=>Math.abs(x-bank)<6})
  assert((sameSide.x-bank)*(post.x-bank)>0)
  const one=at(post.x+97,post.y-19)
  const terrain={...land(),blocked:(x,y)=>Math.hypot(x-post.x,y-post.y)>12&&
    (Math.abs(x-one.x)>30||Math.abs(y-one.y)>14)}
  assert.deepEqual({...valid(post,terrain)},one)
})
test('independent placements for eight neighboring posts do not cover one another',()=>{
  const posts=[at(300,285),at(532,515),at(410,920),at(2260,210),at(2025,445),at(2220,895),at(612,1380),at(2910,1370)]
  const terrain={...land(),W:3250,H:1560,posts,blocked:(x,y)=>Math.abs(x-1625)<40||
    ((x-312)/95)**2+((y-772)/61)**2<1,
    roads:[[posts[0],at(830,295)],[posts[5],at(2080,716)]]}
  const others=[...posts].reverse()
  const sites=posts.map(p=>valid(p,terrain))
  for(let i=0;i<sites.length;i++){
    const q=sites[i]
    assert.deepEqual(choose(posts[i],{...terrain,posts:others}),q)
    for(const r of sites.slice(0,i))assert(Math.abs(q.x-r.x)>74||Math.abs(q.y-r.y)>80)
  }
})
test('no site on flooded ground, a narrow strip or a map too small for the model',()=>{
  assert.equal(choose(post,{...land(),blocked:()=>true}),null)
  assert.equal(choose(post,{...land(),blocked:(x,y)=>Math.abs(y-post.y)>=14}),null)
  assert.equal(choose(at(30,38),{...land(),W:60,H:76}),null)
})
