// Exercise the assembled engine and its baked land canvas. Run after node build.mjs.
const fs=require('fs'),assert=require('node:assert/strict'),{createCanvas,Image,loadImage}=require('@napi-rs/canvas')
const en=process.argv.includes('en'),mobile=process.argv.includes('mobile')
const page=fs.readFileSync('dist/Pinned-'+(mobile?'Mobile':'Desktop')+'.html','utf8')
const code=require('./engine.cjs')(page,en).split('go.disabled=true;')[0]
const noop=()=>{},elements={},data=new Map(),localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}
const modelWars={hero:-1,rememberMap:noop,setRoute:noop,setRule:noop,language:en?'en':'zh'}
const props=()=>({style:{setProperty:noop},dataset:{},children:[],attrs:new Map(),classList:{toggle:noop,add:noop,remove:noop},focus:noop,
  setAttribute(k,v){this.attrs.set(k,String(v))},getAttribute(k){return this.attrs.get(k)??null},
  removeAttribute(k){this.attrs.delete(k)},toggleAttribute:noop,scrollIntoView:noop,
  append(...nodes){this.children.push(...nodes)},prepend(...nodes){this.children.unshift(...nodes)},
  before(...nodes){this.siblings=nodes},replaceChildren(...nodes){this.children=nodes},
  insertAdjacentHTML:noop,insertBefore:noop,querySelector(){return this.children[0]||{}},
  click(){if(!this.disabled)this.onclick?.()},showModal(){assert(!this.open);this.open=true},close(){this.open=false}})
function canvas(w,h){return Object.assign(createCanvas(w,h),props(),{parentElement:{},setPointerCapture:noop,getBoundingClientRect:()=>({left:0,top:0,width:w,height:h})})}
global.window=global;global.addEventListener=noop;global.requestAnimationFrame=noop;global.Image=Image
global.document={body:{dataset:{}},getElementById:k=>elements[k]??=props(),querySelector:()=>Object.values(elements).find(e=>e.open),
  createElement:tag=>tag==='canvas'?canvas(1,1):Object.assign(props(),{tag})}
for(const name of ['workArt0','workArt1','workArt2','lessonFace','medal','dailyPortrait','dailyPrint','atlasMap','atlasIcon','treatyArt','campaignMap','campaignFace','map','portrait','mini'])elements[name]=canvas(960,480)
for(const m of page.matchAll(/id="((?:asset|ending)\d)" src="([^"]+)"/g))elements[m[1]]={src:m[2]}

function testTerrain(){
  assert.deepEqual([W,H,sz,cells.length],[3250,1560,13,30000])
  const close=(a,b,msg)=>assert(Math.abs(a-b)<1e-8,msg+' ('+a+' vs '+b+')')
  const rates={grass:1,snow:.88,desert:1.08,grove:.9,marsh:.78}
  const point=({x,y})=>({x,y})
  const snapshot=()=>({
    seed:mapSeed,cities:teams.map(point),posts:camps.map(p=>[p.x,p.y,p.kind]),
    north:wilds.north.slice(),south:wilds.south.slice(),band:wilds.climateAt(mid.x,0),
    patches:wilds.patches.map(q=>({...q}))
  })
  let closest=Infinity,patchCount=0
  function layout(){
    assert.equal(camps.length,8)
    assert.equal(units.filter(u=>u.post).length,32)
    const reached=field(snap(mid))
    for(const p of [...teams,...camps,...wilds.patches]){
      const cell=cells[index(p.x,p.y)]
      assert(!blocked(p.x,p.y)&&!cell.wall&&reached[cell.i]<65535,'inaccessible site on '+mapSeed)
    }
    for(const [i,t] of teams.entries())for(const u of teams.slice(i+1)){
      closest=Math.min(closest,dist(t,u))
      assert(dist(t,u)>=1200,'rush distance on '+mapSeed)
    }
    for(const west of [true,false]){
      const bank=sites=>sites.filter(p=>(p.x<mid.x)===west).sort((a,b)=>a.y-b.y)
      const cities=bank(teams),posts=bank(camps),bins=posts.filter(p=>p.kind==='granary')
      assert.equal(cities.length,2)
      assert.deepEqual(posts.map(p=>p.kind).sort(),['beacon','forge','granary','granary'])
      for(const [i,t] of cities.entries()){
        const d=dist(t,bins[i])
        assert(d>=325&&d<=460,'granary too far or too close on '+mapSeed)
      }
      for(const k of ['grove','marsh'])assert(bank(wilds.patches).some(q=>q.kind===k),'missing '+k+' on '+mapSeed)
    }
    for(const q of wilds.patches){
      assert.equal(wilds.kind(q),q.kind)
      assert.equal(wilds.climateAt(q.x,q.y),'grass')
      assert.equal(wilds.kind({x:q.x+q.rx*.99,y:q.y}),q.kind)
      assert.notEqual(wilds.kind({x:q.x+q.rx+1,y:q.y}),q.kind)
    }
    patchCount+=wilds.patches.length
  }

  // Exercise regeneration, not only the immediate replay shortcut. Rendering
  // one full map is enough; the other samples only need the navigation mesh.
  const bake=paint
  paint=noop
  for(const t of teams)t.city=surface(40,40)
  const seeds=[1,60,208,7703,44205,95143,20261230,2147483644]
  let original
  for(const n of seeds){
    init(n);layout()
    if(!original)original=snapshot()
    else{
      assert.notDeepEqual(wilds.north,original.north)
      assert.notDeepEqual(wilds.patches,original.patches)
    }
  }
  paint=bake
  init(original.seed)
  assert.deepEqual(snapshot(),original)
  assert.equal(land.width,Math.ceil(W*1.25));assert.equal(land.height,Math.ceil(H*1.25))
  const miniMap=surface(125,60),brush=miniMap.getContext('2d')
  brush.drawImage(land,0,0,125,60)
  const pixels=brush.getImageData(0,0,125,60).data
  for(let i=3;i<pixels.length;i+=4)assert(pixels[i]>200,'blank map tile')
  assert(causeways.lanes.length>=teams.length+camps.length,'missing road network')

  // Find actual map cells, including a road through forest and both climates.
  const samples={}
  for(const p of cells){
    if(p.wall||dist(p,teams[1])<100)continue
    const key=(causeways.on(p)?'road-':'')+wilds.kind(p)
    if(!samples[key]&&clearLine({x:p.x-9,y:p.y},{x:p.x+9,y:p.y},1))samples[key]=point(p)
  }
  for(const k of [...Object.keys(rates),'road-grove','road-snow','road-desert']){
    const p=samples[k]
    assert(p,'missing test cell for '+k+' on '+mapSeed)
    const road=k.startsWith('road-'),speed=road?78.2:68*rates[k]
    const sight=k==='snow'?1.15:k==='desert'?.85:1
    const u={...p,team:1,hp:3}
    assert.equal(wilds.details(u).k,road?'road':k)
    close(causeways.marchSpeed(u),speed,k+' pace')
    close(causeways.marchSpeed(u,.72),Math.max(68,speed)*.72,k+' palisade')
    close(causeways.marchSpeed({...u,post:camps[0]}),43,k+' neutral guard')
    close(causeways.marchSpeed({...u,rushUntil:time+8}),102,k+' recall')
    units=[u]
    const source=ownEyes(1).find(v=>v.x===u.x&&v.y===u.y)
    close(source.r,decrees.range(1)*sky().sight*sight,k+' sight')
    assert.equal(wilds.cover(u),k==='grove')
  }
  function damage(p,dig=0,pincer=false,post=false){
    const target={...p,team:post?4:1,hp:4,post,hold:dig>0,dig}
    const attacker={x:p.x-8,y:p.y,team:2,hp:3},wing={...attacker,x:p.x+8}
    strike(attacker,target,pincer?[attacker,wing]:[attacker])
    return 4-target.hp
  }
  close(damage(samples.grass),1,'open ground')
  close(damage(samples.grove),.8,'forest cover')
  close(damage(samples.grove,1),.8,'digging')
  close(damage(samples.grove,2),2/3,'no double defense')
  close(damage(samples.grove,2,true),1.5,'pincer bypasses defenses')
  close(damage(samples.grove,0,false,true),1,'guard has no cover')
  close(damage(samples['road-grove']),1,'road removes cover')
  console.log('Terrain passed',mobile?'mobile':'desktop',en?'EN':'ZH',{maps:seeds.length,patchCount,closest,rendered:mapSeed})
}
assert(code.includes('paintGroundPatches('),'Run node build.mjs before the terrain tests')
loadImage(Buffer.from(elements.asset2.src.split(',')[1],'base64')).then(image=>{
  eval(code+'\nground=image;('+testTerrain+')()\n})()')
}).catch(error=>{console.error(error);process.exitCode=1})
