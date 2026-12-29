const fs=require('fs'),{createCanvas,Image}=require('@napi-rs/canvas'),assert=require('node:assert/strict')
const file='Pinned-Desktop'
const html=fs.readFileSync('dist/'+file+'.html','utf8')
let next
const noop=()=>{},els={},el=()=>({children:[],classList:{toggle:noop},style:{setProperty:noop},append(...nodes){this.children.push(...nodes)},replaceChildren(...items){this.children=items},prepend(n){this.children.unshift(n)},insertAdjacentHTML:noop,insertBefore:noop,querySelector:()=>({}),click(){if(!this.disabled)this.onclick()},showModal(){if(this.open)throw Error('already open');this.open=true},close(){this.open=false}})
let canv=(w,h)=>Object.assign(createCanvas(w,h),{style:{},setPointerCapture:noop,setAttribute:noop,getBoundingClientRect(){return {left:0,top:0,width:w,height:h}}})
global.document={getElementById:id=>els[id]??=el(),createElement:k=>k=='canvas'?canv(1,1):el()}
global.Image=Image;global.window=global;global.requestAnimationFrame=f=>next=f
els.map=canv(1000,480);els.portrait=canv(400,400);els.mini=canv(400,192)
for(let m of html.matchAll(/id="((?:asset|ending)\d)" src="([^"]+)"/g))els[m[1]]={src:m[2]}
assert.equal(Object.keys(els).filter(k=>/^(asset|ending)/.test(k)).length,13)
let code=html.split('<script>')[1].split('</script>')[0]

const checks=()=>{
let sr=71; Math.random=()=>((sr=sr*16807%2147483647)/2147483647)
const press=i=>$('options').children[i].click()
for(let i=0;i<4;i++)for(let mask=0;mask<8;mask++){
 init();me=i;$('plot').checked=true;go.click()
 assert.equal(affinity[i],24);press(mask&1);time=26;step(.01)
 assert.equal(chapter,2);assert.equal($('options').children.length,3);press(mask%3)
 assert.notEqual(guest,i);press((mask>>1)&1);assert.equal(agreed,!(mask&2))
 time=53;step(.01);assert.equal(chapter,3);press(mask>>2);press(0);assert(!story.open)
 let lead=rankings()[0],w=mask<4
 mode='end';endStory(w,'test');if(story.open)press(0)
 assert.equal($('still').src,art(lead+(w?0:4)))
 assert.equal(currentKind,affinity[lead]>=60?'love':'friend');panel.close()
}
for(let i=0;i<4;i++)for(let score of [59,60])for(let w of [0,1]){
 init();me=(i+1)%4;go.click();press(0);affinity[i]=score;mode='end';endStory(!!w,'')
 assert(panel.open);assert.equal(currentKind,score===60?'love':'friend')
 assert.equal($('still').src,art(i+(w?0:4)));panel.close()
}
init();go.click();press(0);affinity=[35,35,35,35];camps[0].owner=me;camps[1].owner=me;throneSeconds=11.99;recordProgress(0);assert(!secretReady)
throneSeconds=12;recordProgress(0);assert(secretReady);const copy=[...affinity];recordProgress(0);assert.deepEqual(affinity,copy)
mode='end';endStory(true,'');press(1);press(0);assert.equal($('still').src,art(8));panel.close()
assert.equal(unlocked.size,9)
init();$('plot').checked=false;go.click();assert(!secretReady);assert.equal(ledger.length,1)
let [a,b]=mine(),v=mine((me+1)%4)[0];units=[a,b,v]
for(let [u,x] of [[a,-25],[b,25],[v,0]])Object.assign(u,{x:mid.x+x,y:mid.y,hp:4,cd:0})
groupUnits();hold(a,true);act(a,1.99);assert(!met.has('guard'));act(a,.02);assert(met.has('guard'));assert(met.has('flank'))
let pass=passes[0];pass.hp=1;a.cd=0;strike(a,pass,[]);assert(met.has('pass0'));assert(!blocked(pass.x,pass.y))
$('bonds').click();assert(panel.open);panel.close()
mode='end';affinity=[22,25,25,21];endStory(false,'tie');assert.equal($('options').children.length,2);press(1);assert.equal($('still').src,art(6));panel.close()
init();me=1;go.click();assert.equal(affinity[1],24)
console.log('Passed 32 story branches, 16 personal endings, group ending, ties, battle and resets')
}
eval(code.split('go.disabled=true;')[0]+'paint=()=>{};for(let t of teams)t.city=surface(40,40);('+checks+')();\n})()')
