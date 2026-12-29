const fs=require('node:fs'),path=require('node:path')
const [plan,paint]=Function(fs.readFileSync(path.join(__dirname,'../src/river-scene.js'),'utf8')+'\nreturn [makeRiverScene,drawRiverScene]')()
function checkRiverScene(makeRiverScene,drawRiverScene){
  function check(ok,str){if(!ok)throw Error(str)}
  const river=y=>1110+Math.sin(y/530)*60,wet=(x,y)=>Math.abs(x-river(y))<50
  const bridges=[420,1250,1750]
  const scene=seed=>makeRiverScene(seed,2400,river,wet,bridges,50)
  const sample=scene(375)
  check(JSON.stringify(sample)===JSON.stringify(scene(375)),'scenery must be stable')
  check(JSON.stringify(sample)!==JSON.stringify(scene(376)),'change locations with map')
  const ink={depth:0,count:0,save(){this.depth++},restore(){this.depth--;check(this.depth>=0,'context restore')}}
  const g=new Proxy(ink,{get(t,k){if(k in t)return t[k];return (...v)=>{t.count++;check(v.every(Number.isFinite),'drawing command must be finite')}}})
  let views=0,birds=0,strokes=0
  for(const seed of [1,60,44205,20261230,2147483644]){
    const data=scene(seed)
    birds+=data.birds.length
    for(const p of data.ripples)check(bridges.every(b=>Math.abs(p.y-b)>51)&&wet(p.x,p.y),'water highlights')
    for(const p of data.banks)check(bridges.every(b=>Math.abs(p.y-b)>100)&&!wet(p.x,p.y)&&wet(p.x-4*p.side,p.y),'reeds')
    for(const p of data.birds)check(bridges.every(b=>Math.abs(p.y-b)>170)&&wet(p.x,p.y),'quieter pools')
    for(const k of [.25,.5,.75,1.45]){
      for(const raining of [true,false]){
        for(const still of [true,false]){
          g.count=0
          drawRiverScene(g,data,{x:800,y:50,k,w:1024,h:768},68.36,raining,still)
          check(ink.depth===0&&g.count>0,'paint and restore')
          strokes+=g.count;views++
          g.count=0
          drawRiverScene(g,data,{x:2800,y:50,k,w:390,h:640},66,raining,still)
          check(g.count===0&&ink.depth===0,'offscreen')
        }
      }
    }
  }
  check(birds>0,'wildlife')
  return {views,birds,strokes}
}
console.log('Rivers checked',checkRiverScene(plan,paint))
