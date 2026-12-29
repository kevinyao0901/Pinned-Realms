// Offline daily issue and local scores. Only an integer day and four scores
// are stored. Pass the day from the start of the match to record(), even if
// midnight has passed before the results screen opens.
const dayBook=(()=>{
  const key='ModelWars.daybook.v1',days=new Map(),span=86400000
  const validDay=d=>Number.isInteger(d)&&Math.abs(d)<=100000000
  const validScore=n=>Number.isInteger(n)&&n>=0&&n<=3
  let lastRead=null
  function issue(ms=Date.now()){
    const day=Math.floor((ms+8*3600000)/span)
    const date=new Date(day*span).toISOString().split('T')[0]
    // Mix adjacent days before feeding the terrain and weather generator.
    let x=(day+0x9e3779b9)|0
    x=Math.imul(x^(x>>>16),0x7feb352d)
    x=Math.imul(x^(x>>>15),0x846ca68b)
    const seed=1+((x^(x>>>16))>>>0)%2147483645
    return {day,date,seed,task:(day%3+3)%3}
  }
  function row(day){
    if(!days.has(day))days.set(day,[0,0,0,0])
    return days.get(day)
  }
  function trim(){
    const cutoff=Math.max(...days.keys())-13
    for(const d of days.keys())if(d<cutoff)days.delete(d)
  }
  function merge(text){
    if(typeof text!=='string'||text.length>1024)return false
    let rows
    try{rows=JSON.parse(text)}catch{return false}
    if(!Array.isArray(rows)||rows.length>14)return false
    for(const entry of rows){
      if(!Array.isArray(entry)||entry.length!==5||!validDay(entry[0])||!entry.slice(1).every(validScore))continue
      const scores=row(entry[0])
      for(let i=0;i<4;i++)scores[i]=Math.max(scores[i],entry[i+1])
    }
    trim()
    return true
  }
  function refresh(){
    let text
    try{text=localStorage.getItem(key)??null}catch{return undefined}
    if(text!==lastRead){merge(text);lastRead=text}
    return text
  }
  function persist(current){
    // Never replace unreadable storage with a partial in-memory copy.
    if(current===undefined)return false
    const rows=[...days].sort((a,b)=>a[0]-b[0]).map(([d,s])=>[d,...s])
    const text=JSON.stringify(rows)
    if(text===current)return true
    try{localStorage.setItem(key,text);lastRead=text;return true}catch{return false}
  }
  function best(day,hero){
    if(!validDay(day)||!validScore(hero))return 0
    refresh()
    return days.get(day)?.[hero]??0
  }
  function record(day,hero,stars){
    if(!validDay(day)||!validScore(hero)||!validScore(stars))return false
    const current=refresh(),scores=row(day)
    scores[hero]=Math.max(scores[hero],stars)
    trim()
    return days.has(day)&&persist(current)
  }
  function week(day){
    refresh()
    return Array.from({length:7},(_,i)=>{
      const scores=validDay(day)&&days.get(day-6+i)
      return scores?Math.max(...scores):0
    })
  }
  // Two simultaneous read/modify/write cycles may race. A storage event
  // carries the other tab's snapshot even if a later write superseded it.
  // Canonical ordering makes the merge idempotent and stops event echoes.
  globalThis.addEventListener?.('storage',e=>{
    if(e.key!==key||!e.newValue)return
    try{if(e.storageArea&&e.storageArea!==localStorage)return}catch{return}
    if(!merge(e.newValue))return
    const current=refresh()
    if(typeof current==='string')persist(current)
  })
  return {issue,best,record,week}
})()
