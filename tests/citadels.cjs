function testCitadels(src,copy){
  const ok=(v,s)=>{if(!v)throw Error(s)}
  let waiting=[],draws=[],stack=0
  function count(...args){
    ok(args.every(x=>typeof x!=='number'||Number.isFinite(x)),'finite arguments')
    draws.push(args)
  }
  const g={translate:count,scale:count,beginPath:count,ellipse:count,fill:count,moveTo:count,lineTo:count,
    stroke:count,closePath:count,arc:count,clearRect:count,drawImage:count,fillRect:count,rotate:count,
    createRadialGradient(...args){count(...args);return {addColorStop:count}},
    save(){stack++},restore(){stack--;ok(stack>=0,'canvas stack')}}
  const tpl={content:{querySelector:q=>({getAttribute:()=>q.includes('"2"')?'':'asset.webp'})}}
  const teams=[0,1,2,3].map(i=>({i,name:'Realm',light:'#fff',hp:36,max:36,city:'legacy'+i}))
  const api={window:{},$:()=>tpl,mode:'play',time:10,cam:{k:.84},teams,me:1,
    Image:class{set src(path){this.naturalWidth=900;this.naturalHeight=920;waiting.push(this)}},
    surface:(w,h)=>({width:w,height:h,getContext:()=>g})}
  const art=new Function('api','with(api){'+src.replace('/* TEXT */',()=>JSON.stringify(copy))+'\n;return citadels}')(api)
  function show(i,visible){
    draws=[]
    art.render(teams[i],visible,g)
    ok(stack===0,'canvas state restored')
    ok(draws[0][1]===-71&&draws[0][2]===-109&&draws[0][3]===142&&draws[0][4]===126,'old castle bounds')
    return JSON.stringify(draws)
  }
  for(let i=0;i<4;i++)ok(show(i,true).includes('legacy'+i),'fallback')
  ok(waiting.length===3&&art.image(teams[2])==='legacy2','missing asset')
  waiting[0].onload();waiting[1].onload();waiting[2].onerror()
  ok(art.image(teams[0]).width===456&&art.image(teams[3])==='legacy3','load and recover')
  ok(waiting.length===3,'one load per realm')
  for(const zoom of [.42,.55,.85,1,1.96]){
    api.cam.k=zoom
    for(let i=0;i<4;i++){
      api.me=(i+1)%4
      const t=teams[i]
      Object.assign(t,{hp:36,flash:0,ready:0})
      art.update()
      const full=show(i,false),observed=show(i,true)
      Object.assign(t,{hp:8,flash:.12,ready:24});art.update()
      const burning=show(i,true)
      ok(burning!==observed,'damage visible')
      ok(show(i,false)===full,'fog does not disclose damage')
      t.hp=36;t.flash=0;art.update()
      ok(show(i,true)===observed,'enemy has no skill ring or repair leak')
      api.me=i;art.reset();t.ready=0;art.update()
      const ready=show(i,true)
      t.ready=api.time+60;art.update()
      const cooldown=show(i,true)
      ok(i===0?ready===cooldown:ready!==cooldown,'passive or active')
      t.hp=8;art.update();show(i,true);t.hp=36;art.update()
      ok(show(i,true)!==cooldown,'own repair')
      api.time+=3;art.update();show(i,true)
      t.hp=0;t.flash=.15;art.update()
      const destroyed=show(i,false)
      t.hp=36;t.flash=0;art.update()
      ok(destroyed===show(i,false),'hidden ruins match intact city')
    }
  }
}
const read=file=>require('node:fs').readFileSync('src/'+file,'utf8').replace(/^\uFEFF/,'')
const source=read('citadel-art.js')+'\n'+read('citadels.js')
for(const lang of ['en','zh'])testCitadels(source,JSON.parse(read('citadel-ui.json'))[lang])
console.log('Capital landmarks verified')
