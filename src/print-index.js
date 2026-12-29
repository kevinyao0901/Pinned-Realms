// The same realm can both win and lose a vote. Keep the two prints separate.
// Saves only contain the eight unlock bits. Artwork and captions come from the game.
function makePrintIndex(storage){
  const key='ModelWars.Ballots.v1'
  const order=[0,4,1,5,2,6,3,7],valid=i=>Number.isInteger(i)&&i>=0&&i<4
  let bits=0,portable=true
  function refresh(){
    try{
      const value=storage.getItem(key)
      if(typeof value==='string'&&/^(0|[1-9]\d{0,2})$/.test(value)&&+value<256)
        bits|=+value
    }catch{portable=false}
  }
  refresh()
  const has=n=>order.includes(n)&&!!(bits&(1<<n))
  function award(hero,winner){
    if(!valid(hero)||!valid(winner))return null
    refresh()
    const n=hero+(winner===hero?0:4),fresh=!has(n)
    bits|=1<<n
    try{storage.setItem(key,String(bits));portable=true}catch{portable=false}
    return {n,fresh}
  }
  const pair=i=>valid(i)&&has(i)&&has(i+4)
  const seen=()=>order.filter(has)
  function step(n,dir){
    const list=seen(),j=list.indexOf(n)
    if(j<0||(dir!==1&&dir!==-1))return -1
    return list[(j+dir+list.length)%list.length]
  }
  return {has,pair,award,seen,refresh,step,portable:()=>portable}
}
