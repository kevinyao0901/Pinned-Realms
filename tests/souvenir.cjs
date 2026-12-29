const fs=require('node:fs'),path=require('node:path')
const read=file=>fs.readFileSync(path.join(__dirname,'../src/',file),'utf8')
const paint=Function(['muster-pawn.js','cup-art.js','poster.js'].map(read).join('\n')+'\nreturn drawRealmPoster')()
const data=JSON.parse(read('muster-ui.json'))
const cupWords=JSON.parse(read('league-ui.json'))
const rules=Function(read('league-rule.js')+'\nreturn leagueRules()')()
function testPosters(paint,labels,quotes,advisers){
  let depth=0,words=[],calls=0
  const ok=(p,m)=>{if(!p)throw Error(m)}
  const brush=new Proxy({
    save(){depth++},restore(){ok(--depth>=0,'restore')},
    measureText(t){return {width:Array.from(t).reduce((s,c)=>s+(c.charCodeAt(0)>255?30:17),0)}},
    fillText(text,x,y,cap){
      ok(typeof text==='string'&&text&&!text.includes('undefined')&&cap>0&&x>0&&y>0&&x<1080&&y<1440,'poster text')
      words.push(text)
    },
    fillRect(x,y,w,h){ok([x,y,w,h].every(Number.isFinite),'bad placement')}
  },{get:(o,k)=>o[k]||((...args)=>{
    calls++;ok(args.every(a=>typeof a!=='number'||Number.isFinite(a)),'nonfinite geometry')
    return {addColorStop(){}}
  })})
  let total=0
  for(const lang of ['en','zh'])for(let hero=0;hero<4;hero++){
    for(const slot of [0,1,2,3,4,5,6]){
      const cup=slot<4||slot===6
      const pack=advisers.map((_,id)=>[0,0,slot===6?20:40-10*((id+slot)%4),1,5,1])
      const rows=rules.standings([pack,pack,pack])
      if(slot===6)ok(rows.every(row=>row.rank===1&&row.score===15),'shared first place')
      const detail=cup?{rows,seed:2147483645}:{attempts:slot===4?3:999}
      const tip=quotes[lang][hero][hero%2?'loss':'win']
      words=[];calls=0;paint(brush,cup?cupWords[lang].poster:labels[lang],hero,detail,tip,advisers)
      if(cup)ok(words.includes(cupWords[lang].poster.dispatch),'league heading')
      if(slot===6)ok(words.some(t=>t.includes(cupWords[lang].poster.won)),'tied champions')
      ok(depth===0&&calls>10,'balanced drawing')
      ok(words.some(t=>t.includes(advisers[hero]))&&words.some(t=>t.includes('Pinned-Realms/')),'name and game address')
      ok(!cup||words.some(t=>t.includes('2147483645')),'map')
      total++
    }
  }
  return total
}
console.log('Scorecards checked',testPosters(paint,{en:data.en.poster,zh:data.zh.poster},JSON.parse(read('league-lines.json')),['DeepSeek','GPT','Claude','Gemini']))
