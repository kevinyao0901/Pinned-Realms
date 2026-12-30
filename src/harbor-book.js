// One independent story per model. A date is not a cleared campaign.
function harborBook(hero,storage,hasLetter=()=>false){
  const key='ModelWars.Riverside.v1.'+hero
  const int=(v,max)=>Number.isSafeInteger(v)&&v>=0&&v<=max
  const clean=()=>({turns:[],pending:null,archive:[null,null]})
  const validRecord=r=>r&&int(r.answer,1)&&int(r.users,100000)&&typeof r.won==='boolean'&&
    (r.camp===undefined||int(r.camp,1))&&int(r.posts,100)&&int(r.held,1000)&&int(r.crown,1000)&&typeof r.aid==='boolean'
  const validSave=s=>s&&Array.isArray(s.turns)&&s.turns.length<=3&&s.turns.every(validRecord)&&
    (s.pending===null||s.turns.length<3&&int(s.pending,1))&&Array.isArray(s.archive)&&s.archive.length===2&&
    s.archive.every(r=>r===null||Array.isArray(r)&&r.length===3&&r.every(validRecord))
  let state=clean(),persistent=true,raw=null,stale=false
  function read(){
    try{raw=storage().getItem(key)}catch{persistent=false;return}
    if(raw==null)return
    try{
      const stored=JSON.parse(raw)
      if(validSave(stored)){state=stored;return}
    }catch{}
    // Preserve damaged progress before allowing a new run to repair it.
    try{
      const backup=key+'.damaged'
      const disk=storage()
      if(disk.getItem(backup)!==raw)disk.setItem(backup,raw)
    }catch{persistent=false}
  }
  read()
  function save(next){
    if(stale||!validSave(next))return false
    if(persistent)try{
      const disk=storage()
      if(disk.getItem(key)!==raw){stale=true;return false}
      const text=JSON.stringify(next)
      disk.setItem(key,text);raw=text
    }catch{persistent=false}
    state=next
    return true
  }
  function affinity(turns=state.turns){
    return turns.reduce((n,r)=>n+12+(r.answer===0?7:3)+(r.posts>0?2:0)+(r.held>=15?2:0)+(r.crown>=8?2:0),22)
  }
  // Two affectionate epilogues. Shared commitments can outweigh bold words.
  const ending=(turns=state.turns)=>affinity(turns)>=80?0:1
  function answer(choice){
    if(state.pending!==null||state.turns.length>=3||!int(choice,1))return false
    return save({...state,pending:choice})
  }
  function camp(choice){
    const n=state.turns.length
    if(state.pending!==null||n<1||n>2||!int(choice,1)||state.turns[n-1].camp!==undefined)return false
    const turns=state.turns.slice()
    turns[n-1]={...turns[n-1],camp:choice}
    return save({...state,turns})
  }
  // Album slots can retain an older run with a private letter. A new
  // camp illustration must survive even if that slot is never replaced.
  const hasCamp=()=>state.campArt===true||[state.turns,...state.archive].some(rows=>rows?.some(r=>r.camp!==undefined))
  const unlocked=()=>hasCamp()?{campArt:true}:{}
  function settle(stats,won,aid){
    if(state.pending===null||state.turns.length>=3)return false
    const entry={answer:state.pending,users:stats.users[hero],won,posts:stats.posts,
      held:Math.floor(stats.held),crown:Math.floor(stats.crown),aid}
    const turns=state.turns.concat(entry),archive=state.archive.slice()
    if(turns.length===3){
      const slot=ending(turns)
      // The current run keeps its own results. Replaying a branch without
      // the extra letter must not overwrite an album entry that earned it.
      if(!archive[slot]||!hasLetter(archive[slot])||hasLetter(turns))archive[slot]=turns
    }
    return save({turns,pending:null,archive,...unlocked()})
  }
  return {answer,camp,hasCamp,settle,affinity,ending,view:()=>state,persistent:()=>persistent,stale:()=>stale,
    replay:()=>state.turns.length===3&&save({...clean(),archive:state.archive,...unlocked()})}
}
