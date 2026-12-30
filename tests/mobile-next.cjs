const fs=require('fs'),{createCanvas,Image}=require('@napi-rs/canvas'),assert=require('node:assert/strict')
const html=fs.readFileSync('dist/Pinned-Mobile.html','utf8')
let next
const noop=()=>{},els={},el=()=>({children:[],style:{setProperty:noop},classList:{toggle:noop},setAttribute:noop,append(...nodes){this.children.push(...nodes)},replaceChildren(...items){this.children=items},prepend(n){this.children.unshift(n)},insertAdjacentHTML:noop,insertBefore(n){if(n.id)els[n.id]=n},querySelector:()=>({}),click(){if(!this.disabled)this.onclick()},showModal(){if(this.open)throw Error('already open');this.open=true},close(){this.open=false}})
let canv=(w,h)=>Object.assign(createCanvas(w,h),{style:{},parentElement:{},setPointerCapture:noop,setAttribute:noop,getBoundingClientRect(){return {left:0,top:0,width:w,height:h}}})
global.document={body:{dataset:{}},querySelector:()=>Object.values(els).find(e=>e.open),getElementById:id=>els[id]??=el(),createElement:k=>k=='canvas'?canv(1,1):el()}
let listeners={}
global.Image=Image;global.window=global;global.requestAnimationFrame=f=>next=f;global.addEventListener=(e,f)=>listeners[e]=f
for(let i=0;i<3;i++)els['workArt'+i]=canv(272,196)
els.lessonFace=canv(160,160);els.medal=canv(320,320);els.dailyPortrait=canv(184,184);els.dailyPrint=canv(1120,290);els.atlasMap=canv(1120,396);els.atlasIcon=canv(88,88);els.treatyArt=canv(1120,252);els.campaignMap=canv(590,164);els.campaignFace=canv(220,220);els.map=canv(1000,480);els.portrait=canv(400,400);els.mini=canv(400,192)
let w0=362,h0=402
els.map.getBoundingClientRect=()=>({width:w0,height:h0,left:8,top:40})
for(let m of html.matchAll(/id="((?:asset|ending)\d)" src="([^"]+)"/g))els[m[1]]={src:m[2]}
const en=process.argv[2]==='en'
const code=require('./engine.cjs')(html,en)
let tests=async()=>{
const down=(x,y,i=5)=>map.onpointerdown({pointerId:i,pointerType:'touch',button:0,clientX:x+8,clientY:y+40,preventDefault:noop})
const move=(x,y,i=5)=>map.onpointermove({pointerId:i,pointerType:'touch',button:0,clientX:x+8,clientY:y+40})
const up=(x,y,i=5)=>map.onpointerup({pointerId:i,pointerType:'touch',button:0,clientX:x+8,clientY:y+40})
const tap=(x,y)=>{down(x,y);up(x,y)}
const wait=()=>new Promise(resolve=>setTimeout(resolve,345))
function start(){
  init(147);me=0;$('plot').checked=false;go.click();draw(35)
  assert($('reserve').hidden)
  return mine()
}
const orders=group=>group.map(u=>[u.tx,u.ty,u.hold])
const expectRest=n=>{
  assert.equal($('reserve').hidden,false)
  assert.equal($('reserve').textContent,(en?'Rest ':'余部 ')+n)
  assert(!selected.length)
}
{
  const army=start(),front=army.slice(0,10),back=army.slice(10),old=orders(back)
  $('half').click();tap(158,165);expectRest(10)
  const marching=orders(front)
  assert.deepEqual(orders(back),old)
  down(125,134);$('reserve').click();$('pan').click();$('half').click()
  move(78,99);up(78,99)
  assert(!pan&&!marchSplit());expectRest(10)
  $('reserve').click();assert.deepEqual(selected,back);assert($('reserve').hidden)
  tap(220,192)
  assert.deepEqual(orders(front),marching)
  assert.notDeepEqual(orders(back),old)
  assert.equal(selected.length,0)
}
{
  const army=start()
  army[0].hold=true
  $('half').click();assert.equal($('msg').textContent,en?'Send 10 · Keep 9':'派出 10 人 · 留下 9 人')
  tap(158,165);expectRest(9)
  army[12].hp=0;units=units.filter(u=>u!==army[13]);spawn(teams[me]);hud()
  expectRest(7)
  $('reserve').click()
  assert.deepEqual(selected,[army[11],...army.slice(14)])
  $('half').click();tap(195,172);expectRest(3)
  $('reserve').click();assert.deepEqual(selected,army.slice(17))
  $('hold').click()
  assert(army.slice(17).every(u=>u.hold))
  assert(army[0].hold);assert(!army[16].hold)
  selected=[army[1]];hud();$('half').click();tap(160,155)
  assert($('reserve').hidden)
}
{
  const army=start()
  $('full').click()
  const place=(u,x,y)=>Object.assign(u,{x:cam.x+x/cam.k,y:cam.y+y/cam.k})
  army.forEach(u=>place(u,44,195))
  place(army[0],165,195);place(army[1],192,195)
  // Miss the unit by 11 CSS pixels. An intentional point selection catches
  // the nearest troop, while a dragged box at the same spot stays empty.
  $('pan').click();tap(176,195);assert.deepEqual(selected,[army[0]])
  $('pan').click();$('pan').click();down(176,195);move(176,215);up(176,215)
  assert(!selected.length)
  $('pan').click();tap(240,195);assert(!selected.length)
}
{
  const army=start()
  selected=army.slice(3,10);hud()
  $('half').click();tap(170,164);expectRest(3)
  down(150,180,1);await wait();assert.equal(document.body.dataset.box,'on')
  down(230,180,2);assert.equal(document.body.dataset.box,'off')
  up(230,180,2);up(150,180,1);expectRest(3)
  $('reserve').click();assert.deepEqual(selected,army.slice(7,10))
  const old=orders(army)
  $('half').click();down(150,170);up(208,150)
  assert(marchSplit());assert.deepEqual(orders(army),old);assert.equal(selected.length,3)
  down(145,175);map.onpointercancel({pointerId:99});assert(touchInUse())
  map.onpointercancel({pointerId:5});await wait();assert(!touchInUse());assert.equal(document.body.dataset.box,'off')
  down(150,190);await wait();map.onlostpointercapture({pointerId:5})
  assert.equal(document.body.dataset.box,'off');assert.deepEqual(selected,army.slice(7,10))
  tap(180,149);expectRest(1)
  go.click();assert($('reserve').hidden);assert.equal(selected.length,20)
  $('half').click();tap(166,162);expectRest(10)
  $('pause').click();$('reset').click();assert($('reserve').hidden)
}
console.log('Mobile split recall, guard, casualties, swipe, pinch and canceled long presses passed · '+(en?'en':'zh'))
}
eval(code.split('go.disabled=true;')[0]+'\npaint=()=>{};for(let t of teams)t.city=surface(40,40);('+tests+')().catch(e=>{console.error(e);process.exitCode=1})\n})()')
