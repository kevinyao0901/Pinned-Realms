const fs=require('node:fs'),assert=require('node:assert/strict'),{createCanvas}=require('@napi-rs/canvas')
const {bridgeWatch,artViewer,artBounds,artPortrait}=Function(['bridge-watch','art-viewer'].map(n=>fs.readFileSync(__dirname+'/../src/'+n+'.js','utf8')).join('\n')+'\nreturn {bridgeWatch,artViewer,artBounds,artPortrait}')()
const watch=bridgeWatch()
const colors=['#ff8800','#e4ffff','#ffe086','#024ac6'].map(light=>({light}))
const vision=(team,weather=1)=>{const sources=[];watch.vision(team,sources,weather);return sources}
const g=createCanvas(540,390).getContext('2d')
function paint(visible){
  const state=g.getTransform()
  g.clearRect(0,0,540,390)
  watch.draw(g,0,()=>visible,colors,1,1,null)
  watch.radar(g,0,()=>visible,colors)
  watch.badges(g,0,1,null)
  assert.deepEqual(state,g.getTransform())
  return g.canvas.toBuffer('image/png')
}
for(const width of [23,31,41]){
  watch.open([90,180,290,140,250],()=>245,()=>width)
  const points=watch.positions()
  assert.equal(points.length,4)
  const [left,right]=points
  const unit=(point,team=0)=>({...point,hp:4,team,hold:true,dig:2})
  const a=unit(left),b=unit(left),army=[a,b]
  b.dig=1.999;assert(!watch.scan(army,1,0))
  b.dig=2;assert(watch.scan(army,2,0));assert.equal(watch.count(),1)
  assert(!watch.scan(army,3,0));paint(true)
  assert.equal(vision(0)[0].x,343)
  assert.equal(vision(0,.5)[0].r,61)
  assert.equal(vision(1).length,0)
  for(const bad of [{hp:0},{hold:false},{lock:10},{post:true},{team:4},{team:2},{x:246},{x:left.x-69}]){
    watch.scan([a,{...b,...bad}],4,0)
    assert.equal(vision(0).length,0)
  }
  watch.scan([a,b,unit(right),unit(right)],5,0)
  assert.equal(watch.count(),2)
  assert.equal(vision(0).length,2)
  watch.scan([],6,0)
  const fog=paint(false)
  watch.scan([unit(left,2),unit(left,2)],7,0)
  assert.equal(vision(2).length,1)
  assert.deepEqual(paint(false),fog,'unseen enemy garrisons cannot alter battlefield or radar pixels')
  assert.notDeepEqual(paint(true),fog)
  watch.clear();assert.equal(watch.positions().length,0);assert.equal(vision(2).length,0)
}
global.window={addEventListener(){},removeEventListener(){}}
for(const [w,h] of [[320,720],[390,844],[844,390],[1920,1080]]){
  for(const [i,cx] of [65,75,74,69,49,55,54,44,50,50,54,74,52,73,48,44,74,74,80,76].entries()){
    const {x,y,k}=artPortrait(i,w,h,16/9)
    const screenX=w/2+x+(cx/100-.5)*k*Math.min(w,h*16/9)
    assert(k>1&&screenX>w*.25&&screenX<w*.75&&Number.isFinite(y),'subject stays centered, image '+i)
  }
  const room={clientWidth:w,clientHeight:h},img={style:{},setPointerCapture(){}},btn={setAttribute(){}}
  let step=0
  const close=artViewer(room,img,btn,{zoom:'zoom',fit:'fit'},n=>step+=n)
  assert.equal(btn.textContent,'zoom')
  const point=(i,x,y)=>({button:0,pointerId:i,clientX:x,clientY:y})
  img.onpointerdown(point(1,180,130));img.onpointerup(point(1,60,130))
  assert.equal(step,1)
  img.onpointerdown(point(1,100,150));img.onpointerdown(point(2,160,150))
  img.onpointermove(point(2,230,150));img.onpointerup(point(2,230,150));img.onpointerup(point(1,100,150))
  assert.equal(step,1);assert.equal(btn.textContent,'fit')
  btn.onclick();assert.equal(btn.textContent,'zoom')
  const {x,y}=artBounds(w,h,16/9,1,999,-500)
  assert(Math.abs(x)<1e-6&&Math.abs(y)<1e-6)
  close()
  assert.equal(img.onpointerdown,null);assert.equal(room.onkeydown,null)
}
console.log('Bridge lookouts, scouting, fog masking, reset and artwork gestures passed')
