const fs=require('fs'),{createCanvas,Image}=require('@napi-rs/canvas'),assert=require('node:assert/strict')
const file='Pinned-Desktop'
const html=fs.readFileSync('dist/'+file+'.html','utf8')
// Load a 1.0.0 gallery before any new games can populate it.
const saved=new Map([
 ['FourRealms.Pinned.endings.v1','[0,4,1,8]'],
 ['FourRealms.Pinned.variants.v2','["0:friend","0:love","4:friend","1:love","8:secret"]']
])
const localStorage={getItem:key=>saved.get(key)??null,setItem:(key,value)=>saved.set(key,String(value))}
let next
const noop=()=>{},els={},el=()=>({
 children:[],classList:{toggle:noop},style:{setProperty:noop},
 attributes:new Map(),
 setAttribute(name,value){this.attributes.set(name,String(value))},
 getAttribute(name){return this.attributes.get(name)??null},
 removeAttribute(name){this.attributes.delete(name)},
 set innerHTML(html){this.markup=String(html);this.children=[]},
 get innerHTML(){return this.markup??''},
 append(...nodes){this.children.push(...nodes)},
 replaceChildren(...items){this.children=items},
 prepend(n){this.children.unshift(n)},
 insertAdjacentHTML:noop,insertBefore:noop,querySelector:()=>({}),
 click(){if(!this.disabled)this.onclick()},
 showModal(){if(this.open)throw Error('already open');this.open=true},
 close(){this.open=false}
})
let canv=(w,h)=>Object.assign(createCanvas(w,h),{style:{},setPointerCapture:noop,setAttribute:noop,getBoundingClientRect(){return {left:0,top:0,width:w,height:h}}})
global.document={getElementById:id=>els[id]??=el(),createElement:k=>k=='canvas'?canv(1,1):el()}
global.Image=Image;global.window=global;global.requestAnimationFrame=f=>next=f
for(let i=0;i<3;i++)els['workArt'+i]=canv(272,196)
els.lessonFace=canv(160,160);els.medal=canv(320,320);els.dailyPortrait=canv(184,184);els.dailyPrint=canv(1120,290);els.atlasMap=canv(1120,396);els.atlasIcon=canv(88,88);els.treatyArt=canv(1120,252);els.campaignMap=canv(590,164);els.campaignFace=canv(220,220);els.map=canv(1000,480);els.portrait=canv(400,400);els.mini=canv(400,192)
for(let m of html.matchAll(/id="((?:asset|ending)\d)" src="([^"]+)"/g))els[m[1]]={src:m[2]}
assert.equal(Object.keys(els).filter(k=>/^(asset|ending)/.test(k)).length,13)
const en=process.argv[2]==='en'
const code=require('./engine.cjs')(html,en)

const checks=()=>{
let sr=71; Math.random=()=>((sr=sr*16807%2147483647)/2147483647)
const press=i=>$('options').children[i].click()
function checkAlbum(id,kinds){
 const tile=$('tiles').children.find(b=>b.children[0].src===art(id))
 assert(tile&&!tile.disabled);tile.click()
 assert(viewer.open);assert.equal($('largeArt').src,art(id))
 const toggle=$('changeLine'),original=$('largeCaption').textContent
 assert.equal(toggle.hidden,kinds.length===1)
 if(kinds.length===1)assert.equal(original,versionLine(id,kinds[0]))
 else{
  toggle.click()
  const alternate=$('largeCaption').textContent
  assert.notEqual(original,alternate)
  assert.deepEqual([original,alternate].sort(),kinds.map(k=>versionLine(id,k)).sort())
  toggle.click();assert.equal($('largeCaption').textContent,original)
 }
 $('closeView').click()
}
$('album').click()
assert.equal(unlocked.size,4)
checkAlbum(0,['friend','love']);checkAlbum(4,['friend']);checkAlbum(1,['love']);checkAlbum(8,['secret'])
$('closeAlbum').click()
for(let i=0;i<4;i++)for(let mask=0;mask<8;mask++){
 init();me=i;$('plot').checked=true;go.click()
 assert.equal($('speaker').textContent,teams[i].name+(en?' · Chancellor':' · 相国'))
 assert($('setting').textContent.includes(en?'You rule '+names[i]:names[i]+'的君主'))
 assert.equal(affinity[i],24);press(mask&1);time=26;step(.01)
 assert.equal(chapter,2);assert.equal($('options').children.length,3);press(mask%3)
 const before=[...affinity]
 assert($('speaker').textContent.endsWith(en?' Envoy':'使臣'))
 assert.notEqual(guest,i);press((mask>>1)&1);assert.equal(agreed,!(mask&2))
 if(agreed){
  assert(affinity[guest]>before[guest])
  assert(affinity[i]>=before[i],'Accepting another city’s support must not penalize your teammate')
 }else assert(affinity[i]>before[i])
 time=53;step(.01);assert.equal(chapter,3);press(mask>>2);press(0);assert(!story.open)
 let lead=rankings()[0],w=mask<4
 mode='end';endStory(w,'test');if(story.open)press(0)
 assert.equal($('still').src,art(lead+(w?0:4)))
 assert.equal(me,i);assert.equal(currentKind,affinity[lead]>=60?'love':'friend');panel.close()
}
for(let i=0;i<4;i++){
 init();me=i;go.click();press(0);time=26;step(.01);press(0);press(0)
 affinity[guest]=95
 let enemy=mine(guest)[0],city=teams[i]
 time=53;strike(enemy,city,[]);step(.01)
 assert.equal(chapter,2);assert(!story.open)
 assert.deepEqual(broadcasts.find(row=>row[1]===counsel.hurt[0]).slice(1),[counsel.hurt[0],[i,counsel.hurt[1][i]]])
 time+=6.1;step(.01);assert.equal(chapter,3)
 assert.equal($('speech').textContent,scripts[i].aside);press(1);press(0)
 enemy.cd=0;city.hp=1;strike(enemy,city,[])
 assert.deepEqual(broadcasts[0].slice(1),[counsel.fallen[0],[i,counsel.fallen[1][i]]])
 assert.equal(me,i);assert.equal(city.hp,0)
}
for(let branch=0;branch<2;branch++){
 init();go.click();press(0);$('radio').click();assert(feed.open)
 for(let j=0;j<4;j++){
  const choices=$('sketch').children.filter(b=>b.onclick)
  assert.equal(choices.length,2)
  const fan=sketchFans[j][branch],before=affinity[fan]
  choices[branch].click()
  assert.equal(sketchAt,j+1);assert.equal(broadcasts[0][1],sketches[j].title)
  assert.equal(affinity[fan],before+8)
  $('sketch').children[0].click()
 }
 assert(!feed.open)
}
for(let i=0;i<4;i++)for(let score of [59,60])for(let w of [0,1]){
 init();me=(i+1)%4;go.click();press(0);affinity[i]=score;mode='end';endStory(!!w,'')
 assert(panel.open);assert.equal(currentKind,score===60?'love':'friend')
 assert($('title').textContent.startsWith(score===60?(en?'Personal Letter':'手书'):(en?'Official Letter':'公函')))
 assert.equal($('still').src,art(i+(w?0:4)));panel.close()
}
init();go.click();press(0);affinity=[35,35,35,35];camps[0].owner=me;camps[1].owner=me;throneSeconds=11.99;recordProgress(0);assert(!secretReady)
throneSeconds=12;recordProgress(0);assert(secretReady);const copy=[...affinity];recordProgress(0);assert.deepEqual(affinity,copy)
mode='end';endStory(true,'');press(1);press(0);assert.equal(currentKind,'secret');assert.equal($('still').src,art(8));panel.close()
assert.equal(unlocked.size,9)
assert.equal(JSON.parse(saved.get('FourRealms.Pinned.endings.v1')).length,9)
assert.equal(JSON.parse(saved.get('FourRealms.Pinned.variants.v2')).length,17)
$('album').click()
for(let id=0;id<8;id++)checkAlbum(id,['friend','love'])
checkAlbum(8,['secret']);$('closeAlbum').click()
init();$('plot').checked=false;go.click();assert(!secretReady);assert.equal(ledger.length,1)
let [a,b]=mine(),v=mine((me+1)%4)[0];units=[a,b,v]
for(let [u,x] of [[a,-25],[b,25],[v,0]])Object.assign(u,{x:mid.x+x,y:mid.y,hp:4,cd:0})
groupUnits();hold(a,true);act(a,1.99);assert(!met.has('guard'));act(a,.02);assert(met.has('guard'));assert(met.has('flank'))
let pass=passes[0];pass.hp=1;a.cd=0;strike(a,pass,[]);assert(met.has('pass0'));assert(!blocked(pass.x,pass.y))
$('bonds').click();assert(panel.open);panel.close()
mode='end';affinity=[22,25,25,21];endStory(false,'tie');assert.equal($('options').children.length,2);press(1);assert.equal($('still').src,art(6));panel.close()
init();me=1;go.click();assert.equal(affinity[1],24)
// Both rewards, all chancellors, two directions, interruption, capped
// reinforcements and the no-dialogue path on the exact release engine.
const clearBanks=()=>{for(const u of units)if(u.team!==me&&!u.post)u.x=100}
const journeys=new Set()
for(let i=0;i<4;i++)for(let kind=0;kind<2;kind++){
 init();me=i;$('plot').checked=true;go.click();press(0)
 clearBanks()
 const start=affinity[me],army=mine(),enemy=mine((me+1)%4)[0]
 let s=ferry.next();journeys.add(s.id);time=s.arrival
 const set=(n,spot)=>army.slice(0,n).forEach((u,j)=>Object.assign(u,{x:spot.x+18*(j-1),y:spot.y,hp:1}))
 const advance=n=>{for(let j=0;j<n;j++){time+=.025;ferry.update(.025)}}
 assert.equal(ferry.boat().y,s.y-54)
 set(2,s);advance(125);assert.equal(s.progress,0)
 set(3,s);advance(79);assert.equal(s.owner,-1)
 enemy.x=s.x;enemy.y=s.y;advance(1);assert(s.contested);assert.equal(s.progress,0)
 enemy.x=100;advance(120);assert.equal(s.owner,me);assert.equal(affinity[me],start+4)
 advance(8);assert.equal(affinity[me],start+4);$('ferry').click()
 assert(story.open);assert.equal($('options').children.length,2)
 press(kind);assert(!story.open);assert.equal(army[0].hp,kind?1:3)
 let lights=sights.filter(a=>a.team===me&&a.r===180)
 assert.equal(lights.length,kind?3:0)
 assert(lights.every(a=>a.end===time+20))
 const solo=ferry.epilogue();assert(solo.includes('1/3'))
 time=45;s=ferry.next();assert.equal(s.id,1);set(3,s)
 const old=mine().length;advance(120);assert.equal(mine().length,old+3)
 assert(mine().slice(-3).every(u=>!blocked(u.x,u.y)&&dist(u,s)<50))
 assert(ferry.epilogue().includes('2/3'))
 while(mine().length<49)spawn(teams[me])
 time=72;s=ferry.next();set(3,s);advance(120);assert.equal(mine().length,50)
 assert(ferry.epilogue().includes('3/3'))
 time=100;hud();assert($('ferry').hidden);assert(!ferry.boat())
}
assert.deepEqual(journeys,new Set([0,2]))
init();$('plot').checked=false;go.click();assert.equal(ferry.epilogue(),'');clearBanks()
const landing=ferry.next();time=landing.arrival+3
for(let u of mine().slice(0,3))Object.assign(u,{x:landing.x,y:landing.y,hp:1})
ferry.update(3);$('ferry').click();assert(panel.open);assert(!story.open)
$('detail').children.at(-2).click();assert(!panel.open);assert.equal(mine()[0].hp,3)
assert.equal(broadcasts.length,0)
init();go.click();clearBanks();for(const u of mine())u.x=80;const enemyBridge=ferry.next(),rival=(me+2)%4
time=enemyBridge.arrival+3
for(let u of mine(rival).slice(0,3))Object.assign(u,{x:enemyBridge.x,y:enemyBridge.y,hp:1})
ferry.update(3);assert.equal(enemyBridge.owner,rival);assert.equal(mine(rival)[0].hp,3)
assert.equal(ferry.epilogue(),'')
console.log('Lantern Ferry routes, choice branches, rivals, contention, rewards and limits passed')
// The watch must respect fog and hold orders, including when the player
// issues a manual command during an emergency sprint.
init();me=1;$('plot').checked=true;go.click();press(0)
assert.deepEqual([W,H,cols,rows],[3250,1560,250,120])
assert.equal(camps.length,8)
for(const west of [false,true]){
 const bank=camps.filter(p=>(p.x<mid.x)===west).sort((a,b)=>a.y-b.y||a.x-b.x)
 assert.equal(bank.length,4)
 assert.equal(bank[0].kind,'granary')
 assert.equal(bank[3].kind,'granary')
 assert.deepEqual(bank.slice(1,3).map(p=>p.kind).sort(),['beacon','forge'])
 for(const post of bank)assert.equal(units.filter(u=>u.post===post).length,4)
}
const capital=teams[me],leftGuard=mine()[0],dispatch=mine().slice(1)
const raiders=mine(0).slice(0,4),sign=capital.x<W/2?1:-1
units=[leftGuard,...dispatch,...raiders]
hold(leftGuard,true)
for(const u of mine())Object.assign(u,{x:capital.x+sign*74,y:capital.y+5})
for(const u of raiders)Object.assign(u,{x:capital.x+sign*250,y:capital.y})
climate=0;sights=[];watch.scan();assert(!watch.alarm(capital),'no invisible alarms')
const tower=camps.find(p=>p.kind==='beacon'),mill=camps.find(p=>p.kind==='granary'),smiths=camps.filter(p=>p.kind==='forge')
assert.equal(watch.vision(me),214)
watch.claim(tower,me);assert.equal(watch.vision(me),310)
time=.5;watch.scan();hud();assert(watch.alarm(capital));assert(!$('muster').hidden)
assert.equal(watch.interval(tower),14);watch.claim(mill,me);assert.equal(mill.timer,10)
assert(eyes(me).some(p=>p.r===246))
selected=mine();$('muster').click()
const coming=mine().filter(u=>watch.sprint(u))
assert.equal(coming.length,8)
assert.equal(selected.length,mine().length-8)
assert(leftGuard.hold&&!watch.sprint(leftGuard))
assert(!watch.recall(capital),'cooldown')
order([coming[0]],mid);assert(!watch.sprint(coming[0]))
coming[1].x=capital.x;time=1;watch.scan();assert(!watch.sprint(coming[1]))
assert(broadcasts.some(r=>r[1].includes(en?'After the alarm':'烽火过后')))
time=9;assert(!watch.sprint(coming[2]))
climate=2;watch.scan();assert(!watch.alarm(capital),'fog limits the beacon')
climate=0
for(const p of smiths)watch.claim(p,me)
assert.equal(watch.protection(me),12)
for(let j=0;j<6;j++){raiders[0].cd=0;time+=1.1;strike(raiders[0],capital,[])}
assert.equal(capital.hp,capital.max);assert.equal(watch.protection(me),6)
watch.claim(smiths[1],0);assert.equal(watch.protection(me),0);assert.equal(watch.protection(0),6)
raiders[0].cd=0;time+=1.1;strike(raiders[0],capital,[]);assert.equal(capital.hp,capital.max-1)
time+=19.7;watch.scan();assert.equal(watch.protection(me),0)
time+=.31;watch.scan();assert.equal(watch.protection(me),6)
$('pause').click();assert(panel.open)
const table=$('detail').children.findLast(child=>child.className==='war-table')
assert.equal(table.className,'war-table')
assert.deepEqual(table.children[0].children.map(bank=>bank.children.length),[4,4])
const landmark=table.children[0].children[0].children[0]
assert(landmark.title);landmark.click();assert(!panel.open)
init();assert.equal(watch.protection(me),0);assert.equal(watch.vision(me),214)
assert(!watch.alarm(teams[me]));assert($('muster').hidden)
console.log('Matched banks, forge barriers, beacon sight, signal recall and war table passed')
// Play through the campaign using the same entry, stage and reward controls
// on each chancellor. Keep the regular gallery untouched.
const campaignChoice=i=>$('campaignActions').children[i].click()
const stageButton=i=>$('campaignStages').children[i]
const letterProgress=()=>JSON.parse(saved.get('ModelWars.LetterZero.v1.'+me)||'{}')
const albumBefore=saved.get('FourRealms.Pinned.endings.v1')
for(let hero=0;hero<4;hero++){
 init();me=hero;$('plot').checked=true;hud()
 $('campaign').click()
 assert(campaign.isOpen());assert.equal($('campaignStages').children.length,3)
 assert(stageButton(1).disabled&&stageButton(2).disabled)
 assert($('campaignTitle').textContent=== (en?'Letter Zero':'第零号来信'))
 campaignChoice(0);assert.equal(campaign.stage(),0);assert.equal(mode,'play');assert(!story.open)
 assert($('ferry').hidden);assert(!$('missionStack').hidden)
 $('mission').click();draw(100)
 const point1=[cam.x,cam.y];$('mission').click();assert.notDeepEqual([cam.x,cam.y],point1)
 teams[me].hp=0;campaign.step(.025);assert.equal(mode,'end');assert(campaign.isOpen())
 assert(!letterProgress().done);campaignChoice(0);assert.equal(campaign.stage(),0)
 const mill=camps.find(p=>p.kind==='granary')
 const party=mine().slice(0,3)
 units=party
 watch.claim(mill,me)
 for(let u of party)Object.assign(u,{x:mill.x,y:mill.y})
 campaign.step(11);party[0].x+=95;campaign.step(.2);party[0].x=mill.x
 campaign.step(1.2);assert.equal(mode,'play','interrupted search must reset')
 campaign.step(10.8);assert.equal(mode,'end');assert.equal(letterProgress().done,1)
 assert.equal(letterProgress().pending,0)
 $('campaignClose').click();$('campaign').click()
 campaignChoice(hero%2);assert.equal(letterProgress().pending,null);assert(campaign.isOpen());assert(!stageButton(1).disabled)
 campaignChoice(0);assert.equal(campaign.stage(),1);assert.equal(mine().length,hero%2?20:24)
 assert(!$('escort').hidden);$('escort').click()
 const escort=mine().filter(u=>u.mail),rock=escort[0].target,cart=escort[0].mail
 assert.equal(escort.length,8);assert.equal(rock.rock,true)
 assert.equal(rock.hp,hero%2?12:24);hold(escort[0],true);assert(!escort[0].mail)
 order([escort[1]],mid);assert(!escort[1].mail)
 draw(140)
 // Isolate the actual navigation and escort loop from rival tactics.
 units=escort.slice(2)
 for(let u of units)Object.assign(u,{x:cart.x,y:cart.y})
 const firstX=cart.x;campaign.step(.2);assert.equal(cart.x,firstX)
 let guard=units[0]
 while(rock.hp){guard.cd=0;strike(guard,rock,[])}
 for(const u of units.slice(2))u.x=teams[me].x
 campaign.step(.25);assert.equal(cart.x,firstX,'two troops cannot move the cart')
 for(let j=0;j<units.length;j++){let u=units[j];u.x=cart.x;u.y=cart.y+j*2}
 for(let k=0;k<700&&mode==='play';k++){
   time+=.025;groupUnits()
   for(const u of units)act(u,.025)
   campaign.step(.025);assert(!blocked(cart.x,cart.y))
 }
 assert.equal(mode,'end','cart must reach the far bank')
 assert.equal(letterProgress().done,2);campaignChoice(1-hero%2);campaignChoice(0)
 assert.equal(campaign.stage(),2)
 if(hero%2===0)assert.equal(mine().length,25)
 else assert.equal(teams[me].hp,46)
 units=mine().slice(0,3)
 for(let u of units)Object.assign(u,{x:mid.x,y:mid.y})
 owner=me;campaign.step(15);owner=-1;units.push({x:mid.x,y:mid.y,hp:4,team:(me+1)%4});campaign.step(1);units.pop()
 assert.equal(mode,'play');owner=me;campaign.step(14.99);assert.equal(mode,'play');campaign.step(.01);assert.equal(mode,'end')
 assert.equal(letterProgress().pending,2)
 $('campaignClose').click();$('campaign').click()
 campaignChoice(hero%2);assert.equal(letterProgress().done,3);assert.equal(letterProgress().pending,null)
 assert.deepEqual(letterProgress().ends,[hero%2])
 $('campaignClose').click();assert.equal(mode,'pick')
 $('campaign').click();assert.equal(stageButton(2).disabled,false)
 $('campaignFoot').children[0].click();assert(campaign.isOpen())
 $('campaignClose').click();assert(!campaign.active());assert(!campaign.isOpen())
}
assert.equal(saved.get('FourRealms.Pinned.endings.v1'),albumBefore)
init();$('campaign').click();stageButton(0).click();campaignChoice(0)
time=126;step(.025);assert(campaign.isOpen());assert.equal(mode,'end')
$('campaignClose').click();assert(!campaign.active());assert.equal(mode,'pick')
$('plot').checked=false;go.click();assert(!$('ferry').hidden)
console.log('Letter Zero · 4 chancellors, 3 acts, both reward paths, fog-free escort navigation, timeouts and ending replay passed')
{
 // Assigning and selecting a control group must not issue movement orders.
 const army=mine(),last=army.map(u=>[u.tx,u.ty])
 selected=army.slice(0,8)
 const at=time
 window.onkeydown({code:'KeyF'})
 assert(drillPanel.open)
 frame(140);frame(220)
 assert.equal(time,at)
 $('drillLine').click();$('drillHold').click()
 $('squadSave0').click()
 assert.equal(squadMembers(0).length,8)
 assert.equal(squadKinds[0],'line')
 $('drillClose').click();assert(!drillPanel.open)
 assert(!$('squadBar').hidden)
 selected=army.slice(6,14)
 window.onkeydown({code:'Digit2',shiftKey:true})
 assert.equal(squadMembers(0).length,6)
 assert.equal(squadMembers(1).length,8)
 selected=[]
 window.onkeydown({code:'Digit2',shiftKey:true})
 assert.equal(squadMembers(1).length,8)
 window.onkeydown({code:'Digit1',ctrlKey:true});assert.equal(selected.length,0)
 window.onkeydown({code:'Digit1'})
 assert.deepEqual(selected,army.slice(0,6))
 assert.deepEqual(army.map(u=>[u.tx,u.ty]),last)
 $('squad0').click()
 assert.equal(cam.k,1.25)
 army[0].hp=0;units=units.filter(u=>u.hp>0);spawn(teams[me])
 $('squad0').click();assert.equal(selected.length,5)
 assert.equal(squadMembers(0).length,5);assert(!selected.includes(units.at(-1)))
 draw(330)
 selected=[];openDrill();$('squadSave0').click();closeDrill()
 assert.equal(squadMembers(0).length,0)
 assert.equal(squadMembers(1).length,8)
 // Every size faces in the direction of travel and leaves room to stand.
 for(const kind of ['line','wedge','pincer'])for(let n=1;n<=50;n++){
  const offsets=formationOffsets(kind,n,n*.71)
  assert.equal(offsets.length,n)
  assert(dist(squadCenter(offsets),{x:0,y:0})<.001)
  offsets.forEach((p,i)=>assert(offsets.slice(i+1).every(q=>dist(p,q)>25.99)))
 }
 const small=[{x:-10,y:0},{x:-1,y:-1}],spots=[{x:1,y:0},{x:10,y:10}]
 assert.deepEqual(formationAssignment(small,spots),[spots[1],spots[0]])
 assert.deepEqual(formationAssignment([],[]),[])
 assert.throws(()=>formationAssignment(small,[]),RangeError)
 while(mine().length<50)spawn(teams[me])
 const full=mine()
 for(const point of [{x:river(980),y:980},mid,lakes[0]||mid,{x:0,y:0},passes[0]]){
   for(const kind of drillKinds){
     const slots=formationPositions(full,point,snap(point),kind)
     assert.equal(slots.length,50)
     slots.forEach((p,i)=>{
       assert(!blocked(p.x,p.y)&&!cells[index(p.x,p.y)].wall)
       assert(slots.slice(i+1).every(q=>dist(p,q)>23.99))
     })
   }
 }
 const group=full.slice(0,6)
 const castle=teams[(me+1)%4]
 order(group,castle,'wedge')
 assert(group.every(u=>u.target===castle&&!u.fallIn))
 order(group,passes[0],'pincer')
 assert(group.every(u=>u.target===passes[0]&&!u.wing&&!u.fallIn))
 order(group,mid,'pincer')
 assert(group.every(u=>u.wing&&u.fallIn&&u.dest))
 order(group,mid)
 assert(group.every(u=>!u.wing&&!u.fallIn&&!u.breakAt))
 units=group
 const t=teams[me]
 const side=t.x<W/2?1:-1
 group.forEach((u,i)=>Object.assign(u,{x:t.x,y:t.y+(i-2.5)*26}))
 const landing={x:t.x+side*86,y:t.y}
 order(group,landing,'line')
 assert(group.every(u=>u.fallIn&&!u.hold))
 for(let i=0;i<170;i++){
   time+=.025;groupUnits();for(const u of group)act(u,.025)
 }
 assert(group.every(u=>dug(u)&&Math.abs(u.x-landing.x)<8))
 holdOnArrival=false;order(group,t,'wedge')
 assert(group.every(u=>!u.fallIn&&!u.hold))
 init()
 assert($('squadBar').hidden&&drillKind==='mass'&&!holdOnArrival)
 console.log('Squad shortcuts, order isolation, 150 deployment shapes, terrain, arrival and entrenchment passed')
}
{
  const openPact=(i)=>{
    teams[i].el.click()
    assert(parley.isOpen())
    $('treatySeal').click()
    assert(parley.active())
    assert(parley.isOpen())
    $('treatyBack').click()
  }
  // All 12 rival dialogues, including DeepSeek as index 0. No campaign or
  // story flag should be necessary to negotiate a free-battle treaty.
  for(me=0;me<4;me++)for(let other=0;other<4;other++){
    if(me===other)continue
    init();$('plot').checked=false;go.click()
    const before=time
    teams[other].el.click();assert(parley.isOpen())
    frame(100);frame(200)
    assert.equal(before,time)
    assert.equal($('envoys').children.length,3)
    assert.equal($('treatyWords').children.length,3)
    $('treatyWords').children[2].click()
    assert.equal($('treatyWords').children.length,4)
    $('treatyBack').click();assert(!parley.isOpen())
    assert(parley.eligible(other))
    const home=teams[me],guestCity=teams[other]
    const a=mine()[0],b=mine(other)[0]
    order([a],guestCity);order([b],home)
    assert(a.target===guestCity&&b.target===home)
    const gift=other%2===0
    home.hp-=6;guestCity.hp-=3
    affinity[other]=gift?30:29
    const viewA=ownEyes(me),viewB=ownEyes(other)
    const third=teams.find(t=>t.i!==me&&t.i!==other)
    watch.defend(home,third.i);watch.defend(guestCity,me)
    openPact(other)
    assert(watch.alarm(home));assert(!watch.alarm(guestCity))
    assert.equal(parley.partner(me),other)
    assert.equal(parley.partner(other),me)
    assert.equal(eyes(me).length,viewA.length+viewB.length)
    assert.equal(eyes(other).length,eyes(me).length)
    assert(!a.target&&!b.target&&!b.dest&&!a.dest)
    assert.equal(a.tx,a.x);assert.equal(a.ty,a.y)
    assert.equal(b.tx,b.x);assert.equal(b.ty,b.y)
    assert.equal(home.hp,home.max-(gift?2:6))
    assert.equal(guestCity.hp,guestCity.max-(gift?0:3))
    assert.equal(order([a],guestCity),false)
    assert.equal(order([b],home),false)
    assert.notEqual(order([b],{x:home.x,y:home.y,team:third.i}),false)
    assert(!b.target)
    const hp=b.hp,gate=home.hp;strike(a,b,[]);strike(b,home,[])
    assert.equal(b.hp,hp);assert.equal(a.cd,0);assert.equal(home.hp,gate);assert.equal(b.cd,0)
    assert.equal(home.blows.length,0)
    for(const i of [0,1,2,3])assert(!parley.eligible(i))
    draw(810)
    time+=29.99;parley.update();assert(parley.active());assert.equal(parley.remaining(),1)
    time+=.01;parley.update()
    assert(!parley.active());assert.equal(parley.partner(me),-1)
    assert.equal(affinity[other],gift?38:37)
    assert.equal(eyes(me).length,ownEyes(me).length)
    parley.update();assert.equal(affinity[other],gift?38:37)
    teams[other].el.click();assert(parley.isOpen());assert($('treatySeal').hidden)
    $('treatyBack').click()
    strike(a,b,[]);assert(b.hp<hp)
  }
  me=2;init();$('plot').checked=false;go.click()
  let u=mine(0)[0],foe=mine(1)[0]
  const forge=camps.find(p=>p.kind==='forge')
  watch.claim(forge,0);forge.claim=me;forge.progress=1.95
  const home=teams[me]
  const teleport=(a,p,dx=0,dy=0)=>Object.assign(a,{x:p.x+dx,y:p.y+dy,tx:p.x+dx,ty:p.y+dy})
  u.lock=4
  openPact(0)
  assert.equal(u.lock,0);assert.equal(forge.progress,0)
  for(const t of teams){t.timer=100;t.think=100}
  for(const a of mine(0).slice(0,5))teleport(a,home)
  watch.scan();assert(!watch.alarm(home))
  assert(!cast(home,[home]));assert.equal(home.ready,0)
  teleport(foe,home)
  assert(cast(home,[home]));assert(foe.lock>time);assert(!u.lock)
  assert.equal(forge.shield,6);strike(mine()[0],teams[0],[]);assert.equal(forge.shield,6)
  // Separate allies cannot combine their forces to capture a site.
  const a=mine()[0]
  units=[a,u,foe]
  teleport(a,forge);teleport(foe,teams[1]);teleport(u,teams[0])
  for(let i=0;i<85;i++)step(.025)
  assert.equal(forge.owner,0);assert.equal(forge.progress,0)
  teleport(a,mid);teleport(u,mid)
  step(.025);assert.equal(owner,-1)
  teleport(a,ferry.next());teleport(u,ferry.next())
  time=ferry.next().arrival+.1;ferry.update(3)
  assert.equal(ferry.next().owner,-1);assert(ferry.next().contested)
  assert(!parley.friends(me,4))
  // Loss of the other two factions advances the deadline only once.
  teams[3].hp=teams[1].hp=0;units=[a,u]
  parley.update();assert.equal(parley.remaining(),5)
  for(let i=0;i<4;i++){
    spawn(teams[0]);teleport(units.at(-1),home)
    spawn(home);teleport(units.at(-1),teams[0])
  }
  spawn(teams[0]);teleport(units.at(-1),mid)
  time+=2;parley.update();assert.equal(parley.remaining(),3)
  assert(watch.alarm(home)&&watch.alarm(teams[0]))
  assert(mine(0).some(u=>watch.sprint(u)))
  const gateHp=home.hp;strike(mine(0)[1],home,[])
  assert.equal(home.hp,gateHp)
  time+=3;parley.update();assert(!parley.active())
  assert(!parley.eligible(0))
  init();go.click();openPact(1)
  teams[1].hp=0;units=units.filter(u=>u.team!==1)
  const trust=affinity[1]
  parley.afterCombat();assert(!parley.active())
  assert.equal(affinity[1],trust);assert(!parley.eligible(0))
  init();go.click();openPact(3)
  time=6;bot(teams[3])
  assert(sights.some(s=>s.team===3&&teams.some(t=>t.i!==3&&t.i!==me&&t.x===s.x&&t.y===s.y)))
  teams[3].hp=0;units=units.filter(u=>u.team!==3);sights=[];teams[3].ready=0
  bot(teams[3]);assert.equal(sights.length,0)
  init();$('campaign').click();$('campaignActions').children[0].click()
  assert(campaign.active());assert(!parley.eligible(0))
  teams[0].el.click();assert(!parley.isOpen())
  console.log('Bridge truce · 12 delegations, fog, siege cancellation, immunity, contested sites, timers and trust passed')
}
{
  init()
  assert.equal(causeways.lanes.length,0)
  const originalRand=seed
  causeways.build()
  assert.equal(seed,originalRand)
  assert.equal(causeways.lanes.length,teams.length*2+camps.length)
  for(const road of causeways.lanes){
    assert(road.length>1)
    road.slice(1).forEach((b,i)=>{
      assert(clearLine(road[i],b,1))
      const p=squadCenter([road[i],b])
      assert(causeways.on(p))
      assert.equal(causeways.marchSpeed(p),78.2)
    })
  }
  assert.equal(causeways.marchSpeed({...mid,post:true}),43)
  const way=causeways.lanes[0].at(-1)
  const runner={x:way.x,y:way.y,rushUntil:10,team:me}
  assert.equal(causeways.marchSpeed(runner),102)
  const open=cells.find(v=>!v.wall&&!causeways.on(v)&&wilds.kind(v)==='grass')
  assert(open,'Passable grassland away from roads')
  assert.equal(causeways.marchSpeed({x:open.x,y:open.y}),68)
  causeways.paint(ctx);causeways.overlay(ctx)
  $('grid').click();assert(grid);draw(138)
  $('grid').click();assert(!grid)
  init();assert.equal(causeways.lanes.length,0)
  // Exercise the actual terrain drawing code once on a flat base. This also
  // catches differences between the DOM-canvas and non-DOM fallback paths.
  ground=surface(2,2)
  drawTerrain()
  const sample=(x,y)=>land.getContext('2d').getImageData(Math.floor(x*1.25),Math.floor(y*1.25),1,1).data
  const bridgePixel=sample(river(bridges[0]),bridges[0])
  assert.equal(bridgePixel[3],255)
  const pool=sample(river(65),65)
  assert(pool[3]===255&&pool[2]>pool[0])
  assert(causeways.lanes.length>=10)
  assert.equal(c,ctx)
  console.log('Sixteen passable roads, shared speed, recall, guards, grid and rendered bridge passed')
}
{
  const key='ModelWars.atlas.v1',originalWrite=localStorage.setItem
  me=1;init(147)
  const sample=()=>JSON.stringify([teams.map(t=>[t.x,t.y]),camps.map(t=>[t.x,t.y]),bridges,ferry.next().y,river(52),forecast])
  const one=sample(),n=mapSeed
  assert.equal(n,147)
  const weather=()=>Array.from({length:5},()=>{time=changeAt;weatherStep();return [climate,forecast]})
  const sequence=weather()
  init(89);assert.notEqual(sample(),one)
  init(n);assert.deepEqual(weather(),sequence)
  init(n);assert.equal(sample(),one)
  assert.equal(readMapNumber(' 147 '),147)
  for(const invalid of [0,2147483646,Infinity,-1,'1e3','4-1','',null,'1.0','00000000147'])assert.equal(readMapNumber(invalid),0)
  assert.equal(shareMapLink(n,me,'zh'),'https://kevinyao0901.github.io/Pinned-Realms/?seed=147&hero=gpt&lang=zh')
  saved.set(key,'[null,"1",1,1,-4,0,7.8,200,{},3,4,5,6,7]')
  assert.deepEqual(charts.read(),[1,200,3,4,5,6])
  $('atlasOpen').click();assert(charts.isOpen())
  assert.equal($('mapNumber').value,'147')
  $('keepMap').click();assert.deepEqual(charts.read(),[1,200,3,4,5,6])
  saved.set(key,'broken')
  localStorage.setItem=()=>{throw Error('blocked')}
  $('keepMap').click();assert.deepEqual(charts.read(),[])
  localStorage.setItem=originalWrite
  $('keepMap').click();assert.deepEqual(charts.read(),[n])
  assert(!charts.load('oops'));assert.equal(mapSeed,n)
  assert(charts.load(89));assert.notEqual(mapSeed,n)
  $('savedMaps').children[0].click();assert.equal(sample(),one)
  $('keepMap').click();assert.deepEqual(charts.read(),[])
  $('atlasClose').click();assert(!charts.isOpen())
  $('plot').checked=false;go.click();$('pause').click()
  assert(panel.open)
  const atlasLinks=$('detail').children.filter(row=>row.className==='atlas-access')
  assert.equal(atlasLinks.length,1)
  atlasLinks[0].children[0].click()
  assert(charts.isOpen());assert($('atlasInput').hidden)
  assert(!charts.load(89));assert.equal(mapSeed,n);assert.equal(mode,'play')
  $('atlasClose').click();assert(panel.open);panel.close()
  mode='end'
  const holder=el();charts.link(holder,true)
  holder.children[0].children[1].click()
  assert.equal(mode,'play');assert.equal(time,0);assert.equal(mapSeed,n)
  assert.equal(sample(),one)
  const gates=passes.slice(),post=camps[0],barrier=gates[0]
  assert(blocked(barrier.x,barrier.y))
  const rendered=land,oldPaint=paint,firstOpen=cells.find(c=>!c.wall)
  paint=()=>{throw Error('Do not repaint when replaying the same terrain')}
  post.owner=3;post.claim=3;post.progress=1.3;post.shield=5
  gates[1].hp=12;barrier.hp=0;barrier.broken=10
  rebuild()
  assert(!blocked(barrier.x,barrier.y));field(firstOpen)
  init(n)
  assert.equal(land,rendered)
  assert.notEqual(camps[0],post);assert.notEqual(passes[0],barrier)
  assert(camps.every(p=>p.owner===-1&&!p.progress&&!p.shield&&p.claim===undefined))
  assert(passes.every(p=>p.hp===p.max&&p.broken===undefined))
  assert(blocked(barrier.x,barrier.y))
  assert(cells[index(barrier.x,barrier.y)].wall)
  assert.equal(fields.size,0)
  assert(units.filter(u=>u.post).every(u=>camps.includes(u.post)))
  field(firstOpen);assert(fields.size>0)
  init(n);assert.equal(fields.size,0)
  paint=oldPaint
  console.log('Rematch reuses the terrain while restoring gates, routes, outposts and guards')
  console.log('Atlas seed, safe sharing, storage, paused access and rematch passed')
}
{
  me=0;init(147);$('plot').checked=false;go.click()
  const army=units,sites=camps,oldField=field,oldLine=clearLine,oldPath=pathTo
  const gate=passes[0]
  const soldier=(x,y,team=0)=>({x,y,tx:x,ty:y,team,hp:4,cd:0,phase:0,flash:0})
  try{
    const a=soldier(gate.x-70,gate.y),b=soldier(gate.x+70,gate.y)
    units=[a,b]
    field=()=>{throw Error('a clear approach should not build navigation fields')}
    order(units,gate)
    assert(a.breach.x<gate.x&&a.tx>gate.x)
    assert(b.breach.x>gate.x&&b.tx<gate.x)
    assert(clearLine(a,a.breach,1)&&clearLine(b,b.breach,1))

    // Model two soldiers separated from the gate by opposite river bends.
    // Their x coordinates would send both of them to the wrong bridge face.
    const costs=[new Uint16Array(cells.length),new Uint16Array(cells.length)]
    costs[0][snap(a).i]=540;costs[1][snap(a).i]=130
    costs[0][snap(b).i]=120;costs[1][snap(b).i]=490
    const lookups=[0,0]
    field=p=>{const bank=Number(p.x>gate.x);lookups[bank]++;return costs[bank]}
    clearLine=()=>false
    order(units,gate,'wedge')
    assert.deepEqual(lookups,[1,1])
    assert(a.breach.x>gate.x&&a.tx<gate.x&&a.target===gate)
    assert(b.breach.x<gate.x&&b.tx>gate.x&&b.target===gate)
    assert(!a.wing&&!b.wing&&!a.fallIn&&!b.fallIn)
    const entries=[a.breach,b.breach],exits=[a.tx,b.tx],followed=[]
    field=oldField;clearLine=oldLine
    pathTo=(u,goal)=>{followed.push(goal);return u}
    groupUnits();act(a,0);act(b,0)
    assert.deepEqual(followed,entries)
    pathTo=oldPath
    gate.hp=1;strike(a,gate,[])
    assert.equal(gate.hp,0)
    assert(units.every(u=>u.target===null&&u.breach===null))
    assert.deepEqual([a.tx,b.tx],exits)
    order([a],mid)
    assert(a.target==null);assert.equal(a.dest,snap(mid))
    assert.equal(a.tx,snap(mid).x);assert.equal(a.ty,snap(mid).y)

    const post=(p,i=-1)=>({x:p.x,y:p.y,kind:'beacon',owner:i,progress:0,timer:14})
    const p=post({x:mid.x-300,y:mid.y})
    camps=[p]
    units=[soldier(p.x,p.y,1),soldier(p.x+63.99,p.y,1),soldier(p.x+64,p.y,2),
      soldier(mid.x+54.99,mid.y,3),soldier(mid.x+55,mid.y,1),soldier(mid.x,mid.y,4)]
    assert.equal(updateSites(.5),3)
    assert.equal(p.progress,.5);assert.equal(p.claim,1)
    units[2].x-=.01;units[4].x-=.01
    assert.equal(updateSites(.5),-1);assert.equal(p.progress,0)
    units[2].x+=1;units[4].x+=1
    units[5].post=p // The guard is outside its post but still prevents a capture.
    assert.equal(updateSites(.5),3);assert.equal(p.progress,0)
    delete units[5].post;units[5].x=p.x
    updateSites(.5);assert.equal(p.progress,0)
    units.pop()
    updateSites(1.99);assert.equal(p.owner,-1)
    updateSites(.02);assert.equal(p.owner,1)

    // Coincident test outposts make spawn order observable. The first claim
    // completes, the second is contested, and the last cannot exceed the cap.
    camps=[post(mid),post(mid,1),post(mid,1)]
    for(const p of camps)Object.assign(p,{timer:0,claim:2,progress:1.99})
    units=Array.from({length:49},()=>soldier(100,100,1))
    units.push(soldier(mid.x,mid.y,2))
    const before=teams[1].n
    assert.equal(updateSites(.02),-1)
    assert.equal(camps[0].owner,2)
    assert.equal(camps[1].owner,1);assert.equal(camps[1].progress,0)
    assert.equal(camps[2].owner,1);assert.equal(camps[2].timer,14)
    assert.equal(teams[1].n,before+1);assert.equal(mine(1).length,50)
    const hp=teams[1].hp
    try{
      teams[1].hp=0;updateSites(.02);assert.equal(camps[1].owner,1)
      units=[];assert.equal(updateSites(.02),-1);assert.equal(camps[1].owner,-1)
    }finally{teams[1].hp=hp}
    console.log('Breach side, field sharing, site radii, roaming guards, immediate defense and troop cap passed')
  }finally{
    field=oldField;clearLine=oldLine;pathTo=oldPath
    units=army;camps=sites
  }
}
{
  const clock=Date.now,start=Date.parse('2026-12-29T16:00:00Z'),day=86400000
  const dayKey='ModelWars.daybook.v1',tales=JSON.parse(fs.readFileSync('src/daily-story.json','utf8'))[en?'en':'zh']
  const legacy=saved.get('FourRealms.Pinned.endings.v1')
  try{
    for(let task=0;task<3;task++){
      let d=start+task*day
      Date.now=()=>d
      const one=dayBook.issue()
      assert.equal(one.task,task)
      init();$('plot').checked=true;assert(!daily.active())
      $('dailyBadge').click();assert(daily.isOpen());assert.equal(mode,'pick')
      for(let i=0;i<4;i++){
        $('dailySelect').children[i].click()
        assert.equal($('dailyTitle').textContent,tales[i][task].title)
        assert.equal($('dailyLetter').textContent,tales[i][task].brief)
      }
      $('dailySelect').children[task].click()
      $('dailyRun').click();assert(daily.active());assert.equal(me,task)
      assert(!story.open&&!plot&&$('plot').checked);assert.equal(mode,'play')
      assert.equal(mine().length,20);assert.equal(chartRequest,one.seed)
      assert(Array.from({length:60},(_,j)=>1+(one.seed-1+j*104729)%2147483645).includes(mapSeed))
      // The enlarged field fits this issue's first layout without a retry.
      if(task===0)assert.equal(mapSeed,732979613)
      const seedOnStart=mapSeed
      if(task===0){
        clearBanks()
        const port=ferry.next();time=port.arrival+3
        for(const u of mine().slice(0,3))Object.assign(u,{x:port.x,y:port.y})
        ferry.update(3);assert.equal(ferry.received(),1)
      }else if(task===1){
        time=55;camps[1].owner=me;camps[5].owner=me
      }else{
        time=55.1;owner=me;recordProgress(4);owner=-1;recordProgress(8)
        owner=me;recordProgress(4);assert.equal(throneSeconds,8)
      }
      daily.step();assert(!daily.isOpen())
      camps[1].owner=-1;camps[5].owner=-1
      $('dailyBadge').click()
      assert(daily.isOpen());assert($('dailySelect').hidden)
      assert.equal($('dailySeals').children.filter(b=>b.className==='stamped').length,task===2?1:2)
      $('dailyRun').click();assert(!daily.isOpen())
      // A game started before midnight stays attached to its original issue.
      d+=day;time=89.99;step(.01)
      assert.equal(mode,'end');assert(daily.isOpen());assert(!panel.open)
      assert.equal($('dailyLetter').textContent,tales[me][task].success)
      assert.equal(dayBook.best(one.day,me),task===2?2:3)
      assert.equal(dayBook.best(one.day+1,me),0)
      const best=saved.get(dayKey)
      $('dailyRun').click()
      assert.equal(mapSeed,seedOnStart);assert.equal(time,0);assert.equal(mode,'play')
      assert.equal(ferry.received(),0);assert.equal(throneSeconds,0)
      teams[me].hp=0;daily.step()
      assert.equal($('dailyLetter').textContent,tales[me][task].miss)
      assert.equal(saved.get(dayKey),best)
      $('dailyExit').click();assert.equal(mode,'pick');assert(!daily.active())
      init(seedOnStart);$('plot').checked=false;go.click()
      assert(!daily.active());assert($('dailyBadge').hidden);assert.equal(saved.get(dayKey),best)
    }
    assert.equal(saved.get('FourRealms.Pinned.endings.v1'),legacy)
    init();$('dailyBadge').click()
    const title=$('dailyTitle').textContent
    Date.now=()=>start+4*day
    $('dailyRun').click()
    assert(daily.isOpen());assert.equal(mode,'pick')
    assert.notEqual($('dailyTitle').textContent,title)
    $('dailyExit').click()
    console.log('Daily Gazette · 12 tales, 3 objectives, 55s bonus, 90s defense, midnight, replay, defeat and free-battle isolation passed')
  }finally{Date.now=clock}
}
{
  const stories=JSON.parse(fs.readFileSync('src/works-story.json','utf8'))[en?'en':'zh']
  for(const [hero,kind] of ['tower','palisade','tent','tower'].entries()){
    me=hero;init(147);$('plot').checked=true;go.click();press(0)
    const [a,b,d]=camps,team=teams[me],rival=(me+1)%4
    assert(engineers.active())
    assert(!engineers.start(a,kind,me))
    const neutral=mine(4).filter(u=>u.post===a||u.post===b||u.post===d)
    units=units.filter(u=>!neutral.includes(u))
    for(const u of units)if(!u.post){u.x=mid.x;u.y=mid.y}
    watch.claim(a,me);watch.claim(b,me);watch.claim(d,me)
    window.onkeydown({code:'KeyE',preventDefault:noop})
    assert(engineers.isOpen())
    window.onkeydown({code:'Space',preventDefault:noop});assert(!panel.open)
    $('worksClose').click()
    assert(engineers.start(a,kind,me));assert(!engineers.start(a,kind,me))
    assert(engineers.start(b,'tower',me));assert(!engineers.start(d,'tent',me))
    const w=engineers.get(a),initial=a.timer,prior=affinity[me]
    assert(!blocked(w.x,w.y)&&dist(a,w)>=85&&dist(a,w)<=113)
    assert(engineers.constructing(a));updateSites(.1);assert.equal(a.timer,initial)
    engineers.update(5.9);assert(engineers.constructing(a))
    engineers.update(.1);assert(!engineers.constructing(a))
    assert.equal(affinity[me],prior+3)
    updateSites(.1);assert(Math.abs(a.timer-initial+.1)<1e-5)
    assert.equal(w.kind,kind);assert(w.record)
    const tale=stories[hero][hero%3]
    assert(engineers.epilogue().includes(tale.held))
    const at=(u,p,hp=4)=>Object.assign(u,{x:p.x,y:p.y,tx:p.x,ty:p.y,hp})
    const enemy=at(mine(rival)[0],w)
    if(kind==='tower'){
      climate=2
      const lens=ownEyes(me).find(q=>q.x===w.x&&q.y===w.y&&q.r===310)
      assert(lens);assert(sees({x:w.x+309,y:w.y},[lens]))
      assert(!sees({x:w.x+311,y:w.y},[lens]))
    }else if(kind==='palisade'){
      assert.equal(engineers.pace(enemy),.72)
      assert.equal(engineers.pace(at(mine()[0],w)),1)
      assert.equal(engineers.pace({x:w.x+118,y:w.y,team:rival}),1)
    }else{
      const squad=mine().slice(0,4)
      squad.forEach((u,i)=>at(u,w,i===3?2:1))
      engineers.update(3.9);assert.equal(squad[0].hp,1)
      engineers.update(.1);assert.equal(squad[0].hp,2)
      assert(squad.every(u=>u.hp===2));assert.equal(enemy.hp,4)
    }
    parley.open(rival);$('treatySeal').click();$('treatyBack').click()
    assert(parley.friends(me,rival))
    assert.equal(engineers.pace(enemy),1)
    const hp=w.hp;engineers.update(1);assert.equal(w.hp,hp)
    if(hero===0){
      engineers.open(a);$('worksBuild').click();assert(engineers.get(a))
      $('worksBuild').click();assert(!engineers.get(a));assert(engineers.isOpen())
      assert(engineers.epilogue().includes(tale.retired));$('worksClose').click()
    }else if(hero===1){
      watch.claim(a,(me+2)%4);assert(!engineers.get(a))
      assert(engineers.epilogue().includes(tale.lost))
      watch.claim(a,me)
    }else{
      for(const u of mine((me+2)%4).slice(0,4))at(u,w)
      const hp=w.hp
      engineers.update(1);assert.equal(w.hp,hp-3)
      for(let i=0;i<3;i++)engineers.update(1)
      assert(!engineers.get(a));assert(engineers.epilogue().includes(tale.lost))
    }
    assert(!engineers.start(a,kind,me))
    assert(engineers.start(d,'tent',me))
    time=21;assert(!engineers.start(a,kind,me))
    watch.claim(d,rival)
    assert(engineers.start(a,kind,me))
    init(147);assert(!engineers.get(a));assert.equal(engineers.epilogue(),'')
  }
  me=0;$('plot').checked=false;go.click()
  const post=camps[0]
  watch.claim(post,1);time=1.9;engineers.update(.01);assert(!engineers.get(post))
  time=2;engineers.update(.01);assert(engineers.constructing(post))
  engineers.update(6);assert.equal(engineers.epilogue(),'')
  init();$('dailyBadge').click();$('dailyRun').click()
  assert(!engineers.active());watch.claim(camps[1],me)
  assert(!engineers.start(camps[1],'tent',me));assert($('worksDrill').hidden)
  $('pause').click();$('reset').click()
  $('campaign').click();$('campaignActions').children[0].click()
  assert(campaign.active());assert(!engineers.active());assert($('worksDrill').hidden)
  console.log('Engineers · 4 factions, 3 fieldworks, siege, truce, cooling, rival construction, letters and mode isolation passed')
}
{
  const war=(i=0)=>{
    init(147);me=i;$('plot').checked=false;go.click()
  }
  const place=(u,p,x=0,y=0)=>Object.assign(u,{x:p.x+x,y:p.y+y,tx:p.x+x,ty:p.y+y})
  const routed=(u,p)=>u.dest===snap(p)
  const brief=()=>$('detail').children.find(n=>n.className==='field-notes')
  war(1)
  const bin=camps.filter(p=>p.kind==='granary'&&(p.x<mid.x)===(teams[0].x<mid.x))
    .sort((a,b)=>dist(a,teams[0])-dist(b,teams[0]))[0]
  time=4;bot(teams[0])
  const convoy=ferry.next()
  assert.equal(mine(0).filter(u=>routed(u,bin)).length,11)
  assert.equal(mine(0).filter(u=>routed(u,convoy)).length,5)
  convoy.owner=0;sights.push({x:convoy.x,y:convoy.y,team:0,r:148,end:6})
  time=5;bot(teams[0])
  assert.equal(mine(0).filter(u=>routed(u,bin)).length,12)
  watch.claim(bin,0)
  mine(0).slice(0,8).forEach((u,j)=>place(u,bin,j*2))
  mine(0).slice(8,13).forEach(u=>place(u,mid))
  time=41;bot(teams[0])
  assert(mine(0).filter(u=>u.hold&&dist(u,bin)<62).length>=3)
  war()
  let gate=teams[1]
  const cut=mine(1).slice(13)
  units=units.filter(u=>!cut.includes(u))
  time=22;bot(gate);assert.equal(mine(1).length,13)
  gate.alarmUntil=time+5;bot(gate)
  assert.equal(mine(1).length,20);assert.equal(gate.ready,97)
  assert(mine(1).some(u=>u.hold))
  war()
  const judge=teams[2]
  // Nearby neutral guardians must not consume Claude's cooldown.
  const guards=mine(4).slice(0,4)
  guards.forEach(u=>place(u,judge))
  time=8;bot(judge);assert.equal(judge.ready,0)
  mine(0).slice(0,3).forEach((u,j)=>place(u,judge,j*5))
  bot(judge);assert.equal(judge.ready,time+22)
  assert(mine(0).slice(0,3).every(u=>u.lock===time+4))
  war()
  mine(0).slice(0,4).forEach(u=>place(u,judge))
  parley.open(2);$('treatySeal').click();assert(parley.active())
  bot(judge);assert.equal(judge.ready,0)
  war()
  const cat=teams[3]
  time=62;cat.ready=100
  mine(3).forEach(u=>place(u,mid))
  mine(1).slice(0,3).forEach(u=>place(u,mid,75))
  holdOnArrival=true;orderMarkers=[];bot(cat)
  const wing=mine(3).filter(u=>u.wing)
  assert(wing.length>=6);assert(wing.every(u=>!u.fallIn))
  assert.deepEqual(orderMarkers,[])
  // The pursuit of a lost squad can use a coordinate snapshot, not
  // its live movement in unexplored ground.
  war()
  time=80
  for(const t of teams)if(t.i!==1){
    t.hp=0;sights.push({...t,team:1,r:205,end:81})
  }
  mine(1).forEach(u=>place(u,mid))
  for(const i of [0,2,3])mine(i).forEach(u=>place(u,teams[i]))
  const scout=mine(0)[0]
  place(scout,mid,35)
  // Reveal ruins with no foreign soldiers standing at them.
  for(const i of [0,2,3])mine(i).slice(i===0?1:0).forEach(u=>place(u,{x:75,y:mid.y}))
  bot(gate)
  const old={x:scout.x,y:scout.y}
  place(scout,{x:10,y:850})
  time=83;bot(gate)
  assert(mine(1).some(u=>routed(u,old)))
  assert(!mine(1).some(u=>routed(u,scout)))
  time=91;bot(gate)
  const routes=new Set(mine(1).map(u=>u.dest).filter(Boolean))
  assert(routes.has(snap(gate)))
  assert.equal(routes.size,3);assert(!routes.has(snap(old)))
  time=95;bot(gate)
  assert(mine(1).every(u=>!u.dest||routes.has(u.dest)))
  // Hidden gate HP and unknown outpost owners cannot enter decision scoring.
  war()
  const hidden=teams.filter(t=>t!==gate&&!sees(t,eyes(1)))
  assert(hidden.length>0)
  for(const t of hidden)Object.defineProperty(t,'hp',{configurable:true,get(){throw Error('blind gate read')}})
  try{
    time=65;bot(gate);assert(!mine(1).some(u=>u.target?.name))
  }finally{
    for(const t of hidden)Object.defineProperty(t,'hp',{configurable:true,writable:true,value:36})
  }
  war()
  time=12;cat.hp=0
  for(const t of teams)if(t!==cat)t.hp=0
  bot(cat)
  assert.equal(sights.filter(s=>s.team===3).length,2)
  assert.notDeepEqual([sights[0].x,sights[0].y],[sights[1].x,sights[1].y])
  war()
  time=32;gate.hp=0;bot(gate)
  time=52;bot(gate)
  assert(mine(1).every(u=>routed(u,mid)))
  $('pause').click();const details=brief()
  details.open=true;details.ontoggle()
  for(const b of details.children[1].children)b.click()
  doctrines.animate(340);assert(panel.open)
  const relay=()=>$('detail').children.find(n=>n.className==='field-signal')
  relay().children[2].children[1].click()
  assert(!panel.open);assert.equal(sights.filter(s=>s.team===me&&s.r===198).length,3)
  $('pause').click();assert(relay().children[2].children.every(b=>b.disabled))
  $('back').click()
  time+=40;$('pause').click();assert(relay().children[2].children.every(b=>!b.disabled))
  $('back').click()
  console.log('Field notes · rival styles, truce, memory, hidden gates, search, horn and scout cooldown passed')
}
{
  const trainingPoint=p=>({button:0,pointerId:42,clientX:(p.x-cam.x)*cam.k,clientY:(p.y-cam.y)*cam.k})
  const box=(group)=>{
    const a={x:Math.min(...group.map(u=>u.x))-12,y:Math.min(...group.map(u=>u.y))-12}
    const b={x:Math.max(...group.map(u=>u.x))+12,y:Math.max(...group.map(u=>u.y))+12}
    map.onpointerdown(trainingPoint(a));map.onpointermove(trainingPoint(b));map.onpointerup(trainingPoint(b))
  }
  const click=p=>{map.onpointerdown(trainingPoint(p));map.onpointerup(trainingPoint(p))}
  for(me=0;me<4;me++){
    init(me%2?89:147);$('plot').checked=false
    const seed=mapSeed,trust=affinity.slice()
    $('lessonStart').click()
    assert(academy.active());assert.equal(mine().length,8)
    const flag=academy.marker(),group=units.slice(0,4)
    click(flag);assert(!units.some(u=>u.dest))
    draw(120)
    box(group);assert.equal(selected.length,4)
    click(mid.x===flag.x?teams[me]:{x:flag.x-96,y:flag.y});assert.equal(selected.length,4)
    click(flag);assert(!selected.length)
    assert(group.every(u=>u.dest))
    for(let i=0;i<230;i++)step(.025)
    assert(group.every(u=>dist(u,flag)<57))
    assert($('hold').disabled)
    box(group);assert(!$('hold').disabled)
    window.onkeydown({code:'KeyH'});assert(group.every(u=>u.hold))
    for(let i=0;i<79;i++)step(.025)
    assert(!academy.isOpen());step(.025);step(.025)
    assert(academy.isOpen());frame(1200)
    assert.deepEqual(affinity,trust);assert.equal(units.length,8)
    assert(camps.every(p=>p.owner===-1));assert(!daily.active()&&!campaign.active())
    if(me%2)$('meritExit').click();else $('meritPlay').click()
    assert(!academy.active());assert.equal(mode,me%2?'pick':'play')
    assert.equal(mapSeed,seed);assert.equal(mine().length,20);assert(!mine().some(u=>u.hold))
    assert.equal(time,0)
  }
  me=0;init(147);$('lessonStart').click();$('lessonAgain').click()
  assert(academy.active());window.onkeydown({code:'Escape'})
  assert(!academy.active());assert.equal(mode,'pick')
  console.log('Academy · box, flag order, reselection, Hold, all medals, restart and fresh game passed')
}
}
eval(code.split('go.disabled=true;')[0]+'const drawTerrain=paint;paint=()=>{};for(let t of teams)t.city=surface(40,40);('+checks+')();\n})()')
// Romantic lines belong to the fourth harbor scene or its follow-up.
// Confirm their exact placement and counts before checking every other line.
const tales=[0,1,2,3].map(i=>require('../src/tryst-'+i+'.json').zh)
const harborLines=[
 tales[0].dates[3].line,tales[0].dates[3].options[0].say,
 tales[3].dates[3].scene,tales[3].dates[3].options[1].say,
 ...[0,2,3].map(i=>tales[i].ordinary[2])
]
const datingCopy=/恋爱|亲爱的|挚爱|心动手账|我喜欢你|[♥❤♡]\s*[+\d'"]/g
for(const edition of ['desktop','mobile']){
 let page=fs.readFileSync(edition+'.html','utf8')
 assert(page.includes('tales='+JSON.stringify(tales).replaceAll('<','\\u003c')))
 const harborCopy=[
  ['#harbor .hv-progress span:first-child:before{content:"♡"','♡"',1],
  ["node('i','hv-dot',n===3?'♥':'◆')","♥'",2],
  ...harborLines.map((line,i)=>[JSON.stringify(line),i<3?'我喜欢你':'亲爱的',1])
 ]
 for(const [context,token,count] of harborCopy){
  assert.deepEqual(context.match(datingCopy),[token])
  const parts=page.split(context)
  assert.equal(parts.length-1,count,edition+' · '+context)
  page=parts.join('')
 }
 const oldCopy=page.match(datingCopy)
 assert(!oldCopy,edition+' still contains dating UI or dialogue: '+oldCopy?.[0])
}
console.log('Passed 32 story branches, 8 chancellor dispatches, 8 group chat choices, 16 personal endings, group ending, legacy gallery, ties, battle, resets and interface copy')
