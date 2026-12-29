// Focused state checks. No rendering, assets or running battle required.
const read=name=>require('node:fs').readFileSync('src/'+name,'utf8')
function exerciseEdict(source,ui,stories){
  const nodes={},noop=()=>{}
  function node(){return {children:[],setAttribute:noop,append(...els){this.children.push(...els)},getContext(){return {clearRect:noop,save:noop,scale:noop,restore:noop}},close(){this.open=false}}}
  const $=key=>nodes[key]??=node()
  const panel=$('panel'),active=()=>false,mode='play',campaign={active},daily={active},academy={active},aim=false
  const document={createElement:node},window={},avatar=node,surface=node,clearFieldInput=noop,drawEdictArt=noop,say=noop,hud=noop
  const posts=new Set(),teams=stories.map((s,i)=>({hp:36,i,name:'City '+i}))
  let time=0,plot=true,me=0,trust=0
  function bond(i,n){if(i===me)trust+=n}
  function show(){panel.open=true;$('detail').children=[]}
  const edict=eval(source.replace('/* TEXT */',()=>JSON.stringify(ui)).replace('/* STORY */',()=>JSON.stringify(stories))+'\n;decrees')
  const ok=(flag,msg)=>{if(!flag)throw new Error(msg)}
  for(me=0;me<4;me++){
    for(let seal=0;seal<3;seal++){
      edict.reset();posts.clear();time=44;trust=0
      edict.open();ok(!panel.open,'too early')
      if(me%2)posts.add({});else time=45
      edict.sync();ok(!$('edictOpen').hidden,'unlock')
      edict.open();ok(panel.open,'menu')
      const [speaker,buttons,,,confirm]=$('detail').children[0].children
      ok(confirm.disabled,'must confirm')
      buttons.children[seal].onclick()
      ok(!confirm.disabled&&trust===0,'preview')
      confirm.onclick();confirm.onclick()
      ok(!panel.open&&trust===4,'ratify once')
      ok(edict.road(me)===(seal===0?91.8:78.2)&&edict.road(4)===78.2,'road')
      ok(edict.range(me)===(seal===1?180:142)&&edict.range(4)===142,'range')
      ok(edict.repair(teams[me])===(seal===2?1:2)&&edict.repair({i:4})===2,'repair')
      ok(edict.epilogue().includes(stories[me].choices[seal].echo),'epilogue')
      edict.reset();ok(!edict.epilogue()&&edict.range(me)===142&&edict.road(me)===78.2,'reset')
    }
  }
}
for(const lang of ['en','zh']){
  exerciseEdict(read('edicts.js'),JSON.parse(read('edict-ui.json'))[lang],JSON.parse(read('edicts.json'))[lang])
  console.log(lang,'Royal edicts · 12 branches')
}
