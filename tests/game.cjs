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
const noop=()=>{},els={},el=()=>({children:[],classList:{toggle:noop},style:{setProperty:noop},append(...nodes){this.children.push(...nodes)},replaceChildren(...items){this.children=items},prepend(n){this.children.unshift(n)},insertAdjacentHTML:noop,insertBefore:noop,querySelector:()=>({}),click(){if(!this.disabled)this.onclick()},showModal(){if(this.open)throw Error('already open');this.open=true},close(){this.open=false}})
let canv=(w,h)=>Object.assign(createCanvas(w,h),{style:{},setPointerCapture:noop,setAttribute:noop,getBoundingClientRect(){return {left:0,top:0,width:w,height:h}}})
global.document={getElementById:id=>els[id]??=el(),createElement:k=>k=='canvas'?canv(1,1):el()}
global.Image=Image;global.window=global;global.requestAnimationFrame=f=>next=f
els.map=canv(1000,480);els.portrait=canv(400,400);els.mini=canv(400,192)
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
}
eval(code.split('go.disabled=true;')[0]+'paint=()=>{};for(let t of teams)t.city=surface(40,40);('+checks+')();\n})()')
for(const edition of ['desktop','mobile']){
 const page=fs.readFileSync(edition+'.html','utf8')
 const oldCopy=page.match(/恋爱|亲爱的|挚爱|心动手账|我喜欢你|[♥❤♡]\s*[+\d'"]/)
 assert(!oldCopy,edition+' still contains dating UI or dialogue: '+oldCopy?.[0])
}
console.log('Passed 32 story branches, 8 chancellor dispatches, 8 group chat choices, 16 personal endings, group ending, legacy gallery, ties, battle, resets and interface copy')
