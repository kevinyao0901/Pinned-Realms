// Local forward/right coordinates. The destination is always the squad centroid.
function formationOffsets(kind,count,heading=0){
  if(!Number.isInteger(count)||count<0||count>50)throw new RangeError('Expected 0 to 50 troops')
  if(count===0)return []
  if(count===1)return [{x:0,y:0}]
  const pitch=26,slots=[]
  if(kind==='pincer'){
    // Pair left/right slots in assignment order. Four inner tips fit in melee
    // range. The wider ranks behind them taper off to keep the wings compact.
    let pairs=Math.floor(count/2),side=25
    for(const capacity of [2,5,7,7,4]){
      const size=Math.min(capacity,pairs)
      for(let j=0;j<size;j++){
        const f=((size-1)/2-j)*pitch
        slots.push([f,-side],[f,side])
      }
      pairs-=size
      if(!pairs)break
      side+=pitch
    }
    // The odd soldier closes the rear without filling the space between the tips.
    if(count%2)slots.push([count===3?-36:-30,0])
  }else{
    const ranks=[]
    if(kind==='line'){
      const depth=Math.ceil(count/10)
      for(let j=0;j<depth;j++)ranks.push(Math.floor(count/depth)+(j<count%depth?1:0))
    }else if(kind==='wedge'){
      if(count===2)ranks.push(2)
      else{
        // Start with a full arrowhead, then trim excess soldiers across several
        // ranks. This avoids an isolated tail just after a new rank is added.
        let spare=-count
        while(spare<0){
          const width=Math.min(9,2*ranks.length+1)
          ranks.push(width);spare+=width
        }
        while(spare>0){
          for(let i=ranks.length-1;i>0&&spare>0;i--){
            if(ranks[i]>Math.max(2,ranks[i-1])){ranks[i]--;spare--}
          }
        }
      }
    }else throw new RangeError('Unknown formation')
    ranks.forEach((size,i)=>{
      for(let j=0;j<size;j++)slots.push([-i*pitch,(j-(size-1)/2)*pitch])
    })
  }
  // Symmetric ranks already have zero lateral moment. Center before rotation.
  const center=slots.reduce((sum,p)=>sum+p[0],0)/count
  const cos=Math.cos(heading),sin=Math.sin(heading)
  return slots.map(([f,s])=>({x:(f-center)*cos-s*sin,y:(f-center)*sin+s*cos}))
}
