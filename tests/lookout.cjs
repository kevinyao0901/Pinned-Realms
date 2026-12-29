function testBearingBook(source){
  const {makeBearingBook,followColumn}=new Function(source+'\nreturn {makeBearingBook,followColumn}')()
  const ok=(v,msg)=>{if(!v)throw Error(msg)}
  const home={x:500,y:500,key:'c',home:true},post={x:1200,y:1000,key:'p',home:false}
  const march=(r,angle=0,side=1,n=5,p=home,base=side*10)=>Array.from({length:n},(_,j)=>{
    const a=angle+.013*(j-n/2)
    return {id:base+j,side,x:p.x+r*Math.sin(a),y:p.y-r*Math.cos(a)}
  })
  function feed(b,at,n=4,sites=[home,post],now=0){
    let r
    for(let j=0;j<n;j++)r=b.sample(now+j*.2,at(j),sites)
    return r
  }
  const b=makeBearingBook()
  for(const speed of [28,40,68,78,92,102])for(let direction=0;direction<8;direction++){
    b.clear()
    const list=feed(b,j=>march(198-j*speed*.2,direction*Math.PI/4))
    ok(list.length===1&&list[0].dir===direction,'eight bearings')
    ok(list[0].n===5&&Math.abs(list[0].eta-((198-.6*speed-44)/speed))<.01,'time to gate')
  }
  b.clear()
  ok(!feed(b,j=>march(193-j*13,0,1,3),6).length,'lone scouts')
  b.clear()
  ok(!feed(b,j=>march(194-j*14,0,1,2).concat(march(196-j*14,0,2,3))).length,'separate realms')
  b.clear()
  ok(!feed(b,j=>march(170-j*12,0,1,2).concat(march(170-j*12,Math.PI,1,3,home,99))).length,'opposite approaches')
  b.clear()
  ok(feed(b,j=>march(204-j*12,Math.PI/8)).length===1,'sector boundary')
  b.clear()
  ok(!feed(b,j=>march(90+j*13)).length,'retreat')
  b.clear()
  ok(!feed(b,j=>march(193)).length,'idle')
  b.clear()
  ok(!feed(b,j=>march(193-j*12).map(p=>({...p,x:p.x+160}))).length,'passing at distance')
  b.clear()
  ok(!feed(b,j=>march(193-j*12,0,4)).length,'neutral')
  b.clear()
  ok(!feed(b,j=>Array(5).fill(march(193-j*12)[0])).length,'no duplicate sightings')
  b.clear()
  const column=feed(b,j=>march(193-j*12))[0]
  ok(column&&b.read()[0]===column,'tracked')
  ok(!b.sample(.8,[],[home]).length,'lost in fog')
  ok(!b.sample(1,march(139),[home]).length&&!b.sample(1.2,march(125),[home]).length,'no history through fog')
  ok(!b.sample(4,march(119),[home]).length,'gap')
  ok(!b.sample(0,march(116),[home]).length,'restart')
  b.clear()
  const p=feed(b,j=>march(141-j*14,0,2,5,post))[0]
  ok(p&&p.site===post&&p.n===5,'outpost')
  ok(!b.sample(.8,march(86,0,2,5,post),[home]).length,'outpost lost')
  const at=followColumn(column,0)
  let answer=''
  for(let j=1;j<8&&!answer;j++)answer=at.sample(j*.2,march(122+j*9),[home])
  ok(answer==='feint','witnessed retreat')
  const fog=followColumn(column,0)
  ok(!fog.sample(.2,[],[home])&&!fog.sample(.4,[],[home])&&fog.sample(.6,[],[home])==='end','lost contact is not a feint')
  for(const row of [column,p]){
    const f=followColumn(row,0)
    const site=row.site
    ok(!f.sample(.2,march(42,0,row.side,5,site),[site]),'at gate')
    let result
    for(let j=2;j<=23&&!result;j++)result=f.sample(j*.2,[],[site])
    ok(result===(site.home?'city':'post'),'defence confirmed')
    ok(followColumn(row,0).sample(.2,[],[])==='end','cannot celebrate lost asset')
  }
}
function checkLookoutPanel(src,ui,letters){
  const ok=(cond,message)=>{if(!cond)throw Error(message)}
  let balance=0
  function checkFinite(...ns){if(ns.some(n=>!Number.isFinite(n)))throw Error('invalid coordinate')}
  const ctx={save(){balance++},restore(){balance--;ok(balance>=0,'save before restore')},
    translate:checkFinite,scale:checkFinite,rotate:checkFinite,moveTo:checkFinite,lineTo:checkFinite,
    arc:checkFinite,ellipse:checkFinite,beginPath(){},closePath(){},fill(){},stroke(){},clearRect:checkFinite,
    createLinearGradient(...args){checkFinite(...args);return {addColorStop(){}}}}
  class Node{
    constructor(tag){this.tagName=tag;this.list=[];this.style={setProperty(){}};this.textContent=''}
    append(...a){this.list.push(...a)}
    prepend(a){this.list.unshift(a)}
    all(cls){return (this.className===cls?[this]:[]).concat(...this.list.map(x=>x.all(cls)))}
    getContext(){return ctx}
    focus(){}
    setAttribute(){}
    click(){if(!this.disabled)this.onclick?.()}
  }
  function fixture(pref='1'){
    const paused=new Node('button'),events=[],messages=[],pending=[],detail=new Node('div')
    const storage={getItem:()=>pref,setItem:(_,s)=>{pref=s}}
    const back=new Node('button'),clock={textContent:'02:05'}
    const $=k=>({pause:paused,detail,back,clock})[k]
    const panel={open:false,close(){this.open=false}},show=()=>{panel.open=true;detail.list=[]}
    paused.onclick=show
    const api={
      document:{createElement:k=>new Node(k),hidden:false},window:{},localStorage:storage,$,panel,
      teams:[0,1,2,3].map(i=>({x:500+900*i,y:500,name:'Realm '+i,hp:35,i,light:'#fff'})),
      units:[],camps:[],time:0,aim:null,me:0,mode:'play',story:{open:false},unread:0,
      broadcasts:[],plot:true,academy:{active:()=>false},daily:{active:()=>false},campaign:{active:()=>false},
      marchBook:{isOpen:()=>false},chronicle:{isOpen:()=>false,event:(...args)=>events.push(args)},
      watch:{sprint:u=>u.returning},parley:{friends:(_,team)=>team===2},say:s=>messages.push(s),
      eyes:()=>[],sees:p=>!p.hidden,requestAnimationFrame:fn=>pending.push(fn),
      surface:()=>new Node('canvas'),avatar:()=>new Node('img'),
      clearFieldInput(){},c:ctx,cam:{k:1},show,
      mine:()=>api.units.filter(u=>!u.team),dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),
      selected:[],order:(group,dest)=>api.orderSent={group,dest},hold:u=>u.hold=true,hud(){},
      focusField:target=>api.focus=target,fx:[]
    }
    const book=new Function('api','with(api){'+src
      .replace('/* TEXT */',()=>JSON.stringify(ui))
      .replace('/* STORY */',()=>JSON.stringify(letters))+'\n;return lookout}')(api)
    function enemy(team,n,hidden=false){
      for(let j=0;j<n;j++)api.units.push({team,hp:1,x:497+j,y:288,hidden})
    }
    function tick(n){
      for(let j=0;j<n;j++){
        api.time+=.22
        for(const u of api.units)if(u.team)u.y+=14
        book.update();book.draw(api.time*1000)
      }
    }
    return {book,events,pending,messages,api,paused,detail,enemy,tick,pref:()=>pref}
  }
  const f=fixture('2')
  f.enemy(1,3);f.enemy(2,9);f.enemy(3,9,true);f.enemy(4,5);f.tick(4)
  ok(!f.pending.length&&!f.events.length&&!f.messages.length,'scouts, ally, fog, neutrals')
  f.enemy(1,5);f.tick(4)
  ok(f.pending.length===1&&f.events.length===1&&!f.api.panel.open,'one deferred pause')
  f.book.reset();f.pending.shift()()
  ok(!f.api.panel.open,'stale callback')
  const game=fixture('1')
  game.enemy(3,5)
  game.tick(4)
  ok(!game.pending.length&&game.messages.length===1,'no automatic pause on default')
  game.paused.click();game.detail.all('look-alert')[0].click()
  const actions=game.detail.all('look-orders')[0].list
  ok(actions[1].disabled&&actions[2].disabled,'empty candidate groups')
  actions[0].click();ok(game.api.focus.x===500&&!game.api.panel.open,'locate')
  for(const act of [1,2]){
    const g=fixture('2')
    g.enemy(1,8)
    const ally=(dx,extra={})=>({team:0,hp:2,x:500+dx,y:500,...extra})
    const line=Array.from({length:9},(_,i)=>ally(124+i*15))
    const exclude=[ally(82,{hold:true}),ally(82,{returning:true}),ally(82,{mail:0}),ally(82,{lock:8}),ally(690),ally(2,{hp:0}),ally(120,{hp:0})]
    const sentry=ally(42)
    g.api.units.push(...exclude,...line,sentry)
    g.api.selected=[sentry,...line]
    g.tick(4);g.pending.shift()()
    ok(g.api.panel.open&&!g.api.orderSent,'player chooses')
    const options=g.detail.all('look-orders')[0].list
    ok(options[1].textContent.endsWith('×1')&&options[2].textContent.endsWith('×6'),'accurate available counts')
    options[act].click()
    ok(!g.api.panel.open&&g.api.fx.length===1,'resumes')
    if(act===1)ok(sentry.hold&&!line.some(u=>u.hold)&&g.api.selected.length===9,'hold nearby')
    else ok(g.api.orderSent.group.every((u,j)=>u===line[j])&&g.api.selected.length===4&&!sentry.hold,'nearest eligible only')
    g.tick(3);ok(!g.pending.length,'pause cooldown')
    g.book.settings(g.detail)
    g.detail.all('look-switch').at(-1).list[0].click()
    ok(g.pref()==='0','disable')
  }
  for(const sub of ['academy','daily','campaign']){
    const g=fixture('2');g.api[sub].active=()=>true;g.enemy(1,8);g.tick(5)
    ok(!g.pending.length&&!g.events.length&&!g.messages.length,'excluded mode '+sub)
  }
  ok(balance===0,'balanced canvas state')
}
const read=file=>require('node:fs').readFileSync('src/'+file,'utf8').replace(/^\uFEFF/,'')
testBearingBook(read('approach.js'))
const src=['approach.js','vane.js','lookout.js'].map(read).join('\n')
for(const lang of ['en','zh'])checkLookoutPanel(src,JSON.parse(read('lookout-ui.json'))[lang],JSON.parse(read('lookout-letters.json'))[lang])
console.log('Lookout verified')
