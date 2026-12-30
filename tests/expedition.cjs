// Exercise the assembled bilingual story screens and combat callbacks with a small DOM.
const fs=require('fs'),assert=require('node:assert/strict'),{createCanvas,Image}=require('@napi-rs/canvas')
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
const run=()=>{
  const room=$('harbor'),tree=e=>[e,...(e.children||[]).flatMap(tree)],get=(cls,root=room)=>tree(root).filter(e=>e.className?.split(' ').includes(cls))
  const tap=(cls,i=0,root=room)=>{const b=get(cls,root)[i];assert(b,'missing '+cls+' on '+room.dataset.page);b.click()}
  const stage=key=>{assert(room.open);assert.equal(room.dataset.page,key)}
  room.clientWidth=mobile?390:1280;room.clientHeight=mobile?844:720
  for(let i=0;i<4;i++){
    init(208+i);me=i
    $('harborEntry').click();stage('landing')
    if(i===0){
      get('hv-nav')[0].children[0].click();stage('gallery')
      assert(get('hv-nights')[0].children.every(b=>b.disabled))
      tap('hv-see');stage('picture')
      for(let k=0;k<5;k++){assert(Number(room.dataset.art)<4);tap('hv-turn',1)}
      tap('hv-return');stage('gallery');room.oncancel({preventDefault:noop})
    }
    tap('hv-primary')
    for(let leg=0;leg<3;leg++){
      stage('talk');tap('hv-choice',leg%2);stage('reply');tap('hv-primary')
      stage('brief');tap('hv-primary')
      assert.equal(mode,'play');assert(!room.open);assert.equal(harbor.rivals().leg,leg)
      assert.equal(mine().length,(i===0?26:20)+(leg===1?4:0));assert.equal(teams[i].hp,i===1?44:36)
      if(leg===2)assert.equal(sights.filter(p=>p.team===i&&p.end===(i===3?28:8)).length,3)
      assert.equal(riverWatch.positions().length,4)
      const ribbon=$('headerbar').siblings[0]
      const selection=selected.slice()
      tap('hv-plan',0,ribbon);stage('tandem')
      get('hv-row')[0].children[leg%2].click()
      assert(!room.open);assert.deepEqual(selected,selection)
      tap('hv-plan',0,ribbon);stage('tandem')
      room.oncancel({preventDefault:noop});assert(!room.open)
      tap('hv-plan',0,ribbon);stage('tandem');tap('hv-strategy',leg%2)
      assert.deepEqual(selected,selection)
      tap('hv-plan',0,ribbon);stage('tandem');assert(!get('hv-strategy').length)
      room.oncancel({preventDefault:noop})
      camps[0].owner=camps[1].owner=me
      for(let j=0;j<6;j++)step(.025)
      assert(harbor.rivals().users[me]>0||leg>0)
      harbor.tick(4,teams,false);hud()
      if(i===0&&leg!==1)assert.equal(get('hv-plan-badge',ribbon)[0].textContent,'✓ +12')
      harbor.tick(.01,leg===0?[teams[i]]:[teams[(i+1)%4]],true)
      assert(!harbor.active());assert.equal(riverWatch.positions().length,0)
      if(leg<2){
        stage('report');tap('hv-fire');stage('camp')
        room.oncancel({preventDefault:noop});stage('report')
        tap('hv-fire');tap('hv-camp-pick',leg);stage('camp')
        assert.equal(room.dataset.art,String(16+i))
        tap('hv-see');stage('picture');tap('hv-zoom');tap('hv-turn',1)
        tap('hv-return');stage('camp')
        assert.equal(get('hv-camp-pick').length,0)
        room.oncancel({preventDefault:noop});stage('report')
        tap('hv-fire');assert.equal(get('hv-camp-pick').length,0)
        tap('hv-primary')
      }
      else {stage('cinema');tap('hv-primary');stage('ending');room.oncancel({preventDefault:noop})}
    }
    get('hv-nav')[0].children[0].click();stage('gallery')
    const savedNights=get('hv-nights')[0].children
    assert.equal(savedNights.filter(b=>!b.disabled).length,i+1)
    savedNights[i].click();stage('picture');assert.equal(room.dataset.art,String(16+i))
    tap('hv-return');room.oncancel({preventDefault:noop})
    const state=JSON.parse(data.get('ModelWars.Riverside.v1.'+i))
    assert.deepEqual(state.turns.slice(0,2).map(r=>r.camp),[0,1]);assert.equal(state.turns.length,3);assert(state.archive.some(Boolean))
    room.oncancel({preventDefault:noop})
  }
  console.log('Twelve story battles from conversation to gallery passed',mobile?'mobile':'desktop',en?'EN':'ZH')
}
eval(code+'\npaint=()=>{};for(let t of teams)t.city=surface(40,40);('+run+')()\n})()')
