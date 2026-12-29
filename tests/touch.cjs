const fs=require('fs'),{createCanvas,Image}=require('@napi-rs/canvas'),assert=require('node:assert/strict')
const html=fs.readFileSync('dist/Pinned-Mobile.html','utf8')
const mobile=''
let next
const noop=()=>{},els={},el=()=>({children:[],style:{setProperty:noop},classList:{toggle:noop},setAttribute:noop,append(...nodes){this.children.push(...nodes)},replaceChildren(...items){this.children=items},prepend(n){this.children.unshift(n)},insertAdjacentHTML:noop,insertBefore(n){if(n.id)els[n.id]=n},querySelector:()=>({}),click(){if(!this.disabled)this.onclick()},showModal(){if(this.open)throw Error('already open');this.open=true},close(){this.open=false}})
let canv=(w,h)=>Object.assign(createCanvas(w,h),{style:{},parentElement:{},setPointerCapture:noop,setAttribute:noop,getBoundingClientRect(){return {left:0,top:0,width:w,height:h}}})
global.document={body:{dataset:{}},querySelector:()=>Object.values(els).find(e=>e.open),getElementById:id=>els[id]??=el(),createElement:k=>k=='canvas'?canv(1,1):el()}
let listeners={}
global.Image=Image;global.window=global;global.requestAnimationFrame=f=>next=f;global.addEventListener=(e,f)=>listeners[e]=f
els.campaignMap=canv(590,164);els.campaignFace=canv(220,220);els.map=canv(1000,480);els.portrait=canv(400,400);els.mini=canv(400,192)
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
init();$('plot').checked=true;me=2;hud();assert(go.textContent.includes(en?'Appoint Claude':'拜 Claude 为相'));go.click()
assert($('speaker').textContent.includes(en?'Chancellor':'相国'));$('skip').click();assert(!story.open)
init();me=0;$('plot').checked=false;go.click();draw(35)
assert.equal(els.pan.textContent,en?'Select':'框选部队')
assert.equal(document.body.dataset.phase,'play')
assert.equal(map.width,w0);assert.equal(map.height,h0)
let U=mine(),toScreen=u=>[(u.x-cam.x)*cam.k,(u.y-cam.y)*cam.k]
let pos=toScreen(U[0]);let [x,y]=pos
$('pan').click()
down(x+6,y+6);move(x-6,y-6);draw(50);up(x-6,y-6)
assert(selected.includes(U[0]));assert(!pan);assert.equal(els.pan.textContent,(en?'Clear · ':'取消 · ')+selected.length)
let count=selected.length
down(140,150);move(100,100);up(100,100);assert.equal(selected.length,count)
let k=cam.k
down(120,130,1);down(220,130,2);move(265,130,2);up(265,130,2);up(120,130,1)
assert(cam.k>k);assert.equal(selected.length,count)
tap(225,130);assert(!selected.length);assert(Math.abs(U[0].tx-U[0].x)>3||Math.abs(U[0].y-U[0].ty)>3)
$('home').click();pos=toScreen(U[5]);down(...pos);await new Promise(resolve=>setTimeout(resolve,350));up(...pos);assert(selected.includes(U[5]))
$('pan').click();assert(!selected.length)
go.click();assert.equal(selected.length,20);$('half').click();let old=U.map(u=>u.tx);tap(23,123);assert.equal(U.filter((u,j)=>u.tx!==old[j]).length,10)
$('full').click();draw(70);assert(mini.hidden);assert(Math.abs(cam.k-w0/W)<.0001)
$('plus').click();assert(!mini.hidden)
w0=543;h0=262;listeners.resize();draw(90);assert.equal(map.width,543);assert.equal(map.height,262)
$('home').click();$('pan').click();let oldX=cam.x,s=cam.x>W/2?1:0
down(w0/2,h0/2);move(s?0:w0,h0/2);draw(150);assert(Math.abs(cam.x-oldX)>0);up(s?0:w0,h0/2)
$('help').click();assert(panel.open);panel.close()
go.click()
let before=[...selected];$('ferry').click();let landing=ferry.next()
assert.equal(selected.length,before.length);assert.deepEqual(selected,before)
let [px,py]=toScreen(landing);assert(px>0&&py>0&&px<w0&&py<h0)
for(const u of units)if(u.team!==me&&!u.post)u.x=100
time=landing.arrival+3
for(let u of mine().slice(0,3))Object.assign(u,{x:landing.x,y:landing.y})
ferry.update(3);draw(200);$('ferry').click();assert(panel.open)
$('detail').children.at(-1).click();assert(!panel.open);assert.equal(sights.filter(s=>s.r===180).length,3)
console.log('mobile controls and ferry interaction tested')
$('home').click();let cap=teams[me]
cap.alarmUntil=time+3;hud();assert(!$('muster').hidden)
let guard=mine()[0];hold(guard,true);$('muster').click()
assert(guard.hold&&!watch.sprint(guard));assert(mine().some(u=>watch.sprint(u)))
assert($('muster').disabled);draw(235)
$('pause').click();assert(panel.open)
let table=$('detail').children.at(-1)
table.children[1].click();assert(!panel.open)
const [cx,cy]=toScreen(mid)
assert(Math.abs(cx-w0/2)<1&&Math.abs(cy-h0/2)<1)
console.log('Mobile alarm and map navigation passed')
init();$('campaign').click();assert(campaign.isOpen())
$('campaignActions').children[0].click();draw(273)
assert.equal(mode,'play');assert.equal(campaign.stage(),0)
assert($('ferry').hidden&&!$('missionStack').hidden)
go.click();const groupSize=selected.length
$('mission').click();assert.equal(selected.length,groupSize)
w0=320;h0=222;listeners.resize();draw(283)
$('mission').click()
const [gx,gy]=toScreen(camps.filter(p=>p.kind==='granary').sort((a,b)=>dist(teams[me],b)-dist(teams[me],a))[0])
assert(gx>=0&&gx<=w0&&gy>=0&&gy<=h0)
time=126;campaign.step(.01);assert(campaign.isOpen())
$('campaignClose').click();assert.equal(mode,'pick');assert(!campaign.active())
$('campaign').click();$('campaignActions').children[0].click()
const homeGrain=camps.find(p=>p.kind==='granary')
units=mine();watch.claim(homeGrain,me)
for(let u of units.slice(0,4))Object.assign(u,{x:homeGrain.x,y:homeGrain.y})
campaign.step(12);$('campaignActions').children[0].click()
$('campaignActions').children[0].click();assert.equal(campaign.stage(),1)
go.click();$('half').click();$('escort').click()
assert.equal(mine().filter(u=>u.mail).length,12)
assert.equal(consumeSplit(),false)
assert.equal(selected.length,0)
console.log('Mobile campaign, mission camera and half-army escort passed')
}
eval(code.split('go.disabled=true;')[0]+mobile+'\npaint=()=>{};for(let t of teams)t.city=surface(40,40);('+tests+')().catch(e=>{console.error(e);process.exitCode=1})\n})()')
